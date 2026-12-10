import { useState } from 'react';
import { buscarRegistro, estaSalteado, ultimoRegistroAnterior } from '../../data/consultas';
import { formatearPeso, nombreMes } from '../../data/meses';

const celdaEncabezado = 'bg-papel border-[1.5px] border-tinta p-2 text-xs font-bold uppercase tracking-[0.1em]';
const selector =
  'h-11 border-2 border-tinta bg-papel-2 px-3 font-hand font-bold text-lg text-birome max-w-full';

const Diferencia = ({ valor }) =>
  valor !== null && valor !== 0 ? (
    <span className="block text-sm font-bold text-correccion">
      {valor > 0 ? `+${formatearPeso(valor)}` : `−${formatearPeso(-valor)}`}
    </span>
  ) : null;

export default function HistoricoMensual({ planes, planActivoId, catalogo, registros, salteados }) {
  const [vista, setVista] = useState('mes');
  const planesRecientes = [...planes].sort((a, b) => b.id.localeCompare(a.id));
  const [planId, setPlanId] = useState(planActivoId ?? planesRecientes[0]?.id);

  const nombres = new Map(catalogo.map((e) => [e.id, e.nombre]));
  const conRegistros = catalogo
    .filter((e) => registros.some((r) => r.ejercicioId === e.id))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const [ejercicioId, setEjercicioId] = useState(conRegistros[0]?.id);

  if (planes.length === 0) {
    return (
      <div className="pl-[60px] pr-4 py-16">
        <p className="sobre-papel inline-block font-bold text-2xl uppercase">Sin datos todavía</p>
        <p className="sobre-papel mt-2 text-tinta-dim">Cuando anotes tus primeras series vas a ver acá la evolución.</p>
      </div>
    );
  }

  const plan = planes.find((p) => p.id === planId) ?? planesRecientes[0];

  return (
    <div className="pl-[60px] pr-4 pt-4">
      <header className="mb-5">
        <h1 className="sobre-papel inline-block font-bold uppercase text-[28px] tracking-[0.04em] leading-none pr-2">
          Evolución
        </h1>
        <p className="sobre-papel mt-1 text-tinta-dim">
          {vista === 'mes'
            ? 'Peso y repeticiones por semana, ejercicio por ejercicio.'
            : 'Cómo viene un ejercicio mes a mes.'}
        </p>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="grid grid-cols-2 border-2 border-tinta bg-papel w-full sm:w-72" role="group" aria-label="Vista">
            {[
              ['mes', 'Por mes'],
              ['ejercicio', 'Por ejercicio'],
            ].map(([id, etiqueta]) => (
              <button
                key={id}
                type="button"
                onClick={() => setVista(id)}
                aria-pressed={vista === id}
                className={`h-11 font-bold uppercase tracking-[0.08em] text-sm border-r-2 border-tinta last:border-r-0 transition-colors ${
                  vista === id ? 'bg-tinta text-papel' : 'hover:bg-papel-2'
                }`}
              >
                {etiqueta}
              </button>
            ))}
          </div>

          {vista === 'mes' ? (
            <label className="flex items-center gap-2 sobre-papel pr-1 min-w-0">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-tinta-dim">Mes</span>
              <select value={plan.id} onChange={(e) => setPlanId(e.target.value)} className={selector}>
                {planesRecientes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {nombreMes(p.id)}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            conRegistros.length > 0 && (
              <label className="flex items-center gap-2 sobre-papel pr-1 min-w-0">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-tinta-dim">Ejercicio</span>
                <select value={ejercicioId} onChange={(e) => setEjercicioId(e.target.value)} className={selector}>
                  {conRegistros.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nombre}
                    </option>
                  ))}
                </select>
              </label>
            )
          )}
        </div>
      </header>

      {vista === 'mes' ? (
        <VistaMes plan={plan} nombres={nombres} registros={registros} salteados={salteados} />
      ) : (
        <VistaEjercicio ejercicioId={ejercicioId} planes={planes} registros={registros} />
      )}
    </div>
  );
}

function VistaMes({ plan, nombres, registros, salteados }) {
  const semanas = Array.from({ length: plan.totalSemanas }, (_, i) => i + 1);

  if (plan.dias.length === 0) {
    return <p className="sobre-papel inline-block text-tinta-dim">Este mes no tiene días cargados.</p>;
  }

  return (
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
                  <th scope="col" className={`${celdaEncabezado} sticky left-0 z-[1] min-w-28 text-left`}>
                    Ejercicio
                  </th>
                  <th scope="col" className={celdaEncabezado}>
                    Meta
                  </th>
                  {semanas.map((sem) => (
                    <th key={sem} scope="col" className={`${celdaEncabezado} min-w-20`}>
                      <abbr title={`Semana ${sem}`} className="no-underline">
                        S{sem}
                      </abbr>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dia.ejercicios.map((ex) => (
                  <tr key={ex.ejercicioId}>
                    <th
                      scope="row"
                      className="sticky left-0 z-[1] bg-papel-2 border-[1.5px] border-tinta p-2 text-left text-sm font-bold leading-tight"
                    >
                      {nombres.get(ex.ejercicioId) ?? 'Ejercicio'}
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
                      if (estaSalteado(salteados, plan.id, sem, dia.id)) {
                        return (
                          <td key={sem} className="border-[1.5px] border-tinta p-2 text-center align-middle">
                            <span className="font-hand text-sm text-correccion">no fui</span>
                          </td>
                        );
                      }
                      const registro = buscarRegistro(registros, plan.id, sem, dia.id, ex.ejercicioId);
                      const previo = registro
                        ? ultimoRegistroAnterior(registros, ex.ejercicioId, plan.id, sem)
                        : null;
                      const delta =
                        registro && previo && previo.planId === plan.id
                          ? Math.round((registro.peso - previo.peso) * 100) / 100
                          : null;

                      return (
                        <td key={sem} className="border-[1.5px] border-tinta p-2 text-center align-middle">
                          {registro ? (
                            <div className="font-hand leading-tight tnum">
                              <span className="block font-bold text-[22px] text-birome">
                                {formatearPeso(registro.peso)}
                                <span className="text-xs font-normal text-tinta-dim ml-0.5">kg</span>
                              </span>
                              <span className="block text-xs text-tinta-dim">{registro.reps} reps</span>
                              <Diferencia valor={delta} />
                              {registro.nota && (
                                <span className="block mt-0.5 max-w-28 mx-auto text-xs text-tinta-dim">
                                  “{registro.nota}”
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
  );
}

function VistaEjercicio({ ejercicioId, planes, registros }) {
  if (!ejercicioId) {
    return <p className="sobre-papel inline-block text-tinta-dim">Todavía no anotaste ningún ejercicio.</p>;
  }

  // Una fila por mes en el que hiciste el ejercicio, del más viejo al más nuevo
  const filas = [...planes]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((plan) => {
      const delMes = registros.filter((r) => r.planId === plan.id && r.ejercicioId === ejercicioId);
      if (delMes.length === 0) return null;
      const porSemana = Array.from({ length: plan.totalSemanas }, (_, i) => {
        const deLaSemana = delMes.filter((r) => r.semana === i + 1);
        return deLaSemana.length ? Math.max(...deLaSemana.map((r) => r.peso)) : null;
      });
      const mejor = delMes.reduce((m, r) => (r.peso > m.peso || (r.peso === m.peso && r.reps > m.reps) ? r : m));
      return { plan, porSemana, mejor };
    })
    .filter(Boolean);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse bg-papel-2">
        <thead>
          <tr>
            <th scope="col" className={`${celdaEncabezado} text-left`}>
              Mes
            </th>
            <th scope="col" className={`${celdaEncabezado} text-left`}>
              Semanas (kg)
            </th>
            <th scope="col" className={celdaEncabezado}>
              Mejor
            </th>
          </tr>
        </thead>
        <tbody>
          {filas.map(({ plan, porSemana, mejor }, i) => {
            const anterior = filas[i - 1];
            const delta = anterior ? Math.round((mejor.peso - anterior.mejor.peso) * 100) / 100 : null;
            return (
              <tr key={plan.id}>
                <th scope="row" className="border-[1.5px] border-tinta p-2 text-left text-sm font-bold whitespace-nowrap">
                  {nombreMes(plan.id)}
                </th>
                <td className="border-[1.5px] border-tinta p-2 font-hand text-lg text-birome tnum">
                  {porSemana.map((peso, s) => (
                    <span key={s} className="inline-block mr-3">
                      {peso === null ? <span className="text-lapiz">–</span> : formatearPeso(peso)}
                    </span>
                  ))}
                </td>
                <td className="border-[1.5px] border-tinta p-2 text-center align-middle font-hand leading-tight tnum">
                  <span className="block font-bold text-[22px] text-birome">
                    {formatearPeso(mejor.peso)}
                    <span className="text-xs font-normal text-tinta-dim ml-0.5">kg</span>
                  </span>
                  <span className="block text-xs text-tinta-dim">{mejor.reps} reps</span>
                  <Diferencia valor={delta} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
