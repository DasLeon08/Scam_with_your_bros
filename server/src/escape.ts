/** "Locked in!": see shared/src/escape.ts. Hides the numbers, remembers who has found what, and watches the clock. */
import { COIN_PLACES, ESCAPE, ESC_COLOURS, ESC_ROOMS, KEY_PLACES, PAUL_HELPS, escThing, type EscColour, type EscItem, type EscRoom, type EscapeView, type Lang } from "@bros/shared";

export interface EscapeHost {
  now(): number;
  random(): number;
  crew(): { id: string; connected: boolean }[];
  touch(): void;
}
type T = Record<Lang, string>;

export class EscapeGame {
  private stage: EscapeView["stage"] = "intro";
  private startAt: number;
  private endsAt: number;
  private where: Record<string, EscRoom> = {};
  private items: EscItem[] = [];
  private done: string[] = [];
  private touched = new Map<string, number>();
  private log: EscapeView["log"] = [];
  private n = 0;
  private tries = 0;
  private hints = 0;
  private told = new Set<string>();
  private result: EscapeView["result"] = null;
  private birds: Record<EscRoom, number>;
  private hour: number;
  private green: number;
  private wanted: number;
  private binders: boolean[];
  private switches: boolean[] = Array(ESCAPE.binders).fill(false);
  private mugs: EscColour[];
  private coinAt: string;
  private keyAt: string;

  constructor(private host: EscapeHost) {
    const int = (from: number, to: number) => from + Math.floor(host.random() * (to - from + 1));
    const shuffled = <X,>(xs: readonly X[]): X[] => {
      const out = [...xs];
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i);
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    };
    const [a, b, c] = shuffled([int(1, 3), int(1, 3), int(0, 3)]);
    this.birds = { office: a, archive: b, boss: c };
    this.hour = int(1, 9);
    this.green = int(0, 9);
    this.wanted = int(2, 10);
    // never all the same way round, that would be too easy to guess
    do this.binders = Array.from({ length: ESCAPE.binders }, () => host.random() < 0.5);
    while (new Set(this.binders).size < 2);
    this.mugs = shuffled(Object.keys(ESC_COLOURS) as EscColour[]);
    this.coinAt = COIN_PLACES[int(0, COIN_PLACES.length - 1)];
    this.keyAt = KEY_PLACES[int(0, KEY_PLACES.length - 1)];
    this.startAt = host.now() + ESCAPE.intro * 1000;
    this.endsAt = this.startAt + ESCAPE.minutes * 60_000;
  }

  private digit = (c: EscColour) => (c === "red" ? this.birds.office + this.birds.archive + this.birds.boss : c === "yellow" ? this.hour : c === "green" ? this.green : this.wanted - 1);
  get code() {
    return this.mugs.map(this.digit).join("");
  }
  private roomOf = (id: string): EscRoom => this.where[id] ?? "office";

  view(): EscapeView {
    const uv = this.done.includes("uv");
    return {
      stage: this.stage, startAt: this.startAt, endsAt: this.endsAt,
      where: Object.fromEntries(this.host.crew().filter((p) => p.connected).map((p) => [p.id, this.roomOf(p.id)])),
      items: [...this.items], done: [...this.done], seen: [...this.touched.keys()], birds: this.birds, hour: this.hour, binders: this.binders, switches: [...this.switches], mugs: this.mugs,
      green: uv ? this.green : null, wanted: this.done.includes("pigeon") ? this.wanted : null,
      log: this.log.slice(-8), tries: this.tries, hints: this.hints, result: this.result,
    };
  }
  private say(by: string, thing: string, text: T) {
    this.log.push({ n: ++this.n, by, thing, text });
    if (this.log.length > 30) this.log = this.log.slice(-12);
  }
  private finish(won: boolean) {
    this.stage = "end";
    this.result = { won, seconds: Math.max(1, Math.round((ESCAPE.minutes * 60_000 - Math.max(0, this.endsAt - this.host.now())) / 1000)), code: this.code };
    this.host.touch();
  }

  tick() {
    const now = this.host.now();
    if (this.stage === "intro" && now >= this.startAt) {
      this.stage = "play";
      this.host.touch();
    }
    if (this.stage === "play" && now >= this.endsAt) this.finish(false);
  }

  /** Touching a thing: search it, use what we have on it, or just read what it says. */
  private touch(id: string, thing: string) {
    const x = escThing(thing);
    if (!x || this.roomOf(id) !== x.room) return;
    const times = this.touched.get(thing) ?? 0;
    this.touched.set(thing, times + 1);
    const has = (i: EscItem) => this.items.includes(i);
    const swap = (from: EscItem, to?: EscItem) => {
      this.items = [...this.items.filter((i) => i !== from), ...(to ? [to] : [])];
      this.done.push(thing);
    };
    const fill = (text: T, n: number): T => ({ de: text.de.replace("{n}", String(n)), en: text.en.replace("{n}", String(n)) });
    let text = x.say[Math.min(times, x.say.length - 1)];
    if (thing === this.coinAt || thing === this.keyAt) {
      if (!this.done.includes(thing)) {
        this.done.push(thing);
        this.items.push(thing === this.coinAt ? "coin" : "key");
        text = x.found!;
      } else text = x.say.at(-1)!;
    } else if (thing === "machine") {
      text = x.say[this.done.includes(thing) ? 2 : has("coin") ? 1 : 0];
      if (has("coin")) swap("coin", "biscuit");
    } else if (thing === "pigeon") {
      text = fill(x.say[this.done.includes(thing) ? 2 : has("biscuit") ? 1 : 0], this.wanted);
      if (has("biscuit")) swap("biscuit");
    } else if (thing === "drawer") {
      text = x.say[this.done.includes(thing) ? 2 : has("key") ? 1 : 0];
      if (has("key")) swap("key");
    } else if (thing === "portrait") {
      const uv = this.done.includes("uv");
      text = fill(x.say[uv ? 1 : 0], this.green);
      if (uv && !this.done.includes(thing)) this.done.push(thing);
    }
    this.say(id, thing, text);
  }

  /** The next thing that is still open. */
  private nextStep(): string {
    const d = (y: string) => this.done.includes(y);
    const has = (i: EscItem) => this.items.includes(i);
    if (!d("pigeon")) return has("biscuit") ? "pigeon" : has("coin") ? "machine" : "coin";
    if (!d("drawer")) return has("key") ? "drawer" : "key";
    if (!d("uv")) return "fuses";
    if (!d("portrait")) return "portrait";
    for (const y of ["clock", "count"]) if (!this.told.has(y)) return y;
    return "door";
  }

  handle(id: string, msg: Record<string, unknown>, host: boolean) {
    this.tick();
    if (msg.do === "stop" && host && this.stage !== "end") return this.finish(false);
    if (this.stage !== "play") return;
    if (msg.do === "go" && ESC_ROOMS.some((r) => r.id === msg.room)) this.where[id] = msg.room as EscRoom;
    else if (msg.do === "touch" && typeof msg.id === "string") this.touch(id, msg.id);
    else if (msg.do === "switch" && this.roomOf(id) === "archive" && !this.done.includes("uv") && this.switches[msg.i as number] !== undefined) {
      this.switches = this.switches.map((s, i) => (i === msg.i ? !s : s));
      if (this.switches.every((s, i) => s === this.binders[i])) {
        this.done.push("uv");
        this.say(id, "uv", { de: "💡 Klack! Irgendwo im Haus geht ein violettes Licht an.", en: "💡 Click! Somewhere in the house a violet light goes on." });
      }
    } else if (msg.do === "code" && typeof msg.code === "string" && /^\d{4}$/.test(msg.code) && this.roomOf(id) === "office") {
      if (msg.code === this.code) return this.finish(true);
      this.tries++;
      this.endsAt -= ESCAPE.wrong * 1000;
      this.say(id, "door", { de: `❌ ${msg.code}: falsch. Das Schloss tutet, und Bruno murmelt im Schlaf. (−${ESCAPE.wrong} Sekunden)`, en: `❌ ${msg.code}: wrong. The lock honks, and Bruno mumbles in his sleep. (−${ESCAPE.wrong} seconds)` });
    } else if (msg.do === "hint") {
      const step = this.nextStep();
      this.told.add(step);
      this.hints++;
      this.endsAt -= ESCAPE.hint * 1000;
      this.say("paul", "hint", PAUL_HELPS[step]);
    } else return;
    this.tick();
    this.host.touch();
  }
}
