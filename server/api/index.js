// Punto de entrada en Vercel: toda la API corre como una función serverless.
// vercel.json manda todas las rutas acá; Express resuelve /api/... como en local.
import { crearApp } from '../src/app.js';

export default crearApp();
