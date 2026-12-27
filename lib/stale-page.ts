/**
 * After an update, a page that was already open can ask for a script that is no
 * longer there. That isn't a fault worth showing: load the page again, once.
 */
const KEY = "st-reloaded-for-update";

export function reloadIfOutdated(error: Error): boolean {
  const gone =
    error.name === "ChunkLoadError" ||
    /loading (css )?chunk|dynamically imported module|importing a module script failed/i.test(error.message);
  if (!gone || typeof window === "undefined") return false;
  try {
    const last = Number(window.sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < 60_000) return false;
    window.sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
