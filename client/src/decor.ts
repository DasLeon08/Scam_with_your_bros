/** How the office looks: patterns for walls and floors, what is outside the window, and what hangs from the ceiling. */
import { DECOR, DECOR_PARTS, decorItem, type Decor, type DecorPart } from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { INK } from "./svg";

const tile = (w: number, h: number, inner: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>`)}")`;
const o = `stroke="${INK}" stroke-opacity=".28" stroke-width="1.5"`;

const WALLS: Record<string, string> = {
  plain: "#ffd9a8",
  stripes: "repeating-linear-gradient(90deg, #ffe9ef 0 17px, #ffb3cb 17px 34px)",
  dots: `${tile(46, 46, `<circle cx="9" cy="10" r="5" fill="#ff5d8f"/><circle cx="32" cy="7" r="3.500" fill="#5be3b0"/><circle cx="22" cy="26" r="4.500" fill="#ffc63b"/><circle cx="40" cy="32" r="5" fill="#7cc8ff"/><circle cx="8" cy="38" r="3.500" fill="#b79bff"/>`)}, #fff8ea`,
  toast: `${tile(52, 46, `<path d="M10 20 Q4 18 6 11 Q9 5 20 6 Q31 5 34 11 Q36 18 30 20 V34 H10Z" fill="#c98a45" ${o}/><path d="M13 19 Q8 17 10 12 Q13 8.500 20 9.500 Q27 8.500 30 12 Q32 17 27 19 V31 H13Z" fill="#ffe2ae"/><circle cx="17" cy="20" r="1.400" fill="${INK}"/><circle cx="23" cy="20" r="1.400" fill="${INK}"/><path d="M17 24.500 Q20 27 23 24.500" fill="none" stroke="${INK}" stroke-width="1.300"/>`)}, #d6f0e4`,
  ducks: `${tile(54, 44, `<path d="M8 28 Q8 38 22 38 Q38 38 38 26 Q32 30 27 25 Q32 21 30 14 Q26 7 19 10 Q14 13 17 21 Q12 27 8 28Z" fill="#ffd23b" ${o}/><path d="M16 14 L8 17 L16 20Z" fill="#ff8a3b" ${o}/><circle cx="21" cy="15" r="1.700" fill="${INK}"/>`)}, #bfe6ff`,
  brick: `${tile(48, 28, `<rect width="48" height="28" fill="#d8b9a0"/><rect x="1" y="1" width="22" height="12" rx="2" fill="#c9694d"/><rect x="25" y="1" width="22" height="12" rx="2" fill="#b95a42"/><rect x="-11" y="15" width="22" height="12" rx="2" fill="#bd6047"/><rect x="13" y="15" width="22" height="12" rx="2" fill="#d17556"/><rect x="37" y="15" width="22" height="12" rx="2" fill="#bd6047"/>`)}`,
  retro: `${tile(60, 60, `<rect width="60" height="60" fill="#7a4326"/><circle cx="30" cy="30" r="27" fill="#ff9a3b"/><circle cx="30" cy="30" r="18" fill="#ffe0a3"/><circle cx="30" cy="30" r="9" fill="#d9532f"/>${[0, 60].map((x) => [0, 60].map((y) => `<circle cx="${x}" cy="${y}" r="13" fill="#ffc63b"/><circle cx="${x}" cy="${y}" r="6" fill="#7a4326"/>`).join("")).join("")}`)}`,
  stars: `${tile(70, 60, `<path d="M16 8 l2.500 6 6.500 .5 -5 4.200 1.600 6.300 -5.600 -3.400 -5.600 3.400 1.600 -6.300 -5 -4.200 6.500 -.5Z" fill="#ffe27a"/><path d="M52 34 a8 8 0 1 0 7 12 a7 7 0 0 1 -7 -12Z" fill="#fff3c4"/><circle cx="48" cy="12" r="1.600" fill="#fff"/><circle cx="30" cy="42" r="1.800" fill="#fff"/><circle cx="8" cy="50" r="1.300" fill="#fff"/><circle cx="62" cy="24" r="1.300" fill="#fff"/>`)}, #35306e`,
  cats: `${tile(56, 54, `<rect x="6" y="5" width="36" height="40" rx="3" fill="#ffc63b" ${o}/><rect x="10" y="9" width="28" height="32" fill="#e9f7ff"/><path d="M15 38 Q13 22 17 17 L16 11 L22 15 H26 L32 11 L31 17 Q35 22 33 38Z" fill="#ff9f4d" ${o}/><circle cx="21" cy="23" r="1.700" fill="${INK}"/><circle cx="27" cy="23" r="1.700" fill="${INK}"/><path d="M20 30 Q24 27.500 28 30" fill="none" stroke="${INK}" stroke-width="1.500"/>`)}, #f3d6ff`,
  bruno: `${tile(58, 34, `<path d="M29 13 Q20 5 11 13 Q6 18 1 13 Q4 27 16 24 Q25 22 29 17 Q33 22 42 24 Q54 27 57 13 Q52 18 47 13 Q38 5 29 13Z" fill="#2a2320"/>`)}, #ffcf5a`,
};
const FLOORS: Record<string, string> = {
  wood: `${tile(260, 36, `<rect width="260" height="36" fill="#d99a63"/><path d="M0 11.500 H260 M0 23.500 H260 M0 35.500 H260 M60 0 V11 M190 12 V23 M120 24 V35" stroke="#b5774a" stroke-width="1.500"/><path d="M90 6 q14 -3 30 0 M20 18 q18 3 34 0 M200 30 q14 -3 30 0" fill="none" stroke="#c58750" stroke-width="1.300"/>`)}`,
  checker: "repeating-conic-gradient(#fff4dc 0 25%, #3b3357 0 50%) 0 0 / 36px 36px",
  rug: `${tile(40, 34, `<rect width="40" height="34" fill="#e8557f"/><path d="M4 9 q3 -5 6 0 M22 6 q3 -5 6 0 M13 20 q3 -5 6 0 M31 22 q3 -5 6 0 M3 30 q3 -5 6 0 M22 31 q3 -5 6 0" fill="none" stroke="#ff9db8" stroke-width="2.500"/>`)}`,
  grass: `${tile(44, 30, `<rect width="44" height="30" fill="#6fcf6a"/><path d="M5 12 l2 -7 2 7 M20 24 l2 -8 2 8 M34 11 l2 -7 2 7 M36 28 l2 -6 2 6" fill="none" stroke="#3f9b4a" stroke-width="2"/><circle cx="14" cy="20" r="2" fill="#fff"/><circle cx="30" cy="22" r="2" fill="#ffe27a"/>`)}`,
  pool: `${tile(32, 32, `<rect width="32" height="32" fill="#7fdcf0"/><path d="M0 0 H32 V32 H0Z" fill="none" stroke="#d9f7ff" stroke-width="2"/><path d="M5 18 q5 -5 10 0 t10 0" fill="none" stroke="#fff" stroke-width="1.800" stroke-opacity=".8"/>`)}`,
  lava: `${tile(66, 40, `<rect width="66" height="40" fill="#ff6a2a"/><path d="M4 6 L24 3 L30 15 L14 21Z M38 2 L60 6 L56 19 L40 17Z M20 26 L42 23 L48 36 L26 39Z M-6 28 L10 26 L12 38 L-4 39Z M60 28 L76 26 L78 38 L62 39Z" fill="#4a2a35"/>`)}`,
  gold: `${tile(46, 24, `<rect width="46" height="24" fill="#ffc63b"/><path d="M0 0 H46 V24 H0Z M23 0 V12 M0 12 H46 M11 12 V24 M34 12 V24" fill="none" stroke="#c98a1b" stroke-width="1.600"/><path d="M5 9 L11 3 M29 21 L34 15 M37 8 L42 3" stroke="#fff3c4" stroke-width="2.500"/>`)}`,
};
/** Behind the pane: from 8/8 to 92/84. */
const VIEWS: Record<string, string> = {
  sky: "",
  city: `<rect x="8" y="8" width="84" height="76" fill="#ffc9a3"/><circle cx="72" cy="26" r="9" fill="#fff3c4" stroke="none"/><path d="M8 84 V52 H20 V38 H32 V58 H40 V28 H52 V60 H64 V46 H78 V56 H92 V84Z" fill="#6d5bb5" stroke-width="2.500"/><path d="M13 58 v4 M25 46 v4 M25 56 v4 M46 36 v4 M46 46 v4 M71 54 v4 M71 64 v4" stroke="#ffe27a" stroke-width="3"/>`,
  sea: `<rect x="8" y="8" width="84" height="76" fill="#bfe9ff"/><circle cx="26" cy="24" r="8" fill="#ffd23b" stroke-width="2.500"/><rect x="8" y="50" width="84" height="34" fill="#2f8fd1" stroke="none"/><path d="M12 60 q6 -5 12 0 t12 0 M58 70 q6 -5 12 0 t12 0" fill="none" stroke="#fff" stroke-width="2.500"/><path d="M64 50 L84 50 L80 57 H68Z" fill="#fff4dc" stroke-width="2.500"/><path d="M74 49 V28 L86 46Z" fill="#ff5d8f" stroke-width="2.500"/>`,
  hills: `<rect x="8" y="8" width="84" height="76" fill="#cdeaff"/><path d="M8 84 V60 L30 24 L50 56 L66 34 L92 66 V84Z" fill="#8d9bbd" stroke-width="2.500"/><path d="M30 24 L23 36 L30 33 L37 36Z M66 34 L60 42 L67 41 L73 43Z" fill="#fff" stroke-width="2"/><path d="M8 84 V72 Q40 62 92 76 V84Z" fill="#6fcf6a" stroke-width="2.500"/>`,
  fish: `<rect x="8" y="8" width="84" height="76" fill="#4fc3e0"/><path d="M14 84 Q10 70 16 62 Q22 54 16 46 M24 84 Q28 74 23 66" fill="none" stroke="#2f9b6a" stroke-width="5"/><path d="M66 26 Q78 14 90 26 Q78 38 66 26Z M66 26 L57 18 V34Z" fill="#ff8a3b" stroke-width="2.500"/><circle cx="82" cy="24" r="2" fill="${INK}" stroke="none"/><circle cx="30" cy="22" r="3.500" fill="none" stroke="#fff" stroke-width="2"/><circle cx="38" cy="14" r="2.500" fill="none" stroke="#fff" stroke-width="2"/>`,
  space: `<rect x="8" y="8" width="84" height="76" fill="#1c1b3a"/><circle cx="72" cy="28" r="11" fill="#ff9db8" stroke-width="2.500"/><path d="M56 34 Q72 40 90 20" fill="none" stroke="#ffe27a" stroke-width="3"/><circle cx="20" cy="20" r="1.800" fill="#fff" stroke="none"/><circle cx="36" cy="30" r="1.400" fill="#fff" stroke="none"/><circle cx="24" cy="46" r="1.800" fill="#fff" stroke="none"/><circle cx="86" cy="58" r="1.800" fill="#fff" stroke="none"/><circle cx="48" cy="14" r="1.400" fill="#fff" stroke="none"/>`,
  jungle: `<rect x="8" y="8" width="84" height="76" fill="#8fdc8a"/><path d="M8 8 Q30 12 28 36 Q14 34 8 22Z M92 8 Q66 10 68 34 Q84 36 92 22Z M8 84 Q10 58 26 56 Q30 70 22 84Z M92 84 Q90 60 76 60 Q72 72 80 84Z" fill="#2f9b4f" stroke-width="2.500"/><circle cx="46" cy="24" r="3" fill="#ffe27a" stroke-width="2"/><circle cx="55" cy="24" r="3" fill="#ffe27a" stroke-width="2"/>`,
};
const GARLANDS: Record<string, string> = {
  none: "",
  flags: tile(96, 26, `<path d="M0 3 Q48 13 96 3" fill="none" stroke="${INK}" stroke-width="2"/><path d="M8 5 L24 7.500 L15 22Z" fill="#ff5d8f" stroke="${INK}" stroke-width="1.800"/><path d="M39 9 L56 9 L48 25Z" fill="#ffc63b" stroke="${INK}" stroke-width="1.800"/><path d="M71 8 L87 5.500 L80 21Z" fill="#5be3b0" stroke="${INK}" stroke-width="1.800"/>`),
  lights: tile(96, 26, `<path d="M0 3 Q48 15 96 3" fill="none" stroke="${INK}" stroke-width="2"/>${[[12, 6, "#ffe27a"], [36, 10, "#ff9db8"], [60, 10, "#9fe8c4"], [84, 6, "#9fd4ff"]].map(([x, y, c]) => `<circle cx="${x}" cy="${Number(y) + 6}" r="8" fill="${c}" fill-opacity=".45"/><circle cx="${x}" cy="${Number(y) + 6}" r="4.500" fill="${c}" stroke="${INK}" stroke-width="1.600"/>`).join("")}`),
  socks: tile(96, 30, `<path d="M0 3 Q48 11 96 3" fill="none" stroke="${INK}" stroke-width="2"/><path d="M12 5 H22 V17 Q30 18 29 24 H14 Q11 22 12 5Z" fill="#7cc8ff" stroke="${INK}" stroke-width="1.800"/><path d="M50 8 H60 V19 Q68 20 67 26 H52 Q49 24 50 8Z" fill="#ff7a5a" stroke="${INK}" stroke-width="1.800"/><path d="M50 13 H60 M12 11 H22" stroke="#fff" stroke-width="2.500"/>`),
  ivy: tile(80, 34, `<path d="M0 2 H80 M14 2 Q18 16 12 30 M44 2 Q40 12 46 22 M66 2 Q70 18 64 32" fill="none" stroke="#2f7a45" stroke-width="2.500"/>${[[14, 10], [16, 20], [11, 29], [42, 10], [46, 21], [68, 11], [68, 22], [63, 31], [28, 5], [56, 5]].map(([x, y]) => `<path d="M${x} ${y} q-7 -4 -8 2 q4 5 8 -2 q7 -4 8 2 q-4 5 -8 -2Z" fill="#4fb765" stroke="#2f7a45" stroke-width="1.200"/>`).join("")}`),
};

/** For the style attribute of a room. */
export const decorStyle = (d: Decor) => `--wall:${WALLS[d.wall] ?? WALLS.plain};--ground:${FLOORS[d.floor] ?? FLOORS.wood};--garland:${GARLANDS[d.garland] || "none"}`.replaceAll('"', "'");
/** Gudrun at her window, with whatever is outside. */
export const windowOf = (view: string) => (VIEWS[view] ? art.pigeon.replace(/(<rect x="8" y="8" width="84" height="76" rx="4" fill="#bfe6ff"\/>)/, `$1${VIEWS[view]}`) : art.pigeon);

const swatch = (part: DecorPart, id: string) =>
  part === "view" ? `<i class="dc-view">${windowOf(id)}</i>` : `<i style="background:${(part === "wall" ? WALLS[id] : part === "floor" ? FLOORS[id] : GARLANDS[id] ? `${GARLANDS[id]} 50% 0 repeat-x, #fff` : "#fff").replaceAll('"', "'")}"></i>`;

/** The painter's catalogue: a room to look at, and everything there is to choose from. */
export function decorHtml(now: Decor, badges: number, room: string, line: string, esc: (x: unknown) => string): string {
  const lang = uiLang();
  const next = DECOR_PARTS.flatMap((p) => DECOR[p].items).map((y) => y.need).filter((n) => n > badges).sort((a, b) => a - b)[0];
  return `<div class="row"><h2>🎨 ${L("Renovieren", "Redecorate")}</h2><button class="btn xs ghost" style="margin-left:auto" data-act="decorclose">${L("Fertig ✕", "Done ✕")}</button></div>
    <div class="dc-top"><div class="dc-room">${room}</div><div class="dc-say">${art.boss(52)}<p>${qu(esc(line))}</p></div></div>
    <p class="hint">🎖️ ${L(`Du hast ${badges} Abzeichen.`, `You have ${badges} badges.`)} ${next ? L(`Mit ${next} geht das nächste Schloss auf.`, `With ${next} the next lock opens.`) : L("Alles offen!", "Everything is unlocked!")}</p>
    ${DECOR_PARTS.map((p) => `<div class="dc-row"><b>${DECOR[p].emoji} ${DECOR[p].name[lang]}</b><div>${DECOR[p].items.map((y) => {
      const open = badges >= y.need || now[p] === y.id;
      return `<button class="dc ${now[p] === y.id ? "on" : ""}" data-act="decorpick" data-part="${p}" data-v="${y.id}" ${open ? "" : "disabled"} title="${esc(y.name[lang])}${open ? "" : ` · ${y.need} ${L("Abzeichen", "badges")}`}" aria-label="${esc(y.name[lang])}">${swatch(p, y.id)}<small>${open ? esc(y.name[lang]) : `🔒 ${y.need}`}</small></button>`;
    }).join("")}</div></div>`).join("")}`;
}
export const decorSays = (part: DecorPart, id: string) => decorItem(part, id)?.bruno[uiLang()] ?? "";
