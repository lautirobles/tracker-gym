// Repositorio sin backend: guarda todo en localStorage. Se usa cuando no hay VITE_API_URL
// (para probar el frontend solo). Mismas funciones que repositorioApi.js.
import { datosSemilla } from './semilla';
import { datosHuerfanos, normalizar } from './consultas';
import { crearId } from './ids';

const CLAVE = 'gym_datos_v1';

/** @returns {import('./modelo').DatosGym} */
const leer = () => {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) return JSON.parse(guardado);
  } catch {
    // Si el JSON está roto, se arranca de nuevo con la semilla.
  }
  return structuredClone(datosSemilla);
};

const escribir = (datos) => localStorage.setItem(CLAVE, JSON.stringify(datos));

const mismoDia = (a, b) => a.planId === b.planId && a.semana === b.semana && a.diaId === b.diaId;

export async function obtenerDatos() {
  return leer();
}

/** Agrega un ejercicio al catálogo. Si ya existe uno con el mismo nombre, devuelve ese. */
export async function crearEjercicio(nombre) {
  const datos = leer();
  const limpio = nombre.trim().replace(/\s+/g, ' ');
  const existente = datos.catalogo.find((e) => normalizar(e.nombre) === normalizar(limpio));
  if (existente) return existente;

  const nuevo = { id: crearId('ej'), nombre: limpio };
  datos.catalogo.push(nuevo);
  escribir(datos);
  return nuevo;
}

/**
 * Crea o reemplaza el plan de un mes. Borra los registros que quedan sin lugar
 * (semanas, días o ejercicios quitados).
 */
export async function guardarPlan(plan, { activar = false } = {}) {
  const datos = leer();
  const huerfanos = datosHuerfanos(plan, datos.registros, datos.salteados);
  datos.registros = datos.registros.filter((r) => !huerfanos.registros.includes(r));
  datos.salteados = datos.salteados.filter((s) => !huerfanos.salteados.includes(s));

  datos.planes = [...datos.planes.filter((p) => p.id !== plan.id), plan].sort((a, b) =>
    a.id.localeCompare(b.id)
  );
  if (activar || !datos.planActivoId) datos.planActivoId = plan.id;
  escribir(datos);
  return plan;
}

export async function activarPlan(planId) {
  const datos = leer();
  datos.planActivoId = planId;
  escribir(datos);
}

/** Guarda lo hecho en un ejercicio. Si el día estaba marcado como salteado, lo desmarca. */
export async function guardarRegistro(registro) {
  const datos = leer();
  datos.registros = datos.registros.filter(
    (r) => !(mismoDia(r, registro) && r.ejercicioId === registro.ejercicioId)
  );
  datos.registros.push(registro);
  datos.salteados = datos.salteados.filter((s) => !mismoDia(s, registro));
  escribir(datos);
  return registro;
}

/** Marca (o desmarca) un día del plan como no hecho esa semana. Marcarlo borra lo anotado ese día. */
export async function marcarSalteado(dia, salteado) {
  const datos = leer();
  datos.salteados = datos.salteados.filter((s) => !mismoDia(s, dia));
  if (salteado) {
    datos.salteados.push({ planId: dia.planId, semana: dia.semana, diaId: dia.diaId });
    datos.registros = datos.registros.filter((r) => !mismoDia(r, dia));
  }
  escribir(datos);
}
