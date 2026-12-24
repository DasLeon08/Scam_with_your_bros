/** The office is yours: wallpaper, floor, view and garland. Badges unlock them; the best collector in the team counts. */
import type { Lang } from "./lang";

export type DecorPart = "wall" | "floor" | "view" | "garland";
export type Decor = Record<DecorPart, string>;
type T = Record<Lang, string>;
export interface DecorItem {
  id: string;
  /** So many badges. */
  need: number;
  name: T;
  /** What Bruno says about it. */
  bruno: T;
}
const x = (id: string, need: number, name: [string, string], bruno: [string, string]): DecorItem => ({ id, need, name: { de: name[0], en: name[1] }, bruno: { de: bruno[0], en: bruno[1] } });

export const DECOR: Record<DecorPart, { emoji: string; name: T; items: DecorItem[] }> = {
  wall: {
    emoji: "🖼️", name: { de: "Tapete", en: "Wallpaper" },
    items: [
      x("plain", 0, ["Behörden-Beige", "Public Office Beige"], ["Beige. Wie meine Seele. Perfekt.", "Beige. Like my soul. Perfect."]),
      x("stripes", 0, ["Zirkus-Streifen", "Circus Stripes"], ["Ist das ein Büro oder ein Popcorn-Karton?!", "Is this an office or a popcorn box?!"]),
      x("dots", 2, ["Konfetti-Punkte", "Confetti Dots"], ["Mir ist schwindlig. Aber fröhlich schwindlig.", "I'm dizzy. But happily dizzy."]),
      x("toast", 5, ["Toastparade", "Toast Parade"], ["Jetzt habe ich den ganzen Tag Hunger. GUT GEMACHT.", "Now I'm hungry all day long. WELL DONE."]),
      x("ducks", 8, ["Enten in Reih und Glied", "Ducks in a Row"], ["ENTEN? An der WAND? … Ich nehme zwei Rollen für zu Hause.", "DUCKS? On the WALL? … I'll take two rolls home."]),
      x("brick", 12, ["Rohbau", "Bare Brick"], ["Ihr habt die Tapete ABGENOMMEN? Und das heisst jetzt Loft?", "You took the wallpaper DOWN? And now it's called a loft?"]),
      x("retro", 16, ["Achterbahn 1974", "Rollercoaster 1974"], ["Diese Tapete hatte meine Mutter. Sie hat sie auch bereut.", "My mother had this wallpaper. She regretted it, too."]),
      x("stars", 22, ["Sternenhimmel", "Starry Sky"], ["Hübsch. Aber geschlafen wird hier trotzdem nicht!", "Pretty. But there's still no sleeping here!"]),
      x("cats", 30, ["Minkas Porträts", "Portraits of Mittens"], ["Vierzig Katzen, und jede schaut mich enttäuscht an.", "Forty cats, and every one looks at me with disappointment."]),
      x("bruno", 40, ["Nur Schnurrbärte", "Nothing but Moustaches"], ["Endlich. ENDLICH hat hier jemand Geschmack.", "At last. At LAST somebody here has taste."]),
    ],
  },
  floor: {
    emoji: "🟫", name: { de: "Boden", en: "Floor" },
    items: [
      x("wood", 0, ["Knarrdielen", "Creaky Boards"], ["Wer knarrt, der arbeitet. Hört ihr mich? KNARRT!", "Whoever creaks is working. Hear me? CREAK!"]),
      x("checker", 1, ["Schachbrett", "Chessboard"], ["Paul steht seit zehn Minuten auf B4 und wartet auf seinen Zug.", "Paul has been standing on B4 for ten minutes waiting for his move."]),
      x("rug", 4, ["Flausch-Teppich", "Fluffy Carpet"], ["Wunderbar weich. Ich habe meinen Schuh darin verloren.", "Wonderfully soft. I have lost my shoe in it."]),
      x("grass", 9, ["Rasen, echt", "Lawn, Real"], ["Wer mäht den? WER MÄHT DEN?", "Who's going to mow it? WHO?"]),
      x("pool", 14, ["Schwimmbad", "Swimming Pool"], ["Vom Beckenrand springen ist VERBOTEN. Telefonieren auch.", "No jumping off the edge. And no phones in the water."]),
      x("lava", 24, ["Der Boden ist Lava", "The Floor Is Lava"], ["Ihr könnt den Boden nicht berühren? Dann sitzt endlich mal wer!", "You can't touch the floor? Then somebody will finally sit down!"]),
      x("gold", 35, ["Gold (fast)", "Gold (Nearly)"], ["GOLD! … Folie? Schokolade? Egal, ich putze es selber.", "GOLD! … Foil? Chocolate? Never mind, I'll polish it myself."]),
    ],
  },
  view: {
    emoji: "🪟", name: { de: "Fensterblick", en: "View" },
    items: [
      x("sky", 0, ["Himmel", "Sky"], ["Blau. Mehr gibt es dort nicht zu sehen. Zurück an die Arbeit!", "Blue. Nothing more to see there. Back to work!"]),
      x("city", 1, ["Skyline", "Skyline"], ["Seht ihr das Haus dort? Das gehört uns NICHT. Noch nicht.", "See that building? It's NOT ours. Not yet."]),
      x("sea", 3, ["Meerblick", "Sea View"], ["Wo kommt das MEER her? Wir sind im vierten Stock!", "Where does the SEA come from? We're on the fourth floor!"]),
      x("hills", 7, ["Berge", "Mountains"], ["Schöne Berge. Dort oben hat es keinen Empfang. Furchtbar.", "Lovely mountains. No reception up there. Dreadful."]),
      x("fish", 13, ["Aquarium", "Aquarium"], ["Der Fisch hat mich angeschaut. Er weiss etwas.", "The fish looked at me. It knows something."]),
      x("space", 20, ["Weltall", "Outer Space"], ["Wer hat das Büro ABHEBEN lassen?", "Who let the office TAKE OFF?"]),
      x("jungle", 28, ["Dschungel", "Jungle"], ["Etwas dort draussen hat gerade meinen Namen gerufen.", "Something out there has just called my name."]),
    ],
  },
  garland: {
    emoji: "🎏", name: { de: "Girlande", en: "Garland" },
    items: [
      x("none", 0, ["Keine", "None"], ["Kein Schnickschnack. So mag ich das.", "No frills. That's how I like it."]),
      x("flags", 2, ["Wimpel", "Bunting"], ["Feiern wir etwas? Die Quote? NEIN? Dann runter damit! … Na gut.", "Are we celebrating? The quota? NO? Then take it down! … Oh well."]),
      x("lights", 6, ["Lichterkette", "Fairy Lights"], ["Der Stromzähler dreht sich so schnell, dass er Wind macht.", "The electricity meter is spinning so fast that there's a breeze."]),
      x("socks", 11, ["Sockenleine", "Sock Line"], ["Das sind MEINE Socken. Alle. ALLE!", "Those are MY socks. All of them. ALL!"]),
      x("ivy", 18, ["Efeu", "Ivy"], ["Das Ding wächst. Gestern hing es noch nicht bis zu meinem Stuhl.", "That thing is growing. Yesterday it didn't reach my chair."]),
    ],
  },
};
export const DECOR_PARTS = Object.keys(DECOR) as DecorPart[];
export const PLAIN_DECOR: Decor = { wall: "plain", floor: "wood", view: "sky", garland: "none" };
export const decorItem = (part: DecorPart, id: unknown) => DECOR[part].items.find((y) => y.id === id);
/** From a save, a browser or a message: only what there is. */
export function cleanDecor(y: unknown, base: Decor = PLAIN_DECOR): Decor {
  const o = (y && typeof y === "object" ? y : {}) as Record<string, unknown>;
  return Object.fromEntries(DECOR_PARTS.map((p) => [p, decorItem(p, Object.hasOwn(o, p) ? o[p] : "")?.id ?? base[p]])) as Decor;
}
