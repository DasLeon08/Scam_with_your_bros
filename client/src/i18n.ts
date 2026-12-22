/** The language of the menus. The callers speak the language of the room (see pack() in shared). */
import { isLang, tr, type Lang } from "@bros/shared";

const KEY = "bros.lang";

let lang: Lang = (() => {
  try {
    const saved = localStorage.getItem(KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* private mode */
  }
  return (navigator.languages?.[0] ?? navigator.language ?? "de").toLowerCase().startsWith("de") ? "de" : "en";
})();

export const uiLang = () => lang;

export function setUiLang(next: Lang) {
  lang = next;
  document.documentElement.lang = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* private mode */
  }
}
document.documentElement.lang = lang;

/** German original, English translation, side by side where they are used. */
export const L = (de: string, en: string) => tr(lang, de, en);
/** Quotation marks: «so» or “like this”. */
export const qu = (text: string) => L(`«${text}»`, `“${text}”`);
