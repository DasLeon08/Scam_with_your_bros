/** The two languages of the game. Every room has one (callers speak it), every player picks their own menus. */
export type Lang = "de" | "en";
export const LANGS: Lang[] = ["de", "en"];
export const isLang = (x: unknown): x is Lang => x === "de" || x === "en";

/** Picks the text for a language; German is the original. */
export const tr = (lang: Lang | undefined, de: string, en: string) => (lang === "en" ? en : de);
