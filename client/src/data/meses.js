// Un plan se identifica por su mes: "AAAA-MM" (ej. "2026-11"). Ordena bien como texto.

export const NOMBRES_MES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export const idMes = (anio, mes) => `${anio}-${String(mes).padStart(2, '0')}`;

export const partesMes = (id) => {
  const [anio, mes] = id.split('-').map(Number);
  return { anio, mes };
};

export const mesActualId = () => {
  const hoy = new Date();
  return idMes(hoy.getFullYear(), hoy.getMonth() + 1);
};

/** "Noviembre 2026" */
export const nombreMes = (id) => {
  const { anio, mes } = partesMes(id);
  return `${NOMBRES_MES[mes - 1]} ${anio}`;
};

/** "nov 26" */
export const nombreMesCorto = (id) => {
  const { anio, mes } = partesMes(id);
  return `${NOMBRES_MES[mes - 1].slice(0, 3).toLowerCase()} ${String(anio).slice(2)}`;
};

/** 82.5 -> "82,5" */
export const formatearPeso = (n) => n.toLocaleString('es-AR', { maximumFractionDigits: 2 });
