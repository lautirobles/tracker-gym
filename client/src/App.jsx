import { useState } from 'react';
import PlanificadorMensual from './Components/PlanificadorMensual/PlanificadorMensual.jsx';
import TrackerDia from './Components/TrackerDia/TrackerDia.jsx';
import HistoricoMensual from './Components/HistoricoMensual/HistoricoMensual.jsx';

export default function App() {
  const [vistaActiva, setVistaActiva] = useState('tracker'); // 'tracker', 'historico', 'planificador'

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col justify-between">
      {/* Barra de navegación superior */}
      <nav className="border-b border-gray-800 bg-gray-900/60 sticky top-0 backdrop-blur z-10 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <span className="font-extrabold text-base text-emerald-400 tracking-tight">GYM LOG</span>

          <div className="flex gap-1 bg-gray-800 p-1 rounded-lg border border-gray-700 text-xs">
            <button
              onClick={() => setVistaActiva('tracker')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                vistaActiva === 'tracker'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Hoy
            </button>
            <button
              onClick={() => setVistaActiva('historico')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                vistaActiva === 'historico'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Histórico
            </button>
            <button
              onClick={() => setVistaActiva('planificador')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                vistaActiva === 'planificador'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Plan Mes
            </button>
          </div>
        </div>
      </nav>

      {/* Contenido principal */}
      <main className="flex-1 py-4">
        {vistaActiva === 'tracker' && <TrackerDia />}
        {vistaActiva === 'historico' && <HistoricoMensual />}
        {vistaActiva === 'planificador' && <PlanificadorMes />}
      </main>
    </div>
  );
}