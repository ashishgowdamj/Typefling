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
