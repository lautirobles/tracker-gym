import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { autenticar } from './autenticacion.js';
import { rutas } from './rutas.js';
import { manejarErrores } from './errores.js';

export function crearApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.origenesCors }));
  app.use(express.json({ limit: '100kb' }));

  // Sin autenticación: la usa Render para saber si el servicio está vivo.
  app.get('/api/salud', (req, res) => res.json({ ok: true }));

  app.use('/api', autenticar, rutas);

  app.use((req, res) => res.status(404).json({ error: 'No existe esa ruta' }));
  app.use(manejarErrores);
  return app;
}
