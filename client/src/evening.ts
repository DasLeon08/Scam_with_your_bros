/** After work: the office at night, something absurd, and a decision for everybody. */
import { choiceCost, curioOf, dayKind, dayName, weekday, effectChips, eveningMoney, eveningOf, eveningText, type ClientMsg, type Effect, type PlayerView, type RoomState } from "@bros/shared";
import * as art from "./art";
import { L, uiLang } from "./i18n";
import { drawing } from "./office";
import { parcelMid, parcelMove, parcelScene } from "./parcel";
import { sfx } from "./sound";

export interface EveningDeps {
  stage: HTMLElement;
  state(): RoomState;
  me(): string;
  send(msg: ClientMsg): void;
  esc(x: unknown): string;
  chatPanel(height: number): string;
  soundButton(): string;
  updateChat(): void;
  tickTimers(): void;
}

/** The effect with the money that is really meant. */
export const scaled = (e: Effect, factor: number): Effect => ({ ...e, ...(e.wallet ? { wallet: eveningMoney(e.wallet, factor) } : {}) });

const figure = (who: string, emoji: string) =>
  who === "boss" ? art.boss(150) : who === "intern" ? art.intern(150) : who === "pigeon" ? drawing("pigeon") : who ? art.caller(who, 150) : `<span class="ev-big">${emoji}</span>`;

export function mountEvening(d: EveningDeps) {
  const { esc } = d;
  d.stage.innerHTML = `<section class="screen evening">
    <div class="panel sw-top" id="ev-top"></div>
    <div class="ev-window" id="ev-window"></div>
    <div class="panel ev-mid" id="ev-mid"></div>
    <div class="sw-right ev-right">${d.chatPanel(380)}</div>
  </section>`;
  d.stage.querySelector("#ev-mid")!.addEventListener("click", (e) => {
    const k = (e.target as HTMLElement).closest<HTMLElement>("[data-pk]");
    if (k && !k.hasAttribute("disabled")) {
      sfx.tap();
      return d.send({ t: "parcel", do: k.dataset.pk as "test" | "cross" | "pick", id: k.dataset.id! });
    }
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-ev]");
    if (!b || b.hasAttribute("disabled")) return;
    if (b.dataset.ev === "go") d.send({ t: "evening", do: "go" });
    else {
      sfx.tap();
      d.send({ t: "evening", do: "vote", choice: Number(b.dataset.ev) });
    }
  });
  let stageBefore = "";
  let shown = "";
  const faces = (ids: string[], people: PlayerView[]) =>
    ids.map((id) => people.find((p) => p.id === id)).filter((p): p is PlayerView => !!p).map((p) => `<span title="${esc(p.name)}">${art.bro(p.color, p.hair, 30, p.hat)}</span>`).join("");

  /** Two calendar sheets for tomorrow; the team tears one off. */
  const calendar = (s: RoomState) => {
    const v = s.evening!;
    const lang = uiLang();
    const people = s.players.filter((p) => p.connected);
    const voted = v.votes.flat();
    top(s, `🗓️ ${L("Der Kalender", "The Calendar")}`);
    if (shown !== "calendar") {
      shown = "calendar";
      d.stage.querySelector("#ev-window")!.innerHTML = `<i class="ev-moon"></i><i class="ev-star a"></i><i class="ev-star b"></i><i class="ev-star c"></i><div class="ev-lamp"></div><div class="ev-who">${art.boss(150)}</div><span class="ev-em">🗓️</span><div class="ev-desk"></div>`;
      sfx.intel();
    }
    d.stage.querySelector("#ev-mid")!.innerHTML = `<h1>${L(`Was für ein ${weekday(s.day + 1, "de")} wird das?`, `What kind of ${weekday(s.day + 1, "en")} will it be?`)}</h1>
      <div class="sheets">${v.days.map((id, i) => { const k = dayKind(id)!; return `<button class="sheet ${v.votes[i]?.includes(d.me()) ? "on" : ""}" data-ev="${i}"><span class="sheet-top">${esc(weekday(s.day + 1, lang))}</span><span class="sheet-em">${k.emoji}</span><b>${esc(dayName(k, s.day + 1, lang))}</b><span class="sheet-good">👍 ${esc(k.good[lang])}</span><span class="sheet-bad">👎 ${esc(k.bad[lang])}</span><span class="ev-faces">${faces(v.votes[i] ?? [], people)}</span></button>`; }).join("")}</div>
      <p class="hint">${people.length < 2 ? L("Reiss ein Blatt ab, dann geht's los.", "Tear off a sheet and off you go.") : voted.includes(d.me()) ? `${L("Es fehlen noch", "Still missing")}: ${people.filter((p) => !voted.includes(p.id)).map((p) => esc(p.name)).join(", ")}` : L("Stimmt ab! Bei Gleichstand reisst Gudrun ein Blatt ab.", "Vote! If it's a tie, Gudrun tears off a sheet.")}</p>`;
    d.updateChat();
    d.tickTimers();
  };
  /** Or a parcel at the door. */
  let before: RoomState["evening"] = null;
  let drawn = "";
  const parcel = (s: RoomState) => {
    top(s, `📦 ${L("Ein Paket ohne Absender", "A Parcel Without a Sender")}`);
    if (shown !== "parcel") {
      shown = "parcel";
      d.stage.querySelector("#ev-window")!.innerHTML = parcelScene();
      d.stage.querySelector("#ev-window")!.classList.add("pk-win");
      sfx.intel();
    }
    const html = parcelMid(d, s);
    const mid = d.stage.querySelector<HTMLElement>("#ev-mid")!;
    mid.classList.toggle("pk-mid", s.evening!.stage === "vote");
    if (html !== drawn) mid.innerHTML = drawn = html;
    parcelMove(d, s, before);
    before = s.evening;
    d.updateChat();
    d.tickTimers();
  };
  const top = (s: RoomState, title: string) =>
    (d.stage.querySelector("#ev-top")!.innerHTML = `<div class="logo-s">Bros Inc.<small>CALLCENTER</small></div><h2>${title}</h2><span class="chip">${L("Tag", "Day")} ${s.day}</span>
        <span class="chip sw-time">⏱ <span data-ends="${s.evening!.endsAt}"></span></span><span class="wallet">💰 ${s.wallet} BB</span>${d.soundButton()}<button class="btn xs ghost" data-act="leave" title="${L("Raum verlassen", "Leave room")}">🚪</button>`);

  return {
    key: "evening",
    update() {
      const s = d.state();
      const v = s.evening;
      const def = eveningOf(v?.id);
      if (v?.days.length) return calendar(s);
      if (v?.parcel) return parcel(s);
      if (!v || !def) return;
      const lang = uiLang();
      const people = s.players.filter((p) => p.connected);
      const host = s.hostId === d.me();
      top(s, `🌙 ${L("Nach Feierabend", "After Work")}`);
      if (shown !== v.id) {
        shown = v.id;
        d.stage.querySelector("#ev-window")!.innerHTML = `<i class="ev-moon"></i><i class="ev-star a"></i><i class="ev-star b"></i><i class="ev-star c"></i><div class="ev-lamp"></div><div class="ev-who">${figure(def.who, def.emoji)}</div><span class="ev-em">${def.who ? def.emoji : ""}</span><div class="ev-desk"></div>`;
        sfx.intel();
      }
      if (stageBefore === "vote" && v.stage === "result") (((def.choices[v.choice].endings[v.ending]?.effect.trust ?? 1) < 0 || (def.choices[v.choice].endings[v.ending]?.effect.quota ?? 0) > 1) ? sfx.down : sfx.up)();
      stageBefore = v.stage;
      const mid = d.stage.querySelector("#ev-mid")!;
      if (v.stage === "vote") {
        const voted = v.votes.flat();
        const waiting = people.filter((p) => !voted.includes(p.id));
        mid.innerHTML = `<h1>${def.emoji} ${esc(def.title[lang])}</h1><p class="ev-text">${esc(def.text[lang])}</p>
          <div class="ev-choices">${def.choices.map((c, i) => {
            const cost = choiceCost(c, v.factor);
            const poor = cost > s.wallet;
            const sure = c.endings[0].effect.wallet;
            return `<button class="ev-choice ${v.votes[i]?.includes(d.me()) ? "on" : ""}" data-ev="${i}" ${poor ? "disabled" : ""}><b>${esc(c.endings.length === 1 ? eveningText(c.label[lang], sure, v.factor) : c.label[lang])}</b><small>${poor ? `💰 ${L("Das könnt ihr euch nicht leisten", "You can't afford that")}` : c.endings.length > 1 ? `🎲 ${L("Kann gut gehen. Oder nicht.", "Might go well. Or not.")}` : `✔ ${L("Sicher ist sicher", "Better safe than sorry")}`}</small><span class="ev-faces">${faces(v.votes[i] ?? [], people)}</span></button>`;
          }).join("")}</div>
          <p class="hint">${people.length < 2 ? L("Was machst du?", "What do you do?") : voted.includes(d.me()) ? `${L("Es fehlen noch", "Still missing")}: ${waiting.map((p) => esc(p.name)).join(", ")}` : L("Stimmt ab! Bei Gleichstand entscheidet Taube Gudrun.", "Vote! If it's a tie, Gudrun the pigeon decides.")}</p>`;
      } else {
        const c = def.choices[v.choice];
        const ending = c.endings[v.ending] ?? c.endings[0];
        const effect = scaled(ending.effect, v.factor);
        const thing = curioOf(v.curio);
        mid.innerHTML = `<h1>${def.emoji} ${esc(def.title[lang])}</h1>
          <p class="ev-did">${v.coin ? `🐦 ${L("Gudrun hat entschieden", "Gudrun decided")}: ` : "➜ "}<b>${esc(c.endings.length === 1 ? eveningText(c.label[lang], ending.effect.wallet, v.factor) : c.label[lang])}</b></p>
          <p class="ev-text">${esc(eveningText(ending.text[lang], ending.effect.wallet, v.factor))}</p>
          ${thing ? `<div class="ev-thing"><span class="thing-em">${thing.emoji}</span><b>${esc(thing.name[lang])}</b></div>` : ""}
          <div class="ev-chips">${effectChips(effect, lang).map((x) => `<span class="${x.good ? "good" : "bad"}">${esc(x.text)}</span>`).join("")}</div>
          <div class="row ev-go">${host ? `<button class="btn pink" data-ev="go">▶ ${L("Tag", "Day")} ${s.day + 1}</button>` : `<span class="hint">${L("Gleich beginnt der nächste Tag…", "The next day starts soon…")}</span>`}</div>`;
      }
      d.updateChat();
      d.tickTimers();
    },
  };
}
