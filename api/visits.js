/**
 * The site's own visit counter. GET reads the totals, POST counts a page view.
 * Totals live in an Upstash Redis database connected in Vercel > Storage, which supplies the address and token.
 * With no database connected it answers 204 and the site shows no number.
 */
import { createHash } from "node:crypto";
import { SITE_URL } from "../config.js";

const env = process.env;
const store = () => ({ url: env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, token: env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN });
const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|monitor|curl|wget|python|node|axios/i;
/** One address can add this much. High enough for an office or phone network that shares one. */
const MAX_VIEWS_PER_HOUR = 300, MAX_NEW_PER_DAY = 60;
const empty = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

async function redis(commands) {
  const { url, token } = store();
  const res = await fetch(`${url}/pipeline`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(commands), signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`Database answered ${res.status}`);
  return (await res.json()).map((r) => { if (r.error) throw new Error(r.error); return r.result; });
}

const READ = [["GET", "typefling:visitors"], ["GET", "typefling:views"], ["GET", "typefling:since"]];
async function totals(before = []) {
  const [visitors, views, since] = (await redis([...before, ...READ])).slice(-3);
  if (!since) return empty();
  return Response.json({ visitors: Number(visitors) || 0, views: Number(views) || 0, since }, { headers: { "Cache-Control": "no-store" } });
}

const guard = (run) => async (request) => {
  if (!store().url || !store().token) return empty();
  try { return await run(request); } catch (e) { console.error("visits:", e.message); return empty(); }
};

export const GET = guard(() => totals());

export const POST = guard(async (request) => {
  if (request.headers.get("origin") !== SITE_URL || BOTS.test(request.headers.get("user-agent") || "bot")) return totals();
  const first = (await request.json().catch(() => ({})))?.first === true;
  // Only a scrambled form of the address is used, it changes daily, and it is deleted within a day.
  const day = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for") || "";
  const who = createHash("sha256").update(`${ip}|${day}|${store().token}`).digest("hex").slice(0, 24);
  const viewsKey = `typefling:limit:views:${who}`, newKey = `typefling:limit:new:${who}`;
  const [views, , fresh] = await redis([["INCR", viewsKey], ["EXPIRE", viewsKey, 3600, "NX"], ...(first ? [["INCR", newKey], ["EXPIRE", newKey, 86400, "NX"]] : [])]);
  if (views > MAX_VIEWS_PER_HOUR) return totals();
  return totals([["SET", "typefling:since", day, "NX"], ["INCR", "typefling:views"], ...(first && fresh <= MAX_NEW_PER_DAY ? [["INCR", "typefling:visitors"]] : [])]);
});
