import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const config = await readFile(new URL("../clients/web/vite.config.ts", import.meta.url), "utf8");
const audio = await readFile(new URL("../clients/web/src/birdAudio.ts", import.meta.url), "utf8");

test("PWA keeps the initial precache light and excludes the lazy bird-audio chunk", () => {
  assert.match(config, /globPatterns:\s*\['\*\*\/\*\.\{js,css,html,svg,woff2\}'\]/);
  assert.match(config, /globIgnores:\s*\['\*\*\/birdAudio-\*\.js'\]/);
});

test("PWA caches the lazy bird-audio chunk and recordings after first use", () => {
  assert.match(config, /cacheName:\s*'avis-bird-audio'/);
  assert.match(config, /birdAudio-/);
  assert.match(config, /urlPattern:[\s\S]*assets/);
  assert.match(config, /mp3\|m4a\|wav\|ogg\|aac/);
  assert.match(config, /handler:\s*'CacheFirst'/);
  assert.match(config, /maxAgeSeconds:\s*60 \* 60 \* 24 \* 30/);
});

test("audio loader retries failed downloads instead of retaining a rejected promise", () => {
  assert.match(audio, /fileBuffers\.delete\(file\)/);
  assert.match(audio, /spriteBufferPromise = null/);
});
