import { FACES, SKINS, TINTS, parseLook, type Season } from "@bros/shared";
/** All game art: original SVG figures drawn in code. */
import { figure } from "./figures";
import { INK, S } from "./svg";

/** These sit in the face and need no room above the head. */
const FACE = ["shades", "mustache"];
/** Things for the head, drawn over a Bro. */
const hats: Record<string, string> = {
  none: "",
  party: `<path d="M34 24 L52 -14 L66 22 Q50 14 34 24Z" fill="#ff5d8f"/><path d="M40 12 L60 6 M36 20 L64 14" stroke="#ffc63b" stroke-width="4"/><circle cx="52" cy="-14" r="5" fill="#5be3b0"/>`,
  shades: `<path d="M28 43 L48 43 L46 55 Q38 60 31 54Z M52 43 L72 43 L69 54 Q62 60 54 55Z" fill="${INK}"/><path d="M46 45 L54 45" stroke-width="4"/><path d="M33 47 L38 47 M57 47 L62 47" stroke="#fff" stroke-width="2"/>`,
  flower: `<path d="M34 22 L66 22 L62 4 L38 4Z" fill="#c0703a"/><path d="M31 22 L69 22" stroke-width="5"/><path d="M50 4 L50 -8" stroke="#5bbf6a" stroke-width="4"/><g fill="#ff8ac6" stroke-width="2"><circle cx="43" cy="-12" r="5"/><circle cx="57" cy="-12" r="5"/><circle cx="50" cy="-18" r="5"/><circle cx="50" cy="-6" r="5"/></g><circle cx="50" cy="-12" r="4" fill="#ffc63b" stroke="none"/>`,
  beanie: `<path d="M23 34 Q22 4 50 3 Q78 4 77 34 Z" fill="#2fb4e8"/><rect x="20" y="28" width="60" height="10" rx="5" fill="#fff"/><path d="M36 12 L36 24 M50 8 L50 24 M64 12 L64 24" stroke="#fff" stroke-width="3"/><circle cx="50" cy="0" r="7" fill="#fff"/>`,
  chef: `<path d="M30 28 L30 12 Q18 8 24 -4 Q32 -12 40 -6 Q50 -18 60 -6 Q68 -12 76 -4 Q82 8 70 12 L70 28 Q50 20 30 28Z" fill="#fff"/><path d="M32 18 Q50 10 68 18" fill="none" stroke-width="2"/>`,
  wizard: `<path d="M34 22 Q44 -4 62 -20 Q58 0 68 22Z" fill="#5b3fc4"/><path d="M16 26 Q50 10 84 26 Q50 32 16 26Z" fill="#5b3fc4"/><path d="M50 4 l2 4 4 .5 -3 3 .8 4.500 -3.800 -2 -3.800 2 .8 -4.500 -3 -3 4 -.5Z" fill="#ffc63b" stroke-width="1.500"/>`,
  tophat: `<rect x="32" y="-16" width="36" height="38" rx="3" fill="#2a2440"/><rect x="32" y="10" width="36" height="8" fill="#ff5d8f"/><path d="M18 23 Q50 15 82 23" stroke-width="7" fill="none"/>`,
  halo: `<ellipse cx="50" cy="4" rx="24" ry="7" fill="none" stroke-width="9"/><ellipse cx="50" cy="4" rx="24" ry="7" fill="none" stroke="#ffd76a" stroke-width="5"/>`,
  toaster: `<path d="M38 -2 Q36 -16 48 -14 L52 -14 Q64 -16 62 -2Z" fill="#e8b04a"/><rect x="26" y="-3" width="48" height="26" rx="8" fill="#ffc63b"/><path d="M34 -1 L66 -1" stroke-width="4"/><path d="M74 6 L80 6" stroke-width="5"/><circle cx="44" cy="11" r="2.200" fill="${INK}" stroke="none"/><circle cx="56" cy="11" r="2.200" fill="${INK}" stroke="none"/><path d="M46 16 Q50 19 54 16" fill="none" stroke-width="2"/>`,
  cat: `<path d="M27 26 L24 0 L44 16Z M73 26 L76 0 L56 16Z" fill="#ff9a3c"/><path d="M30 20 L29 9 L37 15Z M70 20 L71 9 L63 15Z" fill="#ff9aa8" stroke="none"/><path d="M14 54 L30 56 M14 62 L30 60 M86 54 L70 56 M86 62 L70 60" stroke-width="2"/>`,
  mole: `<path d="M30 22 Q32 4 50 4 Q68 4 70 22Z" fill="#7a4b2a"/><path d="M36 22 Q36 -10 50 -10 Q64 -10 64 22Z" fill="#4a4458"/><circle cx="45" cy="2" r="1.800" fill="#fff" stroke="none"/><circle cx="55" cy="2" r="1.800" fill="#fff" stroke="none"/><ellipse cx="50" cy="7" rx="4" ry="3" fill="#ff8a9b" stroke-width="2"/><path d="M34 18 l-6 -4 M66 18 l6 -4" stroke="#ff8a9b" stroke-width="5"/>`,
  elf: `<path d="M24 28 Q30 0 56 -10 Q78 -14 84 4 Q72 0 68 8 Q76 16 76 28Z" fill="#3fae5a"/><path d="M20 30 L30 22 L36 32 L44 22 L50 32 L58 22 L64 32 L72 22 L80 30 Q50 38 20 30Z" fill="#ff4d4d"/><circle cx="84" cy="7" r="6" fill="#ffc63b"/>`,
  bulb: `<path d="M36 14 Q30 -2 38 -12 Q50 -22 62 -12 Q70 -2 64 14Z" fill="#ffe27a"/><rect x="40" y="13" width="20" height="10" rx="3" fill="#9aa3b2"/><path d="M40 18 L60 18" stroke-width="2"/><path d="M46 12 L46 -2 L50 3 L54 -2 L54 12" fill="none" stroke-width="2"/><path d="M22 -4 L30 -1 M78 -4 L70 -1 M50 -26 L50 -21" stroke="#ffc63b" stroke-width="4"/>`,
  rose: `<path d="M24 28 Q50 8 76 28" fill="none" stroke="#3fae5a" stroke-width="7"/><g fill="#ff4d6d" stroke-width="2.500"><circle cx="28" cy="24" r="7"/><circle cx="42" cy="16" r="7.500"/><circle cx="58" cy="16" r="7.500"/><circle cx="72" cy="24" r="7"/></g><g fill="none" stroke-width="1.800"><path d="M25 24 q3 -4 6 0 q-3 3 -4 0 M39 16 q3 -4 6 0 q-3 3 -4 0 M55 16 q3 -4 6 0 q-3 3 -4 0 M69 24 q3 -4 6 0 q-3 3 -4 0"/></g>`,
  parrot: `<path d="M44 22 Q36 4 48 -8 Q60 -18 68 -6 Q74 6 62 22Z" fill="#3fc46a"/><path d="M46 20 Q42 8 50 2 Q56 10 54 22Z" fill="#7cc8ff"/><path d="M66 -6 Q78 -4 74 6 Q68 4 66 -6Z" fill="#ffc63b"/><circle cx="61" cy="-5" r="3" fill="#fff" stroke-width="2"/><circle cx="62" cy="-5" r="1.200" fill="${INK}" stroke="none"/><path d="M50 -10 q-3 -8 4 -9 M55 -13 q0 -7 7 -6" fill="none" stroke="#ff4d4d" stroke-width="4"/><path d="M42 20 L34 32 M46 22 L41 32" stroke="#ff4d4d" stroke-width="5"/>`,
  sparkler: `<path d="M50 24 L50 -4" stroke="#9aa3b2" stroke-width="5"/><g stroke="#ffc63b" stroke-width="3.500"><path d="M50 -22 L50 -14 M50 -4 L50 2 M38 -10 L44 -10 M56 -10 L62 -10 M41 -19 L46 -14 M59 -19 L54 -14 M41 -1 L46 -6 M59 -1 L54 -6"/></g><circle cx="50" cy="-10" r="4" fill="#fff" stroke="#ff9a3c"/>`,
  helmet: `<circle cx="50" cy="46" r="38" fill="#d6f3ff" fill-opacity=".28" stroke="#8fb9cc" stroke-width="5"/><path d="M22 34 Q28 18 42 14" fill="none" stroke="#fff" stroke-width="5"/><path d="M20 72 Q50 92 80 72 L84 82 Q50 102 16 82Z" fill="#fff"/><circle cx="50" cy="86" r="4" fill="#ff4d4d"/>`,
  captain: `<path d="M16 24 Q18 -2 50 -4 Q82 -2 84 24 Q50 14 16 24Z" fill="#fff"/><path d="M22 24 Q50 14 78 24 L76 32 Q50 22 24 32Z" fill="#1f4e8c"/><path d="M26 31 Q50 40 74 31 Q50 24 26 31Z" fill="${INK}"/><path d="M50 2 V16 M44 8 H56 M42 12 Q50 22 58 12" fill="none" stroke="#ffc63b" stroke-width="3"/>`,
  quill: `<path d="M22 27 Q28 10 52 9 Q76 9 79 25 Q50 15 22 27Z" fill="#5b3fc4"/><path d="M22 27 Q50 15 79 25" fill="none" stroke-width="5"/><path d="M62 16 Q58 -12 84 -26 Q92 -6 70 16Z" fill="#fff4dc"/><path d="M65 14 Q70 -8 82 -22 M68 2 l10 -3 M67 8 l9 -2 M70 -6 l9 -3" fill="none" stroke-width="2"/>`,
  bolt: `<path d="M28 34 Q30 10 50 10 Q70 10 72 34 Q50 26 28 34Z" fill="#ffc63b"/><path d="M50 10 V-6" stroke-width="5"/><path d="M58 -30 L42 -10 H52 L44 8 L66 -14 H55 L64 -30Z" fill="#fff27a"/><circle cx="38" cy="20" r="3" fill="#fff" stroke="none"/>`,
  nightcap: `<path d="M20 32 Q22 2 52 -4 Q84 -6 96 26 Q98 38 92 44 Q88 26 70 22 L78 32Z" fill="#7cc8ff"/><path d="M34 12 L44 26 M52 2 L58 24 M72 0 L70 20" stroke="#fff" stroke-width="5"/><path d="M16 34 Q50 20 84 34 L82 24 Q50 10 18 24Z" fill="#fff"/><circle cx="92" cy="48" r="8" fill="#fff"/>`,
  goggles: `<path d="M22 34 Q20 2 50 0 Q80 2 78 34 L70 30 Q50 20 30 30Z" fill="#8a5a34"/><path d="M50 0 V22" fill="none" stroke-width="2.500"/><path d="M22 32 Q16 46 24 58" fill="none" stroke-width="5"/><path d="M78 32 Q84 46 76 58" fill="none" stroke-width="5"/><path d="M22 20 Q50 10 78 20" fill="none" stroke="#5b2f12" stroke-width="7"/><circle cx="37" cy="17" r="10" fill="#bfe6ff"/><circle cx="63" cy="17" r="10" fill="#bfe6ff"/><path d="M32 14 L38 10 M58 14 L64 10" stroke="#fff" stroke-width="3"/>`,
  hardhat: `<path d="M22 28 Q22 -4 50 -6 Q78 -4 78 28Z" fill="#ffc63b"/><path d="M42 -5 Q40 10 41 26 M58 -5 Q60 10 59 26" fill="none"/><path d="M14 30 Q50 18 86 30 Q50 40 14 30Z" fill="#ffc63b"/><circle cx="50" cy="10" r="6" fill="#fff"/><circle cx="50" cy="10" r="2.500" fill="#7cc8ff" stroke="none"/>`,
  conductor: `<path d="M22 28 Q22 8 50 6 Q78 8 78 28Z" fill="#2f4a8a"/><path d="M20 28 H80 V36 H20Z" fill="#c2352b" stroke-width="3"/><path d="M18 36 Q50 48 82 36 Q74 44 50 45 Q26 44 18 36Z" fill="#1d1630"/><circle cx="50" cy="20" r="7.500" fill="#ffc63b" stroke-width="2.500"/><path d="M46 20 h8 M47 23 h6 M47 17 h6" stroke-width="1.800"/>`,
  lava: `<path d="M18 28 L38 -4 Q50 2 62 -4 L82 28 Q50 18 18 28Z" fill="#7a5a5a"/><path d="M38 -4 Q50 2 62 -4 L66 4 L60 14 L55 5 L49 18 L44 6 L36 8Z" fill="#ff7a2f"/><path d="M44 -8 Q40 -18 48 -20 M55 -8 Q62 -15 57 -23" fill="none" stroke="#ffc63b" stroke-width="4"/>`,
  jester: `<path d="M24 30 Q22 2 4 6 Q18 -14 40 6 Q50 -20 60 6 Q82 -14 96 6 Q78 2 76 30 Q50 18 24 30Z" fill="#ff5d8f"/><path d="M40 6 Q50 -20 60 6 L58 23 Q50 20 42 23Z" fill="#ffc63b"/><path d="M60 6 Q82 -14 96 6 Q78 2 76 30 L58 23Z" fill="#5be3b0"/><g fill="#ffc63b"><circle cx="5" cy="9" r="5"/><circle cx="95" cy="9" r="5"/><circle cx="50" cy="-12" r="5"/></g>`,
  hearts: `<path d="M22 38 Q24 14 50 13 Q76 14 78 38" fill="none" stroke="#ff5d8f" stroke-width="6"/><path d="M36 14 L32 0 M64 14 L68 0" stroke-width="3"/><path d="M32 2 q-12 -8 -8 -15 q5 -5 9 1 q5 -5 9 0 q3 8 -10 14Z M68 2 q-12 -8 -8 -15 q5 -5 9 1 q5 -5 9 0 q3 8 -10 14Z" fill="#ff4d6d"/>`,
  mustache: `<path d="M27 60 Q36 50 50 57 Q64 50 73 60 Q63 67 50 61 Q37 67 27 60Z" fill="#222"/><path d="M27 60 Q21 58 22 52 M73 60 Q79 58 78 52" fill="none" stroke="#222" stroke-width="4"/>`,
  crown: `<path d="M26 26 L22 -2 L37 10 L50 -10 L63 10 L78 -2 L74 26 Q50 18 26 26Z" fill="#ffc63b"/><circle cx="50" cy="12" r="4" fill="#ff5d8f"/><circle cx="35" cy="16" r="3" fill="#7cc8ff"/><circle cx="65" cy="16" r="3" fill="#5be3b0"/>`,
  storm: `<path d="M26 14 Q14 14 17 3 Q20 -7 32 -4 Q36 -18 51 -15 Q66 -14 68 -3 Q84 -5 83 6 Q82 15 70 14Z" fill="#8f86c9"/><path d="M52 14 L44 26 L52 26 L47 38" fill="none" stroke="${INK}" stroke-width="7"/><path d="M52 14 L44 26 L52 26 L47 38" fill="none" stroke="#ffc63b" stroke-width="3.500"/>`,
};
export const hatArt = (id: string, w: number) => S(w, `<g transform="translate(0,38)">${FACE.includes(id) ? `<g transform="translate(0,-38)">${hats[id]}</g>` : hats[id] || `<path d="M34 -6 L66 26 M66 -6 L34 26" stroke="#b9a982" stroke-width="6"/>`}</g>`, "12 10 76 58");

/** Hair in front of the face, and what hangs behind it. k = colour. */
const CUT: Record<string, { own: string; front?: (k: string) => string; back?: (k: string) => string; tall?: true }> = {
  cap: { own: INK, front: (k) => `<path d="M24 40 Q26 16 50 15 Q74 16 76 40 Z" fill="${k}"/><path d="M50 15 Q74 16 76 40 L90 42 Q92 36 80 33" fill="${k}"/><circle cx="50" cy="16" r="3" fill="#fff"/>` },
  bun: { own: "#6b3b2a", front: (k) => `<path d="M24 44 Q22 18 50 18 Q78 18 76 44 Q66 30 50 30 Q34 30 24 44Z" fill="${k}"/><circle cx="50" cy="12" r="10" fill="${k}"/>` },
  glasses: { own: "#e8b04a", front: (k) => `<path d="M26 40 Q30 18 50 19 Q70 18 74 40 Q62 28 50 30 Q38 28 26 40Z" fill="${k}"/>` },
  none: { own: INK, front: () => `<path d="M27 38 Q32 20 50 20 Q68 20 73 38" fill="none" stroke-width="5"/>` },
  curls: { own: "#6b3b2a", front: (k) => [[25, 42, 7], [27, 31, 8], [35, 22, 9], [47, 17, 9], [59, 18, 9], [69, 25, 9], [75, 35, 8], [76, 44, 6], [42, 28, 7], [55, 27, 7], [65, 31, 6], [33, 34, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k}" stroke-width="3"/>`).join("") },
  long: { own: "#6b3b2a", back: (k) => `<path d="M22 44 Q18 13 50 13 Q82 13 78 44 L84 80 Q72 87 66 74 H34 Q28 87 16 80Z" fill="${k}"/>`, front: (k) => `<path d="M24 46 Q24 18 50 18 Q76 18 76 46 Q70 32 56 27 Q44 38 24 46Z" fill="${k}"/>` },
  tail: { own: "#e8b04a", back: (k) => `<path d="M70 26 Q98 18 95 50 Q94 70 82 72 Q88 52 72 44Z" fill="${k}"/>`, front: (k) => `<path d="M24 44 Q22 18 50 18 Q78 18 76 44 Q66 28 46 29 Q32 32 24 44Z" fill="${k}"/><path d="M76 25 l6 6" stroke="#ff5d8f" stroke-width="7"/>` },
  braids: { own: "#d2562a", back: (k) => [18, 82].map((x) => `<circle cx="${x}" cy="60" r="7" fill="${k}"/><circle cx="${x}" cy="71" r="6.500" fill="${k}"/><circle cx="${x}" cy="81" r="6" fill="${k}"/><path d="M${x - 5} 88 h10" stroke="#5be3b0" stroke-width="6"/>`).join(""), front: (k) => `<path d="M23 48 Q20 18 50 18 Q80 18 77 48 Q72 32 50 26 Q28 32 23 48Z M50 18 V27" fill="${k}"/>` },
  afro: { own: INK, back: (k) => `<path d="M50 -1 Q70 -4 80 10 Q95 18 90 36 Q92 54 76 58 H24 Q8 54 10 36 Q5 18 20 10 Q30 -4 50 -1Z" fill="${k}"/>`, front: (k) => `<path d="M25 42 Q27 21 50 21 Q73 21 75 42 Q66 30 50 30 Q34 30 25 42Z" fill="${k}" stroke="none"/>`, tall: true },
  bowl: { own: "#6b3b2a", front: (k) => `<path d="M22 52 Q18 15 50 15 Q82 15 78 52 H71 Q73 39 68 38 H32 Q27 39 29 52Z" fill="${k}"/>` },
  quiff: { own: INK, front: (k) => `<path d="M25 42 Q22 25 34 22 Q28 6 52 5 Q82 2 80 20 Q74 14 66 18 Q78 26 75 42 Q66 29 50 29 Q34 29 25 42Z" fill="${k}"/><path d="M40 18 Q48 10 62 11" fill="none" stroke="#fff" stroke-width="2.500" opacity=".5"/>`, tall: true },
  spikes: { own: "#e8b04a", front: (k) => `<path d="M23 43 L15 27 L28 28 L27 11 L40 20 L48 3 L57 19 L71 9 L71 27 L85 26 L77 43 Q64 29 50 29 Q36 29 23 43Z" fill="${k}"/>`, tall: true },
  mohawk: { own: "#ff5d8f", front: (k) => `<path d="M28 34 Q34 21 42 20 M72 34 Q66 21 58 20" fill="none" stroke-width="2.500" opacity=".6"/><path d="M40 28 L36 8 L44 13 L46 0 L53 10 L60 1 L60 14 L67 10 L60 28 Q50 23 40 28Z" fill="${k}"/>`, tall: true },
  scarf: { own: "#9b7bff", back: (k) => `<path d="M20 48 Q16 13 50 13 Q84 13 80 48 Q84 78 68 86 H32 Q16 78 20 48Z" fill="${k}"/>`, front: (k) => `<path fill-rule="evenodd" d="M22 48 Q18 15 50 15 Q82 15 78 48 Q80 70 62 78 Q50 82 38 78 Q20 70 22 48Z M50 29 Q31 30 31 49 Q32 69 50 70 Q68 69 69 49 Q69 30 50 29Z" fill="${k}"/><path d="M60 77 Q70 82 66 92" fill="none"/>` },
};
const FACE_MORE = [
  () => "",
  () => `<circle cx="40" cy="50" r="8" fill="rgba(255,255,255,.35)"/><circle cx="60" cy="50" r="8" fill="rgba(255,255,255,.35)"/><path d="M48 50 H52"/>`,
  () => [[31, 54], [35, 57], [39, 55.500], [61, 55.500], [65, 57], [69, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.500" fill="#a5562c" stroke="none"/>`).join(""),
  (k: string) => `<path d="M26 52 Q26 76 50 78 Q74 76 74 52 Q68 58 62 56 Q50 51 38 56 Q32 58 26 52Z M41 62 Q50 69 59 62 Q50 60 41 62Z" fill="${k}" fill-rule="evenodd" stroke-width="3"/>`,
  () => [[35, 62], [39, 66], [44, 68], [50, 69.500], [56, 68], [61, 66], [65, 62], [47, 65], [53, 65]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.100" fill="${INK}" stroke="none" opacity=".55"/>`).join(""),
  () => `<path d="M33 47 L29 44 M35 44 L32 40 M39 43 L38 38 M67 47 L71 44 M65 44 L68 40 M61 43 L62 38" stroke-width="2.200"/>`,
  () => `<g transform="rotate(-24 65 38)"><rect x="56" y="34" width="18" height="8" rx="4" fill="#ffc9a3" stroke-width="2.500"/><path d="M62 38 h.1 M65 38 h.1 M68 38 h.1" stroke-width="2.500"/></g>`,
  () => `<path d="M60 38 L62.500 45 L70 45 L64 50 L66 57 L60 53 L54 57 L56 50 L50 45 L57.500 45Z" fill="#ff5d8f" stroke-width="2.500"/>`,
];
/** hair: the whole look as a code (see shared/src/look.ts). */
export function bro(color: string, hair: string, w = 100, hat = "none"): string {
  const x = parseLook(hair) ?? { cut: "none", skin: 0, tint: 0, face: 0 };
  // under a hat tall hair lies flat
  const cut = CUT[hats[hat] && !FACE.includes(hat) && CUT[x.cut].tall ? "glasses" : x.cut];
  const k = TINTS[x.tint] || CUT[x.cut].own;
  const specs = x.cut === "glasses" || FACES[x.face].id === "specs";
  const r = specs ? 2.5 : 3.5;
  return S(
    w,
    `${cut.back?.(k) ?? ""}<path d="M14 100 Q16 76 50 74 Q84 76 86 100Z" fill="${color}"/>
    <path d="M42 74 L50 86 L58 74" fill="#fff"/>
    <circle cx="50" cy="46" r="26" fill="${SKINS[x.skin]}"/>
    <circle cx="33" cy="57" r="3" fill="#ff7a92" stroke="none" opacity=".75"/><circle cx="67" cy="57" r="3" fill="#ff7a92" stroke="none" opacity=".75"/>
    ${FACES[x.face].id === "star" ? FACE_MORE[x.face](k) : ""}${cut.front?.(k) ?? ""}
    ${specs ? FACE_MORE[1](k) : ""}${FACES[x.face].id === "beard" ? FACE_MORE[x.face](x.tint ? k : x.cut === "scarf" || x.cut === "mohawk" ? "#6b3b2a" : k) : ""}
    <circle cx="40" cy="50" r="${r}" fill="${INK}" stroke="none"/><circle cx="60" cy="50" r="${r}" fill="${INK}" stroke="none"/>
    ${FACES[x.face].id === "beard" ? "" : `<path d="M40 60 Q50 68 60 60" fill="none"/>`}${["freckles", "stubble", "lashes", "plaster"].includes(FACES[x.face].id) ? FACE_MORE[x.face](k) : ""}
    <path d="M22 46 Q22 22 50 21 Q78 22 78 46" fill="none" stroke-width="4"/>
    <rect x="16" y="42" width="10" height="16" rx="4" fill="${color}"/>
    <path d="M21 58 Q24 68 38 66" fill="none"/><circle cx="39" cy="66" r="3" fill="${INK}"/>${hats[hat] ?? ""}`,
    // tall hats need room above the head
    hats[hat] && !FACE.includes(hat) ? "-13 -26 126 126" : "0 0 100 100",
  );
}

const gustav = (w: number) =>
  S(w, `<path d="M10 100 Q14 74 50 72 Q86 74 90 100Z" fill="#2d5d9f"/>
  <path d="M30 80 L70 80" stroke="#fff" stroke-width="4"/><path d="M26 90 L74 90" stroke="#fff" stroke-width="4"/>
  <circle cx="50" cy="46" r="25" fill="#f2c9a0"/>
  <path d="M26 52 Q28 82 50 84 Q72 82 74 52 Q66 62 50 62 Q34 62 26 52Z" fill="#e9e6df"/>
  <path d="M40 62 Q50 58 60 62" fill="none"/>
  <path d="M34 42 L44 44 M66 42 L56 44" stroke-width="4"/>
  <circle cx="40" cy="49" r="2.8" fill="${INK}" stroke="none"/><circle cx="60" cy="49" r="2.8" fill="${INK}" stroke="none"/>
  <path d="M47 50 Q50 58 53 50" fill="#e9a982"/>
  <path d="M22 34 L78 34 L74 22 Q50 12 26 22Z" fill="#1c2f55"/><rect x="20" y="32" width="60" height="7" rx="3" fill="#13203d"/>
  <path d="M44 24 L50 19 L56 24 L50 29Z" fill="#ffc63b"/>`);

const kiki = (w: number) =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="#ff5d8f"/>
  <circle cx="50" cy="46" r="25" fill="#ffd2b8"/>
  <path d="M24 46 Q20 18 50 18 Q80 18 76 46 Q72 30 50 30 Q28 30 24 46Z" fill="#ff8ac6"/>
  <circle cx="50" cy="12" r="11" fill="#ff8ac6"/>
  <rect x="29" y="42" width="18" height="12" rx="6" fill="#1b1530"/><rect x="53" y="42" width="18" height="12" rx="6" fill="#1b1530"/><path d="M47 47 L53 47"/>
  <path d="M42 62 Q50 70 58 62" fill="#ff4d6d"/>
  <path d="M78 64 l6 -6 l2 8z" fill="#ffc63b"/>`);

const prof = (w: number) =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="#8a6a4a"/>
  <path d="M44 74 L50 92 L56 74" fill="#c33"/>
  <circle cx="50" cy="46" r="25" fill="#f4d3b0"/>
  <path d="M25 44 Q22 30 30 28 M75 44 Q78 30 70 28" stroke="#ccc" stroke-width="6" fill="none"/>
  <circle cx="60" cy="48" r="8" fill="none" stroke-width="3"/><path d="M68 50 Q74 64 70 76" fill="none" stroke-width="1.5"/>
  <circle cx="40" cy="48" r="2.5" fill="${INK}" stroke="none"/><circle cx="60" cy="48" r="2.5" fill="${INK}" stroke="none"/>
  <path d="M40 64 L60 62" fill="none"/>
  <path d="M34 40 L46 38 M54 38 L66 40"/>`);

const wilma = (w: number) =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="#5bbf6a"/>
  <circle cx="50" cy="46" r="25" fill="#ffd9b8"/>
  <path d="M22 50 Q14 20 40 16 Q50 6 62 14 Q88 18 78 50 Q76 30 62 28 Q50 34 36 28 Q24 32 22 50Z" fill="#ff9a3c"/>
  <path d="M18 34 l-8 -4 M20 24 l-8 -8 M82 34 l8 -4 M80 24 l8 -8" stroke-width="2.5"/>
  <circle cx="40" cy="48" r="3.5" fill="${INK}" stroke="none"/><circle cx="60" cy="48" r="3.5" fill="${INK}" stroke="none"/>
  <path d="M38 58 Q50 72 62 58 Z" fill="#fff"/>
  <g transform="translate(70,80)"><circle cx="8" cy="6" r="7" fill="#e8b04a"/><path d="M0 12 Q10 14 20 10" fill="none"/><path d="M14 2 l2 -6 M17 3 l4 -4" stroke-width="2"/></g>`);

const agent = (w: number, reveal = false) =>
  S(w, `<path d="M10 100 Q14 74 50 72 Q86 74 90 100Z" fill="${reveal ? "#7a6a4a" : "#6aa84f"}"/>
  <path d="M40 72 L50 100 L60 72" fill="#ddd"/><path d="M48 76 L52 76 L54 96 L50 100 L46 96Z" fill="${reveal ? "#ff4d4d" : "#ffc63b"}"/>
  <circle cx="50" cy="48" r="24" fill="#f0c9a0"/>
  ${reveal
    ? `<path d="M16 36 L84 36 L76 30 Q74 12 50 12 Q26 12 24 30Z" fill="#5a4a30"/><rect x="24" y="28" width="52" height="6" fill="#2a2018"/>
       <rect x="28" y="42" width="44" height="12" rx="4" fill="#111"/><path d="M50 44 L50 52" stroke="#555"/><path d="M38 62 Q50 72 62 62" fill="#fff"/>`
    : `<path d="M18 36 Q20 14 50 14 Q80 14 82 36 Q66 26 50 28 Q34 26 18 36Z" fill="#e9d36a"/><circle cx="78" cy="22" r="7" fill="#ff8ac6"/><circle cx="78" cy="22" r="2.5" fill="#ffc63b" stroke="none"/>
       <circle cx="40" cy="49" r="2.8" fill="${INK}" stroke="none"/><circle cx="60" cy="49" r="2.8" fill="${INK}" stroke="none"/><path d="M40 60 Q50 68 60 60" fill="none"/>`}
  ${reveal ? `<path d="M34 56 Q42 60 50 56 Q58 60 66 56" fill="#5a4a30" stroke-width="2"/>` : ""}`);

const lotte = (w: number) =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="#c45b8a"/>
  <path d="M30 82 Q50 90 70 82" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 5"/>
  <circle cx="50" cy="48" r="25" fill="#f7d4ba"/>
  <path d="M24 48 Q20 22 50 21 Q80 22 76 48 Q70 32 50 33 Q30 32 24 48Z" fill="#e8e6f0"/>
  <circle cx="50" cy="16" r="10" fill="#e8e6f0"/><path d="M42 14 Q50 10 58 14" fill="none" stroke-width="2"/>
  <circle cx="40" cy="50" r="7" fill="#fff" fill-opacity=".5"/><circle cx="60" cy="50" r="7" fill="#fff" fill-opacity=".5"/><path d="M47 50 L53 50"/>
  <circle cx="40" cy="50" r="2.4" fill="${INK}" stroke="none"/><circle cx="60" cy="50" r="2.4" fill="${INK}" stroke="none"/>
  <path d="M41 62 Q50 69 59 62" fill="none"/>
  <circle cx="32" cy="58" r="3.5" fill="#ff9aa8" stroke="none"/><circle cx="68" cy="58" r="3.5" fill="#ff9aa8" stroke="none"/>
  <g transform="translate(70,78)"><path d="M0 8 L20 8 L17 18 L3 18Z" fill="#ffc63b"/><path d="M2 8 Q10 0 18 8" fill="#c0703a"/><circle cx="10" cy="3" r="2" fill="#c33" stroke="none"/></g>`);

const ronny = (w: number) =>
  S(w, `<path d="M8 100 Q8 72 50 72 Q92 72 92 100Z" fill="#2fb4e8"/>
  <path d="M26 78 Q20 90 22 100 M74 78 Q80 90 78 100" fill="none" stroke-width="2.5"/>
  <path d="M36 72 L36 86 Q50 92 64 86 L64 72" fill="#ffd9b0"/>
  <circle cx="50" cy="46" r="25" fill="#ffcfa3"/>
  <path d="M26 38 Q28 18 50 18 Q72 18 74 38 Q62 28 50 28 Q38 28 26 38Z" fill="#3b2a1e"/>
  <rect x="23" y="32" width="54" height="8" rx="3" fill="#ff4d6d"/><path d="M77 36 l9 -4 l-2 10z" fill="#ff4d6d"/>
  <path d="M35 44 L45 46 M65 44 L55 46" stroke-width="3.5"/>
  <circle cx="40" cy="50" r="2.8" fill="${INK}" stroke="none"/><circle cx="60" cy="50" r="2.8" fill="${INK}" stroke="none"/>
  <path d="M38 59 Q50 70 62 59 Z" fill="#fff"/>
  <g transform="translate(2,74)"><rect x="0" y="6" width="5" height="14" rx="2" fill="#555"/><rect x="18" y="6" width="5" height="14" rx="2" fill="#555"/><path d="M5 13 L18 13" stroke-width="3"/></g>`);

const paragraf = (w: number) =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="#5b5480"/>
  <path d="M42 74 L50 84 L58 74 L58 100 L42 100Z" fill="#fff"/><path d="M47 82 L53 82 L52 98 L48 98Z" fill="#ff5d8f"/>
  <circle cx="50" cy="47" r="25" fill="#f3cfae"/>
  <path d="M25 44 Q24 20 50 20 Q76 20 75 44 Q64 34 38 33 Q30 36 25 44Z" fill="#5a3a2a"/>
  <circle cx="66" cy="19" r="10" fill="#5a3a2a"/><path d="M58 10 L78 26" stroke="#ffc63b" stroke-width="4"/>
  <rect x="31" y="43" width="16" height="11" rx="3" fill="#fff" fill-opacity=".6"/><rect x="53" y="43" width="16" height="11" rx="3" fill="#fff" fill-opacity=".6"/><path d="M47 48 L53 48"/>
  <circle cx="39" cy="49" r="2.4" fill="${INK}" stroke="none"/><circle cx="61" cy="49" r="2.4" fill="${INK}" stroke="none"/>
  <path d="M42 63 L58 63"/>
  <g transform="translate(70,74)"><rect x="6" y="0" width="8" height="12" rx="3" fill="#c0703a"/><path d="M0 12 L20 12 L20 20 L0 20Z" fill="#ff4d4d"/></g>`);

const zwirbel = (w: number) =>
  S(w, `<path d="M10 100 Q14 74 50 72 Q86 74 90 100Z" fill="#7a2f5c"/>
  <path d="M34 74 Q50 96 66 74 L62 100 L38 100Z" fill="#fff"/><circle cx="50" cy="88" r="4" fill="#ffc63b"/>
  <circle cx="50" cy="50" r="23" fill="#f6d2b4"/>
  <rect x="32" y="4" width="36" height="24" rx="2" fill="#2a2440"/><rect x="32" y="20" width="36" height="6" fill="#ff5d8f"/><path d="M22 29 L78 29" stroke-width="6"/>
  <circle cx="60" cy="47" r="8" fill="#fff" fill-opacity=".6"/><path d="M68 49 Q74 62 70 76" fill="none" stroke-width="1.5"/>
  <circle cx="40" cy="47" r="2.5" fill="${INK}" stroke="none"/><circle cx="60" cy="47" r="2.5" fill="${INK}" stroke="none"/>
  <path d="M33 39 L44 41 M54 37 L66 37"/>
  <path d="M50 58 Q40 66 28 60 Q22 56 26 51 M50 58 Q60 66 72 60 Q78 56 74 51" fill="none" stroke-width="5"/>
  <path d="M45 68 Q50 66 55 68" fill="none"/>`);

const dezibel = (w: number) =>
  S(w, `<path d="M10 100 Q14 74 50 72 Q86 74 90 100Z" fill="#1b1530"/>
  <path d="M28 86 L34 80 L40 90 L48 78 L56 92 L62 82 L72 88" fill="none" stroke="#5be3b0" stroke-width="3"/>
  <circle cx="50" cy="48" r="24" fill="#e8b48c"/>
  <path d="M26 40 L22 18 L34 26 L40 10 L50 22 L60 10 L66 26 L78 18 L74 40 Q62 30 50 30 Q38 30 26 40Z" fill="#5be3b0"/>
  <path d="M24 48 Q22 22 50 20 Q78 22 76 48" fill="none" stroke="#ff5d8f" stroke-width="5"/>
  <rect x="16" y="42" width="13" height="20" rx="5" fill="#ff5d8f"/><rect x="71" y="42" width="13" height="20" rx="5" fill="#ff5d8f"/>
  <path d="M32 43 L48 43 L46 53 L35 53Z M52 43 L68 43 L65 53 L54 53Z" fill="#9b7bff"/><path d="M48 46 L52 46"/>
  <path d="M38 60 Q50 76 62 60Z" fill="#fff"/>`);

const trudi = (w: number, reveal = false) =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="${reveal ? "#4a4a5e" : "#e08a4a"}"/>
  ${reveal ? `<path d="M40 74 L50 90 L60 74" fill="#fff"/><path d="M22 78 L42 74 L36 100 M78 78 L58 74 L64 100" fill="#3a3a4c"/>` : `<path d="M26 84 Q50 96 74 84" fill="none" stroke="#fff" stroke-width="6"/>`}
  <circle cx="50" cy="48" r="24" fill="#f7d4ba"/>
  ${reveal
    ? `<path d="M22 36 Q24 14 50 14 Q76 14 78 36 L88 40 L12 40Z" fill="#3a3a4c"/><path d="M24 34 L76 34" stroke="#ff5d8f" stroke-width="5"/>
       <rect x="29" y="45" width="42" height="11" rx="4" fill="#111"/><path d="M40 64 Q50 70 62 60" fill="none"/>`
    : `<path d="M25 46 Q18 20 50 19 Q82 20 75 46 Q68 34 50 34 Q32 34 25 46Z" fill="#b08aa8"/>
       <circle cx="28" cy="30" r="7" fill="#b08aa8"/><circle cx="72" cy="30" r="7" fill="#b08aa8"/><circle cx="40" cy="22" r="7" fill="#b08aa8"/><circle cx="60" cy="22" r="7" fill="#b08aa8"/>
       <circle cx="40" cy="49" r="2.8" fill="${INK}" stroke="none"/><circle cx="60" cy="49" r="2.8" fill="${INK}" stroke="none"/><path d="M40 60 Q50 69 60 60" fill="none"/>
       <circle cx="33" cy="57" r="3.5" fill="#ff9aa8" stroke="none"/><circle cx="67" cy="57" r="3.5" fill="#ff9aa8" stroke="none"/>`}
  <g transform="translate(68,74)"><path d="M0 4 L18 4 Q18 18 9 18 Q0 18 0 4Z" fill="#fff"/><path d="M18 7 Q25 8 17 14" fill="none"/><path d="M5 -1 q3 -3 0 -6 M12 -1 q3 -3 0 -6" fill="none" stroke-width="2"/></g>`);

/** The big client. His cloud of hair stays, his face follows the mood. */
const donner = (w: number, mood = "") => {
  const face: Record<string, string> = {
    streng: `<path d="M32 40 L46 46 M68 40 L54 46" stroke-width="5"/><circle cx="41" cy="51" r="3" fill="${INK}" stroke="none"/><circle cx="59" cy="51" r="3" fill="${INK}" stroke="none"/><path d="M40 68 Q50 62 60 68" fill="none"/>`,
    gelangweilt: `<path d="M33 44 L47 44 M53 44 L67 44" stroke-width="4"/><path d="M35 51 L46 51 M54 51 L65 51" stroke-width="4"/><ellipse cx="50" cy="68" rx="7" ry="6" fill="#7a1a2a"/>`,
    geruehrt: `<path d="M34 46 L46 41 M66 46 L54 41" stroke-width="4"/><circle cx="41" cy="51" r="4.500" fill="${INK}" stroke="none"/><circle cx="59" cy="51" r="4.500" fill="${INK}" stroke="none"/><circle cx="42.500" cy="49.500" r="1.500" fill="#fff" stroke="none"/><circle cx="60.500" cy="49.500" r="1.500" fill="#fff" stroke="none"/><path d="M35 57 Q31 65 35 67 Q39 65 35 57Z" fill="#7cc8ff" stroke-width="1.500"/><path d="M41 68 Q46 64 50 67 Q54 64 59 68" fill="none"/>`,
  };
  return S(w, `<path d="M6 100 Q10 74 50 72 Q90 74 94 100Z" fill="#2a2440"/><path d="M40 72 L50 86 L60 72" fill="#fff"/><path d="M47 80 L53 80 L56 100 L44 100Z" fill="#ffc63b"/>
  <circle cx="50" cy="52" r="25" fill="#f2b896"/>
  <path d="M24 46 Q12 44 15 32 Q8 18 24 16 Q28 2 46 7 Q60 -1 70 11 Q88 10 85 26 Q93 38 77 46 Q72 36 62 37 Q50 31 38 37 Q28 36 24 46Z" fill="#8f86c9"/>
  <path d="M78 30 L71 42 L79 42 L74 54" fill="none" stroke="${INK}" stroke-width="7"/><path d="M78 30 L71 42 L79 42 L74 54" fill="none" stroke="#ffc63b" stroke-width="3.500"/>
  ${face[mood] ?? face.streng}`);
};

/** A New Year's rocket who is afraid of the bang. */
const zisch = (w: number) =>
  S(w, `<path d="M50 92 Q44 100 50 104" fill="none" stroke="#c0703a" stroke-width="4"/><path d="M48 84 L48 104 M52 84 L52 104" stroke="#c0703a" stroke-width="3"/>
  <path d="M30 72 L16 90 L32 86Z M70 72 L84 90 L68 86Z" fill="#ffc63b"/>
  <rect x="28" y="34" width="44" height="52" rx="8" fill="#ff5d8f"/><path d="M28 74 L72 66 M28 84 L72 76" stroke="#ffc63b" stroke-width="5"/>
  <path d="M24 36 Q38 24 50 4 Q62 24 76 36Z" fill="#7b61ff"/><circle cx="50" cy="22" r="3" fill="#ffc63b" stroke="none"/>
  <circle cx="41" cy="49" r="7" fill="#fff"/><circle cx="59" cy="49" r="7" fill="#fff"/><circle cx="42" cy="51" r="3" fill="${INK}" stroke="none"/><circle cx="58" cy="51" r="3" fill="${INK}" stroke="none"/>
  <path d="M33 39 L45 42 M67 39 L55 42" stroke-width="3"/><path d="M42 63 q4 -5 8 0 q4 5 8 0" fill="none"/>
  <path d="M26 66 q-9 -2 -10 -10 M74 66 q9 -2 10 -10" fill="none"/><path d="M88 18 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2Z M12 30 l1.500 4 4 1.500 -4 1.500 -1.500 4 -1.500 -4 -4 -1.500 4 -1.500Z" fill="#ffe27a" stroke-width="1.500"/>`);

const rentier = (w: number) =>
  S(w, `<path d="M14 100 Q18 76 50 76 Q82 76 86 100Z" fill="#a86b3c"/>
  <path d="M34 34 Q22 24 20 6 M24 20 L10 16 M29 27 L16 30 M66 34 Q78 24 80 6 M76 20 L90 16 M71 27 L84 30" fill="none" stroke="${INK}" stroke-width="10"/><path d="M34 34 Q22 24 20 6 M24 20 L10 16 M29 27 L16 30 M66 34 Q78 24 80 6 M76 20 L90 16 M71 27 L84 30" fill="none" stroke="#e0b37a" stroke-width="5"/>
  <path d="M28 44 Q12 38 12 50 Q20 58 30 52Z M72 44 Q88 38 88 50 Q80 58 70 52Z" fill="#a86b3c"/>
  <path d="M27 50 Q27 28 50 28 Q73 28 73 50 Q73 62 66 72 Q50 84 34 72 Q27 62 27 50Z" fill="#c2834d"/>
  <ellipse cx="50" cy="67" rx="19" ry="13" fill="#ecc79b"/><ellipse cx="50" cy="60" rx="8" ry="5" fill="#4a2f1e"/><path d="M43 72 Q50 76 57 72" fill="none"/>
  <path d="M35 46 L46 46 M54 46 L65 46" stroke-width="4"/><path d="M37 50 Q41 53 45 50 M55 50 Q59 53 63 50" fill="none" stroke-width="2.500"/>
  <path d="M26 80 Q50 94 74 80 L78 90 Q50 104 22 90Z" fill="#ff4d4d"/><circle cx="38" cy="90" r="4.500" fill="#ffc63b"/><circle cx="50" cy="93" r="4.500" fill="#ffc63b"/><circle cx="62" cy="90" r="4.500" fill="#ffc63b"/>`);

const unknown = (w: number) =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="#4a4560"/>
  <circle cx="50" cy="46" r="25" fill="#3a3550"/>
  <text x="50" y="58" font-family="Lilita" font-size="34" text-anchor="middle" fill="#ffc63b" stroke="none">?</text>`);

/** Paul: the intern with a crooked tie, a cowlick and far too much coffee. */
export const intern = (w: number) =>
  S(w, `<path d="M14 100 Q16 78 50 76 Q84 78 86 100Z" fill="#fff"/><path d="M47 78 L54 78 L58 98 L50 100 L45 96Z" fill="#7cc8ff" transform="rotate(8 50 88)"/>
  <circle cx="50" cy="48" r="25" fill="#ffd9b0"/>
  <path d="M25 44 Q24 20 50 20 Q76 20 75 44 Q64 30 48 32 Q34 32 25 44Z" fill="#c0703a"/><path d="M54 22 Q58 8 68 12" fill="none" stroke="#c0703a" stroke-width="5"/>
  <circle cx="40" cy="50" r="8" fill="#fff"/><circle cx="60" cy="50" r="8" fill="#fff"/><path d="M48 50 L52 50"/>
  <circle cx="41" cy="51" r="3" fill="${INK}" stroke="none"/><circle cx="59" cy="49" r="3" fill="${INK}" stroke="none"/>
  <path d="M40 64 Q50 72 60 64Z" fill="#fff"/>
  <g transform="translate(70,74)"><rect x="0" y="4" width="16" height="18" rx="3" fill="#ff5d8f"/><path d="M16 8 Q24 12 16 17" fill="none"/><path d="M5 0 q3 -4 0 -8 M11 0 q3 -4 0 -8" fill="none" stroke-width="2"/></g>`);

export function caller(avatar: string, w: number, reveal = false): string {
  if (avatar.startsWith("donner")) return donner(w, avatar.split("-")[1]);
  const drawn = figure(reveal ? `${avatar}-reveal` : avatar, w);
  if (drawn) return drawn;
  switch (avatar) {
    case "gustav": return gustav(w);
    case "kiki": return kiki(w);
    case "prof": return prof(w);
    case "wilma": return wilma(w);
    case "lotte": return lotte(w);
    case "ronny": return ronny(w);
    case "paragraf": return paragraf(w);
    case "zwirbel": return zwirbel(w);
    case "dezibel": return dezibel(w);
    case "trudi": return trudi(w, reveal);
    case "rentier": return rentier(w);
    case "zisch": return zisch(w);
    case "agent": return agent(w, reveal);
    default: return unknown(w);
  }
}

/** A mole looking out of its heap. */
export const mole = (w: number) =>
  S(w, `<path d="M6 100 Q14 72 50 72 Q86 72 94 100Z" fill="#7a4b2a"/><path d="M24 84 Q22 26 50 26 Q78 26 76 84 Q50 94 24 84Z" fill="#4a4458"/><path d="M34 84 Q34 60 50 60 Q66 60 66 84 Q50 90 34 84Z" fill="#6b6480" stroke="none"/>
  <rect x="26" y="40" width="20" height="13" rx="6" fill="${INK}"/><rect x="54" y="40" width="20" height="13" rx="6" fill="${INK}"/><path d="M46 45 L54 45" stroke-width="4"/><path d="M31 44 L36 44 M59 44 L64 44" stroke="#fff" stroke-width="2"/>
  <ellipse cx="50" cy="60" rx="8" ry="6" fill="#ff8a9b"/><path d="M44 72 Q50 77 56 72" fill="none"/><path d="M20 82 l-9 -6 M22 87 l-11 0 M80 82 l9 -6 M78 87 l11 0" stroke="#ff8a9b" stroke-width="6"/><path d="M14 98 q6 -6 12 0 M70 98 q6 -6 12 0" fill="none"/>`);

export { unknown };

/** On holidays Bruno wears a hat (not voluntarily). */
let festive: Season | null = null;
export const setFestive = (season: Season | null) => void (festive = season);
const brunosHat = () => (festive ? `<g transform="translate(-1,-7)">${({ xmas: hats.elf, newyear: hats.party, fasnacht: hats.jester, valentine: hats.hearts })[festive]}</g>` : "");

/** Whoever stands in for Bruno today. */
let standin = "";
export const setStandin = (id: string) => void (standin = id);
const megaphone = `<g transform="translate(74,60) rotate(-20) scale(.8)"><path d="M0 4 L10 0 L26 -8 L26 22 L10 14 L0 10Z" fill="#ff5d8f"/><rect x="-6" y="3" width="8" height="8" rx="2" fill="#ddd"/></g>`;
const STANDIN: Record<string, string> = {
  granny: `<path d="M10 100 Q14 72 50 70 Q86 72 90 100Z" fill="#b78ad9"/><path d="M30 78 Q50 92 70 78 L66 100 H34Z" fill="#fff"/><circle cx="50" cy="46" r="25" fill="#ffd9b8"/><path d="M24 44 Q20 16 50 15 Q80 16 76 44 Q72 28 50 27 Q28 28 24 44Z" fill="#d9dce6"/><circle cx="50" cy="11" r="9" fill="#d9dce6"/><path d="M43 11 h14" stroke-width="2.5"/><circle cx="40" cy="47" r="8" fill="#fff" fill-opacity=".6"/><circle cx="60" cy="47" r="8" fill="#fff" fill-opacity=".6"/><path d="M48 47 h4 M32 45 l-7 -3 M68 45 l7 -3"/><circle cx="40" cy="48" r="2.6" fill="${INK}" stroke="none"/><circle cx="60" cy="48" r="2.6" fill="${INK}" stroke="none"/><path d="M41 60 Q50 68 59 60" fill="none"/><circle cx="32" cy="57" r="3.5" fill="#ff9fb2" stroke="none"/><circle cx="68" cy="57" r="3.5" fill="#ff9fb2" stroke="none"/><path d="M39 40 l-4 -2 M61 40 l4 -2" stroke-width="2.5"/><g transform="translate(66 74)"><circle cx="10" cy="10" r="11" fill="#d99a55"/><circle cx="6" cy="7" r="1.8" fill="#6b3b2a" stroke="none"/><circle cx="13" cy="8" r="1.8" fill="#6b3b2a" stroke="none"/><circle cx="9" cy="14" r="1.8" fill="#6b3b2a" stroke="none"/></g>`,
  robot: `<path d="M14 100 V80 Q14 72 24 72 H76 Q86 72 86 80 V100Z" fill="#8f98b3"/><path d="M47 74 L53 74 L56 98 L50 100 L44 98Z" fill="#ffc63b"/><rect x="24" y="20" width="52" height="46" rx="10" fill="#c3cbe0"/><path d="M50 20 V9"/><circle cx="50" cy="7" r="5" fill="#ff5d5d"/><path d="M24 40 h-7 v12 h7 M76 40 h7 v12 h-7" fill="#8f98b3"/><rect x="31" y="30" width="38" height="16" rx="7" fill="#1d2350"/><circle cx="41" cy="38" r="4" fill="#5cf0ff" stroke="none"/><circle cx="59" cy="38" r="4" fill="#5cf0ff" stroke="none"/><path d="M30 57 Q40 49 50 54 Q60 49 70 57 Q60 61 50 57 Q40 61 30 57Z" fill="#222"/><circle cx="24" cy="84" r="3" fill="#5ce0b0"/><circle cx="33" cy="84" r="3" fill="#ff5d5d"/>`,
  yoga: `<path d="M8 100 Q12 74 50 71 Q88 74 92 100Z" fill="#5ce0b0"/><path d="M38 72 Q50 84 62 72" fill="none"/><path d="M22 60 Q14 20 50 16 Q86 20 78 60 Q82 74 74 80 Q70 60 72 46 Q50 34 28 46 Q30 60 26 80 Q18 74 22 60Z" fill="#c2572b"/><circle cx="50" cy="48" r="23" fill="#e9b48a"/><path d="M29 42 Q50 26 71 42 Q66 30 50 28 Q34 30 29 42Z" fill="#c2572b"/><path d="M27 39 Q50 30 73 39" stroke="#ff5d8f" stroke-width="6"/><circle cx="50" cy="34" r="4" fill="#ffc63b"/><path d="M36 49 q5 5 10 0 M54 49 q5 5 10 0" fill="none"/><path d="M42 60 Q50 66 58 60" fill="none"/><circle cx="28" cy="62" r="4" fill="#ffc63b"/><circle cx="72" cy="62" r="4" fill="#ffc63b"/>`,
};
const instead = (w: number, big: boolean): string => (standin === "paul" ? `<span style="position:relative; display:inline-block; line-height:0">${intern(w)}</span>` : S(w, (STANDIN[standin] ?? "") + (big ? megaphone : "")));
export const boss = (w = 64) =>
  standin ? instead(w, false) :
  S(w, `<path d="M6 100 Q10 70 50 68 Q90 70 94 100Z" fill="#3b3b4f"/>
  <path d="M40 68 L50 80 L60 68" fill="#fff"/><path d="M47 74 L53 74 L56 98 L50 100 L44 98Z" fill="#ffc63b"/>
  <circle cx="50" cy="42" r="26" fill="#ffc9a0"/>
  <path d="M24 34 Q26 14 50 14 Q74 14 76 34 Q70 24 50 26 Q30 24 24 34Z" fill="#222"/>
  <path d="M33 36 L45 40 M67 36 L55 40" stroke-width="5"/>
  <circle cx="41" cy="45" r="3" fill="${INK}" stroke="none"/><circle cx="59" cy="45" r="3" fill="${INK}" stroke="none"/>
  <path d="M28 56 Q38 48 50 54 Q62 48 72 56 Q62 62 50 58 Q38 62 28 56Z" fill="#222"/>
  <ellipse cx="50" cy="64" rx="8" ry="5" fill="#8c1c2e"/>${brunosHat()}`, festive ? (festive === "xmas" ? "0 -22 100 122" : "0 -28 100 128") : undefined);

export const bossBig = () =>
  standin ? instead(420, true) :
  S(420, `<g transform="translate(0,6)">
  <path d="M6 100 Q10 70 50 68 Q90 70 94 100Z" fill="#3b3b4f"/>
  <path d="M40 68 L50 80 L60 68" fill="#fff"/><path d="M47 74 L53 74 L56 98 L50 100 L44 98Z" fill="#ffc63b"/>
  <circle cx="50" cy="42" r="26" fill="#ffc9a0"/>
  <path d="M24 34 Q26 14 50 14 Q74 14 76 34 Q70 24 50 26 Q30 24 24 34Z" fill="#222"/>
  <path d="M33 36 L45 40 M67 36 L55 40" stroke-width="4"/>
  <circle cx="41" cy="45" r="3" fill="${INK}" stroke="none"/><circle cx="59" cy="45" r="3" fill="${INK}" stroke="none"/>
  <path d="M28 56 Q38 48 50 54 Q62 48 72 56 Q62 62 50 58 Q38 62 28 56Z" fill="#222"/>
  <ellipse cx="50" cy="63" rx="7" ry="4" fill="#8c1c2e"/>
  <g transform="translate(70,58) rotate(-20)"><path d="M0 4 L10 0 L26 -8 L26 22 L10 14 L0 10Z" fill="#ff5d8f"/><rect x="-6" y="3" width="8" height="8" rx="2" fill="#ddd"/></g>${brunosHat()}
  </g>`, festive ? (festive === "xmas" ? "0 -14 100 114" : "0 -24 100 124") : undefined);

export const crown = () => S(44, `<path d="M8 30 L12 10 L22 22 L30 6 L38 22 L48 10 L52 30Z" fill="#ffc63b" transform="scale(.7) translate(2,6)"/>`, "0 0 40 30");
export const star = (on: boolean) => S(54, `<path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="${on ? "#ffc63b" : "#fff"}" stroke-width="5"/>`);

export const building = () => `<svg width="408" height="170" viewBox="0 0 480 200" stroke="${INK}" stroke-width="3" stroke-linejoin="round" aria-hidden="true">
  <rect x="40" y="40" width="250" height="160" fill="#fff4dc"/>
  <rect x="40" y="40" width="250" height="26" fill="#ff5d8f"/>
  <text x="165" y="60" font-family="Lilita" font-size="20" text-anchor="middle" fill="#fff" stroke="none">BROS INC.</text>
  ${[0, 1, 2, 3, 4].map((c) => [0, 1, 2].map((r) => `<rect x="${58 + c * 46}" y="${80 + r * 38}" width="30" height="24" fill="${(c + r) % 3 ? "#7cc8ff" : "#ffc63b"}"/>`).join("")).join("")}
  <rect x="300" y="90" width="110" height="110" fill="#ffe9bd"/>
  ${[0, 1].map((c) => [0, 1].map((r) => `<rect x="${316 + c * 46}" y="${106 + r * 40}" width="30" height="24" fill="#7cc8ff"/>`).join("")).join("")}
  <path d="M150 40 L150 10 M150 10 l18 6 l-18 6" fill="#ffc63b"/>
  <circle cx="360" cy="60" r="18" fill="#ffc63b"/><path d="M350 58 q10 -10 20 0" fill="none"/>
</svg>`;

export const item: Record<string, string> = {
  headset: S(86, `<path d="M22 60 Q22 20 50 20 Q78 20 78 60" fill="none" stroke-width="7"/><rect x="14" y="52" width="18" height="28" rx="7" fill="#ffc63b"/><rect x="68" y="52" width="18" height="28" rx="7" fill="#ffc63b"/><path d="M23 80 Q30 92 46 90" fill="none"/><circle cx="48" cy="90" r="5" fill="${INK}"/><path d="M40 12 l4 6 M60 12 l-4 6 M50 8 v8" stroke-width="3"/>`),
  cloud: S(86, `<path d="M26 70 Q10 70 12 56 Q14 42 30 44 Q34 26 52 28 Q70 28 72 44 Q90 42 90 58 Q88 72 72 70Z" fill="#fff"/><circle cx="40" cy="54" r="3" fill="${INK}"/><circle cx="62" cy="54" r="3" fill="${INK}"/><path d="M44 62 Q51 58 58 62" fill="none"/><path d="M30 78 l-4 10 M50 78 l-2 12 M70 78 l-4 10" stroke="#2a7bd0"/>`),
  coffee: S(86, `<rect x="24" y="14" width="52" height="70" rx="6" fill="#ff5d8f"/><rect x="32" y="22" width="36" height="16" rx="3" fill="#7cc8ff"/><text x="50" y="35" font-size="11" font-family="Lilita" text-anchor="middle" stroke="none" fill="${INK}">3000</text><rect x="38" y="50" width="24" height="24" fill="#fff"/><path d="M44 50 v-6 M56 50 v-6" /><rect x="20" y="84" width="60" height="8" fill="${INK}"/>`),
  fish: S(86, `<circle cx="50" cy="56" r="34" fill="#cdeeff" opacity=".9"/><path d="M30 56 Q46 38 62 56 Q46 74 30 56Z" fill="#ff9a3c"/><path d="M62 56 L76 46 L76 66Z" fill="#ff9a3c"/><circle cx="40" cy="53" r="2.5" fill="${INK}"/><path d="M46 18 L54 18 L56 30 L44 30Z" fill="#ffc63b"/><path d="M42 30 L58 30" />`),
  cactus: S(86, `<path d="M42 80 L42 30 Q42 18 50 18 Q58 18 58 30 L58 80" fill="#5bbf6a"/><path d="M42 56 L32 56 Q26 56 26 48 L26 40" fill="none" stroke-width="7" stroke="#5bbf6a"/><path d="M42 56 L32 56 Q26 56 26 48 L26 40" fill="none"/><circle cx="46" cy="36" r="2" fill="${INK}"/><circle cx="54" cy="36" r="2" fill="${INK}"/><path d="M46 44 Q50 48 54 44" fill="none"/><path d="M30 80 L70 80 L64 96 L36 96Z" fill="#d0743c"/>`),
  earmuffs: S(86, `<path d="M24 60 Q24 22 50 22 Q76 22 76 60" fill="none" stroke-width="6"/><circle cx="24" cy="62" r="14" fill="#ff8ac6"/><circle cx="76" cy="62" r="14" fill="#ff8ac6"/><path d="M40 86 l20 0" /><text x="50" y="98" font-size="10" text-anchor="middle" font-family="Lilita" fill="${INK}" stroke="none">psst</text>`),
  radio: S(86, `<path d="M34 34 L34 8" stroke-width="5"/><circle cx="34" cy="8" r="4" fill="#ff5d8f"/><rect x="24" y="32" width="48" height="60" rx="8" fill="#9b7bff"/><rect x="32" y="40" width="32" height="14" rx="3" fill="#cdeeff"/><path d="M34 64 L62 64 M34 71 L62 71 M34 78 L62 78"/><circle cx="62" cy="86" r="2" fill="#ff4d4d"/><path d="M78 24 q8 10 0 20 M86 18 q12 16 0 32" fill="none"/>`),
  hamster: S(86, `<circle cx="50" cy="48" r="38" fill="#cdeeff"/><path d="M50 10 L50 86 M12 48 L88 48 M23 21 L77 75 M77 21 L23 75" stroke-width="1.5"/><path d="M28 88 L36 80 M72 88 L64 80 M20 94 L80 94" stroke-width="5"/><ellipse cx="50" cy="62" rx="20" ry="14" fill="#e8b04a"/><circle cx="66" cy="54" r="10" fill="#e8b04a"/><circle cx="62" cy="45" r="4" fill="#ff9aa8"/><circle cx="69" cy="53" r="2" fill="${INK}"/><path d="M38 76 l-4 4 M54 76 l4 4"/><path d="M44 26 L38 38 L46 38 L40 50" fill="none" stroke="#ff9a3c" stroke-width="4"/>`),
  orchestra: S(86, `<path d="M34 76 L34 26 L74 18 L74 68" fill="none" stroke-width="5"/><path d="M34 38 L74 30" stroke-width="5"/><ellipse cx="26" cy="78" rx="10" ry="8" fill="#ff5d8f"/><ellipse cx="66" cy="70" rx="10" ry="8" fill="#ffc63b"/><path d="M12 20 q6 -8 12 0 q6 8 12 0" fill="none" stroke-width="2.5"/><path d="M80 86 l3 6 6 1 -5 4" fill="none" stroke-width="2.5"/>`),
  goldphone: S(86, `<path d="M16 40 Q16 20 50 20 Q84 20 84 40 L70 44 L66 34 Q50 30 34 34 L30 44Z" fill="#ffc63b"/><path d="M28 84 L34 48 L66 48 L72 84Z" fill="#ffc63b"/><circle cx="50" cy="66" r="12" fill="#fff"/><circle cx="50" cy="66" r="4" fill="#ffc63b"/><path d="M12 14 l4 4 M88 14 l-4 4 M50 6 v6 M90 60 l-6 -2 M10 60 l6 -2" stroke-width="3"/>`),
  gnome: S(86, `<path d="M34 44 Q40 8 58 6 Q58 26 68 44Z" fill="#ff4d4d"/><circle cx="51" cy="50" r="15" fill="#ffd9b0"/><path d="M36 54 Q40 84 51 84 Q62 84 66 54 Q58 62 51 60 Q44 62 36 54Z" fill="#fff"/><circle cx="46" cy="49" r="2" fill="${INK}"/><circle cx="56" cy="49" r="2" fill="${INK}"/><circle cx="51" cy="55" r="3.5" fill="#ff9aa8"/><path d="M34 72 L30 94 L70 94 L68 72" fill="#2a7bd0"/><rect x="70" y="72" width="22" height="20" rx="3" fill="#c0703a"/><path d="M77 72 v-6 h8 v6" fill="none"/>`),
  vacuum: S(86, `<path d="M18 82 L52 82 Q56 54 36 54 Q18 56 18 82Z" fill="#5be3b0"/><circle cx="26" cy="86" r="6" fill="${INK}"/><circle cx="46" cy="86" r="6" fill="${INK}"/><circle cx="31" cy="68" r="2.2" fill="${INK}"/><circle cx="41" cy="68" r="2.2" fill="${INK}"/><path d="M32 74 Q36 78 40 74" fill="none"/><path d="M50 62 Q78 58 74 30 L82 26" fill="none" stroke-width="6"/><path d="M40 34 Q30 18 22 28 Q16 38 40 50 Q64 38 58 28 Q50 18 40 34Z" fill="#ff5d8f"/>`),
  stairs: S(86, `<path d="M10 90 V74 H28 V58 H46 V42 H64 V26 H90 V90Z" fill="#d99a63"/><path d="M10 74 H28 M28 58 H46 M46 42 H64 M64 26 H90" stroke="#fff4dc" stroke-width="5"/><path d="M22 40 V14 M12 24 L22 12 L32 24" fill="none" stroke="#ff5d8f" stroke-width="7"/><circle cx="72" cy="52" r="3" fill="#1b1530" stroke="none"/><circle cx="84" cy="52" r="3" fill="#1b1530" stroke="none"/><path d="M72 63 Q78 69 84 63" fill="none"/>`),
  monday: S(86, `<rect x="16" y="18" width="68" height="60" rx="7" fill="#fff"/><path d="M16 38 V25 Q16 18 23 18 H77 Q84 18 84 25 V38Z" fill="#ff5d8f"/><path d="M32 10 V26 M68 10 V26" stroke-width="6"/><circle cx="38" cy="53" r="3" fill="#1b1530" stroke="none"/><circle cx="62" cy="53" r="3" fill="#1b1530" stroke="none"/><path d="M42 66 Q50 60 58 66" fill="none"/><path d="M28 78 Q20 92 28 95 Q36 92 28 78Z M72 78 Q64 90 72 93 Q80 90 72 78Z" fill="#7cc8ff" stroke-width="2.5"/>`),
  wifi: S(86, `<path d="M22 44 Q50 16 78 44 M32 55 Q50 37 68 55" fill="none" stroke="#5b8bd6" stroke-width="8"/><rect x="26" y="62" width="48" height="26" rx="9" fill="#b79bff"/><path d="M36 73 q4 4 8 0 M56 73 q4 4 8 0" fill="none"/><path d="M46 81 h8"/><path d="M30 64 Q36 48 58 56 L70 64" fill="#ff8fb1"/><circle cx="25" cy="59" r="5" fill="#fff"/><path d="M78 22 h12 l-12 12 h12" fill="none"/>`),
  echo: S(86, `<path d="M16 42 H32 L56 22 V78 L32 58 H16Z" fill="#ffc63b"/><path d="M66 38 Q74 50 66 62 M76 30 Q90 50 76 70" fill="none" stroke="#c9c2da" stroke-width="6" stroke-dasharray="6 7"/><rect x="50" y="58" width="36" height="32" rx="3" fill="#fff" transform="rotate(-6 68 74)"/><path d="M58 68 H78 M58 75 H76 M58 82 H70" stroke-width="2.5"/>`),
  shadow: S(86, `<path d="M36 92 Q30 60 36 48 A15 15 0 1 1 62 48 Q68 60 62 92Z" fill="#3a3550"/><circle cx="43" cy="37" r="2.6" fill="#fff" stroke="none"/><circle cx="55" cy="37" r="2.6" fill="#fff" stroke="none"/><path d="M80 92 L80 54" stroke-width="5"/><rect x="66" y="26" width="28" height="28" rx="5" fill="#2a7bd0"/><text x="80" y="47" font-size="20" font-family="Lilita" text-anchor="middle" stroke="none" fill="#fff">P</text><rect x="8" y="60" width="20" height="14" rx="2" fill="#ffc63b" transform="rotate(-10 18 67)"/>`),
  boots: S(86, `<path d="M20 16 H44 V56 L52 66 Q54 78 44 78 H20Z" fill="#c9d2e6"/><path d="M54 24 H78 V62 L88 72 Q90 84 78 84 H54Z" fill="#c9d2e6"/><rect x="18" y="76" width="34" height="10" rx="3" fill="#ff4d4d"/><rect x="52" y="82" width="36" height="10" rx="3" fill="#ff4d4d"/><path d="M20 28 H44 M54 36 H78" stroke-width="5" stroke="#9b7bff"/><path d="M24 92 l3 5 M36 92 l3 5 M46 92 l3 5" stroke="#ffc63b"/>`),
  antenna: S(86, `<path d="M50 92 L34 56 L66 56Z" fill="#c9d2e6"/><path d="M30 92 H70" stroke-width="6"/><path d="M14 22 Q14 62 56 60 Q34 42 14 22Z" fill="#fff"/><path d="M34 42 L52 20" stroke-width="4"/><circle cx="54" cy="17" r="6" fill="#ff5d8f"/><path d="M66 10 q10 4 10 14 M70 0 q18 6 18 26" fill="none" stroke="#7cc8ff" stroke-width="4"/>`),
  anchor: S(86, `<circle cx="50" cy="16" r="9" fill="none" stroke-width="6"/><path d="M50 26 V84" stroke-width="9"/><path d="M50 26 V84" stroke="#8fa3c0" stroke-width="4"/><path d="M30 38 H70" stroke-width="8"/><path d="M14 58 Q18 86 50 88 Q82 86 86 58 L74 62 M14 58 L26 62" fill="none" stroke-width="7"/><circle cx="43" cy="52" r="2.500" fill="${INK}" stroke="none"/><circle cx="57" cy="52" r="2.500" fill="${INK}" stroke="none"/><path d="M44 60 Q50 65 56 60" fill="none"/>`),
  parrot: S(86, `<path d="M10 82 H90" stroke-width="6" stroke="#a5673f"/><path d="M34 80 Q22 40 44 20 Q70 8 74 36 Q78 66 58 80Z" fill="#5be36a"/><path d="M36 78 Q30 54 50 46 Q58 62 50 80Z" fill="#7cc8ff"/><path d="M40 80 L34 98 M48 80 L46 98" stroke="#ff4d4d" stroke-width="5"/><path d="M72 28 Q88 28 84 44 Q76 44 70 38Z" fill="#ffc63b"/><circle cx="60" cy="30" r="6" fill="#fff"/><circle cx="61" cy="30" r="2.500" fill="${INK}" stroke="none"/><path d="M44 20 Q42 6 54 8 Q50 14 56 14" fill="#ff4d4d"/>`),
  clock: S(86, `<path d="M14 38 L50 8 L86 38Z" fill="#8a5a34"/><rect x="22" y="36" width="56" height="42" rx="3" fill="#c0703a"/><circle cx="50" cy="60" r="14" fill="#fff"/><path d="M50 60 V51 M50 60 L57 63" stroke-width="2.500"/><path d="M41 36 Q41 22 50 22 Q59 22 59 36Z" fill="${INK}"/><path d="M45 34 q0 -8 7 -7 q5 1 4 7Z" fill="#5bbf6a"/><path d="M56 30 L63 31 L56 33Z" fill="#ffc63b" stroke-width="2"/><path d="M38 78 V94 M62 78 V90" stroke-width="2"/><circle cx="38" cy="95" r="4" fill="#ffc63b"/><circle cx="62" cy="91" r="4" fill="#ffc63b"/>`),
  board: S(86, `<rect x="8" y="16" width="84" height="66" rx="4" fill="#d9a066" stroke="#7a4a26" stroke-width="6"/><rect x="18" y="26" width="24" height="20" fill="#fff" transform="rotate(-5 30 36)"/><rect x="50" y="24" width="28" height="16" fill="#ffc63b" transform="rotate(4 64 32)"/><rect x="24" y="54" width="22" height="18" fill="#5be3b0" transform="rotate(3 35 63)"/><path d="M62 50 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1Z" fill="#ff5d8f"/><circle cx="30" cy="27" r="3" fill="#ff4d4d"/><circle cx="64" cy="25" r="3" fill="#ff4d4d"/><circle cx="35" cy="55" r="3" fill="#ff4d4d"/>`),
  dog: S(86, `<path d="M22 60 Q20 44 40 44 H74 Q88 46 86 62 L86 78 H78 V68 H40 V78 H32 V68 Q24 68 22 60Z" fill="#a5673f"/><path d="M86 50 Q98 44 94 34" fill="none" stroke-width="8"/><path d="M86 50 Q98 44 94 34" fill="none" stroke="#a5673f" stroke-width="4"/><path d="M4 46 Q4 26 24 24 Q42 24 40 44 Q38 58 20 56 Q6 56 4 46Z" fill="#a5673f"/><path d="M32 26 Q48 26 44 52 Q36 54 32 40Z" fill="#7a4a26"/><circle cx="20" cy="36" r="3" fill="${INK}"/><ellipse cx="5" cy="42" rx="4.500" ry="3.500" fill="${INK}"/><path d="M8 50 l3 5 3 -5" fill="#fff" stroke-width="2"/><path d="M28 56 Q34 62 42 56" fill="none" stroke="#ff4d4d" stroke-width="5"/><circle cx="34" cy="62" r="3.500" fill="#ffc63b" stroke-width="2"/>`),
  carpet: S(86, `<path d="M34 26 H66 L90 86 H10Z" fill="#d8263f"/><path d="M39 26 L22 86 M61 26 L78 86" stroke="#ffc63b" stroke-width="4"/><path d="M34 26 Q50 14 66 26 Q50 34 34 26Z" fill="#a3182d"/><path d="M12 86 v7 M22 86 v7 M34 86 v7 M46 86 v7 M58 86 v7 M70 86 v7 M80 86 v7 M89 86 v7" stroke="#ffc63b" stroke-width="3"/><path d="M14 58 V30 M86 58 V30" stroke-width="6" stroke="#ffc63b"/><circle cx="14" cy="27" r="5" fill="#ffc63b"/><circle cx="86" cy="27" r="5" fill="#ffc63b"/>`),
  pig: S(86, `<ellipse cx="50" cy="56" rx="34" ry="26" fill="#ffa9c0"/><path d="M28 34 L22 18 L42 30Z M72 34 L78 18 L58 30Z" fill="#ff8aa8"/><ellipse cx="50" cy="62" rx="13" ry="9" fill="#ff8aa8"/><ellipse cx="45" cy="62" rx="2.500" ry="3.500" fill="${INK}" stroke="none"/><ellipse cx="55" cy="62" rx="2.500" ry="3.500" fill="${INK}" stroke="none"/><circle cx="37" cy="48" r="3" fill="${INK}"/><circle cx="63" cy="48" r="3" fill="${INK}"/><path d="M32 80 v10 M68 80 v10" stroke-width="7"/><g fill="#3fae5a" stroke-width="2" transform="translate(50,26)"><circle cx="-5" cy="-5" r="5"/><circle cx="5" cy="-5" r="5"/><circle cx="-5" cy="5" r="5"/><circle cx="5" cy="5" r="5"/></g>`),
  disco: S(86, `<path d="M50 2 V18" stroke-width="3"/><rect x="44" y="14" width="12" height="7" fill="#9aa3b8"/><circle cx="50" cy="52" r="32" fill="#c9d2f0"/><path d="M50 20 V84 M18 52 H82 M23 36 H77 M23 68 H77" fill="none" stroke-width="2"/><path d="M50 20 Q26 52 50 84 Q74 52 50 20" fill="none" stroke-width="2"/><path d="M36 38 h10 v12 h-10Z" fill="#ff8ac6" stroke="none"/><path d="M54 54 h12 v12 h-12Z" fill="#7cc8ff" stroke="none"/><path d="M52 24 h10 v10 h-10Z" fill="#ffe27a" stroke="none"/><path d="M8 20 l5 5 M10 80 l6 -4 M92 24 l-6 4 M90 82 l-5 -5" stroke="#ffc63b" stroke-width="4"/>`),
  tube: S(86, `<path d="M20 98 V40 Q20 14 48 14 H98" fill="none" stroke-width="30"/><path d="M20 98 V40 Q20 14 48 14 H98" fill="none" stroke="#bfe6ff" stroke-width="22"/><rect x="11" y="54" width="18" height="28" rx="8" fill="#ff5d8f"/><path d="M12 62 H28 M12 74 H28" stroke-width="3"/><rect x="4" y="88" width="32" height="8" fill="#9aa3b8"/><rect x="60" y="0" width="8" height="28" fill="#9aa3b8"/><path d="M52 50 L88 50 L88 76 L52 76Z" fill="#fff"/><path d="M52 50 L70 65 L88 50" fill="none"/><path d="M44 60 h-7 M44 68 h-5" stroke-width="3"/>`),
  twin: S(86, `<path d="M12 26 Q8 62 26 82" fill="none" stroke-width="19"/><path d="M12 26 Q8 62 26 82" fill="none" stroke="#ff5d8f" stroke-width="13"/><path d="M88 26 Q92 62 74 82" fill="none" stroke-width="19"/><path d="M88 26 Q92 62 74 82" fill="none" stroke="#7cc8ff" stroke-width="13"/><path d="M28 86 q6 10 11 0 t11 0 t11 0 t11 0" fill="none" stroke-width="4"/><path d="M50 58 q-20 -14 -13 -25 q7 -8 13 2 q6 -10 13 -2 q7 11 -13 25Z" fill="#ff4d6d"/>`),
  portrait: S(86, `<rect x="12" y="6" width="76" height="88" rx="4" fill="#ffc63b"/><rect x="21" y="15" width="58" height="70" fill="#4a6a5a"/><path d="M24 85 Q26 68 50 66 Q74 68 76 85Z" fill="#3b3b4f"/><circle cx="50" cy="46" r="17" fill="#ffc9a0"/><path d="M33 42 Q34 27 50 27 Q66 27 67 42 Q60 34 50 35 Q40 34 33 42Z" fill="#222"/><circle cx="44" cy="46" r="2" fill="${INK}" stroke="none"/><circle cx="56" cy="46" r="2" fill="${INK}" stroke="none"/><path d="M36 55 Q43 49 50 53 Q57 49 64 55 Q57 59 50 56 Q43 59 36 55Z" fill="#222"/><circle cx="17" cy="11" r="2.500" fill="#fff4dc"/><circle cx="83" cy="11" r="2.500" fill="#fff4dc"/><circle cx="17" cy="89" r="2.500" fill="#fff4dc"/><circle cx="83" cy="89" r="2.500" fill="#fff4dc"/>`),
  snacks: S(86, `<rect x="16" y="8" width="68" height="84" rx="7" fill="#ff7a2f"/><rect x="23" y="16" width="38" height="50" rx="4" fill="#cdeaff"/><path d="M23 33 H61 M23 50 H61" stroke-width="2.5"/><circle cx="31" cy="26" r="4.5" fill="#ffc63b" stroke-width="2.5"/><rect x="40" y="21" width="8" height="10" rx="2" fill="#ff5d8f" stroke-width="2.5"/><path d="M52 31 l3 -9 3 9Z" fill="#5ce0b0" stroke-width="2.5"/><rect x="27" y="38" width="9" height="10" rx="2" fill="#5ce0b0" stroke-width="2.5"/><circle cx="46" cy="43" r="4.5" fill="#d99a55" stroke-width="2.5"/><rect x="29" y="55" width="10" height="9" rx="2" fill="#ff5d8f" stroke-width="2.5"/><circle cx="50" cy="59" r="4.5" fill="#ffc63b" stroke-width="2.5"/><rect x="67" y="22" width="11" height="14" rx="2" fill="#fff"/><path d="M70 43 h5 M70 49 h5"/><rect x="26" y="73" width="36" height="12" rx="3" fill="#5b2f12"/>`),
  files: S(86, `<rect x="14" y="40" width="72" height="50" rx="5" fill="#5be3b0"/><path d="M22 40 L26 14 H46 L48 20 H72 L76 40Z" fill="#fff"/><path d="M26 40 L29 24 H50 L52 29 H70 L73 40Z" fill="#ffe27a"/><rect x="36" y="54" width="28" height="14" rx="2" fill="#fff"/><path d="M44 78 H56" stroke-width="6"/><path d="M41 61 q9 -8 18 0" fill="none" stroke="#ff5d8f" stroke-width="3"/>`),
  tunnelradio: S(86, `<path d="M8 90 V52 Q8 18 50 18 Q92 18 92 52 V90Z" fill="#8e8ba8"/><path d="M20 90 V54 Q20 30 50 30 Q80 30 80 54 V90Z" fill="#1d1630"/><path d="M50 82 V44" stroke-width="6"/><circle cx="50" cy="40" r="6" fill="#ff4d4d"/><path d="M36 50 Q28 40 36 30 M64 50 Q72 40 64 30" fill="none" stroke="#5be3b0" stroke-width="4"/><rect x="34" y="62" width="32" height="24" rx="5" fill="#ffc63b"/><circle cx="43" cy="74" r="5" fill="#fff"/><path d="M53 70 H60 M53 77 H60" stroke-width="3"/><path d="M4 92 H96" stroke-width="5"/>`),
  dining: S(86, `<path d="M4 88 H96" stroke-width="5"/><rect x="6" y="26" width="88" height="50" rx="9" fill="#ff5d8f"/><path d="M6 40 Q50 20 94 40" fill="#fff4dc"/><rect x="15" y="44" width="30" height="20" rx="4" fill="#ffe48a"/><rect x="55" y="44" width="30" height="20" rx="4" fill="#ffe48a"/><path d="M22 58 Q30 66 38 58Z" fill="#fff" stroke-width="2.500"/><path d="M27 54 q-2 -4 1 -6 M33 54 q-2 -4 1 -6" stroke-width="2" fill="none"/><path d="M70 60 V50 M64 50 Q70 44 76 50Z" fill="#5be3b0" stroke-width="2.500"/><circle cx="24" cy="80" r="8" fill="#8a8a96"/><circle cx="76" cy="80" r="8" fill="#8a8a96"/>`),
  fan: S(86, `<path d="M50 60 V86 M30 92 H70" stroke-width="8"/><circle cx="50" cy="40" r="34" fill="#e8f6ff"/><g fill="#7cc8ff"><path d="M50 40 Q36 10 56 12 Q66 20 50 40Z"/><path d="M50 40 Q82 34 76 54 Q64 62 50 40Z"/><path d="M50 40 Q32 68 22 52 Q22 40 50 40Z"/></g><circle cx="50" cy="40" r="6" fill="#ff5d8f"/><circle cx="50" cy="40" r="34" fill="none"/><path d="M88 22 q8 4 6 12 M92 50 q6 4 2 12" fill="none" stroke="#7cc8ff" stroke-width="4"/>`),
  icecream: S(86, `<rect x="18" y="30" width="64" height="62" rx="6" fill="#7cc8ff"/><rect x="28" y="54" width="44" height="26" rx="3" fill="#fff"/><path d="M44 62 L50 80 L56 62Z" fill="#d9a066"/><path d="M42 62 Q42 52 50 52 Q58 52 58 62Z" fill="#ff8ac6"/><path d="M34 30 Q30 18 40 14 Q42 4 52 8 Q64 4 64 16 Q72 20 66 30Z" fill="#fff4dc"/><path d="M40 22 q6 4 12 0 q6 -4 11 0" fill="none" stroke-width="2"/><circle cx="54" cy="7" r="4" fill="#ff4d4d"/><circle cx="28" cy="42" r="4" fill="#ff5d8f"/><circle cx="40" cy="42" r="4" fill="#ffc63b"/>`),
  vending: S(60, `<rect x="18" y="8" width="64" height="86" rx="6" fill="#ff5d8f"/><rect x="26" y="16" width="34" height="56" fill="#7cc8ff"/><circle cx="34" cy="28" r="4" fill="#ffc63b"/><circle cx="50" cy="28" r="4" fill="#5be3b0"/><circle cx="34" cy="44" r="4" fill="#fff"/><circle cx="50" cy="44" r="4" fill="#ffc63b"/><rect x="66" y="20" width="10" height="20" fill="#fff"/><rect x="26" y="78" width="48" height="8" fill="${INK}"/>`),
};

/** In the office from the first day: Gudrun at the window, and the printer. */
export const pigeon = S(86, `<rect x="8" y="8" width="84" height="76" rx="4" fill="#bfe6ff"/><path d="M50 8 V84 M8 44 H92" stroke-width="4" stroke="#fff4dc"/><path d="M4 86 H96" stroke-width="8" stroke="#a5673f"/><path d="M30 80 Q24 54 44 50 Q48 32 60 34 Q72 36 70 52 Q74 76 54 82Z" fill="#9aa3b8"/><path d="M34 74 Q46 58 58 70 Q50 80 34 74Z" fill="#7a839b"/><circle cx="61" cy="43" r="3" fill="${INK}"/><path d="M70 45 L80 49 L70 51Z" fill="#ffc63b"/><path d="M48 82 V88 M57 82 V88" stroke="#ff5d8f"/>`);
/** Gudrun again, this time with a receiver in her beak. */
export const thief = S(120, `<path d="M20 74 Q6 70 4 84 Q18 90 30 82Z" fill="#7a839b"/><path d="M22 80 Q14 44 44 38 Q50 14 68 18 Q84 22 80 42 Q86 76 56 84 Q36 90 22 80Z" fill="#9aa3b8"/><path d="M26 74 Q34 44 60 60 Q56 80 26 74Z" fill="#7a839b"/><path d="M50 40 Q62 48 78 40" fill="none" stroke="#5be3b0" stroke-width="5"/><circle cx="67" cy="30" r="5" fill="#fff"/><circle cx="68" cy="30" r="2.500" fill="${INK}" stroke="none"/><path d="M61 23 L72 25" /><path d="M80 34 L92 38 L80 42Z" fill="#ffc63b"/><path d="M44 86 V95 M58 86 V95" stroke="#ff5d8f"/><g transform="translate(84,30) rotate(28)"><path d="M0 0 Q12 -10 26 0" fill="none" stroke-width="7" stroke="#ff5d8f"/><rect x="-5" y="-2" width="10" height="12" rx="4" fill="#ff5d8f"/><rect x="21" y="-2" width="10" height="12" rx="4" fill="#ff5d8f"/></g>`, "0 8 116 92");
/** On air: Gudrun with headphones and a microphone. */
export const dj = (w: number) => S(w, `<rect x="2" y="2" width="96" height="96" rx="22" fill="#9b7bff"/><path d="M18 100 Q14 62 40 56 Q42 24 62 26 Q82 28 80 52 Q88 74 80 100Z" fill="#9aa3b8"/><path d="M22 96 Q30 66 56 78 Q52 98 22 96Z" fill="#7a839b"/><path d="M44 58 Q58 68 78 58" fill="none" stroke="#5be3b0" stroke-width="6"/>
  <circle cx="66" cy="42" r="6.500" fill="#fff"/><circle cx="68" cy="42" r="3" fill="${INK}" stroke="none"/><path d="M79 46 L93 51 L79 56Z" fill="#ffc63b"/><path d="M40 40 Q42 14 62 14 Q76 14 80 28" fill="none" stroke-width="7"/><path d="M40 40 Q42 14 62 14 Q76 14 80 28" fill="none" stroke="#ff5d8f" stroke-width="3"/><rect x="37" y="33" width="16" height="22" rx="7" fill="#ff5d8f"/>
  <path d="M90 78 L90 100" stroke-width="5"/><rect x="82" y="62" width="16" height="20" rx="8" fill="#e9e2cf"/><path d="M84 70 H96" stroke-width="2"/><path d="M10 30 v14 M10 30 l9 -3 v14" fill="none" stroke="#fff" stroke-width="3"/><circle cx="8" cy="45" r="3" fill="#fff" stroke="none"/><circle cx="17" cy="42" r="3" fill="#fff" stroke="none"/>`);
export const printer = S(86, `<path d="M30 40 V10 H70 V40" fill="#fff"/><path d="M39 24 l3 -6 4 4 h8 l4 -4 3 6 q0 12 -11 12 q-11 0 -11 -12Z" fill="#ffc63b" stroke-width="2"/><path d="M46 28 v1 M54 28 v1" stroke-width="3"/><rect x="12" y="38" width="76" height="38" rx="7" fill="#c3a6ff"/><rect x="24" y="62" width="52" height="24" rx="3" fill="#fff"/><path d="M32 70 H68 M32 77 H58" stroke-width="2.5"/><circle cx="76" cy="50" r="4" fill="#ff4d4d"/><circle cx="64" cy="50" r="4" fill="#5be3b0"/>`);

export const phone = (w = 60) =>
  S(w, `<path d="M20 70 Q16 40 50 38 Q84 40 80 70 Z" fill="#ff5d8f"/><rect x="14" y="70" width="72" height="16" rx="6" fill="#ff5d8f"/><path d="M26 30 Q50 14 74 30" fill="none" stroke-width="6"/><rect x="18" y="22" width="16" height="14" rx="5" fill="#fff4dc"/><rect x="66" y="22" width="16" height="14" rx="5" fill="#fff4dc"/><circle cx="50" cy="58" r="8" fill="#fff"/>`);

/** Bursts of sparks at different places, one after the other. */
export const fireworks = (n: number) =>
  Array.from({ length: n }, (_, k) => {
    const color = ["#ffc63b", "#ff5d8f", "#5be3b0", "#7cc8ff", "#c3a6ff"][k % 5];
    const sparks = Array.from({ length: 14 }, (_, i) => `<b style="--a:${(i * 360) / 14}deg; --r:${60 + ((i * 37) % 50)}px; background:${i % 3 ? color : "#fff"}"></b>`).join("");
    return `<span class="burst" style="left:${(9 + k * 37) % 96}%; top:${(14 + k * 23) % 62}%; --d:${(k * 0.83) % 5}s">${sparks}</span>`;
  }).join("");

/** Snow or fireworks behind the panels, and a string of lights along the top. */
export const decoration = (season: Season) => {
  const flakes = Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 29) % 100}%; width:${5 + (i % 4) * 2}px; height:${5 + (i % 4) * 2}px; animation-duration:${9 + (i % 7) * 1.7}s; animation-delay:-${(i * 1.9) % 16}s"></i>`).join("");
  const colors = ["#ff4d4d", "#ffc63b", "#5be3b0", "#7cc8ff"];
  const lights = Array.from({ length: 26 }, (_, i) => {
    const x = 25 + i * 49.2;
    const y = 4 + Math.sin(((i % 5) / 4) * Math.PI) * 9;
    return `<circle cx="${x}" cy="${y + 6}" r="5" fill="${colors[i % 4]}" style="animation-delay:${(i % 4) * 0.4}s"/>`;
  }).join("");
  const cord = Array.from({ length: 6 }, (_, k) => `Q${148 + k * 246} 24 ${271 + k * 246} 4`).join(" ");
  const wire = `<svg width="1280" height="26" viewBox="0 0 1280 26"><path d="M0 2 ${cord}" fill="none" stroke="${INK}" stroke-width="2.500"/><g stroke="${INK}" stroke-width="2">${lights}</g></svg>`;
  const bits = Array.from({ length: 44 }, (_, i) => `<i class="bit" style="left:${(i * 23) % 100}%; background:${["#ff4d6d", "#ffc63b", "#5be3b0", "#7cc8ff", "#c3a6ff"][i % 5]}; width:${8 + (i % 3) * 3}px; height:${8 + (i % 3) * 3}px; animation-duration:${8 + (i % 7) * 1.4}s; animation-delay:-${(i * 1.7) % 15}s"></i>`).join("");
  const hearts = Array.from({ length: 22 }, (_, i) => `<b class="heart" style="left:${(i * 31) % 100}%; font-size:${16 + (i % 4) * 7}px; animation-duration:${11 + (i % 6) * 2}s; animation-delay:-${(i * 2.3) % 20}s">${["♥", "♥", "💌", "♥"][i % 4]}</b>`).join("");
  return `<div class="snow" aria-hidden="true">${{ xmas: flakes, newyear: fireworks(7), fasnacht: bits, valentine: hearts }[season]}${wire}</div>`;
};

/** Somebody in the armchair. */
export const inArmchair = (avatar: string) =>
  `<svg viewBox="0 0 120 112" xmlns="http://www.w3.org/2000/svg" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"><path d="M18 74 V34 Q18 10 42 10 H78 Q102 10 102 34 V74Z" fill="#ff8a5c"/><path d="M40 24 v34 M60 22 v36 M80 24 v34" stroke="#e06a3c" stroke-width="3.500"/>${caller(avatar, 78).replace("<svg ", '<svg x="21" y="4" ')}<path d="M26 78 H94 V100 H26Z" fill="#ff8a5c"/><path d="M8 62 Q8 52 18 52 Q28 52 28 62 V102 H8Z M92 62 Q92 52 102 52 Q112 52 112 62 V102 H92Z" fill="#ff9f78"/><path d="M16 102 v7 M104 102 v7" stroke-width="7"/></svg>`;
/** The challenge cup: a little crooked, one handle has been glued. */
export const cup = S(86, `<path d="M30 20 Q8 18 12 38 Q15 54 36 52" fill="none" stroke-width="7"/><path d="M70 20 Q92 18 88 38 Q85 54 64 52" fill="none" stroke-width="7"/><path d="M26 12 H74 Q74 58 50 62 Q26 58 26 12Z" fill="#ffc63b"/><path d="M34 20 Q34 44 44 52" fill="none" stroke="#fff3b8" stroke-width="5"/><path d="M45 61 H55 V76 H45Z" fill="#e8a818"/><path d="M30 76 H70 V90 H30Z" fill="#8a5a3c"/><path d="M50 24 L54 33 L63 34 L56 40 L58 49 L50 44 L42 49 L44 40 L37 34 L46 33Z" fill="#fff"/><path d="M80 25 l7 5 M79 31 l7 5" stroke="#fff" stroke-width="3"/>`);
/** A badge on a ribbon. won: in colour; otherwise only a shadow, and a question mark for the secret ones. */
const RIMS = { bronze: ["#e0935a", "#b8672f"], silver: ["#dfe3ee", "#9aa1b5"], gold: ["#ffd75e", "#e0a100"] };
const RIBBONS = { phone: "#ff5d8f", office: "#5be3b0", team: "#7cc8ff", secret: "#9b7bff" };
export function medal(x: { emoji: string; rim: keyof typeof RIMS; group: keyof typeof RIBBONS }, w: number, won = true, secret = false) {
  const [rim, edge] = won ? RIMS[x.rim] : ["#d8cfb8", "#bdb196"];
  const ribbon = won ? RIBBONS[x.group] : "#cfc5ab";
  const teeth = Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 31 : 35; const a = (i / 16) * Math.PI * 2; return `${(50 + Math.cos(a) * r).toFixed(1)} ${(60 + Math.sin(a) * r).toFixed(1)}`; }).join(" L");
  return S(w, `<path d="M30 2 L50 2 L58 34 L40 40Z" fill="${ribbon}"/><path d="M70 2 L50 2 L42 34 L60 40Z" fill="${ribbon}"/><path d="M50 2 L58 34 L50 37 L42 34Z" fill="${won ? "#fff" : "#e8dfc8"}" stroke-width="2.5"/>
    <path d="M${teeth}Z" fill="${rim}"/><circle cx="50" cy="60" r="24" fill="${won ? "#fff9e8" : "#efe6cf"}" stroke="${won ? INK : edge}" stroke-width="3"/>
    ${secret && !won ? `<text x="50" y="72" text-anchor="middle" font-size="34" font-weight="900" fill="${edge}" stroke="none" font-family="Lilita, sans-serif">?</text>` : `<text x="50" y="70.500" text-anchor="middle" font-size="27" stroke="none" ${won ? "" : `opacity=".28" style="filter:grayscale(1)"`}>${x.emoji}</text>`}
    ${won ? `<path d="M34 47 Q38 40 46 38" fill="none" stroke="#fff" stroke-width="4" opacity=".9"/>` : ""}`);
}
