/** All twelve packs: the four free ones from letters-core.js plus the eight Pro ones. */
import { BRIGHT, CHARS, FEET, MID, PACKS, at, dark, light, line, mix } from "./letters-core.js";
export * from "./letters-core.js";

PACKS.push(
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
);
export const TOTAL = PACKS.length * CHARS.length;
