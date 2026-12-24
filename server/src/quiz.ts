/** Remembers what can be asked about a shift, and runs the quiz. */
import { QUESTIONS, QUIZ, type Lang, type QuestionId, type QuizView } from "@bros/shared";

interface Call {
  id: string;
  caller: string;
  player: string;
  /** What was sold, if anything. */
  scheme: string;
  amount: number;
  outcome: string;
}
/** Everything from today that has exactly one right answer. */
export class ShiftNotes {
  calls: Call[] = [];
  lines: { player: string; caller: string; text: string }[] = [];
  files: { caller: string; label: string }[] = [];
  events: string[] = [];
  motto = "";
  words = 0;
}
export interface QuizWorld {
  lang: Lang;
  players: string[];
  /** Everything that could have been: for the wrong answers. */
  callers: string[];
  schemes: string[];
  mottos: string[];
  events: string[];
  files: (caller: string) => string[];
  random: () => number;
}
export interface Question {
  text: string;
  options: string[];
  right: number;
}

export function questions(n: ShiftNotes, w: QuizWorld): Question[] {
  const pick = <X>(xs: X[]): X => xs[Math.min(xs.length - 1, Math.floor(w.random() * xs.length))];
  const shuffle = <X>(xs: X[]): X[] => {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(w.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const make = (id: QuestionId, right: string, wrong: string[], fill: { c?: string; s?: string } = {}, least = 2): Question | null => {
    const others = shuffle([...new Set(wrong)].filter((x) => x && x !== right)).slice(0, 3);
    if (!right || others.length < least - 1) return null;
    const options = shuffle([right, ...others]);
    return { text: QUESTIONS[id][w.lang].replace("{c}", fill.c ?? "").replace("{s}", fill.s ?? ""), options, right: options.indexOf(right) };
  };
  /** Numbers that look possible, too. */
  const near = (x: number, step: number) => [-3, -2, -1, 1, 2, 3].map((k) => x + k * step).filter((y) => y >= 0).map(String);
  /** Callers who were here only once today: otherwise there would be two right answers. */
  const once = n.calls.filter((c) => n.calls.filter((x) => x.caller === c.caller).length === 1);
  const sold = once.filter((c) => c.outcome === "paid" && c.scheme);
  const today = new Set(n.calls.map((c) => c.caller));
  const angry = n.calls.filter((c) => c.outcome === "hangup");
  const others = w.callers.filter((c) => !today.has(c));
  const good = n.lines.filter((l) => l.text.length >= 14 && l.text.length <= 90 && n.lines.filter((x) => x.text === l.text).length === 1);
  const out: (Question | null)[] = [];
  if (n.calls.length > 1) out.push(make("first", n.calls[0].caller, [...today, ...others]));
  if (w.players.length > 1 && once.length) { const c = pick(once); out.push(make("who", c.player, w.players, { c: c.caller })); }
  if (sold.length) { const c = pick(sold); out.push(make("bought", c.scheme, w.schemes, { c: c.caller }, 3)); }
  if (sold.length) { const c = pick(sold); out.push(make("paid", String(c.amount), near(c.amount, Math.max(10, Math.round(c.amount / 50) * 10)), { c: c.caller }, 3)); }
  if (angry.length) { const c = pick(angry); out.push(make("hungup", c.caller, [...today].filter((x) => !angry.some((y) => y.caller === x)).concat(others), {}, 3)); }
  if (w.players.length > 1 && good.length) { const l = pick(good); out.push(make("said", l.player, w.players, { s: l.text })); }
  if (today.size > 1 && good.length) { const l = pick(good); out.push(make("heard", l.caller, [...today], { s: l.text })); }
  if (n.calls.length > 1) out.push(make("calls", String(n.calls.length), near(n.calls.length, 1)));
  if (n.events.length) out.push(make("event", pick(n.events), w.events.filter((x) => !n.events.includes(x)), {}, 3));
  if (n.motto) out.push(make("motto", n.motto, w.mottos, {}, 3));
  if (n.files.length) { const f = pick(n.files); out.push(make("file", f.label, w.callers.filter((c) => c !== f.caller).flatMap(w.files), { c: f.caller }, 3)); }
  if (n.words > 20) out.push(make("words", String(n.words), [0.4, 0.65, 1.5, 2.2].map((k) => String(Math.round(n.words * k))), {}, 3));
  return shuffle(out.filter((x): x is Question => !!x)).slice(0, QUIZ.questions);
}

export class Quiz {
  private n = 0;
  private endsAt: number;
  private picks = new Map<string, number>();
  private revealed = false;
  private over = false;
  private scores = new Map<string, number>();

  constructor(
    private all: Question[],
    private prizeEach: number,
    now: number,
  ) {
    this.endsAt = now + QUIZ.seconds * 1000;
  }
  get finished() {
    return this.over;
  }
  get right() {
    return [...this.scores.values()].reduce((n, x) => n + x, 0);
  }
  get prize() {
    return Math.round((this.right * this.prizeEach) / 5) * 5;
  }

  answer(player: string, option: unknown): boolean {
    if (this.over || this.revealed || this.picks.has(player) || !Number.isInteger(option) || !this.all[this.n].options[option as number]) return false;
    this.picks.set(player, option as number);
    return true;
  }
  /** True if there's something new to see. */
  tick(now: number, here: string[]): boolean {
    if (this.over) return false;
    if (!this.revealed && (now >= this.endsAt || (here.length > 0 && here.every((id) => this.picks.has(id))))) {
      this.revealed = true;
      for (const [id, x] of this.picks) if (x === this.all[this.n].right) this.scores.set(id, (this.scores.get(id) ?? 0) + 1);
      this.endsAt = now + QUIZ.reveal * 1000;
      return true;
    }
    if (!this.revealed || now < this.endsAt) return false;
    this.revealed = false;
    this.picks.clear();
    if (++this.n >= this.all.length) this.over = true;
    else this.endsAt = now + QUIZ.seconds * 1000;
    return true;
  }
  view(): QuizView {
    const q = this.all[Math.min(this.n, this.all.length - 1)];
    return {
      n: this.n,
      of: this.all.length,
      question: this.over ? "" : q.text,
      options: this.over ? [] : q.options,
      endsAt: this.endsAt,
      done: [...this.picks.keys()],
      right: this.revealed ? q.right : -1,
      picks: this.revealed ? Object.fromEntries(this.picks) : {},
      scores: Object.fromEntries(this.scores),
      prize: this.over ? this.prize : 0,
      over: this.over,
    };
  }
}
