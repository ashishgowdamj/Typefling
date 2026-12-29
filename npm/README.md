# typefling

Animated SVG letters, words and initials for React and the web. No dependencies.

```jsx
import { Initials, InitialsGroup, Word } from "typefling";

<Word text="Our team" pack="blocks" size={72} />
<Initials name="Maria" size={48} shape="circle" />
<InitialsGroup names={["Maria", "Kenji", "Ada"]} max={2} size={44} />
```

- `typefling/core` returns SVG text, for Node, build scripts and edge functions.
- `typefling/web` registers `<type-letter>`, `<type-word>` and `<type-initials>`.

Four packs are included: `googly`, `marker`, `pixel` and `blocks`. The same name always gives the same initials.

Docs: https://typefling.vortexlane.in/#docs
