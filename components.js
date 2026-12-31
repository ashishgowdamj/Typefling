/** Demos, resets and copy buttons on /components/. */
import { copyText } from "./pages.js";
import { RUN } from "./components-run.js";

for (const item of document.querySelectorAll(".cp-item")) {
  const demo = item.querySelector(".cp-demo"), first = demo.innerHTML, code = item.querySelector("[data-code]").textContent;
  const copy = item.querySelector("[data-copy]"), label = copy.textContent;
  RUN[item.id]?.();
  item.querySelector("[data-again]").onclick = () => { demo.innerHTML = first; RUN[item.id]?.(); };
  copy.onclick = async () => {
    copy.textContent = (await copyText(copy, code)) ? "Copied" : "Open the code";
    clearTimeout(copy.wait);
    copy.wait = setTimeout(() => { copy.textContent = label; }, 1600);
  };
}

/* Letter controls: the code window, copy buttons and a progress cup that pours. */
const box = document.querySelector(".ui-dialog"), body = box.querySelector("[data-ui-body]"), stage = box.querySelector(".ui-stage");
for (const button of document.querySelectorAll("[data-ui-copy]")) {
  const label = button.textContent;
  button.onclick = async () => {
    const code = box.contains(button) ? body.querySelector("pre").textContent : button.previousElementSibling.textContent;
    button.textContent = (await copyText(button, code)) ? "Copied" : "Select it";
    clearTimeout(button.wait);
    button.wait = setTimeout(() => { button.textContent = label; }, 1600);
  };
}
for (const item of document.querySelectorAll(".ui-item")) item.querySelector("[data-ui-code]").onclick = () => {
  const about = item.querySelector("template");
  box.querySelector("h2").textContent = item.querySelector("h2").textContent;
  box.querySelector("p").textContent = about.dataset.about;
  body.replaceChildren(about.content.cloneNode(true));
  stage.innerHTML = item.querySelector(".ui-stage").firstElementChild.outerHTML;
  box.showModal();
};
box.querySelector("[data-ui-close]").onclick = () => box.close();
box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
box.addEventListener("close", () => { if (!box.open) stage.replaceChildren(); });

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => {
  if (!document.hidden) for (const cup of document.querySelectorAll("fling-progress")) {
    if (cup.seen === false) continue;
    if (cup.value >= 100) cup.held = (cup.held || 0) + 1;
    cup.value = cup.value < 100 ? Math.min(100, cup.value + 9 + Math.random() * 16) : 100;
    if (cup.held > 3) { cup.held = 0; cup.value = 0; }
  }
}, 800);
