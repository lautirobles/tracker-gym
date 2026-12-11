// Límite de intentos con clave incorrecta, guardado en la base.
import { createHmac } from 'node:crypto';
import { pool } from './db/pool.js';
import { config } from './config.js';

// Se guarda un hash de la IP (con la clave como sal), no la IP en sí.
const hashIp = (ip) => createHmac('sha256', config.apiToken ?? '').update(String(ip)).digest('hex');

/**
 * Estado de esa IP: segundos que le faltan para poder volver a intentar (0 si no está
 * bloqueada) y si tiene fallos anotados (para saber si hay algo que limpiar).
 */
export async function estadoDeIp(ip) {
  const { rows } = await pool.query(
    `SELECT GREATEST(CEIL(EXTRACT(EPOCH FROM (bloqueado_hasta - now()))), 0)::int AS segundos
       FROM intentos_fallidos
      WHERE ip_hash = $1`,
    [hashIp(ip)]
  );
  return { segundos: rows[0]?.segundos ?? 0, conFallos: rows.length > 0 };
}

/** Suma un intento fallido. Devuelve los segundos de bloqueo si con este se alcanzó el máximo (si no, 0). */
export async function registrarFallo(ip) {
  const id = hashIp(ip);
  const { rows } = await pool.query(
    `INSERT INTO intentos_fallidos (ip_hash, cantidad, ventana_desde) VALUES ($1, 1, now())
     ON CONFLICT (ip_hash) DO UPDATE SET
       cantidad = CASE WHEN intentos_fallidos.ventana_desde < now() - make_interval(mins => $2)
                       THEN 1 ELSE intentos_fallidos.cantidad + 1 END,
       ventana_desde = CASE WHEN intentos_fallidos.ventana_desde < now() - make_interval(mins => $2)
                            THEN now() ELSE intentos_fallidos.ventana_desde END
     RETURNING cantidad`,
    [id, config.bloqueoMinutos]
  );

  // Limpieza de registros viejos (los que no están bloqueados)
  await pool.query(
    `DELETE FROM intentos_fallidos
      WHERE ventana_desde < now() - interval '1 day' AND (bloqueado_hasta IS NULL OR bloqueado_hasta < now())`
  );

  if (rows[0].cantidad < config.intentosMax) return 0;
  await pool.query(
    'UPDATE intentos_fallidos SET bloqueado_hasta = now() + make_interval(mins => $2) WHERE ip_hash = $1',
    [id, config.bloqueoMinutos]
  );
  return config.bloqueoMinutos * 60;
}

/** Entró bien: se borra el contador de esa IP. */
export async function limpiarIntentos(ip) {
  await pool.query('DELETE FROM intentos_fallidos WHERE ip_hash = $1', [hashIp(ip)]);
}
