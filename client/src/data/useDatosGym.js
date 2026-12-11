import { useCallback, useEffect, useState } from 'react';
import * as repositorio from './repositorio';

/**
 * Carga los datos y expone las acciones. Después de cada cambio vuelve a leer del repositorio.
 * Si la API responde 401, pide la clave (necesitaClave) en vez de mostrar un error.
 */
export function useDatosGym() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [necesitaClave, setNecesitaClave] = useState(false);

  const registrarError = useCallback((e) => {
    // 401 = falta o es incorrecta la clave; 429 = demasiados intentos (lo explica la pantalla de la clave)
    if (e?.estado === 401 || e?.estado === 429) setNecesitaClave(true);
    else setError(e);
  }, []);

  /** Devuelve true si pudo leer los datos; si no, el error. */
  const recargar = useCallback(async () => {
    try {
      setDatos(await repositorio.obtenerDatos());
      setNecesitaClave(false);
      setError(null);
      return true;
    } catch (e) {
      registrarError(e);
      return e;
    }
  }, [registrarError]);

  // Carga inicial
  useEffect(() => {
    let vigente = true;
    repositorio
      .obtenerDatos()
      .then((d) => vigente && setDatos(d))
      .catch((e) => vigente && registrarError(e));
    return () => {
      vigente = false;
    };
  }, [registrarError]);

  /** Corre una acción y recarga. Si falla, muestra el error y lo vuelve a lanzar para que la pantalla no dé el cambio por hecho. */
  const ejecutar = async (accion) => {
    setError(null);
    try {
      const resultado = await accion();
      await recargar();
      return resultado;
    } catch (e) {
      registrarError(e);
      throw e;
    }
  };

  const acciones = {
    crearEjercicio: (nombre) => ejecutar(() => repositorio.crearEjercicio(nombre)),
    guardarPlan: (plan, opciones) => ejecutar(() => repositorio.guardarPlan(plan, opciones)),
    activarPlan: (planId) => ejecutar(() => repositorio.activarPlan(planId)),
    guardarRegistro: (registro) => ejecutar(() => repositorio.guardarRegistro(registro)),
    marcarSalteado: (dia, salteado) => ejecutar(() => repositorio.marcarSalteado(dia, salteado)),
  };

  /** Prueba una clave. Devuelve true si entró; si no, el error (estado 401 o 429). */
  const ingresarClave = async (clave) => {
    repositorio.guardarClave(clave);
    setError(null);
    return recargar();
  };

  return {
    datos,
    error,
    necesitaClave,
    usaApi: repositorio.usaApi,
    acciones,
    ingresarClave,
    reintentar: recargar,
    cerrarError: () => setError(null),
  };
}
