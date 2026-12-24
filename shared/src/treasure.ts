/**
 * The treasure map: somewhere at Bros Inc. there's a chest. Every shift brings one torn piece of the map with a clue, and
 * the team crosses out rooms on the plan of the building together. One dig a day; who digs with fewer clues gets more.
 */
import type { Lang } from "./lang";

type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
export const HUNT = {
  fromDay: 2,
  clues: 4,
  /** A piece turns up after the first hacked computer, or after so many deals. */
  deals: 3,
  /** What is in the chest with 1, 2, 3 or 4 clues, times the price factor of the team; and what every wrong hole costs of it. */
  chest: [1000, 800, 600, 450],
  wrong: 80,
};

/** What a room can be like. */
export type Trait = "loud" | "paper" | "power" | "wet" | "window" | "boss" | "snack";
export const TRAITS: Record<Trait, { emoji: string; name: T; yes: T; no: T }> = {
  loud: { emoji: "🔊", name: t("laut", "loud"), yes: t("Haltet euch die Ohren zu! Dort ist es LAUT.", "Cover your ears! It is LOUD in there."), no: t("Dort ist es so still, dass man sein eigenes Gewissen hört.", "It is so quiet there that you can hear your own conscience.") },
  paper: { emoji: "📄", name: t("viel Papier", "lots of paper"), yes: t("Wo der Schatz liegt, raschelt Papier.", "Where the treasure lies, paper is rustling."), no: t("Dort gibt es kein einziges Blatt Papier. Ich musste die Karte woanders zeichnen.", "There isn't a single sheet of paper there. I had to draw the map elsewhere.") },
  power: { emoji: "⚡", name: t("Strom", "power"), yes: t("Folgt den Kabeln! Dort gibt es Strom.", "Follow the cables! There's power in there."), no: t("Nehmt eine Kerze mit. Eine Steckdose sucht ihr dort vergeblich.", "Bring a candle. You won't find a socket there.") },
  wet: { emoji: "💧", name: t("nass", "wet"), yes: t("Zieht Gummistiefel an. Dort wird man nass.", "Put on your wellies. You'll get wet there."), no: t("Mein Schatz mag es trocken. Knochentrocken.", "My treasure likes it dry. Bone dry.") },
  window: { emoji: "🪟", name: t("Tageslicht", "daylight"), yes: t("Von dort sieht man den Himmel.", "You can see the sky from there."), no: t("Tageslicht hat dieser Ort noch nie gesehen.", "That place has never seen daylight.") },
  boss: { emoji: "👔", name: t("Bruno ist oft da", "Bruno is often there"), yes: t("Psst! Der Chef geht dort ein und aus. Er steht drauf und merkt nichts.", "Psst! The boss is in and out of there. He's standing on it and has no idea."), no: t("Bruno war noch nie dort. Er weiss nicht einmal, dass es das gibt.", "Bruno has never been there. He doesn't even know it exists.") },
  snack: { emoji: "🍪", name: t("Krümel", "crumbs"), yes: t("Folgt den Krümeln! Dort wird gegessen.", "Follow the crumbs! Somebody eats there."), no: t("Hungrige haben dort nichts verloren. Kein Krümel weit und breit.", "No place for the hungry. Not a crumb far and wide.") },
};

export interface Room {
  id: string;
  emoji: string;
  name: T;
  /** 0 = cellar … 3 = roof, and 0 = left … 2 = right. */
  floor: number;
  side: number;
  traits: Trait[];
  /** What's there instead of the treasure. */
  junk: T;
}
const r = (id: string, emoji: string, floor: number, side: number, name: [string, string], traits: Trait[], junk: [string, string]): Room => ({ id, emoji, floor, side, name: t(...name), traits, junk: t(...junk) });
export const ROOMS: Room[] = [
  r("loft", "🐦", 3, 0, ["Taubenschlag", "Pigeon Loft"], ["loud", "window", "snack"], ["Gudruns Steuererklärung von vor zehn Jahren.", "Gudrun's tax return from ten years ago."]),
  r("terrace", "🌤️", 3, 1, ["Dachterrasse", "Roof Terrace"], ["wet", "window", "boss"], ["Eine Sonnenliege. Bruno liegt noch drauf.", "A deckchair. Bruno is still in it."]),
  r("antenna", "📡", 3, 2, ["Antenne", "Antenna"], ["loud", "power", "wet", "window"], ["Radio Gurr, live. Ihr seid jetzt auf Sendung.", "Radio Coo, live. You're on air now."]),
  r("bossroom", "🛋️", 2, 0, ["Brunos Büro", "Bruno's Office"], ["loud", "paper", "power", "window", "boss", "snack"], ["Sein geheimes Tagebuch. Ihr legt es GANZ schnell zurück.", "His secret diary. You put it back VERY quickly."]),
  r("files", "🗄️", 2, 1, ["Aktenlager", "File Store"], ["paper"], ["Die Akte «Paul». Sie ist erstaunlich dick.", "The file on “Paul”. It's surprisingly thick."]),
  r("server", "🖥️", 2, 2, ["Serverraum", "Server Room"], ["loud", "power"], ["Einen Stecker. Ihr habt ihn gezogen. Steckt ihn wieder rein!", "A plug. You've pulled it out. Put it back in!"]),
  r("canteen", "🍲", 1, 0, ["Kantine", "Canteen"], ["loud", "power", "wet", "window", "boss", "snack"], ["Die Suppe von letztem Jahr. Sie winkt.", "Last year's soup. It's waving."]),
  r("office", "☎️", 1, 1, ["Büro der Bros", "The Bros' Office"], ["loud", "paper", "power", "window", "boss"], ["Den Kugelschreiber, den alle seit März suchen.", "The pen everybody has been looking for since March."]),
  r("copy", "🖨️", 1, 2, ["Kopierraum", "Copy Room"], ["loud", "paper", "power"], ["400 Kopien von Pauls Gesicht.", "400 copies of Paul's face."]),
  r("boiler", "🔥", 0, 0, ["Heizungskeller", "Boiler Room"], ["loud"], ["Einen Drachen. Klein. Er heisst Thermostat.", "A dragon. A small one. It's called Thermostat."]),
  r("laundry", "🧺", 0, 1, ["Waschküche", "Laundry"], ["loud", "power", "wet"], ["Einen einzelnen Socken. Natürlich.", "One single sock. Of course."]),
  r("storage", "📦", 0, 2, ["Lager", "Storage"], ["paper", "snack"], ["Einen Karton, in dem ein Karton ist, in dem ein Karton ist.", "A box with a box in it with a box in it."]),
];
export const roomOf = (id: unknown) => ROOMS.find((x) => x.id === id);

/** A clue is a statement about the room, true or not. */
export interface Clue {
  id: string;
  text: T;
  fits: (x: Room) => boolean;
}
const FLOORS: [string, (x: Room) => boolean, string, string][] = [
  ["up", (x) => x.floor >= 2, "Vom Erdgeschoss geht es nur noch hinauf. Schnauf!", "From the ground floor it's only up from here. Phew!"],
  ["down", (x) => x.floor <= 1, "Spart euch die Treppe nach oben. Dort ist nichts.", "Don't bother going upstairs. There's nothing there."],
  ["inside", (x) => x.floor !== 3, "Der Schatz verträgt keinen Regen. Er liegt nicht auf dem Dach.", "The treasure can't stand the rain. It isn't on the roof."],
  ["above", (x) => x.floor !== 0, "In den Keller gehe ich nicht. Da ist es mir zu gruselig.", "I don't go down to the cellar. It's too spooky for me."],
  ["left", (x) => x.side === 0, "Haltet euch LINKS. Ganz links.", "Keep LEFT. All the way left."],
  ["right", (x) => x.side === 2, "Haltet euch RECHTS. Ganz rechts.", "Keep RIGHT. All the way right."],
  ["middle", (x) => x.side === 1, "Immer schön in der Mitte bleiben!", "Always stay in the middle!"],
  ["edge", (x) => x.side !== 1, "In der Mitte liegt nichts als Staub.", "There's nothing but dust in the middle."],
];
export const CLUES: Clue[] = [
  ...(Object.keys(TRAITS) as Trait[]).flatMap((k) => [
    { id: `${k}+`, text: TRAITS[k].yes, fits: (x: Room) => x.traits.includes(k) },
    { id: `${k}-`, text: TRAITS[k].no, fits: (x: Room) => !x.traits.includes(k) },
  ]),
  ...FLOORS.map(([id, fits, de, en]) => ({ id, fits, text: t(de, en) })),
];
export const clueOf = (id: unknown) => CLUES.find((c) => c.id === id);
/** The rooms that all of these clues leave over. */
export const left = (ids: string[]) => ROOMS.filter((x) => ids.every((id) => clueOf(id)?.fits(x)));

/** A room and four clues: every one of them helps, and only the last one settles it. */
export function bury(random: () => number, not = ""): { room: string; clues: string[] } {
  const pick = <X>(xs: X[]) => xs[Math.min(xs.length - 1, Math.floor(random() * xs.length))];
  for (let tries = 0; ; tries++) {
    const room = pick(ROOMS.filter((x) => x.id !== not));
    const clues: string[] = [];
    while (clues.length < HUNT.clues) {
      const now = left(clues).length;
      const last = clues.length === HUNT.clues - 1;
      const good = CLUES.filter((c) => c.fits(room) && !clues.includes(c.id)).filter((c) => {
        const n = left([...clues, c.id]).length;
        return n < now && (last ? n === 1 : n >= HUNT.clues - clues.length && n > 1);
      });
      if (!good.length) break;
      clues.push(pick(good).id);
    }
    if (clues.length === HUNT.clues) return { room: room.id, clues };
    if (tries > 400) return { room: "files", clues: ["paper+", "loud-", "snack-", "above"] };
  }
}

export interface HuntView {
  /** The clues found so far. */
  clues: string[];
  /** Pencil marks of the team: room → crossed out (x) or suspicious (?). */
  marks: Record<string, "x" | "?">;
  /** Holes that have been dug already. */
  holes: string[];
  /** One dig a day, after the shift. */
  canDig: boolean;
  /** What is in the chest right now. */
  chest: number;
  /** Found: where, and what was in it. */
  won: { room: string; amount: number } | null;
}
export const chestOf = (clues: number, holes: number, factor: number) => Math.max(100, Math.round(((HUNT.chest[Math.max(0, clues - 1)] - holes * HUNT.wrong) * factor) / 10) * 10);
