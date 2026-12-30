import { STICKER_ITEMS, EMOJI_ITEMS } from "./art.js";
import { FESTIVE, FESTIVE_ITEMS, FESTIVE_PICK, initFestive } from "./festive.js";
import { copyText } from "./pages.js";
import { SITE_URL } from "./config.js";

const PICK = ["sparkle", "target", "crown", "heart", "em-cool", "em-boom", "em-wow", "smile", "em-fire", "em-eyes", "starburst", "em-rocket", "em-sparkles", "em-disco"];
// Where each sticker starts, as a share of the desk's width and height.
const WIDE = [[.08, .25], [.21, .17], [.33, .13], [.79, .17], [.92, .27], [.06, .53], [.94, .54], [.1, .8], [.2, .86], [.31, .91], [.69, .92], [.8, .82], [.9, .8], [.67, .13]];
const NARROW = [[.15, .2], [.5, .17], [.85, .2], [.13, .76], [.34, .86], [.64, .85], [.87, .76], [.49, .945]];

/** Home page: stickers you can slide and throw around the headline. */
export function initHome() {
  const field = document.getElementById("desk-field");
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  let bodies = [], held = null, raf = 0, last = 0, W = 0, H = 0;

  function add(item, x, y, r, i) {
    const el = document.createElement("div");
    el.className = "tf-piece";
    el.innerHTML = item.svg;
    el.style.width = el.style.height = `${r * 2}px`;
    const b = { el, r, x, y, vx: 0, vy: 0, w: 0, a: ((i * 37) % 50 - 25) / 60 };
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const f = field.getBoundingClientRect(), px = e.clientX - f.left, py = e.clientY - f.top;
      held = { b, dx: px - b.x, dy: py - b.y, x: px, y: py };
      field.append(el);
      wake();
    });
    el.addEventListener("pointermove", (e) => {
      if (held?.b !== b) return;
      const f = field.getBoundingClientRect();
      held.x = e.clientX - f.left;
      held.y = e.clientY - f.top;
    });
    for (const type of ["pointerup", "pointercancel"]) el.addEventListener(type, () => {
      if (held?.b !== b) return;
      held = null;
      b.w = Math.max(-7, Math.min(7, b.vx / 160));
    });
    field.append(el);
    bodies.push(b);
    if (!quiet.matches) el.firstElementChild.animate(
      [{ transform: "scale(0)" }, { transform: "scale(1.12)", offset: 0.65 }, { transform: "none" }],
      { duration: 420, delay: 60 + i * 35, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" });
  }

  function hit(b, nx, ny, depth, o) {
    const share = o ? 0.5 : 1;
    b.x += nx * depth * share; b.y += ny * depth * share;
    if (o) { o.x -= nx * depth * 0.5; o.y -= ny * depth * 0.5; }
    const speed = (b.vx - (o?.vx || 0)) * nx + (b.vy - (o?.vy || 0)) * ny;
    if (speed > 0) return;
    const j = -1.6 * speed * share;
    b.vx += nx * j; b.vy += ny * j;
    if (o) { o.vx -= nx * j; o.vy -= ny * j; }
  }

  function step(dt) {
    for (const b of bodies) {
      if (held?.b === b) {
        b.vx = Math.max(-2600, Math.min(2600, (held.x - held.dx - b.x) * 22));
        b.vy = Math.max(-2600, Math.min(2600, (held.y - held.dy - b.y) * 22));
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
      const drag = Math.exp(-1.9 * dt);
      b.vx *= drag; b.vy *= drag; b.w *= drag;
    }
    for (let k = 0; k < 2; k++) bodies.forEach((b, i) => {
      if (b.x < b.r) hit(b, 1, 0, b.r - b.x);
      if (b.x > W - b.r) hit(b, -1, 0, b.x - W + b.r);
      if (b.y < b.r) hit(b, 0, 1, b.r - b.y);
      const floor = FESTIVE ? H * 0.95 : H; // stickers rest on the snow
      if (b.y > floor - b.r) hit(b, 0, -1, b.y - floor + b.r);
      for (let j = i + 1; j < bodies.length; j++) {
        const o = bodies[j], dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 0.01, R = (b.r + o.r) * 0.94;
        if (d < R) hit(b, dx / d, dy / d, R - d, o);
      }
    });
  }
  function draw() {
    for (const b of bodies) b.el.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px,${(b.y - b.r).toFixed(1)}px,0) rotate(${b.a.toFixed(3)}rad)`;
  }
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    step(dt / 2); step(dt / 2);
    draw();
    raf = field.clientWidth && (held || bodies.some((b) => Math.hypot(b.vx, b.vy) > 3 || Math.abs(b.w) > 0.03)) ? requestAnimationFrame(frame) : 0;
  }
  function wake() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function layout() {
    const w = field.clientWidth, h = field.clientHeight;
    if (!w || (w === W && h === H)) return;
    const narrow = w < 700, first = !bodies.length || narrow !== W < 700;
    if (first) {
      W = w; H = h; held = null; bodies = [];
      field.replaceChildren();
      const all = [...STICKER_ITEMS, ...EMOJI_ITEMS, ...FESTIVE_ITEMS], pick = FESTIVE ? FESTIVE_PICK : PICK, size = narrow ? 29 : Math.max(38, Math.min(56, w / 25));
      // On a phone the buttons can sit side by side, so keep the lower stickers clear of them.
      const row = document.querySelector(".tf-desk-alt").getBoundingClientRect(), clear = narrow ? row.bottom - field.getBoundingClientRect().top + 10 : 0;
      (narrow ? NARROW : WIDE).forEach(([x, y], i) => {
        const r = size * (0.92 + (i % 3) * 0.1);
        add(all.find((s) => s.id === pick[i]), x * W, narrow && y > 0.5 ? Math.max(y * H, clear + r) : y * H, r, i);
      });
    } else {
      for (const b of bodies) { b.x *= w / W; b.y *= h / H; }
      W = w; H = h;
    }
    step(0);
    draw();
  }
  new ResizeObserver(layout).observe(field);
  layout();
  initFestive();

  // Try it from the first screen: the name goes straight into the word maker.
  document.getElementById("try-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const typed = document.getElementById("try-input").value.trim(), word = document.getElementById("word-input");
    if (typed) { word.value = typed; word.dispatchEvent(new Event("input", { bubbles: true })); }
    document.getElementById("try-input").blur();
    document.getElementById("try-link").click();
  });
}
