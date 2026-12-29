/**
 * The letter engine and the four free packs. No dependencies; runs in browsers, Node and edge servers.
 * Every character is drawn from our own stroke skeletons on a 64px grid,
 * then dressed by a pack. Output is plain SVG text: no fonts, no scripts, no ids to clash.
 */
const O = "M32 12A18 20 0 1 0 32 52A18 20 0 1 0 32 12Z", P = "M20 52V12H34a11 11 0 010 22H20";
export const GLYPHS = {
  A: "M16 52L32 12L48 52M22 38H42", B: "M20 12V52H34a10 10 0 000-20a10 10 0 000-20H20M20 32H34", C: "M46 20A18 20 0 1 0 46 44",
  D: "M20 12V52H28A20 20 0 0 0 28 12Z", E: "M44 12H20V52H44M20 32H40", F: "M44 12H20V52M20 32H40", G: "M46 19A19 20 0 1 0 49 37H40",
  H: "M18 12V52M46 12V52M18 32H46", I: "M32 12V52", J: "M42 12V39a12 13 0 01-24 0", K: "M20 12V52M44 12L20 35M28 28L46 52", L: "M22 12V52H44",
  M: "M14 52V12L32 38L50 12V52", N: "M18 52V12L46 52V12", O, P, Q: `${O}M36 40L49 55`, R: `${P}M32 34L46 52`,
  S: "M45 20C41 9 20 9 20 22C20 35 46 29 46 42C46 55 22 55 18 44", T: "M14 12H50M32 12V52", U: "M18 12V38a14 14 0 0028 0V12", V: "M16 12L32 52L48 12",
  W: "M10 12L21 52L32 22L43 52L54 12", X: "M18 12L46 52M46 12L18 52", Y: "M16 12L32 33L48 12M32 33V52", Z: "M18 12H46L18 52H46",
  0: "M32 12A15 20 0 1 0 32 52A15 20 0 1 0 32 12Z", 1: "M22 20L34 12V52", 2: "M19 22C20 8 45 9 44 24C43 35 28 40 19 52H46", 3: "M20 12H44L30 28C50 26 50 52 32 52C24 52 19 48 18 43",
  4: "M39 52V12L16 40H50", 5: "M44 12H23L21 31C30 25 46 28 46 40C46 54 24 56 18 45", 6: "M42 12C28 16 18 28 18 40A14 12 0 1 0 46 40A14 12 0 1 0 18 40",
  7: "M18 12H46L28 52", 8: "M32 12A11 9.5 0 1 0 32 31A11 9.5 0 1 0 32 12M32 31A14 10.5 0 1 0 32 52A14 10.5 0 1 0 32 31", 9: "M22 52C36 48 46 36 46 24A14 12 0 1 0 18 24A14 12 0 1 0 46 24",
  "!": "M32 12V32M32 51V54", "?": "M20 23C20 8 44 8 44 22C44 30 32 28 32 34M32 51V54", "&": "M47 52L24 25C16 13 36 6 38 18C39 28 18 30 18 42C18 56 42 55 46 35", "#": "M25 10L20 54M45 10L40 54M11 23H54M10 42H53",
};
export const CHARS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?&#"];
const NAMES = { "!": "exclamation", "?": "question", "&": "ampersand", "#": "hash" };
export const charName = (c) => NAMES[c] || c.toLowerCase();

/** 5 x 7 bitmaps, one byte per row. */
const BITS = Object.fromEntries("A0E11111F111111 B1E11111E11111E C0E11101010110E D1E11111111111E E1F10101E10101F F1F10101E101010 G0E11101711110F H1111111F111111 I0E04040404040E J0702020202120C K11121418141211 L1010101010101F M111B1515111111 N11111915131111 O0E11111111110E P1E11111E101010 Q0E11111115120D R1E11111E141211 S0F10100E01011E T1F040404040404 U1111111111110E V11111111110A04 W1111111515150A X11110A040A1111 Y1111110A040404 Z1F01020408101F 00E11131519110E 1040C040404040E 20E11010204081F 31F02040201110E 402060A121F0202 51F101E0101110E 60608101E11110E 71F010204080808 80E11110E11110E 90E11110F01020C !04040404040004 ?0E110102040004 &0C12140815120D #0A0A1F0A1F0A0A".split(" ").map((s) => [s[0], s.slice(1).match(/../g).map((h) => parseInt(h, 16))]));

export const mix = (hex, to, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + parseInt(to.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
export const dark = (c, t = 0.35) => mix(c, "#000000", t), light = (c, t = 0.5) => mix(c, "#ffffff", t);
export const line = (d, c, w, x = "") => `<path d="${d}" stroke="${c}" stroke-width="${w}" ${x}/>`;
export const at = (cls, i, body, step = 0.13) => `<g class="${cls}" style="animation-delay:${(-(i * step) % 3).toFixed(2)}s">${body}</g>`;
/** Shared by most packs: the whole letter pivots around its feet. */
export const FEET = "transform-origin:32px 54px;", MID = "transform-origin:32px 32px;";

export const BRIGHT = ["#ff6a36", "#ffc928", "#2f6bff", "#17b978", "#8b5cf6", "#f0412e"];
export const PACKS = [
  { id: "googly", name: "Googly", about: "Chunky letters that look around and blink.", colors: BRIGHT,
    css: ".b{animation:blink 3.4s infinite;transform-origin:32px 24px}.p{animation:look 4.2s ease-in-out infinite}@keyframes blink{0%,92%,to{transform:none}96%{transform:scaleY(.08)}}@keyframes look{0%,20%,to{transform:none}30%,48%{transform:translate(2.2px,.6px)}60%,82%{transform:translate(-2.2px,-.4px)}}",
    draw: (c, d, col, i) => `${line(d, col, 17)}${at("b", i, `<circle cx="25" cy="24" r="6.4" fill="#fff"/><circle cx="39" cy="24" r="6.4" fill="#fff"/>${at("p", i, '<circle cx="26" cy="25" r="3.1" fill="#17171c"/><circle cx="40" cy="25" r="3.1" fill="#17171c"/>', 0.21)}`, 0.37)}` },
  { id: "marker", name: "Marker", about: "Fat highlighter with an ink line that writes itself.", colors: ["#ffd84a", "#9be564", "#7cc7ff", "#ffa86b", "#c9b3ff", "#7ee8c8"],
    css: ".w{stroke-dasharray:1.02;animation:write 3.6s ease-in-out infinite}@keyframes write{0%{stroke-dashoffset:1.02;opacity:0}3%{opacity:1}38%,80%{stroke-dashoffset:0}97%{opacity:1}to{stroke-dashoffset:-1.02;opacity:0}}",
    draw: (c, d, col, i) => `${line(d, col, 18, 'stroke-linecap="butt" stroke-linejoin="bevel"')}<path class="w" pathLength="1" d="${d}" stroke="#17171c" stroke-width="4.5" style="animation-delay:${(i % 6) * 0.12}s"/>` },
  { id: "pixel", name: "Pixel", about: "Little squares that ripple from left to right.", colors: ["#17b978", "#ff6a36", "#2f6bff", "#ffb020", "#8b5cf6", "#f0412e"],
    css: ".x{animation:pop 1.9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes pop{0%,60%,to{transform:none}25%{transform:translateY(-4px) scale(.82)}}",
    draw: (c, d, col) => BITS[c].map((row, y) => [0, 1, 2, 3, 4].filter((x) => row & (16 >> x)).map((x) => `<rect class="x" x="${12 + x * 8}" y="${4 + y * 8}" width="7.4" height="7.4" rx="1.2" fill="${(x + y) % 3 ? col : light(col, 0.28)}" style="animation-delay:${(x * 0.09 + y * 0.03).toFixed(2)}s"/>`).join("")).join("") },
  { id: "blocks", name: "Toy blocks", about: "Nursery blocks that hop and land.", colors: BRIGHT, advance: 61,
    css: `.h{animation:hop 2.6s cubic-bezier(.3,0,.3,1) infinite;${FEET}}@keyframes hop{0%,62%,to{transform:none}8%{transform:scale(1.05,.92)}24%{transform:translateY(-7px) rotate(-7deg)}40%{transform:none}46%{transform:scale(1.04,.95)}}`,
    draw: (c, d, col, i) => at("h", i, `<rect x="6" y="12" width="52" height="48" rx="9" fill="${dark(col, 0.34)}"/><rect x="6" y="6" width="52" height="48" rx="9" fill="${col}"/><rect x="11" y="11" width="42" height="38" rx="5" fill="${light(col, 0.86)}"/><g transform="translate(14.4 12.4) scale(.55)">${line(d, dark(col, 0.12), 12)}</g>`, 0.17) },
];
export const packById = (id) => PACKS.find((p) => p.id === id) || PACKS[0];

export const PALETTES = {
  original: { name: "Original", colors: null },
  ocean: { name: "Ocean", colors: ["#0b63ce", "#0e8fa8", "#19b5d8", "#3f7df0", "#12808a", "#5aa9e6"] },
  sunset: { name: "Sunset", colors: ["#e8452c", "#f27a1a", "#f5a524", "#c93a5b", "#ef6351", "#d9822b"] },
  mono: { name: "Mono", colors: ["#3a3d45", "#5b606c", "#7a808d", "#4a4e58", "#8f95a1", "#666b77"] },
  spring: { name: "Spring", colors: ["#4caf6d", "#f2b632", "#7cc05a", "#5bb3d9", "#e9785f", "#9d86e0"] },
  summer: { name: "Summer", colors: ["#ffb800", "#ff6b35", "#00a6a6", "#2f80ed", "#f0412e", "#38b000"] },
  autumn: { name: "Autumn", colors: ["#b5471b", "#d98324", "#8c5a2b", "#a63d2f", "#7a7a32", "#c9661f"] },
  winter: { name: "Winter", colors: ["#3c6e91", "#6a9fbf", "#5661a8", "#2f8f9d", "#7d8fb3", "#4a7fb0"] },
};
export const SHAPES = ["none", "circle", "squircle", "square"];
const PLATE = {
  circle: '<circle cx="32" cy="32" r="32" fill="#"/>',
  squircle: '<path d="M32 0C56 0 64 8 64 32S56 64 32 64 0 56 0 32 8 0 32 0Z" fill="#"/>',
  square: '<rect width="64" height="64" fill="#"/>',
};
/** Neon needs the dark; everything else sits on a pale tint of its own colour. */
const plate = (pack, col, shape) => PLATE[shape].replace('"#"', `"${pack.id === "neon" ? dark(col, 0.84) : pack.id === "marker" ? light(col, 0.72) : light(col, 0.8)}"`);
const pick = (pack, { color, palette }, index) => { const set = PALETTES[palette]?.colors || pack.colors; return color || set[index % set.length]; };

const NARROW = { I: 28, "!": 28, 1: 38, J: 45, L: 45, M: 60, W: 66, T: 52, V: 50, A: 52, "#": 54 };
/** Prefix class and keyframe names with the pack id, so packs can share a page when pasted inline. */
function styles(pack) {
  if (!pack.css) return "";
  const keys = [...pack.css.matchAll(/@keyframes (\w+)/g)].map((m) => m[1]);
  let css = pack.css.replace(/g\[class\^=l\]/, `g[class^=tf-${pack.id}-l]`).replace(/\.([a-z]\d?)(?=\{)/g, `.tf-${pack.id}-$1`);
  for (const k of keys) css = css.replace(new RegExp(`\\b${k}\\b`, "g"), `tf-${pack.id}-${k}`);
  return `<style>@media (prefers-reduced-motion:no-preference){${css}}</style>`;
}
function body(pack, ch, { color, palette, animated, index }) {
  const col = pick(pack, { color, palette }, index);
  const out = pack.draw(ch, GLYPHS[ch], col, index, animated);
  return animated ? out.replace(/class="([a-z]\d?)"/g, `class="tf-${pack.id}-$1"`) : out.replace(/ class="[a-z]\d?"/g, "").replace(/ style="animation-delay:[^"]*"/g, "");
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wrap = (w, h, label, inner, height = h * 2) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${Math.round((height * w) / h)}" height="${height}" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${esc(label)}">${inner}</svg>`;

/** One character. Options: color, palette, shape, animated, size. */
export function letterSvg(packId, ch, { color, palette, shape = "none", animated = true, size } = {}) {
  const pack = packById(packId), index = CHARS.indexOf(ch), art = body(pack, ch, { color, palette, animated, index });
  const inner = PLATE[shape] ? `${plate(pack, pick(pack, { color, palette }, index), shape)}<g transform="translate(9.600 9.600) scale(.7)">${art}</g>` : art;
  return wrap(64, 64, ch, (animated ? styles(pack) : "") + inner, size);
}
/** Characters a pack can draw; accents are dropped, anything else is left out. */
export const cleanWord = (text) => [...String(text).normalize("NFD").toUpperCase()].filter((c) => GLYPHS[c] || c === " ").join("");
/** A whole word in one SVG. `size` is the height in pixels. */
export function wordSvg(packId, text, { color, palette, animated = true, size } = {}) {
  const pack = packById(packId), word = cleanWord(text);
  let x = 6, inner = "", index = 0;
  for (const ch of word) {
    if (ch === " ") { x += 26; continue; }
    const adv = pack.advance || (pack.id === "pixel" ? 50 : (NARROW[ch] || 50) + 2);
    inner += `<g transform="translate(${(x - (64 - adv) / 2).toFixed(1)} 5)">${body(pack, ch, { color, palette, animated, index: index++ })}</g>`;
    x += adv;
  }
  return wrap(Math.max(64, Math.ceil(x + 6)), 74, word.trim(), (animated ? styles(pack) : "") + inner, size);
}

/** FNV-1a: small, fast, and the same everywhere. */
const hash = (s) => { let h = 2166136261; for (const c of new TextEncoder().encode(s)) h = Math.imul(h ^ c, 16777619) >>> 0; return (h ^ (h >>> 15)) >>> 0; };
const FREE = PACKS.map((p) => p.id);
/**
 * Initials for a person. The same name always gives the same letter, pack and colour.
 * `pack` can be "any" (a free pack chosen from the name). `letters` is 1 or 2.
 */
export function initialsSvg(name, { pack: packId = "any", color, palette, shape = "squircle", animated = true, letters = 1, size } = {}) {
  const label = String(name).trim() || "Guest", h = hash(label.normalize("NFC").toLowerCase());
  const pack = packById(packId === "any" ? FREE[h % FREE.length] : packId), index = (h >>> 8) % 6;
  const words = label.split(/[\s._@-]+/).map((w) => cleanWord(w).trim()).filter(Boolean);
  // Names we can't draw yet, such as those in other scripts, still get a steady symbol.
  let chars = words.length ? [words[0][0]] : ["!&#?"[(h >>> 4) % 4]];
  if (letters > 1 && words.length) chars.push(words.length > 1 ? words[words.length - 1][0] : words[0][1] || "");
  chars = chars.filter(Boolean);
  const col = pick(pack, { color, palette }, index), art = chars.map((c, i) => body(pack, c, { color: col, animated, index: index + i }));
  const two = art.length > 1, inner = PLATE[shape] ? plate(pack, col, shape) : "";
  const placed = two ? `<g transform="translate(5.500 17) scale(.47)">${art[0]}</g><g transform="translate(28.500 17) scale(.47)">${art[1]}</g>` : `<g transform="${inner ? "translate(9.600 9.600) scale(.7)" : ""}">${art[0]}</g>`;
  return wrap(64, 64, label, (animated ? styles(pack) : "") + inner + placed, size);
}
