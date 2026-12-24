/**
 * "Hold music karaoke": four songs of our own. The syllables fall in three lanes (low, middle, high), and the tune can only
 * be heard if somebody hits them. Every Bro has their own lines, the chorus belongs to everybody.
 */
import type { Lang } from "./lang";

export const SING = {
  /** Seconds to get ready, and how close to the beat a tap has to be. */
  ready: 5,
  perfect: 0.085,
  okay: 0.2,
  /** Pause at the end before the verdict. */
  after: 1.6,
  lanes: 3,
};
type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
export interface SongLine {
  /** Syllables with "-" inside a word; both languages have the same number. */
  text: T;
  /** One per syllable: eighth within the line, and the note (MIDI). */
  notes: [number, number][];
  all: boolean;
}
export interface KaraokeSong {
  id: string;
  emoji: string;
  name: T;
  about: T;
  level: 1 | 2 | 3;
  /** Eighths per minute, eighths per bar (two bars per line). */
  speed: number;
  bar: number;
  /** One chord per bar: bass, then the others. */
  chords: number[][];
  bass: [number, number][];
  comp: number[][];
  hat: number[];
  lines: SongLine[];
}
const line = (de: string, en: string, notes: string, all = false): SongLine => ({ text: t(de, en), all, notes: notes.split(" ").map((x) => x.split(":").map(Number) as [number, number]) });
const C = [48, 60, 64, 67], Am = [45, 60, 64, 69], F = [41, 60, 65, 69], G = [43, 59, 62, 67], Dm = [50, 62, 65, 69], Em = [52, 59, 64, 67], E = [40, 59, 62, 68], A = [45, 61, 64, 69], D = [50, 62, 66, 69];

export const SONGBOOK: KaraokeSong[] = [
  {
    id: "hold", emoji: "☎️", name: t("Bitte bleiben Sie noch dran", "Please Don't Hang Up on Us Yet"), about: t("Gemütlich. Für alle, die sonst nur unter der Dusche singen.", "Easy-going. For everybody who only sings in the shower."), level: 1,
    speed: 178, bar: 8, chords: [C, Am, F, G, C, Am, Dm, G, F, G, Em, Am, F, G, C, C], bass: [[0, 0], [4, 7]], comp: [[2, 6], [2, 6]], hat: [0, 4],
    lines: [
      line("Bit-te blei-ben Sie noch dran,", "Please don't hang up on us yet,", "0:67 2:67 4:64 6:64 8:69 10:67 12:64"),
      line("gleich kommt je-mand, ir-gend-wann.", "some-one's com-ing, do not fret.", "0:65 2:65 4:69 6:69 8:71 10:69 12:67"),
      line("Sie sind Num-mer hun-dert-acht,", "You are num-ber nine-ty-three,", "0:72 2:72 4:67 6:67 8:69 10:67 12:64"),
      line("Gu-drun hat schon mit-ge-lacht.", "Gud-run coos in har-mo-ny.", "0:62 2:65 4:69 6:69 8:67 10:65 12:62"),
      line("Dü-del-dü und dü-del-dei,", "Doo-dle-doo and doo-dle-dee,", "0:69 2:72 4:72 6:69 8:71 10:74 12:74", true),
      line("kei-ne Lei-tung ist mehr frei.", "not a sin-gle line is free.", "0:71 2:67 4:67 6:71 8:72 10:69 12:69", true),
      line("Drü-cken Sie die Tas-te drei,", "If you're hap-py, press key three,", "0:69 2:72 4:72 6:69 8:71 10:69 12:67"),
      line("o-der sin-gen Sie da-bei!", "or just sing a-long with me!", "0:67 2:72 4:71 6:69 8:67 10:71 12:72", true),
    ],
  },
  {
    id: "goldfish", emoji: "🐠", name: t("Schlaf, kleiner Goldfisch", "Sleep, Little Goldfish"), about: t("Ein Wiegenlied im Dreivierteltakt. Vorsicht, man schläft dabei ein.", "A lullaby in three-four time. Careful, it works."), level: 1,
    speed: 164, bar: 6, chords: [C, F, C, G, Am, F, G, C, F, C, G, C, Am, F, G, C], bass: [[0, 0]], comp: [[2, 4], [2, 4]], hat: [],
    lines: [
      line("Schlaf, klei-ner Gold-fisch,", "Sleep, lit-tle gold-fish,", "0:67 3:69 5:67 6:65 9:69"),
      line("dein Glas ist schon rund.", "your bowl is quite round.", "0:67 2:64 4:67 6:71 9:67"),
      line("Drei Bla-sen spä-ter", "Three bub-bles la-ter", "0:69 3:72 5:71 6:69 9:65"),
      line("ver-gisst du den Grund.", "you for-get the sound.", "0:67 2:67 4:71 6:72 9:72"),
      line("Blub, blub, blub, blub, blub,", "Blub, blub, blub, blub, blub,", "0:65 2:69 4:72 6:67 9:64", true),
      line("wer bist du noch-mal?", "who are you a-gain?", "0:71 2:71 4:74 6:72 9:67", true),
      line("Ich bin der Gold-fisch,", "I am the gold-fish,", "0:69 3:72 5:71 6:69 9:65"),
      line("und du bist der Wal.", "and you are a hen.", "0:67 2:71 4:74 6:72 9:72", true),
    ],
  },
  {
    id: "toaster", emoji: "🍞", name: t("Toaster-Blues", "Toaster Blues"), about: t("Traurig, rauchig, leicht verbrannt.", "Sad, smoky, slightly burnt."), level: 2,
    speed: 214, bar: 8, chords: [Am, Am, Dm, Am, Am, [45, 60, 64, 67], E, E, Dm, Dm, Am, Am, Dm, E, Am, Am], bass: [[0, 0], [3, 7], [4, 10], [6, 7]], comp: [[1, 4, 7], [2, 5]], hat: [0, 2, 4, 6],
    lines: [
      line("Mein Toas-ter ist krank,", "My toas-ter is ill,", "0:69 3:72 4:74 6:72 8:69"),
      line("er hus-tet seit Mon-tag.", "he's coughed since last Mon-day.", "0:69 3:74 4:76 6:74 8:72 11:69"),
      line("Er spuckt mir das Brot", "He spits out my bread", "0:69 3:72 4:74 6:76 8:79"),
      line("vom Tisch bis zum Vor-hang.", "as far as the door-way.", "0:76 3:74 4:72 6:71 8:68 11:71"),
      line("Oh Toas-ter, oh Toas-ter,", "Oh toas-ter, oh toas-ter,", "0:74 2:77 5:74 8:74 10:77 13:74", true),
      line("wer bräunt mir jetzt mein Herz?", "who'll brown my lone-ly heart?", "0:72 2:76 5:72 7:69 8:72 11:76", true),
      line("Zwei Schei-ben Ge-fühl", "Two sli-ces of love", "0:74 3:77 4:76 6:74 8:71"),
      line("mit But-ter und Schmerz.", "were burnt from the start.", "0:69 3:72 4:71 6:68 8:69"),
    ],
  },
  {
    id: "quota", emoji: "🔥", name: t("Quote! Quote! Quote!", "Quota! Quota! Quota!"), about: t("Schnell und laut. Bruno hat den Text selbst geschrieben.", "Fast and loud. Bruno wrote the lyrics himself."), level: 3,
    speed: 292, bar: 8, chords: [A, A, D, E, A, A, D, E, F, G, A, A, D, D, E, E, A, A, D, E, A, D, E, A], bass: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0]], comp: [[0, 2, 4, 6], [0, 2, 4, 6]], hat: [0, 1, 2, 3, 4, 5, 6, 7],
    lines: [
      line("Quo-te! Quo-te! Quo-te! Quo-te!", "Quo-ta! Quo-ta! Quo-ta! Quo-ta!", "0:69 2:69 4:73 6:73 8:76 10:76 12:73 14:73", true),
      line("Bru-no schreit, und wir sind mü-de.", "Bru-no yells and we are slee-py.", "0:74 2:74 4:78 6:74 8:71 10:71 12:76 14:71"),
      line("Quo-te! Quo-te! Quo-te! Quo-te!", "Quo-ta! Quo-ta! Quo-ta! Quo-ta!", "0:69 2:69 4:73 6:73 8:76 10:76 12:73 14:73", true),
      line("Kaf-fee her, sonst gibt es Krü-mel!", "Cof-fee now, or there'll be trou-ble!", "0:74 2:74 4:78 6:74 8:71 10:71 12:68 14:71"),
      line("Al-les klin-gelt, al-les blinkt hier,", "Phones are ring-ing, lights are flash-ing,", "0:72 2:72 4:69 6:72 8:74 10:74 12:71 14:74"),
      line("nie-mand weiss, wer heu-te Chef ist.", "no one knows who's boss this morn-ing.", "0:76 2:76 4:73 6:73 8:69 10:69 12:73 14:73"),
      line("Paul sucht im-mer noch den Lo-cher,", "Paul is look-ing for the sta-pler,", "0:74 2:74 4:78 6:78 8:74 10:74 12:69 14:69"),
      line("und der Lo-cher sucht den Paul auch.", "and the sta-pler looks for Paul, too.", "0:71 2:71 4:76 6:76 8:71 10:71 12:68 14:68"),
      line("Quo-te! Quo-te! Quo-te! Quo-te!", "Quo-ta! Quo-ta! Quo-ta! Quo-ta!", "0:69 2:69 4:73 6:73 8:76 10:76 12:73 14:73", true),
      line("Mor-gen wird sie noch viel hö-her!", "And to-mor-row it goes high-er!", "0:74 2:74 4:78 6:74 8:71 10:76 12:80 14:76"),
      line("Quo-te! Quo-te! Quo-te! Quo-te!", "Quo-ta! Quo-ta! Quo-ta! Quo-ta!", "0:69 2:73 4:76 6:73 8:74 10:78 12:81 14:78", true),
      line("Hoch! Hoch! Hoch! Und Fei-er-a-bend!", "High! High! High! And now we're done here!", "0:76 2:76 4:76 6:71 8:76 10:73 12:71 14:69", true),
    ],
  },
];
export const songOf = (id: unknown) => SONGBOOK.find((x) => x.id === id);

/** A syllable with everything one has to know about it. */
export interface Syllable {
  i: number;
  line: number;
  /** Seconds after the start of the song. */
  at: number;
  midi: number;
  /** 0 low, 1 middle, 2 high. */
  lane: number;
  text: T;
  /** Goes on without a space. */
  joined: Record<Lang, boolean>;
}
const cut = (text: string) => text.split(" ").flatMap((w) => w.split("-").map((s, k, all) => ({ s, joined: k < all.length - 1 })));
const cache = new Map<string, Syllable[]>();
export function syllables(song: KaraokeSong): Syllable[] {
  const old = cache.get(song.id);
  if (old) return old;
  // a third of the notes in each lane, as far as possible, and the same note is always in the same one
  const all = song.lines.flatMap((l) => l.notes.map((n) => n[1]));
  const lane = (midi: number) => Math.min(SING.lanes - 1, Math.floor(((all.filter((x) => x < midi).length + all.filter((x) => x === midi).length / 2) / all.length) * SING.lanes));
  const out: Syllable[] = [];
  song.lines.forEach((l, k) => {
    const de = cut(l.text.de);
    const en = cut(l.text.en);
    l.notes.forEach(([pos, midi], n) => {
      out.push({
        i: out.length, line: k, at: (k * song.bar * 2 + pos) * (60 / song.speed), midi,
        lane: lane(midi),
        text: { de: de[n]?.s ?? "", en: en[n]?.s ?? "" }, joined: { de: !!de[n]?.joined, en: !!en[n]?.joined },
      });
    });
  });
  cache.set(song.id, out);
  return out;
}
export const songSeconds = (song: KaraokeSong) => song.lines.length * song.bar * 2 * (60 / song.speed);

/** 2 = right on the beat, 1 = nearly, 0 = missed or in the wrong lane. */
export type Hit = 0 | 1 | 2;
export const judgeTap = (off: number): Hit => (Math.abs(off) <= SING.perfect ? 2 : Math.abs(off) <= SING.okay ? 1 : 0);
/** How the audience feels (0–100): it starts out friendly and makes up its mind. */
export const applause = (sum: number, count: number) => Math.round(((12 + sum) / (24 + 2 * count)) * 100);

export interface SingView {
  stage: "pick" | "ready" | "sing" | "end";
  song: string;
  /** Who sings which line; empty = everybody. */
  parts: string[];
  /** When the music starts (server time). */
  startAt: number;
  hits: Record<string, [miss: number, okay: number, perfect: number]>;
  result: { share: number; best: number } | null;
}
/** What the audience says at the end. */
export const REVIEWS: { from: number; emoji: string; name: T; say: T }[] = [
  { from: 0, emoji: "🍅", name: t("Tomatenregen", "Tomato Rain"), say: t("Ich habe euch gehört. Durch drei Wände. Und Ohrstöpsel.", "I could hear you. Through three walls. And earplugs.") },
  { from: 35, emoji: "🦆", name: t("Mutig", "Brave"), say: t("Der Drucker hat mitgesungen, und er war besser.", "The printer sang along, and it was better.") },
  { from: 55, emoji: "👏", name: t("Höflicher Applaus", "Polite Applause"), say: t("Nicht schlecht! Drei Anrufer haben NICHT aufgelegt!", "Not bad! Three callers did NOT hang up!") },
  { from: 75, emoji: "🌹", name: t("Rosen!", "Roses!"), say: t("Ich hatte etwas im Auge. Einen Schnurrbart. MEINEN.", "I had something in my eye. A moustache. MINE.") },
  { from: 92, emoji: "🏆", name: t("Weltkarriere", "World Career"), say: t("ZUGABE! … Aber erst nach der Quote.", "ENCORE! … But only after the quota.") },
];
export const singReview = (share: number) => REVIEWS.findLast((r) => share >= r.from)!;
/** Who sits in the audience. */
export const AUDIENCE = ["lotte", "gustav", "kiki", "minka", "dezibel", "vesper", "wilma"];
