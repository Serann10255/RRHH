import { Pool } from "pg";

const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "Talentox_2.0",
  password: process.env.DB_PASS || "1025",
  port: parseInt(process.env.DB_PORT || "5432", 10),
});

// Variable para evitar múltiples inicializaciones
let isInitialized = false;

// Función para inicializar la base de datos
async function initializeDatabase() {
  if (isInitialized) return;

  try {
    console.log("🔄 Inicializando base de datos automáticamente...");

    // Crear tabla users básica
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        cedula TEXT,
        name TEXT,
        estado TEXT DEFAULT 'En proceso',
        created_at TIMESTAMP DEFAULT now()
      );
    `);

    // En caso de que la tabla ya exista, agregar columnas faltantes
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS cedula TEXT;`);
    await pool.query(
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS estado TEXT DEFAULT 'En proceso';`
    );

    // Crear tabla datos_personales
    await pool.query(`
      CREATE TABLE IF NOT EXISTS datos_personales (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        primer_nombre TEXT NOT NULL,
        segundo_nombre TEXT,
        primer_apellido TEXT NOT NULL,
        segundo_apellido TEXT,
        tipo_documento TEXT DEFAULT 'Cedula de Ciudadania',
        numero_documento TEXT UNIQUE NOT NULL,
        celular TEXT NOT NULL,
        correo_electronico TEXT NOT NULL,
        genero TEXT DEFAULT 'Prefiero no decir',
        fecha_nacimiento DATE NOT NULL,
        estado_civil TEXT DEFAULT 'Soltero',
        contacto_emergencia TEXT,
        telefono_emergencia TEXT,
        nivel_escolaridad TEXT,
        profesion TEXT,
        tipo_vivienda TEXT,
        ciudad_municipio_residencia TEXT,
        direccion_actual TEXT,
        documents JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);

    // Agregar columna documents si no existe (migración)
    await pool.query(`
      ALTER TABLE datos_personales 
      ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '{}'::jsonb;
    `);

    console.log("✅ Base de datos inicializada correctamente");
    console.log("  - Tabla users: ✓");
    console.log("  - Tabla datos_personales: ✓");

    isInitialized = true;
  } catch (error) {
    console.error("❌ Error al inicializar la base de datos:", error);
    // No lanzamos el error para permitir que la aplicación continúe
    // El usuario verá errores específicos cuando intente usar las funcionalidades
  }
}

// Ejecutar la inicialización automáticamente al importar el módulo
initializeDatabase();

export async function query(text: string, params?: any[]) {
  const client = await pool.connect();
  try {
    const res = await client.query(text, params);
    return res;
  } finally {
    client.release();
  }
}

export default pool;
