import pg from 'pg';
import { config } from '../config.js';

// NUMERIC llega como texto para no perder precisión; los pesos entran cómodos en un number.
const OID_NUMERIC = 1700;
pg.types.setTypeParser(OID_NUMERIC, (valor) => parseFloat(valor));

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: config.maxConexiones,
});

/** Corre `fn` dentro de una transacción. Si algo falla, no queda nada a medias. */
export async function enTransaccion(fn) {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    const resultado = await fn(cliente);
    await cliente.query('COMMIT');
    return resultado;
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally {
    cliente.release();
  }
}
