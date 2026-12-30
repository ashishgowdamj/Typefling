/**
 * Everything you change before selling. Nothing here is secret: it ships to the browser.
 * Product ids come from the Dodo Payments dashboard (Products > your product). Prices here must match Dodo.
 * A plan with no product shows as "not open yet" on the site, so nobody can hit a dead checkout.
 */
export const SITE_URL = "https://typefling.vortexlane.in";
export const REPO_URL = "https://github.com/ashishgowdamj/Typefling";

/** The main pages. Each has its own address, such as /library/. Run `npm run pages` after changing these. */
export const ROUTES = {
  library: { title: "Animated letter library: 480 SVGs", about: "Animated SVG letters in 12 packs, A to Z and 0 to 9. Write a word, pick a style, and download it as SVG or PNG." },
  studio: { title: "Studio: type people can grab", about: "Type a phrase, choose how it moves, then grab the letters. Take it with you as code, an image, a video or a link." },
  docs: { title: "Docs: HTML tags, React and image links", about: "Add moving letters, words and initials to any page with one tag, the React package or a plain image link." },
  pricing: { title: "Pricing", about: "Four letter packs, the tag and the studio are free. Pro adds eight more packs, moving words and every export." },
  sponsor: { title: "Sponsor", about: "Put your name in front of the designers and developers who use Typefling." },
};

export const PAYMENTS = {
  /** "test" while trying it out, "live" when real cards should work. */
  mode: "live",
  /** Your Dodo business id (starts with bus_). Keys from any other business are refused. */
  businessId: "bus_0Nv8CMIewXwnBIUDicO8J",
};

export const TRIAL_DAYS = 7;

/** A Dodo payment link that brings the buyer back to the pricing page, where their key turns Pro on. */
const buy = (product) => `https://checkout.dodopayments.com/buy/${product}?quantity=1&redirect_url=${encodeURIComponent(`${SITE_URL}/pricing/`)}`;

export const PLANS = {
  pro: { name: "Pro", price: "$1.99", per: "month", product: "pdt_0Nv8SjZhBVRBDjXRSeQQ1" },
  lifetime: { name: "Lifetime", price: "$29.99", per: "one-time", product: "pdt_0Nv8T5Q2HtbiT5MqN8gUt" },
};
for (const plan of Object.values(PLANS)) plan.checkoutUrl = plan.product ? buy(plan.product) : "";

/**
 * The Dodo products sponsors pay for. While one is empty, the booking page collects the details and says a payment link will follow.
 * Every letter pack uses the same "pack" product.
 */
export const SPONSOR_PRODUCTS = { title: "", navbar: "pdt_0NvCeSlGnSUMWKRkrn47W", pack: "pdt_0NvCeMXUcNz7iV5tefreY" };
/** Where a sponsor pays. The booking number travels with the payment, so the two can be matched up. */
export function sponsorCheckout(spot, booking) {
  const product = SPONSOR_PRODUCTS[spot.id] ?? SPONSOR_PRODUCTS.pack;
  if (!/^pdt_\w+$/.test(product)) return "";
  const back = encodeURIComponent(`${SITE_URL}/sponsor/book/?spot=${spot.id}`);
  return `https://checkout.dodopayments.com/buy/${product}?quantity=1&redirect_url=${back}&metadata_booking=${encodeURIComponent(booking)}&metadata_spot=${spot.id}`;
}

/**
 * Sponsor spots. To fill one, set `sponsor: { name, tagline, url, logo }`.
 * `logo` is an optional image path. Leave `sponsor` as null while the spot is open.
 */
export const SPONSOR_SPOTS = [
  { id: "title", label: "Title sponsor", where: "Home page, Docs and Library", price: "$49", per: "3 months", sponsor: { name: "Vortex Lane", tagline: "Full-stack engineering and AI development", url: "https://www.vortexlane.in/", logo: "/sponsors/vortex-lane.png" } },
  { id: "navbar", label: "Header", where: "Header of every page", price: "$29", per: "month", sponsor: null },
  ...["Googly", "Marker", "Pixel", "Toy blocks", "Neon", "Candy cane", "Retro stack", "Race track", "Sticker", "Marquee", "Monster", "Jelly"].map((label, i) => ({
    id: ["googly", "marker", "pixel", "blocks", "neon", "candy", "stack", "track", "sticker", "marquee", "monster", "jelly"][i],
    label, where: "Letter pack", price: "$15", per: "month", sponsor: null,
  })),
];

/** Fill any pack or header spot here, for example: BOOKED.neon = { name: "Acme", tagline: "What they do", url: "https://acme.com" }; */
const BOOKED = {};
for (const spot of SPONSOR_SPOTS) if (BOOKED[spot.id]) spot.sponsor = BOOKED[spot.id];

/** Optional links. Empty ones stay hidden on the site. */
export const LINKS = {
  /** A tip page, such as Buy Me a Coffee. */
  tip: "",
  /** The sign-up page of your newsletter, such as Buttondown or Substack. */
  newsletter: "",
};

/** The visitor count is always real. It stays off the site until it reaches this many. */
export const SHOW_VISITS_FROM = 100;

/** Real quotes and real projects only. Both sections appear once you add the first one. */
export const QUOTES = []; // { name: "Sam", handle: "@sam", text: "What they said", url: "https://x.com/..." }
export const USED_BY = []; // { name: "Acme", url: "https://acme.com" }

/** Shown on the terms, refund and privacy pages. Run `npm run pages` after changing these. */
export const LEGAL = {
  /** The name you sell under. It must match your Dodo Payments account. */
  seller: "Vortex Lane",
  place: "Bengaluru, India",
  city: "Bengaluru",
  /** A public inbox you check. */
  email: "contact.vortexlane@gmail.com",
  refundDays: 14,
  updated: "2026-12-29",
};

/** Where sponsors and buyers can reach you. */
export const CONTACT_URL = `${REPO_URL}/issues/new`;
