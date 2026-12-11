-- Intentos de entrar con una clave incorrecta, por IP. Se guarda un hash de la IP, no la IP.
-- Vive en la base (y no en memoria) porque en Vercel cada petición puede caer en una
-- instancia distinta de la función.
CREATE TABLE intentos_fallidos (
  ip_hash         TEXT PRIMARY KEY,
  cantidad        INTEGER NOT NULL,
  ventana_desde   TIMESTAMPTZ NOT NULL,
  bloqueado_hasta TIMESTAMPTZ
);
