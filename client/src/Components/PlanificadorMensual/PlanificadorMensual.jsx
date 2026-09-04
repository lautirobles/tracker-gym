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

export default function PlanificadorMes() {
  // Datos generales del plan
  const [nombrePlan, setNombrePlan] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  // Pestaña del día activo
  const [diaActivo, setDiaActivo] = useState(1);

  // Lista de ejercicios del mes
  // Estructura: [{ idLocal, dia, nombre, seriesMeta, esClave }]
  const [ejercicios, setEjercicios] = useState([]);

  // Formulario para nuevo ejercicio
  const [nuevoEjercicio, setNuevoEjercicio] = useState({
    nombre: '',
    seriesMeta: '4x8-10',
    esClave: false,
  });

  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  const handleAgregarEjercicio = (e) => {
    e.preventDefault();
    if (!nuevoEjercicio.nombre.trim()) return;

    const item = {
      idLocal: Date.now(),
      dia: diaActivo,
      nombre: nuevoEjercicio.nombre.trim(),
      seriesMeta: nuevoEjercicio.seriesMeta.trim() || '4x8',
      esClave: Boolean(nuevoEjercicio.esClave),
    };

    setEjercicios((prev) => [...prev, item]);

    // Limpiar input manteniendo defaults cómodos
    setNuevoEjercicio({
      nombre: '',
      seriesMeta: '4x8-10',
      esClave: false,
    });
  };

  const handleEliminarEjercicio = (idLocal) => {
    setEjercicios((prev) => prev.filter((item) => item.idLocal !== idLocal));
  };

  const handleGuardarPlan = async () => {
    if (!nombrePlan || !fechaInicio || !fechaFin) {
      alert('Por favor completa el nombre del plan y el rango de fechas.');
      return;
    }
    if (ejercicios.length === 0) {
      alert('Agrega al menos un ejercicio a la rutina.');
      return;
    }

    setGuardando(true);
    setMensaje(null);

    const payload = {
      name: nombrePlan,
      startDate: fechaInicio,
      endDate: fechaFin,
      exercises: ejercicios.map(({ dia, nombre, seriesMeta, esClave }) => ({
        dayOfWeek: dia,
        exerciseName: nombre,
        targetScheme: seriesMeta,
        isKeyExercise: esClave,
      })),
    };

    try {
      const res = await fetch('/api/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMensaje({ tipo: 'exito', texto: '¡Plan mensual guardado exitosamente!' });
      } else {
        throw new Error(data.error || 'Error al guardar');
      }
    } catch (err) {
      console.error(err);
      setMensaje({ tipo: 'error', texto: 'No se pudo conectar con el servidor.' });
    } finally {
      setGuardando(false);
    }
  };

  const ejerciciosDelDia = ejercicios.filter((e) => e.dia === diaActivo);

  return (
    <div className="max-w-xl mx-auto p-4 text-gray-100 pb-16">
      <header className="mb-6">
        <h1 className="text-xl font-bold text-white tracking-tight">Planificar Mes</h1>
        <p className="text-xs text-gray-400">
          Define la rutina mensual y selecciona qué ejercicios seguirán el historial de carga máxima.
        </p>
      </header>

      {/* 1. Datos Generales del Mes */}
      <section className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
          Configuración del Ciclo
        </h2>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Nombre del Mes / Ciclo</label>
            <input
              type="text"
              placeholder="Ej. Fuerza e Hipertrofia - Octubre"
              value={nombrePlan}
              onChange={(e) => setNombrePlan(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Desde</label>
              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Hasta</label>
              <input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-xs"
                required
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Selector de Día */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
        {DIAS_SEMANA.map((dia) => {
          const cantidad = ejercicios.filter((e) => e.dia === dia.id).length;
          const esActivo = diaActivo === dia.id;

          return (
            <button
              key={dia.id}
              onClick={() => setDiaActivo(dia.id)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                esActivo
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              <span>{dia.label}</span>
              {cantidad > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    esActivo ? 'bg-emerald-800 text-emerald-100' : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  {cantidad}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Panel de Ejercicios del Día */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
        <h3 className="text-sm font-bold text-white mb-3">
          Ejercicios para el {DIAS_SEMANA.find((d) => d.id === diaActivo)?.label}
        </h3>

        {/* Formulario para añadir ejercicio */}
        <form onSubmit={handleAgregarEjercicio} className="space-y-3 mb-4 p-3 bg-gray-800/50 rounded-lg border border-gray-800">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Ejercicio</label>
            <input
              type="text"
              placeholder="Ej. Press Banca Plano"
              value={nuevoEjercicio.nombre}
              onChange={(e) => setNuevoEjercicio({ ...nuevoEjercicio, nombre: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Esquema objetivo</label>
              <input
                type="text"
                placeholder="Ej. 4x8 o 3x10-12"
                value={nuevoEjercicio.seriesMeta}
                onChange={(e) => setNuevoEjercicio({ ...nuevoEjercicio, seriesMeta: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-xs text-center"
              />
            </div>

            <div className="pt-4">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-300">
                <input
                  type="checkbox"
                  checked={nuevoEjercicio.esClave}
                  onChange={(e) => setNuevoEjercicio({ ...nuevoEjercicio, esClave: e.target.checked })}
                  className="w-4 h-4 rounded bg-gray-800 border-gray-700 text-emerald-500 focus:ring-0 accent-emerald-600"
                />
                <span className="font-medium text-amber-400">¿Ejercicio Clave?</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gray-700 hover:bg-emerald-600 text-white font-medium py-2 rounded-lg transition-colors text-xs"
          >
            + Agregar al {DIAS_SEMANA.find((d) => d.id === diaActivo)?.label}
          </button>
        </form>

        {/* Lista del día */}
        {ejerciciosDelDia.length === 0 ? (
          <p className="text-gray-500 text-xs text-center py-4">No hay ejercicios asignados para este día.</p>
        ) : (
          <div className="space-y-2">
            {ejerciciosDelDia.map((item, index) => (
              <div
                key={item.idLocal}
                className="flex items-center justify-between p-2.5 bg-gray-800/80 border border-gray-700/60 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 font-mono">#{index + 1}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{item.nombre}</span>
                      {item.esClave && (
                        <span className="text-[9px] uppercase font-bold tracking-wider bg-amber-950 text-amber-400 border border-amber-800/80 px-1.5 py-0.2 rounded">
                          Clave
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400 font-mono">{item.seriesMeta}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleEliminarEjercicio(item.idLocal)}
                  className="text-gray-400 hover:text-red-400 text-xs font-semibold p-1"
                >
                  Quitar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Guardar Plan Completo */}
      <div className="bg-gray-900 border border-gray-800 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-gray-400">
          Total de ejercicios: <strong className="text-white">{ejercicios.length}</strong> ({ejercicios.filter(e => e.esClave).length} clave)
        </span>

        {mensaje && (
          <span
            className={`text-xs px-2.5 py-1 rounded-md ${
              mensaje.tipo === 'exito'
                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                : 'bg-red-950 text-red-400 border border-red-800'
            }`}
          >
            {mensaje.texto}
          </span>
        )}

        <button
          type="button"
          onClick={handleGuardarPlan}
          disabled={guardando}
          className="w-full sm:w-auto px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-lg transition-colors text-xs"
        >
          {guardando ? 'Guardando...' : 'Guardar Plan'}
        </button>
      </div>
    </div>
  );
}