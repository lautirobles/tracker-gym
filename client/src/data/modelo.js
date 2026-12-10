// Forma de los datos. Es el contrato que después va a respetar el backend.

/**
 * Ejercicio del catálogo. El id es estable entre meses: así se sigue la evolución.
 * @typedef {{ id: string, nombre: string }} Ejercicio
 */

/**
 * Ejercicio dentro de un día del plan.
 * @typedef {{ ejercicioId: string, seriesMeta: string, esClave: boolean }} EjercicioPlan
 */

/**
 * @typedef {{ id: string, nombre: string, ejercicios: EjercicioPlan[] }} DiaPlan
 */

/**
 * Plan de un mes. id = "AAAA-MM" (un plan por mes).
 * @typedef {{ id: string, totalSemanas: number, dias: DiaPlan[] }} Plan
 */

/**
 * Lo que hiciste en un ejercicio, una semana, en un día del plan.
 * @typedef {{ planId: string, semana: number, diaId: string, ejercicioId: string,
 *             peso: number, reps: number, nota?: string }} Registro
 */

/**
 * Un día del plan que no hiciste esa semana.
 * @typedef {{ planId: string, semana: number, diaId: string }} DiaSalteado
 */

/**
 * @typedef {{ catalogo: Ejercicio[], planes: Plan[], planActivoId: string | null,
 *             registros: Registro[], salteados: DiaSalteado[] }} DatosGym
 */

export {};
