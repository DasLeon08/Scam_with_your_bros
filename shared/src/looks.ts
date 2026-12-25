/** Career levels and the things a Bro can put on the head. Purely for looks. */
export interface Level {
  xp: number;
  de: string;
  en: string;
}

export const LEVELS: Level[] = [
  { xp: 0, de: "Kabelträger", en: "Cable Carrier" },
  { xp: 100, de: "Kaffeeholer", en: "Coffee Fetcher" },
  { xp: 250, de: "Hörerhalter", en: "Receiver Holder" },
  { xp: 450, de: "Klingel-Profi", en: "Ringtone Pro" },
  { xp: 700, de: "Quatsch-Experte", en: "Nonsense Expert" },
  { xp: 1000, de: "Maschen-Meister", en: "Scheme Master" },
  { xp: 1400, de: "Toaster-Flüsterer", en: "Toaster Whisperer" },
  { xp: 1900, de: "Unsinns-Direktor", en: "Head of Nonsense" },
  { xp: 2500, de: "Vize-Bruno", en: "Vice Bruno" },
  { xp: 3200, de: "Telefon-Legende", en: "Phone Legend" },
];

/** 1–10 for an amount of experience. */
export const levelFor = (xp: number) => LEVELS.filter((l) => xp >= l.xp).length;

export interface Hat {
  id: string;
  /** Unlocked at this level … */
  level?: number;
  /** … or by a deed. */
  deed?: "expose" | "finale" | "mole" | "xmas" | "invent" | "story" | "swap" | "newyear" | "boss" | "streak" | "moon" | "ship" | "volcano" | "train" | "fasnacht" | "valentine" | "rush" | "repair" | "post" | "flight" | "escape";
  de: string;
  en: string;
}

export const HATS: Hat[] = [
  { id: "none", level: 1, de: "Nichts", en: "Nothing" },
  { id: "party", level: 2, de: "Partyhut", en: "Party hat" },
  { id: "shades", level: 3, de: "Sonnenbrille", en: "Sunglasses" },
  { id: "flower", level: 4, de: "Blumentopf", en: "Flower pot" },
  { id: "beanie", level: 5, de: "Bommelmütze", en: "Bobble hat" },
  { id: "chef", level: 6, de: "Kochmütze", en: "Chef's hat" },
  { id: "wizard", level: 7, de: "Zauberhut", en: "Wizard hat" },
  { id: "tophat", level: 8, de: "Zylinder", en: "Top hat" },
  { id: "halo", level: 9, de: "Heiligenschein", en: "Halo" },
  { id: "toaster", level: 10, de: "Goldener Toaster", en: "Golden toaster" },
  { id: "cat", deed: "expose", de: "Katzenohren", en: "Cat ears" },
  { id: "storm", deed: "finale", de: "Gewitterwolke", en: "Thundercloud" },
  { id: "mole", deed: "mole", de: "Maulwurf", en: "Mole" },
  { id: "elf", deed: "xmas", de: "Wichtelmütze", en: "Elf hat" },
  { id: "sparkler", deed: "newyear", de: "Wunderkerze", en: "Sparkler" },
  { id: "mustache", deed: "boss", de: "Chef-Schnauz", en: "Boss moustache" },
  { id: "crown", deed: "streak", de: "Krone", en: "Crown" },
  { id: "helmet", deed: "moon", de: "Raumhelm", en: "Space helmet" },
  { id: "captain", deed: "ship", de: "Kapitänsmütze", en: "Captain's hat" },
  { id: "lava", deed: "volcano", de: "Mini-Vulkan", en: "Tiny volcano" },
  { id: "conductor", deed: "train", de: "Schaffnermütze", en: "Conductor's cap" },
  { id: "jester", deed: "fasnacht", de: "Narrenkappe", en: "Jester's cap" },
  { id: "hearts", deed: "valentine", de: "Herzchen-Reif", en: "Heart headband" },
  { id: "bulb", deed: "invent", de: "Geistesblitz", en: "Bright idea" },
  { id: "rose", deed: "story", de: "Rosenkranz", en: "Rose crown" },
  { id: "quill", deed: "post", de: "Dichterfeder", en: "Poet's quill" },
  { id: "hardhat", deed: "repair", de: "Bauhelm", en: "Hard hat" },
  { id: "nightcap", deed: "escape", de: "Schlafmütze", en: "Nightcap" },
  { id: "bolt", deed: "rush", de: "Blitzableiter", en: "Lightning Rod" },
  { id: "goggles", deed: "flight", de: "Fliegerbrille", en: "Flying goggles" },
  { id: "parrot", deed: "swap", de: "Papagei", en: "Parrot" },
];
