/** The emergency service: one Bro has the mad appliance in front of them, the others have the manual. See shared/src/repair.ts. */
import { APPLIANCES, BUTTONS, CUSTOMER, MODULES, REPAIR, makePuzzle, pack, shortName, type Colour, type Lang, type Puzzle, type RepairStage, type RepairView } from "@bros/shared";

export interface RepairHost {
  now(): number;
  random(): number;
  lang(): Lang;
  crew(): { id: string; name: string; connected: boolean }[];
  touch(): void;
}

/** A technician who lost the connection may come back for this long; then somebody else takes the screwdriver. */
const GRACE = 12_000;

export class RepairGame {
  private stage: RepairStage = "brief";
  private endsAt = 0;
  private round = 0;
  private rounds: number;
  private techId = "";
  private techGone = 0;
  private turns = new Map<string, number>();
  private appliance = "";
  private personaId = "";
  private puzzles: Puzzle[] = [];
  private solved: boolean[] = [];
  private strikes = 0;
  private line = "";
  private results: RepairView["results"] = [];
  private seen: string[] = [];

  constructor(private host: RepairHost) {
    const n = this.online.length;
    this.rounds = n === 1 || n === 3 ? 3 : 4;
    this.nextRound();
  }

  private get online() {
    return this.host.crew().filter((p) => p.connected);
  }
  private get solo() {
    return this.online.length <= 1;
  }
  private get lang() {
    return this.host.lang();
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
  private say(what: keyof typeof CUSTOMER) {
    const lines = CUSTOMER[what][this.lang].filter((x) => x !== this.line);
    this.line = this.pick(lines);
  }
  private get count() {
    const plan = this.rounds === 3 ? [REPAIR.modules[0], REPAIR.modules[1], REPAIR.modules[3]] : REPAIR.modules;
    return plan[Math.min(plan.length, this.round) - 1];
  }

  /** Whoever has had the screwdriver least often is next. */
  private nextTech(not = "") {
    const crew = this.online.filter((p) => p.id !== not || this.online.length === 1);
    return [...crew].sort((a, b) => (this.turns.get(a.id) ?? 0) - (this.turns.get(b.id) ?? 0))[0]?.id ?? "";
  }
  private hand(id: string) {
    this.techId = id;
    this.techGone = 0;
    this.turns.set(id, (this.turns.get(id) ?? 0) + 1);
  }

  private nextRound() {
    const tech = this.nextTech(this.techId);
    if (this.round >= this.rounds || !tech) return this.finish();
    this.round++;
    this.hand(tech);
    const world = pack(this.lang);
    const personas = world.personas.filter((p) => !p.baiter && !p.season && !p.gimmick && p.id !== this.personaId);
    const persona = this.pick(personas);
    this.personaId = persona.id;
    const left = APPLIANCES.filter((a) => !this.seen.includes(a.id));
    this.appliance = this.pick(left.length ? left : APPLIANCES).id;
    this.seen.push(this.appliance);
    // the first modules are in the appliance; the manual has a page for all of them, so you have to ask what's there
    this.puzzles = this.shuffle(MODULES).map((kind) => makePuzzle(kind, () => this.host.random(), shortName(persona.name)));
    this.solved = this.puzzles.slice(0, this.count).map(() => false);
    this.strikes = 0;
    this.say("start");
    this.stage = "brief";
    this.endsAt = this.host.now() + REPAIR.brief * 1000;
    this.host.touch();
  }

  private begin() {
    this.stage = "fix";
    this.endsAt = this.host.now() + Math.round((REPAIR.base + REPAIR.perModule * this.count) * (this.solo ? REPAIR.solo : 1)) * 1000;
    this.host.touch();
  }

  private close(won: boolean) {
    const left = won ? Math.max(0, Math.floor((this.endsAt - this.host.now()) / 1000)) : 0;
    const points = won ? REPAIR.solved + left - this.strikes * REPAIR.perStrike : this.solved.filter(Boolean).length * REPAIR.perHalf;
    this.results.push({ techId: this.techId, appliance: this.appliance, won, left, strikes: this.strikes, points: Math.max(0, points) });
    this.say(won ? "won" : "lost");
    this.stage = "result";
    this.endsAt = this.host.now() + REPAIR.result * 1000;
    this.host.touch();
  }

  private finish() {
    this.stage = "end";
    this.endsAt = 0;
    this.host.touch();
  }

  tick() {
    if (this.stage === "end") return;
    const now = this.host.now();
    if (this.stage === "fix") {
      const tech = this.host.crew().find((p) => p.id === this.techId);
      if (tech?.connected) this.techGone = 0;
      else this.techGone ||= now;
      if (this.techGone && now - this.techGone >= GRACE) {
        const next = this.nextTech(this.techId);
        if (next && next !== this.techId) {
          this.hand(next);
          this.host.touch();
        }
      }
    }
    if (now < this.endsAt) return;
    if (this.stage === "brief") this.begin();
    else if (this.stage === "fix") this.close(false);
    else this.nextRound();
  }

  /** Is the module set the way the manual says? */
  private right(p: Puzzle, tried: string): boolean {
    const d = p.device;
    switch (d.kind) {
      case "fuses": return d.order.join() === p.key;
      case "dials": {
        const want = JSON.parse(p.key) as Record<string, number>;
        return d.ids.every((id, i) => d.values[i] === want[id]);
      }
      case "lingo": return !!d.pressed && `${d.pressed.c}${d.pressed.n}` === p.key;
      default: return tried === p.key;
    }
  }

  handle(id: string, msg: Record<string, unknown>, host: boolean) {
    if (msg.do === "stop") {
      if (host && this.stage !== "end") this.finish();
      return;
    }
    if (msg.do === "go") {
      // no need to wait for the clock
      if ((host || id === this.techId) && this.stage === "brief") this.begin();
      else if (host && this.stage === "result") this.nextRound();
      return;
    }
    if (this.stage !== "fix" || id !== this.techId || typeof msg.m !== "number") return;
    const p = this.puzzles[msg.m];
    if (!p || this.solved[msg.m] !== false) return;
    const d = p.device;
    const at = (x: unknown, n: number) => (typeof x === "number" && Number.isInteger(x) && x >= 0 && x < n ? x : -1);
    switch (msg.do) {
      case "swap": {
        if (d.kind !== "fuses") return;
        const [i, j] = [at(msg.i, d.order.length), at(msg.j, d.order.length)];
        if (i < 0 || j < 0 || i === j) return;
        [d.order[i], d.order[j]] = [d.order[j], d.order[i]];
        break;
      }
      case "dial": {
        const i = d.kind === "dials" ? at(msg.i, d.values.length) : -1;
        if (d.kind !== "dials" || i < 0 || (msg.by !== 1 && msg.by !== -1)) return;
        d.values[i] = (d.values[i] + msg.by + 10) % 10;
        break;
      }
      case "press": {
        if (d.kind !== "lingo" || !BUTTONS.includes(msg.c as Colour)) return;
        const c = msg.c as Colour;
        d.pressed = d.pressed?.c === c ? { c, n: Math.min(9, d.pressed.n + 1) } : { c, n: 1 };
        break;
      }
      case "try": {
        const tried = d.kind === "ghost" ? d.names[at(msg.i, d.names.length)] : d.kind === "lamp" ? d.animals[at(msg.i, d.animals.length)] : "";
        if ((d.kind === "ghost" || d.kind === "lamp") && !tried) return;
        if (this.right(p, tried)) {
          this.solved[msg.m] = true;
          if (this.solved.every(Boolean)) return this.close(true);
          this.say("module");
        } else {
          this.strikes++;
          this.endsAt -= REPAIR.penalty * 1000;
          if (d.kind === "lingo") d.pressed = null;
          if (this.strikes >= REPAIR.strikes || this.host.now() >= this.endsAt) return this.close(false);
          this.say("strike");
        }
        break;
      }
      default:
        return;
    }
    this.host.touch();
  }

  view(): RepairView {
    const readers = this.online.filter((p) => p.id !== this.techId);
    const n = this.solved.length;
    return {
      stage: this.stage,
      endsAt: this.endsAt,
      round: this.round,
      rounds: this.rounds,
      techId: this.techId,
      appliance: this.appliance,
      personaId: this.personaId,
      line: this.line,
      strikes: this.strikes,
      modules: this.stage === "end" ? [] : this.puzzles.slice(0, n).map((p, i) => ({ device: p.device, solved: this.solved[i] })),
      // every reader gets some of the pages, the important ones first, so that everybody is needed
      pages: this.stage === "end" ? [] : this.puzzles.map((p, i) => ({ page: p.page, reader: readers.length ? readers[i % readers.length].id : this.techId })),
      results: this.results,
    };
  }
}
