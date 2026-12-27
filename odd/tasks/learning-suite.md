# Learning suite: paths, class mode, labs, editor, worksheets, offline, families

Objective: students come back, the teacher uses the site in class. Branch `feat/learning-suite` on top of `perf/seo-and-speed`; delivery `ask-on-risk`, one commit per task.
Checks: `npx tsc --noEmit`, `npx playwright test` (added in T9). No build or deploy without a request.

## Specs

- S1 "Rutas de aprendizaje con progreso": paths per grade; short explanation, exercise, automatic check, badge. Progress stays in the browser, no accounts.
- S2 "Modo clase": full screen for the projector with goal, task, timer, solution revealed by the teacher, QR code to the same exercise.
- S3 "Laboratorios visuales": sorting step by step, binary numbers, Caesar cipher, automata, SQL in the browser.
- S4 "Panel para editar contenido": add worksheets, videos and units with a form, without touching code. Replaces the admin login whose password is visible.
- S5 "Hojas de trabajo automáticas": every exercise prints as an A4 sheet with a QR code, solution separate.
- S6 "App instalable y sin conexión": installable, exercises work without a connection.
- S7 "Rincón para familias en varios idiomas": simple German, Turkish, Arabic, English, Spanish; translations need review by a speaker.
- S8 "También sumaría las 92 pruebas al repo para que corran solas en cada PR".

## Tasks

- [x] T1 automatic checks, new exercises, progress store (S1), inline
- [x] T2 learning paths (S1), inline
- [x] T3 labs (S3), inline
- [x] T4 class mode (S2), inline
- [x] T5 worksheets (S5), inline
- [x] T6 content editor, login removed (S4), inline
- [x] T7 families (S7), inline
- [x] T8 offline app (S6), inline
- [x] T9 tests and CI (S8), inline
- [x] T10 navigation, search, README, final checks (all), inline

## Log

- L1 (2026-12-27) User: "hazme propuestas de mejoras considerables premium"; after seven proposals and a suggested first package: "haz todas de una vez".
- L2 Decisions: the editor has no server, so it writes one content file through the browser's folder access (download as fallback). Progress is stored per device only. Translations are marked as unreviewed.
- L3 Route: everything inline; units share the exercise model, navigation and search. Engram mirror pending (project name is ambiguous).
- L4 Found on the way: an unlayered rule hid every border color class (own commit); Safari could stop halfway when search jumped to a hidden project (fixed in `lib/use-hash.ts`).
- L5 Checks on the development server: `tsc` clean, Playwright in Chromium and WebKit. Pending: production build, the two offline tests that need it, first run of the GitHub workflow.
