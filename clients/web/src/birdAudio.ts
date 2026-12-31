import type { PaletteId } from "./themePalettes";
import { opus6k01 } from "./audioParts/opus6k01";
import { opus6k02 } from "./audioParts/opus6k02";
import { opus6k03 } from "./audioParts/opus6k03";
import { opus6k04 } from "./audioParts/opus6k04";
import { opus6k05 } from "./audioParts/opus6k05";
import { opus6k06 } from "./audioParts/opus6k06";
import { opus6k07 } from "./audioParts/opus6k07";
import { opus6k08 } from "./audioParts/opus6k08";
import { opus6k09 } from "./audioParts/opus6k09";

const BIRD_AUDIO_BASE64 = [
  opus6k01, opus6k02, opus6k03, opus6k04, opus6k05,
  opus6k06, opus6k07, opus6k08, opus6k09,
].join("");

const CLIPS: Partial<Record<PaletteId, { start: number; duration: number }>> = {
  buho_real: { start: 0, duration: 8.005 },
  colibri: { start: 8.255, duration: 3.709 },
  guacamayo_azul: { start: 12.214, duration: 14.545 },
  guacamaya_roja: { start: 27.009, duration: 3.049 },
  quetzal: { start: 30.308, duration: 4.573 },
  faisan: { start: 35.131, duration: 9.109 },
  ninfa: { start: 44.490, duration: 1.729 },
  pavo_real: { start: 46.469, duration: 4.069 },
  tucan: { start: 50.788, duration: 13.328 },
  agapornis: { start: 64.366, duration: 2.296 },
};

const FILE_AUDIO: Partial<Record<PaletteId, string>> = {
  cuervo: "cuervo.mp3",
  gallo: "gallo.mp3",
  colorin_siete_colores: "Colorin.mp3",
  flamenco: "Flamingo.mp3",
  tangara_paraiso: "Tángara del paraíso.mp3",
  avestruz: "avestruz.m4a",
  buitre: "Buitre.m4a",
  cardenal: "Cardenal.m4a",
  cisne: "Cisne.m4a",
  condor: "Condor.m4a",
  loro_cabeza_amarilla: "Loro cabeza amarilla.m4a",
  paloma: "Paloma.m4a",
  pato_anade: "Pato anade.mp3",
  pelicano: "pelicano.m4a",
  pajaro_carpintero: "Pajaro carpintero.m4a",
  cenzontle: "palette-sounds/Cenzontle (mp3cut.net).mp3",
  chachalaca: "palette-sounds/Chachalaca.mp3",
  golondrina: "palette-sounds/Golondrina.mp3",
  ruisenor: "palette-sounds/Ruiseñor.mp3",
  urraca: "palette-sounds/Urraca.m4a",
  faisan: "faisan.mp3",
  ninfa: "ninfa.mp3",
  pavo_real: "pavo real.mp3",
  quetzal: "quetzal.mp3",
  tucan: "tucan.mp3",
  agapornis: "agaporni.mp3",
  buho_real: "buho real.mp3",
  colibri: "colibri.mp3",
  guacamayo_azul: "guacamayo azul.mp3",
  guacamaya_roja: "guacamaya roja.mp3",
};

type AudioContextWithWebkit = typeof window & { webkitAudioContext?: typeof AudioContext };
let audioContext: AudioContext | null = null;
let spriteBufferPromise: Promise<AudioBuffer> | null = null;
const fileBuffers = new Map<string, Promise<AudioBuffer>>();
let activeSource: AudioBufferSourceNode | null = null;
let playbackRequest = 0;

function getContext(): AudioContext {
  if (audioContext) return audioContext;
  const browserWindow = window as AudioContextWithWebkit;
  const Context = window.AudioContext ?? browserWindow.webkitAudioContext;
  if (!Context) throw new Error("Este navegador no permite reproducir el sonido de las aves.");
  audioContext = new Context();
  return audioContext;
}

function decodeBase64(context: AudioContext, encoded: string): Promise<AudioBuffer> {
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return context.decodeAudioData(bytes.buffer.slice(0));
}

function getSpriteBuffer(context: AudioContext): Promise<AudioBuffer> {
  if (!spriteBufferPromise) {
    spriteBufferPromise = decodeBase64(context, BIRD_AUDIO_BASE64).catch((error) => {
      spriteBufferPromise = null;
      throw error;
    });
  }
  return spriteBufferPromise;
}

function getFileBuffer(context: AudioContext, file: string): Promise<AudioBuffer> {
  const cached = fileBuffers.get(file);
  if (cached) return cached;
  const audioUrl = file.startsWith("palette-sounds/")
    ? `${import.meta.env.BASE_URL}${file}`
    : new URL(`./audioParts/${file}`, import.meta.url);
  const pending = fetch(audioUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`No se pudo cargar el audio: ${file}`);
      return response.arrayBuffer();
    })
    .then((data) => context.decodeAudioData(data))
    .catch((error) => {
      fileBuffers.delete(file);
      throw error;
    });
  fileBuffers.set(file, pending);
  return pending;
}

/** Estimate active-signal RMS and peak, ignoring near-silence between calls. */
function normalizedGain(buffer: AudioBuffer, start = 0, duration = buffer.duration): number {
  const from = Math.max(0, Math.floor(start * buffer.sampleRate));
  const to = Math.min(buffer.length, Math.ceil((start + duration) * buffer.sampleRate));
  let sumSquares = 0;
  let activeSamples = 0;
  let peak = 0;
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const samples = buffer.getChannelData(channel);
    for (let i = from; i < to; i += 1) {
      const value = Math.abs(samples[i]);
      if (value > peak) peak = value;
      if (value >= 0.012) {
        sumSquares += value * value;
        activeSamples += 1;
      }
    }
  }
  if (!activeSamples || !peak) return 1;
  const rms = Math.sqrt(sumSquares / activeSamples);
  // Match the active-signal RMS of every bird call to the same target
  // (-20 dBFS). Peak control is handled by the shared compressor below.
  const targetRms = 0.1;
  const rmsGain = targetRms / rms;
  // Keep silent/noisy source files from receiving unbounded amplification.
  return Math.max(0.05, Math.min(rmsGain, 24));
}

function playBuffer(context: AudioContext, buffer: AudioBuffer, start: number, duration: number, gainValue: number): void {
  const source = context.createBufferSource();
  const gain = context.createGain();
  const limiter = context.createDynamicsCompressor();
  source.buffer = buffer;
  gain.gain.value = gainValue;
  // Shared peak control prevents louder transients from clipping after RMS matching.
  limiter.threshold.value = -20;
  limiter.knee.value = 8;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.25;
  source.connect(gain);
  gain.connect(limiter);
  limiter.connect(context.destination);
  source.onended = () => {
    if (activeSource === source) activeSource = null;
    source.disconnect();
    gain.disconnect();
    limiter.disconnect();
  };
  activeSource = source;
  source.start(0, start, duration);
}

export function stopBirdCall(): void {
  playbackRequest += 1;
  if (activeSource) {
    try { activeSource.stop(); } catch { /* Already stopped. */ }
    activeSource.disconnect();
    activeSource = null;
  }
}

/** Call directly from the palette selector interaction to retain browser audio permission. */
export async function playBirdCall(paletteId: PaletteId): Promise<void> {
  const request = ++playbackRequest;
  if (activeSource) {
    try { activeSource.stop(); } catch { /* Already stopped. */ }
    activeSource.disconnect();
    activeSource = null;
  }

  const context = getContext();
  // Resume synchronously inside the user's selection gesture, before any await.
  const resume = context.resume();
  const file = FILE_AUDIO[paletteId];
  const clip = CLIPS[paletteId];
  if (!file && !clip) return;

  const bufferPromise = file
    ? getFileBuffer(context, file).then((buffer) => ({ buffer, start: 0, duration: buffer.duration }))
    : getSpriteBuffer(context).then((buffer) => ({ buffer, start: clip!.start, duration: clip!.duration }));

  await resume;
  const item = await bufferPromise;
  if (request !== playbackRequest) return;
  const gain = normalizedGain(item.buffer, item.start, item.duration);
  playBuffer(context, item.buffer, item.start, item.duration, gain);
}
