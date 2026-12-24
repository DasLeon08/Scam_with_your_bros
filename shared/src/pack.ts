/** All texts of the game world in one language: callers, schemes, shop, boss, events. */
import { BIG_CLIENTS, BIG_SCHEMES, INTERN, MISSIONS, PERSONAS, SCHEMES, SHOP, type MissionDef, type Persona, type Scheme, type ShopItem } from "./content";
import { EN } from "./content.en";
import type { Lang } from "./lang";
import { PAIRS } from "./pairs";
import { RITAS } from "./rita";
import { ROLES, type Role } from "./roles";
import { BOSS, HAPPENINGS } from "./rules";
import { customScheme } from "./workshop";

export interface HappeningText {
  emoji: string;
  title: string;
  text: string;
  seconds: number;
}

export interface Pack {
  lang: Lang;
  personas: Persona[];
  /** Two callers on one line. */
  pairs: Persona[];
  schemes: Scheme[];
  shop: ShopItem[];
  missions: MissionDef[];
  intern: typeof INTERN;
  boss: typeof BOSS;
  happenings: Record<keyof typeof HAPPENINGS, HappeningText>;
  /** For the finale: the clients, and each one's own scheme. */
  clients: Persona[];
  bigSchemes: Scheme[];
  roles: Role[];
  persona(id: string): Persona | undefined;
  scheme(id: string): Scheme | undefined;
  item(id: string): ShopItem | undefined;
}

type Texts = Omit<Pack, "persona" | "scheme" | "item">;

const make = (t: Texts): Pack => ({
  ...t,
  persona: (id) => t.personas.find((p) => p.id === id) ?? t.clients.find((p) => p.id === id) ?? t.pairs.find((p) => p.id === id) ?? (id === "rita" ? RITAS[t.lang] : undefined),
  scheme: (id) => t.schemes.find((s) => s.id === id) ?? t.bigSchemes.find((s) => s.id === id) ?? customScheme(id, t.lang),
  item: (id) => t.shop.find((s) => s.id === id),
});

/** Puts English words on the German original, so numbers and rules exist only once. */
const over = <T extends { id: string }>(list: T[], words: Record<string, Partial<T>>): T[] =>
  list.map((x) => {
    const w = words[x.id];
    if (!w) throw new Error(`no English text for ${x.id}`);
    return { ...x, ...w, lang: "en" };
  });

function english(p: Persona, w: (typeof EN.personas)[string]): Persona {
  const { intel, baiter, moods, trick, boss, won, lost, swing, ...rest } = w;
  return {
    ...p,
    ...rest,
    lang: "en",
    intel: p.intel.map((i) => ({ ...i, ...intel[i.id] })),
    ...(p.baiter && baiter ? { baiter: { ...p.baiter, ...baiter } } : {}),
    ...(p.big && moods ? { big: { ...p.big, boss: boss!, won: won!, lost: lost!, swing: swing!, trick: { ...p.big.trick, ...trick }, moods: p.big.moods.map((m) => ({ ...m, ...moods[m.id] })) } } : {}),
  };
}

const PACKS: Record<Lang, Pack> = {
  de: make({ lang: "de", personas: PERSONAS, pairs: PAIRS.de, schemes: SCHEMES, shop: SHOP, missions: MISSIONS, intern: INTERN, boss: BOSS, happenings: HAPPENINGS, clients: BIG_CLIENTS, bigSchemes: BIG_SCHEMES, roles: ROLES.de }),
  en: make({
    lang: "en",
    personas: PERSONAS.map((p) => english(p, EN.personas[p.id])),
    pairs: PAIRS.en,
    schemes: over(SCHEMES, EN.schemes),
    shop: over(SHOP, EN.shop),
    missions: over(MISSIONS, EN.missions),
    intern: EN.intern,
    boss: EN.boss,
    happenings: Object.fromEntries(Object.entries(HAPPENINGS).map(([id, h]) => [id, { ...h, ...EN.happenings[id as keyof typeof HAPPENINGS] }])) as Pack["happenings"],
    clients: BIG_CLIENTS.map((p) => english(p, EN.personas[p.id])),
    bigSchemes: over(BIG_SCHEMES, EN.schemes),
    roles: ROLES.en,
  }),
};

export const pack = (lang: Lang): Pack => PACKS[lang];

// the German original, for code that doesn't care about the language
export const personaById = (id: string) => PACKS.de.persona(id);
export const schemeById = (id: string) => PACKS.de.scheme(id);
export const shopItemById = (id: string) => PACKS.de.item(id);
