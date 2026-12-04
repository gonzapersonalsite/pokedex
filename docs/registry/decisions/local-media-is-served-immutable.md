---
title: El arte y los sonidos locales se sirven inmutables durante un año
state: confirmed
date: 2026-12-05
domain: delivery
---
**El arte y los sonidos locales se sirven con `public, max-age=31536000,
immutable`.** Una ruta de esos dos directorios siempre lleva el mismo fichero:
la ilustración de una semilla se deriva de su número con `resolvePokemonArtwork`
y el audio del modal vive en una ruta fija, así que cambiar el arte o el sonido
obliga a renombrar el fichero. La PWA revalida esos medios con
`StaleWhileRevalidate`, que bajo un `max-age=0` producía una solicitud al CDN en
cada uso; con un año de caché la revalidación se resuelve en el propio
navegador. Cae fuera de fase, como la caché inmutable de los assets con hash.

## Refutación

- **Evidencia en contra:** si algún día se sobrescribe el arte o el sonido de una
  ruta sin renombrarlo, ese navegador seguirá mostrando el fichero viejo hasta
  que caduque el año.
- **Lo que se mantiene y por qué:** la convención del repositorio ata una ruta a
  un fichero, y `resolvePokemonArtwork` la respeta; sin renombrar, el cambio de
  un medio ya era invisible para la copia local que guarda la PWA.
