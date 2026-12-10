// Consultas puras sobre los datos (sin estado ni almacenamiento).

/** Para comparar nombres: sin tildes, sin mayúsculas, sin espacios de más. */
export const normalizar = (texto) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ');

export const buscarRegistro = (registros, planId, semana, diaId, ejercicioId) =>
  registros.find(
    (r) => r.planId === planId && r.semana === semana && r.diaId === diaId && r.ejercicioId === ejercicioId
  );

export const estaSalteado = (salteados, planId, semana, diaId) =>
  salteados.some((s) => s.planId === planId && s.semana === semana && s.diaId === diaId);

/**
 * Último registro de un ejercicio antes de (planId, semana), mirando también meses anteriores.
 * Sirve de referencia al anotar y para calcular la diferencia en el histórico.
 */
export const ultimoRegistroAnterior = (registros, ejercicioId, planId, semana) => {
  let mejor = null;
  for (const r of registros) {
    if (r.ejercicioId !== ejercicioId) continue;
    const esAnterior = r.planId < planId || (r.planId === planId && r.semana < semana);
    if (!esAnterior) continue;
    if (!mejor || r.planId > mejor.planId || (r.planId === mejor.planId && r.semana > mejor.semana)) {
      mejor = r;
    }
  }
  return mejor;
};

const diaResuelto = (dia, plan, semana, registros, salteados) =>
  estaSalteado(salteados, plan.id, semana, dia.id) ||
  dia.ejercicios.every((ex) => buscarRegistro(registros, plan.id, semana, dia.id, ex.ejercicioId));

/**
 * Dónde abrir el tracker: la última semana con actividad (o la siguiente si ya está
 * cerrada) y, dentro de ella, el primer día sin terminar ni marcado como salteado.
 */
export const posicionInicial = (plan, registros, salteados) => {
  if (!plan || plan.dias.length === 0) return { semana: 1, diaId: undefined };

  let ultimaSemana = 0;
  for (const x of [...registros, ...salteados]) {
    if (x.planId === plan.id && x.semana > ultimaSemana) ultimaSemana = x.semana;
  }
  let semana = Math.min(Math.max(ultimaSemana, 1), plan.totalSemanas);
  const resuelta = (s) => plan.dias.every((d) => diaResuelto(d, plan, s, registros, salteados));
  if (ultimaSemana > 0 && resuelta(semana) && semana < plan.totalSemanas) semana += 1;

  const dia = plan.dias.find((d) => !diaResuelto(d, plan, semana, registros, salteados)) ?? plan.dias[0];
  return { semana, diaId: dia.id };
};

/**
 * Registros y días salteados de un plan que quedarían sin lugar si se guarda así
 * (semanas, días o ejercicios que ya no están).
 */
export const datosHuerfanos = (plan, registros, salteados) => {
  const valido = (semana, diaId, ejercicioId) =>
    semana <= plan.totalSemanas &&
    plan.dias.some(
      (d) => d.id === diaId && (ejercicioId === undefined || d.ejercicios.some((e) => e.ejercicioId === ejercicioId))
    );
  return {
    registros: registros.filter((r) => r.planId === plan.id && !valido(r.semana, r.diaId, r.ejercicioId)),
    salteados: salteados.filter((s) => s.planId === plan.id && !valido(s.semana, s.diaId)),
  };
};
