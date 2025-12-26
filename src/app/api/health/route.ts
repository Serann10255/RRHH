import { NextResponse } from 'next/server'
import { query } from '@/services/database/connection'

export async function GET() {
  try {
    // Intentar conectar a la base de datos
    const result = await query('SELECT NOW() as current_time, version() as db_version')
    
    return NextResponse.json({
      status: 'success',
      message: 'Database connection successful',
      data: {
        timestamp: result.rows[0].current_time,
        version: result.rows[0].db_version,
        connected: true
      }
    })
  } catch (error: any) {
    console.error('Database connection error:', error)
    
    return NextResponse.json({
      status: 'error',
      message: 'Database connection failed',
      error: error.message,
      code: error.code || 'UNKNOWN_ERROR',
      connected: false
    }, { status: 500 })
  }
}