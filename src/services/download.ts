/**
 * Dependency-free browser download helper.
 *
 * Kept in its own module (no pptxgenjs/jszip imports) so the app shell and
 * lightweight views can trigger downloads without pulling the heavy export
 * libraries into the initial bundle.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
