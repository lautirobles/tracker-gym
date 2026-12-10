// Acceso a PostgreSQL. Las funciones son las mismas que client/src/data/repositorio.js.
import { pool, enTransaccion } from './db/pool.js';
import { ErrorHttp } from './errores.js';

/** Para comparar nombres: sin tildes, sin mayúsculas, sin espacios de más (igual que en el cliente). */
const normalizar = (texto) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ');

/** Todo lo que necesita el cliente, con la forma de DatosGym. */
export async function obtenerDatos() {
  const [catalogo, planes, dias, ejerciciosDia, registros, salteados, configuracion] = await Promise.all([
    pool.query('SELECT id, nombre FROM ejercicios ORDER BY nombre'),
    pool.query('SELECT id, total_semanas FROM planes ORDER BY id'),
    pool.query('SELECT plan_id, id, nombre FROM dias_plan ORDER BY plan_id, posicion'),
    pool.query(
      'SELECT plan_id, dia_id, ejercicio_id, series_meta, es_clave FROM ejercicios_dia ORDER BY plan_id, dia_id, posicion'
    ),
    pool.query('SELECT plan_id, semana, dia_id, ejercicio_id, peso, reps, nota FROM registros'),
    pool.query('SELECT plan_id, semana, dia_id FROM dias_salteados'),
    pool.query('SELECT plan_activo_id FROM configuracion'),
  ]);

  const porPlan = new Map(
    planes.rows.map((p) => [p.id, { id: p.id, totalSemanas: p.total_semanas, dias: [] }])
  );
  const porDia = new Map();
  for (const d of dias.rows) {
    const dia = { id: d.id, nombre: d.nombre, ejercicios: [] };
    porPlan.get(d.plan_id).dias.push(dia);
    porDia.set(`${d.plan_id}|${d.id}`, dia);
  }
  for (const e of ejerciciosDia.rows) {
    porDia.get(`${e.plan_id}|${e.dia_id}`).ejercicios.push({
      ejercicioId: e.ejercicio_id,
      seriesMeta: e.series_meta,
      esClave: e.es_clave,
    });
  }

  return {
    catalogo: catalogo.rows,
    planes: [...porPlan.values()],
    planActivoId: configuracion.rows[0]?.plan_activo_id ?? null,
    registros: registros.rows.map((r) => ({
      planId: r.plan_id,
      semana: r.semana,
      diaId: r.dia_id,
      ejercicioId: r.ejercicio_id,
      peso: r.peso,
      reps: r.reps,
      ...(r.nota ? { nota: r.nota } : {}),
    })),
    salteados: salteados.rows.map((s) => ({ planId: s.plan_id, semana: s.semana, diaId: s.dia_id })),
  };
}

/** Agrega un ejercicio al catálogo. Si ya existe uno con el mismo nombre, devuelve ese. */
export async function crearEjercicio(nombre) {
  const limpio = nombre.trim().replace(/\s+/g, ' ');
  // El DO UPDATE sin cambios hace que RETURNING devuelva la fila existente.
  const { rows } = await pool.query(
    `INSERT INTO ejercicios (nombre, nombre_normalizado) VALUES ($1, $2)
     ON CONFLICT (nombre_normalizado) DO UPDATE SET nombre = ejercicios.nombre
     RETURNING id, nombre`,
    [limpio, normalizar(limpio)]
  );
  return rows[0];
}

/**
 * Crea o reemplaza el plan de un mes. Se actualiza lo que cambió (no se borra y recrea),
 * así los registros de días y ejercicios que siguen en el plan se conservan. Los que
 * quedan sin lugar se borran por las claves foráneas en cascada.
 */
export async function guardarPlan(plan, { activar = false } = {}) {
  return enTransaccion(async (c) => {
    await c.query(
      `INSERT INTO planes (id, total_semanas) VALUES ($1, $2)
       ON CONFLICT (id) DO UPDATE SET total_semanas = EXCLUDED.total_semanas, actualizado_en = now()`,
      [plan.id, plan.totalSemanas]
    );

    await c.query('DELETE FROM dias_plan WHERE plan_id = $1 AND NOT (id = ANY($2::text[]))', [
      plan.id,
      plan.dias.map((d) => d.id),
    ]);

    for (const [posicionDia, dia] of plan.dias.entries()) {
      await c.query(
        `INSERT INTO dias_plan (plan_id, id, posicion, nombre) VALUES ($1, $2, $3, $4)
         ON CONFLICT (plan_id, id) DO UPDATE SET posicion = EXCLUDED.posicion, nombre = EXCLUDED.nombre`,
        [plan.id, dia.id, posicionDia, dia.nombre]
      );

      await c.query(
        'DELETE FROM ejercicios_dia WHERE plan_id = $1 AND dia_id = $2 AND NOT (ejercicio_id = ANY($3::text[]))',
        [plan.id, dia.id, dia.ejercicios.map((e) => e.ejercicioId)]
      );

      for (const [posicion, ex] of dia.ejercicios.entries()) {
        await c.query(
          `INSERT INTO ejercicios_dia (plan_id, dia_id, ejercicio_id, posicion, series_meta, es_clave)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (plan_id, dia_id, ejercicio_id) DO UPDATE
             SET posicion = EXCLUDED.posicion, series_meta = EXCLUDED.series_meta, es_clave = EXCLUDED.es_clave`,
          [plan.id, dia.id, ex.ejercicioId, posicion, ex.seriesMeta, ex.esClave]
        );
      }
    }

    // Semanas que ya no existen
    await c.query('DELETE FROM registros WHERE plan_id = $1 AND semana > $2', [plan.id, plan.totalSemanas]);
    await c.query('DELETE FROM dias_salteados WHERE plan_id = $1 AND semana > $2', [plan.id, plan.totalSemanas]);

    await c.query('UPDATE configuracion SET plan_activo_id = $1 WHERE $2 OR plan_activo_id IS NULL', [
      plan.id,
      activar,
    ]);
    return plan;
  });
}

export async function activarPlan(planId) {
  const { rowCount } = await pool.query(
    'UPDATE configuracion SET plan_activo_id = $1 WHERE EXISTS (SELECT 1 FROM planes WHERE id = $1)',
    [planId]
  );
  if (rowCount === 0) throw new ErrorHttp(404, 'No existe un plan para ese mes.');
}

/** La semana tiene que existir en el plan (el día y el ejercicio los controlan las claves foráneas). */
async function verificarSemana(c, planId, semana) {
  const { rows } = await c.query('SELECT total_semanas FROM planes WHERE id = $1', [planId]);
  if (rows.length === 0) throw new ErrorHttp(404, 'No existe un plan para ese mes.');
  if (semana > rows[0].total_semanas) throw new ErrorHttp(400, 'Esa semana no existe en el plan.');
}

/** Guarda lo hecho en un ejercicio. Si el día estaba marcado como salteado, lo desmarca. */
export async function guardarRegistro(registro) {
  const { planId, semana, diaId, ejercicioId, peso, reps, nota } = registro;
  return enTransaccion(async (c) => {
    await verificarSemana(c, planId, semana);
    await c.query(
      `INSERT INTO registros (plan_id, semana, dia_id, ejercicio_id, peso, reps, nota)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (plan_id, semana, dia_id, ejercicio_id) DO UPDATE
         SET peso = EXCLUDED.peso, reps = EXCLUDED.reps, nota = EXCLUDED.nota, actualizado_en = now()`,
      [planId, semana, diaId, ejercicioId, peso, reps, nota || null]
    );
    await c.query('DELETE FROM dias_salteados WHERE plan_id = $1 AND semana = $2 AND dia_id = $3', [
      planId,
      semana,
      diaId,
    ]);
    return registro;
  });
}

/** Marca (o desmarca) un día como no hecho esa semana. Marcarlo borra lo anotado ese día. */
export async function marcarSalteado({ planId, semana, diaId }, salteado) {
  return enTransaccion(async (c) => {
    if (!salteado) {
      await c.query('DELETE FROM dias_salteados WHERE plan_id = $1 AND semana = $2 AND dia_id = $3', [
        planId,
        semana,
        diaId,
      ]);
      return;
    }
    await verificarSemana(c, planId, semana);
    await c.query(
      `INSERT INTO dias_salteados (plan_id, semana, dia_id) VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING`,
      [planId, semana, diaId]
    );
    await c.query('DELETE FROM registros WHERE plan_id = $1 AND semana = $2 AND dia_id = $3', [
      planId,
      semana,
      diaId,
    ]);
  });
}
