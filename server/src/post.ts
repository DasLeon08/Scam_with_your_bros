/** "Pass it on": see shared/src/post.ts. Everybody writes at the same time, the sheets go round, then a caller hears every story. */
import { INGREDIENTS, PAUL_WRITES, POST, POST_STEPS, pack, randomCustom, sanitizeText, usesIngredient, type Lang, type PostStage, type PostView } from "@bros/shared";
import { createMind, type CallerBrain } from "./brain";

export interface PostHost {
  now(): number;
  random(): number;
  lang(): Lang;
  crew(): { id: string; name: string; connected: boolean }[];
  brain: CallerBrain;
  touch(): void;
}

interface Line {
  playerId: string;
  name: string;
  text: string;
  ingredient: number;
  used: boolean;
  /** What the caller says to it, and how much they trust you afterwards. */
  reply: string;
  delta: number;
  trust: number;
}
interface Sheet {
  schemeId: string;
  personaId: string;
  lines: Line[];
  /** The caller hung up after this many sentences (or never). */
  cut: number;
  paid: number;
  hearts: Map<string, number>;
}
const PAUL = "paul";

export class PostGame {
  private stage: PostStage = "write";
  private endsAt = 0;
  private step = 0;
  private sheets: Sheet[] = [];
  /** Who writes, in this order; the sheets go round. Paul is there when somebody is alone. */
  private writers: string[] = [];
  private names = new Map<string, string>();
  private drafts = new Map<string, string>();
  private ingredients = new Map<string, number>();
  private at = { sheet: 0, line: 0, reply: false };
  private busy = false;

  constructor(private host: PostHost) {
    const crew = host.crew().filter((p) => p.connected);
    this.writers = this.shuffle(crew.map((p) => p.id));
    for (const p of crew) this.names.set(p.id, p.name);
    if (this.writers.length === 1) this.writers.push(PAUL);
    this.names.set(PAUL, pack(host.lang()).intern.name);
    const personas = this.shuffle(pack(host.lang()).personas.filter((p) => !p.baiter && !p.season && !p.gimmick));
    this.sheets = this.writers.map((_, i) => ({ schemeId: randomCustom(() => host.random()), personaId: personas[i % personas.length].id, lines: [], cut: Infinity, paid: 0, hearts: new Map() }));
    this.write();
  }

  private pick<T>(xs: readonly T[]): T {
    return xs[Math.floor(this.host.random() * xs.length)];
  }
  private shuffle<T>(xs: readonly T[]): T[] {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.host.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  private online(id: string) {
    return this.host.crew().some((p) => p.id === id && p.connected);
  }
  /** Which sheet lies in front of whom in this step. */
  private sheetOf(id: string) {
    const i = this.writers.indexOf(id);
    return i < 0 ? -1 : (i + this.step) % this.writers.length;
  }

  /* ---------------- writing ---------------- */

  private write() {
    this.stage = "write";
    this.drafts.clear();
    this.ingredients.clear();
    const pool = this.shuffle(INGREDIENTS.map((_, i) => i));
    this.writers.forEach((id, i) => this.ingredients.set(id, pool[i % pool.length]));
    this.endsAt = this.host.now() + POST.write * 1000;
    this.host.touch();
  }

  private collect() {
    const lang = this.host.lang();
    const step = POST_STEPS[this.step].id;
    for (const id of this.writers) {
      const mine = this.drafts.get(id);
      const text = mine || this.pick(PAUL_WRITES[step][lang]);
      const by = mine ? id : PAUL;
      const ingredient = this.ingredients.get(id)!;
      this.sheets[this.sheetOf(id)].lines.push({ playerId: by, name: this.names.get(by) ?? "?", text, ingredient, used: !!mine && usesIngredient(text, INGREDIENTS[ingredient], lang), reply: "", delta: 0, trust: 0 });
    }
    this.step++;
    if (this.step < POST_STEPS.length) return this.write();
    this.busy = true;
    void this.listen().finally(() => {
      this.busy = false;
      this.at = { sheet: 0, line: 0, reply: false };
      this.read();
    });
  }

  /** The callers hear the stories, all at once; the screen shows it slowly afterwards. */
  private async listen() {
    const world = pack(this.host.lang());
    for (const sheet of this.sheets) {
      const persona = world.persona(sheet.personaId)!;
      const scheme = world.scheme(sheet.schemeId)!;
      const mind = createMind(this.host.random());
      let trust: number = POST.trust;
      const history: { from: "caller" | "player"; text: string }[] = [];
      for (const [i, line] of sheet.lines.entries()) {
        let reply = { reply: this.pick(persona.lines.neutral), delta: 0, hangUp: false, pays: false, amount: scheme.amount };
        try {
          reply = await this.host.brain.respond({ persona, scheme, trust, turn: i + 1, history, message: line.text, intelHit: null, mind, playerName: line.name });
        } catch {
          /* the caller just mumbles something */
        }
        // the story goes on whether the caller got it or not, so they go along with it: no "but who are you?" at the end
        mind.done[POST_STEPS[i].id === "deal" ? "price" : (POST_STEPS[i].id as "who" | "what" | "proof" | "price")] = true;
        mind.asked = null;
        line.delta = Math.max(POST.worst, reply.delta) + (line.used ? POST.ingredient : 0);
        trust = Math.max(0, Math.min(100, trust + line.delta));
        line.trust = trust;
        history.push({ from: "player", text: line.text }, { from: "caller", text: reply.reply });
        const last = i === sheet.lines.length - 1;
        if (trust <= 0 && sheet.cut === Infinity) {
          sheet.cut = i + 1;
          line.reply = this.pick(persona.lines.hangup);
        } else if (last && trust >= POST.pays) {
          sheet.paid = Math.round((reply.amount * persona.wallet * trust) / 60 / 10) * 10;
          line.reply = this.pick(persona.lines.pay);
        } else line.reply = last ? this.pick(persona.lines.hangup) : reply.reply;
      }
    }
  }

  /* ---------------- reading ---------------- */

  private read() {
    this.stage = "read";
    const { text, reply } = this.sheets[this.at.sheet].lines[this.at.line];
    const said = this.at.reply ? reply : text;
    this.endsAt = this.host.now() + POST.line + said.length * POST.letter;
    this.host.touch();
  }
  private next() {
    const sheet = this.sheets[this.at.sheet];
    const cut = this.at.line + 1 >= sheet.cut;
    if (!this.at.reply && this.at.line < sheet.cut) this.at.reply = true;
    else if (cut || this.at.line + 1 >= sheet.lines.length) {
      this.at.line = sheet.lines.length - 1;
      this.at.reply = true;
      this.stage = "heart";
      this.endsAt = this.host.now() + POST.heart * 1000;
      return this.host.touch();
    } else {
      this.at.line++;
      this.at.reply = false;
    }
    this.read();
  }
  private afterHearts() {
    if (this.at.sheet + 1 >= this.sheets.length) return this.finish();
    this.at = { sheet: this.at.sheet + 1, line: 0, reply: false };
    this.read();
  }
  private finish() {
    this.stage = "end";
    this.endsAt = 0;
    this.host.touch();
  }
  /** Everybody who can vote for this story: not alone with one's own sentences. */
  private voters() {
    const lines = this.sheets[this.at.sheet].lines;
    return this.host.crew().filter((p) => p.connected && lines.some((l) => l.playerId !== p.id));
  }

  tick() {
    if (this.busy || this.stage === "end") return;
    if (this.stage === "write" && this.writers.every((id) => id === PAUL || this.drafts.has(id) || !this.online(id))) return this.collect();
    if (this.host.now() < this.endsAt) return;
    if (this.stage === "write") this.collect();
    else if (this.stage === "read") this.next();
    else this.afterHearts();
  }

  handle(id: string, msg: Record<string, unknown>, host: boolean) {
    if (this.busy) return;
    switch (msg.do) {
      case "write": {
        const { text } = sanitizeText(msg.text, 160, this.host.lang());
        if (this.stage !== "write" || !this.writers.includes(id)) return;
        if (text) this.drafts.set(id, text);
        else this.drafts.delete(id);
        this.host.touch();
        if (this.writers.every((x) => x === PAUL || this.drafts.has(x) || !this.online(x))) this.collect();
        break;
      }
      case "heart": {
        const sheet = this.sheets[this.at.sheet];
        const line = typeof msg.line === "number" ? sheet.lines[msg.line] : undefined;
        if (this.stage !== "heart" || !line || line.playerId === id) return;
        if (sheet.hearts.get(id) === msg.line) sheet.hearts.delete(id);
        else sheet.hearts.set(id, msg.line as number);
        this.host.touch();
        break;
      }
      case "next":
        if (!host) return;
        if (this.stage === "read") this.next();
        else if (this.stage === "heart") this.afterHearts();
        break;
      case "stop":
        if (host && this.stage !== "end") this.finish();
        break;
    }
  }

  view(): PostView {
    const show = (sheet: Sheet, i: number, upTo: number, reply: boolean) => ({
      schemeId: sheet.schemeId,
      personaId: sheet.personaId,
      cut: sheet.cut <= upTo + 1 ? sheet.cut : 0,
      paid: i < this.at.sheet || this.stage !== "read" ? sheet.paid : 0,
      done: i < this.at.sheet || this.stage !== "read",
      lines: sheet.lines.slice(0, upTo + 1).map((l, k) => {
        const answered = k < upTo || reply;
        return { playerId: l.playerId, name: l.name, text: l.text, ingredient: l.used ? l.ingredient : -1, reply: answered && k < sheet.cut ? l.reply : "", delta: answered ? l.delta : null, trust: answered ? l.trust : null, hearts: [...sheet.hearts].filter(([, n]) => n === k).map(([id]) => id) };
      }),
    });
    const reading = this.stage !== "write";
    return {
      stage: this.stage,
      endsAt: this.endsAt,
      step: Math.min(this.step, POST_STEPS.length - 1),
      sheets: this.sheets.length,
      sheet: this.at.sheet,
      desks: this.stage === "write" ? this.writers.filter((id) => id !== PAUL).map((id) => {
        const sheet = this.sheets[this.sheetOf(id)];
        // whoever writes the first two sentences knows what it is about; everybody else only sees the last sentence
        return { playerId: id, last: sheet.lines.at(-1)?.text ?? "", schemeId: this.step < 2 ? sheet.schemeId : "", ingredient: this.ingredients.get(id)!, done: this.drafts.has(id) };
      }) : [],
      stories: !reading ? [] : this.stage === "end" ? this.sheets.map((s, i) => show(s, i, s.lines.length - 1, true)) : this.sheets.slice(0, this.at.sheet + 1).map((s, i) => (i < this.at.sheet ? show(s, i, s.lines.length - 1, true) : show(s, i, this.at.line, this.at.reply))),
      voters: this.stage === "heart" ? this.voters().length : 0,
    };
  }
}
