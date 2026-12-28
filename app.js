import { SpringEngine } from "./physics.js";
import { TactileSound } from "./sound.js";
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
import {
  SPECIMEN_COLLECTIONS,
  STICKER_ITEMS,
  EMOJI_ITEMS,
  ANIMATION_PRESETS,
} from "./specimens.js";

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
const introPngBtn = document.getElementById("intro-png-btn");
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
const viewHome = document.getElementById("view-home");
const viewLibrary = document.getElementById("view-library");
const playgroundSection = document.getElementById("playground");
const homeStageSlot = document.getElementById("home-stage-slot");
const libraryStageSlot = document.getElementById("library-stage-slot");
const promptForm = document.getElementById("prompt-form");
const promptInput = document.getElementById("prompt-input");
const promptChipsEl = document.getElementById("prompt-chips");
const homeExportCodeBtn = document.getElementById("home-export-code-btn");
const homeSavePngBtn = document.getElementById("home-save-png-btn");
const indexNavEl = document.getElementById("index-nav");
const tuneToggle = document.getElementById("tune-toggle");
const tunePopover = document.getElementById("tune-popover");
const githubLink = document.getElementById("github-link");
const githubStarsEl = document.getElementById("github-stars");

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
  onTelemetry(fps) {
    telemetryEl.textContent = `${state.mode.toUpperCase()} · k${engine.stiffness} · c${engine.damping} · ${fps}fps`;
  },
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
    empty.textContent = "Type something below to bring it to life";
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
    glyphRecords.push({ el: stickerEl, slotEl: slot, char: state.activeSticker.label });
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
  telemetryEl.textContent = `${mode.toUpperCase()} · k${engine.stiffness} · c${engine.damping}`;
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
    actionBtn.textContent = "Load first";
    actionBtn.addEventListener("click", () => {
      if (group.specimens[0]) {
        applySpecimen(group.specimens[0]);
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
        const snippet = `<Typefling phrase="${spec.phrase}" mode="${spec.mode}" k={${spec.k}} c={${spec.c}} font="${spec.font}" theme="${spec.theme}" />`;
        try {
          await navigator.clipboard.writeText(snippet);
          copyBtn.textContent = "Copied";
          card.dataset.copied = "true";
          setTimeout(() => {
            copyBtn.textContent = "Copy";
            delete card.dataset.copied;
          }, 1400);
        } catch {
          copyBtn.textContent = "Copied";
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
function renderStickers() {
  if (!stickersGridEl) return;
  stickersGridEl.innerHTML = "";
  for (const st of STICKER_ITEMS) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "specimen-tile";
    tile.dataset.stickerId = st.id;
    tile.setAttribute("aria-pressed", String(state.activeSticker?.id === st.id));

    const preview = document.createElement("div");
    preview.className = "tile-preview";
    preview.dataset.tileTheme = state.theme;
    preview.innerHTML = st.svg;

    const label = document.createElement("span");
    label.className = "tile-label";
    label.textContent = st.label;

    tile.append(preview, label);
    tile.addEventListener("click", () => {
      state.activeSticker = st;
      stickersGridEl.querySelectorAll(".specimen-tile").forEach((t) => {
        const active = t.dataset.stickerId === st.id;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-pressed", String(active));
      });
      renderPhrase(phraseInput.value, { entrance: true });
      stageEl.scrollIntoView({ behavior: engine.reducedMotion ? "auto" : "smooth", block: "center" });
    });
    stickersGridEl.appendChild(tile);
  }
}

if (clearStickerBtn) {
  clearStickerBtn.addEventListener("click", () => {
    state.activeSticker = null;
    stickersGridEl?.querySelectorAll(".specimen-tile").forEach((t) => {
      t.classList.remove("is-active");
      t.setAttribute("aria-pressed", "false");
    });
    renderPhrase(phraseInput.value, { entrance: false });
  });
}

function renderEmoji() {
  if (!emojiGridEl) return;
  emojiGridEl.innerHTML = "";
  for (const em of EMOJI_ITEMS) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "specimen-tile";

    const preview = document.createElement("div");
    preview.className = "tile-preview";
    preview.dataset.tileTheme = state.theme;
    const span = document.createElement("span");
    span.className = "emoji-tile-glyph";
    span.textContent = em.char;
    preview.appendChild(span);

    const label = document.createElement("span");
    label.className = "tile-label";
    label.textContent = em.label;

    tile.append(preview, label);
    tile.addEventListener("click", () => {
      const nextPhrase = `${em.char} ${phraseInput.value.replace(/^[\p{Emoji}\s]+/u, "").trim() || "Typefling"}`.slice(0, MAX_CHARS);
      phraseInput.value = nextPhrase;
      updateCharCount(nextPhrase.length);
      renderPhrase(nextPhrase, { entrance: true });
      stageEl.scrollIntoView({ behavior: engine.reducedMotion ? "auto" : "smooth", block: "center" });
    });
    emojiGridEl.appendChild(tile);
  }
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
  if (stickersGridEl) {
    stickersGridEl.querySelectorAll(".specimen-tile").forEach((t) => {
      const active = scene.sticker && t.dataset.stickerId === scene.sticker.id;
      t.classList.toggle("is-active", Boolean(active));
      t.setAttribute("aria-pressed", String(Boolean(active)));
    });
  }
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

if (promptForm) {
  const submitHeroPrompt = (e) => {
    if (e) e.preventDefault();
    applyPrompt(promptInput.value);
    setRoute("library");
  };
  promptForm.addEventListener("submit", submitHeroPrompt);
  const promptSubmitBtn = document.getElementById("prompt-submit-btn");
  if (promptSubmitBtn) {
    promptSubmitBtn.addEventListener("click", submitHeroPrompt);
  }
}

// View Routing (Home vs Library / Shortcuts)
function setRoute(route) {
  const isLib = route === "library" || route === "shortcuts";
  state.route = route;
  document.documentElement.dataset.route = isLib ? "library" : "home";
  if (window.location.hash !== `#${route}`) {
    history.replaceState(null, "", `#${route}`);
  }
  viewHome.hidden = isLib;
  viewLibrary.hidden = !isLib;

  if (libraryStageSlot && playgroundSection && playgroundSection.parentElement !== libraryStageSlot) {
    libraryStageSlot.appendChild(playgroundSection);
  }

  document.querySelectorAll("[data-route]").forEach((el) => {
    if (el.classList.contains("nav-link")) {
      el.classList.toggle("is-active", el.dataset.route === route);
    }
  });

  requestAnimationFrame(() => {
    engine.resizeCanvas();
    engine.measureAnchors();
  });

  if (isLib) {
    if (route === "shortcuts") {
      document.getElementById("shortcuts")?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  } else {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

document.addEventListener("click", (e) => {
  const routeBtn = e.target.closest("[data-route]");
  if (!routeBtn) return;
  const route = routeBtn.dataset.route;
  if (route) {
    e.preventDefault();
    setRoute(route);
    history.replaceState(null, "", `#${route}`);
  }
});

// Sticky "On this page" Section Index Observer
function initSectionObserver() {
  const sections = [
    "playground",
    ...SPECIMEN_COLLECTIONS.map((g) => g.id),
    "stickers-section",
    "emoji-section",
    "animations-section",
    "shortcuts",
  ]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          indexNavEl.querySelectorAll(".index-link").forEach((link) => {
            if (link.dataset.section === id) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        }
      }
    },
    { rootMargin: "-20% 0px -60% 0px", threshold: 0.05 }
  );

  sections.forEach((sec) => observer.observe(sec));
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
    flashLabel(shareLabel, "link copied!", "share link");
  } catch {
    flashLabel(shareLabel, "URL updated", "share link");
  }
});

shareXBtn.addEventListener("click", () => {
  const shareUrl = encodeSceneUrl(state);
  const text = `Made "${state.phrase || "kinetic type"}" in Typefling — grab, fling & bend letters with spring physics`;
  const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
  window.open(intentUrl, "_blank", "noopener,noreferrer");
});

let activeCodeTab = "html";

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
  activeCodeTab = btn.dataset.codeTab;
  codeTabGroup.querySelectorAll(".seg-btn").forEach((b) => {
    const active = b === btn;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-selected", String(active));
  });
  renderCodePreview();
});

copyCodeBtn.addEventListener("click", async () => {
  const text = codePreview.textContent || "";
  try {
    await navigator.clipboard.writeText(text);
    flashLabel(copyCodeLabel, "Copied!", "Copy Code");
  } catch {
    flashLabel(copyCodeLabel, "Ready", "Copy Code");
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
}

exportPngBtn.addEventListener("click", handleExportPng);
introPngBtn.addEventListener("click", handleExportPng);

exportSvgBtn.addEventListener("click", () => {
  const snapshot = engine.getSnapshotData();
  const themeStyle = THEME_PALETTES[state.theme] || THEME_PALETTES.paper;
  exportPosterSvg({
    snapshot,
    typeLayerEl,
    themeStyle,
    uppercase: state.uppercase,
  });
});

recordClipBtn.addEventListener("click", async () => {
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
    flashLabel(recordLabel, "Clip saved!", "Record 5s clip");
  } else {
    flashLabel(recordLabel, "Unsupported", "Record 5s clip");
  }
});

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
const GITHUB_REPO_API = "https://api.github.com/repos/ashishgowdamj/Typefling";
const STAR_REFRESH_MS = 5 * 60 * 1000;
let lastStarFetchAt = 0;
let starFetchInFlight = false;

function formatStarCount(count) {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(count);
}

async function refreshGithubStars({ force = false } = {}) {
  if (!githubStarsEl || !githubLink || starFetchInFlight) return;
  const now = Date.now();
  if (!force && lastStarFetchAt > 0 && now - lastStarFetchAt < STAR_REFRESH_MS) {
    return;
  }

  starFetchInFlight = true;
  try {
    const res = await fetch(GITHUB_REPO_API, {
      cache: "no-store",
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (typeof data.stargazers_count === "number") {
      const formatted = formatStarCount(data.stargazers_count);
      githubStarsEl.textContent = formatted;
      githubLink.setAttribute(
        "aria-label",
        `View Typefling on GitHub (${data.stargazers_count} stars)`
      );
      return;
    }
    throw new Error("Missing stargazers_count");
  } catch {
    githubStarsEl.textContent = "GitHub";
    githubLink.setAttribute("aria-label", "View Typefling on GitHub");
  } finally {
    lastStarFetchAt = Date.now();
    starFetchInFlight = false;
  }
}

refreshGithubStars({ force: true });
setInterval(() => {
  if (document.visibilityState === "visible") {
    refreshGithubStars();
  }
}, STAR_REFRESH_MS);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    refreshGithubStars();
  }
});

// Initialize
renderGallery();
renderStickers();
renderEmoji();
renderAnimations();
initSectionObserver();

const urlState = decodeSceneUrl();
const hasCustomUrlScene = Boolean(urlState.phrase || urlState.mode || urlState.font || urlState.theme);
const hashRoute = window.location.hash.replace("#", "");
if (hasCustomUrlScene || hashRoute === "library" || hashRoute === "shortcuts") {
  setRoute(hashRoute === "shortcuts" ? "shortcuts" : "library");
} else {
  setRoute("home");
}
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
let autoDemoActive = !hasCustomUrlScene && !motionQuery.matches;

function stopAutoDemo() {
  if (!autoDemoActive && demoTimerId === null) return;
  autoDemoActive = false;
  if (demoTimerId !== null) {
    clearInterval(demoTimerId);
    demoTimerId = null;
  }
}

function stepAutoDemo() {
  if (!autoDemoActive || engine.reducedMotion || document.visibilityState !== "visible") {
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

// Winkfold-style Hero Inline Badge & 3D Randomize Die
const heroBadgeBtn = document.getElementById("hero-badge-btn");
if (heroBadgeBtn) {
  const badges = ["T", "F", "✦", "⚡", "🚀", "🪩"];
  let badgeIdx = 0;
  heroBadgeBtn.addEventListener("click", () => {
    badgeIdx = (badgeIdx + 1) % badges.length;
    heroBadgeBtn.textContent = badges[badgeIdx];
    engine.triggerPulse();
  });
}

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

// Winkfold-style Hero Physics Floor (draggable, flingable kinetic pieces on #home)
const heroFloorEl = document.getElementById("hero-physics-floor");
if (heroFloorEl) {
  const floorSpecs = [
    { char: "T", tone: "gold", rot: -8 },
    { char: "y", tone: "", rot: 6 },
    { char: "p", tone: "cobalt", rot: -5 },
    { char: "e", tone: "", rot: 9 },
    { char: "⚡", tone: "", rot: -10 },
    { char: "🚀", tone: "matcha", rot: 7 },
    { char: "✦", tone: "gold", rot: -4 },
  ];

  const pieces = [];
  let grabbedPiece = null;
  let grabDx = 0;
  let grabDy = 0;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let lastPtrT = 0;

  function initFloorPieces() {
    const fw = heroFloorEl.clientWidth || window.innerWidth;
    const fh = heroFloorEl.clientHeight || window.innerHeight - 58;
    const size = 64;
    const gap = Math.min(28, Math.max(10, (fw - floorSpecs.length * size) / (floorSpecs.length + 1)));
    const totalW = floorSpecs.length * size + (floorSpecs.length - 1) * gap;
    const startX = Math.max(12, (fw - totalW) / 2);

    floorSpecs.forEach((spec, idx) => {
      const el = document.createElement("div");
      el.className = "wf-floor-piece";
      if (spec.tone) el.dataset.tone = spec.tone;
      el.textContent = spec.char;
      heroFloorEl.appendChild(el);

      const piece = {
        el,
        x: startX + idx * (size + gap),
        y: Math.max(0, fh - size - 14 - (idx % 2) * 18),
        vx: 0,
        vy: 0,
        rot: spec.rot,
        vr: 0,
        size,
      };
      pieces.push(piece);

      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        grabbedPiece = piece;
        const rect = heroFloorEl.getBoundingClientRect();
        grabDx = e.clientX - rect.left - piece.x;
        grabDy = e.clientY - rect.top - piece.y;
        lastPtrX = e.clientX;
        lastPtrY = e.clientY;
        lastPtrT = performance.now();
        piece.vx = 0;
        piece.vy = 0;
        sound.playGrab();
      });

      el.addEventListener("pointermove", (e) => {
        if (grabbedPiece !== piece) return;
        const rect = heroFloorEl.getBoundingClientRect();
        const now = performance.now();
        const dt = Math.max(8, now - lastPtrT) / 1000;
        piece.vx = ((e.clientX - lastPtrX) / dt) * 0.45;
        piece.vy = ((e.clientY - lastPtrY) / dt) * 0.45;
        piece.x = e.clientX - rect.left - grabDx;
        piece.y = e.clientY - rect.top - grabDy;
        lastPtrX = e.clientX;
        lastPtrY = e.clientY;
        lastPtrT = now;
      });

      const release = () => {
        if (grabbedPiece !== piece) return;
        grabbedPiece = null;
        piece.vr = Math.max(-180, Math.min(180, piece.vx * 0.15));
        sound.playRelease(Math.hypot(piece.vx, piece.vy));
      };
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
    });
  }

  initFloorPieces();

  let lastFloorFrame = performance.now();
  function stepFloor(now) {
    const dt = Math.min(0.032, (now - lastFloorFrame) / 1000);
    lastFloorFrame = now;

    if (state.route === "home" || !state.route) {
      const fw = heroFloorEl.clientWidth || window.innerWidth;
      const fh = heroFloorEl.clientHeight || window.innerHeight - 58;
      const gravity = engine.reducedMotion ? 0 : 1250;

      for (const p of pieces) {
        if (p !== grabbedPiece && !engine.reducedMotion) {
          p.vy += gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
          p.vr *= 0.96;

          const floorY = fh - p.size - 12;
          if (p.y > floorY) {
            p.y = floorY;
            p.vy = -p.vy * 0.48;
            p.vx *= 0.86;
            if (Math.abs(p.vy) < 18) p.vy = 0;
          }
          if (p.y < 8) {
            p.y = 8;
            p.vy = -p.vy * 0.5;
          }
          if (p.x < 8) {
            p.x = 8;
            p.vx = -p.vx * 0.6;
          } else if (p.x > fw - p.size - 8) {
            p.x = fw - p.size - 8;
            p.vx = -p.vx * 0.6;
          }
        }
        p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.rot.toFixed(1)}deg)`;
      }
    }
    requestAnimationFrame(stepFloor);
  }
  requestAnimationFrame(stepFloor);
}
