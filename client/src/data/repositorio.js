// Punto único de acceso a datos para la app. Con VITE_API_URL usa la API (server/);
// sin ella, guarda en el navegador (útil para probar el frontend solo).
import * as api from './repositorioApi';
import * as local from './repositorioLocal';

export const usaApi = Boolean(import.meta.env.VITE_API_URL);
const elegido = usaApi ? api : local;

export const { obtenerDatos, crearEjercicio, guardarPlan, activarPlan, guardarRegistro, marcarSalteado } = elegido;
export const guardarClave = usaApi ? api.guardarClave : () => {};
