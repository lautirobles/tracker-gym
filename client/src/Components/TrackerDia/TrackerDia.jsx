import { useState } from 'react';
import { IconoCheck } from '../Compartido/Iconos';

const campo =
  'w-full h-[58px] pt-3 bg-papel-2 border-2 border-tinta text-center font-hand font-bold text-3xl text-birome placeholder:text-lapiz placeholder:font-normal focus:outline-none focus-visible:outline-3 focus-visible:outline-birome focus-visible:outline-offset-2';
const rotuloCampo =
  'absolute left-2 top-1 text-[10px] font-bold uppercase tracking-[0.1em] text-tinta-dim pointer-events-none';

export default function TrackerDia({ plan, logs, onGuardarLog }) {
  const [semanaActiva, setSemanaActiva] = useState(1);
  const [diaIdActivo, setDiaIdActivo] = useState(plan?.dias[0]?.id || 1);

  // Estados locales para los inputs de hoy: { [ejercicioId]: { peso: '', reps: '' } }
  const [inputs, setInputs] = useState({});
  const [errores, setErrores] = useState({});

  const diaActual = plan?.dias.find((d) => d.id === diaIdActivo) || plan?.dias[0];

  const handleInputChange = (ejId, campoNombre, valor) => {
    setErrores((prev) => ({ ...prev, [ejId]: false }));
    setInputs((prev) => ({
      ...prev,
      [ejId]: { ...prev[ejId], [campoNombre]: valor },
    }));
  };

  const handleGuardar = (ejercicio, form) => {
    if (!form.peso || !form.reps) {
      setErrores((prev) => ({ ...prev, [ejercicio.id]: true }));
      return;
    }

    onGuardarLog({
      mes: plan.mes,
      semana: semanaActiva,
      diaId: diaActual.id,
      ejercicioId: ejercicio.id,
      ejercicioNombre: ejercicio.nombre,
      peso: parseFloat(form.peso),
      reps: parseInt(form.reps, 10),
    });
    // Una vez guardado, el valor del registro manda sobre lo tipeado
    setInputs((prev) => {
      const { [ejercicio.id]: _omitido, ...resto } = prev;
      return resto;
    });
  };

  if (!plan || !plan.dias || plan.dias.length === 0) {
    return (
      <div className="pl-[60px] pr-4 py-16">
        <p className="sobre-papel inline-block font-bold text-2xl uppercase">Todavía no hay plan</p>
        <p className="sobre-papel mt-2 text-tinta-dim">Armá tu mes en la pestaña Plan para empezar a registrar.</p>
      </div>
    );
  }

  const registrados = diaActual.ejercicios.filter((ex) =>
    logs.some((l) => l.mes === plan.mes && l.semana === semanaActiva && l.ejercicioId === ex.id)
  ).length;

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
          {plan.dias.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDiaIdActivo(d.id)}
              aria-pressed={diaIdActivo === d.id}
              className={`h-11 px-3 shrink-0 whitespace-nowrap border-2 font-bold uppercase tracking-[0.05em] text-sm transition-colors ${
                diaIdActivo === d.id
                  ? 'bg-birome border-birome text-white'
                  : 'bg-papel border-tinta hover:bg-papel-2'
              }`}
            >
              {d.nombre}
            </button>
          ))}
        </div>
      </section>

      <div className="mt-5 flex items-end justify-between gap-3">
        <h2 className="sobre-papel font-bold uppercase text-[26px] tracking-[0.04em] leading-none pr-2">{diaActual.nombre}</h2>
        <span className="sobre-papel font-hand text-base text-tinta-dim tnum shrink-0">
          {registrados}/{diaActual.ejercicios.length} anotados
        </span>
      </div>

      <ul className="mt-2">
        {diaActual.ejercicios.map((ex) => {
          const logPrevio = logs.find(
            (l) => l.mes === plan.mes && l.semana === semanaActiva && l.ejercicioId === ex.id
          );
          const logAnterior =
            semanaActiva > 1
              ? logs.find(
                  (l) => l.mes === plan.mes && l.semana === semanaActiva - 1 && l.ejercicioId === ex.id
                )
              : null;

          const form = {
            peso: inputs[ex.id]?.peso ?? (logPrevio ? logPrevio.peso : ''),
            reps: inputs[ex.id]?.reps ?? (logPrevio ? logPrevio.reps : ''),
          };
          const modificado =
            !logPrevio || String(logPrevio.peso) !== String(form.peso) || String(logPrevio.reps) !== String(form.reps);

          return (
            <li key={ex.id} className="relative border-t-2 border-tinta pt-3 pb-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="sobre-papel inline font-bold text-xl leading-tight pr-1.5">{ex.nombre}</h3>
                  <p className="sobre-papel inline-block text-sm text-tinta-dim tnum pr-1.5">
                    Meta {ex.seriesMeta}
                    {logAnterior && (
                      <span className="font-hand text-base text-birome">
                        {' · '}sem. {semanaActiva - 1}: {logAnterior.peso} kg × {logAnterior.reps}
                      </span>
                    )}
                  </p>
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
                    onChange={(e) => handleInputChange(ex.id, 'peso', e.target.value)}
                    className={campo}
                  />
                </label>
                <label className="relative block">
                  <span className={rotuloCampo}>Reps</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    placeholder="0"
                    value={form.reps}
                    onChange={(e) => handleInputChange(ex.id, 'reps', e.target.value)}
                    className={campo}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => handleGuardar(ex, form)}
                  aria-label={`Guardar ${ex.nombre}`}
                  disabled={!modificado}
                  className={`h-[58px] border-2 border-tinta inline-flex items-center justify-center transition-colors ${
                    modificado
                      ? 'bg-tinta text-papel hover:bg-birome'
                      : 'bg-papel-2 text-correccion cursor-default'
                  }`}
                >
                  <IconoCheck />
                </button>
              </div>

              {errores[ex.id] && (
                <p role="alert" className="sobre-papel inline-block mt-2 text-sm font-bold text-correccion">
                  Falta el peso o las repeticiones.
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
