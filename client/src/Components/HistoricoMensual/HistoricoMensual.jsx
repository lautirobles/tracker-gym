import { useState } from 'react';

export default function HistoricoMensual() {
  // Datos simulados de progreso mes a mes de ejercicios clave
  const [historico] = useState([
    {
      ejercicio: 'Press Banca Plano',
      meses: [
        { mes: 'Junio 2026', maxPeso: 75, reps: 8 },
        { mes: 'Julio 2026', maxPeso: 77.5, reps: 8 },
        { mes: 'Agosto 2026', maxPeso: 80, reps: 7 },
        { mes: 'Septiembre 2026', maxPeso: 82.5, reps: 6 },
      ],
    },
    {
      ejercicio: 'Sentadilla Trasera',
      meses: [
        { mes: 'Junio 2026', maxPeso: 100, reps: 6 },
        { mes: 'Julio 2026', maxPeso: 105, reps: 6 },
        { mes: 'Agosto 2026', maxPeso: 105, reps: 8 },
        { mes: 'Septiembre 2026', maxPeso: 110, reps: 5 },
      ],
    },
    {
      ejercicio: 'Peso Muerto Convencional',
      meses: [
        { mes: 'Junio 2026', maxPeso: 120, reps: 5 },
        { mes: 'Julio 2026', maxPeso: 125, reps: 5 },
        { mes: 'Agosto 2026', maxPeso: 130, reps: 5 },
        { mes: 'Septiembre 2026', maxPeso: 132.5, reps: 4 },
      ],
    },
  ]);

  return (
    <div className="max-w-xl mx-auto p-4 text-gray-100 pb-16">
      <header className="mb-6">
        <h2 className="text-xl font-bold text-white">Progresión Histórica</h2>
        <p className="text-xs text-gray-400">
          Comparativa de carga máxima mensual en ejercicios clave.
        </p>
      </header>

      <div className="space-y-6">
        {historico.map((item) => (
          <div key={item.ejercicio} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-base text-white">{item.ejercicio}</h3>
              <span className="text-[10px] uppercase font-bold tracking-wider bg-amber-950 text-amber-400 border border-amber-800/80 px-2 py-0.5 rounded">
                Ejercicio Clave
              </span>
            </div>

            <div className="divide-y divide-gray-800/80">
              {item.meses.map((m, index) => {
                const mesAnterior = index > 0 ? item.meses[index - 1] : null;
                const diff = mesAnterior ? m.maxPeso - mesAnterior.maxPeso : 0;

                return (
                  <div key={m.mes} className="py-2.5 flex items-center justify-between text-xs">
                    <span className="text-gray-300 font-medium">{m.mes}</span>

                    <div className="flex items-center gap-4">
                      <span className="text-gray-400">{m.reps} reps</span>
                      <span className="font-mono font-bold text-white text-sm w-16 text-right">
                        {m.maxPeso} kg
                      </span>

                      {/* Variación con respecto al mes anterior */}
                      <span className="w-14 text-right">
                        {index === 0 ? (
                          <span className="text-gray-500">-</span>
                        ) : diff > 0 ? (
                          <span className="text-emerald-400 font-semibold font-mono">+{diff} kg</span>
                        ) : diff < 0 ? (
                          <span className="text-red-400 font-semibold font-mono">{diff} kg</span>
                        ) : (
                          <span className="text-gray-500 font-mono">0 kg</span>
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}