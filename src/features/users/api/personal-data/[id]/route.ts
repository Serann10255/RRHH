import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/services/database/connection';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // await params in case Next provides them as a promise
    const _params: any = await (params as any).then?.((v: any) => v).catch?.(() => params) ?? params;
    const id = _params?.id ?? (params as any).id;
    const body = await request.json();

    // Podemos aceptar actualizaciones parciales; construir dinámicamente SET
    const allowed = [
      'primer_nombre','segundo_nombre','primer_apellido','segundo_apellido',
      'tipo_documento','numero_documento','celular','correo_electronico','genero',
      'fecha_nacimiento','estado_civil','contacto_emergencia','telefono_emergencia',
      'nivel_escolaridad','profesion','tipo_vivienda','ciudad_municipio_residencia',
      'direccion_actual'
    ];

    // Excluir campos no permitidos y también valores nulos/undefined/strings vacíos
    const keys = Object.keys(body).filter(k => allowed.includes(k) && body[k] !== undefined && body[k] !== null && body[k] !== '');
    if (keys.length === 0) {
      return NextResponse.json({ error: 'No hay campos válidos para actualizar' }, { status: 400 });
    }

    const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
    const values = keys.map(k => body[k]);

    // Si se está actualizando numero_documento, verificar que no exista en otro registro
    if (keys.includes('numero_documento')) {
      const checkQuery = `SELECT id FROM datos_personales WHERE numero_documento = $1 AND id != $2`;
      const checkRes = await query(checkQuery, [body.numero_documento, id]);
      if (checkRes.rows.length > 0) {
        return NextResponse.json({ 
          error: 'Ya existe un registro con ese número de documento' 
        }, { status: 409 });
      }
    }

    // Actualizar por id (asumimos id es id de datos_personales)
    const updateQuery = `UPDATE datos_personales SET ${sets}, updated_at = NOW() WHERE id = $${keys.length + 1} RETURNING *`;
    const res = await query(updateQuery, [...values, id]);
    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Registro no encontrado' }, { status: 404 });
    }

    const updated = res.rows[0];

    // Si se actualizó numero_documento, sincronizar users.cedula
    if (keys.includes('numero_documento') && updated.user_id) {
      try {
        await query('UPDATE users SET cedula = $1 WHERE id = $2', [updated.numero_documento, updated.user_id]);
      } catch (err) {
        console.error('Error sincronizando cedula en users desde PATCH datos_personales:', err);
        // No fallamos la petición principal, pero reportamos warning en logs
      }
    }

    // si el payload incluye estado, actualizar users.estado (datos_personales ya no guarda estado)
    if (body.estado !== undefined) {
      try {
        await query('UPDATE users SET estado = $1 WHERE id = $2', [body.estado, updated.user_id]);
      } catch (err) {
        console.error('Error sincronizando estado en users desde PATCH datos_personales:', err);
      }
    }

    return NextResponse.json({ ok: true, datos_personales: updated });
  } catch (error) {
    console.error('Error updating datos_personales:', error);
    return NextResponse.json({ error: 'Error al actualizar datos personales' }, { status: 500 });
  }
}
