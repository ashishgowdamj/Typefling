import { SpringEngine } from "./physics.js";
import { TactileSound } from "./sound.js";
import { countView } from "./count.js";
import { showPlanTag } from "./plan-tag.js";
import { recall, remember } from "./remember.js";
import { toast } from "./toast.js";
import { initSubscribe } from "./subscribe.js";
import { showStars } from "./stars.js";
import { parsePromptToScene } from "./prompt-engine.js";
import {
  encodeSceneUrl,
  decodeSceneUrl,
  buildSpecsJson,
  buildHtmlCode,
  buildReactCode,
  exportPosterPng,
  exportPosterSvg,
  recordKineticClip,
} from "./export.js";
import { SPECIMEN_COLLECTIONS, STICKER_ITEMS, EMOJI_ITEMS, ANIMATION_PRESETS } from "./specimens.js";
import { initHome } from "./home.js";
import { initLibrary, initShowcase } from "./library.js";
import { initPages } from "./pages.js";
import { ROUTES, TRIAL_DAYS } from "./config.js";
import { access, refreshLicense, startTrial } from "./pro.js";

const stageEl = document.getElementById("stage");
const typeLayerEl = document.getElementById("type-layer");
const canvasEl = document.getElementById("stage-canvas");
const oscPath = document.getElementById("osc-path");
const phraseInput = document.getElementById("phrase-input");
const charCountEl = document.getElementById("char-count");
const clearBtn = document.getElementById("clear-btn");
const pulseBtn = document.getElementById("pulse-btn");
const resetBtn = document.getElementById("reset-btn");
const modeGroup = document.getElementById("mode-group");
const fontGroup = document.getElementById("font-group");
const sizeGroup = document.getElementById("size-group");
const trackingGroup = document.getElementById("tracking-group");
const caseToggle = document.getElementById("case-toggle");
const feelGroup = document.getElementById("feel-group");
const themeGroup = document.getElementById("theme-group");
const stiffnessRange = document.getElementById("stiffness-range");
const stiffnessVal = document.getElementById("stiffness-val");
const dampingRange = document.getElementById("damping-range");
const dampingVal = document.getElementById("damping-val");
const telemetryEl = document.getElementById("telemetry");
const motionToggle = document.getElementById("motion-toggle");
const motionLabel = document.getElementById("motion-label");
const uiModeToggle = document.getElementById("ui-mode-toggle");
const soundToggle = document.getElementById("sound-toggle");
const shareBtn = document.getElementById("share-btn");
const shareLabel = document.getElementById("share-label");
const shareXBtn = document.getElementById("share-x-btn");
const springCurvePath = document.getElementById("spring-curve-path");
const specsBtn = document.getElementById("specs-btn");
const exportPngBtn = document.getElementById("export-png-btn");
const exportSvgBtn = document.getElementById("export-svg-btn");
const recordClipBtn = document.getElementById("record-clip-btn");
const recordLabel = document.getElementById("record-label");
const codeModal = document.getElementById("code-modal");
const closeCodeModalBtn = document.getElementById("close-code-modal");
const codeTabGroup = document.getElementById("code-tab-group");
const codePreview = document.getElementById("code-preview");
const copyCodeBtn = document.getElementById("copy-code-btn");
const copyCodeLabel = document.getElementById("copy-code-label");
const galleryGroupsEl = document.getElementById("gallery-groups");
const stickersGridEl = document.getElementById("stickers-grid");
const clearStickerBtn = document.getElementById("clear-sticker-btn");
const emojiGridEl = document.getElementById("emoji-grid");
const animationsGridEl = document.getElementById("animations-grid");
const promptForm = document.getElementById("prompt-form");
const promptInput = document.getElementById("prompt-input");
const tuneToggle = document.getElementById("tune-toggle");
const tunePopover = document.getElementById("tune-popover");

const MAX_CHARS = 40;

const FEEL_PRESETS = {
  snappy: { k: 260, c: 16 },
  bouncy: { k: 340, c: 9 },
  floaty: { k: 120, c: 10 },
};

const THEME_PALETTES = {
  paper: {
    accent: "#d63815",
    alt: "#1534e6",
    board: "#fbf8f1",
    dot: "rgba(21, 20, 18, 0.12)",
    rule: "rgba(21, 20, 18, 0.2)",
    face: "#141311",
    shadow: "#d63815",
    echo: "rgba(21, 20, 18, 0.12)",
  },
  cobalt: {
    accent: "#ffd13b",
    alt: "#ff5a36",
    board: "#1634eb",
    dot: "rgba(250, 245, 235, 0.18)",
    rule: "rgba(250, 245, 235, 0.34)",
    face: "#faf5eb",
    shadow: "#09177a",
    echo: "rgba(250, 245, 235, 0.2)",
  },
  matcha: {
    accent: "#c8f135",
    alt: "#ff6b4a",
    board: "#103228",
    dot: "rgba(243, 239, 228, 0.15)",
    rule: "rgba(200, 241, 53, 0.35)",
    face: "#f3efe4",
    shadow: "#061611",
    echo: "rgba(243, 239, 228, 0.18)",
  },
  obsidian: {
    accent: "#ff5a36",
    alt: "#ffd13b",
    board: "#141721",
    dot: "rgba(246, 241, 231, 0.11)",
    rule: "rgba(246, 241, 231, 0.22)",
    face: "#f6f1e7",
    shadow: "#ff5a36",
    echo: "rgba(246, 241, 231, 0.14)",
  },
};

const state = {
  phrase: "Pull & Fling",
  mode: "elastic",
  font: "bricolage",
  size: "md",
  tracking: "normal",
  uppercase: false,
  theme: "paper",
  uiMode: "light",
  stiffness: 260,
  damping: 16,
  activeSpecimenId: "pull-fling",
  activeSticker: null,
  route: "home",
};

function updateOscilloscope(energy, now) {
  if (!oscPath) return;
  const amp = Math.min(7.5, energy * 14);
  if (amp < 0.25) {
    oscPath.setAttribute("d", "M2 10 L74 10");
    return;
  }
  const phase = now * 0.018;
  let d = "M2 10";
  for (let x = 2; x <= 74; x += 4) {
    const env = Math.sin(((x - 2) / 72) * Math.PI);
    const y = 10 + Math.sin(x * 0.24 + phase) * amp * env;
    d += ` L${x} ${y.toFixed(1)}`;
  }
  oscPath.setAttribute("d", d);
}

const sound = new TactileSound();

const engine = new SpringEngine({
  stageEl,
  typeLayerEl,
  canvasEl,
  onOscilloscope: updateOscilloscope,
  onGrab: () => sound.playGrab(),
  onRelease: (speed) => sound.playRelease(speed),
  onPulse: () => sound.playPulse(),
});

function updateCharCount(len) {
  charCountEl.textContent = `${len}/${MAX_CHARS}`;
}

function renderPhrase(rawText, { entrance = true } = {}) {
  const text = rawText.slice(0, MAX_CHARS);
  state.phrase = text;
  typeLayerEl.innerHTML = "";

  if (!text.trim()) {
    const empty = document.createElement("span");
    empty.className = "stage-empty";
    empty.textContent = "Type something below";
    typeLayerEl.appendChild(empty);
    engine.setGlyphs([], { entrance: false });
    return;
  }

  const glyphRecords = [];
  const tokens = text.split(/(\s+)/);

  for (const token of tokens) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      const space = document.createElement("span");
      space.className = "glyph-space";
      space.setAttribute("aria-hidden", "true");
      typeLayerEl.appendChild(space);
      continue;
    }

    const wordSpan = document.createElement("span");
    wordSpan.className = "word-group";

    for (const ch of Array.from(token)) {
      const slot = document.createElement("span");
      slot.className = "glyph-slot";
      slot.dataset.char = state.uppercase ? ch.toUpperCase() : ch;

      const charEl = document.createElement("span");
      charEl.className = "glyph-char";
      charEl.textContent = ch;
      charEl.dataset.glyph = "true";
      charEl.tabIndex = 0;
      charEl.setAttribute("role", "button");
      charEl.setAttribute("aria-label", `Letter ${ch}, press Enter or Space to bounce`);

      slot.appendChild(charEl);
      wordSpan.appendChild(slot);
      glyphRecords.push({ el: charEl, slotEl: slot, char: ch });
    }

    typeLayerEl.appendChild(wordSpan);
  }

  if (state.activeSticker) {
    const space = document.createElement("span");
    space.className = "glyph-space";
    space.setAttribute("aria-hidden", "true");
    typeLayerEl.appendChild(space);

    const slot = document.createElement("span");
    slot.className = "glyph-slot";
    const stickerEl = document.createElement("span");
    stickerEl.className = "glyph-char stage-sticker";
    stickerEl.innerHTML = state.activeSticker.svg;
    stickerEl.dataset.glyph = "true";
    stickerEl.tabIndex = 0;
    stickerEl.setAttribute("role", "button");
    stickerEl.setAttribute("aria-label", `Sticker ${state.activeSticker.label}`);
    slot.appendChild(stickerEl);
    typeLayerEl.appendChild(slot);
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(state.activeSticker.svg)}`;
    glyphRecords.push({ el: stickerEl, slotEl: slot, char: state.activeSticker.label, svg: state.activeSticker.svg, img });
  }

  requestAnimationFrame(() => {
    engine.setGlyphs(glyphRecords, { entrance });
  });
}

function setMode(mode) {
  if (!["elastic", "magnet", "wave", "gravity", "orbit"].includes(mode)) return;
  state.mode = mode;
  modeGroup.querySelectorAll(".dock-btn").forEach((b) => {
    const active = b.dataset.mode === mode;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-checked", String(active));
  });
  engine.setParams({ mode });
  telemetryEl.textContent = mode[0].toUpperCase() + mode.slice(1);
}

function setFont(font) {
  if (!["bricolage", "bodoni", "instrument", "mono"].includes(font)) return;
  state.font = font;
  typeLayerEl.dataset.font = font;
  fontGroup.querySelectorAll(".seg-btn").forEach((b) => {
    const active = b.dataset.font === font;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  requestAnimationFrame(() => engine.measureAnchors());
}

function setSize(size) {
  if (!["sm", "md", "lg"].includes(size)) return;
  state.size = size;
  typeLayerEl.dataset.size = size;
  sizeGroup.querySelectorAll(".seg-btn").forEach((b) => {
    const active = b.dataset.size === size;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  requestAnimationFrame(() => engine.measureAnchors());
}

function setTracking(tracking) {
  if (!["tight", "normal", "wide"].includes(tracking)) return;
  state.tracking = tracking;
  typeLayerEl.dataset.tracking = tracking;
  trackingGroup.querySelectorAll(".seg-btn").forEach((b) => {
    const active = b.dataset.tracking === tracking;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  requestAnimationFrame(() => engine.measureAnchors());
}

function setUppercase(upper) {
  state.uppercase = Boolean(upper);
  typeLayerEl.dataset.case = state.uppercase ? "upper" : "normal";
  caseToggle.setAttribute("aria-pressed", String(state.uppercase));
  typeLayerEl.querySelectorAll(".glyph-slot").forEach((slot) => {
    const ch = slot.querySelector(".glyph-char")?.textContent || "";
    slot.dataset.char = state.uppercase ? ch.toUpperCase() : ch;
  });
  requestAnimationFrame(() => engine.measureAnchors());
}

function setTheme(theme) {
  if (!THEME_PALETTES[theme]) return;
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  themeGroup.querySelectorAll(".palette-pill").forEach((b) => {
    const active = b.dataset.theme === theme;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  const palette = THEME_PALETTES[theme];
  engine.setThemeColors(palette.accent, palette.alt);
}

function setUiMode(mode, { pairInk = false } = {}) {
  const next = mode === "dark" ? "dark" : "light";
  state.uiMode = next;
  document.documentElement.dataset.uiMode = next;
  const isDark = next === "dark";
  uiModeToggle.setAttribute("aria-pressed", String(isDark));
  uiModeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");

  if (pairInk) {
    if (isDark && state.theme === "paper") setTheme("obsidian");
    else if (!isDark && state.theme === "obsidian") setTheme("paper");
  }
}

function syncFeelPresetHighlight() {
  feelGroup.querySelectorAll(".feel-btn").forEach((b) => {
    const preset = FEEL_PRESETS[b.dataset.feel];
    const matches = preset && preset.k === state.stiffness && preset.c === state.damping;
    b.classList.toggle("is-active", Boolean(matches));
  });
}

function renderSpringCurve(k, c) {
  if (!springCurvePath) return;
  let x = 1; // normalized initial displacement
  let v = 0;
  const dt = 0.016;
  const steps = 85; // ~1.36s
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const px = (i / steps) * 280;
    const py = 22 + x * 16; // baseline at y=22
    d += i === 0 ? `M${px.toFixed(1)} ${py.toFixed(1)}` : ` L${px.toFixed(1)} ${py.toFixed(1)}`;
    const a = -k * x - c * v;
    v += a * dt;
    x += v * dt;
  }
  springCurvePath.setAttribute("d", d);
}

function setSpring(k, c) {
  state.stiffness = k;
  state.damping = c;
  stiffnessRange.value = String(k);
  stiffnessVal.textContent = String(k);
  dampingRange.value = String(c);
  dampingVal.textContent = String(c);
  engine.setParams({ stiffness: k, damping: c });
  syncFeelPresetHighlight();
  renderSpringCurve(k, c);
}

function syncActiveTile(specimenId) {
  state.activeSpecimenId = specimenId;
  galleryGroupsEl.querySelectorAll(".specimen-tile").forEach((tile) => {
    const active = tile.dataset.specimenId === specimenId;
    tile.classList.toggle("is-active", active);
    tile.setAttribute("aria-pressed", String(active));
  });
}

function applySpecimen(spec) {
  phraseInput.value = spec.phrase;
  updateCharCount(spec.phrase.length);
  setMode(spec.mode);
  setFont(spec.font);
  setSize(spec.size);
  setTracking(spec.tracking);
  setUppercase(spec.uppercase);
  setTheme(spec.theme);
  setSpring(spec.k, spec.c);
  syncActiveTile(spec.id);
  renderPhrase(spec.phrase, { entrance: true });

  const rect = stageEl.getBoundingClientRect();
  if (rect.top < 58) {
    stageEl.scrollIntoView({
      behavior: engine.reducedMotion ? "auto" : "smooth",
      block: "center",
    });
  }
}

// Render Grouped Specimen Gallery
function renderGallery() {
  galleryGroupsEl.innerHTML = "";
  for (const group of SPECIMEN_COLLECTIONS) {
    const section = document.createElement("section");
    section.className = "collection-section";
    section.id = group.id;

    const header = document.createElement("div");
    header.className = "collection-header";

    const titleWrap = document.createElement("div");
    titleWrap.className = "collection-title-wrap";
    const h2 = document.createElement("h2");
    h2.className = "collection-title";
    h2.textContent = group.title;
    const meta = document.createElement("span");
    meta.className = "collection-meta";
    meta.textContent = group.meta;
    titleWrap.append(h2, meta);

    const actionBtn = document.createElement("button");
    actionBtn.type = "button";
    actionBtn.className = "collection-action";
    actionBtn.textContent = "Try one";
    actionBtn.addEventListener("click", () => {
      if (group.specimens[0]) {
        applySpecimen(group.specimens[Math.floor(Math.random() * group.specimens.length)]);
        stageEl.scrollIntoView({ behavior: engine.reducedMotion ? "auto" : "smooth", block: "center" });
      }
    });

    header.append(titleWrap, actionBtn);

    const grid = document.createElement("div");
    grid.className = "specimen-grid";

    for (const spec of group.specimens) {
      const card = document.createElement("div");
      card.className = "specimen-card";

      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "specimen-tile";
      if (spec.id === state.activeSpecimenId) tile.classList.add("is-active");
      tile.dataset.specimenId = spec.id;
      tile.setAttribute("aria-pressed", String(spec.id === state.activeSpecimenId));

      const preview = document.createElement("div");
      preview.className = "tile-preview";
      preview.dataset.tileTheme = spec.theme;

      const glyph = document.createElement("span");
      glyph.className = "tile-glyph";
      glyph.dataset.tileFont = spec.font;
      glyph.textContent = spec.sample;
      preview.appendChild(glyph);

      const label = document.createElement("span");
      label.className = "tile-label";
      label.textContent = spec.label;

      tile.append(preview, label);
      tile.addEventListener("click", () => {
        applySpecimen(spec);
      });

      const actions = document.createElement("div");
      actions.className = "tile-actions";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "tile-mini-link";
      copyBtn.dataset.action = "copy";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const snippet = buildHtmlCode({ ...spec, stiffness: spec.k, damping: spec.c }, THEME_PALETTES[spec.theme]);
        try {
          await navigator.clipboard.writeText(snippet);
          copyBtn.textContent = "Copied";
          card.dataset.copied = "true";
          setTimeout(() => {
            copyBtn.textContent = "Copy";
            delete card.dataset.copied;
          }, 1400);
        } catch {
          copyBtn.textContent = "Blocked";
        }
      });

      const useBtn = document.createElement("button");
      useBtn.type = "button";
      useBtn.className = "tile-mini-link";
      useBtn.textContent = "Apply";
      useBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        applySpecimen(spec);
        stageEl.scrollIntoView({ behavior: engine.reducedMotion ? "auto" : "smooth", block: "center" });
      });

      actions.append(copyBtn, useBtn);
      card.append(tile, actions);
      grid.appendChild(card);
    }

    section.append(header, grid);
    galleryGroupsEl.appendChild(section);
  }
}

// Render Stickers, Emoji & Animations Sections
function syncStickerTiles() {
  document.querySelectorAll("[data-sticker-id]").forEach((t) => {
    const active = t.dataset.stickerId === state.activeSticker?.id;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-pressed", String(active));
  });
}

function renderStickers(gridEl, items) {
  gridEl.innerHTML = "";
  for (const st of items) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "specimen-tile";
    tile.dataset.stickerId = st.id;
    tile.setAttribute("aria-pressed", String(state.activeSticker?.id === st.id));

    const preview = document.createElement("div");
    preview.className = "tile-preview";
    preview.classList.add("is-art");
    preview.innerHTML = st.svg;

    const label = document.createElement("span");
    label.className = "tile-label";
    label.textContent = st.label;

    tile.append(preview, label);
    tile.addEventListener("click", () => {
      state.activeSticker = state.activeSticker?.id === st.id ? null : st;
      syncStickerTiles();
      renderPhrase(phraseInput.value, { entrance: true });
      stageEl.scrollIntoView({ behavior: engine.reducedMotion ? "auto" : "smooth", block: "center" });
    });
    gridEl.appendChild(tile);
  }
}

if (clearStickerBtn) {
  clearStickerBtn.addEventListener("click", () => {
    state.activeSticker = null;
    syncStickerTiles();
    renderPhrase(phraseInput.value, { entrance: false });
  });
}

function renderAnimations() {
  if (!animationsGridEl) return;
  animationsGridEl.innerHTML = "";
  for (const anim of ANIMATION_PRESETS) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "anim-card";
    card.innerHTML = `<span class="anim-card-title">${anim.label}</span><span class="anim-card-meta">${anim.desc}</span>`;
    card.addEventListener("click", () => {
      animationsGridEl.querySelectorAll(".anim-card").forEach((c) => c.classList.remove("is-active"));
      card.classList.add("is-active");
      setMode(anim.mode);
      setSpring(anim.k, anim.c);
      if (anim.pulse) engine.triggerPulse();
      stageEl.scrollIntoView({ behavior: engine.reducedMotion ? "auto" : "smooth", block: "center" });
    });
    animationsGridEl.appendChild(card);
  }
}

// Apply Natural-Language Prompt to Live Stage
function applyPrompt(rawPrompt) {
  const scene = parsePromptToScene(rawPrompt);
  state.activeSticker = scene.sticker;
  syncStickerTiles();
  phraseInput.value = scene.phrase;
  updateCharCount(scene.phrase.length);
  setMode(scene.mode);
  setFont(scene.font);
  setSize(scene.size);
  setTracking(scene.tracking);
  setUppercase(scene.uppercase);
  setTheme(scene.theme);
  setSpring(scene.k, scene.c);
  syncActiveTile("");
  renderPhrase(scene.phrase, { entrance: true });
  if (scene.pulse) {
    setTimeout(() => engine.triggerPulse(), 120);
  }
}

promptForm.addEventListener("submit", (e) => {
  e.preventDefault();
  applyPrompt(promptInput.value);
  stageEl.scrollIntoView({ behavior: engine.reducedMotion ? "auto" : "smooth", block: "center" });
});

// Pages live at /, /library/, /studio/, /docs/, /pricing/ and /sponsor/. "/docs/#docs-react" also scrolls to that section.
const VIEWS = Object.fromEntries(
  ["home", "library", "studio", "docs", "pricing", "sponsor"].map((r) => [r, document.getElementById(`view-${r}`)])
);
const TITLES = { home: "Typefling: type people can grab", ...Object.fromEntries(Object.entries(ROUTES).map(([r, o]) => [r, `${o.title} · Typefling`])) };

/** Which page and section an address means. Also understands the older "/#docs/docs-react" style. */
function readAddress() {
  const page = location.pathname.split("/")[1], hash = decodeURIComponent(location.hash.slice(1));
  if (VIEWS[page]) return [page, hash];
  const [name, section = ""] = hash.split("/");
  // The studio used to live at #library, so older links to its sections still land there.
  const inStudio = name === "shortcuts" || (name === "library" && section && VIEWS.studio.querySelector(`#${CSS.escape(section)}`));
  if (inStudio) return ["studio", section || "shortcuts"];
  if (VIEWS[name]) return [name, section];
  // A shared phrase opens in the studio.
  const shared = ["text", "mode", "font", "theme"].some((k) => new URLSearchParams(location.search).has(k));
  return [shared ? "studio" : "home", ""];
}
const addressOf = (route, section) => (route === "home" ? "/" : `/${route}/`) + location.search + (section ? `#${section}` : "");

function setRoute({ initial = false } = {}) {
  const [route, section] = readAddress();
  if (location.pathname + location.search + location.hash !== addressOf(route, section)) history.replaceState(null, "", addressOf(route, section));
  const target = section ? document.getElementById(section) : null;
  const changed = initial || state.route !== route;
  if (!changed) {
    if (target) target.scrollIntoView({ behavior: engine.reducedMotion ? "instant" : "smooth" });
    return;
  }
  const swap = () => {
    state.route = route;
    document.documentElement.dataset.route = route;
    document.title = TITLES[route];
    for (const [r, el] of Object.entries(VIEWS)) el.hidden = r !== route;
    document.querySelectorAll("[data-nav]").forEach((el) => {
      const active = el.dataset.nav === route;
      el.classList.toggle("is-active", active);
      if (active) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    engine.resizeCanvas();
    if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  };
  countView(route === "home" ? "/" : `/${route}`);
  if (initial) { swap(); requestAnimationFrame(() => { engine.resizeCanvas(); if (target) target.scrollIntoView({ behavior: "instant" }); }); }
  else if (document.startViewTransition && !engine.reducedMotion && !document.hidden) document.startViewTransition(swap).finished.catch(() => {});
  else swap();
}
window.addEventListener("popstate", () => setRoute());
document.addEventListener("click", (e) => {
  const a = e.target.closest?.("a[href]");
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
  const [, page, deeper] = a.pathname.split("/");
  if (deeper) return; // a page of its own, such as /sponsor/book/
  if (a.pathname !== "/" && !(VIEWS[page] && page !== "home")) return;
  e.preventDefault();
  if (a.href !== location.href) history.pushState(null, "", a.href);
  setRoute();
});

// Sticky "On this page" Section Index Observer
function initSectionObserver() {
  const links = [...document.querySelectorAll(".index-link")];
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const nav = links.find((l) => l.dataset.section === entry.target.id)?.closest("nav");
        nav?.querySelectorAll(".index-link").forEach((l) => {
          if (l.dataset.section === entry.target.id) l.setAttribute("aria-current", "location");
          else l.removeAttribute("aria-current");
        });
      }
    },
    { rootMargin: "-15% 0px -65% 0px" }
  );
  links.forEach((l) => { const el = document.getElementById(l.dataset.section); if (el) observer.observe(el); });
}

// Tune Popover
function setPopoverOpen(open) {
  tunePopover.hidden = !open;
  tuneToggle.setAttribute("aria-expanded", String(open));
}

tuneToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  setPopoverOpen(tunePopover.hidden);
});

document.addEventListener("click", (e) => {
  if (!tunePopover.hidden && !e.target.closest(".floating-dock-wrap")) {
    setPopoverOpen(false);
  }
});

// Phrase input handling
phraseInput.addEventListener("input", () => {
  const val = phraseInput.value;
  updateCharCount(val.length);
  syncActiveTile("");
  renderPhrase(val, { entrance: true });
});

clearBtn.addEventListener("click", () => {
  phraseInput.value = "";
  updateCharCount(0);
  syncActiveTile("");
  renderPhrase("", { entrance: false });
  phraseInput.focus();
});

// Controls
modeGroup.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-mode]");
  if (btn) setMode(btn.dataset.mode);
});

fontGroup.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-font]");
  if (btn) setFont(btn.dataset.font);
});

sizeGroup.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-size]");
  if (btn) setSize(btn.dataset.size);
});

trackingGroup.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-tracking]");
  if (btn) setTracking(btn.dataset.tracking);
});

caseToggle.addEventListener("click", () => {
  setUppercase(!state.uppercase);
});

feelGroup.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-feel]");
  if (!btn) return;
  const preset = FEEL_PRESETS[btn.dataset.feel];
  if (preset) setSpring(preset.k, preset.c);
});

themeGroup.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-theme]");
  if (btn) setTheme(btn.dataset.theme);
});

stiffnessRange.addEventListener("input", () => {
  setSpring(Number(stiffnessRange.value), state.damping);
});

dampingRange.addEventListener("input", () => {
  setSpring(state.stiffness, Number(dampingRange.value));
});

// Pulse & Reset
pulseBtn.addEventListener("click", () => {
  engine.triggerPulse();
});

resetBtn.addEventListener("click", () => {
  if (engine.mode === "gravity") setMode("elastic");
  engine.reset();
});

// Share & Export actions
function flashLabel(el, tempText, originalText) {
  el.textContent = tempText;
  setTimeout(() => {
    el.textContent = originalText;
  }, 1600);
}

shareBtn.addEventListener("click", async () => {
  const shareUrl = encodeSceneUrl(state);
  window.history.replaceState(null, "", shareUrl);
  try {
    await navigator.clipboard.writeText(shareUrl);
    flashLabel(shareLabel, "Copied", "Copy link");
    toast("Link copied. Anyone who opens it gets your design.");
  } catch {
    toast("Copying is blocked here. The link is in the address bar.");
  }
});

shareXBtn.addEventListener("click", () => {
  const shareUrl = encodeSceneUrl(state);
  const text = `I made "${state.phrase || "this"}" in Typefling. Grab the letters:`;
  const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
  window.open(intentUrl, "_blank", "noopener,noreferrer");
});

let activeCodeTab = "html";

const proModal = document.getElementById("pro-modal");
let afterTrial = null;
let instead = null;

function closePro() {
  proModal.hidden = true;
  afterTrial = null;
}

/** Runs the export if Pro is on, otherwise explains Pro and offers the trial. */
/** Run something that needs Pro, or explain it. `free` is an optional { label, run } people can have instead. */
function withPro(feature, run, free) {
  const a = access();
  if (a.pro) return run();
  afterTrial = run;
  instead = free?.run || null;
  const freeBtn = document.getElementById("pro-free");
  freeBtn.hidden = !free;
  if (free) freeBtn.textContent = free.label;
  document.getElementById("pro-title").textContent = `${feature} is part of Pro`;
  document.getElementById("pro-copy").textContent = a.canTrial
    ? `Try everything in Pro free for ${TRIAL_DAYS} days. No card and no account.`
    : "Your free trial has ended. Pick a plan to keep exporting.";
  const trialBtn = document.getElementById("pro-trial");
  trialBtn.hidden = !a.canTrial;
  trialBtn.textContent = "Start free trial";
  setCodeModalOpen(false);
  proModal.hidden = false;
  (a.canTrial ? trialBtn : document.getElementById("pro-plans")).focus();
}
document.getElementById("pro-trial").addEventListener("click", () => {
  const run = afterTrial;
  if (startTrial()) { closePro(); run?.(); }
});
document.getElementById("pro-free").addEventListener("click", () => { const run = instead; closePro(); run?.(); });
document.getElementById("pro-close").addEventListener("click", closePro);
document.getElementById("pro-plans").addEventListener("click", closePro);
proModal.addEventListener("click", (e) => { if (e.target === proModal) closePro(); });

function renderCodePreview() {
  const themeStyle = THEME_PALETTES[state.theme] || THEME_PALETTES.paper;
  if (activeCodeTab === "html") {
    codePreview.textContent = buildHtmlCode(state, themeStyle);
  } else if (activeCodeTab === "react") {
    codePreview.textContent = buildReactCode(state, themeStyle);
  } else {
    codePreview.textContent = buildSpecsJson(state);
  }
}

function setCodeModalOpen(open) {
  codeModal.hidden = !open;
  if (open) {
    renderCodePreview();
    closeCodeModalBtn.focus();
  }
}

specsBtn.addEventListener("click", () => {
  setCodeModalOpen(true);
});

closeCodeModalBtn.addEventListener("click", () => {
  setCodeModalOpen(false);
});

codeModal.addEventListener("click", (e) => {
  if (e.target === codeModal) setCodeModalOpen(false);
});

codeTabGroup.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-code-tab]");
  if (!btn) return;
  const show = () => {
    activeCodeTab = btn.dataset.codeTab;
    codeTabGroup.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-selected", String(b === btn));
    });
    setCodeModalOpen(true);
  };
  if (btn.dataset.codeTab === "react") withPro("The React component", show);
  else show();
});

copyCodeBtn.addEventListener("click", async () => {
  const text = codePreview.textContent || "";
  try {
    await navigator.clipboard.writeText(text);
    flashLabel(copyCodeLabel, "Copied", "Copy code");
  } catch {
    flashLabel(copyCodeLabel, "Copy is blocked", "Copy code");
  }
});

function handleExportPng() {
  const snapshot = engine.getSnapshotData();
  const themeStyle = THEME_PALETTES[state.theme] || THEME_PALETTES.paper;
  exportPosterPng({
    snapshot,
    typeLayerEl,
    themeStyle,
    uppercase: state.uppercase,
  });
  toast("PNG saved to your downloads");
}

exportPngBtn.addEventListener("click", handleExportPng);

exportSvgBtn.addEventListener("click", () => withPro("SVG export", () => {
  const snapshot = engine.getSnapshotData();
  const themeStyle = THEME_PALETTES[state.theme] || THEME_PALETTES.paper;
  exportPosterSvg({
    snapshot,
    typeLayerEl,
    themeStyle,
    uppercase: state.uppercase,
  });
  toast("SVG saved to your downloads");
}));

recordClipBtn.addEventListener("click", () => withPro("Video export", async () => {
  if (recordClipBtn.disabled) return;
  recordClipBtn.disabled = true;
  const themeStyle = THEME_PALETTES[state.theme] || THEME_PALETTES.paper;
  const result = await recordKineticClip({
    engine,
    typeLayerEl,
    themeStyle,
    uppercase: state.uppercase,
    durationMs: 5000,
    onProgress(secsLeft) {
      recordLabel.textContent = `Recording ${secsLeft}s…`;
    },
  });
  recordClipBtn.disabled = false;
  if (result.ok) {
    recordLabel.textContent = "5s video";
    toast("Video saved to your downloads");
  } else {
    recordLabel.textContent = "5s video";
    toast("This browser can't record video. Try Chrome or Safari.");
  }
}));

// Stage pointer & touch interactions
stageEl.addEventListener("pointerdown", (e) => {
  const glyphEl = e.target.closest('[data-glyph="true"]');
  if (glyphEl) {
    stageEl.setPointerCapture(e.pointerId);
    engine.grabGlyphAt(glyphEl, e.clientX, e.clientY);
  } else {
    engine.updatePointer(e.clientX, e.clientY, true);
    engine.triggerPulse(
      e.clientX - engine.stageRect.left,
      e.clientY - engine.stageRect.top
    );
  }
});

stageEl.addEventListener("pointermove", (e) => {
  engine.updatePointer(e.clientX, e.clientY, true);
});

stageEl.addEventListener("pointerup", (e) => {
  if (stageEl.hasPointerCapture(e.pointerId)) {
    stageEl.releasePointerCapture(e.pointerId);
  }
  engine.releasePointer();
});

stageEl.addEventListener("pointercancel", () => {
  engine.releasePointer();
});

stageEl.addEventListener("pointerleave", () => {
  if (!engine.grabbed) {
    engine.releasePointer();
  }
});

// Keyboard accessibility on individual letters
typeLayerEl.addEventListener("keydown", (e) => {
  const glyphEl = e.target.closest('[data-glyph="true"]');
  if (!glyphEl) return;
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    const rect = glyphEl.getBoundingClientRect();
    engine.triggerPulse(
      rect.left - engine.stageRect.left + rect.width / 2,
      rect.top - engine.stageRect.top + rect.height / 2
    );
  }
});

// Global keyboard shortcuts
window.addEventListener("keydown", (e) => {
  const activeTag = document.activeElement?.tagName;
  const isTyping = activeTag === "INPUT" || activeTag === "TEXTAREA";

  if (e.key === "Escape") {
    if (!proModal.hidden) return closePro();
    if (!codeModal.hidden) {
      setCodeModalOpen(false);
      return;
    }
    if (!tunePopover.hidden) {
      setPopoverOpen(false);
      return;
    }
    if (engine.mode === "gravity") setMode("elastic");
    engine.reset();
    return;
  }

  if (state.route !== "studio" || !codeModal.hidden || !proModal.hidden) return;

  if (!isTyping && e.code === "Space" && !e.target.closest("button")) {
    e.preventDefault();
    engine.triggerPulse();
    return;
  }

  if (
    !isTyping &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    e.key.length === 1 &&
    e.key !== " " &&
    activeTag !== "INPUT"
  ) {
    phraseInput.focus();
  }
});

// Reduced motion support
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function applyReducedMotion(reduced) {
  document.documentElement.classList.toggle("reduced-motion", reduced);
  motionToggle.setAttribute("aria-pressed", String(reduced));
  motionLabel.textContent = reduced ? "Motion: Reduced" : "Motion: Full";
  engine.setReducedMotion(reduced);
  if (reduced && oscPath) oscPath.setAttribute("d", "M2 10 L74 10");
}

motionToggle.addEventListener("click", () => {
  const next = motionToggle.getAttribute("aria-pressed") !== "true";
  applyReducedMotion(next);
});

motionQuery.addEventListener("change", (e) => {
  applyReducedMotion(e.matches);
});

const UI_MODE_STORAGE_KEY = "typefling-ui-mode";
const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

uiModeToggle.addEventListener("click", () => {
  const next = state.uiMode === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(UI_MODE_STORAGE_KEY, next);
  } catch {}
  setUiMode(next, { pairInk: true });
});

colorSchemeQuery.addEventListener("change", (e) => {
  let saved = null;
  try {
    saved = localStorage.getItem(UI_MODE_STORAGE_KEY);
  } catch {}
  if (!saved) {
    setUiMode(e.matches ? "dark" : "light", { pairInk: true });
  }
});

soundToggle.addEventListener("click", () => {
  const next = soundToggle.getAttribute("aria-pressed") !== "true";
  soundToggle.setAttribute("aria-pressed", String(next));
  soundToggle.setAttribute("aria-label", next ? "Mute tactile sound" : "Enable tactile sound");
  sound.setEnabled(next);
  if (next) sound.playGrab();
});

// Resize & font load handling
const resizeObserver = new ResizeObserver(() => {
  engine.resizeCanvas();
});
resizeObserver.observe(stageEl);

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    engine.measureAnchors();
  });
}

// Live GitHub star count (unauthenticated public API, 5m stale window, truthful fallback)

showStars();

// Initialize
renderGallery();
renderStickers(stickersGridEl, STICKER_ITEMS);
renderStickers(emojiGridEl, EMOJI_ITEMS);
renderAnimations();

const sharedState = decodeSceneUrl();
const hasCustomUrlScene = Boolean(sharedState.phrase || sharedState.mode || sharedState.font || sharedState.theme);
// A shared link wins. Otherwise carry on from the last design made in this browser.
const lastScene = hasCustomUrlScene ? "" : String(recall().scene || "");
const urlState = lastScene ? { ...decodeSceneUrl(lastScene), uiMode: sharedState.uiMode } : sharedState;
if (lastScene && ["paper", "obsidian"].includes(urlState.theme)) urlState.theme = null; // these two follow light and dark
initPages();
initHome();
initShowcase();
initLibrary({ withPro });
initSubscribe();
initSectionObserver();
showPlanTag();
refreshLicense();
setRoute({ initial: true });
if (urlState.phrase) {
  phraseInput.value = urlState.phrase.slice(0, MAX_CHARS);
  state.phrase = phraseInput.value;
}
if (urlState.mode) setMode(urlState.mode);
if (urlState.font) setFont(urlState.font);
if (urlState.size) setSize(urlState.size);
if (urlState.tracking) setTracking(urlState.tracking);
if (urlState.uppercase) setUppercase(true);
let savedUiMode = null;
try {
  savedUiMode = localStorage.getItem(UI_MODE_STORAGE_KEY);
} catch {}
const resolvedUiMode = urlState.uiMode || savedUiMode || (colorSchemeQuery.matches ? "dark" : "light");

if (urlState.theme) {
  setTheme(urlState.theme);
} else if (resolvedUiMode === "dark") {
  setTheme("obsidian");
} else {
  setTheme(state.theme);
}
setUiMode(resolvedUiMode);

const initK =
  typeof urlState.stiffness === "number" && !Number.isNaN(urlState.stiffness)
    ? Math.max(90, Math.min(520, urlState.stiffness))
    : state.stiffness;
const initC =
  typeof urlState.damping === "number" && !Number.isNaN(urlState.damping)
    ? Math.max(6, Math.min(38, urlState.damping))
    : state.damping;
setSpring(initK, initC);

applyReducedMotion(motionQuery.matches);
updateCharCount(phraseInput.value.length);
renderPhrase(phraseInput.value, { entrance: true });

// Auto-showcase: cycles bottom dock modes on load until the user interacts
const DEMO_MODES = ["elastic", "wave", "orbit", "magnet"];
let demoIndex = 0;
let demoTimerId = null;
let autoDemoActive = !hasCustomUrlScene && !lastScene && !motionQuery.matches;

// Remember the design a moment after someone changes it.
let sceneTimer = 0;
const keepScene = () => { clearTimeout(sceneTimer); sceneTimer = setTimeout(() => remember({ scene: new URL(encodeSceneUrl(state)).search }), 300); };
for (const type of ["input", "click", "submit"]) VIEWS.studio.addEventListener(type, keepScene);
document.querySelector(".floating-dock-wrap").addEventListener("click", keepScene);
phraseInput.addEventListener("focus", () => { if (phraseInput.value === phraseInput.defaultValue) phraseInput.select(); });

function stopAutoDemo() {
  if (!autoDemoActive && demoTimerId === null) return;
  autoDemoActive = false;
  if (demoTimerId !== null) {
    clearInterval(demoTimerId);
    demoTimerId = null;
  }
}

function stepAutoDemo() {
  if (!autoDemoActive || state.route !== "studio" || engine.reducedMotion || document.visibilityState !== "visible") {
    return;
  }
  demoIndex = (demoIndex + 1) % DEMO_MODES.length;
  const nextMode = DEMO_MODES[demoIndex];
  setMode(nextMode);
  engine.triggerPulse();
}

if (autoDemoActive) {
  demoTimerId = setInterval(stepAutoDemo, 2200);
}

// Stop auto-showcase permanently on the first real user interaction
["pointerdown", "keydown", "input", "touchstart"].forEach((evt) => {
  window.addEventListener(evt, stopAutoDemo, { once: true, capture: true, passive: true });
});

// Random style die
const randomDieBtn = document.getElementById("random-die-btn");
const wfDieEl = document.getElementById("wf-die");
if (randomDieBtn) {
  let dieRx = -26;
  let dieRy = -35;
  const allSpecimens = SPECIMEN_COLLECTIONS.flatMap((g) => g.specimens);
  randomDieBtn.addEventListener("click", () => {
    if (wfDieEl && !engine.reducedMotion) {
      dieRx += 180 + Math.floor(Math.random() * 2) * 90;
      dieRy += 180 + Math.floor(Math.random() * 2) * 90;
      wfDieEl.style.transform = `rotateX(${dieRx}deg) rotateY(${dieRy}deg) scale3d(0.5, 0.5, 0.5)`;
    }
    const candidates = allSpecimens.filter((s) => s.id !== state.activeSpecimenId);
    const pick = candidates[Math.floor(Math.random() * candidates.length)] || allSpecimens[0];
    if (pick) applySpecimen(pick);
  });
}
