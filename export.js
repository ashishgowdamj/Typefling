/**
 * Real share & export utilities for Typefling:
 * - Shareable URL state serialization
 * - Copyable JSON spring/typography specs
 * - Live-state 2x HiDPI PNG poster export
 */

export function encodeSceneUrl(state) {
  const url = new URL(window.location.href);
  const params = new URLSearchParams();
  params.set("text", state.phrase);
  params.set("mode", state.mode);
  params.set("font", state.font);
  params.set("size", state.size);
  if (state.tracking && state.tracking !== "normal") params.set("track", state.tracking);
  if (state.uppercase) params.set("case", "upper");
  params.set("theme", state.theme);
  if (state.uiMode) params.set("ui", state.uiMode);
  params.set("k", String(state.stiffness));
  params.set("c", String(state.damping));
  url.search = params.toString();
  return url.toString();
}

export function decodeSceneUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    phrase: params.get("text"),
    mode: params.get("mode"),
    font: params.get("font"),
    size: params.get("size"),
    tracking: params.get("track"),
    uppercase: params.get("case") === "upper",
    theme: params.get("theme"),
    uiMode: params.get("ui"),
    stiffness: params.has("k") ? Number(params.get("k")) : null,
    damping: params.has("c") ? Number(params.get("c")) : null,
  };
}

export function buildSpecsJson(state) {
  return JSON.stringify(
    {
      product: "Typefling",
      phrase: state.phrase,
      motionPreset: state.mode,
      typography: {
        font: state.font,
        size: state.size,
        tracking: state.tracking,
        uppercase: state.uppercase,
      },
      palette: state.theme,
      uiMode: state.uiMode,
      spring: {
        stiffness: state.stiffness,
        damping: state.damping,
      },
    },
    null,
    2
  );
}

export function exportPosterPng({ snapshot, typeLayerEl, themeStyle, uppercase }) {
  const scale = 2;
  const w = Math.max(320, Math.round(snapshot.width));
  const h = Math.max(240, Math.round(snapshot.height));

  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = themeStyle.board;
  ctx.fillRect(0, 0, w, h);

  // Dot grid
  ctx.fillStyle = themeStyle.dot;
  for (let gx = 12; gx < w; gx += 24) {
    for (let gy = 12; gy < h; gy += 24) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Crop marks
  ctx.strokeStyle = themeStyle.rule;
  ctx.lineWidth = 1.5;
  const m = 16;
  const len = 14;
  // TL
  ctx.beginPath();
  ctx.moveTo(m, m + len);
  ctx.lineTo(m, m);
  ctx.lineTo(m + len, m);
  // TR
  ctx.moveTo(w - m - len, m);
  ctx.lineTo(w - m, m);
  ctx.lineTo(w - m, m + len);
  // BL
  ctx.moveTo(m, h - m - len);
  ctx.lineTo(m, h - m);
  ctx.lineTo(m + len, h - m);
  // BR
  ctx.moveTo(w - m - len, h - m);
  ctx.lineTo(w - m, h - m);
  ctx.lineTo(w - m, h - m - len);
  ctx.stroke();

  // Compute font from computed styles
  const computed = window.getComputedStyle(typeLayerEl);
  const fontSize = parseFloat(computed.fontSize) || 72;
  const fontFamily = computed.fontFamily || "sans-serif";
  const fontWeight = computed.fontWeight || "700";

  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Ghost baseline imprints
  ctx.fillStyle = themeStyle.echo;
  for (const g of snapshot.glyphs) {
    const ch = uppercase ? g.char.toUpperCase() : g.char;
    ctx.fillText(ch, g.homeX, g.homeY);
  }

  // Live transformed glyphs + offset shadow
  const shadowOffX = fontSize * 0.04;
  const shadowOffY = fontSize * 0.05;

  for (const g of snapshot.glyphs) {
    const ch = uppercase ? g.char.toUpperCase() : g.char;
    ctx.save();
    ctx.translate(g.homeX + g.x, g.homeY + g.y);
    ctx.rotate((g.rot * Math.PI) / 180);
    ctx.scale(g.sx, g.sy);

    ctx.fillStyle = themeStyle.shadow;
    ctx.fillText(ch, shadowOffX, shadowOffY);

    ctx.fillStyle = themeStyle.face;
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  }

  // Trigger download
  const link = document.createElement("a");
  link.download = "typefling-poster.png";
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
