/** "Hold music karaoke": see shared/src/karaoke.ts. The browsers listen for the beat, the server counts and keeps the peace. */
import { SING, applause, songOf, songSeconds, syllables, type Hit, type KaraokeSong, type SingView } from "@bros/shared";

export interface SingHost {
  now(): number;
  random(): number;
  crew(): { id: string; connected: boolean }[];
  touch(): void;
  /** One syllable has been sung (or not). */
  sung(playerId: string, i: number, q: Hit, applause: number): void;
}

export class SingGame {
  private stage: SingView["stage"] = "pick";
  private song: KaraokeSong | null = null;
  private parts: string[] = [];
  private startAt = 0;
  private done = new Set<string>();
  private hits: SingView["hits"] = {};
  private sum = 0;
  private count = 0;
  private result: SingView["result"] = null;

  constructor(private host: SingHost, private bests: Record<string, number>) {}

  private here = () => this.host.crew().filter((p) => p.connected).map((p) => p.id);

  /** Everybody gets their own lines in turn, the chorus is for all. Alone you sing everything. */
  private begin(song: KaraokeSong) {
    const crew = this.here();
    let turn = Math.floor(this.host.random() * crew.length);
    this.song = song;
    this.parts = song.lines.map((l) => (l.all || crew.length < 2 ? "" : crew[turn++ % crew.length]));
    this.done.clear();
    this.hits = {};
    this.sum = this.count = 0;
    this.result = null;
    this.stage = "ready";
    this.startAt = this.host.now() + SING.ready * 1000;
    this.host.touch();
  }
  view(): SingView {
    const crew = new Set(this.here());
    // whoever leaves in the middle of the song leaves their lines to everybody
    return { stage: this.stage, song: this.song?.id ?? "", parts: this.parts.map((id) => (crew.has(id) ? id : "")), startAt: this.startAt, hits: this.hits, result: this.result };
  }
  /** Out of everything that could have been sung by those who are here. */
  private finish() {
    const v = this.view();
    const crew = this.here().length || 1;
    const all = syllables(this.song!).reduce((n, s) => n + (v.parts[s.line] ? 1 : crew), 0);
    const share = Math.min(100, Math.round((this.sum / (2 * all)) * 100));
    const id = this.song!.id;
    this.result = { share, best: this.bests[id] ?? 0 };
    this.bests[id] = Math.max(this.bests[id] ?? 0, share);
    this.stage = "end";
    this.host.touch();
  }
  tick() {
    const time = (this.host.now() - this.startAt) / 1000;
    if (this.stage === "ready" && time >= 0) {
      this.stage = "sing";
      this.host.touch();
    }
    if (this.stage === "sing" && time >= songSeconds(this.song!) + SING.after) this.finish();
  }
  handle(id: string, msg: Record<string, unknown>, host: boolean) {
    this.tick();
    if (msg.do === "song" && host && (this.stage === "pick" || this.stage === "end")) {
      const song = songOf(msg.id);
      if (song) this.begin(song);
    } else if (msg.do === "stop" && host && (this.stage === "ready" || this.stage === "sing")) {
      this.stage = "pick";
      this.host.touch();
    } else if (msg.do === "hit" && this.stage === "sing") {
      const s = syllables(this.song!)[msg.i as number];
      const q = msg.q === 2 || msg.q === 1 ? msg.q : 0;
      const part = s && this.view().parts[s.line];
      const late = (this.host.now() - this.startAt) / 1000 - (s?.at ?? 0);
      if (!s || (part && part !== id) || this.done.has(`${id}:${s.i}`) || late < -1 || late > 3) return;
      this.done.add(`${id}:${s.i}`);
      (this.hits[id] ??= [0, 0, 0])[q]++;
      this.sum += q;
      this.count++;
      this.host.sung(id, s.i, q, applause(this.sum, this.count));
    }
  }
}
