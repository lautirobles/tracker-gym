# API de Mi planilla

Node + Express + PostgreSQL. Guarda el catálogo de ejercicios, los planes por mes, los registros semanales y los días salteados.

## Estructura

```
api/
  index.js            Punto de entrada en Vercel (exporta la app)
vercel.json           Manda todas las rutas a api/index.js
src/
  index.js            Servidor local (npm run dev)
  app.js              Express: CORS, JSON, rutas, errores
  config.js           Variables de entorno
  autenticacion.js    Token Bearer (API_TOKEN)
  rutas.js            Endpoints
  validacion.js       Esquemas de entrada (zod)
  repositorio.js      SQL (mismas funciones que client/src/data/repositorio.js)
  errores.js          Respuestas de error
  db/
    pool.js           Conexión y transacciones
    migrar.js         Aplica las migraciones pendientes
    migraciones/      Archivos .sql numerados
```

## Correr en local

1. Creá una base gratis en [Neon](https://neon.tech) (o usá un PostgreSQL propio). En Neon conviene crear una rama `dev` para no tocar los datos reales.
2. `cp .env.example .env` y completá `DATABASE_URL`.
3. `npm install`
4. `npm run migrar`
5. `npm run dev` → http://localhost:3000/api/salud

## Endpoints

Todos (menos `/api/salud`) piden `Authorization: Bearer <API_TOKEN>` si `API_TOKEN` está definido.

| Método | Ruta | Body | Qué hace |
| --- | --- | --- | --- |
| GET | `/api/salud` | | Chequeo de vida |
| GET | `/api/datos` | | Todo: `{ catalogo, planes, planActivoId, registros, salteados }` |
| POST | `/api/ejercicios` | `{ nombre }` | Agrega al catálogo (si ya existe, devuelve ese) |
| PUT | `/api/planes/:AAAA-MM` | `{ totalSemanas, dias, activar? }` | Crea o reemplaza el plan del mes |
| PUT | `/api/plan-activo` | `{ planId }` | Cambia el mes que usa Hoy |
| PUT | `/api/registros/:planId/:semana/:diaId/:ejercicioId` | `{ peso, reps, nota? }` | Anota un ejercicio |
| PUT | `/api/salteados/:planId/:semana/:diaId` | | Marca "no fui" (borra lo anotado ese día) |
| DELETE | `/api/salteados/:planId/:semana/:diaId` | | Desmarca "no fui" |

Al guardar un plan, los registros de semanas, días o ejercicios que se quitaron se borran solos (claves foráneas en cascada).

## Conectar el cliente en local

1. En `client/`, copiá `.env.example` como `.env.local` con `VITE_API_URL=http://localhost:3000`.
2. `npm run dev` en `client/`. La primera vez pide la clave (`API_TOKEN`) y la guarda en el navegador.
3. Sin `VITE_API_URL`, el cliente guarda todo en el navegador (modo sin backend).

## Deploy en Vercel (plan Hobby, gratis)

Son dos proyectos de Vercel sobre el mismo repositorio: la API y el cliente. Subí el repo a GitHub primero.

**1. API**
1. En Vercel: *Add New → Project*, elegí el repo y poné **Root Directory: `server`**. Framework Preset: *Other*. El resto, por defecto.
2. Antes de desplegar, en *Storage → Create Database → Neon* (gratis) conectá una base al proyecto: carga sola `DATABASE_URL`.
3. En *Settings → Environment Variables* agregá:
   - `API_TOKEN`: una clave larga al azar (es la que vas a ingresar en la app).
   - `CORS_ORIGEN`: la URL del cliente (la tenés después del paso 2; mientras, dejá `http://localhost:5173`).
   - `NODE_ENV`: `production`.
4. Deploy. En cada deploy, el script `vercel-build` aplica las migraciones pendientes. Probá `https://<tu-api>.vercel.app/api/salud`.

**2. Cliente**
1. *Add New → Project*, mismo repo, **Root Directory: `client`**. Vercel detecta Vite solo.
2. Variable `VITE_API_URL` = `https://<tu-api>.vercel.app`.
3. Deploy. Copiá la URL del cliente, ponela en `CORS_ORIGEN` de la API y volvé a desplegar la API (*Deployments → Redeploy*).

**Cómo corre en Vercel:** `api/index.js` exporta la app de Express y `vercel.json` manda todas las rutas ahí, así que funciona igual que en local. `src/index.js` (con `listen`) solo se usa en local.

**Ojo con los deploys de preview:** si `DATABASE_URL` también está definida para *Preview*, los deploys de ramas usan (y migran) la misma base. La integración de Neon puede crear una rama de base por preview; si no, dejá `DATABASE_URL` solo en *Production*.

## Migraciones

Para cambiar el esquema, agregá un archivo nuevo en `src/db/migraciones/` con el siguiente número (`002_...sql`). Nunca edites uno ya aplicado. `npm run migrar` aplica solo los pendientes.
