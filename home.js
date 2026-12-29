/** Home page: one word, as big as the screen allows, that the visitor types and pulls apart. */
export function initHome() {
  const box = document.getElementById("big-word");
  const word = box.querySelector("type-fling");
  const input = document.getElementById("big-input");

  function fit() {
    if (!box.clientWidth) return;
    word.style.fontSize = "100px";
    const { width } = word.getBoundingClientRect();
    if (width) word.style.fontSize = `${Math.min((box.clientWidth / width) * 95, box.clientHeight * 0.86).toFixed(1)}px`;
  }

  input.addEventListener("input", () => {
    word.setAttribute("text", input.value.trim() || "fling");
    fit();
  });
  document.getElementById("big-form").addEventListener("submit", (e) => {
    e.preventDefault();
    word.pulse();
  });
  new ResizeObserver(fit).observe(box);
  document.fonts?.ready.then(() => { fit(); word.pulse(); });
}
