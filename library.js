/** Library page: letter packs, the word maker, and downloads. Everything is made in the browser. */
import { CHARS, PACKS, PALETTES, SHAPES, TOTAL, charName, cleanWord, initialsSvg, letterSvg, packById, wordSvg } from "./packs.js";
import { access, onAccessChange } from "./pro.js";
import { askLink, copyText, sponsorLine } from "./pages.js";
import { SITE_URL, SPONSOR_SPOTS } from "./config.js";
import { recall, remember } from "./remember.js";
import { toast } from "./toast.js";

const $ = (s, root = document) => root.querySelector(s);
const uri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
const FIRST = 10;
/** The palette and shape picked in the bar. Every picture and download uses them. */
const look = { palette: "original", shape: "none" };
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function save(blob, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 15000);
  toast(`Saved ${name}`);
}
const saveSvg = (svg, name) => save(new Blob([svg], { type: "image/svg+xml" }), `${name}.svg`);

async function savePng(svg, name, height) {
  const img = new Image();
  img.src = uri(svg);
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.height = height;
  canvas.width = Math.round((height * img.naturalWidth) / img.naturalHeight);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  save(await new Promise((r) => canvas.toBlob(r, "image/png")), `${name}.png`);
}

/* A plain ZIP writer: files are stored, not compressed. */
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc32 = (bytes) => { let c = ~0; for (const b of bytes) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };
export function zip(files) {
  const enc = new TextEncoder(), parts = [], index = [];
  let offset = 0;
  const now = new Date(), time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const head = (sig, size, set) => { const v = new DataView(new ArrayBuffer(size)); v.setUint32(0, sig, true); set(v); return new Uint8Array(v.buffer); };
  for (const [path, text] of files) {
    const name = enc.encode(path), data = enc.encode(text), crc = crc32(data);
    const common = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 6, time, true); v.setUint16(o + 8, date, true); v.setUint32(o + 10, crc, true); v.setUint32(o + 14, data.length, true); v.setUint32(o + 18, data.length, true); v.setUint16(o + 22, name.length, true); };
    const at = offset;
    parts.push(head(0x04034b50, 30, (v) => common(v, 4)), name, data);
    index.push(head(0x02014b50, 46, (v) => { v.setUint16(4, 20, true); common(v, 6); v.setUint32(42, at, true); }), name);
    offset += 30 + name.length + data.length;
  }
  const size = index.reduce((n, p) => n + p.length, 0);
  return new Blob([...parts, ...index, head(0x06054b50, 22, (v) => { v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, offset, true); })], { type: "application/zip" });
}
const licenceNote = (packs) => `Typefling letter packs: ${packs.map((p) => p.name).join(", ")}\n${SITE_URL}\n\nEach character comes twice: "animated" moves on its own, "still" does not.\nThe animated files need no JavaScript and stop for people who ask for less motion. (Race track keeps moving; use its still files instead.)\nUse them with <img src="a.svg" alt="A"> or paste the SVG into your page.\nWhat you can do with them: ${SITE_URL}/terms/\n`;
const packFiles = (p, root = "") => ["animated", "still"].flatMap((kind) => CHARS.map((c) => [`${root}${p.id}/${kind}/${charName(c)}.svg`, letterSvg(p.id, c, { ...look, animated: kind === "animated" })]));

const DOWN = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.500v7.500M4.750 7L8 10.250 11.250 7M2.750 13.250h10.500" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const proTag = (p) => (p.pro ? '<span class="tf-pro">Pro</span>' : "");

export function initLibrary({ withPro }) {
  const last = recall();
  if (Object.hasOwn(PALETTES, last.palette)) look.palette = last.palette;
  if (SHAPES.includes(last.shape)) look.shape = last.shape;
  const gate = (pack, what, run) => (pack.pro ? withPro(what, run) : run());

  /* Packs */
  $("#lib-count").textContent = `${TOTAL} SVGs`;
  $("#lib-packs").textContent = `${PACKS.length} packs`;
  $("#lib-all").textContent = `all ${TOTAL} SVGs (.zip)`;
  $("#pack-list").innerHTML = PACKS.map((p) => `<section class="tf-pack" id="pack-${p.id}">
    <div class="tf-pack-head"><h2><a href="/packs/${p.id}/">${p.name}</a></h2><span>${CHARS.length} characters</span>${proTag(p)}<button type="button" class="collection-action" data-zip="${p.id}">${DOWN}Download ZIP</button></div>
    <div class="tf-pack-about"><p>${p.about}</p><div class="tf-pack-trio" aria-hidden="true">${["A", "B", "C"].map((c) => `<img alt="" width="46" height="46" src="${uri(letterSvg(p.id, c, { ...look, animated: false }))}">`).join("")}</div></div>
    ${SPONSOR_SPOTS.find((s) => s.id === p.id)?.sponsor ? `<div class="tf-sponsor-row"><span>Sponsor</span>${sponsorLine(p.id)}</div>` : ""}
    <div class="tf-letters" data-pack="${p.id}">${CHARS.slice(0, FIRST).map((c) => cell(p, c)).join("")}</div>
    <button type="button" class="tf-more" data-more="${p.id}">Show all ${CHARS.length}</button>
  </section>`).join("");
  $("#pack-index").innerHTML = `<a href="/library/#word-maker" class="index-link" data-section="word-maker" aria-current="location">Word maker</a><a href="/library/#initials" class="index-link" data-section="initials">Initials</a>` + PACKS.map((p) => `<a href="/library/#pack-${p.id}" class="index-link" data-section="pack-${p.id}">${p.name}</a>`).join("");
  function cell(p, c) {
    const name = `${p.name} ${charName(c)}`;
    return `<div class="tf-cell"><button type="button" class="tf-letter" data-char="${c.replace("&", "&amp;")}" aria-label="${p.name} ${charName(c)}"><img alt="" width="64" height="64" loading="lazy" src="${uri(letterSvg(p.id, c, { ...look, animated: false }))}"><span>${c.replace("&", "&amp;")}</span></button><div class="tf-quick"><button type="button" data-quick="copy" aria-label="Copy ${name}">copy</button><i>·</i><button type="button" data-quick="svg" aria-label="Download ${name}">svg</button></div></div>`;
  }

  // Letters move while a pack is on screen, unless the visitor chose Still.
  let moving = typeof last.moving === "boolean" ? last.moving : !reduced.matches;
  const seen = new Set();
  function paint(grid) {
    const on = moving && seen.has(grid);
    if (grid.dataset.on === String(on) && !grid.dataset.stale) return;
    grid.dataset.on = on;
    delete grid.dataset.stale;
    grid.querySelectorAll(".tf-letter").forEach((b) => { b.firstElementChild.src = uri(letterSvg(grid.dataset.pack, b.dataset.char, { ...look, animated: on })); });
  }
  const watch = new IntersectionObserver((entries) => entries.forEach((e) => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); paint(e.target); }), { rootMargin: "60px" });
  document.querySelectorAll(".tf-letters").forEach((g) => watch.observe(g));
  const setMoving = (on) => {
    moving = on;
    document.querySelectorAll("#lib-motion button").forEach((b) => b.setAttribute("aria-pressed", (b.value === "animated") === moving));
    document.querySelectorAll(".tf-letters").forEach(paint);
    paintWord();
    paintNames();
  };
  $("#lib-motion").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { setMoving(b.value === "animated"); remember({ moving }); } });

  $("#pack-list").addEventListener("click", (e) => {
    const zipBtn = e.target.closest("[data-zip]"), more = e.target.closest("[data-more]"), quick = e.target.closest("[data-quick]"), letter = e.target.closest(".tf-letter");
    if (zipBtn) {
      const p = packById(zipBtn.dataset.zip);
      gate(p, `The ${p.name} pack`, () => save(zip([["README.txt", licenceNote([p])], ...packFiles(p)]), `typefling-${p.id}.zip`));
    } else if (more) {
      const p = packById(more.dataset.more), grid = more.previousElementSibling, open = grid.childElementCount > FIRST;
      if (open) [...grid.children].slice(FIRST).forEach((el) => el.remove());
      else { grid.insertAdjacentHTML("beforeend", CHARS.slice(FIRST).map((c) => cell(p, c)).join("")); grid.dataset.stale = "1"; paint(grid); }
      more.textContent = open ? `Show all ${CHARS.length}` : "Show fewer";
    } else if (quick) {
      const p = packById(quick.closest("[data-pack]").dataset.pack), ch = quick.closest(".tf-cell").firstElementChild.dataset.char;
      gate(p, `The ${p.name} pack`, async () => {
        const svg = letterSvg(p.id, ch, { ...look, animated: moving });
        if (quick.dataset.quick === "svg") return saveSvg(svg, `${p.id}-${charName(ch)}`);
        quick.textContent = (await copyText(quick, svg)) ? "copied" : "blocked";
        setTimeout(() => { quick.textContent = "copy"; }, 1400);
      });
    } else if (letter) openLetter(letter.closest("[data-pack]").dataset.pack, letter.dataset.char);
  });
  $("#lib-all").addEventListener("click", () => withPro("The full library", () => save(zip([["README.txt", licenceNote(PACKS)], ...PACKS.flatMap((p) => packFiles(p, "typefling/"))]), "typefling-library.zip")));
  $("#lib-ask").href = askLink(`I'm choosing an animated SVG letter pack from ${SITE_URL}. The packs are: ${PACKS.map((p) => `${p.name} (${p.about})`).join(" ")} Ask me what I'm making, then recommend one and say why.`);

  /* Word maker */
  const word = { pack: PACKS.some((p) => p.id === last.pack) ? last.pack : "googly" }, input = $("#word-input");
  if (typeof last.word === "string" && last.word.trim()) input.value = last.word.slice(0, 16);
  for (const el of [input, $("#name-input")]) el.addEventListener("focus", () => { if (el.value === el.defaultValue) el.select(); });
  $("#word-packs").innerHTML = PACKS.map((p) => `<button type="button" value="${p.id}" aria-pressed="${p.id === word.pack}"><img alt="" width="22" height="22" src="${uri(letterSvg(p.id, "A", { animated: false }))}">${p.name}${proTag(p)}</button>`).join("");
  const wordText = () => cleanWord(input.value).trim() || "HELLO";
  function paintWord() {
    const text = wordText(), dropped = [...input.value].some((c) => c.trim() && !cleanWord(c));
    $("#word-stage").innerHTML = `<img alt="${text.replace(/&/g, "&amp;")} in ${packById(word.pack).name} letters" src="${uri(wordSvg(word.pack, text, { palette: look.palette, animated: moving }))}">`;
    // Say which buttons need Pro before anyone presses them.
    const pro = packById(word.pack).pro;
    for (const b of $("#word-actions").children) { b.querySelector(".tf-pro")?.remove(); if (pro || (moving && b.value !== "png")) b.insertAdjacentHTML("beforeend", '<span class="tf-pro">Pro</span>'); }
    $("#word-note").textContent = dropped ? "Letters, numbers and ! ? & # work. Anything else is left out." : "";
  }
  input.addEventListener("input", () => { paintWord(); remember({ word: input.value }); });
  $("#word-packs").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    word.pack = b.value;
    remember({ pack: word.pack });
    $("#word-packs").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    paintWord();
  });
  $("#word-actions").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const p = packById(word.pack), text = wordText(), name = `${p.id}-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "word"}`;
    const svg = wordSvg(p.id, text, { palette: look.palette, animated: moving });
    if (b.value === "png") gate(p, `${p.name} words`, () => savePng(wordSvg(p.id, text, { palette: look.palette, animated: false }), name, 592));
    // A still word from a free pack is free. Moving words are Pro.
    else (moving || p.pro ? withPro : (_, run) => run())(moving ? "A moving word" : `${p.name} words`, async () => {
      if (b.value === "svg") saveSvg(svg, name);
      else if (!(await copyText(b, svg))) $("#word-note").textContent = "Copying is blocked in this browser. Download it instead.";
    }, moving && !p.pro ? { label: "Get the still one free", run: () => saveSvg(wordSvg(p.id, text, { palette: look.palette, animated: false }), `${name}-still`) } : undefined);
  });

  /* Initials */
  const who = { pack: "any", letters: 1 }, names = $("#name-input");
  $("#name-packs").innerHTML = `<button type="button" value="any" aria-pressed="true">Mix of free packs</button>` + PACKS.map((p) => `<button type="button" value="${p.id}" aria-pressed="false">${p.name}${proTag(p)}</button>`).join("");
  const nameList = () => { const list = names.value.split(",").map((n) => n.trim()).filter(Boolean).slice(0, 12); return list.length ? list : ["Maria"]; };
  const nameSvg = (n, on = moving) => initialsSvg(n, { pack: who.pack, letters: who.letters, palette: look.palette, shape: look.shape === "none" ? "squircle" : look.shape, animated: on, size: 128 });
  function paintNames() {
    $("#name-stage").innerHTML = nameList().map((n) => `<figure><img width="64" height="64" alt="" src="${uri(nameSvg(n))}"><figcaption></figcaption></figure>`).join("");
    $("#name-stage").querySelectorAll("figcaption").forEach((el, i) => { el.textContent = nameList()[i]; });
    $("#name-note").textContent = "";
  }
  names.addEventListener("input", paintNames);
  const press = (box, b) => box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  $("#name-packs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { who.pack = b.value; press($("#name-packs"), b); paintNames(); } });
  $("#name-letters").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { who.letters = Number(b.value); press($("#name-letters"), b); paintNames(); } });
  $("#name-actions").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const list = nameList(), pro = who.pack !== "any" && packById(who.pack).pro;
    const slug = (n, i) => n.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `name-${i + 1}`;
    (pro ? withPro : (_, run) => run())(`${pro ? packById(who.pack).name : ""} initials`, async () => {
      if (b.value === "link") {
        if (pro) { $("#name-note").textContent = "Image links work with the free packs. Download the files for this one."; return; }
        const q = new URLSearchParams({ name: list[0] });
        if (who.pack !== "any") q.set("pack", who.pack);
        if (who.letters === 2) q.set("letters", "2");
        if (look.palette !== "original") q.set("palette", look.palette);
        if (look.shape !== "none") q.set("shape", look.shape);
        if (!moving) q.set("animated", "false");
        const ok = await copyText(b, `${SITE_URL}/api/initials?${q}`);
        $("#name-note").textContent = ok ? `Copied a link for ${list[0]}. Swap the name in it for anyone else.` : "Copying is blocked in this browser.";
      } else if (list.length === 1) saveSvg(nameSvg(list[0]), `initials-${slug(list[0], 0)}`);
      else { const used = new Set(); save(zip(list.map((n, i) => { let s = slug(n, i); if (used.has(s)) s += `-${i + 1}`; used.add(s); return [`${s}.svg`, nameSvg(n)]; })), "typefling-initials.zip"); }
    });
  });

  /* The bar: shape and palette for the whole page */
  $("#look-shapes").innerHTML = SHAPES.map((s) => `<button type="button" value="${s}" aria-pressed="${s === "none"}"><i class="is-${s}" aria-hidden="true"></i>${s === "none" ? "Plain" : s[0].toUpperCase() + s.slice(1)}</button>`).join("");
  const shapeName = (s) => (s === "none" ? "Plain" : s[0].toUpperCase() + s.slice(1));
  document.querySelectorAll('[data-look="palette"]').forEach((el) => { el.innerHTML = Object.entries(PALETTES).map(([id, p]) => `<option value="${id}">${p.name}</option>`).join(""); });
  document.querySelectorAll('[data-look="shape"]').forEach((el) => { el.innerHTML = SHAPES.map((s) => `<option value="${s}">${shapeName(s)}</option>`).join(""); });
  function restyle() {
    const set = PALETTES[look.palette].colors || PACKS[0].colors;
    document.querySelectorAll("[data-look]").forEach((el) => { el.value = look[el.dataset.look]; });
    $("#look-shapes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.value === look.shape));
    $("#look-dots").innerHTML = set.slice(0, 4).map((c) => `<i style="background:${c}"></i>`).join("");
    document.querySelectorAll(".tf-letters").forEach((g) => { g.dataset.stale = "1"; paint(g); });
    document.querySelectorAll(".tf-pack-trio").forEach((t) => [...t.children].forEach((img, i) => { img.src = uri(letterSvg(t.closest(".tf-pack").id.slice(5), "ABC"[i], { palette: look.palette, animated: false })); }));
    paintWord();
    paintNames();
  }
  $("#look-shapes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { look.shape = b.value; restyle(); remember({ shape: look.shape }); } });
  document.querySelectorAll("[data-look]").forEach((el) => el.addEventListener("change", () => { look[el.dataset.look] = el.value; restyle(); remember({ [el.dataset.look]: el.value }); }));

  /* One letter up close */
  const dialog = $("#letter-dialog"), one = {};
  function openLetter(packId, ch) {
    Object.assign(one, { pack: packById(packId), ch, color: "", animated: moving });
    paintOne();
    dialog.showModal();
  }
  function paintOne() {
    const { pack, ch, color, animated } = one, set = PALETTES[look.palette].colors || pack.colors, base = set[CHARS.indexOf(ch) % set.length];
    $("#letter-title").innerHTML = `${pack.name} ${ch.replace("&", "&amp;")} ${proTag(pack)}`;
    $("#letter-stage").innerHTML = `<img alt="${pack.name} ${charName(ch)}" src="${uri(letterSvg(pack.id, ch, { ...look, color, animated }))}">`;
    $("#letter-colors").innerHTML = set.map((c) => `<button type="button" value="${c}" style="--c:${c}" aria-label="Colour ${c}" aria-pressed="${c === (color || base)}"></button>`).join("") + `<label style="--c:${color || base}"><span class="sr-only">Any colour</span><input type="color" value="${color || base}"></label>`;
    $("#letter-motion").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", (b.value === "animated") === animated));
    $("#letter-note").textContent = "";
  }
  $("#letter-colors").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { one.color = b.value; paintOne(); } });
  $("#letter-colors").addEventListener("change", (e) => { if (e.target.type === "color") { one.color = e.target.value; paintOne(); } });
  $("#letter-motion").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { one.animated = b.value === "animated"; paintOne(); } });
  $("#letter-actions").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { pack, ch, color, animated } = one, name = `${pack.id}-${charName(ch)}`;
    // The Pro window can't sit above an open dialog, so step out of the way first.
    if (pack.pro && !access().pro) dialog.close();
    gate(pack, `The ${pack.name} pack`, async () => {
      if (b.value === "svg") saveSvg(letterSvg(pack.id, ch, { ...look, color, animated }), name);
      else if (b.value === "png") savePng(letterSvg(pack.id, ch, { ...look, color, animated: false }), name, 1024);
      else if (!(await copyText(b, letterSvg(pack.id, ch, { ...look, color, animated })))) $("#letter-note").textContent = "Copying is blocked in this browser. Download it instead.";
    });
  });
  dialog.addEventListener("click", (e) => { if (e.target === dialog || e.target.closest("[data-close]")) dialog.close(); });

  onAccessChange(() => document.documentElement.classList.toggle("has-pro", access().pro));
  document.documentElement.classList.toggle("has-pro", access().pro);
  setMoving(moving);
  restyle();
}

/** A row of mixed letters for the home page. */
export function initShowcase() {
  $("#home-letters").innerHTML = PACKS.map((p, i) => `<a href="/library/#pack-${p.id}" aria-label="${p.name} pack"><img alt="" width="96" height="96" loading="lazy" src="${uri(letterSvg(p.id, "TYPEFLINGABC"[i], { animated: !reduced.matches }))}"><span>${p.name}</span></a>`).join("");
  document.querySelectorAll("[data-total]").forEach((el) => { el.textContent = TOTAL; });
}
