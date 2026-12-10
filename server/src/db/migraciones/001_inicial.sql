-- Catálogo de ejercicios. El id es estable entre meses: así se sigue la evolución.
CREATE TABLE ejercicios (
  id                 TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  nombre             TEXT NOT NULL CHECK (length(nombre) BETWEEN 1 AND 80),
  -- Sin tildes ni mayúsculas: evita "Press banca" y "press Banca" duplicados.
  nombre_normalizado TEXT NOT NULL UNIQUE,
  creado_en          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Un plan por mes. id = 'AAAA-MM'.
CREATE TABLE planes (
  id             TEXT PRIMARY KEY CHECK (id ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  total_semanas  SMALLINT NOT NULL CHECK (total_semanas BETWEEN 1 AND 8),
  creado_en      TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE dias_plan (
  plan_id  TEXT NOT NULL REFERENCES planes (id) ON DELETE CASCADE,
  id       TEXT NOT NULL,
  posicion SMALLINT NOT NULL,
  nombre   TEXT NOT NULL CHECK (length(nombre) BETWEEN 1 AND 60),
  PRIMARY KEY (plan_id, id)
);

CREATE TABLE ejercicios_dia (
  plan_id      TEXT NOT NULL,
  dia_id       TEXT NOT NULL,
  ejercicio_id TEXT NOT NULL REFERENCES ejercicios (id),
  posicion     SMALLINT NOT NULL,
  series_meta  TEXT NOT NULL CHECK (length(series_meta) BETWEEN 1 AND 20),
  es_clave     BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (plan_id, dia_id, ejercicio_id),
  FOREIGN KEY (plan_id, dia_id) REFERENCES dias_plan (plan_id, id) ON DELETE CASCADE
);

-- Lo hecho en un ejercicio una semana. Si el ejercicio sale del plan, sus registros se borran solos.
CREATE TABLE registros (
  plan_id        TEXT NOT NULL,
  semana         SMALLINT NOT NULL CHECK (semana >= 1),
  dia_id         TEXT NOT NULL,
  ejercicio_id   TEXT NOT NULL,
  peso           NUMERIC(6, 2) NOT NULL CHECK (peso >= 0),
  reps           SMALLINT NOT NULL CHECK (reps > 0),
  nota           TEXT CHECK (length(nota) <= 120),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (plan_id, semana, dia_id, ejercicio_id),
  FOREIGN KEY (plan_id, dia_id, ejercicio_id)
    REFERENCES ejercicios_dia (plan_id, dia_id, ejercicio_id) ON DELETE CASCADE
);

-- Para la evolución de un ejercicio a lo largo de los meses.
CREATE INDEX registros_por_ejercicio ON registros (ejercicio_id, plan_id, semana);

-- Días del plan que no se hicieron esa semana.
CREATE TABLE dias_salteados (
  plan_id TEXT NOT NULL,
  semana  SMALLINT NOT NULL CHECK (semana >= 1),
  dia_id  TEXT NOT NULL,
  PRIMARY KEY (plan_id, semana, dia_id),
  FOREIGN KEY (plan_id, dia_id) REFERENCES dias_plan (plan_id, id) ON DELETE CASCADE
);

-- Configuración general: una sola fila.
CREATE TABLE configuracion (
  id             BOOLEAN PRIMARY KEY DEFAULT true CHECK (id),
  plan_activo_id TEXT REFERENCES planes (id) ON DELETE SET NULL
);
INSERT INTO configuracion DEFAULT VALUES;
