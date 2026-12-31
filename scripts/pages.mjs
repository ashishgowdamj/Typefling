/** Writes the pack, blog and changelog pages, the search and AI files, and the npm package. Usage: npm run pages */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CHARS, PACKS, PALETTES, SHAPES, TOTAL, charName, letterSvg } from "../packs.js";
import { LEGAL, ROUTES, SITE_URL, SPONSOR_SPOTS } from "../config.js";
import { POLICIES } from "./policies.mjs";
import { CHANGES, POSTS } from "./posts.mjs";
import { throwPage } from "./throw.mjs";
import { COMPONENTS, componentScripts, componentsPage } from "./components.mjs";
import { CONTROLS } from "./controls.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const write = (f, text) => { mkdirSync(dirname(join(ROOT, f)), { recursive: true }); writeFileSync(join(ROOT, f), text); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const uri = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
const day = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const strip = (s) => s.replace(/<[^>]+>/g, "");

/* The shell comes from index.html, so the header, theme and footer never drift apart. */
const home = read("index.html"), cut = (a, b) => home.slice(home.indexOf(a), home.indexOf(b, home.indexOf(a)) + b.length);
const fix = (s) => s.replace(/\s*<button[^>]*id="sound-toggle"[\s\S]*?<\/button>/, "").replace(/aria-current="page"/g, "").replace(/ is-active/g, "");
const HEADER = fix(cut('<header class="site-header"', "</header>")), FOOTER = fix(cut("<!--foot-->", "<!--/foot-->"));
const THEME = cut("<script>\n    (function ()", "</script>"), FONTS = home.match(/<link\s+href="https:\/\/fonts[\s\S]*?\/>/)[0], SHARE = home.match(/content="([^"]*og-image[^"]*)"/)[1];

const urls = ["/"];
/* The main pages are index.html again, opened at their own address with their own title and description. */
for (const [r, o] of Object.entries(ROUTES)) {
  const path = `/${r}/`, title = `${esc(o.title)} · Typefling`, about = esc(o.about);
  urls.push(path);
  const swaps = [
    [/<html /, `<html data-route="${r}" `],
    [/<title>[^<]*/, `<title>${title}`],
    [/(name="description" content=")[^"]*/, `$1${about}`],
    [/(property="og:title" content=")[^"]*/, `$1${title}`], [/(property="og:description" content=")[^"]*/, `$1${about}`], [/(property="og:url" content=")[^"]*/, `$1${SITE_URL}${path}`],
    [/(name="twitter:title" content=")[^"]*/, `$1${title}`], [/(name="twitter:description" content=")[^"]*/, `$1${about}`],
    [/(rel="canonical" href=")[^"]*/, `$1${SITE_URL}${path}`],
    [/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, ""],
    [/(id="view-home")/, "$1 hidden"], [new RegExp(`(id="view-${r}"[^>]*?) hidden`), "$1"],
    [`class="nav-link" data-nav="${r}"`, `class="nav-link is-active" aria-current="page" data-nav="${r}"`],
  ];
  write(`${r}/index.html`, swaps.reduce((html, [from, to]) => { const next = html.replace(from, to); if (next === html) throw new Error(`${r}: nothing matched ${from}`); return next; }, home));
}
function page(path, { title, about, main, list = true, extra = "", nav = "", shell = "library-shell tf-page" }) {
  if (list) urls.push(path);
  write(path.endsWith("/") ? `${path.slice(1)}index.html` : path.slice(1), `<!DOCTYPE html>
<html lang="en" data-theme="paper" data-ui-mode="light" data-route="page">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${esc(title)} · Typefling</title>
  <meta name="description" content="${esc(about)}" />
  ${list ? `<link rel="canonical" href="${SITE_URL}${path}" />` : '<meta name="robots" content="noindex" />'}
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(about)}" />
  <meta property="og:image" content="${SHARE}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  ${FONTS}
  <link rel="stylesheet" href="/styles.css" />
  <link rel="stylesheet" href="/site.css" />
  ${THEME}${extra}
</head>
<body>
  ${nav ? HEADER.replace(`class="nav-link" data-nav="${nav}"`, `class="nav-link is-active" aria-current="page" data-nav="${nav}"`) : HEADER}
  <main class="${shell}">
${main}
  </main>
  ${FOOTER}
  <script type="module" src="/static.js"></script>
</body>
</html>
`);
}
const tray = (lang, code) => `<div data-code data-lang="${lang}"><pre><code>${esc(code)}</code></pre></div>`;
const intro = (back, title, meta, about) => `    <div class="library-intro">${back ? `<a class="tf-back" href="${back[0]}">← ${back[1]}</a>` : ""}<div class="intro-title-group"><h1 class="intro-title">${esc(title)}</h1>${meta ? `<p class="intro-meta">${meta}</p>` : ""}</div><p class="intro-copy">${esc(about)}</p></div>`;

/* Packs */
const free = PACKS.filter((p) => !p.pro);
for (const p of PACKS) {
  const sponsor = SPONSOR_SPOTS.find((s) => s.id === p.id)?.sponsor;
  const snippets = p.pro
    ? `<p>${p.name} is part of <a class="inline-action" href="/pricing/">Pro</a>. Download the pack from the library, then use each file like any image.</p>${tray("HTML", `<img src="${p.id}/animated/a.svg" alt="A" width="96" height="96">`)}`
    : `<p>Use it through a link, a tag or the React package.</p>${tray("HTML", `<img src="${SITE_URL}/api/letter?text=A&pack=${p.id}" alt="A" width="96" height="96">`)}${tray("HTML", `<script type="module" src="${SITE_URL}/letters.js"></script>\n<type-word text="Hello" pack="${p.id}" size="80"></type-word>`)}${tray("React", `import { Word } from "typefling";\n\n<Word text="Hello" pack="${p.id}" size={80} />`)}`;
  page(`/packs/${p.id}/`, { nav: "library", title: `${p.name} letters, animated SVG`, about: `${p.about} ${CHARS.length} characters as animated and still SVG files.`, main: `${intro(["/library/", "Library"], p.name, `${CHARS.length} characters <i>·</i> animated &amp; still <i>·</i> ${p.pro ? "Pro" : "Free"}`, p.about)}
    <div class="tf-maker-actions" style="margin-top:20px"><a class="tf-btn is-primary" href="/library/#pack-${p.id}">Download from the library</a></div>
    <div class="tf-sections">
      <section class="tf-section"><div><h2>Characters</h2></div>${sponsor ? `<div class="tf-sponsor-row"><span>Sponsor</span><a class="tf-sponsor-link" href="${esc(sponsor.url)}" target="_blank" rel="noopener sponsored">${sponsor.logo ? `<img src="${esc(sponsor.logo)}" alt="" width="22" height="22">` : ""}<strong>${esc(sponsor.name)}</strong><span>${esc(sponsor.tagline || "")}</span></a></div>` : ""}<div class="tf-static">${CHARS.map((c) => `<figure><img loading="lazy" width="68" height="68" alt="${p.name} ${charName(c)}" src="${uri(letterSvg(p.id, c))}"><figcaption>${esc(c)}</figcaption></figure>`).join("")}</div></section>
      <section class="tf-section"><div><h2>Use ${p.name}</h2></div>${snippets}</section>
      <section class="tf-section"><div><h2>Other packs</h2></div><div class="tf-show-row" style="margin:6px 0;width:100%">${PACKS.filter((o) => o !== p).map((o, i) => `<a href="/packs/${o.id}/"><img loading="lazy" alt="" width="64" height="64" src="${uri(letterSvg(o.id, CHARS[i], { animated: false }))}"><span>${o.name}</span></a>`).join("")}</div></section>
    </div>` });
}

/* Throw */
write("components-run.js", componentScripts());
page("/components/", { nav: "components", shell: "tf-throw cp-page", title: "Components: controls made of letters", about: `${CONTROLS.length} free website controls where a letter does the work, from a switch to a loader, and ${COMPONENTS.length} pieces people can throw. Copy and paste.`,
  extra: `\n  <script src="/fling-ui.js" defer></script>\n  <script src="/fling-it.js" defer></script>\n  <script type="module" src="/components.js"></script>`, main: componentsPage() });
page("/throw/", { nav: "components", shell: "tf-throw", title: "Throw: make anything on your page throwable", about: "One free HTML tag that lets people grab, pull and throw pictures, buttons, notices and cards on your page.",
  extra: `\n  <script src="/fling-it.js" defer></script>\n  <script type="module" src="/throw.js"></script>`, main: throwPage(tray, SITE_URL) });

/* Blog and changelog */
const block = (b) => (b.p ? `<p>${b.p}</p>` : b.h ? `<h2>${esc(b.h)}</h2>` : b.ul ? `<ul>${b.ul.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : tray(b.lang, b.code));
page("/blog/", { title: "Blog", about: "Short guides to lettering, motion and SVG.", main: `${intro(null, "Blog", `${POSTS.length} guides`, "Short guides to lettering, motion and SVG.")}
    <ul class="tf-posts">${POSTS.map((o) => `<li><a href="/blog/${o.slug}/">${esc(o.title)}</a><p>${day(o.date)} · ${o.minutes} min read</p><p>${esc(o.about)}</p></li>`).join("")}</ul>` });
for (const o of POSTS) page(`/blog/${o.slug}/`, { title: o.title, about: o.about,
  extra: `\n  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: o.title, description: o.about, datePublished: o.date, url: `${SITE_URL}/blog/${o.slug}/` })}</script>`,
  main: `${intro(["/blog/", "Blog"], o.title, `${day(o.date)} <i>·</i> ${o.minutes} min read`, o.about)}\n    <article class="tf-post" style="margin-top:36px">${o.body.map(block).join("\n")}</article>` });
page("/changelog/", { title: "Changelog", about: "What is new in Typefling.", main: `${intro(null, "Changelog", `Last updated ${day(CHANGES[0].date)}`, "What is new in Typefling.")}
    <article class="tf-post" style="margin-top:20px">${CHANGES.map((c) => `<h2>${esc(c.title)}</h2><p>${day(c.date)}</p><ul>${c.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`).join("\n")}</article>` });
/* Terms, refunds and privacy */
for (const o of POLICIES) page(o.path, { title: o.title, about: o.about, main: `${intro(null, o.title, `Last updated ${day(LEGAL.updated)}`, o.about)}
    <article class="tf-post" style="margin-top:20px">${o.sections.map((s) => `<h2>${esc(s.h)}</h2>${(s.p || []).map((t) => `<p>${t}</p>`).join("")}${s.ul ? `<ul>${s.ul.map((t) => `<li>${t}</li>`).join("")}</ul>` : ""}`).join("\n")}</article>` });
const field = (name, label, attrs, hint = "") => `<label class="tf-field"><span>${label}${hint ? ` <small>${hint}</small>` : ""}</span><input name="${name}" ${attrs} /></label>`;
page("/sponsor/book/", { list: false, nav: "sponsor", title: "Book a sponsor spot", about: "Put your name in front of the people who use Typefling.", extra: `\n  <link rel="canonical" href="${SITE_URL}/sponsor/book/" />\n  <script type="module" src="/book.js"></script>`, main: `${intro(["/sponsor/", "Sponsor"], "Book a spot", "", "Tell us what to show. It takes about a minute.").replace("<p class=\"intro-copy\"", "<p id=\"book-intro\" class=\"intro-copy\"")}
    <form class="tf-book" id="book-form" novalidate>
      <div class="tf-book-spot"><label class="tf-field"><span>Spot</span><select id="book-spot"></select></label><span class="tf-price-pill" id="book-price"></span><div id="book-art" aria-hidden="true"></div><p id="book-about"></p></div>
      ${field("company", "Company or product", 'type="text" maxlength="60" autocomplete="organization" placeholder="Acme"')}
      ${field("website", "Website", 'type="text" inputmode="url" maxlength="400" autocomplete="url" autocapitalize="none" spellcheck="false" placeholder="yourcompany.com"')}
      ${field("tagline", "One line about it", 'type="text" maxlength="90" placeholder="What it does, in a few words"')}
      ${field("logo", "Link to a square logo", 'type="text" inputmode="url" maxlength="400" autocapitalize="none" spellcheck="false" placeholder="yourcompany.com/logo.png"', "Optional")}
      ${field("name", "Your name", 'type="text" maxlength="80" autocomplete="name"')}
      ${field("email", "Your email", 'type="email" inputmode="email" maxlength="254" autocomplete="email" placeholder="you@yourcompany.com"', "Only we see this")}
      <p id="book-next"></p>
      <div class="tf-maker-actions"><button class="tf-btn is-primary" type="submit"></button></div>
      <p class="tf-note" id="book-note" role="status"></p>
    </form>
    <section class="tf-book-done" id="book-done" role="status" hidden><h2 id="book-done-title"></h2><p id="book-done-text"></p><a class="tf-btn" href="/sponsor/">Back to Sponsor</a></section>` });
page("/404.html", { list: false, title: "Page not found", about: "This page has flung itself somewhere else.", main: `${intro(null, "Page not found", "", "There is nothing at this address. It may have moved.")}
    <p style="margin-top:28px;display:flex">${[..."404"].map((c, i) => `<img alt="" width="120" height="120" src="${uri(letterSvg("googly", c, { color: ["#ff6a36", "#2f6bff", "#17b978"][i] }))}">`).join("")}</p>
    <div class="tf-maker-actions" style="margin-top:24px"><a class="tf-btn is-primary" href="/">Go home</a><a class="tf-btn" href="/library/">Open the library</a></div>` });

/* Search engines and AI assistants */
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const llms = `# Typefling

> Animated SVG letters, words and initials, plus <type-fling>, a tag for text people can grab and throw. No dependencies.

## Links
- Library: ${SITE_URL}/library/
- Components: ${SITE_URL}/components/
- Throw anything (<fling-it>): ${SITE_URL}/throw/
- Docs: ${SITE_URL}/docs/
- Pricing: ${SITE_URL}/pricing/
${POLICIES.map((o) => `- ${o.title}: ${SITE_URL}${o.path}`).join("\n")}
- Full reference: ${SITE_URL}/llms-full.txt
- Source: https://github.com/ashishgowdamj/Typefling

## Packs (${TOTAL} characters: ${PACKS.length} packs of ${CHARS.length})
${PACKS.map((p) => `- ${p.name} (${p.id}, ${p.pro ? "Pro" : "free"}): ${p.about} ${SITE_URL}/packs/${p.id}/`).join("\n")}

## Free and Pro
Free: ${free.map((p) => p.name).join(", ")}, still words from those packs, the tags, the React package, image links and the Studio. Pro: the other ${PACKS.length - free.length} packs, moving words in one SVG, and SVG, React and video exports. Check the pricing page to see whether Pro is on sale.
`;
write("llms.txt", llms);
const opts = `- pack: ${free.map((p) => p.id).join(", ")} (initials also accept any)\n- palette: ${Object.keys(PALETTES).join(", ")}\n- shape: ${SHAPES.join(", ")} (letters and initials)\n- color: six hex digits\n- size: height in pixels, 16 to 1024 in image links\n- letters: 1 or 2 (initials)\n- animated: false for a still (letters and initials; words are always still)`;
write("llms-full.txt", `${llms}
## Options
${opts}

## Letter tags
\`\`\`html
<script type="module" src="${SITE_URL}/letters.js"></script>
<type-letter text="A" pack="pixel" size="96"></type-letter>
<type-word text="Hello" pack="blocks" size="80"></type-word>
<type-initials name="Maria Lopez" size="48"></type-initials>
\`\`\`

## React
Install with \`npm install ${SITE_URL}/typefling.tgz\`. No hooks, so it works in Server Components.
\`\`\`jsx
import { Initials, InitialsGroup, Letter, Word } from "typefling";
<Initials name="Maria" size={48} shape="circle" />
<InitialsGroup names={["Maria", "Kenji", "Ada"]} max={2} size={44} />
\`\`\`
Other entries: \`typefling/core\` (returns SVG text) and \`typefling/web\` (registers the tags).

## Image links
- ${SITE_URL}/api/word?text=Hello&pack=blocks
- ${SITE_URL}/api/letter?text=A&pack=pixel&shape=circle
- ${SITE_URL}/api/initials?name=Maria

## Text people can grab
\`\`\`html
<script src="${SITE_URL}/typefling.js" defer></script>
<type-fling text="Hello there" mode="elastic"></type-fling>
\`\`\`
Modes: elastic, magnet, wave, gravity, orbit.

## Anything people can throw
\`\`\`html
<script src="${SITE_URL}/fling-it.js" defer></script>
<fling-it><img src="shoe.png" alt="Shoe"></fling-it>
\`\`\`
Springs back by default. Add hang to swing from the top edge, or away to let it leave the page. "away" fires before it is removed (preventDefault keeps it; detail.x is 1 for right, -1 for left). "letgo" fires after every pull with detail.x and detail.y in pixels. A button with data-fling inside throws it on press. Clicks inside keep working.

Letter controls: add ${SITE_URL}/fling-ui.js, then write a tag.
${CONTROLS.map((c) => `- ${c.name}: ${c.about} ${c.tag}`).join("\n")}

Ready-made components, with code on the page:
${COMPONENTS.map((c) => `- ${c.name}: ${c.about} ${SITE_URL}/components/#${c.id}`).join("\n")}

## Guides
${POSTS.map((o) => `- ${o.title}: ${SITE_URL}/blog/${o.slug}/`).join("\n")}
`);

/* The package: free packs only */
for (const [from, to] of [["letters-core.js", "core.js"], ["letters.js", "web.js"], ["letters-react.js", "index.js"]]) write(`npm/${to}`, read(from).replaceAll("./letters-core.js", "./core.js"));
execFileSync("npm", ["pack", "--silent", "--pack-destination", ROOT], { cwd: join(ROOT, "npm") });
renameSync(join(ROOT, `typefling-${JSON.parse(read("npm/package.json")).version}.tgz`), join(ROOT, "typefling.tgz"));
console.log(`${urls.length} pages, llms.txt, sitemap and typefling.tgz written`);
