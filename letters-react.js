/** React components. No hooks and no client code, so they also work in Server Components. */
import { createElement } from "react";
import { cleanWord, initialsSvg, letterSvg, wordSvg } from "./letters-core.js";

const show = (html, { className, style, title }) => createElement("span", { className, title, style: { display: "inline-block", lineHeight: 0, ...style }, dangerouslySetInnerHTML: { __html: html } });
const hex = (color) => (/^#[0-9a-f]{6}$/i.test(color || "") ? color : undefined);

export function Letter({ text = "A", pack = "googly", palette, shape, color, size = 64, animated = true, ...rest }) {
  const ch = cleanWord(text).trim()[0];
  return ch ? show(letterSvg(pack, ch, { palette, shape, color: hex(color), size: Number(size), animated }), rest) : null;
}
export function Word({ text = "", pack = "googly", palette, color, size = 74, ...rest }) {
  return cleanWord(text).trim() ? show(wordSvg(pack, text, { palette, color: hex(color), size: Number(size), animated: false }), rest) : null;
}
export function Initials({ name = "", pack = "any", palette, shape = "squircle", color, size = 40, letters = 1, animated = true, ...rest }) {
  return show(initialsSvg(name, { pack, palette, shape, color: hex(color), size: Number(size), letters, animated }), { title: name, ...rest });
}
export function InitialsGroup({ names = [], max = 5, size = 40, className, style, ...options }) {
  const extra = names.length - max;
  return createElement("span", { className, style: { display: "inline-flex", alignItems: "center", ...style } },
    ...names.slice(0, max).map((name, i) => createElement(Initials, { key: `${name}-${i}`, name, size, ...options, style: { marginLeft: i ? -size * 0.2 : 0 } })),
    extra > 0 ? createElement("span", { key: "more", style: { marginLeft: 6, fontSize: size * 0.36, fontWeight: 600 } }, `+${extra}`) : null);
}
