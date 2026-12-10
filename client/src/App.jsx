import { useState } from 'react';
import PlanificadorMes from './Components/PlanificadorMes/PlanificadorMes';
import TrackerDia from './Components/TrackerDia/TrackerDia';
import HistoricoMensual from './Components/HistoricoMensual/HistoricoMensual';
import { IconoHoy, IconoHistorico, IconoPlan } from './Components/Compartido/Iconos';
import { useDatosGym } from './data/useDatosGym';
import { nombreMes } from './data/meses';

export default function App() {
  const [vistaActiva, setVistaActiva] = useState('tracker');
  const { datos, error, acciones } = useDatosGym();

  const planActivo = datos?.planes.find((p) => p.id === datos.planActivoId) ?? null;

  const pestanas = [
    { id: 'tracker', etiqueta: 'Hoy', Icono: IconoHoy },
    { id: 'historico', etiqueta: 'Histórico', Icono: IconoHistorico },
    { id: 'planificador', etiqueta: 'Plan', Icono: IconoPlan },
  ];

  return (
    <div className="hoja max-w-4xl mx-auto min-h-dvh md:shadow-[0_8px_30px_rgba(21,23,28,0.18)] flex flex-col">
      <header className="sticky top-0 z-10 bg-papel border-b-2 border-tinta">
        <div className="flex items-center justify-between gap-4 pl-[60px] pr-4 h-14">
          <div className="flex items-baseline gap-3 min-w-0">
            <span className="font-bold text-xl uppercase tracking-[0.08em] leading-none">Mi planilla</span>
            <span className="font-hand text-lg text-birome truncate">{planActivo ? nombreMes(planActivo.id) : ''}</span>
          </div>

          {/* Pestañas de escritorio */}
          <nav aria-label="Secciones" className="hidden md:flex">
            {pestanas.map(({ id, etiqueta }) => (
              <button
                key={id}
                type="button"
                onClick={() => setVistaActiva(id)}
                aria-current={vistaActiva === id ? 'page' : undefined}
                className={`h-14 px-5 font-bold uppercase tracking-[0.1em] text-sm transition-colors ${
                  vistaActiva === id ? 'bg-tinta text-papel' : 'text-tinta-dim hover:bg-papel-2'
                }`}
              >
                {etiqueta}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 pb-28 md:pb-12">
        {error && (
          <p role="alert" className="sobre-papel inline-block ml-[60px] mt-4 font-bold text-correccion">
            No se pudieron leer o guardar los datos. Recargá la página.
          </p>
        )}
        {!datos ? (
          <p className="sobre-papel inline-block ml-[60px] mt-6 font-hand text-xl text-tinta-dim">Cargando…</p>
        ) : (
          <>
            {vistaActiva === 'tracker' && (
              <TrackerDia
                key={planActivo?.id ?? 'sin-plan'}
                plan={planActivo}
                catalogo={datos.catalogo}
                registros={datos.registros}
                salteados={datos.salteados}
                onGuardarRegistro={acciones.guardarRegistro}
                onMarcarSalteado={acciones.marcarSalteado}
              />
            )}
            {vistaActiva === 'historico' && (
              <HistoricoMensual
                planes={datos.planes}
                planActivoId={datos.planActivoId}
                catalogo={datos.catalogo}
                registros={datos.registros}
                salteados={datos.salteados}
              />
            )}
            {vistaActiva === 'planificador' && (
              <PlanificadorMes
                planes={datos.planes}
                planActivoId={datos.planActivoId}
                catalogo={datos.catalogo}
                registros={datos.registros}
                salteados={datos.salteados}
                onGuardarPlan={acciones.guardarPlan}
                onActivarPlan={acciones.activarPlan}
                onCrearEjercicio={acciones.crearEjercicio}
              />
            )}
          </>
        )}
      </main>

      {/* Barra inferior (celular) */}
      <nav
        aria-label="Secciones"
        className="md:hidden fixed inset-x-0 bottom-0 z-10 bg-papel border-t-2 border-tinta pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3">
          {pestanas.map(({ id, etiqueta, Icono }) => {
            const activa = vistaActiva === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setVistaActiva(id)}
                aria-current={activa ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 h-16 font-bold uppercase tracking-[0.1em] text-xs transition-colors ${
                  activa ? 'bg-tinta text-papel' : 'text-tinta-dim'
                }`}
              >
                <Icono />
                {etiqueta}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
