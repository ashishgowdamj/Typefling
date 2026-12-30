# Setting up Typefling

Plain HTML, CSS and JavaScript, with a few Vercel functions in `api/`. Pushing to `main` updates the live site.

## Payments

Everything is in `config.js`. Payments use [Dodo Payments](https://dodopayments.com).

1. Create a Pro subscription and a Lifetime one-time product. Add a licence key to both.
2. Put each product's id (`pdt_…`) in `PLANS`, with the same prices.
3. Put your business id in `PAYMENTS.businessId` and leave `mode: "live"` for real sales.

If a plan has no product, the site says it isn't on sale yet. Buyers come back to `/pricing/`, where their key turns Pro on.

The trial and the Pro check run in the browser, so a determined developer can get round them. Never put a secret key in this project.

## Sponsors

1. Create one monthly product for letter packs and one for the header, without licence keys.
2. Put their ids in `SPONSOR_PRODUCTS`. While one is empty, the booking page collects details and says a payment link will follow.
3. Bookings are saved in the database under `typefling:sponsors`. Check in Dodo that the sponsor has paid, then add them to `BOOKED` in `config.js` and run `npm run pages`.

## Database

The visitor count, email list and sponsor bookings use Upstash Redis. Connect it in Vercel under Storage, which adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`, then redeploy. The `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` names work too.

## Files

| File | What it does |
| --- | --- |
| `typefling.js` | The `<type-fling>` tag |
| `letters-core.js`, `packs.js` | The letter engine with the four free packs, and the eight Pro packs |
| `letters.js`, `letters-react.js` | Letter tags and React components |
| `letters-api.js`, `api/` | Image links, visits, email sign-up and sponsor bookings |
| `npm/` | The React package |
| `home.js`, `art.js`, `festive.js` | Home page stickers, and holiday snow and fireworks. Preview with `?festive=on`, `newyear` or `off` |
| `library.js` | The library, word maker and ZIP downloads |
| `app.js`, `physics.js`, `export.js`, `specimens.js` | The Studio |
| `pages.js`, `pro.js`, `book.js` | Docs, pricing and sponsors; trial and licence keys; sponsor booking |
| `scripts/pages.mjs` | Builds the pack, blog, policy and main pages |
| `scripts/posts.mjs`, `scripts/policies.mjs` | Blog posts and changelog; terms, refunds and privacy |
