/** Cookie-free visit counts from Vercel. The numbers are in the Vercel dashboard, under Analytics. */
import { SITE_URL } from "./config.js";

const live = globalThis.location?.origin === SITE_URL;
let started = false;

/** Count one page view. Only the page's own path is sent, never a phrase, a share link or a licence key. */
export function countView(path) {
  if (!live) return;
  window.va ||= (...a) => { (window.vaq ||= []).push(a); };
  if (!started) {
    started = true;
    window.va("beforeSend", (e) => { const u = new URL(e.url); return { ...e, url: u.origin + u.pathname }; });
    const s = document.createElement("script");
    s.src = "/_vercel/insights/script.js"; s.defer = true; s.dataset.disableAutoTrack = "1";
    document.head.append(s);
  }
  window.va("pageview", { path, route: path });
}
