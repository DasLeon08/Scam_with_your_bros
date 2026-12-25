/** Portraits of the callers in shared/src/callers.ts and the clients in shared/src/clients.ts. Original drawings. */
import { INK, S } from "./svg";

const dot = (x: number, y: number, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/>`;

const vesper = (w: number) =>
  S(w, `<path d="M4 100 Q8 60 26 58 L34 84 L50 92 L66 84 L74 58 Q92 60 96 100Z" fill="#2a2440"/><path d="M26 58 L22 86 L44 100 L34 80Z M74 58 L78 86 L56 100 L66 80Z" fill="#c2233f"/>
  <path d="M42 78 L50 90 L58 78" fill="#fff"/><path d="M44 88 L50 92 L56 88 L56 96 L50 92 L44 96Z" fill="#c2233f"/>
  <path d="M26 46 Q26 74 50 78 Q74 74 74 46 Q74 24 50 24 Q26 24 26 46Z" fill="#e6e0f0"/>
  <path d="M23 48 Q18 14 50 12 Q82 14 77 48 Q74 34 62 34 L50 46 L38 34 Q26 34 23 48Z" fill="${INK}"/>
  <path d="M22 50 L14 42 L24 58Z M78 50 L86 42 L76 58Z" fill="#e6e0f0"/>
  <path d="M34 48 L46 51 M66 48 L54 51" stroke-width="3.500"/><path d="M35 54 Q41 50 46 55 M54 55 Q59 50 65 54" fill="#fff"/>${dot(41, 54.5, 2.4)}${dot(60, 54.5, 2.4)}
  <path d="M40 66 Q50 70 60 66" fill="none"/><path d="M43 67 L45 73 L47 68 M53 68 L55 73 L57 67" fill="#fff" stroke-width="2"/>
  <g transform="translate(78,70)"><path d="M0 0 H16 L13 24 H3Z" fill="#ff5d4d"/><path d="M9 0 L14 -12" stroke="#5bbf6a" stroke-width="4"/></g>`);

const blechbert = (w: number) =>
  S(w, `<path d="M14 100 Q16 78 50 76 Q84 78 86 100Z" fill="#2a2440"/><path d="M38 78 L50 100 L62 78" fill="#fff"/><path d="M40 82 L50 88 L60 82 L60 94 L50 88 L40 94Z" fill="#ff5d8f"/>
  <path d="M50 20 V8" stroke-width="4"/><circle cx="50" cy="7" r="5" fill="#ffc63b"/>
  <rect x="24" y="20" width="52" height="52" rx="10" fill="#a9c4d6"/><path d="M24 34 H76" stroke-width="2" opacity=".4"/>
  <rect x="14" y="38" width="10" height="18" rx="3" fill="#7e9db3"/><rect x="76" y="38" width="10" height="18" rx="3" fill="#7e9db3"/>
  <circle cx="39" cy="44" r="9" fill="#fff"/><circle cx="61" cy="44" r="9" fill="#fff"/>${dot(41, 45, 3.6)}${dot(63, 45, 3.6)}
  <path d="M30 32 Q38 28 46 33 M54 33 Q62 28 70 32" fill="none" stroke-width="3"/>
  <path d="M38 60 Q50 68 62 60" fill="none"/><circle cx="29" cy="25" r="1.800" fill="${INK}" stroke="none"/><circle cx="71" cy="25" r="1.800" fill="${INK}" stroke="none"/><circle cx="29" cy="67" r="1.800" fill="${INK}" stroke="none"/><circle cx="71" cy="67" r="1.800" fill="${INK}" stroke="none"/>
  <path d="M80 92 Q72 66 94 56 Q98 76 82 94" fill="#fff"/><path d="M80 98 L90 66" stroke-width="2"/>`);

const buh = (w: number) =>
  S(w, `<path d="M18 92 Q14 14 50 12 Q86 14 82 92 L74 84 L66 94 L58 85 L50 95 L42 85 L34 94 L26 84Z" fill="#fff"/><path d="M27 40 V78 M73 40 V78" stroke="#c9d6ee" stroke-width="2.500"/>
  <path d="M20 56 Q6 52 8 66 Q14 72 21 68 M80 56 Q94 52 92 66 Q86 72 79 68" fill="#fff"/>
  <ellipse cx="39" cy="42" rx="6" ry="8" fill="${INK}" stroke="none"/><ellipse cx="61" cy="42" rx="6" ry="8" fill="${INK}" stroke="none"/><circle cx="41" cy="39" r="2.200" fill="#fff" stroke="none"/><circle cx="63" cy="39" r="2.200" fill="#fff" stroke="none"/>
  <path d="M31 30 L42 27 M69 30 L58 27" stroke-width="3"/>
  <circle cx="30" cy="53" r="5" fill="#ffb7cd" stroke="none"/><circle cx="70" cy="53" r="5" fill="#ffb7cd" stroke="none"/><ellipse cx="50" cy="58" rx="6" ry="7" fill="#7a1a2a"/>
  <path d="M52 14 L38 4 L38 20Z M52 14 L66 4 L66 20Z" fill="#ff8ac6"/><circle cx="52" cy="13" r="4" fill="#ff5d8f"/>
  <path d="M10 70 q4 8 0 12 q-4 6 2 12" fill="none" stroke="#8a8fa8" stroke-width="4" stroke-dasharray="6 4"/>`);

const kompass = (w: number) =>
  S(w, `<path d="M10 100 Q14 76 50 74 Q86 76 90 100Z" fill="#1f4e8c"/><path d="M34 76 L50 96 L66 76" fill="#fff"/><path d="M38 80 H62 M42 86 H58" stroke="#ff4d4d" stroke-width="3"/>
  <path d="M22 50 Q14 80 28 84 Q32 70 30 52Z M78 50 Q86 80 72 84 Q68 70 70 52Z" fill="#e0663a"/>
  <circle cx="50" cy="50" r="24" fill="#f2b896"/>
  <path d="M27 44 Q30 32 50 32 Q70 32 73 44 Q60 38 50 39 Q38 38 27 44Z" fill="#e0663a"/>
  <path d="M16 34 Q18 12 50 10 Q82 12 84 34 Q50 24 16 34Z" fill="#fff"/><path d="M22 34 Q50 24 78 34 L76 40 Q50 32 24 40Z" fill="${INK}"/>
  <circle cx="50" cy="20" r="8.500" fill="#ffc63b"/><circle cx="50" cy="20" r="5.500" fill="#fff" stroke-width="1.500"/><path d="M50 15 L52 20 L50 25 L48 20Z" fill="#ff4d4d" stroke-width="1"/>
  ${dot(41, 49)}<path d="M55 48 L65 50 L55 52" fill="none"/><path d="M36 42 Q41 39 46 42 M55 42 Q60 39 65 43" fill="none"/>
  <path d="M39 60 Q50 70 61 60Z" fill="#fff"/>
  <g transform="translate(76,58)"><path d="M2 26 Q-4 6 10 2 Q22 4 18 26Z" fill="#5be36a"/><circle cx="10" cy="10" r="2" fill="${INK}" stroke="none"/><path d="M15 10 L23 13 L15 16Z" fill="#ffc63b" stroke-width="2"/><path d="M4 16 q4 6 0 10" fill="none" stroke="#ff4d4d"/></g>`);

const yeti = (w: number) =>
  S(w, `<path d="M4 100 Q6 66 22 64 L26 70 L32 62 L40 70 L50 64 L60 70 L68 62 L74 70 L78 64 Q94 66 96 100Z" fill="#fff"/>
  <path d="M18 56 L10 50 L17 44 L10 36 L20 32 L18 20 L30 20 L34 8 L44 14 L52 5 L60 14 L70 8 L72 20 L83 21 L80 32 L90 37 L83 45 L89 52 L81 57 Q80 80 50 82 Q20 80 18 56Z" fill="#fff"/>
  <path d="M28 48 Q28 28 50 28 Q72 28 72 48 Q72 72 50 74 Q28 72 28 48Z" fill="#9fd3ea"/>
  <circle cx="40" cy="47" r="6.500" fill="#fff"/><circle cx="60" cy="47" r="6.500" fill="#fff"/>${dot(43, 48, 2.8)}${dot(63, 48, 2.8)}
  <path d="M32 38 L45 35 M68 38 L55 35" stroke-width="5" stroke="#fff"/><path d="M32 38 L45 35 M68 38 L55 35" stroke-width="2"/>
  <ellipse cx="50" cy="56" rx="4" ry="3" fill="#4d8fae"/><path d="M44 65 Q50 62 56 65" fill="none"/><circle cx="34" cy="57" r="4" fill="#ffb7cd" stroke="none"/><circle cx="66" cy="57" r="4" fill="#ffb7cd" stroke="none"/>
  <path d="M22 96 Q16 72 34 66 Q50 64 49 78 Q48 94 38 98Z" fill="#fff"/><path d="M78 96 Q84 72 66 66 Q50 64 51 78 Q52 94 62 98Z" fill="#fff"/><path d="M34 66 V74 M42 66 V74 M58 66 V74 M66 66 V74" stroke-width="2.500"/>
  <g transform="translate(66,10) rotate(24)"><rect x="0" y="0" width="22" height="6" rx="2" fill="#ff8ac6"/><path d="M3 6 V13 M7.500 6 V13 M12 6 V13 M16.500 6 V13" stroke-width="2.500"/></g>`);

/* ---------------- the big clients: the face follows the mood ---------------- */

/** Eyes and mouth for: sad, strict, happy, bored. */
const FACES: Record<string, string> = {
  sad: `<path d="M33 45 L45 40 M67 45 L55 40" stroke-width="3.500"/>${dot(41, 51, 4)}${dot(59, 51, 4)}<circle cx="42.500" cy="49.500" r="1.400" fill="#fff" stroke="none"/><circle cx="60.500" cy="49.500" r="1.400" fill="#fff" stroke="none"/><path d="M35 56 Q31 64 35 66 Q39 64 35 56Z" fill="#7cc8ff" stroke-width="1.500"/><ellipse cx="50" cy="66" rx="6" ry="5" fill="#7a1a2a"/>`,
  strict: `<path d="M33 41 L46 45 M67 41 L54 45" stroke-width="4"/>${dot(41, 51)}${dot(59, 51)}<path d="M42 66 H58" stroke-width="4"/>`,
  happy: `<path d="M33 43 Q40 37 46 42 M54 42 Q60 37 67 43" fill="none" stroke-width="3.500"/><path d="M36 51 Q41 46 46 51 M54 51 Q59 46 64 51" fill="none" stroke-width="3.500"/><path d="M38 60 Q50 76 62 60Z" fill="#7a1a2a"/><path d="M42 62 H58" stroke="#fff" stroke-width="3"/>`,
  bored: `<path d="M34 46 H47 M53 46 H66" stroke-width="4.500"/><path d="M37 51 H46 M54 51 H63" stroke-width="3"/><ellipse cx="50" cy="65" rx="6.500" ry="5" fill="#7a1a2a"/>`,
  calm: `<path d="M34 42 Q40 39 46 42 M54 42 Q60 39 66 42" fill="none"/><path d="M36 51 Q41 54 46 51 M54 51 Q59 54 64 51" fill="none"/><path d="M42 64 Q50 69 58 64" fill="none"/>`,
};

const arie = (w: number, mood = "") =>
  S(w, `<path d="M6 100 Q10 74 50 74 Q90 74 94 100Z" fill="#8c1c4e"/><path d="M26 82 Q50 98 74 82" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 8"/>
  <path d="M22 54 Q8 40 22 26 Q18 4 42 8 Q52 -4 64 8 Q86 4 80 28 Q92 42 78 54Z" fill="#5a2a6e"/>
  <circle cx="50" cy="52" r="24" fill="#f7cdb0"/><path d="M27 46 Q32 28 50 30 Q68 28 73 46 Q62 34 50 38 Q38 34 27 46Z" fill="#5a2a6e"/>
  <path d="M66 10 q10 -10 16 2 q-4 10 -14 8Z" fill="#ff5d8f"/><path d="M34 10 l4 -8 4 8 8 1 -6 6 2 8 -8 -4 -8 4 2 -8 -6 -6Z" fill="#ffc63b" stroke-width="2" transform="translate(-6,4) scale(.8)"/>
  <circle cx="33" cy="60" r="4.500" fill="#ff9ab8" stroke="none"/><circle cx="67" cy="60" r="4.500" fill="#ff9ab8" stroke="none"/><circle cx="26" cy="64" r="3.500" fill="#fff"/><circle cx="74" cy="64" r="3.500" fill="#fff"/>
  ${FACES[({ drama: "sad", probe: "strict", premiere: "happy" } as Record<string, string>)[mood] ?? "happy"]}
  <path d="M88 60 q0 -10 8 -12 M88 60 a4 3 0 1 1 -1 -2 M10 70 V54 l8 -3 V66 M10 70 a4 3 0 1 1 -1 -2 M18 66 a4 3 0 1 1 -1 -2" fill="${INK}" stroke-width="2.500"/>`);

const blubb = (w: number, mood = "") => {
  const mouth: Record<string, string> = {
    neugierig: `<circle cx="50" cy="70" r="5" fill="#0d4a3a"/>`,
    misstrauisch: `<path d="M40 72 q5 -5 10 0 q5 5 10 0" fill="none" stroke-width="3.500"/>`,
    begeistert: `<path d="M34 64 Q50 86 66 64Z" fill="#0d4a3a"/><path d="M42 74 Q50 80 58 74" fill="#ff8ac6"/>`,
  };
  const half = mood === "misstrauisch";
  const eye = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>${dot(x + (half ? -2 : 1), y + 1, r * 0.45)}${half ? `<path d="M${x - r} ${y - 2} A${r} ${r} 0 0 1 ${x + r} ${y - 2}Z" fill="#3fae86"/>` : ""}`;
  return S(w, `<path d="M12 100 Q14 84 50 82 Q86 84 88 100Z" fill="#c9d2e6"/><path d="M30 90 H44 M56 90 H70" stroke="#ff4d4d" stroke-width="4"/>
  <path d="M34 36 Q26 22 20 20 M66 36 Q74 22 80 20" fill="none" stroke-width="8"/><path d="M34 36 Q26 22 20 20 M66 36 Q74 22 80 20" fill="none" stroke="#5fd0a4" stroke-width="3.500"/>
  <path d="M22 58 Q22 32 50 32 Q78 32 78 58 Q78 84 50 86 Q22 84 22 58Z" fill="#5fd0a4"/><circle cx="32" cy="70" r="4" fill="#3fae86" stroke="none"/><circle cx="70" cy="66" r="5" fill="#3fae86" stroke="none"/><circle cx="64" cy="76" r="2.500" fill="#3fae86" stroke="none"/>
  ${eye(50, 50, 11)}${eye(20, 18, 8)}${eye(80, 18, 8)}${mouth[mood] ?? mouth.begeistert}
  <path d="M8 62 Q4 18 50 6 Q96 18 92 62 Q92 88 50 92 Q8 88 8 62Z" fill="#d6f3ff" fill-opacity=".22" stroke="#8fb9cc"/><path d="M18 46 Q22 28 34 20" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>`);
};

const regina = (w: number, mood = "") =>
  S(w, `<path d="M6 100 Q10 78 50 76 Q90 78 94 100Z" fill="#6b2d8c"/><path d="M20 86 Q28 70 36 82 Q42 70 50 82 Q58 70 64 82 Q72 70 80 86 Q50 100 20 86Z" fill="#fff"/>${[30, 44, 58, 71].map((x) => dot(x, 86, 1.6)).join("")}
  <path d="M20 54 Q10 46 18 36 Q12 22 28 22 Q34 10 50 14 Q66 10 72 22 Q88 22 82 36 Q90 46 80 54Z" fill="#f3eefa"/><circle cx="21" cy="58" r="7" fill="#f3eefa"/><circle cx="79" cy="58" r="7" fill="#f3eefa"/>
  <circle cx="50" cy="52" r="23" fill="#f9dcc4"/><path d="M28 44 Q34 32 50 33 Q66 32 72 44 Q60 37 50 39 Q40 37 28 44Z" fill="#f3eefa"/>
  <path d="M30 20 L26 -2 L38 8 L50 -8 L62 8 L74 -2 L70 20 Q50 13 30 20Z" fill="#ffc63b"/><circle cx="50" cy="8" r="3.500" fill="#ff5d8f"/><circle cx="37" cy="12" r="2.500" fill="#7cc8ff"/><circle cx="63" cy="12" r="2.500" fill="#5be3b0"/>
  <circle cx="35" cy="60" r="4" fill="#ff9ab8" stroke="none"/><circle cx="65" cy="60" r="4" fill="#ff9ab8" stroke="none"/><circle cx="62" cy="58" r="1.500" fill="${INK}" stroke="none"/>
  ${FACES[({ hoheitsvoll: "strict", gelangweilt: "bored", nostalgisch: "calm" } as Record<string, string>)[mood] ?? "bored"]}`, "0 -10 100 110");

const prudentia = (w: number, mood = "") =>
  S(w, `<path d="M8 100 Q12 78 50 76 Q88 78 92 100Z" fill="#5d6b4a"/><path d="M36 78 L50 92 L64 78" fill="#f7f1e3"/><path d="M44 88 q6 -6 12 0 q-6 6 -12 0Z" fill="#8c1c4e"/>
  <circle cx="50" cy="52" r="24" fill="#f3d7bd"/><path d="M25 50 Q22 24 50 23 Q78 24 75 50 Q70 34 50 34 Q30 34 25 50Z" fill="#b9b4c6"/><circle cx="50" cy="15" r="11" fill="#b9b4c6"/><path d="M38 6 L64 22" stroke="#c98a50" stroke-width="5"/><path d="M36 4 l-4 -3" stroke="#ffc63b" stroke-width="6"/>
  ${FACES[({ streng: "strict", vertraeumt: "calm", kichernd: "happy" } as Record<string, string>)[mood] ?? "strict"]}
  <circle cx="40" cy="51" r="8.500" fill="rgba(255,255,255,.25)" stroke-width="3"/><circle cx="60" cy="51" r="8.500" fill="rgba(255,255,255,.25)" stroke-width="3"/><path d="M48.500 51 h3 M31.500 51 Q24 58 27 74 M68.500 51 Q76 58 73 74" fill="none" stroke-width="2.500"/>
  ${mood === "kichernd" ? `<path d="M66 100 V80 l22 -5 V97Z" fill="#ff5d8f"/><path d="M71 86 l12 -3 M71 91 l9 -2" stroke="#fff" stroke-width="2.500"/>` : `<path d="M50 74 V66 q0 -5 4 -5 q4 0 4 5 V78 Q58 90 50 92Z" fill="#f3d7bd" stroke-width="3"/>`}`);

const ulf = (w: number, mood = "") =>
  S(w, `<path d="M-4 100 Q0 66 50 64 Q100 66 104 100Z" fill="#8a9bb0"/><path d="M4 84 L18 68 L28 82 L40 70 L50 84 L62 70 L72 82 L84 68 L98 84" fill="none" stroke="#fff" stroke-width="4"/>
  <path d="M18 60 Q12 18 50 14 Q88 18 82 60 Q80 82 50 84 Q20 82 18 60Z" fill="#e8b893"/>
  <path d="M18 58 Q16 92 50 98 Q84 92 82 58 Q74 70 62 66 Q50 60 38 66 Q26 70 18 58Z" fill="#6f8f4a"/><path d="M30 80 l4 8 4 -8Z M62 82 l4 8 4 -8Z M46 86 l4 9 4 -9Z" fill="#3f6b35" stroke-width="2"/>
  <path d="M20 40 Q16 12 34 12 Q40 0 52 6 Q70 0 74 14 Q88 20 80 42 Q74 26 50 26 Q28 26 20 40Z" fill="#6f8f4a"/><path d="M40 8 l5 -10 5 10Z M60 8 l4 -8 4 9Z" fill="#3f6b35" stroke-width="2.500"/><path d="M28 16 v-9 m-3 3 h6" stroke="#8a5a3c" stroke-width="3"/>
  <ellipse cx="50" cy="56" rx="8" ry="6" fill="#dc9f78"/>${FACES[({ brummig: "strict", sanft: "sad", verspielt: "happy" } as Record<string, string>)[mood] ?? "happy"].replace(/cy="6[56]"/g, 'cy="70"')}
  <g transform="translate(82 30)"><path d="M-10 6 q10 -10 20 0 q4 6 -4 7 h-12 q-8 -1 -4 -7Z" fill="#fff" stroke-width="2.500"/></g>`, "-6 -8 112 108");

/** The festive guests, and the scambaiters with and without their disguise. */
const konfetti = (w: number) =>
  S(w, `<path d="M4 92 Q50 82 96 92 V100 H4Z" fill="#c9a37a"/><path d="M0 0 H100 V20 Q50 30 0 20Z" fill="#7a5ab8"/><path d="M10 24 V34 M90 24 V34" stroke-width="6"/>
  <circle cx="50" cy="58" r="29" fill="#ff4d6d"/><path d="M30 42 Q38 34 48 33" fill="none" stroke="#fff" stroke-width="4"/>
  <ellipse cx="40" cy="54" rx="6" ry="8" fill="#fff"/><ellipse cx="60" cy="54" rx="6" ry="8" fill="#fff"/>${dot(41, 56, 3.2)}${dot(61, 56, 3.2)}
  <path d="M38 68 Q50 80 62 68Z" fill="#8c1c2e"/><circle cx="31" cy="66" r="4" fill="#ff9ab0" stroke="none"/><circle cx="69" cy="66" r="4" fill="#ff9ab0" stroke="none"/>
  <circle cx="12" cy="80" r="6" fill="#ffc63b"/><circle cx="88" cy="74" r="6" fill="#5be3b0"/><circle cx="82" cy="88" r="5" fill="#7cc8ff"/><path d="M18 90 q6 -10 12 0 q-6 8 -12 0Z" fill="#d9a066"/>`);

const amor = (w: number) =>
  S(w, `<path d="M20 78 Q-4 70 4 50 Q16 54 28 70Z M80 78 Q104 70 96 50 Q84 54 72 70Z" fill="#fff"/><path d="M10 58 Q18 62 24 72 M90 58 Q82 62 76 72" fill="none" stroke-width="2"/>
  <path d="M20 100 Q22 78 50 76 Q78 78 80 100Z" fill="#ffd9c0"/><path d="M34 78 L66 100 H50 L28 82Z" fill="#ff5d8f"/>
  <circle cx="50" cy="48" r="25" fill="#ffd9c0"/>
  <path d="M25 46 Q18 34 28 28 Q30 16 42 20 Q50 10 60 19 Q72 16 74 28 Q82 34 75 46 Q70 34 60 34 Q50 28 40 34 Q30 34 25 46Z" fill="#ffd76a"/>
  <path d="M32 50 q8 -5 14 1 M54 51 q6 -6 14 -1" fill="none" stroke-width="3.500"/><path d="M36 54 h8 M57 54 h8" stroke-width="2"/>
  <path d="M41 62 Q50 70 59 62" fill="none"/><circle cx="32" cy="59" r="4.500" fill="#ff8a9b" stroke="none"/><circle cx="68" cy="59" r="4.500" fill="#ff8a9b" stroke="none"/>
  <g transform="translate(76,76)"><path d="M2 -14 Q22 2 4 22" fill="none" stroke="#a5673f" stroke-width="5"/><path d="M2 -14 L4 22" stroke-width="1.500"/><path d="M-12 6 H16" stroke-width="3"/><path d="M14 6 q0 -6 6 -5 q5 1 3 6 q-2 4 -8 6 q-4 -4 -1 -7Z" fill="#ff4d6d" stroke-width="2"/></g>`);

const bargeld = (w: number, reveal = "") =>
  S(w, `<path d="M8 100 Q12 74 50 72 Q88 74 92 100Z" fill="${reveal ? "#8c7a5a" : "#5b2d8c"}"/><path d="M38 74 L50 96 L62 74" fill="#fff"/>
  ${reveal ? `<path d="M46 80 h8 l3 18 h-14Z" fill="#2f6fb0"/>` : `<path d="M40 80 L50 86 L60 80 L60 92 L50 86 L40 92Z" fill="#ffc63b"/><path d="M20 84 q10 10 18 -6 M80 84 q-10 10 -18 -6" fill="none" stroke="#ffc63b" stroke-width="4"/>`}
  <circle cx="50" cy="48" r="24" fill="#f3c9a4"/>
  ${reveal
    ? `<path d="M20 34 Q50 24 80 34 L74 26 Q72 8 50 8 Q28 8 26 26Z" fill="#6e5f45"/><rect x="26" y="24" width="48" height="6" fill="#3a3226"/><rect x="28" y="42" width="44" height="12" rx="4" fill="#111"/><path d="M50 44 V52" stroke="#555"/><path d="M38 62 Q50 72 62 62" fill="#fff"/>`
    : `<rect x="32" y="-4" width="36" height="30" rx="3" fill="#2a2440"/><rect x="32" y="16" width="36" height="7" fill="#ffc63b"/><path d="M20 27 Q50 19 80 27" fill="none" stroke-width="7"/>
       ${dot(40, 48, 2.8)}<circle cx="61" cy="48" r="9" fill="#fff" fill-opacity=".5" stroke="#ffc63b" stroke-width="3"/>${dot(61, 48, 2.8)}<path d="M69 53 Q74 66 70 78" fill="none" stroke="#ffc63b" stroke-width="2"/>
       <path d="M34 60 Q42 54 50 59 Q58 54 66 60 Q74 58 74 52 M34 60 Q26 58 26 52" fill="none" stroke="#8a8a96" stroke-width="5"/><path d="M42 66 Q50 71 58 66" fill="none"/>`}
  <g transform="translate(74,74)"><path d="M2 8 Q-4 24 12 24 Q28 24 22 8Z" fill="#c99b5a"/><path d="M4 8 Q12 2 20 8" fill="#c99b5a"/><circle cx="12" cy="15" r="4.500" fill="#ffc63b" stroke-width="2"/></g>`, "0 -8 100 108");

const warteschleife = (w: number, reveal = "") =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="${reveal ? "#3a3a4c" : "#2fb4e8"}"/><path d="M40 74 L50 88 L60 74" fill="#fff"/>
  <circle cx="50" cy="48" r="24" fill="#f7d0b0"/>
  ${reveal
    ? `<path d="M22 36 Q24 12 50 12 Q76 12 78 36 L90 40 L10 40Z" fill="#5a4a7a"/><path d="M24 33 H76" stroke="#ffc63b" stroke-width="5"/><rect x="29" y="45" width="42" height="11" rx="4" fill="#111"/><path d="M40 64 Q50 71 62 61" fill="none"/>`
    : `<path d="M24 54 Q14 16 50 16 Q86 16 76 54 L82 66 Q74 68 72 54 Q70 34 50 34 Q30 34 28 54 Q26 68 18 66Z" fill="#c2233f"/>
       <path d="M36 48 q5 -5 9 0 M55 48 q5 -5 9 0" fill="none" stroke-width="3.500"/><circle cx="50" cy="63" r="4" fill="#8c1c2e"/>
       <path d="M22 48 Q20 16 50 14 Q80 16 78 48" fill="none" stroke-width="4"/><rect x="16" y="42" width="11" height="16" rx="5" fill="#ffc63b"/><path d="M22 58 Q26 70 40 66" fill="none"/>${dot(41, 65.5, 3)}`}
  <g fill="#ffc63b" stroke-width="2.500"><path d="M84 34 V16 L96 13 V30" fill="none"/><circle cx="81" cy="35" r="4"/><circle cx="93" cy="31" r="4"/></g><g fill="#5be3b0" stroke-width="2.500"><path d="M12 30 V14" fill="none"/><circle cx="9" cy="31" r="4"/></g>`);

const neuling = (w: number, reveal = "") =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="${reveal ? "#4a6a3a" : "#5be3b0"}"/><path d="M42 74 L50 84 L58 74" fill="#fff"/>
  <circle cx="50" cy="48" r="24" fill="#ffd9b0"/>
  ${reveal
    ? `<path d="M22 36 Q24 14 50 14 Q76 14 78 36 L88 40 H12Z" fill="#4a6a3a"/><path d="M24 34 H76" stroke="#c8f06a" stroke-width="5"/><rect x="29" y="44" width="42" height="11" rx="4" fill="#111"/><path d="M38 62 Q50 72 62 62" fill="#fff"/>
       <g transform="translate(68,70) rotate(24)"><rect x="0" y="0" width="13" height="28" rx="6.500" fill="#5bbf4a"/><path d="M4 7 v2 M9 13 v2 M4 19 v2" stroke-width="2"/></g>`
    : `<path d="M26 44 Q24 18 50 18 Q76 18 74 44 Q68 30 58 32 L54 24 L48 32 Q34 28 26 44Z" fill="#8a5a34"/><path d="M50 18 q-2 -9 5 -11" fill="none" stroke="#8a5a34" stroke-width="4"/>
       <circle cx="40" cy="49" r="5.500" fill="#fff"/><circle cx="60" cy="49" r="5.500" fill="#fff"/>${dot(41, 50, 2.6)}${dot(61, 50, 2.6)}<path d="M39 61 Q50 72 61 61Z" fill="#fff"/>
       <path d="M74 36 L90 22" stroke-width="7"/><path d="M74 36 L90 22" stroke="#ffc63b" stroke-width="3.500"/>
       <g transform="translate(60,78)"><rect x="0" y="0" width="28" height="18" rx="2" fill="#fff"/><text x="14" y="13" font-size="11" font-family="Lilita" text-anchor="middle" stroke="none" fill="${INK}">BODO</text></g>`}`);

/** Two on one line: each head on its own, and both together. */
const hildeHead = `<circle cx="50" cy="48" r="24" fill="#f7d4ba"/><path d="M24 46 Q20 16 50 15 Q80 16 76 46 Q70 30 50 32 Q30 30 24 46Z" fill="#b9b4c9"/><circle cx="30" cy="24" r="8" fill="#b9b4c9"/><circle cx="50" cy="17" r="9" fill="#b9b4c9"/><circle cx="70" cy="24" r="8" fill="#b9b4c9"/>
  <path d="M30 44 L46 47 M70 44 L54 47" stroke-width="3"/><circle cx="40" cy="51" r="7.500" fill="#fff" fill-opacity=".6"/><circle cx="60" cy="51" r="7.500" fill="#fff" fill-opacity=".6"/><path d="M47.500 51 H52.500" stroke-width="2.500"/>${dot(40, 52, 2.4)}${dot(60, 52, 2.4)}<path d="M41 65 Q50 61 59 65" fill="none"/>`;
const horstHead = `<circle cx="50" cy="48" r="25" fill="#f3c19a"/><path d="M26 40 Q24 34 30 32 M74 40 Q76 34 70 32" fill="none" stroke="#8a8a96" stroke-width="6"/><path d="M34 46 q6 -5 11 0 M55 46 q6 -5 11 0" fill="none" stroke-width="3.500"/>
  <ellipse cx="50" cy="55" rx="7" ry="5.500" fill="#ff9a86"/><path d="M34 62 Q42 56 50 61 Q58 56 66 62 Q58 68 50 64 Q42 68 34 62Z" fill="#8a8a96"/><path d="M40 68 Q50 78 60 68Z" fill="#8c1c2e"/>`;
const hilde = (w: number) => S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="#6b8fd6"/><path d="M38 77 L50 86 L62 77" fill="#fff"/>${hildeHead}`);
const horst = (w: number) => S(w, `<path d="M10 100 Q14 76 50 74 Q86 76 90 100Z" fill="#d94f4f"/><path d="M28 80 V100 M46 78 V100 M64 79 V100 M80 84 V100" stroke="#fff" stroke-width="3"/>${horstHead}`);
const streithahn = (w: number) =>
  S(w, `<g transform="translate(-6,14) scale(.68)"><path d="M12 124 V100 Q16 76 50 74 Q84 76 88 100 V124Z" fill="#6b8fd6"/>${hildeHead}</g><g transform="translate(40,12) scale(.7)"><path d="M10 126 V100 Q14 76 50 74 Q86 76 90 100 V126Z" fill="#d94f4f"/><path d="M28 80 V126 M46 78 V126 M64 79 V126 M80 84 V126" stroke="#fff" stroke-width="3"/>${horstHead}</g><path d="M46 14 l5 -9 -1 7 6 -1 -7 10 1 -7Z" fill="#ffc63b" stroke-width="2"/>`);
const dragonHead = (skin: string, belly: string, angry: boolean) =>
  `<path d="M30 30 Q22 12 30 4 Q36 14 42 22 M70 30 Q78 12 70 4 Q64 14 58 22" fill="#fff4dc"/><path d="M22 48 Q20 20 50 20 Q80 20 78 48 Q82 62 72 70 Q62 80 50 80 Q38 80 28 70 Q18 62 22 48Z" fill="${skin}"/><path d="M44 20 L50 8 L56 20" fill="${belly}"/><path d="M30 60 Q50 50 70 60 Q72 76 50 78 Q28 76 30 60Z" fill="${belly}"/>${dot(43, 62, 2.2)}${dot(57, 62, 2.2)}
  <ellipse cx="38" cy="43" rx="7.500" ry="8.500" fill="#fff"/><ellipse cx="62" cy="43" rx="7.500" ry="8.500" fill="#fff"/><ellipse cx="39" cy="45" rx="2.200" ry="5" fill="${INK}" stroke="none"/><ellipse cx="61" cy="45" rx="2.200" ry="5" fill="${INK}" stroke="none"/>
  ${angry ? `<path d="M28 33 L46 39 M72 33 L54 39" stroke-width="4.500"/><path d="M38 70 H62" fill="none"/><path d="M42 70 l3 6 3 -6 M52 70 l3 6 3 -6" fill="#fff" stroke-width="2"/>` : `<path d="M29 36 Q37 29 45 33 M71 36 Q63 29 55 33" fill="none" stroke-width="3"/><path d="M43 71 Q50 67 57 71" fill="none"/>`}`;
const funk = (w: number) => S(w, `<path d="M34 100 Q32 80 40 74 H60 Q68 80 66 100Z" fill="#5bc9a0"/>${dragonHead("#5bc9a0", "#d6f5e6", false)}`);
const flamm = (w: number) => S(w, `<path d="M34 100 Q32 80 40 74 H60 Q68 80 66 100Z" fill="#ff7a4d"/>${dragonHead("#ff7a4d", "#ffe0b8", true)}<path d="M84 64 Q94 56 90 46 Q100 56 96 68 Q92 76 84 72Z" fill="#ffc63b"/>`);
const drache = (w: number) =>
  S(w, `<path d="M14 100 Q10 84 28 78 L36 64 M86 100 Q90 84 72 78 L64 64" fill="none"/><path d="M8 100 Q10 74 34 72 Q50 84 66 72 Q90 74 92 100Z" fill="#8fb37a"/><path d="M34 100 Q36 84 50 84 Q64 84 66 100Z" fill="#fff4dc"/>
  <path d="M22 78 Q16 60 26 48 L40 52 Q36 66 42 80Z" fill="#5bc9a0"/><path d="M78 78 Q84 60 74 48 L60 52 Q64 66 58 80Z" fill="#ff7a4d"/>
  <g transform="translate(-4,6) scale(.56)">${dragonHead("#5bc9a0", "#d6f5e6", false)}</g><g transform="translate(48,2) scale(.56)">${dragonHead("#ff7a4d", "#ffe0b8", true)}</g>`);

/** Mrs Knickknack: half of her flea market sits on her hat. */
const krims = (w: number) =>
  S(w, `<path d="M8 100 Q12 74 50 72 Q88 74 92 100Z" fill="#9b7bff"/><path d="M34 74 Q50 92 66 74" fill="none" stroke="#ffc63b" stroke-width="4"/><circle cx="50" cy="86" r="5" fill="#ff5d8f"/>
  <path d="M26 50 Q20 74 30 78 M74 50 Q80 74 70 78" fill="none" stroke="#d9603b" stroke-width="9"/><circle cx="50" cy="52" r="24" fill="#f3c19a"/><circle cx="40" cy="51" r="8.500" fill="#d6f5ff" fill-opacity=".8"/><path d="M48.500 51 H53"/>${dot(40, 52, 2.6)}${dot(60, 52, 2.6)}<path d="M54 44 Q60 40 66 45" fill="none" stroke-width="3"/>
  <path d="M40 64 Q50 72 60 64" fill="none"/><circle cx="33" cy="61" r="4" fill="#ff9a86" stroke="none"/><circle cx="67" cy="61" r="4" fill="#ff9a86" stroke="none"/>
  <ellipse cx="50" cy="32" rx="38" ry="8" fill="#5be3b0"/><path d="M28 31 Q30 14 50 14 Q70 14 72 31Z" fill="#5be3b0"/><path d="M29 28 H71" stroke="#ff5d8f" stroke-width="5"/>
  <path d="M34 16 L34 4 L44 6 L42 15Z" fill="#ffc63b" stroke-width="2.500"/><path d="M50 13 V4 M46 5 H54" stroke-width="3"/><circle cx="62" cy="11" r="6" fill="#ff7a4d" stroke-width="2.500"/><path d="M62 5 q4 -5 7 -2" fill="none" stroke-width="2.500"/>`);

/** The callers with a rule of their own. */
const minka = (w: number) =>
  S(w, `<path d="M20 100 Q20 74 50 72 Q80 74 80 100Z" fill="#ff9a4d"/><path d="M38 78 Q50 90 62 78 V100 H38Z" fill="#fff4dc" stroke="none"/><path d="M82 96 Q98 88 90 70 Q86 64 82 70" fill="none" stroke="#1d1630" stroke-width="9"/><path d="M82 96 Q98 88 90 70 Q86 64 82 70" fill="none" stroke="#ff9a4d" stroke-width="4.500"/>
  <path d="M24 44 L20 12 L42 26 Q50 24 58 26 L80 12 L76 44 Q82 62 70 70 Q50 82 30 70 Q18 62 24 44Z" fill="#ff9a4d"/><path d="M26 34 L25 20 L36 28Z M74 34 L75 20 L64 28Z" fill="#ffb8a8" stroke-width="2"/><path d="M50 26 V36 M42 27 L44 35 M58 27 L56 35" stroke="#c9601c" stroke-width="3.500"/>
  <ellipse cx="38" cy="50" rx="7" ry="8" fill="#d8f56b"/><ellipse cx="62" cy="50" rx="7" ry="8" fill="#d8f56b"/><ellipse cx="38" cy="50" rx="2.200" ry="6.500" fill="${INK}" stroke="none"/><ellipse cx="62" cy="50" rx="2.200" ry="6.500" fill="${INK}" stroke="none"/><path d="M30 43 L45 45 M70 43 L55 45" stroke-width="3"/>
  <path d="M46 60 H54 L50 64Z" fill="#ff5d8f" stroke-width="2"/><path d="M50 64 Q46 70 41 67 M50 64 Q54 70 59 67" fill="none" stroke-width="2.500"/><path d="M28 60 L12 57 M28 65 L13 68 M72 60 L88 57 M72 65 L87 68" stroke-width="2"/>`);
const ottokar = (w: number) =>
  S(w, `<path d="M10 100 Q14 76 50 74 Q86 76 90 100Z" fill="#4b3f6b"/><path d="M38 76 L50 90 L62 76" fill="#fff"/><path d="M43 82 L50 86 L57 82 L55 91 L50 87 L45 91Z" fill="#c2352b" stroke-width="2"/>
  <circle cx="50" cy="54" r="23" fill="#f7d4ba"/><path d="M28 30 L31 4 H69 L72 30Z" fill="#2f2a45"/><path d="M29.500 22 H70.500 L71.500 30 H28.500Z" fill="#c2352b" stroke-width="2"/><path d="M18 31 Q50 39 82 31" fill="none" stroke-width="7"/>
  <circle cx="60" cy="50" r="9" fill="#d6f5ff" fill-opacity=".7"/><path d="M68 54 Q74 66 70 80" fill="none" stroke-width="2"/>${dot(40, 51, 2.8)}${dot(60, 51, 2.8)}<path d="M33 43 Q40 39 46 43" fill="none" stroke-width="3"/>
  <path d="M50 62 Q40 58 32 64 Q24 70 20 60 Q22 78 38 72 Q46 70 50 66 Q54 70 62 72 Q78 78 80 60 Q76 70 68 64 Q60 58 50 62Z" fill="#8a5a34" stroke-width="2.500"/><path d="M45 74 Q50 77 55 74" fill="none"/>
  <path d="M8 62 L20 56 L20 72Z" fill="#c98a2b" stroke-width="2.500"/><path d="M8 62 V100" stroke-width="4"/>`);
const navina = (w: number) =>
  S(w, `<path d="M42 78 L38 94 H62 L58 78Z" fill="#8a8a96"/><ellipse cx="50" cy="95" rx="22" ry="5" fill="#4a4a58"/><rect x="12" y="16" width="76" height="62" rx="12" fill="#2f2a45"/><rect x="19" y="23" width="62" height="48" rx="6" fill="#bfe8c8"/>
  <path d="M19 58 Q36 44 50 56 Q66 68 81 50" fill="none" stroke="#fff" stroke-width="8"/><path d="M19 58 Q36 44 50 56 Q66 68 81 50" fill="none" stroke="#ff5d8f" stroke-width="3" stroke-dasharray="5 4"/><path d="M62 23 V71" stroke="#fff" stroke-width="5"/>
  <ellipse cx="37" cy="42" rx="6" ry="7" fill="#fff"/><ellipse cx="63" cy="42" rx="6" ry="7" fill="#fff"/>${dot(39, 44, 2.8)}${dot(61, 44, 2.8)}<path d="M29 33 L44 38 M71 33 L56 38" stroke-width="4"/><path d="M41 63 Q50 55 59 63" fill="none" stroke-width="3.500"/>
  <path d="M74 8 a7 7 0 1 1 0.100 0Z M74 22 L70 14 H78Z" fill="#ff4d4d" stroke-width="2"/><circle cx="80" cy="74" r="2" fill="#5be3b0" stroke="none"/>`);

/** One horse, two people. The front looks out of the mouth, the back looks out of … the back. */
const horseFront = `<path d="M30 100 Q24 70 34 44 Q36 20 58 18 Q74 18 84 38 Q96 50 94 62 Q92 74 76 72 L66 70 Q62 84 72 100Z" fill="#b5774a"/><path d="M38 20 L34 4 L48 16Z M54 16 L58 2 L64 18Z" fill="#b5774a"/><path d="M36 26 Q22 34 24 52 Q14 60 20 76 Q14 86 22 100 H32 Q26 70 36 44Z" fill="#5b2f12"/><path d="M44 14 Q38 24 48 32 Q42 38 50 42 L58 20Z" fill="#5b2f12"/>
  <ellipse cx="66" cy="38" rx="6" ry="7" fill="#fff"/>${dot(68, 39, 3)}<path d="M60 28 Q67 25 73 30" fill="none"/><circle cx="87" cy="54" r="2.500" fill="${INK}" stroke="none"/>
  <path d="M46 52 Q44 40 56 42 Q72 46 80 60 Q74 74 60 74 Q48 70 46 52Z" fill="#3a1a10"/><circle cx="60" cy="59" r="12" fill="#f7d4ba"/><path d="M49 55 Q52 46 62 47 Q70 49 71 55 Q60 50 49 55Z" fill="#ffd23b" stroke-width="2"/>${dot(56, 59, 1.9)}${dot(65, 59, 1.9)}<path d="M54 65 Q60 69 67 64" fill="none" stroke-width="2.500"/><path d="M57 63 q3 -2 6 0" fill="none" stroke-width="2"/>`;
const horseBack = `<path d="M18 100 V62 Q18 26 52 26 Q84 26 84 60 V100 H62 V84 H42 V100Z" fill="#b5774a"/><path d="M52 28 Q64 8 78 14 Q92 24 86 52 Q82 66 88 78 Q74 74 74 56 Q74 34 60 34Z" fill="#5b2f12"/><path d="M50 30 V84" stroke-width="2.500" stroke-dasharray="5 4"/>
  <ellipse cx="44" cy="62" rx="15" ry="16" fill="#3a1a10"/><circle cx="44" cy="63" r="12.500" fill="#f29a86"/><path d="M33 57 Q36 49 45 50 Q54 50 55 57 Q50 54 44 56 Q38 54 33 57Z" fill="#6b4a2a" stroke-width="2"/>${dot(39, 62, 1.9)}${dot(49, 62, 1.9)}<path d="M39 71 Q44 67 50 71" fill="none" stroke-width="2.500"/><path d="M56 52 q-4 6 0 8 q4 -2 0 -8Z M30 62 q-3.500 5 0 7 q3.500 -2 0 -7Z" fill="#7cc8ff" stroke-width="1.800"/>`;
const karl = (w: number) => S(w, horseFront);
const kalle = (w: number) => S(w, horseBack);
const pferd = (w: number) => S(w, `<g transform="translate(55,33) scale(-.67,.67)">${horseBack}</g><g transform="translate(23,8) scale(.8,.92)">${horseFront}</g>`);
/** The king and his jester. */
const kingHead = `<path d="M26 50 Q24 92 50 96 Q76 92 74 50Z" fill="#fff"/><circle cx="50" cy="48" r="23" fill="#f7d4ba"/><path d="M29 54 Q30 78 50 82 Q70 78 71 54 Q62 62 50 60 Q38 62 29 54Z" fill="#fff"/><path d="M36 60 Q43 54 50 60 Q57 54 64 60 Q57 66 50 63 Q43 66 36 60Z" fill="#fff"/>
  <path d="M26 32 L22 8 L36 20 L50 3 L64 20 L78 8 L74 32 Q50 24 26 32Z" fill="#ffc63b"/><circle cx="50" cy="20" r="4" fill="#ff5d8f" stroke-width="2"/><circle cx="33" cy="25" r="2.500" fill="#7cc8ff" stroke-width="1.800"/><circle cx="67" cy="25" r="2.500" fill="#5be3b0" stroke-width="1.800"/>${dot(41, 47, 2.6)}${dot(59, 47, 2.6)}<path d="M33 40 L45 43 M67 40 L55 43" stroke-width="3"/><path d="M46 69 Q50 72 54 69" fill="none"/>`;
const jesterHead = `<circle cx="50" cy="52" r="23" fill="#fbe3cf"/><path d="M27 46 Q14 34 8 16 Q30 10 40 28 Q44 6 56 4 Q66 10 60 30 Q72 12 92 20 Q86 38 73 46 Q50 34 27 46Z" fill="#ff5d8f"/><path d="M40 28 Q44 6 56 4 Q66 10 60 30 L56 38 Q50 37 44 38Z" fill="#ffc63b"/><path d="M60 30 Q72 12 92 20 Q86 38 73 46 Q65 41 56 38Z" fill="#5b8bd6"/>
  <circle cx="8" cy="17" r="4.500" fill="#ffe27a" stroke-width="2"/><circle cx="57" cy="4" r="4.500" fill="#ffe27a" stroke-width="2"/><circle cx="92" cy="21" r="4.500" fill="#ffe27a" stroke-width="2"/><path d="M41 46 l3.500 6 -3.500 6 -3.500 -6Z" fill="#5b8bd6" stroke-width="1.800"/>${dot(41, 52, 2.4)}<ellipse cx="60" cy="52" rx="4" ry="4.500" fill="#fff" stroke-width="2"/>${dot(60, 52, 2.2)}<path d="M37 62 Q50 78 64 61 Q50 67 37 62Z" fill="#8c1c2e"/><circle cx="50" cy="57" r="3.500" fill="#ff7a7a" stroke-width="2"/>`;
const kunibert = (w: number) => S(w, `<path d="M8 100 Q12 74 50 72 Q88 74 92 100Z" fill="#8c2f5e"/><path d="M22 84 Q50 66 78 84 L74 98 Q50 82 26 98Z" fill="#fff"/><path d="M34 86 v5 M50 82 v5 M66 86 v5" stroke-width="3"/>${kingHead}`);
const hops = (w: number) => S(w, `<path d="M12 100 Q16 78 50 76 V100Z" fill="#ff5d8f"/><path d="M88 100 Q84 78 50 76 V100Z" fill="#5b8bd6"/><path d="M28 80 L36 92 L44 80 L52 92 L60 80 L68 92 L74 80" fill="none" stroke="#ffe27a" stroke-width="5"/>${jesterHead}`);
const krone = (w: number) => S(w, `<g transform="translate(-6,12) scale(.7)"><path d="M8 126 V100 Q12 74 50 72 Q88 74 92 100 V126Z" fill="#8c2f5e"/>${kingHead}</g><g transform="translate(41,24) scale(.6)"><path d="M12 136 V100 Q16 78 50 76 V136Z" fill="#ff5d8f"/><path d="M88 136 V100 Q84 78 50 76 V136Z" fill="#5b8bd6"/>${jesterHead}</g>`);
/** A mother and a teenager. */
const mumHead = `<path d="M22 60 Q16 18 50 16 Q84 18 78 60 Q80 72 72 74 Q74 50 66 40 Q50 46 34 40 Q26 50 28 74 Q20 72 22 60Z" fill="#a5552f"/><circle cx="50" cy="12" r="10" fill="#a5552f"/><circle cx="50" cy="51" r="22" fill="#f7d4ba"/><path d="M28 46 Q34 26 50 28 Q66 26 72 46 Q62 34 50 37 Q38 34 28 46Z" fill="#a5552f"/>${dot(42, 51, 2.5)}${dot(58, 51, 2.5)}<path d="M36 43 Q42 39 46 43 M64 43 Q58 39 54 43" fill="none" stroke-width="2.500"/><path d="M41 61 Q50 69 59 61" fill="none"/><circle cx="35" cy="58" r="3.500" fill="#ff9db8" stroke="none"/><circle cx="65" cy="58" r="3.500" fill="#ff9db8" stroke="none"/><circle cx="28" cy="60" r="2.500" fill="#ffc63b" stroke-width="1.800"/><circle cx="72" cy="60" r="2.500" fill="#ffc63b" stroke-width="1.800"/>`;
const teenHead = `<path d="M20 58 Q14 20 50 18 Q86 20 80 58 Q84 80 70 82 H30 Q16 80 20 58Z" fill="#3b3a55"/><circle cx="50" cy="52" r="21" fill="#f3c9a4"/><path d="M27 52 Q24 26 48 24 Q74 24 74 44 Q72 50 70 56 Q66 46 60 44 Q56 54 46 50 Q42 56 34 52 Q30 54 27 52Z" fill="#2a2320"/>${dot(58, 54, 2.4)}<path d="M53 48 H64" stroke-width="3"/><path d="M44 66 Q51 63 58 66" fill="none"/><path d="M22 50 Q20 14 50 13 Q80 14 78 50" fill="none" stroke-width="5"/><rect x="15" y="46" width="11" height="18" rx="5" fill="#5be3b0"/><rect x="74" y="46" width="11" height="18" rx="5" fill="#5be3b0"/><circle cx="64" cy="62" r="1.300" fill="#ff7a7a" stroke="none"/><circle cx="60" cy="59" r="1" fill="#ff7a7a" stroke="none"/>`;
const moni = (w: number) => S(w, `<path d="M12 100 Q16 77 50 75 Q84 77 88 100Z" fill="#5bc9a0"/><path d="M40 76 L50 88 L60 76" fill="#fff"/><path d="M50 88 V100" stroke-width="2"/>${mumHead}`);
const pit = (w: number) => S(w, `<path d="M8 100 Q12 74 50 73 Q88 74 92 100Z" fill="#4a4870"/><path d="M42 84 V96 M58 84 V96" stroke="#fff" stroke-width="2.500"/>${teenHead}`);
const wlan = (w: number) => S(w, `<g transform="translate(-6,14) scale(.68)"><path d="M12 124 V100 Q16 77 50 75 Q84 77 88 100 V124Z" fill="#5bc9a0"/>${mumHead}</g><g transform="translate(40,16) scale(.68)"><path d="M8 124 V100 Q12 74 50 73 Q88 74 92 100 V124Z" fill="#4a4870"/>${teenHead}</g><path d="M42 13 Q50 5 58 13 M45.500 17 Q50 12.500 54.500 17" fill="none" stroke-width="2.500"/>${dot(50, 21, 1.8)}`);
/** Contrary Clarence hangs into the picture upside down, and is happy about it (or not). */
const gerd = (w: number) =>
  S(w, `<g transform="rotate(180 50 50)"><path d="M10 100 Q14 76 50 74 Q86 76 90 100Z" fill="#ff8a3b"/><path d="M40 75 L50 88 L60 75" fill="#fff"/><path d="M46 86 L54 86 L56 100 H44Z" fill="#3aa6c9" stroke-width="2"/>
  <circle cx="50" cy="50" r="25" fill="#f2cfae"/><path d="M25 48 Q22 22 50 21 Q78 22 75 48 Q70 34 58 36 Q50 28 40 36 Q30 34 25 48Z" fill="#8a4a2a"/><path d="M41 22 Q38 10 46 12 M50 21 Q50 7 57 11 M60 23 Q66 12 70 18" fill="none" stroke-width="3"/>
  <circle cx="41" cy="51" r="5" fill="#fff"/><circle cx="61" cy="51" r="5" fill="#fff"/>${dot(42, 50, 2.4)}${dot(60, 50, 2.4)}<path d="M35 42 L46 45 M67 42 L56 45" stroke-width="3"/><path d="M50 53 L46 60 H52" fill="none" stroke-width="2.500"/><path d="M40 68 Q51 60 62 68" fill="none" stroke-width="3"/><circle cx="33" cy="59" r="3.500" fill="#ff9db8" stroke="none"/><circle cx="68" cy="59" r="3.500" fill="#ff9db8" stroke="none"/></g>
  <path d="M6 6 H94" stroke-width="7"/><path d="M24 6 V1 M76 6 V1" stroke-width="5"/>`);
/** The fortune teller: a star on the hat, glasses on top of it (she is looking for them), and a snow globe. */
const murmel = (w: number) =>
  S(w, `<path d="M8 100 Q14 74 50 73 Q86 74 92 100Z" fill="#6a4bb0"/><path d="M20 92 l3 -5 3 5 -5 -3 h5Z M72 88 l3 -5 3 5 -5 -3 h5Z" fill="#ffe27a" stroke="#ffe27a" stroke-width="2"/>
  <path d="M27 48 Q22 74 30 78 Q34 60 36 50Z M73 48 Q78 74 70 78 Q66 60 64 50Z" fill="#c9c2da"/><path d="M29 46 Q28 74 50 76 Q72 74 71 46 Q71 28 50 28 Q29 28 29 46Z" fill="#f7d4ba"/>
  <path d="M24 38 Q50 22 76 38 L70 28 L52 1 L30 28Z" fill="#4a2f8f"/><path d="M50 12 l2.200 4.800 5.200 .5 -4 3.500 1.200 5.200 -4.600 -2.700 -4.600 2.700 1.200 -5.200 -4 -3.500 5.200 -.5Z" fill="#ffe27a" stroke-width="1.800"/>
  <circle cx="40" cy="33" r="6" fill="#d6f5ff" fill-opacity=".8" stroke-width="2.500"/><circle cx="58" cy="32" r="6" fill="#d6f5ff" fill-opacity=".8" stroke-width="2.500"/><path d="M46 32.500 H52" stroke-width="2.500"/>
  <path d="M35 49 Q40 45 45 49 M56 49 Q61 45 66 49" fill="none" stroke-width="3"/>${dot(40, 52, 2.2)}${dot(61, 52, 2.2)}<path d="M50 54 L48 60 H53" fill="none" stroke-width="2.200"/><path d="M43 67 Q51 72 59 66" fill="none" stroke-width="3"/><circle cx="35" cy="61" r="4" fill="#ff9db8" stroke="none"/><circle cx="66" cy="61" r="4" fill="#ff9db8" stroke="none"/>
  <circle cx="50" cy="87" r="12" fill="#cfeaff"/><path d="M41 91 Q50 86 59 91 Q56 98 50 98 Q44 98 41 91Z" fill="#fff" stroke-width="1.500"/><path d="M50 81 L55 89 H45Z" fill="#3fae6a" stroke-width="1.800"/><circle cx="44" cy="82" r="1.300" fill="#fff" stroke="none"/><circle cx="57" cy="83" r="1.300" fill="#fff" stroke="none"/><path d="M39 97 H61" stroke-width="5"/>`);
/** The retired sphinx: cat ears, a striped headscarf, a plaster where the nose was, and very patient paws. */
const sphinx = (w: number) =>
  S(w, `<path d="M24 24 L18 2 L40 12Z M76 24 L82 2 L60 12Z" fill="#d9a95b"/><path d="M26 18 L23 8 L33 13Z M74 18 L77 8 L67 13Z" fill="#ff9db8" stroke="none"/><path d="M8 100 Q10 70 26 60 H74 Q90 70 92 100Z" fill="#d9a95b"/><path d="M22 34 Q24 8 50 8 Q76 8 78 34 L90 78 Q78 84 68 74 L66 40 H34 L32 74 Q22 84 10 78Z" fill="#3aa6c9"/>
  <path d="M20 44 L33 48 M17 55 L32 59 M14 66 L32 69 M80 44 L67 48 M83 55 L68 59 M86 66 L68 69 M30 20 Q50 30 70 20" fill="none" stroke="#ffc63b" stroke-width="5"/>
  <path d="M32 34 Q50 26 68 34 Q72 72 50 78 Q28 72 32 34Z" fill="#edc27c"/><path d="M32 34 Q50 26 68 34 L68 38 Q50 30 32 38Z" fill="#ffc63b" stroke-width="2"/>
  <path d="M35 47 Q41 42 47 47 Q41 52 35 47Z M53 47 Q59 42 65 47 Q59 52 53 47Z" fill="#fff" stroke-width="2.500"/>${dot(41, 47, 2.4)}${dot(59, 47, 2.4)}<path d="M33 40 L46 42 M67 40 L54 42" stroke-width="3"/>
  <path d="M43 53 L57 61 M57 53 L43 61" stroke="#fff" stroke-width="6"/><path d="M44 53.500 L56 60.500 M56 53.500 L44 60.500" stroke="#ff9db8" stroke-width="2"/><path d="M50 62 V65 M50 65 Q45 72 39 67 M50 65 Q55 72 61 67" fill="none" stroke-width="2.500"/><path d="M36 58 L22 55 M36 62 L22 63 M64 58 L78 55 M64 62 L78 63" stroke-width="2"/>
  <path d="M14 100 V92 Q14 84 24 84 Q34 84 34 92 V100Z M66 100 V92 Q66 84 76 84 Q86 84 86 92 V100Z" fill="#edc27c"/><path d="M21 93 V100 M27 93 V100 M73 93 V100 M79 93 V100" stroke-width="2"/>`);

/** The inspector from the Office of Neatness, with a magnifying glass. */
const penibel = (w: number) =>
  S(w, `<path d="M12 100 Q16 77 50 75 Q84 77 88 100Z" fill="#8d8f6f"/><path d="M39 77 L50 88 L61 77" fill="#fff"/><path d="M47 85 L53 85 L55 100 H45Z" fill="#6b4a2a" stroke-width="2"/><path d="M63 88 h12 v9 h-12z" fill="#fff" stroke-width="2"/><path d="M65 91 h8 M65 94 h5" stroke-width="1.500"/>
  <path d="M28 40 Q26 76 50 78 Q74 76 72 40 Q72 26 50 26 Q28 26 28 40Z" fill="#f2cfae"/><path d="M27 42 Q24 22 50 21 Q76 22 73 42 Q66 31 50 30 Q40 30 27 42Z" fill="#5b5147"/><path d="M33 30 Q50 22 68 30" fill="none" stroke="#7a6f63" stroke-width="2"/>
  <path d="M32 43 L45 46 M68 42 L56 46" stroke-width="3.500"/>${dot(40, 51, 2.6)}<circle cx="61" cy="52" r="13" fill="#d6f5ff" fill-opacity=".75"/><ellipse cx="61" cy="52" rx="7" ry="8" fill="#fff" stroke-width="2.500"/>${dot(61, 53, 4)}<path d="M70 62 L82 78" stroke-width="6"/><path d="M70 62 L82 78" stroke="#c98a2b" stroke-width="2.500"/>
  <path d="M48 58 L45 63 L50 64" fill="none" stroke-width="2.500"/><path d="M42 70 H57" fill="none"/><path d="M44 66 h12" stroke="#5b5147" stroke-width="3.500"/>`);

/** Complaints Rita: red in the face, a receipt in her hand, and a hairdo nobody has mentioned. */
const rita = (w: number) =>
  S(w, `<path d="M12 100 Q16 76 50 74 Q84 76 88 100Z" fill="#c2352b"/><path d="M36 76 Q50 90 64 76" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 7"/>
  <path d="M22 50 Q8 20 34 14 Q40 -2 56 6 Q80 2 82 24 Q94 38 80 54Z" fill="#8f4bd6"/><path d="M34 14 Q40 24 32 32 M56 6 Q52 18 62 24 M82 24 Q72 26 74 36" fill="none" stroke="#6a2fae" stroke-width="3"/>
  <circle cx="50" cy="50" r="23" fill="#ff8f7d"/><path d="M31 38 L46 45 M69 38 L54 45" stroke-width="4.500"/><circle cx="41" cy="50" r="7.500" fill="#fff"/><circle cx="59" cy="50" r="7.500" fill="#fff"/>${dot(42, 51, 2.7)}${dot(58, 51, 2.7)}<path d="M33 50 H27 M67 50 H73 M48.500 50 H51.500" stroke-width="2.500"/>
  <path d="M39 65 Q50 57 61 65 Q58 71 50 70 Q42 71 39 65Z" fill="#7a1a2a"/><path d="M41 65 H59" stroke="#fff" stroke-width="2.500"/><circle cx="28" cy="62" r="3.500" fill="#ffc63b" stroke-width="2"/><circle cx="72" cy="62" r="3.500" fill="#ffc63b" stroke-width="2"/>
  <path d="M74 66 L92 62 L96 98 L90 94 L85 99 L80 95 L76 99Z" fill="#fff" stroke-width="2.500"/><path d="M79 72 L89 70 M80 78 L90 76 M80 84 L86 83" stroke-width="2"/><path d="M8 22 q5 -7 1 -13 M16 16 q5 -6 2 -12 M92 20 q-5 -7 -1 -13" fill="none" stroke="#8a8fa8" stroke-width="3"/>`);

const FIGURES: Record<string, (w: number, mood?: string) => string> = { prudentia, ulf, karl, kalle, pferd, kunibert, hops, krone, moni, pit, wlan, sphinx, gerd, murmel, vesper, blechbert, buh, kompass, yeti, arie, blubb, regina, konfetti, amor, bargeld, warteschleife, neuling, hilde, horst, streithahn, funk, flamm, drache, krims, minka, ottokar, navina, penibel, rita };
/** Draws a figure from this file ("arie-drama" = with a mood), or returns nothing. */
export const figure = (avatar: string, w: number): string | undefined => {
  const [id, mood] = avatar.split("-");
  return FIGURES[id]?.(w, mood);
};
