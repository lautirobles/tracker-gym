import { useState } from 'react';
import { IconoMas } from '../Compartido/Iconos';

export default function PlanificadorMes({ planActivo, onGuardarPlan }) {
  const [mes, setMes] = useState(planActivo?.mes || 'Septiembre 2026');
  const [totalSemanas, setTotalSemanas] = useState(planActivo?.totalSemanas || 4);
  const [cantidadDias, setCantidadDias] = useState(planActivo?.dias?.length || 4);

  // Inicializar o adaptar la estructura de días
  const [dias, setDias] = useState(
    planActivo?.dias || [
      { id: 1, nombre: 'Pecho y Tríceps', ejercicios: [
        { id: 101, nombre: 'Press Banca Plano', seriesMeta: '4x8', esClave: true },
        { id: 102, nombre: 'Press Inclinado Mancuerna', seriesMeta: '3x10', esClave: false },
        { id: 103, nombre: 'Fondos', seriesMeta: '3x10', esClave: true }
      ]},
      { id: 2, nombre: 'Espalda y Bíceps', ejercicios: [
        { id: 201, nombre: 'Remo con Barra', seriesMeta: '4x8', esClave: true },
        { id: 202, nombre: 'Jalón al Pecho', seriesMeta: '3x10', esClave: false }
      ]},
      { id: 3, nombre: 'Pierna Completa', ejercicios: [
        { id: 301, nombre: 'Sentadilla Trasera', seriesMeta: '4x6', esClave: true },
        { id: 302, nombre: 'Prensa', seriesMeta: '3x10', esClave: false }
      ]},
      { id: 4, nombre: 'Hombro y Brazos', ejercicios: [
        { id: 401, nombre: 'Press Militar', seriesMeta: '4x8', esClave: true }
      ]},
    ]
  );

  const [diaActivoId, setDiaActivoId] = useState(1);
  const [guardado, setGuardado] = useState(false);
  const [nuevoEj, setNuevoEj] = useState({ nombre: '', seriesMeta: '4x8', esClave: false });

  // Ajustar cantidad de días
  const handleCambioCantidadDias = (cant) => {
    const num = Math.max(1, Math.min(7, parseInt(cant, 10) || 1));
    setCantidadDias(num);
    setDias((prev) => {
      const actualizados = [...prev];
      if (num > prev.length) {
        for (let i = prev.length + 1; i <= num; i++) {
          actualizados.push({ id: i, nombre: `Día ${i}`, ejercicios: [] });
        }
      } else {
        actualizados.splice(num);
      }
      return actualizados;
    });
    if (diaActivoId > num) setDiaActivoId(1);
  };

  const handleNombreDiaChange = (id, nuevoNombre) => {
    setDias(dias.map((d) => (d.id === id ? { ...d, nombre: nuevoNombre } : d)));
  };

  const handleAgregarEjercicio = (e) => {
    e.preventDefault();
    if (!nuevoEj.nombre.trim()) return;

    setDias(dias.map((d) => {
      if (d.id === diaActivoId) {
        return {
          ...d,
          ejercicios: [
            ...d.ejercicios,
            {
              id: Date.now(),
              nombre: nuevoEj.nombre.trim(),
              seriesMeta: nuevoEj.seriesMeta.trim() || '4x8',
              esClave: Boolean(nuevoEj.esClave),
            },
          ],
        };
      }
      return d;
    }));

    setNuevoEj({ nombre: '', seriesMeta: '4x8', esClave: false });
  };

  const handleEliminarEjercicio = (diaId, ejId) => {
    setDias(dias.map((d) => {
      if (d.id === diaId) {
        return { ...d, ejercicios: d.ejercicios.filter((ex) => ex.id !== ejId) };
      }
      return d;
    }));
  };

  const handleGuardar = () => {
    const plan = {
      mes,
      totalSemanas: parseInt(totalSemanas, 10),
      dias,
    };
    onGuardarPlan(plan);
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2500);
  };

  const diaSeleccionado = dias.find((d) => d.id === diaActivoId) || dias[0];

  const rotulo = 'sobre-papel inline-block text-xs font-bold uppercase tracking-[0.12em] text-tinta-dim mb-1';
  const entrada =
    'w-full h-12 border-2 border-tinta bg-papel-2 px-3 font-hand text-xl text-birome placeholder:text-lapiz focus:outline-none focus-visible:outline-3 focus-visible:outline-birome focus-visible:outline-offset-2';

  return (
    <div className="pl-[60px] pr-4 pt-4 max-w-2xl">
      <header className="mb-5">
        <h1 className="sobre-papel inline-block font-bold uppercase text-[28px] tracking-[0.04em] leading-none pr-2">
          Plan del mes
        </h1>
        <p className="sobre-papel mt-1 text-tinta-dim">Definí la estructura y después anotá tus pesos contra ella.</p>
      </header>

      <section aria-label="Parámetros del mes" className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-5 border-b-2 border-tinta">
        <label className="block">
          <span className={rotulo}>Mes</span>
          <input type="text" value={mes} onChange={(e) => setMes(e.target.value)} className={entrada} />
        </label>
        <label className="block">
          <span className={rotulo}>Duración (semanas)</span>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max="8"
            value={totalSemanas}
            onChange={(e) => setTotalSemanas(e.target.value)}
            className={`${entrada} text-center font-bold text-2xl`}
          />
        </label>
        <label className="block">
          <span className={rotulo}>Días por semana</span>
          <select
            value={cantidadDias}
            onChange={(e) => handleCambioCantidadDias(e.target.value)}
            className={`${entrada} cursor-pointer`}
          >
            {[1, 2, 3, 4, 5].map((dia) => (
              <option key={dia} value={dia}>
                {dia} {dia === 1 ? 'día' : 'días'}
              </option>
            ))}
          </select>
        </label>
      </section>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Días del plan">
        {dias.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setDiaActivoId(d.id)}
            aria-pressed={diaActivoId === d.id}
            className={`h-11 px-3 shrink-0 whitespace-nowrap border-2 font-bold uppercase tracking-[0.05em] text-sm transition-colors ${
              diaActivoId === d.id ? 'bg-birome border-birome text-white' : 'bg-papel border-tinta hover:bg-papel-2'
            }`}
          >
            {d.nombre || `Día ${d.id}`} <span className="tnum opacity-70">({d.ejercicios.length})</span>
          </button>
        ))}
      </div>

      {diaSeleccionado && (
        <section className="mt-4" aria-label="Configuración del día">
          <label className="block">
            <span className={rotulo}>Nombre o enfoque del día</span>
            <input
              type="text"
              value={diaSeleccionado.nombre}
              onChange={(e) => handleNombreDiaChange(diaSeleccionado.id, e.target.value)}
              placeholder="Ej. Pecho y Tríceps"
              className={`${entrada} font-bold`}
            />
          </label>

          <form onSubmit={handleAgregarEjercicio} className="mt-4 border-2 border-tinta bg-papel p-3">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_8rem] gap-2">
              <label className="block">
                <span className={rotulo}>Ejercicio</span>
                <input
                  type="text"
                  placeholder="Ej. Press Banca"
                  value={nuevoEj.nombre}
                  onChange={(e) => setNuevoEj({ ...nuevoEj, nombre: e.target.value })}
                  className={entrada}
                  required
                />
              </label>
              <label className="block">
                <span className={rotulo}>Series x reps</span>
                <input
                  type="text"
                  placeholder="4x8"
                  value={nuevoEj.seriesMeta}
                  onChange={(e) => setNuevoEj({ ...nuevoEj, seriesMeta: e.target.value })}
                  className={`${entrada} text-center font-bold text-2xl`}
                />
              </label>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 min-h-11 cursor-pointer">
                <input
                  type="checkbox"
                  checked={nuevoEj.esClave}
                  onChange={(e) => setNuevoEj({ ...nuevoEj, esClave: e.target.checked })}
                  className="size-5 accent-correccion"
                />
                <span className="font-bold uppercase tracking-[0.06em] text-sm">Ejercicio clave</span>
              </label>
              <button
                type="submit"
                className="h-11 px-4 inline-flex items-center gap-2 border-2 border-tinta bg-tinta text-papel font-bold uppercase tracking-[0.08em] text-sm hover:bg-birome hover:border-birome transition-colors"
              >
                <IconoMas />
                Agregar
              </button>
            </div>
          </form>

          <ul className="mt-4">
            {diaSeleccionado.ejercicios.length === 0 ? (
              <li className="sobre-papel inline-block py-6 pr-2 text-tinta-dim border-t-2 border-tinta w-full">
                Este día todavía no tiene ejercicios.
              </li>
            ) : (
              diaSeleccionado.ejercicios.map((ex, idx) => (
                <li key={ex.id} className="flex items-center gap-3 py-2.5 border-t-2 border-tinta">
                  <span className="sobre-papel w-6 font-hand text-xl text-birome tnum">{idx + 1}</span>
                  <div className="min-w-0 flex-1">
                    <span className="sobre-papel font-bold text-lg leading-tight pr-1">{ex.nombre}</span>
                    <span className="sobre-papel font-hand text-lg text-birome tnum pr-1">{ex.seriesMeta}</span>
                    {ex.esClave && (
                      <span className="sobre-papel inline-block -rotate-3 border-2 border-correccion text-correccion font-bold uppercase text-xs tracking-[0.08em] px-2 rounded-[50%/60%]">
                        Clave
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleEliminarEjercicio(diaSeleccionado.id, ex.id)}
                    aria-label={`Quitar ${ex.nombre}`}
                    className="h-11 px-3 font-bold uppercase tracking-[0.08em] text-sm text-tinta-dim hover:text-correccion hover:bg-papel-2 transition-colors"
                  >
                    Quitar
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>
      )}

      <button
        type="button"
        onClick={handleGuardar}
        className="mt-6 w-full h-14 border-2 border-birome bg-birome text-white font-bold uppercase tracking-[0.1em] text-lg hover:bg-tinta hover:border-tinta transition-colors"
      >
        Guardar plan del mes
      </button>
      <p role="status" aria-live="polite" className="sobre-papel mt-3 h-6 text-center font-hand text-lg font-bold text-birome">
        {guardado ? 'Plan guardado' : ''}
      </p>
    </div>
  );
}
