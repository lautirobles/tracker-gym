import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { autenticar } from './autenticacion.js';
import { rutas } from './rutas.js';
import { manejarErrores } from './errores.js';

const app = express();
app.disable('x-powered-by');
// Detrás del proxy de Vercel: así req.ip es la IP real del cliente (se usa en el límite de intentos).
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    // Son datos privados: que ningún navegador ni proxy los guarde.
    'Cache-Control': 'no-store',
  });
  next();
});
app.use(cors({ origin: config.origenesCors }));
app.use(express.json({ limit: '100kb' }));

// Sin autenticación: sirve para chequear que la API responde.
app.get('/api/salud', (req, res) => res.json({ ok: true }));

app.use('/api', autenticar, rutas);

app.use((req, res) => res.status(404).json({ error: 'No existe esa ruta' }));
app.use(manejarErrores);

export default app;
