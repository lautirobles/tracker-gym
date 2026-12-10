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
  produccion: process.env.NODE_ENV === 'production',
};
