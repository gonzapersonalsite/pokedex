---
title: Se reducen las solicitudes CDN evitables de la Pokédex
date: 2026-12-04
phase: none
---
**Objetivo y dueño:** producto; encargo del dueño para bajar el consumo de Vercel
sin subir de plan. Endurecimiento de la entrega estática, fuera de fase: F0 y F1
están DONE y no hay fase abierta. Decisiones:
`#short-browser-cache-for-agent-files` y `#local-media-is-served-immutable`.

**Qué cambió.**

- `vercel.json`: `/pokemon/(.*)` y `/sounds/(.*)` pasan a
  `public, max-age=31536000, immutable`; `/robots.txt`, `/sitemap.xml` y
  `/llms.txt` reciben `public, max-age=120`; `index.html` y `404.html` declaran
  `public, max-age=0, must-revalidate`, que ya era su default.
- `tooling/hosting/vercelConfig.test.ts`: cuatro casos cruzan esas cabeceras con
  el fichero; antes solo cubría `/assets/(.*)`.
- `tools/board/domains.txt`: se añade el dominio `delivery` (entrega estática,
  CDN y políticas de caché), el mismo que usa el portafolio.
- No se toca `og-cover.png`, el service worker ni el manifest: deben revalidar
  siempre.

**Cómo se vio fallar el test.** Con las reglas aún ausentes, tres de los cuatro
casos fallaron, cada uno con `undefined` en lugar de la cabecera esperada; el de
`/assets/(.*)` pasó. Añadidas las reglas a `vercel.json`, los cuatro pasan.

**Por qué.** Un acierto del borde de Vercel no evita que se cuente la solicitud:
lo que la reduce es la caché del navegador. La PWA servía `/pokemon/` y
`/sounds/` con `StaleWhileRevalidate`, que revalida contra la red en cada uso;
con `max-age=0` esa revalidación era una solicitud al CDN, y con un año se
resuelve en el navegador. Vercel recomienda `max-age=31536000, immutable` para
los assets estáticos inmutables y un TTL de 60 a 120 segundos para el contenido
semiestático.

**Cómo se verificó.**

- Al arrancar, el árbol estaba limpio en `1630c97`, punta ya verificada por el
  hook; la única edición era el fichero de test del cambio.
- El defecto que el test caza es retirar las reglas nuevas de `vercel.json`:
  entonces falla en los tres casos, con `undefined` en lugar de la cabecera.
- Puertas al terminar: las nueve en verde (`RESULT: 9 puertas, 0 en rojo`, exit 0),
  estables en una segunda corrida sin cambios. `board: tests` 830 comprobaciones,
  `board: documents` 28 comprobaciones, `tests` 361 tests y 0 fallidos.

**Pendiente.** El cambio ya está desplegado y sus cabeceras se comprobaron en
producción con `curl -I`: `/pokemon/1.webp`, `/pokemon/1-256.webp` y
`/sounds/pokedexOn.mp3` con `public, max-age=31536000, immutable`; `/robots.txt`
y `/llms.txt` con `public, max-age=120`; `/assets/index-*.js` con un año
inmutable; y `/` con `public, max-age=0, must-revalidate`.
