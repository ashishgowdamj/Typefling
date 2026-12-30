/** Theme, stars and copy buttons for the pack, blog and changelog pages. */
import { tray } from "./pages.js";
import { countView } from "./count.js";
import { showStars } from "./stars.js";
import { showPlanTag } from "./plan-tag.js";
import { refreshLicense } from "./pro.js";
import { initSubscribe } from "./subscribe.js";

const root = document.documentElement, toggle = document.getElementById("ui-mode-toggle");
const setMode = (mode, keep) => {
  root.dataset.uiMode = mode;
  root.dataset.theme = mode === "dark" ? "obsidian" : "paper";
  toggle.setAttribute("aria-pressed", String(mode === "dark"));
  toggle.setAttribute("aria-label", mode === "dark" ? "Switch to light mode" : "Switch to dark mode");
  if (keep) try { localStorage.setItem("typefling-ui-mode", mode); } catch {}
};
setMode(root.dataset.uiMode);
toggle.addEventListener("click", () => setMode(root.dataset.uiMode === "dark" ? "light" : "dark", true));
document.querySelectorAll("[data-code]").forEach((el) => tray(el, el.textContent, el.dataset.lang));
showStars();
showPlanTag();
initSubscribe();
refreshLicense();
// The 404 page answers for any address, so it is counted as one page.
countView(document.querySelector("link[rel=canonical]") ? location.pathname : "/404");
