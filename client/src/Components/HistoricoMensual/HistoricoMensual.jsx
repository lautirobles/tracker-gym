import { useState } from 'react';

export default function HistoricoMensual({ plan, logs }) {
  const [mesSeleccionado, setMesSeleccionado] = useState(plan?.mes || 'Septiembre 2026');

  if (!plan || !plan.dias) {
    return (
      <div className="pl-[60px] pr-4 py-16">
        <p className="sobre-papel inline-block font-bold text-2xl uppercase">Sin datos todavía</p>
        <p className="sobre-papel mt-2 text-tinta-dim">Cuando anotes tus primeras series vas a ver acá la evolución.</p>
      </div>
    );
  }

  const semanas = Array.from({ length: plan.totalSemanas }, (_, i) => i + 1);
  const buscar = (mes, sem, ejId) =>
    logs.find((l) => l.mes === mes && l.semana === sem && l.ejercicioId === ejId);

  return (
    <div className="pl-[60px] pr-4 pt-4">
      <header className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="sobre-papel inline-block font-bold uppercase text-[28px] tracking-[0.04em] leading-none pr-2">
            Evolución
          </h1>
          <p className="sobre-papel mt-1 text-tinta-dim">Peso y repeticiones por semana, ejercicio por ejercicio.</p>
        </div>

        <label className="flex items-center gap-2 self-start sm:self-auto sobre-papel pr-1">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-tinta-dim">Mes</span>
          <select
            value={mesSeleccionado}
            onChange={(e) => setMesSeleccionado(e.target.value)}
            className="h-11 border-2 border-tinta bg-papel-2 px-3 font-hand font-bold text-lg text-birome"
          >
            <option value={plan.mes}>{plan.mes}</option>
          </select>
        </label>
      </header>

      <div className="space-y-8">
        {plan.dias.map((dia) => (
          <section key={dia.id} aria-labelledby={`h-dia-${dia.id}`}>
            <div className="flex items-end justify-between gap-3 mb-2">
              <h2
                id={`h-dia-${dia.id}`}
                className="sobre-papel font-bold uppercase text-[26px] tracking-[0.04em] leading-none pr-2"
              >
                {dia.nombre}
              </h2>
              <span className="sobre-papel font-hand text-base text-tinta-dim tnum">
                {dia.ejercicios.length} ejercicios
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse bg-papel-2">
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="sticky left-0 z-[1] bg-papel border-[1.5px] border-tinta p-2 min-w-28 text-left text-xs font-bold uppercase tracking-[0.1em]"
                    >
                      Ejercicio
                    </th>
                    <th scope="col" className="bg-papel border-[1.5px] border-tinta p-2 text-xs font-bold uppercase tracking-[0.1em]">
                      Meta
                    </th>
                    {semanas.map((sem) => (
                      <th
                        key={sem}
                        scope="col"
                        className="bg-papel border-[1.5px] border-tinta p-2 min-w-20 text-xs font-bold uppercase tracking-[0.1em]"
                      >
                        <abbr title={`Semana ${sem}`} className="no-underline">
                          S{sem}
                        </abbr>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dia.ejercicios.map((ex) => (
                    <tr key={ex.id}>
                      <th
                        scope="row"
                        className="sticky left-0 z-[1] bg-papel-2 border-[1.5px] border-tinta p-2 text-left text-sm font-bold leading-tight"
                      >
                        {ex.nombre}
                        {ex.esClave && (
                          <span className="ml-1.5 inline-block -rotate-3 border-[1.5px] border-correccion text-correccion text-[10px] uppercase tracking-[0.08em] px-1.5 rounded-[50%/60%]">
                            Clave
                          </span>
                        )}
                      </th>
                      <td className="border-[1.5px] border-tinta p-2 text-center text-sm text-tinta-dim tnum">
                        {ex.seriesMeta}
                      </td>

                      {semanas.map((sem) => {
                        const log = buscar(mesSeleccionado, sem, ex.id);
                        const previo = sem > 1 ? buscar(mesSeleccionado, sem - 1, ex.id) : null;
                        const delta = log && previo ? Math.round((log.peso - previo.peso) * 100) / 100 : null;

                        return (
                          <td key={sem} className="border-[1.5px] border-tinta p-2 text-center align-middle">
                            {log ? (
                              <div className="font-hand leading-tight tnum">
                                <span className="block font-bold text-[22px] text-birome">
                                  {log.peso}
                                  <span className="text-xs font-normal text-tinta-dim ml-0.5">kg</span>
                                </span>
                                <span className="block text-xs text-tinta-dim">{log.reps} reps</span>
                                {delta !== null && delta !== 0 && (
                                  <span className="block text-sm font-bold text-correccion">
                                    {delta > 0 ? `+${delta}` : delta}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="font-hand text-lapiz" aria-label="Sin registro">
                                –
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
