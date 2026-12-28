# Sonidos de aves por paleta

El reproductor de las 25 paletas está centralizado en `clients/web/src/birdAudio.ts`.

- Diez sonidos se reproducen desde segmentos del sprite Opus integrado en `src/audioParts/opus6k01.ts` a `opus6k09.ts`.
- Los otros quince sonidos se cargan como archivos locales desde `clients/web/src/audioParts/`.

Las diez paletas incorporadas con archivos individuales son Avestruz, Buitre, Cardenal, Cisne, Cóndor andino, Loro cabeza amarilla, Paloma, Pato ánade, Pelícano y Pájaro carpintero.

Conserva exactamente los nombres y extensiones registrados en `birdAudio.ts`. No renombres ni muevas archivos sin actualizar y validar ese registro.
