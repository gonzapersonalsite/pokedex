---
title: La puerta typecheck comprueba también tooling y la configuración
date: 2026-12-29
phase: none
---
**Objetivo y dueño:** herramienta de desarrollo; que la puerta `typecheck` cubra
lo que dice el §3 de `AGENTS.md`. El hueco salió al cerrar
`#2026-12-29-google-search-console-verification-tag`, cuyo código caía fuera. Lo
propuso el agente y lo encargó la sesión que coordina las webs del dueño; el
dueño no lo dictó. No abre ni cierra ninguna fase ni tramo, y no cambia nada que
el usuario vea: el build es el mismo, byte a byte.

**Qué cambió.**

- **El hueco:** `typecheck` corría `tsc --noEmit` con un `tsconfig.json` que solo
  incluía `src`. Ni `tooling/`, ni `vite.config.ts`, ni `eslint.config.test.ts`
  se comprobaban, y a `tsconfig.node.json` no lo leía ningún script.
- **Tres tsconfig,** como en los otros repositorios React del dueño:
  `tsconfig.json` solo enlaza los otros dos; `tsconfig.app.json` es el de `src`,
  con las opciones que tenía; y `tsconfig.node.json` cubre `tooling/`,
  `vite.config.ts` y `eslint.config.test.ts`.
- **En qué se aparta de ellos:** `tsconfig.node.json` hereda de
  `tsconfig.app.json`. Los tests de `tooling/hosting` importan código de `src`,
  que necesita el alias, JSX y el DOM, y heredarlos evita escribirlos dos veces.
- `package.json`: `typecheck` es `tsc -b`, y `build` lo corre antes de compilar.
- `eslint.config.js`: sale la opción `tsconfigPath`, porque el alias está ya en
  el fichero donde lo busca el preset.
- `docs/ARCHITECTURE.md`: dice dónde se declara el alias. Decía también que Vite y
  Vitest lo leían del tsconfig, y no es así: tienen el suyo en `vite.config.ts`.

**Cómo se verificó.**

- **Al arrancar:** árbol limpio en `84bb41c`, publicado y por tanto verificado por
  el hook `pre-push`.
- **Visto fallar:** con un texto donde va un número, primero en
  `tooling/hosting/buildInMemory.ts` y después en `vite.config.ts`,
  `.\dev.cmd verify -- typecheck` salió en rojo las dos veces y señaló cada
  fichero; con la edición inversa volvió al verde. La configuración anterior daba
  verde con los dos errores puestos.
- **Cobertura:** los dos proyectos parten de 102 de los 103 ficheros `.ts` y
  `.tsx` del árbol, sin repetir ninguno; el que falta, `eslint-fsd-preset.d.ts`,
  entra por el import de su test. Ampliarla no sacó ningún error, tampoco en las
  piezas compartidas con el catálogo de plantillas, que no se tocan.
- **La caché de `tsc -b`** queda en `node_modules/.tmp`, sin ficheros nuevos en el
  árbol. En un proyecto de muestra con la caché ya escrita, `tsc -b` vio un tipo
  cambiado en una dependencia y un fichero sustituido por otro de fecha anterior:
  no da por bueno lo que no ha vuelto a mirar.
- **El build no cambia:** los 70 ficheros de la carpeta dist son idénticos byte a
  byte a los de antes, comparados con `diff -rq`.
- **Puertas:** `.\dev.cmd verify`, `RESULT: 8 puertas, 0 en rojo` con 381 tests,
  repetida con esta entrega en el árbol hasta que el veredicto no cambió.

**Pendiente.** Nada.
