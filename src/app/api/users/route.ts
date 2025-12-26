import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/services/database/connection';
import { User, UserEstado } from '@/core/types';

export async function GET() {
  try {
    const result = await query(`
      SELECT 
        id,
        email,
        name,
        cedula,
        created_at,
        COALESCE(estado, 'En proceso') as estado
      FROM users 
      ORDER BY created_at DESC
    `);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Error al obtener usuarios' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, estado = 'En proceso' } = body;

    // Validar campos requeridos
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Nombre, email y contraseña son requeridos' },
        { status: 400 }
      );
    }

    // Validar estado
    const estadosValidos: UserEstado[] = ['En proceso', 'Aprobado', 'Rechazado', 'Contratado', 'Despedido'];
    if (!estadosValidos.includes(estado)) {
      return NextResponse.json(
        { error: 'Estado no válido' },
        { status: 400 }
      );
    }

    // Verificar si el usuario ya existe
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return NextResponse.json(
        { error: 'Ya existe un usuario con ese email' },
        { status: 409 }
      );
    }

    // Crear el usuario
    const result = await query(`
      INSERT INTO users (name, email, password, created_at)
      VALUES ($1, $2, $3, NOW())
      RETURNING id, name, email, created_at
    `, [name, email, password]);

    // Si existe la columna estado, actualizarla
    if (estado !== 'En proceso') {
      await query(
        'UPDATE users SET estado = $1 WHERE id = $2',
        [estado, result.rows[0].id]
      );
    }

    return NextResponse.json({
      ...result.rows[0],
      estado
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Error al crear usuario' },
      { status: 500 }
    );
  }
}

