/** The competition in the quota bar, on the ringing phones and by fax. Texts and rules: shared/src/rival.ts. */
import { RIVAL, RIVAL_BOSS, RIVAL_NAME, faxOf, type RivalResult, type RoomState } from "@bros/shared";
import * as art from "./art";
import { L, uiLang } from "./i18n";
import { logoSvg } from "./logo";

/** A second, thinner bar inside the quota bar: that's how far they are. */
export function rivalPin(s: RoomState): string {
  if (!s.rival) return "";
  const share = Math.min(1, s.rival.bucks / Math.max(1, s.quota));
  return `<em class="rv-bar ${s.rival.bucks > s.bucks ? "ahead" : ""}" style="width:${(share * 100).toFixed(1)}%"></em>`;
}
export const rivalText = (s: RoomState) => (s.rival ? ` · 🏁 ${s.rival.bucks}` : "");
/** "Schwipp is ringing them up, too!" */
export const poachChip = () => `<span class="chip poach" title="${L("Schnappt ihn euch zurück, dann zahlt er 25 % mehr", "Snatch them back and they pay 25% more")}">🏁 ${L("Schwipp ruft auch an!", "Cuz is calling, too!")}</span>`;

/** A fax from across the street, stuck to Bruno's picture. The letterhead looks strangely familiar. */
export function faxHtml(r: RivalResult, bucks: number, logo: string, esc: (x: unknown) => string): string {
  const lang = uiLang();
  const cup = r.duel.cup === "us" ? `🏆 ${L("Der Pokal steht bei euch", "The cup is yours")}: +${RIVAL.cupTrust} ${L("Vertrauen", "trust")}` : r.duel.cup === "them" ? `🏆 ${L("Der Pokal steht drüben", "The cup is over there")}` : `🏆 ${L("Am fünften Tag geht es um den Pokal", "The cup is at stake on the fifth day")}`;
  return `<div class="fax ${r.won ? "won" : ""} ${r.cup && r.cup !== "tie" ? "cup" : ""}"><div class="fax-head"><span>${logoSvg(logo, 24, "stolen") || "📠"} FAX</span><b>${esc(RIVAL_NAME[lang])}</b></div>
    <div class="fax-body"><span class="fax-face">${art.boss(58)}</span><p>${esc(faxOf(r, lang))}<small>${esc(RIVAL_BOSS[lang])}</small></p></div>
    <div class="fax-score"><b class="${r.won ? "on" : ""}">Bros ${bucks}</b><i>:</i><b class="${r.won ? "" : "on"}">${r.bucks} ${L("Schwipp", "Cuz")}</b>${r.lunch ? `<small>🍟 ${L("Sie zahlen das Mittagessen", "They pay for lunch")}: +${r.lunch} BB</small>` : ""}</div>
    <div class="fax-week">${L("Woche", "Week")} <b>${r.duel.us} : ${r.duel.them}</b> · ${cup}</div></div>`;
}
