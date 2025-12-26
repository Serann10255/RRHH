/**
 * Script para ejecutar migraciones de la base de datos
 * Uso: node scripts/run-migrations.js
 */

const { runMigrations } = require('../src/services/database/migrations.ts');

console.log('=================================');
console.log('Ejecutando migraciones...');
console.log('=================================\n');

runMigrations()
  .then(() => {
    console.log('\n=================================');
    console.log('✓ Migraciones completadas exitosamente');
    console.log('=================================');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n=================================');
    console.error('✗ Error ejecutando migraciones:');
    console.error(error);
    console.error('=================================');
    process.exit(1);
  });
