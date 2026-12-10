// IDs generados en el cliente. Cuando exista el backend, los va a asignar él.
export const crearId = (prefijo) =>
  `${prefijo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
