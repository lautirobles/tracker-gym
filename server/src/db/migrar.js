// Aplica, en orden, los archivos de db/migraciones que todavía no se corrieron.
// Uso: npm run migrar
import { readdir, readFile } from 'node:fs/promises';
import { pool, enTransaccion } from './pool.js';

const carpeta = new URL('./migraciones/', import.meta.url);

async function migrar() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS migraciones (
      nombre      TEXT PRIMARY KEY,
      aplicada_en TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
  const { rows } = await pool.query('SELECT nombre FROM migraciones');
  const aplicadas = new Set(rows.map((r) => r.nombre));

  const archivos = (await readdir(carpeta)).filter((a) => a.endsWith('.sql')).sort();
  const pendientes = archivos.filter((a) => !aplicadas.has(a));

  for (const archivo of pendientes) {
    const sql = await readFile(new URL(archivo, carpeta), 'utf8');
    await enTransaccion(async (c) => {
      await c.query(sql);
      await c.query('INSERT INTO migraciones (nombre) VALUES ($1)', [archivo]);
    });
    console.log(`Aplicada: ${archivo}`);
  }
  console.log(pendientes.length ? 'Migraciones al día.' : 'No había migraciones pendientes.');
}

try {
  await migrar();
} catch (error) {
  console.error('Falló la migración:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
