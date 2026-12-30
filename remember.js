/** Small choices kept in this browser, so people come back to what they were making. Nothing here is sent anywhere. */
const KEY = "typefling-last";

export function recall() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" ? v : {}; } catch { return {}; }
}
export function remember(changes) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...recall(), ...changes })); } catch {}
}
