/**
 * Role swap: one Bro plays the caller with a secret on a card, the others all answer the same question,
 * and the caller picks the best sentence without knowing who wrote it. Everybody is the caller once.
 */
import { QUIRKS, SWAP, pack, randomCustom, sanitizeText, type Lang, type ServerMsg, type SwapCard, type SwapStage, type SwapView } from "@bros/shared";
import { voiceOf, type Stage } from "./brain";

export interface SwapHost {
  now(): number;
  random(): number;
  lang(): Lang;
  /** Everyone with a seat, in seat order. */
  crew(): { id: string; name: string; connected: boolean }[];
  send(id: string, msg: ServerMsg): void;
  touch(): void;
}

/** A caller who lost the connection may come back for this long. */
const GRACE = 12_000;

export class SwapGame {
  private stage: SwapStage = "card";
  private endsAt = 0;
  private round = 0;
  private done = new Set<string>();
  private callerId = "";
  private callerGone = 0;
  private cards: { personaId: string; quirkId: string }[] = [];
  private card: { personaId: string; quirkId: string } | null = null;
  private schemeId = "";
  private question = -1;
  private lines: SwapView["lines"] = [];
  private lastLine = 0;
  private answers = new Map<string, string>();
  private slots: { id: string; playerId: string; text: string }[] = [];
  private draft = { gold: "", silver: "", bad: "" };
  private options: string[] = [];
  private guesses = new Map<string, string>();
  private scores = new Map<string, number>();
  private gained = new Map<string, number>();
  private golds: SwapView["golds"] = [];

  constructor(private host: SwapHost) {
    this.nextRound();
  }

  /* ---------------- helpers ---------------- */

  private get online() {
    return this.host.crew().filter((p) => p.connected);
  }
  /** Everyone who has to convince the caller. */
  private get sellers() {
    return this.online.filter((p) => p.id !== this.callerId);
  }
  private name(id: string) {
    return this.host.crew().find((p) => p.id === id)?.name ?? "?";
  }
  private get steps(): Stage[] {
    return this.host.crew().length >= SWAP.bigTeam ? ["what", "proof"] : ["who", "what", "proof"];
  }
  private shuffle<T>(xs: T[]): T[] {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.host.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  private go(stage: SwapStage) {
    this.stage = stage;
    this.endsAt = stage === "end" ? 0 : this.host.now() + SWAP.seconds[stage] * 1000;
    this.host.touch();
  }
  private give(id: string, points: number) {
    this.scores.set(id, Math.max(0, (this.scores.get(id) ?? 0) + points));
    this.gained.set(id, (this.gained.get(id) ?? 0) + points);
  }

  /* ---------------- the round ---------------- */

  private nextRound() {
    const caller = this.online.find((p) => !this.done.has(p.id));
    if (!caller || this.online.length < 2) return this.finish();
    this.round++;
    this.done.add(caller.id);
    this.callerId = caller.id;
    this.callerGone = 0;
    const world = pack(this.host.lang());
    const personas = this.shuffle(world.personas.filter((p) => !p.baiter && !p.season)).slice(0, 3);
    const quirks = this.shuffle(QUIRKS).slice(0, 3);
    this.cards = personas.map((p, i) => ({ personaId: p.id, quirkId: quirks[i].id }));
    this.card = null;
    this.schemeId = randomCustom(() => this.host.random());
    this.question = -1;
    this.lines = [];
    this.answers.clear();
    this.slots = [];
    this.guesses.clear();
    this.options = [];
    this.gained.clear();
    this.go("card");
    for (const p of this.host.crew()) this.tellCard(p.id);
  }

  /** Only the caller sees the card. */
  tellCard(id: string) {
    const mine = id === this.callerId && this.stage !== "end";
    const card: SwapCard | null = mine ? { options: this.card ? [] : this.cards, personaId: this.card?.personaId ?? "", quirkId: this.card?.quirkId ?? "" } : null;
    this.host.send(id, { t: "card", card });
  }

  private choose(index: number) {
    this.card = this.cards[index] ?? this.cards[0];
    this.tellCard(this.callerId);
    this.ask();
  }

  private ask() {
    this.question++;
    this.answers.clear();
    this.slots = [];
    this.draft = { gold: "", silver: "", bad: "" };
    const voice = voiceOf(this.card!.personaId, this.host.lang());
    const texts = voice.ask[this.steps[this.question]];
    this.lines.push({ from: "caller", text: texts[Math.floor(this.host.random() * texts.length) % texts.length] });
    this.go("write");
  }

  private collect() {
    if (!this.answers.size) return this.afterQuestion();
    this.slots = this.shuffle([...this.answers.entries()]).map(([playerId, text], i) => ({ id: `s${i}`, playerId, text }));
    this.go("judge");
  }

  private points(slotId: string) {
    return slotId === this.draft.gold ? SWAP.gold : slotId === this.draft.silver ? SWAP.silver : slotId === this.draft.bad ? SWAP.bad : 0;
  }

  private reveal() {
    for (const s of this.slots) if (this.points(s.id)) this.give(s.playerId, this.points(s.id));
    const gold = this.slots.find((s) => s.id === this.draft.gold);
    if (gold) this.golds.push({ playerId: gold.playerId, name: this.name(gold.playerId), text: gold.text, caller: this.name(this.callerId), personaId: this.card!.personaId });
    this.go("reveal");
  }

  private afterQuestion() {
    if (this.question + 1 < this.steps.length) return this.ask();
    if (!this.sellers.length) return this.score();
    const right = this.card!.quirkId;
    const others = this.shuffle(QUIRKS.filter((q) => q.id !== right)).slice(0, SWAP.options - 1).map((q) => q.id);
    this.options = this.shuffle([right, ...others]);
    this.guesses.clear();
    this.go("guess");
  }

  private score() {
    for (const [id, quirk] of this.guesses) {
      if (quirk !== this.card!.quirkId) continue;
      this.give(id, SWAP.guess);
      this.give(this.callerId, SWAP.acted);
    }
    this.go("score");
  }

  private finish() {
    const last = this.callerId;
    this.go("end");
    if (last) this.tellCard(last);
  }

  /** Time is up: on with whatever is there. */
  private advance() {
    switch (this.stage) {
      case "card": return this.choose(0);
      case "write": return this.collect();
      case "judge": return this.reveal();
      case "reveal": return this.afterQuestion();
      case "guess": return this.score();
      case "score": return this.nextRound();
    }
  }

  tick() {
    if (this.stage === "end") return;
    const now = this.host.now();
    const caller = this.host.crew().find((p) => p.id === this.callerId);
    if (!caller?.connected) this.callerGone ||= now;
    else this.callerGone = 0;
    // the caller is gone for good: on with the next one
    if (this.callerGone && now - this.callerGone >= GRACE && this.stage !== "score") return this.nextRound();
    if (now >= this.endsAt) this.advance();
  }

  /* ---------------- what players send ---------------- */

  handle(id: string, msg: Record<string, unknown>, host: boolean) {
    const caller = id === this.callerId;
    const lang = this.host.lang();
    switch (msg.do) {
      case "card":
        if (caller && this.stage === "card" && typeof msg.index === "number" && this.cards[msg.index]) this.choose(msg.index);
        break;
      case "line": {
        // the caller plays along while the others are writing
        const { text } = sanitizeText(msg.text, 140, lang);
        const now = this.host.now();
        if (!caller || this.stage !== "write" || !text || now - this.lastLine < 1000) return;
        this.lastLine = now;
        this.lines.push({ from: "caller", text });
        if (this.lines.length > SWAP.maxLines) this.lines.shift();
        this.host.touch();
        break;
      }
      case "answer": {
        const { text } = sanitizeText(msg.text, 140, lang);
        if (caller || this.stage !== "write" || !text) return;
        this.answers.set(id, text);
        this.host.touch();
        if (this.sellers.every((p) => this.answers.has(p.id))) this.collect();
        break;
      }
      case "judge": {
        if (!caller || this.stage !== "judge") return;
        const slot = (x: unknown) => (typeof x === "string" && this.slots.some((s) => s.id === x) ? x : "");
        const [gold, silver, bad] = [slot(msg.gold), slot(msg.silver), slot(msg.bad)];
        const picked = [gold, silver, bad].filter(Boolean);
        if (new Set(picked).size !== picked.length) return;
        this.draft = { gold, silver, bad };
        if (msg.done === true && (gold || !this.slots.length)) this.reveal();
        break;
      }
      case "guess":
        if (caller || this.stage !== "guess" || typeof msg.quirk !== "string" || !this.options.includes(msg.quirk)) return;
        this.guesses.set(id, msg.quirk);
        this.host.touch();
        if (this.sellers.every((p) => this.guesses.has(p.id))) this.score();
        break;
      case "stop":
        if (host && this.stage !== "end") this.finish();
        break;
    }
  }

  view(): SwapView {
    const open = this.stage === "reveal" || this.stage === "score";
    const crew = this.host.crew();
    return {
      stage: this.stage,
      endsAt: this.endsAt,
      round: this.round,
      rounds: this.round + crew.filter((p) => p.connected && !this.done.has(p.id)).length,
      callerId: this.callerId,
      personaId: this.card?.personaId ?? "",
      schemeId: this.schemeId,
      question: this.question + 1,
      questions: this.steps.length,
      lines: this.lines,
      ready: this.stage === "guess" ? [...this.guesses.keys()] : [...this.answers.keys()],
      // nobody knows who wrote what until the caller has decided
      answers: this.stage === "judge" ? this.slots.map(({ id, text }) => ({ id, text })) : this.stage === "reveal" ? this.slots.map((s) => ({ ...s, points: this.points(s.id) })) : [],
      options: this.stage === "guess" || this.stage === "score" ? this.options : [],
      quirkId: this.stage === "score" ? this.card!.quirkId : "",
      guesses: this.stage === "score" ? [...this.guesses.entries()].map(([playerId, quirkId]) => ({ playerId, quirkId })) : [],
      scores: crew.map((p) => ({ playerId: p.id, points: this.scores.get(p.id) ?? 0, gained: open ? (this.gained.get(p.id) ?? 0) : 0 })),
      golds: this.stage === "end" ? this.golds : [],
    };
  }
}

