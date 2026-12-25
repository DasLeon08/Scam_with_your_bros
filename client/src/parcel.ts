/** The parcel without a sender: examine it, cross out what it can't be, open it. Rules and texts: shared/src/parcel.ts. */
import { SENSES, contentOf, effectChips, eveningMoney, eveningText, curioOf, senseOf, signOf, type PlayerView, type RoomState } from "@bros/shared";
import * as art from "./art";
import type { EveningDeps } from "./evening";
import { L, uiLang } from "./i18n";
import { sfx } from "./sound";
import { INK } from "./svg";

const BOX = `<svg viewBox="0 0 240 210" xmlns="http://www.w3.org/2000/svg" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <g class="pk-body"><path d="M22 78 H218 V196 Q218 202 212 202 H28 Q22 202 22 196Z" fill="#d99a63"/><path d="M104 78 H136 V122 L120 112 L104 122Z" fill="#f4d7a8"/>
  <rect x="38" y="128" width="78" height="52" rx="4" fill="#fffaf0" stroke-width="4"/><path d="M48 143 H92 M48 155 H104" stroke-width="4"/><text x="49" y="175" font-family="Lilita, system-ui, sans-serif" font-size="15" fill="${INK}" stroke="none">${"?".repeat(5)}</text>
  <g transform="rotate(-9 176 156)"><rect x="150" y="134" width="52" height="42" rx="4" fill="#ff8fb1" stroke-width="4"/><path d="M160 162 L168 147 L176 162 M184 146 V164 M192 146 V164" fill="none" stroke-width="4"/></g></g>
  <g class="pk-lid"><path d="M12 48 H228 V80 H12Z" fill="#e8ae78"/><path d="M104 48 H136 V80 H104Z" fill="#f4d7a8"/></g></svg>`;

/** The scene in the window: the parcel on its doormat. */
export const parcelScene = () => `<i class="ev-moon"></i><i class="ev-star a"></i><i class="ev-star b"></i><i class="ev-star c"></i><div class="ev-lamp"></div><div class="pk-mat">${L("WILLKOMMEN", "WELCOME")}</div><div class="pk-box" id="pk-box"><span class="pk-out"></span>${BOX}</div><p class="pk-say" id="pk-say" aria-live="polite"></p>`;

const faces = (ids: string[], people: PlayerView[]) => ids.map((id) => people.find((p) => p.id === id)).filter((p): p is PlayerView => !!p).map((p) => `<span title="${p.name.replace(/["<>&]/g, "")}">${art.bro(p.color, p.hair, 28, p.hat)}</span>`).join("");

/** What stands in the middle: buttons to examine it, and the list of what it could be. */
export function parcelMid(d: EveningDeps, s: RoomState): string {
  const { esc } = d;
  const v = s.evening!;
  const p = v.parcel!;
  const lang = uiLang();
  const me = d.me();
  const people = s.players.filter((x) => x.connected);
  const alone = people.length < 2;
  if (v.stage === "result") {
    const it = contentOf(p.was)!;
    const right = p.said === p.was;
    const end = right ? it.right : it.wrong;
    const thing = curioOf(v.curio);
    const effect = { ...end.effect, ...(end.effect.wallet ? { wallet: eveningMoney(end.effect.wallet, v.factor) } : {}) };
    const chips = effectChips(effect, lang);
    return `<h1>${it.emoji} ${esc(it.name[lang])}${right ? "!" : "?!"}</h1>
      <p class="ev-did">${right ? `✅ ${L("Genau das habt ihr gesagt.", "Just what you said.")}` : `${v.coin ? "🐦 " + L("Gudrun hat getippt auf", "Gudrun guessed") : "❌ " + L("Ihr habt getippt auf", "You guessed")}: <b>${contentOf(p.said)!.emoji} ${esc(contentOf(p.said)!.name[lang])}</b>`}</p>
      <p class="ev-text">${esc(eveningText(end.text[lang], end.effect.wallet, v.factor))}</p>
      ${thing ? `<div class="ev-thing"><span class="thing-em">${thing.emoji}</span><b>${esc(thing.name[lang])}</b></div>` : ""}
      <div class="ev-chips">${chips.length ? chips.map((x) => `<span class="${x.good ? "good" : "bad"}">${esc(x.text)}</span>`).join("") : `<span>🤷 ${L("Keine Folgen für morgen", "Nothing changes tomorrow")}</span>`}</div>
      <div class="row ev-go">${s.hostId === me ? `<button class="btn pink" data-ev="go">▶ ${L("Tag", "Day")} ${s.day + 1}</button>` : `<span class="hint">${L("Gleich beginnt der nächste Tag…", "The next day starts soon…")}</span>`}</div>`;
  }
  // whoever has left takes nothing along: then everybody knows it
  const here = (id: string) => people.some((x) => x.id === id);
  const known = p.tests.filter((x) => x.by === me || !here(x.by));
  // six ways, each only once: in a big crowd some are too late
  const left = p.tests.length < SENSES.length ? p.each - p.tests.filter((x) => x.by === me).length : 0;
  const open = p.list.filter((id) => !p.crossed[id]).length;
  const hint = open < 2 ? L("Eins ist übrig. Aufmachen!", "One is left. Open it!")
    : left > 0 ? (alone ? L(`Du darfst es ${left === 1 ? "noch einmal" : "zweimal"} untersuchen. Die Bilder auf den Karten zeigen, was herauskäme.`, `You may examine it ${left === 1 ? "once more" : "twice"}. The pictures on the cards show what would come out.`) : L("Jeder darf einmal, und nur du erfährst das Ergebnis. Die Bilder auf den Karten zeigen, was herauskäme.", "Everybody gets one go, and only you will know the result. The pictures on the cards show what would come out."))
    : alone ? L("Tipp weg, was es nicht sein kann. Dann öffne es mit 📂.", "Tap away what it can't be. Then open it with 📂.") : L("Erzählt euch, was ihr wisst, und tippt weg, was es nicht sein kann!", "Tell each other what you know, and tap away what it can't be!");
  return `<div class="row pk-head"><h1>${L("Was ist da drin?", "What's in there?")}</h1></div>
    <p class="hint">${Object.keys(p.picks).length && !alone && p.picks[me] ? `${L("Es fehlen noch", "Still missing")}: ${people.filter((x) => !p.picks[x.id]).map((x) => esc(x.name)).join(", ")}` : hint}</p>
    <div class="pk-tests">${SENSES.map((x) => {
      const y = p.tests.find((z) => z.sense === x.id);
      const mine = y && known.includes(y);
      const who = y && people.find((z) => z.id === y.by);
      return `<button type="button" class="${mine ? "known" : y ? "gone" : ""}" data-pk="test" data-id="${x.id}" ${y || left < 1 ? "disabled" : ""} title="${esc(mine ? x.signs[y.sign].text[lang] : x.name[lang])}">${mine ? `<i>${x.signs[y.sign].emoji}</i>` : who ? `<i class="face">${art.bro(who.color, who.hair, 34, who.hat)}</i>` : `<i>${x.emoji}</i>`}<small>${esc(!mine && who ? L(`${who.name} weiss es`, `${who.name} knows`) : x.name[lang])}</small></button>`;
    }).join("")}</div>
    ${known.length ? `<p class="pk-known">${alone ? L("Das weisst du:", "What you know:") : `🤫 ${L("Das weisst nur du:", "Only you know:")}`} ${known.map((x) => `<b>${senseOf(x.sense)!.signs[x.sign].emoji} ${esc(senseOf(x.sense)!.signs[x.sign].text[lang])}</b>`).join(" ")}</p>` : ""}
    <div class="pk-list">${p.list.map((id) => {
      const x = contentOf(id)!;
      const out = p.crossed[id];
      const by = Object.entries(p.picks).filter(([, y]) => y === id).map(([who]) => who);
      return `<div class="pk-card ${out ? "out" : ""} ${by.length ? "on" : ""}"><button type="button" class="pk-name" data-pk="cross" data-id="${id}" aria-pressed="${!!out}" title="${out ? L("Doch möglich", "Possible after all") : L("Kann nicht sein", "Can't be")}"><i>${x.emoji}</i><b>${esc(x.name[lang])}</b><span class="pk-signs">${SENSES.map((y) => `<em class="${known.some((z) => z.sense === y.id) ? "mine" : ""}" title="${esc(y.signs[signOf(x, y.id)].text[lang])}">${y.signs[signOf(x, y.id)].emoji}</em>`).join("")}</span></button>
        <button type="button" class="pk-open" data-pk="pick" data-id="${id}" ${out ? "disabled" : ""} aria-label="${L("Das ist es", "That's it")}: ${esc(x.name[lang])}">${by.length ? `<span class="pk-faces">${faces(by, people)}</span>` : "📂"}</button></div>`;
    }).join("")}</div>`;
}

/** Let the parcel react to what has just been done to it. */
export function parcelMove(d: EveningDeps, s: RoomState, before: RoomState["evening"]) {
  const p = s.evening!.parcel!;
  const box = d.stage.querySelector<HTMLElement>("#pk-box");
  const say = d.stage.querySelector<HTMLElement>("#pk-say");
  if (!box || !say) return;
  if (s.evening!.stage === "result") {
    if (box.classList.contains("open")) return;
    box.className = "pk-box open";
    box.querySelector(".pk-out")!.textContent = contentOf(p.was)!.emoji;
    say.textContent = "";
    (p.said === p.was ? sfx.up : sfx.down)();
    return;
  }
  const last = p.tests[p.tests.length - 1];
  if (!last || (before?.parcel?.tests.length ?? 0) >= p.tests.length) return;
  const who = s.players.find((x) => x.id === last.by);
  const sense = senseOf(last.sense)!;
  box.className = "pk-box";
  void box.offsetWidth; // start again
  box.classList.add(`do-${last.sense}`);
  say.textContent = last.by === d.me() ? `${sense.signs[last.sign].emoji} ${sense.signs[last.sign].text[uiLang()]}` : `${sense.emoji} ${who?.name ?? ""} ${sense.did[uiLang()]}`;
  sfx.intel();
}
