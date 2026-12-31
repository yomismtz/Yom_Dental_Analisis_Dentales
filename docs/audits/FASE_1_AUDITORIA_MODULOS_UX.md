# Fase 1/7 — Auditoría de módulos y experiencia de usuario

**Fecha:** 2026-12-30  
**Rama auditada:** `fix/audit-stabilization-2026-12`  
**Commit base:** `aa2afb6d792d90fccbf4a37cecb472ae91b41ae7`  
**Alcance:** inspección estática del cliente web `clients/web/src`, navegación, estructura de módulos, accesibilidad visible en código y cobertura de pruebas.  
**Fuera de alcance:** cambios en criterios clínicos, modificación de cálculos, pruebas manuales en navegador y validación clínica.

## Resultado ejecutivo

La aplicación presenta seis entradas principales en el inicio y seis elementos en la navegación interna. La estructura funcional no está completamente alineada: el contador del inicio muestra **“05 herramientas”**, aunque se renderizan seis tarjetas. El módulo fotográfico se gestiona con un estado de pantalla independiente, mientras que el conjunto `visitedModules` solo registra cinco pantallas. Esto no impide abrir el módulo fotográfico, pero deja dos modelos de seguimiento distintos y dificulta mantener un indicador único de módulos.

La experiencia general conserva patrones reconocibles (encabezado, guía, panel de imagen, controles y resultados), pero la complejidad varía considerablemente entre módulos y submétodos. Se recomienda estandarizar la navegación y los estados de avance antes de rediseñar pantallas.

## Inventario funcional

| Entrada principal | Componente / destino | Contenido detectado |
|---|---|---|
| Radiografía lateral | `Cephalometry` | Radiografía, landmarks, calibración, mediciones y reporte |
| Análisis fotográfico | flujo fotográfico en `main.tsx` | Nueve modalidades, puntos, evaluación visual y exportación |
| Panorámica | `Panoramic` | Revisión sistemática de 16 fases y acceso a Levandoski |
| Modelos dentales | `ModelAnalysis` | Little, Moyers, Tanaka-Johnston, Carey y relaciones intermaxilares |
| Edad dental | `DentalAge` | Nolla, Demirjian, CVM, Greulich y Pyle, Fishman |
| Integrar análisis | `IntegratedReport` | Importación de estudios JSON y expediente integral |

## Hallazgos priorizados

### P1 — Corregir la discrepancia del contador de módulos
- **Evidencia:** `main.tsx` contiene seis tarjetas numeradas 01–06 y seis entradas de navegación, pero el encabezado muestra literalmente `05 herramientas`.
- **Impacto:** inconsistencia visible en la pantalla inicial; reduce la confianza en el inventario y puede inducir a pensar que falta una herramienta.
- **Recomendación:** derivar el contador del mismo catálogo de módulos que alimenta las tarjetas y la navegación. Definir expresamente si “Integrar análisis” cuenta como herramienta; si se excluye, cambiar el texto a “5 análisis + integración” en vez de mostrar un total ambiguo.

### P1 — Unificar el catálogo y el seguimiento de navegación
- **Evidencia:** `screen` admite `photo`, pero `visitedModules` solo contempla cefalometría, panorámica, modelos, edad e integración. El flujo fotográfico se renderiza por separado; los otros componentes se montan al visitarse y permanecen ocultos al cambiar de pantalla.
- **Impacto:** dos mecanismos de montaje/seguimiento y más puntos de mantenimiento. El seguimiento no representa de manera uniforme las seis entradas.
- **Recomendación:** definir un catálogo tipado único con id, etiqueta, orden y destino; separar “visitado” de “completado”. No cambiar todavía la persistencia de los estudios.

### P1 — Dar un patrón común a los pasos y al estado de avance
- **Evidencia:** cada módulo utiliza estructuras distintas: cefalometría tiene landmarks y calibración; edad dental tiene cinco submétodos; panorámica usa 16 fases; modelos cambia de método, vista y tipo de trazado; el módulo fotográfico tiene modalidades y campos visuales.
- **Impacto:** el usuario debe reaprender el flujo y no siempre distingue qué es obligatorio, opcional, pendiente o terminado.
- **Recomendación:** establecer una plantilla común: **Preparar imagen → Registrar datos/puntos → Revisar resultados → Exportar**. Mostrar los pasos aplicables a cada método, sin forzar pasos que no correspondan.

### P1 — Añadir alternativa accesible a la colocación de puntos en canvas
- **Evidencia:** en `main.tsx`, `Cephalometry`, `ModelAnalysis`, `Levandoski` e `IntermaxillaryRelations` la colocación de puntos depende de eventos de clic sobre canvas. El canvas no ofrece una alternativa equivalente por teclado para seleccionar/posicionar puntos.
- **Impacto:** usuarios que navegan solo con teclado o tecnologías de asistencia pueden no completar el trazado.
- **Recomendación:** ofrecer controles alternativos para introducir/coordenar el punto seleccionado (por ejemplo, teclado con incrementos y confirmación), anunciar el punto activo y el estado de colocación con texto accesible. Mantener el canvas como interfaz visual principal.

### P2 — Normalizar etiquetas y nombres accesibles de controles
- **Evidencia:** algunos controles de zoom en componentes tienen etiqueta visible asociada; otros usan solo texto cercano o no tienen un `htmlFor` explícito. Los selectores y botones de puntos no siempre anuncian el contexto completo.
- **Impacto:** experiencia menos consistente con lector de pantalla y mayor ambigüedad al navegar entre controles.
- **Recomendación:** auditar todos los `input`, `select`, `canvas` y botones de landmarks; asociar etiquetas explícitas, nombres accesibles y estados `aria-pressed`/descripciones cuando corresponda.

### P2 — Evitar pérdida de trabajo al recargar
- **Evidencia:** hay preferencias guardadas en `localStorage` (modo de color) y algunos módulos mantienen estado React al cambiar de pantalla porque permanecen montados; no se encontró un mecanismo uniforme de borrador/recuperación para los estudios.
- **Impacto:** cambiar de módulo puede conservar el estado durante la sesión, pero recargar o cerrar el navegador puede perder el trabajo en curso.
- **Recomendación:** diseñar en una fase posterior un guardado explícito y recuperable por expediente, con aviso de privacidad y sin enviar imágenes clínicas a servicios externos. No implementar persistencia sin definir primero el modelo de datos y consentimiento.

### P2 — Hacer explícito el alcance de cada módulo
- **Evidencia:** Panorámica incluye revisión sistemática y Levandoski; ModelAnalysis incluye Relaciones intermaxilares. Edad dental ofrece cinco métodos dentro de una misma entrada. La tarjeta de modelos describe carga de 11 vistas, aunque los flujos deben permitir trabajar con las vistas disponibles.
- **Impacto:** las tarjetas no anticipan toda la amplitud ni la organización interna de cada herramienta.
- **Recomendación:** mostrar en cada tarjeta los submétodos disponibles y una indicación de qué datos/fotografías son obligatorios, opcionales o no aplicables.

### P2 — Ampliar pruebas de experiencia y flujos
- **Evidencia:** el `package.json` ofrece pruebas automatizadas para geometría, cálculos cefalométricos, modelos y fotografía. No se identificó una suite de pruebas de componentes/navegación para los seis destinos ni pruebas automatizadas de accesibilidad.
- **Impacto:** las pruebas actuales protegen cálculos seleccionados, pero no detectan de forma directa regresiones de navegación, etiquetas, estados de avance o interacción de controles.
- **Recomendación:** añadir pruebas de humo para las seis entradas, cambio entre módulos, regreso al inicio, validaciones de formularios y controles de teclado. Complementar con revisión manual en móvil y escritorio.

## Aspectos positivos que deben conservarse

- La hoja de estilos ya contempla foco visible, movimiento reducido y varios ajustes de contraste.
- Los errores de carga y validación usan regiones con `role="alert"` en distintos flujos.
- `ImageIntake` se reutiliza en varios módulos, lo que ofrece una base para mantener consistentes las cargas de imagen.
- El módulo de relaciones intermaxilares ya comunica que los puntos son opcionales y que las vistas faltantes no deben bloquear la clasificación.
- Los componentes visitados se mantienen montados al cambiar de pantalla, lo que conserva el estado dentro de la sesión actual.

## Secuencia recomendada para la fase 2

1. Corregir el contador y crear un catálogo único de las seis entradas.
2. Alinear navegación y seguimiento de pantalla sin tocar cálculos.
3. Aplicar etiquetas accesibles a controles de imagen y puntos.
4. Añadir una guía de avance común y contextual.
5. Probar en móvil/escritorio y ejecutar las suites actuales.

## Limitaciones de esta auditoría

Esta fase es una auditoría estática de código. No certifica usabilidad real, compatibilidad con lectores de pantalla, exactitud clínica ni comportamiento en todos los dispositivos. Los hallazgos de accesibilidad deben confirmarse con pruebas manuales y automatizadas. No se modificaron algoritmos, datos clínicos, configuración de producción ni la rama `main`.
