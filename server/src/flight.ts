/** "Gudrun's flying lesson": see shared/src/flight.ts. The server flies along and decides; everybody else only looks ahead. */
import { FLIGHT, airTime, flap, flightScore, flyTo, metres, newBird, type Bird, type FlightBeat, type FlightView, type Wing } from "@bros/shared";

export interface FlightHost {
  now(): number;
  random(): number;
  crew(): { id: string; connected: boolean }[];
  touch(): void;
  /** Sends where the pigeon is; much smaller than the whole room. */
  beat(b: FlightBeat): void;
  /** Ten times a second, please (or not any more). */
  pulse(on: boolean): void;
}
/** Not at every pulse: this often is enough between the wing beats. */
const EVERY = 200;
const round = (x: number) => Math.round(x * 1000) / 1000;

export class FlightGame {
  private stage: FlightView["stage"] = "ready";
  private seed: number;
  private bird: Bird = newBird();
  private startAt: number;
  private n = new Map<string, [number, number]>();
  private soon: FlightBeat["soon"] = [];
  private flaps: Record<string, number> = {};
  private sent = 0;
  private result: FlightView["result"] = null;

  constructor(private host: FlightHost, private round: number, private best: number) {
    this.seed = 1 + Math.floor(host.random() * 1_000_000);
    this.startAt = host.now() + FLIGHT.ready * 1000;
    host.pulse(true);
  }

  /** Two Bros, two wings; whoever is alone has both, and with more of them several share one. The sides change every round. */
  private wings(): Record<Wing, string[]> {
    const crew = this.host.crew().filter((p) => p.connected).map((p) => p.id);
    if (crew.length < 2) return { left: crew, right: crew };
    const at = (side: number) => crew.filter((_, i) => (i + this.round) % 2 === side);
    return { left: at(1), right: at(0) };
  }
  view(): FlightView {
    return { stage: this.stage, round: this.round, seed: this.seed, wings: this.wings(), startAt: this.startAt, result: this.result };
  }
  get score() {
    return Math.max(this.best, this.result?.score ?? 0);
  }

  private get time() {
    return (this.host.now() - this.startAt) / 1000;
  }
  private advance() {
    if (this.stage === "ready" && this.host.now() >= this.startAt) {
      this.stage = "fly";
      this.host.touch();
    }
    if (this.stage !== "fly") return;
    const time = this.time - FLIGHT.lag;
    const done = flyTo(this.bird, this.seed, Math.min(time, airTime(this.bird)), this.soon);
    for (const { beat, ok } of done) {
      const n = this.n.get(beat.id) ?? [0, 0];
      const side = beat.wing === "left" ? 0 : 1;
      n[side] = Math.max(n[side], beat.n);
      this.n.set(beat.id, n);
      if (ok) this.flaps[beat.id] = (this.flaps[beat.id] ?? 0) + 1;
    }
    if (done.length) this.soon = this.soon.filter((x) => !done.some((y) => y.beat === x));
    // a clock at the last moment makes the flight longer
    if (time < airTime(this.bird)) return;
    this.finish();
  }
  private finish() {
    const score = flightScore(this.bird);
    this.stage = "end";
    this.result = {
      metres: metres(this.bird.best), letters: this.bird.letters, bumps: this.bird.bumps, score, best: this.best,
      flaps: this.flaps,
    };
    this.host.pulse(false);
    this.host.touch();
  }
  private tell() {
    this.sent = this.host.now();
    const b = this.bird;
    this.host.beat({ bird: { ...b, t: round(b.t), x: round(b.x), y: round(b.y), vx: round(b.vx), vy: round(b.vy), left: round(b.left), right: round(b.right), hurt: round(b.hurt), best: round(b.best) }, n: Object.fromEntries(this.n), soon: this.soon });
  }

  /** Called ten times a second while she is in the air. */
  tick() {
    this.advance();
    if (this.stage === "fly" && this.host.now() - this.sent >= EVERY) this.tell();
  }

  handle(id: string, msg: Record<string, unknown>, host: boolean) {
    if (msg.do === "stop" && host && this.stage !== "end") return this.finish();
    if (msg.do !== "flap" || (msg.wing !== "left" && msg.wing !== "right")) return;
    this.advance();
    if (this.stage !== "fly" || !this.wings()[msg.wing].includes(id)) return;
    if (this.soon.length >= 12) return;
    // exactly when it was made, but not in the past and not in the future
    const at = Number.isFinite(msg.at) ? Number(msg.at) : 0;
    const n = Number.isFinite(msg.n) ? Math.max(0, Math.min(1e6, Math.floor(Number(msg.n)))) : 0;
    this.soon.push({ id, wing: msg.wing, n, t: Math.max(this.bird.t, Math.min(at, this.time)) });
    this.tell();
  }
}
