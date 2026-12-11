const requerida = (nombre) => {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre} (mirá .env.example).`);
  return valor;
};

export const config = {
  puerto: Number(process.env.PORT) || 3000,
  databaseUrl: requerida('DATABASE_URL'),
  maxConexiones: Number(process.env.DB_MAX_CONEXIONES) || 5,
  origenesCors: (process.env.CORS_ORIGEN ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  apiToken: process.env.API_TOKEN || null,
  // Vercel siempre define VERCEL; en producción la API no funciona sin API_TOKEN.
  produccion: process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL),
  // Límite de intentos con clave incorrecta: tras INTENTOS_MAX fallos seguidos desde
  // la misma IP, esa IP queda bloqueada BLOQUEO_MINUTOS (y ese mismo tiempo cuenta como ventana).
  intentosMax: Number(process.env.INTENTOS_MAX) || 5,
  bloqueoMinutos: Number(process.env.BLOQUEO_MINUTOS) || 15,
};
