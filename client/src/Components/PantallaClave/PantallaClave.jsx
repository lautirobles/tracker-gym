import { useState } from 'react';

/** Pide la clave de la API una sola vez; queda guardada en este navegador. */
export default function PantallaClave({ onIngresar }) {
  const [clave, setClave] = useState('');
  const [estado, setEstado] = useState('inicial'); // inicial | probando | incorrecta | bloqueada
  const [mensajeBloqueo, setMensajeBloqueo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clave.trim()) return;
    setEstado('probando');
    const resultado = await onIngresar(clave);
    if (resultado === true) return;
    if (resultado?.estado === 429) {
      setMensajeBloqueo(resultado.message);
      setEstado('bloqueada');
    } else {
      setEstado('incorrecta');
    }
  };

  return (
    <div className="pl-[60px] pr-4 pt-10 max-w-md">
      <h1 className="sobre-papel inline-block font-bold uppercase text-[28px] tracking-[0.04em] leading-none pr-2">
        Tu clave
      </h1>
      <p className="sobre-papel mt-2 text-tinta-dim">
        Ingresá la clave de la API (la variable API_TOKEN del servidor). Se pide una sola vez en este dispositivo.
      </p>

      <form onSubmit={handleSubmit} className="mt-5">
        <label className="block">
          <span className="sobre-papel inline-block text-xs font-bold uppercase tracking-[0.12em] text-tinta-dim mb-1">
            Clave
          </span>
          <input
            type="password"
            value={clave}
            onChange={(e) => {
              setClave(e.target.value);
              if (estado === 'incorrecta') setEstado('inicial');
            }}
            autoComplete="current-password"
            autoFocus
            className="w-full h-12 border-2 border-tinta bg-papel-2 px-3 font-hand text-xl text-birome focus:outline-none focus-visible:outline-3 focus-visible:outline-birome focus-visible:outline-offset-2"
          />
        </label>
        <button
          type="submit"
          disabled={estado === 'probando'}
          className="mt-4 w-full h-14 border-2 border-birome bg-birome text-white font-bold uppercase tracking-[0.1em] text-lg hover:bg-tinta hover:border-tinta disabled:opacity-60 transition-colors"
        >
          {estado === 'probando' ? 'Probando…' : 'Entrar'}
        </button>
        <p role="alert" className="sobre-papel mt-3 min-h-6 font-bold text-correccion">
          {estado === 'incorrecta' ? 'Esa clave no es correcta.' : estado === 'bloqueada' ? mensajeBloqueo : ''}
        </p>
      </form>
    </div>
  );
}
