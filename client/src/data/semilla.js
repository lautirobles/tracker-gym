// Datos de ejemplo mientras no exista el backend. Único lugar con datos hardcodeados.

const catalogo = [
  { id: 'ej-press-banca', nombre: 'Press Banca Plano' },
  { id: 'ej-press-inclinado', nombre: 'Press Inclinado Mancuerna' },
  { id: 'ej-aperturas', nombre: 'Aperturas con Mancuerna' },
  { id: 'ej-fondos', nombre: 'Fondos' },
  { id: 'ej-remo-barra', nombre: 'Remo con Barra' },
  { id: 'ej-jalon', nombre: 'Jalón al Pecho' },
  { id: 'ej-sentadilla', nombre: 'Sentadilla Trasera' },
  { id: 'ej-prensa', nombre: 'Prensa' },
  { id: 'ej-press-militar', nombre: 'Press Militar' },
];

const ej = (ejercicioId, seriesMeta, esClave = false) => ({ ejercicioId, seriesMeta, esClave });

const diasPierna = {
  id: 'd3',
  nombre: 'Pierna y Hombro',
  ejercicios: [ej('ej-sentadilla', '4x6', true), ej('ej-prensa', '3x10'), ej('ej-press-militar', '4x8', true)],
};
const diasEspalda = {
  id: 'd2',
  nombre: 'Espalda y Bíceps',
  ejercicios: [ej('ej-remo-barra', '4x8', true), ej('ej-jalon', '3x10')],
};

const planes = [
  {
    id: '2026-10',
    totalSemanas: 5,
    dias: [
      {
        id: 'd1',
        nombre: 'Pecho y Tríceps',
        ejercicios: [ej('ej-press-banca', '4x8', true), ej('ej-press-inclinado', '3x10'), ej('ej-fondos', '3x10', true)],
      },
      diasEspalda,
      diasPierna,
    ],
  },
  {
    id: '2026-11',
    totalSemanas: 5,
    dias: [
      {
        id: 'd1',
        nombre: 'Pecho y Tríceps',
        ejercicios: [ej('ej-press-banca', '4x8', true), ej('ej-aperturas', '3x12'), ej('ej-fondos', '3x10', true)],
      },
      diasEspalda,
      diasPierna,
    ],
  },
];

// Pesos por semana; null = esa semana no se anotó.
const anotar = (planId, diaId, ejercicioId, reps, pesos) =>
  pesos
    .map((peso, i) => (peso === null ? null : { planId, semana: i + 1, diaId, ejercicioId, peso, reps }))
    .filter(Boolean);

const registros = [
  ...anotar('2026-10', 'd1', 'ej-press-banca', 8, [75, 77.5, null, 80, 80]),
  ...anotar('2026-10', 'd1', 'ej-press-inclinado', 10, [22, 22, null, 24, 24]),
  ...anotar('2026-10', 'd1', 'ej-fondos', 10, [0, 0, null, 5, 5]),
  ...anotar('2026-10', 'd2', 'ej-remo-barra', 8, [60, 62.5, 65, 65, 67.5]),
  ...anotar('2026-10', 'd2', 'ej-jalon', 10, [50, 50, 55, 55, 55]),
  ...anotar('2026-10', 'd3', 'ej-sentadilla', 6, [90, 92.5, 95, null, 97.5]),
  ...anotar('2026-10', 'd3', 'ej-prensa', 10, [140, 150, 150, null, 160]),
  ...anotar('2026-10', 'd3', 'ej-press-militar', 8, [40, 40, 42.5, null, 42.5]),

  ...anotar('2026-11', 'd1', 'ej-press-banca', 8, [82.5, 82.5]),
  ...anotar('2026-11', 'd1', 'ej-aperturas', 12, [14, 16]),
  ...anotar('2026-11', 'd1', 'ej-fondos', 10, [5, 7.5]),
  ...anotar('2026-11', 'd2', 'ej-remo-barra', 8, [67.5, 70]),
  ...anotar('2026-11', 'd2', 'ej-jalon', 10, [55, 57.5]),
  ...anotar('2026-11', 'd3', 'ej-sentadilla', 6, [100, 100]),
  ...anotar('2026-11', 'd3', 'ej-prensa', 10, [160, 170]),
  ...anotar('2026-11', 'd3', 'ej-press-militar', 8, [45, 45]),
];

const conNota = registros.find(
  (r) => r.planId === '2026-10' && r.semana === 5 && r.ejercicioId === 'ej-press-banca'
);
conNota.nota = 'La próxima subir a 82,5';

const salteados = [
  { planId: '2026-10', semana: 3, diaId: 'd1' },
  { planId: '2026-10', semana: 4, diaId: 'd3' },
];

/** @type {import('./modelo').DatosGym} */
export const datosSemilla = {
  catalogo,
  planes,
  planActivoId: '2026-11',
  registros,
  salteados,
};
