/** The small tag beside the logo: "Pro" for people who have paid, "Trial" during the free trial, nothing on Free. */
import { access, onAccessChange } from "./pro.js";

function render() {
  const { kind } = access(), link = document.querySelector(".brand-link");
  const text = kind === "license" ? "Pro" : kind === "trial" ? "Trial" : "";
  link.querySelector(".brand-tag")?.remove();
  link.setAttribute("aria-label", text ? `Typefling home, ${text} is on` : "Typefling home");
  if (!text) return;
  const tag = document.createElement("span");
  tag.className = `brand-tag is-${kind}`;
  tag.textContent = text;
  link.append(tag);
}

export function showPlanTag() {
  render();
  onAccessChange(render);
}
