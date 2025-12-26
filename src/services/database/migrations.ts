import { query } from './connection';

/**
 * Ejecuta las migraciones de la base de datos
 */
export async function runMigrations() {
  try {
    console.log('Iniciando migraciones...');

    // Migración 1: Agregar campo documents (JSON) a datos_personales
    await addDocumentsFieldToDatosPersonales();

    console.log('Migraciones completadas exitosamente');
  } catch (error) {
    console.error('Error ejecutando migraciones:', error);
    throw error;
  }
}

/**
 * Agrega el campo documents (JSON) a la tabla datos_personales
 */
async function addDocumentsFieldToDatosPersonales() {
  try {
    // Verificar si la columna ya existe
    const checkColumn = await query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'datos_personales' 
      AND column_name = 'documents'
    `);

    if (checkColumn.rows.length === 0) {
      // La columna no existe, crearla
      await query(`
        ALTER TABLE datos_personales 
        ADD COLUMN documents JSONB DEFAULT '{}'::jsonb
      `);
      console.log('✓ Campo documents agregado a datos_personales');
    } else {
      console.log('✓ Campo documents ya existe en datos_personales');
    }
  } catch (error) {
    console.error('Error agregando campo documents:', error);
    throw error;
  }
}

// Ejecutar migraciones automáticamente si se importa este módulo
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('Migraciones completadas');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error en migraciones:', error);
      process.exit(1);
    });
}
