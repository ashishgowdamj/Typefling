/**
 * Letter packs. Every character is drawn from our own stroke skeletons on a 64px grid,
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

const mix = (hex, to, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + parseInt(to.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const dark = (c, t = 0.35) => mix(c, "#000000", t), light = (c, t = 0.5) => mix(c, "#ffffff", t);
const line = (d, c, w, x = "") => `<path d="${d}" stroke="${c}" stroke-width="${w}" ${x}/>`;
const at = (cls, i, body, step = 0.13) => `<g class="${cls}" style="animation-delay:${(-(i * step) % 3).toFixed(2)}s">${body}</g>`;
/** Shared by most packs: the whole letter pivots around its feet. */
const FEET = "transform-origin:32px 54px;", MID = "transform-origin:32px 32px;";

const BRIGHT = ["#ff6a36", "#ffc928", "#2f6bff", "#17b978", "#8b5cf6", "#f0412e"];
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
  { id: "neon", name: "Neon", pro: true, about: "Glass tubes with a glow and a loose connection.", colors: ["#ff3d5a", "#19e3ff", "#ffe14a", "#4dff8a", "#b26bff", "#ff8a2b"],
    css: ".n{animation:flick 4.6s infinite}@keyframes flick{0%,41%,45%,49%,to{opacity:1}43%{opacity:.25}47%{opacity:.5}72%{opacity:.86}}",
    draw: (c, d, col, i) => `${line(d, dark(col, 0.55), 6)}${at("n", i, line(d, col, 17, 'opacity=".13"') + line(d, col, 11, 'opacity=".28"') + line(d, col, 6.5) + line(d, light(col, 0.82), 2.4), 0.61)}` },
  { id: "candy", name: "Candy cane", pro: true, about: "Twisted sugar with stripes that never stop.", colors: ["#f0412e", "#17b978", "#2f6bff", "#ff8a2b", "#8b5cf6", "#0fb5c9"],
    css: ".s{animation:roll 1.1s linear infinite}@keyframes roll{to{stroke-dashoffset:-14}}",
    draw: (c, d, col) => `${line(d, dark(col, 0.28), 18.5)}${line(d, "#fff8ee", 14.5)}<path class="s" d="${d}" stroke="${col}" stroke-width="14.5" stroke-linecap="butt" stroke-dasharray="7 7"/>${line(d, "#ffffff", 2.6, 'opacity=".5" transform="translate(-2.6 -3)"')}` },
  { id: "stack", name: "Retro stack", pro: true, about: "Four layers of colour that fan out and back.", colors: ["#2f6bff", "#f0412e", "#8b5cf6", "#17b978", "#ff6a36", "#d99100"],
    css: "g[class^=l]{animation:fan 2.8s ease-in-out infinite}.l1{--m:1px}.l2{--m:2px}.l3{--m:3px}@keyframes fan{0%,to{transform:none}50%{transform:translate(calc(var(--m)*-1),calc(var(--m)*-1))}}",
    draw: (c, d, col, i) => `<g transform="translate(-4 -4)">${[["l3", 9, dark(col, 0.55)], ["l2", 6, mix(col, "#ffc928", 0.75)], ["l1", 3, mix(col, "#ffffff", 0.55)]].map(([k, o, f]) => `<g transform="translate(${o} ${o})">${at(k, i, line(d, f, 11), 0.2)}</g>`).join("")}${line(d, col, 11)}</g>` },
  { id: "track", name: "Race track", pro: true, about: "Every letter is a road, with a car on it.", colors: ["#f0412e", "#ffc928", "#19b5ff", "#7bdc4b", "#ff8a2b", "#b26bff"],
    css: "",
    draw: (c, d, col, i, move) => {
      const [, x, y] = d.match(/^M([\d.]+) ([\d.]+)/), car = `<g transform="rotate(${move ? 0 : 90})"><rect x="-5.4" y="-3.6" width="10.800" height="7.200" rx="2.6" fill="${col}"/><rect x="-1.4" y="-2.5" width="4" height="5" rx="1.2" fill="#e9f4ff"/></g>`;
      return `${line(d, "#f4f1ea", 18.5)}${line(d, "#343843", 15.5)}${line(d, "#ffd84a", 1.5, 'stroke-dasharray="4 5"')}${move ? `<g>${car}<animateMotion dur="${(3.6 + (i % 4) * 0.4).toFixed(1)}s" repeatCount="indefinite" rotate="auto" path="${d}"/></g>` : `<g transform="translate(${x} ${y})">${car}</g>`}`;
    } },
  { id: "sticker", name: "Sticker", pro: true, about: "Die-cut vinyl that wiggles like it wants to peel.", colors: BRIGHT, advance: 56,
    css: `.t{animation:peel 2.4s ease-in-out infinite;${MID}}@keyframes peel{0%,55%,to{transform:none}12%{transform:rotate(-6deg) scale(1.04)}26%{transform:rotate(5deg) scale(1.04)}40%{transform:rotate(-2deg)}}`,
    draw: (c, d, col, i) => at("t", i, `<g transform="translate(5.1 5.1) scale(.84)">${line(d, "#10203a", 27, 'opacity=".2" transform="translate(1 3)"')}${line(d, "#ffffff", 26)}${line(d, col, 16)}${line(d, light(col, 0.55), 3, 'transform="translate(-3 -3.500)"')}</g>`, 0.23) },
  { id: "marquee", name: "Marquee", pro: true, about: "Theatre bulbs that chase each other.", colors: ["#d6332a", "#1f3fbf", "#0b7d5a", "#6a34c9", "#c2570c", "#0e7490"],
    css: ".o{animation:bulb 1s steps(1) infinite}.e{animation:bulb 1s steps(1) -.5s infinite}@keyframes bulb{0%{opacity:1}50%,to{opacity:.28}}",
    draw: (c, d, col) => `${line(d, dark(col, 0.42), 19)}${line(d, col, 15.5)}<path class="o" d="${d}" stroke="#fff1b8" stroke-width="5" stroke-dasharray="0 16"/><path class="e" d="${d}" stroke="#ffd34d" stroke-width="5" stroke-dasharray="0 16" stroke-dashoffset="-8"/>` },
  { id: "monster", name: "Monster", pro: true, about: "Furry, one-eyed and mostly friendly.", colors: ["#8b5cf6", "#17b978", "#ff6a36", "#19a7e0", "#f0412e", "#d99100"],
    css: `.m{animation:shiver 2.8s ease-in-out infinite;${FEET}}.i{animation:peek 3.6s ease-in-out infinite}@keyframes shiver{0%,to{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg) scale(1.02,.98)}}@keyframes peek{0%,25%,to{transform:none}35%,55%{transform:translate(2.6px,1px)}65%,85%{transform:translate(-2.6px,0)}}`,
    draw: (c, d, col, i) => at("m", i, `<g transform="translate(3.800 3.800) scale(.88)">${line(d, dark(col, 0.24), 23, 'stroke-linecap="butt" stroke-dasharray="1.500 1.700"')}${line(d, col, 17)}${line(d, light(col, 0.3), 9, 'stroke-linecap="butt" stroke-dasharray=".8 4.200"')}<circle cx="32" cy="22" r="8.500" fill="#fff"/>${at("i", i, '<circle cx="32" cy="23" r="4.200" fill="#17171c"/><circle cx="33.500" cy="21.500" r="1.300" fill="#fff"/>', 0.3)}</g>`, 0.19) },
  { id: "jelly", name: "Jelly", pro: true, about: "Wobbly sweets with a wet shine.", colors: ["#f0412e", "#ff9d1c", "#4cc94a", "#2aa9f5", "#9a5cf5", "#12b8a6"],
    css: `.j{animation:wobble 1.8s ease-in-out infinite;${FEET}}@keyframes wobble{0%,to{transform:scale(1.05,.94)}50%{transform:scale(.95,1.05)}}`,
    draw: (c, d, col, i) => at("j", i, `${line(d, dark(col, 0.26), 17, 'transform="translate(0 2)"')}${line(d, col, 16)}${line(d, light(col, 0.32), 9, 'transform="translate(0 -1)"')}${line(d, "#ffffff", 2.6, 'opacity=".8" stroke-dasharray="9 200" transform="translate(-3.500 -3)"')}`, 0.16) },
];
export const TOTAL = PACKS.length * CHARS.length;
export const packById = (id) => PACKS.find((p) => p.id === id);

const NARROW = { I: 28, "!": 28, 1: 38, J: 45, L: 45, M: 60, W: 66, T: 52, V: 50, A: 52, "#": 54 };
/** Prefix class and keyframe names with the pack id, so packs can share a page when pasted inline. */
function styles(pack) {
  if (!pack.css) return "";
  const keys = [...pack.css.matchAll(/@keyframes (\w+)/g)].map((m) => m[1]);
  let css = pack.css.replace(/g\[class\^=l\]/, `g[class^=tf-${pack.id}-l]`).replace(/\.([a-z]\d?)(?=\{)/g, `.tf-${pack.id}-$1`);
  for (const k of keys) css = css.replace(new RegExp(`\\b${k}\\b`, "g"), `tf-${pack.id}-${k}`);
  return `<style>@media (prefers-reduced-motion:no-preference){${css}}</style>`;
}
function body(pack, ch, { color, animated, index }) {
  const col = color || pack.colors[index % pack.colors.length];
  const out = pack.draw(ch, GLYPHS[ch], col, index, animated);
  return animated ? out.replace(/class="([a-z]\d?)"/g, `class="tf-${pack.id}-$1"`) : out.replace(/ class="[a-z]\d?"/g, "").replace(/ style="animation-delay:[^"]*"/g, "");
}
const wrap = (w, h, label, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${label.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}">${inner}</svg>`;

export function letterSvg(packId, ch, { color, animated = true } = {}) {
  const pack = packById(packId);
  return wrap(64, 64, ch, (animated ? styles(pack) : "") + body(pack, ch, { color, animated, index: CHARS.indexOf(ch) }));
}
/** Characters a pack can draw; anything else is dropped. */
export const cleanWord = (text) => [...text.toUpperCase()].filter((c) => GLYPHS[c] || c === " ").join("");
export function wordSvg(packId, text, { color, animated = true } = {}) {
  const pack = packById(packId), word = cleanWord(text);
  let x = 6, inner = "", index = 0;
  for (const ch of word) {
    if (ch === " ") { x += 26; continue; }
    const adv = pack.advance || (NARROW[ch] || 50) + (pack.id === "pixel" ? 48 - (NARROW[ch] || 50) : 2);
    inner += `<g transform="translate(${(x - (64 - adv) / 2).toFixed(1)} 5)">${body(pack, ch, { color, animated, index: index++ })}</g>`;
    x += adv;
  }
  return wrap(Math.max(64, Math.ceil(x + 6)), 74, word.trim(), (animated ? styles(pack) : "") + inner);
}
