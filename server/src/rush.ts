/** "The hot line": see shared/src/rush.ts. Deals the callers, asks the brain what they think of a sentence, keeps lives and combo. */
import {
  BAIT, HANG_UP, NAVI_REPLY, RIDDLES, RUSH, RUSH_LINES, RUSH_NAVI, RUSH_SAYS, pack, rushSeconds, rushTimes,
  type Lang, type Persona, type RushKind, type RushLine, type RushView,
} from "@bros/shared";
import { SmartBrain, createMind, duify } from "./brain/index";
import { voiceOf } from "./brain/voices";

export interface RushHost {
  now(): number;
  random(): number;
  lang: Lang;
  crew(): { id: string; connected: boolean }[];
  touch(): void;
}
interface Card { persona: string; kind: RushKind; ask: string; options: { text: string; reply?: string }[]; right: number }

export class RushGame {
  private stage: RushView["stage"] = "ready";
  private endsAt: number;
  private lives = 0;
  private most = 0;
  private score = 0;
  private combo = 0;
  private best = 0;
  private hits = 0;
  private lines = new Map<string, RushLine & { card: Card; until: number }>();
  private team = new Map<string, { hits: number; misses: number }>();
  private last: string[] = [];
  private brain: SmartBrain;

  constructor(private host: RushHost) {
    this.brain = new SmartBrain({ random: () => 0.5 });
    this.endsAt = host.now() + RUSH.ready * 1000;
    this.lives = this.most = Math.min(RUSH.most, RUSH.lives + this.here().length - 1);
  }
  private here = () => this.host.crew().filter((x) => x.connected).map((x) => x.id);
  private pick = <X>(all: readonly X[]): X => all[Math.floor(this.host.random() * all.length)];
  private shuffle = <X>(all: X[]): X[] => all.map((v) => ({ v, r: this.host.random() })).sort((a, b) => a.r - b.r).map((x) => x.v);
  private get level() {
    return 1 + Math.floor(this.hits / (RUSH.level * Math.max(1, Math.min(3, this.here().length))));
  }

  /* ---------------- the callers ---------------- */

  private say = (all: Record<Lang, string[]>) => this.pick(all[this.host.lang]);
  /** What this caller thinks of a sentence, straight from the brain of the normal game. */
  private taste(p: Persona, text: string) {
    const mind = createMind(0.5);
    mind.done.who = mind.done.what = true;
    const { delta, reply } = this.brain.respondSync({ persona: p, scheme: pack(this.host.lang).scheme("toaster")!, trust: 45, turn: 3, history: [], message: text, intelHit: null, mind });
    // they'd ask their question again, but here comes the next caller already
    const short = voiceOf(p.id, this.host.lang).ask.proof.reduce((x, q) => x.replace(q, "").trim(), reply);
    return { delta, reply: short };
  }
  private tips(p: Persona): string[] {
    const { lang } = this.host;
    const things = pack(lang).scheme("toaster")!.things;
    return voiceOf(p.id, lang).proofTips.map((x) => x.replaceAll("{things}", things)).filter((x) => !x.includes("{") && x.length <= 84);
  }
  private card(): Card {
    const world = pack(this.host.lang);
    const level = this.level;
    const r = this.host.random();
    const make = (persona: string, kind: RushKind, ask: string, right: Card["options"][number], wrong: Card["options"]): Card => {
      const options = this.shuffle([right, ...wrong]);
      return { persona, kind, ask, options, right: options.indexOf(right) };
    };
    const plain = world.personas.filter((p) => !p.season && !p.gimmick && !p.complaint && !this.last.includes(p.id));
    if (level >= RUSH.baiters && r < 0.16) {
      const all = world.personas.filter((p) => p.baiter);
      const fresh = all.filter((p) => !this.last.includes(p.id));
      const who = this.pick(fresh.length ? fresh : all);
      const tips = this.shuffle(plain.filter((p) => !p.baiter).flatMap((p) => this.tips(p))).slice(0, 2);
      return make(who.id, "baiter", this.say(BAIT), { text: HANG_UP[this.host.lang], reply: this.say(RUSH_SAYS.bait) }, tips.map((text) => ({ text })));
    }
    if (level >= RUSH.odd && r < 0.42) {
      const kind = this.pick(["cat", "old", "flip", "navi", "riddle"] as const);
      if (kind === "riddle") {
        const x = this.pick(RIDDLES);
        const l = this.host.lang;
        return make("sphinx", kind, x.ask[l], { text: x.words[l][0] }, this.shuffle(x.wrong[l]).slice(0, 2).map((text) => ({ text })));
      }
      if (kind === "navi") {
        const ways = this.shuffle(RUSH_NAVI.ways).map((x) => x.say[this.host.lang][0]);
        const big = (x: string) => x[0].toUpperCase() + x.slice(1);
        const ask = this.say(RUSH_NAVI.asks).replace("{way}", ways[0]).replace("{Way}", big(ways[0])).replace("{not}", ways[1]);
        const [a, b, c] = ways.map((x) => ({ text: this.say(NAVI_REPLY).replace("{Way}", big(x)) }));
        return make("navina", kind, ask, a, [b, c]);
      }
      const x = RUSH_LINES[kind];
      return make(x.who, kind, this.say(x.asks), { text: this.say(x.right) }, this.shuffle(x.wrong[this.host.lang]).slice(0, 2).map((text) => ({ text })));
    }
    // the main thing: a caller, a sentence they love, and two they can't stand
    const p = this.pick(plain.filter((x) => !x.baiter));
    const du = voiceOf(p.id, this.host.lang).du;
    const others = this.shuffle(world.personas.filter((x) => x !== p && !x.baiter && !x.gimmick && (this.host.lang === "en" || du || !voiceOf(x.id, "de").du)).flatMap((x) => this.tips(x).map((y) => (du && this.host.lang === "de" && !voiceOf(x.id, "de").du ? duify(y) : y))).filter((x) => !/\p{L}+en du\b|du sich|\bSie\b.*\bdu\b/u.test(x) || this.host.lang === "en"));
    const own = this.shuffle(this.tips(p));
    let right: Card["options"][number] | undefined;
    const wrong: Card["options"] = [];
    const wide = this.host.random() < 0.4; // sometimes it isn't their own favourite, but something in their taste
    for (const text of [...(wide ? others.slice(0, 7) : []), ...own]) {
      const t = this.taste(p, text);
      if (t.delta >= 14) { right = { text, reply: t.reply }; break; }
    }
    right ??= { text: own[0], reply: this.taste(p, own[0]).reply };
    // out of nine sentences for other people the two that go down worst
    const worst = others.filter((x) => x !== right!.text).slice(-9).map((text) => ({ text, ...this.taste(p, text) })).sort((a, b) => a.delta - b.delta);
    for (const x of worst.slice(0, 2)) wrong.push({ text: x.text, reply: x.delta <= -4 ? x.reply : this.say(RUSH_SAYS.no) });
    if (level >= RUSH.baiters && this.host.random() < 0.3) wrong[1] = { text: HANG_UP[this.host.lang], reply: this.say(RUSH_SAYS.honest) };
    return make(p.id, "taste", this.pick(voiceOf(p.id, this.host.lang).ask.proof), right, wrong);
  }
  private deal(id: string) {
    const card = this.card();
    this.last = [...this.last, card.persona].slice(-5);
    const now = this.host.now();
    this.lines.set(id, {
      card, n: (this.lines.get(id)?.n ?? 0) + 1, persona: card.persona, kind: card.kind, ask: card.ask, options: card.options.map((x) => x.text),
      startAt: now, endsAt: now + rushSeconds(this.level) * 1000, picked: -1, right: -1, reply: "", won: 0, until: 0,
    });
    if (!this.team.has(id)) this.team.set(id, { hits: 0, misses: 0 });
  }

  /* ---------------- the game ---------------- */

  answer(id: string, n: unknown, i: unknown) {
    const x = this.lines.get(id);
    if (this.stage !== "play" || !x || x.picked >= 0 || x.n !== n || typeof i !== "number" || !Number.isInteger(i) || i < 0 || i >= x.options.length) return;
    this.settle(id, i);
  }
  private settle(id: string, i: number) {
    const x = this.lines.get(id)!;
    const now = this.host.now();
    const { card } = x;
    const mine = this.team.get(id)!;
    x.picked = i;
    x.right = card.right;
    if (i === card.right) {
      const quick = Math.max(0, (x.endsAt - now) / (x.endsAt - x.startAt));
      this.combo++;
      this.hits++;
      mine.hits++;
      this.best = Math.max(this.best, this.combo);
      x.won = Math.round((RUSH.points + quick * RUSH.quick) / 10) * 10 * rushTimes(this.combo);
      this.score += x.won;
      x.reply = card.options[i].reply || this.say(RUSH_SAYS.yes);
      x.until = now + RUSH.yes * 1000;
    } else {
      this.combo = 0;
      this.lives--;
      mine.misses++;
      x.reply = i === 9 ? this.say(RUSH_SAYS.late) : (card.options[i].reply || this.say(RUSH_SAYS.no));
      x.until = now + RUSH.no * 1000;
    }
    this.host.touch();
  }
  tick() {
    const now = this.host.now();
    if (this.stage === "ready" && now >= this.endsAt) {
      this.stage = "play";
      this.host.touch();
    }
    if (this.stage !== "play") return;
    const here = this.here();
    for (const id of [...this.lines.keys()]) if (!here.includes(id)) { this.lines.delete(id); this.host.touch(); }
    for (const id of here) {
      const x = this.lines.get(id);
      if (x && x.picked < 0 && now >= x.endsAt && this.lives > 0) this.settle(id, 9);
      else if (this.lives > 0 && (!x || (x.picked >= 0 && now >= x.until))) { this.deal(id); this.host.touch(); }
    }
    // the last mistake stays on the screen for a moment
    if (this.lives <= 0 && [...this.lines.values()].every((x) => x.picked < 0 || now >= x.until)) this.finish();
  }
  finish() {
    if (this.stage === "end") return;
    this.stage = "end";
    this.lines.clear();
    this.host.touch();
  }
  view(): RushView {
    return {
      stage: this.stage, endsAt: this.endsAt, lives: Math.max(0, this.lives), most: this.most, score: this.score, combo: this.combo, best: this.best, hits: this.hits, level: this.level,
      lines: Object.fromEntries([...this.lines].map(([id, { card: _c, until: _u, ...x }]) => [id, x])),
      team: [...this.team].map(([id, x]) => ({ id, ...x })),
    };
  }
}
