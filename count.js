/**
 * Two cookie-free counts: the totals shown on the site (api/visits.js), and Vercel's, which only you see in its
 * dashboard under Analytics.
 */
import { SHOW_VISITS_FROM, SITE_URL } from "./config.js";

const live = globalThis.location?.origin === SITE_URL;
let started = false;
const SEEN = "typefling-visited";

/** Put the totals wherever a page asks for them. Those spots stay hidden until SHOW_VISITS_FROM is reached. */
function show({ visitors, views, since }) {
  const n = (x) => x.toLocaleString("en-US"), fill = (name, text) => document.querySelectorAll(`[data-visit-${name}]`).forEach((el) => { el.textContent = text; });
  fill("visitors", n(visitors));
  fill("noun", visitors === 1 ? "visitor" : "visitors");
  fill("views", n(views));
  fill("since", `since ${new Date(`${since}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`);
  const ready = visitors >= SHOW_VISITS_FROM;
  document.querySelectorAll("[data-visits]").forEach((el) => { el.hidden = !ready; });
  document.querySelectorAll("[data-before-visits]").forEach((el) => { el.hidden = ready; });
}

/** Count this view, or on any other address (such as a local copy) only read the totals. Each browser is one visitor. */
async function tally() {
  try {
    let first = false;
    try { first = !localStorage.getItem(SEEN); } catch {} // storage blocked: count the view, not a new visitor
    const res = await fetch("/api/visits", live && !navigator.webdriver ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ first }) } : {});
    if (res.status !== 200) return;
    show(await res.json());
    if (live && first) try { localStorage.setItem(SEEN, "1"); } catch {}
  } catch {}
}
let last = Promise.resolve();

/** Count one page view. Only the page's own path is sent, never a phrase, a share link or a licence key. */
export function countView(path) {
  last = last.then(tally); // one at a time, so a quick second page isn't a second visitor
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
