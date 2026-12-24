/** "The Evening Paper": see shared/src/paper.ts. Words are handed in blind, then the articles are read out. */
import { ARTICLES, GAPS, PAPER, pack, sanitizeText, type Article, type Gap, type Lang, type PaperStage, type PaperView, type PaperWord } from "@bros/shared";

export interface PaperHost {
  now(): number;
  random(): number;
  lang(): Lang;
  crew(): { id: string; name: string; connected: boolean }[];
  touch(): void;
}
interface Sheet {
  article: Article;
  names: [string, string];
  /** Who fills in which gap. */
  by: string[];
  words: PaperWord[];
  lines: number;
}
const PAUL = "paul";

export class PaperGame {
  private stage: PaperStage = "write";
  private endsAt = 0;
  private round = 0;
  private sheets: Sheet[] = [];
  private drafts = new Map<string, string[]>();
  private order: Article[];

  constructor(private host: PaperHost) {
    this.order = this.shuffle(ARTICLES).slice(0, PAPER.articles);
    this.write();
  }

  private pick<X>(xs: readonly X[]): X {
    return xs[Math.min(xs.length - 1, Math.floor(this.host.random() * xs.length))];
  }
  private shuffle<X>(xs: readonly X[]): X[] {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.host.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  private here = () => this.host.crew().filter((p) => p.connected);
  private get sheet(): Sheet {
    return this.sheets[this.round];
  }

  /* ---------------- writing ---------------- */

  private write() {
    const crew = this.here();
    const article = this.order[this.round];
    const intern = pack(this.host.lang()).intern.name;
    const names = this.shuffle([...crew.map((p) => p.name), ...(crew.length < 2 ? [intern, "Gudrun"] : [])]);
    const writers = this.shuffle(crew.map((p) => p.id));
    // alone, Paul fills in a few, so that there is a surprise for you, too
    const paul = crew.length === 1 ? new Set(this.shuffle(article.gaps.map((_, i) => i)).slice(0, PAPER.paul)) : new Set<number>();
    const gaps = this.shuffle(article.gaps.map((_, i) => i).filter((i) => !paul.has(i)));
    const by: string[] = article.gaps.map(() => PAUL);
    if (writers.length) gaps.forEach((gap, i) => (by[gap] = writers[i % writers.length]));
    this.sheets.push({ article, names: [names[0] ?? intern, names[1] ?? "Gudrun"], by, words: [], lines: 0 });
    this.drafts.clear();
    this.stage = "write";
    const most = Math.max(1, ...writers.map((id) => by.filter((x) => x === id).length));
    this.endsAt = this.host.now() + (PAPER.write + PAPER.perGap * most) * 1000;
    this.host.touch();
  }
  private asks = (id: string): Gap[] => this.sheet.article.gaps.filter((_, i) => this.sheet.by[i] === id);
  private writers = () => [...new Set(this.sheet.by)].filter((id) => id !== PAUL);
  private allDone = () => this.writers().every((id) => this.drafts.has(id) || !this.here().some((p) => p.id === id));

  private collect() {
    const lang = this.host.lang();
    const { article, by } = this.sheet;
    const next = new Map<string, number>();
    const taken = new Set<string>();
    this.sheet.words = article.gaps.map((gap, i) => {
      const id = by[i];
      const n = next.get(id) ?? 0;
      next.set(id, n + 1);
      const mine = this.drafts.get(id)?.[n];
      if (mine) return { playerId: id, name: this.host.crew().find((p) => p.id === id)?.name ?? "?", text: mine, hearts: [] };
      const free = GAPS[gap].paul[lang].filter((x) => !taken.has(x));
      const text = this.pick(free.length ? free : GAPS[gap].paul[lang]);
      taken.add(text);
      return { playerId: PAUL, name: pack(lang).intern.name, text, hearts: [] };
    });
    this.stage = "read";
    this.sheet.lines = 0;
    this.next();
  }

  /* ---------------- reading ---------------- */

  private next() {
    const { article, words } = this.sheet;
    const text = article.text[this.host.lang()];
    if (this.sheet.lines >= text.length) {
      this.stage = "heart";
      this.endsAt = this.host.now() + (this.voters().length ? PAPER.heart : PAPER.solo) * 1000;
      return this.host.touch();
    }
    const line = text[this.sheet.lines++];
    const length = line.length + [...line.matchAll(/\{(\d)\}/g)].reduce((n, m) => n + words[Number(m[1])].text.length, 0);
    this.endsAt = this.host.now() + PAPER.line + length * PAPER.letter;
    this.host.touch();
  }
  private after() {
    this.round++;
    if (this.round < this.order.length) return this.write();
    this.round = this.order.length - 1;
    this.finish();
  }
  private finish() {
    // an article that was never read out doesn't get printed
    this.sheets = this.sheets.filter((s) => s.lines > 0);
    this.round = Math.max(0, this.sheets.length - 1);
    for (const s of this.sheets) s.lines = s.article.text[this.host.lang()].length;
    this.stage = "end";
    this.endsAt = 0;
    this.host.touch();
  }
  /** Nobody votes for their own word. */
  private voters = () => this.here().filter((p) => this.sheet.words.some((w) => w.playerId !== p.id && w.playerId !== PAUL));

  tick() {
    if (this.stage === "end") return;
    if (this.stage === "write" && this.allDone() && this.here().length) return this.collect();
    if (this.host.now() < this.endsAt) return;
    if (this.stage === "write") this.collect();
    else if (this.stage === "read") this.next();
    else this.after();
  }

  handle(id: string, msg: Record<string, unknown>, host: boolean) {
    switch (msg.do) {
      case "words": {
        const asks = this.stage === "write" ? this.asks(id) : [];
        if (!asks.length || !Array.isArray(msg.words)) return;
        // a word that had to be cut out isn't a word any more: Paul has a better one
        const clean = (raw: unknown) => ((r) => (r.removed ? "" : r.text))(sanitizeText(raw, PAPER.length, this.host.lang()));
        this.drafts.set(id, asks.map((_, i) => clean((msg.words as unknown[])[i])));
        if (this.allDone()) this.collect();
        else this.host.touch();
        break;
      }
      case "edit":
        if (this.stage === "write" && this.drafts.delete(id)) this.host.touch();
        break;
      case "heart": {
        const w = this.stage === "heart" && typeof msg.word === "number" ? this.sheet.words[msg.word] : undefined;
        if (!w || w.playerId === id) return;
        const had = w.hearts.includes(id);
        for (const x of this.sheet.words) x.hearts = x.hearts.filter((h) => h !== id);
        if (!had) w.hearts.push(id);
        this.host.touch();
        break;
      }
      case "next":
        if (!host) return;
        if (this.stage === "read") this.next();
        else if (this.stage === "heart") this.after();
        break;
      case "stop":
        if (host && this.stage !== "end") this.finish();
        break;
    }
  }

  view(): PaperView {
    const lang = this.host.lang();
    return {
      stage: this.stage,
      endsAt: this.endsAt,
      round: this.round,
      rounds: this.order.length,
      desks: this.stage === "write" ? this.writers().map((id) => ({ playerId: id, asks: this.asks(id), done: this.drafts.has(id) })) : [],
      // what it will be about stays a secret while they are writing
      articles: this.sheets.filter((s) => s.lines > 0).map((s) => {
        const seen = new Set(s.article.text[lang].slice(0, s.lines).flatMap((line) => [...line.matchAll(/\{(\d)\}/g)].map((m) => Number(m[1]))));
        return { id: s.article.id, names: s.names, lines: s.lines, words: s.words.map((w, i) => (seen.has(i) ? { ...w, hearts: [...w.hearts] } : null)) };
      }),
      voters: this.stage === "heart" ? this.voters().length : 0,
    };
  }
}
