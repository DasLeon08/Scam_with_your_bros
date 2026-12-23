/** Your office: everything you have bought stands around in it, and things talk when you tap them. */
import { BRANCHES, OFFICE_BASICS, SHOP, type RoomState } from "@bros/shared";
import * as art from "./art";
import { L, uiLang } from "./i18n";

/** Where things stand; the rest is in the shop's order. */
const FLOOR = ["printer", "coffee", "generator", "antenna", "anchor", "boots", "scheme_gnome", "scheme_vacuum", "scheme_shadow"];
const SHELF = ["pigeon", "parrot", "cactus", "radio", "headset", "goldphone", "orchestra", "scheme_goldfish", "scheme_cloud", "earmuffs"];

/** What things say. The server picks a number, so everybody hears the same line. */
const LINES: Record<string, [de: string, en: string][]> = {
  pigeon: [["Taube Gudrun schaut dich an. Sie weiss alles.", "Gudrun the pigeon looks at you. She knows everything."], ["Gurr. (Das heisst: Mehr Brot.)", "Coo. (That means: more bread.)"], ["Gudrun hat ihr eigenes Callcenter. Es läuft besser.", "Gudrun runs her own call center. It's doing better."]],
  printer: [["Papierstau. In meinem Herzen.", "Paper jam. In my heart."], ["Ich drucke nur noch Katzen. Miau.", "I only print cats now. Meow."], ["Tinte leer. Ich habe sie getrunken.", "Out of ink. I drank it."], ["PIEP. Das war Absicht.", "BEEP. That was on purpose."]],
  headset: [["Ich habe Dinge gehört…", "I have heard things…"], ["Deluxe! Ich habe sogar einen zweiten Ohrhörer.", "Deluxe! I even have a second ear."], ["Hallo? Hallo! Ach so, ich bin aus.", "Hello? Hello! Oh, I'm switched off."]],
  coffee: [["Blubb. Das war der dritte Liter.", "Blub. That was the third litre."], ["Modell 3000: Ich mache auch Tee. Aber ungern.", "Model 3000: I make tea, too. Reluctantly."], ["Ich schlafe nie. NIE.", "I never sleep. NEVER."]],
  cactus: [["Kurt möchte heute nicht umarmt werden.", "Curt doesn't want a hug today."], ["Kurt findet, du machst das gut.", "Curt thinks you're doing well."], ["Kurt ist gewachsen. Um einen Stachel.", "Curt has grown. By one spine."]],
  radio: [["Krrch… Hier spricht der Drucker… krrch.", "Krrch… this is the printer speaking… krrch."], ["Der Adler ist gelandet. Es war eine Taube.", "The eagle has landed. It was a pigeon."], ["Over. Und out. Und nochmal over.", "Over. And out. And over again."]],
  generator: [["Volt rennt! Volt ist Strom!", "Volt is running! Volt is power!"], ["Quiek! Er will eine Lohnerhöhung in Kernen.", "Squeak! He wants a pay rise in seeds."], ["Volt hat heute schon drei Marathons geschafft.", "Volt has run three marathons today."]],
  orchestra: [["Fidel, fidel… Der Geiger macht Pause.", "Fiddle, fiddle… the violinist is on a break."], ["Unser Hit: «Bitte bleiben Sie in der Leitung».", "Our hit: “Please Hold the Line”."], ["Das war kein falscher Ton. Das war Jazz.", "That wasn't a wrong note. That was jazz."]],
  goldphone: [["Nicht anfassen! Fingerabdrücke!", "Don't touch! Fingerprints!"], ["Ich klingle nur für VIPs.", "I only ring for VIPs."], ["24 Karat. Innen drin: ganz normales Telefon.", "24 carat. On the inside: a perfectly normal phone."]],
  earmuffs: [["Pssst.", "Shhh."], ["Bruno brüllt gerade. Hört man gar nicht, oder?", "Bruno is yelling right now. You can't hear a thing, can you?"], ["Flauschig und bitter nötig.", "Fluffy and badly needed."]],
  boots: [["*klack* Wir kleben am Boden. Und an dir.", "*clack* We're stuck to the floor. And to you."], ["Rechts will nach Hause, links will tanzen.", "Right wants to go home, left wants to dance."]],
  antenna: [["Ich empfange… Fahrstuhlmusik. Aus dem Weltall.", "I'm receiving… lift music. From outer space."], ["Hier Erde, hier Erde! Haben Sie Kekse?", "This is Earth, this is Earth! Do you have cookies?"]],
  anchor: [["Ich lasse dich nicht hängen. Ich hänge selbst.", "I won't let you down. I'm down already."], ["Adelheid findet Wellen ordinär.", "Annabel finds waves vulgar."]],
  parrot: [["KRÄCHZ! Quote! Quote! KEKS!", "SQUAWK! Quota! Quota! COOKIE!"], ["Bruno brüllt! Bruno brüllt!", "Bruno is yelling! Bruno is yelling!"], ["Das habe ich nicht gesagt. Das hat DER gesagt.", "I didn't say that. HE said that."]],
  scheme_cloud: [["Ich bin gar nicht voll. Ich habe nur viel gegessen.", "I'm not full at all. I just had a big lunch."], ["Morgen regne ich über der Buchhaltung.", "Tomorrow I'll rain on accounting."]],
  scheme_goldfish: [["Blubb. Wo ist mein Pokal?", "Blub. Where is my trophy?"], ["Er hat vergessen, was er sagen wollte.", "He forgot what he wanted to say."]],
  scheme_gnome: [["Der Koffer ist gepackt. Es fehlt nur der Mut.", "The suitcase is packed. Only the courage is missing."], ["Er lernt schon eine Fremdsprache: Zwergisch mit Akzent.", "He's learning a foreign language: gnomish with an accent."]],
  scheme_vacuum: [["Hast du den Besen gesehen? Sieht er nicht toll aus?", "Have you seen the broom? Doesn't it look great?"], ["Seufz. Ich sauge heute nur Liebesbriefe.", "Sigh. I only pick up love letters today."]],
  scheme_shadow: [["Ich parke hier nur kurz.", "I'm only parking here for a minute."], ["Bei Sonne bin ich gesprächiger.", "I'm more talkative when it's sunny."]],
};
export const lineOf = (id: string, n: number) => {
  const all = LINES[id] ?? [["…", "…"]];
  return L(...all[n % all.length]);
};
export const talkers = Object.keys(LINES);

const drawing = (id: string) => (id === "pigeon" ? art.pigeon : id === "printer" ? art.printer : art.item[SHOP.find((x) => x.id === id)?.art ?? ""] ?? "");
const title = (id: string, name: (id: string) => string) => (id === "pigeon" ? L("Taube Gudrun", "Gudrun the pigeon") : id === "printer" ? L("Der Drucker", "The printer") : name(id));

/** Changes only when something moves in or out, or somebody starts doing something else. */
export const officeKey = (s: RoomState) => [L("de", "en"), s.branch, s.owned.join(), s.season, s.happening?.id, s.intern ? 1 : 0, ...s.players.map((p) => `${p.id}${p.connected}${p.hat}${mood(s, p.id)}`)].join("|");

const mood = (s: RoomState, id: string) =>
  s.chief?.playerId === id ? "👔" : s.calls.some((c) => !c.ended && (c.playerId === id || c.duo?.id === id) && !s.hacks.some((h) => h.playerId === id && !h.result)) ? "☎️" : s.hacks.some((h) => h.playerId === id && !h.result) ? "💻" : "☕";

export function office(s: RoomState, name: (id: string) => string): string {
  const have = [...OFFICE_BASICS, ...s.owned.filter((id) => (SHOP.find((x) => x.id === id)?.branch ?? s.branch) === s.branch)];
  const sold = SHOP.filter((x) => !x.branch || x.branch === s.branch).length;
  const row = (ids: string[]) =>
    ids
      .filter((id) => have.includes(id))
      .map((id) => `<button class="thing t-${id}" data-act="poke" data-v="${id}" title="${title(id, name)}" aria-label="${title(id, name)}">${drawing(id)}</button>`)
      .join("");
  const bros = s.players
    .filter((p) => p.connected)
    .map((p) => `<span class="desk-bro ${mood(s, p.id) === "☕" ? "" : "busy"}">${art.bro(p.color, p.hair, 46, p.hat)}<i>${mood(s, p.id)}</i></span>`);
  if (s.intern) bros.push(`<span class="desk-bro busy">${art.intern(46)}<i>💻</i></span>`);
  return `<div class="room b-${s.branch} ${s.happening ? `ev-${s.happening.id}` : ""} ${s.happening?.id === "blackout" ? "dark" : ""}">
    <div class="shelf">${row(SHELF)}<span class="room-sign">${s.branch === "office" ? L("Euer Büro", "Your office") : `${BRANCHES[s.branch].emoji} ${BRANCHES[s.branch].name[uiLang()]}`} · 🛒 ${have.length - OFFICE_BASICS.length}/${sold}</span></div><div class="floor">${row(FLOOR.slice(0, 2))}<span class="desks">${bros.join("")}</span>${row(FLOOR.slice(2))}</div></div>`;
}

/** Lets a thing jump and say something. */
export function pokeThing(root: ParentNode, id: string, text: string) {
  const el = root.querySelector<HTMLElement>(`.thing.t-${CSS.escape(id)}`);
  if (!el) return;
  root.querySelectorAll(".bubble-say").forEach((x) => x.remove());
  el.classList.remove("boing");
  void el.offsetWidth;
  el.classList.add("boing");
  const say = document.createElement("span");
  say.className = "bubble-say";
  say.textContent = text;
  const room = el.closest<HTMLElement>(".room")!;
  room.append(say);
  // next to the thing (not on it), and inside the room
  const x = el.offsetLeft + el.offsetWidth / 2;
  say.style.left = `${Math.max(6, Math.min(room.clientWidth - say.offsetWidth - 6, x - say.offsetWidth / 2))}px`;
  const above = el.offsetTop - say.offsetHeight - 4;
  say.style.top = `${above >= 2 ? above : el.offsetTop + el.offsetHeight + 4}px`;
  setTimeout(() => say.remove(), 3600);
}
