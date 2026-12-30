# Typefling

Type people can grab. Play in the library, then add it to any page with one tag.

```html
<script src="https://typefling.vortexlane.in/typefling.js" defer></script>
<type-fling text="Hello there" mode="elastic"></type-fling>
```

Plain HTML, CSS and JavaScript. No build step for the site itself.

## Run it

```bash
node scripts/dev.mjs
```

## Start selling

Everything is in `config.js`. Payments use [Dodo Payments](https://dodopayments.com).

1. Create a Pro subscription and a Lifetime one-time product. Add a License Key entitlement to both.
2. Put each product's id (`pdt_…`) in `PLANS`. Set the same prices there.
3. Put your business id in `PAYMENTS.businessId`.
4. Leave `mode: "live"` for real sales. Buyers come back to `/pricing/`, where their key turns Pro on.
5. For sponsors, create one product per spot and paste its link into `SPONSOR_SPOTS`. When someone books, fill in that spot's `sponsor`.

If a plan has no product, the site says the plan isn't on sale yet.

The trial and the Pro check run in the browser, so a determined developer can get round them. Never put a secret API key in this project.

## Files

- `typefling.js`: the `<type-fling>` tag
- `home.js`: the home page stickers you can throw
- `festive.js`: snow, lights and holiday stickers, 1 December to 6 January, with fireworks on 31 December and 1 January. Preview with `?festive=on`, `?festive=newyear` or `?festive=off`
- `art.js`: stickers and emoji
- `scripts/policies.mjs`: terms, refund and privacy pages, filled from `LEGAL` in `config.js`
- `pages.js`, `pro.js`: docs, pricing and sponsors; trial and licence keys
- `letters-core.js`: the letter engine and the four free packs; `packs.js` adds the eight Pro packs
- `letters.js`, `letters-react.js`: letter tags and React components
- `letters-api.js`, `api/`: image links, run by Vercel
- `npm/`: the package. Publish it with `npm publish` from that folder
- `scripts/posts.mjs`: blog posts and changelog. Run `npm run pages` after editing them, the packs or a sponsor
- `library.js`: the library page, word maker and ZIP downloads
- `app.js`, `physics.js`, `export.js`, `specimens.js`: the studio

Layout adapted from [Winkfold](https://github.com/AdityaKodez/winkfold) (MIT). See `NOTICE`.
