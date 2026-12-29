---
title: La página lleva la etiqueta con la que Google Search Console verifica el sitio
date: 2026-12-29
phase: none
---
**Objetivo y dueño:** producto; la superficie para buscadores, dentro del encargo
del dueño de dejar bien sus webs públicas en Google. Verificar el sitio en
Google Search Console es lo que permite pedirle que lo rastree. La etiqueta y la
forma de ponerla las propuso el agente que encargó esta parte; el dueño no las
dictó. No abre ni cierra ninguna fase ni tramo: no cambia nada que se vea en la
aplicación.

**Qué cambió.**

- `index.html`: la etiqueta `google-site-verification` en el `<head>`, con un
  comentario que dice qué se pierde al quitarla.
- `tooling/hosting/siteVerification.test.ts`: compila la aplicación con su
  configuración real y exige la etiqueta exacta en el `<head>` de la página que
  sale. Nada más avisaría de su pérdida: la aplicación funciona igual sin ella.
- `tooling/hosting/buildInMemory.ts`: la compilación en memoria que
  `tooling/hosting/notFoundPage.test.ts` llevaba dentro, sacada sin cambios para
  que la usen los dos tests.
- `docs/ARCHITECTURE.md`, «La superficie para agentes y buscadores»: qué hace la
  etiqueta y por qué no se usa en su lugar el fichero HTML de Google.
- Las piezas de `tooling/agent-files/`, compartidas con el catálogo de
  plantillas, no se tocan.

**Cómo se verificó.**

- **Al arrancar:** árbol limpio en `287c0e5`, publicado y por tanto verificado
  por el hook `pre-push`.
- **Test visto fallar:** con el test escrito e `index.html` sin tocar,
  `.\dev.cmd verify -- tests` salió en rojo, `RESULT: 381 tests, 1 fallidos`, y
  el fallido era el nuevo: el `<head>` compilado no contenía la etiqueta.
- **Otras cuatro formas de perderla,** montadas en contenedores sobre el árbol en
  solo lectura: un carácter del valor cambiado, la etiqueta dentro de un
  comentario, la etiqueta en el `<body>` y una opción del plugin que la quita al
  compilar. Las cuatro en rojo por esa misma comprobación, y el árbol sin
  alterar, en verde.
- **Puertas:** `.\dev.cmd verify`, `RESULT: 8 puertas, 0 en rojo` con 381 tests,
  repetida con esta entrega en el árbol hasta que el veredicto no cambió.

**Pendiente.** Nada en el repositorio. Tras el push queda comprobar con `curl`
que la página publicada lleva la etiqueta y pulsar «Verificar» en Google Search
Console.
