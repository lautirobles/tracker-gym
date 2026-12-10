// Repositorio contra la API (server/). Mismas funciones que repositorioLocal.js.

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
const CLAVE_TOKEN = 'gym_api_token';

export class ErrorApi extends Error {
  /** estado 0 = no hubo respuesta (sin conexión o servidor caído) */
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}

export const guardarClave = (clave) => localStorage.setItem(CLAVE_TOKEN, clave.trim());

async function pedir(metodo, ruta, body) {
  const token = localStorage.getItem(CLAVE_TOKEN);
  let respuesta;
  try {
    respuesta = await fetch(`${BASE}/api${ruta}`, {
      method: metodo,
      headers: {
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ErrorApi(0, 'No hay conexión con el servidor. Revisá tu internet y probá de nuevo.');
  }

  if (respuesta.status === 204) return null;
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) throw new ErrorApi(respuesta.status, datos?.error ?? `Error ${respuesta.status}`);
  return datos;
}

const ruta = (...partes) => partes.map((p) => encodeURIComponent(p)).join('/');

export const obtenerDatos = () => pedir('GET', '/datos');

export const crearEjercicio = (nombre) => pedir('POST', '/ejercicios', { nombre });

export const guardarPlan = ({ id, totalSemanas, dias }, { activar = false } = {}) =>
  pedir('PUT', `/planes/${ruta(id)}`, { totalSemanas, dias, activar });

export const activarPlan = (planId) => pedir('PUT', '/plan-activo', { planId });

export const guardarRegistro = ({ planId, semana, diaId, ejercicioId, peso, reps, nota }) =>
  pedir('PUT', `/registros/${ruta(planId, semana, diaId, ejercicioId)}`, { peso, reps, nota });

export const marcarSalteado = ({ planId, semana, diaId }, salteado) =>
  pedir(salteado ? 'PUT' : 'DELETE', `/salteados/${ruta(planId, semana, diaId)}`);
