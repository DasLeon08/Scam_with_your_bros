/**
 * The egg: one morning it lies at the office. Whoever keeps it warm for two shifts gets a pet, and which one depends on how
 * the team has played in the meantime. It stays, helps a little, and has a name of the team's choice.
 */
import type { Lang } from "./lang";
import { sanitizeText } from "./safety";

export const EGG = {
  fromDay: 2,
  /** Taps per shift until it's warm enough, and so many warm shifts. */
  taps: 3,
  shifts: 2,
  /** One new egg a week, and there's room for so many animals. */
  most: 3,
  nameLength: 14,
};
/** What a grown-up animal does. A young one (its first shift) isn't any worse. */
export const PET = { joke: 3, hack: 2, trust: 3, seconds: 12, wait: 0.2, pay: 0.05, dino: { trust: 1, pay: 0.02, wait: 0.05 } };

type T = Record<Lang, string>;
const t = (de: string, en: string): T => ({ de, en });
/** Ways to play that are being watched. */
export type PlayStyle = "joke" | "hack" | "polite" | "grump" | "talk" | "money";
export type PetId = "duck" | "owl" | "swan" | "goose" | "parrot" | "dragon" | "dino";
export interface PetKind {
  id: PetId;
  emoji: string;
  kind: T;
  /** What it's called until somebody has a better idea. */
  name: T;
  style: PlayStyle | "";
  /** Why it is this one; {n} = how many. */
  why: T;
  perk: T;
  says: [string, string][];
}
export const PETS: PetKind[] = [
  { id: "duck", emoji: "🦆", kind: t("Lachente", "Laughing Duck"), name: t("Gacki", "Giggles"), style: "joke", why: t("weil ihr {n} Witze erzählt habt", "because you told {n} jokes"), perk: t(`Witze bringen +${PET.joke} Vertrauen mehr`, `Jokes bring +${PET.joke} more trust`), says: [["Quahahak!", "Quahahack!"], ["Kennst du den mit dem Brot? Ich hab ihn gegessen.", "Do you know the one about the bread? I ate it."], ["*kichert in den Teich*", "*giggles into the pond*"]] },
  { id: "owl", emoji: "🦉", kind: t("Hacker-Eule", "Hacker Owl"), name: t("Pixel", "Pixel"), style: "hack", why: t("weil ihr {n} Computer geknackt habt", "because you cracked {n} computers"), perk: t(`Jedes Minispiel dauert ${PET.hack} Sekunden länger`, `Every minigame lasts ${PET.hack} seconds longer`), says: [["Schuhu. Dein Passwort ist «Schuhu».", "Hoo. Your password is “hoo”."], ["Ich schlafe nicht. Ich lade.", "I'm not asleep. I'm loading."], ["*dreht den Kopf um 360 Grad und tippt weiter*", "*turns its head all the way round and keeps typing*"]] },
  { id: "swan", emoji: "🦢", kind: t("Edelschwan", "Noble Swan"), name: t("Sir Federico", "Sir Feathers"), style: "polite", why: t("weil ihr {n}-mal richtig nett wart", "because you were really nice {n} times"), perk: t(`Alle Anrufer starten mit +${PET.trust} Vertrauen`, `All callers start with +${PET.trust} trust`), says: [["Sehr erfreut. Wirklich. Ausserordentlich.", "Delighted. Truly. Exceedingly."], ["Dürfte ich höflichst um einen Krümel bitten?", "Might I most politely ask for a crumb?"], ["*verbeugt sich vor dem Drucker*", "*bows to the printer*"]] },
  { id: "goose", emoji: "🪿", kind: t("Grantgans", "Grumpy Goose"), name: t("Brummhilde", "Grumbelina"), style: "grump", why: t("weil {n}-mal jemand aufgelegt hat", "because somebody hung up {n} times"), perk: t(`Niemand traut sich aufzulegen: Gespräche dauern ${PET.seconds} Sekunden länger`, `Nobody dares to hang up: calls last ${PET.seconds} seconds longer`), says: [["WAS?!", "WHAT?!"], ["Fass mich nicht an. … Doch. Links hinten.", "Don't touch me. … Fine. Back left."], ["*zischt das Telefon an*", "*hisses at the phone*"]] },
  { id: "parrot", emoji: "🦜", kind: t("Plapperpapagei", "Chatty Parrot"), name: t("Echo", "Echo"), style: "talk", why: t("weil ihr {n} Wörter geredet habt", "because you talked {n} words"), perk: t(`Unterhält die Wartenden: Sie warten ${Math.round(PET.wait * 100)} % länger`, `Entertains whoever is on hold: they wait ${Math.round(PET.wait * 100)}% longer`), says: [["Ihr Toaster hat einen Virus! Virus! KRAAH!", "Your toaster has a virus! Virus! SQUAWK!"], ["An die Telefone! An die Telefone!", "To the phones! To the phones!"], ["*macht Bruno nach, leider sehr gut*", "*imitates Bruno, unfortunately very well*"]] },
  { id: "dragon", emoji: "🐲", kind: t("Schatzdrache", "Treasure Dragon"), name: t("Zündi", "Sparky"), style: "money", why: t("weil ihr {n} Deals gemacht habt", "because you made {n} deals"), perk: t(`Riecht Geld: Deals zahlen ${Math.round(PET.pay * 100)} % mehr`, `Smells money: deals pay ${Math.round(PET.pay * 100)}% more`), says: [["*schläft auf dem Münzglas*", "*sleeps on the jar of coins*"], ["Meins. Auch meins. Das da? Meins.", "Mine. Mine, too. That one? Mine."], ["*röstet aus Versehen einen Toast*", "*accidentally toasts some toast*"]] },
  { id: "dino", emoji: "🦖", kind: t("Büro-Dino", "Office Dino"), name: t("Rexi", "Rexy"), style: "", why: t("weil ihr alles ein bisschen macht", "because you do a bit of everything"), perk: t(`Von allem etwas: +${PET.dino.trust} Vertrauen, ${Math.round(PET.dino.pay * 100)} % mehr Geld, ${Math.round(PET.dino.wait * 100)} % mehr Geduld`, `A bit of everything: +${PET.dino.trust} trust, ${Math.round(PET.dino.pay * 100)}% more money, ${Math.round(PET.dino.wait * 100)}% more patience`), says: [["Rar. (Das heisst «Hallo».)", "Rar. (That means “hello”.)"], ["*kommt mit den Armen nicht ans Telefon*", "*can't reach the phone with its arms*"], ["Früher war alles besser. Also vor 66 Millionen Jahren.", "Everything used to be better. 66 million years ago, that is."]] },
];
/** Links and rude words go first, then what is too long. */
export const petName = (raw: unknown, lang: Lang) => sanitizeText(raw, 60, lang).text.slice(0, EGG.nameLength).trim();
export const petKind = (id: unknown) => PETS.find((p) => p.id === id);
export const EGG_SAYS: [string, string][] = [
  ["Es hat sich bewegt!", "It moved!"],
  ["*klopf, klopf*", "*knock, knock*"],
  ["Es ist warm. Oder ist das der Toaster?", "It's warm. Or is that the toaster?"],
  ["Da drin hat jemand gegähnt.", "Somebody yawned in there."],
];

export interface Pet {
  id: PetId;
  name: string;
}
export type Styles = Record<PlayStyle, number>;
export const noStyles = (): Styles => ({ joke: 0, hack: 0, polite: 0, grump: 0, talk: 0, money: 0 });
/** So much of it is "a lot" in two shifts: the way of playing that stands out the most decides. */
const MUCH: Styles = { joke: 6, hack: 7, polite: 9, grump: 5, talk: 330, money: 8 };
export function hatch(s: Styles, have: PetId[]): { id: PetId; n: number } {
  const all = (Object.keys(MUCH) as PlayStyle[]).map((style) => ({ style, share: s[style] / MUCH[style] })).sort((a, b) => b.share - a.share);
  for (const { style, share } of all) {
    const p = PETS.find((x) => x.style === style)!;
    if (share >= 0.45 && !have.includes(p.id)) return { id: p.id, n: s[style] };
  }
  if (!have.includes("dino")) return { id: "dino", n: 0 };
  const left = all.map((x) => PETS.find((p) => p.style === x.style)!).find((p) => !have.includes(p.id))!;
  return { id: left.id, n: s[left.style as PlayStyle] };
}
/** What all of them together bring. */
export function petPerks(pets: Pet[]) {
  const has = (id: PetId) => pets.some((p) => p.id === id);
  const dino = has("dino");
  return {
    joke: has("duck") ? PET.joke : 0,
    hack: has("owl") ? PET.hack : 0,
    trust: (has("swan") ? PET.trust : 0) + (dino ? PET.dino.trust : 0),
    seconds: has("goose") ? PET.seconds : 0,
    wait: 1 + (has("parrot") ? PET.wait : 0) + (dino ? PET.dino.wait : 0),
    pay: 1 + (has("dragon") ? PET.pay : 0) + (dino ? PET.dino.pay : 0),
  };
}
