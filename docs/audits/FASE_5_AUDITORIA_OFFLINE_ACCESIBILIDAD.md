# Fase 5/7 — Auditoría de caché offline y accesibilidad

**Fecha:** 2026-12-30  
**Rama:** `fix/audit-stabilization-2026-12`  
**Alcance:** PWA de `clients/web`, carga de sonidos de aves, controles de imagen y puntos, etiquetas y navegación por teclado.  
**Límite:** auditoría estática de código. La validación final requiere ejecución de pruebas y comprobación en navegador con la red desactivada y teclado/lector de pantalla.

## Resultado ejecutivo

Se detectó que el Service Worker precargaba los recursos principales y aplicaba caché de ejecución a imágenes de paletas, pero no declaraba una estrategia específica para el chunk de audio diferido ni para los archivos MP3/M4A descargados por `birdAudio.ts`. Por tanto, el audio reproducido previamente no tenía una garantía explícita de disponibilidad offline después de recargar.

Se añadió caché `CacheFirst` de ejecución para el chunk `birdAudio-*.js` y para los archivos de audio emitidos bajo `/assets/`. Se mantiene fuera del precache inicial para no aumentar el tiempo de instalación. Cada sonido queda disponible offline después de haber sido solicitado correctamente al menos una vez mientras el Service Worker controla la página. No se promete disponibilidad offline de sonidos que nunca se hayan cargado.

## Cambios implementados

1. **Caché de audio bajo demanda**
   - Caché `avis-bird-audio` con estrategia `CacheFirst`.
   - Incluye el chunk dinámico de audio y recursos MP3/M4A/WAV/OGG/AAC en la carpeta de assets.
   - Límite de 40 entradas y expiración a 30 días.
   - Los errores de descarga no se retienen como promesas fallidas: el cargador elimina la entrada para permitir un nuevo intento.
2. **Prueba de regresión**
   - Nuevo archivo `tests/offline_accessibility.test.mjs`.
   - Verifica que el precache inicial siga siendo ligero, que el chunk de audio se excluya del precache y que audio/chunk tengan caché de ejecución.
   - Verifica que el cargador pueda reintentar después de un error.
   - Nuevo script `npm run test:offline` en `clients/web/package.json`.

## Hallazgos de accesibilidad pendientes

### P1 — Colocación de puntos anatómicos con alternativa de teclado

Los flujos de fotografía, cefalometría, modelos y Levandoski dependen de clics en canvas para fijar coordenadas. Los controles que permiten seleccionar el punto y activar el modo de colocación sí son botones/selectores, pero no sustituyen la interacción espacial sobre el canvas. Debe añadirse un mecanismo alternativo de coordenadas por teclado (por ejemplo, foco en el canvas, flechas para mover un cursor y Enter para confirmar), con instrucciones y anuncios de estado. No se alteraron coordenadas ni cálculos en esta fase.

### P2 — Etiquetas y nombres accesibles

Hay formularios con etiquetas explícitas y otros con texto contextual o etiquetas sin asociación programática. Se debe completar una revisión por módulo de `label/htmlFor`, `aria-label`, `aria-describedby`, estados `aria-pressed` y nombres de botones de puntos. La auditoría estática detectó ejemplos heterogéneos; no se realizó una sustitución masiva para evitar asociar etiquetas incorrectamente.

### P2 — Canvas, foco y mensajes

Los canvas interactivos necesitan nombre accesible, foco programático y una alternativa que no dependa de percepción visual. Los errores ya usan `role="alert"` en varios formularios, pero debe comprobarse la secuencia de foco y el anuncio de instrucciones/resultado con lector de pantalla.

### Aspectos positivos conservados

- La hoja de estilos ya contempla foco visible y movimiento reducido.
- Existen mensajes de error con `role="alert"` en distintos flujos.
- Varios campos de edad dental, modelos y relaciones intermaxilares ya tienen etiquetas asociadas mediante `htmlFor`.
- La carga de audio es diferida y los fallos de descarga limpian las promesas almacenadas para permitir reintentos.
- No se modificaron fórmulas, criterios clínicos ni datos de análisis.

## Protocolo de verificación pendiente

1. Ejecutar `npm run test:offline` y las suites de geometría, modelos, fotografía y navegación.
2. Ejecutar `npm run build` desde `clients/web`.
3. Instalar/actualizar la PWA en Preview, reproducir distintos sonidos una vez, activar modo avión y recargar para comprobar los recursos ya almacenados.
4. Probar navegación completa con teclado y lector de pantalla; registrar por separado cualquier canvas que no pueda operarse sin ratón.
5. Confirmar el deployment Preview asociado al commit final.

## Estado

**Caché de audio:** corrección implementada, pendiente de verificación automatizada y offline real.  
**Accesibilidad:** auditoría y plan de corrección documentados; la alternativa de teclado para coordenadas sigue pendiente.  
**Cálculos clínicos:** sin cambios intencionales.
