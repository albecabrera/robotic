# Informatik an der ESG

Portal de Informatik para la **Elisabeth-Selbert-Gesamtschule Bonn**: rutas de aprendizaje, ejercicios con corrección automática, laboratorios interactivos, planes de estudio internos (Lehrpläne), materiales y modo clase para el curso de Informatik del Sr. Cabrera. Funciona sin servidor propio ni cuentas de usuario, y se puede usar sin conexión.

**Dev**: [http://localhost:3000](http://localhost:3000) · **XAMPP**: [http://localhost/robotic/](http://localhost/robotic/)

## Stack

| Tecnología | Versión | Uso |
|---|---|---|
| [Next.js](https://nextjs.org) | 16.x | Framework (App Router + Turbopack, static export) |
| [React](https://react.dev) | 19.x | UI |
| [TypeScript](https://www.typescriptlang.org) | 6.x | Tipado estático |
| [Tailwind CSS](https://tailwindcss.com) | 4.x | Estilos (`@tailwindcss/postcss`) |
| [framer-motion](https://motion.dev) | 12.x | Animaciones (springs, reveals, carrusel, contadores) |
| [Spline](https://spline.design) | 4.x / 1.x | Escena 3D del robot en el hero (WebGL) |
| [Blender](https://www.blender.org) | 4.5 LTS | Loops 3D pre-renderizados (EEVEE) de las tarjetas y tabs |
| [Radix UI](https://www.radix-ui.com) | — | Primitivas accesibles (`accordion`, `tabs`, `slot`) |
| [next-themes](https://github.com/pacocoursey/next-themes) | 0.4 | Tema forzado a **dark only** |
| [lucide-react](https://lucide.dev) | 1.x | Íconos |
| `react-icons` | — | Logos de lenguajes (SiScratch, SiPython, SiHtml5) |
| `class-variance-authority`, `clsx`, `tailwind-merge` | — | Composición de clases (`cn()`) |
| `tw-animate-css` | 1.x | Utilidades de animación CSS |

## Comandos

```bash
npm install            # instalar dependencias
npm run dev            # dev server → http://localhost:3000 (mata el puerto previo automáticamente)
npm run build          # build de producción estándar
npm run build:xampp    # build con BASE_PATH=/robotic para XAMPP
npm run deploy:xampp   # build:xampp + copia a /Users/acabrera/xampp-data/htdocs/robotic
npm test               # pruebas con Playwright (Chromium y WebKit)
npm run lint           # ESLint
npm run render:3d      # re-renderiza los loops 3D con Blender (requiere ffmpeg y cwebp)
npm run shots          # QA visual: capturas de las secciones clave (desktop + móvil) en .shots/
```

Requisitos: **Node.js 20+**, browser con **WebGL habilitado** (ver Troubleshooting).

> `npm run shots` necesita el dev server corriendo y el browser de Playwright (`npx playwright install chromium` una sola vez). Apunta a otra URL con `BASE=http://localhost/robotic npm run shots`. La salida en `.shots/` está en `.gitignore`.

## Estructura del proyecto

```
app/
  layout.tsx        # Root layout: fuentes, dark mode, Open Graph/Twitter meta
  page.tsx          # Portada
  lehrplaene/       # Planes de estudio
  ueben/            # Ejercicios de código
  lernpfade/        # Rutas de aprendizaje
  labor/            # Laboratorios interactivos
  unterricht/       # Modo clase para el proyector
  arbeitsblatt/     # Hojas de trabajo A4
  familien/         # Información para familias en cinco idiomas
  verwaltung/       # Editor de contenido
  manifest.ts       # Datos de la app instalable
  globals.css       # Tailwind 4, design tokens, clases utilitarias (section-shell, heading-2…)
  not-found.tsx     # Página 404
  sitemap.ts, robots.ts
  img/              # Logos de herramientas (WebP de 96 px)
assets/             # Originales de logos y capturas de xLogo (no se publican)
content/            # Textos y datos (ver "Editar el contenido")
components/
  page-frame.tsx    # Marco común de las páginas internas
  curriculum/       # Vista de planes: pestañas, barra de horas y unidades
  exercises/        # Editor de código y ejecución aislada de Python
  paths/, labs/, teaching/, families/, admin/   # Componentes de cada página
  blocks/
    spline-hero.tsx              # Hero: Spotlight + texto + robot 3D con ErrorBoundary
  ui/
    programming-tools-grid.tsx   # Grid animado de herramientas (stagger + hover spring)
    learning-roadmap.tsx         # Roadmap Kl.5→Abitur con contadores animados en los números
    project-showcase.tsx         # Proyecto destacado xLogo (galería + lightbox) + tarjetas de proyectos
    site-search.tsx              # Buscador agrupado por tipo (navbar + Cmd/Ctrl+K)
    audience-links.tsx           # Accesos para alumnos, padres y docentes
    faq-section.tsx              # Preguntas frecuentes
    resource-links.tsx           # Lista de enlaces a ejercicios, videos, herramientas y archivos
    material-filter.tsx          # Filtro de materiales por nivel
    eltern-section.tsx           # Sección para padres (3 tarjetas animadas)
    grade-picker.tsx             # Selector de clase (hero, proyectos y materiales)
    pioneers.tsx                 # Pioneros de la informática + créditos de las fotos
    learn-section.tsx            # Accesos a rutas, ejercicios, videos y laboratorios con escenas 3D
    qr-code.tsx                  # Código QR de una página del sitio
    offline-button.tsx           # Guarda el sitio en el dispositivo
    testimonials-columns-1.tsx   # Fila deslizable de Lernvideos
    navbar-1.tsx                 # Navegación con scroll-spy + botón de búsqueda
    footer-column.tsx            # Footer 5 columnas
    blender-loop.tsx             # Reproduce un loop de Blender (lazy, pausa fuera de pantalla)
    …                            # glowing-button, spline-hero, splite, accordion, etc.
blender/
  render.py         # Modela, anima y renderiza todas las escenas 3D
  scenes/           # Una escena .blend editable por loop (generadas por render.py)
public/
  3d/               # Loops .mp4 + pósters .webp generados
  docs/
    lehrplan-7-8.pdf             # Lehrplan interno Jahrgänge 7/8
    lehrplan-9-10.docx           # Lehrplan interno Jahrgänge 9/10
  vendor/           # Skulpt (Python) y sql.js (SQLite) para el navegador
  sw.js             # Service worker: páginas disponibles sin conexión
  projekte/
    xlogo/                       # Stadtlandschaften de alumnos (WP-Informatik 7)
lib/
  utils.ts          # cn() — clsx + tailwind-merge
  url.ts            # Prefijo de la ruta base
  use-hash.ts       # Enlaces directos que abren contenido plegado
  progress.ts       # Progreso del alumno en este dispositivo
  check-exercise.ts # Corrección automática
  labs/             # Lógica de los laboratorios
  offline.ts        # Guardado para usar sin conexión
  accents.ts        # Paleta de acento centralizada (blue, orange, green, purple, amber, red, teal)
```

## Páginas

| Ruta | Contenido |
|------|-----------|
| `/` | Hero, accesos por perfil, Lernweg, herramientas, proyectos, materiales, videos, padres, preguntas frecuentes |
| `/lehrplaene/` | Planes de estudio 5/6, 7/8, 9/10 y Oberstufe, con versión para imprimir |
| `/ueben/` | Ejercicios de Python, HTML y SQL con corrección automática |
| `/lernpfade/` | Cinco rutas de aprendizaje: explicación, ejemplo y ejercicio o pregunta en cada paso |
| `/labor/` | Números binarios, César, ordenamiento, autómatas y SQL |
| `/unterricht/` | Modo clase: objetivo, explicación, ejercicio con QR y temporizador, solución a pedido |
| `/arbeitsblatt/` | Hojas A4 con QR y soluciones en una página aparte |
| `/familien/` | Lo esencial para familias en alemán sencillo, inglés, turco, árabe y español |
| `/verwaltung/` | Editor de materiales y unidades (no aparece en buscadores) |

Enlaces directos: `/lehrplaene/#klasse-7-8`, `/lehrplaene/#uv-9-10-3` (una unidad), `/ueben/#caesar` (un ejercicio), `/lernpfade/python/#schritt-3` (un paso), `/unterricht/#python-3` o `/unterricht/#aufgabe-caesar` (una clase), `/arbeitsblatt/#caesar,css` (hojas), `/#frage-bewertung` (una pregunta).

## Editar el contenido (`content/`)

Los textos están separados de los componentes. El buscador y las páginas se actualizan solos.

| Archivo | Contenido |
|---------|-----------|
| `lehrplan-units.json` | Unidades de los planes 7/8 y 9/10, tomadas de `public/docs` |
| `plans.ts` | Datos de cada plan: título, aviso y documento descargable |
| `materials.ts` | Materiales por tema |
| `exercises.ts` | Ejercicios con consigna, pista y solución |
| `checks.ts` | Qué se comprueba en cada ejercicio y el mensaje si falta algo |
| `paths.ts`, `labs.ts` | Rutas de aprendizaje y laboratorios |
| `families.ts` | Página para familias en cada idioma |
| `eigene-inhalte.json` | Lo que se agrega desde `/verwaltung/` |
| `faq.ts` | Preguntas frecuentes |
| `audiences.ts` | Accesos para alumnos, padres y docentes |
| `projects.ts`, `videos.ts` | Proyectos y videos |

### Editor sin código (`/verwaltung/`)

Formularios para agregar materiales y unidades del plan, incluido 5/6. No hay contraseña porque no hay nada que proteger en el sitio: "Im Projektordner speichern" escribe `content/eigene-inhalte.json` y los archivos nuevos en `public/material/` de la carpeta que se elige en la computadora. Necesita Chrome o Edge; los demás navegadores descargan los archivos. Los cambios se ven en el sitio después del siguiente build y deploy.

### Agregar un material a mano

1. Copiar el archivo a `public/material/`, por ejemplo `public/material/caesar.pdf`.
2. Agregar una línea en `resources` del tema que corresponda, en `content/materials.ts`:

```ts
{ kind: "Datei", label: "Arbeitsblatt Caesar (PDF)", href: "/material/caesar.pdf", units: ["7-8-4"] },
```

`units` es opcional: muestra el material también dentro de esa unidad del plan. Los identificadores están en `lehrplan-units.json`.

### Agregar un ejercicio

Agregarlo en `exercises.ts` y su comprobación en `checks.ts`. `npm test` verifica que la solución apruebe y que el código inicial no. La hoja de trabajo y la clase para el proyector se crean solas.

### Traducciones para familias

Los textos en inglés, turco, árabe y español de `families.ts` todavía no fueron revisados por una persona que domine el idioma, y la página lo avisa. Después de la revisión, poner `reviewed: true` en ese idioma.

### Python y SQL en el navegador

`/ueben/` usa [Skulpt](https://skulpt.org) 1.2.0 (licencia MIT), copiado en `public/vendor/skulpt`, sin servicios externos. Se descarga recién al pulsar "Starten". El programa corre en un iframe aislado (`sandbox="allow-scripts"`): no accede al sitio, y "Anhalten" lo detiene quitando el iframe.

Las consultas SQL usan [sql.js](https://sql.js.org) 1.14.0 (licencia MIT) en `public/vendor/sqljs`, con una copia nueva de la base de datos inventada (`school-database.ts`) en cada ejecución.

## Uso sin conexión

- `public/sw.js` guarda las páginas visitadas. Con conexión siempre se muestra la versión más nueva.
- El botón "Offline nutzen" (`/ueben/` y `/lernpfade/`) guarda todo el sitio, menos los videos y el robot 3D. La lista de archivos es `out/offline.json`, que crea `scripts/offline-list.mjs` al final de cada build.
- Los navegadores solo lo permiten con HTTPS o en `localhost`. En el servidor de desarrollo está desactivado.

## Pruebas

```bash
npx playwright install chromium webkit                # una sola vez
npm test                                              # inicia o reutiliza el servidor de desarrollo en :3111
BASE_URL=http://localhost/robotic/ npm test           # contra la copia de XAMPP, incluye el uso sin conexión
```

`.github/workflows/test.yml` construye el sitio y corre las pruebas en cada pull request.

## Animaciones

Nada avanza solo salvo los loops 3D: los videos, las áreas y los pioneros se mueven cuando el visitante lo pide.

- **Entrada**: `opacity 0→1` + `y 28→0` + `scale 0.92→1` con spring (stiffness 260, damping 22), escalonado por índice
- **Hover**: solo los elementos en los que se puede hacer clic reaccionan
- **prefers-reduced-motion**: los loops 3D y el robot quedan como imagen fija
- **En el código**: usar `m.div` (`import * as m from "motion/react-m"`), no `motion.div`. `MotionProvider` descarga las animaciones después de mostrar la página y da error si se usa `motion.*`

### Selector de clase

`contexts/grade-context.tsx` guarda la clase elegida en `localStorage` (solo en ese dispositivo). Filtra proyectos y materiales, marca la etapa en el Lernweg y elige el plan que se abre primero. La etiqueta `WP` se asigna a las clases 7/8 y 9/10.

## Animaciones 3D (Blender)

`blender/render.py` contiene 27 escenas (24 de tarjeta y 3 panorámicas). Cada loop representa el concepto de su tarjeta: Torres de Hanói para recursión, bubble sort para algoritmos, un autómata que cambia de estado, etc.

```bash
npm run render:3d                                   # todas las escenas
npm run render:3d -- --scenes hanoi,snake           # solo algunas
npm run render:3d -- --still 0.4 --out /tmp/preview # un PNG por escena, para previsualizar
```

- **Fondo negro + `mix-blend-screen`**: las tarjetas funden el video con su fondo oscuro, sin canal alfa ni códecs distintos por navegador.
- **Carga diferida**: `BlenderLoop` no descarga nada hasta que el loop se acerca al viewport y lo pausa al salir.
- **`prefers-reduced-motion`**: solo se muestra el póster fijo.
- **Archivos `.blend`**: se guardan con `--blend blender/scenes`. `render.py` es la fuente; los cambios hechos a mano en un `.blend` no llegan al sitio si no se renderizan aparte.

## Deploy a XAMPP

```bash
npm run deploy:xampp
```

Construye con `BASE_PATH=/robotic` y copia `out/` a `/Users/acabrera/xampp-data/htdocs/robotic`. Los documentos PDF/Word en `public/docs/` quedan accesibles en `localhost/robotic/docs/`.

> El directorio `out/` está en `.gitignore` — nunca se commitea el build.

> **Por qué copia y no symlink/bind-mount**: el contenedor XAMPP corre en Docker (Apache en el puerto 80). Un symlink a `out/` apunta a un path del host invisible dentro del contenedor; un bind-mount de `out/` se rompe porque `next build` recrea el directorio (nuevo inode) y VirtioFS pierde la referencia. La copia escribe archivos reales dentro del volumen `htdocs` ya montado — inmune a ambos problemas. Si el browser muestra una versión vieja, es caché: `Cmd+Shift+R`.

## Publicar en internet (SEO)

Sin `SITE_URL`, el sitio pide a los buscadores que no lo indexen (`noindex`). Es lo correcto para XAMPP. Para un dominio público, `SITE_URL` lleva la dirección completa y `BASE_PATH` solo la carpeta:

```bash
SITE_URL=https://ejemplo.de/robotic BASE_PATH=/robotic npm run build
SITE_URL=https://ejemplo.de npm run build              # sitio en la raíz del dominio
```

Eso activa la indexación, los enlaces canonical, `sitemap.xml`, los datos estructurados y la imagen para compartir (`public/og.jpg`).

- **Página nueva**: usar `pageMetadata()` en su `page.tsx` y agregar la ruta en `app/sitemap.ts`.
- **Sitio en una subcarpeta**: los buscadores solo leen `robots.txt` en la raíz del dominio. Enviar `sitemap.xml` a mano en Google Search Console.
- **Apache**: `public/.htaccess` define caché y compresión. Necesita `AllowOverride All`; el Apache de XAMPP local lo ignora. Para mostrar la página 404 propia, agregar `ErrorDocument 404 /robotic/404.html` con la carpeta real.

## Tipografía y responsividad

El sistema de tipos vive en `app/globals.css` (`@layer utilities`) y es **fluido** — escala con `clamp(min, preferido, max)` en vez de saltar por breakpoint, así cada texto se ve proporcionado de móvil 320px a ultra-wide.

| Clase | Tamaño fluido | Uso |
|---|---|---|
| `.heading-1` | `clamp(2.25rem, 1.63rem + 2.65vw, 3.75rem)` | Títulos hero (36→60px) |
| `.heading-2` | `clamp(1.875rem, 1.62rem + 1.1vw, 2.5rem)` | Títulos de sección (30→40px) |
| `.heading-3` | `clamp(1.25rem, 1.1rem + 0.7vw, 1.5rem)` | Subtítulos (20→24px) |
| `.lead` | `clamp(1.0625rem, 1rem + 0.35vw, 1.25rem)` | Párrafo introductorio (17→20px) |
| `.eyebrow` | `text-base` | Etiqueta superior |

- **Piso de legibilidad 14px**: etiquetas y chips usan `text-sm` (14px); el texto de lectura, `text-base` (16px) o más.
- **`.swipe-row`**: en móvil convierte una grilla de tarjetas en una fila deslizable para acortar la página.
- **Contraste en oscuro**: `--muted-foreground` se subió a `oklch(0.75)` para que el texto secundario respire mejor sobre el fondo `oklch(0.145)`.
- **`text-balance` / `text-pretty`**: los headings usan `text-balance` (reparte líneas parejas, evita huérfanas) y los `.lead` usan `text-pretty`.
- **Ritmo vertical fluido**: `.section-gap` usa `padding-block: clamp(2.5rem, 1.75rem + 3vw, 4.5rem)` — todas las secciones comparten el mismo espaciado proporcional, ajustado para que el padding superior+inferior de secciones contiguas no deje un hueco excesivo.
- **Consistencia**: cada sección usa `.section-shell` (ancho máximo + padding lateral) + `.section-gap`; los títulos usan `.heading-2`/`.lead` en vez de tamaños hardcodeados.

## Decisiones técnicas

- **Dark mode only**: `html.dark` fijo + `forcedTheme="dark"` + `enableSystem={false}` en `next-themes`.
- **Carga diferida del robot**: primero se ve `public/hero-robot.webp` (9 KB). La escena de Spline se descarga cuando el puntero llega al robot, solo en pantallas grandes con mouse y aceleración gráfica, y deja de renderizar fuera de pantalla.
- **Imágenes propias**: los retratos de `public/pioniere/` son recortes locales; las licencias CC exigen mantener los créditos de `pioneers.tsx`.
- **Resiliencia WebGL**: sin WebGL, o si la escena falla, queda la imagen fija del robot.
- **SEO** (`lib/seo.ts`): título, descripción, canonical y datos para compartir de cada página. Ver "Publicar en internet".
- **Puerto fijo**: `npm run dev` mata el proceso en `:3000` antes de arrancar — siempre mismo puerto.
- **Buscador**: índice propio (`content/search-index.ts`) que se descarga al abrirlo. Agrupa los resultados por tipo y primero muestra el grupo con la mejor coincidencia. Atajo `Cmd/Ctrl+K`.
- **Paleta centralizada** (`lib/accents.ts`): los colores de acento recurrentes viven en un único módulo; los colores de marca de herramientas externas (Scratch, XLogo) quedan inline a propósito.

## Troubleshooting

### Robot 3D no aparece / error WebGL

Mensaje típico: `GL_VENDOR = Disabled, Sandboxed = yes`.

**Causa**: aceleración por hardware desactivada en Chrome — no es un bug de la app.

**Solución (Chrome)**:
1. `chrome://settings/system` → activar "Use graphics acceleration when available"
2. Relanzar Chrome
3. Verificar en `chrome://gpu` que WebGL figure como **Hardware accelerated**

Si WebGL sigue deshabilitado (VM, escritorio remoto, GPU en blocklist), se muestra la imagen fija del robot.

### Hydration error en componentes animados

Los componentes con valores calculados por frame deben ser client-only. Patrón: wrapper `"use client"` con `dynamic(() => import('./x'), { ssr: false, loading: () => <Skeleton /> })`.
