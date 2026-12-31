/*! <fling-it>: wrap anything and people can throw it. No dependencies.
 *  <fling-it>       pull it and it springs back
 *  <fling-it hang>  swings from its top edge
 *  <fling-it away>  throw it hard and it leaves. Fires "away" first; call preventDefault() to keep it.
 *  Inside it, a button with data-fling throws it on press. "letgo" fires after every pull.
 */
(() => {
  if (customElements.get("fling-it")) return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const css = document.createElement("style");
  css.textContent = `:where(fling-it){display:inline-block;position:relative;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
    :where(fling-it[hang]){transform-origin:50% 0}
    fling-it[held],fling-it[held] *{cursor:grabbing!important}fling-it[moving]{z-index:50;will-change:transform}`;
  document.head.prepend(css);

  customElements.define("fling-it", class extends HTMLElement {
    constructor() {
      super();
      this.reset();
      this.tick = (now) => this.frame(now);
      this.addEventListener("dragstart", (e) => e.preventDefault());
      this.addEventListener("pointerdown", (e) => this.grab(e));
      this.addEventListener("pointermove", (e) => this.pull(e));
      this.addEventListener("pointerup", () => this.release());
      this.addEventListener("pointercancel", () => this.release(true));
      // A pull must not also press the button or link inside.
      this.addEventListener("click", (e) => {
        if (this.pulled) { e.preventDefault(); e.stopPropagation(); }
        else if (e.target.closest("[data-fling]")?.closest("fling-it") === this) this.throw(1100, -420);
        this.pulled = false;
      }, true);
    }
    disconnectedCallback() { cancelAnimationFrame(this.raf); this.raf = 0; this.hold = null; }
    reset() {
      Object.assign(this, { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, hold: null, gone: false });
      this.style.transform = "";
      this.removeAttribute("moving"); this.removeAttribute("held");
    }

    grab(e) {
      if (e.button || this.gone || this.hold) return;
      this.pulled = false;
      const b = this.getBoundingClientRect();
      // Where it was picked up, from -1 (left) to 1 (right): off-centre grabs tilt it.
      const lean = clamp((e.clientX - (b.left + b.width / 2)) / (b.width / 2), -1, 1);
      const above = clamp((e.clientY - (b.top + b.height / 2)) / (b.height / 2), -1, 1);
      this.hold = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - this.x, oy: e.clientY - this.y, px: e.clientX, py: e.clientY, lean, above, live: false };
      if (this.hasAttribute("hang")) {
        // The hook is the transform origin; work back to it from the middle of the tilted box.
        const [ox, oy] = getComputedStyle(this).transformOrigin.split(" ").map(parseFloat), a = this.r * Math.PI / 180;
        const mx = this.offsetWidth / 2 - ox, my = this.offsetHeight / 2 - oy;
        this.hold.cx = b.left + b.width / 2 - (mx * Math.cos(a) - my * Math.sin(a));
        this.hold.cy = b.top + b.height / 2 - (mx * Math.sin(a) + my * Math.cos(a));
        this.hold.from = Math.atan2(this.hold.cx - e.clientX, Math.max(20, e.clientY - this.hold.cy)) - this.r * Math.PI / 180;
      }
    }
    pull(e) {
      const h = this.hold;
      if (!h || e.pointerId !== h.id) return;
      h.px = e.clientX; h.py = e.clientY;
      if (!h.live && Math.hypot(h.px - h.sx, h.py - h.sy) > 5) {
        h.live = this.pulled = true;
        this.setPointerCapture(h.id);
        this.setAttribute("held", "");
        this.wake();
      }
    }
    release(cancelled) {
      const h = this.hold;
      this.hold = null;
      this.removeAttribute("held");
      if (!h?.live) return;
      this.say("letgo", { x: this.x, y: this.y });
      // Touch pulls end without a click, so do not swallow the next real press.
      setTimeout(() => { this.pulled = false; });
      if (this.hasAttribute("away") && !cancelled && (Math.hypot(this.vx, this.vy) > 420 || Math.hypot(this.x, this.y) > 110)) this.leave();
      this.wake();
    }
    /** Throw it from code: el.throw(900, -300). */
    throw(vx = 900, vy = -300) {
      if (this.gone) return;
      this.vx += vx; this.vy += vy; this.vr += vx * 0.25;
      if (this.hasAttribute("away")) this.leave();
      this.wake();
    }
    leave() {
      this.gone = true;
      const s = Math.hypot(this.vx, this.vy), go = Math.max(1100, s);
      const [dx, dy] = s > 120 ? [this.vx / s, this.vy / s] : [Math.sign(this.x) || 1, -0.2];
      this.way = Math.sign(dx) || 1; this.vx = dx * go; this.vy = dy * go; this.since = performance.now();
    }
    wake() {
      this.setAttribute("moving", "");
      if (this.raf) return;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }

    frame(now) {
      this.raf = 0;
      const dt = Math.min(0.032, (now - this.last) / 1000), h = this.hold?.live ? this.hold : null;
      this.last = now;
      if (still.matches && !h) { const left = this.gone; this.reset(); if (left) this.off(); return; }
      if (this.hasAttribute("hang")) {
        if (h) {
          const a = clamp((Math.atan2(h.cx - h.px, Math.max(20, h.py - h.cy)) - h.from) * 180 / Math.PI, -80, 80);
          this.vr += ((a - this.r) * 500 - this.vr * 38) * dt;
        } else this.vr += (-Math.sin(this.r * Math.PI / 180) * 3400 - this.vr * 0.9) * dt;
        this.r += this.vr * dt;
      } else if (this.gone) {
        this.vy += 1500 * dt;
        this.x += this.vx * dt; this.y += this.vy * dt; this.r += this.vr * dt;
        if (now - this.since > 620) { this.reset(); this.off(); return; }
      } else {
        const k = h ? 900 : 190, c = h ? 48 : 9.5;
        const tx = h ? h.px - h.ox : 0, ty = h ? h.py - h.oy : 0;
        const tr = h ? clamp(this.vx * 0.012 * -h.above + this.vy * 0.018 * h.lean + this.x * 0.02, -32, 32) : 0;
        this.vx += (k * (tx - this.x) - c * this.vx) * dt;
        this.vy += (k * (ty - this.y) - c * this.vy) * dt;
        this.vr += ((h ? 220 : 150) * (tr - this.r) - (h ? 20 : 7) * this.vr) * dt;
        this.x += this.vx * dt; this.y += this.vy * dt; this.r += this.vr * dt;
      }
      this.style.transform = `translate3d(${this.x.toFixed(2)}px,${this.y.toFixed(2)}px,0) rotate(${this.r.toFixed(2)}deg)`;
      if (!h && !this.gone && Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.r) < 0.4 && Math.abs(this.vx) + Math.abs(this.vy) + Math.abs(this.vr) < 4) return this.reset();
      this.raf = requestAnimationFrame(this.tick);
    }
    off() { if (this.say("away", { x: this.way, y: 0 })) this.remove(); }
    say(name, detail) { return this.dispatchEvent(new CustomEvent(name, { bubbles: true, cancelable: true, detail })); }
  });
})();
