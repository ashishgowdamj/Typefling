# Typefling

An interactive kinetic typography library and playground built with vanilla HTML, CSS, ES Modules, and a composite-only spring physics engine.

## Features

- **Live Kinetic Stage**: Type any phrase (up to 40 characters), grab and fling individual letters with a live elastic tether and pixel-displacement readout, or trigger radial shockwaves.
- **5 Motion Modes**: Switch between **Elastic** (repel + grab & fling), **Magnet**, **Wave**, **Gravity** (floor bounce and wall collisions), and **Orbit**.
- **16 Curated Specimens**: Organized across 4 collections (*Spring & Bounce*, *Editorial & Serif*, *Magnetic & Wave*, *Gravity & Orbit*) with a sticky section index; clicking any specimen loads its phrase, motion mode, typeface, scale, tracking, spring constants, and ink palette.
- **Typography & Spring Customization**: Switch between **Bricolage Grotesque**, **Bodoni Moda**, **Instrument Serif**, and **JetBrains Mono**; adjust size (`S / M / L`), tracking (`Tight / Norm / Wide`), uppercase (`AA`), and spring `Tension` / `Friction` (`Snappy`, `Bouncy`, `Floaty`).
- **Light & Dark UI + 4 Ink Palettes**: Toggle between Light and Dark UI modes and customize the artboard with **Paper**, **Cobalt**, **Matcha**, or **Obsidian** palettes.
- **Accessibility**: Full keyboard navigation (`Space` to pulse, `Esc` to reset, `Tab` + `Enter`/`Space` on individual letters), `touch-action: none` on the stage, and `prefers-reduced-motion` support with a manual **Motion: Full / Reduced** toggle.

## Running Locally

No build step or dependencies are required. Serve the `Typefling` directory with any static HTTP server, for example:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173` in your browser.

## Share & Export

- **Share scene link**: Encodes the current phrase, motion mode, typography settings, palette, UI mode, and spring constants into URL query parameters and copies the link to the clipboard.
- **Copy JSON specs**: Copies the current scene configuration as formatted JSON.
- **Save PNG poster**: Renders a 2× HiDPI PNG (`typefling-poster.png`) of the current live artboard frame. *Note: PNG export captures a still frame of the live kinetic state rather than an animated video or GIF.*
