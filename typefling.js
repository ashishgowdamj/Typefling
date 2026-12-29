/*! Typefling embed: <type-fling text="Hello" mode="elastic"></type-fling>. No dependencies. */
(() => {
  if (customElements.get("type-fling")) return;
  const MODES = ["elastic", "magnet", "wave", "gravity", "orbit"];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  class TypeFling extends HTMLElement {
    static observedAttributes = ["text", "mode", "k", "c", "shadow"];

    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML = `<style>
        :host{display:inline-block;position:relative;font-weight:700;line-height:1.1;user-select:none;-webkit-user-select:none}
        :host([hidden]){display:none}
        .w{display:inline-block;white-space:nowrap}
        .g{display:inline-block;cursor:grab;touch-action:none;will-change:transform;text-shadow:.04em .05em 0 var(--type-fling-shadow,transparent)}
        .g:active{cursor:grabbing}
        .t{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
      </style><span class="t"></span><span class="l" aria-hidden="true"></span>`;
      this.glyphs = [];
      this.pointer = null;
      this.held = null;
      this.raf = 0;
      this.move = (e) => {
        this.pointer = { x: e.clientX, y: e.clientY };
        this.wake();
      };
      this.tick = (now) => this.frame(now);
    }

    get mode() { const m = this.getAttribute("mode"); return MODES.includes(m) ? m : "elastic"; }
    num(name, fallback, min, max) { const v = parseFloat(this.getAttribute(name)); return Number.isFinite(v) ? clamp(v, min, max) : fallback; }

    connectedCallback() {
      this.build();
      document.addEventListener("pointermove", this.move, { passive: true });
      this.seen = new IntersectionObserver(([e]) => { this.onScreen = e.isIntersecting; this.wake(); });
      this.seen.observe(this);
    }
    disconnectedCallback() {
      document.removeEventListener("pointermove", this.move);
      this.seen?.disconnect();
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    attributeChangedCallback(name) {
      if (!this.isConnected) return;
      if (name === "text") this.build();
      if (name === "shadow") this.paint();
      this.wake();
    }
    paint() { this.style.setProperty("--type-fling-shadow", this.getAttribute("shadow") || "transparent"); }

    build() {
      const text = this.getAttribute("text") ?? this.textContent.trim();
      const line = this.shadowRoot.querySelector(".l");
      this.shadowRoot.querySelector(".t").textContent = text;
      this.paint();
      line.replaceChildren();
      this.held = null;
      this.glyphs = [];
      text.split(/(\s+)/).forEach((word) => {
        if (!word) return;
        if (!word.trim()) return line.append(" ");
        const wrap = Object.assign(document.createElement("span"), { className: "w" });
        for (const ch of word) {
          const el = Object.assign(document.createElement("span"), { className: "g", textContent: ch });
          const g = { el, i: this.glyphs.length, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 };
          el.addEventListener("pointerdown", (e) => {
            if (still.matches) return;
            e.preventDefault();
            el.setPointerCapture(e.pointerId);
            this.held = { g, x: e.clientX - g.x, y: e.clientY - g.y };
            this.move(e);
          });
          const drop = () => { if (this.held?.g === g) this.held = null; };
          el.addEventListener("pointerup", drop);
          el.addEventListener("pointercancel", drop);
          this.glyphs.push(g);
          wrap.append(el);
        }
        line.append(wrap);
      });
      this.wake();
    }

    /** Knock every letter outwards from the middle. */
    pulse() {
      const mid = (this.glyphs.length - 1) / 2;
      this.glyphs.forEach((g) => { g.vx += (g.i - mid) * 90; g.vy -= 420 + Math.random() * 260; g.vr += (g.i - mid) * 40; });
      this.wake();
    }

    wake() {
      this.idle = 0;
      if (this.raf || !this.onScreen || still.matches) return;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }

    frame(now) {
      const dt = Math.min(0.032, (now - this.last) / 1000);
      this.last = now;
      const mode = this.mode, k = this.num("k", 260, 40, 800), c = this.num("c", 16, 2, 60);
      const box = this.getBoundingClientRect(), size = parseFloat(getComputedStyle(this).fontSize) || 48;
      const reach = Math.min(size * 2.6, 340), p = this.pointer;
      const near = p && p.x > box.left - reach && p.x < box.right + reach && p.y > box.top - reach && p.y < box.bottom + reach;
      // Read every position first, then write, so the page lays out once per frame.
      const homes = this.glyphs.map(({ el }) => [box.left + el.offsetLeft + el.offsetWidth / 2, box.top + el.offsetTop + el.offsetHeight / 2]);
      let busy = mode === "orbit" || !!this.held;
      this.glyphs.forEach((g, i) => {
        let tx = 0, ty = 0, tr = 0, fx = 0, fy = 0, stiff = k, damp = c;
        if (this.held?.g === g) {
          tx = p.x - this.held.x; ty = p.y - this.held.y; tr = clamp(g.vx * 0.03, -28, 28); stiff = 440; damp = 24;
        } else {
          if (mode === "orbit") { const a = now * 0.0026 + i * 0.65; tx = Math.cos(a) * size * 0.1; ty = Math.sin(a * 1.5) * size * 0.16; tr = Math.sin(a) * 6; }
          if (mode === "gravity" && near) ty = size * 0.75;
          if (near) {
            const dx = homes[i][0] + g.x - p.x, dy = homes[i][1] + g.y - p.y, d = Math.hypot(dx, dy) || 1;
            if (d < reach) {
              const f = (1 - d / reach) ** 1.5 * size * 42;
              if (mode === "wave") { fy = Math.sin(d * 0.055 - now * 0.012) * f; busy = true; }
              else { const s = mode === "magnet" ? -0.8 : 1; fx = (dx / d) * f * s; fy = (dy / d) * f * s; }
              g.vr += (dx / reach) * 320 * dt * (mode === "magnet" ? -1 : 1);
            }
          }
        }
        g.vx += (-stiff * (g.x - tx) - damp * g.vx + fx) * dt;
        g.vy += (-stiff * (g.y - ty) - damp * g.vy + fy) * dt;
        g.vr += (-stiff * 0.7 * (g.r - tr) - damp * 0.85 * g.vr) * dt;
        g.x += g.vx * dt; g.y += g.vy * dt; g.r += g.vr * dt;
        if (Math.abs(g.vx) + Math.abs(g.vy) + Math.abs(g.vr) > 1.5) busy = true;
        g.el.style.transform = `translate3d(${g.x.toFixed(2)}px,${g.y.toFixed(2)}px,0) rotate(${g.r.toFixed(2)}deg)`;
      });
      this.idle = busy ? 0 : this.idle + 1;
      this.raf = this.idle < 30 && this.onScreen && !still.matches ? requestAnimationFrame(this.tick) : 0;
    }
  }
  customElements.define("type-fling", TypeFling);
})();
