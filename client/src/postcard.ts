/** The postcards: a drawn front, a handwritten back. Texts: shared/src/postcards.ts. */
import { pack, postcardOf, type Postcard, type Scenery } from "@bros/shared";
import * as art from "./art";
import { L, uiLang } from "./i18n";
import { INK } from "./svg";

const W = 480;
const H = 320;
const sun = (x: number, y: number, r: number, c = "#ffe27a") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const stars = (n: number) => Array.from({ length: n }, (_, i) => `<circle cx="${(i * 97) % W}" cy="${(i * 53) % 170}" r="${i % 3 ? 1.6 : 2.6}" fill="#fff" stroke="none"/>`).join("");
export const SCENES: Record<Scenery, string> = {
  sea: `<rect width="${W}" height="${H}" fill="#9fe0ff"/>${sun(400, 62, 34)}<path d="M0 190 H480 V320 H0Z" fill="#3a9bd6"/><path d="M20 214 q14 -10 28 0 t28 0 M120 236 q14 -10 28 0 t28 0 M350 222 q14 -10 28 0 t28 0" fill="none" stroke="#fff" stroke-width="5"/><path d="M0 286 Q120 250 250 274 T480 262 V320 H0Z" fill="#ffe0a3"/><path d="M52 190 V130 L92 184Z M52 190 V146 L26 184Z" fill="#fff"/><path d="M22 192 H98 L88 210 H34Z" fill="#ff5d8f"/><path d="M380 292 l8 -10 8 10 Z" fill="#ff8fb1"/>`,
  hills: `<rect width="${W}" height="${H}" fill="#cdeeff"/>${sun(74, 60, 30)}<path d="M-20 270 L110 70 L200 210 L300 90 L500 290 V320 H-20Z" fill="#8d9bbd"/><path d="M110 70 L76 122 L100 112 L118 128 L140 116Z M300 90 L262 136 L290 126 L306 142 L338 128Z" fill="#fff"/><path d="M0 250 Q140 200 280 246 T480 230 V320 H0Z" fill="#6fcf6a"/><path d="M40 262 l10 -26 10 26Z M66 270 l10 -26 10 26Z M412 258 l10 -26 10 26Z" fill="#3f9b4a"/>`,
  castle: `<rect width="${W}" height="${H}" fill="#ffd9c2"/>${sun(396, 64, 26, "#fff3c4")}<path d="M0 240 Q160 196 300 236 T480 226 V320 H0Z" fill="#8fc27a"/><path d="M44 240 V120 H58 V108 H70 V120 H84 V108 H96 V120 H110 V150 H176 V96 H188 V84 H202 V96 H216 V84 H230 V96 H242 V240Z" fill="#b9b3cf"/><path d="M44 120 L77 60 L110 120Z M176 96 L209 34 L242 96Z" fill="#ff5d8f"/><path d="M126 240 V206 Q126 186 143 186 Q160 186 160 206 V240Z" fill="#5b2f12"/><path d="M70 150 v18 M202 122 v18 M216 122 v18" stroke-width="7"/><path d="M209 34 V14 L228 22 L209 28" fill="#ffc63b"/>`,
  city: `<rect width="${W}" height="${H}" fill="#ffc9a3"/>${sun(398, 80, 36, "#fff3c4")}<path d="M0 250 V150 H46 V110 H92 V170 H122 V84 H164 V160 H190 V250Z" fill="#8a77cf"/><path d="M290 250 V140 H326 V180 H352 V120 H400 V156 H432 V190 H480 V250Z" fill="#6d5bb5"/>${[[12, 168], [28, 168], [56, 128], [72, 128], [132, 102], [146, 102], [132, 126], [146, 126], [362, 138], [380, 138], [362, 160], [300, 158], [442, 206]].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="12" fill="#ffe27a" stroke="none"/>`).join("")}<rect y="246" width="${W}" height="74" fill="#6b6478"/><path d="M10 284 H70 M110 284 H170 M210 284 H270 M310 284 H370 M410 284 H470" stroke="#fff" stroke-width="7"/>`,
  desert: `<rect width="${W}" height="${H}" fill="#ffe2a8"/>${sun(90, 66, 36, "#ffb84d")}<path d="M0 220 Q100 170 220 214 T480 196 V320 H0Z" fill="#f0b866"/><path d="M0 270 Q160 224 300 264 T480 250 V320 H0Z" fill="#e0a04e"/><path d="M400 230 V150 M400 200 H374 V176 M400 186 H428 V160" fill="none" stroke-width="25"/><path d="M400 230 V150 M400 200 H374 V176 M400 186 H428 V160" fill="none" stroke="#4fb765" stroke-width="17"/>`,
  snow: `<rect width="${W}" height="${H}" fill="#bcdcf5"/><path d="M0 240 Q120 190 250 232 T480 214 V320 H0Z" fill="#fff"/><path d="M58 240 l24 -60 24 60Z M66 204 l16 -44 16 44Z M394 232 l24 -60 24 60Z M402 196 l16 -44 16 44Z" fill="#3f9b7a"/><path d="M66 204 l8 6 8 -6 8 6 8 -6 M402 196 l8 6 8 -6 8 6 8 -6" fill="none" stroke="#fff" stroke-width="6"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 71) % W}" cy="${(i * 43) % 230}" r="${3 + (i % 3)}" fill="#fff" stroke="none"/>`).join("")}`,
  garden: `<rect width="${W}" height="${H}" fill="#bfeaff"/>${sun(402, 58, 28)}<path d="M0 206 Q120 176 240 204 T480 190 V320 H0Z" fill="#8fdc8a"/><path d="M20 230 V178 L30 166 L40 178 V230Z M52 230 V178 L62 166 L72 178 V230Z M84 230 V178 L94 166 L104 178 V230Z" fill="#fff"/><path d="M8 194 H116 M8 214 H116" stroke-width="7"/>${[[150, 262, "#ff5d8f"], [36, 280, "#ffc63b"], [352, 268, "#b79bff"], [418, 250, "#ff8a3b"], [448, 288, "#ff5d8f"], [92, 266, "#7cc8ff"]].map(([x, y, c]) => `<g><path d="M${x} ${y} v26" stroke="#3f9b4a" stroke-width="5"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${Number(x) + Math.cos((a * Math.PI) / 180) * 9}" cy="${Number(y) + Math.sin((a * Math.PI) / 180) * 9}" r="6.500" fill="${c}" stroke-width="2"/>`).join("")}<circle cx="${x}" cy="${y}" r="5" fill="#ffe27a" stroke-width="2"/></g>`).join("")}`,
  space: `<rect width="${W}" height="${H}" fill="#1c1b3a"/>${stars(44)}<circle cx="92" cy="86" r="40" fill="#ff9db8"/><path d="M40 104 Q92 122 146 66" fill="none" stroke="#ffe27a" stroke-width="8"/><circle cx="406" cy="60" r="18" fill="#9fe8c4"/><path d="M0 268 Q130 226 260 260 T480 244 V320 H0Z" fill="#b79bff"/><circle cx="70" cy="286" r="13" fill="#9a7fe8"/><circle cx="410" cy="282" r="17" fill="#9a7fe8"/>`,
  cave: `<rect width="${W}" height="${H}" fill="#4a3a52"/><path d="M0 0 H480 V60 L440 40 L410 92 L372 34 L330 70 L290 26 L240 60 L196 30 L150 84 L110 36 L64 76 L30 40 L0 70Z" fill="#33283c"/><path d="M0 260 Q140 226 270 256 T480 240 V320 H0Z" fill="#6b5876"/>`,
  night: `<rect width="${W}" height="${H}" fill="#33306b"/>${stars(38)}<path d="M400 30 a36 36 0 1 0 36 52 a30 30 0 0 1 -36 -52Z" fill="#fff3c4"/><path d="M0 244 Q120 200 250 240 T480 222 V320 H0Z" fill="#1f1c47"/><path d="M30 246 V196 L60 170 L90 196 V246Z" fill="#4b4590"/><rect x="50" y="206" width="20" height="20" fill="#ffe27a"/><path d="M60 206 V226 M50 216 H70" stroke-width="2.500"/>`,
};

/** The front: scenery, whoever wrote it, and where they are. */
export function cardFront(c: Postcard, unmasked = false): string {
  const who = pack("de").persona(c.id)!;
  const lang = uiLang();
  const face = art.caller(who.avatar, 196, unmasked).replace("<svg ", '<svg x="142" y="104" ');
  const place = c.place[lang];
  const size = Math.min(40, Math.floor(660 / Math.max(10, place.length)));
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="${L("Grüsse aus", "Greetings from")} ${place}">${SCENES[c.scene]}<ellipse cx="240" cy="300" rx="104" ry="13" fill="rgba(0,0,0,.18)" stroke="none"/>${face}
    <g font-family="Lilita, system-ui, sans-serif" text-anchor="middle" paint-order="stroke" stroke-linejoin="round"><text x="240" y="36" font-size="21" fill="#fff" stroke="${INK}" stroke-width="7">${L("Grüsse aus", "Greetings from")}</text><text x="240" y="${42 + size}" font-size="${size}" fill="#ffd95e" stroke="${INK}" stroke-width="9">${place}</text></g></svg>`;
}
const back = (c: Postcard, name: string, esc: (x: unknown) => string) => {
  const lang = uiLang();
  return `<div class="pc-back"><div class="pc-text"><p>${esc(c.text[lang])}</p><b>${esc(name)}</b></div>
    <div class="pc-side"><div class="pc-stamp">${art.pigeon}<small>7 BB</small></div><span class="pc-mark">${esc(c.place[lang].slice(0, 14))}</span><ul><li>${L("An die Bros", "To the Bros")}</li><li>Bros Inc.</li><li>${L("Vierter Stock, links", "Fourth floor, left")}</li></ul></div><i class="pc-extra">${c.extra}</i></div>`;
};

/** One card, to be turned over. */
export function mailHtml(ids: string[], at: number, turned: boolean, unmasked: boolean, esc: (x: unknown) => string): string {
  const c = postcardOf(ids[at])!;
  const who = pack(uiLang()).persona(c.id)!;
  const name = unmasked && who.baiter ? who.baiter.realName : who.name;
  return `<div class="row"><h2>📬 ${L("Post für dich", "Mail for you")}</h2>${ids.length > 1 ? `<span class="chip">${at + 1} / ${ids.length}</span>` : ""}<button class="btn xs ghost" style="margin-left:auto" data-act="mailclose">${L("Schliessen ✕", "Close ✕")}</button></div>
    <button type="button" class="postcard ${turned ? "turned" : ""}" data-act="mailturn" aria-label="${L("Karte umdrehen", "Turn the card over")}"><span class="pc-inner"><span class="pc-front">${cardFront(c, unmasked)}</span>${back(c, name, esc)}</span></button>
    <div class="row pc-foot"><span class="hint">${turned ? "" : L("Tippen zum Umdrehen", "Tap to turn it over")}</span><button class="btn sm" data-act="mailturn">🔄 ${L("Umdrehen", "Turn over")}</button>${at < ids.length - 1 ? `<button class="btn sm pink" data-act="mailnext">${L("Nächste Karte", "Next card")} ▶</button>` : ""}</div>`;
}
