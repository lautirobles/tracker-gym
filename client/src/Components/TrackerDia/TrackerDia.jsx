import { useState } from 'react';
import { IconoCheck } from '../Compartido/Iconos';
import {
  buscarRegistro,
  estaSalteado,
  posicionInicial,
  ultimoRegistroAnterior,
} from '../../data/consultas';
import { formatearPeso, nombreMesCorto } from '../../data/meses';

const campo =
  'w-full h-[58px] pt-3 bg-papel-2 border-2 border-tinta text-center font-hand font-bold text-3xl text-birome placeholder:text-lapiz placeholder:font-normal focus:outline-none focus-visible:outline-3 focus-visible:outline-birome focus-visible:outline-offset-2';
const rotuloCampo =
  'absolute left-2 top-1 text-[10px] font-bold uppercase tracking-[0.1em] text-tinta-dim pointer-events-none';
const botonTexto =
  'min-h-11 px-2 -mx-2 font-bold uppercase tracking-[0.08em] text-xs text-tinta-dim hover:text-birome transition-colors';

export default function TrackerDia({ plan, catalogo, registros, salteados, onGuardarRegistro, onMarcarSalteado }) {
  // Arranca en la semana y el día donde quedaste
  const [semanaActiva, setSemanaActiva] = useState(() => posicionInicial(plan, registros, salteados).semana);
  const [diaIdActivo, setDiaIdActivo] = useState(() => posicionInicial(plan, registros, salteados).diaId);

  // Lo tipeado y no guardado, por semana + día + ejercicio: { peso, reps, nota }
  const [inputs, setInputs] = useState({});
  const [errores, setErrores] = useState({});
  const [notasAbiertas, setNotasAbiertas] = useState({});
  // Qué se está guardando ahora (clave de ejercicio o 'dia'), para no mandar dos veces lo mismo
  const [guardando, setGuardando] = useState(null);

  /** Corre un guardado. Si falla, el error lo muestra App y lo tipeado queda como estaba. */
  const guardar = async (que, accion) => {
    setGuardando(que);
    try {
      await accion();
      return true;
    } catch {
      return false;
    } finally {
      setGuardando(null);
    }
  };

  if (!plan || plan.dias.length === 0) {
    return (
      <div className="pl-[60px] pr-4 py-16">
        <p className="sobre-papel inline-block font-bold text-2xl uppercase">Todavía no hay plan</p>
        <p className="sobre-papel mt-2 text-tinta-dim">Armá tu mes en la pestaña Plan para empezar a registrar.</p>
      </div>
    );
  }

  const nombres = new Map(catalogo.map((e) => [e.id, e.nombre]));
  const diaActual = plan.dias.find((d) => d.id === diaIdActivo) || plan.dias[0];
  const clave = (ejercicioId) => `${semanaActiva}|${diaActual.id}|${ejercicioId}`;

  const registroDe = (diaId, ejercicioId) => buscarRegistro(registros, plan.id, semanaActiva, diaId, ejercicioId);
  const salteado = estaSalteado(salteados, plan.id, semanaActiva, diaActual.id);
  const registrados = diaActual.ejercicios.filter((ex) => registroDe(diaActual.id, ex.ejercicioId)).length;

  const handleInputChange = (k, campoNombre, valor) => {
    setErrores((prev) => ({ ...prev, [k]: false }));
    setInputs((prev) => ({ ...prev, [k]: { ...prev[k], [campoNombre]: valor } }));
  };

  const descartarInput = (k) =>
    setInputs((prev) => {
      const { [k]: _omitido, ...resto } = prev;
      return resto;
    });

  const handleGuardar = async (ejercicioId, form) => {
    const k = clave(ejercicioId);
    const peso = parseFloat(String(form.peso).replace(',', '.'));
    const reps = parseInt(form.reps, 10);
    if (Number.isNaN(peso) || peso < 0 || Number.isNaN(reps) || reps <= 0) {
      setErrores((prev) => ({ ...prev, [k]: true }));
      return;
    }
    const nota = String(form.nota).trim();
    const ok = await guardar(k, () =>
      onGuardarRegistro({
        planId: plan.id,
        semana: semanaActiva,
        diaId: diaActual.id,
        ejercicioId,
        peso,
        reps,
        ...(nota ? { nota } : {}),
      })
    );
    // Una vez guardado, el registro manda sobre lo tipeado
    if (ok) descartarInput(k);
  };

  const handleMarcarSalteado = async () => {
    if (
      registrados > 0 &&
      !window.confirm(
        `Ya anotaste ${registrados} ${registrados === 1 ? 'ejercicio' : 'ejercicios'} en este día. Si lo marcás como "no fui" se borran. ¿Seguís?`
      )
    ) {
      return;
    }
    await guardar('dia', () =>
      onMarcarSalteado({ planId: plan.id, semana: semanaActiva, diaId: diaActual.id }, true)
    );
  };

  const handleDeshacerSalteado = () =>
    guardar('dia', () => onMarcarSalteado({ planId: plan.id, semana: semanaActiva, diaId: diaActual.id }, false));

  return (
    <div className="pl-[60px] pr-4 pt-3 max-w-xl">
      <section aria-labelledby="t-semana">
        <h2 id="t-semana" className="sobre-papel inline-block text-xs font-bold uppercase tracking-[0.14em] text-tinta-dim mt-2 mb-1.5">
          Semana
        </h2>
        <div
          className="grid border-2 border-tinta bg-papel"
          style={{ gridTemplateColumns: `repeat(${plan.totalSemanas}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: plan.totalSemanas }, (_, i) => i + 1).map((sem) => {
            const activa = semanaActiva === sem;
            return (
              <button
                key={sem}
                type="button"
                onClick={() => setSemanaActiva(sem)}
                aria-pressed={activa}
                aria-label={`Semana ${sem}`}
                className={`h-12 font-hand text-2xl border-r-2 border-tinta last:border-r-0 transition-colors ${
                  activa ? 'bg-tinta text-papel' : 'text-birome hover:bg-papel-2'
                }`}
              >
                {sem}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="t-dia" className="mt-3">
        <h2 id="t-dia" className="sobre-papel inline-block text-xs font-bold uppercase tracking-[0.14em] text-tinta-dim mb-1.5">
          Rutina de hoy
        </h2>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {plan.dias.map((d) => {
            const activo = diaActual.id === d.id;
            const noFue = estaSalteado(salteados, plan.id, semanaActiva, d.id);
            const completo =
              !noFue && d.ejercicios.length > 0 && d.ejercicios.every((ex) => registroDe(d.id, ex.ejercicioId));
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDiaIdActivo(d.id)}
                aria-pressed={activo}
                aria-label={`${d.nombre}${noFue ? ', no fui' : completo ? ', completo' : ''}`}
                className={`h-11 px-3 shrink-0 whitespace-nowrap border-2 font-bold uppercase tracking-[0.05em] text-sm transition-colors ${
                  activo ? 'bg-birome border-birome text-white' : 'bg-papel border-tinta hover:bg-papel-2'
                } ${noFue ? 'line-through decoration-2 decoration-correccion' : ''}`}
              >
                {d.nombre}
                {completo && <span className="ml-1.5 font-hand normal-case" aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-5 flex items-end justify-between gap-3">
        <h2 className="sobre-papel font-bold uppercase text-[26px] tracking-[0.04em] leading-none pr-2">{diaActual.nombre}</h2>
        <span className="sobre-papel font-hand text-base text-tinta-dim tnum shrink-0">
          {salteado ? 'no fui' : `${registrados}/${diaActual.ejercicios.length} anotados`}
        </span>
      </div>

      {salteado ? (
        <div className="mt-3 border-2 border-dashed border-correccion bg-papel-2 p-4">
          <p className="font-hand font-bold text-3xl text-correccion -rotate-2 origin-left">No fui</p>
          <p className="mt-1 text-tinta-dim">
            Este día queda marcado como salteado en la semana {semanaActiva}.
          </p>
          <button
            type="button"
            onClick={handleDeshacerSalteado}
            disabled={guardando === 'dia'}
            className="mt-3 disabled:opacity-60 h-11 px-4 border-2 border-tinta bg-papel font-bold uppercase tracking-[0.08em] text-sm hover:bg-tinta hover:text-papel transition-colors"
          >
            Deshacer
          </button>
        </div>
      ) : (
        <>
          <ul className="mt-2">
            {diaActual.ejercicios.length === 0 && (
              <li className="sobre-papel inline-block py-6 pr-2 text-tinta-dim border-t-2 border-tinta w-full">
                Este día no tiene ejercicios. Agregalos en la pestaña Plan.
              </li>
            )}
            {diaActual.ejercicios.map((ex) => {
              const k = clave(ex.ejercicioId);
              const nombre = nombres.get(ex.ejercicioId) ?? 'Ejercicio';
              const registro = registroDe(diaActual.id, ex.ejercicioId);
              const anterior = ultimoRegistroAnterior(registros, ex.ejercicioId, plan.id, semanaActiva);
              const cuandoAnterior = anterior
                ? anterior.planId === plan.id
                  ? `sem. ${anterior.semana}`
                  : `${nombreMesCorto(anterior.planId)}, sem. ${anterior.semana}`
                : '';

              const form = {
                peso: inputs[k]?.peso ?? (registro ? String(registro.peso) : ''),
                reps: inputs[k]?.reps ?? (registro ? String(registro.reps) : ''),
                nota: inputs[k]?.nota ?? registro?.nota ?? '',
              };
              const modificado =
                !registro ||
                String(registro.peso) !== form.peso ||
                String(registro.reps) !== form.reps ||
                (registro.nota ?? '') !== form.nota.trim();
              const mostrarNota = notasAbiertas[k] || form.nota !== '';

              return (
                <li key={ex.ejercicioId} className="relative border-t-2 border-tinta pt-3 pb-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="sobre-papel inline font-bold text-xl leading-tight pr-1.5">{nombre}</h3>
                      <p className="sobre-papel inline-block text-sm text-tinta-dim tnum pr-1.5">
                        Meta {ex.seriesMeta}
                        {anterior && (
                          <span className="font-hand text-base text-birome">
                            {' · '}
                            {cuandoAnterior}: {formatearPeso(anterior.peso)} kg × {anterior.reps}
                          </span>
                        )}
                      </p>
                      {anterior?.nota && (
                        <p className="sobre-papel block w-fit font-hand text-sm text-tinta-dim pr-1.5">
                          “{anterior.nota}”
                        </p>
                      )}
                    </div>
                    {ex.esClave && (
                      <span className="sobre-papel shrink-0 -rotate-3 border-2 border-correccion text-correccion font-bold uppercase text-xs tracking-[0.08em] px-2 py-px rounded-[50%/60%]">
                        Clave
                      </span>
                    )}
                  </div>

                  <div className="mt-2 grid grid-cols-[1fr_1fr_58px] gap-2">
                    <label className="relative block">
                      <span className={rotuloCampo}>Peso kg</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        min="0"
                        placeholder="0"
                        value={form.peso}
                        onChange={(e) => handleInputChange(k, 'peso', e.target.value)}
                        className={campo}
                      />
                    </label>
                    <label className="relative block">
                      <span className={rotuloCampo}>Reps</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        placeholder="0"
                        value={form.reps}
                        onChange={(e) => handleInputChange(k, 'reps', e.target.value)}
                        className={campo}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleGuardar(ex.ejercicioId, form)}
                      aria-label={`Guardar ${nombre}`}
                      aria-busy={guardando === k}
                      disabled={!modificado || guardando === k}
                      className={`h-[58px] border-2 border-tinta inline-flex items-center justify-center transition-colors ${
                        guardando === k
                          ? 'bg-tinta text-papel opacity-60 cursor-wait'
                          : modificado
                            ? 'bg-tinta text-papel hover:bg-birome'
                            : 'bg-papel-2 text-correccion cursor-default'
                      }`}
                    >
                      <IconoCheck />
                    </button>
                  </div>

                  {mostrarNota ? (
                    <label className="relative block mt-2">
                      <span className={rotuloCampo}>Nota</span>
                      <input
                        type="text"
                        value={form.nota}
                        onChange={(e) => handleInputChange(k, 'nota', e.target.value)}
                        placeholder="Ej. subir la próxima"
                        maxLength={120}
                        className="w-full h-12 pt-3.5 px-2 bg-papel-2 border-2 border-tinta font-hand text-lg text-birome placeholder:text-lapiz focus:outline-none focus-visible:outline-3 focus-visible:outline-birome focus-visible:outline-offset-2"
                      />
                    </label>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setNotasAbiertas((prev) => ({ ...prev, [k]: true }))}
                      className={`${botonTexto} sobre-papel mt-1`}
                    >
                      + Nota
                    </button>
                  )}

                  {errores[k] && (
                    <p role="alert" className="sobre-papel inline-block mt-2 text-sm font-bold text-correccion">
                      Falta el peso o las repeticiones.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="border-t-2 border-tinta pt-3">
            <button
              type="button"
              onClick={handleMarcarSalteado}
              disabled={guardando === 'dia'}
              className="disabled:opacity-60 h-11 px-4 border-2 border-dashed border-correccion bg-papel text-correccion font-bold uppercase tracking-[0.08em] text-sm hover:bg-papel-2 transition-colors"
            >
              No fui este día
            </button>
          </div>
        </>
      )}
    </div>
  );
}
