/** One short message at the bottom of the screen, such as "Saved googly-hello.svg". */
let box, timer;
export function toast(text) {
  if (!box) {
    box = document.createElement("div");
    box.className = "tf-toast";
    box.setAttribute("role", "status");
    document.body.append(box);
  }
  clearTimeout(timer);
  box.textContent = text;
  requestAnimationFrame(() => box.classList.add("is-on"));
  timer = setTimeout(() => box.classList.remove("is-on"), 2600);
}
