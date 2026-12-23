/** Two on one call: joining, the bar with the two roles, and sentences that fit your role. */
import { DUO, DUO_ROLES, duoLine, otherRole, pack, type CallView, type DuoRole } from "@bros/shared";
import { L, uiLang } from "./i18n";

const name = (r: DuoRole) => `${DUO_ROLES[r].emoji}<span class="rn"> ${DUO_ROLES[r].name[uiLang()]}</span>`;

/** Which role do I play on this call (null = I'm not one of the two)? */
export const myRole = (c: CallView, me: string): DuoRole | null => (!c.duo ? null : c.duo.id === me ? c.duo.role : c.playerId === me ? otherRole(c.duo.role) : null);

/** Two buttons to choose a role. */
export const roleChoice = (callId: string, question: string) =>
  `<div class="duo-pick"><b>👯 ${question}</b>${(["kind", "strict"] as DuoRole[])
    .map((r) => `<button type="button" class="btn xs ${r === "kind" ? "mint" : ""}" data-act="duo" data-v="${callId}" data-role="${r}" title="${DUO_ROLES[r].hint[uiLang()]}">${name(r)}</button>`)
    .join("")}<button type="button" class="btn xs ghost" data-act="duopick" data-v="">✕</button></div>`;

/** Who plays what, whose turn it is, and how well the two fit. */
export function duoBar(c: CallView, me: string, nameOf: (id: string) => string): string {
  const d = c.duo;
  if (!d) return "";
  const both: [string, DuoRole][] = [[c.playerId, otherRole(d.role)], [d.id, d.role]];
  const next = both.find(([id]) => id !== d.last)?.[0];
  const mine = myRole(c, me);
  return `<div class="duo-row">${both
    .map(([id, r]) => `<span class="${d.last && id === next ? "next" : ""}">${id === me ? L("Du", "You") : nameOf(id)}: <b>${name(r)}</b></span>`)
    .join("")}<span class="harmony" title="${L("Harmonie: Wechselt euch ab und bleibt in der Rolle", "Harmony: take turns and stay in your role")}">${"♥".repeat(d.harmony)}<i>${"♥".repeat(DUO.harmony - d.harmony)}</i>${d.harmony ? ` +${Math.round(d.harmony * DUO.payEach * 100)} %` : ""}</span>${
    mine ? `<button type="button" class="btn xs ghost" data-act="duo" data-v="${c.id}" data-role="" aria-label="${L("Duo beenden", "End the duo")}">${d.id === me ? `👋<span class="lbl"> ${L("Raus", "Leave")}</span>` : d.id === "paul" ? `👋<span class="lbl"> ${L("Paul wegschicken", "Send Paul away")}</span>` : `👋<span class="lbl"> ${L("Alleine weiter", "Go on alone")}</span>`}</button>` : ""
  }</div>${mine ? `<small>${DUO_ROLES[mine].hint[uiLang()]}</small>` : ""}`;
}

/** Two sentences in my role; others after every message. */
export function duoSentences(c: CallView, me: string, nameOf: (id: string) => string, lang: "de" | "en"): string[] {
  const role = myRole(c, me);
  if (!role || c.stages.find((s) => s.current)?.id === "who") return [];
  const things = pack(lang).scheme(c.schemeId ?? "")?.things ?? "";
  const other = nameOf(c.duo!.id === me ? c.playerId : c.duo!.id);
  const said = new Set(c.messages.map((m) => m.text));
  return [0, 1, 2, 3]
    .map((n) => duoLine(lang, role, c.du, n + c.turns).replace(/\{things\}/g, things).replace(/\{name\}/g, other))
    .filter((x) => !said.has(x))
    .slice(0, 1);
}
