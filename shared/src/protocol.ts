/** Messages between the game client and the room server (JSON over WebSocket). */

import type { Lang } from "./lang";
import type { Fit, Role } from "./roles";
import type { SaveGame } from "./save";
import type { PassHints } from "./hackgames";
import type { HornId, EmoteId } from "./office";
import type { BranchId } from "./branches";
import type { Difficulty } from "./difficulty";
import type { DayId } from "./calendar";
import type { CourseId } from "./courses";
import type { CurioKind } from "./curios";
import type { Effect } from "./evenings";
import type { ParcelView } from "./parcel";
import type { Duel, RivalResult } from "./rival";
import type { TossView } from "./toss";
import type { VisitView } from "./visitors";
import type { GimmickState } from "./gimmicks";
import type { TalentId } from "./paul";
import type { MenuView } from "./hotline";
import type { PaperView } from "./paper";
import type { QuizView } from "./quiz";
import type { HuntView } from "./treasure";
import type { StandinId } from "./standins";
import type { SnackId } from "./snacks";
import type { EscRoom, EscapeView } from "./escape";
import type { RushView } from "./rush";
import type { SpotCut, SpotSlot, SpotView } from "./spot";
import type { ButtonView, PrankId } from "./button";
import type { Hit, SingView } from "./karaoke";
import type { Decor, DecorPart } from "./decor";
import type { FlightBeat, FlightView, Wing } from "./flight";
import type { Pet } from "./pets";
import type { BombId } from "./photo";
import type { Built, ProjectId } from "./projects";
import type { PlaceId } from "./wrong";
import type { StyleId } from "./jingle";
import type { Slide } from "./recap";
import type { TrainPart } from "./train";
import type { Colour, DeviceModule, ManualPage } from "./repair";
import type { DuoRole } from "./duo";
import type { Motto } from "./mottos";
import type { WeekScore } from "./week";
import type { ChiefAct } from "./rules";
import type { Season } from "./season";

/**
 * Which screens a page knows. The server is new the moment it is deployed, but whoever has the game open keeps the old page
 * until they reload: a page without this number (up to 2.5) knows neither the evenings nor the seven newer modes.
 */
export const CLIENT_VERSION = 3;
/** Modes every page knows. */
export const OLD_MODES: readonly Mode[] = ["shift", "swap", "daily"];
/** Callers, clients and events that came with 3.0: an old page has neither their names nor their schemes. */
export const SINCE_3: ReadonlySet<string> = new Set(
  "minka ottokar navina sphinx gerd murmel streithahn drache pferd krone wlan rita prudentia ulf inspection hotline leak ants frost cat".split(" "),
);

export type Phase = "lobby" | "day" | "meeting" | "review" | "shop" | "ending" | "swap" | "verdict" | "repair" | "post" | "paper" | "flight" | "sing" | "escape" | "rush" | "evening";
/** What the room plays: the normal shift, role swap (one Bro is the caller), or the shift of the day. */
export type Mode = "shift" | "swap" | "daily" | "repair" | "post" | "paper" | "flight" | "sing" | "escape" | "rush";

export interface PlayerStats {
  calls: number;
  wins: number;
  bucks: number;
  hacks: number;
  hangups: number;
  baited: number;
  /** Whispered tips that a colleague used on the phone. */
  tips: number;
  /** Calls put through to a colleague who closed the deal. */
  handovers: number;
}

export interface PlayerView {
  id: string;
  name: string;
  color: string;
  hair: string;
  hat: string;
  /** Career level, 1–10. */
  level: number;
  /** The badge this Bro wears on the chest ("" = none). */
  pin: string;
  /** What they have just eaten, for how many more sentences, and how many snacks are left today. */
  snack: { id: SnackId; left: number } | null;
  snacksLeft: number;
  /** For the team photo: pose and prop. */
  pose: [string, string];
  /** Shifts of the day this week, for the Bro of the week. */
  week: WeekScore | null;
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
  /** When it started to ring. */
  since: number;
  avatar: string;
  expiresAt: number;
  vip: boolean;
  regular: Regular | null;
  /** Wants advice: a story goes on. */
  story: boolean;
  /** Ghost hour: nobody can see who it is. */
  dark?: boolean;
  /** After the detective class: this one is a scambaiter. */
  suspect?: boolean;
  /** Two callers on one line. */
  pair?: boolean;
  /** Wants so much money back. */
  claim?: number;
  /** The competition is ringing them up, too: pick up before this moment. */
  poach?: number;
}

export interface CallMsg {
  from: "caller" | "player" | "system";
  playerId?: string;
  /** The role the player spoke in: "🩺 Dr. Dr. für Toaster". */
  as?: string;
  /** Part of a story, not of the sales talk. */
  story?: boolean;
  /** Which of the two is speaking (double calls). */
  half?: number;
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

export type CallOutcome = "paid" | "hangup" | "timeout" | "dropped" | "baited" | "exposed" | "calmed" | "refund" | "played";

export interface CallView {
  /** Who is free to take over: four of the eight roles. */
  roles: string[];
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
  /** The call was put through. */
  role: RoleView | null;
  offer: OfferView | null;
  story: StoryView | null;
  /** A second Bro is on the line, too ("paul" = the intern). */
  duo: DuoView | null;
  /** On the moon: too quiet, the caller is floating away. */
  drifting: boolean;
  /** The caller has a rule of their own: which one, what they want now, and what has counted already. */
  gimmick?: GimmickState;
  /** A complaint: what she wants back, and how many sentences are left. trust = how calm she is. */
  rita?: { claim: number; left: number };
  /** Wrong number: who they think we are, whether we play along, and how many wishes are left. */
  place?: { id: PlaceId; on: boolean; left: number };
  /** Ghost hour: what the voice in the dark said, and who it could be. */
  dark?: { line: string; choices: { id: string; name: string; tagline: string }[] };
  /** A sentence from Paul's notes. */
  note?: string;
  /** The caller offers a curiosity instead of the money, until then. taken: it is in the cabinet now. */
  trade?: { id: string; until: number; taken: boolean };
  /** Two callers on one line: both have to say yes. */
  pair?: { id: string; name: string; avatar: string; trust: number; proof: boolean }[];
  /** After the detective class: this one is a scambaiter. */
  suspect?: boolean;
  /** Rhymes, animals … that already counted for the motto in this call. */
  mottoUsed: string[];
}

export interface DuoView {
  /** The second one; role = what they play. The first one (playerId) plays the other role. */
  id: string;
  role: DuoRole;
  /** Who spoke last ("" = nobody yet): the bonus is for taking turns. */
  last: string;
  /** 0–5: how well the two fit; it makes the deal pay more. */
  harmony: number;
}

export interface Whisper {
  id: number;
  playerId: string;
  name: string;
  text: string;
  /** The person on the phone said it. */
  used: boolean;
}

/** The role a colleague plays after a call was put through. */
export interface RoleView {
  id: Role["id"];
  emoji: string;
  title: string;
  fit: Fit;
  playerId: string;
}

/** The caller asks for advice (see stories.ts). */
export interface StoryView {
  id: string;
  emoji: string;
  title: string;
  /** Two answers; the number is what the client sends back. */
  choices: { choice: number; text: string }[];
}

export type SwapStage = "card" | "write" | "judge" | "reveal" | "guess" | "score" | "end";

/** Role swap, as everyone may see it. */
export interface SwapView {
  stage: SwapStage;
  endsAt: number;
  round: number;
  rounds: number;
  /** The Bro who plays the caller, and whom ("" while choosing). */
  callerId: string;
  personaId: string;
  schemeId: string;
  question: number;
  questions: number;
  lines: { from: "caller"; text: string }[];
  /** Who has written (or guessed) already. */
  ready: string[];
  /** While the caller judges: without names. */
  answers: { id: string; text: string; playerId?: string; points?: number }[];
  options: string[];
  /** Only after the round. */
  quirkId: string;
  guesses: { playerId: string; quirkId: string }[];
  scores: { playerId: string; points: number; gained: number }[];
  golds: { playerId: string; name: string; text: string; caller: string; personaId: string }[];
}

export type PostStage = "write" | "read" | "heart" | "end";
/** "Pass it on": while writing, everybody only gets the last sentence of the sheet in front of them. */
export interface PostView {
  stage: PostStage;
  endsAt: number;
  /** 0–4: greeting, problem, proof, price, ending. */
  step: number;
  sheets: number;
  /** The story that is being read. */
  sheet: number;
  desks: { playerId: string; last: string; schemeId: string; ingredient: number; done: boolean }[];
  stories: {
    schemeId: string;
    personaId: string;
    /** The caller hung up after this many sentences (0 = no, or nobody knows yet). */
    cut: number;
    paid: number;
    done: boolean;
    /** ingredient: which one is in there (-1 = none); delta and trust are null until the caller has answered. */
    lines: { playerId: string; name: string; text: string; ingredient: number; reply: string; delta: number | null; trust: number | null; hearts: string[] }[];
  }[];
  voters: number;
}

export type RepairStage = "brief" | "fix" | "result" | "end";
/** The emergency service. The browser of the technician shows the modules, everybody else's the manual. */
export interface RepairView {
  stage: RepairStage;
  endsAt: number;
  round: number;
  rounds: number;
  techId: string;
  appliance: string;
  /** Whose appliance it is, and what they are shouting. */
  personaId: string;
  line: string;
  strikes: number;
  modules: { device: DeviceModule; solved: boolean }[];
  pages: { page: ManualPage; reader: string }[];
  results: { techId: string; appliance: string; won: boolean; left: number; strikes: number; points: number }[];
}

/** After work: something happens at the office, and the team decides. */
export interface EveningView {
  id: string;
  stage: "vote" | "result";
  endsAt: number;
  /** Per choice: who wants that. */
  votes: string[][];
  /** Money goes by the size of the team. */
  factor: number;
  /** result: what was done, how it ended, and whether Gudrun had to decide. */
  choice: number;
  ending: number;
  coin: boolean;
  /** The surprise for the cabinet. */
  curio: string;
  /** Two calendar sheets for tomorrow instead of a story. */
  days: DayId[];
  /** Or a parcel at the door. */
  parcel: ParcelView | null;
}

/** Only for the player who is the caller. */
export interface SwapCard {
  /** Cards to choose from; empty once chosen. */
  options: { personaId: string; quirkId: string }[];
  personaId: string;
  quirkId: string;
}

/** The Bro who is the boss in this shift. */
export interface ChiefView {
  playerId: string;
  energy: number;
  /** When the next energy comes (0 = full). */
  nextAt: number;
  overtimes: number;
  coffee: { playerId: string; endsAt: number } | null;
  /** The next deal pays more until then (0 = no). */
  cheerUntil: number;
  order: { playerId: string; endsAt: number; reward: number } | null;
}

/** The boss writes the review: stars may be one more or less than the numbers say. */
export interface VerdictView {
  endsAt: number;
  stars: number;
  min: number;
  max: number;
}

/** Someone wants to put a call through and looks for a colleague. */
export interface OfferView {
  role: Omit<RoleView, "fit" | "playerId">;
  byId: string;
  endsAt: number;
}

/** Something the mole did; everyone sees it, but not who it was. */
export interface Disruption {
  /** Office time, "11:20". */
  clock: string;
  emoji: string;
  text: string;
  /** Who was not on the phone at that moment: one of them did it. */
  suspects: string[];
}

export type SabotageId = "pipes" | "firewall" | "cable";

/** After the shift: the team argues and votes. */
export interface MeetingView {
  endsAt: number;
  /** Who has voted (not for whom). */
  voted: string[];
}

export interface MoleResult {
  playerId: string;
  name: string;
  color: string;
  hair: string;
  hat: string;
  caught: boolean;
  /** Bro-Bucks the team won or lost. */
  amount: number;
  /** Disruptions of the day. */
  count: number;
  /** Who voted for whom ("" = no idea). */
  votes: { by: string; for: string }[];
}

/** Only one player gets to see this. */
export interface Secret {
  day: number;
  mole: boolean;
  /** Mole: disruptions left, and when the next one is ready. */
  left: number;
  readyAt: number;
  /** Just now (not after a reload): worth an announcement. */
  fresh: boolean;
}

/** The big client's call, for the whole team. */
export interface FinaleView {
  callId: string;
  mood: { id: string; emoji: string; label: string; hint: string };
  /** What always pleases this client. */
  trick: string;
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

/** The sentence that moved a caller the most. */
export interface BestLine {
  name: string;
  caller: string;
  /** The caller's portrait (missing in older saves). */
  personaId?: string;
  text: string;
  delta: number;
}

/** The credits after the finale. */
export interface Ending {
  won: boolean;
  branch: BranchId;
  /** Who the big client was, and what they paid. */
  client: { name: string; avatar: string };
  amount: number;
  line: string;
  days: { day: number; stars: number; bucks: number; quota: number }[];
  bucks: number;
  deals: number;
  rows: EndingRow[];
  /** The sentence that moved a caller the most. */
  best: BestLine | null;
  /** What became of the callers. level: 0 small, 1 medium, 2 big ending. */
  stories: { id: string; emoji: string; title: string; text: string; level: number }[];
  /** The week in pictures. */
  recap: Slide[];
}

/** A message on the answering machine. Nobody says whether it's a trap. */
export interface TapeView {
  id: string;
  name: string;
  /** A caller's portrait, "boss", or "" (then the emoji is shown). */
  avatar: string;
  emoji: string;
  text: string;
  /** Minutes after midnight. */
  time: number;
  /** Who reads it aloud. */
  voice: string;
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

export type HappeningId = "boss" | "blackout" | "coffee" | "rush" | "money" | "pigeon" | "lift" | "backwards" | "hiccup" | "cake" | "inspection" | "hotline" | "leak" | "ants" | "frost" | "cat";

/** Something that happens in the office for a short time. */
export interface Happening {
  id: HappeningId;
  emoji: string;
  title: string;
  text: string;
  startedAt: number;
  endsAt: number;
  /** money: the numbers of the banknotes that are still in the air. ants: the ones that are still here. */
  notes?: number[];
  /** money: what one of them brings. */
  worth?: number;
  /** pigeon: taps until she gives up. cat: strokes until she purrs. */
  taps?: number;
  /** leak: where it drips (percent of the screen), and how high the water is (0 to 100). */
  drips?: { id: number; x: number; y: number }[];
  water?: number;
  /** frost: how much ice each player still has. */
  ice?: Record<string, number>;
  /** cake: who has congratulated the boss (player ids). */
  wished?: string[];
  /** hotline: the menu that is on. */
  menu?: MenuView;
  /** inspection: the thing he points at, the order of the answers (0 = the good one is hidden from nobody who cheats), and how it is going. */
  inspect?: { id: string; order: number[]; n: number; strikes: number; until: number; /** While he reacts: who answered what. */ said: { playerId: string; choice: number; ok: boolean; line: string } | null; end: "" | "bye" | "perfect" | "busted" };
}

/** codes: tap them in order · icons: the same with look-alike symbols · memory: the order disappears. */
export type HackKind = "codes" | "icons" | "memory" | "feed" | "cats" | "password" | "robot" | "cookies" | "cables" | "loading";

export interface HackView {
  callId: string;
  playerId: string;
  grid: string[];
  sequence: string[];
  progress: number;
  /** So many right taps and it's done. */
  steps: number;
  endsAt: number;
  result: "win" | "fail" | null;
  found?: string;
  kind: HackKind;
  /** memory: from this moment on the order is hidden. */
  hideAt?: number;
  /** feed: the food on the other side, and which food each animal (grid) has got (-1 = none yet). */
  food?: string[];
  links?: number[];
  /** password: what is known about the right one. */
  hints?: PassHints;
  /**
   * robot: what to look for (id of a task), and what is marked already.
   * cookies: which window is open (id), and which ones have been. cables: the device whose cable is wanted.
   * cables: links = device → plug, sequence = the way through the tangle; loading: sequence = start, width and speed of the green field.
   */
  task?: string;
  marked?: number[];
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
  /** The race against the competition. */
  rival?: RivalResult;
  /** The best sentence of the day. */
  best: BestLine | null;
  mole?: MoleResult;
  /** Written by a player: who, how many orders were carried out, and the employee of the day. */
  chief?: { playerId: string; name: string; orders: number; bestId: string };
  /** The shift of the day: its date, the size of the team, and how the calls ended. */
  daily?: { date: string; team: number; calls: CallOutcome[] };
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
  /** Ghost hour: so many candles are burning. */
  night: { candles: number } | null;
  /** Bruno's bet about the red button. */
  redButton: ButtonView | null;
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
  evening: EveningView | null;
  /** The competition: what they have earned today. */
  rival: { bucks: number } | null;
  duel: Duel;
  /** The studio in the shop, and the spot that everybody saw last night. */
  spot: SpotView | null;
  aired: SpotCut | null;
  /** 16 × 16 pixels (see logo.ts). */
  logo: string;
  /** Somebody sits in the armchair today. */
  visitor: VisitView | null;
  /** The break room: the streak of paper balls. */
  toss: TossView;
  /** The intern of a lone player: what he can do, and what he could learn today. */
  paul: { talents: TalentId[]; offer: TalentId[]; ask: number } | null;
  /** Radio Coo is on air; and the word of the hour that wins Bro-Bucks. */
  radio: { text: string; until: number } | null;
  contest: { emoji: string; word: string; prize: number; until: number } | null;
  /** What yesterday evening means for today's shift. */
  omen: Effect | null;
  /** What is on the answering machine. */
  tape: TapeView[];
  /** The egg (taps this shift, warm shifts so far) and the animals. fresh: just hatched, and how often they did what decided it. */
  nest: { egg: { taps: number; warm: number } | null; pets: Pet[]; fresh: { index: number; n: number } | null };
  /** The building site. */
  project: ProjectId | "";
  built: Built;
  /** The hold music as it is being composed, and the style that today's callers hear ("" = the old one). */
  jingle: string;
  /** How the office looks. */
  decor: Decor;
  hold: StyleId | "";
  /** The cabinet of curiosities; price: what Mrs Knickknack pays tonight (0 until the shop opens). */
  cabinet: { id: string; worth: number; price: number }[];
  /** What she is looking for today. */
  wish: CurioKind;
  /** Training courses the team has taken, today's choice, and who voted for what. */
  courses: CourseId[];
  courseOffer: CourseId[];
  courseVotes: Record<string, string[]>;
  /** The motto of the day, and how often the team followed it. */
  motto: (Motto & { hits: number }) | null;
  finale: FinaleView | null;
  ending: Ending | null;
  /** The next shift is the finale. */
  finaleNext: boolean;
  branch: BranchId;
  /** On the ship: when the current or next wave starts (0 = no waves). */
  waveAt: number;
  /** On the night train: where it is, until when, how long the round has been going, and which region it is in. */
  train: { part: TrainPart; until: number; startedAt: number; region: string; next: string; words: number } | null;
  /** In the volcano: when it erupts, if nobody cools it (0 = elsewhere). */
  eruptsAt: number;
  /** Which game in this room this is (1, 2, …), so that every game counts for the career. */
  game: number;
  season: Season | null;
  mode: Mode;
  difficulty: Difficulty;
  /** Whose chair the boss' chair is ("" = Bruno's), and what the boss can do in this shift. */
  chiefId: string;
  chief: ChiefView | null;
  verdict: VerdictView | null;
  /** The date of the shift of the day. */
  today: string;
  /** In the lobby: a saved game was brought back and goes on after this day. */
  resume: { day: number; wallet: number; names: string[] } | null;
  swap: SwapView | null;
  repair: RepairView | null;
  post: PostView | null;
  /** Who is the boss today instead of Bruno ("" = nobody). */
  standin: StandinId | "";
  /** The treasure hunt (null: no map has turned up yet). */
  hunt: HuntView | null;
  /** Bruno's quiz after the shift; ready = there is enough to ask about. */
  quiz: QuizView | null;
  quizReady: boolean;
  /** The mode "The Evening Paper". */
  paperGame: PaperView | null;
  flight: FlightView | null;
  sing: SingView | null;
  escape: EscapeView | null;
  rush: RushView | null;
  /** Yesterday's stories in the office paper. */
  paper: string[];
  /** The host's setting: one Bro is a mole (from 3 players). */
  moleMode: boolean;
  /** There is a mole in this shift. */
  moleActive: boolean;
  disruptions: Disruption[];
  meeting: MeetingView | null;
  /** What is going on in the office right now (boss listens in, blackout, …). */
  happening: Happening | null;
}

export type ClientMsg =
  | { t: "hello"; name: string; color: string; hair: string; hat?: string; level?: number; pin?: string; lang?: Lang; phone?: boolean; week?: WeekScore | null; token?: string; v?: number }
  | { t: "settings"; daySeconds?: number; lang?: Lang; mole?: boolean; mode?: Mode; difficulty?: Difficulty }
  | { t: "look"; color: string; hair: string; hat: string; level: number; pin?: string }
  | { t: "week"; week: WeekScore }
  /** After a shift: this course, please ("" = take the vote back). */
  | { t: "course"; id: CourseId | "" }
  /** In the volcano: fan some air. */
  | { t: "cool" }
  | { t: "start" }
  /** Host, in the lobby: go on with a saved game (null = start from scratch after all). */
  | { t: "restore"; save: SaveGame | null }
  | { t: "endDay" }
  | { t: "chat"; text: string }
  | { t: "answer"; callId: string }
  | { t: "scheme"; callId: string; schemeId: string }
  | { t: "say"; callId: string; text: string }
  | { t: "hangup"; callId: string }
  | { t: "whisper"; callId: string; text: string }
  /** Look for a colleague who takes the call in this role ("" = never mind). */
  | { t: "transfer"; callId: string; role: Role["id"] | "" }
  | { t: "take"; callId: string }
  /** Advice for a caller's story. */
  | { t: "story"; callId: string; choice: number }
  /** Sit down in the boss' chair, or give it back (before and after a shift). */
  | { t: "chair"; take: boolean }
  | { t: "chief"; act: ChiefAct; playerId?: string; text?: string }
  | { t: "verdict"; stars: number; line: string; bestId: string }
  /** Joining in when something happens: catch a banknote, shoo the pigeon, congratulate the boss. */
  | { t: "join"; n?: number }
  /** Joining a colleague's call in a role, or leaving it again (role ""). Alone: Paul joins, and role is what you play. */
  | { t: "duo"; callId: string; role: DuoRole | "" }
  /** The soundboard, and tapping things in the office: everybody hears and sees it. */
  | { t: "horn"; id: HornId }
  | { t: "poke"; id: string }
  /** A gesture; or a high five for somebody (a player id, or "paul"). */
  | { t: "emote"; id: string }
  | { t: "five"; to: string }
  /** The team photo: how I stand there, and the button. */
  | { t: "pose"; pose: string; prop: string }
  | { t: "photo" }
  /** The building site (host): pick a project ("" = pick again), or build the next stage. */
  | { t: "project"; id: string }
  | { t: "build"; cheap: boolean }
  /** A name for an animal. */
  | { t: "petname"; index: number; name: string }
  /** Wrong number: play along, or say so. */
  | { t: "pretend"; callId: string; yes: boolean }
  /** Ghost hour: who is it? "" = no idea. */
  | { t: "guess"; callId: string; id: string }
  /** Notes for the hold music, painted or rubbed out. */
  | { t: "notes"; on: number[]; off: number[] }
  /** The answering machine: call back or throw away. */
  | { t: "tape"; do: "call" | "delete"; id: string }
  /** After the shift of the day. */
  | { t: "daily"; do: "again" | "lobby" }
  /** Pass it on: my sentence ("" = take it back), a heart for a sentence, and the host's buttons. */
  /** Redecorate: only the parts that change. */
  | { t: "decor"; decor: Partial<Decor> }
  /** Oh no. The red button. */
  | { t: "press" }
  /** The snack machine. */
  | { t: "snack"; id: string }
  /** The treasure map: the shared pencil, and the spade (host, after the shift). */
  | { t: "mark"; room: string; mark: "x" | "?" | "" }
  | { t: "dig"; room: string }
  /** Bruno's quiz: the host starts it, everybody picks one answer. */
  | { t: "quiz"; do: "start" }
  | { t: "quiz"; do: "answer"; option: number }
  /** Locked in: go to a room, touch something, flip a switch, try a code, ring up Paul. */
  | { t: "escape"; do: "go"; room: EscRoom }
  | { t: "escape"; do: "touch"; id: string }
  | { t: "escape"; do: "switch"; i: number }
  | { t: "escape"; do: "code"; code: string }
  | { t: "escape"; do: "hint" | "stop" | "again" | "lobby" }
  /** The hot line: this sentence for my caller number n. */
  | { t: "rush"; do: "pick"; n: number; i: number }
  | { t: "rush"; do: "stop" | "again" | "lobby" }
  /** Karaoke: one syllable (how close it was), or what to sing. */
  | { t: "sing"; do: "hit"; i: number; q: Hit }
  | { t: "sing"; do: "song"; id: string }
  | { t: "sing"; do: "stop" | "lobby" }
  /** Gudrun's flying lesson: one wing beat (its number, and when it was made). */
  | { t: "fly"; do: "flap"; wing: Wing; n: number; at: number }
  | { t: "fly"; do: "stop" | "again" | "lobby" }
  | { t: "paper"; do: "words"; words: string[] }
  | { t: "paper"; do: "heart"; word: number }
  | { t: "paper"; do: "edit" | "next" | "stop" | "again" | "lobby" }
  | { t: "post"; do: "write"; text: string }
  | { t: "post"; do: "heart"; line: number }
  | { t: "post"; do: "next" | "stop" | "again" | "lobby" }
  /** Emergency service: m = which module; the host may stop, skip the waiting, or go on afterwards. */
  | { t: "repair"; do: "swap"; m: number; i: number; j: number }
  | { t: "repair"; do: "dial"; m: number; i: number; by: 1 | -1 }
  | { t: "repair"; do: "press"; m: number; c: Colour }
  | { t: "repair"; do: "try"; m: number; i?: number }
  | { t: "repair"; do: "go" | "stop" | "again" | "lobby" }
  | { t: "swap"; do: "card"; index: number }
  | { t: "swap"; do: "line" | "answer"; text: string }
  | { t: "swap"; do: "judge"; gold: string; silver: string; bad: string; done: boolean }
  | { t: "swap"; do: "guess"; quirk: string }
  /** Host: finish early, once more, or back to the lobby. */
  | { t: "swap"; do: "stop" | "again" | "lobby" }
  | { t: "sabotage"; kind: SabotageId }
  /** The vote about the mole ("" = no idea). */
  | { t: "accuse"; playerId: string }
  | { t: "hack"; callId: string }
  | { t: "tap"; index: number }
  | { t: "closeHack" }
  | { t: "toShop" }
  | { t: "vote"; itemId: string }
  | { t: "buy"; itemId: string }
  /** What Paul learns. */
  | { t: "paul"; id: string }
  | { t: "evening"; do: "vote"; choice: number }
  | { t: "evening"; do: "go" }
  /** The commercial: choose a part, or shoot it (host). */
  | { t: "spot"; do: "pick"; slot: SpotSlot; id: string }
  | { t: "spot"; do: "shoot" }
  /** Paint pixels of the company logo. */
  | { t: "logo"; px: number[] }
  /** The break room: a paper ball, in or not. */
  | { t: "toss"; hit: boolean }
  /** The parcel: examine it, cross something out, or say what it is. */
  | { t: "parcel"; do: "test" | "cross" | "pick"; id: string }
  /** The curiosity instead of the money; and in the shop: sell it. */
  | { t: "trade"; callId: string }
  | { t: "sell"; id: string }
  | { t: "nextDay" }
  /** After the finale: once more, on without end, or a new game. */
  | { t: "after"; what: "retry" | "endless" | "new" | BranchId }
  | { t: "ping"; c: number };

export type GameEvent =
  | { kind: "paid"; callId: string; playerId: string; amount: number; name: string }
  | { kind: "lost"; callId: string; playerId: string; name: string; outcome: CallOutcome }
  | { kind: "baited"; callId: string; playerId: string; penalty: number; name: string }
  | { kind: "exposed"; callId: string; playerId: string; bonus: number }
  | { kind: "intel"; callId: string; playerId: string; label: string; /** The intern found it. */ intern?: boolean }
  | { kind: "missed"; name: string }
  /** The competition has got them; or a Bro was faster. */
  | { kind: "poached"; name: string; amount: number }
  | { kind: "snatched"; name: string }
  /** The commercial is on, for everybody. */
  | { kind: "spot"; cut: SpotCut }
  | { kind: "mission"; title: string; reward: number }
  | { kind: "bought"; itemId: string }
  | { kind: "curio"; id: string; playerId: string; /** 0: put into the cabinet; otherwise sold for this. */ price: number }
  | { kind: "sabotage"; emoji: string; text: string }
  /** to: who gets to see it – "all", "crew" (all but the boss) or one player. */
  | { kind: "chief"; emoji: string; text: string; good: boolean; to: string }
  | { kind: "horn"; playerId: string; id: HornId }
  /** line: a number that picks what the thing says; the same for everybody. */
  | { kind: "poke"; playerId: string; id: string; line: number }
  /** Somebody fanned some air, or the volcano erupted. */
  | { kind: "cool"; playerId: string }
  | { kind: "erupt"; burned: number }
  /** How a call that Paul made himself went (0 = it didn't work). */
  | { kind: "paul"; text: string; amount: number }
  /** The word of the hour has been said. */
  | { kind: "word"; playerId: string; word: string; prize: number }
  /** The whole team has finished five steps of the motto. */
  | { kind: "motto"; text: string; prize: number }
  | { kind: "emote"; playerId: string; id: EmoteId }
  /** hit: both hands met; missed: Paul hit the lamp; otherwise it's only an offer. bonus: trust for all callers. */
  | { kind: "five"; playerId: string; to: string; hit: boolean; missed?: boolean; bonus: number }
  /** The answering machine: fell for a swindler, saw through one, got hush money from Bruno, or knew (not) what it was about. */
  | { kind: "tape"; playerId: string; what: "trap" | "smart" | "hush" | "right" | "wrong" | "busy"; name: string; amount: number }
  /** Somebody has pressed the button of the camera. guest: who peeks in, if somebody does. */
  | { kind: "photo"; playerId: string; bomb: BombId; seed: number; guest: string }
  /** A stage is finished, or Paul has leaned against it (mishap: which one, -1 = none). */
  | { kind: "built"; id: ProjectId; stage: number; mishap: number; cost: number }
  /** A piece of the treasure map has turned up; and what was in the hole (amount 0 = no treasure). */
  | { kind: "piece"; playerId: string; n: number }
  | { kind: "dug"; room: string; amount: number; clues: number }
  | { kind: "guess"; playerId: string; result: "right" | "wrong" | "skip"; name: string; candles: number }
  | { kind: "sing"; playerId: string; i: number; q: Hit; applause: number }
  | { kind: "pressed"; playerId: string; prank: PrankId; amount: number }
  /** The whole shift, and nobody touched it. */
  | { kind: "resisted"; amount: number }
  | { kind: "decor"; playerId: string; part: DecorPart; id: string }
  | { kind: "snack"; playerId: string; id: SnackId }
  | { kind: "filtered" }

export type ServerMsg =
  | { t: "welcome"; you: string; token: string; state: RoomState }
  | { t: "state"; state: RoomState }
  | { t: "event"; event: GameEvent }
  /** Where the pigeon is. */
  | { t: "beat"; beat: FlightBeat }
  | { t: "secret"; secret: Secret | null }
  | { t: "card"; card: SwapCard | null }
  /** Keep this in the browser (null = the game is over, forget it). */
  | { t: "save"; save: SaveGame | null }
  | { t: "pong"; c: number; now: number };

/** WebSocket close codes the server uses. */
export const CLOSE = {
  notFound: 4004,
  full: 4009,
  badRequest: 4000,
} as const;

export const COLORS = ["#ffc63b", "#ff5d8f", "#5be3b0", "#7cc8ff", "#9b7bff", "#ff9a3c", "#e8433f", "#2f9e6b", "#3f5bb5", "#a5673f", "#f7f1e3", "#4a4460"];
export const HAIRS = ["cap", "bun", "glasses", "none"];
