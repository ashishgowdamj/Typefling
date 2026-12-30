/** Docs, Pricing and Sponsor pages. */
import { CONTACT_URL, LEGAL, LINKS, PAYMENTS, PLANS, QUOTES, REPO_URL, USED_BY, SITE_URL, SPONSOR_SPOTS, STATS, TRIAL_DAYS } from "./config.js";
import { PACKS, letterSvg } from "./packs.js";
import { access, activate, checkoutLink, finishPurchase, onAccessChange, removeLicense, startTrial } from "./pro.js";

const $ = (s, root = document) => root.querySelector(s);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ARROW = '<svg class="tf-arrow" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3.500 8.500l5-5M4.250 3.500H8.500v4.250" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const COPY_ICON = '<span class="tf-copy-icon"><svg class="tf-sheets" viewBox="0 0 18 18" fill="none"><rect x="6" y="6" width="9" height="9" rx="1.750"/><path d="M11.500 3.750A1.750 1.750 0 009.750 2H4a2 2 0 00-2 2v5.750a1.750 1.750 0 001.750 1.750"/></svg><svg class="tf-tick" viewBox="0 0 18 18" fill="none"><path d="M4 9.250l3.250 3.250L14 5.750"/></svg></span>';

/** Real numbers only: the block stays hidden until STATS is filled in. */
function renderStats() {
  $("#sponsor-stats").hidden = !STATS;
  if (!STATS) return;
  const n = (x) => Number(x).toLocaleString("en-US");
  $("#stats-dates").textContent = `${STATS.from} – ${STATS.to}`;
  $("#stats-list").innerHTML = [[n(STATS.visitors), "Visitors"], [n(STATS.views), "Page views"], [n(STATS.countries), "Countries"]].map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join("");
}

export const askLink = (prompt) => `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;

export async function copyText(button, text) {
  try { await navigator.clipboard.writeText(text); } catch { return false; }
  button.dataset.copied = "true";
  clearTimeout(button._t);
  button._t = setTimeout(() => delete button.dataset.copied, 1500);
  return true;
}

const TOKENS = /(<!--[\s\S]*?-->|(?<!:)\/\/[^\n]*)|("[^"\n]*"|`[^`]*`)|(<\/?[\w-]+|\/?>)|\b(import|export|from|const|return|function|if|await)\b|([\w-]+)(?==)|\b(\d+)\b/g;
const NAMES = ["comment", "string", "tag", "keyword", "attr", "number"];
export function highlight(code) {
  let out = "", at = 0;
  for (const m of code.matchAll(TOKENS)) {
    const i = m.slice(1).findIndex((g) => g !== undefined);
    out += esc(code.slice(at, m.index)) + `<span class="tok-${NAMES[i]}">${esc(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return out + esc(code.slice(at));
}

export function tray(el, code, lang) {
  el.classList.add("tf-tray");
  el.innerHTML = `${lang ? `<div class="tf-tray-head"><span>${lang}</span></div>` : ""}<div class="tf-tray-card"><pre tabindex="0"><code>${highlight(code)}</code></pre></div><button type="button" class="tf-tray-copy" aria-label="Copy code">${COPY_ICON}</button>`;
  const btn = $(".tf-tray-copy", el);
  btn.onclick = () => copyText(btn, code);
}

export const EMBED_SCRIPT = `<script src="${SITE_URL}/typefling.js" defer></script>`;
const LETTERS_SCRIPT = `<script type="module" src="${SITE_URL}/letters.js"></script>`;
const SNIPPETS = {
  tags: ["HTML", `${LETTERS_SCRIPT}\n\n<type-letter text="A" pack="pixel" size="96"></type-letter>\n<type-word text="Hello" pack="blocks" size="80"></type-word>\n<type-initials name="Maria Lopez" size="48"></type-initials>`],
  npm: ["Bash", `npm install ${SITE_URL}/typefling.tgz`],
  components: ["React", `import { Initials, InitialsGroup, Letter, Word } from "typefling";\n\nexport default function Team() {\n  return (\n    <>\n      <Word text="Our team" pack="blocks" size={72} />\n      <InitialsGroup names={["Maria", "Kenji", "Ada", "Omar"]} max={3} size={44} />\n    </>\n  );\n}`],
  vue: ["Vue", `// vite.config.js\nvue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("type-") } } })\n\n// main.js\nimport "typefling/web";\n\n// Any template\n<type-initials :name="user.name" size="48" />`],
  fallback: ["React", `import { Initials } from "typefling";\n\nexport function Avatar({ user }) {\n  return user.photo\n    ? <img src={user.photo} alt={user.name} width={48} height={48} />\n    : <Initials name={user.id} size={48} shape="circle" />;\n}`],
  links: ["HTML", `<img src="${SITE_URL}/api/word?text=Hello&pack=blocks" alt="Hello" height="74">\n<img src="${SITE_URL}/api/initials?name=Maria" alt="Maria" width="64" height="64">\n<img src="${SITE_URL}/api/letter?text=A&pack=pixel&shape=circle" alt="A" width="64" height="64">`],
  readme: ["Markdown", `![Hello](${SITE_URL}/api/word?text=Hello&pack=pixel)`],
  core: ["JavaScript", `import { initialsSvg, letterSvg, wordSvg } from "typefling/core";\n\nconst svg = initialsSvg("Maria", { shape: "circle", palette: "ocean" });`],
  packs: ["HTML", `<img src="googly/animated/a.svg" alt="A" width="96" height="96">`],
  install: ["HTML", `${EMBED_SCRIPT}\n\n<type-fling text="Hello there"></type-fling>`],
  selfhost: ["HTML", `<!-- Save typefling.js next to your page -->\n<script src="/typefling.js" defer></script>`],
  style: ["HTML", `<type-fling\n  text="Launch day"\n  shadow="#f0412e"\n  style="font: 700 72px Georgia; color: #2f6bff"\n></type-fling>`],
  pulse: ["JavaScript", `const title = document.querySelector("type-fling");\n\ntitle.pulse();                       // knock the letters outwards\ntitle.setAttribute("mode", "wave");  // change motion at any time`],
  react: ["React", `import { useEffect } from "react";\n\nexport function Fling(props) {\n  useEffect(() => {\n    if (customElements.get("type-fling")) return;\n    const script = document.createElement("script");\n    script.src = "${SITE_URL}/typefling.js";\n    document.head.append(script);\n  }, []);\n\n  return <type-fling {...props} />;\n}\n\n// <Fling text="Hello" mode="magnet" k="300" c="12" />`],
  share: ["URL", `${SITE_URL}/?text=Hello&mode=wave&font=bodoni&theme=cobalt&k=240&c=14`],
};

function initDocs() {
  $("#docs-ask").href = askLink(`Read ${SITE_URL}/llms.txt. Ask me what I'm building and which framework I use. Then tell me whether Typefling fits, what the trade-offs are, and show the shortest code to add it.`);
  document.querySelectorAll("[data-snippet]").forEach((el) => {
    const [lang, code] = SNIPPETS[el.dataset.snippet];
    tray(el, code, lang);
  });

  const input = $("#try-input"), out = $("#try-code"), live = $("#try-live");
  const render = () => {
    const text = input.value.trim() || "Typefling";
    live.setAttribute("text", text);
    const mode = $("#mode-pick [aria-pressed=true]").dataset.mode;
    live.setAttribute("mode", mode);
    tray(out, `<type-fling text="${text.replace(/"/g, "&quot;")}" mode="${mode}"></type-fling>`);
  };
  input.addEventListener("input", render);
  $("#mode-pick").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mode]");
    if (!btn) return;
    document.querySelectorAll("#mode-pick button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    render();
    live.pulse?.();
  });
  render();
}

/* Pricing */
function buyButton(planId, primary) {
  const plan = PLANS[planId], url = checkoutLink(plan.checkoutUrl);
  return url
    ? `<a class="tf-btn ${primary ? "is-primary" : ""}" href="${esc(url)}" target="_blank" rel="noopener">Get ${plan.name}${ARROW}</a>`
    : `<button class="tf-btn" type="button" disabled>Not on sale yet</button>`;
}

function renderPlans() {
  const a = access();
  const pro = PLANS.pro, life = PLANS.lifetime;
  const trial = a.canTrial ? `<button class="tf-btn is-primary" type="button" data-start-trial>Try free for ${TRIAL_DAYS} days</button>` : "";
  $("#plan-status").textContent =
    a.kind === "license" ? "Pro is active on this browser"
    : a.kind === "trial" ? `Pro trial: ${a.daysLeft} ${a.daysLeft === 1 ? "day" : "days"} left`
    : a.used ? "Your trial has ended" : "You're on Free";
  $("#plans").innerHTML = `
    <li class="tf-plan"><h2>Free</h2><p class="tf-price"><strong>$0</strong></p><p>Four letter packs, the tag and the studio.</p>
      <a class="tf-btn" href="/library/">Open the library</a></li>
    <li class="tf-plan is-featured"><h2>${pro.name}</h2><p class="tf-price"><strong>${pro.price}</strong> / ${pro.per}</p><p>All 12 packs, moving words and every export.</p>
      ${trial || buyButton("pro", true)}
      ${trial && checkoutLink(pro.checkoutUrl) ? buyButton("pro") : ""}</li>
    <li class="tf-plan"><h2>${life.name}</h2><p class="tf-price"><strong>${life.price}</strong> ${life.per}</p><p>Pro, paid once and kept.</p>${buyButton("lifetime")}</li>`;
  // Keys can only be checked once a business ID is set, so the box waits until then.
  const owned = a.kind === "license";
  $("#pricing-key").hidden = !PAYMENTS.businessId || owned;
  // Someone who has paid sees what they own, not how to buy it.
  for (const id of ["plans", "plans-note", "pricing-steps"]) $(`#${id}`).hidden = owned;
  $("#pro-on").hidden = !owned;
  if (owned) {
    $("#pro-on-key").textContent = `Ends in ${a.keyEnd}.`;
    $("#pro-on-plan").innerHTML = a.plan === "lifetime" ? "Lifetime. You paid once, and it never renews."
      : a.plan === "pro" ? `Pro, monthly. To cancel, use the link in your receipt email. Want to pay once instead? <a class="inline-action" href="${esc(checkoutLink(life.checkoutUrl))}" target="_blank" rel="noopener">Get Lifetime</a>, then cancel the monthly plan.`
      : "Pro. Your receipt email shows whether it is monthly or Lifetime.";
  }
}

/** Bring a new Pro member to the box that says what they have. */
function showOwned(title = "Pro is on") {
  $("#pro-on-title").textContent = title;
  $("#pro-on").focus({ preventScroll: true });
  $("#pro-on").scrollIntoView({ block: "center" });
}

function initPricing() {
  renderPlans();
  onAccessChange(renderPlans);
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-start-trial]")) startTrial();
  });
  const form = $("#key-form"), msg = $("#key-message");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("button", form);
    btn.disabled = true;
    msg.textContent = "Checking your key…";
    const result = await activate($("input", form).value);
    btn.disabled = false;
    msg.textContent = result.message;
    if (result.ok) showOwned();
  });
  finishPurchase().then((result) => {
    if (!result) return;
    msg.textContent = result.message;
    if (result.ok) showOwned("Thank you! Pro is on");
    else $("#pricing-key").scrollIntoView({ block: "center" });
  });
  $("#key-remove").addEventListener("click", async () => {
    await removeLicense();
    msg.textContent = "Key removed. You can use it on another browser.";
    $("#key-input").value = "";
    $("#pricing-key").scrollIntoView({ block: "center" });
  });
}

/* Sponsors */
const safeUrl = (u) => (/^https?:\/\//.test(u || "") ? u : "/sponsor/");
export function sponsorLine(id) {
  const spot = SPONSOR_SPOTS.find((s) => s.id === id);
  const s = spot?.sponsor;
  if (!s) return "";
  return `<a class="tf-sponsor-link" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener sponsored">${s.logo ? `<img src="${esc(s.logo)}" alt="" width="22" height="22">` : ""}<strong>${esc(s.name)}</strong>${s.tagline ? `<span>${esc(s.tagline)}</span>` : ""}${ARROW}</a>`;
}

function initSponsor() {
  renderStats();
  document.querySelectorAll("[data-sponsor]").forEach((el) => { el.insertAdjacentHTML("beforeend", sponsorLine(el.dataset.sponsor)); });
  const mailto = (subject) => `mailto:${LEGAL.email}?subject=${encodeURIComponent(subject)}`;
  const slot = (s) => {
    if (s.sponsor) {
      const b = s.sponsor;
      return `<li><p class="tf-slot-note">Currently sponsored by</p><a class="tf-slot is-booked" href="${esc(safeUrl(b.url))}" target="_blank" rel="noopener sponsored">${b.logo ? `<img src="${esc(b.logo)}" alt="" width="36" height="36">` : ""}<strong>${esc(b.name)}</strong>${b.tagline ? `<small>${esc(b.tagline)}</small>` : ""}</a></li>`;
    }
    const url = checkoutLink(s.checkoutUrl), art = PACKS.find((p) => p.id === s.id);
    return `<li><a class="tf-slot" href="${esc(url || mailto(`Sponsor Typefling: ${s.label}`))}"${url ? ' target="_blank" rel="noopener"' : ""}>${art ? `<img src="data:image/svg+xml,${encodeURIComponent(letterSvg(art.id, "A", { animated: false }))}" alt="" width="44" height="44">` : ""}<strong>+ Sponsor ${art ? esc(s.label) : "the header"}</strong></a></li>`;
  };
  const [title, navbar, ...rest] = SPONSOR_SPOTS;
  $("#navbar-price").innerHTML = `<strong>${navbar.price}</strong> / ${navbar.per}`;
  $("#navbar-slot").innerHTML = slot(navbar);
  if (navbar.sponsor) $(".header-actions").insertAdjacentHTML("afterbegin", `<a class="tf-header-sponsor" href="${esc(safeUrl(navbar.sponsor.url))}" target="_blank" rel="noopener sponsored">${esc(navbar.sponsor.name)}</a>`);
  $("#sponsor-ask").href = askLink(`I want to sponsor one letter pack on ${SITE_URL}. The packs are: ${rest.map((s) => s.label).join(", ")}. Ask about my product and who it is for, then suggest the pack whose style suits it. Do not guess at traffic numbers.`);
  const safeList = (list) => list.filter((x) => x?.name);
  $("#quotes-list").innerHTML = safeList(QUOTES).map((q) => `<li><a href="${esc(safeUrl(q.url))}" target="_blank" rel="noopener"><strong>${esc(q.name)}</strong> <span>${esc(q.handle || "")}</span></a><p>${esc(q.text)}</p></li>`).join("");
  $("#sponsor-quotes").hidden = !safeList(QUOTES).length;
  $("#used-list").innerHTML = safeList(USED_BY).map((u) => `<li><a class="tf-slot is-booked" href="${esc(safeUrl(u.url))}" target="_blank" rel="noopener"><strong>${esc(u.name)}</strong></a></li>`).join("");
  $("#sponsor-used").hidden = !safeList(USED_BY).length;
  $("#show-project").href = `${CONTACT_URL}?title=${encodeURIComponent("I made something with Typefling")}`;
  $("#tip-link").hidden = !checkoutLink(LINKS.tip);
  if (checkoutLink(LINKS.tip)) $("#tip-link").href = LINKS.tip;
  document.querySelectorAll("[data-updates]").forEach((a) => {
    const mail = checkoutLink(LINKS.newsletter);
    a.href = mail || `${REPO_URL}/subscription`;
    a.textContent = mail ? "Get new packs by email" : "Watch for new packs on GitHub";
  });
  $("#title-price").innerHTML = `<strong>${title.price}</strong> / ${title.per}`;
  $("#pack-price").innerHTML = `<strong>${rest[0].price}</strong> / ${rest[0].per}`;
  $("#title-slot").innerHTML = slot(title);
  $("#pack-slots").innerHTML = rest.map(slot).join("");
  document.querySelectorAll("[data-contact]").forEach((a) => { a.href = mailto("Sponsoring Typefling"); a.removeAttribute("target"); });
}

export function initPages() {
  initDocs();
  initPricing();
  initSponsor();
}
