import { NextResponse } from 'next/server'
import { query } from '@/services/database/connection'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'

export async function POST(request: Request) {
  const url = new URL(request.url)
  const pathname = url.pathname

  // route: /api/auth?op=setup | /api/auth?op=register | /api/auth?op=login
  const op = url.searchParams.get('op')
  const body = await request.json().catch(() => ({}))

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
    return NextResponse.json({ ok: true, message: 'setup completed' })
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
    const res = await query('SELECT id,email,password,cedula,name FROM users WHERE email=$1', [email])
    const user = res.rows && res.rows[0]
    if (!user) return NextResponse.json({ ok: false, error: 'invalid credentials' }, { status: 401 })
    const match = await bcrypt.compare(password, user.password)
    if (!match) return NextResponse.json({ ok: false, error: 'invalid credentials' }, { status: 401 })
    const token = jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
    return NextResponse.json({ ok: true, token, user: { id: user.id, email: user.email, cedula: user.cedula, name: user.name } })
  }

  return NextResponse.json({ ok: false, error: 'invalid op' }, { status: 400 })
}

