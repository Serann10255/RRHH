import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/services/database/connection';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Next.js may provide params as a promise in some environments — await it before using
    const _params: any = await (params as any).then?.((v: any) => v).catch?.(() => params) ?? params;
    const userId = _params?.id ?? (params as any).id;
    
    const result = await query(`
      SELECT 
        u.id as user_id,
        u.name as user_name,
        u.email as user_email,
        u.cedula as user_cedula,
        u.created_at as user_created_at,
        u.estado as user_estado,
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
  dp.documents,
        dp.created_at as dp_created_at,
        dp.updated_at as dp_updated_at
      FROM users u
      LEFT JOIN datos_personales dp ON u.id = dp.user_id
      WHERE u.id = $1
    `, [userId]);
    
    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching usuario:', error);
    return NextResponse.json(
      { error: 'Error al obtener usuario' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const _params: any = await (params as any).then?.((v: any) => v).catch?.(() => params) ?? params;
    const userId = _params?.id ?? (params as any).id;
    const body = await request.json();

    // Permitimos actualizar solo campos concretos por ahora (estado y cedula)
    const allowed = ['estado', 'cedula'];
    const updates: any = {};
    for (const k of Object.keys(body)) {
      if (allowed.includes(k)) updates[k] = body[k];
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No hay campos válidos para actualizar' }, { status: 400 });
    }

    // Validar estado si llega
    if (updates.estado) {
      const validEstados = ['En proceso', 'Aprobado', 'Rechazado', 'Contratado', 'Despedido'];
      if (!validEstados.includes(updates.estado)) {
        return NextResponse.json({ error: 'Estado no válido' }, { status: 400 });
      }
    }

    const sets = Object.keys(updates).map((k, i) => `${k} = $${i + 1}`).join(', ');
    const values = Object.keys(updates).map(k => updates[k]);
    values.push(userId);

  const sql = `UPDATE users SET ${sets} WHERE id = $${values.length} RETURNING *`;
    const res = await query(sql, values);
    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, user: res.rows[0] });
  } catch (error) {
    console.error('Error actualizando usuario:', error);
    return NextResponse.json({ error: 'Error al actualizar usuario' }, { status: 500 });
  }
}