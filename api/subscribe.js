/**
 * The email list for new packs. POST { email } adds an address to the Upstash database that also holds the visit totals.
 * Read the list in Vercel > Storage > Upstash > Data Browser, under "typefling:subscribers" (address, then the day it joined).
 * It never says whether an address was already there, so nobody can use it to look people up.
 */
import { createHash } from "node:crypto";
import { SITE_URL } from "../config.js";

const env = process.env;
const store = () => ({ url: env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, token: env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN });
const EMAIL = /^[^\s@<>"(),:;\\[\]]{1,64}@(?:[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?\.)+[a-z]{2,24}$/;
const MAX_PER_DAY = 10;
const answer = (status, body = {}) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function redis(commands) {
  const { url, token } = store();
  const res = await fetch(`${url}/pipeline`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(commands), signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`Database answered ${res.status}`);
  return (await res.json()).map((r) => { if (r.error) throw new Error(r.error); return r.result; });
}

export async function POST(request) {
  if (request.headers.get("origin") !== SITE_URL) return answer(403);
  if (!store().url || !store().token) return answer(503);
  const body = await request.json().catch(() => null);
  if (body?.website) return answer(200, { ok: true }); // a hidden box only bots fill in
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email)) return answer(400);
  try {
    const day = new Date().toISOString().slice(0, 10);
    const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for") || "";
    const key = `typefling:limit:mail:${createHash("sha256").update(`${ip}|${day}|${store().token}`).digest("hex").slice(0, 24)}`;
    const [tries] = await redis([["INCR", key], ["EXPIRE", key, 86400, "NX"]]);
    if (tries > MAX_PER_DAY) return answer(429);
    await redis([["HSETNX", "typefling:subscribers", email, day]]);
    return answer(200, { ok: true });
  } catch (e) {
    console.error("subscribe:", e.message); // never the address
    return answer(503);
  }
}
