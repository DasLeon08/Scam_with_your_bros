/** What Radio Coo plays: real moments of this shift first, otherwise something in between. */
import { FILLERS, REPORTS, WORDS, type Lang, type Moment } from "@bros/shared";

type Random = () => number;
interface Item {
  kind: Moment;
  data: Record<string, string>;
  at: number;
}
/** The more unusual, the sooner it is on air. */
const NEWS: Record<Moment, number> = { won: 9, calmed: 9, refund: 8, trapped: 9, human: 8, played: 8, pair: 9, inspected: 8, busted: 8, big: 8, exposed: 8, baited: 7, curio: 7, quota: 7, quick: 6, vip: 6, behind: 5, pokes: 5, horns: 5, hangup: 4, missed: 4, paid: 3, hack: 2, quiet: 2 };

export class Radio {
  private items: Item[] = [];
  /** What has been on air in this game: never the same sentence twice until there is nothing else. */
  private played = new Set<string>();
  private words: number[] = [];

  constructor(private random: Random) {}

  private pick<X>(xs: X[]): X {
    return xs[Math.floor(this.random() * xs.length)];
  }

  /** Something has happened. Old news is no news. */
  note(kind: Moment, at: number, data: Record<string, string> = {}) {
    this.items = [...this.items.filter((x) => at - x.at < 110_000), { kind, data, at }].slice(-12);
  }
  clear() {
    this.items = [];
  }

  /** The next programme. */
  next(lang: Lang, branch: string, names: string[]): string {
    const best = [...this.items].sort((a, b) => NEWS[b.kind] - NEWS[a.kind] || b.at - a.at)[0];
    if (best && (NEWS[best.kind] > 3 || this.random() < 0.75)) {
      const open = REPORTS[best.kind].map((x, i) => ({ x, id: `${best.kind}${i}` })).filter((y) => !this.played.has(y.id));
      if (open.length) {
        this.items = this.items.filter((x) => x !== best);
        const { x, id } = this.pick(open);
        this.played.add(id);
        return this.fill(x[lang], best.data);
      }
      // everything has been said about that
      this.items = this.items.filter((x) => x.kind !== best.kind);
      if (this.items.length) return this.next(lang, branch, names);
    }
    const all = FILLERS.filter((x) => !x.place || x.place === branch);
    let open = all.filter((x) => !this.played.has(x.id));
    if (!open.length) {
      // from the start again, but not with what was on just now
      const recent = [...this.played].slice(-6);
      for (const x of all) if (!recent.includes(x.id)) this.played.delete(x.id);
      open = all.filter((x) => !recent.includes(x.id));
    }
    const here = open.filter((x) => x.place);
    const f = here.length && this.random() < 0.5 ? here[0] : this.pick(open);
    this.played.add(f.id);
    return this.fill(f.text[lang], { p: names.length ? this.pick(names) : "Bruno" });
  }
  private fill(text: string, data: Record<string, string>) {
    return text.replace(/\{(\w)\}/g, (_, k: string) => data[k] ?? "?");
  }

  /** The next word of the hour; every word comes once. */
  word(): (typeof WORDS)[number] {
    if (!this.words.length) this.words = WORDS.map((_, i) => i);
    const i = this.pick(this.words);
    this.words = this.words.filter((x) => x !== i);
    return WORDS[i];
  }
}
