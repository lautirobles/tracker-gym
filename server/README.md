# API de Mi planilla

Node + Express + PostgreSQL. Guarda el catálogo de ejercicios, los planes por mes, los registros semanales y los días salteados.

## Estructura

```
src/
  index.js            Arranca el servidor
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

## Deploy gratis (Neon + Render)

1. **Base:** en Neon, copiá la connection string de la rama principal.
2. **API:** en [Render](https://render.com), *New → Web Service* desde el repo:
   - Root Directory: `server`
   - Build Command: `npm ci`
   - Start Command: `npm run migrar && npm start`
   - Health Check Path: `/api/salud`
   - Variables: `DATABASE_URL`, `API_TOKEN` (una clave larga al azar), `CORS_ORIGEN` (la URL donde publiques el cliente), `NODE_ENV=production`
3. El plan gratis de Render duerme el servicio tras ~15 min sin uso: la primera petición después tarda cerca de un minuto.

## Migraciones

Para cambiar el esquema, agregá un archivo nuevo en `src/db/migraciones/` con el siguiente número (`002_...sql`). Nunca edites uno ya aplicado. `npm run migrar` aplica solo los pendientes.
