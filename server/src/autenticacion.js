import { timingSafeEqual } from 'node:crypto';
import { config } from './config.js';
import { estadoDeIp, limpiarIntentos, registrarFallo } from './intentos.js';

const esperado = config.apiToken ? Buffer.from(config.apiToken) : null;

const mensajeBloqueo = (segundos) => {
  const minutos = Math.ceil(segundos / 60);
  return `Demasiados intentos con una clave incorrecta. Probá de nuevo en ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}.`;
};

const bloquear = (res, segundos) =>
  res.set('Retry-After', String(segundos)).status(429).json({ error: mensajeBloqueo(segundos) });

/**
 * Exige "Authorization: Bearer <API_TOKEN>".
 * - En producción, si API_TOKEN no está definido, la API no responde (nunca queda abierta).
 * - Tras INTENTOS_MAX claves incorrectas seguidas desde la misma IP, esa IP se bloquea.
 *   Solo cuentan como intento las peticiones que mandan una clave: entrar sin clave (la primera
 *   carga de la app) responde 401 pero no suma.
 */
export async function autenticar(req, res, next) {
  if (!esperado) {
    if (config.produccion) {
      console.error('API_TOKEN no está definido: se rechazan todas las peticiones.');
      return res.status(503).json({ error: 'La API no está configurada' });
    }
    return next(); // desarrollo local sin clave
  }

  const [tipo, token] = (req.get('authorization') ?? '').split(' ');
  if (!tipo) return res.status(401).json({ error: 'No autorizado' });

  // Primero se mira el bloqueo: una IP bloqueada no puede seguir probando ni siquiera con la clave buena.
  const { segundos, conFallos } = await estadoDeIp(req.ip);
  if (segundos > 0) return bloquear(res, segundos);

  const recibido = Buffer.from(token ?? '');
  const valido = tipo === 'Bearer' && recibido.length === esperado.length && timingSafeEqual(recibido, esperado);

  if (valido) {
    if (conFallos) await limpiarIntentos(req.ip);
    return next();
  }

  const nuevoBloqueo = await registrarFallo(req.ip);
  if (nuevoBloqueo > 0) return bloquear(res, nuevoBloqueo);
  res.status(401).json({ error: 'No autorizado' });
}
