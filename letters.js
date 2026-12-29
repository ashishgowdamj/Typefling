/**
 * Letter tags for any page:
 *   <script type="module" src="https://typefling.vortexlane.in/letters.js"></script>
 *   <type-letter text="A" pack="pixel"></type-letter>
 *   <type-initials name="Maria"></type-initials>
 *   <type-word text="Hello"></type-word>
 */
import { cleanWord, initialsSvg, letterSvg, wordSvg } from "./letters-core.js";

const OPTIONS = ["pack", "palette", "shape", "color", "size", "animated", "letters"];
// Server rendering has no HTMLElement; the tags simply wait for the browser.
const Base = globalThis.HTMLElement || class {};
const make = (required, draw) => class extends Base {
  static observedAttributes = [required, ...OPTIONS];
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }
  render() {
    const o = Object.fromEntries(OPTIONS.filter((k) => this.hasAttribute(k)).map((k) => [k, this.getAttribute(k)]));
    if (!/^#[0-9a-f]{6}$/i.test(o.color || "")) delete o.color;
    o.size = parseInt(o.size) > 0 ? Math.min(1024, parseInt(o.size)) : undefined;
    o.animated = o.animated !== "false";
    o.letters = o.letters === "2" ? 2 : 1;
    const svg = draw(this.getAttribute(required) || "", o);
    (this.shadowRoot || this.attachShadow({ mode: "open" })).innerHTML = `<style>:host{display:inline-block;line-height:0}:host([hidden]){display:none}svg{max-width:100%;height:auto}</style>${svg}`;
  }
};
if (globalThis.customElements) {
  const tags = {
    "type-letter": ["text", (t, o) => { const c = cleanWord(t).trim()[0]; return c ? letterSvg(o.pack, c, o) : ""; }],
    "type-word": ["text", (t, o) => (cleanWord(t).trim() ? wordSvg(o.pack, t, { ...o, animated: false }) : "")],
    "type-initials": ["name", (n, o) => initialsSvg(n, o)],
  };
  for (const [tag, [attr, draw]] of Object.entries(tags)) if (!customElements.get(tag)) customElements.define(tag, make(attr, draw));
}
