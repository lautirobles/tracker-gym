import { useState } from 'react';
import { IconoMas } from '../Compartido/Iconos';
import { NOMBRES_MES, idMes, mesActualId, nombreMes, partesMes } from '../../data/meses';
import { datosHuerfanos, normalizar } from '../../data/consultas';
import { crearId } from '../../data/ids';

const SEMANAS_POR_DEFECTO = 5;
const DIAS_POR_DEFECTO = 3;

const nuevoDia = (numero) => ({ id: crearId('dia'), nombre: `Día ${numero}`, ejercicios: [] });
const planVacio = (id) => ({
  id,
  totalSemanas: SEMANAS_POR_DEFECTO,
  dias: Array.from({ length: DIAS_POR_DEFECTO }, (_, i) => nuevoDia(i + 1)),
});

const rotulo = 'sobre-papel inline-block text-xs font-bold uppercase tracking-[0.12em] text-tinta-dim mb-1';
const entrada =
  'w-full h-12 border-2 border-tinta bg-papel-2 px-3 font-hand text-xl text-birome placeholder:text-lapiz focus:outline-none focus-visible:outline-3 focus-visible:outline-birome focus-visible:outline-offset-2';
const botonChico =
  'h-11 min-w-11 px-2 font-bold uppercase tracking-[0.08em] text-sm text-tinta-dim hover:text-birome hover:bg-papel-2 disabled:text-lapiz disabled:hover:bg-transparent transition-colors';

export default function PlanificadorMes({
  planes,
  planActivoId,
  catalogo,
  registros,
  salteados,
  onGuardarPlan,
  onActivarPlan,
  onCrearEjercicio,
}) {
  const [borrador, setBorrador] = useState(() => {
    const activo = planes.find((p) => p.id === planActivoId);
    return activo ? structuredClone(activo) : planVacio(mesActualId());
  });
  const [sucio, setSucio] = useState(false);
  const [diaActivoId, setDiaActivoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [guardando, setGuardando] = useState(false);

  /** Corre un guardado. Si falla, el error lo muestra App y acá no se da por hecho. */
  const guardar = async (accion) => {
    setGuardando(true);
    try {
      await accion();
      return true;
    } catch {
      return false;
    } finally {
      setGuardando(false);
    }
  };

  // Formulario para agregar un ejercicio
  const [busqueda, setBusqueda] = useState('');
  const [seleccionId, setSeleccionId] = useState(null);
  const [nuevoMeta, setNuevoMeta] = useState('4x8');
  const [nuevoClave, setNuevoClave] = useState(false);
  const [aviso, setAviso] = useState('');

  const nombres = new Map(catalogo.map((e) => [e.id, e.nombre]));
  const guardado = planes.find((p) => p.id === borrador.id);
  const esActivo = borrador.id === planActivoId;
  const { anio, mes } = partesMes(borrador.id);
  const diaSeleccionado = borrador.dias.find((d) => d.id === diaActivoId) ?? borrador.dias[0];

  const anioActual = new Date().getFullYear();
  const aniosPlanes = planes.map((p) => partesMes(p.id).anio);
  const anioDesde = Math.min(anioActual - 1, ...aniosPlanes);
  const anioHasta = Math.max(anioActual + 1, ...aniosPlanes);
  const anios = Array.from({ length: anioHasta - anioDesde + 1 }, (_, i) => anioDesde + i);

  const actualizar = (cambio) => {
    setBorrador(cambio);
    setSucio(true);
    setMensaje('');
  };

  const actualizarDia = (diaId, cambio) =>
    actualizar((p) => ({ ...p, dias: p.dias.map((d) => (d.id === diaId ? cambio(d) : d)) }));

  const cambiarMes = (nuevoAnio, nuevoMes) => {
    const id = idMes(nuevoAnio, nuevoMes);
    if (id === borrador.id) return;
    if (sucio && !window.confirm('Tenés cambios sin guardar en este mes. ¿Querés descartarlos?')) return;
    const existente = planes.find((p) => p.id === id);
    setBorrador(existente ? structuredClone(existente) : planVacio(id));
    setSucio(false);
    setDiaActivoId(null);
    setMensaje('');
    setAviso('');
  };

  const cambiarCantidadDias = (valor) => {
    const num = Number(valor);
    const sobrantes = borrador.dias.slice(num);
    if (
      sobrantes.some((d) => d.ejercicios.length > 0) &&
      !window.confirm(`Se van a quitar ${sobrantes.map((d) => `"${d.nombre}"`).join(', ')} con sus ejercicios. ¿Seguís?`)
    ) {
      return;
    }
    const nuevos = Array.from({ length: Math.max(0, num - borrador.dias.length) }, (_, i) =>
      nuevoDia(borrador.dias.length + i + 1)
    );
    actualizar((p) => ({ ...p, dias: [...p.dias.slice(0, num), ...nuevos] }));
  };

  const moverEjercicio = (diaId, indice, direccion) =>
    actualizarDia(diaId, (d) => {
      const ejercicios = [...d.ejercicios];
      const destino = indice + direccion;
      [ejercicios[indice], ejercicios[destino]] = [ejercicios[destino], ejercicios[indice]];
      return { ...d, ejercicios };
    });

  const editarEjercicio = (diaId, ejercicioId, cambios) =>
    actualizarDia(diaId, (d) => ({
      ...d,
      ejercicios: d.ejercicios.map((ex) => (ex.ejercicioId === ejercicioId ? { ...ex, ...cambios } : ex)),
    }));

  const quitarEjercicio = (diaId, ejercicioId) =>
    actualizarDia(diaId, (d) => ({ ...d, ejercicios: d.ejercicios.filter((ex) => ex.ejercicioId !== ejercicioId) }));

  // Sugerencias del catálogo mientras se escribe
  const consulta = normalizar(busqueda);
  const yaEnDia = new Set(diaSeleccionado?.ejercicios.map((ex) => ex.ejercicioId));
  const sugerencias =
    consulta && !seleccionId
      ? catalogo.filter((e) => normalizar(e.nombre).includes(consulta) && !yaEnDia.has(e.id)).slice(0, 8)
      : [];
  const existeEnCatalogo = catalogo.some((e) => normalizar(e.nombre) === consulta);
  const esNuevo = consulta !== '' && !seleccionId && !existeEnCatalogo;

  const handleAgregarEjercicio = async (e) => {
    e.preventDefault();
    if (!consulta || !diaSeleccionado || guardando) return;

    let ejercicio =
      catalogo.find((x) => x.id === seleccionId) ?? catalogo.find((x) => normalizar(x.nombre) === consulta);
    if (!ejercicio) {
      const creado = await guardar(async () => {
        ejercicio = await onCrearEjercicio(busqueda);
      });
      if (!creado) return;
    }

    if (yaEnDia.has(ejercicio.id)) {
      setAviso(`${ejercicio.nombre} ya está en este día.`);
      return;
    }

    actualizarDia(diaSeleccionado.id, (d) => ({
      ...d,
      ejercicios: [
        ...d.ejercicios,
        { ejercicioId: ejercicio.id, seriesMeta: nuevoMeta.trim() || '4x8', esClave: nuevoClave },
      ],
    }));
    setBusqueda('');
    setSeleccionId(null);
    setNuevoMeta('4x8');
    setNuevoClave(false);
    setAviso('');
  };

  const handleGuardar = async () => {
    const plan = {
      ...borrador,
      dias: borrador.dias.map((d, i) => ({
        ...d,
        nombre: d.nombre.trim() || `Día ${i + 1}`,
        ejercicios: d.ejercicios.map((ex) => ({ ...ex, seriesMeta: ex.seriesMeta.trim() || '4x8' })),
      })),
    };
    const huerfanos = datosHuerfanos(plan, registros, salteados);
    const perdidos = huerfanos.registros.length + huerfanos.salteados.length;
    if (
      perdidos > 0 &&
      !window.confirm(
        `Con estos cambios se borran ${perdidos} ${perdidos === 1 ? 'dato anotado' : 'datos anotados'} de ${nombreMes(plan.id)} (semanas, días o ejercicios que quitaste). ¿Seguís?`
      )
    ) {
      return;
    }
    const nuevo = !guardado;
    if (!(await guardar(() => onGuardarPlan(plan, { activar: nuevo })))) return;
    setBorrador(plan);
    setSucio(false);
    setMensaje(nuevo ? 'Plan guardado. Ya lo podés usar en Hoy.' : 'Plan guardado');
  };

  const handleActivar = async () => {
    if (await guardar(() => onActivarPlan(borrador.id))) setMensaje('Ahora Hoy usa este mes');
  };

  return (
    <div className="pl-[60px] pr-4 pt-4 max-w-2xl">
      <header className="mb-5">
        <h1 className="sobre-papel inline-block font-bold uppercase text-[28px] tracking-[0.04em] leading-none pr-2">
          Plan del mes
        </h1>
        <p className="sobre-papel mt-1 text-tinta-dim">Definí la estructura y después anotá tus pesos contra ella.</p>
      </header>

      <section aria-label="Parámetros del mes" className="pb-5 border-b-2 border-tinta">
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <label className="block">
            <span className={rotulo}>Mes</span>
            <select value={mes} onChange={(e) => cambiarMes(anio, Number(e.target.value))} className={`${entrada} cursor-pointer`}>
              {NOMBRES_MES.map((nombre, i) => (
                <option key={nombre} value={i + 1}>
                  {nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={rotulo}>Año</span>
            <select value={anio} onChange={(e) => cambiarMes(Number(e.target.value), mes)} className={`${entrada} cursor-pointer`}>
              {anios.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 min-h-11">
          <span className="sobre-papel font-hand text-lg text-tinta-dim pr-1">
            {!guardado ? 'Mes nuevo, todavía sin guardar' : esActivo ? 'Es el mes que usás en Hoy' : 'Mes guardado'}
          </span>
          {guardado && !esActivo && (
            <button
              type="button"
              onClick={handleActivar}
              disabled={guardando}
              className="disabled:opacity-60 h-11 px-3 border-2 border-tinta bg-papel font-bold uppercase tracking-[0.08em] text-sm hover:bg-tinta hover:text-papel transition-colors"
            >
              Usar este mes en Hoy
            </button>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block">
            <span className={rotulo}>Duración</span>
            <select
              value={borrador.totalSemanas}
              onChange={(e) => actualizar((p) => ({ ...p, totalSemanas: Number(e.target.value) }))}
              className={`${entrada} cursor-pointer`}
            >
              {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'semana' : 'semanas'}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={rotulo}>Días por semana</span>
            <select
              value={borrador.dias.length}
              onChange={(e) => cambiarCantidadDias(e.target.value)}
              className={`${entrada} cursor-pointer`}
            >
              {Array.from({ length: 7 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'día' : 'días'}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none" role="group" aria-label="Días del plan">
        {borrador.dias.map((d, i) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              setDiaActivoId(d.id);
              setAviso('');
            }}
            aria-pressed={diaSeleccionado?.id === d.id}
            className={`h-11 px-3 shrink-0 whitespace-nowrap border-2 font-bold uppercase tracking-[0.05em] text-sm transition-colors ${
              diaSeleccionado?.id === d.id ? 'bg-birome border-birome text-white' : 'bg-papel border-tinta hover:bg-papel-2'
            }`}
          >
            {d.nombre || `Día ${i + 1}`} <span className="tnum opacity-70">({d.ejercicios.length})</span>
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
              onChange={(e) => actualizarDia(diaSeleccionado.id, (d) => ({ ...d, nombre: e.target.value }))}
              placeholder="Ej. Pecho y Tríceps"
              className={`${entrada} font-bold`}
            />
          </label>

          <form onSubmit={handleAgregarEjercicio} className="mt-4 border-2 border-tinta bg-papel p-3">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_8rem] gap-2">
              <div>
                <label className="block">
                  <span className={rotulo}>Ejercicio</span>
                  <input
                    type="text"
                    placeholder="Buscá o escribí uno nuevo"
                    value={busqueda}
                    onChange={(e) => {
                      setBusqueda(e.target.value);
                      setSeleccionId(null);
                      setAviso('');
                    }}
                    autoComplete="off"
                    className={entrada}
                    required
                  />
                </label>
                {sugerencias.length > 0 && (
                  <ul className="border-2 border-t-0 border-tinta bg-papel-2" aria-label="Ejercicios de tu lista">
                    {sugerencias.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setBusqueda(s.nombre);
                            setSeleccionId(s.id);
                          }}
                          className="w-full min-h-11 px-3 text-left font-bold hover:bg-papel border-b border-cuadro last:border-b-0"
                        >
                          {s.nombre}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {esNuevo && (
                  <p className="mt-1 text-sm text-tinta-dim">
                    No está en tu lista: se agrega como ejercicio nuevo.
                  </p>
                )}
              </div>
              <label className="block">
                <span className={rotulo}>Series x reps</span>
                <input
                  type="text"
                  placeholder="4x8"
                  value={nuevoMeta}
                  onChange={(e) => setNuevoMeta(e.target.value)}
                  className={`${entrada} text-center font-bold text-2xl`}
                />
              </label>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 min-h-11 cursor-pointer">
                <input
                  type="checkbox"
                  checked={nuevoClave}
                  onChange={(e) => setNuevoClave(e.target.checked)}
                  className="size-5 accent-correccion"
                />
                <span className="font-bold uppercase tracking-[0.06em] text-sm">Ejercicio clave</span>
              </label>
              <button
                type="submit"
                disabled={guardando}
                className="disabled:opacity-60 h-11 px-4 inline-flex items-center gap-2 border-2 border-tinta bg-tinta text-papel font-bold uppercase tracking-[0.08em] text-sm hover:bg-birome hover:border-birome transition-colors"
              >
                <IconoMas />
                {esNuevo ? 'Crear y agregar' : 'Agregar'}
              </button>
            </div>
            {aviso && (
              <p role="alert" className="mt-2 text-sm font-bold text-correccion">
                {aviso}
              </p>
            )}
          </form>

          <ul className="mt-4">
            {diaSeleccionado.ejercicios.length === 0 ? (
              <li className="sobre-papel inline-block py-6 pr-2 text-tinta-dim border-t-2 border-tinta w-full">
                Este día todavía no tiene ejercicios.
              </li>
            ) : (
              diaSeleccionado.ejercicios.map((ex, idx) => {
                const nombre = nombres.get(ex.ejercicioId) ?? 'Ejercicio';
                return (
                  <li key={ex.ejercicioId} className="py-2.5 border-t-2 border-tinta">
                    <div className="flex items-center gap-3">
                      <span className="sobre-papel w-6 font-hand text-xl text-birome tnum">{idx + 1}</span>
                      <span className="sobre-papel min-w-0 flex-1 font-bold text-lg leading-tight pr-1">{nombre}</span>
                      <button
                        type="button"
                        onClick={() => moverEjercicio(diaSeleccionado.id, idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Subir ${nombre}`}
                        className={botonChico}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => moverEjercicio(diaSeleccionado.id, idx, 1)}
                        disabled={idx === diaSeleccionado.ejercicios.length - 1}
                        aria-label={`Bajar ${nombre}`}
                        className={botonChico}
                      >
                        ↓
                      </button>
                    </div>
                    <div className="mt-1.5 pl-9 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <label className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-[0.1em] text-tinta-dim">Meta</span>
                        <input
                          type="text"
                          value={ex.seriesMeta}
                          onChange={(e) => editarEjercicio(diaSeleccionado.id, ex.ejercicioId, { seriesMeta: e.target.value })}
                          aria-label={`Series x reps de ${nombre}`}
                          className="w-20 h-11 border-2 border-tinta bg-papel-2 text-center font-hand font-bold text-xl text-birome focus:outline-none focus-visible:outline-3 focus-visible:outline-birome focus-visible:outline-offset-2"
                        />
                      </label>
                      <label className="flex items-center gap-2 min-h-11 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ex.esClave}
                          onChange={(e) => editarEjercicio(diaSeleccionado.id, ex.ejercicioId, { esClave: e.target.checked })}
                          className="size-5 accent-correccion"
                        />
                        <span className="font-bold uppercase tracking-[0.06em] text-sm">Clave</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => quitarEjercicio(diaSeleccionado.id, ex.ejercicioId)}
                        aria-label={`Quitar ${nombre}`}
                        className={`${botonChico} ml-auto hover:text-correccion`}
                      >
                        Quitar
                      </button>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </section>
      )}

      <button
        type="button"
        onClick={handleGuardar}
        disabled={guardando}
        className="mt-6 w-full h-14 border-2 border-birome bg-birome text-white font-bold uppercase tracking-[0.1em] text-lg hover:bg-tinta hover:border-tinta disabled:opacity-60 disabled:cursor-wait transition-colors"
      >
        {guardando ? 'Guardando…' : `Guardar plan de ${nombreMes(borrador.id)}`}
      </button>
      <p role="status" aria-live="polite" className="sobre-papel mt-3 min-h-6 text-center font-hand text-lg font-bold text-birome">
        {mensaje || (sucio ? 'Hay cambios sin guardar' : '')}
      </p>
    </div>
  );
}
