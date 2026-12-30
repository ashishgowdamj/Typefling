/** The email sign-up at the end of every page, with a few letters peeking over it. */
import { letterSvg } from "./packs.js";

const PEEK = [["monster", "B"], ["googly", "O"], ["monster", "A"], ["googly", "M"], ["monster", "S"]];
const SAY = {
  400: "That email doesn't look right. Check it and try again.",
  429: "Too many tries from this connection today. Try again tomorrow.",
};

export function initSubscribe() {
  const form = document.getElementById("mail-form");
  if (!form) return;
  const note = document.getElementById("mail-note"), input = form.elements.email, button = form.querySelector("button");
  document.getElementById("mail-peek").innerHTML = PEEK.map(([pack, c]) => `<img alt="" width="84" height="84" src="data:image/svg+xml,${encodeURIComponent(letterSvg(pack, c, { animated: true }))}">`).join("");
  input.addEventListener("input", () => { note.textContent = ""; input.removeAttribute("aria-invalid"); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    const email = input.value.trim();
    const fail = (text) => { note.textContent = text; input.setAttribute("aria-invalid", "true"); input.focus(); };
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail(SAY[400]);
    button.disabled = true;
    let status = 0;
    try { status = (await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, website: form.elements.website.value }) })).status; } catch {}
    button.disabled = false;
    if (status !== 200) return fail(SAY[status] || "That didn't work. Please try again in a minute.");
    form.reset();
    form.closest(".tf-mail").classList.add("is-in");
    note.textContent = "You're on the list. We'll write when the next pack is out.";
  });
}
