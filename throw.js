/** The examples on /throw/. */
const $ = (id) => document.getElementById(id);
const shoe = $("tw-shoe"), picks = [...document.querySelectorAll(".tw-pick button")];
const ALT = { hightop: "A blue, black and white high-top", shoe: "An orange and white running shoe" };
for (const pick of picks) pick.onclick = () => {
  shoe.src = `/${pick.value}.webp`; shoe.alt = ALT[pick.value];
  picks.forEach((p) => p.setAttribute("aria-pressed", String(p === pick)));
};
new Image().src = "/shoe.webp"; // ready before it is asked for

let bag = 0;
$("tw-add").onclick = () => { bag++; $("tw-bag").textContent = `${bag} ${bag === 1 ? "pair" : "pairs"} in your bag`; };

const note = $("tw-note"), back = $("tw-back");
note.addEventListener("away", (e) => { e.preventDefault(); note.style.visibility = "hidden"; back.hidden = false; });
back.onclick = () => { note.style.visibility = ""; back.hidden = true; $("tw-close").focus({ preventScroll: true }); };

const deck = $("tw-deck");
const lay = () => [...deck.children].forEach((c, i) => {
  c.style.setProperty("--z", 9 - i); c.style.setProperty("--a", `${[0, 4, -4, 7][i]}deg`);
  c.inert = i > 0; c.setAttribute("aria-hidden", i > 0);
});
deck.addEventListener("away", (e) => { e.preventDefault(); deck.append(e.target); lay(); });
$("tw-next").onclick = () => deck.firstElementChild.throw(1000, -420);
lay();
