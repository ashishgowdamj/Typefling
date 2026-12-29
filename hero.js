/** Home page: the headline character and the pile you can grab, throw and drop. */
import { HERO_CAST } from "./art.js";

const GRAVITY = 1900;

export function initHero({ sound }) {
  const hero = document.getElementById("view-home");
  const field = document.getElementById("hero-field");
  const face = document.getElementById("hero-face");
  const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
  let bodies = [];
  let W = 0, H = 0, raf = 0, last = 0, quiet = 0, calm = 0, grabbed = null, castAt = 0, visible = false, built = false;

  const reduced = () => reducedQuery.matches || document.documentElement.classList.contains("reduced-motion");

  function measure() {
    W = field.clientWidth;
    H = field.clientHeight;
  }

  function add(art, x, y, r, vx = 0, vy = 0, a = 0) {
    const el = document.createElement("div");
    el.className = "tf-piece";
    el.style.width = el.style.height = `${r * 2}px`;
    el.innerHTML = art;
    field.appendChild(el);
    const b = { el, x, y, r, vx, vy, a, w: (Math.random() - 0.5) * 4, m: r * r };
    el.addEventListener("pointerdown", (e) => {
      if (reduced()) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      grabbed = { b, x: e.clientX, y: e.clientY, dx: e.clientX - b.x, dy: e.clientY - b.y };
      sound.playGrab();
      wake();
    });
    el.addEventListener("pointermove", (e) => {
      if (grabbed?.b === b) { grabbed.x = e.clientX; grabbed.y = e.clientY; }
    });
    const drop = () => {
      if (grabbed?.b !== b) return;
      grabbed = null;
      sound.playRelease(Math.hypot(b.vx, b.vy));
    };
    el.addEventListener("pointerup", drop);
    el.addEventListener("pointercancel", drop);
    bodies.push(b);
    return b;
  }

  function hit(b, nx, ny, depth, o) {
    // n points from the obstacle (or o) towards b.
    const mb = 1 / b.m, mo = o ? 1 / o.m : 0, sum = mb + mo;
    const push = Math.max(0, depth - 0.3) * 0.5;
    b.x += nx * push * (mb / sum); b.y += ny * push * (mb / sum);
    if (o) { o.x -= nx * push * (mo / sum); o.y -= ny * push * (mo / sum); }
    const tx = -ny, ty = nx;
    const rvx = b.vx - (o ? o.vx : 0), rvy = b.vy - (o ? o.vy : 0);
    const vn = rvx * nx + rvy * ny;
    if (vn >= 0) return;
    const jn = (-(1 + (vn < -140 ? 0.34 : 0)) * vn) / sum;
    const vt = rvx * tx + rvy * ty - b.w * b.r - (o ? o.w * o.r : 0);
    const jt = Math.max(-jn * 0.45, Math.min(jn * 0.45, -vt / (sum * 3)));
    b.vx += (nx * jn + tx * jt) * mb; b.vy += (ny * jn + ty * jt) * mb;
    b.w -= (2 * jt * mb) / b.r;
    if (o) {
      o.vx -= (nx * jn + tx * jt) * mo; o.vy -= (ny * jn + ty * jt) * mo;
      o.w -= (2 * jt * mo) / o.r;
    }
  }

  function step(dt) {
    for (const b of bodies) {
      if (grabbed?.b === b) {
        b.vx = Math.max(-2600, Math.min(2600, (grabbed.x - grabbed.dx - b.x) * 22));
        b.vy = Math.max(-2600, Math.min(2600, (grabbed.y - grabbed.dy - b.y) * 22));
        b.w *= 0.9;
      } else b.vy += GRAVITY * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
      // Weighted feet: letters roll back towards upright.
      b.w -= Math.sin(b.a) * 16 * dt;
      // Once the pile has had time to land, ease it to a full stop.
      const drag = calm > 5 && Math.hypot(b.vx, b.vy) < 90 ? 0.9 : 0.999;
      b.vx *= drag; b.vy *= drag; b.w *= drag < 0.95 ? 0.85 : 0.985;
    }
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (b.y + b.r > H) hit(b, 0, -1, b.y + b.r - H);
        if (b.x < b.r) hit(b, 1, 0, b.r - b.x);
        if (b.x > W - b.r) hit(b, -1, 0, b.x - W + b.r);
        for (let j = i + 1; j < bodies.length; j++) {
          const o = bodies[j], dx = b.x - o.x, dy = b.y - o.y, R = b.r + o.r;
          if (Math.abs(dx) > R || Math.abs(dy) > R) continue;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d < R) hit(b, dx / d, dy / d, R - d, o);
        }
      }
    }
  }

  function draw() {
    for (const b of bodies) b.el.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px,${(b.y - b.r).toFixed(1)}px,0) rotate(${b.a.toFixed(3)}rad)`;
  }

  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    for (let i = 0; i < 3; i++) step(dt / 3);
    draw();
    const moving = grabbed || bodies.some((b) => Math.hypot(b.vx, b.vy) > 14 || Math.abs(b.w) > 0.2);
    quiet = moving ? 0 : quiet + 1;
    calm = grabbed ? 0 : calm + dt;
    raf = quiet < 40 && visible ? requestAnimationFrame(frame) : 0;
  }
  function wake() {
    quiet = calm = 0;
    if (raf || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function settle() {
    for (let i = 0; i < 900; i++) step(1 / 120);
    bodies.forEach((b) => { b.vx = b.vy = b.w = 0; });
    draw();
  }

  function build() {
    field.replaceChildren();
    bodies = [];
    measure();
    const size = W < 640 ? 23 : 31;
    const count = Math.max(16, Math.min(46, Math.round(W / (size * 0.86))));
    for (let i = 0; i < count; i++) {
      const r = size * (0.84 + ((i * 7) % 5) * 0.08);
      add(HERO_CAST[(i + 1) % HERO_CAST.length], r + ((i * 0.618) % 1) * (W - r * 2), -r - i * 34, r, (Math.random() - 0.5) * 200, 0, (Math.random() - 0.5) * 1.2);
    }
    built = true;
    if (reduced()) settle(); else wake();
  }

  function swapFace(next = true) {
    if (next) castAt = (castAt + 1) % HERO_CAST.length;
    face.innerHTML = HERO_CAST[castAt];
    if (!reduced()) face.firstElementChild.animate(
      [{ transform: "translateY(12%) scale(.6)", opacity: 0 }, { transform: "translateY(-4%) scale(1.08)", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 1 }],
      { duration: 300, easing: "cubic-bezier(.23,1,.32,1)" });
  }
  face.addEventListener("click", () => {
    if (!reduced() && bodies.length < 48) {
      const f = field.getBoundingClientRect(), p = face.getBoundingClientRect();
      const b = add(HERO_CAST[castAt], p.left - f.left + p.width / 2, p.top - f.top + p.height / 2, p.width / 2, (Math.random() - 0.5) * 900, -720);
      b.w = (Math.random() - 0.5) * 14;
      sound.playRelease(700);
      wake();
    }
    swapFace();
  });
  setInterval(() => { if (visible && !document.hidden && !reduced() && !face.matches(":hover,:focus-visible")) swapFace(); }, 4000);
  swapFace(false);

  // Eyes follow the pointer.
  hero.addEventListener("pointermove", (e) => {
    const dx = (e.clientX / innerWidth - 0.5) * 2, dy = (e.clientY / innerHeight - 0.5) * 2;
    hero.style.setProperty("--look-x", `${(dx * 4).toFixed(1)}px`);
    hero.style.setProperty("--look-y", `${(dy * 4).toFixed(1)}px`);
  });

  let resizeTimer;
  new ResizeObserver(() => {
    if (!visible || !built || (field.clientWidth === W && field.clientHeight === H)) return;
    const wide = Math.abs(field.clientWidth - W) > 160;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (wide) build(); else { measure(); if (reduced()) settle(); else wake(); } }, 120);
  }).observe(field);

  return {
    show() { visible = true; if (!built) build(); else { measure(); wake(); } },
    hide() { visible = false; cancelAnimationFrame(raf); raf = 0; },
  };
}
