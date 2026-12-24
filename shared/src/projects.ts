/**
 * The big project: something to build when the shop is empty. Five stages, each paid from the till, either with a proper
 * company or for half the price with Paul and Gudrun, who sometimes hold the plan upside down. It grows in the yard and
 * helps a little more with every stage.
 */
import type { Lang } from "./lang";

export const PROJECT = {
  fromDay: 2,
  /** Per stage, times the size of the team. */
  costs: [400, 700, 1100, 1600, 2300],
  /** Paul and Gudrun: what they charge, and how often it goes wrong. */
  cheap: 0.5,
  mishap: 0.35,
  /** What one stage brings. */
  visitors: 60,
  pay: 0.02,
  wait: 0.06,
  trust: 1,
};
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
export type ProjectId = "statue" | "rocket" | "wheel";
export interface Project {
  id: ProjectId;
  emoji: string;
  name: T;
  pitch: T;
  /** What it brings with n stages. */
  perk: (n: number, factor: number) => T;
  stages: { name: T; text: T }[];
  done: T;
}
const s = (name: [string, string], text: [string, string]) => ({ name: t(...name), text: t(...text) });
const visitors = (n: number, factor: number) => Math.round((PROJECT.visitors * n * factor) / 10) * 10;

export const PROJECTS: Project[] = [
  {
    id: "statue", emoji: "🗿", name: t("Das Bruno-Denkmal", "The Bruno Monument"),
    pitch: t("Zwölf Meter Chef, in Bronze. Bruno findet die Idee «bescheiden».", "Twelve metres of boss, in bronze. Bruno calls the idea “modest”."),
    perk: (n, f) => t(`Besucher zahlen nach jeder Schicht ${visitors(n, f)} BB in die Kasse`, `After every shift, visitors pay ${visitors(n, f)} BB into the till`),
    stages: [
      s(["Der Sockel", "The plinth"], ["Ein Steinblock. Bruno hat sich schon einmal probehalber draufgestellt. Drei Stunden lang.", "A block of stone. Bruno has already tried standing on it. For three hours."]),
      s(["Die Schuhe", "The shoes"], ["Grösse 214. Die Schnürsenkel sind echte Schiffstaue.", "Size 214. The laces are real ship's ropes."]),
      s(["Der Anzug", "The suit"], ["Mit Krawatte. Sie zeigt immer nach Norden, warum auch immer.", "With a tie. It always points north, for some reason."]),
      s(["Der Kopf", "The head"], ["Der Schnauz allein wiegt zwei Tonnen. Gudrun hat ihn bereits bezogen.", "The moustache alone weighs two tons. Gudrun has already moved in."]),
      s(["Das goldene Megafon", "The golden megaphone"], ["Bei Wind brüllt das Denkmal ganz von allein. Bruno weint vor Glück.", "When it's windy, the monument yells all by itself. Bruno is crying with joy."]),
    ],
    done: t("Bruno hat sein eigenes Denkmal enthüllt. Er war überrascht. Sehr überrascht. Er hatte es bestellt.", "Bruno has unveiled his own monument. He was surprised. Very surprised. He had ordered it."),
  },
  {
    id: "rocket", emoji: "🚀", name: t("Die Toaster-Rakete", "The Toaster Rocket"),
    pitch: t("Das erste Toastbrot im All. Geröstet wird beim Wiedereintritt.", "The first slice of toast in space. It gets toasted on re-entry."),
    perk: (n) => t(`Alle wollen dabei sein: Deals zahlen ${Math.round(PROJECT.pay * n * 100)} % mehr`, `Everybody wants to be part of it: deals pay ${Math.round(PROJECT.pay * n * 100)}% more`),
    stages: [
      s(["Die Startrampe", "The launch pad"], ["Früher ein Parkplatz. Die Autos stehen noch darunter.", "It used to be a car park. The cars are still underneath."]),
      s(["Das Triebwerk", "The engine"], ["Vierhundert Toaster, in Reihe geschaltet. Es riecht nach Frühstück und Gefahr.", "Four hundred toasters, wired in a row. It smells of breakfast and danger."]),
      s(["Der Rumpf", "The body"], ["Aus zusammengeschweissten Brotkästen. Die Prüferin hat sehr lange geschwiegen.", "Made of bread bins welded together. The safety inspector went very quiet."]),
      s(["Die Kapsel", "The capsule"], ["Mit Fenster und Ente. Die Ente hat mehr Flugstunden als alle anderen zusammen.", "With a window and a duck. The duck has more flying hours than everybody else combined."]),
      s(["Zündung!", "Ignition!"], ["Drei, zwei, eins … Die Toaster springen hoch, die Rakete auch!", "Three, two, one … the toasters pop up, and so does the rocket!"]),
    ],
    done: t("Die Rakete ist gestartet, einmal ums Dach geflogen und genau auf Brunos Parkplatz gelandet.", "The rocket took off, flew around the roof once and landed exactly on Bruno's parking space."),
  },
  {
    id: "wheel", emoji: "🎡", name: t("Das Bürostuhl-Riesenrad", "The Office Chair Wheel"),
    pitch: t("Ein Riesenrad aus Drehstühlen. Man dreht sich, während man sich dreht.", "A Ferris wheel made of swivel chairs. You go round while you go round."),
    perk: (n) => t(`Anrufer schauen zu: ${Math.round(PROJECT.wait * n * 100)} % länger warten, +${PROJECT.trust * n} Vertrauen`, `Callers are watching: they wait ${Math.round(PROJECT.wait * n * 100)}% longer, +${PROJECT.trust * n} trust`),
    stages: [
      s(["Die Stützen", "The supports"], ["Aus alten Aktenschränken. Schublade B klemmt, das ist die tragende.", "Made of old filing cabinets. Drawer B is stuck, that's the load-bearing one."]),
      s(["Das Rad", "The wheel"], ["Es dreht sich! In die falsche Richtung, aber mit Würde.", "It turns! In the wrong direction, but with dignity."]),
      s(["Vier Stühle", "Four chairs"], ["Mit Rollen. Das hätte man vorher besprechen sollen.", "With castors. We should have talked about that first."]),
      s(["Alle acht Stühle", "All eight chairs"], ["Jetzt mit Gurten. Und mit einem Schild: «Bitte nicht telefonieren.»", "With seat belts now. And a sign: “No phone calls, please.”"]),
      s(["Lichter und Musik", "Lights and music"], ["Zweitausend Lämpchen. Das halbe Quartier hat jetzt keinen Strom mehr.", "Two thousand little lamps. Half the neighbourhood has no power now."]),
    ],
    done: t("Eröffnung! Bruno fuhr elf Runden. Er sagt, zur Kontrolle.", "Grand opening! Bruno went round eleven times. To check it, he says."),
  },
];
export const projectOf = (id: unknown) => PROJECTS.find((p) => p.id === id);
/** So much has been built so far, of everything. */
export type Built = Partial<Record<ProjectId, number>>;
export const stagesOf = (b: Built, id: ProjectId) => Math.min(PROJECT.costs.length, b[id] ?? 0);
export const buildCost = (stage: number, factor: number, cheap: boolean) => Math.round((PROJECT.costs[Math.min(stage, PROJECT.costs.length - 1)] * factor * (cheap ? PROJECT.cheap : 1)) / 10) * 10;
export const visitorsPay = (b: Built, factor: number) => visitors(stagesOf(b, "statue"), factor);

/** Paul and Gudrun have done their best. */
export const MISHAPS: T[] = [
  t("Paul hat den Plan verkehrt herum gehalten. Es stand kurz, aber auf dem Kopf.", "Paul held the plan upside down. It stood for a moment, but on its head."),
  t("Gudrun hat den Zement gegessen. Es geht ihr gut. Sie ist nur etwas schwerer.", "Gudrun ate the cement. She's fine. Just a little heavier."),
  t("Paul hat alles mit Büroklammern befestigt. Mit EINER Büroklammer.", "Paul fixed everything with paper clips. With ONE paper clip."),
  t("Es war schon fast fertig. Dann hat Paul sich angelehnt.", "It was almost finished. Then Paul leaned against it."),
  t("Sie haben am falschen Ort gebaut. Der Nachbar freut sich sehr.", "They built it in the wrong place. The neighbour is delighted."),
];
