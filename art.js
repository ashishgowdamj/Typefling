/** Typefling's own characters: letters with eyes. Drawn in code so every one stays crisp. */
const INK = "#1b1a1c";
const FONTS = {
  b: "'Bricolage Grotesque',sans-serif",
  d: "'Bodoni Moda',serif",
  s: "'Instrument Serif',serif",
  q: "Quicksand,sans-serif",
};

function ring(petals, depth, turn = 0) {
  let d = "";
  for (let i = 0; i < 96; i++) {
    const t = (i / 96) * Math.PI * 2;
    const r = 49 * (1 - depth + depth * Math.cos(petals * t + turn));
    d += `${i ? "L" : "M"}${(50 + Math.cos(t) * r).toFixed(1)} ${(50 + Math.sin(t) * r).toFixed(1)}`;
  }
  return `<path d="${d}Z"/>`;
}

const SHAPES = {
  circle: '<circle cx="50" cy="50" r="48"/>',
  squircle: '<rect x="3" y="3" width="94" height="94" rx="30"/>',
  square: '<rect x="4" y="4" width="92" height="92" rx="13"/>',
  scallop: ring(12, 0.055),
  flower: ring(6, 0.11, 0.6),
  blob: ring(3, 0.05, 0.9),
};

const eye = (x, y, r = 11) =>
  `<g class="tf-eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="tf-pupil" cx="${x}" cy="${y + 1}" r="${(r * 0.52).toFixed(1)}" fill="${INK}"/></g>`;

const EYES = {
  open: eye(37, 28) + eye(63, 28),
  close: eye(41, 27, 10) + eye(60, 27, 10),
  odd: eye(37, 28, 13) + eye(64, 30, 9),
  sleepy: `<path d="M27 29q9 8 18 0M55 29q9 8 18 0" fill="none" stroke="INKY" stroke-width="5" stroke-linecap="round"/>`,
  wink: eye(37, 28) + `<path d="M54 30q9-9 18 0" fill="none" stroke="INKY" stroke-width="5" stroke-linecap="round"/>`,
  one: eye(50, 27, 14),
};

export function character({ char, shape = "circle", bg = "#ffcf42", fg = INK, eyes = "open", font = "b" }) {
  const safe = char.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${bg}">${SHAPES[shape]}</g><text x="50" y="84" text-anchor="middle" font-family="${FONTS[font]}" font-weight="800" font-size="58" fill="${fg}">${safe}</text>${EYES[eyes].replaceAll("INKY", fg)}</svg>`;
}

const LOOKS = [
  { shape: "squircle", bg: "#ffcf42", eyes: "open", font: "b" },
  { shape: "circle", bg: "#2f6bff", fg: "#fff", eyes: "sleepy", font: "q" },
  { shape: "flower", bg: "#ff7a59", eyes: "open", font: "s" },
  { shape: "square", bg: "#c8f135", eyes: "odd", font: "b" },
  { shape: "scallop", bg: "#8b5cf6", fg: "#fff", eyes: "wink", font: "d" },
  { shape: "blob", bg: "#ff9ecb", eyes: "close", font: "b" },
  { shape: "circle", bg: "#19b87a", eyes: "one", font: "q" },
  { shape: "square", bg: "#f0412e", fg: "#fff", eyes: "open", font: "d" },
  { shape: "scallop", bg: "#ffe9c2", eyes: "sleepy", font: "s" },
  { shape: "squircle", bg: "#5fd0e6", eyes: "wink", font: "b" },
  { shape: "flower", bg: "#ffb020", eyes: "odd", font: "q" },
];

export const letterCharacter = (char, i) => character({ char, ...LOOKS[i % LOOKS.length] });
export const HERO_CAST = Array.from("gaRe&Bt!Qyk?SfAo*mZ@Hdw").map(letterCharacter);

/* Stickers and emoji share one flat style: a 64px grid, no outlines, the same ink. */
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">${body}</svg>`;
const dots = (y = 31, a = 25, b = 39, r = 2.8) => `<circle cx="${a}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${b}" cy="${y}" r="${r}" fill="${INK}"/>`;
const smile = (y = 37, w = 5) => `<path d="M${32 - w} ${y}q${w} ${w} ${w * 2} 0" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
const faceDisc = (c, body) => svg(`<circle cx="32" cy="32" r="27" fill="${c}"/>${body}`);

export const STICKER_ITEMS = [
  { id: "starburst", label: "Starburst", svg: svg(`<path d="M32 3l7 12 13-5-1 14 11 8-11 8 1 14-13-5-7 12-7-12-13 5 1-14L2 32l11-8-1-14 13 5z" fill="#ffcf42" stroke="#ffcf42" stroke-width="3" stroke-linejoin="round"/>${dots()}${smile()}`) },
  { id: "bolt", label: "Lightning", svg: svg(`<path d="M38 5L13 36h15l-4 23 27-33H35z" fill="#ff7a59" stroke="#ff7a59" stroke-width="4" stroke-linejoin="round"/>${dots(29, 28, 38, 2.4)}`) },
  { id: "sparkle", label: "Sparkle", svg: svg(`<path d="M32 4c3 17 11 25 28 28-17 3-25 11-28 28C29 43 21 35 4 32 21 29 29 21 32 4z" fill="#c8f135" stroke="#c8f135" stroke-width="3" stroke-linejoin="round"/>${dots(31, 27, 37, 2.4)}${smile(36, 3)}`) },
  { id: "heart", label: "Pop heart", svg: svg(`<path d="M32 57S6 42 6 23.500C6 14 13 8 20.500 8 26 8 30 11 32 15c2-4 6-7 11.500-7C51 8 58 14 58 23.500 58 42 32 57 32 57z" fill="#f0412e"/>${dots(27)}${smile(33)}`) },
  { id: "smile", label: "Happy", svg: faceDisc("#ffcf42", `${dots(28, 23, 41, 3.2)}<path d="M20 36c4 11 20 11 24 0z" fill="${INK}"/>`) },
  { id: "arrow", label: "Pointer", svg: svg(`<path d="M10 8l46 20-19 7-8 20z" fill="#2f6bff" stroke="#2f6bff" stroke-width="5" stroke-linejoin="round"/>`) },
  { id: "crown", label: "Crown", svg: svg(`<path d="M9 50L6 19l14 11L32 10l12 20 14-11-3 31z" fill="#ffb020" stroke="#ffb020" stroke-width="4" stroke-linejoin="round"/>${dots(38)}${smile(43, 4)}`) },
  { id: "target", label: "Target", svg: svg(`<circle cx="32" cy="32" r="28" fill="#f0412e"/><circle cx="32" cy="32" r="19" fill="#fff"/><circle cx="32" cy="32" r="10" fill="#f0412e"/>`) },
  { id: "daisy", label: "Daisy", svg: svg(`<g fill="#ff9ecb">${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="32" cy="14" r="11.500" transform="rotate(${a} 32 32)"/>`).join("")}</g><circle cx="32" cy="32" r="13" fill="#ffcf42"/>${dots(30, 28, 36, 2)}${smile(34, 3)}`) },
  { id: "cloud", label: "Cloud", svg: svg(`<path d="M17 50a13 13 0 01-1-26 17 17 0 0132-2 14 14 0 01-1 28z" fill="#9adcf0"/>${dots(35)}${smile(40, 4)}`) },
];

export const EMOJI_ITEMS = [
  { id: "em-fire", char: "🔥", label: "Fire", svg: svg(`<path d="M33 3c3 12 20 18 20 36a21 21 0 01-42 0c0-9 5-14 8-19 1 5 3 7 6 8 0-10 2-18 8-25z" fill="#ff6a3d"/><path d="M32 33c2 6 9 9 9 16a9 9 0 01-18 0c0-6 6-9 9-16z" fill="#ffcf42"/>`) },
  { id: "em-sparkles", char: "✨", label: "Sparkles", svg: svg(`<path d="M26 14c2 13 8 19 21 21-13 2-19 8-21 21-2-13-8-19-21-21 13-2 19-8 21-21z" fill="#ffcf42"/><path d="M48 4c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z" fill="#ffb020"/>`) },
  { id: "em-rocket", char: "🚀", label: "Rocket", svg: svg(`<g transform="rotate(40 32 32)"><path d="M20 38L10 50l12-1zM44 38l10 12-12-1z" fill="#f0412e"/><path d="M32 3c10 8 13 20 13 30 0 7-2 12-4 16H23c-2-4-4-9-4-16 0-10 3-22 13-30z" fill="#e9e6df"/><circle cx="32" cy="25" r="6.500" fill="#2f6bff"/><path d="M26 51h12l-6 11z" fill="#ffb020"/></g>`) },
  { id: "em-disco", char: "🪩", label: "Disco", svg: svg(`<circle cx="32" cy="34" r="25" fill="#8b5cf6"/><path d="M32 2v8" stroke="#a29c94" stroke-width="3" stroke-linecap="round"/><path d="M8 28h48M8 41h48M32 9v50M20 12c-7 14-7 30 0 44M44 12c7 14 7 30 0 44" stroke="#c9b5ff" stroke-width="2"/><path d="M22 29h9v11h-9z" fill="#fff"/><path d="M45 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffcf42"/>`) },
  { id: "em-boom", char: "💥", label: "Boom", svg: svg(`<path d="M32 2l6 14 15-9-5 16 14 5-13 8 9 14-16-3-3 15-9-12-12 11 1-16-16 0 11-11L3 23l16-1-3-16 13 9z" fill="#f0412e"/><path d="M32 18l4 8 9-2-4 8 6 6-9 1-2 8-6-6-8 3 2-8-6-5 9-2z" fill="#ffcf42"/>`) },
  { id: "em-eyes", char: "👀", label: "Eyes", svg: svg(`<ellipse cx="18" cy="32" rx="13" ry="19" fill="#fff" stroke="#d8d3ca" stroke-width="2"/><ellipse cx="46" cy="32" rx="13" ry="19" fill="#fff" stroke="#d8d3ca" stroke-width="2"/><circle cx="22" cy="35" r="7" fill="${INK}"/><circle cx="50" cy="35" r="7" fill="${INK}"/><circle cx="24" cy="32" r="2" fill="#fff"/><circle cx="52" cy="32" r="2" fill="#fff"/>`) },
  { id: "em-wink", char: "😉", label: "Wink", svg: faceDisc("#ffcf42", `<circle cx="23" cy="28" r="3.200" fill="${INK}"/><path d="M36 29q5-5 10 0" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M22 39q10 10 20 0" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`) },
  { id: "em-cool", char: "😎", label: "Cool", svg: faceDisc("#ffb020", `<path d="M9 23h46v4c0 8-4 11-9 11s-10-3-11-10h-6c-1 7-6 10-11 10s-9-3-9-11z" fill="${INK}"/><path d="M24 45q9 5 17-1" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`) },
  { id: "em-love", char: "😍", label: "Love", svg: faceDisc("#ff9ecb", `<path d="M22 34s-9-5-9-10a4.500 4.500 0 019-1 4.500 4.500 0 019 1c0 5-9 10-9 10zM42 34s-9-5-9-10a4.500 4.500 0 019-1 4.500 4.500 0 019 1c0 5-9 10-9 10z" fill="#f0412e"/><path d="M22 41q10 11 20 0z" fill="${INK}"/>`) },
  { id: "em-wow", char: "😮", label: "Wow", svg: faceDisc("#5fd0e6", `${dots(26, 22, 42, 3.4)}<ellipse cx="32" cy="42" rx="6" ry="8" fill="${INK}"/>`) },
];
