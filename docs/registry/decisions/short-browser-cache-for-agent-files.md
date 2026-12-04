---
title: Los ficheros informativos se conservan dos minutos en el navegador
state: confirmed
date: 2026-12-05
domain: delivery
---
**robots.txt, sitemap.xml y llms.txt se sirven con `public, max-age=120`.** Un
navegador que ya los haya leído puede reutilizarlos durante esa ventana y evitar
una solicitud al CDN; un acierto del borde de Vercel sigue contando como
solicitud. Los tres cambian con el build y toleran una frescura breve. F0 y F1
están cerradas y el plan no tiene una fase para esta optimización de la entrega
estática, así que cae fuera de fase.

## Refutación

- **Evidencia en contra:** una actualización puede tardar hasta dos minutos en
  llegar al navegador o al buscador que ya guardó el fichero.
- **Lo que se mantiene y por qué:** los tres ficheros toleran esa frescura; el
  TTL reduce lecturas repetidas del mismo cliente sin fijar el contenido durante
  más, y las visitas nuevas siguen llegando al borde.
