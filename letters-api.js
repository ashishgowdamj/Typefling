/** Image links: /api/word, /api/letter and /api/initials. Free packs only; answers with SVG. */
import { CHARS, PACKS, PALETTES, SHAPES, cleanWord, initialsSvg, letterSvg, wordSvg } from "./letters-core.js";

const FREE = PACKS.filter((p) => !p.pro).map((p) => p.id);
const HEADERS = {
  "Content-Type": "image/svg+xml; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "X-Content-Type-Options": "nosniff",
  // Opened directly, the picture can style itself and nothing else.
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
};
const bad = (message) => new Response(`${message}\n`, { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } });

export function respond(kind, request) {
  const q = new URL(request.url, "http://localhost").searchParams, get = (k) => q.get(k) || undefined;
  const pack = get("pack") || (kind === "initials" ? "any" : "googly"), palette = get("palette") || "original", shape = get("shape") || (kind === "initials" ? "squircle" : "none");
  const color = get("color")?.replace(/^#?/, "#"), size = q.has("size") ? Number(q.get("size")) : kind === "word" ? 148 : 128;
  if (!FREE.includes(pack) && !(pack === "any" && kind === "initials")) return bad(`Unknown pack. Image links work with: ${FREE.join(", ")}.`);
  if (!Object.hasOwn(PALETTES, palette)) return bad(`Unknown palette. Use one of: ${Object.keys(PALETTES).join(", ")}.`);
  if (!SHAPES.includes(shape)) return bad(`Unknown shape. Use one of: ${SHAPES.join(", ")}.`);
  if (color && !/^#[0-9a-f]{6}$/i.test(color)) return bad("color must be six hex digits, like 2f6bff.");
  if (!Number.isInteger(size) || size < 16 || size > 1024) return bad("size must be a whole number from 16 to 1024.");
  const options = { palette, color, shape, size, animated: get("animated") !== "false" };
  let svg;
  if (kind === "initials") {
    const name = (get("name") || "").slice(0, 100);
    if (!name.trim()) return bad("Add a name, like ?name=Maria.");
    svg = initialsSvg(name, { ...options, pack, letters: get("letters") === "2" ? 2 : 1 });
  } else if (kind === "letter") {
    const ch = cleanWord(get("text") || "").trim()[0];
    if (!CHARS.includes(ch)) return bad("Add a character, like ?text=A.");
    svg = letterSvg(pack, ch, options);
  } else {
    const text = cleanWord((get("text") || "").slice(0, 40)).trim().slice(0, 24);
    if (!text) return bad("Add some text, like ?text=Hello.");
    // Moving words are part of Pro, so links to words are stills.
    svg = wordSvg(pack, text, { ...options, animated: false });
  }
  return new Response(svg, { headers: { ...HEADERS, "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
