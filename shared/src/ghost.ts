/**
 * Ghost hour, one of the calendar sheets: the power is out, and with it the caller display. Whoever picks up sees a
 * silhouette, hears one sentence, and guesses who it is. Every voice recognised lights a candle, and candles pay.
 */
import type { Persona } from "./content";

export const GHOST = {
  /** Trust for a right and a wrong guess. */
  right: 12,
  wrong: -6,
  /** So many candles, and what each adds to every deal. */
  candles: 5,
  pay: 0.06,
  /** This share of the callers comes from the spooky corner. */
  share: 0.45,
  spooky: ["vesper", "buh", "minka", "ottokar", "yeti", "sphinx", "kompass", "blechbert"],
  choices: 3,
};
/** What they say in the dark: nothing that has their own name in it. */
export function darkLines(p: Persona): string[] {
  const names = p.name.toLowerCase().split(/[^\p{L}]+/u).filter((x) => x.length > 2);
  return [...p.lines.neutral, ...p.lines.up].filter((x) => !names.some((n) => x.toLowerCase().includes(n)));
}
/** The caller and two others who could be calling, in any order. */
export function darkChoices(real: string, others: string[], random: () => number): string[] {
  const pool = [...new Set(others)].filter((x) => x !== real);
  const out = [real];
  while (pool.length && out.length < GHOST.choices) out.push(...pool.splice(Math.floor(random() * pool.length), 1));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
