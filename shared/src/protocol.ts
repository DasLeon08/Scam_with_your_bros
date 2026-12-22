/** Messages between the game client and the room server (JSON over WebSocket). */

import type { Lang } from "./lang";

export type Phase = "lobby" | "day" | "review" | "shop" | "ending";

export interface PlayerStats {
  calls: number;
  wins: number;
  bucks: number;
  hacks: number;
  hangups: number;
  baited: number;
  /** Whispered tips that a colleague used on the phone. */
  tips: number;
}

export interface PlayerView {
  id: string;
  name: string;
  color: string;
  hair: string;
  hat: string;
  /** Career level, 1–10. */
  level: number;
  host: boolean;
  connected: boolean;
  status: string;
  stats: PlayerStats;
}

export interface QueueItem {
  id: string;
  personaId: string;
  name: string;
  tagline: string;
  avatar: string;
  expiresAt: number;
  vip: boolean;
  regular: Regular | null;
}

export interface CallMsg {
  from: "caller" | "player" | "system";
  playerId?: string;
  text: string;
  delta?: number;
  /** What the caller made of the player's message: "+ Problem erklärt", "− Druck kommt nicht an". */
  notes?: string[];
  at: number;
}

export interface FoundIntel {
  id: string;
  label: string;
  by: string;
  used: boolean;
}

export type CallOutcome = "paid" | "hangup" | "timeout" | "dropped" | "baited" | "exposed";

export interface CallView {
  id: string;
  personaId: string;
  name: string;
  tagline: string;
  traits: string[];
  avatar: string;
  bg: string;
  playerId: string;
  schemeId: string | null;
  trust: number;
  mood: string;
  thinking: boolean;
  messages: CallMsg[];
  intel: FoundIntel[];
  /** How many intel files are still hidden on the caller's computer. */
  hiddenIntel: number;
  endsAt: number;
  ended: boolean;
  /** When the call ended (server time). */
  endedAt?: number;
  outcome?: CallOutcome;
  amount?: number;
  turns: number;
  patience: number;
  /** The caller's steps: Wer? → Was? → Beweis → Preis → Deal. */
  stages: { id: string; label: string; done: boolean; current: boolean }[];
  /** What the caller wants to know right now. */
  concern: string;
  /** Proof points collected / needed. */
  proof: [number, number];
  /** Sentences that fit the moment (for the player on the phone). */
  suggest: string[];
  /** The caller talks with "du". */
  du: boolean;
  /** After the call: what worked and what didn't. */
  summary?: { good: string[]; bad: string[] };
  /** Pays double, but is hard to please. */
  vip: boolean;
  /** Talked to Bros Inc. before, and how that went. */
  regular: Regular | null;
  /** Schemes this caller has already bought (selling them again is harder). */
  sold: string[];
  /** Tips from colleagues who listen in (newest last). */
  whispers: Whisper[];
}

export interface Whisper {
  id: number;
  playerId: string;
  name: string;
  text: string;
  /** The person on the phone said it. */
  used: boolean;
}

/** The big client's call, for the whole team. */
export interface FinaleView {
  callId: string;
  mood: { id: string; emoji: string; label: string; hint: string };
  /** 0, 1, 2 and how many there are. */
  moodIndex: number;
  moods: number;
  /** The person on the phone has to say something until then. */
  turnEndsAt: number;
  /** Who gets the phone next ("" when playing alone). */
  nextId: string;
}

export interface EndingRow {
  playerId: string;
  name: string;
  color: string;
  hair: string;
  hat: string;
  stats: PlayerStats;
  title: string;
}

/** The credits after the finale. */
export interface Ending {
  won: boolean;
  /** What the big client paid. */
  amount: number;
  line: string;
  days: { day: number; stars: number; bucks: number; quota: number }[];
  bucks: number;
  deals: number;
  rows: EndingRow[];
  /** The sentence that moved a caller the most. */
  best: { name: string; caller: string; text: string; delta: number } | null;
}

/** Today's bonus task for the team. */
export interface Mission {
  emoji: string;
  title: string;
  progress: number;
  goal: number;
  reward: number;
  done: boolean;
}

/** How a caller remembers the last call with Bros Inc. */
export type Regular = "happy" | "angry";

export type HappeningId = "boss" | "blackout" | "coffee" | "rush";

/** Something that happens in the office for a short time. */
export interface Happening {
  id: HappeningId;
  emoji: string;
  title: string;
  text: string;
  startedAt: number;
  endsAt: number;
}

/** codes: tap them in order · icons: the same with look-alike symbols · memory: the order disappears. */
export type HackKind = "codes" | "icons" | "memory";

export interface HackView {
  callId: string;
  playerId: string;
  grid: string[];
  sequence: string[];
  progress: number;
  endsAt: number;
  result: "win" | "fail" | null;
  found?: string;
  kind: HackKind;
  /** memory: from this moment on the order is hidden. */
  hideAt?: number;
}

export interface ChatMsg {
  id: number;
  playerId: string | null;
  text: string;
  at: number;
}

export interface ReviewRow {
  playerId: string;
  name: string;
  color: string;
  hair: string;
  hat: string;
  stats: PlayerStats;
  award: string;
}

export interface Review {
  day: number;
  quota: number;
  bucks: number;
  stars: number;
  line: string;
  calls: number;
  wins: number;
  hangups: number;
  baited: number;
  rows: ReviewRow[];
  notes: string[];
  nextQuota: number;
}

export interface RoomState {
  code: string;
  /** The language the callers speak. */
  lang: Lang;
  phase: Phase;
  hostId: string;
  daySeconds: number;
  day: number;
  quota: number;
  bucks: number;
  wallet: number;
  dayEndsAt: number;
  now: number;
  players: PlayerView[];
  queue: QueueItem[];
  calls: CallView[];
  hacks: HackView[];
  chat: ChatMsg[];
  bossLine: string;
  review: Review | null;
  owned: string[];
  votes: Record<string, string[]>;
  schemes: string[];
  /** What the intern is doing; only there while someone plays alone. */
  intern: string | null;
  /** Shop prices are multiplied by this (bigger teams earn more). */
  priceFactor: number;
  mission: Mission | null;
  finale: FinaleView | null;
  ending: Ending | null;
  /** The next shift is the finale. */
  finaleNext: boolean;
  /** Which game in this room this is (1, 2, …), so that every game counts for the career. */
  game: number;
  /** What is going on in the office right now (boss listens in, blackout, …). */
  happening: Happening | null;
}

export type ClientMsg =
  | { t: "hello"; name: string; color: string; hair: string; hat?: string; level?: number; lang?: Lang; token?: string }
  | { t: "settings"; daySeconds?: number; lang?: Lang }
  | { t: "look"; color: string; hair: string; hat: string; level: number }
  | { t: "start" }
  | { t: "endDay" }
  | { t: "chat"; text: string }
  | { t: "answer"; callId: string }
  | { t: "scheme"; callId: string; schemeId: string }
  | { t: "say"; callId: string; text: string }
  | { t: "hangup"; callId: string }
  | { t: "whisper"; callId: string; text: string }
  | { t: "hack"; callId: string }
  | { t: "tap"; index: number }
  | { t: "closeHack" }
  | { t: "toShop" }
  | { t: "vote"; itemId: string }
  | { t: "buy"; itemId: string }
  | { t: "nextDay" }
  /** After the finale: once more, on without end, or a new game. */
  | { t: "after"; what: "retry" | "endless" | "new" }
  | { t: "ping"; c: number };

export type GameEvent =
  | { kind: "paid"; callId: string; playerId: string; amount: number; name: string }
  | { kind: "lost"; callId: string; playerId: string; name: string; outcome: CallOutcome }
  | { kind: "baited"; callId: string; playerId: string; penalty: number; name: string }
  | { kind: "exposed"; callId: string; playerId: string; bonus: number }
  | { kind: "intel"; callId: string; playerId: string; label: string; /** The intern found it. */ intern?: boolean }
  | { kind: "missed"; name: string }
  | { kind: "mission"; title: string; reward: number }
  | { kind: "bought"; itemId: string }
  | { kind: "filtered" }

export type ServerMsg =
  | { t: "welcome"; you: string; token: string; state: RoomState }
  | { t: "state"; state: RoomState }
  | { t: "event"; event: GameEvent }
  | { t: "pong"; c: number; now: number };

/** WebSocket close codes the server uses. */
export const CLOSE = {
  notFound: 4004,
  full: 4009,
  badRequest: 4000,
} as const;

export const COLORS = ["#ffc63b", "#ff5d8f", "#5be3b0", "#7cc8ff", "#9b7bff", "#ff9a3c"];
export const HAIRS = ["cap", "bun", "glasses", "none"];
