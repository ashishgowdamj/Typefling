/** The Throw page: six ordinary things with <fling-it> around them. */
export const PRICE_TAG = `<svg viewBox="0 0 190 300" role="img" aria-label="Price tag, 84 dollars"><path d="M95 0V112" stroke="currentColor" stroke-width="3"/><path fill-rule="evenodd" d="M95 86L172 134V292H18V134ZM95 112a11 11 0 1 0 .1 0Z" fill="#ffc72e" stroke="#15130f" stroke-width="3"/><text x="95" y="216" text-anchor="middle" font-size="62" font-weight="850" letter-spacing="-2" fill="#15130f">$84</text><text x="95" y="252" text-anchor="middle" font-size="18" font-weight="600" fill="#15130f">Size 42</text></svg>`;
const code = (t) => `<code>${t.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code>`;

export const throwPage = (tray, site) => `    <section class="tw-sun"><div class="tw-wrap tw-hero">
      <div class="tw-say"><h1 aria-label="Make anything throwable"><fling-it>Make</fling-it> <fling-it>anything</fling-it> <fling-it>throwable</fling-it></h1><p>Grab the shoe, or these words. Pull hard. Let go.</p><p>${code('<fling-it><img src="shoe.png"></fling-it>')}</p></div>
      <div class="tw-shoes"><fling-it class="tw-shoe"><img id="tw-shoe" src="/hightop.webp" width="1395" height="980" alt="A blue, black and white high-top"></fling-it>
        <div class="tw-pick" role="group" aria-label="Shoe"><button type="button" value="hightop" aria-pressed="true">High-top</button><button type="button" value="shoe" aria-pressed="false">Runner</button></div></div>
    </div></section>
    <section class="tw-wrap tw-pair">
      <div><div class="tw-stage is-hung"><fling-it hang class="tw-tag">${PRICE_TAG}</fling-it></div>
        <div class="tw-say"><h2>A price that swings</h2><p>Knock the tag sideways. It hangs from the edge and settles by itself.</p><p>${code("<fling-it hang>")}</p></div></div>
      <div><div class="tw-stage"><fling-it><button class="tw-add" id="tw-add" type="button">Add to bag</button></fling-it><span class="tw-bag" id="tw-bag" role="status">Your bag is empty</span></div>
        <div class="tw-say"><h2>A button that still works</h2><p>Press it and it adds to the bag. Pull it and it springs back without pressing.</p><p>${code("<fling-it><button>")}</p></div></div>
    </section>
    <section class="tw-night"><div class="tw-wrap tw-pair">
      <div><div class="tw-stage"><fling-it away id="tw-note"><div class="tw-note"><p><b>Your order has shipped</b>It should arrive on Thursday.</p><button id="tw-close" type="button" data-fling aria-label="Close notice">×</button></div></fling-it><button class="tw-link tw-gone" id="tw-back" type="button" hidden>Bring it back</button></div>
        <div class="tw-say"><h2>A notice you throw away</h2><p>Pull it a little and it comes back. Throw it and it's gone.</p><p>${code("<fling-it away>")}</p></div></div>
      <div><div class="tw-stage"><div class="tw-deck" id="tw-deck">${[["la luna", "the moon"], ["el zapato", "the shoe"], ["la lluvia", "the rain"], ["el puente", "the bridge"]].map(([a, b]) => `<fling-it away><b lang="es">${a}</b><span>${b}</span></fling-it>`).join("")}</div></div>
        <div class="tw-say"><h2>Cards you flick through</h2><p>Know the word? Throw the card and the next one is ready.</p><button class="tw-link" id="tw-next" type="button">Next card</button></div></div>
    </div></section>
    <section class="tw-sun tw-lost"><div class="tw-wrap">
      <div class="tw-digits" role="img" aria-label="404"><fling-it>4</fling-it><fling-it>0</fling-it><fling-it>4</fling-it></div>
      <div class="tw-say"><h2>A dead end worth finding</h2><p>Nobody likes a missing page. At least let them throw it.</p></div>
    </div></section>
    <section class="tw-wrap tw-how">
      <div class="tw-say"><h2>One tag around what you already have</h2><p>Your links, buttons and pictures keep working. People who ask their device for less motion get less. It is free, and there is nothing to install.</p><p><a class="inline-action" href="/components/">Copy a ready-made component</a> <i>·</i> <a class="inline-action" href="/docs/#docs-anything">Read the docs</a></p></div>
      ${tray("HTML", `<script src="${site}/fling-it.js" defer></script>\n\n<fling-it>\n  anything you like\n</fling-it>`)}
      <p class="tw-soft">The shop, order and cards on this page are samples.</p>
    </section>`;
