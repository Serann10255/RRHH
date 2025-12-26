import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/services/database/connection';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_id } = body;

    if (!user_id) {
      return NextResponse.json({ error: 'Falta user_id' }, { status: 400 });
    }

  // Campos permitidos según la tabla
  const allowedFields = ['primer_nombre','segundo_nombre','primer_apellido','segundo_apellido','tipo_documento','numero_documento','celular','correo_electronico','genero','fecha_nacimiento','estado_civil','contacto_emergencia','telefono_emergencia','nivel_escolaridad','profesion','tipo_vivienda','ciudad_municipio_residencia','direccion_actual'];

    const cols: string[] = ['user_id'];
    const params: any[] = [user_id];
    const placeholders: string[] = ['$1'];

    let idx = 2;
    for (const key of allowedFields) {
      if (body[key] !== undefined && body[key] !== null && body[key] !== '') {
        cols.push(key);
        params.push(body[key]);
        placeholders.push(`$${idx}`);
        idx++;
      }
    }

    // Obtener email del usuario para usar como default si no se provee correo_electronico
    const userRes = await query('SELECT email FROM users WHERE id = $1', [user_id]);
    const userEmail = userRes.rows[0]?.email || `user${user_id}@local`;

    // Columnas NOT NULL de la tabla que deben tener algún valor
    const requiredNotNull = ['primer_nombre','primer_apellido','numero_documento','celular','correo_electronico','genero','fecha_nacimiento','estado_civil','contacto_emergencia','telefono_emergencia','nivel_escolaridad','ciudad_municipio_residencia','direccion_actual'];

    // Asegurar tipo_documento
    if (!cols.includes('tipo_documento')) {
      cols.push('tipo_documento');
      params.push('Cedula de Ciudadania');
      placeholders.push(`$${idx}`);
      idx++;
    }

    // Rellenar valores por defecto para columnas NOT NULL que falten
    for (const col of requiredNotNull) {
      if (!cols.includes(col)) {
        let def: any = null;
        switch (col) {
          case 'primer_nombre': def = 'Sin Nombre'; break;
          case 'primer_apellido': def = 'Sin Apellido'; break;
          case 'numero_documento': def = `tmp-${user_id}-${Date.now()}`; break;
          case 'celular': def = '0000000000'; break;
          case 'correo_electronico': def = userEmail; break;
          case 'genero': def = 'Prefiero no decir'; break;
          case 'fecha_nacimiento': def = '1900-01-01'; break;
          case 'estado_civil': def = 'Soltero'; break;
          case 'contacto_emergencia': def = 'N/A'; break;
          case 'telefono_emergencia': def = '0000000000'; break;
          case 'nivel_escolaridad': def = 'No especificado'; break;
          case 'ciudad_municipio_residencia': def = 'No especificado'; break;
          case 'direccion_actual': def = 'No especificado'; break;
          default: def = null;
        }
        cols.push(col);
        params.push(def);
        placeholders.push(`$${idx}`);
        idx++;
      }
    }

    // Validar duplicados antes de crear
    const numeroProvided = body.numero_documento !== undefined && body.numero_documento !== null && body.numero_documento !== '';
    if (numeroProvided) {
      const existing = await query('SELECT id FROM datos_personales WHERE numero_documento = $1', [body.numero_documento]);
      if (existing.rows.length > 0) {
        return NextResponse.json({ 
          error: 'Ya existe un registro con ese número de documento',
          code: 'DUPLICATE_DOCUMENT',
          field: 'numero_documento'
        }, { status: 409 });
      }
    }

    // Validar email duplicado si se provee
    const emailProvided = body.correo_electronico !== undefined && body.correo_electronico !== null && body.correo_electronico !== '';
    if (emailProvided) {
      const existingEmail = await query('SELECT id FROM datos_personales WHERE correo_electronico = $1', [body.correo_electronico]);
      if (existingEmail.rows.length > 0) {
        return NextResponse.json({ 
          error: 'Ya existe un registro con ese correo electrónico',
          code: 'DUPLICATE_EMAIL',
          field: 'correo_electronico'
        }, { status: 409 });
      }
    }

  // Siempre establecer timestamps
  cols.push('created_at','updated_at');
  params.push(new Date().toISOString(), new Date().toISOString());
  placeholders.push(`$${idx}`); idx++;
  placeholders.push(`$${idx}`);

    const sql = `INSERT INTO datos_personales (${cols.join(',')}) VALUES (${placeholders.join(',')}) RETURNING *`;
    const res = await query(sql, params);

    // Sincronizar users.cedula solo si numero_documento fue provisto
    try {
      if (numeroProvided) {
        await query('UPDATE users SET cedula = $1 WHERE id = $2', [body.numero_documento, user_id]);
      }
      // Sincronizar users.estado si fue provisto
      if (body.estado !== undefined && body.estado !== null && body.estado !== '') {
        try {
          await query('UPDATE users SET estado = $1 WHERE id = $2', [body.estado, user_id]);
        } catch (err) {
          console.error('Advertencia: no se pudo sincronizar estado tras crear datos_personales', err);
        }
      }
    } catch (err) {
      console.error('Advertencia: no se pudo sincronizar cedula tras crear datos_personales', err);
    }

    return NextResponse.json({ ok: true, datos_personales: res.rows[0] });
  } catch (error) {
    console.error('Error creando datos_personales:', error);
    return NextResponse.json({ error: 'Error al crear datos personales' }, { status: 500 });
  }
}

