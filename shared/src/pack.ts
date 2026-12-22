/** All texts of the game world in one language: callers, schemes, shop, boss, events. */
import { BIG_CLIENT, BIG_SCHEME, INTERN, MISSIONS, PERSONAS, SCHEMES, SHOP, type MissionDef, type Persona, type Scheme, type ShopItem } from "./content";
import { EN } from "./content.en";
import type { Lang } from "./lang";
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
  schemes: Scheme[];
  shop: ShopItem[];
  missions: MissionDef[];
  intern: typeof INTERN;
  boss: typeof BOSS;
  happenings: Record<keyof typeof HAPPENINGS, HappeningText>;
  bigClient: Persona;
  bigScheme: Scheme;
  roles: Role[];
  persona(id: string): Persona | undefined;
  scheme(id: string): Scheme | undefined;
  item(id: string): ShopItem | undefined;
}

type Texts = Omit<Pack, "persona" | "scheme" | "item">;

const make = (t: Texts): Pack => ({
  ...t,
  persona: (id) => (id === t.bigClient.id ? t.bigClient : t.personas.find((p) => p.id === id)),
  scheme: (id) => (id === t.bigScheme.id ? t.bigScheme : (t.schemes.find((s) => s.id === id) ?? customScheme(id, t.lang))),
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
  const { intel, baiter, moods, ...rest } = w;
  return {
    ...p,
    ...rest,
    lang: "en",
    intel: p.intel.map((i) => ({ ...i, ...intel[i.id] })),
    ...(p.baiter && baiter ? { baiter: { ...p.baiter, ...baiter } } : {}),
    ...(p.big && moods ? { big: { moods: p.big.moods.map((m) => ({ ...m, ...moods[m.id] })) } } : {}),
  };
}

const PACKS: Record<Lang, Pack> = {
  de: make({ lang: "de", personas: PERSONAS, schemes: SCHEMES, shop: SHOP, missions: MISSIONS, intern: INTERN, boss: BOSS, happenings: HAPPENINGS, bigClient: BIG_CLIENT, bigScheme: BIG_SCHEME, roles: ROLES.de }),
  en: make({
    lang: "en",
    personas: PERSONAS.map((p) => english(p, EN.personas[p.id])),
    schemes: over(SCHEMES, EN.schemes),
    shop: over(SHOP, EN.shop),
    missions: over(MISSIONS, EN.missions),
    intern: EN.intern,
    boss: EN.boss,
    happenings: Object.fromEntries(Object.entries(HAPPENINGS).map(([id, h]) => [id, { ...h, ...EN.happenings[id as keyof typeof HAPPENINGS] }])) as Pack["happenings"],
    bigClient: english(BIG_CLIENT, EN.personas[BIG_CLIENT.id]),
    bigScheme: { ...BIG_SCHEME, ...EN.schemes[BIG_SCHEME.id], lang: "en" },
    roles: ROLES.en,
  }),
};

export const pack = (lang: Lang): Pack => PACKS[lang];

// the German original, for code that doesn't care about the language
export const personaById = (id: string) => PACKS.de.persona(id);
export const schemeById = (id: string) => PACKS.de.scheme(id);
export const shopItemById = (id: string) => PACKS.de.item(id);
