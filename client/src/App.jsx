import { useState, useEffect } from 'react';
import PlanificadorMes from './Components/PlanificadorMes/PlanificadorMes';
import TrackerDia from './Components/TrackerDia/TrackerDia';
import HistoricoMensual from './Components/HistoricoMensual/HistoricoMensual';
import { IconoHoy, IconoHistorico, IconoPlan } from './Components/Compartido/Iconos';

export default function App() {
  const [vistaActiva, setVistaActiva] = useState('tracker');

  // Cargar plan maestro de localStorage
  const [plan, setPlan] = useState(() => {
    const saved = localStorage.getItem('gym_plan');
    return saved
      ? JSON.parse(saved)
      : {
          mes: 'Septiembre 2026',
          totalSemanas: 4,
          dias: [
            {
              id: 1,
              nombre: 'Pecho y Tríceps',
              ejercicios: [
                { id: 101, nombre: 'Press Banca Plano', seriesMeta: '4x8', esClave: true },
                { id: 102, nombre: 'Press Inclinado Mancuerna', seriesMeta: '3x10', esClave: false },
                { id: 103, nombre: 'Fondos', seriesMeta: '3x10', esClave: true },
              ],
            },
            {
              id: 2,
              nombre: 'Espalda y Bíceps',
              ejercicios: [
                { id: 201, nombre: 'Remo con Barra', seriesMeta: '4x8', esClave: true },
                { id: 202, nombre: 'Jalón al Pecho', seriesMeta: '3x10', esClave: false },
              ],
            },
          ],
        };
  });

  // Cargar registros semanales de localStorage
  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem('gym_logs');
    return saved
      ? JSON.parse(saved)
      : [
          { mes: 'Septiembre 2026', semana: 1, diaId: 1, ejercicioId: 101, peso: 80, reps: 8 },
          { mes: 'Septiembre 2026', semana: 2, diaId: 1, ejercicioId: 101, peso: 82.5, reps: 8 },
        ];
  });

  // Guardar en localStorage ante cualquier cambio
  useEffect(() => {
    localStorage.setItem('gym_plan', JSON.stringify(plan));
  }, [plan]);

  useEffect(() => {
    localStorage.setItem('gym_logs', JSON.stringify(logs));
  }, [logs]);

  const handleGuardarPlan = (nuevoPlan) => {
    setPlan(nuevoPlan);
  };

  const handleGuardarLog = (nuevoLog) => {
    setLogs((prev) => {
      // Reemplaza si ya existe para esa semana y ejercicio, o agrega
      const filtrados = prev.filter(
        (l) =>
          !(
            l.mes === nuevoLog.mes &&
            l.semana === nuevoLog.semana &&
            l.ejercicioId === nuevoLog.ejercicioId
          )
      );
      return [...filtrados, nuevoLog];
    });
  };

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
            <span className="font-hand text-lg text-birome truncate">{plan?.mes}</span>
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
        {vistaActiva === 'tracker' && (
          <TrackerDia plan={plan} logs={logs} onGuardarLog={handleGuardarLog} />
        )}
        {vistaActiva === 'historico' && <HistoricoMensual plan={plan} logs={logs} />}
        {vistaActiva === 'planificador' && (
          <PlanificadorMes planActivo={plan} onGuardarPlan={handleGuardarPlan} />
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
