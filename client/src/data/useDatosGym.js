import { useCallback, useEffect, useState } from 'react';
import * as repositorio from './repositorio';

/** Carga los datos y expone las acciones. Después de cada cambio vuelve a leer del repositorio. */
export function useDatosGym() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);

  const recargar = useCallback(async () => {
    try {
      setDatos(await repositorio.obtenerDatos());
    } catch (e) {
      setError(e);
    }
  }, []);

  // Carga inicial
  useEffect(() => {
    let vigente = true;
    repositorio
      .obtenerDatos()
      .then((d) => vigente && setDatos(d))
      .catch((e) => vigente && setError(e));
    return () => {
      vigente = false;
    };
  }, []);

  const ejecutar = async (accion) => {
    try {
      const resultado = await accion();
      await recargar();
      return resultado;
    } catch (e) {
      setError(e);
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

  return { datos, error, acciones };
}
