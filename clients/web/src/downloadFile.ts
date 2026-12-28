/**
 * Starts a browser download and keeps the object URL alive long enough for
 * mobile browsers and WebViews to consume the generated Blob.
 */
export function downloadFile(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = "noopener";
  anchor.style.position = "fixed";
  anchor.style.left = "-10000px";
  anchor.style.top = "0";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  // Revoking synchronously can cancel downloads in Chromium-based browsers.
  // A delayed cleanup also gives mobile browsers time to hand the Blob to the
  // download manager.
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
