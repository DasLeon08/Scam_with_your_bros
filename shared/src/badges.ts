/**
 * The wall of badges: what stays when the album is full. Most of them are for a moment, not for hard work.
 * The browser of each player counts for itself by comparing what it sees (nobody gains anything by cheating).
 */
import { ZONES } from "./flight";
import { GHOST } from "./ghost";
import { HACK_KINDS } from "./hackgames";
import { mottoDef } from "./mottos";
import { PROJECT } from "./projects";
import type { GameEvent, RoomState } from "./protocol";

type Text = { title: string; how: string };
export interface Badge {
  /** Secret ones: a riddle until they are found. */
  riddle?: { de: string; en: string };
  id: string;
  emoji: string;
  group: "phone" | "office" | "team" | "secret";
  rim: "bronze" | "silver" | "gold";
  /** How often (or how many different ones). */
  goal: number;
  de: Text;
  en: Text;
}
const b = (group: Badge["group"], rim: Badge["rim"], id: string, emoji: string, goal: number, de: [string, string], en: [string, string], riddle?: Badge["riddle"]): Badge => ({ id, emoji, group, rim, goal, riddle, de: { title: de[0], how: de[1] }, en: { title: en[0], how: en[1] } });

export const BADGES: Badge[] = [
  b("phone", "bronze", "first", "🐣", 1, ["Erste Lüge", "Schliess deinen ersten Deal ab"], ["First Fib", "Close your first deal"]),
  b("phone", "silver", "wins", "📞", 25, ["Heiser", "Schliess 25 Deals ab"], ["Hoarse", "Close 25 deals"]),
  b("phone", "gold", "throat", "👑", 100, ["Goldkehle", "Schliess 100 Deals ab"], ["Golden Throat", "Close 100 deals"]),
  b("phone", "silver", "places", "🍕", 4, ["Multitalent", "Spiel bei vier verschiedenen Verwählten überzeugend mit"], ["Jack of All Trades", "Play along convincingly with four different wrong numbers"]),
  b("office", "silver", "human", "🙋", 1, ["Ein Mensch!", "Besiegt die Hotline ohne eine einzige falsche Taste"], ["A Human!", "Beat the hotline without a single wrong key"]),
  b("team", "bronze", "photo", "📸", 1, ["Bitte lächeln", "Sei auf einem Teamfoto"], ["Say Cheese", "Be in a team photo"]),
  b("team", "silver", "quiz", "🧠", 1, ["Streber", "Beantworte in Brunos Quiz jede Frage richtig"], ["Swot", "Answer every question in Bruno's quiz right"]),
  b("team", "silver", "treasure", "🗺️", 1, ["Schatzgräber", "Finde den Schatz von Käpt'n Bros"], ["Treasure Hunter", "Find Captain Bro's treasure"]),
  b("secret", "gold", "nose", "👃", 1, ["Riecher", "Finde den Schatz mit höchstens zwei Hinweisen"], ["Good Nose", "Find the treasure with two clues at most"], { de: "Wer braucht schon die ganze Karte?", en: "Who needs the whole map?" }),
  b("office", "silver", "standins", "👵", 4, ["Unter vielen Chefs", "Arbeite für alle vier Vertretungen von Bruno"], ["Many Bosses", "Work for all four people who stand in for Bruno"]),
  b("office", "silver", "toss", "🗑️", 1, ["Papiertiger", "Trefft im Pausenraum zehnmal in Folge"], ["Paper Tiger", "Hit the bin ten times in a row in the break room"]),
  b("phone", "gold", "rush", "🌩️", 1, ["Blitzableiter", "Schafft am heissen Draht eine Serie von 20"], ["Lightning Rod", "Reach a combo of 20 on the hot line"]),
  b("team", "gold", "cup", "🏆", 1, ["Pokalsieger", "Gewinnt den Wanderpokal gegen Schwipp & Schwager"], ["Cup Winner", "Win the challenge cup against Cuz & Cousin"]),
  b("team", "silver", "parcel", "📦", 3, ["Röntgenblick", "Errate dreimal, was im Paket ohne Absender ist"], ["X-Ray Eyes", "Guess three times what's in the parcel without a sender"]),
  b("team", "silver", "escape", "🔐", 1, ["Ausbrecher", "Entkommt nachts aus dem Büro, ohne Paul anzurufen"], ["Escape Artist", "Escape from the office at night without ringing up Paul"]),
  b("office", "silver", "resist", "🛑", 1, ["Eiserner Wille", "Lasst den roten Knopf eine Schicht lang in Ruhe"], ["Iron Will", "Leave the red button alone for a whole shift"]),
  b("office", "bronze", "press", "🔴", 1, ["Ups", "Drück den roten Knopf"], ["Oops", "Press the red button"]),
  b("team", "gold", "voice", "🎤", 1, ["Goldene Kehle", "Singt ein Lied zu 92 % richtig"], ["Golden Voice", "Sing a song 92% right"]),
  b("office", "bronze", "decor", "🖌️", 5, ["Frisch gestrichen", "Probier fünf Tapeten, Böden, Aussichten oder Girlanden aus"], ["Freshly Painted", "Try five wallpapers, floors, views or garlands"]),
  b("office", "silver", "cloudnine", "🪶", 1, ["Über den Wolken", "Fliegt mit Gudrun 220 Meter hoch"], ["Above the Clouds", "Fly 220 metres high with Gudrun"]),
  b("phone", "silver", "nightsight", "🔦", 1, ["Nachtsicht", "Fünf Kerzen in einer Geisterstunde"], ["Night Vision", "Five candles in one ghost hour"]),
  b("phone", "bronze", "snacks", "🍫", 6, ["Mit vollem Mund", "Probier alle sechs Snacks aus dem Automaten"], ["Mouth Full", "Try all six snacks from the machine"]),
  b("office", "silver", "hatch", "🥚", 1, ["Glucke", "Lass ein Ei schlüpfen"], ["Mother Hen", "Hatch an egg"]),
  b("office", "gold", "zoo", "🐾", 4, ["Bürozoo", "Finde vier verschiedene Haustiere"], ["Office Zoo", "Find four different pets"]),
  b("office", "gold", "builder", "🏗️", 1, ["Richtfest", "Stellt ein Grossprojekt fertig"], ["Topping Out", "Finish a big project"]),
  b("office", "silver", "styles", "🎹", 5, ["Hofkomponist", "Spiel Schichten mit fünf verschiedenen Warteschleifen"], ["Court Composer", "Play shifts with five different kinds of hold music"]),
  b("phone", "silver", "tape", "📼", 8, ["Ganz Ohr", "Ruf achtmal zurück und wisse sofort, worum es ging"], ["All Ears", "Call back eight times and know at once what it was about"]),
  b("phone", "silver", "quick", "⚡", 1, ["Kurz und schmerzlos", "Schliess einen Deal mit höchstens vier Sätzen ab"], ["Short and Sweet", "Close a deal with four sentences at most"]),
  b("phone", "bronze", "novel", "🐌", 1, ["Roman in Fortsetzungen", "Schliess einen Deal nach zwölf Sätzen oder mehr ab"], ["Serial Novel", "Close a deal after twelve sentences or more"]),
  b("phone", "gold", "abyss", "🪂", 1, ["Vom Abgrund zurück", "Rette ein Gespräch, in dem das Vertrauen bei 8 % oder tiefer war"], ["Back from the Brink", "Save a call in which trust had been at 8% or lower"]),
  b("phone", "silver", "buzzer", "⏰", 1, ["Auf den letzten Drücker", "Schliess einen Deal in den letzten zehn Sekunden eines Gesprächs ab"], ["Buzzer Beater", "Close a deal in the last ten seconds of a call"]),
  b("phone", "gold", "freestyle", "🎷", 1, ["Freestyle", "Schliess einen Deal ab, ohne einen einzigen Vorschlag zu benutzen"], ["Freestyle", "Close a deal without using a single suggestion"]),
  b("phone", "gold", "jackpot", "💰", 1, ["Vierstellig", "Hol 1000 Bro-Bucks oder mehr mit einem einzigen Anruf"], ["Four Figures", "Get 1000 Bro-Bucks or more with a single call"]),
  b("phone", "bronze", "bargain", "🪙", 1, ["Schnäppchen", "Verkauf etwas für 100 Bro-Bucks oder weniger"], ["Bargain", "Sell something for 100 Bro-Bucks or less"]),
  b("phone", "silver", "vips", "💎", 5, ["Roter Teppich", "Überzeug fünf VIPs"], ["Red Carpet", "Convince five VIPs"]),
  b("phone", "gold", "pairs", "💞", 3, ["Paartherapie", "Bring drei verschiedene Paare dazu, sich einmal einig zu sein"], ["Couples Therapy", "Get three different pairs to agree for once"]),
  b("phone", "silver", "schemes", "🎭", 8, ["Bauchladen", "Verkauf acht verschiedene Maschen"], ["Hawker's Tray", "Sell eight different schemes"]),
  b("phone", "gold", "angel", "😇", 1, ["Engelsgeduld", "Bring Reklamations-Rita dazu, zufrieden zu sein"], ["Patience of a Saint", "Make Complaints Rita content"]),
  b("phone", "bronze", "hangups", "🦏", 20, ["Dickes Fell", "Zwanzig Leute haben bei dir aufgelegt. Steh wieder auf"], ["Thick Skin", "Twenty people hung up on you. Get up again"]),
  b("phone", "silver", "langs", "🌍", 2, ["Zweisprachig", "Schliess einen Deal auf Deutsch und einen auf Englisch ab"], ["Bilingual", "Close a deal in German and one in English"]),

  b("office", "bronze", "hacks", "💻", 15, ["Flinke Finger", "Schaff 15 Minispiele"], ["Nimble Fingers", "Win 15 minigames"]),
  b("office", "gold", "hackkinds", "🕹️", HACK_KINDS.length, ["Spielhalle", "Schaff jedes Minispiel einmal"], ["Arcade", "Win every minigame once"]),
  b("office", "gold", "clean", "🧼", 1, ["Weisse Weste", "Fünf Sterne, und niemand hat bei dir aufgelegt (mindestens drei Deals)"], ["Clean Slate", "Five stars, and nobody hung up on you (three deals at least)"]),
  b("office", "bronze", "pigeon", "🐦", 25, ["Gudruns Liebling", "Stups Taube Gudrun 25 Mal an"], ["Gudrun's Favourite", "Poke Gudrun the pigeon 25 times"]),
  b("office", "silver", "mottos", "🗓️", 20, ["Prinzipientreu", "Halte dich in 20 Sätzen ans Motto des Tages"], ["Principled", "Stick to the motto of the day in 20 sentences"]),
  b("office", "silver", "courses", "🎓", 8, ["Diplom-Tapete", "Besuch acht verschiedene Fortbildungen"], ["Diploma Wallpaper", "Take eight different courses"]),
  b("office", "gold", "branches", "🧳", 3, ["Dienstreise", "Beende Schichten in drei verschiedenen Filialen, das Hauptbüro zählt nicht"], ["Business Trip", "Finish shifts at three different branches; the main office doesn't count"]),
  b("office", "silver", "veteran", "🪑", 1, ["Inventar", "Beende Tag 7"], ["Part of the Furniture", "Finish day 7"]),

  b("office", "silver", "curios", "🏺", 8, ["Museumsdirektor", "Holt acht verschiedene Kuriositäten in die Vitrine"], ["Museum Director", "Get eight different curiosities into the cabinet"]),
  b("office", "gold", "flea", "👒", 1, ["Marktschreier", "Verkauft Frau Krimskrams ein Stück für 600 Bro-Bucks oder mehr"], ["Market Crier", "Sell Mrs Knickknack a piece for 600 Bro-Bucks or more"]),

  b("team", "silver", "roles", "🩺", 4, ["Das Ensemble", "Schliess Deals in allen vier Rollen beim Weiterverbinden ab"], ["The Ensemble", "Close deals in all four roles after being put through"]),
  b("team", "silver", "duos", "👯", 3, ["Zweistimmig", "Schliess drei Deals zu zweit am Telefon ab"], ["In Harmony", "Close three deals with two of you on the phone"]),
  b("team", "bronze", "horns", "📯", 50, ["Nervensäge", "Drück 50 Mal auf die Soundtafel"], ["Pain in the Ear", "Use the soundboard 50 times"]),
  b("team", "gold", "steady", "🧰", 1, ["Ruhige Hand", "Repariert ein Gerät ohne einen einzigen Fehler"], ["Steady Hand", "Repair an appliance without a single mistake"]),
  b("team", "gold", "golden", "📜", 1, ["Goldener Satz", "Schreib den besten Satz bei Stille Post"], ["Golden Sentence", "Write the best sentence in Pass It On"]),
  b("team", "gold", "florist", "🌷", 1, ["Grüner Daumen", "Übersteht die Inspektion ohne einen einzigen Fehler"], ["Green Fingers", "Get through the inspection without a single mistake"]),
  b("team", "silver", "crowd", "🎉", 1, ["Volles Haus", "Beende eine Schicht mit fünf Bros oder mehr"], ["Full House", "Finish a shift with five Bros or more"]),

  b("secret", "silver", "hiccup", "🫢", 1, ["Hicks!", "Ein Deal trotz Schluckauf"], ["Hic!", "A deal in spite of the hiccups"], { de: "Halt die Luft an und trink ein Glas Wasser. Oder verkauf einfach weiter.", en: "Hold your breath and drink a glass of water. Or just go on selling." }),
  b("secret", "gold", "backwards", "🙃", 1, ["!sträwkcüR", "Ein Deal, während alles rückwärts läuft"], ["!sdrawkcaB", "A deal while everything runs backwards"], { de: "?thcin ud tshetsreV", en: ".siht daer nac uoY" }),
  b("secret", "bronze", "manners", "🫖", 1, ["Gute Kinderstube", "Bitte und Danke im selben Gespräch, und dann noch verkauft"], ["Good Manners", "Please and thank you in the same call, and sold it, too"], { de: "Zwei Zauberwörter, die jede Oma gern hört.", en: "Two magic words every granny likes to hear." }),
  b("secret", "silver", "caps", "📢", 1, ["FESTSTELLTASTE", "EIN DEAL NUR IN GROSSBUCHSTABEN"], ["CAPS LOCK", "A DEAL IN CAPITAL LETTERS ONLY"], { de: "SPRICH LAUTER, ICH HÖRE SCHLECHT!", en: "SPEAK UP, I'M HARD OF HEARING!" }),
  b("secret", "bronze", "night", "🦉", 1, ["Nachteule", "Eine Schicht zwischen Mitternacht und fünf Uhr beendet"], ["Night Owl", "Finished a shift between midnight and five"], { de: "Bruno schläft längst. Und du?", en: "Bruno has been asleep for hours. And you?" }),
  b("secret", "bronze", "zero", "🕳️", 1, ["Nullrunde", "Eine ganze Schicht, null Bro-Bucks. Respekt"], ["Zero Hero", "A whole shift, zero Bro-Bucks. Respect"], { de: "Weniger geht nicht.", en: "It doesn't get any lower." }),
  b("secret", "bronze", "trapped", "🪤", 1, ["Selbst hereingefallen", "Bei einem Schwindler zurückgerufen"], ["Fell for It", "Called a swindler back"], { de: "Wer andern eine Grube gräbt …", en: "The biter bit." }),
  b("secret", "silver", "baited", "🎣", 3, ["Dreimal angebissen", "Drei Scambaiter haben dich drangekriegt"], ["Hook, Line and Sinker", "Three scambaiters have got you"], { de: "Aller guten Dinge sind drei. Aller schlechten auch.", en: "All good things come in threes. So do the bad ones." }),
];
export const badgeOf = (id: unknown): Badge | undefined => BADGES.find((x) => x.id === id);

export interface BadgeBook {
  /** How often something has happened. */
  tally: Record<string, number>;
  /** The different ones. */
  sets: Record<string, string[]>;
  /** Badge → the day it was won. */
  won: Record<string, string>;
}
export const emptyBook = (): BadgeBook => ({ tally: {}, sets: {}, won: {} });
/** "throat" counts the same thing as "wins". */
const SOURCE: Record<string, string> = { first: "wins", throat: "wins" };
export const badgeCount = (book: BadgeBook, x: Badge): number => {
  const key = SOURCE[x.id] ?? x.id;
  return Math.min(x.goal, book.won[x.id] ? x.goal : (book.sets[key]?.length ?? book.tally[key] ?? 0));
};

const loud = (t: string) => /\p{L}/u.test(t) && t === t.toUpperCase();

/** Looks over the player's shoulder: tell it every state and every event, and it tells which badges are new. */
export class BadgeWatcher {
  private prev: RoomState | null = null;
  /** Per call: the lowest trust so far, and every sentence that was suggested. */
  private calls = new Map<string, { low: number; tips: Set<string> }>();
  /** Sentences that followed the motto and have been counted. */
  private kept = new Set<string>();
  constructor(
    readonly book: BadgeBook,
    private today: () => string,
  ) {}

  /** Another room: nothing to compare with. */
  reset() {
    this.prev = null;
    this.calls.clear();
    this.kept.clear();
  }

  state(next: RoomState, me: string, hour: number): Badge[] {
    const prev = this.prev;
    this.prev = next;
    for (const c of next.calls) {
      const m = this.calls.get(c.id) ?? { low: 100, tips: new Set<string>() };
      this.calls.set(c.id, m);
      if (!c.ended) m.low = Math.min(m.low, c.trust);
      for (const x of c.suggest) m.tips.add(x);
    }
    if (!prev || prev.code !== next.code) return [];
    if ((next.rush?.best ?? 0) >= 20 && (prev.rush?.best ?? 0) < 20) this.bump("rush");
    if (next.toss.streak >= 10 && prev.toss.streak < 10) this.bump("toss");
    if (next.review?.rival?.cup === "us" && !prev.review) this.bump("cup");
    if (next.evening?.parcel?.was && prev.evening?.parcel && !prev.evening.parcel.was && next.evening.parcel.said === next.evening.parcel.was) this.bump("parcel");
    if (next.escape?.stage === "end" && prev.escape?.stage === "play" && next.escape.result?.won && !next.escape.hints) this.bump("escape");
    if (next.sing?.stage === "end" && prev.sing?.stage === "sing" && (next.sing.result?.share ?? 0) >= 92) this.bump("voice");
    if (next.flight?.stage === "end" && prev.flight?.stage === "fly" && (next.flight.result?.metres ?? 0) >= ZONES[2].from) this.bump("cloudnine");
    const before = new Map(prev.calls.map((c) => [c.id, c]));
    if (next.motto) {
      const sign = mottoDef(next.motto.id).emoji;
      for (const c of next.calls)
        for (const m of c.messages) {
          const key = `${c.id}:${m.at}`;
          if (m.playerId !== me || this.kept.has(key) || !m.notes?.some((n) => n.startsWith("+") && n.endsWith(sign))) continue;
          this.kept.add(key);
          this.bump("mottos");
        }
    }
    for (const c of next.calls) {
      const old = before.get(c.id);
      if (!c.ended || !old || old.ended || (c.playerId !== me && c.duo?.id !== me)) continue;
      if (c.outcome === "hangup" && c.playerId === me) this.bump("hangups");
      if (c.outcome === "baited" && c.playerId === me) this.bump("baited");
      if (c.outcome === "calmed") this.bump("angel");
      if (c.outcome === "played" && c.place) this.add("places", c.place.id);
      if (c.outcome === "paid") this.sold(next, c, me);
    }
    for (const h of next.hacks) {
      if (h.playerId !== me || h.result !== "win" || prev.hacks.find((x) => x.callId === h.callId && x.playerId === me)?.result === "win") continue;
      this.bump("hacks");
      this.add("hackkinds", h.kind);
    }
    if (next.happening?.menu?.stage === "human" && !next.happening.menu.wrong && prev.happening?.menu?.stage === "menu") this.bump("human");
    // everybody at the office was a florist
    if (next.happening?.inspect?.end === "perfect" && prev.happening?.inspect?.end !== "perfect") this.bump("florist");
    if (next.phase === "review" && prev.phase !== "review" && next.review) {
      const r = next.review;
      const mine = r.rows.find((x) => x.playerId === me);
      if (mine) {
        if (r.stars === 5 && mine.stats.hangups === 0 && mine.stats.wins >= 3) this.bump("clean");
        if (r.bucks <= 0) this.bump("zero");
        if (hour < 5) this.bump("night");
        if (r.day >= 7 && !r.daily) this.bump("veteran");
        if (r.rows.length >= 5) this.bump("crowd");
        if (next.branch !== "office") this.add("branches", next.branch);
      }
    }
    if (next.quiz?.over && !prev.quiz?.over && (next.quiz.scores[me] ?? 0) >= next.quiz.of) this.bump("quiz");
    if (next.nest.fresh && !prev.nest?.fresh) {
      this.bump("hatch");
      this.add("zoo", next.nest.pets[next.nest.fresh.index].id);
    }
    if (next.phase === "review" && next.standin) this.add("standins", next.standin);
    if (next.phase === "day" && next.hold) this.add("styles", next.hold);
    if (next.phase !== "lobby") for (const id of next.courses) this.add("courses", id);
    if (next.repair && prev.repair && next.repair.results.length > prev.repair.results.length) {
      const last = next.repair.results.at(-1)!;
      if (last.won && !last.strikes) this.bump("steady");
    }
    if (next.post?.stage === "end" && prev.post && prev.post.stage !== "end") {
      const lines = next.post.stories.flatMap((s) => s.lines);
      const most = Math.max(...lines.map((l) => l.hearts.length));
      // like the golden sentence on the screen: the first one with the most hearts
      if (most > 0 && lines.find((l) => l.hearts.length === most)?.playerId === me) this.bump("golden");
    }
    return this.fresh();
  }

  event(e: GameEvent, me: string): Badge[] {
    if (e.kind === "horn" && e.playerId === me) this.bump("horns");
    if (e.kind === "photo") this.bump("photo");
    if (e.kind === "resisted") this.bump("resist");
    if (e.kind === "pressed" && e.playerId === me) this.bump("press");
    if (e.kind === "decor" && e.playerId === me) this.add("decor", `${e.part}/${e.id}`);
    if (e.kind === "guess" && e.candles >= GHOST.candles) this.bump("nightsight");
    if (e.kind === "snack" && e.playerId === me) this.add("snacks", e.id);
    if (e.kind === "dug" && e.amount) {
      this.bump("treasure");
      if (e.clues <= 2) this.bump("nose");
    }
    if (e.kind === "built" && e.mishap < 0 && e.stage >= PROJECT.costs.length) this.bump("builder");
    if (e.kind === "tape" && e.playerId === me && e.what === "right") this.bump("tape");
    if (e.kind === "tape" && e.playerId === me && e.what === "trap") this.bump("trapped");
    // the cabinet belongs to everybody
    if (e.kind === "curio" && !e.price) this.add("curios", e.id);
    if (e.kind === "curio" && e.price >= 600) this.bump("flea");
    if (e.kind === "poke" && e.playerId === me && e.id === "pigeon") this.bump("pigeon");
    return this.fresh();
  }

  private sold(s: RoomState, c: RoomState["calls"][number], me: string) {
    const amount = c.amount ?? 0;
    this.bump("wins");
    this.add("langs", s.lang);
    if (c.schemeId) this.add("schemes", c.schemeId.startsWith("custom:") ? "custom" : c.schemeId);
    if (c.turns <= 4) this.bump("quick");
    if (c.turns >= 12) this.bump("novel");
    if ((this.calls.get(c.id)?.low ?? 100) <= 8) this.bump("abyss");
    if (c.endsAt && (c.endedAt ?? s.now) >= c.endsAt - 10_000) this.bump("buzzer");
    if (amount >= 1000) this.bump("jackpot");
    if (amount > 0 && amount <= 100) this.bump("bargain");
    if (c.vip) this.bump("vips");
    if (c.pair) this.add("pairs", c.personaId);
    if (c.duo) this.bump("duos");
    if (c.role?.playerId === me) this.add("roles", c.role.id);
    if (s.happening?.id === "hiccup") this.bump("hiccup");
    if (s.happening?.id === "backwards") this.bump("backwards");
    const mine = c.messages.filter((m) => m.from === "player" && m.playerId === me && !m.story).map((m) => m.text);
    if (mine.length < 3) return;
    const all = mine.join(" ").toLowerCase();
    if (/\b(bitte|please)\b/.test(all) && /\b(danke|thanks|thank you)\b/.test(all)) this.bump("manners");
    if (mine.every(loud)) this.bump("caps");
    const tips = this.calls.get(c.id)?.tips;
    if (s.happening?.id !== "hiccup" && mine.every((x) => !tips?.has(x))) this.bump("freestyle");
  }

  private bump(key: string, n = 1) {
    this.book.tally[key] = (this.book.tally[key] ?? 0) + n;
  }
  private add(key: string, member: string) {
    const set = (this.book.sets[key] ??= []);
    if (!set.includes(member)) set.push(member);
  }
  private fresh(): Badge[] {
    const got = BADGES.filter((x) => !this.book.won[x.id] && badgeCount(this.book, x) >= x.goal);
    for (const x of got) this.book.won[x.id] = this.today();
    return got;
  }
}

/** What a browser has stored: only what is really one of the badges. */
export function cleanBook(x: unknown): BadgeBook {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const entries = (y: unknown) => Object.entries(y && typeof y === "object" ? y : {});
  return {
    tally: Object.fromEntries(entries(o.tally).filter(([, n]) => typeof n === "number" && Number.isFinite(n) && n > 0)) as Record<string, number>,
    sets: Object.fromEntries(entries(o.sets).filter(([, l]) => Array.isArray(l)).map(([k, l]) => [k, [...new Set((l as unknown[]).filter((m): m is string => typeof m === "string"))].slice(0, 60)])),
    won: Object.fromEntries(entries(o.won).filter(([id, d]) => badgeOf(id) && typeof d === "string")) as Record<string, string>,
  };
}
