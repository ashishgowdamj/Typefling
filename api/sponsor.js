/**
 * Sponsor bookings. POST the details from /sponsor/book/ and they are kept in the Upstash database under "typefling:sponsors".
 * Read them in Vercel > Storage > Upstash > Data Browser. The booking number is also on the Dodo payment, as "booking".
 * Nothing goes on the site by itself: check the sponsor, then add them to BOOKED in config.js.
 */
import { createHash, randomUUID } from "node:crypto";
import { SITE_URL, SPONSOR_SPOTS } from "../config.js";

const env = process.env;
const store = () => ({ url: env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, token: env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN });
const EMAIL = /^[^\s@<>"(),:;\\[\]]{1,64}@(?:[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?\.)+[a-z]{2,24}$/i;
const MAX_PER_DAY = 10;
const answer = (status, body = {}) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function redis(commands) {
  const { url, token } = store();
  const res = await fetch(`${url}/pipeline`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(commands), signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`Database answered ${res.status}`);
  return (await res.json()).map((r) => { if (r.error) throw new Error(r.error); return r.result; });
}
const line = (v, max) => { const t = typeof v === "string" ? v.trim() : ""; return t && t.length <= max && !/[\u0000-\u001f\u007f]/.test(t) ? t : ""; };
function link(v) {
  const t = line(v, 400);
  try { const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[\w.-]+:\d/.test(t) ? t : `https://${t}`); return t && /^https?:$/.test(u.protocol) && /\.[a-z]{2,}$/i.test(u.hostname) && !u.username ? u.href : ""; } catch { return ""; }
}

export async function POST(request) {
  if (request.headers.get("origin") !== SITE_URL) return answer(403);
  if (!store().url || !store().token) return answer(503);
  const body = await request.json().catch(() => null);
  if (!body) return answer(400);
  const spot = SPONSOR_SPOTS.find((s) => s.id === body.spot);
  if (!spot) return answer(400, { field: "spot" });
  if (spot.sponsor) return answer(409);
  const d = { spot: spot.id, company: line(body.company, 60), website: link(body.website), tagline: line(body.tagline, 90), name: line(body.name, 80), email: line(body.email, 254) };
  if (!EMAIL.test(d.email)) d.email = "";
  for (const field of ["company", "website", "tagline", "name", "email"]) if (!d[field]) return answer(400, { field });
  if (body.logo) { d.logo = link(body.logo); if (!d.logo) return answer(400, { field: "logo" }); }
  try {
    const now = new Date().toISOString(), ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for") || "";
    const key = `typefling:limit:sponsor:${createHash("sha256").update(`${ip}|${now.slice(0, 10)}|${store().token}`).digest("hex").slice(0, 24)}`;
    const [tries] = await redis([["INCR", key], ["EXPIRE", key, 86400, "NX"]]);
    if (tries > MAX_PER_DAY) return answer(429);
    const id = randomUUID();
    await redis([["HSET", "typefling:sponsors", id, JSON.stringify({ ...d, at: now })]]);
    return answer(200, { id });
  } catch (e) {
    console.error("sponsor:", e.message); // never the details
    return answer(503);
  }
}
