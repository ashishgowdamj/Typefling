/**
 * Free trial and licence keys. Runs in the browser, so it keeps honest people honest;
 * a determined developer can get round it.
 */
import { PAYMENTS, PLANS, TRIAL_DAYS } from "./config.js";

const TRIAL_KEY = "typefling-trial-start";
const LICENSE_KEY = "typefling-license";
const DAY = 86400000;
const API = PAYMENTS.mode === "live" ? "https://live.dodopayments.com" : "https://test.dodopayments.com";
const listeners = new Set();

/**
 * Dodo sends buyers back with ?status=…&license_key=…&email=…. Read what is needed, then take it out of the
 * address straight away so the key and email aren't left in history, shared links or visit counts.
 */
export const receipt = (() => {
  const url = new URL(location.href), q = url.searchParams;
  if (!q.has("status") || !(q.has("payment_id") || q.has("subscription_id"))) return null;
  const found = { status: q.get("status"), key: (q.get("license_key") || "").split(",")[0].trim() };
  for (const name of ["status", "payment_id", "subscription_id", "license_key", "email"]) q.delete(name);
  history.replaceState(null, "", url.pathname + url.search + url.hash);
  return found;
})();

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => {
  try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch {}
  listeners.forEach((fn) => fn());
};

/** Only https links count, so a typo can't send a buyer somewhere odd. */
export const checkoutLink = (url) => (/^https:\/\//.test(url || "") ? url : "");
export const salesOpen = () => Object.values(PLANS).some((p) => checkoutLink(p.checkoutUrl));

function license() {
  try { return JSON.parse(read(LICENSE_KEY)); } catch { return null; }
}

export function access() {
  if (license()?.key) {
    const { key, product } = license();
    const plan = Object.keys(PLANS).find((id) => PLANS[id].product === product) || null; // keys saved before 30 Dec 2026 don't say
    return { pro: true, kind: "license", plan, keyEnd: key.slice(-4), daysLeft: null, canTrial: false };
  }
  const started = Number(read(TRIAL_KEY)) || 0;
  const left = started ? Math.ceil((started + TRIAL_DAYS * DAY - Date.now()) / DAY) : 0;
  const active = left > 0 && left <= TRIAL_DAYS;
  // Until there is something to buy, a finished trial can be started again.
  return { pro: active, kind: active ? "trial" : "free", daysLeft: active ? left : 0, used: started > 0, canTrial: !active && (!started || !salesOpen()) };
}

export function startTrial() {
  if (!access().canTrial) return false;
  write(TRIAL_KEY, String(Date.now()));
  return true;
}

export const onAccessChange = (fn) => listeners.add(fn);

async function call(path, body) {
  const res = await fetch(`${API}/licenses/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { ok: res.ok, status: res.status, data: await res.json().catch(() => ({})) };
}

export async function activate(rawKey) {
  const key = String(rawKey).trim();
  if (!key) return { ok: false, message: "Paste the key from your receipt email." };
  if (!PAYMENTS.businessId) return { ok: false, message: "Keys can't be activated yet. Pro isn't on sale." };
  try {
    const { ok, status, data } = await call("activate", { license_key: key, name: "Typefling web" });
    if (!ok) {
      return { ok: false, message: status === 422 || status === 403
        ? "This key has expired or is already active on its maximum number of devices."
        : "That key wasn't recognised. Check it against your receipt email." };
    }
    const ours = data.business_id === PAYMENTS.businessId && Object.values(PLANS).some((p) => p.product === data.product?.product_id);
    if (!ours) {
      call("deactivate", { license_key: key, license_key_instance_id: data.id }).catch(() => {}); // don't use up a place on it
      return { ok: false, message: "That key is for a different product." };
    }
    write(LICENSE_KEY, JSON.stringify({ key, instance: data.id, product: data.product.product_id, checked: Date.now() }));
    return { ok: true, message: "Pro is on. Thank you!" };
  } catch {
    return { ok: false, message: "Couldn't reach the licence server. Check your connection and try again." };
  }
}

/** After checkout: turn Pro on with the key that came back, and say plainly what happened. Null if nobody just paid. */
export async function finishPurchase() {
  if (!receipt) return null;
  if (receipt.status === "failed" || receipt.status === "cancelled") return { ok: false, message: "The payment didn't go through, so Pro isn't on. You can try again." };
  if (!receipt.key) return { ok: false, message: "Thank you! Your key is on its way by email. Paste it here to turn Pro on." };
  if (license()?.key === receipt.key) return { ok: true, message: "Pro is on. Thank you!" };
  const result = await activate(receipt.key);
  return result.ok
    ? { ok: true, message: "Pro is on. Thank you! Your key is in your email too, for your other browsers." }
    : { ok: false, message: `Thank you for paying! Pro didn't turn on by itself, so paste the key from your email here. (${result.message})` };
}

export async function removeLicense() {
  const saved = license();
  if (!saved) return;
  try { await call("deactivate", { license_key: saved.key, license_key_instance_id: saved.instance }); } catch {}
  write(LICENSE_KEY, null);
}

/** Once a day, check a saved key still works (a cancelled subscription ends it). Being offline never locks anyone out. */
export async function refreshLicense() {
  const saved = license();
  if (!saved || Date.now() - saved.checked < DAY) return;
  try {
    const { ok, data } = await call("validate", { license_key: saved.key, license_key_instance_id: saved.instance });
    if (ok && data.valid === false) write(LICENSE_KEY, null);
    else if (ok) write(LICENSE_KEY, JSON.stringify({ ...saved, checked: Date.now() }));
  } catch {}
}

// Checkout opens in its own tab. When Pro turns on there, turn it on here too.
window.addEventListener("storage", (e) => { if (e.key === LICENSE_KEY || e.key === TRIAL_KEY) listeners.forEach((fn) => fn()); });
