---
title: llms.txt habla en un solo idioma y nombra a su autor, y los documentos firman con una sola etiqueta
date: 2026-12-24
phase: none
---
**Objetivo y dueño:** producto; la superficie para agentes y los pies de los
documentos, que el dueño encargó al cerrar la revisión de su presencia pública.
No abre ni cierra ninguna fase ni tramo: no cambia ninguna vista ni ninguna
regla de la aplicación.

**Qué cambió.**

- `tooling/agent-files/llmsTxt.ts`: las dos frases propias del fichero
  («La aplicación dibuja sus vistas…» y «Demo en vivo») pasan al inglés, que es
  el idioma del resumen de `tooling/agent-files/site.ts` y el del producto
  (`#product-ui-text-is-english`). El fichero mezclaba los dos. Y gana una
  sección `## Optional` con el enlace al portafolio del autor y su nombre
  completo con su etiqueta, «Gonzalo Martínez García, Full Stack Developer»,
  como ya hace la otra demo del dueño. Antes no nombraba a nadie.
- `tooling/agent-files/generate.test.ts`: dos tests nuevos, uno para el idioma
  de esas frases y otro para la línea del autor.
- `README.md`, `ARCHITECTURE.md` y `OPERATIONS.md`, y sus tres gemelos de
  `docs/es/`: el pie firma «Full Stack Developer» («Desarrollador Full Stack»
  en los de español), sin el segundo título «Software Engineering &
  Innovation», que ningún otro sitio del dueño usa.

El dueño aprobó estos arreglos con «Sí, todos», entre las opciones que le puso
el agente tras una revisión a ciegas de su presencia.

**Cómo se verificó.**

- **Al arrancar:** árbol limpio en `710cf57`, publicado y por tanto verificado
  por el hook `pre-push`.
- **Test visto fallar:** con los dos tests escritos y `llmsTxt.ts` sin tocar,
  `.\dev.cmd verify -- tests` salió en rojo, `RESULT: 380 tests, 2 fallidos`,
  y los dos fallidos eran los nuevos: el fichero no contenía «Live demo» ni la
  línea del autor.
- **Puertas:** `.\dev.cmd verify`, `RESULT: 8 puertas, 0 en rojo` con 380
  tests, repetida con esta entrega en el árbol hasta que el veredicto no cambió.

**Pendiente.** Nada en el repositorio. Tras el push queda comprobar el
`/llms.txt` publicado, que se despliega solo.
