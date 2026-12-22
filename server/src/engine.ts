import {
  BIG_DEAL,
  BOSS,
  COLORS,
  HAIRS,
  HACK_ICONS,
  HAPPENINGS,
  INTERN,
  MISSIONS,
  PERSONAS,
  RULES,
  SCHEMES,
  UPGRADES,
  personaById,
  priceFor,
  quotaFor,
  sanitizeName,
  sanitizeText,
  schemeById,
  shopItemById,
  shortName,
  starsFor,
  teamFactor,
  type CallMsg,
  type CallOutcome,
  type CallView,
  type ChatMsg,
  type ClientMsg,
  type FoundIntel,
  type GameEvent,
  type HackKind,
  type HackView,
  type Happening,
  type HappeningId,
  type MissionDef,
  type Persona,
  type Phase,
  type PlayerStats,
  type PlayerView,
  type QueueItem,
  type Regular,
  type Review,
  type RoomState,
  type ServerMsg,
  type Whisper,
} from "@bros/shared";
import { createMind, summarize, viewOf, voiceOf, type CallerBrain, type CallerMind } from "./brain";

export interface EngineIO {
  now(): number;
  random(): number;
  send(playerId: string, msg: ServerMsg): void;
  broadcast(msg: ServerMsg): void;
  brain: CallerBrain;
  /** Forces every day to this length (used by tests). */
  daySecondsOverride?: number;
  /** false: no random office events (tests that need a calm day). */
  happenings?: boolean;
  /** These callers ring first, in this order (tests). */
  firstCallers?: string[];
}

interface Player {
  id: string;
  token: string;
  name: string;
  color: string;
  hair: string;
  connected: boolean;
  joinedAt: number;
  lastSay: number;
  lastWhisper: number;
  /** When the connection was lost (only means something while not connected). */
  goneAt: number;
  callId: string | null;
  stats: PlayerStats;
}

interface Call {
  id: string;
  /** The caller's memory of this conversation. */
  mind: CallerMind;
  persona: Persona;
  playerId: string;
  schemeId: string | null;
  trust: number;
  messages: CallMsg[];
  intel: FoundIntel[];
  endsAt: number;
  ended: boolean;
  endedAt: number;
  outcome?: CallOutcome;
  amount?: number;
  turns: number;
  thinking: boolean;
  whispers: Whisper[];
  vip: boolean;
  regular: Regular | null;
}

interface Hack extends HackView {
  closeAt: number;
}

const emptyStats = (): PlayerStats => ({ calls: 0, wins: 0, bucks: 0, hacks: 0, hangups: 0, baited: 0, tips: 0 });
const BOSS_PENALTY = 30;

/** How regulars pick up the phone ({goal} = what they bought last time). */
const REGULAR_LINES = {
  sie: {
    happy: ["Bros Inc.! Schön, dass Sie wieder anrufen. Die {goal} war ein Traum! Was gibt es heute?", "Ach, Sie schon wieder! Seit der {goal} läuft hier alles besser. Worum geht es diesmal?"],
    angry: ["Sie schon WIEDER? Das letzte Gespräch war eine Frechheit! Wer sind Sie überhaupt?", "Bros Inc.? Ich habe nicht vergessen, wie das letztes Mal war. Mit wem spreche ich?"],
    sold: ["Moment mal, das hatten wir doch schon! Die {goal} habe ich längst.", "Schon wieder? Die {goal} habe ich doch erst gekauft!"],
  },
  du: {
    happy: ["Bros Inc.! Meine Lieblingsnummer! Die {goal} war mega. Was gibt's heute?", "Yo, ihr wieder! Seit der {goal} läuft's. Was habt ihr diesmal?"],
    angry: ["Ihr schon WIEDER? Letztes Mal war richtig schwach. Wer bist du überhaupt?", "Bros Inc.? Uff. Letztes Mal war's ein Reinfall. Wer ist da?"],
    sold: ["Hä, das hatten wir doch schon! Die {goal} hab ich längst.", "Schon wieder? Die {goal} hab ich doch schon!"],
  },
};
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export class GameEngine {
  readonly code: string;
  private io: EngineIO;
  private phase: Phase = "lobby";
  private players = new Map<string, Player>();
  private order: string[] = [];
  private hostId = "";
  private daySeconds: number = RULES.defaultDaySeconds;
  private day = 0;
  private quota: number = RULES.quotaStart;
  private bucks = 0;
  private wallet = 0;
  private priceFactor = 1;
  private dayEndsAt = 0;
  private queue: QueueItem[] = [];
  private calls: Call[] = [];
  private hacks = new Map<string, Hack>();
  private chat: ChatMsg[] = [];
  private chatId = 0;
  private bossLine: string;
  private bossAt = 0;
  private review: Review | null = null;
  private owned: string[] = [];
  private votes: Record<string, string[]> = {};
  private schemes: string[] = SCHEMES.filter((s) => !s.shop).map((s) => s.id);
  private nextSpawnAt = 0;
  private spawned = 0;
  private baiterSpawned = false;
  private seq = 0;
  private dirty = false;
  private happening: Happening | null = null;
  /** The office events still to come today. */
  private plan: { at: number; id: HappeningId }[] = [];
  /** Callers remember Bros Inc. for the whole game. */
  private known = new Map<string, { mood: Regular; sold: string[] }>();
  private vipSpawned = false;
  private lastBaiter = "";
  private mission: { def: MissionDef; goal: number; reward: number; progress: number; done: boolean } | null = null;
  private soldToday = new Set<string>();
  /** The intern who helps a lone player: which call he works on, and when he is done. */
  private intern: { callId: string; doneAt: number } | null = null;
  private internIdle = INTERN.idle[0];

  constructor(code: string, io: EngineIO) {
    this.code = code;
    this.io = io;
    this.bossLine = this.pick(BOSS.lobby);
  }

  isHost(id: string) {
    return id === this.hostId;
  }

  /* ---------------- players ---------------- */

  /** One player only: the intern helps out. */
  private get alone() {
    return this.connectedCount <= 1;
  }

  get connectedCount() {
    let n = 0;
    for (const p of this.players.values()) if (p.connected) n++;
    return n;
  }

  /** Adds a player (or takes back a seat with its token). Returns null if the room is full. */
  join(hello: { name: unknown; color: unknown; hair: unknown; token?: unknown }): { id: string; token: string } | null {
    const back = typeof hello.token === "string" ? [...this.players.values()].find((p) => p.token === hello.token) : undefined;
    if (back) {
      back.connected = true;
      this.ensureHost();
      this.touch();
      this.flush();
      return { id: back.id, token: back.token };
    }
    if (this.connectedCount >= RULES.maxPlayers) return null;
    // drop seats of players who left, so the room never holds more than max seats
    if (this.players.size >= RULES.maxPlayers) {
      for (const p of [...this.players.values()]) if (!p.connected) this.removePlayer(p.id);
    }
    const id = `p${++this.seq}`;
    const token = this.randomToken();
    const color = typeof hello.color === "string" && COLORS.includes(hello.color) ? hello.color : COLORS[this.players.size % COLORS.length];
    const hair = typeof hello.hair === "string" && HAIRS.includes(hello.hair) ? hello.hair : HAIRS[this.players.size % HAIRS.length];
    this.players.set(id, {
      id,
      token,
      name: this.uniqueName(sanitizeName(hello.name)),
      color,
      hair,
      connected: true,
      joinedAt: this.io.now(),
      lastSay: 0,
      lastWhisper: 0,
      goneAt: 0,
      callId: null,
      stats: emptyStats(),
    });
    this.order.push(id);
    this.ensureHost();
    this.systemChat(`${this.players.get(id)!.name} ist der Schicht beigetreten.`);
    this.touch();
    this.flush();
    return { id, token };
  }

  disconnect(id: string) {
    const p = this.players.get(id);
    if (!p) return;
    p.connected = false;
    p.goneAt = this.io.now(); // the call waits a moment: a reload shouldn't cost it
    if (this.phase === "lobby") this.removePlayer(id);
    this.ensureHost();
    this.touch();
    this.flush();
  }

  private removePlayer(id: string) {
    this.players.delete(id);
    this.order = this.order.filter((x) => x !== id);
    for (const k of Object.keys(this.votes)) this.votes[k] = this.votes[k].filter((x) => x !== id);
  }

  private ensureHost() {
    const host = this.players.get(this.hostId);
    if (host?.connected) return;
    const next = this.order.map((id) => this.players.get(id)!).find((p) => p.connected);
    if (next) this.hostId = next.id;
    else if (!host) this.hostId = this.order[0] ?? "";
  }

  private uniqueName(name: string) {
    const taken = new Set([...this.players.values()].map((p) => p.name.toLowerCase()));
    if (!taken.has(name.toLowerCase())) return name;
    for (let i = 2; ; i++) if (!taken.has(`${name} ${i}`.toLowerCase())) return `${name} ${i}`;
  }

  /* ---------------- messages ---------------- */

  async handle(id: string, msg: ClientMsg): Promise<void> {
    const p = this.players.get(id);
    if (!p || !msg || typeof msg !== "object") return;
    const host = id === this.hostId;
    switch (msg.t) {
      case "settings":
        if (host && this.phase === "lobby" && (RULES.dayOptions as readonly number[]).includes(msg.daySeconds)) {
          this.daySeconds = msg.daySeconds;
          this.touch();
        }
        break;
      case "start":
        if (!host || this.phase !== "lobby") break;
        this.day = 1;
        this.startDay();
        break;
      case "endDay":
        if (host && this.phase === "day") this.endDay();
        break;
      case "chat":
        this.onChat(p, msg.text);
        break;
      case "answer":
        this.onAnswer(p, msg.callId);
        break;
      case "scheme":
        this.onScheme(p, msg.callId, msg.schemeId);
        break;
      case "say":
        if (this.blackout) break;
        await this.onSay(p, msg.callId, msg.text);
        break;
      case "whisper":
        this.onWhisper(p, msg.callId, msg.text);
        break;
      case "hangup": {
        const call = this.calls.find((c) => c.id === msg.callId && c.playerId === id && !c.ended);
        if (call) {
          call.messages.push(this.sys(`${p.name} hat aufgelegt.`));
          this.endCall(call, "dropped");
        }
        break;
      }
      case "hack":
        if (!this.blackout) this.onHack(p, msg.callId);
        break;
      case "tap":
        if (!this.blackout) this.onTap(p, msg.index);
        break;
      case "closeHack":
        if (this.hacks.delete(id)) this.touch();
        break;
      case "toShop":
        if (host && this.phase === "review") {
          this.phase = "shop";
          this.touch();
        }
        break;
      case "vote":
        this.onVote(p, msg.itemId);
        break;
      case "buy":
        if (host) this.onBuy(msg.itemId);
        break;
      case "nextDay":
        if (host && (this.phase === "review" || this.phase === "shop") && this.review) {
          this.day++;
          this.startDay();
        }
        break;
    }
    this.flush();
  }

  private onChat(p: Player, raw: unknown) {
    const { text, removed } = sanitizeText(raw, 200);
    if (!text) return;
    if (removed) this.io.send(p.id, { t: "event", event: { kind: "filtered" } });
    this.chat.push({ id: ++this.chatId, playerId: p.id, text, at: this.io.now() });
    if (this.chat.length > RULES.chatHistory) this.chat.shift();
    this.touch();
  }

  private systemChat(text: string) {
    this.chat.push({ id: ++this.chatId, playerId: null, text, at: this.io.now() });
    if (this.chat.length > RULES.chatHistory) this.chat.shift();
  }

  /* ---------------- day flow ---------------- */

  private quotaOf(day: number) {
    return quotaFor(day, this.connectedCount, this.daySeconds);
  }

  private startDay() {
    const now = this.io.now();
    this.phase = "day";
    this.quota = this.quotaOf(this.day);
    this.priceFactor = teamFactor(this.connectedCount);
    this.bucks = 0;
    this.review = null;
    this.votes = {};
    this.queue = [];
    this.calls = [];
    this.hacks.clear();
    this.spawned = 0;
    this.baiterSpawned = false;
    this.vipSpawned = false;
    this.soldToday.clear();
    this.intern = null;
    this.pickMission();
    const seconds = this.io.daySecondsOverride ?? this.daySeconds;
    this.dayEndsAt = now + seconds * 1000;
    this.happening = null;
    this.plan = this.io.happenings === false ? [] : this.planHappenings(now, seconds);
    for (const p of this.players.values()) {
      p.stats = emptyStats();
      p.callId = null;
    }
    this.spawnCaller();
    this.nextSpawnAt = now + (this.alone ? 10_000 : 3000);
    this.setBoss(`Tag ${this.day}! Quote: ${this.quota} Bro-Bucks. An die Telefone!`);
    this.systemChat(`☎️ Tag ${this.day} beginnt. Quote: ${this.quota} Bro-Bucks.`);
    if (this.alone) this.systemChat(INTERN.hello);
    this.touch();
  }

  private endDay() {
    this.happening = null;
    this.plan = [];
    for (const c of this.calls) if (!c.ended) this.endCall(c, "dropped", true);
    this.hacks.clear();
    this.queue = [];
    const rows = this.order.map((id) => this.players.get(id)!).filter(Boolean);
    const total = (k: keyof PlayerStats) => rows.reduce((n, p) => n + p.stats[k], 0);
    const stars = starsFor(this.bucks, this.quota);

    const top = (k: keyof PlayerStats) => {
      let best: Player | null = null;
      for (const p of rows) if (p.stats[k] > 0 && (!best || p.stats[k] > best.stats[k])) best = p;
      return best;
    };
    const awards = new Map<string, string>();
    const give = (p: Player | null, award: string) => {
      if (p && !awards.has(p.id)) awards.set(p.id, award);
    };
    give(top("bucks"), "🍞 Goldener Toaster");
    give(top("hacks"), "💻 Hacker-Hamster");
    give(top("tips"), "🤫 Souffleur des Tages");
    for (const p of rows) if (p.stats.baited > 0) give(p, "🐱 Katzen-Abonnent");
    give(top("hangups"), "😤 Meist aufgelegt");

    const notes: string[] = [];
    const earner = top("bucks");
    if (earner) notes.push(`+ ${earner.name}: Echtes Telefon-Talent.`);
    const hacker = top("hacks");
    if (hacker) notes.push(`+ ${hacker.name}: Die Hack-Infos waren Gold wert.`);
    const whisperer = top("tips");
    if (whisperer && notes.length < 3) notes.push(`+ ${whisperer.name}: Super Flüster-Tipps!`);
    if (this.mission) notes.unshift(this.mission.done ? `+ Tagesaufgabe geschafft: +${this.mission.reward} Bro-Bucks` : `− Tagesaufgabe verpasst: ${this.missionTitle()}`);
    const victim = rows.find((p) => p.stats.baited > 0);
    if (victim) notes.push(`− ${victim.name}: Bitte keine Katzen mehr abonnieren.`);
    const hung = top("hangups");
    if (hung && notes.length < 4) notes.push(`− ${hung.name}: Weniger auflegen lassen!`);
    if (!notes.length) notes.push("− Alle: Mehr telefonieren, weniger Kaffee trinken!");

    let line = BOSS.review[stars];
    if (this.bucks >= this.quota) line = `${this.bucks} Bro-Bucks! ${line}`;
    else line = `Nur ${this.bucks} von ${this.quota} Bro-Bucks?! ${line}`;

    this.review = {
      day: this.day,
      quota: this.quota,
      bucks: this.bucks,
      stars,
      line,
      calls: total("calls"),
      wins: total("wins"),
      hangups: total("hangups"),
      baited: total("baited"),
      rows: rows.map((p) => ({ playerId: p.id, name: p.name, color: p.color, hair: p.hair, stats: { ...p.stats }, award: awards.get(p.id) ?? "☕ Solide Schicht" })),
      notes: notes.slice(0, 4),
      nextQuota: this.quotaOf(this.day + 1),
    };
    this.wallet += this.bucks;
    this.phase = "review";
    this.setBoss(line);
    this.systemChat(`🔔 Feierabend! ${this.bucks} / ${this.quota} Bro-Bucks.`);
    this.touch();
  }

  /* ---------------- ticking ---------------- */

  tick() {
    const now = this.io.now();
    if (this.phase === "day") {
      if (now >= this.dayEndsAt) {
        this.endDay();
        this.flush();
        return;
      }
      // callers who waited too long give up
      for (const q of [...this.queue]) {
        if (now >= q.expiresAt) {
          this.queue = this.queue.filter((x) => x !== q);
          this.event({ kind: "missed", name: q.name });
          this.setBoss(this.pick(BOSS.missed));
          this.touch();
        }
      }
      if (now >= this.nextSpawnAt && this.queue.length < (this.alone ? RULES.soloQueue : RULES.maxQueue)) {
        this.spawnCaller();
        const players = Math.max(1, this.connectedCount);
        this.nextSpawnAt = now + (RULES.spawnEvery * 1000 * 2) / players;
      }
      for (const c of this.calls) {
        const talker = this.players.get(c.playerId);
        if (!c.ended && (!talker || (!talker.connected && now - talker.goneAt >= RULES.callGrace * 1000))) {
          c.messages.push(this.sys(`${talker?.name ?? "Jemand"} ist aus der Leitung geflogen.`));
          this.endCall(c, "dropped");
        } else if (!c.ended && !c.thinking && now >= c.endsAt) {
          c.messages.push({ from: "caller", text: this.pick(c.persona.lines.timeout), at: now });
          this.endCall(c, "timeout");
        }
      }
      const before = this.calls.length;
      this.calls = this.calls.filter((c) => !c.ended || now - c.endedAt < RULES.callLinger * 1000);
      if (this.calls.length !== before) this.touch();

      for (const [pid, h] of this.hacks) {
        if (h.result === null && now >= h.endsAt) {
          h.result = "fail";
          h.closeAt = now + 3000;
          this.touch();
        } else if (h.result !== null && now >= h.closeAt) {
          this.hacks.delete(pid);
          this.touch();
        }
      }
      this.internWorks(now);
      if (this.happening && now >= this.happening.endsAt) {
        this.happening = null;
        this.touch();
      }
      if (!this.happening && this.plan.length && now >= this.plan[0].at) {
        const next = this.plan.shift()!;
        if (this.dayEndsAt - now > 15_000) this.trigger(next.id);
      }
      if (now - this.bossAt > 20_000) this.setBoss(this.pick(BOSS.idle));
    }
    this.flush();
  }

  private spawnCaller() {
    const now = this.io.now();
    const busy = new Set([...this.queue.map((q) => q.personaId), ...this.calls.filter((c) => !c.ended).map((c) => c.persona.id)]);
    const regular = PERSONAS.filter((p) => !p.baiter && !busy.has(p.id));
    // never the same disguise twice in a row
    const baiters = PERSONAS.filter((p) => p.baiter && !busy.has(p.id) && p.id !== this.lastBaiter);
    const baiter = baiters.length ? this.pick(baiters) : undefined;
    let persona: Persona | undefined;
    if (baiter && !this.baiterSpawned && this.spawned >= 2 && (this.spawned >= 5 || this.io.random() < 0.35)) persona = baiter;
    else persona = regular.length ? this.pick(regular) : undefined;
    const wanted = this.io.firstCallers?.[0];
    if (wanted && !busy.has(wanted)) {
      persona = personaById(wanted);
      this.io.firstCallers!.shift();
    }
    if (!persona) return;
    if (persona.baiter) {
      this.baiterSpawned = true;
      this.lastBaiter = persona.id;
    }
    this.spawned++;
    const vip = !persona.baiter && !this.vipSpawned && this.day >= 2 && this.spawned >= 3;
    if (vip) this.vipSpawned = true;
    this.queue.push({
      id: `c${++this.seq}`,
      personaId: persona.id,
      name: persona.name,
      tagline: persona.tagline,
      avatar: persona.avatar,
      expiresAt: now + ((this.alone ? RULES.soloQueueWait : RULES.queueWait) + (this.owned.includes("orchestra") ? UPGRADES.orchestraWait : 0)) * 1000,
      vip,
      regular: this.known.get(persona.id)?.mood ?? null,
    });
    this.touch();
  }

  /* ---------------- calls ---------------- */

  private onAnswer(p: Player, callId: string) {
    if (this.phase !== "day" || p.callId) return;
    const q = this.queue.find((x) => x.id === callId);
    const persona = q && personaById(q.personaId);
    if (!q || !persona) return;
    this.queue = this.queue.filter((x) => x !== q);
    this.hacks.delete(p.id);
    const now = this.io.now();
    const bonus = this.owned.includes("headset") ? RULES.headsetBonus : 0;
    // later days: callers start a little more suspicious
    const harder = Math.min(12, (this.day - 1) * 4) + (q.vip ? RULES.vipPenalty : 0);
    const regular = this.known.get(persona.id)?.mood ?? null;
    const memory = regular === "happy" ? RULES.regularBonus : regular === "angry" ? -RULES.regularBonus : 0;
    const mind = createMind();
    if (regular === "happy") {
      mind.done.who = true; // they know Bros Inc. already
      mind.mood = "freut sich 😊";
    } else if (regular === "angry") mind.mood = "noch sauer 😠";
    this.calls.push({
      id: q.id,
      mind,
      persona,
      playerId: p.id,
      schemeId: null,
      trust: clamp(persona.startTrust + bonus - harder + memory, 5, 95),
      messages: [],
      intel: [],
      endsAt: now + RULES.callSeconds * 1000,
      ended: false,
      endedAt: 0,
      turns: 0,
      thinking: false,
      whispers: [],
      vip: q.vip,
      regular,
    });
    p.callId = q.id;
    this.touch();
  }

  private onScheme(p: Player, callId: string, schemeId: string) {
    const call = this.activeCallOf(p, callId);
    const scheme = schemeById(schemeId);
    if (!call || call.schemeId || !scheme || !this.schemes.includes(scheme.id)) return;
    call.schemeId = scheme.id;
    const memory = this.known.get(call.persona.id);
    const again = !!memory?.sold.includes(scheme.id);
    call.trust = clamp(call.trust + (call.persona.schemeAffinity[scheme.id] ?? 0) - (again ? RULES.soldPenalty : 0), 5, 95);
    call.messages.push(this.sys(`Masche gewählt: «${scheme.title}»`));
    const lines = REGULAR_LINES[voiceOf(call.persona.id).du ? "du" : "sie"];
    const last = schemeById(again ? scheme.id : (memory?.sold.at(-1) ?? ""));
    const greet = !call.regular ? call.persona.lines.greet : again ? lines.sold : call.regular === "happy" ? lines.happy : lines.angry;
    call.messages.push({ from: "caller", text: this.pick(greet).replace("{goal}", last?.goal ?? "Beratung"), at: this.io.now() });
    this.touch();
  }

  private async onSay(p: Player, callId: string, raw: unknown) {
    const call = this.activeCallOf(p, callId);
    if (!call || !call.schemeId || call.thinking) return;
    const now = this.io.now();
    if (now - p.lastSay < RULES.sayCooldown * 1000) return;
    const { text, removed } = sanitizeText(raw, 220);
    if (!text) return;
    if (removed) this.io.send(p.id, { t: "event", event: { kind: "filtered" } });
    p.lastSay = now;
    const scheme = schemeById(call.schemeId)!;
    const persona = call.persona;
    const history = call.messages
      .filter((m) => m.from !== "system")
      .map((m) => ({ from: m.from as "caller" | "player", text: m.text }));
    const mine: CallMsg = { from: "player", playerId: p.id, text, at: now };
    call.messages.push(mine);
    call.turns++;

    // a colleague's whispered tip, said on the phone
    const said = normalizeTip(text);
    const tip = call.whispers.find((w) => {
      const t = normalizeTip(w.text).slice(0, 60);
      return !w.used && t.length >= 4 && said.includes(t);
    });
    const tipper = tip && this.players.get(tip.playerId);
    if (tip) {
      tip.used = true;
      if (tipper) tipper.stats.tips++;
      this.advance("tips");
    }

    const lower = text.toLowerCase();
    // the team found out this is a scambaiter and says so
    const badge = call.intel.find((i) => persona.intel.find((x) => x.id === i.id)?.exposes);
    if (persona.baiter && badge && persona.intel.find((x) => x.id === badge.id)!.keywords.some((k) => lower.includes(k))) {
      call.messages.push({ from: "caller", text: this.pick(persona.baiter.exposed), at: now });
      const bonus = 50;
      call.amount = bonus;
      this.bucks += bonus;
      p.stats.bucks += bonus;
      this.event({ kind: "exposed", callId: call.id, playerId: p.id, bonus });
      this.setBoss(this.pick(BOSS.exposed));
      this.endCall(call, "exposed");
      return;
    }

    // intel the team found and the player now uses
    let intelHit = null;
    let bonus = 0;
    for (const f of call.intel) {
      if (f.used) continue;
      const intel = persona.intel.find((x) => x.id === f.id);
      if (intel && !intel.exposes && intel.keywords.some((k) => lower.includes(k))) {
        f.used = true;
        intelHit = intel;
        bonus = intel.bonus;
        this.advance("intel");
        break;
      }
    }

    call.thinking = true;
    this.touch();
    this.flush();

    let reply;
    try {
      reply = await this.io.brain.respond({ persona, scheme, trust: call.trust, turn: call.turns, history, message: text, intelHit, mind: call.mind, playerName: p.name });
    } catch {
      reply = { reply: this.pick(persona.lines.neutral), delta: 0, hangUp: false, pays: false, amount: scheme.amount, notes: [], mood: call.mind.mood };
    }
    call.thinking = false;
    if (call.ended) return; // day ended or player left meanwhile

    let delta = reply.delta;
    if (delta < 0 && this.owned.includes("cactus")) delta = Math.round(delta * RULES.cactusFactor);
    delta += bonus;
    const extra: string[] = [];
    if (intelHit) extra.push("+ Intel genutzt");
    if (tip) {
      delta += this.owned.includes("radio") ? UPGRADES.radioTipBonus : RULES.tipBonus;
      extra.push(`+ Tipp von ${tip.name}`);
    }
    if (this.happening?.id === "coffee") {
      delta += 3;
      extra.push("+ Kaffee-Rush ☕");
    }
    mine.delta = delta;
    mine.notes = [...extra, ...reply.notes].slice(0, 3);
    call.trust = clamp(call.trust + delta, 0, 100);
    const at = this.io.now();
    if (reply.reply) call.messages.push({ from: "caller", text: reply.reply, at });

    if (persona.baiter && (call.turns >= persona.baiter.revealAtTurn || call.trust >= persona.baiter.revealAtTrust)) {
      call.messages.push({ from: "caller", text: this.pick(persona.baiter.reveal), at });
      const penalty = Math.min(this.bucks, persona.baiter.penalty);
      this.bucks -= penalty;
      p.stats.bucks -= penalty;
      this.event({ kind: "baited", callId: call.id, playerId: p.id, penalty: persona.baiter.penalty, name: persona.baiter.realName });
      this.setBoss(this.pick(BOSS.baited));
      this.endCall(call, "baited");
    } else if (reply.pays) {
      // the agreed price, adjusted by how much money the caller has
      const doubled = this.happening?.id === "boss";
      const factor = (1 + (doubled ? 1 : 0) + (call.vip ? 1 : 0)) * (this.owned.includes("goldphone") ? UPGRADES.goldPhone : 1);
      const amount = Math.max(10, Math.round((reply.amount * persona.wallet * factor) / 10) * 10);
      call.trust = 100;
      call.amount = amount;
      call.messages.push({ from: "caller", text: this.pick(persona.lines.pay), at });
      call.messages.push(this.sys(`💸 ${persona.name} zahlt ${amount} Bro-Bucks!${doubled ? " (Chef hört mit: doppelt!)" : ""}${call.vip ? " (VIP-Bonus!)" : ""}`));
      this.bucks += amount;
      p.stats.bucks += amount;
      this.event({ kind: "paid", callId: call.id, playerId: p.id, amount, name: persona.name });
      this.setBoss(this.pick(BOSS.paid));
      this.endCall(call, "paid");
      this.soldToday.add(scheme.id);
      this.advance("deals");
      if (this.mission?.def.id === "variety") this.advance("variety", this.soldToday.size - this.mission.progress);
      if (call.vip) this.advance("vip");
      if (amount >= BIG_DEAL) this.advance("bigdeal");
    } else if (call.trust <= 0 || reply.hangUp) {
      call.messages.push({ from: "caller", text: this.pick(persona.lines.hangup), at });
      this.setBoss(this.pick(BOSS.lost));
      this.endCall(call, "hangup");
    } else if (call.turns >= persona.patience) {
      call.messages.push({ from: "caller", text: this.pick(persona.lines.timeout), at });
      this.setBoss(this.pick(BOSS.lost));
      this.endCall(call, "timeout");
    }
    this.touch();
    this.flush();
  }

  private endCall(call: Call, outcome: CallOutcome, quiet = false) {
    call.ended = true;
    call.thinking = false;
    call.endedAt = this.io.now();
    call.outcome = outcome;
    this.remember(call, outcome);
    const p = this.players.get(call.playerId);
    if (p) {
      if (p.callId === call.id) p.callId = null;
      if (outcome !== "dropped") p.stats.calls++;
      if (outcome === "paid") p.stats.wins++;
      if (outcome === "hangup" || outcome === "timeout") p.stats.hangups++;
      if (outcome === "baited") p.stats.baited++;
    }
    for (const [pid, h] of this.hacks) if (h.callId === call.id && h.result === null) this.hacks.delete(pid);
    if (!quiet && p && (outcome === "hangup" || outcome === "timeout" || outcome === "dropped")) {
      this.event({ kind: "lost", callId: call.id, playerId: p.id, name: call.persona.name, outcome });
    }
    if (!quiet && this.happening?.id === "boss" && (outcome === "hangup" || outcome === "timeout")) {
      const penalty = Math.min(this.bucks, BOSS_PENALTY);
      this.bucks -= penalty;
      call.messages.push(this.sys(`👔 Der Chef hat mitgehört: −${penalty} Bro-Bucks.`));
      this.setBoss("Das habe ich gehört! Das geht von eurer Quote ab!");
    }
    this.touch();
  }

  private activeCallOf(p: Player, callId: string) {
    return this.calls.find((c) => c.id === callId && c.playerId === p.id && !c.ended);
  }

  /* ---------------- listening in ---------------- */

  /** A colleague who listens in sends a short tip to the person on the phone. */
  private onWhisper(p: Player, callId: string, raw: unknown) {
    if (this.phase !== "day") return;
    const call = this.calls.find((c) => c.id === callId && !c.ended && c.schemeId);
    if (!call || call.playerId === p.id) return;
    const now = this.io.now();
    if (now - p.lastWhisper < RULES.whisperCooldown * 1000) return;
    const { text, removed } = sanitizeText(raw, 120);
    if (!text) return;
    if (removed) this.io.send(p.id, { t: "event", event: { kind: "filtered" } });
    p.lastWhisper = now;
    call.whispers.push({ id: ++this.seq, playerId: p.id, name: p.name, text, used: false });
    if (call.whispers.length > RULES.whisperKeep) call.whispers.shift();
    this.touch();
  }

  /* ---------------- regulars and the daily task ---------------- */

  /** The caller won't forget this call. */
  private remember(call: Call, outcome: CallOutcome) {
    if (call.persona.baiter || (outcome !== "paid" && outcome !== "hangup" && outcome !== "timeout")) return;
    const k = this.known.get(call.persona.id) ?? { mood: "happy" as Regular, sold: [] };
    k.mood = outcome === "paid" ? "happy" : "angry";
    if (outcome === "paid" && call.schemeId) k.sold = [...k.sold.filter((x) => x !== call.schemeId), call.schemeId];
    this.known.set(call.persona.id, k);
  }

  private pickMission() {
    const last = this.mission?.def.id;
    const def = this.pick(MISSIONS.filter((m) => m.fromDay <= this.day && m.id !== last && !(m.team && this.alone)));
    const goal = def.goal + (this.connectedCount >= 5 ? def.more : 0);
    this.mission = { def, goal, reward: def.reward + (this.day - 1) * 50, progress: 0, done: false };
  }

  private missionTitle() {
    return this.mission ? this.mission.def.title.replace("{n}", String(this.mission.goal)) : "";
  }

  /** Counts towards the daily task, if it is about this. */
  private advance(id: MissionDef["id"], by = 1) {
    const m = this.mission;
    if (!m || m.done || m.def.id !== id || by <= 0 || this.phase !== "day") return;
    m.progress = Math.min(m.goal, m.progress + by);
    if (m.progress >= m.goal) {
      m.done = true;
      this.bucks += m.reward;
      this.event({ kind: "mission", title: this.missionTitle(), reward: m.reward });
      this.systemChat(`🎯 Tagesaufgabe geschafft! +${m.reward} Bro-Bucks.`);
      this.setBoss("Tagesaufgabe erledigt! Ich weine fast. FAST!");
    }
    this.touch();
  }

  /* ---------------- office events ---------------- */

  private get blackout() {
    return this.happening?.id === "blackout";
  }

  /** 2–3 events spread over the day, each kind at most once. */
  private planHappenings(now: number, seconds: number): { at: number; id: HappeningId }[] {
    const kinds = Object.keys(HAPPENINGS) as HappeningId[];
    for (let i = kinds.length - 1; i > 0; i--) {
      const j = Math.floor(this.io.random() * (i + 1));
      [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
    }
    const count = seconds >= 300 ? 3 : 2;
    const plan: { at: number; id: HappeningId }[] = [];
    for (let i = 0; i < count; i++) {
      const slot = 0.2 + (0.6 * (i + this.io.random() * 0.6)) / count;
      plan.push({ at: now + slot * seconds * 1000, id: kinds[i] });
    }
    return plan;
  }

  /** Starts an office event now (public for tests). */
  trigger(id: HappeningId) {
    if (this.phase !== "day") return;
    const now = this.io.now();
    const h = HAPPENINGS[id];
    const seconds = id === "blackout" && this.owned.includes("generator") ? UPGRADES.generatorSeconds : h.seconds;
    this.happening = { id, emoji: h.emoji, title: h.title, text: h.text, startedAt: now, endsAt: now + seconds * 1000 };
    this.systemChat(`${h.emoji} ${h.title} ${h.text}`);
    if (id === "boss") this.setBoss("Ich höre jetzt mit. Enttäuscht mich nicht!");
    if (id === "coffee") this.setBoss("Frischer Kaffee für alle! Jetzt aber Tempo!");
    if (id === "blackout") {
      // everything waits while the lights are out
      const pause = seconds * 1000;
      for (const c of this.calls) if (!c.ended) c.endsAt += pause;
      for (const q of this.queue) q.expiresAt += pause;
      for (const hk of this.hacks.values()) {
        if (hk.result !== null) continue;
        hk.endsAt += pause;
        if (hk.hideAt) hk.hideAt += pause;
      }
      this.setBoss("Wer hat den Stecker gezogen?!");
    }
    if (id === "rush") {
      this.setBoss("Alle Mann an die Telefone!");
      for (let i = 0; i < 3 && this.queue.length < RULES.maxQueue + 2; i++) this.spawnCaller();
      this.nextSpawnAt = now + RULES.spawnEvery * 1000;
    }
    this.touch();
  }

  /* ---------------- hacking minigame ---------------- */

  private onHack(p: Player, callId: string) {
    if (this.phase !== "day" || p.callId) return;
    const call = this.calls.find((c) => c.id === callId && !c.ended);
    if (!call || this.hiddenIntel(call).length === 0) return;
    const cur = this.hacks.get(p.id);
    if (cur && cur.result === null) return;
    // the first one is always the simple one
    const kind: HackKind = p.stats.hacks === 0 ? "codes" : this.pick<HackKind>(["codes", "icons", "memory"]);
    const codes = new Set<string>();
    while (codes.size < RULES.hackGrid) {
      if (kind === "icons") codes.add(this.pick(HACK_ICONS));
      else codes.add(Math.floor(this.io.random() * 256).toString(16).toUpperCase().padStart(2, "0"));
    }
    const grid = [...codes];
    const pool = [...grid];
    const sequence: string[] = [];
    const steps = kind === "memory" ? RULES.memorySequence : RULES.hackSequence;
    for (let i = 0; i < steps; i++) sequence.push(pool.splice(Math.floor(this.io.random() * pool.length), 1)[0]);
    const secs = RULES.hackSeconds + (this.owned.includes("coffee") ? RULES.hackCoffeeBonus : 0);
    const hideAt = kind === "memory" ? this.io.now() + RULES.memoryShow * 1000 : undefined;
    this.hacks.set(p.id, { callId, playerId: p.id, kind, hideAt, grid, sequence, progress: 0, endsAt: this.io.now() + secs * 1000, result: null, closeAt: 0 });
    this.touch();
  }

  private onTap(p: Player, index: unknown) {
    const h = this.hacks.get(p.id);
    if (!h || h.result !== null || typeof index !== "number") return;
    const now = this.io.now();
    if (now >= h.endsAt) return;
    if (h.grid[index] === h.sequence[h.progress]) {
      h.progress++;
      if (h.progress >= h.sequence.length) {
        const call = this.calls.find((c) => c.id === h.callId && !c.ended);
        const intel = call && this.hiddenIntel(call)[0];
        h.result = intel ? "win" : "fail";
        h.closeAt = now + 4000;
        if (call && intel) {
          call.intel.push({ id: intel.id, label: intel.label, by: p.name, used: false });
          h.found = intel.label;
          p.stats.hacks++;
          this.advance("hacks");
          call.messages.push(this.sys(`🔓 ${p.name} hat etwas gefunden: ${intel.label}`));
          this.event({ kind: "intel", callId: call.id, playerId: p.id, label: intel.label });
        }
      }
    } else {
      h.endsAt -= RULES.hackMissPenalty * 1000;
      if (h.kind === "memory") h.hideAt = Math.max(h.hideAt ?? 0, now + RULES.memoryPeek * 1000);
    }
    this.touch();
  }

  /** Plays the hacker for someone who is alone; sometimes it goes wrong. */
  private internWorks(now: number) {
    const job = this.intern && this.calls.find((c) => c.id === this.intern!.callId && !c.ended);
    if (!this.alone || (this.intern && !job)) {
      if (this.intern) this.touch();
      this.intern = null;
      if (!this.alone) return;
    }
    const again = (call: Call) => {
      const [min, max] = RULES.internSeconds;
      const boost = this.owned.includes("coffee") ? RULES.hackCoffeeBonus : 0;
      this.intern = { callId: call.id, doneAt: now + (min + this.io.random() * (max - min) - boost) * 1000 };
      this.touch();
    };
    if (!this.intern) {
      const call = this.calls.find((c) => !c.ended && c.schemeId && this.hiddenIntel(c).length > 0);
      if (call) again(call);
      return;
    }
    if (this.blackout) this.intern.doneAt += 1000; // no power, no hacking
    if (now < this.intern.doneAt) return;
    const call = job!;
    if (!this.owned.includes("radio") && this.io.random() < RULES.internFails) {
      this.systemChat(`🧑‍🎓 ${this.pick(INTERN.fails)}`);
      return again(call);
    }
    const intel = this.hiddenIntel(call)[0];
    if (intel) {
      call.intel.push({ id: intel.id, label: intel.label, by: INTERN.name, used: false });
      call.messages.push(this.sys(`🔓 ${INTERN.name} hat etwas gefunden: ${intel.label}`));
      this.event({ kind: "intel", callId: call.id, playerId: call.playerId, label: intel.label, intern: true });
    }
    this.internIdle = this.pick(INTERN.idle);
    this.intern = null;
    this.touch();
    if (this.hiddenIntel(call).length) again(call);
  }

  private hiddenIntel(call: Call) {
    return call.persona.intel.filter((i) => !call.intel.some((f) => f.id === i.id));
  }

  /* ---------------- shop ---------------- */

  private onVote(p: Player, itemId: string) {
    if ((this.phase !== "shop" && this.phase !== "review") || !shopItemById(itemId) || this.owned.includes(itemId)) return;
    const list = (this.votes[itemId] ??= []);
    const i = list.indexOf(p.id);
    if (i >= 0) list.splice(i, 1);
    else list.push(p.id);
    this.touch();
  }

  private onBuy(itemId: string) {
    const item = shopItemById(itemId);
    if (this.phase !== "shop" || !item || this.owned.includes(item.id) || this.wallet < priceFor(item.price, this.priceFactor)) return;
    this.wallet -= priceFor(item.price, this.priceFactor);
    this.owned.push(item.id);
    if (item.scheme && !this.schemes.includes(item.scheme)) this.schemes.push(item.scheme);
    delete this.votes[item.id];
    this.event({ kind: "bought", itemId: item.id });
    this.systemChat(`🛒 Gekauft: ${item.title}`);
    this.touch();
  }

  /* ---------------- helpers ---------------- */

  private setBoss(line: string) {
    this.bossLine = this.owned.includes("earmuffs") ? `(gedämpft) ${line.toLowerCase()}` : line;
    this.bossAt = this.io.now();
    this.touch();
  }

  private sys(text: string): CallMsg {
    return { from: "system", text, at: this.io.now() };
  }

  private event(event: GameEvent) {
    this.io.broadcast({ t: "event", event });
  }

  private pick<T>(arr: T[]): T {
    return arr[Math.floor(this.io.random() * arr.length) % arr.length];
  }

  private randomToken() {
    let s = "";
    for (let i = 0; i < 24; i++) s += Math.floor(this.io.random() * 36).toString(36);
    return s;
  }

  private touch() {
    this.dirty = true;
  }

  /** Sends the state to everyone if something changed. */
  flush() {
    if (!this.dirty) return;
    this.dirty = false;
    this.io.broadcast({ t: "state", state: this.snapshot() });
  }

  snapshot(): RoomState {
    const status = (p: Player): string => {
      if (!p.connected) return "📴 Offline";
      if (this.phase !== "day") return p.id === this.hostId ? "Host" : "Bereit";
      const call = p.callId && this.calls.find((c) => c.id === p.callId);
      if (call) return call.schemeId ? `☎️ Telefoniert mit ${call.persona.name}` : "🤔 Wählt eine Masche…";
      const h = this.hacks.get(p.id);
      if (h && h.result === null) {
        const c = this.calls.find((x) => x.id === h.callId);
        return `💻 Hackt ${c ? `${shortName(c.persona.name)}s` : "einen"} PC · ${Math.round((h.progress / h.sequence.length) * 100)} %`;
      }
      return "☕ Wartet aufs nächste Telefon";
    };
    const players: PlayerView[] = this.order
      .map((id) => this.players.get(id)!)
      .filter(Boolean)
      .map((p) => ({ id: p.id, name: p.name, color: p.color, hair: p.hair, host: p.id === this.hostId, connected: p.connected, status: status(p), stats: { ...p.stats } }));
    const calls: CallView[] = this.calls.map((c) => ({
      id: c.id,
      personaId: c.persona.id,
      name: c.persona.name,
      tagline: c.persona.tagline,
      traits: c.persona.traits,
      avatar: c.persona.avatar,
      bg: c.persona.bg,
      playerId: c.playerId,
      schemeId: c.schemeId,
      trust: c.trust,
      mood: c.mind.mood,
      thinking: c.thinking,
      messages: c.messages.slice(-30),
      intel: c.intel,
      hiddenIntel: this.hiddenIntel(c).length,
      endsAt: c.endsAt,
      ended: c.ended,
      endedAt: c.ended ? c.endedAt : undefined,
      outcome: c.outcome,
      amount: c.amount,
      turns: c.turns,
      patience: c.persona.patience,
      ...(() => {
        const scheme = c.schemeId ? schemeById(c.schemeId) : undefined;
        if (!scheme) return { stages: [], concern: "Wählt eine Masche…", proof: [0, 1] as [number, number], suggest: [], du: false };
        const view = viewOf(c.mind, c.persona, scheme, this.players.get(c.playerId)?.name ?? "");
        return { stages: view.stages, concern: view.concern, proof: view.proof, suggest: c.ended ? [] : view.suggest, du: view.du };
      })(),
      summary: c.ended ? summarize(c.mind) : undefined,
      whispers: c.whispers,
      vip: c.vip,
      regular: c.regular,
      sold: this.known.get(c.persona.id)?.sold ?? [],
    }));
    return {
      code: this.code,
      phase: this.phase,
      hostId: this.hostId,
      daySeconds: this.io.daySecondsOverride ?? this.daySeconds,
      day: this.day,
      quota: this.phase === "lobby" ? this.quotaOf(1) : this.quota,
      bucks: this.bucks,
      wallet: this.wallet,
      dayEndsAt: this.dayEndsAt,
      now: this.io.now(),
      players,
      queue: this.queue,
      calls,
      hacks: [...this.hacks.values()].map(({ closeAt: _c, ...h }) => h),
      chat: this.chat,
      bossLine: this.bossLine,
      review: this.review,
      owned: this.owned,
      votes: this.votes,
      schemes: this.schemes,
      priceFactor: this.priceFactor,
      intern: this.alone ? (this.intern ? `💻 Hackt ${shortName(this.calls.find((c) => c.id === this.intern!.callId)?.persona.name ?? "einen")}s PC` : this.internIdle) : null,
      mission: this.mission && { emoji: this.mission.def.emoji, title: this.missionTitle(), progress: this.mission.progress, goal: this.mission.goal, reward: this.mission.reward, done: this.mission.done },
      happening: this.happening,
    };
  }
}

/** Lowercase letters and digits only, for comparing a said sentence with a tip. */
function normalizeTip(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9äöüß]+/g, " ").trim();
}
