/**
 * Composite-only spring physics engine for Typefling.
 * Drives per-glyph translate3d, rotate, and squash-and-stretch scale,
 * while rendering elastic tethers, shockwaves, and kinetic halos on canvas.
 */

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export class SpringEngine {
  constructor({ stageEl, typeLayerEl, canvasEl, onTelemetry, onOscilloscope, onGrab, onRelease, onPulse }) {
    this.stageEl = stageEl;
    this.typeLayerEl = typeLayerEl;
    this.canvasEl = canvasEl;
    this.ctx = canvasEl.getContext("2d");
    this.onTelemetry = onTelemetry;
    this.onOscilloscope = onOscilloscope;
    this.onGrab = onGrab;
    this.onRelease = onRelease;
    this.onPulse = onPulse;

    this.glyphs = [];
    this.mode = "elastic"; // 'elastic' | 'magnet' | 'wave' | 'gravity' | 'orbit'
    this.stiffness = 260;
    this.damping = 16;
    this.reducedMotion = false;
    this.accentColor = "#e8431f";
    this.accentAltColor = "#1534e6";

    this.pointer = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      lastX: 0,
      lastY: 0,
    };

    this.grabbed = null;
    this.pulses = [];
    this.rafId = null;
    this.lastTime = 0;
    this.fpsSamples = [];
    this.lastTelemetryTime = 0;
    this.stageRect = { left: 0, top: 0, width: 800, height: 500 };

    this.resizeCanvas();
  }

  setThemeColors(accent, accentAlt) {
    this.accentColor = accent || "#e8431f";
    this.accentAltColor = accentAlt || "#1534e6";
  }

  resizeCanvas() {
    const rect = this.stageEl.getBoundingClientRect();
    this.stageRect = rect;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvasEl.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvasEl.height = Math.max(1, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.measureAnchors();
  }

  measureAnchors() {
    const stageRect = this.stageEl.getBoundingClientRect();
    this.stageRect = stageRect;
    for (const g of this.glyphs) {
      const slotRect = g.slotEl.getBoundingClientRect();
      g.homeX = slotRect.left - stageRect.left + slotRect.width / 2;
      g.homeY = slotRect.top - stageRect.top + slotRect.height / 2;
      g.halfH = slotRect.height / 2;
      g.halfW = slotRect.width / 2;
    }
  }

  setGlyphs(glyphRecords, { entrance = true } = {}) {
    this.glyphs = glyphRecords.map((rec, idx) => {
      const stagger = idx * 3.0;
      const tilt = (idx % 2 === 0 ? 1 : -1) * (5 + (idx % 4) * 2);
      return {
        el: rec.el,
        slotEl: rec.slotEl,
        char: rec.char,
        svg: rec.svg,
        img: rec.img,
        index: idx,
        homeX: 0,
        homeY: 0,
        halfW: 18,
        halfH: 28,
        x: 0,
        y: entrance && !this.reducedMotion ? -34 - stagger : 0,
        vx: 0,
        vy: entrance && !this.reducedMotion ? 165 : 0,
        rot: entrance && !this.reducedMotion ? tilt : 0,
        vrot: 0,
        sx: entrance && !this.reducedMotion ? 0.86 : 1,
        sy: entrance && !this.reducedMotion ? 1.14 : 1,
        vsx: 0,
        vsy: 0,
        energy: 0,
        weight: 700,
        lastAppliedWeight: 700,
      };
    });

    this.measureAnchors();
    if (this.reducedMotion) {
      this.settleImmediate();
    } else {
      this.start();
    }
  }

  setParams({ stiffness, damping, mode }) {
    if (typeof stiffness === "number") this.stiffness = stiffness;
    if (typeof damping === "number") this.damping = damping;
    if (mode) {
      const prev = this.mode;
      this.mode = mode;
      if (mode === "gravity" && prev !== "gravity" && !this.reducedMotion) {
        for (const g of this.glyphs) {
          g.vx += (Math.random() - 0.5) * 200;
          g.vrot += (Math.random() - 0.5) * 140;
        }
      }
    }
  }

  setReducedMotion(enabled) {
    this.reducedMotion = Boolean(enabled);
    if (this.reducedMotion) {
      this.stop();
      this.settleImmediate();
      this.clearCanvas();
    } else {
      this.start();
    }
  }

  settleImmediate() {
    this.grabbed = null;
    this.pulses = [];
    for (const g of this.glyphs) {
      g.x = 0;
      g.y = 0;
      g.vx = 0;
      g.vy = 0;
      g.rot = 0;
      g.vrot = 0;
      g.sx = 1;
      g.sy = 1;
      g.vsx = 0;
      g.vsy = 0;
      g.energy = 0;
      g.el.style.transform = "";
      g.el.classList.remove("is-grabbed");
    }
  }

  reset() {
    if (this.reducedMotion) {
      this.settleImmediate();
      return;
    }
    for (const g of this.glyphs) {
      g.vx += (Math.random() - 0.5) * 45;
      g.vy -= 105;
    }
  }

  triggerPulse(originX, originY) {
    if (this.reducedMotion) return;
    if (this.onPulse) this.onPulse();
    const cx = typeof originX === "number" ? originX : this.stageRect.width / 2;
    const cy = typeof originY === "number" ? originY : this.stageRect.height / 2;

    this.pulses.push({ x: cx, y: cy, radius: 12, alpha: 0.78 });

    for (const g of this.glyphs) {
      const gx = g.homeX + g.x;
      const gy = g.homeY + g.y;
      const dx = gx - cx;
      const dy = gy - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const strength = clamp(1 - dist / 540, 0.28, 1) * 780;

      g.vx += (dx / dist) * strength;
      g.vy += (dy / dist) * strength - 250;
      g.vrot += (dx >= 0 ? 1 : -1) * (85 + Math.random() * 95);
      g.vsx += 1.9;
      g.vsy -= 1.6;
      g.energy = 1;
    }
  }

  updatePointer(clientX, clientY, isActive = true) {
    const x = clientX - this.stageRect.left;
    const y = clientY - this.stageRect.top;

    if (this.pointer.active) {
      this.pointer.vx = (x - this.pointer.lastX) * 60;
      this.pointer.vy = (y - this.pointer.lastY) * 60;
    } else {
      this.pointer.vx = 0;
      this.pointer.vy = 0;
    }

    this.pointer.lastX = x;
    this.pointer.lastY = y;
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.active = isActive;
  }

  releasePointer() {
    this.pointer.active = false;
    this.pointer.vx = 0;
    this.pointer.vy = 0;
    if (this.grabbed) {
      const speed = Math.hypot(this.grabbed.vx, this.grabbed.vy);
      if (this.onRelease) this.onRelease(speed);
      this.grabbed.el.classList.remove("is-grabbed");
      this.grabbed = null;
    }
  }

  grabGlyphAt(el, clientX, clientY) {
    if (this.reducedMotion) return false;
    const found = this.glyphs.find((g) => g.el === el);
    if (!found) return false;
    this.updatePointer(clientX, clientY, true);
    this.grabbed = found;
    found.el.classList.add("is-grabbed");
    found.energy = 1;
    if (this.onGrab) this.onGrab();
    return true;
  }

  getSnapshotData() {
    return {
      width: this.stageRect.width,
      height: this.stageRect.height,
      glyphs: this.glyphs.map((g) => ({
        char: g.char,
        svg: g.svg,
        img: g.img,
        homeX: g.homeX,
        homeY: g.homeY,
        x: g.x,
        y: g.y,
        rot: g.rot,
        sx: g.sx,
        sy: g.sy,
      })),
    };
  }

  start() {
    if (this.rafId !== null || this.reducedMotion) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(rawDt, 0.032);

      this.step(dt, now);
      this.renderCanvas();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  step(dt, now) {
    const k = this.stiffness;
    const c = this.damping;
    const radius = 190;
    const floorY = this.stageRect.height - 44;

    for (const g of this.glyphs) {
      if (this.grabbed === g) {
        const targetX = this.pointer.x - g.homeX;
        const targetY = this.pointer.y - g.homeY;
        const ax = (targetX - g.x) * 440 - g.vx * 24;
        const ay = (targetY - g.y) * 440 - g.vy * 24;
        g.vx += ax * dt;
        g.vy += ay * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;

        const targetRot = clamp(g.vx * 0.04, -28, 28);
        g.rot += (targetRot - g.rot) * 14 * dt;
        g.sx += (1.12 - g.sx) * 12 * dt;
        g.sy += (0.9 - g.sy) * 12 * dt;
        g.energy = 1;
      } else {
        let fx = 0;
        let fy = 0;
        let frot = 0;

        if (this.pointer.active) {
          const gx = g.homeX + g.x;
          const gy = g.homeY + g.y;
          const dx = gx - this.pointer.x;
          const dy = gy - this.pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < radius && dist > 0.5) {
            const falloff = Math.pow(1 - dist / radius, 1.5);

            if (this.mode === "elastic" || this.mode === "orbit") {
              const push = falloff * 2450;
              fx += (dx / dist) * push + clamp(this.pointer.vx * 0.35, -380, 380) * falloff;
              fy += (dy / dist) * push + clamp(this.pointer.vy * 0.35, -380, 380) * falloff;
              frot += (dx / radius) * 320 * falloff;
              g.energy = Math.max(g.energy, falloff * 0.9);
            } else if (this.mode === "magnet") {
              const pull = falloff * 1850;
              fx -= (dx / dist) * pull;
              fy -= (dy / dist) * pull;
              frot -= (dx / radius) * 240 * falloff;
              g.energy = Math.max(g.energy, falloff * 0.85);
            } else if (this.mode === "wave") {
              const pointerSpeed = Math.hypot(this.pointer.vx, this.pointer.vy);
              const wave = Math.sin(dist * 0.055 - now * 0.012);
              const lift = falloff * (920 + Math.min(pointerSpeed, 1200) * 0.9);
              fy += wave * lift - falloff * 480;
              frot += wave * 240 * falloff;
              g.energy = Math.max(g.energy, falloff * 0.8);
            } else if (this.mode === "gravity") {
              const scoop = falloff * 2600;
              fx += (dx / dist) * scoop + clamp(this.pointer.vx * 0.5, -500, 500) * falloff;
              fy += (dy / dist) * scoop - 420 * falloff;
              g.energy = Math.max(g.energy, falloff * 0.75);
            }
          }
        }

        if (this.mode === "gravity") {
          const targetFloorOffset = floorY - g.homeY - g.halfH;
          g.vy += (1850 + fy) * dt;
          g.vx += (fx - g.vx * 1.8) * dt;
          g.x += g.vx * dt;
          g.y += g.vy * dt;

          if (g.y > targetFloorOffset) {
            g.y = targetFloorOffset;
            if (Math.abs(g.vy) > 60) {
              g.vy = -g.vy * 0.54;
              g.vx *= 0.85;
              g.vrot += (Math.random() - 0.5) * 80;
              g.sx = 1.15;
              g.sy = 0.85;
            } else {
              g.vy = 0;
              g.vx *= 0.88;
            }
          }

          const minX = -g.homeX + g.halfW + 16;
          const maxX = this.stageRect.width - g.homeX - g.halfW - 16;
          if (g.x < minX) {
            g.x = minX;
            g.vx = -g.vx * 0.6;
          } else if (g.x > maxX) {
            g.x = maxX;
            g.vx = -g.vx * 0.6;
          }

          g.vrot += (frot - g.vrot * 4) * dt;
          g.rot += g.vrot * dt;
        } else {
          // Target anchor (0, 0) or harmonic orbital figure-eight in Orbit mode
          let targetX = 0;
          let targetY = 0;
          let targetRot = 0;
          if (this.mode === "orbit") {
            const phase = now * 0.0026 + g.index * 0.65;
            targetX = Math.cos(phase) * 9;
            targetY = Math.sin(phase * 1.5) * 14;
            targetRot = Math.sin(phase) * 6;
          }

          const ax = -k * (g.x - targetX) - c * g.vx + fx;
          const ay = -k * (g.y - targetY) - c * g.vy + fy;
          g.vx += ax * dt;
          g.vy += ay * dt;
          g.x += g.vx * dt;
          g.y += g.vy * dt;

          const arot = -k * 0.72 * (g.rot - targetRot) - c * 0.85 * g.vrot + frot;
          g.vrot += arot * dt;
          g.rot += g.vrot * dt;
        }

        const speed = Math.hypot(g.vx, g.vy);
        const stretchTarget = clamp(speed / 2400, 0, 0.22);
        const targetSx = 1 + stretchTarget * 0.45;
        const targetSy = 1 - stretchTarget * 0.35;

        g.vsx += (-280 * (g.sx - targetSx) - 18 * g.vsx) * dt;
        g.vsy += (-280 * (g.sy - targetSy) - 18 * g.vsy) * dt;
        g.sx += g.vsx * dt;
        g.sy += g.vsy * dt;

        const targetEnergy = clamp(speed / 950, 0, 1);
        g.energy += (targetEnergy - g.energy) * Math.min(1, 8 * dt);
      }

      g.el.style.transform = `translate3d(${g.x.toFixed(2)}px, ${g.y.toFixed(2)}px, 0) rotate(${g.rot.toFixed(2)}deg) scale(${g.sx.toFixed(3)}, ${g.sy.toFixed(3)})`;

      // Variable weight-on-proximity (updates only when weight shifts >= 10)
      let targetW = 700;
      if (this.pointer.active) {
        const d = Math.hypot(g.homeX + g.x - this.pointer.x, g.homeY + g.y - this.pointer.y);
        if (d < 185) {
          targetW = 700 + (1 - d / 185) * 140;
        }
      }
      g.weight += (targetW - g.weight) * Math.min(1, 10 * dt);
      const roundedW = Math.round(g.weight / 10) * 10;
      if (roundedW !== g.lastAppliedWeight) {
        g.lastAppliedWeight = roundedW;
        g.el.style.fontVariationSettings = `"wght" ${roundedW}`;
      }
    }

    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.radius += 1020 * dt;
      p.alpha -= 1.45 * dt;
      if (p.alpha <= 0) this.pulses.splice(i, 1);
    }

    this.pointer.vx *= 0.82;
    this.pointer.vy *= 0.82;

    if (this.onOscilloscope) {
      let totalEnergy = 0;
      for (const g of this.glyphs) totalEnergy += g.energy;
      const avgEnergy = this.glyphs.length ? totalEnergy / this.glyphs.length : 0;
      this.onOscilloscope(avgEnergy, now);
    }

    if (this.onTelemetry && dt > 0) {
      this.fpsSamples.push(1 / dt);
      if (this.fpsSamples.length > 20) this.fpsSamples.shift();
      if (now - this.lastTelemetryTime > 250) {
        const avgFps = Math.round(
          this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length
        );
        this.onTelemetry(avgFps);
        this.lastTelemetryTime = now;
      }
    }
  }

  clearCanvas() {
    this.ctx.clearRect(0, 0, this.stageRect.width, this.stageRect.height);
  }

  renderCanvas() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.stageRect.width, this.stageRect.height);

    // Subtle kinetic energy halos behind fast-moving glyphs
    for (const g of this.glyphs) {
      if (g.energy > 0.14) {
        const gx = g.homeX + g.x;
        const gy = g.homeY + g.y;
        ctx.beginPath();
        ctx.arc(gx, gy, Math.max(g.halfW, g.halfH) * (0.75 + g.energy * 0.45), 0, Math.PI * 2);
        ctx.fillStyle = this.accentAltColor;
        ctx.globalAlpha = g.energy * 0.18;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Expanding shockwave rings
    for (const p of this.pulses) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.strokeStyle = this.accentColor;
      ctx.globalAlpha = clamp(p.alpha, 0, 1);
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Elastic tether & displacement readout when grabbing a letter
    if (this.grabbed) {
      const g = this.grabbed;
      const gx = g.homeX + g.x;
      const gy = g.homeY + g.y;
      const dist = Math.round(Math.hypot(g.x, g.y));

      ctx.beginPath();
      ctx.moveTo(g.homeX, g.homeY);
      ctx.lineTo(gx, gy);
      ctx.strokeStyle = this.accentColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(g.homeX, g.homeY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = this.accentColor;
      ctx.fill();

      const label = `Δ ${dist}px`;
      ctx.font = '600 11px "JetBrains Mono", monospace';
      const tw = ctx.measureText(label).width;
      const bx = gx + 14;
      const by = gy - 26;
      ctx.fillStyle = "rgba(18, 20, 28, 0.88)";
      ctx.beginPath();
      ctx.roundRect(bx, by, tw + 12, 20, 6);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, bx + 6, by + 13.5);
    } else if (this.pointer.active) {
      ctx.beginPath();
      ctx.arc(this.pointer.x, this.pointer.y, 22, 0, Math.PI * 2);
      ctx.strokeStyle = this.accentColor;
      ctx.globalAlpha = 0.48;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}
