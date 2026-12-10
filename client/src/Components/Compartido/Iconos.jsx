// Iconos dibujados con un solo trazo (1.75), usados en navegación y acciones.
const base = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export const IconoHoy = () => (
  <svg {...base}>
    <path d="M3 9v6M6 6.5v11M18 6.5v11M21 9v6M6 12h12" />
  </svg>
);
export const IconoHistorico = () => (
  <svg {...base}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" />
    <path d="M3.5 10h17M3.5 15h17M9.5 4.5v15" />
  </svg>
);
export const IconoPlan = () => (
  <svg {...base}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </svg>
);
export const IconoCheck = () => (
  <svg {...base} width={26} height={26} strokeWidth={3}>
    <path d="M4.5 13l5 5L20 6.5" />
  </svg>
);
export const IconoMas = () => (
  <svg {...base} width={18} height={18} strokeWidth={2.75}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
