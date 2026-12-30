/**
 * Real share & export utilities for Typefling:
 * - Shareable URL state serialization
 * - Copyable JSON, HTML/JS, and React spring code
 * - Live-state 2x HiDPI PNG poster export
 * - Live-state Vector SVG poster export
 * - In-browser 5s animated WebM clip recorder (MediaRecorder + Canvas)
 */

import { SITE_URL } from "./config.js";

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

export function decodeSceneUrl(search = window.location.search) {
  const params = new URLSearchParams(search);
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

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const FONT_STACKS = {
  bricolage: "700 72px 'Bricolage Grotesque', sans-serif",
  bodoni: "600 72px 'Bodoni Moda', serif",
  instrument: "400 72px 'Instrument Serif', serif",
  mono: "600 64px 'JetBrains Mono', monospace",
};

function scene(state) {
  const text = state.uppercase ? (state.phrase || "").toUpperCase() : state.phrase || "";
  return { text, font: FONT_STACKS[state.font] || FONT_STACKS.bricolage };
}

export function buildHtmlCode(state, themeStyle) {
  const { text, font } = scene(state);
  return `<script src="${SITE_URL}/typefling.js" defer></script>

<type-fling
  text="${escapeHtml(text)}"
  mode="${state.mode}" k="${state.stiffness}" c="${state.damping}"
  shadow="${themeStyle.shadow}"
  style="padding: 48px; background: ${themeStyle.board}; color: ${themeStyle.face}; font: ${font}"
></type-fling>`;
}

export function buildReactCode(state, themeStyle) {
  const { text, font } = scene(state);
  return `import { useEffect } from "react";

// Needs React 19 or later.
export function FlingTitle({ text = ${JSON.stringify(text)} }) {
  useEffect(() => {
    if (customElements.get("type-fling")) return;
    const script = document.createElement("script");
    script.src = "${SITE_URL}/typefling.js";
    document.head.append(script);
  }, []);

  return (
    <type-fling
      text={text}
      mode="${state.mode}"
      k="${state.stiffness}"
      c="${state.damping}"
      shadow="${themeStyle.shadow}"
      style={{ padding: 48, background: "${themeStyle.board}", color: "${themeStyle.face}", font: ${JSON.stringify(font)} }}
    />
  );
}`;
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

  drawPosterFrame(ctx, w, h, snapshot, typeLayerEl, themeStyle, uppercase);

  const link = document.createElement("a");
  link.download = "typefling-poster.png";
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function drawPosterFrame(ctx, w, h, snapshot, typeLayerEl, themeStyle, uppercase) {
  ctx.fillStyle = themeStyle.board;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = themeStyle.dot;
  for (let gx = 12; gx < w; gx += 24) {
    for (let gy = 12; gy < h; gy += 24) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.strokeStyle = themeStyle.rule;
  ctx.lineWidth = 1.5;
  const m = 16;
  const len = 14;
  ctx.beginPath();
  ctx.moveTo(m, m + len);
  ctx.lineTo(m, m);
  ctx.lineTo(m + len, m);
  ctx.moveTo(w - m - len, m);
  ctx.lineTo(w - m, m);
  ctx.lineTo(w - m, m + len);
  ctx.moveTo(m, h - m - len);
  ctx.lineTo(m, h - m);
  ctx.lineTo(m + len, h - m);
  ctx.moveTo(w - m - len, h - m);
  ctx.lineTo(w - m, h - m);
  ctx.lineTo(w - m, h - m - len);
  ctx.stroke();

  const computed = window.getComputedStyle(typeLayerEl);
  const fontSize = parseFloat(computed.fontSize) || 72;
  const fontFamily = computed.fontFamily || "sans-serif";
  const fontWeight = computed.fontWeight || "700";

  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = themeStyle.echo;
  for (const g of snapshot.glyphs) {
    if (g.svg) continue;
    const ch = uppercase ? g.char.toUpperCase() : g.char;
    ctx.fillText(ch, g.homeX, g.homeY);
  }

  const shadowOffX = fontSize * 0.04;
  const shadowOffY = fontSize * 0.05;

  for (const g of snapshot.glyphs) {
    const ch = uppercase ? g.char.toUpperCase() : g.char;
    ctx.save();
    ctx.translate(g.homeX + g.x, g.homeY + g.y);
    ctx.rotate((g.rot * Math.PI) / 180);
    ctx.scale(g.sx, g.sy);

    if (g.svg) {
      const size = fontSize * 0.92;
      if (g.img?.complete) ctx.drawImage(g.img, -size / 2, -size / 2, size, size);
      ctx.restore();
      continue;
    }

    ctx.fillStyle = themeStyle.shadow;
    ctx.fillText(ch, shadowOffX, shadowOffY);

    ctx.fillStyle = themeStyle.face;
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  }
}

export function exportPosterSvg({ snapshot, typeLayerEl, themeStyle, uppercase }) {
  const w = Math.max(320, Math.round(snapshot.width));
  const h = Math.max(240, Math.round(snapshot.height));
  const computed = window.getComputedStyle(typeLayerEl);
  const fontSize = parseFloat(computed.fontSize) || 72;
  const fontFamily = computed.fontFamily || "sans-serif";
  const fontWeight = computed.fontWeight || "700";
  const shadowOffX = (fontSize * 0.04).toFixed(2);
  const shadowOffY = (fontSize * 0.05).toFixed(2);

  const escapeXml = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const ghostNodes = snapshot.glyphs
    .filter((g) => !g.svg)
    .map((g) => {
      const ch = escapeXml(uppercase ? g.char.toUpperCase() : g.char);
      return `<text x="${g.homeX.toFixed(1)}" y="${g.homeY.toFixed(1)}" fill="${themeStyle.echo}">${ch}</text>`;
    })
    .join("\n    ");

  const liveNodes = snapshot.glyphs
    .map((g) => {
      const ch = escapeXml(uppercase ? g.char.toUpperCase() : g.char);
      const tx = (g.homeX + g.x).toFixed(2);
      const ty = (g.homeY + g.y).toFixed(2);
      const rot = g.rot.toFixed(2);
      const sx = g.sx.toFixed(3);
      const sy = g.sy.toFixed(3);
      if (g.svg) {
        const size = fontSize * 0.92;
        const art = g.svg.replace(/width="64" height="64"/, `x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"`);
        return `<g transform="translate(${tx}, ${ty}) rotate(${rot}) scale(${sx}, ${sy})">${art}</g>`;
      }
      return `<g transform="translate(${tx}, ${ty}) rotate(${rot}) scale(${sx}, ${sy})">
      <text x="${shadowOffX}" y="${shadowOffY}" fill="${themeStyle.shadow}">${ch}</text>
      <text x="0" y="0" fill="${themeStyle.face}">${ch}</text>
    </g>`;
    })
    .join("\n    ");

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <pattern id="tf-dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="12" cy="12" r="1.1" fill="${themeStyle.dot}" />
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="${themeStyle.board}" />
  <rect width="${w}" height="${h}" fill="url(#tf-dots)" />
  <path d="M16 30V16H30 M${w - 30} 16H${w - 16}V30 M16 ${h - 30}V${h - 16}H30 M${w - 30} ${h - 16}H${w - 16}V${h - 30}" fill="none" stroke="${themeStyle.rule}" stroke-width="1.5" />
  <g font-family="${escapeXml(fontFamily)}" font-size="${fontSize}" font-weight="${fontWeight}" text-anchor="middle" dominant-baseline="central">
    ${ghostNodes}
    ${liveNodes}
  </g>
</svg>`;

  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = "typefling-poster.svg";
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function recordKineticClip({
  engine,
  typeLayerEl,
  themeStyle,
  uppercase,
  durationMs = 5000,
  onProgress,
}) {
  return new Promise((resolve) => {
    if (
      typeof MediaRecorder === "undefined" ||
      typeof HTMLCanvasElement.prototype.captureStream !== "function"
    ) {
      resolve({ ok: false, reason: "MediaRecorder unavailable in this browser" });
      return;
    }

    const snap0 = engine.getSnapshotData();
    // 1280 wide and at least 16:9, which X and LinkedIn both accept. H.264 needs even sizes.
    const w = 1280;
    const scale = w / snap0.width;
    const h = Math.max(720, Math.round((snap0.height * scale) / 2) * 2);

    const recCanvas = document.createElement("canvas");
    recCanvas.width = w;
    recCanvas.height = h;
    const ctx = recCanvas.getContext("2d");

    // MP4 first: it plays everywhere and can be posted. WebM is for browsers that can't write MP4.
    const mimeTypes = [
      "video/mp4;codecs=avc1.64002A",
      "video/mp4;codecs=avc1.640028",
      "video/mp4;codecs=avc1",
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ];
    const mimeType = mimeTypes.find((t) => MediaRecorder.isTypeSupported(t)) || "";
    const stream = recCanvas.captureStream(60);

    let recorder;
    try {
      recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8_000_000 })
        : new MediaRecorder(stream);
    } catch {
      resolve({ ok: false, reason: "Unable to initialize video recorder" });
      return;
    }

    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const type = (recorder.mimeType || mimeType || "video/webm").split(";")[0];
      if (!chunks.length) {
        resolve({ ok: false, reason: "The recorder returned no video" });
        return;
      }
      const blob = new Blob(chunks, { type });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `typefling-clip.${type === "video/mp4" ? "mp4" : "webm"}`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      resolve({ ok: true, size: blob.size });
    };

    const finish = () => {
      if (recorder.state !== "inactive") recorder.stop();
    };
    // Animation frames pause in a hidden tab, so make sure the recording still ends.
    setTimeout(finish, durationMs + 1000);

    recorder.start(100);
    const startAt = performance.now();
    let pulsedMid = false;
    engine.triggerPulse();

    function frameLoop(now) {
      const elapsed = now - startAt;
      if (!pulsedMid && elapsed > durationMs * 0.48) {
        pulsedMid = true;
        engine.triggerPulse();
      }
      if (onProgress) {
        const secsLeft = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
        onProgress(secsLeft);
      }

      const snap = engine.getSnapshotData();
      ctx.save();
      ctx.scale(scale, scale);
      const height = h / scale;
      const padY = (height - snap.height) / 2;
      drawPosterFrame(
        ctx,
        snap.width,
        height,
        { ...snap, glyphs: snap.glyphs.map((g) => ({ ...g, homeY: g.homeY + padY })) },
        typeLayerEl,
        themeStyle,
        uppercase
      );
      ctx.restore();

      if (elapsed < durationMs) requestAnimationFrame(frameLoop);
      else finish();
    }

    requestAnimationFrame(frameLoop);
  });
}
