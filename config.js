/**
 * Everything you change before selling. Nothing here is secret: it ships to the browser.
 * Paste payment links from the Dodo Payments dashboard (Products > your product > Share / payment link).
 * An empty link shows as "not open yet" on the site, so nobody can hit a dead checkout.
 */
export const SITE_URL = "https://typefling.vortexlane.in";
export const REPO_URL = "https://github.com/ashishgowdamj/Typefling";

export const PAYMENTS = {
  /** "test" while trying it out, "live" when real cards should work. */
  mode: "test",
  /** Your Dodo business id (starts with bus_). Keys from any other business are refused. */
  businessId: "",
};

export const TRIAL_DAYS = 7;

export const PLANS = {
  pro: { name: "Pro", price: "$9", per: "month", checkoutUrl: "" },
  lifetime: { name: "Lifetime", price: "$49", per: "one-time", checkoutUrl: "" },
};

/**
 * Sponsor spots. To fill one, set `sponsor: { name, tagline, url, logo }`.
 * `logo` is an optional image path. Leave `sponsor` as null while the spot is open.
 */
export const SPONSOR_SPOTS = [
  { id: "title", label: "Title sponsor", where: "Home page, Docs and Library", price: "$49", per: "3 months", checkoutUrl: "", sponsor: { name: "Vortex Lane", tagline: "Full-stack engineering and AI development", url: "https://www.vortexlane.in/" } },
  { id: "spring-bounce", label: "Spring & Bounce", where: "Library collection", price: "$15", per: "month", checkoutUrl: "", sponsor: null },
  { id: "editorial-serif", label: "Editorial & Serif", where: "Library collection", price: "$15", per: "month", checkoutUrl: "", sponsor: null },
  { id: "magnetic-wave", label: "Magnetic & Wave", where: "Library collection", price: "$15", per: "month", checkoutUrl: "", sponsor: null },
  { id: "gravity-orbit", label: "Gravity & Orbit", where: "Library collection", price: "$15", per: "month", checkoutUrl: "", sponsor: null },
];

/** Where sponsors and buyers can reach you. */
export const CONTACT_URL = `${REPO_URL}/issues/new`;
