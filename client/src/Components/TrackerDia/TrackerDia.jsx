import { useState } from 'react';

const DIAS_SEMANA = [
  { id: 1, label: 'Lunes' },
  { id: 2, label: 'Martes' },
  { id: 3, label: 'Miércoles' },
  { id: 4, label: 'Jueves' },
  { id: 5, label: 'Viernes' },
  { id: 6, label: 'Sábado' },
  { id: 7, label: 'Domingo' },
];

const getDiaActual = () => {
  const d = new Date().getDay();
  return d === 0 ? 7 : d;
};

export default function TrackerDia() {
  const [diaSeleccionado, setDiaSeleccionado] = useState(getDiaActual());

  // Lista de ejercicios del día con indicador de si es ejercicio clave
  const [ejerciciosHoy] = useState([
    { id: '1', nombre: 'Press Banca Plano', esClave: true, ultimoMesMax: 80, seriesMeta: '4x8' },
    { id: '2', nombre: 'Aperturas con Mancuerna', esClave: false, ultimoMesMax: 18, seriesMeta: '3x12' },
    { id: '3', nombre: 'Fondos en Paralelas', esClave: true, ultimoMesMax: 15, seriesMeta: '3x10' },
    { id: '4', nombre: 'Extensiones de Tríceps Polea', esClave: false, ultimoMesMax: 25, seriesMeta: '4x12' },
  ]);

  // Registros de la sesión actual: { [ejercicioId]: { peso: 85, reps: 8, guardado: true } }
  const [registros, setRegistros] = useState({});

  const handleCambio = (id, campo, valor) => {
    setRegistros((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [campo]: valor,
        guardado: false, // si edita el input, quita el estado de guardado
      },
    }));
  };

  const handleGuardarEjercicio = (ex) => {
    const data = registros[ex.id];
    if (!data?.peso || !data?.reps) {
      alert('Ingresa el peso y las repeticiones trabajadas.');
      return;
    }

    setRegistros((prev) => ({
      ...prev,
      [ex.id]: {
        ...prev[ex.id],
        guardado: true,
      },
    }));
  };

  return (
    <div className="max-w-xl mx-auto p-4 text-gray-100">
      {/* Selector de día */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-none">
        {DIAS_SEMANA.map((dia) => (
          <button
            key={dia.id}
            onClick={() => setDiaSeleccionado(dia.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              diaSeleccionado === dia.id
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {dia.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-white">Sesión del Día</h2>
          <p className="text-xs text-gray-400">Registra únicamente el peso efectivo de trabajo de hoy.</p>
        </div>
        <span className="text-xs px-2.5 py-1 bg-gray-800 text-emerald-400 rounded-full border border-gray-700 font-mono">
          {DIAS_SEMANA.find((d) => d.id === diaSeleccionado)?.label}
        </span>
      </div>

      {/* Lista de ejercicios sin desglose por serie */}
      <div className="space-y-3">
        {ejerciciosHoy.map((ex) => {
          const reg = registros[ex.id] || { peso: '', reps: '', guardado: false };

          return (
            <div
              key={ex.id}
              className={`p-4 rounded-xl border transition-all ${
                reg.guardado
                  ? 'bg-emerald-950/20 border-emerald-700/60'
                  : 'bg-gray-900 border-gray-800'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">{ex.nombre}</h3>
                    {ex.esClave && (
                      <span className="text-[10px] uppercase font-bold tracking-wider bg-amber-950/80 text-amber-400 border border-amber-800/80 px-2 py-0.5 rounded">
                        Clave
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">Meta: {ex.seriesMeta}</span>
                </div>

                {ex.esClave && (
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 uppercase tracking-wide block">Récord Mes Pasado</span>
                    <span className="text-xs font-mono font-bold text-emerald-400">{ex.ultimoMesMax} kg</span>
                  </div>
                )}
              </div>

              {/* Input único de peso y reps para toda la sesión */}
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="block text-[10px] uppercase font-semibold text-gray-400 mb-1">Peso Efectivo</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="0.0"
                      value={reg.peso}
                      onChange={(e) => handleCambio(ex.id, 'peso', e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg py-2 px-3 text-center text-sm font-bold text-white focus:outline-none focus:border-emerald-500"
                    />
                    <span className="absolute right-2.5 top-2 text-xs text-gray-400 pointer-events-none">kg</span>
                  </div>
                </div>

                <div className="flex-1">
                  <label className="block text-[10px] uppercase font-semibold text-gray-400 mb-1">Repeticiones</label>
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="0"
                      value={reg.reps}
                      onChange={(e) => handleCambio(ex.id, 'reps', e.target.value)}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg py-2 px-3 text-center text-sm font-bold text-white focus:outline-none focus:border-emerald-500"
                    />
                    <span className="absolute right-2.5 top-2 text-xs text-gray-400 pointer-events-none">reps</span>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => handleGuardarEjercicio(ex)}
                    className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                      reg.guardado
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95'
                    }`}
                  >
                    {reg.guardado ? '✓ Listo' : 'Guardar'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}