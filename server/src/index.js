// Servidor para desarrollo local. En Vercel el punto de entrada es api/index.js.
import { crearApp } from './app.js';
import { config } from './config.js';
import { pool } from './db/pool.js';

if (config.produccion && !config.apiToken) {
  console.warn('Atención: API_TOKEN no está definido; cualquiera con la URL puede usar la API.');
}

const servidor = crearApp().listen(config.puerto, () => {
  console.log(`API escuchando en http://localhost:${config.puerto}`);
});

const cerrar = () => {
  servidor.close(async () => {
    await pool.end();
    process.exit(0);
  });
};
process.on('SIGTERM', cerrar);
process.on('SIGINT', cerrar);
