# Find everything: curricula, audiences, materials, search, FAQ, live code

Objective: parents, students and teachers find what they look for. Branch `feat/find-everything` (stacked on PR #2), one PR.
Checks: `npx tsc --noEmit`, Playwright scripts against the dev server and the build. No test runner in the repo. Engram mirror: pending (project name is ambiguous).

## Specs

- S1 "Seria mi bueno tener un apartado donde se muestran los planes de estudios de 5/6, 7/8, 9/10 y de la Oberstufe": page with four tabs; 7/8 and 9/10 complete from the school documents; 5/6 and Oberstufe show topics and a notice, no invented plan.
- S2 Entry points for students, parents and teachers with their most common tasks.
- S3 Materials with real resources per topic, linked from the curriculum units; adding a file is one line of content.
- S4 Search with results grouped by kind.
- S5 FAQ; answers only state what the school documents or the site already say.
- S6 Python and HTML exercises that run in the page without installation.

## Tasks

- [x] T1 content layer (S1, S3, S5, S6), inline
- [x] T2 curriculum page (S1), inline
- [x] T3 exercise page (S6), inline
- [x] T4 audiences, materials, FAQ, navigation on the home page (S2, S3, S5), inline
- [x] T5 search (S4), inline
- [x] T6 README, browser checks (all), inline

## Log

- L1 (2026-12-27) User: "hazme mas propuestas de mejoras premiums, recuerda que los padres, usuarios, alumnos, profesores deben de encontrar todo lo que buscan. Seria mi bueno tener un apartado donde se muestran los planes de estudios de 5/6, 7/8, 9/10 y de la Oberstufe". After six proposals: "si, implementalos todos  si tienes preguntas, me las haces".
- L2 Curriculum texts were extracted from `public/docs`; every bullet of both sources is present (115 + 1 without a bullet mark, 125). The student goals of 9/10 are paraphrased from its competences because that document has no student-facing list.
- L3 (2026-12-27) `tsc --noEmit` clean. Playwright on the dev server, Chromium and WebKit: 0 failures. Covers all 9 solutions, endless loop and output limits, deep links, search, FAQ, internal links, 390 px layout and the printed plan. Not run: Firefox, physical phone, ESLint.
- L4 (2026-12-27) Static export built with `BASE_PATH=/robotic` and deployed to the local XAMPP; the same checks pass there.
