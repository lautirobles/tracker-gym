import { timingSafeEqual } from 'node:crypto';
import { config } from './config.js';

const esperado = config.apiToken ? Buffer.from(config.apiToken) : null;

/** Exige "Authorization: Bearer <API_TOKEN>" cuando API_TOKEN está definido. */
export function autenticar(req, res, next) {
  if (!esperado) return next();

  const [tipo, token] = (req.get('authorization') ?? '').split(' ');
  const recibido = Buffer.from(token ?? '');
  const valido =
    tipo === 'Bearer' && recibido.length === esperado.length && timingSafeEqual(recibido, esperado);

  if (!valido) return res.status(401).json({ error: 'No autorizado' });
  next();
}
