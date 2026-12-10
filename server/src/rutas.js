import { Router } from 'express';
import * as repositorio from './repositorio.js';
import {
  esquemaEjercicio,
  esquemaPlan,
  esquemaPlanActivo,
  esquemaRegistro,
  idMes,
  paramsDia,
  paramsRegistro,
} from './validacion.js';

export const rutas = Router();

// Todo junto: catálogo, planes, mes activo, registros y días salteados.
rutas.get('/datos', async (req, res) => {
  res.json(await repositorio.obtenerDatos());
});

rutas.post('/ejercicios', async (req, res) => {
  const { nombre } = esquemaEjercicio.parse(req.body);
  res.status(201).json(await repositorio.crearEjercicio(nombre));
});

// Crea o reemplaza el plan de un mes. Body: { totalSemanas, dias, activar? }
rutas.put('/planes/:planId', async (req, res) => {
  const planId = idMes.parse(req.params.planId);
  const { activar, ...plan } = esquemaPlan.parse(req.body);
  res.json(await repositorio.guardarPlan({ id: planId, ...plan }, { activar }));
});

rutas.put('/plan-activo', async (req, res) => {
  const { planId } = esquemaPlanActivo.parse(req.body);
  await repositorio.activarPlan(planId);
  res.status(204).end();
});

// Body: { peso, reps, nota? }
rutas.put('/registros/:planId/:semana/:diaId/:ejercicioId', async (req, res) => {
  const clave = paramsRegistro.parse(req.params);
  const datos = esquemaRegistro.parse(req.body);
  res.json(await repositorio.guardarRegistro({ ...clave, ...datos }));
});

rutas.put('/salteados/:planId/:semana/:diaId', async (req, res) => {
  await repositorio.marcarSalteado(paramsDia.parse(req.params), true);
  res.status(204).end();
});

rutas.delete('/salteados/:planId/:semana/:diaId', async (req, res) => {
  await repositorio.marcarSalteado(paramsDia.parse(req.params), false);
  res.status(204).end();
});
