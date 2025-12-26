import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/services/database/connection';
import { DatosPersonales, TipoDocumento, Genero, EstadoCivil, UserEstado } from '@/core/types';

export async function GET() {
  try {
    const result = await query(`
      SELECT 
        u.id as user_id,
        u.name as user_name,
        u.email as user_email,
        u.cedula as user_cedula,
        u.created_at as user_created_at,
        dp.id,
        dp.primer_nombre,
        dp.segundo_nombre,
        dp.primer_apellido,
        dp.segundo_apellido,
  dp.tipo_documento,
  dp.numero_documento,
  dp.celular,
  dp.correo_electronico,
  dp.genero,
  dp.fecha_nacimiento,
  dp.estado_civil,
  dp.contacto_emergencia,
  dp.telefono_emergencia,
  dp.nivel_escolaridad,
  dp.profesion,
  dp.tipo_vivienda,
  dp.ciudad_municipio_residencia,
  dp.direccion_actual,
  u.estado as user_estado,
  dp.created_at,
  dp.updated_at
      FROM users u
      LEFT JOIN datos_personales dp ON u.id = dp.user_id
      ORDER BY u.created_at DESC
    `);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching datos personales:', error);
    return NextResponse.json(
      { error: 'Error al obtener datos personales' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Datos recibidos:', body); // Debug
    
    const {
      // User info
      user_name,
      user_email,
      user_password,
      
      // Datos personales
      primer_nombre,
      segundo_nombre,
      primer_apellido,
      segundo_apellido,
      tipo_documento,
      numero_documento,
      celular,
      correo_electronico,
      genero,
      fecha_nacimiento,
      estado_civil,
      contacto_emergencia,
      telefono_emergencia,
      nivel_escolaridad,
      profesion,
      tipo_vivienda,
      ciudad_municipio_residencia,
      direccion_actual,
      estado = 'En proceso'
    } = body;

    // Validar campos requeridos
    if (!primer_nombre || !primer_apellido || !tipo_documento || !numero_documento || 
        !celular || !correo_electronico || !genero || !fecha_nacimiento || 
        !estado_civil || !contacto_emergencia || !telefono_emergencia || 
        !nivel_escolaridad || !ciudad_municipio_residencia || !direccion_actual ||
        !user_name || !user_email || !user_password) {
      return NextResponse.json(
        { error: 'Todos los campos marcados con * son requeridos' },
        { status: 400 }
      );
    }

    // Validar tipos específicos
    const tiposDocumentosValidos: TipoDocumento[] = [
      'Cedula de Ciudadania', 'Cedula de Extranjeria', 'Pasaporte', 'Tarjeta de Identidad'
    ];
    const generosValidos: Genero[] = ['Masculino', 'Femenino', 'Otro', 'Prefiero no decir'];
    const estadosCivilesValidos: EstadoCivil[] = [
      'Soltero', 'Casado', 'Union Libre', 'Divorciado', 'Viudo'
    ];
    const estadosValidos: UserEstado[] = ['En proceso', 'Aprobado', 'Rechazado', 'Contratado', 'Despedido'];

    if (!tiposDocumentosValidos.includes(tipo_documento)) {
      return NextResponse.json({ error: 'Tipo de documento no válido' }, { status: 400 });
    }
    if (!generosValidos.includes(genero)) {
      return NextResponse.json({ error: 'Género no válido' }, { status: 400 });
    }
    if (!estadosCivilesValidos.includes(estado_civil)) {
      return NextResponse.json({ error: 'Estado civil no válido' }, { status: 400 });
    }
    // si viene estado en el body validarlo (se aplicará a users)
    if (body.estado !== undefined && !estadosValidos.includes(body.estado)) {
      return NextResponse.json({ error: 'Estado no válido' }, { status: 400 });
    }

    // Verificar si el número de documento ya existe
    const existingDoc = await query(
      'SELECT id FROM datos_personales WHERE numero_documento = $1',
      [numero_documento]
    );

    if (existingDoc.rows.length > 0) {
      return NextResponse.json(
        { error: 'Ya existe un registro con ese número de documento' },
        { status: 409 }
      );
    }

    // Verificar si el email ya existe en users
    const existingEmail = await query(
      'SELECT id FROM users WHERE email = $1',
      [user_email]
    );

    if (existingEmail.rows.length > 0) {
      return NextResponse.json(
        { error: 'Ya existe un usuario con ese email' },
        { status: 409 }
      );
    }

    // Verificar si el email ya existe en datos_personales
    const existingEmailDatos = await query(
      'SELECT id FROM datos_personales WHERE correo_electronico = $1',
      [correo_electronico]
    );

    if (existingEmailDatos.rows.length > 0) {
      return NextResponse.json(
        { error: 'Ya existe un registro con ese correo electrónico' },
        { status: 409 }
      );
    }

    // Verificar si el número de documento ya existe
    const existingDocumento = await query(
      'SELECT id FROM datos_personales WHERE numero_documento = $1',
      [numero_documento]
    );

    if (existingDocumento.rows.length > 0) {
      return NextResponse.json(
        { error: 'Ya existe un registro con ese número de documento' },
        { status: 409 }
      );
    }

    // USAR TRANSACCIÓN para garantizar que todo se crea o nada
    console.log('Iniciando transacción...'); // Debug
    
    // Iniciar transacción
    await query('BEGIN');
    
    try {
      // Crear el usuario primero
      console.log('Creando usuario...'); // Debug
      const userResult = await query(`
        INSERT INTO users (name, email, password, created_at)
        VALUES ($1, $2, $3, NOW())
        RETURNING id, name, email, created_at
      `, [user_name, user_email, user_password]);

      const userId = userResult.rows[0].id;
      console.log('Usuario creado con ID:', userId); // Debug

      // Crear los datos personales
      console.log('Creando datos personales...'); // Debug
      const datosResult = await query(`
        INSERT INTO datos_personales (
          user_id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
          tipo_documento, numero_documento, celular, correo_electronico,
          genero, fecha_nacimiento, estado_civil, contacto_emergencia,
          telefono_emergencia, nivel_escolaridad, profesion, tipo_vivienda,
          ciudad_municipio_residencia, direccion_actual,
          created_at, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW(), NOW())
        RETURNING *
      `, [
        userId, primer_nombre, segundo_nombre || null, primer_apellido, segundo_apellido || null,
        tipo_documento, numero_documento, celular, correo_electronico,
        genero, fecha_nacimiento, estado_civil, contacto_emergencia,
        telefono_emergencia, nivel_escolaridad, profesion || null, tipo_vivienda || null,
        ciudad_municipio_residencia, direccion_actual
      ]);

      // Sincronizar el número de documento en la tabla users (campo cedula)
      try {
        console.log('Actualizando users.cedula con el numero_documento...');
        await query('UPDATE users SET cedula = $1 WHERE id = $2', [numero_documento, userId]);
      } catch (syncErr) {
        console.error('Error al sincronizar cedula en users:', syncErr);
        // Lanzar para provocar rollback de toda la transacción
        throw syncErr;
      }

      // Si el body incluye estado, sincronizarlo en users (datos_personales ya no mantiene estado)
      if (body.estado !== undefined && body.estado !== null && body.estado !== '') {
        try {
          await query('UPDATE users SET estado = $1 WHERE id = $2', [body.estado, userId]);
        } catch (syncErr) {
          console.error('Error al sincronizar estado en users:', syncErr);
          throw syncErr;
        }
      }

      // Si llegamos aquí, todo salió bien - confirmar transacción
      await query('COMMIT');
      console.log('Transacción completada exitosamente'); // Debug

      return NextResponse.json({
        user: userResult.rows[0],
        datos_personales: datosResult.rows[0]
      }, { status: 201 });

    } catch (transactionError) {
      // Si algo falló, revertir toda la transacción
      await query('ROLLBACK');
      console.error('Error en transacción, rollback ejecutado:', transactionError);
      throw transactionError; // Re-lanzar el error para el catch externo
    }

  } catch (error) {
    console.error('Error creating registro completo:', error);
    
    return NextResponse.json(
      { error: `Error al crear registro: ${error instanceof Error ? error.message : 'Error desconocido'}` },
      { status: 500 }
    );
  }
}
