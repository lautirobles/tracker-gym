---
version: 1
slug: "client-src-app-jsx"
primary_target: "client/src/App.jsx"
related_targets: ["client/src/Components"]
---

# App shell (Hoy, Histórico, Plan Mes)

Mode: Operate. Phone-first gym logging; also desktop for history/planning.

## Direction contract

THESIS: The app is the gym planilla people used to keep on paper: a squared notebook sheet where the lifter writes weights in blue pen. It refuses the dark-fitness-app template.

OWN-WORLD: Cream paper with pale-blue grid and a red margin line, near-black ink rules, blue birome for every number the user writes (Kalam), corrections and "clave" circled in red, Archivo Narrow caps for printed labels. Real inputs and buttons dressed in paper and ink, square corners, 2px ink borders.

STORY: Open Hoy, pick week and routine, write weight and reps in the boxed fields, tick to save. Histórico is a ruled table with progress marked in red; Plan sets up the month.

FIRST VIEWPORT: Phone: header "Mi planilla" with month in handwriting, week segmented selector, routine chips, routine title, then exercise rows with boxed Peso/Reps fields and tick; bottom tab bar in ink.

FORM: Operate shell with standard controls; chosen by the user from three mocks (libreta, grilla, estándar); supersedes the earlier plate-colour direction (seed:3f5ef11974398465).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
