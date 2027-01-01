/*! Typefling controls: twelve controls where a letter does the work. No dependencies. Free to use.
 *  Size any of them with font-size. Labels are attributes. Change the typeface with --fling-font.
 */
(() => {
  if (customElements.get("fling-switch")) return;
  const INK = "#181617", ORANGE = "#ff5a26", SUN = "#ffc53d", BLUE = "#2f6bff", GREEN = "#17a968", RED = "#e5342b", TRACK = "#dfddd6";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, f = (n) => n.toFixed(2);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const live = new Set();

  // Every letter shares these eyes. They blink, look at the pointer, smile and sleep.
  const eye = (x, y, r = 11) => `<g transform="translate(${x} ${y}) scale(${r / 11})"><g class="lid"><circle r="11" fill="#fffaf2"/><circle class="pu" r="5.6" fill="${INK}"/></g><path class="arc" d="M-8 3Q0 -11 8 3"/></g>`;
  const eyes = (x, y, gap = 13, r) => `<g class="eyes">${eye(x - gap, y, r)}${eye(x + gap, y, r)}</g>`;
  const CSS = `:host{display:inline-block;position:relative;font:650 20px/1.2 var(--fling-font,system-ui,sans-serif);letter-spacing:-.02em;vertical-align:middle;-webkit-tap-highlight-color:transparent}
:host([hidden]){display:none}:host([disabled]){opacity:.45;pointer-events:none}*{box-sizing:border-box;margin:0}
button{font:inherit;letter-spacing:inherit;color:inherit;border:0;padding:0;background:none;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation}
:focus-visible{outline:3px solid ${BLUE};outline-offset:4px}svg{display:block;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round}
.pill{color:${INK};display:inline-flex;align-items:center;justify-content:center;gap:.6em;height:3.6em;padding:0 1.7em;border-radius:1.8em;transition:background-color .3s,color .3s}
.w{display:inline-block;white-space:pre}.w i{display:inline-block;font-style:normal}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.pu{transform:translate(var(--lx,0px),var(--ly,0px))}.eyes>g{translate:calc(var(--lx,0px)*.45) calc(var(--ly,0px)*.45)}.lid{scale:var(--wide,1);animation:blink 4.6s var(--wait,0s) infinite}.arc{stroke:${INK};stroke-width:5;visibility:hidden}
.joy .lid,.nap .lid{visibility:hidden}.joy .arc,.nap .arc{visibility:visible}.nap .arc{transform:scaleY(-.7)}.nap.peek .eyes>g:first-child .lid{visibility:visible}.nap.peek .eyes>g:first-child .arc{visibility:hidden}
@keyframes blink{0%,95%,100%{transform:scaleY(1)}97.5%{transform:scaleY(.08)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;

  const mk = (v, k, c) => ({ v, t: v, d: 0, k, c });
  const blend = (a, b, k) => { const n = (h, i) => parseInt(h.slice(i, i + 2), 16); k = clamp(k); return `rgb(${[1, 3, 5].map((i) => Math.round(mix(n(a, i), n(b, i), k))).join()})`; };

  // One clock moves every control, and stops when nothing is moving.
  const P = { x: -1e4, y: -1e4, vx: 0, t: 0, moved: false };
  let raf = 0, last = 0;
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function tick(now) {
    const dt = clamp((now - last) / 1000, 0.001, 0.05), all = [...live]; last = now; raf = 0;
    if (P.moved) { P.moved = false; for (const el of all) if (el.seen) el.sense(now); P.vx = 0; }
    let busy = false; for (const el of all) if (el.awake) busy = el.frame(now, dt) || busy;
    if (busy && !raf) raf = requestAnimationFrame(tick);
  }
  const move = (e) => { P.vx += clamp(e.clientX - P.x, -80, 80); P.x = e.clientX; P.y = e.clientY; P.moved = true; wake(); };
  const gone = () => { P.x = P.y = -1e4; P.vx = 0; P.moved = true; wake(); };
  addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", move, { passive: true });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, (e) => { for (const el of live) if (el.held) { el.held = false; el.B.p.t = 0; el.go(); } if (e.pointerType !== "mouse") gone(); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", gone);
  for (const n of ["scroll", "resize"]) addEventListener(n, () => { for (const el of live) el.m = null; if (P.x > -9e3) { P.moved = true; wake(); } }, { passive: true, capture: true });
  const sight = new IntersectionObserver((list) => { for (const e of list) { e.target.seen = e.isIntersecting; if (e.isIntersecting) { P.moved = true; e.target.go(); } } }, { rootMargin: "60px" });

  class Letter extends HTMLElement {
    static formAssociated = true;
    connectedCallback() {
      if (!this.shadowRoot) {
        this.form = this.attachInternals(); this.S = []; this.Q = {}; this.attachShadow({ mode: "open", delegatesFocus: true });
        // Body: x and y lean, r tilt, p press, n nearness, ex and ey gaze, px the pointer as the letters feel it.
        this.B = { x: mk(0, 190, 17), y: mk(0, 190, 17), r: mk(0, 170, 13), p: mk(0, 620, 19), n: mk(0, 150, 19), ex: mk(0, 260, 25), ey: mk(0, 260, 25), px: mk(0, 380, 34) };
        this.shadowRoot.innerHTML = `<style>${CSS}${this.css || ""}</style>${this.view()}`; this.bod = this.shadowRoot.children[1];
        this.style.setProperty("--wait", `${-(live.size * 1.37) % 4.6}s`);
        this.addEventListener("pointerdown", (e) => { if (e.button) return; this.held = true; this.B.p.t = 1; this.B.p.d += 9; this.go(); });
        this.addEventListener("click", (e) => { if (!e.detail) { this.B.p.d += 20; this.go(); } }, true);
        this.setup?.(); this.draw?.(0);
      }
      live.add(this); sight.observe(this);
    }
    disconnectedCallback() { live.delete(this); sight.unobserve(this); clearTimeout(this.timer); }
    $(q) { return this.Q[q] ||= this.shadowRoot.querySelector(q); }
    at(name, fallback) { return this.getAttribute(name) ?? fallback; }
    spring(v, k = 420, c = 22) { const s = mk(v, k, c); this.S.push(s); return s; }
    go() { this.awake = true; wake(); }
    kick(x, y, r = 0) { this.B.x.d += x; this.B.y.d += y; this.B.r.d += r; this.go(); }
    measure(now) {
      if (this.m && now - this.m.at < 400) return this.m;
      const b = this.getBoundingClientRect(), g = this.$(".face")?.getBoundingClientRect(), w = this.$(".w"), sx = this.B.x.v, sy = this.B.y.v;
      return this.m = { at: now, x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width / 2, h: b.height / 2, fx: g ? g.left + g.width / 2 - sx : 0, fy: g ? g.top + g.height / 2 - sy : 0, l: w ? [...w.children].filter((e) => e.localName === "i").map((e) => { const q = e.getBoundingClientRect(); return [e, q.left + q.width / 2 - sx, q.height || 1]; }) : [] };
    }
    // Feel the pointer: lean towards it, look at it, and lift the letters under it.
    sense(now) {
      const m = this.measure(now), B = this.B, dx = P.x - m.x, dy = P.y - m.y, out = Math.hypot(Math.max(0, Math.abs(dx) - m.w), Math.max(0, Math.abs(dy) - m.h)), n = clamp(1 - out / 120), away = P.x < -9e3, calm = still.matches;
      if (B.n.t < 0.01 && B.n.v < 0.05) { B.px.v = P.x; B.px.d = 0; } if (!away) B.px.t = P.x;
      B.n.t = n; const u = clamp(dx / (m.w + 60), -1, 1) * n, v = clamp(dy / (m.h + 60), -1, 1) * n;
      B.x.t = calm ? 0 : u * 9; B.y.t = calm ? 0 : v * 8; B.r.t = calm ? 0 : u * -v * 5 + u * 2.4;
      if (!this.stare) { const x = P.x - m.fx, y = P.y - m.fy, d = Math.hypot(x, y) || 1, k = away ? 0 : 4.8 * Math.min(1, d / 80); B.ex.t = x / d * k; B.ey.t = y / d * k; }
      this.$(".face")?.classList.toggle("peek", n > 0.55); if (!out && !calm) this.brush?.(P.vx); this.go();
    }
    run(list, dt) {
      let busy = false;
      for (const s of list) {
        if (still.matches || this.seen === false) { s.v = s.t; s.d = 0; continue; }
        for (let n = Math.ceil(dt * 240), h = dt / n; n-- > 0;) { s.d += ((s.t - s.v) * s.k - s.d * s.c) * h; s.v += s.d * h; }
        if (Math.abs(s.t - s.v) > 0.002 || Math.abs(s.d) > 0.02) busy = true; else { s.v = s.t; s.d = 0; }
      }
      return busy;
    }
    frame(now, dt) {
      const B = this.B, body = this.run(Object.values(B), dt), own = this.run(this.S, dt), alive = this.alive && this.seen && !still.matches;
      const p = B.p.v, n = B.n.v, g = this.$(".face");
      this.bod.style.transform = body ? `translate(${f(B.x.v)}px,${f(B.y.v)}px) rotate(${f(B.r.v)}deg) scale(${(1 + n * 0.03 + p * 0.045).toFixed(4)},${(1 + n * 0.03 - p * 0.1).toFixed(4)})` : B.n.v ? this.bod.style.transform : "";
      if (g) { g.style.setProperty("--lx", `${f(B.ex.v)}px`); g.style.setProperty("--ly", `${f(B.ey.v)}px`); g.style.setProperty("--wide", f(1 + n * 0.12 + p * 0.1)); }
      if (this.m && !still.matches) for (const [e, x, h] of this.m.l) { const q = (x - B.px.v) / (h * 0.75), k = n * Math.exp(-q * q); e.style.translate = k > 0.01 ? `0 ${f(k * -0.2)}em` : ""; }
      this.draw?.(still.matches ? 0 : now / 1000);
      return this.awake = this.isConnected && (body || own || !!alive);
    }
    mood(m, ms) { const s = this.$(".face"); s.classList.remove("joy", "nap"); if (m) s.classList.add(m); clearTimeout(this.moodTimer); if (ms) this.moodTimer = setTimeout(() => this.mood(this.rest || ""), ms); }
    fire(name = "change", detail) { this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail })); }
    say(text) { this.$(".sr").textContent = text; }
    // Letters that leave the button change to the page's own text colour, so they show on light and dark.
    leave(c, a, b, time) { const color = getComputedStyle(this).color; c.animate([{ offset: a }, { color, offset: b }, { color }], { ...time, fill: "forwards" }); }
    word(box, text, from) { // swap the label, letter by letter
      this.m = null; box.innerHTML = [...text].map((c) => `<i>${esc(c)}</i>`).join("");
      if (from && !still.matches) [...box.children].forEach((e, i) => e.animate([{ transform: from, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, delay: i * 32, easing: "cubic-bezier(.3,1.7,.5,1)", fill: "backwards" }));
    }
  }
  /* O: drag it, throw it or press it. It rolls across. */
  class Switch extends Letter {
    css = `button{display:block;width:6.4em;height:3.6em;border-radius:1.8em;background:${TRACK};touch-action:pan-y;position:relative}svg{position:absolute;left:.3em;top:.3em;width:3em;height:3em}svg{filter:drop-shadow(0 .1em 0 rgb(0 0 0/.16))}`;
    view() { return `<button role="switch" aria-label="${esc(this.at("label", "Switch"))}"><svg class="face" viewBox="0 0 100 100"><g class="ring"><circle cx="50" cy="50" r="34" stroke="#fffaf2" stroke-width="29"/>${eyes(50, 25, 14, 13)}</g></svg></button>`; }
    setup() {
      const b = this.$("button"), on = this.hasAttribute("checked"); this.x = this.spring(on ? 1 : 0, 300, 21); this.set(on, true); let h = null;
      const size = () => b.offsetWidth - b.offsetHeight;
      b.addEventListener("pointerdown", (e) => { if (!e.button) h = { x: e.clientX, v: this.x.v, last: e.clientX, t: e.timeStamp, s: 0 }; });
      b.addEventListener("pointermove", (e) => {
        if (!h) return; if (!h.live && Math.abs(e.clientX - h.x) > 4) { h.live = true; b.setPointerCapture(e.pointerId); this.x.k = 1500; this.x.c = 74; }
        if (!h.live) return; const dt = Math.max(1, e.timeStamp - h.t); h.s = mix(h.s, (e.clientX - h.last) / dt, 0.6); h.last = e.clientX; h.t = e.timeStamp;
        this.x.t = clamp(h.v + (e.clientX - h.x) / size(), -0.06, 1.06); this.go();
      });
      const up = () => { this.x.k = 300; this.x.c = 21; if (h?.live) { this.skip = true; setTimeout(() => { this.skip = false; }); this.x.d = h.s * 1000 / size(); this.pick(this.x.t + h.s * 140 / size() > 0.5); } h = null; };
      b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
      b.addEventListener("click", (e) => { if (this.skip) return e.stopPropagation(); this.pick(!this.checked); });
    }
    get checked() { return this.on; } set checked(v) { this.set(!!v); }
    pick(v) { const was = this.on; this.set(v); if (was !== v) this.fire(); }
    set(v, first) { this.on = v; this.x.t = v ? 1 : 0; this.$("button").setAttribute("aria-checked", v); this.form.setFormValue(v ? this.at("value", "on") : null); this.rest = v ? "" : "nap"; this.mood(v && !first ? "joy" : this.rest, v && !first ? 1100 : 0); if (!first) this.go(); }
    draw() { const v = this.x.v, q = Math.min(0.17, Math.abs(this.x.d) * 0.022); this.bod.style.background = blend(TRACK, GREEN, v); this.$("svg").style.transform = `translateX(${f(v * 2.8)}em) scale(${f(1 + q)},${f(1 - q)})`; this.$(".ring").setAttribute("transform", `rotate(${f(v * 360)} 50 50)`); }
  }

  /* <3: the two characters tip over and close into a heart. */
  class Like extends Letter {
    css = `.pill{background:${TRACK};padding:0 1.5em 0 1.1em}svg{width:2.5em;height:2.5em}[aria-pressed=true]{background:#ffd9cf}b{font-weight:inherit;font-variant-numeric:tabular-nums;min-width:1.2em;text-align:left;display:inline-block}.bit{position:absolute;left:1.9em;top:1.2em;color:${RED};pointer-events:none;font-weight:800}`;
    view() { return `<button class="pill" aria-label="${esc(this.at("label", "Like"))}"><svg viewBox="0 0 100 100"><g class="all"><path class="fill" d="M41 26L15 50L41 74H54A12 12 0 0 0 54 50A12 12 0 0 0 54 26Z" fill="${RED}"/><path class="a" d="M41 26L15 50L41 74"/><path class="z" d="M50 26H56A12 12 0 0 1 56 50A12 12 0 0 1 56 74H50"/></g></svg><b>0</b></button>`; }
    setup() { this.k = this.spring(0, 260, 15); this.p = this.spring(1, 500, 13); this.count = +this.at("count", 0); const b = this.$("button"); this.set(this.hasAttribute("liked"), true); b.onclick = () => { this.set(!this.liked); this.fire(); }; }
    get liked() { return this.on; } set liked(v) { this.set(!!v); }
    set(v, first) { this.on = v; this.k.t = v ? 1 : 0; if (first) this.k.v = this.k.t; else { this.p.d = v ? 9 : -5; if (v) this.burst(); } this.$("button").setAttribute("aria-pressed", v); const b = this.$("b"); b.textContent = this.count + (v ? 1 : 0); if (!first && !still.matches) b.animate([{ transform: `translateY(${v ? "" : "-"}.8em)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.3,1.7,.5,1)" }); this.go(); }
    burst() { if (still.matches) return; for (let i = 0; i < 9; i++) { const e = document.createElement("span"), a = i / 9 * 6.283 + 0.35, d = 2.6 + (i * 7 % 4) * 0.45; e.className = "bit"; e.textContent = i % 3 ? "\u2665" : i % 2 ? "3" : "<"; this.shadowRoot.append(e); e.animate([{ transform: "scale(.2)", opacity: 1 }, { transform: `translate(${f(Math.cos(a) * d)}em,${f(Math.sin(a) * d - 0.6)}em) rotate(${i * 47 % 90 - 45}deg) scale(1)`, opacity: 1, offset: 0.45, easing: "cubic-bezier(.4,0,1,.6)" }, { transform: `translate(${f(Math.cos(a) * d * 1.15)}em,${f(Math.sin(a) * d + 1.4)}em) rotate(${i * 47 % 180 - 90}deg) scale(.5)`, opacity: 0 }], { duration: 760 + i * 25, delay: 120, easing: "cubic-bezier(.1,.8,.3,1)", fill: "both" }).onfinish = () => e.remove(); } }
    draw() {
      const k = this.k.v, c = clamp(k), ink = c > 0.5 ? RED : INK;
      this.$(".all").setAttribute("transform", `translate(50 50) scale(${f(this.p.v * mix(1, 1.18, k))}) rotate(${f(-90 * k)}) translate(${f(mix(-45, -42, k))} -50)`);
      this.$(".a").setAttribute("transform", `translate(${f(mix(-9, 3, k))} 0)`); this.$(".z").setAttribute("transform", `translate(${f(mix(9, -4, k))} 0)`);
      for (const q of [".a", ".z"]) { const e = this.$(q); e.setAttribute("stroke", ink); e.setAttribute("stroke-width", f(mix(12, 14, c))); }
      this.$(".fill").style.opacity = clamp((c - 0.75) * 4);
    }
  }

  /* V: hops into the box and becomes the tick. */
  class Check extends Letter {
    css = `label{display:flex;align-items:center;gap:.7em;cursor:pointer}.box{position:relative;width:2.8em;height:2.8em;border-radius:.9em;background:${TRACK};transition:background-color .25s;flex:none}input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}.box:has(:checked){background:${GREEN}}.box:has(:focus-visible){outline:3px solid ${BLUE};outline-offset:4px}svg{position:absolute;inset:0;pointer-events:none}`;
    view() { return `<label><span class="box"><input type="checkbox"><svg class="face" viewBox="0 0 100 100"><g class="v"><path stroke-width="19"/>${eyes(0, 0, 12, 10)}</g></svg></span><slot></slot></label>`; }
    setup() { const i = this.$("input"); this.k = this.spring(0, 320, 17); this.h = this.spring(0, 420, 12); i.checked = this.hasAttribute("checked"); if (!this.textContent.trim()) i.setAttribute("aria-label", this.at("label", "Tick")); i.onchange = (e) => { e.stopPropagation(); this.set(); this.fire(); }; this.set(true); }
    get checked() { return this.$("input").checked; } set checked(v) { this.$("input").checked = !!v; this.set(); }
    set(first) { const v = this.checked; this.k.t = v ? 1 : 0; if (first) this.k.v = this.k.t; else { this.h.d = v ? -520 : -180; this.kick(0, v ? -150 : 90, v ? 70 : -50); } this.form.setFormValue(v ? this.at("value", "on") : null); this.rest = v ? "" : "nap"; this.mood(v ? "joy" : "nap", v ? 1000 : 0); this.go(); }
    draw() {
      const k = this.k.v, p = [[31, 24], [22, 56], [50, 70], [44, 76], [69, 24], [88, 12]].map((q) => q); const m = (a, b) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
      const l = m(p[0], p[1]), c = m(p[2], p[3]), r = m(p[4], p[5]), path = this.$(".v path");
      path.setAttribute("d", `M${f(l[0])} ${f(l[1])}L${f(c[0])} ${f(c[1])}L${f(r[0])} ${f(r[1])}`); path.setAttribute("stroke", k > 0.5 ? "#fffaf2" : "#8f8b81");
      this.$(".v").setAttribute("transform", `translate(0 ${f(this.h.v)})`); this.$(".eyes").setAttribute("transform", `translate(${f(mix(50, 47, k))} ${f(mix(54, 62, k))})`);
    }
  }

  /* C is the moon. Close it into an O and it is the sun. */
  class Theme extends Letter {
    css = `button{display:block;width:5.6em;height:5.6em;border-radius:50%;background:#1b2448}svg{width:100%}.star{fill:#fffaf2}.moon{stroke:${SUN};stroke-width:17}.ray{stroke:${SUN};stroke-width:7}`;
    view() { return `<button aria-label="${esc(this.at("label", "Dark mode"))}"><svg class="face" viewBox="0 0 160 160"><g class="star"><circle cx="38" cy="50" r="3"/><circle cx="126" cy="104" r="3.5"/><circle cx="112" cy="34" r="2.5"/></g><g class="rays">${Array.from({ length: 8 }, (_, i) => `<path class="ray" d="M80 34V26" transform="rotate(${i * 45} 80 80)"/>`).join("")}</g><path class="moon"/>${eyes(66, 80, 12, 10)}</svg></button>`; }
    setup() { this.alive = true; const dark = this.at("value", "light") === "dark"; this.k = this.spring(0, 170, 15); this.set(dark, true); this.$("button").onclick = () => { this.set(!this.dark); this.fire("change", { value: this.value }); }; }
    get value() { return this.dark ? "dark" : "light"; } set value(v) { this.set(v === "dark"); }
    set(dark, first) { this.dark = dark; this.k.t = dark ? 0 : 1; if (first) this.k.v = this.k.t; this.$("button").setAttribute("aria-pressed", dark); this.mood(dark ? "nap" : first ? "" : "joy", dark || first ? 0 : 1200); this.rest = dark ? "nap" : ""; this.form.setFormValue(this.value); this.go(); }
    draw(t = 0) {
      const k = this.k.v, half = mix(58, 1, clamp(k)) * Math.PI / 180, R = 30, a = mix(-28, 0, k) * Math.PI / 180, X = (t) => f(80 + R * Math.cos(t)), Y = (t) => f(80 + R * Math.sin(t));
      this.$(".moon").setAttribute("d", `M${X(a + half)} ${Y(a + half)}A${R} ${R} 0 1 1 ${X(a - half)} ${Y(a - half)}`);
      this.$(".rays").setAttribute("transform", `translate(80 80) rotate(${f(k * 90 + t * 14 % 360)}) scale(${f(mix(0.6, 1.12, k))}) translate(-80 -80)`); this.$(".rays").style.opacity = clamp(k * 1.6 - 0.5); this.bod.style.background = blend("#1b2448", "#bfe4ff", k); [...this.$(".star").children].forEach((e, i) => { e.style.opacity = clamp(1 - k * 1.5) * (0.7 + 0.3 * Math.sin(t * 2.2 + i * 2)); });
      this.$(".eyes").setAttribute("transform", `translate(${f(k * 14)} 0)`);
    }
  }

  /* C makes a copy of itself. */
  class Copy extends Letter {
    css = `.pill{background:#0f5c4a;color:#fffaf2;padding:0 1.8em 0 1.2em}svg{width:2.5em;height:2.2em}.c{stroke-width:20}`;
    view() { const c = `M70 28A29 29 0 1 0 70 72`; return `<button class="pill" aria-label="${esc(this.at("label", "Copy"))}"><svg class="face" viewBox="0 0 114 100"><path class="c two" d="${c}" stroke="${SUN}"/><g class="one"><path class="c" d="${c}" stroke="${ORANGE}"/>${eyes(38, 32, 12, 11)}</g></svg><span class="w" aria-hidden="true"></span></button><span class="sr" role="status"></span>`; }
    setup() {
      const w = this.$(".w"), label = this.at("label", "Copy"); this.k = this.spring(0, 300, 14); this.word(w, label);
      this.$("button").onclick = async () => {
        let ok = true; try { await navigator.clipboard.writeText(this.at("value", location.href)); } catch { ok = false; }
        const done = ok ? this.at("done", "Copied") : "Not copied"; this.k.t = ok ? 1 : 0; this.kick(ok ? 90 : -160, 0, ok ? 40 : 0); this.word(w, done, "translateY(.9em)"); this.say(done); if (ok) this.mood("joy", 1700); this.go(); this.fire(ok ? "copied" : "failed");
        clearTimeout(this.timer); this.timer = setTimeout(() => { this.k.t = 0; this.word(w, label, "translateY(-.9em)"); this.say(""); this.go(); }, 1800);
      };
    }
    draw() { const k = this.k.v; this.$(".two").setAttribute("transform", `translate(${f(k * 34)} ${f(-Math.sin(clamp(k) * Math.PI) * 26)}) rotate(${f(k * 12)} 50 50)`); this.$(".one").setAttribute("transform", `translate(${f(k * -5)} 0) rotate(${f(k * -7)} 50 50)`); }
  }

  /* Q is the magnifying glass. It reads along as you type. */
  class Search extends Letter {
    css = `:host{width:16em;max-width:100%}.pill{width:100%;justify-content:flex-start;background:${TRACK};padding:0 1.2em 0 .9em;gap:.5em;cursor:text}.pill:focus-within{outline:3px solid ${BLUE};outline-offset:4px}svg{width:2.5em;height:2.5em;flex:none}input{all:unset;flex:1;min-width:0;font:inherit;font-size:max(1em,16px);letter-spacing:inherit;color:${INK};height:100%}input:focus-visible{outline:0}input::placeholder{color:#66625a;opacity:1}input::-webkit-search-cancel-button{display:none}`;
    view() { const l = esc(this.at("label", "Search")); return `<label class="pill"><svg class="face" viewBox="0 0 100 100"><g class="q"><circle cx="46" cy="46" r="29" stroke="${BLUE}" stroke-width="19"/><path class="tail" d="M62 62L83 83" stroke="${BLUE}" stroke-width="19"/>${eyes(46, 40, 13, 12)}</g></svg><input type="search" aria-label="${l}" placeholder="${esc(this.at("placeholder", this.at("label", "Search")))}" enterkeyhint="search"></label>`; }
    setup() {
      const i = this.$("input") ; this.r = this.spring(0, 380, 11); i.value = this.at("value", ""); this.form.setFormValue(i.value);
      const look = () => { this.stare = true; this.B.ex.t = clamp(1.5 + i.value.length * 0.28, 0, 5); this.B.ey.t = 1; this.go(); };
      i.onfocus = look; i.onblur = () => { this.stare = false; };
      i.oninput = () => { look(); this.form.setFormValue(i.value); this.r.d += i.value.length % 2 ? 120 : -120; this.go(); };
      i.onkeydown = (e) => { if (e.key !== "Enter" || e.isComposing) return; if (i.value.trim()) { this.mood("joy", 900); this.fire("search", { value: i.value }); this.form.form?.requestSubmit(); } else { this.r.d = 700; this.kick(260, 0); } };
      i.onchange = () => this.fire("change", { value: i.value });
    }
    get value() { return this.$("input").value; } set value(v) { this.$("input").value = v; this.form.setFormValue(v); }
    draw() { this.$(".q").setAttribute("transform", `rotate(${f(this.r.v)} 46 46)`); }
  }

  /* U is a cup. Set value from 0 to 100 and it fills up. */
  class Progress extends Letter {
    static observedAttributes = ["value"];
    css = `:host{text-align:center}svg{width:6.4em;height:5.8em}p{margin-top:.1em;font-size:1.3em;font-variant-numeric:tabular-nums}`;
    view() { return `<div role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(this.at("label", "Progress"))}"><svg class="face" viewBox="0 0 160 145"><defs><clipPath id="u"><path d="M20 22A12 12 0 0 1 44 22V68A36 36 0 0 0 116 68V22A12 12 0 0 1 140 22V68A60 60 0 0 1 20 68Z"/></clipPath></defs><g clip-path="url(#u)"><path d="M0 0H160V145H0Z" fill="${TRACK}"/><path class="wave" fill="${BLUE}"/></g>${eyes(80, 114, 15, 12)}</svg><p aria-hidden="true"></p></div>`; }
    setup() { this.alive = true; this.l = this.spring(clamp(+this.at("value", 0) / 100), 60, 9); this.s = this.spring(0, 90, 3); this.ready = true; this.bod.addEventListener("pointerdown", () => { this.s.d += 190; this.go(); }); this.sync(); }
    attributeChangedCallback() { if (this.ready) { this.sync(); this.go(); } }
    get value() { return +this.at("value", 0); } set value(v) { this.setAttribute("value", v); }
    brush(x) { this.s.d = clamp(this.s.d + x * 4.5, -260, 260); }
    sync() { const v = clamp(this.value, 0, 100); this.s.d += (v / 100 - this.l.t) * 160; this.l.t = v / 100; this.$("[role]").setAttribute("aria-valuenow", Math.round(v)); this.$("p").textContent = v >= 100 ? this.at("done", "Done") : `${Math.round(v)}%`; this.mood(v >= 100 ? "joy" : v ? "" : "nap"); if (v >= 100 && !this.full) this.fire("done"); this.full = v >= 100; }
    draw(t = 0) { const y = 134 - this.l.v * 130, s = clamp(this.s.v, -22, 22), a = Math.sin(t * 2.3) * 4, b = Math.cos(t * 1.9) * 4; this.$(".wave").setAttribute("d", `M0 ${f(y + s)}C50 ${f(y + s - 10 + a)} 110 ${f(y - s + 10 + b)} 160 ${f(y - s)}V145H0Z`); }
  }

  /* E is three bars and a spine. Press it: menu, then close. */
  class Menu extends Letter {
    css = `button{display:block;width:4.4em;height:4.4em;border-radius:1.4em;background:${SUN}}svg{width:100%}path{stroke:${INK};stroke-width:12}`;
    view() { return `<button aria-expanded="false" aria-label="${esc(this.at("label", "Menu"))}"><svg class="face" viewBox="0 0 100 100"><path class="spine"/><path class="b1"/><path class="b2"/><path class="b3"/>${eyes(0, 0, 11, 9)}</svg></button>`; }
    setup() { this.k = this.spring(0, 280, 17); this.$("button").onclick = () => { this.open = !this.open; this.fire("toggle", { open: this.open }); }; }
    get open() { return !!this.on; } set open(v) { this.on = !!v; this.k.t = v ? 1 : 0; this.B.r.d += v ? 150 : -150; this.$("button").setAttribute("aria-expanded", this.on); this.go(); }
    draw() {
      const k = this.k.v, line = (q, a, b) => this.$(q).setAttribute("d", `M${a.map((n, i) => f(mix(n, b[i], k)) + (i === 1 ? "L" : " ")).join("")}`);
      line(".b1", [32, 28, 70, 28], [30, 30, 70, 70]); line(".b3", [32, 72, 70, 72], [30, 70, 70, 30]); line(".b2", [32, 50, 64, 50], [50, 50, 50.1, 50]); line(".spine", [32, 28, 32, 72], [50, 50, 50.1, 50]);
      this.$(".eyes").setAttribute("transform", `translate(${f(mix(48, 50, k))} ${f(mix(27, 34, k))}) scale(${f(mix(1, 1.05, k))})`);
    }
  }

  /* The letters of the label throw themselves out of the button. */
  class Send extends Letter {
    css = `.pill{background:${BLUE};color:#fff;min-width:8em}.w{font-size:1.25em}`;
    view() { return `<button class="pill"><span class="sr"></span><span class="w" aria-hidden="true"></span></button><span class="sr" role="status"></span>`; }
    setup() {
      const w = this.$(".w"), b = this.$("button"), label = this.at("label", "Send"); this.$("button .sr").textContent = label; this.word(w, label);
      b.addEventListener("click", (e) => {
        if (this.busy) { e.stopPropagation(); return; } this.busy = true; const out = this.at("done", "Sent"), n = w.children.length; this.kick(-120, 40, -30); setTimeout(() => this.kick(170, -60, 50), 150);
        if (!still.matches) [...w.children].forEach((c, i) => { const time = { duration: 620, delay: (n - 1 - i) * 45 }; this.leave(c, 0.4, 0.6, time); c.animate([{ transform: "none" }, { transform: "translate(-.18em,.1em) rotate(-14deg)", offset: 0.22, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate(${5 + i * 0.6}em,-${2.4 + (i % 3) * 0.9}em) rotate(${220 + i * 70}deg)`, opacity: 1, offset: 0.9 }, { transform: `translate(${7 + i * 0.6}em,-${2.2 + (i % 3)}em) rotate(${300 + i * 80}deg)`, opacity: 0 }], { ...time, fill: "forwards" }); });
        this.timer = setTimeout(() => { this.word(w, out, "translateY(1.2em)"); this.$('[role="status"]').textContent = out; this.timer = setTimeout(() => { this.word(w, label, "translateX(-1em)"); this.$('[role="status"]').textContent = ""; this.busy = false; }, 1700); }, still.matches ? 0 : 640 + n * 40);
      });
    }
  }

  /* Ask first, then the word falls off the button. */
  class Delete extends Letter {
    css = `.pill{background:${TRACK};min-width:9em}.sure{background:${RED};color:#fff}.w{font-size:1.25em}.sure i{animation:shake .16s infinite alternate}.sure i:nth-child(even){animation-delay:-.08s}@keyframes shake{from{transform:translate(-.03em,.02em) rotate(-4deg)}to{transform:translate(.03em,-.02em) rotate(4deg)}}`;
    view() { return `<button class="pill"><span class="sr"></span><span class="w" aria-hidden="true"></span></button>`; }
    setup() {
      const w = this.$(".w"), b = this.$("button"), label = this.at("label", "Delete"), ask = this.at("ask", "Sure?"), done = this.at("done", "Gone");
      const show = (t, from) => { this.word(w, t, from); this.$(".sr").textContent = t; }; show(label);
      const calm = () => { if (this.state !== 1) return; clearTimeout(this.timer); this.state = 0; b.classList.remove("sure"); show(label, "translateY(.6em)"); };
      b.onblur = calm; b.onkeydown = (e) => { if (e.key === "Escape") calm(); };
      b.onclick = () => {
        if (this.state === 2) return;
        if (!this.state) { this.state = 1; this.kick(0, -130, 60); b.classList.add("sure"); show(ask, "scale(.4)"); this.timer = setTimeout(calm, 3500); return; }
        clearTimeout(this.timer); this.state = 2; this.kick(0, 200, -40); b.classList.remove("sure"); show(label);
        if (!still.matches) [...w.children].forEach((c, i) => { const d = (i * 37 % 5 - 2) * 0.5, time = { duration: 760, delay: i * 38 }; this.leave(c, 0.45, 0.6, time); c.animate([{ transform: "none" }, { transform: `translate(${d * 0.3}em,-.7em) rotate(${d * 20}deg)`, offset: 0.25, easing: "cubic-bezier(.5,0,1,.6)" }, { transform: `translate(${d}em,7em) rotate(${d * 150}deg)`, opacity: 1, offset: 0.92 }, { transform: `translate(${d}em,8em) rotate(${d * 170}deg)`, opacity: 0 }], { ...time, fill: "forwards" }); });
        this.timer = setTimeout(() => { show(done, "translateY(-.8em)"); this.fire("confirm"); this.timer = setTimeout(() => { this.state = 0; show(label, "translateY(-.8em)"); }, 1700); }, still.matches ? 0 : 800);
      };
    }
  }

  /* Slide the face from ugh to WOW. */
  const RATES = [["ugh", RED], ["meh", ORANGE], ["okay", SUN], ["nice", "#7ccb63"], ["WOW", GREEN]];
  class Rating extends Letter {
    css = `:host{width:16em;max-width:100%;text-align:center}.track{position:relative;height:3.6em;border-radius:1.8em;background:${TRACK}}.dots{position:absolute;inset:0 1.8em;display:flex;justify-content:space-between;align-items:center}.dots i{width:.5em;height:.5em;margin:0 -.25em;border-radius:50%;background:#aaa69b}input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;font:inherit;appearance:none;-webkit-appearance:none;cursor:grab;touch-action:pan-y}input::-webkit-slider-thumb{-webkit-appearance:none;width:3.6em;height:3.6em}input::-moz-range-thumb{width:3.6em;height:3.6em;border:0}input:active{cursor:grabbing}.track:has(:focus-visible){outline:3px solid ${BLUE};outline-offset:4px}svg{position:absolute;top:.2em;left:0;width:3.2em;height:3.2em;pointer-events:none}.w{margin-top:.25em;font-size:2.2em;font-weight:800;letter-spacing:-.05em}`;
    view() { return `<div class="track"><div class="dots"><i></i><i></i><i></i><i></i><i></i></div><svg class="face" viewBox="0 0 100 100"><circle class="o" cx="50" cy="50" r="48"/>${eyes(50, 38, 16, 13)}<path class="m" stroke="${INK}" stroke-width="7"/></svg><input type="range" min="1" max="5" step="1" aria-label="${esc(this.at("label", "Rating"))}"></div><span class="w" aria-hidden="true"></span>`; }
    setup() { const i = this.$("input"); i.value = this.at("value", 3); this.names = this.at("words", RATES.map((r) => r[0]).join()).split(","); this.x = this.spring(+i.value, 260, 19); this.set(true); i.oninput = () => this.set();
      const spot = (e) => { const b = i.getBoundingClientRect(), r = b.height / 2; return [(e.clientX - b.left - r) / (b.width - r * 2), r / (b.width - r * 2)]; }; let off = 0;
      const follow = (e) => { if (this.hand == null) return; this.hand = clamp(1 + (spot(e)[0] - off) * 4, 0.94, 5.06); this.x.t = this.hand; this.go(); };
      i.addEventListener("pointerdown", (e) => { const [k, r] = spot(e), d = k - (this.x.v - 1) / 4; off = Math.abs(d) < r ? d : 0; this.hand = this.x.v; this.x.k = 900; this.x.c = 52; follow(e); });
      i.addEventListener("pointermove", follow); const let_go = () => { if (this.hand == null) return; this.hand = null; this.x.k = 260; this.x.c = 19; this.x.t = this.value; this.go(); };
      for (const n of ["pointerup", "pointercancel", "lostpointercapture", "change"]) i.addEventListener(n, let_go); i.onchange = (e) => { e.stopPropagation(); this.fire("change", { value: this.value }); }; }
    get value() { return +this.$("input").value; } set value(v) { this.$("input").value = v; this.set(); }
    set(first) { const v = this.value; if (v === this.was) return; this.word(this.$(".w"), this.names[v - 1] || String(v), first ? "" : `translateY(${v > this.was ? "" : "-"}.6em) scale(.6)`); this.was = v; this.x.t = this.hand ?? v; this.$("input").setAttribute("aria-valuetext", this.names[v - 1] || v); this.form.setFormValue(String(v)); this.mood(v === 5 ? "joy" : ""); this.go(); }
    draw() { const q = clamp(this.x.v - 1, 0, 3.999), n = Math.floor(q); this.$(".o").style.fill = blend(RATES[n][1], RATES[n + 1][1], q - n); const k = (this.x.v - 1) / 4, c = (k - 0.5) * 2; this.$("svg").style.left = `calc(.2em + (100% - 3.6em) * ${k.toFixed(4)})`; this.$("svg").style.transform = `rotate(${f(clamp(this.x.d * 3.5, -26, 26))}deg)`; this.$(".m").setAttribute("d", `M${f(34 - c * 4)} ${f(70 - c * 5)}Q50 ${f(70 + c * 21)} ${f(66 + c * 4)} ${f(70 - c * 5)}`); }
  }

  /* The dot of the i goes for a walk while people wait. */
  class Loader extends Letter {
    css = `.w{position:relative;font-size:2.4em;font-weight:800;letter-spacing:-.045em;color:inherit;padding-top:.35em}.w i{transform-origin:50% 100%}b{position:absolute;left:0;top:0;width:.24em;height:.24em;border-radius:50%;background:${ORANGE}}:host{color:inherit}`;
    view() { const t = this.at("label", "loading"); return `<div role="status"><span class="sr">${esc(t)}</span><span class="w" aria-hidden="true">${[...t.replace("i", "\u0131")].map((c) => `<i>${esc(c)}</i>`).join("")}<b></b></span></div>`; }
    setup() { this.i = [...this.shadowRoot.querySelectorAll(".w i")]; this.home = Math.max(0, this.at("label", "loading").indexOf("i")); this.alive = true; }
    draw(t = 0) {
      if (!this.g || t - this.g.t > 1) this.g = { t, em: parseFloat(getComputedStyle(this.$(".w")).fontSize), x: this.i.map((e) => e.offsetLeft + e.offsetWidth / 2) };
      const n = this.i.length, { em } = this.g, u = still.matches ? 0 : t * 2.9, a = Math.floor(u), k = u - a, tri = (q) => { const m = 2 * (n - 1) || 1, r = ((q % m) + m) % m; return r < n ? r : m - r; };
      const from = still.matches ? this.home : tri(a + this.home), to = still.matches ? this.home : tri(a + 1 + this.home);
      const tall = (e) => (/[a-z]/.test(e.textContent) && !/[bdfhklt]/.test(e.textContent)) || e.textContent === "\u0131" ? 0.36 : 0.12, x = mix(this.g.x[from], this.g.x[to], k), y = mix(tall(this.i[from]), tall(this.i[to]), k) - Math.sin(k * Math.PI) * 0.55, sq = still.matches ? 0 : Math.max(0, 1 - Math.min(k, 1 - k) * 9);
      this.$("b").style.transform = `translate(${f(x - em * 0.12)}px,${f(em * (y + sq * 0.05))}px) scale(${f(1 + sq * 0.28)},${f(1 - sq * 0.28)})`;
      this.i.forEach((e, i) => { const d = i === from ? Math.exp(-k * 7) * Math.cos(k * 20) : 0; e.style.transform = d ? `scale(${f(1 + d * 0.12)},${f(1 - d * 0.2)})` : ""; });
    }
  }
  Object.entries({ switch: Switch, like: Like, check: Check, theme: Theme, copy: Copy, search: Search, progress: Progress, menu: Menu, send: Send, delete: Delete, rating: Rating, loader: Loader }).forEach(([n, c]) => customElements.define(`fling-${n}`, c));
})();
