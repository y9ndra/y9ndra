import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Run with the path to the portfolio checkout to reuse its original illustrations.
// node scripts/build-svgs.mjs /path/to/portfolio
if (!process.argv[2]) throw new Error("Pass the path to the portfolio checkout.");

const art = resolve(process.argv[2], "public/assets");
const out = resolve(dirname(fileURLToPath(import.meta.url)), "../assets");
mkdirSync(out, { recursive: true });

function imageURI(path, mime) {
  return `data:image/${mime};base64,${readFileSync(join(art, path)).toString("base64")}`;
}

const themes = { light: { ink: "#121314" }, dark: { ink: "#efefef" } };

function postcardImage(file) {
  const bytes = readFileSync(join(out, "postcard", file));
  return `data:image/${file.split(".").pop()};base64,${bytes.toString("base64")}`;
}

const f = (n, d = 2) => Number(n.toFixed(d)).toString();
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

const roles = [
    "backend-focused full-stack engineer",
    "contributing to open source",
    "building backends that scale",
    "still searching for the One Piece",
  ];

function typewriter(t, roles, { x, y, fontSize = 22, charW = 13.2, type = 0.07, del = 0.035, hold = 1.7, gap = 0.5 }) {
  const events = []; // [time, roleIndex, width]
  let time = 0.8;
  for (let i = 0; i < roles.length; i++) {
    const n = roles[i].length;
    const start = time;
    for (let k = 1; k <= n; k++) events.push([start + k * type, i, k * charW]);
    time = start + n * type + hold;
    for (let k = 1; k <= n; k++) events.push([time + k * del, i, (n - k) * charW]);
    time = time + n * del + gap;
  }
  const cycle = time + 0.6;
  const kt = (s) => f(Math.min(1, s / cycle), 5);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  let textNodes = "";
  roles.forEach((role, i) => {
    const mine = events.filter((e) => e[1] === i);
    const vals = ["0", ...mine.map((e) => f(e[2]))];
    const keys = ["0", ...mine.map((e) => kt(e[0]))];
    textNodes += `
    <clipPath id="tw${i}"><rect x="${x}" y="${y - fontSize}" width="0" height="${fontSize * 1.5}">
      <animate attributeName="width" calcMode="discrete" values="${vals.join(";")}" keyTimes="${keys.join(";")}" dur="${f(cycle)}s" repeatCount="indefinite"/>
    </rect></clipPath>
    <text x="${x}" y="${y}" clip-path="url(#tw${i})" font-family="${MONO}" font-size="${fontSize}" fill="${t.ink}" textLength="${f(role.length * charW)}" lengthAdjust="spacingAndGlyphs" xml:space="preserve">${esc(role)}</text>`;
  });
  const xs = ["0", ...events.map((e) => f(e[2]))];
  const keys = ["0", ...events.map((e) => kt(e[0]))];
  const cursor = `
    <rect x="${x}" y="${y - fontSize + 2}" width="${f(charW * 0.75)}" height="${fontSize + 2}" fill="${t.ink}">
      <animateTransform attributeName="transform" type="translate" calcMode="discrete" values="${xs.map((v) => v + " 0").join(";")}" keyTimes="${keys.join(";")}" dur="${f(cycle)}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1.1s" repeatCount="indefinite"/>
    </rect>`;
  return { textNodes, cursor };
}

function banner(theme, animate = true) {
  const dark = theme === "dark";
  const paper = dark ? "#151b23" : "#f6f8fa";
  const ink = dark ? "#f0f6fc" : "#1f2328";
  const title = animate ? typewriter({ ink }, roles, { x: 40, y: 220, fontSize: 18, charW: 10.3 }) : null;
  const edge = "M0 0 H535 C524 10 527 17 511 29 L515 33 Q493 42 486 56 L489 60 Q468 74 469 85 L458 96 L463 100 Q452 116 459 124 L454 132 Q461 149 444 161 L446 166 Q428 173 431 186 Q435 195 424 206 L427 210 Q411 224 415 238 L409 245 Q412 257 399 268 L403 272 Q391 285 379 290 L382 294 Q359 308 352 319 L328 333 H0 Z";
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1000" height="333" viewBox="0 0 1000 333" role="img" aria-label="Yugendhra E, full-stack engineer. The sun sets behind the mountains.">
  <image id="scene" x="328" width="672" height="333" preserveAspectRatio="none" xlink:href="${postcardImage("sunset-still.webp")}"/>
${animate ? `  <image class="ripples" x="328" y="141.59" width="672" height="191.41" preserveAspectRatio="none" xlink:href="${postcardImage("sunset-ripples.webp")}"/>` : ""}
  <path d="${edge}" fill="${paper}" stroke="${dark ? "#303841" : "#e1e4e7"}" stroke-width="1"/>
  <text x="36" y="160" fill="${ink}" font-family="Georgia,serif" font-style="italic" font-size="68" letter-spacing="-4">Yugendhra E</text>
  ${title ? title.textNodes.trimStart() + title.cursor : `<text x="40" y="220" font-family="${MONO}" font-size="18" textLength="${roles[0].length * 10.3}" lengthAdjust="spacingAndGlyphs" fill="${ink}">${roles[0]}</text>`}
</svg>`;
}

function layer(file) {
  return `<image width="512" height="512" xlink:href="${imageURI("images/character/" + file + ".png", "png")}"/>`;
}

function portrait() {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="116 97 270 270" width="160" height="160" role="img" aria-label="Illustrated portrait of Yugendhra.">
  <style>
    .blink-cover { transform-box: fill-box; transform-origin: 50% 40%; transform: scaleY(0); }
    .upper-lid { --open: translateY(0); --closed: translateY(4px); }
    .blink-cover { --open: scaleY(0); --closed: scaleY(1); }
    @media (prefers-reduced-motion: no-preference) {
      .blink-cover, .upper-lid { animation: blink 13s ease-in-out infinite; }
      @keyframes blink {
        0%, 24%, 26%, 59%, 61%, 94%, 96%, 100% { transform: var(--open); }
        24.85%, 25.15%, 59.85%, 60.15%, 94.85%, 95.15% { transform: var(--closed); }
      }
      .hand { transform-origin: 205px 343px; animation: wave 5s ease-in-out infinite; }
      @keyframes wave {
        0%, 36%, 100% { transform: rotate(0deg); }
        8%, 23% { transform: rotate(-17deg); }
        16%, 30% { transform: rotate(9deg); }
      }
    }
  </style>
  <svg x="116" y="97" width="270" height="269" viewBox="116 97 270 269" overflow="hidden">
  <g transform="translate(0 26)">
    ${layer("body")}
    <g class="hand">${layer("hand")}</g>
    ${layer("head")}${layer("eyebrow")}
    ${layer("mouth-normal")}${layer("pupil")}
    <image class="blink-cover" width="512" height="512" xlink:href="${imageURI("images/character/blink-cover.svg", "svg+xml")}"/>
    <g class="upper-lid">${layer("eyelid")}</g>
    ${layer("hair")}
  </g>
  </svg>
  <rect x="117" y="98" width="268" height="268" rx="28" fill="none" stroke="#808894" stroke-opacity=".4" stroke-width="1.8"/>
</svg>`;
}

function quote(ink) {
  const font = "Georgia, 'Times New Roman', 'Playfair Display', serif";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="96" viewBox="0 0 900 96" role="img" aria-label="I don't want to conquer anything. The greatest person is the one with the most freedom.">
  <text x="450" y="40" text-anchor="middle" font-family="${font}" font-size="22" fill="${ink}">I don't want to conquer anything.</text>
  <text x="450" y="74" text-anchor="middle" font-family="${font}" font-size="22" fill="${ink}">The greatest person is the one with the most <tspan font-weight="700" letter-spacing="1.5">FREEDOM</tspan>.</text>
</svg>`;
}

for (const [name, theme] of Object.entries(themes)) {
  writeFileSync(join(out, `banner-${name}.svg`), banner(name));
  writeFileSync(join(out, `banner-${name}-still.svg`), banner(name, false));
  writeFileSync(join(out, `quote-${name}.svg`), quote(theme.ink));
}
writeFileSync(join(out, "character.svg"), portrait());
