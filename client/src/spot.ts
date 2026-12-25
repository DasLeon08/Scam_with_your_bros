/** The commercial: the studio in the shop, and the television it runs on. Parts and rules: shared/src/spot.ts. */
import { FLAVOURS, LOGOS, SPOT, SPOT_GRADES, SPOT_SLOTS, eveningMoney, judgeSpot, pack, spotPart, spotPlot, type RoomState, type SpotCut, type SpotSlot } from "@bros/shared";
import * as art from "./art";
import { L, uiLang } from "./i18n";
import { logoSvg } from "./logo";
import { SCENES } from "./postcard";
import { sfx } from "./sound";
import { INK } from "./svg";
import { pigeon } from "./toss";

const starArt = (id: string, w: number): string =>
  id === "bruno" ? art.boss(w) : id === "paul" ? art.intern(w) : id === "gudrun" ? `<svg viewBox="-40 -42 84 66" width="${w}" height="${w * 0.8}" xmlns="http://www.w3.org/2000/svg" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${pigeon}</svg>`
    : id === "kurt" ? (art.item.cactus ?? "").replace("<svg ", `<svg style="width:${w}px;height:${w}px" `) : art.caller(pack("de").persona(id)?.avatar ?? id, w);
const SLOT_NAMES: Record<SpotSlot, [string, string]> = { star: ["🌟 Star", "🌟 Star"], place: ["📍 Ort", "📍 Place"], action: ["🎬 Was passiert", "🎬 What happens"], slogan: ["💬 Slogan", "💬 Slogan"] };

const scene = (cut: SpotCut) => `<svg class="sp-back" viewBox="0 0 480 320" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${SCENES[spotPart("place", cut.place)!.scene!]}</svg>`;

/** The tab in the shop. */
export function studioHtml(s: RoomState, host: boolean, esc: (x: unknown) => string): string {
  const x = s.spot!;
  const lang = uiLang();
  const cost = eveningMoney(SPOT.cost, s.priceFactor);
  const verdict = judgeSpot(x.pick);
  const people = pack(lang);
  const likes = verdict.fans.map((id) => people.persona(id)).filter((p) => p && !p.season);
  return `<div class="studio"><div class="panel st-parts">${SPOT_SLOTS.map((slot) => `<div class="st-row"><b>${L(...SLOT_NAMES[slot])}</b><div>${x.offer[slot].map((id) => {
    const p = spotPart(slot, id)!;
    return `<button type="button" class="${x.pick[slot] === id ? "on" : ""}" data-act="spotpick" data-kind="${slot}" data-v="${id}" ${x.shot ? "disabled" : ""}><i>${p.emoji}</i><span>${esc(p.text[lang])}</span><em title="${esc(FLAVOURS[p.flavour].name[lang])}">${FLAVOURS[p.flavour].emoji}</em></button>`;
  }).join("")}</div></div>`).join("")}</div>
    <div class="panel st-side"><div class="st-frame">${scene(x.pick)}<span class="st-star">${starArt(x.pick.star, 116)}</span></div><p class="st-plot">${esc(spotPlot(x.pick, lang))}.</p>
      <p class="st-verdict"><b>${SPOT_GRADES[verdict.grade].emoji} ${esc(SPOT_GRADES[verdict.grade].name[lang])}</b> ${verdict.flavours.map((f) => `${FLAVOURS[f].emoji} ${esc(FLAVOURS[f].name[lang])}`).join(" + ")}</p>
      <p class="hint">${likes.length ? `${L("Kommt gut an bei", "Goes down well with")} <span class="st-fans">${likes.map((p) => `<span title="${esc(p!.name)}">${art.caller(p!.avatar, 32)}</span>`).join("")}</span> +${verdict.bonus} ${L("Vertrauen, bei allen anderen", "trust, with everybody else")} +${verdict.rest}` : `${L("Bei allen ein bisschen", "A little with everybody")}: +${verdict.rest} ${L("Vertrauen", "trust")}`}. ${L("Gilt morgen.", "Counts tomorrow.")}</p>
      ${x.shot ? `<p class="site-ok">📺 ${L("Im Kasten! Läuft heute Abend.", "It's a wrap! On air tonight.")}</p><button class="btn" data-act="spotplay">▶ ${L("Noch einmal anschauen", "Watch it again")}</button>`
        : host ? `<button class="btn pink" data-act="spotshoot" ${s.wallet < cost ? "disabled" : ""}>🎬 Action! (${cost} BB)</button>` : `<p class="hint">${L("Der Host ruft «Action!»", "The host calls “action!”")}</p>`}</div></div>`;
}

/** What is thrown, held or left behind in each action. */
const toaster = (w: number) => logoSvg(LOGOS[0].art, w);
const PROPS: Record<string, string> = {
  shout: `<span class="sp-prop at-hold">📣</span><span class="sp-waves">))) </span>`, wall: `<span class="sp-wall"><i></i><i></i><i></i><i></i><i></i><i></i></span>`, slip: `<span class="sp-prop at-floor">🍌</span>`,
  juggle: `<span class="sp-juggle">${`<i>${toaster(62)}</i>`.repeat(3)}</span>`, float: `<span class="sp-prop at-up">🎈</span>`, double: "", cocoa: `<span class="sp-prop at-hold">☕</span><span class="sp-steam">♨️</span>`, hug: `<span class="sp-prop at-chest">${toaster(92)}</span><span class="sp-hearts"><i>💗</i><i>💗</i><i>💗</i></span>`,
  bow: `<span class="sp-hearts"><i>🌹</i><i>🌹</i><i>🌹</i></span>`, waltz: `<span class="sp-prop at-hold">☎️</span><span class="sp-hearts"><i>🎵</i><i>🎶</i><i>🎵</i></span>`,
};
let running: number[] = [];
export const spotRuns = () => running.length > 0;

/** On air! Three shots in ten seconds: here they are, this happens, the slogan. */
export function playSpot(box: HTMLElement, cut: SpotCut, esc: (x: unknown) => string, logo: string, done: () => void) {
  stopSpot();
  const lang = uiLang();
  const star = spotPart("star", cut.star)!;
  const place = spotPart("place", cut.place)!;
  const action = spotPart("action", cut.action)!;
  const slogan = spotPart("slogan", cut.slogan)!;
  const { grade } = judgeSpot(cut);
  box.innerHTML = `<div class="overlay"><div class="dim" data-act="spotclose"></div><div class="tv" role="dialog" aria-label="${L("Der Werbespot", "The commercial")}"><div class="tv-screen" id="tv-screen">
      <div class="sp-lead"><b>3</b></div>
      <div class="sp-shot">${scene(cut)}<div class="sp-star a-${action.id}"><span class="sp-body">${starArt(star.id, 200)}</span>${action.id === "double" ? `<span class="sp-body twin">${starArt(star.id, 200)}</span>` : ""}${PROPS[action.id] ?? ""}</div></div>
      <div class="sp-end">${logoSvg(logo, 120) || `<span class="sp-phone">☎️</span>`}<b>Bros Inc.</b><p>${esc(slogan.text[lang])}</p></div>
      <p class="sp-sub" id="tv-sub"></p><i class="sp-lines"></i></div>
    <div class="tv-foot"><span class="tv-knob"></span><span class="tv-knob"></span><span class="tv-name">BRO-VISION</span><button class="btn xs ghost" data-act="spotclose">${L("Ausschalten", "Switch off")} ✕</button></div></div></div>`;
  const screen = box.querySelector<HTMLElement>("#tv-screen")!;
  const sub = box.querySelector<HTMLElement>("#tv-sub")!;
  const at = (ms: number, f: () => void) => running.push(window.setTimeout(() => { if (screen.isConnected) f(); }, ms));
  const lead = screen.querySelector("b")!;
  at(0, () => sfx.shutter());
  at(500, () => { lead.textContent = "2"; sfx.tap(); });
  at(1000, () => { lead.textContent = "1"; sfx.tap(); });
  at(1500, () => { screen.classList.add("s1"); sub.textContent = `${star.text[lang]}, ${place.text[lang]} …`; });
  at(4000, () => { screen.classList.add("s2"); sub.textContent = `… ${action.text[lang]}!`; (action.flavour === "loud" ? sfx.alarm : sfx.up)(); });
  at(7600, () => { screen.classList.add("s3"); sub.textContent = ""; sfx.cash(); });
  at(9600, () => { sub.textContent = `${SPOT_GRADES[grade].emoji} ${SPOT_GRADES[grade].name[lang]} ${SPOT_GRADES[grade].says[lang]}`; screen.classList.add("s4"); });
  at(13_500, () => { running = []; done(); });
}
export function stopSpot() {
  running.forEach(clearTimeout);
  running = [];
}
