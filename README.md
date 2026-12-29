# Typefling

Type people can grab. Play in the library, then add it to any page with one tag.

```html
<script src="https://typefling.vortexlane.in/typefling.js" defer></script>
<type-fling text="Hello there" mode="elastic"></type-fling>
```

Plain HTML, CSS and JavaScript. No build step.

## Run it

```bash
python3 -m http.server 5193
```

## Start selling

Everything is in `config.js`. Payments use [Dodo Payments](https://dodopayments.com).

1. Create a Pro subscription and a Lifetime one-time product. Turn on licence keys for both.
2. Paste each product's payment link into `PLANS`. Set the same prices there.
3. Put your business id in `PAYMENTS.businessId`.
4. Try it with `mode: "test"` and a test key, then switch to `"live"` with live links.
5. For sponsors, create one product per spot and paste its link into `SPONSOR_SPOTS`. When someone books, fill in that spot's `sponsor`.

Until a link is set, the site says the plan isn't on sale yet.

The trial and the Pro check run in the browser, so a determined developer can get round them. Never put a secret API key in this project.

## Files

- `typefling.js`: the `<type-fling>` tag
- `home.js`: the home page stickers you can throw
- `art.js`: stickers and emoji
- `pages.js`, `pro.js`: docs, pricing and sponsors; trial and licence keys
- `packs.js`: the letter packs, drawn in code (12 styles, 40 characters each)
- `library.js`: the library page, word maker and ZIP downloads
- `app.js`, `physics.js`, `export.js`, `specimens.js`: the studio

Layout adapted from [Winkfold](https://github.com/AdityaKodez/winkfold) (MIT). See `NOTICE`.
