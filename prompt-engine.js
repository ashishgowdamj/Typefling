import { STICKER_ITEMS, EMOJI_ITEMS } from "./specimens.js";

const STICKER_KEYWORDS = [
  { re: /\b(starburst|star)\b/i, id: "starburst" },
  { re: /\b(bolt|lightning|electric|zap)\b/i, id: "bolt" },
  { re: /\b(sparkle|sparkles|magic)\b/i, id: "sparkle" },
  { re: /\b(heart|love)\b/i, id: "heart" },
  { re: /\b(smile|happy|face)\b/i, id: "smile" },
  { re: /\b(arrow|pointer|cursor)\b/i, id: "arrow" },
  { re: /\b(crown|king|royal)\b/i, id: "crown" },
  { re: /\b(target|aim|bullseye)\b/i, id: "target" },
];

const EMOJI_KEYWORDS = [
  { re: /\b(rocket|launch|space)\b/i, char: "🚀" },
  { re: /\b(fire|hot|lit)\b/i, char: "🔥" },
  { re: /\b(disco|party|midnight)\b/i, char: "🪩" },
  { re: /\b(boom|explode|burst)\b/i, char: "💥" },
  { re: /\b(zap|lightning|fast)\b/i, char: "⚡" },
];

const STOP_WORDS_RE =
  /\b(make|create|generate|show|build|with|in|on|and|a|an|the|bouncy|bounce|elastic|snap|snappy|magnet|magnetic|pull|wave|ripple|gravity|drop|fall|orbit|float|floating|drift|cobalt|blue|matcha|green|obsidian|dark|night|midnight|paper|light|cream|serif|editorial|bodoni|instrument|mono|monospace|code|bricolage|bold|uppercase|caps|large|big|huge|small|tiny|tight|wide|sticker|emoji|mode|pulse|burst)\b/gi;

export function parsePromptToScene(rawPrompt) {
  const prompt = (rawPrompt || "").trim();
  if (!prompt) {
    return {
      phrase: "Pull & Fling",
      mode: "elastic",
      font: "bricolage",
      size: "md",
      tracking: "normal",
      uppercase: false,
      theme: "paper",
      k: 260,
      c: 16,
      sticker: null,
      pulse: true,
    };
  }

  // Strip quoted phrase before detecting style/motion keywords
  const quoteMatch = prompt.match(/["“”'‘’]([^"“”'‘’]+)["“”'‘’]/);
  const styleText = quoteMatch ? prompt.replace(quoteMatch[0], " ") : prompt;

  // 1. Motion mode & spring constants
  let mode = "elastic";
  let k = 260;
  let c = 16;
  let pulse = true;

  if (/\b(gravity|drop|fall|heavy)\b/i.test(styleText)) {
    mode = "gravity";
    k = 260;
    c = 16;
    pulse = false;
  } else if (/\b(orbit|float|floating|drift|space|zero)\b/i.test(styleText)) {
    mode = "orbit";
    k = 120;
    c = 10;
    pulse = false;
  } else if (/\b(wave|ripple|ocean|flow)\b/i.test(styleText)) {
    mode = "wave";
    k = 210;
    c = 13;
  } else if (/\b(magnet|magnetic|attract|pull)\b/i.test(styleText)) {
    mode = "magnet";
    k = 250;
    c = 15;
  } else if (/\b(bouncy|bounce|boing|springy|elastic)\b/i.test(styleText)) {
    mode = "elastic";
    k = 340;
    c = 9;
  } else if (/\b(snappy|snap|fast|crisp)\b/i.test(styleText)) {
    mode = "elastic";
    k = 420;
    c = 18;
  }

  // 2. Typeface, size, tracking, case
  let font = "bricolage";
  if (/\b(bodoni|editorial)\b/i.test(styleText)) font = "bodoni";
  else if (/\b(serif|instrument|elegant|poise)\b/i.test(styleText)) font = "instrument";
  else if (/\b(mono|monospace|code|tech|terminal)\b/i.test(styleText)) font = "mono";

  let size = "md";
  if (/\b(large|big|huge)\b/i.test(styleText)) size = "lg";
  else if (/\b(small|compact|tiny)\b/i.test(styleText)) size = "sm";

  let tracking = "normal";
  if (/\b(tight)\b/i.test(styleText)) tracking = "tight";
  else if (/\b(wide)\b/i.test(styleText)) tracking = "wide";

  const uppercase = /\b(uppercase|all caps|caps)\b/i.test(styleText);

  // 3. Ink palette
  let theme = "paper";
  if (/\b(cobalt|blue)\b/i.test(styleText)) theme = "cobalt";
  else if (/\b(matcha|green|forest)\b/i.test(styleText)) theme = "matcha";
  else if (/\b(obsidian|dark|black|night|midnight)\b/i.test(styleText)) theme = "obsidian";
  else if (/\b(paper|light|cream|ivory)\b/i.test(styleText)) theme = "paper";

  // 4. Sticker
  let sticker = null;
  for (const entry of STICKER_KEYWORDS) {
    if (entry.re.test(styleText)) {
      sticker = STICKER_ITEMS.find((s) => s.id === entry.id) || null;
      if (sticker) break;
    }
  }

  // 5. Extract quoted phrase or clean remaining words
  let phrase = "";
  if (quoteMatch && quoteMatch[1].trim()) {
    phrase = quoteMatch[1].trim();
  } else {
    const cleaned = prompt
      .replace(STOP_WORDS_RE, " ")
      .replace(/\s+/g, " ")
      .trim();
    phrase = cleaned || "Typefling";
  }

  // Append explicit emoji from prompt or keyword if not already in phrase
  const explicitEmoji = prompt.match(/\p{Extended_Pictographic}/gu);
  if (explicitEmoji && explicitEmoji.length > 0) {
    const em = explicitEmoji[0];
    if (!phrase.includes(em)) {
      phrase = `${em} ${phrase}`;
    }
  } else {
    for (const ek of EMOJI_KEYWORDS) {
      if (ek.re.test(prompt) && !phrase.includes(ek.char)) {
        phrase = `${ek.char} ${phrase}`;
        break;
      }
    }
  }

  return {
    phrase: phrase.slice(0, 40),
    mode,
    font,
    size,
    tracking,
    uppercase,
    theme,
    k,
    c,
    sticker,
    pulse,
  };
}
