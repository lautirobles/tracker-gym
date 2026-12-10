// Esquemas de entrada. Mismos nombres de campos que usa el cliente (client/src/data/modelo.js).
import { z } from 'zod';

const id = z.string().trim().min(1).max(64);
export const idMes = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Tiene que ser AAAA-MM');
const semana = z.coerce.number().int().min(1).max(8);

const sinRepetidos = (lista) => new Set(lista).size === lista.length;

const ejercicioPlan = z.object({
  ejercicioId: id,
  seriesMeta: z.string().trim().min(1).max(20),
  esClave: z.boolean(),
});

const diaPlan = z
  .object({
    id,
    nombre: z.string().trim().min(1).max(60),
    ejercicios: z.array(ejercicioPlan).max(30),
  })
  .refine((d) => sinRepetidos(d.ejercicios.map((e) => e.ejercicioId)), {
    message: 'Un ejercicio no puede estar dos veces en el mismo día',
    path: ['ejercicios'],
  });

export const esquemaPlan = z
  .object({
    totalSemanas: z.number().int().min(1).max(8),
    dias: z.array(diaPlan).min(1).max(7),
    activar: z.boolean().default(false),
  })
  .refine((p) => sinRepetidos(p.dias.map((d) => d.id)), {
    message: 'Hay días con el mismo id',
    path: ['dias'],
  });

export const esquemaPlanActivo = z.object({ planId: idMes });

export const esquemaEjercicio = z.object({ nombre: z.string().trim().min(1).max(80) });

export const paramsDia = z.object({ planId: idMes, semana, diaId: id });
export const paramsRegistro = paramsDia.extend({ ejercicioId: id });

export const esquemaRegistro = z.object({
  peso: z.number().min(0).max(1000),
  reps: z.number().int().min(1).max(1000),
  nota: z.string().trim().max(120).optional(),
});
