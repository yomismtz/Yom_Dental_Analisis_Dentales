import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../clients/web/src/main.tsx", import.meta.url), "utf8");

test("the six-module catalogue has unique destinations", () => {
  const block = source.match(/const MODULES:[\s\S]*?= \[([\s\S]*?)\n\];/);
  assert.ok(block, "MODULES catalogue exists");
  const ids = [...block[1].matchAll(/id: "([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, 6);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids, ["cephalometry", "photo", "panoramic", "models", "age", "integration"]);
});

test("home cards and module navigation use the same catalogue", () => {
  assert.match(source, /MODULES\.map\(\(\{ id, label, number \}\)/);
  assert.match(source, /MODULES\.map\(\(module\)/);
  assert.match(source, /\{MODULES\.length\} herramientas/);
});

test("module navigation records every non-home destination and photo has a screen", () => {
  assert.match(source, /type ModuleId = Exclude<Screen, "home">/);
  assert.match(source, /setVisitedModules\(\(previous\) => previous\.has\(next\) \? previous : new Set\(previous\)\.add\(next\)\)/);
  assert.match(source, /navigateModule\("photo"\)/);
  assert.match(source, /hidden=\{screen !== "photo"\}/);
});

test("heavy analysis modules are loaded on demand", () => {
  for (const moduleName of ["Cephalometry", "Panoramic", "ModelAnalysis", "DentalAge", "IntegratedReport"]) {
    assert.ok(source.includes('lazy(() => import("./' + moduleName + '"))'), moduleName + " uses lazy import");
    assert.ok(source.includes("<Suspense"), moduleName + " has a loading boundary");
  }
  assert.doesNotMatch(source, /import\s+(?:Cephalometry|Panoramic|ModelAnalysis|DentalAge|IntegratedReport)\s+from/);
});

test("report-generation dependencies are deferred until export", () => {
  assert.ok(source.includes('import("./pdfReport")'));
  assert.ok(source.includes('import("./reportImage")'));
  assert.doesNotMatch(source, /import\s+\{[^}]*buildPhotoReportPdf[^}]*\}\s+from\s+["']\.\/pdfReport["']/);
});

test("Android/browser Back restores the previous SPA module instead of leaving the app", () => {
  assert.match(source, /window\.history\.replaceState\([\s\S]*screen: "home"/);
  assert.match(source, /window\.addEventListener\("popstate", handlePopState\)/);
  assert.match(source, /const candidate = event\.state\?\.screen as Screen \| undefined/);
  assert.match(source, /setScreen\(next\)/);
  assert.match(source, /window\.history\.pushState\([\s\S]*screen: next/);
  assert.match(source, /function returnHome\(\) \{\s*navigateModule\("home"\);\s*\}/);
});
