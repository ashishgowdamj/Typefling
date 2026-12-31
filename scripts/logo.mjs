/* node scripts/logo.mjs : draws the Flying T and writes every logo and icon file from the one drawing. Needs Chrome for the PNGs. */
import { execFileSync } from "child_process"; import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "fs"; import { tmpdir } from "os"; import { join, dirname } from "path"; import { fileURLToPath, pathToFileURL } from "url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), O = "#ff5a26", K = "#181617", W = "#fffaf2", Y = "#ffc53d";
const eye = (x) => `<g class="fly-eye"><circle cx="${x}" cy="37" r="11" fill="${W}"/><circle cx="${x + 2.5}" cy="34.5" r="5.8" fill="${K}"/><circle cx="${x + 4.4}" cy="32.4" r="1.8" fill="${W}"/></g>`;
const limb = (cls, d) => `<path class="${cls}" d="${d}"/>`;
const body = `<path fill="${O}" d="M25 20H95a9 9 0 0 1 9 9V47a9 9 0 0 1-9 9H77V89a9 9 0 0 1-9 9H52a9 9 0 0 1-9-9V56H25a9 9 0 0 1-9-9V29a9 9 0 0 1 9-9Z"/>${eye(48)}${eye(73)}<path d="M50 60Q60 63 70 60Q70 76 60 76T50 60Z" fill="${K}"/><path d="M54 71.5Q60 66 66 71.5Q64 76 60 76T54 71.5Z" fill="${Y}"/>`;
const limbs = (stroke, w) => `<g fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round">${limb("fly-arm-l", "M20 42C8 40 3 30 6 20")}${limb("fly-arm-r", "M100 42C112 40 117 30 114 20")}${limb("fly-leg-l", "M53 94C52 104 46 110 38 112")}${limb("fly-leg-r", "M67 94C70 104 76 108 84 106")}</g>`;
const full = (stroke, w = 6.5) => `<g transform="translate(5 4) scale(.9) rotate(16 60 60)">${limbs(stroke, w)}${body}</g>`;
const face = `<g transform="translate(-6 4.7) rotate(16 60 60)">${body}</g>`;
const svg = (inner, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"${extra}>${inner}</svg>`;
const tile = (inner, r = 0) => `<rect width="120" height="120" rx="${r}" fill="${Y}"/>${inner}`;
const middle = (s) => `translate(${60 - 60 * s} ${60 - 60 * s}) scale(${s})`;
/** The mark in the site header: arms and legs follow the text colour. */
export const HEADER_MARK = svg(full("currentColor", 7.5), ' class="brand-mark" width="44" height="44" aria-hidden="true"');
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = (f, s) => writeFileSync(join(ROOT, f), s), kit = "home-options/logo"; mkdirSync(join(ROOT, kit), { recursive: true });
  const clean = (s) => s.replace(/ class="fly-[^"]*"/g, "");
  out("favicon.svg", clean(svg(tile(face, 27))));
  out("logo.svg", clean(svg(full(K))));
  out(`${kit}/logo-on-dark.svg`, clean(svg(full("#f4f1ea"))));
  const tmp = mkdtempSync(join(tmpdir(), "tflogo-"));
  const png = (f, size, inner, clear) => { const h = join(tmp, "a.html"); writeFileSync(h, `<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg(inner)}`);
    execFileSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${tmp}/p`, ...(clear ? ["--default-background-color=00000000"] : []), `--window-size=${size},${size}`, `--screenshot=${join(ROOT, f)}`, pathToFileURL(h).href], { stdio: "ignore" }); };
  const person = (s) => tile(`<g transform="${middle(s)}">${full(K)}</g>`);
  png("apple-touch-icon.png", 180, person(0.84)); png("icon-192.png", 192, person(0.8)); png("icon-512.png", 512, person(0.8));
  png(`${kit}/profile-picture.png`, 800, person(0.74)); png(`${kit}/logo.png`, 1024, full(K), true); png(`${kit}/logo-on-dark.png`, 1024, full("#f4f1ea"), true);
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
}
