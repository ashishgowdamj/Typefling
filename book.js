/** /sponsor/book/: a sponsor's details, then Dodo's payment page. */
import { SPONSOR_SPOTS, sponsorCheckout } from "./config.js";
import { letterSvg, PACKS } from "./packs.js";
import { receipt } from "./pro.js";

const $ = (id) => document.getElementById(id), DRAFT = "typefling-sponsor-draft", FIELDS = ["company", "website", "tagline", "logo", "name", "email"];
const ASK = { company: "Add your company or product name.", website: "Add your website, for example yourcompany.com.", tagline: "Add one short line about what you do.", name: "Add your name.", email: "That email doesn't look right.", logo: "That logo link doesn't look right. You can leave it empty." };
const form = $("book-form"), note = $("book-note"), pick = $("book-spot"), button = form.querySelector("button");
const open = SPONSOR_SPOTS.filter((s) => !s.sponsor), nameOf = (s) => (PACKS.some((p) => p.id === s.id) ? `${s.label} pack` : s.id === "navbar" ? "Header of every page" : s.label);
const finish = (title, text) => { form.hidden = true; $("book-intro").hidden = true; $("book-done").hidden = false; $("book-done-title").textContent = title; $("book-done-text").textContent = text; scrollTo({ top: 0, behavior: "instant" }); };

pick.innerHTML = open.map((s) => `<option value="${s.id}">${nameOf(s)}</option>`).join("");
const wanted = new URLSearchParams(location.search).get("spot"), asked = SPONSOR_SPOTS.find((s) => s.id === wanted);
if (open.some((s) => s.id === wanted)) pick.value = wanted;
else if (asked) note.textContent = "That spot is taken. Here are the ones still open.";

function show() {
  const s = open.find((x) => x.id === pick.value), pack = PACKS.find((p) => p.id === s.id);
  $("book-price").innerHTML = `<strong>${s.price}</strong> / ${s.per}`;
  $("book-about").textContent = pack ? `Your name, link and one line at the top of the ${s.label} pack in the library, and on the pack's own page.` : "Your name in the header of every page.";
  $("book-art").innerHTML = pack ? [..."ABC"].map((c) => `<img alt="" width="64" height="64" src="data:image/svg+xml,${encodeURIComponent(letterSvg(pack.id, c, { animated: true }))}">`).join("") : "";
  const pays = Boolean(sponsorCheckout(s, "x"));
  button.textContent = pays ? "Continue to payment" : "Send my details";
  $("book-next").textContent = pays ? "Next, you pay on Dodo Payments. The price is before tax, and you see the total in your currency before you pay. It renews every month until you cancel. We check every sponsor before they go live, and if it isn't a fit you get all your money back." : "You don't pay now. We check your details, then email you a payment link.";
}
pick.addEventListener("change", () => { note.textContent = ""; history.replaceState(null, "", `?spot=${pick.value}`); show(); });
show();

// Keep what was typed for this tab, in case the payment is cancelled.
try { const d = JSON.parse(sessionStorage.getItem(DRAFT)) || {}; for (const f of FIELDS) if (typeof d[f] === "string") form.elements[f].value = d[f]; } catch {}
const values = () => Object.fromEntries(FIELDS.map((f) => [f, form.elements[f].value.trim()]));
form.addEventListener("input", (e) => { e.target.removeAttribute("aria-invalid"); note.textContent = ""; try { sessionStorage.setItem(DRAFT, JSON.stringify(values())); } catch {} });

if (receipt) {
  if (receipt.status === "failed" || receipt.status === "cancelled") note.textContent = "The payment didn't go through. Your details are still here, so you can try again.";
  else { finish("Thank you!", "We'll check your details and email you when your spot is live. Your receipt comes from Dodo Payments."); try { sessionStorage.removeItem(DRAFT); } catch {} }
}

function wrong(field) {
  note.textContent = ASK[field] || "Please check your details and try again.";
  const el = form.elements[field];
  if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); }
}
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (button.disabled) return;
  const v = values(), spot = open.find((s) => s.id === pick.value);
  const empty = ["company", "website", "tagline", "name", "email"].find((f) => !v[f]);
  if (empty) return wrong(empty);
  button.disabled = true;
  let status = 0, data = {};
  try { const r = await fetch("/api/sponsor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...v, spot: spot.id }) }); status = r.status; data = await r.json(); } catch {}
  button.disabled = false;
  if (status === 400) return wrong(data.field);
  if (status !== 200 || !data.id) { note.textContent = status === 409 ? "Someone has just taken that spot. Please pick another." : status === 429 ? "Too many tries from this connection today. Please try again tomorrow." : "That didn't work. Please try again in a minute."; return; }
  const pay = sponsorCheckout(spot, data.id);
  if (pay) return location.assign(pay);
  try { sessionStorage.removeItem(DRAFT); } catch {}
  finish("We have your details", `We'll check them and email a payment link to ${v.email}. You haven't paid anything yet.`);
});
