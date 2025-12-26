import { NextResponse } from 'next/server'
import { query } from '@/services/database/connection'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { createSuccessResponse, createErrorResponse, handleApiError, parseRequestBody } from '@/core/utils/api-helpers'

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'

export async function POST(request: Request) {
  try {
    const url = new URL(request.url)
    
    // route: /api/auth?op=setup | /api/auth?op=register | /api/auth?op=login
    const op = url.searchParams.get('op')
    
    if (!op) {
      return createErrorResponse('Operation parameter (op) is required', 400, 'MISSING_OPERATION');
    }
    
    const body = await parseRequestBody(request)

    if (op === 'setup') {
      // crear tabla users básica
      await query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          cedula TEXT,
          name TEXT,
          created_at TIMESTAMP DEFAULT now()
        );
      `)
      // en caso de que la tabla ya exista sin la columna cedula
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS cedula TEXT;`)
      return createSuccessResponse({ message: 'Database setup completed successfully' })
    }

  if (op === 'register') {
    const { email, password, name, cedula } = body || {}
    if (!email || !password || !cedula) return NextResponse.json({ ok: false, error: 'email, password and cedula required' }, { status: 400 })
    const hashed = await bcrypt.hash(password, 10)
    try {
      // Usar transacción mínima: insertar usuario y luego sincronizar datos_personales si aplica
      await query('BEGIN')
      const insertRes = await query('INSERT INTO users (email,password,cedula,name,created_at) VALUES ($1,$2,$3,$4,NOW()) RETURNING id', [email, hashed, cedula, name || null])
      const newUserId = insertRes.rows[0].id

      // Si existe un registro en datos_personales con ese correo, actualizar su numero_documento y user_id
      try {
        const dp = await query('SELECT id FROM datos_personales WHERE correo_electronico = $1', [email])
        if (dp.rows.length > 0) {
          await query('UPDATE datos_personales SET numero_documento = $1, user_id = $2 WHERE correo_electronico = $3', [cedula, newUserId, email])
        }
        await query('COMMIT')
      } catch (syncErr) {
        await query('ROLLBACK')
        throw syncErr
      }
      return NextResponse.json({ ok: true })
    } catch (err: any) {
      console.error('Error en registro op=register:', err)
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 })
    }
  }

  if (op === 'login') {
    const { email, password } = body || {}
    if (!email || !password) return NextResponse.json({ ok: false, error: 'email and password required' }, { status: 400 })

    // Medir tiempos: inicio
    const start = Date.now()

    // Buscar usuario por email (medimos tiempo de consulta)
    const dbStart = Date.now()
    const res = await query('SELECT id,email,password,cedula,name FROM users WHERE email=$1', [email])
    const dbDuration = Date.now() - dbStart
    const user = res.rows && res.rows[0]

    // Si no existe el usuario, devolver un mensaje claro (status 200 con ok:false)
    if (!user) {
      return NextResponse.json({ ok: false, error: 'Usuario no encontrado' }, { status: 200 })
    }

    // Comparar contraseña
    // Nota: bcryptjs.compare puede ser relativamente costoso (CPU). Si se requiere
    // mayor rendimiento en producción, considerar usar una librería nativa o un
    // servicio dedicado para autenticación. Aquí mantenemos la comparación asíncrona.
    const bcryptStart = Date.now()
    const match = await bcrypt.compare(password, user.password)
    const bcryptDuration = Date.now() - bcryptStart

    // Loguear tiempos para diagnóstico (no incluir datos sensibles)
    const totalDuration = Date.now() - start
    try {
      console.info(`Auth: login timings (ms) - db: ${dbDuration}, bcrypt: ${bcryptDuration}, total: ${totalDuration}`)
    } catch (logErr) {
      // no bloquear por logs
    }
    if (!match) {
      // Devolver mensaje en español para que el frontend lo muestre en vez de solo el código HTTP
      return NextResponse.json({ ok: false, error: 'Contraseña incorrecta' }, { status: 200 })
    }

    const token = jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
    return NextResponse.json({ ok: true, token, user: { id: user.id, email: user.email, cedula: user.cedula, name: user.name } })
  }

    return createErrorResponse('Invalid operation', 400, 'INVALID_OPERATION');
  } catch (error) {
    return handleApiError(error, 'Auth API');
  }
}

