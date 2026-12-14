---
title: Actualización a agentic-scaffold 0.9.0, con el lint sobre el preset de la plantilla y la 404 como opción del plugin
date: 2026-12-14
phase: none
---
**Objetivo y dueño:** herramientas de desarrollo; mantenimiento del andamio
encargado por el dueño para dejar cada repositorio consumidor al día con su
plantilla. Lleva el motor de 0.8.2 (commit `43ae5a7` del catálogo, la entrega
`#2026-11-24-scaffold-upgrade-to-0-8-2`) a 0.9.0 (commit `4bf048d`), y la capa
`react-vite` y el stack `react-fsd` de `2e152c6` a `4bf048d`. No abre ni
cierra ninguna fase ni tramo, y no cambia nada que el usuario vea: el build es
el mismo, byte a byte. Palabras del dueño en el encargo: «Autorizado sin
pedirme confirmación en cada paso», en los repos consumidores, para
«planificar, aplicar los upgrades (`--apply`), conciliar, commitear y hacer
push», con «La excepción es un repo cuyo push despliegue a producción», y «Te
delego las decisiones técnicas y de diseño».

**Qué cambió.**

- **La 404 deja de ser un parche y pasa a ser una opción (commit `6c3f3cf`).**
  La plantilla hizo que `buildShell` y `agentFilesPlugin` reciban opciones, en
  cuatro piezas que este producto tenía parcheadas para emitir su 404.html:
  `tooling/agent-files/shell.ts`, `tooling/agent-files/vitePlugin.ts` y sus
  dos tests. El plan se paraba en las cuatro. Por delegación del dueño, en vez
  de fusionar el parche otra vez se llevó a donde 0.9.0 lo espera:
  `tooling/hosting/notFoundPage.ts` saca la página del shell ya escrito y
  `vite.config.ts` se la pasa al plugin en `extraAssets`. Las cuatro piezas
  quedan idénticas a las de la plantilla, así que el plan ya no las nombra y
  la próxima actualización las toma sin conflicto. Los tres tests propios que
  vivían en esas piezas se mudaron con lo que prueban:
  `tooling/hosting/notFoundPage.test.ts` (la página, y que el build real la
  emite) y `tooling/hosting/publicMedia.test.ts` (las variantes WebP y los
  iconos de la PWA).
- **Un defecto de la plantilla, visto aquí y corregido en ella.** El test
  nuevo de las opciones del plugin construía la aplicación sin ninguna
  configuración, y esta no compila sin la suya: `src/app/main.tsx` importa el
  módulo virtual del plugin de la PWA. Salió rojo en la primera corrida. El
  catálogo lo corrigió en `4bf048d` (el caso construye con la configuración
  del producto y el plugin configurado en su sitio, y otro caso sostiene que
  los plugins y la resolución de imports son los del producto), y de ahí
  vienen las piezas que toma este repositorio.
- **Lo que tomó la herramienta (plan `5ab0659ec67d`, sin rechazos ni
  conflictos).** Del motor: toma `verify.py`, `tools/board/board.py`,
  `tools/board/git-view.ps1`, `tools/board/scaffold.json`,
  `tools/board/README.md`, `tools/guards/junit.py`,
  `tools/guards/dart_test.py`, `tools/launcher/dev.ps1`,
  `tools/launcher/dev.sh`, `docs/ACTUALIZAR.md` y `docs/registry/README.md`;
  añade `tools/board/board_checks.py`, `tools/board/board_page.py` y
  `tools/board/board_records.py`; borra las cuatro herramientas del catálogo
  que una instancia ya no lleva y, con la suite del motor, la fila
  `board: tests` de `gates.txt`. Otros 12 ficheros del motor estaban al día.
- **Componentes.** De `react-vite` toma
  `.agents/skills/react-fsd-maintainer/SKILL.md`. De `react-fsd` toma
  `eslint-tests.js`, `eslint.config.test.ts` y `tools/react.sh`, y añade
  `eslint-fsd-preset.js` con sus tipos en `eslint-fsd-preset.d.ts`. La
  plantilla deja de mantener ocho piezas, que quedan en el producto sin
  tocarlas: `Dockerfile`, `.dockerignore`, `compose.yaml`,
  `docs/ARCHITECTURE.md`, `eslint.config.js`, `vitest.setup.ts`,
  `src/shared/api/httpClient.ts` y su test.
- **`eslint.config.js`, ya del producto, pasa al preset.** Solo se
  diferenciaba del de la plantilla en `2e152c6` en dos cosas, y las dos son
  opciones de `createFsdConfig`: el alias lo declara `tsconfig.json`
  (`tsconfigPath`) y el lint no lee dev-dist, lo que escribe el plugin de la
  PWA (`extraIgnores`). Las reglas que escribía están en
  `eslint-fsd-preset.js`. El lint pasa sobre todo el árbol sin tocar código, y
  `eslint.config.test.ts` sigue viendo saltar cada regla.
- **`tools/react.sh`** escribe el informe JUnit de Vitest en la carpeta de la
  corrida, que el lanzador poda, y ya no en `reports/vitest/`.
- **Conciliado a mano y cerrado con `--done`.**
  - `AGENTS.md`, la sección de las puertas: el vigilante mata el grupo de
    procesos de la puerta; el job de Windows ya no existe, porque las puertas
    corren en el contenedor Linux del andamio en cualquier anfitrión.
  - `AGENTS.md`, la línea de la superficie para agentes y buscadores: la capa
    ya no la trae, porque un producto puede no tener esa superficie. Este la
    tiene y la línea sigue siendo cierta, así que se queda como suya.
  - `gates.txt`, la cabecera: el mismo cambio del vigilante, y sale la frase de
    la forma antigua de dos columnas.
  - `vite.config.ts`: el comentario de los proyectos de Vitest nombra
    `extraVitestTests`, la opción que sustituye a la lista que el lint tenía
    escrita.
  - `docs/ARCHITECTURE.md`: dice dónde viven ahora las reglas del lint y sus
    opciones, y de dónde sale la 404.
- **Lo que no entra:** ninguna imagen del producto, lockfile ni versión de
  dependencia. El código de `src/` no se toca.

**Cómo se vio fallar.**

- El test de las opciones del plugin, tal como lo traía la plantilla: rojo
  aquí, con `Rolldown failed to resolve import "virtual:pwa-register"`. Con la
  corrección, verde; y con cada uno de sus dos defectos repuestos (construir
  solo con el plugin, o sin el resto de la configuración), rojo otra vez.
- `does_emit_404_html_from_the_built_index_when_the_app_is_built`: rojo al
  quitar la página de `vite.config.ts`.
- `does_drop_the_artwork_preload_and_ask_not_to_be_indexed_when_the_page_is_built_from_the_shell`:
  rojo al escribir `index` donde va `noindex`.

Cada sonda se deshizo con la edición inversa.

**Qué se midió.**

- **El build no cambia.** Los 70 ficheros de la carpeta dist son idénticos
  byte a byte a los que construye `cdd1830`, comparados con `diff -rq` después
  del commit `6c3f3cf` y otra vez al terminar la actualización: el index.html,
  el 404.html y el service worker incluidos.
- **Al arrancar:** árbol limpio e igual que el remoto en `cdd1830`.
- **Antes del commit `6c3f3cf`:** `.\dev.cmd verify` en verde con las nueve
  puertas de 0.8.2 y 365 tests.
- **Al terminar:** `.\dev.cmd prepare` y `.\dev.cmd verify` en verde con las
  ocho puertas, repetida hasta `RESULT: BOARD_OK, sin cambios`: 378 tests (los
  trece nuevos son los del preset del lint); `templates upgrade` sin
  pendientes.
- **Las referencias de las dos puertas del tablero se midieron de nuevo**, la
  mediana de tres corridas sin otra carga: `board: build` 0,6 s (0,8, 0,6 y
  0,5) y `board: documents` 2,8 s (2,8, 2,8 y 2,4), contra los 0,1 s que
  tenían; el validador de 0.9.0 comprueba más. Las de las puertas del stack se
  conservan: ninguna pasó de 4,4 veces la suya, y el tope de todas es 60 s.

**Pendiente.**

- `git push` despliega este repositorio en producción, así que espera la
  orden del dueño.
- `reports/vitest/` guarda 62 carpetas de informes de corridas anteriores
  (4,9 MB), que git ignora y nada vuelve a escribir. Borrarlas es
  irrecuperable y lo decide el dueño.
