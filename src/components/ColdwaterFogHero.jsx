import { useEffect, useRef } from 'react'

const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@800&family=Schibsted+Grotesk:wght@400;500;600&family=Azeret+Mono:wght@500&display=swap'

const VERT_SRC = `attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`

const FRAG_HEADER = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`

const FIT_FRAG =
  FRAG_HEADER +
  `uniform sampler2D uTex; uniform vec2 uRes; uniform vec4 uCover;
void main() { gl_FragColor = texture2D(uTex, gl_FragCoord.xy / uRes * uCover.xy + uCover.zw); }`

const BLUR_FRAG =
  FRAG_HEADER +
  `uniform sampler2D uTex; uniform vec2 uRes; uniform vec2 uDir;
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec4 c = texture2D(uTex, uv) * 0.2270270270;
  c += (texture2D(uTex, uv + uDir * 1.3846153846) + texture2D(uTex, uv - uDir * 1.3846153846)) * 0.3162162162;
  c += (texture2D(uTex, uv + uDir * 3.2307692308) + texture2D(uTex, uv - uDir * 3.2307692308)) * 0.0702702703;
  gl_FragColor = c;
}`

const MASK_FRAG =
  FRAG_HEADER +
  `uniform sampler2D uPrev; uniform vec2 uRes; uniform float uScale; uniform vec2 uDecay;
uniform vec4 uSeg[24]; uniform vec4 uBrush[24]; uniform int uCount;
void main() {
  vec4 m = texture2D(uPrev, gl_FragCoord.xy / uRes);
  m.rg = max(m.rg - uDecay, 0.0);
  vec2 p = gl_FragCoord.xy * uScale;
  for (int i = 0; i < 24; i++) {
    if (i >= uCount) break;
    vec4 s = uSeg[i]; vec4 b = uBrush[i];
    vec2 pa = p - s.xy, ba = s.zw - s.xy;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
    float a = (1.0 - smoothstep(b.x * b.y, b.x, length(pa - ba * h))) * b.w;
    if (b.z < 0.5) m.r = max(m.r, a); else m.g = max(m.g, a);
  }
  gl_FragColor = vec4(m.rg, 0.0, 1.0);
}`

const GLASS_FRAG =
  FRAG_HEADER +
  `uniform sampler2D uPhoto, uBlur, uMask, uText, uTextSoft;
uniform vec2 uRes; uniform vec4 uCover; uniform float uDpr, uTime, uFogIn, uTextIn;
uniform vec3 uHead[16]; uniform int uHeadN;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 hash3(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s / 0.9375; }
vec3 photo(vec2 uv) { return texture2D(uPhoto, uv * uCover.xy + uCover.zw).rgb; }

// one droplet per cell at most: xy = position inside the drop (-1..1), z = coverage, w = radius in css px
vec4 drops(vec2 p, float cell, float r0, float r1, float prob, float seed) {
  vec2 id = floor(p / cell), f = fract(p / cell) - 0.5;
  vec3 h = hash3(id + seed);
  if (h.z > prob) return vec4(0.0);
  vec3 g = hash3(id + seed + 71.3);
  float r = mix(r0, r1, h.x * h.x);
  vec2 d = (f - (g.xy - 0.5) * (1.0 - 2.0 * r)) / r;
  float l = length(d);
  if (l >= 1.0) return vec4(0.0);
  float aa = clamp(1.5 / (r * cell * uDpr), 0.02, 0.6);
  return vec4(d, 1.0 - smoothstep(1.0 - aa, 1.0, l), r * cell);
}
// a water drop works as a small lens: it shows the view sharp and upside down, with a highlight
vec3 lens(vec3 base, vec4 d, vec2 uv, float k) {
  if (d.z <= 0.0) return base;
  float l = length(d.xy), z = sqrt(max(1.0 - l * l, 0.0));
  vec3 col = mix(photo(uv - d.xy * d.w * 2.4 * uDpr / uRes), base, 0.3) * mix(0.55, 1.08, z);
  col += pow(max(dot(normalize(vec3(d.xy * 0.9, z)), normalize(vec3(-0.45, 0.55, 0.7))), 0.0), 26.0) * 0.85;
  // the lamp inside shows as a pale crescent along the bottom of the drop
  col += smoothstep(0.5, 0.95, l) * max(-d.y, 0.0) * 0.32;
  return mix(base, col, d.z * k);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 px = gl_FragCoord.xy / uDpr;
  float aspect = uRes.x / uRes.y;
  float big = fbm(px / 460.0 + vec2(0.0, uTime * 0.006));
  float mid = noise(px / 70.0);
  float fine = noise(px / 6.0);

  // how clear the glass is: wiped, drip trails, and the written words
  vec4 m = texture2D(uMask, uv);
  float w = m.r + (big - 0.5) * 0.42 + (mid - 0.5) * 0.16;
  float wipe = smoothstep(0.2, 0.42, w);
  float trail = smoothstep(0.15, 0.5, m.g + (mid - 0.5) * 0.2) * 0.92;
  vec4 tx = texture2D(uText, uv);
  float order = tx.g / max(tx.r, 0.004);
  float tv = mix(tx.r, texture2D(uTextSoft, uv).r, 0.5) + (fine - 0.5) * 0.14 + (mid - 0.5) * 0.08;
  tv *= 1.0 - smoothstep(uTextIn - 0.025, uTextIn, order);
  float text = smoothstep(0.4, 0.56, tv);
  float fogIn = smoothstep(big * 0.55, big * 0.55 + 0.45, uFogIn);
  float fog = (1.0 - max(max(wipe, trail), text)) * fogIn;

  // the fog: the blurred view, lifted and greyed, warmed by a lamp inside the cabin
  vec3 sharp = photo(uv);
  vec3 soft = texture2D(uBlur, uv).rgb;
  float lum = dot(soft, vec3(0.299, 0.587, 0.114));
  float lamp = exp(-length((uv - vec2(0.06, -0.08)) * vec2(aspect, 1.0)) * 1.5);
  vec3 haze = vec3(0.53, 0.57, 0.62) * (0.84 + 0.28 * big) + vec3(0.34, 0.19, 0.07) * lamp;
  vec3 fogCol = mix(mix(vec3(lum), soft, 0.5) * 1.2, haze, 0.56) + soft * soft * 0.7;
  fogCol *= 0.965 + 0.07 * noise(px / 2.2) + (fine - 0.5) * 0.04;
  vec3 clearCol = mix(sharp, soft, 0.04) * 0.94;
  clearCol *= 1.0 - 0.12 * text;
  vec3 col = mix(clearCol, fogCol, fog);

  // condensation: a few scattered drops, and beads along the edges of what was wiped or written
  col = lens(col, drops(px + 5.0, 26.0, 0.08, 0.26, 0.15, 2.0), uv, 0.85 * fog);
  // beads sit where the wipe has an edge, not across an area that is fogging over evenly
  vec2 e6 = 6.0 * uDpr / uRes;
  float edge = length(vec2(
    texture2D(uMask, uv + vec2(e6.x, 0.0)).r - texture2D(uMask, uv - vec2(e6.x, 0.0)).r,
    texture2D(uMask, uv + vec2(0.0, e6.y)).r - texture2D(uMask, uv - vec2(0.0, e6.y)).r));
  float bandW = smoothstep(0.08, 0.3, edge) * (1.0 - wipe * 0.85);
  float bandT = smoothstep(0.2, 0.34, tv) * (1.0 - smoothstep(0.38, 0.5, tv));
  float band = max(bandW, bandT) * fogIn;
  col = lens(col, drops(px + vec2(31.0, 17.0), 10.0, 0.2, 0.42, 0.55, 3.0), uv, band);
  col = lens(col, drops(px + vec2(7.0, 51.0), 6.5, 0.18, 0.38, 0.45, 4.0), uv, band * 0.8);

  // the heads of the running drips
  for (int i = 0; i < 16; i++) {
    if (i >= uHeadN) break;
    vec3 hd = uHead[i];
    vec2 d = (gl_FragCoord.xy - hd.xy) / hd.z; d.y *= 0.8;
    float l = length(d);
    if (l < 1.0) col = lens(col, vec4(d, 1.0 - smoothstep(0.82, 1.0, l), hd.z / uDpr), uv, 1.0);
  }

  col *= 1.0 - 0.2 * smoothstep(0.55, 1.25, length((uv - 0.5) * vec2(aspect, 1.0) * 1.1));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.022;
  gl_FragColor = vec4(col, 1.0);
}`

const SCOPED_CSS = `
.cold {
  --ink: #F4F1EA;
  --soft: rgba(244,241,234,0.74);
  --line: rgba(244,241,234,0.34);
  --hair: rgba(244,241,234,0.22);
  --pad: clamp(18px, 2.6vw, 40px);
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --hand: "Shantell Sans", "Trebuchet MS", sans-serif;
  --sans: "Schibsted Grotesk", "Helvetica Neue", Arial, sans-serif;
  --mono: "Azeret Mono", ui-monospace, Menlo, Consolas, monospace;

  position: relative;
  z-index: 45;
  isolation: isolate;
  overflow: hidden;
  height: 100vh;
  height: 100svh;
  min-height: 600px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr) auto;
  padding: var(--pad);
  background: #151A20;
  color: var(--ink);
  font-family: var(--sans);
  text-shadow: 0 1px 16px rgba(10,13,17,0.34);
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
}

.cold,
.cold *,
.cold *::before,
.cold *::after {
  box-sizing: border-box;
}

.cold .mono {
  font: 500 11px/1.4 var(--mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.cold .still,
.cold::before,
.cold .glass {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.cold .still {
  z-index: -3;
  object-fit: cover;
  object-position: 50% 50%;
  filter: blur(16px) saturate(0.7);
  transform: scale(1.08);
  max-width: none;
}

.cold::before {
  content: "";
  z-index: -2;
  background: rgba(118,126,134,0.42);
}

.cold::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: clamp(130px, 24vh, 240px);
  z-index: 1;
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    rgba(18, 23, 29, 0) 0%,
    rgba(18, 23, 29, 0.24) 36%,
    rgba(18, 23, 29, 0.68) 74%,
    #12171d 100%
  );
}

.cold .glass {
  z-index: -1;
  display: block;
  opacity: 0;
  transition: opacity 600ms ease;
}

.cold .top {
  position: relative;
  z-index: 4;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 24px;
}

.cold .brand {
  justify-self: start;
  display: inline-grid;
  border: 1px solid var(--ink);
  color: var(--ink);
  text-decoration: none;
  font: 500 11px/1 var(--mono);
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.cold .brand span {
  padding: 6px 8px 5px 10px;
}

.cold .brand span + span {
  border-top: 1px solid var(--ink);
}

.cold .place {
  margin: 0;
  color: var(--soft);
  white-space: nowrap;
}

.cold .nav {
  grid-column: 3;
  justify-self: end;
  position: relative;
}

.cold .menu-btn {
  display: none;
}

.cold .menu {
  display: flex;
  gap: 28px;
}

.cold .menu a {
  color: var(--ink);
  text-decoration: none;
  font: 500 14px/1 var(--sans);
  transition: color 200ms ease;
}

.cold .menu .num {
  display: none;
}

.cold.has-menu .menu-btn {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  padding: 0;
  border: 1px solid var(--line);
  background: rgba(16,20,25,0.26);
  color: var(--ink);
  border-radius: 0;
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
  transition: background-color 200ms ease;
}

.cold.has-menu .menu-btn:hover {
  background: rgba(16,20,25,0.5);
}

.cold.has-menu .menu-btn span {
  grid-area: 1 / 1;
  width: 18px;
  height: 1.5px;
  background: currentColor;
  rotate: 0deg;
  transition: rotate 220ms var(--ease), translate 220ms var(--ease) 160ms;
}

.cold.has-menu .menu-btn span:first-child {
  translate: 0 -3.5px;
}

.cold.has-menu .menu-btn span:last-child {
  translate: 0 3.5px;
}

.cold.has-menu.is-menu .menu-btn span {
  translate: 0 0;
  transition: translate 220ms var(--ease), rotate 260ms var(--ease) 160ms;
}

.cold.has-menu.is-menu .menu-btn span:first-child {
  rotate: 45deg;
}

.cold.has-menu.is-menu .menu-btn span:last-child {
  rotate: -45deg;
}

.cold.has-menu .menu {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: min(300px, calc(100vw - 2 * var(--pad)));
  display: grid;
  gap: 0;
  padding: 8px 22px 12px;
  background: rgba(14,17,21,0.72);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(244,241,234,0.14);
  clip-path: inset(0 0 100% 0);
  visibility: hidden;
  transition: clip-path 300ms var(--ease), visibility 0s linear 300ms;
}

.cold.has-menu.is-menu .menu {
  clip-path: inset(0 0 0 0);
  visibility: visible;
  transition: clip-path 550ms var(--ease), visibility 0s;
}

.cold.has-menu .menu a {
  display: flex;
  align-items: baseline;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--hair);
  color: rgba(244,241,234,0.82);
  font: 500 24px/1 var(--sans);
  letter-spacing: -0.02em;
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 200ms ease, transform 300ms var(--ease), color 200ms ease;
}

.cold.has-menu .menu a:last-child {
  border-bottom: none;
}

.cold.has-menu .menu a:hover {
  color: var(--ink);
}

.cold.has-menu.is-menu .menu a {
  opacity: 1;
  transform: none;
  transition: opacity 450ms ease, transform 550ms var(--ease), color 200ms ease;
}

.cold.has-menu.is-menu .menu a:nth-child(1) {
  transition-delay: 120ms, 120ms, 0ms;
}

.cold.has-menu.is-menu .menu a:nth-child(2) {
  transition-delay: 180ms, 180ms, 0ms;
}

.cold.has-menu.is-menu .menu a:nth-child(3) {
  transition-delay: 240ms, 240ms, 0ms;
}

.cold.has-menu.is-menu .menu a:nth-child(4) {
  transition-delay: 300ms, 300ms, 0ms;
}

.cold.has-menu .menu .num {
  display: inline;
  color: var(--soft);
  font: 500 11px/1 var(--mono);
  letter-spacing: 0.08em;
}

.cold h1 {
  position: relative;
  z-index: 1;
  align-self: center;
  margin: 0;
  color: var(--ink);
  font: 800 clamp(72px, min(12.4vw, 23vh), 212px)/0.92 var(--hand);
  letter-spacing: 0;
  user-select: text;
  -webkit-user-select: text;
}

.cold .ln {
  display: block;
  width: max-content;
}

.cold .ln + .ln {
  margin-left: 0.85em;
}

.cold .foot {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  grid-template-areas: "lede hint readout";
  align-items: end;
  gap: 24px;
}

.cold .lede {
  grid-area: lede;
  display: grid;
  gap: 22px;
  justify-items: start;
  max-width: 42ch;
}

.cold .lede > p {
  margin: 0;
  font: 400 16px/1.55 var(--sans);
}

.cold .actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 22px;
}

.cold .cta {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  height: 50px;
  padding: 0 22px;
  background: var(--ink);
  color: #151A20;
  text-shadow: none;
  text-decoration: none;
  font: 600 15px/1 var(--sans);
  white-space: nowrap;
  transition: background-color 200ms ease;
}

.cold .cta:hover {
  background: #FFFFFF;
}

.cold .cta svg {
  width: 14px;
  height: 10px;
  flex: none;
}

.cold .price {
  margin: 0;
  font: 500 15px/1.35 var(--sans);
}

.cold .price span {
  display: block;
  color: var(--soft);
  font-size: 14px;
  font-weight: 400;
}

.cold .hint {
  grid-area: hint;
  justify-self: center;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0;
  white-space: nowrap;
  color: inherit;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 700ms ease, transform 700ms ease;
}

.cold .hint svg {
  width: 30px;
  height: 16px;
  flex: none;
}

.cold .readout {
  grid-area: readout;
  justify-self: end;
  display: flex;
  margin: 0;
}

.cold .readout > div + div {
  padding-left: 26px;
  margin-left: 26px;
  border-left: 1px solid var(--hair);
}

.cold .readout > div[hidden] {
  display: none;
}

.cold .readout dt {
  margin-bottom: 8px;
  color: var(--soft);
}

.cold .readout dd {
  margin: 0;
  font: 500 30px/1 var(--sans);
  letter-spacing: -0.03em;
}

.cold .tip {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 3;
  width: 60px;
  height: 60px;
  border: 1px solid rgba(244,241,234,0.34);
  border-radius: 50%;
  pointer-events: none;
  opacity: 0;
  transition: opacity 300ms ease;
}

.cold.is-pending .still,
.cold.is-pending::before,
.cold.is-live .still,
.cold.is-live::before {
  opacity: 0;
}

.cold.is-pending h1,
.cold.is-live h1 {
  color: transparent;
  text-shadow: none;
}

.cold.is-live .glass {
  opacity: 1;
}

.cold.is-live.is-pointing .tip {
  opacity: 1;
}

.cold.is-hinted .hint {
  opacity: 1;
  transform: none;
}

.cold.is-hinted.is-wiped .hint {
  opacity: 0;
  transform: translateY(6px);
}

.cold a:focus-visible,
.cold button:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}

@media (max-width: 1099px) {
  .cold .foot {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      "lede hint"
      "lede readout";
    row-gap: 18px;
  }

  .cold .hint {
    justify-self: end;
  }
}

@media (max-width: 719px) {
  .cold {
    min-height: 560px;
  }

  .cold .place span {
    display: none;
  }

  .cold h1 {
    align-self: start;
    margin-top: clamp(24px, 12vh, 120px);
    font-size: clamp(56px, min(19vw, 15vh), 112px);
  }

  .cold .ln + .ln {
    margin-left: 0.5em;
  }

  .cold .foot {
    grid-template-columns: 1fr;
    grid-template-areas:
      "lede"
      "readout"
      "hint";
    row-gap: 20px;
  }

  .cold .lede > p {
    font-size: 15px;
  }

  .cold .readout,
  .cold .hint {
    justify-self: start;
  }

  .cold .readout dd {
    font-size: 24px;
  }

  .cold .readout > div + div {
    padding-left: 20px;
    margin-left: 20px;
  }

  .cold:not(.has-menu) .nav {
    grid-column: 1 / -1;
    justify-self: start;
  }

  .cold:not(.has-menu) .menu {
    flex-wrap: wrap;
    gap: 12px 20px;
  }
}

@media (max-width: 719px) and (max-height: 699px) {
  .cold h1 {
    margin-top: clamp(16px, 6vh, 48px);
  }

  .cold .lede > p {
    display: none;
  }
}

@media (max-width: 359px) {
  .cold .place {
    display: none;
  }
}

@media (max-height: 539px) and (orientation: landscape) {
  .cold {
    min-height: 320px;
  }

  .cold h1 {
    align-self: center;
    margin-top: 0;
    font-size: clamp(40px, 15vh, 80px);
  }

  .cold .lede > p,
  .cold .hint {
    display: none;
  }

  .cold .foot {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas: "lede readout";
  }

  .cold .readout {
    justify-self: end;
  }

  .cold .readout dd {
    font-size: 22px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cold .glass,
  .cold .hint,
  .cold .tip,
  .cold.has-menu .menu,
  .cold.has-menu .menu a,
  .cold.has-menu .menu-btn span {
    transition: none !important;
  }
}
`

function ensureFonts() {
  if (typeof document === 'undefined') return
  const head = document.head
  if (!head.querySelector('link[href="https://fonts.googleapis.com"]')) {
    const l1 = document.createElement('link')
    l1.rel = 'preconnect'
    l1.href = 'https://fonts.googleapis.com'
    head.appendChild(l1)
  }
  if (!head.querySelector('link[href="https://fonts.gstatic.com"]')) {
    const l2 = document.createElement('link')
    l2.rel = 'preconnect'
    l2.href = 'https://fonts.gstatic.com'
    l2.crossOrigin = 'anonymous'
    head.appendChild(l2)
  }
  if (!head.querySelector(`link[href="${FONTS_HREF}"]`)) {
    const l3 = document.createElement('link')
    l3.rel = 'stylesheet'
    l3.href = FONTS_HREF
    head.appendChild(l3)
  }
}

export default function ColdwaterFogHero({
  stats = { total: 0, todo: 0, inProgress: 0, done: 0, urgentCount: 0, completionPercent: 0 },
  onNavigateView,
  onOpenSubjects,
  onOpenBackup,
}) {
  const rootRef = useRef(null)
  const stillRef = useRef(null)
  const canvasRef = useRef(null)
  const navRef = useRef(null)
  const menuBtnRef = useRef(null)
  const titleRef = useRef(null)
  const clockCellRef = useRef(null)
  const clockValRef = useRef(null)
  const tipRef = useRef(null)

  useEffect(() => {
    ensureFonts()

    const root = rootRef.current
    const still = stillRef.current
    const canvas = canvasRef.current
    const nav = navRef.current
    const menuBtn = menuBtnRef.current
    const titleEl = titleRef.current
    const clockCell = clockCellRef.current
    const clockVal = clockValRef.current
    const tip = tipRef.current

    if (!root || !still || !canvas || !nav || !menuBtn || !titleEl || !clockCell || !clockVal || !tip) {
      return
    }

    let disposed = false

    // Clock (WIB / Asia/Jakarta)
    const clockFmt = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    const updateClock = () => {
      clockVal.textContent = clockFmt.format(new Date())
      clockCell.hidden = false
    }
    updateClock()
    const clockTimer = window.setInterval(updateClock, 15000)

    // Menu
    let menuOpen = false
    root.classList.add('has-menu')
    const setMenu = (open) => {
      menuOpen = Boolean(open)
      root.classList.toggle('is-menu', menuOpen)
      menuBtn.setAttribute('aria-expanded', menuOpen ? 'true' : 'false')
      menuBtn.setAttribute('aria-label', menuOpen ? 'Close menu' : 'Open menu')
    }

    const onMenuBtnClick = () => setMenu(!menuOpen)
    const onDocKeyDown = (e) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenu(false)
        menuBtn.focus()
      }
    }
    const onDocPointerDown = (e) => {
      if (menuOpen && !nav.contains(e.target)) {
        setMenu(false)
      }
    }

    menuBtn.addEventListener('click', onMenuBtnClick)
    document.addEventListener('keydown', onDocKeyDown)
    document.addEventListener('pointerdown', onDocPointerDown)

    // WebGL 1 setup
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      premultipliedAlpha: false,
    })

    if (!gl) {
      return () => {
        window.clearInterval(clockTimer)
        menuBtn.removeEventListener('click', onMenuBtnClick)
        document.removeEventListener('keydown', onDocKeyDown)
        document.removeEventListener('pointerdown', onDocPointerDown)
        root.classList.remove('has-menu', 'is-menu')
      }
    }

    root.classList.add('is-pending')

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let failed = false
    let started = false
    let rafId = 0
    let inView = true
    let last = 0
    let time = 0

    let dpr = 1
    let W = 0
    let H = 0
    let cover = [1, 1, 0, 0]

    let photoTex = null
    let textTex = null
    let pb1 = null
    let pb2 = null
    let tb1 = null
    let tb2 = null
    let mA = null
    let mB = null
    let triBuf = null

    let strokes = []
    let drips = []
    let dripSources = []
    let prevPtr = null
    let speed = 0
    let wiped = 0
    let accR = 0
    let accG = 0

    let sweep = { x0: 0, x1: 0, y: 0, arc: -1 }
    let sweepPrev = null
    let sweepDone = reducedMotion
    let letterDripsStarted = reducedMotion
    let nextDrip = 0
    let hinted = reducedMotion

    const segFlat = new Float32Array(24 * 4)
    const brushFlat = new Float32Array(24 * 4)
    const headFlat = new Float32Array(16 * 3)

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const fail = (err) => {
      if (failed) return
      console.warn(err)
      failed = true
      started = false
      stopLoop()
      root.classList.remove('is-pending', 'is-live', 'is-hinted', 'is-pointing')
    }

    const compileShader = (type, src) => {
      const sh = gl.createShader(type)
      if (!sh) throw new Error('Failed to create shader')
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh)
        gl.deleteShader(sh)
        throw new Error(`Shader compile error: ${log}`)
      }
      return sh
    }

    const createProgram = (fragSrc) => {
      const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC)
      const fs = compileShader(gl.FRAGMENT_SHADER, fragSrc)
      const prog = gl.createProgram()
      if (!prog) throw new Error('Failed to create program')
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.bindAttribLocation(prog, 0, 'aPos')
      gl.linkProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        const log = gl.getProgramInfoLog(prog)
        gl.deleteProgram(prog)
        throw new Error(`Program link error: ${log}`)
      }
      return prog
    }

    let fitProg = null
    let blurProg = null
    let maskProg = null
    let glassProg = null
    let U = {}

    try {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

      fitProg = createProgram(FIT_FRAG)
      blurProg = createProgram(BLUR_FRAG)
      maskProg = createProgram(MASK_FRAG)
      glassProg = createProgram(GLASS_FRAG)

      U = {
        fit: {
          uTex: gl.getUniformLocation(fitProg, 'uTex'),
          uRes: gl.getUniformLocation(fitProg, 'uRes'),
          uCover: gl.getUniformLocation(fitProg, 'uCover'),
        },
        blur: {
          uTex: gl.getUniformLocation(blurProg, 'uTex'),
          uRes: gl.getUniformLocation(blurProg, 'uRes'),
          uDir: gl.getUniformLocation(blurProg, 'uDir'),
        },
        mask: {
          uPrev: gl.getUniformLocation(maskProg, 'uPrev'),
          uRes: gl.getUniformLocation(maskProg, 'uRes'),
          uScale: gl.getUniformLocation(maskProg, 'uScale'),
          uDecay: gl.getUniformLocation(maskProg, 'uDecay'),
          uSeg: gl.getUniformLocation(maskProg, 'uSeg'),
          uBrush: gl.getUniformLocation(maskProg, 'uBrush'),
          uCount: gl.getUniformLocation(maskProg, 'uCount'),
        },
        glass: {
          uPhoto: gl.getUniformLocation(glassProg, 'uPhoto'),
          uBlur: gl.getUniformLocation(glassProg, 'uBlur'),
          uMask: gl.getUniformLocation(glassProg, 'uMask'),
          uText: gl.getUniformLocation(glassProg, 'uText'),
          uTextSoft: gl.getUniformLocation(glassProg, 'uTextSoft'),
          uRes: gl.getUniformLocation(glassProg, 'uRes'),
          uCover: gl.getUniformLocation(glassProg, 'uCover'),
          uDpr: gl.getUniformLocation(glassProg, 'uDpr'),
          uTime: gl.getUniformLocation(glassProg, 'uTime'),
          uFogIn: gl.getUniformLocation(glassProg, 'uFogIn'),
          uTextIn: gl.getUniformLocation(glassProg, 'uTextIn'),
          uHead: gl.getUniformLocation(glassProg, 'uHead'),
          uHeadN: gl.getUniformLocation(glassProg, 'uHeadN'),
        },
      }

      triBuf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, triBuf)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    } catch (e) {
      fail(e)
    }

    const onContextLost = (e) => {
      e.preventDefault()
      fail(new Error('WebGL context lost'))
    }
    canvas.addEventListener('webglcontextlost', onContextLost)

    const createTexture = (w, h, source) => {
      const tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (source) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      }
      return tex
    }

    const createTarget = (w, h) => {
      const tex = createTexture(w, h, null)
      const fb = gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
      gl.viewport(0, 0, w, h)
      gl.clearColor(0, 0, 0, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      return { tex, fb, w, h }
    }

    const deleteTarget = (t) => {
      if (!t) return
      gl.deleteFramebuffer(t.fb)
      gl.deleteTexture(t.tex)
    }

    const bindTex = (unit, tex) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, tex)
    }

    const drawQuad = (target) => {
      if (target) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb)
        gl.viewport(0, 0, target.w, target.h)
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.viewport(0, 0, W, H)
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const runFit = (srcTex, dstTarget, cv) => {
      gl.useProgram(fitProg)
      bindTex(0, srcTex)
      gl.uniform1i(U.fit.uTex, 0)
      gl.uniform2f(U.fit.uRes, dstTarget.w, dstTarget.h)
      gl.uniform4f(U.fit.uCover, cv[0], cv[1], cv[2], cv[3])
      drawQuad(dstTarget)
    }

    const runBlur = (a, b, spreads) => {
      gl.useProgram(blurProg)
      gl.uniform1i(U.blur.uTex, 0)
      for (let i = 0; i < spreads.length; i++) {
        const s = spreads[i]
        bindTex(0, a.tex)
        gl.uniform2f(U.blur.uRes, b.w, b.h)
        gl.uniform2f(U.blur.uDir, s / a.w, 0)
        drawQuad(b)

        bindTex(0, b.tex)
        gl.uniform2f(U.blur.uRes, a.w, a.h)
        gl.uniform2f(U.blur.uDir, 0, s / b.h)
        drawQuad(a)
      }
    }

    const layout = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return

      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      W = Math.round(rect.width * dpr)
      H = Math.round(rect.height * dpr)
      canvas.width = W
      canvas.height = H

      const A = W / H
      const B = still.naturalWidth / still.naturalHeight
      let sx, sy
      if (A > B) {
        sx = 1
        sy = B / A
      } else {
        sx = A / B
        sy = 1
      }
      cover = [sx, sy, (1 - sx) * 0.5, (1 - sy) * 0.5]

      const oldPb1 = pb1
      const oldPb2 = pb2
      const oldTb1 = tb1
      const oldTb2 = tb2
      const oldMA = mA
      const oldMB = mB

      const pw = Math.max(1, Math.ceil(W / 4))
      const ph = Math.max(1, Math.ceil(H / 4))
      const hw = Math.max(1, Math.ceil(W / 2))
      const hh = Math.max(1, Math.ceil(H / 2))

      pb1 = createTarget(pw, ph)
      pb2 = createTarget(pw, ph)
      tb1 = createTarget(hw, hh)
      tb2 = createTarget(hw, hh)
      mA = createTarget(hw, hh)
      mB = createTarget(hw, hh)

      if (oldMA) {
        runFit(oldMA.tex, mA, [1, 1, 0, 0])
      }

      deleteTarget(oldPb1)
      deleteTarget(oldPb2)
      deleteTarget(oldTb1)
      deleteTarget(oldTb2)
      deleteTarget(oldMA)
      deleteTarget(oldMB)

      strokes = []
      drips = []
      prevPtr = null

      // Compute sweep geometry in CSS px from hero's top-left
      const heroRect = root.getBoundingClientRect()
      const spans = Array.from(titleEl.querySelectorAll('.ln'))
      let maxRight = 0
      for (const sp of spans) {
        const sr = sp.getBoundingClientRect()
        maxRight = Math.max(maxRight, sr.right - heroRect.left)
      }
      const h1Rect = titleEl.getBoundingClientRect()
      const h1Top = h1Rect.top - heroRect.top
      const h1Bottom = h1Rect.bottom - heroRect.top
      const h1Height = h1Rect.height
      const h1Style = window.getComputedStyle(titleEl)
      const h1FontSize = parseFloat(h1Style.fontSize)

      if (heroRect.width - maxRight > 0.28 * heroRect.width) {
        sweep = {
          x0: maxRight + 0.04 * heroRect.width + 46,
          x1: 0.94 * heroRect.width,
          y: h1Top + 0.68 * h1Height,
          arc: -1,
        }
      } else {
        sweep = {
          x0: 0.14 * heroRect.width,
          x1: 0.86 * heroRect.width,
          y: h1Bottom + 0.3 * h1FontSize + 56,
          arc: 1,
        }
      }
      sweepPrev = null

      // Photo blur for fog
      runFit(photoTex, pb1, cover)
      runBlur(pb1, pb2, [1, 2, 3, 4.5])

      // Text canvas
      const tc = document.createElement('canvas')
      tc.width = W
      tc.height = H
      const tctx = tc.getContext('2d', { willReadFrequently: true })
      tctx.fillStyle = '#000'
      tctx.fillRect(0, 0, W, H)

      const canvasFontSize = h1FontSize * dpr
      tctx.font = `${h1Style.fontWeight} ${canvasFontSize}px ${h1Style.fontFamily}`
      tctx.textBaseline = 'alphabetic'

      const canvasRect = canvas.getBoundingClientRect()
      const n = spans.length
      for (let i = 0; i < n; i++) {
        const sp = spans[i]
        const sr = sp.getBoundingClientRect()
        const text = sp.textContent || ''
        const m = tctx.measureText(text)
        const ascent =
          typeof m.fontBoundingBoxAscent === 'number' && m.fontBoundingBoxAscent > 0
            ? m.fontBoundingBoxAscent
            : 0.9 * canvasFontSize
        const descent =
          typeof m.fontBoundingBoxDescent === 'number' && m.fontBoundingBoxDescent > 0
            ? m.fontBoundingBoxDescent
            : 0.25 * canvasFontSize
        const x0 = (sr.left - canvasRect.left) * dpr
        const baseline =
          (sr.top - canvasRect.top) * dpr + (sr.height * dpr - ascent - descent) / 2 + ascent
        const grad = tctx.createLinearGradient(x0, 0, x0 + Math.max(1, m.width), 0)
        grad.addColorStop(0, `rgb(255, ${Math.round((255 * i) / n)}, 0)`)
        grad.addColorStop(1, `rgb(255, ${Math.round((255 * (i + 1)) / n)}, 0)`)
        tctx.fillStyle = grad
        tctx.fillText(text, x0, baseline)
      }

      if (textTex) gl.deleteTexture(textTex)
      textTex = createTexture(W, H, tc)
      runFit(textTex, tb1, [1, 1, 0, 0])
      runBlur(tb1, tb2, [1, 2])

      // Drip sources
      const imgData = tctx.getImageData(0, 0, W, H).data
      const getR = (px, py) => imgData[(py * W + px) * 4]
      const step = Math.max(2, Math.round(3 * dpr))
      const gap = Math.round(6 * dpr)
      const side = Math.round(4 * dpr)
      const colMap = new Map()
      const colUnit = 14 * dpr

      for (let x = side; x < W - side; x += step) {
        for (let y = 0; y < H - gap; y += 2) {
          if (
            getR(x, y) > 200 &&
            getR(x, y + gap) < 20 &&
            getR(x - side, y) > 200 &&
            getR(x + side, y) > 200
          ) {
            const k = Math.round(x / colUnit)
            if (!colMap.has(k) || Math.random() < 0.4) {
              colMap.set(k, [x, H - y])
            }
          }
        }
      }
      dripSources = Array.from(colMap.values())
    }

    const spawnDrip = (x, y, maxLen, f) => {
      drips.push({
        x,
        y,
        px: x,
        py: y,
        r: (3 + Math.random() * 2.6) * dpr,
        v: (34 + Math.random() * 50) * f,
        maxLen,
        trav: 0,
        pause: Math.random() * 0.4,
        hold: 2 + Math.random() * 3,
      })
    }

    const letterDrip = (maxLen) => {
      if (dripSources.length === 0) return
      const s = dripSources[Math.floor(Math.random() * dripSources.length)]
      spawnDrip(s[0], s[1] - dpr, maxLen, 0.55)
    }

    const wipe = (x0, y0, x1, y1, r) => {
      strokes.push({ seg: [x0, y0, x1, y1], brush: [r, 0.5, 0, 1] })
      if (!reducedMotion && drips.length < 14) {
        const len = Math.hypot(x1 - x0, y1 - y0) / dpr
        const prob = Math.min(0.5, (0.012 * len * (r / dpr)) / 40)
        if (Math.random() < prob) {
          spawnDrip(
            x1 + (Math.random() - 0.5) * r,
            y1 - r * (0.55 + Math.random() * 0.25),
            140 + Math.random() * 220,
            1
          )
        }
      }
    }

    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
    const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

    const tick = (now) => {
      rafId = 0
      if (disposed || failed || !started || document.hidden || !inView) return

      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05))
      last = now

      let fogIn = 1
      let textIn = 1.04

      if (!reducedMotion) {
        time += dt
        const ms = time * 1000
        fogIn = easeInOut(clamp01((ms - 150) / 1700))
        textIn = clamp01((ms - 1200) / 1900) * 1.04

        if (!sweepDone && ms >= 3400) {
          const k = easeInOut(clamp01((ms - 3400) / 850))
          const heroRect = root.getBoundingClientRect()
          const canvasRect = canvas.getBoundingClientRect()
          const cssX = sweep.x0 + (sweep.x1 - sweep.x0) * k
          const cssY = sweep.y + sweep.arc * 0.05 * heroRect.height * Math.sin(k * Math.PI)
          const gx = (cssX + heroRect.left - canvasRect.left) * dpr
          const gy = (canvasRect.height - (cssY + heroRect.top - canvasRect.top)) * dpr
          if (!sweepPrev) {
            const sx0 = (sweep.x0 + heroRect.left - canvasRect.left) * dpr
            const sy0 = (canvasRect.height - (sweep.y + heroRect.top - canvasRect.top)) * dpr
            sweepPrev = { x: sx0, y: sy0 }
          }
          wipe(sweepPrev.x, sweepPrev.y, gx, gy, 46 * dpr)
          sweepPrev = { x: gx, y: gy }
          if (k >= 1) {
            sweepDone = true
          }
        }

        if (!hinted && ms >= 4400) {
          hinted = true
          root.classList.add('is-hinted')
        }

        if (!letterDripsStarted && textIn >= 1) {
          letterDripsStarted = true
          for (let i = 0; i < 5; i++) {
            letterDrip(40 + Math.random() * 120)
          }
          nextDrip = time + 1.4 + Math.random() * 2.2
        } else if (letterDripsStarted && time > nextDrip) {
          if (drips.length < 14) {
            letterDrip(30 + Math.random() * 140)
          }
          nextDrip = time + 1.4 + Math.random() * 2.2
        }

        // Update drips
        for (let i = drips.length - 1; i >= 0; i--) {
          const d = drips[i]
          if (d.trav >= d.maxLen || d.y < -20) {
            d.hold -= dt
            if (d.hold < 1) {
              d.r *= Math.max(0, 1 - 2.2 * dt)
            }
            if (d.hold <= 0 || d.r < 0.6) {
              drips.splice(i, 1)
            }
            continue
          }
          if (d.pause > 0) {
            d.pause -= dt
            continue
          }
          const stepPx = d.v * dt * dpr
          d.y -= stepPx
          d.trav += stepPx / dpr
          d.x += (Math.random() - 0.5) * 0.5 * dpr
          if (Math.random() < 0.9 * dt) {
            d.pause = 0.15 + Math.random() * 0.9
          }
          d.r = Math.max(d.r - 0.18 * dt * dpr, 2 * dpr)
          strokes.push({
            seg: [d.px, d.py, d.x, d.y],
            brush: [d.r * 0.55, 0.3, 1, 1],
          })
          d.px = d.x
          d.py = d.y
        }
      }

      // Mask passes
      accR += dt / 18
      accG += dt / 36
      const sR = Math.floor(accR * 255)
      const sG = Math.floor(accG * 255)
      accR -= sR / 255
      accG -= sG / 255

      let firstMaskPass = true
      while (strokes.length > 0 || (firstMaskPass && (sR > 0 || sG > 0))) {
        const batch = strokes.splice(0, 24)
        const count = batch.length
        segFlat.fill(0)
        brushFlat.fill(0)
        for (let i = 0; i < count; i++) {
          const st = batch[i]
          segFlat[i * 4] = st.seg[0]
          segFlat[i * 4 + 1] = st.seg[1]
          segFlat[i * 4 + 2] = st.seg[2]
          segFlat[i * 4 + 3] = st.seg[3]
          brushFlat[i * 4] = st.brush[0]
          brushFlat[i * 4 + 1] = st.brush[1]
          brushFlat[i * 4 + 2] = st.brush[2]
          brushFlat[i * 4 + 3] = st.brush[3]
        }

        gl.useProgram(maskProg)
        bindTex(0, mA.tex)
        gl.uniform1i(U.mask.uPrev, 0)
        gl.uniform2f(U.mask.uRes, mB.w, mB.h)
        gl.uniform1f(U.mask.uScale, W / mA.w)
        gl.uniform2f(
          U.mask.uDecay,
          firstMaskPass ? sR / 255 : 0,
          firstMaskPass ? sG / 255 : 0
        )
        gl.uniform4fv(U.mask.uSeg, segFlat)
        gl.uniform4fv(U.mask.uBrush, brushFlat)
        gl.uniform1i(U.mask.uCount, count)
        drawQuad(mB)

        const tmp = mA
        mA = mB
        mB = tmp
        firstMaskPass = false
      }

      // Draw GLASS
      const headN = Math.min(drips.length, 16)
      headFlat.fill(0)
      for (let i = 0; i < headN; i++) {
        headFlat[i * 3] = drips[i].x
        headFlat[i * 3 + 1] = drips[i].y
        headFlat[i * 3 + 2] = drips[i].r
      }

      gl.useProgram(glassProg)
      bindTex(0, photoTex)
      bindTex(1, pb1.tex)
      bindTex(2, mA.tex)
      bindTex(3, textTex)
      bindTex(4, tb1.tex)
      gl.uniform1i(U.glass.uPhoto, 0)
      gl.uniform1i(U.glass.uBlur, 1)
      gl.uniform1i(U.glass.uMask, 2)
      gl.uniform1i(U.glass.uText, 3)
      gl.uniform1i(U.glass.uTextSoft, 4)
      gl.uniform2f(U.glass.uRes, W, H)
      gl.uniform4f(U.glass.uCover, cover[0], cover[1], cover[2], cover[3])
      gl.uniform1f(U.glass.uDpr, dpr)
      gl.uniform1f(U.glass.uTime, time)
      gl.uniform1f(U.glass.uFogIn, fogIn)
      gl.uniform1f(U.glass.uTextIn, textIn)
      gl.uniform3fv(U.glass.uHead, headFlat)
      gl.uniform1i(U.glass.uHeadN, headN)
      drawQuad(null)

      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (disposed || failed || !started || document.hidden || !inView || rafId) return
      last = performance.now()
      rafId = window.requestAnimationFrame(tick)
    }

    // Pointer listeners on root
    const onPointerMove = (e) => {
      if (!started || failed) return
      const isMouse = e.pointerType === 'mouse'
      if (!isMouse && e.buttons === 0) return

      if (nav.contains(e.target)) {
        prevPtr = null
        root.classList.remove('is-pointing')
        return
      }

      const canvasRect = canvas.getBoundingClientRect()
      const cx = e.clientX - canvasRect.left
      const cy = e.clientY - canvasRect.top
      const x = cx * dpr
      const y = (canvasRect.height - cy) * dpr
      const t = performance.now()

      const brushSize = () => (26 + Math.min(speed * 14, 34)) * (isMouse ? 1 : 1.3)

      if (prevPtr && t - prevPtr.t < 150) {
        const dist = Math.hypot(cx - prevPtr.cx, cy - prevPtr.cy)
        speed = speed * 0.75 + (dist / Math.max(t - prevPtr.t, 1)) * 0.25
        const b = brushSize()
        wipe(prevPtr.x, prevPtr.y, x, y, b * dpr)
        wiped += dist
        if (wiped > 500) {
          root.classList.add('is-wiped')
        }
      }

      prevPtr = { x, y, cx, cy, t }

      const bNow = brushSize()
      tip.style.width = `${2 * bNow}px`
      tip.style.height = `${2 * bNow}px`
      tip.style.transform = `translate(${cx - bNow}px, ${cy - bNow}px)`

      const interactive = Boolean(e.target && e.target.closest && e.target.closest('a, button'))
      root.classList.toggle('is-pointing', isMouse && !interactive)
    }

    const onPointerDown = (e) => {
      if (e.pointerType !== 'mouse') {
        prevPtr = null
      }
    }

    const onPointerLeave = () => {
      prevPtr = null
      root.classList.remove('is-pointing')
    }

    root.addEventListener('pointermove', onPointerMove)
    root.addEventListener('pointerdown', onPointerDown)
    root.addEventListener('pointerleave', onPointerLeave)

    // Visibility & IntersectionObserver
    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop()
      } else {
        startLoop()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    const io = new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting)
      if (inView) {
        startLoop()
      } else {
        stopLoop()
      }
    })
    io.observe(root)

    // Debounced resize
    let resizeTimer = 0
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        if (disposed || failed || !started) return
        const rect = canvas.getBoundingClientRect()
        const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5)
        const nextW = Math.round(rect.width * nextDpr)
        const nextH = Math.round(rect.height * nextDpr)
        if (nextW !== W || nextH !== H) {
          layout()
        }
      }, 150)
    }
    window.addEventListener('resize', onResize)

    // Wait for both image and font
    const imageReady = new Promise((resolve, reject) => {
      if (still.complete) {
        if (still.naturalWidth > 0) resolve()
        else reject(new Error('Fallback photo failed to load'))
      } else {
        const onLoad = () => {
          still.removeEventListener('load', onLoad)
          still.removeEventListener('error', onErr)
          resolve()
        }
        const onErr = () => {
          still.removeEventListener('load', onLoad)
          still.removeEventListener('error', onErr)
          reject(new Error('Fallback photo load error'))
        }
        still.addEventListener('load', onLoad)
        still.addEventListener('error', onErr)
      }
    })

    const fontReady =
      document.fonts && typeof document.fonts.load === 'function'
        ? Promise.race([
            document.fonts.load('800 100px "Shantell Sans"').catch(() => {}),
            new Promise((resolve) => window.setTimeout(resolve, 3000)),
          ])
        : Promise.resolve()

    Promise.all([imageReady, fontReady])
      .then(() => {
        if (disposed || failed) return
        photoTex = createTexture(still.naturalWidth, still.naturalHeight, still)
        layout()
        started = true
        root.classList.remove('is-pending')
        root.classList.add('is-live')
        if (reducedMotion) {
          root.classList.add('is-hinted')
        }
        startLoop()
      })
      .catch((err) => {
        if (!disposed) fail(err)
      })

    return () => {
      disposed = true
      stopLoop()
      window.clearInterval(clockTimer)
      window.clearTimeout(resizeTimer)
      io.disconnect()
      menuBtn.removeEventListener('click', onMenuBtnClick)
      document.removeEventListener('keydown', onDocKeyDown)
      document.removeEventListener('pointerdown', onDocPointerDown)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('resize', onResize)
      root.removeEventListener('pointermove', onPointerMove)
      root.removeEventListener('pointerdown', onPointerDown)
      root.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      root.classList.remove(
        'has-menu',
        'is-menu',
        'is-pending',
        'is-live',
        'is-hinted',
        'is-wiped',
        'is-pointing'
      )

      deleteTarget(pb1)
      deleteTarget(pb2)
      deleteTarget(tb1)
      deleteTarget(tb2)
      deleteTarget(mA)
      deleteTarget(mB)
      if (photoTex) gl.deleteTexture(photoTex)
      if (textTex) gl.deleteTexture(textTex)
      if (triBuf) gl.deleteBuffer(triBuf)
      if (fitProg) gl.deleteProgram(fitProg)
      if (blurProg) gl.deleteProgram(blurProg)
      if (maskProg) gl.deleteProgram(maskProg)
      if (glassProg) gl.deleteProgram(glassProg)
    }
  }, [])

  return (
    <>
      <style>{SCOPED_CSS}</style>
      <section ref={rootRef} className="cold" aria-labelledby="cold-title">
        <img
          ref={stillRef}
          className="still"
          src="https://cdn.foldline.co/assets/fog-window/fjord-1672.webp"
          srcSet="https://cdn.foldline.co/assets/fog-window/fjord-900.webp 900w,
                  https://cdn.foldline.co/assets/fog-window/fjord-1280.webp 1280w,
                  https://cdn.foldline.co/assets/fog-window/fjord-1672.webp 1672w"
          sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
          width="1672"
          height="941"
          crossOrigin="anonymous"
          fetchPriority="high"
          alt="A snowy fjord at night under green northern lights, with cabin lights along the water"
        />

        <canvas ref={canvasRef} className="glass" aria-hidden="true" />

        <header className="top">
          <a
            className="brand"
            href="#workspace"
            aria-label="RPL TaskTrack"
            onClick={(e) => {
              e.preventDefault()
              onNavigateView?.()
            }}
          >
            <span>RPL</span>
            <span>Task</span>
          </a>

          <p className="place mono">
            SMK RPL<span> · Study Tracker</span>
          </p>

          <div ref={navRef} className="nav">
            <button
              ref={menuBtnRef}
              className="menu-btn"
              type="button"
              aria-expanded="false"
              aria-controls="cold-menu"
              aria-label="Open menu"
            >
              <span />
              <span />
            </button>
            <nav className="menu" id="cold-menu" aria-label="Main">
              <a
                href="#workspace"
                onClick={(e) => {
                  e.preventDefault()
                  rootRef.current?.classList.remove('is-menu')
                  menuBtnRef.current?.setAttribute('aria-expanded', 'false')
                  onNavigateView?.('list')
                }}
              >
                <span className="num">01</span>Daftar Tugas
              </a>
              <a
                href="#workspace"
                onClick={(e) => {
                  e.preventDefault()
                  rootRef.current?.classList.remove('is-menu')
                  menuBtnRef.current?.setAttribute('aria-expanded', 'false')
                  onNavigateView?.('kanban')
                }}
              >
                <span className="num">02</span>Papan Kanban
              </a>
              <a
                href="#subjects"
                onClick={(e) => {
                  e.preventDefault()
                  rootRef.current?.classList.remove('is-menu')
                  menuBtnRef.current?.setAttribute('aria-expanded', 'false')
                  onOpenSubjects?.()
                }}
              >
                <span className="num">03</span>Kelola Mapel
              </a>
              <a
                href="#backup"
                onClick={(e) => {
                  e.preventDefault()
                  rootRef.current?.classList.remove('is-menu')
                  menuBtnRef.current?.setAttribute('aria-expanded', 'false')
                  onOpenBackup?.()
                }}
              >
                <span className="num">04</span>Backup Data
              </a>
            </nav>
          </div>
        </header>

        <h1 ref={titleRef} id="cold-title">
          <span className="ln">Tetap</span> <span className="ln">fokus.</span>
        </h1>

        <div className="foot">
          <div className="lede">
            <p>
              Papan manajemen tugas untuk siswa SMK jurusan RPL. Catat deadline mapel, atur
              prioritas, dan pantau progres belajarmu dari laptop maupun HP.
            </p>
            <div className="actions">
              <a
                className="cta"
                href="#workspace"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigateView?.()
                }}
              >
                Kelola Tugas
                <svg
                  viewBox="0 0 14 10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M1 5h12M9 1l4 4-4 4" />
                </svg>
              </a>
              <p className="price">
                {stats.done} dari {stats.total} selesai ({stats.completionPercent}%)
                <span>
                  {stats.urgentCount > 0
                    ? `${stats.urgentCount} deadline perlu perhatian`
                    : 'Semua deadline masih aman'}
                </span>
              </p>
            </div>
          </div>

          <p className="hint mono" aria-hidden="true">
            <svg
              viewBox="0 0 30 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M2 10.5c3.2-6 6.6-6 9.6 0s6.6 6 9.6 0" />
              <circle cx="26.5" cy="6" r="2.2" />
            </svg>
            Usap kaca
          </p>

          <dl className="readout">
            <div>
              <dt className="mono">Todo</dt>
              <dd>{stats.todo}</dd>
            </div>
            <div>
              <dt className="mono">Proses</dt>
              <dd>{stats.inProgress}</dd>
            </div>
            <div ref={clockCellRef} className="clock" hidden>
              <dt className="mono">WIB</dt>
              <dd ref={clockValRef} data-clock="" />
            </div>
          </dl>
        </div>

        <div ref={tipRef} className="tip" aria-hidden="true" />
      </section>
    </>
  )
}
