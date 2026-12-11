// Punto de entrada. En Vercel alcanza con exportar la app de Express (Vercel la detecta y
// la corre como función). En local, además, se levanta el servidor con listen.
import app from './app.js';
import { config } from './config.js';
import { pool } from './db/pool.js';

if (!process.env.VERCEL) {
  const servidor = app.listen(config.puerto, () => {
    console.log(`API escuchando en http://localhost:${config.puerto}`);
    if (!config.apiToken) console.warn('Atención: sin API_TOKEN la API queda abierta (solo se permite en local).');
  });

  const cerrar = () => {
    servidor.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on('SIGTERM', cerrar);
  process.on('SIGINT', cerrar);
}

export default app;
