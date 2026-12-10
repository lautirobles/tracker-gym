import { ZodError } from 'zod';

export class ErrorHttp extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

// Códigos de PostgreSQL que son culpa de los datos enviados, no del servidor.
const ERRORES_PG = {
  23503: 'Hace referencia a algo que no existe (plan, día o ejercicio).',
  23514: 'Algún valor está fuera de rango.',
  23505: 'Ya existe un dato igual.',
};

// Express reconoce el manejador de errores porque recibe 4 parámetros (next queda sin usar).
export function manejarErrores(error, req, res, next) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: 'Datos inválidos',
      detalles: error.issues.map((i) => ({ campo: i.path.join('.'), mensaje: i.message })),
    });
  }
  if (error instanceof ErrorHttp) {
    return res.status(error.estado).json({ error: error.message });
  }
  if (ERRORES_PG[error.code]) {
    return res.status(400).json({ error: ERRORES_PG[error.code] });
  }
  // JSON mal formado u otros errores de Express con estado propio
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ error: error.message });
  }
  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor' });
}
