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

const FIGURES: Record<string, (w: number, mood?: string) => string> = { vesper, blechbert, buh, kompass, yeti, arie, blubb, regina };
/** Draws a figure from this file ("arie-drama" = with a mood), or returns nothing. */
export const figure = (avatar: string, w: number): string | undefined => {
  const [id, mood] = avatar.split("-");
  return FIGURES[id]?.(w, mood);
};
