<p align="center">
  <img src="https://typefling.vortexlane.in/api/letter?text=T&pack=googly&size=72" alt="T" height="64" /><img src="https://typefling.vortexlane.in/api/letter?text=Y&pack=marker&size=72" alt="y" height="64" /><img src="https://typefling.vortexlane.in/api/letter?text=P&pack=pixel&size=72" alt="p" height="64" /><img src="https://typefling.vortexlane.in/api/letter?text=E&pack=blocks&size=72" alt="e" height="64" /><img src="https://typefling.vortexlane.in/api/letter?text=F&pack=googly&size=72" alt="f" height="64" /><img src="https://typefling.vortexlane.in/api/letter?text=L&pack=marker&size=72" alt="l" height="64" /><img src="https://typefling.vortexlane.in/api/letter?text=I&pack=pixel&size=72" alt="i" height="64" /><img src="https://typefling.vortexlane.in/api/letter?text=N&pack=blocks&size=72" alt="n" height="64" /><img src="https://typefling.vortexlane.in/api/letter?text=G&pack=googly&size=72" alt="g" height="64" />
</p>

<h1 align="center">Typefling</h1>

<p align="center">Letters you can grab, throw and put on any page.<br />The ones above are live image links, moving inside this README.</p>

<p align="center">
  <a href="https://typefling.vortexlane.in/"><b>Try it</b></a> ·
  <a href="https://typefling.vortexlane.in/library/">Library</a> ·
  <a href="https://typefling.vortexlane.in/studio/">Studio</a> ·
  <a href="https://typefling.vortexlane.in/docs/">Docs</a> ·
  <a href="https://typefling.vortexlane.in/pricing/">Pricing</a> ·
  <a href="https://typefling.vortexlane.in/sponsor/">Sponsor</a>
</p>

<p align="center"><img src="./readme/fling.gif" alt="A pointer pulls the letter r out of the words grab me, lets go, and it springs back" width="720" /></p>

## What you get

- **Text people can play with.** One script and one tag. Letters dodge the pointer, get dragged about and spring home.
- **480 letters and numbers that move by themselves.** Twelve packs, A to Z and 0 to 9, plus four symbols each. Every one is a plain SVG.
- **A picture for every name.** The same name always gets the same initials, with nothing to store.
- **Pictures from a web address.** Put a word in a link and get an SVG back. It works in GitHub READMEs too.
- **No dependencies.** Use plain HTML, React, Vue or anything else that runs in a browser.
- **Kind to readers.** Screen readers get whole phrases, and movement stops for people who ask for less motion. Race track is the exception, so use its still files for them.

## Start in two lines

```html
<script src="https://typefling.vortexlane.in/typefling.js" defer></script>
<type-fling text="Hello there" mode="elastic"></type-fling>
```

It takes its font, size and colour from your CSS, like any other text.

| `mode` | What the letters do |
| --- | --- |
| `elastic` | Dodge the pointer and spring home |
| `magnet` | Lean towards the pointer |
| `wave` | Ripple as the pointer passes |
| `gravity` | Sag while the pointer is near |
| `orbit` | Drift in small loops all the time |

Tune the feel with `k` (how hard letters pull back) and `c` (how fast they settle), and add a drop shadow with `shadow="#ff5a26"`.


## Controls made of letters

Twelve free controls where a letter does the work: the E is a menu, the V becomes the tick, the C is the moon. [Try them all](https://typefling.vortexlane.in/components/).

```html
<script src="https://typefling.vortexlane.in/fling-ui.js" defer></script>

<fling-switch label="Alerts"></fling-switch>
<fling-like count="41"></fling-like>
<fling-loader></fling-loader>
```

## Throw anything

`<fling-it>` makes pictures, buttons, notices and cards throwable. Clicks inside keep working. [Copy one of 16 components](https://typefling.vortexlane.in/components/) or [see a full page](https://typefling.vortexlane.in/throw/).

```html
<script src="https://typefling.vortexlane.in/fling-it.js" defer></script>

<fling-it><img src="shoe.png" alt="Shoe"></fling-it>
<fling-it hang>Sale</fling-it>
<fling-it away>Your order has shipped</fling-it>
```

## Letter packs

<p align="center"><a href="https://typefling.vortexlane.in/library/"><img src="./readme/packs.png" alt="The letters A, B and C in all twelve packs" width="820" /></a></p>

| Pack | What it does | Plan |
| --- | --- | --- |
| [Googly](https://typefling.vortexlane.in/packs/googly/) | Looks around and blinks | Free |
| [Marker](https://typefling.vortexlane.in/packs/marker/) | Writes itself in ink | Free |
| [Pixel](https://typefling.vortexlane.in/packs/pixel/) | Ripples from left to right | Free |
| [Toy blocks](https://typefling.vortexlane.in/packs/blocks/) | Hops and lands | Free |
| [Neon](https://typefling.vortexlane.in/packs/neon/) | Glows, with a loose connection | Pro |
| [Candy cane](https://typefling.vortexlane.in/packs/candy/) | Twists its stripes for ever | Pro |
| [Retro stack](https://typefling.vortexlane.in/packs/stack/) | Fans out in four colours | Pro |
| [Race track](https://typefling.vortexlane.in/packs/track/) | Drives a car round every letter | Pro |
| [Sticker](https://typefling.vortexlane.in/packs/sticker/) | Wiggles as if it wants to peel | Pro |
| [Marquee](https://typefling.vortexlane.in/packs/marquee/) | Chases its light bulbs | Pro |
| [Monster](https://typefling.vortexlane.in/packs/monster/) | Stares with one eye | Pro |
| [Jelly](https://typefling.vortexlane.in/packs/jelly/) | Wobbles | Pro |

## React

Install it straight from the site:

```bash
npm install https://typefling.vortexlane.in/typefling.tgz
```

```jsx
import { Initials, InitialsGroup, Word } from "typefling";

<Word text="Our team" pack="blocks" size={72} />
<Initials name="Maria" size={48} shape="circle" />
<InitialsGroup names={["Maria", "Kenji", "Ada"]} max={2} size={44} />
```

There are no hooks inside, so it works in Server Components. `typefling/core` returns the SVG as text, for Node and edge functions. Needs React 18 or later.

## Letter tags

The same letters without React:

```html
<script type="module" src="https://typefling.vortexlane.in/letters.js"></script>
<type-word text="Hello" pack="blocks" size="80"></type-word>
<type-letter text="A" pack="pixel" size="96"></type-letter>
<type-initials name="Maria Lopez" size="48"></type-initials>
```

## Image links

<p>
  <img src="https://typefling.vortexlane.in/api/word?text=Hello&pack=blocks&size=64" alt="Hello in toy blocks" height="56" />
  &nbsp;&nbsp;
  <img src="https://typefling.vortexlane.in/api/initials?name=Maria&shape=circle&size=64" alt="Initials for Maria" height="56" />
  <img src="https://typefling.vortexlane.in/api/initials?name=Kenji&shape=circle&size=64" alt="Initials for Kenji" height="56" />
  <img src="https://typefling.vortexlane.in/api/initials?name=Ada&shape=circle&size=64" alt="Initials for Ada" height="56" />
</p>

```md
![Hello](https://typefling.vortexlane.in/api/word?text=Hello&pack=blocks)
![Maria](https://typefling.vortexlane.in/api/initials?name=Maria&shape=circle)
![A](https://typefling.vortexlane.in/api/letter?text=A&pack=pixel)
```

Tags, React and image links use the four free packs and share these options:

| Option | Values |
| --- | --- |
| `pack` | `googly`, `marker`, `pixel`, `blocks`. Initials also take `any` |
| `palette` | `original`, `ocean`, `sunset`, `mono`, `spring`, `summer`, `autumn`, `winter` |
| `shape` | `none`, `circle`, `squircle`, `square`, for letters and initials |
| `color` | One six-digit hex colour |
| `size` | Height in pixels |
| `letters` | `1` or `2`, for initials |
| `animated` | `false` for a still. Words are always still here |

Names in image links can show up in hosting logs, so use an id there if names are private.

## Free and Pro

**Free:** the four free packs, still words, every tag, the React package, image links and the Studio.

**Pro:** the other eight packs, moving words in one SVG, and SVG, React and video exports. There is a 7-day trial that needs no card. See [pricing](https://typefling.vortexlane.in/pricing/).

## Run it yourself

You need Node 20 or later. There is nothing to install.

```bash
git clone https://github.com/ashishgowdamj/Typefling.git
cd Typefling
npm run dev
```

After changing the packs, posts, policies or `index.html`, run `npm run pages` to rebuild the generated pages. [SETUP.md](./SETUP.md) explains the files, payments, sponsors and the visitor count.

Found a bug or have an idea for a pack? [Open an issue](https://github.com/ashishgowdamj/Typefling/issues).

## Licence

- The React package in [`npm/`](./npm), with the four free packs, is under the MIT License.
- The Pro letters can be seen here, but need a [Pro plan](https://typefling.vortexlane.in/pricing/) to use. The [terms](https://typefling.vortexlane.in/terms/) explain what you can do with them.
- Parts of the inner-page layout are adapted from [Winkfold](https://github.com/AdityaKodez/winkfold), under the MIT License. See [NOTICE](./NOTICE).

Supported by [Vortex Lane](https://www.vortexlane.in/).
