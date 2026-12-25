/** Your office: everything you have bought stands around in it, and things talk when you tap them. */
import { PERSONAS, visitorOf, EGG_SAYS, petKind, stagesOf, EMOTES, CURIO, CURIO_KINDS, KRIMS, curioOf, curioPerks, type CurioKind, BRANCHES, OFFICE_BASICS, SHOP, type RoomState } from "@bros/shared";
import * as art from "./art";
import { decorStyle, windowOf } from "./decor";
import { drawProject } from "./project";
import { nest } from "./pets";
import { L, uiLang } from "./i18n";
import { logoSvg } from "./logo";

/** Where things stand; the rest is in the shop's order. */
const FLOOR = ["printer", "coffee", "dog", "carpet", "tube", "files", "snacks", "dining", "fan", "icecream", "generator", "antenna", "anchor", "boots", "scheme_gnome", "scheme_vacuum", "scheme_shadow", "scheme_stairs", "scheme_monday"];
const SHELF = ["pigeon", "cup", "clock", "portrait", "board", "disco", "pig", "twin", "parrot", "cactus", "radio", "tunnelradio", "headset", "goldphone", "orchestra", "scheme_goldfish", "scheme_cloud", "scheme_wifi", "scheme_echo", "earmuffs"];

/** What things say. The server picks a number, so everybody hears the same line. */
const LINES: Record<string, [de: string, en: string][]> = {
  project: [
    ["Vorsicht, frischer Beton!", "Careful, wet concrete!"],
    ["Baustelle. Eltern haften für ihre Praktikanten.", "Building site. Parents are liable for their interns."],
    ["Paul sagt, das soll so wackeln.", "Paul says it's supposed to wobble like that."],
    ["Hier fehlt noch eine Schraube. Oder zwölf.", "There's still a screw missing here. Or twelve."],
  ],
  pigeon: [["Taube Gudrun schaut dich an. Sie weiss alles.", "Gudrun the pigeon looks at you. She knows everything."], ["Gurr. (Das heisst: Mehr Brot.)", "Coo. (That means: more bread.)"], ["Gudrun hat ihr eigenes Callcenter. Es läuft besser.", "Gudrun runs her own call center. It's doing better."]],
  printer: [["Papierstau. In meinem Herzen.", "Paper jam. In my heart."], ["Ich drucke nur noch Katzen. Miau.", "I only print cats now. Meow."], ["Tinte leer. Ich habe sie getrunken.", "Out of ink. I drank it."], ["PIEP. Das war Absicht.", "BEEP. That was on purpose."]],
  cup: [["Ich stehe hier sehr gern. Drüben roch es nach Fax.", "I love it here. Over there it smelled of fax."], ["Bitte nicht aus mir trinken. Ausser ihr habt Kakao.", "Please don't drink out of me. Unless you have cocoa."], ["Schwipp hat mich gestreichelt. Es war unangenehm.", "Cuz used to stroke me. It was unpleasant."]],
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
  clock: [["Kuckuck! Es ist… irgendwann.", "Cuckoo! It's… some time."], ["Ich gehe vor. Aus Vorfreude.", "I'm running fast. Out of anticipation."], ["Der Kuckuck hat Mittagspause bis vier.", "The cuckoo is on his lunch break until four."]],
  board: [["Held der Woche: der Tacker.", "Hero of the week: the stapler."], ["Gesucht: ein Stift. Gefunden: 40 Deckel.", "Wanted: a pen. Found: 40 caps."], ["Hier hängt nur Gutes. Und eine Pizzakarte.", "Only good things hang here. And a pizza menu."]],
  dog: [["Wuff. Ich habe den Drucker im Auge.", "Woof. I've got my eye on the printer."], ["Waldemar bewacht einen Keks. Deinen Keks.", "Waldo is guarding a cookie. Your cookie."], ["Knurr! Ach, du bist's.", "Grr! Oh, it's you."]],
  carpet: [["Schuhe aus! Ausser du bist VIP.", "Shoes off! Unless you're a VIP."], ["Auf mir ist schon Gudrun gelaufen. Majestätisch.", "Gudrun has walked on me. Majestically."]],
  pig: [["Oink! Heute ist dein Tag. Oder morgen.", "Oink! Today is your day. Or tomorrow."], ["Ich bin kein Sparschwein. Ich gebe alles aus.", "I'm not a piggy bank. I spend it all."], ["Vierblättrig, dreistellig, zweideutig: Glück!", "Four leaves, three digits, two trotters: luck!"]],
  disco: [["Ich drehe mich nur um mich selbst.", "I only revolve around myself."], ["Feierabend? Für mich fängt es jetzt an!", "Closing time? I'm just getting started!"], ["Bitte einmal glitzern. Danke.", "One sparkle, please. Thank you."]],
  tube: [["*Schwupp* Da war ein Käsebrot drin.", "*Whoosh* There was a cheese sandwich in there."], ["Post für dich! Von dir. Von gestern.", "Mail for you! From you. From yesterday."]],
  twin: [["Ja? / Ja?", "Yes? / Yes?"], ["Leg du auf. / Nein, du!", "You hang up. / No, you!"]],
  portrait: [["Der Blick folgt dir. Auch aufs Klo.", "The eyes follow you. Even to the loo."], ["Der Schnauz ist aus echtem Öl.", "The moustache is made of real oil."], ["In echt bin ich grösser. Sagt Bruno.", "I'm taller in real life. Says Bruno."]],
  snacks: [["Klonk. Dein Keks hängt fest. Wie immer.", "Clunk. Your biscuit is stuck. As always."], ["Bitte passend zahlen. Ich merke mir Gesichter.", "Exact change, please. I remember faces."], ["Die Chili-Chips sind nichts für Anfänger.", "The chilli crisps aren't for beginners."]],
  files: [["Ich weiss, wer letzte Woche Geburtstag hatte. Du hast ihn vergessen.", "I know whose birthday it was last week. You forgot it."], ["Unter K: Kaktus. Unter C: auch Kaktus.", "Under C: cactus. Under K: also cactus."]],
  tunnelradio: [["Tschu-tschuuu. Das war kein Zug, das war ich.", "Choo-chooo. That wasn't a train, that was me."], ["Am Ende des Tunnels ist Licht. Ich habe nachgefragt.", "There's light at the end of the tunnel. I checked."]],
  dining: [["Heute: Buchstabensuppe. Bitte nicht im Tunnel lesen.", "Today: alphabet soup. Please don't read it in the tunnel."], ["Der Koch rührt nur in Kurven.", "The cook only stirs in bends."]],
  fan: [["Bitte nicht mit Konfetti füttern.", "Please don't feed me confetti."], ["Volker sagt den ganzen Tag nur Nein. Er dreht den Kopf.", "All day long Finn just says no. He's turning his head."]],
  icecream: [["Heute im Angebot: Vanille-Lava.", "Today's special: vanilla lava."], ["Bing! Eine Kugel Mut.", "Ding! One scoop of courage."]],
  scheme_cloud: [["Ich bin gar nicht voll. Ich habe nur viel gegessen.", "I'm not full at all. I just had a big lunch."], ["Morgen regne ich über der Buchhaltung.", "Tomorrow I'll rain on accounting."]],
  scheme_goldfish: [["Blubb. Wo ist mein Pokal?", "Blub. Where is my trophy?"], ["Er hat vergessen, was er sagen wollte.", "He forgot what he wanted to say."]],
  scheme_gnome: [["Der Koffer ist gepackt. Es fehlt nur der Mut.", "The suitcase is packed. Only the courage is missing."], ["Er lernt schon eine Fremdsprache: Zwergisch mit Akzent.", "He's learning a foreign language: gnomish with an accent."]],
  scheme_vacuum: [["Hast du den Besen gesehen? Sieht er nicht toll aus?", "Have you seen the broom? Doesn't it look great?"], ["Seufz. Ich sauge heute nur Liebesbriefe.", "Sigh. I only pick up love letters today."]],
  scheme_stairs: [["Aufwärts! Immer aufwärts!", "Upwards! Always upwards!"], ["Runter? Kenne ich nicht.", "Down? Never heard of it."]],
  scheme_monday: [["Tropf. Tropf. Meeting.", "Drip. Drip. Meeting."], ["Ich bin eigentlich ganz nett. Ab Dienstag.", "I'm really quite nice. From Tuesday on."]],
  scheme_wifi: [["Zzz … fünf Balken … zzz …", "Zzz … five bars … zzz …"], ["Wo bin ich? Beim Nachbarn? Schon wieder?", "Where am I? At the neighbours'? Again?"]],
  scheme_echo: [["Ich sage nichts mehr. Mehr. Mehr.", "I'm not saying anything any more. More. More."], ["Mein letztes Wort: Wort. Wort.", "My last word: word. Word."]],
  scheme_shadow: [["Ich parke hier nur kurz.", "I'm only parking here for a minute."], ["Bei Sonne bin ich gesprächiger.", "I'm more talkative when it's sunny."]],
};
export const lineOf = (id: string, n: number, S?: RoomState | null) => {
  const pet = /^pet\d$/.test(id) ? petKind(S?.nest.pets[Number(id[3])]?.id) : undefined;
  if (id === "visitor") { const say = visitorOf(S?.visitor?.id)?.says[n % 3]; return say ? L(say.de, say.en) : "…"; }
  const all = (id === "egg" ? EGG_SAYS : pet?.says) ?? LINES[id] ?? [["…", "…"]];
  return L(...all[n % all.length]);
};
export const talkers = Object.keys(LINES);

export const drawing = (id: string): string => (id === "pigeon" ? art.pigeon : id === "printer" ? art.printer : id === "cup" ? art.cup : art.item[SHOP.find((x) => x.id === id)?.art ?? ""] ?? "");
const title = (id: string, name: (id: string) => string) => (id === "pigeon" ? L("Taube Gudrun", "Gudrun the pigeon") : id === "printer" ? L("Der Drucker", "The printer") : id === "cup" ? L("Der Wanderpokal", "The challenge cup") : id === "project" ? L("Euer Grossprojekt", "Your big project") : name(id));

/** Changes only when something moves in or out, or somebody starts doing something else. */
export const officeKey = (s: RoomState) => [L("de", "en"), s.branch, s.duel.cup, s.logo, s.visitor?.id, JSON.stringify(s.decor), s.project, JSON.stringify([s.built, s.nest, s.hunt?.clues.length, s.hunt?.won]), s.owned.join(), s.cabinet.map((x) => x.id).join(), s.wish, s.day, s.season, s.happening?.id, s.intern ? 1 : 0, ...s.players.map((p) => `${p.id}${p.connected}${p.hat}${mood(s, p.id)}`)].join("|");

const mood = (s: RoomState, id: string) =>
  s.chief?.playerId === id ? "👔" : s.calls.some((c) => !c.ended && (c.playerId === id || c.duo?.id === id) && !s.hacks.some((h) => h.playerId === id && !h.result)) ? "☎️" : s.hacks.some((h) => h.playerId === id && !h.result) ? "💻" : "☕";

export function office(s: RoomState, name: (id: string) => string, me = ""): string {
  const broTitle = (id: string) => (id === me ? L("Das bist du: Mach eine Geste", "That's you: make a gesture") : L("High Five!", "High five!"));
  const have = [...OFFICE_BASICS, ...(s.duel.cup === "us" ? ["cup"] : []), ...s.owned.filter((id) => (SHOP.find((x) => x.id === id)?.branch ?? s.branch) === s.branch)];
  const sold = SHOP.filter((x) => !x.branch || x.branch === s.branch).length;
  const row = (ids: string[]) =>
    ids
      .map((id) => `<button class="thing t-${id}" data-act="${id === "snacks" ? "snacks" : "poke"}" data-v="${id}" title="${title(id, name)}" aria-label="${title(id, name)}">${id === "pigeon" && s.branch === "office" ? windowOf(s.decor.view) : drawing(id)}</button>`)
      .join("");
  const bros = s.players
    .filter((p) => p.connected)
    .map((p) => `<button class="desk-bro ${mood(s, p.id) === "☕" ? "" : "busy"}" data-act="bro" data-v="${p.id}" data-bro="${p.id}" title="${broTitle(p.id)}" aria-label="${broTitle(p.id)}">${art.bro(p.color, p.hair, 46, p.hat)}<i>${mood(s, p.id)}</i></button>`);
  const guest = s.visitor && PERSONAS.find((x) => x.id === s.visitor!.id);
  const chair = !guest ? "" : `<button class="thing t-visitor ${s.visitor!.told < 3 ? "wants" : ""}" data-act="poke" data-v="visitor" title="${L("Zu Besuch: antippen und plaudern", "Visiting: tap for a chat")}" aria-label="${L("Zu Besuch: antippen und plaudern", "Visiting: tap for a chat")}">${art.inArmchair(guest.avatar)}</button>`;
  if (s.intern) bros.push(`<button class="desk-bro busy" data-act="bro" data-v="paul" data-bro="paul" title="${broTitle("paul")}" aria-label="${broTitle("paul")}">${art.intern(46)}<i>💻</i></button>`);
  // a full office gets a second shelf, and a second row on the floor
  const rows = (ids: string[], most: number) => {
    const here = ids.filter((id) => have.includes(id));
    const n = Math.max(1, Math.ceil(here.length / most));
    return Array.from({ length: n }, (_, i) => here.slice(Math.round((i * here.length) / n), Math.round(((i + 1) * here.length) / n)));
  };
  const site = s.project && s.branch === "office" ? `<button class="thing t-project yard" data-act="poke" data-v="project" title="${title("project", name)}" aria-label="${title("project", name)}">${drawProject(s.project, stagesOf(s.built, s.project), 74)}</button>` : "";
  const shelves = rows(SHELF, 9);
  const floors = rows(FLOOR, 6);
  const mine = s.branch === "office";
  const sign = `<${mine ? `button type="button" data-act="decor" title="${L("Renovieren", "Redecorate")}"` : "span"} class="room-sign">${logoSvg(s.logo, 18)}${mine ? "🎨 " : ""}${mine ? L("Euer Büro", "Your office") : `${BRANCHES[s.branch].emoji} ${BRANCHES[s.branch].name[uiLang()]}`} · 🛒 ${have.length - OFFICE_BASICS.length - (s.duel.cup === "us" ? 1 : 0)}/${sold}</${mine ? "button" : "span"}>`;
  return `<div style="${mine ? decorStyle(s.decor) : ""}" class="room b-${s.branch} ${mine ? "own" : ""} ${s.happening ? `ev-${s.happening.id}` : ""} ${s.happening?.id === "blackout" ? "dark" : ""}">
    ${mine ? `<i class="garland"></i>` : ""}${site}${shelves.map((ids, i) => `<div class="shelf">${row(ids)}${i === shelves.length - 1 ? sign : ""}</div>`).join("")}${floors.map((ids, i) => `<div class="floor">${i < floors.length - 1 ? row(ids) : `${chair}${row(ids.slice(0, 2))}<span class="desks">${bros.join("")}</span>${row(ids.slice(2))}${nest(s)}${s.hunt && !s.hunt.won ? `<button class="thing t-map" data-act="map" title="${L("Die Schatzkarte", "The treasure map")}" aria-label="${L("Die Schatzkarte", "The treasure map")}"><span>🗺️</span><i>${s.hunt.clues.length}/4</i></button>` : ""}`}</div>`).join("")}</div>${vitrine(s)}`;
}

/** The cabinet of curiosities: a compartment for each kind, lit up as soon as there are three. */
function vitrine(s: RoomState): string {
  if (s.mode === "daily" || (s.day < CURIO.fromDay && !s.cabinet.length)) return "";
  const lang = uiLang();
  const lit = curioPerks(s.cabinet);
  return `<div class="vitrine">${(Object.keys(CURIO_KINDS) as CurioKind[]).map((k) => {
    const kind = CURIO_KINDS[k];
    const here = s.cabinet.flatMap((x) => (curioOf(x.id)?.kind === k ? [curioOf(x.id)!] : []));
    const tip = `${kind.name[lang]} ${here.length}/${CURIO.set}: ${kind.perk[lang]}. ${kind.text[lang]}${s.wish === k ? ` · ${KRIMS[lang].name}: ×${CURIO.wish}` : ""}`;
    return `<div class="${lit.includes(k) ? "lit" : ""}" title="${tip}"><small>${kind.emoji} ${lit.includes(k) ? kind.perk[lang] : kind.name[lang]}</small>${s.wish === k ? "<i>👒</i>" : ""}<span>${here.map((x) => `<b title="${x.name[lang]}">${x.emoji}</b>`).join("")}${"<em></em>".repeat(Math.max(0, CURIO.set - here.length))}</span></div>`;
  }).join("")}</div>`;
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

/** The gestures to choose from, next to my own Bro. */
export function emoteBar(box: HTMLElement) {
  const old = box.querySelector(".emotes");
  document.querySelectorAll(".emotes").forEach((x) => x.remove());
  if (old) return; // a second tap closes it
  const el = document.createElement("div");
  el.className = "emotes";
  el.innerHTML = EMOTES.map((x) => `<button type="button" data-act="emote" data-v="${x.id}" title="${L(x.de, x.en)}" aria-label="${L(x.de, x.en)}">${x.emoji}</button>`).join("");
  box.append(el);
  setTimeout(() => el.remove(), 7000);
}
/** Lets every picture of this Bro on the screen move. True if there is one. */
export function moveBro(id: string, how: string, emoji: string): boolean {
  const all = document.querySelectorAll<HTMLElement>(`[data-bro="${CSS.escape(id)}"]`);
  for (const el of all) {
    el.querySelector(".em-pop")?.remove();
    for (const c of [...el.classList]) if (c.startsWith("em-")) el.classList.remove(c);
    void el.offsetWidth;
    el.classList.add(`em-${how}`);
    const pop = document.createElement("span");
    pop.className = "em-pop";
    pop.textContent = emoji;
    el.append(pop);
    setTimeout(() => (pop.remove(), el.classList.remove(`em-${how}`)), 2300);
  }
  return all.length > 0;
}
