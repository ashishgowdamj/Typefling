/**
 * Holiday dressing for the home page: snow, fairy lights and seasonal stickers.
 * Runs from 1 December to 6 January, then takes itself down.
 * Add ?festive=on or ?festive=off to the address to preview either look.
 */
const forced = new URLSearchParams(location.search).get("festive");
const today = new Date(), month = today.getMonth();
export const FESTIVE = forced === "on" || (forced !== "off" && (month === 11 || (month === 0 && today.getDate() <= 6)));

const INK = "#1b1a1c";
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">${body}</svg>`;
const eyes = (y, a = 26, b = 38, r = 2.6) => `<circle cx="${a}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${b}" cy="${y}" r="${r}" fill="${INK}"/>`;
const grin = (y, w = 5) => `<path d="M${32 - w} ${y}q${w} ${w} ${w * 2} 0" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
const HAT = '<path d="M13 23C16 8 32 0 45 7c6 3 9 8 10 14l-8-3 3 8z" fill="#f0412e"/><circle cx="55" cy="23" r="5" fill="#fff"/><rect x="9" y="19" width="43" height="10" rx="5" fill="#fff"/>';

export const FESTIVE_ITEMS = [
  { id: "x-tree", svg: svg(`<path d="M27 50h10v11H27z" fill="#8a5a34"/><path d="M32 6l13 17h-6l11 14h-7l11 15H10l11-15h-7l11-14h-6z" fill="#17a566" stroke="#17a566" stroke-width="3" stroke-linejoin="round"/><path d="M32 1l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900L32 14.400l-5.300 2.800 1.100-5.900-4.300-4.100 5.900-.8z" fill="#ffcf42"/><circle cx="25" cy="29" r="2.600" fill="#f0412e"/><circle cx="41" cy="46" r="2.600" fill="#ffcf42"/><circle cx="21" cy="47" r="2.600" fill="#5fd0e6"/>${eyes(36, 28, 37, 2.2)}${grin(40, 3.5)}`) },
  { id: "x-snowman", svg: svg(`<circle cx="32" cy="45" r="18" fill="#fff"/><circle cx="32" cy="24" r="13" fill="#fff"/><path d="M21 33q11 7 22 0l1 5q-12 6-24 0z" fill="#f0412e"/><path d="M39 36l6 12-6 2-4-13z" fill="#d6332a"/><rect x="18" y="11" width="28" height="4.500" rx="2.200" fill="${INK}"/><rect x="23" y="1" width="18" height="12" rx="2" fill="${INK}"/><path d="M23 8h18v3H23z" fill="#f0412e"/>${eyes(22, 27, 37, 2.2)}<path d="M31 25l12 2.500-12 2z" fill="#ff8a2b"/><circle cx="29" cy="48" r="2" fill="${INK}"/><circle cx="29" cy="55" r="2" fill="${INK}"/>`) },
  { id: "x-gift", svg: svg(`<path d="M32 18C20 16 15 11 18 6s12 0 14 12c2-12 11-17 14-12s-2 10-14 12z" stroke="#ffcf42" stroke-width="5" stroke-linejoin="round"/><rect x="9" y="26" width="46" height="34" rx="4" fill="#f0412e"/><rect x="5" y="17" width="54" height="13" rx="4" fill="#ff6a4d"/><path d="M27.500 17h9v43h-9z" fill="#ffcf42"/>${eyes(42, 19, 45)}<path d="M27 48q5 5 10 0" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/>`) },
  { id: "x-santa", svg: svg(`<g transform="translate(6 13) scale(.8)"><circle cx="32" cy="32" r="27" fill="#ffcf42"/>${eyes(30, 23, 41, 3.2)}<path d="M20 38c4 11 20 11 24 0z" fill="${INK}"/></g>${HAT}`) },
  { id: "x-cool", svg: svg(`<g transform="translate(6 13) scale(.8)"><circle cx="32" cy="32" r="27" fill="#ffb020"/><path d="M9 24h46v4c0 8-4 11-9 11s-10-3-11-10h-6c-1 7-6 10-11 10s-9-3-9-11z" fill="${INK}"/><path d="M24 47q9 5 17-1" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>${HAT}`) },
  { id: "x-deer", svg: svg(`<path d="M20 20C12 18 9 12 10 4M13 13L5 11M44 20c8-2 11-8 10-16M51 13l8-2" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/><ellipse cx="12" cy="29" rx="8" ry="5" fill="#a86d3f" transform="rotate(18 12 29)"/><ellipse cx="52" cy="29" rx="8" ry="5" fill="#a86d3f" transform="rotate(-18 52 29)"/><path d="M32 16c13 0 18 9 17 20-1 14-7 25-17 25S16 50 15 36c-1-11 4-20 17-20z" fill="#c4834d"/><ellipse cx="32" cy="48" rx="12" ry="11" fill="#e8bd8d"/>${eyes(33, 24, 40, 3)}<circle cx="32" cy="43" r="6" fill="#f0412e"/><circle cx="30" cy="41" r="1.700" fill="#fff"/><path d="M28 53q4 3 8 0" stroke="${INK}" stroke-width="2.400" stroke-linecap="round"/>`) },
  { id: "x-bauble", svg: svg(`<path d="M32 9V5a4 4 0 118 0" stroke="#c9a13a" stroke-width="2.600" stroke-linecap="round"/><rect x="25" y="8" width="14" height="8" rx="2" fill="#ffcf42"/><circle cx="32" cy="38" r="24" fill="#2f6bff"/><path d="M9 33l8 7 8-7 7 7 8-7 8 7 7-7q2 8-1 14l-6-6-8 7-8-7-7 7-8-7-7 7q-3-9-1-14z" fill="#9cc0ff"/><circle cx="23" cy="26" r="4" fill="#fff" opacity=".75"/>`) },
  { id: "x-cane", svg: svg('<path d="M22 58V22a12 12 0 0124 0v4" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M22 58V22a12 12 0 0124 0v4" stroke="#f0412e" stroke-width="12" stroke-dasharray="7 8"/>') },
  { id: "x-ginger", svg: svg(`<path d="M32 27v18M14 32h36M32 43L20 57M32 43l12 14" stroke="#b8733a" stroke-width="13" stroke-linecap="round"/><circle cx="32" cy="17" r="14" fill="#b8733a"/><path d="M11 28v8M53 28v8M16 53l7 6M48 53l-7 6" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>${eyes(15, 27, 37, 2.2)}<path d="M26 20q6 6 12 0" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><circle cx="32" cy="33" r="2.400" fill="#f0412e"/><circle cx="32" cy="41" r="2.400" fill="#17a566"/>`) },
  { id: "x-bell", svg: svg(`<circle cx="32" cy="54" r="6" fill="#d98a00"/><path d="M32 8c13 0 17 10 17 22 0 9 3 13 7 18H8c4-5 7-9 7-18C15 18 19 8 32 8z" fill="#ffb020"/><circle cx="32" cy="7" r="4" stroke="#d98a00" stroke-width="3"/>${eyes(30)}${grin(36)}`) },
  { id: "x-flake", svg: svg('<g stroke="#7fd4f5" stroke-width="4.500" stroke-linecap="round">' + [0, 60, 120, 180, 240, 300].map((a) => `<path d="M32 32V6M32 15l-7-6M32 15l7-6" transform="rotate(${a} 32 32)"/>`).join("") + "</g>") },
];
export const FESTIVE_PICK = ["x-flake", "x-bauble", "x-santa", "heart", "x-cool", "x-cane", "em-wow", "x-deer", "x-gift", "x-snowman", "x-tree", "em-rocket", "x-bell", "x-ginger"];

const BULBS = ["#ff5a4a", "#ffcf42", "#35d07f", "#5fb8ff", "#ff9a3d"];

export function initFestive() {
  if (!FESTIVE) return;
  const desk = document.querySelector(".tf-desk"), field = document.getElementById("desk-field");
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  document.documentElement.dataset.festive = "";
  document.querySelector(".tf-desk-line").textContent = "Fling the letters. Throw the snowman. Then put it on your own site with one tag.";
  field.insertAdjacentHTML("beforebegin", '<svg class="tf-lights" aria-hidden="true"></svg>');
  field.insertAdjacentHTML("afterend", '<canvas class="tf-snow" aria-hidden="true"></canvas>');
  desk.insertAdjacentHTML("beforeend", '<button type="button" class="tf-snow-stop"></button>');
  const lights = desk.querySelector(".tf-lights"), canvas = desk.querySelector(".tf-snow"), stop = desk.querySelector(".tf-snow-stop");
  const ctx = canvas.getContext("2d"), GAP = 10;
  let W = 0, H = 0, flakes = [], puffs = [], ground = [], base = [], raf = 0, last = 0, seen = true, wind = 0, color = "#fff";
  let on = !quiet.matches;
  try { if (sessionStorage.getItem("typefling-snow") === "off") on = false; } catch {}

  const flake = (top) => { const z = Math.random() ** 1.6; return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: 1.2 + z * 3.6, v: 26 + z * 62, s: Math.random() * 6.3, o: 0.45 + z * 0.55 }; };
  const floor = (x) => { const i = Math.max(0, Math.min(ground.length - 2, x / GAP)), n = Math.floor(i); return ground[n] + (ground[n + 1] - ground[n]) * (i - n); };

  /** Snow piles where it lands, then slumps so no spike survives. */
  function land(x, amount) {
    const n = Math.round(x / GAP);
    for (let i = -3; i <= 3; i++) if (ground[n + i] !== undefined) ground[n + i] = Math.min(base[n + i] + H * 0.06, ground[n + i] + amount * (1 - Math.abs(i) / 4));
  }
  function step(dt, now) {
    wind *= Math.exp(-1.4 * dt);
    flakes.forEach((f, i) => {
      f.y += f.v * dt;
      f.x += (Math.sin(now / 1400 + f.s) * 14 + wind * (f.r / 4)) * dt;
      if (f.x < -10) f.x = W + 8; else if (f.x > W + 10) f.x = -8;
      if (f.y > H - floor(f.x)) { land(f.x, f.r * 0.09); flakes[i] = flake(true); }
    });
    puffs = puffs.filter((p) => (p.t -= dt) > 0 && p.y < H - floor(p.x) + 4);
    for (const p of puffs) { p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    for (const f of flakes) { ctx.globalAlpha = f.o; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (const p of puffs) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * Math.min(1, p.t * 3), 0, 7); ctx.fill(); }
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - ground[0]);
    for (let i = 1; i < ground.length; i++) { const x = i * GAP; ctx.quadraticCurveTo(x - GAP, H - ground[i - 1], x - GAP / 2, H - (ground[i - 1] + ground[i]) / 2); }
    ctx.lineTo(W, H - ground[ground.length - 1]);
    ctx.lineTo(W, H);
    ctx.fill();
  }
  function frame(now) {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    step(dt, now);
    draw();
    raf = seen && (on || puffs.length) ? requestAnimationFrame(frame) : 0;
  }
  const wake = () => { if (!raf && seen && W && (on || puffs.length)) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  function string() {
    const top = document.querySelector(".site-header").offsetHeight - 4, count = Math.max(2, Math.round(W / 300)), span = W / count, dip = W < 700 ? 20 : 34;
    let wire = `M0 ${top}`, bulbs = "";
    for (let s = 0; s < count; s++) {
      wire += `Q${(s + 0.5) * span} ${top + dip * 2} ${(s + 1) * span} ${top}`;
      const each = Math.max(3, Math.round(span / 58));
      for (let b = 0; b < each; b++) {
        const t = (b + 0.5) / each, x = (s + t) * span, y = top + 4 * dip * t * (1 - t), n = s * each + b;
        bulbs += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t - 0.5) * -22).toFixed(0)})" style="--b:${BULBS[n % 5]};animation-delay:${-(n % 5) * 0.5}s"><circle cy="13" r="15" fill="var(--b)" opacity=".18"/><path d="M0 3c5 3 6 8 5 12-1 4-3 6-5 8-2-2-4-4-5-8-1-4 0-9 5-12z" fill="var(--b)"/><rect x="-3" y="-1.500" width="6" height="6" rx="1.500" fill="var(--wire)"/></g>`;
      }
    }
    lights.setAttribute("viewBox", `0 0 ${W} ${H}`);
    lights.innerHTML = `<path d="${wire}" fill="none" stroke="var(--wire)" stroke-width="2"/>${bulbs}`;
  }
  function layout() {
    const w = desk.clientWidth, h = desk.clientHeight;
    if (!w || (w === W && h === H)) return;
    W = w; H = h;
    const scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * scale; canvas.height = H * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    base = Array.from({ length: Math.ceil(W / GAP) + 2 }, (_, i) => { const x = i * GAP; return H * 0.035 + (Math.sin(x / 170 + 1) + Math.sin(x / 71 + 4) * 0.35 + 1.3) * H * 0.014; });
    ground = [...base];
    flakes = Array.from({ length: Math.round(Math.min(170, 40 + W / 10)) }, () => flake(false));
    string();
    draw();
    wake();
  }
  function label() {
    stop.textContent = on ? "Stop the snow" : "Let it snow";
    desk.classList.toggle("is-still", !on);
  }
  stop.addEventListener("click", () => {
    on = !on;
    try { sessionStorage.setItem("typefling-snow", on ? "on" : "off"); } catch {}
    label();
    wake();
  });
  // Moving the pointer stirs the air; clicking an empty spot throws up a puff of snow.
  let px = null;
  desk.addEventListener("pointermove", (e) => { if (px !== null) wind = Math.max(-420, Math.min(420, wind + (e.clientX - px) * 0.9)); px = e.clientX; }, { passive: true });
  desk.addEventListener("pointerleave", () => { px = null; });
  field.addEventListener("pointerdown", (e) => {
    if (e.target !== field || quiet.matches) return;
    const box = desk.getBoundingClientRect();
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 260; puffs.push({ x: e.clientX - box.left, y: e.clientY - box.top, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, r: 2 + Math.random() * 5, t: 0.5 + Math.random() * 0.6 }); }
    wake();
  });
  const tint = () => { color = getComputedStyle(desk).getPropertyValue("--snow").trim() || "#fff"; if (W) draw(); };
  new MutationObserver(tint).observe(document.documentElement, { attributeFilter: ["data-ui-mode"] });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(desk);
  new ResizeObserver(layout).observe(desk);
  document.fonts?.ready.then(() => W && string());
  label();
  tint();
  layout();
}
