import {
  cleanLook,
  SEEN,
  SPOT,
  SPOT_GRADES,
  SPOT_SLOTS,
  cleanCut,
  judgeSpot,
  spotOffer,
  spotPlot,
  type SpotCut,
  type SpotView,
  NO_LOGO,
  cleanLogo,
  paintLogo,
  VISIT,
  VISITORS,
  VISIT_PERKS,
  visitorOf,
  type VisitView,
  TOSS,
  type TossView,
  CONFUSED,
  LEAD,
  RIVAL,
  RIVAL_NAME,
  cleanDuel,
  noDuel,
  rivalGoal,
  type Duel,
  type RivalResult,
  PARCEL,
  TWIST,
  BUTTON,
  LURES,
  PRANKS,
  type ButtonView,
  type PrankId,
  DECOR_PARTS,
  PLAIN_DECOR,
  cleanDecor,
  GHOST,
  darkChoices,
  darkLines,
  SNACK,
  snackOf,
  type SnackId,
  STANDINS,
  sayLike,
  standinDay,
  standinOf,
  type Standin,
  HUNT,
  bury,
  chestOf,
  clueOf,
  roomOf,
  type Hunt,
  MOTTOS,
  QUIZ,
  EGG,
  hatch,
  noStyles,
  petKind,
  petName,
  petPerks,
  type Pet,
  MISHAPS,
  PROJECT,
  buildCost,
  projectOf,
  stagesOf,
  visitorsPay,
  type Built,
  type ProjectId,
  BOMBS,
  PHOTO,
  poseOf,
  propOf,
  PLACES,
  WRONG,
  WRONG_SAYS,
  judge,
  type Place,
  HOTLINE,
  EMPTY_JINGLE,
  setNotes,
  styleDef,
  styleOf,
  type Style,
  CALLED_BACK,
  TAPE,
  EMOTES,
  FIVE,
  CALENDAR,
  dayKind,
  dayName,
  offerDays,
  type DayId,
  COMPLAINTS,
  RITA,
  RITA_SAYS,
  SOOTHE,
  type Need,
  STATIONS,
  TRAIN,
  countWords,
  stationOf,
  swallow,
  trainAt,
  PAUL_CALLS,
  TALENT,
  TALENTS,
  talentOf,
  type TalentId,
  RADIO,
  contestText,
  saysWord,
  type Moment,
  type WORDS,
  INSPECTION,
  INSPECTOR,
  SUSPICIONS,
  saysFlower,
  GIMMICK,
  gimmickCheck,
  undeny,
  type GimmickState,
  CURIOS,
  EVENING,
  choiceCost,
  eveningMoney,
  possibleEvenings,
  type Effect,
  type Evening,
  KRIMS,
  CURIO,
  CURIO_KINDS,
  CURIO_PERK,
  curioOf,
  curioPerks,
  type CurioKind,
  type Owned,
  badgeOf,
  PAIR,
  COURSE,
  isCourse,
  offerCourses,
  type CourseId,
  MOTTO_TEAM,
  OLD_MODES,
  SINCE_3,
  mottoCheck,
  mottoDef,
  mottoNext,
  mottoText,
  teamMotto,
  pickMotto,
  type Motto,
  FURNITURE,
  TASK,
  VOLCANO,
  heatAt,
  DIFFICULTY,
  cleanWeek,
  isDifficulty,
  type BestLine,
  type Difficulty,
  type WeekScore,
  BRANCHES,
  DUO,
  DUO_ROLES,
  MOON,
  PAUL_LINES,
  SHIP,
  isBranch,
  otherRole,
  type BranchId,
  type DuoRole,
  BIG_DEAL,
  CHIEF,
  COLORS,
  DAILY,
  EVENTS,
  FINALE,
  FUN,
  HACK_KINDS,
  HORNS,
  HANDOVER,
  HAIRS,
  HATS,
  LEVELS,
  MOLE,
  OFFICE_BASICS,
  RULES,
  SCHEMES,
  STORIES,
  SWAP,
  UPGRADES,
  affinity,
  cleanSave,
  dailyPlan,
  dateOf,
  endingOf,
  isCustom,
  isLang,
  newsText,
  officeClock,
  pack,
  priceFor,
  quotaFor,
  roleFit,
  offerRoles,
  sanitizeName,
  sanitizeText,
  shortName,
  starsFor,
  storyById,
  teamFactor,
  tr,
  type CallMsg,
  type CallOutcome,
  type CallView,
  type ChatMsg,
  type ChiefAct,
  type ClientMsg,
  type DailyPlan,
  type Disruption,
  type Ending,
  type Fit,
  type FoundIntel,
  type GameEvent,
  type HackKind,
  type HackView,
  type Happening,
  type HappeningId,
  type Lang,
  type MissionDef,
  type Mode,
  type NewsRef,
  type MoleResult,
  type Persona,
  type Phase,
  type PlayerStats,
  type PlayerView,
  type QueueItem,
  type Regular,
  type Review,
  type Role,
  type RoomState,
  type SabotageId,
  type SaveGame,
  type Scheme,
  type Season,
  type ServerMsg,
  type Story,
  type Whisper,
} from "@bros/shared";
import type { Intent } from "./brain/nlu";
import { Radio } from "./radio";
import { WeekLog } from "./recap";
import { PaperGame } from "./paper";
import { Quiz, ShiftNotes, questions, type Question } from "./quiz";
import { lastNight, type Message } from "./tape";
import { Hotline } from "./hotline";
import { EscapeGame } from "./escape";
import { RushGame } from "./rush";
import { ParcelGame } from "./parcel";
import { FlightGame } from "./flight";
import { SingGame } from "./karaoke";
import { foresee, gimmickNotes, gimmickReply, nextRiddle, nextWay, sayForeseen, sayRiddle, sayWay } from "./gimmicks";
import { SmartBrain, createMind, duify, type BrainContext, read, summarize, viewOf, voiceOf, type BrainReply, type CallerBrain, type CallerMind } from "./brain";
import { missSeconds, newGame, tapGame } from "./hacks";
import type { Stat } from "./stats";
import { PostGame } from "./post";
import { RepairGame } from "./repair";
import { SwapGame } from "./swap";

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
  /** Radio Coo (default: like the happenings). */
  radio?: boolean;
  /** The answering machine (default: like the happenings). */
  tape?: boolean;
  /** The red button on the last day of the week (default: like the happenings). */
  button?: boolean;
  /** Somebody else is the boss now and then (default: like the happenings). */
  standins?: boolean;
  /** Happy callers drop by (default: like the happenings). */
  visitors?: boolean;
  /** The competition across the street (default: like the happenings). */
  rival?: boolean;
  /** Callers who have got the wrong number (default: like the happenings). */
  wrong?: boolean;
  /** The evenings after work (default: like the happenings). */
  evenings?: boolean;
  /** Something flies: call pulse() ten times a second, or stop doing so. */
  pulse?: (on: boolean) => void;
  /** Writes down what gets played (no names). */
  stat?: Stat;
  /** Which client calls for the finale (default: somebody new every time). */
  bigClient?: string;
  /** Which season it is (default: none). */
  season?: () => Season | null;
  /** These callers ring first, in this order (tests). */
  firstCallers?: string[];
}

/** Dice of its own for things that are only looked up, so that looking never changes the game. */
function luckOf(name: string): () => number {
  let s = [...name].reduce((n, x) => (n * 31 + x.charCodeAt(0)) % 2147483647, 7) || 1;
  const roll = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) roll();
  return roll;
}

interface Player {
  /** The snack machine: what can be heard, and how many they have had today. */
  snack?: { id: SnackId; left: number } | null;
  eaten?: number;
  /** For the team photo. */
  pose?: [string, string];
  id: string;
  token: string;
  name: string;
  color: string;
  hair: string;
  hat: string;
  level: number;
  pin: string;
  connected: boolean;
  joinedAt: number;
  lastSay: number;
  lastWhisper: number;
  lastFun: number;
  phone: boolean;
  week: WeekScore | null;
  /** When they last fanned the volcano. */
  lastCool: number;
  /** Still plays with a page from before 3.0 (see CLIENT_VERSION). */
  old: boolean;
  /** Has been asked to reload. */
  asked?: boolean;
  /** How often they followed the motto today. */
  mottos: number;
  /** Minigames still to come before one repeats. */
  games: HackKind[];
  /** The one before, also when it has been closed long ago. */
  lastGame: HackKind | "";
  /** Left on purpose: whoever comes back with this name gets the seat again. */
  left: boolean;
  /** When the connection was lost (only means something while not connected). */
  goneAt: number;
  callId: string | null;
  stats: PlayerStats;
  /** Everything since the first day, for the credits. */
  total: PlayerStats;
}

interface Call {
  /** The roles that are free to take over. */
  roles?: string[];
  /** The competition had them on the phone a moment ago. */
  snatched?: boolean;
  /** Called back: the scheme they talked about on the answering machine. */
  want?: string;
  /** They have listened to the hold music for a while. */
  listened?: boolean;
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
  /** The call was put through: who plays which role. */
  role: { def: Role; title: string; fit: Fit; playerId: string; /** The first sentence in the role was said. */ spoken: boolean } | null;
  /** Looking for a colleague; the caller hears the hold music. */
  offer: { def: Role; title: string; byId: string; since: number; endsAt: number } | null;
  /** Who put the call through. */
  handedBy: string[];
  /** The caller asks for advice; which answer stands first is random. */
  story: { id: string; flip: boolean } | null;
  /** A second one on the line ("paul" = the intern). paulAt: when he says something. price: who named which one. */
  duo: { id: string; role: DuoRole; last: string; harmony: number; paulAt: number; said: number; price: { by: string; amount: number } | null } | null;
  /** When it was picked up, and whether the caller already loved us once (daily task). */
  since: number;
  loved: boolean;
  /** A rule of their own. */
  gimmick: GimmickState | null;
  /** Ghost hour: not recognised yet. */
  dark?: { line: string; choices: string[] } | null;
  /** A complaint: what she wants back, which grievances come, and what has been tried. */
  rita?: { claim: number; order: number[]; said: Set<string>; suggest: string[] };
  /** Wrong number: who they think we are. on: we play along. */
  play?: { place: Place; on: boolean; order: number[]; suggest: string[]; said: Set<string> };
  /** Paul blew coffee into this call already; the sentence on his note, and the ones he has written. */
  coffee?: boolean;
  note?: string;
  noted?: string[];
  /** A curiosity instead of the money. */
  trade: { id: string; until: number; taken: boolean; share: Record<string, number> } | null;
  /** Two callers on one line. call.trust is always that of the one who trusts you less, call.mind the one who still has to be convinced. */
  pair: { halves: { persona: Persona; mind: CallerMind; trust: number }[]; shown: number } | null;
  /** Cold start: the first bad sentence is over. Breathing class: the deep breath is used up. */
  stumbled: boolean;
  breathed: boolean;
  /** What already counted for the motto: rhymes, animals … */
  mottoUsed: Set<string>;
  /** On the moon: seconds nobody has said anything. */
  quiet: number;
}
const PAUL = "paul";
/** What each role sounds like. */
const DUO_TONES: Record<DuoRole, Intent[]> = {
  kind: ["calm", "empathy", "flatter", "polite", "story", "joke", "apology", "gift"],
  strict: ["numbers", "reassure", "pressure", "close"],
}

interface Hack extends HackView {
  closeAt: number;
}

/** "Hallo Leon!" → "!noeL ollaH" */
const backwards = (text: string) => [...text].reverse().join("");
/** Puts a *hicks* somewhere into a sentence. */
const hiccup = (text: string, random: number, word: string) => {
  const words = text.split(" ");
  words.splice(1 + Math.floor(random * Math.max(1, words.length - 1)), 0, word);
  return words.join(" ");
};
const WISHES = /geburtstag|glückwunsch|gratul|alles gute|alles liebe|hoch soll|happy|birthday|congrat|best wishes|🎂|🎉|🥳|🎁/i;

const emptyStats = (): PlayerStats => ({ calls: 0, wins: 0, bucks: 0, hacks: 0, hangups: 0, baited: 0, tips: 0, handovers: 0 });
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
  en: {
    happy: ["Bros Inc.! How nice of you to call again. The {goal} was a dream! What is it today?", "Oh, you again! Everything has been better since the {goal}. What is it this time?"],
    angry: ["You AGAIN? The last call was outrageous! Who are you, anyway?", "Bros Inc.? I haven't forgotten the last time. Who am I talking to?"],
    sold: ["Hang on, we've done that one! I already have the {goal}.", "Again? I only just bought the {goal}!"],
  },
};

/** What callers say when they are put through ({role} = whom they get). */
const TRANSFER_LINES: Record<"sie" | "du" | "en", Record<Fit, string[]>> = {
  sie: {
    good: ["{role}? Na endlich jemand vom Fach!", "Oh! {role}! Warum nicht gleich so?"],
    ok: ["{role}? Aha. Na gut, ich höre.", "So, und wer sind Sie jetzt? {role}, soso."],
    bad: ["{role}?! Was soll ich denn damit?!", "Erst Warteschleife, und jetzt {role}? Ich bitte Sie!"],
  },
  du: {
    good: ["{role}?! MEGA! Warum nicht gleich so!", "Yo, {role}! Jetzt wird's gut!"],
    ok: ["{role}? Okay, lass hören.", "Aha, {role}. Und jetzt?"],
    bad: ["{role}? Ernsthaft? Gähn.", "Warteschleife, und dann {role}? Nope."],
  },
  en: {
    good: ["{role}? Finally, an expert!", "Oh! {role}! Why didn't you say so?"],
    ok: ["{role}? I see. All right, I'm listening.", "So who are you now? {role}, hm."],
    bad: ["{role}?! What am I supposed to do with that?!", "First hold music, and now {role}? Oh, please!"],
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
  private schemes: string[] = SCHEMES.filter((s) => !s.shop && !s.season).map((s) => s.id);
  private nextSpawnAt = 0;
  private spawned = 0;
  private baiters = 0;
  private seq = 0;
  private dirty = false;
  private happening: Happening | null = null;
  /** Events still to come before one repeats, and the Bro-Bucks the current one has brought. */
  private events: HappeningId[] = [];
  private eventSum = 0;
  /** The office events still to come today. */
  private plan: { at: number; id: HappeningId }[] = [];
  /** Callers remember Bros Inc. for the whole game. */
  private known = new Map<string, { mood: Regular; sold: string[] }>();
  private vips = 0;
  /** The hold music, and what today's callers think of it. */
  private jingle = EMPTY_JINGLE;
  private decor = { ...PLAIN_DECOR };
  private hold: Style | undefined;
  /** The answering machine. */
  private tape: Message[] = [];
  /** What happened this week, for the slides after the finale. */
  private log = new WeekLog();
  private radio = new Radio(() => this.io.random());
  private onAir: { text: string; until: number } | null = null;
  private contest: { word: (typeof WORDS)[number]; prize: number; until: number } | null = null;
  /** When the next programme starts, when the words of the hour come, and what has been counted for the news. */
  private air = { next: 0, contests: [] as number[], horns: 0, pokes: 0, quietSince: 0, half: 0, quota: false };
  private evening: { def: Evening; stage: "vote" | "result"; endsAt: number; votes: Map<string, number>; choice: number; ending: number; coin: boolean; curio: string; days: DayId[]; parcel?: ParcelGame } | null = null;
  /** The calendar sheets that were on offer last. */
  private lastDays: DayId[] = [];
  /** What kind of day it is today ("" = like any other). */
  private get kind(): DayId | "" {
    return this.finale ? "" : (this.omen?.day ?? "");
  }
  private evenings: string[] = [];
  /** The competition across the street: their money, their next deals, whom they are ringing up. */
  private rival: { bucks: number; deals: { at: number; amount: number }[]; tries: number[]; ahead: boolean; saidAt: number } | null = null;
  private duel: Duel = noDuel();
  private logo = NO_LOGO;
  /** The commercial: the studio in the shop, the finished spot, and the one that everybody has seen today. */
  private studio: SpotView | null = null;
  private spot: SpotCut | null = null;
  private aired: SpotCut | null = null;
  /** Who sits in the armchair today, and who has been there lately. */
  private visit: VisitView | null = null;
  private visits: string[] = [];
  /** Paper balls in the break room (just for fun, so everybody counts their own hits). */
  private toss: TossView = { streak: 0, best: 0, n: 0, by: "", hit: false };
  private tossAt = new Map<string, number>();
  /** What has been in a parcel already. */
  private parcels: string[] = [];
  /** What the evening means for the next shift, and for the one that is running. */
  private tomorrow: Effect | null = null;
  private omen: Effect | null = null;
  private pairCalled = false;
  /** The last week in which Rita has called (counted from 1). */
  private ritaWeek = 0;
  private cabinet: Owned[] = [];
  /** What Mrs Knickknack is looking for, and tonight's prices. */
  private wish: CurioKind = "loud";
  private prices: Record<string, number> = {};
  private offers = 0;
  private lastPair = "";
  private lastBaiter = "";
  private mission: { def: MissionDef; goal: number; reward: number; progress: number; done: boolean } | null = null;
  private soldToday = new Set<string>();
  /** The intern who helps a lone player: which call he works on, and when he is done. */
  private intern: { callId: string; doneAt: number } | null = null;
  private internIdle = 0;
  /** What Paul has learned, what he could learn now, and the call he is making himself. */
  private talents: TalentId[] = [];
  private paulOffer: TalentId[] = [];
  private paulCall: { name: string; until: number; worth: number; luck: boolean; line: number } | null = null;
  private paulWaits = 0;
  private sung = new Set<string>();
  private knows(id: TalentId) {
    return this.alone && !this.daily && !this.finale && this.talents.includes(id);
  }
  private lang: Lang = "de";
  /** The big client's call: which moods, how far, whose turn. */
  private finale: { callId: string; order: string[]; index: number; turnEndsAt: number } | null = null;
  /** How many finales are behind you; a new one comes at the end of every week. */
  private weeks = 0;
  private branch: BranchId = "office";
  /** On the ship: start of the current or next wave. */
  private waveAt = 0;
  /** On the night train: when it left, the order of the stations, and what was announced last. */
  private train: { startedAt: number; stations: string[]; part: string; stops: number } | null = null;
  /** In the volcano: when it erupts next. */
  private eruptsAt = 0;
  /** Deals of this shift, for the lucky pig. */
  private deals = 0;
  private duos = 0;
  private difficulty: Difficulty = "normal";
  private dayBest: BestLine | null = null;
  /** The motto of the day (from the second day on), and how often it was followed. */
  private motto: Motto | null = null;
  private lastMotto = "";
  /** Training courses, the choice after today's shift, and the votes. */
  private courses: CourseId[] = [];
  private courseOffer: CourseId[] = [];
  private courseVotes = new Map<string, CourseId>();
  /** "On a roll": until when everybody is happy, or down. */
  private hotUntil = 0;
  private coldUntil = 0;
  private mottoHits = 0;
  /** How often the whole team has finished five steps today. */
  private mottoFull = 0;
  private startedAt = 0;
  private most = 0;
  private lastSeen = 0;
  /** Who calls for the finale; everybody comes once before somebody comes again. */
  private clientId = "";
  private clientsLeft: string[] = [];
  private ending: Ending | null = null;
  private history: Ending["days"] = [];
  private best: Ending["best"] = null;
  private season: Season | null = null;
  private seasonSpawned = false;
  /** The host's setting, and today's secret. */
  private moleMode = false;
  private mole: {
    id: string;
    left: number;
    readyAt: number;
    /** Pressed, but not visible yet. */
    pending: { kind: SabotageId; at: number; suspects: string[] } | null;
  } | null = null;
  private disruptions: Disruption[] = [];
  private meeting: { endsAt: number; votes: Map<string, string> } | null = null;
  private mode: Mode = "shift";
  private swap: SwapGame | null = null;
  private repair: RepairGame | null = null;
  private post: PostGame | null = null;
  /** How far the callers' stories are: next step, points, and the last day something happened. */
  private stories = new Map<string, { step: number; points: number; day: number }>();
  /** The boss' chair: who sits in it, and what the boss has left in this shift. */
  private chiefId = "";
  private chief: { energy: number; nextAt: number; overtimes: number; coffee: { playerId: string; endsAt: number } | null; cheerUntil: number; order: { playerId: string; endsAt: number; reward: number } | null; done: number } | null = null;
  private shoutUntil = 0;
  private lastFun = 0;
  private verdict: { endsAt: number; mole?: MoleResult } | null = null;
  /** The shift of the day; a saved game waits meanwhile. */
  private daily: DailyPlan | null = null;
  private parked: SaveGame | null = null;
  private outcomes: CallOutcome[] = [];
  /** Today's news, and what is in the paper (yesterday's). */
  private news: NewsRef[] = [];
  private paper: NewsRef[] = [];
  /** A saved game is waiting in the lobby; the totals wait for their players. */
  private resumed = false;
  private oldTotals = new Map<string, PlayerStats>();

  constructor(code: string, io: EngineIO) {
    this.code = code;
    this.io = io;
    this.season = io.season?.() ?? null;
    this.bossLine = this.pick(this.world.boss.lobby);
  }

  /** All texts of the game world in the room's language. */
  private get world() {
    return pack(this.lang);
  }

  private L(de: string, en: string) {
    return tr(this.lang, de, en);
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

  private get hard() {
    return DIFFICULTY[this.daily ? "normal" : this.difficulty];
  }
  /** The shift of the day is the same for everybody, so nobody is trained there. */
  private has(id: CourseId) {
    return !this.daily && this.courses.includes(id);
  }
  /** Is the office there right now? The shift of the day is always at home. */
  private at(branch: BranchId) {
    return this.branch === branch && !this.daily;
  }
  private get wave() {
    const now = this.io.now();
    return this.phase === "day" && !this.finale && this.waveAt > 0 && now >= this.waveAt && now < this.waveAt + SHIP.wave * 1000;
  }

  /** Somebody's page doesn't know the newer screens: it would stay empty. */
  private get oldPage() {
    return [...this.players.values()].find((p) => p.connected && p.old);
  }
  /** Is this switched on? Normally together with the events, and never while somebody has an old page. */
  private extra(k: "wrong" | "radio" | "visitors" | "rival" | "evenings" | "button" | "standins") {
    return !this.oldPage && (this.io[k] ?? this.io.happenings !== false);
  }
  /** Old and new pages in one room: now a reload helps. (Just after a release there is nothing newer to load yet.) */
  private askReload() {
    if (![...this.players.values()].some((p) => p.connected && !p.old)) return;
    for (const p of this.players.values()) {
      if (!p.connected || !p.old || p.asked) continue;
      p.asked = true;
      this.systemChat(`🔄 ${this.L(`${p.name} hat noch die alte Version offen. Einmal neu laden, der Platz bleibt frei! Bis dahin fällt fast alles Neue aus.`, `${p.name} still has the old version open. Reload once, the seat stays free! Until then almost everything new is switched off.`)}`);
    }
  }
  /** The boss is here, and enough others are to do the work. */
  private get chiefReady() {
    return this.mode === "shift" && !!this.players.get(this.chiefId)?.connected && this.connectedCount >= CHIEF.minPlayers;
  }
  /** How many do the phoning: quota, prices and callers depend on it. */
  private get crewSize() {
    return this.connectedCount - (this.chiefReady ? 1 : 0);
  }
  private isChief(p: Player) {
    return !!this.chief && p.id === this.chiefId;
  }
  private get shiftSeconds() {
    // whatever shortens a shift: there is always time for a call
    return Math.max(30, (this.io.daySecondsOverride ?? (this.daily ? DAILY.seconds : this.daySeconds)) + (this.has("nightowl") ? COURSE.nightSeconds : 0) + (this.omen?.seconds ?? 0));
  }

  /** Adds a player (or takes back a seat with its token). Returns null if the room is full. */
  join(hello: { name: unknown; color: unknown; hair: unknown; hat?: unknown; level?: unknown; pin?: unknown; lang?: unknown; phone?: unknown; week?: unknown; token?: unknown; old?: boolean }): { id: string; token: string } | null {
    let back = typeof hello.token === "string" ? [...this.players.values()].find((p) => p.token === hello.token) : undefined;
    // someone who left (not just lost the line) and comes back under the same name
    const name = sanitizeName(hello.name).toLowerCase();
    back ??= [...this.players.values()].find((p) => !p.connected && p.left && p.name.toLowerCase() === name);
    if (back) {
      back.connected = true;
      back.left = false;
      back.old = !!hello.old; // a reload may have brought the new page
      this.askReload();
      back.week = cleanWeek(hello.week, dateOf(this.io.now())) ?? back.week;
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
    // the first player decides which language the callers speak
    if (!this.players.size && this.phase === "lobby" && isLang(hello.lang)) this.setLang(hello.lang);
    const id = `p${++this.seq}`;
    const token = this.randomToken();
    const color = typeof hello.color === "string" && COLORS.includes(hello.color) ? hello.color : COLORS[this.players.size % 6];
    const hair = cleanLook(hello.hair) ?? HAIRS[this.players.size % HAIRS.length];
    this.players.set(id, {
      id,
      token,
      name: this.uniqueName(sanitizeName(hello.name)),
      color,
      hair,
      hat: hatOf(hello.hat),
      level: levelOf(hello.level),
      pin: badgeOf(hello.pin)?.id ?? "",
      connected: true,
      joinedAt: this.io.now(),
      lastSay: 0,
      lastWhisper: 0,
      lastFun: 0,
      phone: hello.phone === true,
      old: !!hello.old,
      week: cleanWeek(hello.week, dateOf(this.io.now())),
      lastCool: 0,
      mottos: 0,
      games: [],
      lastGame: "",
      left: false,
      goneAt: 0,
      callId: null,
      stats: emptyStats(),
      total: emptyStats(),
    });
    this.welcomeBack(this.players.get(id)!);
    this.most = Math.max(this.most, this.connectedCount);
    this.order.push(id);
    this.ensureHost();
    this.systemChat(`${this.players.get(id)!.name} ${this.L("ist der Schicht beigetreten.", "joined the shift.")}`);
    this.askReload();
    this.touch();
    this.flush();
    return { id, token };
  }

  /** A game begins (for the statistics). */
  private began(again = false) {
    if (!this.startedAt) this.startedAt = this.io.now();
    this.io.stat?.({ e: "start", mode: this.mode, players: this.connectedCount, phones: [...this.players.values()].filter((p) => p.connected && p.phone).length, lang: this.lang, again });
  }
  /** The room closes: where the game stood. */
  ended() {
    if (this.startedAt) this.io.stat?.({ e: "end", mode: this.mode, phase: this.finale ? "finale" : this.phase, day: this.day, minutes: Math.round((this.lastSeen - this.startedAt) / 60_000), most: this.most });
    this.startedAt = 0;
  }

  disconnect(id: string, left = false) {
    const p = this.players.get(id);
    if (!p) return;
    this.lastSeen = this.io.now();
    p.connected = false;
    p.left = left;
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
        if (!host || this.phase !== "lobby") break;
        if (msg.daySeconds !== undefined && (RULES.dayOptions as readonly number[]).includes(msg.daySeconds)) this.daySeconds = msg.daySeconds;
        if (isLang(msg.lang) && msg.lang !== this.lang) this.setLang(msg.lang);
        if (typeof msg.mole === "boolean") this.moleMode = msg.mole;
        if (isDifficulty(msg.difficulty)) this.difficulty = msg.difficulty;
        if (msg.mode === "shift" || msg.mode === "swap" || msg.mode === "daily" || msg.mode === "repair" || msg.mode === "post" || msg.mode === "paper" || msg.mode === "flight" || msg.mode === "sing" || msg.mode === "escape" || msg.mode === "rush") this.mode = msg.mode;
        this.touch();
        break;
      case "cool":
        this.onCool(p);
        break;
      case "course":
        if ((this.phase !== "review" && this.phase !== "shop") || this.daily) break;
        if (msg.id === "") this.courseVotes.delete(id);
        else if (isCourse(msg.id) && this.courseOffer.includes(msg.id)) this.courseVotes.set(id, msg.id);
        this.touch();
        break;
      case "week":
        p.week = cleanWeek(msg.week, dateOf(this.io.now())) ?? p.week;
        this.touch();
        break;
      case "look":
        if (COLORS.includes(msg.color)) p.color = msg.color;
        p.hair = cleanLook(msg.hair) ?? p.hair;
        p.hat = hatOf(msg.hat);
        p.level = levelOf(msg.level);
        p.pin = badgeOf(msg.pin)?.id ?? "";
        this.touch();
        break;
      case "start":
        if (!host || this.phase !== "lobby") break;
        if (this.oldPage && !OLD_MODES.includes(this.mode)) {
          this.systemChat(`🔄 ${this.L(`${this.oldPage.name} hat noch die alte Version offen und würde nichts sehen. Bitte die Seite neu laden, der Platz bleibt frei.`, `${this.oldPage.name} still has the old version open and wouldn't see a thing. Please reload the page, the seat stays free.`)}`);
          this.touch();
          break;
        }
        if (this.mode === "swap") {
          if (this.connectedCount >= SWAP.minPlayers) this.startSwap();
          break;
        }
        if (this.mode === "repair") {
          this.startRepair();
          break;
        }
        if (this.mode === "post") {
          this.startPost();
          break;
        }
        if (this.mode === "paper") {
          this.startPaper();
          break;
        }
        if (this.mode === "flight") {
          this.startFlight();
          break;
        }
        if (this.mode === "sing") {
          this.startSing();
          break;
        }
        if (this.mode === "rush") {
          this.startRush();
          break;
        }
        if (this.mode === "escape") {
          this.startEscape();
          break;
        }
        if (this.mode === "daily") {
          this.startDaily();
          break;
        }
        if (this.resumed) {
          // first the shop, then the next day (or the finale)
          this.resumed = false;
          this.began(true);
          this.priceFactor = teamFactor(this.crewSize);
          this.openShop();
          this.touch();
          break;
        }
        this.day = 1;
        this.game++;
        this.began();
        this.startDay();
        break;
      case "restore":
        if (host && this.phase === "lobby") this.restore(msg.save);
        break;
      case "endDay":
        if (host && this.phase === "day" && !this.finale) this.endDay();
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
        if (this.dead) break;
        await this.onSay(p, msg.callId, msg.text);
        break;
      case "whisper":
        this.onWhisper(p, msg.callId, msg.text);
        break;
      case "hangup": {
        const both = this.calls.find((c) => c.id === msg.callId && c.duo?.id === id && !c.ended);
        if (both) {
          this.leaveDuo(both);
          break;
        }
        const call = this.calls.find((c) => c.id === msg.callId && c.playerId === id && !c.ended);
        // nobody hangs up on the big client
        if (call && !this.finale) {
          call.messages.push(this.sys(`${p.name} ${this.L("hat aufgelegt.", "hung up.")}`));
          this.endCall(call, "dropped");
        }
        break;
      }
      case "transfer":
        if (!this.dead) this.onTransfer(p, msg.callId, msg.role);
        break;
      case "take":
        this.onTake(p, msg.callId);
        break;
      case "join":
        this.onJoin(p, msg.n);
        break;
      case "duo":
        if (!this.dead) this.onDuo(p, msg.callId, msg.role);
        break;
      case "horn":
        this.onFun(p, { kind: "horn", id: msg.id });
        break;
      case "poke":
        this.onFun(p, { kind: "poke", id: msg.id });
        break;
      case "emote":
        this.onEmote(p, msg.id);
        break;
      case "five":
        this.onFive(p, msg.to);
        break;
      case "pose":
        if (poseOf(msg.pose) && propOf(msg.prop)) {
          p.pose = [msg.pose, msg.prop];
          this.touch();
        }
        break;
      case "decor": {
        const next = cleanDecor(msg.decor, this.decor);
        const changed = DECOR_PARTS.filter((x) => next[x] !== this.decor[x]);
        if (!changed.length || !msg.decor || typeof msg.decor !== "object") break;
        this.decor = next;
        // one thing at a time is news; a whole look at once is somebody moving in
        if (changed.length === 1) this.event({ kind: "decor", playerId: p.id, part: changed[0], id: next[changed[0]] });
        this.touch();
        break;
      }
      case "photo":
        this.onPhoto(p);
        break;
      case "petname": {
        const pet = Number.isInteger(msg.index) ? this.pets[msg.index] : undefined;
        const name = pet && this.phase !== "day" ? petName(msg.name, this.lang) : "";
        if (pet && name) {
          pet.name = name;
          this.systemChat(`${petKind(pet.id)!.emoji} ${this.L("Unser Haustier heisst jetzt", "Our pet is now called")} ${name}.`);
          this.handOutSave();
          this.touch();
        }
        break;
      }
      case "press":
        this.onPress(p);
        break;
      case "guess":
        this.onGuess(p, msg.callId, msg.id);
        break;
      case "pretend":
        this.onPretend(p, msg.callId, msg.yes === true);
        break;
      case "notes":
        // not during the shift: whoever is waiting has to hear it to the end
        if ((this.phase === "lobby" || this.phase === "review" || this.phase === "shop") && Array.isArray(msg.on) && Array.isArray(msg.off)) {
          this.jingle = setNotes(this.jingle, msg.on.slice(0, 99), msg.off.slice(0, 99));
          this.touch();
        }
        break;
      case "tape":
        this.onTape(p, msg.do, msg.id);
        break;
      case "chair":
        if (this.phase !== "lobby" && this.phase !== "review" && this.phase !== "shop") break;
        if (msg.take === true && !this.players.get(this.chiefId)?.connected) this.chiefId = p.id;
        else if (msg.take === false && this.chiefId === p.id) this.chiefId = "";
        this.touch();
        break;
      case "chief":
        this.onChief(p, msg.act, msg.playerId, msg.text);
        break;
      case "verdict":
        this.onVerdict(p, msg.stars, msg.line, msg.bestId);
        break;
      case "daily":
        if (!host || !this.daily || this.phase !== "review") break;
        if (msg.do === "again") this.startDaily();
        else this.toLobby();
        break;
      case "story":
        if (!this.dead) this.onStory(p, msg.callId, msg.choice);
        break;
      case "swap":
        if (this.phase !== "swap" || !this.swap) break;
        if (msg.do === "lobby" || msg.do === "again") {
          if (host && this.swap) this.io.stat?.({ e: "swap", rounds: this.swap.view().rounds, players: this.connectedCount });
          if (host && this.swap.view().stage === "end") {
            if (msg.do === "again" && this.connectedCount >= SWAP.minPlayers) this.startSwap();
            else this.toLobby();
          }
        } else this.swap.handle(id, msg as unknown as Record<string, unknown>, host);
        break;
      case "snack":
        this.onSnack(p, msg.id);
        break;
      case "mark": {
        const h = this.hunt;
        if (!h || h.won || !roomOf(msg.room) || h.holes.includes(msg.room)) break;
        if (msg.mark === "x" || msg.mark === "?") h.marks[msg.room] = msg.mark;
        else delete h.marks[msg.room];
        this.touch();
        break;
      }
      case "dig":
        if (host) this.onDig(msg.room);
        break;
      case "quiz":
        this.onQuiz(p, msg, host);
        break;
      case "rush": {
        if (this.phase !== "rush" || !this.rush) break;
        if (msg.do === "pick") this.rush.answer(id, msg.n, msg.i);
        else if (!host) break;
        else if (msg.do === "stop") this.rush.finish();
        else if (this.rush.view().stage === "end" && msg.do === "again") this.startRush();
        else if (this.rush.view().stage === "end" && msg.do === "lobby") this.toLobby();
        this.rushOver();
        break;
      }
      case "escape":
        if (this.phase !== "escape" || !this.escape) break;
        if (msg.do === "lobby" || msg.do === "again") {
          if (!host || this.escape.view().stage !== "end") break;
          if (msg.do === "again") this.startEscape();
          else this.toLobby();
        } else {
          const before = this.escape.view().stage;
          this.escape.handle(id, msg as unknown as Record<string, unknown>, host);
          this.escapeOver(before);
        }
        break;
      case "sing":
        if (this.phase !== "sing" || !this.sing) break;
        if (msg.do === "lobby") {
          const at = this.sing.view().stage;
          if (host && (at === "pick" || at === "end")) this.toLobby();
        } else {
          const before = this.sing.view().stage;
          if (msg.do === "song" && host && before === "end") this.game++; // a new song, a new reward
          this.sing.handle(id, msg as unknown as Record<string, unknown>, host);
          this.singOver(before);
        }
        break;
      case "fly":
        if (this.phase !== "flight" || !this.flight) break;
        if (msg.do === "lobby" || msg.do === "again") {
          if (!host || this.flight.view().stage !== "end") break;
          if (msg.do === "again") this.startFlight();
          else this.toLobby();
        } else {
          const before = this.flight.view().stage;
          this.flight.handle(id, msg as unknown as Record<string, unknown>, host);
          this.flightOver(before);
        }
        break;
      case "paper":
        if (this.phase !== "paper" || !this.gazette) break;
        if (msg.do === "lobby" || msg.do === "again") {
          if (!host || this.gazette.view().stage !== "end") break;
          if (msg.do === "again") this.startPaper();
          else this.toLobby();
        } else {
          const before = this.gazette.view().stage;
          this.gazette.handle(id, msg as unknown as Record<string, unknown>, host);
          this.paperOver(before);
        }
        break;
      case "post":
        if (this.phase !== "post" || !this.post) break;
        if (msg.do === "lobby" || msg.do === "again") {
          if (!host || this.post.view().stage !== "end") break;
          if (msg.do === "again") this.startPost();
          else this.toLobby();
        } else {
          const before = this.post.view().stage;
          this.post.handle(id, msg as unknown as Record<string, unknown>, host);
          this.postOver(before);
        }
        break;
      case "repair":
        if (this.phase !== "repair" || !this.repair) break;
        if (msg.do === "lobby" || msg.do === "again") {
          if (!host || this.repair.view().stage !== "end") break;
          if (msg.do === "again") this.startRepair();
          else this.toLobby();
        } else {
          const before = this.repair.view().stage;
          this.repair.handle(id, msg as unknown as Record<string, unknown>, host);
          this.repairOver(before);
        }
        break;
      case "sabotage":
        this.onSabotage(p, msg.kind);
        break;
      case "accuse":
        this.onAccuse(p, msg.playerId);
        break;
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
        if (host && this.phase === "review" && !this.daily) {
          this.openShop();
          this.touch();
        }
        break;
      case "vote":
        this.onVote(p, msg.itemId);
        break;
      case "buy":
        if (host) this.onBuy(msg.itemId);
        break;
      case "project":
        if (host && this.phase === "shop" && this.day >= PROJECT.fromDay && (msg.id === "" || projectOf(msg.id))) {
          this.project = (projectOf(msg.id)?.id ?? "") as ProjectId | "";
          this.touch();
        }
        break;
      case "build":
        if (host) this.onBuild(msg.cheap === true);
        break;
      case "paul": {
        const talent = talentOf(msg.id);
        if (!this.alone || !talent || !this.paulOffer.includes(talent.id)) break;
        this.talents.push(talent.id);
        this.paulOffer = [];
        this.systemChat(`🧑‍🎓 Paul: ${this.L("«", "“")}${talent.proud[this.lang]}${this.L("»", "”")}`);
        this.touch();
        break;
      }
      case "evening":
        if (msg.do === "vote") this.voteEvening(p, msg.choice);
        else if (msg.do === "go" && host && this.phase === "evening" && this.evening?.stage === "result") this.afterEvening();
        break;
      case "spot": {
        const x = this.phase === "shop" ? this.studio : null;
        if (!x || x.shot) break;
        if (msg.do === "pick" && SPOT_SLOTS.includes(msg.slot) && x.offer[msg.slot].includes(msg.id)) x.pick = { ...x.pick, [msg.slot]: msg.id };
        else if (msg.do === "shoot" && host) this.shootSpot();
        else break;
        this.touch();
        break;
      }
      case "logo": {
        if (this.phase === "day") break; // nobody paints at work
        const next = paintLogo(this.logo, msg.px);
        if (next !== this.logo) {
          this.logo = next;
          this.touch();
        }
        break;
      }
      case "toss":
        this.onToss(p, msg.hit === true);
        break;
      case "parcel":
        this.onParcel(p, msg.do, msg.id);
        break;
      case "trade":
        this.onTrade(p, msg.callId);
        break;
      case "sell":
        if (host) this.onSell(p, msg.id);
        break;
      case "nextDay":
        if (host && (this.phase === "review" || this.phase === "shop") && this.day > 0 && !this.daily) {
          this.takeCourse();
          if (this.finaleNext) this.startFinale();
          else if (!this.startEvening()) {
            this.day++;
            this.startDay();
          }
        }
        break;
      case "after":
        if (host && this.phase === "ending") this.afterFinale(msg.what);
        break;
    }
    this.flush();
  }

  private setLang(lang: Lang) {
    this.lang = lang;
    this.bossLine = this.pick(this.world.boss.lobby);
  }

  private onChat(p: Player, raw: unknown) {
    const { text, removed } = sanitizeText(raw, 200, this.lang);
    if (!text) return;
    if (removed) this.io.send(p.id, { t: "event", event: { kind: "filtered" } });
    this.chat.push({ id: ++this.chatId, playerId: p.id, text, at: this.io.now() });
    if (this.chat.length > RULES.chatHistory) this.chat.shift();
    if (this.happening?.id === "cake" && WISHES.test(text)) this.onJoin(p, undefined);
    this.touch();
  }

  private systemChat(text: string) {
    this.chat.push({ id: ++this.chatId, playerId: null, text, at: this.io.now() });
    if (this.chat.length > RULES.chatHistory) this.chat.shift();
  }

  /* ---------------- day flow ---------------- */

  private quotaOf(day: number) {
    return Math.round((quotaFor(day, this.crewSize, this.daily ? DAILY.seconds : this.daySeconds) * this.hard.quota * (this.owned.includes("portrait") && !this.daily ? FURNITURE.portrait : 1) * (this.has("nightowl") ? COURSE.nightQuota : 1)) / 50) * 50;
  }

  private startDay() {
    const now = this.io.now();
    this.phase = "day";
    this.finale = null;
    this.ending = null;
    this.omen = this.tomorrow;
    this.tomorrow = this.evening = null;
    if ((this.day - 1) % FINALE.day === 0) this.log = new WeekLog();
    const today = dayKind(this.omen?.day);
    if (today) this.log.day(dayName(today, this.day, this.lang));
    if (this.day === 1) this.storyTurn = Math.floor(this.io.random() * 60);
    this.pickStandin();
    this.quota = Math.round((this.quotaOf(this.day) * (this.omen?.quota ?? 1) * (this.standin?.quota ?? 1)) / 10) * 10;
    this.priceFactor = teamFactor(this.crewSize);
    this.outcomes = [];
    this.verdict = null;
    this.shoutUntil = 0;
    this.chief = this.chiefReady ? { energy: CHIEF.energy, nextAt: now + CHIEF.every * 1000, overtimes: CHIEF.overtimes, coffee: null, cheerUntil: 0, order: null, done: 0 } : null;
    this.bucks = 0;
    this.review = null;
    this.votes = {};
    this.queue = [];
    this.calls = [];
    this.hacks.clear();
    this.spawned = 0;
    this.baiters = this.vips = 0;
    this.pairCalled = false;
    this.offers = 0;
    this.prices = {};
    // never the same wish twice in a row
    this.wish = this.pick((Object.keys(CURIO_KINDS) as CurioKind[]).filter((k) => k !== this.wish));
    this.hotUntil = this.coldUntil = 0;
    this.soldToday.clear();
    this.intern = null;
    this.season = this.io.season?.() ?? null;
    this.paper = this.news;
    this.news = [];
    this.seasonSpawned = false;
    this.pickMission();
    const seconds = this.shiftSeconds;
    this.dayEndsAt = now + seconds * 1000;
    this.happening = null;
    this.plan = this.io.happenings === false ? [] : this.daily ? this.daily.events.map((e) => ({ at: now + e.at * seconds * 1000, id: e.id })) : this.planHappenings(now, seconds);
    for (const p of this.players.values()) {
      p.stats = emptyStats();
      p.callId = null;
      p.mottos = 0;
    }
    this.pickMotto();
    this.duos = 0;
    this.dayBest = null;
    this.deals = 0;
    this.waveAt = this.at("ship") ? now + SHIP.first * 1000 : 0;
    this.train = this.at("train") ? { startedAt: now, stations: this.shuffled(STATIONS.map((x) => x.id)), part: "ride", stops: 0 } : null;
    this.eruptsAt = this.at("volcano") ? now + (1 - VOLCANO.start) * VOLCANO.seconds * 1000 : 0;
    for (const p of this.players.values()) {
      p.snack = null;
      p.eaten = 0;
    }
    this.candles = 0;
    this.placeButton();
    this.aired = this.spot;
    this.spot = this.studio = null;
    this.startRival(now, seconds);
    this.invite();
    this.notes = new ShiftNotes();
    if (this.motto) this.notes.motto = mottoDef(this.motto.id).name[this.lang];
    this.asked = [];
    this.quiz = null;
    this.fived = false;
    this.offers5.clear();
    this.misdialled = false;
    this.tape = [];
    this.hold = this.daily ? undefined : styleDef(styleOf(this.jingle));
    this.paulCall = null;
    this.paulWaits = 0;
    if (!this.alone || this.daily) this.paulOffer = [];
    else if (!this.paulOffer.length && TALENT.days.includes(this.day) && this.talents.length < TALENT.days.filter((d) => d <= this.day).length)
      this.paulOffer = this.shuffled(TALENTS.map((x) => x.id).filter((id) => !this.talents.includes(id))).slice(0, 2);
    this.radio.clear();
    this.onAir = this.contest = null;
    this.air = { next: now + RADIO.first * 1000, contests: this.daily ? [] : (this.kind === "radio" ? CALENDAR.contests : RADIO.contests).map((x) => now + x * seconds * 1000), horns: 0, pokes: 0, quietSince: now, half: now + seconds * 500, quota: false };
    this.spawnCaller();
    this.nextSpawnAt = now + (this.alone ? 10_000 : 3000);
    if (this.daily) {
      this.setBoss(this.L(`Die Schicht des Tages! Alle auf der Welt haben heute dieselben Anrufer. Quote: ${this.quota}!`, `The shift of the day! Everyone in the world gets the same callers today. Quota: ${this.quota}!`));
      this.systemChat(this.L("📅 Die Schicht des Tages beginnt.", "📅 The shift of the day begins."));
      this.tellMotto();
      if (this.alone) this.systemChat(this.world.intern.hello);
      this.pickMole(now);
      return this.touch();
    }
    this.setBoss(this.L(`Tag ${this.day}! Quote: ${this.quota} Bro-Bucks. An die Telefone!`, `Day ${this.day}! Quota: ${this.quota} Bro-Bucks. To the phones!`));
    this.systemChat(this.L(`☎️ Tag ${this.day} beginnt. Quote: ${this.quota} Bro-Bucks.`, `☎️ Day ${this.day} begins. Quota: ${this.quota} Bro-Bucks.`));
    this.tellStandin();
    this.tellDay();
    this.tellMotto();
    this.tellHold();
    this.tellWish();
    if (this.alone) this.systemChat(this.world.intern.hello);
    this.layEgg();
    this.newHunt();
    this.fillTape();
    if (this.chief) this.systemChat(`👔 ${this.players.get(this.chiefId)!.name} ${this.L("ist heute euer Chef!", "is your boss today!")}`);
    this.pickMole(now);
    this.touch();
  }

  /** The first day has none: there is enough to learn. The shift of the day has the same one for everybody. */
  private pickMotto() {
    this.mottoHits = this.mottoFull = 0;
    this.motto = null;
    if (this.daily) {
      const { motto, mottoPick } = this.daily;
      this.motto = pickMotto(this.lang, () => mottoPick, "", motto);
    } else if (this.day >= 2) {
      this.motto = pickMotto(this.lang, () => this.io.random(), this.lastMotto);
      this.lastMotto = this.motto.id;
    }
  }
  private tellMotto() {
    if (!this.motto) return;
    const { emoji, name, trust } = mottoDef(this.motto.id);
    this.systemChat(`${emoji} ${this.L("Motto des Tages", "Motto of the day")}: ${name[this.lang]}. ${mottoText(this.motto, this.lang)} (+${trust})`);
  }
  private tellDay() {
    const k = dayKind(this.kind);
    if (k) this.systemChat(`${k.emoji} ${dayName(k, this.day, this.lang)}! ${k.good[this.lang]}. ${this.L("Aber", "But")}: ${k.bad[this.lang]}.`);
  }
  private tellHold() {
    if (this.hold) this.systemChat(`🎹 ${this.L("Warteschleife", "Hold music")}: ${this.hold.emoji} ${this.hold.name[this.lang]}. ${this.hold.effect[this.lang]}`);
  }
  private tellWish() {
    if (!this.daily && this.day >= CURIO.fromDay) this.systemChat(`🏺 ${KRIMS[this.lang].name}: ${this.L("«", "“")}${KRIMS[this.lang].wish} ${CURIO_KINDS[this.wish].some[this.lang]}. ${this.L("Dafür zahle ich doppelt!", "I'll pay double for that!")}${this.L("»", "”")}`);
  }

  private endDay() {
    this.settleButton();
    this.happening = null;
    this.plan = [];
    for (const c of this.calls) if (!c.ended) this.endCall(c, "dropped", true);
    if (this.outcomes.length >= TASK.calls && !this.outcomes.some((o) => o === "hangup" || o === "timeout")) this.advance("clean");
    this.hacks.clear();
    this.queue = [];
    // first find out who the mole is
    if (this.mole && this.players.has(this.mole.id) && this.connectedCount >= MOLE.minPlayers) this.startMeeting();
    else {
      this.mole = null;
      this.judge();
    }
  }

  /** The boss writes the review, if there is one; otherwise the numbers decide. */
  private judge(mole?: MoleResult) {
    if (!this.chief || !this.players.get(this.chiefId)?.connected) return this.finishDay(mole);
    this.phase = "verdict";
    this.verdict = { endsAt: this.io.now() + CHIEF.verdictSeconds * 1000, mole };
    this.touch();
  }

  private starRange() {
    const stars = starsFor(this.bucks, this.quota);
    return { stars, min: Math.max(1, stars - 1), max: Math.min(5, stars + 1) };
  }

  private onVerdict(p: Player, stars: unknown, raw: unknown, bestId: unknown) {
    if (this.phase !== "verdict" || p.id !== this.chiefId) return;
    const { min, max, stars: usual } = this.starRange();
    const { text } = sanitizeText(raw, 160, this.lang);
    const best = typeof bestId === "string" && bestId !== p.id ? this.players.get(bestId) : undefined;
    this.finishDay(this.verdict?.mole, { stars: typeof stars === "number" ? clamp(Math.floor(stars) || usual, min, max) : usual, line: text, best });
  }

  private finishDay(mole?: MoleResult, verdict?: { stars: number; line: string; best?: Player }) {
    this.verdict = null;
    const chief = this.chief && this.players.get(this.chiefId);
    const rows = this.order.map((id) => this.players.get(id)!).filter(Boolean);
    const total = (k: keyof PlayerStats) => rows.reduce((n, p) => n + p.stats[k], 0);
    const stars = verdict?.stars ?? starsFor(this.bucks, this.quota);
    if (!this.daily) {
      this.history.push({ day: this.day, stars, bucks: this.bucks, quota: this.quota });
      for (const p of rows) addStats(p);
    }

    const top = (k: keyof PlayerStats) => {
      let best: Player | null = null;
      for (const p of rows) if (p.stats[k] > 0 && (!best || p.stats[k] > best.stats[k])) best = p;
      return best;
    };
    const awards = new Map<string, string>();
    const give = (p: Player | null, award: string) => {
      if (p && !awards.has(p.id)) awards.set(p.id, award);
    };
    if (chief) give(chief, this.L("👔 Der Boss", "👔 The Boss"));
    give(verdict?.best ?? null, this.L("🏅 Mitarbeiter des Tages", "🏅 Employee of the Day"));
    if (mole) give(this.players.get(mole.playerId) ?? null, mole.caught ? this.L("🔦 Enttarnter Maulwurf", "🔦 Busted Mole") : this.L("🕳️ Meister-Maulwurf", "🕳️ Master Mole"));
    give(top("bucks"), this.L("🍞 Goldener Toaster", "🍞 Golden Toaster"));
    give(top("hacks"), this.L("💻 Hacker-Hamster", "💻 Hacker Hamster"));
    give(top("tips"), this.L("🤫 Souffleur des Tages", "🤫 Whisperer of the Day"));
    give(top("handovers"), this.L("🔀 Vermittlungs-Ass", "🔀 Switchboard Ace"));
    const poet = rows.filter((p) => p.mottos >= 3).sort((a, b) => b.mottos - a.mottos)[0] ?? null;
    give(poet, this.L("🎭 Motto-Meister", "🎭 Motto Master"));
    for (const p of rows) if (p.stats.baited > 0) give(p, this.L("🐱 Katzen-Abonnent", "🐱 Cat Subscriber"));
    give(top("hangups"), this.L("😤 Meist aufgelegt", "😤 Most Hung Up On"));

    const notes: string[] = [];
    const earner = top("bucks");
    if (earner) notes.push(`+ ${earner.name}: ${this.L("Echtes Telefon-Talent.", "A real phone talent.")}`);
    const hacker = top("hacks");
    if (hacker) notes.push(`+ ${hacker.name}: ${this.L("Die Hack-Infos waren Gold wert.", "The hacked info was worth gold.")}`);
    const whisperer = top("tips");
    if (whisperer && notes.length < 3) notes.push(`+ ${whisperer.name}: ${this.L("Super Flüster-Tipps!", "Great whispered tips!")}`);
    if (this.red) notes.push(this.red.pressed ? `− ${this.players.get(this.red.pressed.by)?.name ?? "?"}: ${this.L("Musste den roten Knopf drücken", "Had to press the red button")}` : `+ ${this.L("Den roten Knopf in Ruhe gelassen", "Left the red button alone")}: +${this.red.stake} Bro-Bucks`);
    if (this.mission) notes.unshift(this.mission.done ? `+ ${this.L("Tagesaufgabe geschafft", "Daily task done")}: +${this.mission.reward} Bro-Bucks` : `− ${this.L("Tagesaufgabe verpasst", "Daily task missed")}: ${this.missionTitle()}`);
    if (this.motto && this.mottoHits) {
      const { emoji, name } = mottoDef(this.motto.id);
      notes.splice(1, 0, `+ ${emoji} ${name[this.lang]}: ${this.mottoHits}× ${this.L("eingehalten", "followed")}${this.mottoFull ? `, ${this.L("Prämie", "bonus")} +${this.mottoFull * MOTTO_TEAM.prize}` : ""}`);
    }
    const victim = rows.find((p) => p.stats.baited > 0);
    if (victim) notes.push(`− ${victim.name}: ${this.L("Bitte keine Katzen mehr abonnieren.", "No more cat subscriptions, please.")}`);
    const hung = top("hangups");
    if (hung && notes.length < 4) notes.push(`− ${hung.name}: ${this.L("Weniger auflegen lassen!", "Fewer hang-ups, please!")}`);
    if (!notes.length) notes.push(this.L("− Alle: Mehr telefonieren, weniger Kaffee trinken!", "− Everyone: more calls, less coffee!"));

    let line = this.world.boss.review[stars];
    if (this.bucks >= this.quota) line = `${this.bucks} Bro-Bucks! ${line}`;
    else line = `${this.L(`Nur ${this.bucks} von ${this.quota} Bro-Bucks?!`, `Only ${this.bucks} of ${this.quota} Bro-Bucks?!`)} ${line}`;
    if (verdict?.line) line = verdict.line;

    this.review = {
      day: this.day,
      quota: this.quota,
      bucks: this.bucks,
      stars,
      line: verdict?.line ? line : this.says(line),
      calls: total("calls"),
      wins: total("wins"),
      hangups: total("hangups"),
      baited: total("baited"),
      rows: rows.map((p) => ({ playerId: p.id, name: p.name, color: p.color, hair: p.hair, hat: p.hat, stats: { ...p.stats }, award: awards.get(p.id) ?? this.L("☕ Solide Schicht", "☕ Solid Shift") })),
      notes: notes.slice(0, 4),
      nextQuota: this.quotaOf(this.day + 1),
      rival: this.raceOver(),
      best: this.dayBest,
      mole,
      chief: chief ? { playerId: chief.id, name: chief.name, orders: this.chief!.done, bestId: verdict?.best?.id ?? "" } : undefined,
      daily: this.daily ? { date: this.daily.date, team: this.crewSize, calls: this.outcomes } : undefined,
    };
    if (!this.daily) {
      this.wallet += this.bucks;
      this.hatchEgg();
      const visitors = visitorsPay(this.built, this.priceFactor);
      if (visitors) {
        this.wallet += visitors;
        this.systemChat(`🗿 ${this.L("Besucher am Denkmal", "Visitors at the monument")}: +${visitors} Bro-Bucks.`);
      }
      this.courseOffer = offerCourses(this.courses, () => this.io.random());
      this.courseVotes.clear();
    }
    this.io.stat?.({ e: "day", mode: this.mode, level: this.daily ? "normal" : this.difficulty, day: this.day, branch: this.branch, players: this.connectedCount, stars, share: Math.round((this.bucks / Math.max(1, this.quota)) * 100), calls: total("calls"), wins: total("wins"), hangups: total("hangups"), hacks: total("hacks"), duos: this.duos, motto: this.motto?.id ?? "", mottos: this.mottoHits, courses: this.courses.join(), secs: this.shiftSeconds });
    this.prepareQuiz();
    this.chief = null;
    this.phase = "review";
    this.handOutSave();
    this.setBoss(line);
    this.systemChat(`🔔 ${this.L("Feierabend!", "Closing time!")} ${this.bucks} / ${this.quota} Bro-Bucks.`);
    this.touch();
  }

  /* ---------------- ticking ---------------- */

  tick() {
    const now = this.io.now();
    for (const c of this.calls) if (c.pair && !c.ended) this.syncPair(c);
    if (this.phase === "day") this.tickButton(now);
    if (this.phase === "evening") this.tickEvening(now);
    if (this.phase === "review" && this.quiz) this.tickQuiz(now);
    if (this.phase === "swap") this.swap!.tick();
    else if (this.phase === "flight") this.pulse();
    else if (this.phase === "rush") {
      this.rush!.tick();
      this.rushOver();
    }
    else if (this.phase === "escape") {
      const before = this.escape!.view().stage;
      this.escape!.tick();
      this.escapeOver(before);
    }
    else if (this.phase === "sing") {
      const before = this.sing!.view().stage;
      this.sing!.tick();
      this.singOver(before);
    }
    else if (this.phase === "paper") {
      const before = this.gazette!.view().stage;
      this.gazette!.tick();
      this.paperOver(before);
    } else if (this.phase === "post") {
      const before = this.post!.view().stage;
      this.post!.tick();
      this.postOver(before);
    } else if (this.phase === "repair") {
      const before = this.repair!.view().stage;
      this.repair!.tick();
      this.repairOver(before);
    }
    else if (this.phase === "verdict") {
      const boss = this.players.get(this.chiefId);
      // a reload doesn't cost the boss the review; leaving does
      const gone = !boss || (!boss.connected && (boss.left || now - boss.goneAt > CHIEF.graceSeconds * 1000));
      if (now >= this.verdict!.endsAt || gone) this.finishDay(this.verdict!.mole);
    }
    else if (this.phase === "meeting") {
      if (now >= this.meeting!.endsAt) this.closeMeeting();
    } else if (this.phase === "day" && this.finale) this.tickFinale(now);
    else if (this.phase === "day") {
      if (now >= this.dayEndsAt) {
        this.endDay();
        this.flush();
        return;
      }
      // callers who waited too long give up
      for (const q of [...this.queue]) {
        if (now >= q.expiresAt && this.knows("hold") && !this.sung.has(q.id)) {
          this.sung.add(q.id);
          q.expiresAt = now + TALENT.hold * 1000;
          this.systemChat(`🎶 ${this.L(`Paul singt für ${shortName(q.name)}. Es ist schief, aber es wirkt.`, `Paul is singing for ${shortName(q.name)}. It's out of tune, but it works.`)}`);
          this.touch();
        } else if (now >= q.expiresAt) {
          this.queue = this.queue.filter((x) => x !== q);
          this.event({ kind: "missed", name: q.name });
          if (q.claim) this.refund(q.claim, RITA_SAYS[this.lang].missed);
          this.report("missed", { c: q.name });
          this.setBoss(this.pick(this.world.boss.missed));
          this.touch();
        }
      }
      if (now >= this.nextSpawnAt && !this.lineDead && this.queue.length < (this.alone ? RULES.soloQueue : RULES.maxQueue)) {
        this.spawnCaller();
        const players = Math.max(1, this.crewSize);
        this.nextSpawnAt = now + ((RULES.spawnEvery * 1000 * 2) / players) * (this.has("patience") ? COURSE.patienceSpawn : 1);
      }
      for (const c of this.calls) {
        const second = this.players.get(c.duo?.id ?? "");
        if (!c.ended && second && !second.connected && now - second.goneAt >= RULES.callGrace * 1000) this.leaveDuo(c);
        else if (!c.ended && second?.connected) {
          const first = this.players.get(c.playerId);
          if (!first || first.left || (!first.connected && now - first.goneAt >= DUO.takeOver * 1000)) this.takeOver(c, second);
        }
        const talker = this.players.get(c.playerId);
        if (!c.ended && (!talker || (!talker.connected && now - talker.goneAt >= RULES.callGrace * 1000))) {
          c.messages.push(this.sys(`${talker?.name ?? this.L("Jemand", "Someone")} ${this.L("ist aus der Leitung geflogen.", "dropped off the line.")}`));
          this.endCall(c, "dropped");
        } else if (!c.ended && c.offer) {
          if (now >= c.offer.endsAt) this.endOffer(c, true);
        } else if (!c.ended && !c.thinking && now >= c.endsAt) {
          c.messages.push({ from: "caller", text: this.pick(c.persona.lines.timeout), at: now });
          this.endCall(c, "timeout");
        }
      }
      const before = this.calls.length;
      this.calls = this.calls.filter((c) => !c.ended || now - c.endedAt < RULES.callLinger * 1000);
      if (this.calls.length !== before) this.touch();

      this.tickRival(now);
      this.tickPlace(now);
      this.tickPaul(now);
      this.tickHacks(now);
      this.internWorks(now);
      this.tickMole(now);
      this.tickChief(now);
      this.tickInspection(now);
      this.tickHotline(now);
      this.tickRadio(now);
      this.tickLeak(now);
      if (this.happening && now >= this.happening.endsAt) {
        this.afterHappening(this.happening);
        this.happening = null;
        this.touch();
      }
      // whoever is alone and on the phone can't call a hotline: a little later, then
      if (this.plan[0]?.id === "hotline" && now >= this.plan[0].at && ![...this.players.values()].some((p) => p.connected && !p.callId)) this.plan[0].at = now + 4000;
      if (!this.happening && this.plan.length && now >= this.plan[0].at) {
        const next = this.plan.shift()!;
        if (this.dayEndsAt - now > 15_000) this.trigger(next.id);
      }
      if (now - this.bossAt > 20_000) this.setBoss(this.pick([...this.world.boss.idle, ...(this.season ? this.world.boss[this.season] : []), ...(this.branch !== "office" && !this.daily ? this.world.boss[this.branch] : [])]));
    }
    this.flush();
  }

  private tickHacks(now: number) {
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
  }

  private spawnCaller() {
    const now = this.io.now();
    const busy = new Set([this.visit?.id ?? "", ...this.queue.map((q) => q.personaId), ...this.calls.filter((c) => !c.ended).map((c) => c.persona.id), ...(this.oldPage ? SINCE_3 : [])]);
    const waits = new Set(this.tape.map((m) => m.personaId)); // they are waiting for us to call
    const regular = this.world.personas.filter((p) => !p.baiter && !p.season && !busy.has(p.id) && !waits.has(p.id) && (p.fromDay ?? 1) <= this.day);
    const guest = this.season && !this.seasonSpawned ? this.world.personas.find((p) => p.season === this.season && !busy.has(p.id)) : undefined;
    // never the same disguise twice in a row
    const baiters = this.world.personas.filter((p) => p.baiter && !busy.has(p.id) && p.id !== this.lastBaiter);
    const baiter = baiters.length ? this.pick(baiters) : undefined;
    let persona: Persona | undefined;
    if (baiter && this.baiters < (this.kind === "detective" ? CALENDAR.baiters : this.has("detective") ? 2 : 1) && this.spawned >= 2 + this.baiters * 3 && (this.spawned >= 5 + this.baiters * 3 || this.io.random() < 0.35)) persona = baiter;
    // the guest of the season calls once per shift, early on
    else if (guest && this.spawned >= 1 && (this.spawned >= 3 || this.io.random() < 0.5)) persona = guest;
    else {
      // callers whose story goes on today call a little more often
      const waiting = regular.filter((p) => this.storyOf(p.id));
      persona = waiting.length && this.io.random() < 0.5 ? this.pick(waiting) : regular.length ? this.pick(regular) : undefined;
    }
    // a day of its own: the oddballs, or those who have bought before
    const mine = this.kind === "odd" ? regular.filter((p) => p.gimmick) : this.kind === "regulars" ? regular.filter((p) => this.known.get(p.id)?.mood === "happy") : [];
    if (mine.length && !persona?.baiter && this.io.random() < 0.75) persona = this.pick(mine);
    const spooky = this.ghostly ? regular.filter((p) => GHOST.spooky.includes(p.id)) : [];
    if (spooky.length && !persona?.baiter && this.io.random() < GHOST.share) persona = this.pick(spooky);
    // two on one line, once per shift
    const pairs = this.world.pairs.filter((p) => !busy.has(p.id) && p.id !== this.lastPair);
    if (this.day >= PAIR.fromDay && !this.pairCalled && !persona?.baiter && this.spawned >= 3 && pairs.length && (this.spawned >= 6 || this.io.random() < 0.35)) persona = this.pick(pairs);
    // once a week somebody wants money back, when there is some
    const claim = Math.round((this.quota * RITA.claim) / 10) * 10;
    const complaint = !this.daily && this.day >= RITA.fromDay && this.ritaWeek < this.week && this.spawned >= RITA.after && this.bucks >= claim && !persona?.baiter && !busy.has("rita");
    if (complaint) persona = this.world.persona("rita");
    if (this.daily) {
      // the list of the day; somebody who is still on the phone calls a little later
      const next = this.daily.callers.findIndex((id) => !busy.has(id));
      persona = next < 0 ? undefined : this.world.persona(this.daily.callers.splice(next, 1)[0]);
    }
    const wanted = this.io.firstCallers?.[0];
    if (wanted && !busy.has(wanted)) {
      persona = this.world.persona(wanted);
      this.io.firstCallers!.shift();
    }
    if (!persona) return;
    if (persona.baiter) {
      this.baiters++;
      this.lastBaiter = persona.id;
    }
    if (persona.complaint) this.ritaWeek = this.week;
    if (persona.season) this.seasonSpawned = true;
    if (persona.pair) {
      this.pairCalled = true;
      this.lastPair = persona.id;
    }
    this.spawned++;
    const vip = this.daily ? this.spawned === this.daily.vip + 1 && !persona.baiter : !persona.baiter && !persona.pair && !persona.complaint && this.vips < (this.kind === "vip" ? CALENDAR.vips : this.has("vipclub") ? 2 : 1) && this.day >= 2 && this.spawned >= (this.kind === "vip" ? 1 : 3) + this.vips * 2;
    if (vip) this.vips++;
    const dark = this.ghostly && !persona.pair && !persona.complaint;
    this.queue.push({
      id: `c${++this.seq}`,
      personaId: persona.id,
      name: dark ? this.L("Unbekannt", "Unknown") : persona.name,
      tagline: dark ? this.L("Ein Schatten in der Leitung", "A shadow on the line") : persona.tagline,
      dark: dark || undefined,
      avatar: persona.avatar,
      expiresAt: now + ((this.alone ? RULES.soloQueueWait : RULES.queueWait) + (this.owned.includes("orchestra") ? UPGRADES.orchestraWait : 0)) * (this.hold?.wait ?? 1) * this.petHelp.wait * (this.deputy?.wait ?? 1) * (this.daily ? 1 : 1 + PROJECT.wait * stagesOf(this.built, "wheel")) * (this.has("patience") ? COURSE.patience : 1) * (this.perk("loud") ? CURIO_PERK.loudWait : 1) * (this.omen?.wait ?? 1) * 1000,
      suspect: !dark && (this.has("detective") || this.knows("nose")) && !!persona.baiter,
      vip,
      pair: !!persona.pair,
      claim: persona.complaint ? claim : undefined,
      since: now,
      regular: dark ? null : (this.known.get(persona.id)?.mood ?? null),
      story: !dark && !!this.storyOf(persona.id),
    });
    this.touch();
  }

  /* ---------------- calls ---------------- */

  private onAnswer(p: Player, callId: string, plain = false): Call | undefined {
    if (this.happening?.id === "pigeon" || this.lineDead || this.iced(p)) return; // she has the receivers
    if (this.phase !== "day" || p.callId || this.isChief(p)) return;
    const q = this.queue.find((x) => x.id === callId);
    const persona = q && this.world.persona(q.personaId);
    if (!q || !persona) return;
    this.queue = this.queue.filter((x) => x !== q);
    this.hacks.delete(p.id);
    const now = this.io.now();
    const bonus = this.owned.includes("headset") ? RULES.headsetBonus : 0;
    // later days: callers start a little more suspicious
    const harder = Math.min(12, (this.day - 1) * 4) + (q.vip && !this.owned.includes("carpet") ? RULES.vipPenalty : 0) + (q.vip && this.has("vipclub") ? COURSE.vipTrust : 0) + (this.has("greedy") ? COURSE.greedyTrust : 0) - (this.has("coldcall") ? COURSE.coldcall : 0);
    const regular = this.known.get(persona.id)?.mood ?? null;
    const files = this.owned.includes("files");
    const memory = regular === "happy" ? RULES.regularBonus + (files ? FURNITURE.files : 0) : regular === "angry" ? -RULES.regularBonus / (files ? 2 : 1) : 0;
    const mind = createMind(this.io.random());
    mind.mood = this.L("misstrauisch 🧐", "suspicious 🧐");
    if (regular === "happy") {
      mind.done.who = true; // they know Bros Inc. already
      mind.mood = this.L("freut sich 😊", "happy 😊");
    } else if (regular === "angry") mind.mood = this.L("noch sauer 😠", "still angry 😠");
    this.calls.push({
      id: q.id,
      mind,
      persona,
      playerId: p.id,
      schemeId: null,
      trust: clamp(persona.startTrust + bonus + (this.finale ? 0 : (this.omen?.trust ?? 0) + (this.hold?.trust ?? 0) + this.petHelp.trust + (this.deputy?.trust ?? 0) + (this.duel.cup === "us" && !this.daily ? RIVAL.cupTrust : 0) + this.fameWith(persona) + (q.poach ? -RIVAL.doubt : 0) + (this.daily ? 0 : PROJECT.trust * stagesOf(this.built, "wheel"))) - harder + memory + this.hard.trust, 5, 95),
      messages: [],
      intel: [],
      endsAt: now + (RULES.callSeconds + this.petHelp.seconds + (this.deputy?.seconds ?? 0) + (this.at("moon") && this.owned.includes("antenna") ? MOON.antenna : 0) + (this.owned.includes("clock") ? FURNITURE.clock : 0) + this.hard.seconds - (this.has("speed") ? COURSE.speedLess : 0) + (this.perk("tasty") ? CURIO_PERK.tastySeconds : 0)) * 1000,
      ended: false,
      endedAt: 0,
      turns: 0,
      thinking: false,
      whispers: [],
      vip: q.vip,
      regular,
      role: null,
      offer: null,
      handedBy: [],
      story: null,
      duo: null,
      quiet: 0,
      since: now,
      loved: false,
      mottoUsed: new Set(),
      pair: null,
      gimmick: persona.gimmick ? { id: persona.gimmick, want: "", used: [] } : null,
      trade: null,
      stumbled: false,
      breathed: false,
    });
    const call = this.calls.at(-1)!;
    if (persona.pair) {
      const halves = persona.pair.halves.map((half) => ({ persona: half, mind: { ...createMind(this.io.random()), voiceId: half.id, done: { ...mind.done }, mood: mind.mood }, trust: clamp(call.trust + half.startTrust - persona.startTrust, 5, 95) }));
      call.pair = { halves, shown: call.trust };
      call.mind = halves[0].mind;
    }
    if (q.poach) {
      call.snatched = true;
      this.event({ kind: "snatched", name: shortName(q.name) });
    }
    if (q.dark) call.dark = this.inTheDark(persona);
    this.log.answered({ id: persona.id, name: shortName(persona.name) });
    this.notes.calls.push({ id: call.id, caller: shortName(persona.name), player: p.name, scheme: "", amount: 0, outcome: "" });
    if (persona.complaint) this.ritaCalls(call, q.claim ?? 100);
    // once per shift somebody wants something else entirely
    const wrong = this.extra("wrong");
    if (wrong && !plain && !call.dark && !this.misdialled && !this.daily && !this.finale && this.day >= WRONG.fromDay && this.spawned > WRONG.after && !persona.baiter && !persona.pair && !persona.complaint && !persona.gimmick && !persona.season && !q.vip && !regular && this.io.random() < WRONG.chance) this.wrongNumber(call);
    call.listened = now - q.since >= 6000 && now - q.since < 60_000;
    p.callId = q.id;
    if (now - q.since <= TASK.pickup * 1000) this.advance("pickup");
    this.touch();
    return call;
  }

  private onScheme(p: Player, callId: string, schemeId: string) {
    const call = this.activeCallOf(p, callId);
    const scheme = this.world.scheme(schemeId);
    if (!call || call.dark || call.schemeId || !scheme || (!this.openSchemes.includes(scheme.id) && !isCustom(scheme.id))) return;
    call.play = undefined; // whoever picks a scheme has told them who we are
    call.schemeId = scheme.id;
    const memory = this.known.get(call.persona.id);
    const again = !!memory?.sold.includes(scheme.id);
    call.trust = clamp(call.trust + affinity(call.persona, scheme.id) - (again ? RULES.soldPenalty : 0), 5, 95);
    if (scheme.id === "monday") call.endsAt += TWIST.monday * 1000;
    call.messages.push(this.sys(this.L(`Masche gewählt: «${scheme.title}»`, `Scheme chosen: “${scheme.title}”`)));
    this.checkWant(p, call, scheme.id);
    const lines = REGULAR_LINES[this.lang === "en" ? "en" : this.voice(call).du ? "du" : "sie"];
    const last = this.world.scheme(again ? scheme.id : (memory?.sold.at(-1) ?? ""));
    const greet = call.want ? CALLED_BACK[this.lang] : !call.regular ? call.persona.lines.greet : again ? lines.sold : call.regular === "happy" ? lines.happy : lines.angry;
    if (call.pair && !call.regular) call.pair.halves.forEach((h, half) => call.messages.push({ from: "caller", half, text: this.pick(h.persona.lines.greet), at: this.io.now() }));
    else call.messages.push({ from: "caller", ...(call.pair ? { half: 0 } : {}), text: this.pick(greet).replace("{goal}", last?.goal ?? this.L("Beratung", "advice")), at: this.io.now() });
    if (call.snatched && !call.pair && !call.gimmick) call.messages.at(-1)!.text = this.pick(CONFUSED[this.lang]);
    else if (this.aired && !call.pair && !call.gimmick && !call.want && !this.finale && judgeSpot(this.aired).fans.includes(call.persona.id)) call.messages.at(-1)!.text = this.pick(SEEN[this.lang]).replace("{plot}", spotPlot(this.aired, this.lang));
    if (this.hold && call.listened && !call.regular && !call.pair && !call.gimmick && !call.want && !this.finale && this.io.random() < 0.6) call.messages.at(-1)!.text = `${this.pick(this.hold.heard)[this.lang]} ${call.messages.at(-1)!.text}`;
    if (call.gimmick?.id === "navi") {
      call.gimmick.want = nextWay(() => this.io.random());
      call.messages.at(-1)!.text += ` ${sayWay(() => this.io.random(), call.gimmick.want, this.lang)}`;
    }
    if (call.gimmick?.id === "riddle") {
      call.gimmick.want = nextRiddle(() => this.io.random(), call.gimmick);
      call.messages.at(-1)!.text += ` ${sayRiddle(call.gimmick.want, this.lang)}`;
    }
    if (call.gimmick?.id === "taboo") call.messages.at(-1)!.text += ` ${this.prophesy(call)}`;
    this.syncPair(call);
    this.touch();
  }
  /** Madame Mumble looks into her snow globe: which word comes next? */
  private prophesy(call: Call): string {
    const scheme = this.world.scheme(call.schemeId ?? "");
    if (!call.gimmick || !scheme) return "";
    const random = () => this.io.random();
    const view = viewOf(call.mind, call.persona, scheme, this.players.get(call.playerId)?.name ?? "");
    call.gimmick.want = foresee(random, view.suggest, call.gimmick.want, [...this.players.values()].map((p) => p.name));
    return sayForeseen(random, call.gimmick.want, this.lang);
  }

  private get week() {
    return Math.floor((this.day - 1) / FINALE.day) + 1;
  }
  private voice(call: Call) {
    return voiceOf(call.pair?.halves[0].persona.id ?? call.persona.id);
  }

  /** Whatever changed the trust of a double call from outside (a wave, a colleague, the volcano) counts for both. */
  private syncPair(call: Call) {
    const pair = call.pair;
    if (!pair) return;
    const change = call.trust - pair.shown;
    if (change) for (const h of pair.halves) h.trust = clamp(h.trust + change, 0, 100);
    call.trust = pair.shown = Math.min(...pair.halves.map((h) => h.trust));
  }

  /** One is delighted, the other one isn't: they start arguing, and both like you less for it. */
  private quarrel = (replies: BrainReply[]) => replies[0].delta * replies[1].delta < 0 || Math.abs(replies[0].delta - replies[1].delta) >= 7;
  /** Both of them hear the sentence, and each makes something else of it. */
  private async askPair(call: Call, ctx: Omit<BrainContext, "persona" | "mind" | "trust">) {
    const halves = call.pair!.halves;
    const replies = await Promise.all(halves.map((h) => this.io.brain.respond({ ...ctx, persona: h.persona, mind: h.mind, trust: h.trust })));
    // what one of them has understood, the other one has heard, too; but each wants to be convinced in their own way
    for (const s of ["who", "what", "price"] as const) if (halves.some((h) => h.mind.done[s])) for (const h of halves) h.mind.done[s] = true;
    const price = halves.map((h) => h.mind.price).find((x) => x !== null) ?? null;
    for (const h of halves) h.mind.price ??= price;
    const pays = replies.every((r) => r.pays);
    if (!pays && this.quarrel(replies)) for (const r of replies) r.delta -= PAIR.quarrel;
    for (const h of halves) if (!pays) h.mind.done.pay = false;
    return { replies, pays };
  }
  /** Who says what: the one with the stronger feelings first, and the other one has an opinion about that. */
  private pairTalk(call: Call, replies: BrainReply[]): CallMsg[] {
    const { halves } = call.pair!;
    const { bicker, almost } = call.persona.pair!;
    const at = this.io.now();
    const first = Math.abs(replies[1].delta) > Math.abs(replies[0].delta) ? 1 : 0;
    const second = 1 - first;
    const say = (half: number, text: string): CallMsg => ({ from: "caller", half, text, at });
    const willing = replies.findIndex((r) => r.pays);
    if (willing >= 0) return [say(willing, this.pick(almost[willing])), say(1 - willing, replies[1 - willing].reply)];
    const quarrel = this.quarrel(replies);
    // whoever doesn't get to speak hasn't asked anything either
    halves[second].mind.asked = null;
    return [say(first, replies[first].reply), ...(quarrel ? [say(second, this.pick(bicker[second]))] : this.io.random() < 0.4 ? [say(second, this.pick(halves[second].persona.lines[replies[second].delta >= 0 ? "up" : "down"]))] : [])];
  }

  private async onSay(p: Player, callId: string, raw: unknown) {
    const call = this.activeCallOf(p, callId);
    if (!call || !call.schemeId || call.thinking || call.offer || this.iced(p)) return;
    const now = this.io.now();
    if (now - p.lastSay < RULES.sayCooldown * 1000 - 250) return; // the client waits too; a little slack for the network
    const { text: spoken, removed } = sanitizeText(raw, 220, this.lang);
    if (!spoken) return;
    if (removed) this.io.send(p.id, { t: "event", event: { kind: "filtered" } });
    p.lastSay = now;
    this.notes.words += countWords(spoken);
    this.notes.lines.push({ player: p.name, caller: shortName(call.persona.name), text: spoken });
    // the night train: long sentences don't get through a tunnel in one piece
    const tunnel = this.inTunnel;
    const cut = tunnel && countWords(spoken) > (this.owned.includes("tunnelradio") ? TRAIN.wordsRadio : TRAIN.words);
    const text = cut ? swallow(spoken, () => this.io.random()) : spoken;
    const scheme = this.world.scheme(call.schemeId)!;
    const persona = call.persona;
    const history = call.messages
      .filter((m) => m.from !== "system")
      .map((m) => ({ from: m.from as "caller" | "player", text: m.text }));
    if (call.rita) return this.soothe(p, call, text);
    if (call.play?.on) return this.playAlong(p, call, text);
    const role = call.role?.playerId === p.id ? call.role : null;
    const mine: CallMsg = { from: "player", playerId: p.id, text: this.happening?.id === "hiccup" ? hiccup(text, this.io.random(), this.L("*hicks*", "*hic*")) : this.catTypes(this.munch(p, text)), at: now, ...(role ? { as: `${role.def.emoji} ${role.title}` } : {}) };
    call.messages.push(mine);
    call.turns++;
    call.quiet = 0;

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
      const bonus = (this.has("detective") ? COURSE.expose : 50) * (this.kind === "detective" ? CALENDAR.expose : 1);
      call.amount = bonus;
      this.bucks += bonus;
      p.stats.bucks += bonus;
      this.event({ kind: "exposed", callId: call.id, playerId: p.id, bonus });
      this.report("exposed", { p: p.name });
      this.advance("expose");
      this.setBoss(this.pick(this.world.boss.exposed));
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

    const wave = this.wave; // when it was said counts, not when the caller answers
    call.thinking = true;
    this.touch();
    this.flush();

    let reply: BrainReply;
    let talk: CallMsg[] | null = null;
    this.syncPair(call);
    const before = call.trust;
    let both: number[] = [];
    const doubting = call.mind.done.what && !call.mind.done.proof;
    try {
      if (call.pair) {
        const { replies, pays } = await this.askPair(call, { scheme, turn: call.turns, history, message: text, intelHit, playerName: p.name });
        both = replies.map((r) => r.delta);
        talk = pays ? [] : this.pairTalk(call, replies);
        const worse = replies[0].delta <= replies[1].delta ? replies[0] : replies[1];
        const why = (r: BrainReply) => r.notes.find((x) => x.startsWith(r.delta >= 0 ? "+" : "−")) ?? r.notes[0]; // the reason that fits the sign
        const sign = (r: BrainReply) => { const s = r.delta >= 0 ? "+" : "−"; return why(r)?.startsWith(s) ?? true ? s : "·"; };
        const names = call.pair.halves.map((h, i) => `${sign(replies[i])} ${h.persona.name}: ${why(replies[i])?.replace(/^[+−·] /, "") ?? (replies[i].delta >= 0 ? this.L("mag das", "likes that") : this.L("mag das nicht", "doesn't like that"))}`);
        reply = { ...worse, reply: "", pays, hangUp: replies.some((r) => r.hangUp), notes: names, landed: replies.flatMap((r) => r.landed ?? []), flopped: replies.flatMap((r) => r.flopped ?? []) };
      } else reply = await this.io.brain.respond({ persona, scheme, trust: call.trust, turn: call.turns, history, message: call.gimmick?.id === "flip" ? undeny(text, this.lang) : text, intelHit, mind: call.mind, playerName: p.name });
    } catch {
      reply = { reply: this.pick(persona.lines.neutral), delta: 0, hangUp: false, pays: false, amount: scheme.amount, notes: [], mood: call.mind.mood };
    }
    call.thinking = false;
    if (call.ended) return; // day ended or player left meanwhile

    let delta = reply.delta;
    const raw0 = reply.delta;
    if (delta < 0) delta = Math.round(delta * (this.owned.includes("cactus") ? RULES.cactusFactor : 1) * (this.perk("spooky") ? CURIO_PERK.spookyFall : 1) * this.hard.bad);
    const extra: string[] = [];
    if (delta < 0 && this.has("coldcall") && !call.stumbled) {
      call.stumbled = true;
      delta *= 2;
      extra.push(this.L("− gestolpert 🧊", "− stumbled 🧊"));
    }
    delta += bonus;
    if (intelHit) {
      if (this.has("nerd")) delta += COURSE.nerd;
      extra.push(this.has("nerd") ? this.L("+ Intel genutzt 🤓", "+ used intel 🤓") : this.L("+ Intel genutzt", "+ used intel"));
    }
    if (tip) {
      delta += this.owned.includes("radio") ? UPGRADES.radioTipBonus : RULES.tipBonus;
      extra.push(`+ ${this.L("Tipp von", "tip from")} ${tip.name}`);
    }
    if (role) {
      role.spoken = true;
      if (role.fit === "good" && reply.delta > 0) {
        delta += HANDOVER.inRole;
        extra.push(`+ ${role.def.emoji} ${this.L("passt zur Rolle", "fits the role")}`);
      }
    }
    if (this.chief?.coffee?.playerId === p.id) {
      delta += CHIEF.coffeeTrust;
      extra.push(this.L("+ Kaffee vom Chef ☕", "+ coffee from the boss ☕"));
    }
    const duo = call.duo;
    if (duo) {
      const { plus, notes } = this.harmonize(call, p.id, p.id === duo.id ? duo.role : otherRole(duo.role), text, scheme);
      delta += plus;
      extra.push(...notes);
      if (duo.id === PAUL) duo.paulAt = this.io.now() + DUO.paulSeconds * 1000;
    }
    const trick = this.finale && persona.big?.trick;
    if (trick && trick.match && new RegExp(trick.match, "iu").test(text)) {
      delta += FINALE.trick;
      extra.push(`+ ${trick.emoji} ${trick.note}`);
    }
    if (this.happening?.id === "lift" && delta < 0) {
      delta = Math.round(delta / 2);
      extra.push(this.L("· sturmfrei: halb so schlimm 🛗", "· the coast is clear: half as bad 🛗"));
    }
    const snack = snackOf(p.snack?.id);
    if (snack && p.snack) {
      if (p.snack.left === SNACK.lasts) call.endsAt += snack.seconds * 1000;
      if (delta < 0 && snack.soft < 1) {
        delta = Math.round(delta * snack.soft);
        extra.push(`· ${snack.note[this.lang]} ${snack.emoji}`);
      }
      if (snack.trust) {
        delta += snack.trust;
        extra.push(`+ ${snack.note[this.lang]} ${snack.emoji}`);
      }
      p.snack = p.snack.left > 1 ? { ...p.snack, left: p.snack.left - 1 } : null;
    }
    if (this.happening?.id === "backwards" || this.happening?.id === "hiccup") {
      delta += EVENTS.trust;
      extra.push(this.happening.id === "hiccup" ? this.L("+ süsser Schluckauf 🤭", "+ cute hiccups 🤭") : this.L("+ trotzdem verstanden 🔁", "+ understood it anyway 🔁"));
    }
    if (this.has("sweet") && reply.landed?.includes("flatter")) {
      delta += COURSE.sweet;
      extra.push(this.L("+ Süssholz 🍯", "+ sweet talk 🍯"));
    }
    if (this.has("sweet") && reply.flopped?.includes("rude")) delta -= COURSE.sweetRude;
    if (this.has("joker") && reply.landed?.includes("joke")) {
      delta += COURSE.joker;
      extra.push(this.L("+ Clown-Diplom 🤡", "+ clown diploma 🤡"));
    } else if (this.has("joker") && reply.flopped?.includes("joke")) {
      delta -= COURSE.joker;
      extra.push(this.L("− kein Clown-Typ 🤡", "− not a clown person 🤡"));
    }
    if (this.has("rush") && !this.finale) {
      const now = this.io.now();
      if (now < this.hotUntil) {
        delta += COURSE.rush;
        extra.push(this.L("+ Siegesrausch 🔥", "+ on a roll 🔥"));
      } else if (now < this.coldUntil) {
        delta -= COURSE.rushDown;
        extra.push(this.L("− Katerstimmung", "− feeling down"));
      }
    }
    this.styles.talk += countWords(spoken);
    if (reply.landed?.includes("flatter") || reply.landed?.includes("polite") || reply.landed?.includes("empathy")) this.styles.polite++;
    if (reply.landed?.includes("joke") && this.petHelp.joke) {
      delta += this.petHelp.joke;
      // the duck, or somebody in the armchair
      const duck = this.pets.find((x) => x.id === "duck");
      extra.push(`+ ${duck?.name ?? shortName(this.world.persona(this.visit?.id ?? "")?.name ?? "Paul")} ${this.L("lacht mit", "is laughing, too")} ${duck ? "🦆" : "😂"}`);
    }
    if (reply.landed?.includes("joke")) {
      this.styles.joke++;
      this.advance("jokes");
      if (this.owned.includes("disco")) {
        delta += FURNITURE.disco;
        extra.push(this.L("+ Discokugel 🪩", "+ disco ball 🪩"));
      }
    }
    if (this.motto && !this.finale) {
      const key = mottoCheck(this.motto, text, { lang: this.lang, caller: persona.name, used: call.mottoUsed, heard: call.messages.filter((m) => m.from === "caller").slice(-2).map((m) => m.text).join(" ") });
      if (key !== null) {
        const { emoji, name, trust } = mottoDef(this.motto.id);
        if (teamMotto(this.motto.id)) {
          const next = mottoNext(this.motto, key, this.lang);
          if (next.full) {
            this.mottoFull++;
            this.bucks += MOTTO_TEAM.prize;
            p.stats.bucks += MOTTO_TEAM.prize;
            const done = { abc: this.L("fünf Buchstaben weiter", "five letters further"), recipe: `${this.motto.extra.split("|")[0]} ${this.L("ist fertig", "is ready")}`, count: this.L("Countdown geschafft, Start! 🚀", "Countdown finished, lift-off! 🚀") }[this.motto.id as "abc"];
            this.systemChat(`${emoji} ${done} +${MOTTO_TEAM.prize} Bro-Bucks`);
            this.event({ kind: "motto", text: `${emoji} ${done}`, prize: MOTTO_TEAM.prize });
          }
          this.motto = next.motto;
        } else if (key) call.mottoUsed.add(key);
        this.mottoHits++;
        p.mottos++;
        delta += trust * (this.has("rhetoric") ? COURSE.rhetoric : 1);
        extra.push(`+ ${name[this.lang]} ${emoji}`);
      } else if (this.has("rhetoric")) delta -= COURSE.rhetoricMiss;
    }
    if (call.note && normalizeTip(text).includes(normalizeTip(call.note).slice(0, 60))) {
      delta += TALENT.note;
      extra.push(this.L("+ Zettel von Paul 📝", "+ Paul's note 📝"));
      call.note = "";
    }
    if (this.contest && now < this.contest.until && saysWord(text, this.contest.word, this.lang) && text.split(/\s+/).length < RADIO.sentence) extra.push(this.L("· das Radio will einen ganzen Satz 📻", "· the radio wants a whole sentence 📻"));
    else if (this.contest && now < this.contest.until && saysWord(text, this.contest.word, this.lang)) {
      const { word, prize } = this.contest;
      this.contest = this.onAir = null;
      this.air.next = now + 4000; // Gudrun can hardly wait to tell
      this.bucks += prize;
      p.stats.bucks += prize;
      extra.push(`+ ${word.word[this.lang]} ${word.emoji}`);
      this.event({ kind: "word", playerId: p.id, word: `${word.emoji} ${word.word[this.lang]}`, prize });
      this.systemChat(`📻 ${this.L("Wort der Stunde", "Word of the hour")}: ${p.name} ${this.L("gewinnt", "wins")} ${prize} Bro-Bucks!`);
      this.report("won", { p: p.name });
    }
    if (this.happening?.inspect && !this.happening.inspect.end && saysFlower(text, this.lang)) {
      delta += INSPECTION.flower;
      extra.push(this.L("+ blumig getarnt 🌷", "+ flowery cover 🌷"));
    }
    if (call.gimmick) {
      const r = gimmickCheck(call.gimmick, text, this.lang);
      delta += r.delta;
      if (r.flip) delta = Math.max(-9, Math.min(6, -delta));
      extra.push(...gimmickNotes(call.gimmick, r, this.lang));
      if (call.gimmick.id === "cat" || call.gimmick.id === "old") call.gimmick.used.push(...r.good);
      if (call.gimmick.id === "riddle" && r.good.length) call.gimmick.used.push(call.gimmick.want);
      if (reply.reply) reply = { ...reply, reply: gimmickReply(call.gimmick, r, reply.reply, delta, this.lang, () => this.io.random()) };
      // what the globe didn't foresee has to be true
      if (call.gimmick.id === "taboo" && r.good.length && doubting && !call.mind.done.proof && !reply.pays) {
        call.mind.done.proof = true;
        call.mind.annoy = 0;
        extra.push(this.L("+ überzeugt: das stand nicht in der Kugel", "+ convinced: it wasn't in the globe"));
        reply = { ...reply, hangUp: false, reply: this.L("*starrt in die Schneekugel* Das … stand da nicht drin. Dann muss es WAHR sein! Und was kostet mich das?", "*stares into the snow globe* That … wasn't in there. So it must be TRUE! And how much is it?") };
      }
      if (call.gimmick.id === "taboo" && reply.reply && !reply.pays && !reply.hangUp) reply = { ...reply, reply: `${reply.reply} ${this.prophesy(call)}` };
    }
    if (this.happening?.id === "coffee") {
      delta += 3;
      extra.push(this.L("+ Kaffee-Rush ☕", "+ coffee rush ☕"));
    }
    const place: string[] = [];
    if (this.at("moon") && !this.finale && delta > 0) {
      delta = Math.round(delta * MOON.gain);
      place.push(this.L("+ schwerelos 🌙", "+ weightless 🌙"));
    }
    if (this.train && !this.finale) {
      const s = this.region();
      if (read(text, persona, scheme).intents.has(s.likes)) {
        delta += TRAIN.taste;
        place.push(`+ ${s.name[this.lang].split(" ").slice(0, 2).join(" ")} ${this.L("mag das", "likes that")} ${s.emoji}`);
      }
      if (cut) place.push(this.L("− im Tunnel verschluckt 🚇", "− swallowed by the tunnel 🚇"));
      else if (tunnel) {
        delta += TRAIN.short;
        place.push(this.L("+ passt durch den Tunnel 🚇", "+ fits through the tunnel 🚇"));
      }
    }
    if (wave) {
      if (delta > 0 || !this.owned.includes("anchor")) delta *= SHIP.factor;
      if (this.owned.includes("parrot")) delta += SHIP.parrot;
      place.push(delta >= 0 ? this.L("+ von der Welle getragen 🌊", "+ carried by the wave 🌊") : this.L("− von der Welle erwischt 🌊", "− hit by the wave 🌊"));
    }
    // the scheme itself has a say, last of all
    if (call.schemeId === "echo") delta = Math.round(delta * TWIST.echo);
    if (call.schemeId === "stairs") delta = Math.max(-TWIST.stairs, delta);
    call.quiet = 0;
    mine.delta = delta;
    mine.notes = [...extra, ...place, ...reply.notes].slice(0, duo || place.length ? 4 : 3);
    const line: BestLine = { name: p.name, caller: persona.name, personaId: persona.id, text: spoken, delta };
    const talkedTo = { id: persona.id, name: shortName(persona.name) };
    this.log.said({ id: p.id, name: p.name }, talkedTo, spoken, delta);
    if (delta > (this.best?.delta ?? 0) && !this.daily) this.best = line;
    if (delta > (this.dayBest?.delta ?? 0)) this.dayBest = line;
    if (call.pair) {
      // everything beyond their own reaction (tips, waves, coffee …) counts for both
      call.pair.halves.forEach((h, i) => (h.trust = clamp(h.trust + both[i] + (delta - raw0), 0, 100)));
      call.trust = call.pair.shown = Math.min(...call.pair.halves.map((h) => h.trust));
      mine.delta = call.trust - before;
      const weak = [...call.pair.halves].sort((a, b) => Number(a.mind.done.proof) - Number(b.mind.done.proof) || a.trust - b.trust)[0];
      call.mind = weak.mind;
    } else call.trust = clamp(call.trust + delta, 0, 100);
    if (this.knows("coffee") && !call.coffee && call.trust < TALENT.low && !reply.hangUp && !persona.baiter) {
      call.coffee = true;
      call.trust += TALENT.coffee;
      this.syncPair(call);
      call.messages.push(this.sys(`☕ ${this.L("Paul pustet Kaffeeduft in den Hörer.", "Paul blows the scent of coffee into the receiver.")} (+${TALENT.coffee})`));
    }
    if (this.has("zen") && !call.breathed && !this.finale && (call.trust <= 0 || reply.hangUp)) {
      call.breathed = true;
      call.trust = Math.max(call.trust, COURSE.zenTrust);
      reply.hangUp = false;
      call.messages.push(this.sys(`🧘 ${persona.name} ${this.L("atmet tief durch und bleibt dran.", "takes a deep breath and stays on the line.")}`));
    }
    if (call.trust >= TASK.trust && !call.loved && !persona.baiter) {
      call.loved = true;
      this.advance("trust");
    }
    const at = this.io.now();
    for (const m of talk ?? []) call.messages.push({ ...m, at, text: this.garbled(m.text) });
    if (reply.reply) call.messages.push({ from: "caller", text: this.garbled(reply.reply), at });

    if (persona.baiter && (call.turns >= persona.baiter.revealAtTurn || call.trust >= persona.baiter.revealAtTrust)) {
      call.messages.push({ from: "caller", text: this.pick(persona.baiter.reveal), at });
      const wants = Math.round(persona.baiter.penalty * (this.owned.includes("dog") ? FURNITURE.dog : 1));
      const penalty = Math.min(this.bucks, wants);
      if (this.owned.includes("dog")) call.messages.push(this.sys(this.L("🐕 Waldemar knurrt! Es wird nur halb so viel geklaut.", "🐕 Waldo growls! Only half as much is stolen.")));
      this.bucks -= penalty;
      p.stats.bucks -= penalty;
      this.event({ kind: "baited", callId: call.id, playerId: p.id, penalty: wants, name: persona.baiter.realName });
      this.report("baited", { p: p.name, c: persona.baiter.realName });
      this.setBoss(this.pick(this.world.boss.baited));
      this.endCall(call, "baited");
    } else if (reply.pays) {
      // the agreed price, adjusted by how much money the caller has
      const doubled = this.happening?.id === "boss";
      this.deals++;
      if (this.deals >= HUNT.deals) this.findPiece(p);
      const lucky = this.owned.includes("pig") && !this.finale && this.deals % FURNITURE.pigEvery === 0;
      const heat = this.finale ? 0 : heatAt(this.eruptsAt, at);
      const wise = call.gimmick?.id === "riddle" && call.gimmick.used.length >= GIMMICK.riddles;
      const factor = (wise ? GIMMICK.riddlePay : 1) * (call.snatched ? RIVAL.pay : 1) * (1 + this.candles * GHOST.pay) * (1 + (doubled ? 1 : 0) + (call.vip ? 1 : 0)) * (call.pair ? PAIR.pay : 1) * (this.owned.includes("goldphone") ? UPGRADES.goldPhone : 1) * (this.perk("shiny") ? CURIO_PERK.shinyPay : 1) * (this.omen?.pay ?? 1) * (this.finale ? 1 : (this.hold?.pay ?? 1)) * this.petHelp.pay * (this.deputy?.pay ?? 1) * (this.finale || this.daily ? 1 : 1 + PROJECT.pay * stagesOf(this.built, "rocket")) * (this.chief && at < this.chief.cheerUntil ? CHIEF.shoutBonus : 1) * (duo ? 1 + duo.harmony * DUO.payEach : 1) * (lucky ? FURNITURE.pigPay : 1) * (1 + heat * VOLCANO.pay) * this.coursePay(call, at);
      const amount = Math.max(10, Math.round((reply.amount * persona.wallet * factor * this.hard.pay) / 10) * 10);
      call.trust = 100;
      call.amount = amount;
      call.messages.push({ from: "caller", text: this.pick(persona.lines.pay), at });
      call.messages.push(this.sys(`💸 ${persona.name} ${this.L("zahlt", "pays")} ${amount} Bro-Bucks!${doubled ? this.L(" (Chef hört mit: doppelt!)", " (Boss is listening: double!)") : ""}${call.vip ? this.L(" (VIP-Bonus!)", " (VIP bonus!)") : ""}`));
      if (call.snatched) call.messages.push(this.sys(`🏁 ${this.L("Der Konkurrenz weggeschnappt", "Snatched from the competition")}: +${Math.round((RIVAL.pay - 1) * 100)} %`));
      if (wise) call.messages.push(this.sys(this.L("🗿 Drei Rätsel gelöst: +30 %", "🗿 Three riddles solved: +30%")));
      if (lucky) call.messages.push(this.sys(this.L("🐷 Oink! Gisela bringt Glück: +50 %", "🐷 Oink! Gisela brings luck: +50%")));
      if (heat > 0.05) call.messages.push(this.sys(`🌋 ${this.L("Hitze-Bonus", "Heat bonus")}: +${Math.round(heat * VOLCANO.pay * 100)} %`));
      this.bucks += amount;
      // the big client pays the whole team, two on the phone share
      const second = duo && this.players.get(duo.id === p.id ? call.playerId : duo.id);
      if (!this.finale) p.stats.bucks += second ? Math.ceil(amount / 2) : amount;
      if (second) second.stats.bucks += Math.floor(amount / 2);
      if (duo) {
        this.duos++;
        if (duo.harmony) call.messages.push(this.sys(`👯 ${this.L("Harmonie", "Harmony")} ${duo.harmony}/${DUO.harmony}: +${Math.round(duo.harmony * DUO.payEach * 100)} %`));
      }
      this.event({ kind: "paid", callId: call.id, playerId: p.id, amount, name: persona.name });
      this.setBoss(this.pick(this.world.boss.paid));
      this.endCall(call, "paid");
      this.soldToday.add(scheme.id);
      this.advance("deals");
      this.advance("combo");
      if (this.has("rush")) this.hotUntil = at + COURSE.rushSeconds * 1000;
      if (at - call.since <= TASK.fast * 1000) this.advance("fast");
      if (isCustom(scheme.id)) this.advance("invent");
      if (second) this.advance("duo");
      this.dealForChief(p);
      const helpers = call.handedBy.filter((id) => id !== p.id);
      for (const id of helpers) if (this.players.has(id)) this.players.get(id)!.stats.handovers++;
      if (helpers.length) this.advance("handover");
      if (this.mission?.def.id === "variety") this.advance("variety", this.soldToday.size - this.mission.progress);
      if (call.vip) this.advance("vip");
      if (amount >= BIG_DEAL) this.advance("bigdeal");
      this.report(call.pair ? "pair" : amount >= BIG_DEAL ? "big" : call.vip ? "vip" : call.turns <= 4 ? "quick" : "paid", { p: p.name, c: shortName(persona.name), t: scheme.goal, n: String(amount) });
      if (!this.finale) this.log.deal({ id: p.id, name: p.name }, talkedTo, amount, call.turns, (at - call.since) / 1000);
      if (!this.air.quota && this.bucks >= this.quota) {
        this.air.quota = true;
        this.report("quota");
      }
      this.offerCurio(call, amount, second ? { [p.id]: Math.ceil(amount / 2), [second.id]: Math.floor(amount / 2) } : { [p.id]: amount });
    } else if (call.trust <= 0 || reply.hangUp) {
      const angry = call.pair ? (call.pair.halves[0].trust <= call.pair.halves[1].trust ? 0 : 1) : -1;
      call.messages.push({ from: "caller", ...(angry >= 0 ? { half: angry } : {}), text: this.pick(angry >= 0 ? call.pair!.halves[angry].persona.lines.hangup : persona.lines.hangup), at });
      this.setBoss(this.pick(this.world.boss.lost));
      this.report("hangup", { p: p.name, c: shortName(persona.name) });
      if (!this.finale) this.log.hangup({ id: p.id, name: p.name }, talkedTo, spoken);
      this.endCall(call, "hangup");
    } else if (call.turns >= persona.patience + (duo ? DUO.patience : 0)) {
      call.messages.push({ from: "caller", text: this.pick(persona.lines.timeout), at });
      this.setBoss(this.pick(this.world.boss.lost));
      this.endCall(call, "timeout");
    } else if (this.finale) {
      this.moodSwing(call);
      this.passPhone(call);
    } else this.askAdvice(call);
    this.paulNote(call);
    this.touch();
    this.flush();
  }

  /** What the training courses change about the price of a deal. */
  private coursePay(call: Call, at: number) {
    if (this.finale) return 1;
    const left = this.dayEndsAt - at;
    const gone = this.shiftSeconds * 1000 - left;
    return (
      (this.has("greedy") ? COURSE.greedyPay : 1) *
      (this.has("zen") ? COURSE.zenPay : 1) *
      (this.has("insurance") ? COURSE.insurancePay : 1) *
      (this.has("speed") && at - call.since <= COURSE.speedSeconds * 1000 ? COURSE.speedPay : 1) *
      (this.has("sprint") ? (left <= COURSE.sprintSeconds * 1000 ? COURSE.sprintPay : gone <= COURSE.sprintSeconds * 1000 ? COURSE.sprintSlow : 1) : 1)
    );
  }

  /** The course with the most votes is taken (a tie is decided by lot); without a vote there is none. */
  private takeCourse() {
    const count = new Map<CourseId, number>();
    for (const [id, c] of this.courseVotes) if (this.players.get(id)?.connected && this.courseOffer.includes(c)) count.set(c, (count.get(c) ?? 0) + 1);
    const most = Math.max(0, ...count.values());
    const winner = most ? this.pick([...count].filter(([, n]) => n === most).map(([c]) => c)) : null;
    if (winner) this.courses.push(winner);
    this.courseOffer = [];
    this.courseVotes.clear();
  }

  private endCall(call: Call, outcome: CallOutcome, quiet = false) {
    call.dark = null;
    // whoever hangs up on Rita pays everything; when time is up, she takes what is left of her anger
    if (call.rita && !call.ended && (outcome === "dropped" || outcome === "timeout" || outcome === "hangup")) {
      const amount = this.refund(outcome === "dropped" ? call.rita.claim : this.ritaTakes(call));
      call.amount = amount;
      call.messages.push(this.sys(`💸 ${this.L("Rita holt sich zurück", "Rita takes back")}: ${amount} Bro-Bucks`));
      this.report("refund", { n: String(amount) });
      this.log.refunded(amount);
      outcome = "refund";
    }
    call.ended = true;
    call.thinking = false;
    call.offer = null;
    call.story = null;
    call.endedAt = this.io.now();
    call.outcome = outcome;
    if (outcome !== "dropped") this.outcomes.push(outcome);
    const noted = this.notes.calls.find((x) => x.id === call.id);
    if (noted) Object.assign(noted, { outcome, amount: call.amount ?? 0, scheme: outcome === "paid" ? (this.world.scheme(call.schemeId ?? "")?.title ?? "") : "" });
    if (outcome === "hangup" || outcome === "timeout") this.styles.grump++;
    if (outcome === "paid" || outcome === "played") this.styles.money++;
    if (outcome === "hangup" || outcome === "timeout") {
      if (this.has("rush")) this.coldUntil = this.io.now() + COURSE.rushSeconds * 1000;
      if (this.has("insurance") && !this.finale) {
        this.bucks += COURSE.insurance;
        call.messages.push(this.sys(`🛟 ${this.L("Die Versicherung zahlt", "The insurance pays")} ${COURSE.insurance} Bro-Bucks.`));
      }
    }
    // "in a row": somebody hung up, so it starts again
    if ((outcome === "hangup" || outcome === "timeout") && this.mission?.def.id === "combo" && !this.mission.done) this.mission.progress = 0;
    this.remember(call, outcome);
    const p = this.players.get(call.playerId);
    for (const p of [this.players.get(call.playerId), this.players.get(call.duo?.id ?? "")]) {
      if (!p) continue;
      if (p.callId === call.id) p.callId = null;
      if (outcome !== "dropped") p.stats.calls++;
      if (outcome === "paid" || outcome === "played") p.stats.wins++;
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
      call.messages.push(this.sys(`👔 ${this.L("Der Chef hat mitgehört", "The boss was listening")}: −${penalty} Bro-Bucks.`));
      this.setBoss(this.L("Das habe ich gehört! Das geht von eurer Quote ab!", "I heard that! That comes off your quota!"));
    }
    this.touch();
  }

  private activeCallOf(p: Player, callId: string) {
    return this.calls.find((c) => c.id === callId && (c.playerId === p.id || c.duo?.id === p.id) && !c.ended);
  }

  /** Schemes the team can use today. */
  private get openSchemes() {
    return [...this.schemes, ...this.world.schemes.filter((s) => s.season && s.season === this.season).map((s) => s.id)];
  }

  /* ---------------- "Ich verbinde Sie weiter" ---------------- */

  /** Free to take a call over: here and not on the phone. */
  /* ---------------- two on one call ---------------- */

  /* ---------------- Complaints Rita ---------------- */

  /* wrong number */
  private misdialled = false;
  private lastPlace = "";
  private wrongNumber(call: Call) {
    this.misdialled = true;
    const place = this.pick(PLACES.filter((x) => x.id !== this.lastPlace));
    this.lastPlace = place.id;
    call.play = { place, on: false, order: this.shuffled(place.wishes.map((_, i) => i)), suggest: [], said: new Set() };
    call.messages.push({ from: "caller", text: this.fillPlace(this.pick(WRONG_SAYS[this.lang].hello), place), at: this.io.now() });
  }
  private fillPlace = (text: string, place: Place) => text.replaceAll("{n}", place.name[this.lang]).replaceAll("{m}", place.with[this.lang]);
  private wishOf = (call: Call) => call.play!.place.wishes[call.play!.order[call.turns % call.play!.order.length]];
  private onPretend(p: Player, callId: string, yes: boolean) {
    const call = this.activeCallOf(p, callId);
    if (!call?.play || call.play.on || call.schemeId) return;
    const now = this.io.now();
    if (!yes) {
      call.messages.push({ from: "caller", text: this.pick(WRONG_SAYS[this.lang].honest), at: now });
      call.play = undefined;
      return this.touch();
    }
    call.play.on = true;
    call.schemeId = this.openSchemes[0]; // nothing is sold; the rest of the game wants to know one
    call.trust = WRONG.start;
    call.endsAt = now + WRONG.seconds * 1000;
    call.mind.mood = this.L("voller Hoffnung 🤞", "full of hope 🤞");
    call.messages.push({ from: "caller", text: this.wishOf(call).ask[this.lang], at: now });
    this.playIdeas(call);
    this.touch();
  }
  /** Three sentences: one that fits, one from the trade but about something else, and one that gives it all away (or says nothing). */
  private playIdeas(call: Call) {
    const { place } = call.play!;
    const now = this.wishOf(call);
    const others = place.wishes.filter((x) => x !== now && !now.words[this.lang].test(x.good[this.lang]));
    const words = WRONG_SAYS[this.lang];
    call.play!.suggest = this.shuffled([now.good[this.lang], ...(others.length ? [this.pick(others).good[this.lang]] : [this.pick(words.vague)]), this.pick(this.io.random() < 0.5 ? words.slips : words.vague)]);
  }
  private playAlong(p: Player, call: Call, text: string) {
    const now = this.io.now();
    const { place, said } = call.play!;
    const words = WRONG_SAYS[this.lang];
    const j = judge(place, this.wishOf(call), text, this.lang);
    const intel = call.intel.find((i) => !i.used && call.persona.intel.find((x) => x.id === i.id)?.keywords.some((k) => text.toLowerCase().includes(k)));
    const rude = read(text, call.persona, this.world.scheme(call.schemeId!)!).intents.has("rude");
    const again = said.has(text.trim().toLowerCase());
    said.add(text.trim().toLowerCase());
    let delta = rude ? WRONG.oops : again ? WRONG.nothing : j.delta;
    const notes = rude
      ? [this.L("− unhöflich", "− rude")]
      : j.oops
        ? [this.L("− aus der Rolle gefallen", "− slipped out of the role")]
        : again
          ? [this.L("− das hatten wir schon", "− we've had that one")]
          : j.role || j.topic
            ? [...(j.role ? [`+ ${this.L("klingt echt", "sounds real")} ${place.emoji}`] : []), j.topic ? this.L("+ geht auf den Wunsch ein", "+ about what they asked") : this.L("· aber das war nicht die Frage", "· but that wasn't the question")]
            : [this.L("− klingt nach niemandem vom Fach", "− doesn't sound like the trade")];
    if (intel) {
      intel.used = true;
      delta += WRONG.intel;
      notes.unshift("+ Intel 🔓");
    }
    call.trust = clamp(call.trust + delta, 0, 100);
    call.turns++;
    call.quiet = 0;
    call.messages.push({ from: "player", playerId: p.id, text, delta, notes, at: now });
    call.mind.mood = call.trust >= 75 ? this.L("begeistert 🤩", "delighted 🤩") : call.trust >= 45 ? this.L("zufrieden 🙂", "content 🙂") : this.L("skeptisch 🤨", "sceptical 🤨");
    if (call.trust <= WRONG.noticed) {
      call.messages.push({ from: "caller", text: this.fillPlace(this.pick(words.noticed), place), at: now });
      this.endCall(call, "hangup");
    } else if (call.turns >= WRONG.wishes) {
      const usual = this.openSchemes.reduce((n, id) => n + (this.world.scheme(id)?.amount ?? 0), 0) / this.openSchemes.length;
      const amount = Math.max(10, Math.round((usual * call.persona.wallet * WRONG.pay * (call.trust / 100) * (this.omen?.pay ?? 1) * (this.hold?.pay ?? 1) * this.hard.pay) / 10) * 10);
      this.bucks += amount;
      p.stats.bucks += amount;
      call.amount = amount;
      call.messages.push({ from: "caller", text: this.pick(words.paid), at: now });
      this.setBoss(this.L(`Wir sind jetzt auch ${place.name.de}?! … Bringt das Geld? DANN SIND WIR ES!`, `We're ${place.name.en} now, too?! … Does it pay? THEN WE ARE!`));
      this.report("played", { p: p.name, c: shortName(call.persona.name), t: place.name[this.lang] });
      this.log.played({ id: p.id, name: p.name }, { id: call.persona.id, name: shortName(call.persona.name) }, place.name[this.lang]);
      this.endCall(call, "played");
    } else {
      const how = this.pick(j.role && j.topic && !rude && !again ? words.good : delta > 0 ? words.meh : words.bad);
      call.messages.push({ from: "caller", text: `${this.fillPlace(how, place)} ${this.wishOf(call).ask[this.lang]}`, at: now });
      this.playIdeas(call);
    }
    this.touch();
  }

  private ritaCalls(call: Call, claim: number) {
    call.schemeId = [...this.known.values()].at(-1)?.sold.at(-1) ?? this.openSchemes[0];
    call.trust = RITA.start;
    call.endsAt = this.io.now() + RITA.seconds * 1000;
    call.rita = { claim, order: this.shuffled(COMPLAINTS.map((_, i) => i)), said: new Set(), suggest: [] };
    call.mind.mood = this.L("fuchsteufelswild 🤬", "absolutely furious 🤬");
    const at = this.io.now();
    call.messages.push({ from: "caller", text: `${call.persona.lines.greet[0]} ${this.grievance(call).text[this.lang]}`, at });
    this.ritaIdeas(call);
  }
  private grievance = (call: Call) => COMPLAINTS[call.rita!.order[call.turns % call.rita!.order.length]];
  /** Three sentences: what she needs, and two that would suit another grievance. */
  private ritaIdeas(call: Call) {
    const needs = this.grievance(call).needs;
    const other = this.shuffled((Object.keys(SOOTHE) as Need[]).filter((n) => !needs.includes(n))).slice(0, 2);
    const line = (n: Need) => {
      const all = SOOTHE[n].map((x) => x[this.lang]);
      return all.find((x) => !call.messages.some((m) => m.text === x)) ?? all[0];
    };
    call.rita!.suggest = this.shuffled([line(this.pick(needs)), ...other.map(line)]);
  }
  /** What she takes with her: the calmer she is, the less. */
  private ritaTakes = (call: Call) => Math.round((call.rita!.claim * (1 - call.trust / 100)) / 10) * 10;
  private refund(amount: number, why = ""): number {
    const real = Math.max(0, Math.min(this.bucks, amount));
    this.bucks -= real;
    if (why) this.systemChat(`😡 ${why}: −${real} Bro-Bucks.`);
    this.touch();
    return real;
  }

  /** The other way round: not convincing, but hearing what somebody needs. */
  private soothe(p: Player, call: Call, text: string) {
    const now = this.io.now();
    const r = call.rita!;
    const words = RITA_SAYS[this.lang];
    const { intents } = read(text, call.persona, this.world.scheme(call.schemeId!)!);
    const needs = this.grievance(call).needs;
    const kind = (Object.keys(SOOTHE) as Need[]).filter((n) => intents.has(n));
    const right = kind.some((n) => needs.includes(n));
    const intel = call.intel.find((i) => !i.used && call.persona.intel.find((x) => x.id === i.id)?.keywords.some((k) => text.toLowerCase().includes(k)));
    const notes: string[] = [];
    let delta = 0;
    if (intents.has("rude")) {
      delta += RITA.rude;
      notes.push(this.L("− unhöflich", "− rude"));
    } else if (intents.has("pressure") && !right) {
      delta += RITA.push;
      notes.push(this.L("− drängeln hilft nicht", "− pushing doesn't help"));
    } else if (right) {
      delta += RITA.right;
      notes.push(this.L("+ genau das hat sie gebraucht 💐", "+ exactly what she needed 💐"));
    } else if (kind.length) {
      const fresh = kind.some((n) => !r.said.has(n));
      delta += fresh ? RITA.nice : RITA.again;
      notes.push(this.L("· nett, aber nicht das, was sie braucht", "· nice, but not what she needs"));
    } else {
      delta += RITA.nothing;
      notes.push(this.L("− geht nicht auf sie ein", "− doesn't respond to her"));
    }
    for (const n of kind) r.said.add(n);
    if (intel) {
      intel.used = true;
      delta += RITA.intel;
      notes.unshift("+ Intel 🔓");
    }
    call.trust = clamp(call.trust + delta, 0, 100);
    call.turns++;
    call.quiet = 0;
    call.messages.push({ from: "player", playerId: p.id, text, delta, notes, at: now });
    const happy = call.trust >= RITA.happy;
    call.mind.mood = happy ? this.L("zufrieden 😌", "content 😌") : call.trust >= 60 ? this.L("beinahe nett 🙂", "almost nice 🙂") : call.trust >= 35 ? this.L("mürrisch 😒", "grumpy 😒") : this.L("fuchsteufelswild 🤬", "absolutely furious 🤬");
    if (happy) {
      const tip = Math.max(20, Math.round((r.claim * RITA.tip) / 10) * 10);
      this.bucks += tip;
      p.stats.bucks += tip;
      call.amount = tip;
      call.trust = 100;
      call.messages.push({ from: "caller", text: this.pick(words.happy), at: now });
      this.setBoss(this.L("RITA ist ZUFRIEDEN?! Rahmt dieses Telefon ein!", "RITA is CONTENT?! Frame this telephone!"));
      this.report("calmed", { p: p.name });
      this.log.calmed({ id: p.id, name: p.name });
      this.endCall(call, "calmed");
    } else if (call.turns >= RITA.turns) {
      call.messages.push({ from: "caller", text: this.pick(words.leaves), at: now });
      this.endCall(call, "timeout");
    } else {
      call.messages.push({ from: "caller", text: `${this.pick(delta >= RITA.right ? words.good : delta < 0 ? words.bad : words.meh)} ${this.grievance(call).text[this.lang]}`, at: now });
      this.ritaIdeas(call);
    }
    this.touch();
  }

  private onDuo(p: Player, callId: string, role: unknown) {
    if (this.phase !== "day" || this.finale) return;
    const call = this.calls.find((c) => c.id === callId && !c.ended);
    if (!call || call.rita || call.play) return;
    if (role === "") {
      if (call.duo && (call.duo.id === p.id || call.playerId === p.id)) this.leaveDuo(call);
      return;
    }
    if (role !== "kind" && role !== "strict") return;
    if (!call.schemeId || call.duo || call.offer || call.role) return;
    // alone: Paul comes along and plays the other role
    const paul = call.playerId === p.id && this.alone;
    if (!paul && (!this.isFree(p) || call.playerId === p.id)) return;
    call.duo = { id: paul ? PAUL : p.id, role: paul ? otherRole(role) : role, last: "", harmony: this.owned.includes("twin") ? FURNITURE.twin : 0, paulAt: 0, said: 0, price: null };
    if (!paul) {
      p.callId = call.id;
      this.hacks.delete(p.id);
    }
    const [first, second] = [this.players.get(call.playerId)?.name ?? "?", paul ? this.world.intern.name : p.name];
    const as = (r: DuoRole) => `${DUO_ROLES[r].emoji} ${DUO_ROLES[r].name[this.lang]}`;
    call.messages.push(this.sys(`👯 ${this.L(`${second} ist mit in der Leitung und spielt ${as(call.duo.role)}, ${first} spielt ${as(otherRole(call.duo.role))}.`, `${second} is on the line, too, and plays ${as(call.duo.role)}, ${first} plays ${as(otherRole(call.duo.role))}.`)}`));
    this.touch();
  }

  private leaveDuo(call: Call) {
    const duo = call.duo;
    if (!duo) return;
    const p = this.players.get(duo.id);
    if (p?.callId === call.id) p.callId = null;
    call.messages.push(this.sys(`👋 ${p?.name ?? this.world.intern.name} ${this.L("ist nicht mehr in der Leitung.", "has left the line.")}`));
    call.duo = null;
    this.touch();
  }

  /** The first one is gone: the second one goes on alone. */
  private takeOver(call: Call, p: Player) {
    const old = this.players.get(call.playerId);
    if (old?.callId === call.id) old.callId = null;
    call.playerId = p.id;
    call.duo = null;
    call.messages.push(this.sys(`📞 ${old?.name ?? this.L("Jemand", "Someone")} ${this.L(`ist weg, ${p.name} macht alleine weiter.`, `is gone, ${p.name} goes on alone.`)}`));
    this.touch();
  }

  /** What a sentence does for the two: taking turns, staying in the role, and not contradicting each other. */
  private harmonize(call: Call, by: string, role: DuoRole, text: string, scheme: Scheme) {
    const duo = call.duo!;
    const { intents, number } = read(text, call.persona, scheme);
    const notes: string[] = [];
    let plus = 0;
    const turn = !!duo.last && duo.last !== by;
    const fits = DUO_TONES[role].some((i) => intents.has(i));
    if (turn) {
      plus += DUO.turn;
      notes.push(this.L("+ im Wechsel 👯", "+ taking turns 👯"));
    }
    if (fits) {
      plus += DUO.role;
      notes.push(`+ ${DUO_ROLES[role].emoji} ${this.L("passt zur Rolle", "fits the role")}`);
    }
    if (number !== null && intents.has("price")) {
      if (duo.price && duo.price.by !== by && duo.price.amount !== number) {
        plus -= DUO.clash;
        duo.harmony = 0;
        notes.unshift(this.L(`− widerspricht sich: ${duo.price.amount} oder ${number}?`, `− you two disagree: ${duo.price.amount} or ${number}?`));
      }
      duo.price = { by, amount: number };
    }
    if (turn && fits) duo.harmony = Math.min(DUO.harmony, duo.harmony + 1);
    duo.last = by;
    return { plus, notes };
  }

  /** Paul butts in after your sentences: a word from him, no answer from the caller. */
  private tickPaul(now: number) {
    for (const call of this.calls) {
      const duo = call.duo;
      if (call.ended || duo?.id !== PAUL) continue;
      if (!this.alone) this.leaveDuo(call);
      if (!call.duo || !duo.paulAt || now < duo.paulAt || call.thinking || this.dead) continue;
      duo.paulAt = 0;
      const oops = this.io.random() < DUO.paulFails;
      const lines = PAUL_LINES[this.lang][oops ? "oops" : duo.role];
      const delta = oops ? -DUO.paulLoss : DUO.turn;
      call.messages.push({
        from: "player",
        playerId: PAUL,
        text: lines[(duo.said++ + Math.floor(this.io.random() * 2)) % lines.length],
        at: now,
        delta,
        notes: [oops ? this.L("− das war Paul", "− that was Paul") : `+ ${DUO_ROLES[duo.role].emoji} ${this.L("passt zur Rolle", "fits the role")}`],
      });
      call.trust = clamp(call.trust + delta, 1, 100);
      call.quiet = 0;
      if (!oops) duo.harmony = Math.min(DUO.harmony, duo.harmony + (duo.last === PAUL ? 0 : 1));
      duo.last = PAUL;
      this.touch();
    }
  }

  /* ---------------- moon, ship and volcano ---------------- */

  /** The station the train has left last: that's where the callers are from. */
  private region(ahead = 0) {
    const t = this.train!;
    return stationOf(t.stations[(t.stops + ahead) % t.stations.length])!;
  }
  private get inTunnel() {
    return !!this.train && !this.finale && this.phase === "day" && trainAt(this.io.now() - this.train.startedAt).part === "tunnel";
  }
  private tickTrain(now: number) {
    const t = this.train;
    if (!t || this.finale) return;
    const { part, stops } = trainAt(now - t.startedAt);
    if (part === t.part && stops === t.stops) return;
    t.part = part;
    t.stops = stops;
    if (part === "stop") {
      const s = this.region();
      this.systemChat(`🚉 ${s.call[this.lang]} ${s.emoji} ${s.taste[this.lang]} (+${TRAIN.taste}).`);
      for (const c of this.calls)
        if (!c.ended && c.schemeId && this.owned.includes("dining")) {
          c.trust = clamp(c.trust + TRAIN.dining, 0, 100);
          c.messages.push(this.sys(`🍲 ${this.L("Suppe aus dem Speisewagen", "Soup from the dining car")} (+${TRAIN.dining})`));
        }
      if (this.queue.length < 2) this.spawnCaller(); // somebody gets on
    }
    this.touch();
  }
  private tickPlace(now: number) {
    this.tickTrain(now);
    if (this.waveAt && now >= this.waveAt + SHIP.wave * 1000) {
      this.waveAt += SHIP.every * 1000;
      this.touch();
    }
    if (this.mission?.def.id === "early" && !this.mission.done && this.bucks >= this.quota && 1 - (this.dayEndsAt - now) / (this.shiftSeconds * 1000) <= TASK.early) this.advance("early");
    if (this.eruptsAt && !this.finale && now >= this.eruptsAt) this.erupt(now);
    if (!this.at("moon") || this.finale || this.dead) return;
    const grace = this.owned.includes("boots") ? MOON.graceBoots : MOON.grace;
    for (const c of this.calls) {
      const talker = this.players.get(c.playerId);
      if (c.ended || c.rita || c.play || !c.schemeId || c.thinking || c.offer || !talker?.connected || this.hacks.get(c.playerId)?.result === null) continue;
      c.quiet++;
      if (c.quiet < grace) continue;
      if (c.quiet === grace) {
        c.messages.push(this.sys(`🌙 ${c.persona.name} ${this.L("hebt langsam ab. Sag etwas!", "is slowly lifting off. Say something!")}`));
        this.touch();
      }
      if ((c.quiet - grace) % MOON.every === 0) {
        c.trust = clamp(c.trust - MOON.loss, 0, 100);
        this.touch();
      }
      if (c.trust <= 0) {
        c.messages.push(this.sys(`🌙 ${c.persona.name} ${this.L("ist davongeschwebt. Man hört noch ein leises «Tschüüüss».", "has floated away. You can still hear a faint “byeee”.")}`));
        this.setBoss(this.pick(this.world.boss.lost));
        this.endCall(c, "hangup");
      }
    }
  }

  /** Too late: the volcano goes off, and every caller gets a fright. */
  private erupt(now: number) {
    const loss = this.owned.includes("icecream") ? VOLCANO.lossIce : VOLCANO.loss;
    this.eruptsAt = now + (1 - VOLCANO.start) * VOLCANO.seconds * 1000;
    const burned = Math.min(this.bucks, Math.round((this.quota * VOLCANO.burn) / 10) * 10);
    this.bucks -= burned;
    this.event({ kind: "erupt", burned });
    this.systemChat(`🌋 ${this.L("AUSBRUCH!", "ERUPTION!")} ${burned ? this.L(`${burned} Bro-Bucks sind verbrannt.`, `${burned} Bro-Bucks went up in smoke.`) : this.L("Überall Asche.", "Ash everywhere.")} ${this.L("Beim nächsten Mal rechtzeitig fächeln!", "Start fanning in time next time!")}`);
    for (const c of this.calls) {
      if (c.ended || !c.schemeId) continue;
      c.trust = clamp(c.trust - loss, 0, 100);
      c.messages.push(this.sys(`🌋 ${this.L("RUMMS!", "BOOM!")} ${c.persona.name} ${this.L("erschrickt", "gets a fright")} (−${loss})`));
      if (c.trust <= 0) {
        this.setBoss(this.pick(this.world.boss.lost));
        this.endCall(c, "hangup");
      }
    }
    this.touch();
  }

  /** Anybody may fan some air, every few seconds. */
  private onCool(p: Player) {
    const now = this.io.now();
    if (this.phase !== "day" || !this.eruptsAt || this.finale || now - p.lastCool < VOLCANO.wait * 1000) return;
    p.lastCool = now;
    this.eruptsAt = Math.min(now + VOLCANO.seconds * 1000, this.eruptsAt + (this.owned.includes("fan") ? VOLCANO.coolFan : VOLCANO.cool) * 1000);
    this.event({ kind: "cool", playerId: p.id });
    this.touch();
  }

  private isFree(p: Player) {
    return p.connected && !p.callId && !this.isChief(p);
  }

  private onTransfer(p: Player, callId: string, roleId: unknown) {
    const call = this.activeCallOf(p, callId);
    if (!call || !call.schemeId || call.thinking || call.role || call.duo || call.rita || call.play || this.finale) return;
    if (roleId === "") {
      if (call.offer) this.endOffer(call, false);
      return;
    }
    const def = this.world.roles.find((r) => r.id === roleId);
    if (!def || call.offer) return;
    const title = def.title.replace("{things}", this.world.scheme(call.schemeId)!.things);
    // alone: put on a voice and play the colleague yourself
    if (this.alone) return this.putThrough(call, p, { def, title });
    if (![...this.players.values()].some((x) => x !== p && this.isFree(x))) return;
    const now = this.io.now();
    call.offer = { def, title, byId: p.id, since: now, endsAt: now + HANDOVER.seconds * 1000 };
    call.messages.push(this.sys(`🎵 ${this.L("Warteschleife… gesucht wird", "Hold music… looking for")}: ${def.emoji} ${title}`));
    this.touch();
  }

  /** Back to the person who had the call; if nobody came, the caller is annoyed. */
  private endOffer(call: Call, missed: boolean) {
    const offer = call.offer!;
    call.offer = null;
    call.endsAt += this.io.now() - offer.since; // time on hold doesn't count
    if (missed) {
      call.trust = clamp(call.trust + HANDOVER.lost, 5, 100);
      call.messages.push(this.sys(`🎵 ${this.L("Niemand hat übernommen", "Nobody took over")} (−${-HANDOVER.lost})`));
    }
    this.touch();
  }

  private onTake(p: Player, callId: string) {
    const call = this.calls.find((c) => c.id === callId && !c.ended && c.offer);
    if (!call || this.phase !== "day" || !this.isFree(p) || call.playerId === p.id) return;
    const { def, title } = call.offer!;
    this.endOffer(call, false);
    const from = this.players.get(call.playerId);
    if (from) from.callId = null;
    call.handedBy.push(call.playerId);
    call.playerId = p.id;
    p.callId = call.id;
    this.hacks.delete(p.id);
    this.putThrough(call, p, { def, title });
  }

  private putThrough(call: Call, p: Player, { def, title }: { def: Role; title: string }) {
    const usual = roleFit(def.id, call.persona.id);
    const fit = usual === "bad" && this.has("mime") ? "ok" : usual;
    call.role = { def, title, fit, playerId: p.id, spoken: false };
    // the new voice introduces itself with its role
    call.mind.playerName = p.name;
    const tube = (this.owned.includes("tube") ? FURNITURE.tube : 0) - (this.has("mime") ? COURSE.mimeHold : 0);
    call.trust = clamp(call.trust + HANDOVER[fit] + tube, 5, 100);
    if (this.owned.includes("tube")) call.messages.push(this.sys(`📮 ${this.L("Schwupp, per Rohrpost", "Whoosh, by pneumatic post")}: +${FURNITURE.tube}`));
    call.messages.push(this.sys(`🔀 ${p.name} ${this.L("übernimmt als", "takes over as")} ${def.emoji} ${title} (${HANDOVER[fit] > 0 ? "+" : "−"}${Math.abs(HANDOVER[fit])})`));
    const lines = TRANSFER_LINES[this.lang === "en" ? "en" : this.voice(call).du ? "du" : "sie"][fit];
    call.messages.push({ from: "caller", text: this.pick(lines).replace("{role}", title), at: this.io.now() });
    this.touch();
  }

  /** The first sentence somebody in a role could say. */
  private roleHello(call: Call): string[] {
    const r = call.role;
    if (!r || r.spoken) return [];
    const hello = (this.voice(call).du && r.def.helloDu) || r.def.hello;
    const text = hello.replace(/\{things\}/g, this.world.scheme(call.schemeId!)!.things).replace("{player}", this.players.get(r.playerId)?.name ?? "");
    return [text];
  }

  /* ---------------- stories ---------------- */

  /** The story this caller could go on with today. */
  private storyOf(personaId: string): Story | undefined {
    if (this.daily) return undefined;
    const open = STORIES.filter((s) => {
      const at = this.stories.get(s.id);
      return (at?.day ?? 0) < this.day && s.steps[at?.step ?? 0]?.who === personaId;
    });
    // one that has begun goes on; which new one begins is different in every game
    return open.find((s) => this.stories.has(s.id)) ?? open[(this.game + this.storyTurn) % Math.max(1, open.length)];
  }
  private storyTurn = 0;

  /** In the middle of the call the caller asks something personal (never twice). */
  private askAdvice(call: Call) {
    if (call.story || call.turns !== 2) return;
    const story = this.storyOf(call.persona.id);
    if (!story) return;
    const at = this.stories.get(story.id);
    const step = story.steps[at?.step ?? 0];
    const ask = (at && at.points > 0 && step.askWell) || step.ask;
    call.story = { id: story.id, flip: this.io.random() < 0.5 };
    call.endsAt += 10_000; // advice doesn't cost time
    call.messages.push({ from: "caller", text: ask[this.lang], story: true, at: this.io.now() });
  }

  private onStory(p: Player, callId: string, choice: unknown) {
    const call = this.activeCallOf(p, callId);
    if (!call?.story || call.thinking || call.offer || (choice !== 0 && choice !== 1)) return;
    const story = storyById(call.story.id)!;
    const at = this.stories.get(story.id) ?? { step: 0, points: 0, day: 0 };
    const picked = story.steps[at.step].choices[choice];
    const now = this.io.now();
    call.messages.push({ from: "player", playerId: p.id, text: picked.text[this.lang], delta: 4, notes: [`+ ${story.emoji} ${this.L("guter Rat", "good advice")}`], story: true, at: now });
    call.messages.push({ from: "caller", text: picked.say[this.lang], story: true, at: now });
    call.trust = clamp(call.trust + 4, 0, 100);
    this.stories.set(story.id, { step: at.step + 1, points: at.points + picked.points, day: this.day });
    if (picked.news) this.news.push([story.id, at.step, choice]);
    call.story = null;
    this.touch();
  }

  /** What became of everyone the team gave advice to. */
  private endings(): Ending["stories"] {
    return STORIES.flatMap((s) => {
      const at = this.stories.get(s.id);
      if (!at) return [];
      // the big ending needs the whole story
      const level = Math.min(endingOf(at.points), at.step >= s.steps.length ? 2 : 1);
      return [{ id: s.id, emoji: s.emoji, title: s.title[this.lang], text: s.endings[level][this.lang], level }];
    });
  }

  /* ---------------- saved games ---------------- */

  private saveGame(): SaveGame {
    const crew = this.order.map((id) => this.players.get(id)!).filter(Boolean);
    return {
      v: 1,
      code: this.code,
      at: this.io.now(),
      lang: this.lang,
      daySeconds: this.daySeconds,
      mole: this.moleMode,
      game: this.game,
      day: this.day,
      wallet: this.wallet,
      owned: this.owned,
      history: this.history.slice(-30),
      known: Object.fromEntries([...this.known].map(([id, k]) => [id, { mood: k.mood, sold: k.sold.slice(-12) }])),
      stories: Object.fromEntries(this.stories),
      news: this.news,
      // a lost finale can be tried again
      weeks: this.ending && !this.ending.won ? this.weeks - 1 : this.weeks,
      branch: this.branch,
      difficulty: this.difficulty,
      courses: this.courses,
      courseOffer: this.courseOffer,
      cabinet: this.cabinet,
      evenings: this.evenings,
      paul: this.talents,
      duel: this.duel,
      logo: this.logo,
      spot: this.spot,
      rita: this.ritaWeek,
      jingle: this.jingle,
      decor: this.decor,
      hunt: this.hunt,
      egg: this.egg?.warm ?? -1,
      eggWeek: this.eggWeek,
      styles: this.styles,
      pets: this.pets,
      project: this.project,
      built: this.built,
      best: this.best,
      totals: [...crew.map((p) => ({ name: p.name, stats: { ...p.total } })), ...[...this.oldTotals].map(([name, stats]) => ({ name, stats }))].slice(0, 16),
    };
  }

  /** Everybody keeps the game in the browser, so anyone can go on with it. */
  private handOutSave(over = false) {
    if (this.daily) return;
    const save = over ? null : this.saveGame();
    for (const p of this.players.values()) if (p.connected) this.io.send(p.id, { t: "save", save });
  }

  private restore(raw: unknown) {
    if (raw === null) {
      if (this.resumed) this.fresh();
      return;
    }
    const s = cleanSave(raw);
    if (!s) return;
    this.setLang(s.lang);
    this.daySeconds = s.daySeconds;
    this.moleMode = s.mole;
    this.game = Math.max(this.game, s.game);
    this.day = s.day;
    this.wallet = s.wallet;
    this.owned = s.owned;
    this.cabinet = s.cabinet;
    this.evenings = s.evenings;
    this.duel = cleanDuel(s.duel);
    this.spot = cleanCut(s.spot);
    if (cleanLogo(s.logo) !== NO_LOGO) this.logo = cleanLogo(s.logo);
    this.talents = s.paul;
    this.ritaWeek = s.rita;
    this.jingle = s.jingle;
    this.decor = cleanDecor(s.decor);
    this.hunt = s.hunt;
    this.egg = s.egg < 0 ? null : { taps: 0, warm: s.egg };
    this.eggWeek = s.eggWeek;
    this.styles = s.styles;
    this.pets = s.pets;
    this.hatched = null;
    this.project = s.project;
    this.built = s.built;
    this.paulOffer = [];
    this.evening = this.tomorrow = this.omen = null;
    this.prices = {};
    this.schemes = [...SCHEMES.filter((x) => !x.shop && !x.season).map((x) => x.id), ...this.owned.flatMap((id) => this.world.item(id)?.scheme ?? [])];
    this.history = s.history;
    this.known = new Map(Object.entries(s.known));
    this.stories = new Map(Object.entries(s.stories));
    this.news = s.news;
    this.weeks = s.weeks;
    this.branch = s.branch;
    this.difficulty = s.difficulty;
    this.courses = s.courses;
    this.courseOffer = s.courseOffer.length ? s.courseOffer : offerCourses(s.courses, () => this.io.random());
    this.courseVotes.clear();
    this.best = s.best;
    this.votes = {};
    this.oldTotals = new Map(s.totals.map((x) => [x.name, x.stats]));
    this.resumed = true;
    this.mode = "shift";
    for (const p of this.players.values()) this.welcomeBack(p);
    this.touch();
  }

  /** A player from the saved game is here again: their numbers count on. */
  private welcomeBack(p: Player) {
    const name = [...this.oldTotals.keys()].find((x) => x.toLowerCase() === p.name.toLowerCase());
    if (name === undefined) return;
    p.total = { ...this.oldTotals.get(name)! };
    this.oldTotals.delete(name);
  }

  /** Everything back to the first day. */
  private fresh() {
    for (const p of this.players.values()) {
      p.stats = emptyStats();
      p.total = emptyStats();
    }
    this.day = this.bucks = this.wallet = 0;
    this.priceFactor = 1;
    this.review = this.ending = this.mission = this.best = null;
    this.history = [];
    this.owned = [];
    this.cabinet = [];
    this.evenings = [];
    this.parcels = [];
    this.rival = null;
    this.duel = noDuel();
    this.visit = null;
    this.visits = [];
    this.studio = this.spot = this.aired = null;
    this.talents = [];
    this.paulOffer = [];
    this.ritaWeek = 0;
    this.project = "";
    this.hunt = null;
    this.egg = this.hatched = null;
    this.eggWeek = 0;
    this.pets = [];
    this.styles = noStyles();
    this.built = {};
    this.evening = this.tomorrow = this.omen = null;
    this.prices = {};
    this.votes = {};
    this.schemes = SCHEMES.filter((x) => !x.shop && !x.season).map((x) => x.id);
    this.known.clear();
    this.stories.clear();
    this.oldTotals.clear();
    this.news = [];
    this.paper = [];
    this.weeks = 0;
    this.courses = [];
    this.courseOffer = [];
    this.courseVotes.clear();
    this.branch = "office";
    this.resumed = false;
    this.bossLine = this.pick(this.world.boss.lobby);
    this.touch();
  }

  /* ---------------- role swap ---------------- */

  private startSwap() {
    this.phase = "swap";
    this.game++;
    this.began();
    this.swap = new SwapGame({
      now: () => this.io.now(),
      random: () => this.io.random(),
      lang: () => this.lang,
      crew: () => this.order.map((id) => this.players.get(id)!).filter(Boolean),
      send: (id, msg) => this.io.send(id, msg),
      touch: () => this.touch(),
    });
    this.touch();
  }

  /** Role swap: the caller's card, for this player only. */
  tellCard(id: string) {
    this.swap?.tellCard(id);
  }

  /** Everyone gets the same shift today; a saved game waits until we're back in the lobby. */
  private startDaily() {
    if (this.resumed) this.parked = this.saveGame();
    this.fresh();
    this.daily = dailyPlan(dateOf(this.io.now()));
    this.schemes = this.daily.schemes;
    this.day = 1;
    this.game++;
    this.began();
    this.startDay();
  }

  private rush: RushGame | null = null;
  private rushDone = false;
  private startRush() {
    this.phase = "rush";
    this.game++;
    this.began();
    this.rushDone = false;
    this.rush = new RushGame({ now: () => this.io.now(), random: () => this.io.random(), lang: this.lang, crew: () => this.order.map((id) => this.players.get(id)!).filter(Boolean), touch: () => this.touch() });
    this.touch();
  }
  private rushOver() {
    const v = this.phase === "rush" && this.rush ? this.rush.view() : null;
    if (!v || v.stage !== "end" || this.rushDone) return;
    this.rushDone = true;
    this.io.stat?.({ e: "rush", score: v.score, hits: v.hits, best: v.best, players: this.connectedCount });
  }
  private escape: EscapeGame | null = null;
  private startEscape() {
    this.phase = "escape";
    this.game++;
    this.began();
    this.escape = new EscapeGame({
      now: () => this.io.now(),
      random: () => this.io.random(),
      crew: () => this.order.map((id) => this.players.get(id)!).filter(Boolean),
      touch: () => this.touch(),
    });
    this.touch();
  }
  private escapeOver(before: string) {
    const v = this.escape!.view();
    if (v.stage === "end" && before !== "end") this.io.stat?.({ e: "escape", won: v.result!.won, seconds: v.result!.seconds, hints: v.hints, players: this.connectedCount });
  }

  private sing: SingGame | null = null;
  /** Best share per song, as long as the room exists. */
  private songBests: Record<string, number> = {};
  private startSing() {
    this.phase = "sing";
    this.game++;
    this.began();
    this.sing = new SingGame({
      now: () => this.io.now(),
      random: () => this.io.random(),
      crew: () => this.order.map((id) => this.players.get(id)!).filter(Boolean),
      touch: () => this.touch(),
      sung: (playerId, i, q, applause) => this.event({ kind: "sing", playerId, i, q, applause }),
    }, this.songBests);
    this.touch();
  }
  private singOver(before: string) {
    const v = this.sing!.view();
    if (v.stage === "end" && before !== "end") this.io.stat?.({ e: "sing", song: v.song, share: v.result!.share, players: this.connectedCount });
  }

  private flight: FlightGame | null = null;
  /** Flights so far (the wings change sides), and the best score in this room. */
  private flights = { n: 0, best: 0 };
  private startFlight() {
    this.phase = "flight";
    this.game++;
    this.began();
    this.flight = new FlightGame({
      now: () => this.io.now(),
      random: () => this.io.random(),
      crew: () => this.order.map((id) => this.players.get(id)!).filter(Boolean),
      touch: () => this.touch(),
      beat: (beat) => this.io.broadcast({ t: "beat", beat }),
      pulse: (on) => this.io.pulse?.(on),
    }, ++this.flights.n, this.flights.best);
    this.touch();
  }
  private flightOver(before: string) {
    const v = this.flight!.view();
    if (v.stage !== "end" || before === "end") return;
    this.flights.best = this.flight!.score;
    this.io.stat?.({ e: "flight", metres: v.result!.metres, letters: v.result!.letters, players: this.connectedCount });
  }
  /** Ten times a second while the pigeon is in the air. */
  pulse() {
    if (this.phase !== "flight" || !this.flight) return this.io.pulse?.(false);
    const before = this.flight.view().stage;
    this.flight.tick();
    this.flightOver(before);
  }

  private gazette: PaperGame | null = null;
  private startPaper() {
    this.gazette = null;
    this.phase = "paper";
    this.game++;
    this.began();
    this.gazette = new PaperGame({
      now: () => this.io.now(),
      random: () => this.io.random(),
      lang: () => this.lang,
      crew: () => this.order.map((id) => this.players.get(id)!).filter(Boolean),
      touch: () => this.touch(),
    });
    this.touch();
  }
  private paperOver(before: string) {
    const v = this.gazette!.view();
    if (v.stage === "end" && before !== "end") this.io.stat?.({ e: "paper", articles: v.articles.length, hearts: v.articles.reduce((n, a) => n + a.words.reduce((k, w) => k + (w?.hearts.length ?? 0), 0), 0), players: this.connectedCount });
  }

  private startPost() {
    this.post = null;
    this.phase = "post";
    this.game++;
    this.began();
    this.post = new PostGame({
      now: () => this.io.now(),
      random: () => this.io.random(),
      lang: () => this.lang,
      crew: () => this.order.map((id) => this.players.get(id)!).filter(Boolean),
      // nobody waits for an answer here, so this caller doesn't have to pretend to think
      brain: new SmartBrain({ random: () => this.io.random() }),
      touch: () => {
        this.touch();
        if (this.post) this.flush();
      },
    });
    this.touch();
  }
  private postOver(before: string) {
    const v = this.post!.view();
    if (v.stage === "end" && before !== "end") this.io.stat?.({ e: "post", stories: v.sheets, paid: v.stories.filter((s) => s.paid).length, players: this.connectedCount });
  }

  private startRepair() {
    this.phase = "repair";
    this.game++;
    this.began();
    this.repair = new RepairGame({
      now: () => this.io.now(),
      random: () => this.io.random(),
      lang: () => this.lang,
      crew: () => this.order.map((id) => this.players.get(id)!).filter(Boolean),
      touch: () => this.touch(),
    });
    this.touch();
  }
  /** The statistics, once per game. */
  private repairOver(before: string) {
    const v = this.repair!.view();
    if (v.stage === "end" && before !== "end") this.io.stat?.({ e: "repair", rounds: v.results.length, won: v.results.filter((r) => r.won).length, players: this.connectedCount });
  }

  private toLobby() {
    if (this.daily) {
      this.daily = null;
      this.fresh();
      if (this.parked) this.restore(this.parked);
      this.parked = null;
    }
    this.phase = "lobby";
    this.swap = null;
    this.repair = null;
    this.post = null;
    this.gazette = null;
    this.flight = null;
    this.sing = null;
    this.escape = null;
    this.rush = null;
    this.io.pulse?.(false);
    for (const p of [...this.players.values()]) if (!p.connected) this.removePlayer(p.id);
    this.ensureHost();
    this.touch();
  }

  /* ---------------- a player is the boss ---------------- */

  private onChief(p: Player, act: ChiefAct, playerId: unknown, raw: unknown) {
    const c = this.chief;
    if (!c || !this.isChief(p) || this.phase !== "day" || !Object.hasOwn(CHIEF.costs, act) || c.energy < CHIEF.costs[act]) return;
    const now = this.io.now();
    const target = typeof playerId === "string" ? this.players.get(playerId) : undefined;
    const worker = target?.connected && target.id !== p.id ? target : undefined;
    const tell = (emoji: string, text: string, to = "crew") => {
      this.event({ kind: "chief", emoji, text, good: true, to });
      this.systemChat(`${emoji} ${text}`);
    };
    switch (act) {
      case "coffee":
        if (!worker || c.coffee) return;
        c.coffee = { playerId: worker.id, endsAt: now + CHIEF.coffeeSeconds * 1000 };
        tell("☕", this.L(`Der Chef bringt ${worker.name} Kaffee: +${CHIEF.coffeeTrust} Vertrauen pro Satz`, `The boss brings ${worker.name} coffee: +${CHIEF.coffeeTrust} trust per sentence`), worker.id);
        break;
      case "shout": {
        const { text, removed } = sanitizeText(raw, 90, this.lang);
        if (removed) this.io.send(p.id, { t: "event", event: { kind: "filtered" } });
        if (!text) return;
        c.cheerUntil = now + CHIEF.shoutSeconds * 1000;
        this.shoutUntil = 0;
        this.setBoss(text);
        this.shoutUntil = now + 12_000;
        tell("📣", `${p.name}: ${text}`);
        break;
      }
      case "order":
        if (!worker || c.order) return;
        c.order = { playerId: worker.id, endsAt: now + CHIEF.orderSeconds * 1000, reward: Math.round((CHIEF.orderReward * teamFactor(this.crewSize)) / 10) * 10 };
        tell("🎯", this.L(`Sonderauftrag für ${worker.name}: ein Deal in ${CHIEF.orderSeconds} Sekunden!`, `Special order for ${worker.name}: a deal within ${CHIEF.orderSeconds} seconds!`), worker.id);
        break;
      case "rush":
        if (this.happening) return;
        this.trigger("rush");
        break;
      case "overtime":
        if (c.overtimes <= 0) return;
        c.overtimes--;
        this.dayEndsAt += CHIEF.overtimeSeconds * 1000;
        tell("⏰", this.L(`Überstunden! ${CHIEF.overtimeSeconds} Sekunden mehr.`, `Overtime! ${CHIEF.overtimeSeconds} more seconds.`));
        break;
    }
    if (c.energy >= CHIEF.maxEnergy) c.nextAt = now + CHIEF.every * 1000;
    c.energy -= CHIEF.costs[act];
    this.touch();
  }

  private tickChief(now: number) {
    const c = this.chief;
    if (!c) return;
    if (this.connectedCount < 2 && this.players.get(this.chiefId)?.connected) {
      // nobody left to boss around: back to the phones
      this.chief = null;
      this.systemChat(this.L("👔 Dein Team ist weg. Chef Bruno übernimmt wieder, und du gehst ans Telefon!", "👔 Your team is gone. Boss Bruno takes over again, and you're back on the phone!"));
      return this.touch();
    }
    if (c.energy < CHIEF.maxEnergy && now >= c.nextAt) {
      c.energy++;
      c.nextAt = now + CHIEF.every * 1000;
      this.touch();
    }
    if (c.coffee && now >= c.coffee.endsAt) {
      c.coffee = null;
      this.touch();
    }
    if (c.order && now >= c.order.endsAt) {
      const name = this.players.get(c.order.playerId)?.name ?? "?";
      this.event({ kind: "chief", emoji: "🎯", text: this.L(`${name} hat den Sonderauftrag nicht geschafft`, `${name} missed the special order`), good: false, to: "all" });
      c.order = null;
      this.touch();
    }
  }

  /** A deal: the shout is used up, and maybe an order is done. */
  private dealForChief(p: Player) {
    const c = this.chief;
    if (!c) return;
    c.cheerUntil = 0;
    if (c.order?.playerId !== p.id) return;
    const { reward } = c.order;
    c.order = null;
    c.done++;
    this.bucks += reward;
    p.stats.bucks += reward;
    this.event({ kind: "chief", emoji: "🎯", text: this.L(`${p.name} hat den Sonderauftrag geschafft! +${reward}`, `${p.name} carried out the special order! +${reward}`), good: true, to: "all" });
  }

  /* ---------------- the mole ---------------- */

  private pickMole(now: number) {
    this.mole = null;
    this.disruptions = [];
    this.meeting = null;
    const crew = this.order.map((id) => this.players.get(id)!).filter((p) => p.connected && !this.isChief(p));
    if (this.moleMode && !this.daily && crew.length >= MOLE.minPlayers) {
      this.mole = { id: this.pick(crew).id, left: MOLE.sabotages + (crew.length >= MOLE.bigTeam ? 1 : 0), readyAt: now + MOLE.first * 1000, pending: null };
      this.systemChat(this.L("🕳️ Vorsicht: Einer von euch ist heute ein Maulwurf!", "🕳️ Watch out: one of you is a mole today!"));
    }
    for (const p of crew) this.tellSecret(p.id, true);
  }

  /** Tells one player (and nobody else) which side they are on. */
  tellSecret(id: string, fresh = false) {
    const m = this.mole;
    const running = m && (this.phase === "day" || this.phase === "meeting");
    const mine = m?.id === id;
    this.io.send(id, { t: "secret", secret: running ? { day: this.day, mole: mine, left: mine ? m.left : 0, readyAt: mine ? m.readyAt : 0, fresh } : null });
  }

  /** Is there anything this disruption could hit? */
  private sabotageTarget(kind: SabotageId): boolean {
    if (kind === "pipes") return this.calls.some((c) => !c.ended && c.schemeId && !c.offer && c.playerId !== this.mole!.id);
    if (kind === "firewall") return [...this.hacks.values()].some((h) => h.result === null && h.playerId !== this.mole!.id);
    return this.queue.length > 0;
  }

  /** Only from the desk: whoever was on the phone at that moment is innocent. */
  private onSabotage(p: Player, kind: SabotageId) {
    const m = this.mole;
    const now = this.io.now();
    if (!m || m.id !== p.id || this.phase !== "day" || p.callId || m.pending || m.left <= 0 || now < m.readyAt) return;
    if (!["pipes", "firewall", "cable"].includes(kind) || !this.sabotageTarget(kind)) return;
    const [min, max] = MOLE.delay;
    m.left--;
    m.readyAt = now + MOLE.cooldown * 1000;
    m.pending = { kind, at: now + (min + this.io.random() * (max - min)) * 1000, suspects: this.order.filter((id) => this.isFree(this.players.get(id)!)) };
    this.tellSecret(p.id);
  }

  private tickMole(now: number) {
    const m = this.mole;
    if (!m?.pending || now < m.pending.at || this.blackout) return;
    const { kind, suspects } = m.pending;
    m.pending = null;
    if (!this.sabotageTarget(kind)) {
      // too late, the target is gone: it doesn't count
      m.left++;
      m.readyAt = now;
      return this.tellSecret(m.id);
    }
    let emoji = "🔌";
    let text = "";
    if (kind === "pipes") {
      const call = this.calls.filter((c) => !c.ended && c.schemeId && !c.offer && c.playerId !== m.id).sort((a, b) => b.trust - a.trust)[0];
      emoji = "🎺";
      call.trust = clamp(call.trust - MOLE.pipesTrust, 5, 100);
      call.messages.push(this.sys(`🎺 ${this.L("Plötzlich läuft Panflöte in der Leitung!", "Suddenly there's pan pipe music on the line!")} (−${MOLE.pipesTrust})`));
      text = `${this.L("Panflöte in der Leitung von", "Pan pipes on the line of")} ${this.players.get(call.playerId)?.name ?? "?"}`;
    } else if (kind === "firewall") {
      emoji = "🧱";
      for (const h of this.hacks.values()) {
        if (h.result !== null || h.playerId === m.id) continue;
        Object.assign(h, newGame(h.kind, () => this.io.random(), this.lang, now));
        h.endsAt = Math.max(now + 3000, h.endsAt - MOLE.firewallSeconds * 1000);
      }
      text = this.L("Die Firewall wurde neu gestartet, alle Hacks beginnen von vorne", "The firewall was restarted, all hacks start over");
    } else {
      const q = [...this.queue].sort((a, b) => Number(b.vip) - Number(a.vip) || a.expiresAt - b.expiresAt)[0];
      this.queue = this.queue.filter((x) => x !== q);
      text = `${this.L("Kabel gezogen! Weg ist", "Someone pulled a cable! Gone is")} ${q.name}`;
    }
    const names = suspects.map((id) => this.players.get(id)?.name).filter((x): x is string => !!x);
    this.disruptions.push({ clock: officeClock(now, this.dayEndsAt, this.shiftSeconds), emoji, text, suspects: names });
    this.event({ kind: "sabotage", emoji, text });
    this.systemChat(`🕳️ ${text}. ${this.L("Nicht am Telefon waren", "Not on the phone")}: ${names.join(", ")}`);
    this.touch();
  }

  /** The shift is over: everybody argues, then votes. */
  private startMeeting() {
    this.phase = "meeting";
    this.mole!.pending = null;
    this.meeting = { endsAt: this.io.now() + MOLE.meetingSeconds * 1000, votes: new Map() };
    this.setBoss(this.L("KRISENSITZUNG! Einer von euch arbeitet für die Scambaiter. WER?!", "CRISIS MEETING! One of you works for the scambaiters. WHO?!"));
    this.touch();
  }

  private onAccuse(p: Player, target: unknown) {
    const m = this.meeting;
    if (!m || this.phase !== "meeting" || typeof target !== "string" || target === p.id || (target !== "" && !this.players.has(target))) return;
    m.votes.set(p.id, target);
    this.touch();
    if ([...this.players.values()].every((x) => !x.connected || m.votes.has(x.id))) this.closeMeeting();
  }

  private closeMeeting() {
    const votes = this.meeting!.votes;
    const count = new Map<string, number>();
    for (const v of votes.values()) if (v) count.set(v, (count.get(v) ?? 0) + 1);
    const ranking = [...count.entries()].sort((a, b) => b[1] - a[1]);
    // a tie accuses nobody
    const accused = ranking.length && ranking[0][1] > (ranking[1]?.[1] ?? 0) ? ranking[0][0] : "";
    const p = this.players.get(this.mole!.id);
    if (!p) {
      this.meeting = this.mole = null;
      return this.judge();
    }
    const caught = accused === p.id;
    const scale = (n: number) => Math.round((n * teamFactor(this.connectedCount)) / 10) * 10;
    const amount = caught ? scale(MOLE.bonus) : -Math.min(this.bucks, scale(MOLE.penalty));
    this.bucks += amount;
    this.meeting = null;
    this.mole = null;
    this.systemChat(caught ? `🔦 ${this.L("Maulwurf enttarnt", "Mole busted")}: ${p.name}!` : `🕳️ ${this.L("Der Maulwurf ist entkommen. Es war", "The mole got away. It was")} ${p.name}!`);
    this.judge({
      playerId: p.id,
      name: p.name,
      color: p.color,
      hair: p.hair,
      hat: p.hat,
      caught,
      amount,
      count: this.disruptions.length,
      votes: [...votes.entries()].map(([by, target]) => ({ by: this.players.get(by)?.name ?? "?", for: target ? (this.players.get(target)?.name ?? "?") : "" })),
    });
    for (const x of this.players.values()) this.tellSecret(x.id);
  }

  /* ---------------- listening in ---------------- */

  /** A colleague who listens in sends a short tip to the person on the phone. */
  private onWhisper(p: Player, callId: string, raw: unknown) {
    if (this.phase !== "day") return;
    const call = this.calls.find((c) => c.id === callId && !c.ended && c.schemeId);
    if (!call || call.playerId === p.id) return;
    const now = this.io.now();
    if (now - p.lastWhisper < RULES.whisperCooldown * 1000) return;
    const { text, removed } = sanitizeText(raw, 120, this.lang);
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
    if (call.persona.baiter || (outcome !== "paid" && outcome !== "hangup" && outcome !== "timeout" && outcome !== "played")) return;
    const k = this.known.get(call.persona.id) ?? { mood: "happy" as Regular, sold: [] };
    k.mood = outcome === "paid" || outcome === "played" ? "happy" : "angry";
    if (outcome === "paid" && call.schemeId) k.sold = [...k.sold.filter((x) => x !== call.schemeId), call.schemeId];
    this.known.set(call.persona.id, k);
  }

  private pickMission() {
    const last = this.mission?.def.id;
    const def = this.daily ? this.world.missions.find((m) => m.id === this.daily!.mission)! : this.pick(this.world.missions.filter((m) => m.fromDay <= this.day && m.id !== last && !(m.team && this.alone)));
    const goal = def.goal + (this.crewSize >= 5 ? def.more : 0);
    this.mission = { def, goal, reward: Math.round(((def.reward + (this.day - 1) * 50) * (this.owned.includes("board") && !this.daily ? FURNITURE.board : 1)) / 10) * 10, progress: 0, done: false };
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
      this.systemChat(`🎯 ${this.L("Tagesaufgabe geschafft!", "Daily task done!")} +${m.reward} Bro-Bucks.`);
      this.setBoss(this.L("Tagesaufgabe erledigt! Ich weine fast. FAST!", "Daily task done! I'm almost crying. ALMOST!"));
    }
    this.touch();
  }

  /* ---------------- office events ---------------- */

  private get blackout() {
    return this.happening?.id === "blackout";
  }
  /** No phone works: no power, or the pigeon has the receivers. */
  private get dead() {
    return this.blackout || this.happening?.id === "pigeon";
  }

  /** The hotline: calls that are going on can go on, but nobody new gets through. */
  private menu: Hotline | null = null;
  private get lineDead() {
    return this.happening?.id === "hotline" && this.happening.menu?.stage !== "human";
  }
  private tickHotline(now: number) {
    const h = this.happening;
    if (!h?.menu || !this.menu?.tick(now)) return;
    this.showMenu(now, "");
  }
  private showMenu(now: number, playerId: string) {
    const h = this.happening!;
    h.menu = { ...this.menu!.view };
    if (h.menu.stage === "human") {
      const reward = HOTLINE.reward * Math.max(1, this.connectedCount);
      this.bucks += reward;
      for (const q of this.queue) q.expiresAt = Math.min(q.expiresAt, now + RULES.queueWait * 1000);
      this.systemChat(this.L(`📞 Die Leitung geht wieder! Entschädigung: +${reward} Bro-Bucks.`, `📞 The line works again! Compensation: +${reward} Bro-Bucks.`));
      this.setBoss(this.L("Ihr habt einen MENSCHEN erreicht?! Ich warte seit 1998!", "You've reached a HUMAN?! I've been on hold since 1998!"));
      const hero = this.players.get(playerId) ?? [...this.players.values()].find((p) => p.connected);
      if (hero) this.report("human", { p: hero.name });
      for (let i = 0; i < HOTLINE.callers && this.queue.length < (this.alone ? RULES.soloQueue : RULES.maxQueue); i++) this.spawnCaller();
      this.nextSpawnAt = now + RULES.spawnEvery * 1000;
      h.endsAt = now + 7000;
    }
    this.touch();
  }

  /** 2–3 events spread over the day; every kind comes once before one repeats. */
  private planHappenings(now: number, seconds: number): { at: number; id: HappeningId }[] {
    if (this.kind === "calm") return [];
    const count = Math.max(1, (seconds >= 300 ? 3 : 2) + this.hard.events) + (this.kind === "chaos" ? CALENDAR.events : 0);
    const plan: { at: number; id: HappeningId }[] = [];
    // with a player as the boss, Bruno isn't in the office
    // and on the very first day nobody has to deal with talking menus or ice
    const away = (id: HappeningId) => (!!this.oldPage && SINCE_3.has(id)) || ((!!this.chief || !!this.standin) && (id === "boss" || id === "lift" || id === "cake")) || (this.day < 2 && !this.daily && EVENTS.later.includes(id));
    for (let i = 0; i < count; i++) {
      if (!this.events.some((id) => !away(id) && !plan.some((x) => x.id === id))) this.events = [...this.events, ...(Object.keys(this.world.happenings) as HappeningId[])];
      const open = this.events.filter((id) => !away(id) && !plan.some((x) => x.id === id));
      const id = this.pick(open);
      this.events.splice(this.events.indexOf(id), 1);
      const slot = (this.kind === "chaos" ? 0.1 : 0.2) + ((this.kind === "chaos" ? 0.8 : 0.6) * (i + this.io.random() * 0.6)) / count;
      plan.push({ at: now + slot * seconds * 1000, id });
    }
    return plan;
  }

  /** Nobody can use the phone for a while: everything waits (or goes on earlier, with a negative number). */
  private pausePhones(ms: number) {
    for (const c of this.calls) if (!c.ended) c.endsAt += ms;
    for (const q of this.queue) { q.expiresAt += ms; if (q.poach) q.poach += ms; }
  }

  /** Somebody catches a banknote, shoos the pigeon or congratulates the boss. */
  private onJoin(p: Player, n: unknown) {
    const h = this.happening;
    const now = this.io.now();
    if (!h || this.phase !== "day" || now >= h.endsAt) return;
    if (h.id === "money" && typeof n === "number" && h.notes!.includes(n)) {
      h.notes = h.notes!.filter((x) => x !== n);
      this.eventBucks(p, h.worth!);
      if (!h.notes.length) h.endsAt = now; // all caught
    } else if (h.id === "ants" && typeof n === "number" && h.notes!.includes(n)) {
      h.notes = h.notes!.filter((x) => x !== n);
      if (!h.notes.length) this.please(now, EVENTS.antTrust, this.L("🐜 Alle Buchstaben sind wieder da", "🐜 All the letters are back"));
    } else if (h.id === "leak" && typeof n === "number" && h.drips!.some((d) => d.id === n)) {
      h.drips = h.drips!.filter((d) => d.id !== n);
      h.water = Math.max(0, h.water! - 1.5);
    } else if (h.id === "frost") {
      // n = whose ice (the number in the list), nothing = my own
      const whom = typeof n === "number" ? this.order[n] : p.id;
      if (!whom || !h.ice![whom]) return;
      h.ice = { ...h.ice, [whom]: Math.max(0, h.ice![whom] - (whom === p.id ? 1 : EVENTS.iceHelp)) };
      if (Object.values(h.ice).every((x) => !x)) {
        this.pausePhones(now - h.endsAt);
        const amount = Math.max(10, Math.round((EVENTS.thaw * this.priceFactor) / 10) * 10);
        this.eventBucks(p, amount);
        h.endsAt = now;
        this.systemChat(`🥶 ${this.L("Alle aufgetaut! Aus dem Eis macht ihr Limonade", "Everybody has thawed! You turn the ice into lemonade")}: +${amount} Bro-Bucks.`);
      }
    } else if (h.id === "cat" && h.taps! > 0) {
      h.taps!--;
      if (h.taps! <= 0) this.please(now, EVENTS.purr, this.L("🐈 Man hört das Schnurren bis in die Leitung", "🐈 The purring can be heard down the line"));
    } else if (h.id === "pigeon") {
      h.taps!--;
      if (h.taps! <= 0) this.pigeonGone(now, true);
    } else if (h.id === "inspection" && typeof n === "number") {
      const i = h.inspect!;
      if (i.said || i.end || i.order[n] === undefined) return;
      this.excuse(now, p.id, n);
    } else if (h.id === "hotline") {
      if (this.menu?.press(p.id, n, now)) this.showMenu(now, p.id);
      return;
    } else if (h.id === "cake" && !h.wished!.includes(p.id)) {
      h.wished = [...h.wished!, p.id];
      this.eventBucks(p, EVENTS.wish);
      this.setBoss(this.pick(this.world.lang === "en" ? ["Oh! For me?! There's something in my eye. Cake, probably!", "THANK YOU! Now back to the phones! After the cake!"] : ["Oh! Für mich?! Ich habe etwas im Auge. Kuchen, vermutlich!", "DANKE! Und jetzt zurück an die Telefone! Nach dem Kuchen!"]));
    } else return;
    this.touch();
  }

  /** The event ends well, and everybody on the phone notices. */
  private please(now: number, trust: number, text: string) {
    this.happening!.endsAt = now + (this.happening!.id === "cat" ? 1600 : 0); // she takes her time to get up
    this.happening!.taps = this.happening!.taps === undefined ? undefined : 0;
    for (const c of this.calls)
      if (!c.ended && c.schemeId) {
        c.trust = clamp(c.trust + trust, 0, 100);
        c.messages.push(this.sys(`${text} (+${trust})`));
      }
    this.systemChat(`${text}!`);
  }
  private iced = (p: Player) => this.happening?.id === "frost" && (this.happening.ice![p.id] ?? 0) > 0 && this.io.now() < this.happening.endsAt;
  /** The roof: new leaks, and the water rises. */
  private tickLeak(now: number) {
    const h = this.happening;
    if (h?.id !== "leak" || now >= h.endsAt) return;
    h.water = Math.min(100, h.water! + h.drips!.length * EVENTS.water);
    const most = EVENTS.leaks + Math.floor(this.connectedCount / 2);
    while (h.drips!.length < most && this.io.random() < 0.75) h.drips = [...h.drips!, { id: ++this.dripId, x: 6 + Math.floor(this.io.random() * 82), y: 12 + Math.floor(this.io.random() * 50) }];
    if (h.water >= 100) {
      const amount = Math.min(this.bucks, Math.round((EVENTS.flood * this.priceFactor) / 10) * 10);
      this.bucks -= amount;
      h.endsAt = now;
      this.systemChat(`🌊 ${this.L("Land unter! Das Trocknen kostet", "Flooded! Drying everything costs")} ${amount} Bro-Bucks.`);
      this.setBoss(this.L("Warum schwimmt mein Schreibtisch AN MIR VORBEI?!", "Why is my desk floating PAST ME?!"));
    }
    this.touch();
  }
  private dripId = 0;
  /** What a caller says while something is wrong with the line. */
  private garbled(text: string): string {
    const h = this.happening;
    if (h?.id === "backwards") return backwards(text);
    if (h?.id !== "ants" || !h.notes!.length || this.io.now() >= h.endsAt) return text;
    // the more ants, the more letters are gone (never more than a good third)
    const share = Math.min(0.36, 0.06 + h.notes!.length * 0.03);
    return text.replace(/\p{L}/gu, (x) => (this.io.random() < share ? "·" : x));
  }
  private catTypes(text: string): string {
    const h = this.happening;
    if (h?.id !== "cat" || h.taps! <= 0 || this.io.now() >= h.endsAt) return text;
    return `${text} ${this.pick(["jjjjjjjj", "öäö#ä", "mmmmmm,m", "asdfghjk", "777777", "ü+ü+ü", "hhhhg", "….…..,"])}`;
  }

  private eventBucks(p: Player, amount: number) {
    this.bucks += amount;
    p.stats.bucks += amount;
    this.eventSum += amount;
  }

  private pigeonGone(now: number, shooed: boolean) {
    const h = this.happening!;
    if (shooed) {
      this.pausePhones(now - h.endsAt); // the rest of the pause isn't needed
      h.endsAt = now;
      for (const c of this.calls)
        if (!c.ended && c.schemeId) {
          c.trust = clamp(c.trust + EVENTS.pigeonTrust, 0, 100);
          c.messages.push(this.sys(`🐦 ${this.L("Gudrun gibt den Hörer zurück. Das Gurren kam gut an!", "Gudrun returns the receiver. The cooing went down well!")} (+${EVENTS.pigeonTrust})`));
        }
      this.systemChat(this.L("🐦 Gudrun gibt auf und fliegt beleidigt ans Fenster.", "🐦 Gudrun gives up and flies back to the window in a huff."));
    }
  }

  /* ---------------- Radio Coo ---------------- */

  private get radioOn() {
    return this.extra("radio") && this.phase === "day" && !this.finale;
  }
  /** Something worth telling on the radio. */
  private report(kind: Moment, data: Record<string, string> = {}) {
    if (this.radioOn) this.radio.note(kind, this.io.now(), data);
  }
  private tickRadio(now: number) {
    if (!this.radioOn) return;
    const a = this.air;
    if (this.contest && now >= this.contest.until) {
      this.contest = null;
      this.touch();
    }
    if (this.onAir && now >= this.onAir.until) {
      this.onAir = null;
      this.touch();
    }
    if (this.calls.some((c) => !c.ended) || !this.queue.length) a.quietSince = now;
    else if (now - a.quietSince > RADIO.quiet * 1000) {
      a.quietSince = now;
      this.report("quiet");
    }
    if (a.half && now >= a.half) {
      a.half = 0;
      if (this.bucks < this.quota * 0.4) this.report("behind");
    }
    if (this.onAir || this.blackout || this.happening?.inspect) return; // no power, or no nerves
    if (a.contests.length && now >= a.contests[0]) {
      a.contests.shift();
      const word = this.radio.word();
      const prize = Math.max(10, Math.round((RADIO.prize * this.priceFactor) / 10) * 10);
      this.contest = { word, prize, until: now + RADIO.contest * 1000 };
      this.air.next = now + RADIO.every * 1000;
      const text = contestText(word, prize, this.lang);
      this.onAir = { text, until: now + RADIO.show * 1000 };
      this.systemChat(`📻 ${text}`);
      this.touch();
    } else if (now >= a.next) {
      a.next = now + RADIO.every * 1000;
      this.onAir = { text: this.radio.next(this.lang, this.branch, [...this.players.values()].filter((x) => x.connected).map((x) => x.name)), until: now + RADIO.show * 1000 };
      this.touch();
    }
  }

  /* the inspection */
  private suspicions: string[] = [];
  private shuffled<X>(xs: X[]): X[] {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.io.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  private nextSuspicion(now: number) {
    const i = this.happening!.inspect!;
    Object.assign(i, { id: this.suspicions[i.n], order: this.shuffled([0, 1, 2]), n: i.n + 1, until: now + INSPECTION.answer * 1000, said: null });
  }
  /** Somebody has an excuse (or nobody, choice -1). The first answer counts. */
  private excuse(now: number, playerId: string, choice: number) {
    const i = this.happening!.inspect!;
    const ok = i.order[choice] === 0;
    const words = INSPECTOR[this.lang];
    if (!ok) i.strikes++;
    i.said = { playerId, choice, ok, line: this.pick(choice < 0 ? words.slow : ok ? words.good : words.bad) };
    i.until = now + INSPECTION.react * 1000;
  }
  private tickInspection(now: number) {
    const h = this.happening;
    const i = h?.inspect;
    if (!h || !i || i.end || now < i.until) return;
    if (!i.said) this.excuse(now, "", -1);
    else if (i.strikes >= INSPECTION.strikes) this.endInspection(now, "busted");
    else if (i.n >= INSPECTION.questions) this.endInspection(now, i.strikes ? "bye" : "perfect");
    else this.nextSuspicion(now);
    this.touch();
  }
  private endInspection(now: number, end: "bye" | "perfect" | "busted") {
    const h = this.happening!;
    const words = INSPECTOR[this.lang];
    h.inspect!.end = end;
    h.endsAt = now + 6000;
    const scale = (n: number) => Math.max(10, Math.round((n * this.priceFactor) / 10) * 10);
    const amount = end === "busted" ? -Math.min(this.bucks, scale(INSPECTION.fine)) : scale(INSPECTION.reward + (end === "perfect" ? INSPECTION.perfect : 0));
    this.bucks += amount;
    if (end !== "busted")
      for (const c of this.calls)
        if (!c.ended && c.schemeId) {
          c.trust = clamp(c.trust + INSPECTION.trust, 0, 100);
          c.messages.push(this.sys(`🌷 ${this.L("Der Anrufer hat alles mitgehört und will jetzt auch Tulpen", "The caller heard everything and wants tulips now, too")} (+${INSPECTION.trust})`));
        }
    this.report(end === "busted" ? "busted" : "inspected");
    this.systemChat(`🕵️ ${words.name}: ${this.L("«", "“")}${words[end]}${this.L("»", "”")} (${amount < 0 ? "−" : "+"}${Math.abs(amount)} Bro-Bucks)`);
    this.setBoss(end === "busted" ? this.L("Ihr habt gesagt, ich sei ein FEUERMELDER?!", "You said I was a SMOKE DETECTOR?!") : this.L("Darf ich jetzt aufhören, ein Zwerg zu sein? … Ich mag die Mütze.", "Can I stop being a gnome now? … I like the hat."));
  }

  /** What's left to say when an event is over. */
  private afterHappening(h: Happening) {
    if (h.id === "money") this.systemChat(this.eventSum ? `🖨️ ${this.L("Ihr habt Scheine gefangen", "You caught banknotes")}: +${this.eventSum} Bro-Bucks` : this.L("🖨️ Der Chef hat alle Scheine eingesammelt.", "🖨️ The boss picked up all the notes."));
    if (h.id === "pigeon" && h.taps! > 0) this.systemChat(this.L("🐦 Gudrun hat genug telefoniert und bringt die Hörer zurück.", "🐦 Gudrun is done with her calls and brings the receivers back."));
    if (h.id === "hotline" && h.menu?.stage !== "human") {
      this.systemChat(this.L("🐦 Gudrun hat auf das Kabel gehackt. Die Leitung geht wieder!", "🐦 Gudrun has pecked at the cable. The line works again!"));
      this.nextSpawnAt = this.io.now() + 1000;
    }
    if (h.id === "leak" && h.water! < 100) {
      const amount = Math.max(10, Math.round((EVENTS.dry * this.priceFactor * (1 - h.water! / 100)) / 10) * 10);
      this.bucks += amount;
      this.systemChat(`☔ ${this.L("Der Regen hört auf. Das Wasser verkauft ihr als Quellwasser", "The rain stops. You sell the water as spring water")}: +${amount} Bro-Bucks.`);
    }
    if (h.id === "ants" && h.notes!.length) this.systemChat(this.L("🐜 Die Ameisen ziehen weiter. Mit einem «Ö» und zwei «N».", "🐜 The ants move on. With a “W” and two “E”s."));
    if (h.id === "frost" && Object.values(h.ice!).some((x) => x > 0)) this.systemChat(this.L("🥶 Jemand hat den Stecker gefunden. Es taut von selber.", "🥶 Somebody has found the plug. It's thawing by itself."));
    if (h.id === "cat" && h.taps! > 0) this.systemChat(this.L("🐈 Die Katze geht. Es war ihr zu wenig Streicheln.", "🐈 The cat leaves. That wasn't nearly enough stroking."));
    if (h.id === "lift") this.setBoss(this.L("Ich bin wieder DA! Was habe ich verpasst?!", "I'm BACK! What did I miss?!"));
    if (h.id === "cake" && !h.wished!.length) this.setBoss(this.L("Niemand? … NIEMAND?! Dann esse ich die Torte allein.", "Nobody? … NOBODY?! Then I'll eat the cake alone."));
  }

  /** Starts an office event now (public for tests). */
  trigger(id: HappeningId) {
    if (this.phase !== "day") return;
    const now = this.io.now();
    const h = this.world.happenings[id];
    const seconds = id === "hotline" ? Math.min(h.seconds, Math.round(this.shiftSeconds * HOTLINE.share)) : id === "blackout" && this.owned.includes("generator") ? UPGRADES.generatorSeconds : id === "blackout" && this.knows("handy") ? Math.ceil(h.seconds / 2) : h.seconds;
    const crew = Math.max(1, this.connectedCount);
    this.eventSum = 0;
    this.happening = {
      id,
      emoji: h.emoji,
      title: h.title,
      text: h.text,
      startedAt: now,
      endsAt: now + seconds * 1000,
      notes: id === "money" ? Array.from({ length: EVENTS.notes + EVENTS.notesPerPlayer * crew }, (_, i) => i) : id === "ants" ? Array.from({ length: EVENTS.ants + EVENTS.antsPerPlayer * crew }, (_, i) => i) : undefined,
      worth: id === "money" ? Math.max(5, Math.round((EVENTS.note * this.priceFactor) / 5) * 5) : undefined,
      drips: id === "leak" ? [] : undefined,
      water: id === "leak" ? 0 : undefined,
      ice: id === "frost" ? Object.fromEntries([...this.players.values()].filter((p) => p.connected).map((p) => [p.id, EVENTS.ice])) : undefined,
      taps: id === "cat" ? EVENTS.strokes + EVENTS.strokesPerPlayer * crew : id === "pigeon" ? (this.knows("handy") ? 2 : EVENTS.pigeon + EVENTS.pigeonPerPlayer * crew) : undefined,
      wished: id === "cake" ? [] : undefined,
    };
    if (id === "hotline") {
      this.menu = new Hotline(this.lang, () => ({ players: this.connectedCount, day: this.daily ? 99 : this.day }), () => this.io.random(), now, seconds < HOTLINE.short ? HOTLINE.shortSteps : HOTLINE.steps);
      this.happening.menu = { ...this.menu.view };
      // whoever is ringing already stays on the line
      for (const q of this.queue) { q.expiresAt += seconds * 1000; if (q.poach) q.poach += seconds * 1000; }
      this.setBoss(this.L("Warum klingelt es nicht?! Ruft jemanden an! IRGENDJEMANDEN!", "Why isn't it ringing?! Call somebody! ANYBODY!"));
    }
    if (id === "inspection") {
      this.suspicions = this.shuffled(SUSPICIONS.map((x) => x.id)).slice(0, INSPECTION.questions);
      this.happening.inspect = { id: "", order: [], n: 0, strikes: 0, until: 0, said: null, end: "" };
      this.nextSuspicion(now);
      this.setBoss(this.L("Das AMT! Alle machen jetzt ein Blumengesicht! Ich bin ein ZWERG!", "The INSPECTOR! Everybody look flowery! I'm a GNOME!"));
    }
    this.notes.events.push(h.title);
    this.systemChat(`${h.emoji} ${h.title} ${h.text}`);
    if (id === "boss") this.setBoss(this.L("Ich höre jetzt mit. Enttäuscht mich nicht!", "I'm listening now. Don't disappoint me!"));
    if (id === "coffee") this.setBoss(this.L("Frischer Kaffee für alle! Jetzt aber Tempo!", "Fresh coffee for everyone! Now pick up the pace!"));
    if (id === "blackout") {
      // everything waits while the lights are out
      const pause = seconds * 1000;
      this.pausePhones(pause);
      for (const hk of this.hacks.values()) {
        if (hk.result !== null) continue;
        hk.endsAt += pause;
        if (hk.hideAt) hk.hideAt += pause;
      }
      this.setBoss(this.L("Wer hat den Stecker gezogen?!", "Who pulled the plug?!"));
    }
    if (id === "pigeon") {
      this.pausePhones(seconds * 1000);
      this.setBoss(this.L("Wo sind die HÖRER?! Und warum gurrt es hier?!", "Where are the RECEIVERS?! And why is something cooing in here?!"));
    }
    if (id === "leak") this.setBoss(this.L("Wer hat das Dach offen gelassen?! Man kann Dächer OFFEN lassen?!", "Who left the roof open?! You can leave roofs OPEN?!"));
    if (id === "ants") this.setBoss(this.L("Wa·um f·hlen hie· Bu·hstaben?!", "Wh· are th·re letters mis·ing?!"));
    if (id === "frost") {
      this.pausePhones(seconds * 1000);
      this.setBoss(this.L("K-k-kein Problem! Ich w-w-wollte schon immer ein P-P-Pinguin sein!", "N-n-no problem! I've always w-w-wanted to be a p-p-penguin!"));
    }
    if (id === "cat") this.setBoss(this.L("Wem gehört die Katze? … Warum schaut sie mich so an? … Sie darf bleiben.", "Whose cat is that? … Why is she looking at me like that? … She can stay."));
    if (id === "money") this.setBoss(this.L("Warum brummt der Drucker so? … Egal. Weitermachen!", "Why is the printer humming like that? … Never mind. Carry on!"));
    if (id === "lift") this.setBoss(this.L("HALLO?! Ich stecke zwischen zwei Stockwerken! HÖRT MICH JEMAND?!", "HELLO?! I'm stuck between two floors! CAN ANYONE HEAR ME?!"));
    if (id === "backwards") this.setBoss(this.L("?!sol tsi saw redeiW", "?!won tahW"));
    if (id === "hiccup") this.setBoss(this.L("Hört auf zu hicksen! Das ist an*hicks*steckend!", "Stop the hiccups! They're con*hic*tagious!"));
    if (id === "cake") this.setBoss(this.L("Ich habe heute Geburtstag. Ich sage es nur. Ganz nebenbei. GEBURTSTAG.", "It's my birthday today. I'm just saying. By the way. BIRTHDAY."));
    if (id === "rush") {
      this.setBoss(this.L("Alle Mann an die Telefone!", "All hands to the phones!"));
      for (let i = 0; i < 3 && this.queue.length < RULES.maxQueue + 2; i++) this.spawnCaller();
      this.nextSpawnAt = now + RULES.spawnEvery * 1000;
    }
    this.touch();
  }

  /* ---------------- the finale ---------------- */

  /** The next shift is the big client's call. */
  private game = 0;
  private get finaleNext() {
    return this.day > 0 && this.day % FINALE.day === 0 && this.day / FINALE.day > this.weeks;
  }

  private get client(): Persona {
    return this.world.persona(this.clientId) ?? this.world.clients[0];
  }
  private pickClient() {
    const all = this.world.clients.map((p) => p.id).filter((id) => !this.oldPage || !SINCE_3.has(id));
    if (this.io.bigClient && all.includes(this.io.bigClient)) return (this.clientId = this.io.bigClient);
    if (!this.clientsLeft.length) this.clientsLeft = all.length > 1 ? all.filter((id) => id !== this.clientId) : all;
    this.clientId = this.pick(this.clientsLeft.filter((id) => all.includes(id)).length ? this.clientsLeft.filter((id) => all.includes(id)) : all);
    this.clientsLeft = this.clientsLeft.filter((id) => id !== this.clientId);
  }

  /** One call for the whole team: the phone goes round, and the client's mood changes. again: the same client once more. */
  private startFinale(again = false) {
    const talker = this.nextTalker(null);
    if (!talker) return;
    const now = this.io.now();
    if (!again || !this.clientId) this.pickClient();
    const persona = this.client;
    const scheme = this.world.scheme(persona.big!.scheme)!;
    const team = this.connectedCount >= 3;
    this.phase = "day";
    this.ending = null;
    this.queue = [];
    this.calls = [];
    this.hacks.clear();
    this.happening = null;
    this.plan = [];
    this.mission = null;
    this.intern = null;
    this.mole = null;
    this.chief = null;
    this.disruptions = [];
    this.bucks = 0;
    for (const p of this.players.values()) {
      p.stats = emptyStats();
      p.callId = null;
    }
    const order = persona.big!.moods.map((m) => m.id);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(this.io.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    // the better the days before, the better your reputation
    const stars = this.history.reduce((n, d) => n + d.stars, 0) / Math.max(1, this.history.length);
    const mind = createMind(this.io.random());
    mind.voiceId = `${persona.id}-${order[0]}`;
    mind.needed = FINALE.moods * (team ? FINALE.perMoodTeam : FINALE.perMood);
    mind.mood = this.moodText(order[0]);
    this.dayEndsAt = now + (team ? FINALE.secondsTeam : FINALE.seconds) * 1000;
    const call: Call = {
      id: `c${++this.seq}`,
      mind,
      persona,
      playerId: talker.id,
      schemeId: scheme.id,
      trust: clamp(Math.round(FINALE.trustBase + stars * FINALE.trustPerStar) + (this.owned.includes("headset") ? RULES.headsetBonus : 0), 5, 95),
      messages: [this.sys(this.L("🌩️ Der Grosskunde ist in der Leitung. Jetzt gilt's!", "🌩️ The big client is on the line. This is it!")), { from: "caller", text: this.pick(persona.lines.greet), at: now }],
      intel: [],
      endsAt: this.dayEndsAt,
      ended: false,
      endedAt: 0,
      turns: 0,
      thinking: false,
      whispers: [],
      vip: false,
      regular: null,
      role: null,
      offer: null,
      handedBy: [],
      story: null,
      duo: null,
      quiet: 0,
      since: now,
      loved: true,
      mottoUsed: new Set(),
      pair: null,
      gimmick: persona.gimmick ? { id: persona.gimmick, want: "", used: [] } : null,
      trade: null,
      stumbled: false,
      breathed: false,
    };
    this.calls.push(call);
    talker.callId = call.id;
    this.finale = { callId: call.id, order, index: 0, turnEndsAt: now + FINALE.turnSeconds * 1000 };
    this.setBoss(persona.big!.boss);
    this.systemChat(this.L("🎬 Das Finale beginnt! Das Telefon wandert nach jedem Satz weiter.", "🎬 The finale begins! The phone moves on after every sentence."));
    this.touch();
  }

  private moodOf(id: string) {
    return this.client.big!.moods.find((m) => m.id === id)!;
  }
  private moodText(id: string) {
    const m = this.moodOf(id);
    return `${m.label} ${m.emoji}`;
  }

  /** Enough proof for this mood: the client changes his mind about everything. */
  private moodSwing(call: Call) {
    const f = this.finale!;
    const mind = call.mind;
    const index = Math.min(f.order.length - 1, Math.floor((mind.proof / (mind.needed ?? 1)) * f.order.length));
    if (mind.done.proof || index <= f.index) return;
    f.index = index;
    const id = f.order[index];
    mind.voiceId = `${call.persona.id}-${id}`;
    mind.flatter = mind.pressure = mind.polite = mind.annoy = 0;
    mind.asked = null;
    call.messages.push(this.sys(`🌩️ ${this.client.big!.swing} ${this.moodText(id)}`));
    call.messages.push({ from: "caller", text: this.pick(this.moodOf(id).enter), at: this.io.now() });
  }

  /** Who is on the phone after this player; people who are hacking are left alone if possible. */
  private nextTalker(after: string | null): Player | null {
    const crew = this.order.map((id) => this.players.get(id)!).filter((p) => p.connected);
    const at = crew.findIndex((p) => p.id === after);
    const line = [...crew.slice(at + 1), ...crew.slice(0, at + 1)];
    return line.find((p) => p.id !== after && this.hacks.get(p.id)?.result !== null) ?? line[0] ?? null;
  }

  private passPhone(call: Call) {
    const f = this.finale!;
    f.turnEndsAt = this.io.now() + FINALE.turnSeconds * 1000;
    const next = this.nextTalker(call.playerId);
    if (next && next.id !== call.playerId) {
      const old = this.players.get(call.playerId);
      if (old) old.callId = null;
      next.callId = call.id;
      call.playerId = next.id;
      this.hacks.delete(next.id);
    }
    this.touch();
  }

  private tickFinale(now: number) {
    const f = this.finale!;
    const call = this.calls.find((c) => c.id === f.callId)!;
    if (call.ended) {
      if (now - call.endedAt >= FINALE.linger * 1000) this.showEnding(call);
      return;
    }
    this.tickHacks(now);
    this.internWorks(now);
    if (call.thinking) return;
    const talker = this.players.get(call.playerId);
    if (now >= call.endsAt) {
      call.messages.push({ from: "caller", text: this.pick(call.persona.lines.timeout), at: now });
      this.endCall(call, "timeout");
    } else if (!talker?.connected && this.connectedCount > 0) {
      this.passPhone(call);
    } else if (now >= f.turnEndsAt) {
      call.trust = clamp(call.trust - FINALE.silencePenalty, 0, 100);
      call.messages.push(this.sys(`🦗 ${this.L("Stille in der Leitung", "Silence on the line")} (−${FINALE.silencePenalty})`));
      if (call.trust <= 0) {
        call.messages.push({ from: "caller", text: this.pick(call.persona.lines.hangup), at: now });
        this.endCall(call, "hangup");
      } else this.passPhone(call);
    }
  }

  private showEnding(call: Call) {
    const won = call.outcome === "paid";
    const rows = this.order.map((id) => this.players.get(id)!).filter(Boolean);
    for (const p of rows) addStats(p);
    this.weeks = Math.max(this.weeks + 1, Math.floor(this.day / FINALE.day));
    this.io.stat?.({ e: "finale", client: call.persona.id, branch: this.branch, week: this.weeks, won, players: this.connectedCount });
    this.finale = null;
    this.calls = [];
    this.hacks.clear();
    if (won) this.wallet += call.amount ?? 0;
    const titles: [keyof PlayerStats, string][] = [
      ["wins", this.L("☎️ Stimme aus Gold", "☎️ Voice of Gold")],
      ["hacks", this.L("💻 Hacker-Hamster des Jahres", "💻 Hacker Hamster of the Year")],
      ["tips", this.L("🤫 Die Stimme im Ohr", "🤫 The Voice in Your Ear")],
      ["handovers", this.L("🔀 Ein Herz für die Warteschleife", "🔀 In Love with the Hold Music")],
      ["bucks", this.L("💰 Wandelnde Registrierkasse", "💰 Walking Cash Register")],
      ["baited", this.L("🐱 Besitzt jetzt 400 Katzen", "🐱 Now Owns 400 Cats")],
      ["hangups", this.L("📴 Kennt jedes Freizeichen", "📴 Knows Every Dial Tone")],
    ];
    const given = new Map<string, string>();
    for (const [k, title] of titles) {
      const best = rows.filter((p) => !given.has(p.id) && p.total[k] > 0).sort((a, b) => b.total[k] - a.total[k])[0];
      if (best && best.total[k] === Math.max(...rows.map((p) => p.total[k]))) given.set(best.id, title);
    }
    this.ending = {
      won,
      branch: this.branch,
      amount: won ? (call.amount ?? 0) : 0,
      line: won ? this.client.big!.won : this.client.big!.lost,
      client: { name: this.client.name, avatar: this.client.avatar },
      days: this.history.slice(-FINALE.day),
      bucks: this.history.reduce((n, d) => n + d.bucks, 0) + (won ? (call.amount ?? 0) : 0),
      deals: rows.reduce((n, p) => n + p.total.wins, 0),
      rows: rows.map((p) => ({ playerId: p.id, name: p.name, color: p.color, hair: p.hair, hat: p.hat, stats: { ...p.total }, title: given.get(p.id) ?? this.L("🧦 Gute Seele des Büros", "🧦 Heart and Soul of the Office") })),
      best: this.best,
      stories: this.endings(),
      recap: this.log.slides(),
    };
    this.phase = "ending";
    this.handOutSave();
    this.touch();
  }

  private afterFinale(what: unknown) {
    if (what === "retry" && !this.ending?.won) {
      this.weeks--;
      this.startFinale(true);
    } else if (what === "endless" || (isBranch(what) && this.ending?.won && what !== this.branch)) {
      if (isBranch(what)) {
        this.branch = what;
        const b = BRANCHES[what];
        this.systemChat(`${b.emoji} ${this.L("Umzug", "Moving")}: ${b.name[this.lang]}! ${b.rule[this.lang]}`);
        this.setBoss(b.rule[this.lang]);
        this.handOutSave();
      }
      this.openShop();
      this.touch();
    } else if (what === "new") {
      this.handOutSave(true);
      for (const p of [...this.players.values()]) if (!p.connected) this.removePlayer(p.id);
      this.phase = "lobby";
      this.fresh();
    }
  }

  private finaleView(): RoomState["finale"] {
    const f = this.finale;
    const call = f && this.calls.find((c) => c.id === f.callId);
    if (!f || !call) return null;
    const { enter: _e, ...mood } = this.moodOf(f.order[f.index]);
    const { emoji, hint } = this.client.big!.trick;
    const next = this.nextTalker(call.playerId);
    return { callId: f.callId, trick: `${emoji} ${hint}`, mood, moodIndex: f.index, moods: f.order.length, turnEndsAt: f.turnEndsAt, nextId: next && next.id !== call.playerId ? next.id : "" };
  }

  /* ---------------- hacking minigame ---------------- */

  private onHack(p: Player, callId: string) {
    // whoever is alone may help the intern during the call; in a team, those who aren't on the phone hack
    const solo = this.alone && !this.finale && p.callId === callId;
    if (this.phase !== "day" || (p.callId && !solo) || this.isChief(p)) return;
    const call = this.calls.find((c) => c.id === callId && !c.ended);
    if (!call || (solo && !call.schemeId) || this.hiddenIntel(call).length === 0) return;
    const cur = this.hacks.get(p.id);
    if (cur && cur.result === null) return;
    const now = this.io.now();
    const secs = RULES.hackSeconds + (this.owned.includes("coffee") ? RULES.hackCoffeeBonus : 0) - (this.has("nerd") ? COURSE.nerdLess : 0) + (this.perk("beast") ? CURIO_PERK.beastSeconds : 0) + (this.omen?.hack ?? 0) + this.petHelp.hack;
    this.hacks.set(p.id, { ...newGame(this.nextGame(p), () => this.io.random(), this.lang, now), callId, playerId: p.id, endsAt: now + secs * 1000, result: null, closeAt: 0 });
    this.touch();
  }

  /** The very first one is always the simple one; then every minigame comes once before one repeats. */
  private nextGame(p: Player): HackKind {
    if (p.total.hacks + p.stats.hacks === 0) return (p.lastGame = "codes");
    if (!p.games.length) {
      const last = p.lastGame;
      p.games = HACK_KINDS.map((k) => ({ k, at: k === last ? 0 : 1 + this.io.random() })).sort((a, b) => a.at - b.at).map((x) => x.k);
    }
    return (p.lastGame = p.games.pop()!);
  }

  private onTap(p: Player, index: unknown) {
    const h = this.hacks.get(p.id);
    if (!h || h.result !== null || typeof index !== "number") return;
    const now = this.io.now();
    if (now >= h.endsAt) return;
    const hit = tapGame(h, index, () => this.io.random(), this.lang, now);
    if (hit === "none") return;
    if (hit === "miss") h.endsAt -= missSeconds(h.kind) * 1000;
    else if (h.progress >= h.steps) {
      const call = this.calls.find((c) => c.id === h.callId && !c.ended);
      const intel = call && this.hiddenIntel(call)[0];
      h.result = intel ? "win" : "fail";
      h.closeAt = now + (p.callId ? 2000 : 4000); // the caller is waiting
      if (call && intel) {
        call.intel.push({ id: intel.id, label: intel.label, by: p.name, used: false });
        this.notes.files.push({ caller: shortName(call.persona.name), label: intel.label });
        h.found = intel.label;
        p.stats.hacks++;
        this.advance("hacks");
        this.wifiGlows(call);
        call.messages.push(this.sys(`🔓 ${p.name} ${this.L("hat etwas gefunden", "found something")}: ${intel.label}`));
        this.event({ kind: "intel", callId: call.id, playerId: p.id, label: intel.label });
        this.report("hack", { p: p.name, c: shortName(call.persona.name) });
        this.log.hacked({ id: p.id, name: p.name });
        this.styles.hack++;
        this.findPiece(p);
      }
    }
    this.touch();
  }

  /* the answering machine */
  private fillTape() {
    if (this.day < TAPE.fromDay || this.daily || this.oldPage || this.io.tape === false || (this.io.tape === undefined && this.io.happenings === false)) return;
    this.tape = lastNight({
      day: this.day,
      lang: this.lang,
      players: this.connectedCount,
      schemes: this.openSchemes,
      boss: this.world.boss.name,
      callers: (scheme) =>
        this.world.personas.filter((p) => {
          const k = this.known.get(p.id);
          return !p.baiter && !p.season && !p.gimmick && !p.pair && !p.complaint && (p.fromDay ?? 1) <= this.day && k?.mood !== "angry" && !k?.sold.includes(scheme) && !this.storyOf(p.id) && affinity(p, scheme) >= 0 && !this.queue.some((q) => q.personaId === p.id);
        }),
      random: () => this.io.random(),
    });
  }
  private onTape(p: Player, what: unknown, id: unknown) {
    const m = this.tape.find((x) => x.id === id);
    if (!m || this.phase !== "day" || this.finale) return;
    const gone = () => {
      this.tape = this.tape.filter((x) => x !== m);
      this.touch();
    };
    const tell = (kind: "trap" | "smart" | "hush" | "busy", amount: number) => this.event({ kind: "tape", playerId: p.id, what: kind, name: m.name, amount });
    if (what === "delete") {
      gone();
      if (m.kind === "trap") {
        this.bucks += TAPE.smart;
        tell("smart", TAPE.smart);
      }
      return;
    }
    if (what !== "call" || p.callId || this.isChief(p) || this.happening?.id === "pigeon" || this.lineDead) return;
    if (m.kind === "trap") {
      const cost = Math.min(TAPE.trap, Math.max(0, this.bucks));
      this.bucks -= cost;
      gone();
      tell("trap", cost);
      this.report("trapped", { p: p.name, t: m.name });
      this.log.trapped({ id: p.id, name: p.name }, m.name);
      return;
    }
    if (m.kind === "bruno") {
      this.bucks += TAPE.hush;
      gone();
      this.setBoss(this.L("Das hat NIEMAND gehört! Hier, nehmt das, und ZURÜCK an die Telefone!", "NOBODY heard that! Here, take this, and BACK to the phones!"));
      return tell("hush", TAPE.hush);
    }
    const persona = this.world.persona(m.personaId);
    if (!persona) return gone();
    // they may have run out of patience and called themselves
    if (this.calls.some((c) => !c.ended && c.persona.id === persona.id) || this.queue.some((q) => q.personaId === persona.id)) return tell("busy", 0);
    gone();
    const now = this.io.now();
    this.queue.push({ id: `c${++this.seq}`, personaId: persona.id, name: persona.name, tagline: persona.tagline, avatar: persona.avatar, expiresAt: now + 60_000, suspect: false, vip: false, pair: false, claim: undefined, since: now - 60_000, regular: this.known.get(persona.id)?.mood ?? null, story: false });
    const call = this.onAnswer(p, `c${this.seq}`, true);
    if (!call) return;
    call.want = m.want;
    call.mind.done.who = true; // they have called Bros Inc. themselves
    // a moment for this one before the next phone rings
    if (this.alone) this.nextSpawnAt = Math.max(this.nextSpawnAt, now + 20_000);
  }
  /** Was that what they talked about on the tape? */
  private checkWant(p: Player, call: Call, schemeId: string) {
    const right = call.want === schemeId;
    if (!call.want || (!right && isCustom(schemeId))) return;
    const by = right ? TAPE.right : -TAPE.wrong;
    call.trust = clamp(call.trust + by, 5, 95);
    call.messages.push(this.sys(right ? this.L(`📼 Genau darum ging es auf dem Band! (+${TAPE.right})`, `📼 That's exactly what the message was about! (+${TAPE.right})`) : this.L(`📼 Auf dem Band ging es um etwas anderes. (−${TAPE.wrong})`, `📼 The message was about something else. (−${TAPE.wrong})`)));
    this.event({ kind: "tape", playerId: p.id, what: right ? "right" : "wrong", name: call.persona.name, amount: by });
  }

  /* the team photo */
  private lastPhoto = 0;
  private lastBomb = "";
  private onPhoto(p: Player) {
    const now = this.io.now();
    if (!["lobby", "review", "shop", "ending"].includes(this.phase) || now - this.lastPhoto < PHOTO.pause * 1000) return;
    this.lastPhoto = now;
    // a perfect picture is rare, and never the same mishap twice in a row
    const bomb = this.pick(BOMBS.filter((b) => b.id !== this.lastBomb)).id;
    this.lastBomb = bomb;
    const guest = this.pick(this.world.personas.filter((x) => !x.baiter && !x.season)).avatar;
    this.event({ kind: "photo", playerId: p.id, bomb, seed: 1 + Math.floor(this.io.random() * 1e6), guest });
  }

  /* gestures: only fun, but not too much of it */
  private offers5 = new Map<string, { to: string; at: number }>();
  private fived = false;
  private tooSoon(p: Player) {
    const now = this.io.now();
    if (now - p.lastFun < 1200) return true;
    p.lastFun = now;
    return false;
  }
  private onEmote(p: Player, id: unknown) {
    const e = EMOTES.find((x) => x.id === id);
    if (e && !this.tooSoon(p)) this.event({ kind: "emote", playerId: p.id, id: e.id });
  }
  /** A hand in the air. If the other one hits back in time, everybody on the phone hears the clap. */
  private onFive(p: Player, to: unknown) {
    const now = this.io.now();
    if (typeof to !== "string" || to === p.id) return;
    const paul = to === PAUL && this.alone;
    if ((!paul && !this.players.get(to)?.connected) || this.tooSoon(p)) return;
    const back = this.offers5.get(to);
    const hit = paul ? this.io.random() >= FIVE.paulMisses : back?.to === p.id && now - back.at < FIVE.seconds * 1000;
    if (!hit) {
      if (!paul) this.offers5.set(p.id, { to, at: now });
      return this.event({ kind: "five", playerId: p.id, to, hit: false, ...(paul ? { missed: true } : {}), bonus: 0 });
    }
    this.offers5.delete(to);
    const calls = this.phase === "day" && !this.fived && !this.finale ? this.calls.filter((c) => !c.ended && c.schemeId && !c.rita && !c.play) : [];
    for (const c of calls) {
      c.trust = clamp(c.trust + FIVE.trust, 0, 100);
      c.messages.push(this.sys(`🙌 ${this.L("Im Hintergrund klatscht es. Der Anrufer findet euch sympathisch", "There's a clap in the background. The caller finds you likeable")} (+${FIVE.trust})`));
    }
    if (calls.length) {
      this.fived = true;
      this.touch();
    }
    this.event({ kind: "five", playerId: p.id, to, hit: true, bonus: calls.length ? FIVE.trust : 0 });
  }

  /** Sounds and pokes: only fun, but not too much of it. */
  private onFun(p: Player, event: { kind: "horn"; id: unknown } | { kind: "poke"; id: unknown }) {
    const now = this.io.now();
    // everybody can keep the egg warm at the same time
    const egg = event.kind === "poke" && event.id === "egg";
    if (now - p.lastFun < (egg ? 1 : FUN.player) * 1000 || (!egg && now - this.lastFun < FUN.room * 1000)) return;
    if (event.kind === "horn") {
      const horn = HORNS.find((x) => x.id === event.id);
      if (!horn) return;
      this.event({ kind: "horn", playerId: p.id, id: horn.id });
      if (++this.air.horns === RADIO.loud) this.report("horns");
    } else {
      if (typeof event.id !== "string" || !(OFFICE_BASICS.includes(event.id) || this.owned.includes(event.id) || (event.id === "cup" && this.duel.cup === "us") || (event.id === "visitor" && this.visit && this.phase === "day") || (event.id === "project" && this.project) || (event.id === "egg" && this.egg) || (/^pet\d$/.test(event.id) && this.pets[Number(event.id[3])]))) return;
      this.advance("pet");
      if (event.id === "egg") this.warmEgg();
      if (event.id === "pigeon" && ++this.air.pokes === RADIO.pokes) this.report("pokes");
      this.event({ kind: "poke", playerId: p.id, id: event.id, line: event.id === "visitor" ? this.chatWithVisitor() : Math.floor(this.io.random() * 1000) });
    }
    p.lastFun = this.lastFun = now;
  }

  /** Plays the hacker for someone who is alone; sometimes it goes wrong. */
  /** A note with a sentence that convinces exactly this caller, as long as proof is what is missing. */
  private paulNote(call: Call) {
    const scheme = call.schemeId ? this.world.scheme(call.schemeId) : undefined;
    if (!this.knows("notes") || !scheme || call.ended || call.offer || call.persona.baiter) return void (call.note = "");
    const proof = viewOf(call.mind, call.persona, scheme).stages.some((x) => x.id === "proof" && x.current);
    if (!proof) return void (call.note = "");
    const tips = call.persona.pair?.tips ?? voiceOf(call.persona.id, this.lang).proofTips;
    const du = voiceOf(call.persona.id, this.lang).du && this.lang === "de" && !call.persona.pair;
    const next = tips.map((x) => (du ? duify(x) : x).replaceAll("{things}", scheme.things)).find((x) => !x.includes("{") && !call.noted?.includes(x));
    call.note = next ?? "";
    if (next) call.noted = [...(call.noted ?? []), next];
  }

  /** Paul on the phone, all by himself: only while you are talking, and never the important callers. */
  private paulCalls(now: number) {
    if (this.paulCall) {
      if (now < this.paulCall.until && this.alone) return;
      const { name, worth, luck, line } = this.paulCall;
      this.paulCall = null;
      this.paulWaits = now;
      if (!this.alone) return this.touch(); // somebody has come back: Paul hangs up quickly
      const lines = PAUL_CALLS[this.lang][luck ? "won" : "lost"];
      const text = lines[line % lines.length].replaceAll("{c}", shortName(name)).replaceAll("{n}", String(worth));
      if (luck) this.bucks += worth;
      this.event({ kind: "paul", text, amount: luck ? worth : 0 });
      this.systemChat(`🧑‍🎓 ${text}`);
      return this.touch();
    }
    const next = this.queue.find((q) => !q.vip && !q.pair && !q.claim);
    if (!this.knows("seller") || this.dead || !next || !this.calls.some((c) => !c.ended && c.schemeId)) return void (this.paulWaits = now);
    if (now - this.paulWaits < TALENT.wait * 1000) return;
    const persona = this.world.persona(next.personaId)!;
    const usual = this.openSchemes.map((id) => this.world.scheme(id)?.amount ?? 150);
    const worth = Math.max(20, Math.round((this.pick(usual) * persona.wallet * TALENT.share * this.hard.pay) / 10) * 10);
    const [min, max] = TALENT.talk;
    this.queue = this.queue.filter((q) => q !== next);
    this.paulCall = { name: next.name, until: now + (min + this.io.random() * (max - min)) * 1000, worth, luck: !persona.baiter && this.io.random() < TALENT.luck, line: Math.floor(this.io.random() * 60) };
    this.touch();
  }

  private internWorks(now: number) {
    this.paulCalls(now);
    if (this.paulCall) {
      this.intern = null; // two ears, but only one receiver
      return;
    }
    const job = this.intern && this.calls.find((c) => c.id === this.intern!.callId && !c.ended);
    if (this.calls.some((c) => !c.ended && c.duo?.id === PAUL)) {
      if (this.intern) this.touch();
      this.intern = null; // he can't do two things at once
      return;
    }
    if (!this.alone || (this.intern && !job)) {
      if (this.intern) this.touch();
      this.intern = null;
      if (!this.alone) return;
    }
    const again = (call: Call) => {
      const [min, max] = RULES.internSeconds;
      const boost = this.owned.includes("coffee") ? RULES.hackCoffeeBonus : 0;
      this.intern = { callId: call.id, doneAt: now + (min + this.io.random() * (max - min) - boost) * 1000 * (this.knows("fast") ? TALENT.fast : 1) };
      this.touch();
    };
    if (!this.intern) {
      const call = this.calls.find((c) => !c.ended && c.schemeId && this.hiddenIntel(c).length > 0);
      if (call) again(call);
      return;
    }
    if (this.blackout) this.intern.doneAt += 1000; // no power, no hacking
    else if ([...this.hacks.values()].some((h) => h.result === null)) this.intern.doneAt += 1000; // Paul watches you doing it
    if (now < this.intern.doneAt) return;
    const call = job!;
    if (!this.owned.includes("radio") && this.io.random() < RULES.internFails) {
      this.systemChat(`🧑‍🎓 ${this.pick(this.world.intern.fails)}`);
      return again(call);
    }
    const intel = this.hiddenIntel(call)[0];
    if (intel) {
      call.intel.push({ id: intel.id, label: intel.label, by: this.world.intern.name, used: false });
      this.findPiece(undefined);
      this.wifiGlows(call);
      this.notes.files.push({ caller: shortName(call.persona.name), label: intel.label });
      call.messages.push(this.sys(`🔓 ${this.world.intern.name} ${this.L("hat etwas gefunden", "found something")}: ${intel.label}`));
      this.event({ kind: "intel", callId: call.id, playerId: call.playerId, label: intel.label, intern: true });
    }
    this.internIdle = Math.floor(this.io.random() * this.world.intern.idle.length);
    this.intern = null;
    this.touch();
    if (this.hiddenIntel(call).length) again(call);
  }

  private hiddenIntel(call: Call) {
    return call.persona.intel.filter((i) => !call.intel.some((f) => f.id === i.id));
  }

  /* ---------------- shop ---------------- */

  private onVote(p: Player, itemId: string) {
    if ((this.phase !== "shop" && this.phase !== "review") || !this.world.item(itemId) || this.owned.includes(itemId)) return;
    const list = (this.votes[itemId] ??= []);
    const i = list.indexOf(p.id);
    if (i >= 0) list.splice(i, 1);
    else list.push(p.id);
    this.touch();
  }

  /** Whoever was happy last time drops by: a seat, a little help, three stories and a present. */
  private invite() {
    this.visit = null;
    if (!this.extra("visitors") || this.daily || this.day < VISIT.fromDay) return;
    const can = VISITORS.filter((x) => this.known.get(x.id)?.mood === "happy" && !this.visits.includes(x.id) && this.world.persona(x.id));
    if (!can.length || (this.visits.length && this.io.random() >= VISIT.chance)) return;
    const who = this.pick(can);
    this.visits = [...this.visits, who.id].slice(-VISIT.rest);
    this.visit = { id: who.id, told: 0, gift: 0 };
    this.systemChat(`🛋️ ${shortName(this.world.persona(who.id)!.name)} ${this.L("ist zu Besuch und", "has dropped by and")} ${who.how[this.lang]}. ${VISIT_PERKS[who.perk].text[this.lang]}!`);
  }
  /** A chat with the visitor: every sentence once, then they leave something. */
  private chatWithVisitor(): number {
    const v = this.visit!;
    if (v.told >= 3) return Math.floor(this.io.random() * 3);
    const line = v.told++;
    if (v.told === 3) {
      v.gift = Math.max(10, Math.round((this.quota * VISIT.gift) / 10) * 10);
      this.bucks += v.gift;
      this.systemChat(`🎁 ${shortName(this.world.persona(v.id)!.name)} ${this.L("lässt ein Geschenk da", "leaves a present")}: +${v.gift} Bro-Bucks!`);
    }
    this.touch();
    return line;
  }
  /** Who likes the commercial trusts the Bros from the start. */
  private fameWith(p: Persona): number {
    if (!this.aired || this.daily || p.baiter || p.complaint) return 0;
    const x = judgeSpot(this.aired);
    return x.fans.includes(p.id) ? x.bonus : x.rest;
  }
  /** A paper ball: only while nobody has to work. */
  private onToss(p: Player, hit: boolean) {
    if (this.phase !== "lobby" && this.phase !== "shop" && this.phase !== "review") return;
    const now = this.io.now();
    if (now - (this.tossAt.get(p.id) ?? 0) < TOSS.pause * 1000) return;
    this.tossAt.set(p.id, now);
    const streak = hit ? this.toss.streak + 1 : 0;
    this.toss = { streak, best: Math.max(this.toss.best, streak), n: this.toss.n + 1, by: p.id, hit };
    this.touch();
  }

  /** The studio opens with the shop. */
  private openStudio() {
    this.studio = null;
    if (this.daily || this.day < SPOT.fromDay) return;
    const offer = spotOffer(() => this.io.random());
    this.studio = { offer, pick: { star: offer.star[0], place: offer.place[0], action: offer.action[0], slogan: offer.slogan[0] }, shot: null };
  }
  private shootSpot() {
    const x = this.studio!;
    const cost = eveningMoney(SPOT.cost, this.priceFactor);
    if (this.wallet < cost) return;
    this.wallet -= cost;
    x.shot = this.spot = { ...x.pick };
    this.event({ kind: "spot", cut: x.shot });
    this.systemChat(`🎬 ${this.L("Unser Spot", "Our commercial")}: ${spotPlot(x.shot, this.lang)}. ${SPOT_GRADES[judgeSpot(x.shot).grade].emoji} ${SPOT_GRADES[judgeSpot(x.shot).grade].name[this.lang]}`);
    this.handOutSave();
  }

  /* ---------------- the competition ---------------- */

  /** They are always about as good as the team has been lately. */
  private startRival(now: number, seconds: number) {
    this.rival = null;
    if (!this.extra("rival") || this.daily || this.day < RIVAL.fromDay) return;
    if (this.day % FINALE.day === 1) this.duel = { ...noDuel(), cup: this.duel.cup };
    const goal = rivalGoal(this.quota, this.history.slice(-2).map((x) => x.bucks), this.io.random());
    const parts = Array.from({ length: RIVAL.deals }, () => 0.6 + this.io.random() * 0.8);
    const sum = parts.reduce((a, b) => a + b, 0);
    this.rival = {
      bucks: 0, ahead: false, saidAt: now,
      deals: parts.map((x, i) => ({ at: now + ((i + 0.35 + this.io.random() * 0.5) / RIVAL.deals) * seconds * 1000, amount: Math.max(10, Math.round((goal * x) / sum / 10) * 10) })),
      tries: RIVAL.poach.map((x) => now + (x + this.io.random() * 0.12) * seconds * 1000),
    };
  }
  private tickRival(now: number) {
    const r = this.rival;
    if (!r) return;
    while (r.deals.length && now >= r.deals[0].at) {
      r.bucks += r.deals.shift()!.amount;
      this.touch();
    }
    // somebody has listened to them for too long
    for (const q of this.queue.filter((x) => x.poach && now >= x.poach)) {
      const amount = Math.max(10, Math.round((this.quota * RIVAL.loot) / 10) * 10);
      this.queue = this.queue.filter((x) => x !== q);
      r.bucks += amount;
      this.event({ kind: "poached", name: shortName(q.name), amount });
      this.systemChat(`🏁 ${RIVAL_NAME[this.lang]} ${this.L("haben", "have got")} ${shortName(q.name)}${this.L(" weggeschnappt", "")}: +${amount} BB ${this.L("für die drüben", "for them")}.`);
      this.touch();
    }
    // they only try it when a Bro could pick up in time
    if (r.tries.length && now >= r.tries[0] && !this.lineDead && !this.queue.some((q) => q.poach) && [...this.players.values()].some((p) => p.connected && !p.callId && !this.isChief(p))) {
      const q = this.queue.find((x) => !x.claim && !x.dark && !this.world.persona(x.personaId)?.baiter && now - x.since >= RIVAL.after * 1000 && x.expiresAt - now > RIVAL.seconds * 1000);
      if (q) {
        r.tries.shift();
        q.poach = now + RIVAL.seconds * 1000;
        this.setBoss(this.L(`${RIVAL_NAME.de} rufen ${shortName(q.name)} an! SCHNELLER ABNEHMEN!`, `${RIVAL_NAME.en} are ringing up ${shortName(q.name)}! PICK UP FASTER!`));
        this.touch();
      }
    }
    const ahead = this.bucks > r.bucks;
    if (ahead !== r.ahead && this.bucks !== r.bucks) {
      r.ahead = ahead;
      if (now - r.saidAt > 15_000) {
        r.saidAt = now;
        this.setBoss(this.pick(LEAD[ahead ? "ahead" : "behind"])[this.lang]);
      }
    }
  }
  /** After the shift: who has won the day, and on the last one, who gets the cup? */
  private raceOver(): RivalResult | undefined {
    const r = this.rival;
    if (!r) return undefined;
    for (const x of r.deals) if (x.at <= this.dayEndsAt) r.bucks += x.amount;
    r.deals = [];
    const won = this.bucks >= r.bucks;
    if (won) this.duel.us++;
    else this.duel.them++;
    const lunch = won ? eveningMoney(RIVAL.lunch, this.priceFactor) : 0;
    this.wallet += lunch;
    let cup: RivalResult["cup"] = "";
    if (this.day % FINALE.day === 0) {
      cup = this.duel.us === this.duel.them ? "tie" : this.duel.us > this.duel.them ? "us" : "them";
      if (cup !== "tie") this.duel.cup = cup;
    }
    return { bucks: r.bucks, won, lunch, duel: { ...this.duel }, cup, fax: Math.floor(this.io.random() * 60) };
  }

  /* ---------------- after work ---------------- */

  /** On some evenings something happens at the office. False: not today. */
  private startEvening(): boolean {
    if (!this.extra("evenings")) return false;
    const weekday = ((this.day - 1) % FINALE.day) + 1;
    if (CALENDAR.days.includes(weekday)) return this.startCalendar();
    if (!EVENING.days.includes(weekday)) return false;
    if (weekday === PARCEL.days[Math.floor((this.day - 1) / FINALE.day) % 2]) return this.startParcel();
    const pool = possibleEvenings({ branch: this.branch, cabinet: this.cabinet, owned: this.owned, wallet: this.wallet, factor: this.priceFactor, seen: this.evenings });
    if (!pool.length) return false;
    const def = this.pick(pool);
    this.evenings = [...this.evenings.filter((x) => x !== def.id), def.id];
    this.phase = "evening";
    this.evening = { def, stage: "vote", endsAt: this.io.now() + (this.connectedCount > 1 ? EVENING.vote : EVENING.solo) * 1000, votes: new Map(), choice: -1, ending: 0, coin: false, curio: "", days: [] };
    this.touch();
    return true;
  }
  /** Nothing special tonight: what kind of day will tomorrow be? */
  private startCalendar(): boolean {
    const days = offerDays({ regulars: [...this.known.values()].filter((k) => k.mood === "happy").length, radio: this.extra("radio"), events: this.io.happenings !== false, last: this.lastDays, met: this.day >= 3 }, () => this.io.random());
    if (days.length < 2) return false;
    this.lastDays = days;
    const tomorrow = this.day + 1;
    const choices = days.map((id) => {
      const k = dayKind(id)!;
      const text = { de: dayName(k, tomorrow, "de"), en: dayName(k, tomorrow, "en") };
      return { label: text, chance: 1, endings: [{ text, effect: { ...k.effect, day: id, ...(k.longer ? { seconds: Math.round(((this.io.daySecondsOverride ?? this.daySeconds) * k.longer) / 5) * 5 } : {}) } }] as [{ text: typeof text; effect: Effect }] };
    });
    this.phase = "evening";
    this.evening = { def: { id: "calendar", emoji: "🗓️", who: "", title: { de: "", en: "" }, text: { de: "", en: "" }, choices }, stage: "vote", endsAt: this.io.now() + (this.connectedCount > 1 ? EVENING.vote : EVENING.solo) * 1000, votes: new Map(), choice: -1, ending: 0, coin: false, curio: "", days };
    this.touch();
    return true;
  }
  /** Somebody has rung the bell and gone: a parcel, and nobody knows what's inside. */
  private startParcel() {
    const parcel = new ParcelGame(() => [...this.players.values()].filter((x) => x.connected).map((x) => x.id), this.parcels, () => this.io.random());
    this.parcels = [...this.parcels, parcel.was].slice(-9);
    this.phase = "evening";
    this.evening = { def: { id: "parcel", emoji: "📦", who: "", title: { de: "", en: "" }, text: { de: "", en: "" }, choices: [] }, stage: "vote", endsAt: this.io.now() + (this.connectedCount > 1 ? PARCEL.time : PARCEL.solo) * 1000, votes: new Map(), choice: -1, ending: 0, coin: false, curio: "", days: [], parcel };
    this.touch();
    return true;
  }
  private onParcel(p: Player, what: unknown, id: unknown) {
    const x = this.phase === "evening" && this.evening?.stage === "vote" ? this.evening.parcel : undefined;
    if (!x || (what !== "test" && what !== "cross" && what !== "pick") || !x[what](p.id, id)) return;
    this.touch();
    if (what === "pick" && x.agreed) this.openParcel();
  }
  private openParcel() {
    const e = this.evening!;
    const { right, coin } = e.parcel!.lift();
    e.coin = coin;
    e.ending = right ? 0 : 1;
    this.settle(e.parcel!.outcome.effect);
    this.io.stat?.({ e: "evening", id: "parcel", choice: 0, ending: e.ending, players: this.connectedCount });
    e.stage = "result";
    e.endsAt = this.io.now() + EVENING.result * 1000;
    this.handOutSave();
    this.touch();
  }
  private voteEvening(p: Player, choice: number) {
    const e = this.evening;
    const c = e?.def.choices[choice];
    if (this.phase !== "evening" || !e || e.stage !== "vote" || !c || choiceCost(c, this.priceFactor) > this.wallet) return;
    if (e.votes.get(p.id) === choice && this.connectedCount > 1) e.votes.delete(p.id);
    else e.votes.set(p.id, choice);
    this.touch();
    if ([...this.players.values()].every((x) => !x.connected || e.votes.has(x.id))) this.decideEvening();
  }
  /** Most votes win; if it's a tie (or everybody is asleep), Gudrun decides. */
  private decideEvening() {
    const e = this.evening!;
    const can = e.def.choices.map((_, i) => i).filter((i) => choiceCost(e.def.choices[i], this.priceFactor) <= this.wallet);
    const count = can.map((i) => [...e.votes].filter(([id, v]) => v === i && this.players.get(id)?.connected).length);
    const best = can.filter((_, k) => count[k] === Math.max(...count));
    e.coin = best.length > 1;
    e.choice = this.pick(best);
    const c = e.def.choices[e.choice];
    e.ending = this.io.random() < c.chance ? 0 : 1;
    const effect = c.endings[e.ending]!.effect;
    this.settle(effect);
    if (e.days.length) {
      // the sheet is torn off, and the day begins
      if (e.coin && this.connectedCount > 1) this.systemChat(this.L("🐦 Gleichstand: Gudrun hat das Kalenderblatt abgerissen.", "🐦 A tie: Gudrun has torn off the calendar sheet."));
      this.io.stat?.({ e: "evening", id: e.days[e.choice], choice: e.choice, ending: 0, players: this.connectedCount });
      return this.afterEvening();
    }
    this.io.stat?.({ e: "evening", id: e.def.id, choice: e.choice, ending: e.ending, players: this.connectedCount });
    e.stage = "result";
    e.endsAt = this.io.now() + EVENING.result * 1000;
    this.handOutSave();
    this.touch();
  }
  /** What the evening brings at once, and what it means for tomorrow. */
  private settle(effect: Effect) {
    const e = this.evening!;
    if (effect.wallet) this.wallet = Math.max(0, this.wallet + eveningMoney(effect.wallet, this.priceFactor));
    if (effect.curio) {
      const free = CURIOS.filter((x) => !this.cabinet.some((y) => y.id === x.id) && !this.world.persona(x.id)?.season);
      if (free.length) {
        e.curio = this.pick(free).id;
        this.cabinet.push({ id: e.curio, worth: 200 });
      }
    }
    if (effect.loses) this.cabinet = this.cabinet.filter((x) => x.id !== effect.loses);
    this.tomorrow = effect;
  }
  private afterEvening() {
    this.day++;
    this.startDay();
  }
  private tickEvening(now: number) {
    if (now < this.evening!.endsAt) return;
    if (this.evening!.stage === "vote") this.evening!.parcel ? this.openParcel() : this.decideEvening();
    else this.afterEvening();
  }

  /* ---------------- the cabinet of curiosities ---------------- */

  private perk(kind: CurioKind) {
    return !this.daily && curioPerks(this.cabinet).includes(kind);
  }

  /** "I'd rather give you my trombone": only what isn't in the cabinet yet, and the first offer comes for sure. */
  private offerCurio(call: Call, amount: number, share: Record<string, number>) {
    const curio = curioOf(call.persona.id);
    if (!curio || this.daily || this.finale || this.day < CURIO.fromDay || this.offers >= (this.kind === "market" ? CALENDAR.offers : CURIO.perShift) || this.cabinet.some((x) => x.id === curio.id)) return;
    if (!(this.offers === 0 && this.deals >= 2) && this.io.random() >= (this.kind === "market" ? 1 : CURIO.chance)) return;
    this.offers++;
    call.trade = { id: curio.id, until: this.io.now() + CURIO.think * 1000, taken: false, share };
    call.messages.push({ from: "caller", text: curio.offer[this.lang], at: this.io.now() });
  }
  private onTrade(p: Player, callId: string) {
    const call = this.calls.find((c) => c.id === callId);
    const trade = call?.trade;
    if (this.phase !== "day" || !call || !trade || trade.taken || trade.share[p.id] === undefined || this.io.now() > trade.until + 1000) return;
    const amount = call.amount ?? 0;
    if (this.bucks < amount) return; // the pigeon was faster
    trade.taken = true;
    this.bucks -= amount;
    for (const [id, part] of Object.entries(trade.share)) {
      const x = this.players.get(id);
      if (x) x.stats.bucks -= part;
    }
    this.cabinet.push({ id: trade.id, worth: amount });
    const curio = curioOf(trade.id)!;
    this.event({ kind: "curio", id: trade.id, playerId: p.id, price: 0 });
    this.report("curio", { p: p.name, t: curio.name[this.lang] });
    this.log.curio(curio.name[this.lang]);
    this.io.stat?.({ e: "curio", id: trade.id, price: 0 });
    this.systemChat(`🏺 ${this.L("Statt Geld in der Vitrine", "In the cabinet instead of money")}: ${curio.emoji} ${curio.name[this.lang]}`);
    if (this.cabinet.filter((x) => curioOf(x.id)!.kind === curio.kind).length === CURIO.set) this.systemChat(`${CURIO_KINDS[curio.kind].emoji} ${CURIO_KINDS[curio.kind].perk[this.lang]}! ${CURIO_KINDS[curio.kind].text[this.lang]}.`);
    this.touch();
  }
  /** The flea market opens with the shop. */
  private openShop() {
    this.phase = "shop";
    this.openStudio();
    this.priceFactor = teamFactor(this.crewSize) * (this.alone && this.talents.includes("saver") ? TALENT.saver : 1);
    for (const x of this.cabinet) this.prices[x.id] ??= Math.max(10, Math.round((x.worth * this.pick(CURIO.moods) * (curioOf(x.id)!.kind === this.wish ? CURIO.wish : 1)) / 10) * 10);
  }
  private onSell(p: Player, id: string) {
    const at = this.cabinet.findIndex((x) => x.id === id);
    const price = this.prices[id];
    if (this.phase !== "shop" || at < 0 || !price) return;
    this.cabinet.splice(at, 1);
    delete this.prices[id];
    this.wallet += price;
    this.event({ kind: "curio", id, playerId: p.id, price });
    this.io.stat?.({ e: "curio", id, price });
    this.systemChat(`🏺 ${this.L("Verkauft", "Sold")}: ${curioOf(id)!.emoji} ${curioOf(id)!.name[this.lang]}, +${price} Bro-Bucks`);
    this.handOutSave();
    this.touch();
  }

  /* the red button */
  private red: { stake: number; at: number; every: number; step: number; line: ButtonView["line"]; tier: number; pressed: ButtonView["pressed"] } | null = null;
  private lastPrank: PrankId | "" = "";
  private placeButton() {
    this.red = null;
    if (!this.extra("button") || this.daily || this.day % FINALE.day !== BUTTON.weekday) return;
    const every = (this.shiftSeconds * 1000) / (BUTTON.steps + 0.5);
    this.red = { stake: Math.max(20, Math.round((this.quota * BUTTON.stake) / 10) * 10), at: this.io.now() + every, every, step: 0, line: LURES[0][0], tier: 0, pressed: null };
    this.systemChat(`🔴 ${this.L(`Bruno stellt einen roten Knopf ins Büro und wettet ${this.red.stake} Bro-Bucks, dass ihr ihn nicht in Ruhe lassen könnt.`, `Bruno puts a red button in the office and bets ${this.red.stake} Bro-Bucks that you can't leave it alone.`)}`);
  }
  private tickButton(now: number) {
    const b = this.red;
    if (!b || b.pressed || this.finale || now < b.at) return;
    b.at = now + b.every;
    b.step++;
    b.tier = Math.min(LURES.length - 1, Math.floor((b.step / BUTTON.steps) * LURES.length));
    b.line = this.pick(LURES[b.tier].filter((x) => x !== b.line));
    this.touch();
  }
  private onPress(p: Player) {
    const b = this.red;
    if (!b || b.pressed || this.phase !== "day" || this.finale) return;
    const prank = this.pick(PRANKS.filter((x) => x.id !== this.lastPrank)).id;
    this.lastPrank = prank;
    b.pressed = { by: p.id, prank };
    const amount = Math.min(b.stake, this.bucks);
    this.bucks -= amount;
    this.event({ kind: "pressed", playerId: p.id, prank, amount });
    this.systemChat(`🔴 ${p.name} ${this.L("hat den roten Knopf gedrückt", "has pressed the red button")}. −${amount} Bro-Bucks.`);
    this.setBoss(this.L("HAHAHA! Ich WUSSTE es! Keine Selbstbeherrschung! Wie ich!", "HAHAHA! I KNEW it! No self-control! Just like me!"));
    this.touch();
  }
  /** The shift is over: did they manage? */
  private settleButton() {
    const b = this.red;
    if (!b || b.pressed) return;
    if (b.step < BUTTON.steps - 3) {
      this.red = null; // closing time after five minutes doesn't count
      return;
    }
    this.bucks += b.stake;
    this.event({ kind: "resisted", amount: b.stake });
    this.systemChat(`🔴 ${this.L(`Niemand hat gedrückt! Bruno zahlt ${b.stake} Bro-Bucks und drückt jetzt selber.`, `Nobody pressed it! Bruno pays ${b.stake} Bro-Bucks and now presses it himself.`)}`);
  }

  /* ghost hour */
  /** How many candles are burning: every caller recognised by their shadow lights one. */
  private candles = 0;
  private get ghostly() {
    return this.kind === "ghost" && !this.finale && !this.daily;
  }
  /** The shadow, one sentence, and three names. */
  private inTheDark(persona: Persona) {
    const others = this.world.personas.filter((x) => !x.pair && !x.season && !x.complaint && !x.big && (x.fromDay ?? 1) <= this.day);
    return { line: this.pick(darkLines(persona)), choices: darkChoices(persona.id, others.map((x) => x.id), () => this.io.random()) };
  }
  private onGuess(p: Player, callId: string, id: unknown) {
    const call = this.activeCallOf(p, callId);
    if (!call?.dark || (id !== "" && !call.dark.choices.includes(id as string))) return;
    const result = id === "" ? "skip" : id === call.persona.id ? "right" : "wrong";
    call.dark = null;
    if (result === "right") this.candles = Math.min(GHOST.candles, this.candles + 1);
    if (result === "wrong") this.candles = Math.max(0, this.candles - 1);
    if (result !== "skip") call.trust = clamp(call.trust + (result === "right" ? GHOST.right : GHOST.wrong), 5, 95);
    const name = call.persona.name;
    call.messages.push(this.sys(result === "right" ? `🕯️ ${this.L(`Erkannt! Es ist ${name}.`, `Recognised! It's ${name}.`)} (+${GHOST.right})` : result === "wrong" ? `💨 ${this.L(`Falsch, es ist ${name}.`, `Wrong, it's ${name}.`)} (−${-GHOST.wrong})` : `🔦 ${this.L(`Es ist ${name}.`, `It's ${name}.`)}`));
    this.event({ kind: "guess", playerId: p.id, result, name, candles: this.candles });
    this.touch();
  }

  /* the snack machine */
  private onSnack(p: Player, id: unknown) {
    const x = snackOf(id);
    if (!x || this.phase !== "day" || this.finale || !this.owned.includes("snacks") || p.snack || (p.eaten ?? 0) >= SNACK.perShift || this.bucks < SNACK.price) return;
    this.bucks -= SNACK.price;
    p.eaten = (p.eaten ?? 0) + 1;
    p.snack = { id: x.id, left: SNACK.lasts };
    this.event({ kind: "snack", playerId: p.id, id: x.id });
    this.touch();
  }
  /** "Your wifi is sleepwalking": every file from their own computer proves it. */
  private wifiGlows(call: Call) {
    if (call.schemeId !== "wifi") return;
    call.trust = clamp(call.trust + TWIST.wifi, 0, 100);
    for (const h of call.pair?.halves ?? []) h.trust = clamp(h.trust + TWIST.wifi, 0, 100);
    call.messages.push(this.sys(`📶 ${this.L("Das WLAN murmelt im Schlaf mit: Alles wahr!", "The wifi mumbles along in its sleep: it's all true!")} (+${TWIST.wifi})`));
  }
  /** How it sounds with something in the mouth. If the result isn't fit to print, nobody has noticed anything. */
  private munch(p: Player, text: string): string {
    const x = snackOf(p.snack?.id);
    if (!x) return text;
    const said = x.say(text, () => this.io.random()).slice(0, 320);
    return sanitizeText(said, 320, this.lang).removed ? text : said;
  }

  /* somebody else is the boss today */
  private standin: Standin | undefined;
  private lastStandins: string[] = [];
  /** For the rules: not when a Bro is the boss, nor for the big client. */
  private get deputy(): Standin | undefined {
    return !this.finale && !this.chief && (this.phase === "day" || this.phase === "review" || this.phase === "shop") ? this.standin : undefined;
  }
  private pickStandin() {
    const on = this.extra("standins");
    this.standin = undefined;
    if (!on || this.daily || this.chiefReady || !standinDay(this.day)) return;
    if (this.lastStandins.length >= STANDINS.length - 1) this.lastStandins = this.lastStandins.slice(-1);
    // Paul can't be two people at once
    this.standin = this.pick(STANDINS.filter((x) => !this.lastStandins.includes(x.id) && !(x.id === "paul" && this.alone)));
    this.lastStandins.push(this.standin.id);
  }
  private tellStandin() {
    const x = this.standin;
    if (!x) return;
    this.systemChat(`${x.emoji} ${x.away[this.lang]} ${x.rule[this.lang]}`);
    this.bossLine = x.hello[this.lang];
    this.bossAt = this.io.now();
  }
  private says = (line: string) => (this.deputy ? sayLike(this.deputy.id, line, this.lang, this.io.now() / 1000 + line.length) : line);

  /* the treasure map */
  private hunt: Hunt | null = null;
  private dug = false;
  private pieceToday = false;
  private newHunt() {
    this.dug = this.pieceToday = false;
    if (this.daily || this.day < HUNT.fromDay || (this.hunt && !(this.hunt.won && this.hunt.week < this.week))) return;
    this.hunt = { ...bury(() => this.io.random(), this.hunt?.room), found: 0, marks: {}, holes: [], won: 0, week: this.week };
  }
  private findPiece(p: Player | undefined) {
    const h = this.hunt;
    if (!h || h.won || this.pieceToday || this.finale || h.found >= HUNT.clues) return;
    this.pieceToday = true;
    const clue = clueOf(h.clues[h.found++])!;
    this.systemChat(`🗺️ ${p?.name ?? this.world.intern.name} ${this.L("hat ein Stück Schatzkarte gefunden", "has found a piece of a treasure map")} (${h.found}/${HUNT.clues}): ${this.L("«", "“")}${clue.text[this.lang]}${this.L("»", "”")}`);
    this.event({ kind: "piece", playerId: p?.id ?? "", n: h.found });
    this.touch();
  }
  private onDig(room: string) {
    const h = this.hunt;
    const x = roomOf(room);
    if (!h || !x || h.won || this.dug || !h.found || (this.phase !== "review" && this.phase !== "shop") || h.holes.includes(room)) return;
    this.dug = true;
    const amount = room === h.room ? chestOf(h.found, h.holes.length, this.priceFactor) : 0;
    if (amount) {
      h.won = amount;
      h.week = this.week;
      this.wallet += amount;
      this.systemChat(this.L(`🏆 Der Schatz! Er lag hier: ${x.name.de}. +${amount} Bro-Bucks in die Kasse!`, `🏆 The treasure! It was here: ${x.name.en}. +${amount} Bro-Bucks for the till!`));
      this.setBoss(this.L("Ein SCHATZ?! In MEINER Firma?! … Halbe-halbe?", "A TREASURE?! In MY company?! … Fifty-fifty?"));
    } else {
      h.holes.push(room);
      delete h.marks[room];
      this.systemChat(`⛏️ ${x.name[this.lang]}: ${x.junk[this.lang]}`);
    }
    this.event({ kind: "dug", room, amount, clues: h.found });
    this.handOutSave();
    this.touch();
  }

  /* Bruno's quiz */
  private notes = new ShiftNotes();
  private asked: Question[] = [];
  private quiz: Quiz | null = null;
  private prepareQuiz() {
    const names = [...this.players.values()].filter((p) => p.connected).map((p) => p.name);
    this.asked = this.daily ? [] : questions(this.notes, {
      lang: this.lang,
      // two Bros with the same name: then nobody can tell who it was
      players: new Set(names).size === names.length ? names : [],
      callers: this.world.personas.filter((x) => !x.baiter && !x.season).map((x) => shortName(x.name)),
      schemes: this.world.schemes.filter((x) => !x.season).map((x) => x.title),
      mottos: MOTTOS.map((x) => x.name[this.lang]),
      events: Object.values(this.world.happenings).map((x) => x.title),
      files: (caller) => this.world.personas.find((x) => shortName(x.name) === caller)?.intel.map((x) => x.label) ?? [],
      random: () => this.io.random(),
    });
  }
  private onQuiz(p: Player, msg: { do: string; option?: number }, host: boolean) {
    if (this.phase !== "review") return;
    if (msg.do === "start" && host && !this.quiz && this.asked.length >= QUIZ.least) {
      this.quiz = new Quiz(this.asked, (QUIZ.prize * this.priceFactor) / Math.max(1, Math.sqrt(this.connectedCount)), this.io.now());
      this.touch();
    } else if (msg.do === "answer" && this.quiz?.answer(p.id, msg.option)) {
      this.tickQuiz(this.io.now());
      this.touch();
    }
  }
  private tickQuiz(now: number) {
    const before = this.quiz?.finished;
    if (!this.quiz?.tick(now, [...this.players.values()].filter((p) => p.connected).map((p) => p.id))) return;
    if (this.quiz.finished && !before) {
      this.wallet += this.quiz.prize;
      if (this.quiz.prize) this.systemChat(this.L(`🧠 Brunos Quiz: ${this.quiz.right} richtige Antworten, +${this.quiz.prize} Bro-Bucks.`, `🧠 Bruno's quiz: ${this.quiz.right} right answers, +${this.quiz.prize} Bro-Bucks.`));
      this.handOutSave();
    }
    this.touch();
  }

  /* the egg */
  private egg: { taps: number; warm: number } | null = null;
  private eggWeek = 0;
  private styles = noStyles();
  private pets: Pet[] = [];
  private hatched: { index: number; n: number } | null = null;
  /** On the shift of the day everybody has the same chances, and the big client isn't fond of animals. */
  private get petHelp() {
    const all = petPerks(this.daily || this.finale ? [] : this.pets);
    const perk = this.finale ? undefined : visitorOf(this.visit?.id)?.perk;
    if (perk) all[perk] += VISIT[perk];
    return all;
  }
  private layEgg() {
    this.hatched = null;
    if (this.egg) this.egg.taps = 0;
    if (this.daily || this.egg || this.day < EGG.fromDay || this.eggWeek >= this.week || this.pets.length >= EGG.most) return;
    this.egg = { taps: 0, warm: 0 };
    this.eggWeek = this.week;
    this.styles = noStyles();
    this.systemChat(this.L("🥚 Im Büro liegt ein Ei! Niemand will es gewesen sein. Tippt es an, damit es warm bleibt.", "🥚 There's an egg at the office! Nobody admits to anything. Tap it to keep it warm."));
  }
  private warmEgg() {
    if (!this.egg || this.phase !== "day" || this.egg.taps >= EGG.taps) return;
    if (++this.egg.taps === EGG.taps) {
      this.egg.warm++;
      this.systemChat(this.egg.warm >= EGG.shifts ? this.L("🥚 Es knackt! Nach dieser Schicht passiert etwas.", "🥚 It's cracking! Something will happen after this shift.") : this.L("🥚 Das Ei ist schön warm. Morgen nochmal!", "🥚 The egg is nice and warm. Once more tomorrow!"));
    }
    this.touch();
  }
  private hatchEgg() {
    if (!this.egg || this.egg.warm < EGG.shifts) return;
    const { id, n } = hatch(this.styles, this.pets.map((p) => p.id));
    const kind = petKind(id)!;
    this.pets = [...this.pets, { id, name: kind.name[this.lang] }];
    this.hatched = { index: this.pets.length - 1, n };
    this.egg = null;
    this.systemChat(`🐣 ${this.L("Es ist geschlüpft", "It has hatched")}: ${kind.emoji} ${kind.kind[this.lang]}, ${kind.why[this.lang].replace("{n}", String(n))}.`);
  }

  /* the building site */
  private project: ProjectId | "" = "";
  private built: Built = {};
  private onBuild(cheap: boolean) {
    const p = projectOf(this.project);
    if (!p || this.phase !== "shop") return;
    const stage = stagesOf(this.built, p.id);
    const cost = buildCost(stage, this.priceFactor, cheap);
    if (stage >= PROJECT.costs.length || this.wallet < cost) return;
    this.wallet -= cost;
    const fails = cheap && this.io.random() < PROJECT.mishap;
    const mishap = fails ? Math.floor(this.io.random() * MISHAPS.length) : -1;
    if (!fails) this.built = { ...this.built, [p.id]: stage + 1 };
    this.event({ kind: "built", id: p.id, stage: fails ? stage : stage + 1, mishap, cost });
    this.systemChat(fails ? `🚧 ${MISHAPS[mishap][this.lang]} (−${cost} BB)` : `${p.emoji} ${p.stages[stage].name[this.lang]}: ${p.stages[stage].text[this.lang]}`);
    if (!fails && stage + 1 >= PROJECT.costs.length) this.systemChat(`🎉 ${p.done[this.lang]}`);
    this.handOutSave();
    this.touch();
  }

  private onBuy(itemId: string) {
    const item = this.world.item(itemId);
    if (item?.branch && item.branch !== this.branch) return; // not sold here
    if (this.phase !== "shop" || !item || this.owned.includes(item.id) || this.wallet < priceFor(item.price, this.priceFactor)) return;
    this.wallet -= priceFor(item.price, this.priceFactor);
    this.owned.push(item.id);
    if (item.scheme && !this.schemes.includes(item.scheme)) this.schemes.push(item.scheme);
    delete this.votes[item.id];
    this.event({ kind: "bought", itemId: item.id });
    this.systemChat(`🛒 ${this.L("Gekauft", "Bought")}: ${item.title}`);
    this.handOutSave();
    this.touch();
  }

  /* ---------------- helpers ---------------- */

  private setBoss(line: string) {
    if (this.io.now() < this.shoutUntil) return; // the boss has just said something
    line = this.says(line);
    this.bossLine = this.owned.includes("earmuffs") ? `${this.L("(gedämpft)", "(muffled)")} ${line.toLowerCase()}` : line;
    this.bossAt = this.io.now();
    this.touch();
  }

  private hackText(persona?: Persona) {
    const name = persona ? shortName(persona.name) : this.L("Jemand", "Somebody");
    return this.L(`Hackt ${name}s PC`, `Hacking ${name}'s PC`);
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
      if (!p.connected) return this.L("📴 Offline", "📴 Offline");
      if (this.phase === "day" && this.isChief(p)) return this.L("👔 Ist heute der Chef", "👔 Is the boss today");
      if (this.phase !== "day") return p.id === this.hostId ? "Host" : this.L("Bereit", "Ready");
      const call = p.callId && this.calls.find((c) => c.id === p.callId);
      if (call && call.offer) return this.L("🎵 Sucht einen Kollegen", "🎵 Looking for a colleague");
      if (call) return call.schemeId ? `☎️ ${this.L("Telefoniert mit", "On the phone with")} ${call.persona.name}` : this.L("🤔 Wählt eine Masche…", "🤔 Choosing a scheme…");
      const h = this.hacks.get(p.id);
      if (h && h.result === null) {
        const c = this.calls.find((x) => x.id === h.callId);
        return `💻 ${this.hackText(c?.dark ? undefined : c?.persona)} · ${Math.round((h.progress / h.steps) * 100)} %`;
      }
      if (this.finale) return this.L("👂 Hört mit", "👂 Listening in");
      return this.L("☕ Wartet aufs nächste Telefon", "☕ Waiting for the next call");
    };
    const players: PlayerView[] = this.order
      .map((id) => this.players.get(id)!)
      .filter(Boolean)
      .map((p) => ({ id: p.id, name: p.name, color: p.color, hair: p.hair, hat: p.hat, level: p.level, pin: p.pin, pose: p.pose ?? ["stand", "none"], snack: p.snack ?? null, snacksLeft: SNACK.perShift - (p.eaten ?? 0),
      week: p.week, host: p.id === this.hostId, connected: p.connected, status: status(p), stats: { ...p.stats } }));
    const calls: CallView[] = this.calls.map((c) => ({
      id: c.id,
      personaId: c.persona.id,
      name: c.dark ? this.L("Jemand", "Somebody") : c.persona.name,
      tagline: c.dark ? this.L("Ein Schatten in der Leitung", "A shadow on the line") : c.persona.tagline,
      traits: c.dark ? [] : c.persona.traits,
      dark: c.dark ? { line: c.dark.line, choices: c.dark.choices.map((id) => { const { name, tagline } = this.world.persona(id)!; return { id, name, tagline }; }) } : undefined,
      avatar: c.persona.big && this.finale ? c.mind.voiceId! : c.persona.avatar,
      bg: c.persona.bg,
      playerId: c.playerId,
      schemeId: c.schemeId,
      trust: c.trust,
      mood: c.persona.big && this.finale ? this.moodText(this.finale.order[this.finale.index]) : c.mind.mood,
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
        const scheme = c.schemeId ? this.world.scheme(c.schemeId) : undefined;
        if (c.rita) return { stages: [], concern: this.grievance(c).feels[this.lang], proof: [0, 1] as [number, number], suggest: c.ended ? [] : c.rita.suggest, du: false };
        if (c.play) return { stages: [], concern: c.play.on ? this.wishOf(c).ask[this.lang] : this.L("Verwählt?", "Wrong number?"), proof: [0, 1] as [number, number], suggest: c.ended ? [] : c.play.suggest, du: false };
        if (!scheme) return { stages: [], concern: this.L("Wählt eine Masche…", "Choosing a scheme…"), proof: [0, 1] as [number, number], suggest: [], du: false };
        const view = viewOf(c.mind, c.persona, scheme, this.players.get(c.playerId)?.name ?? "");
        const tips = c.persona.pair?.tips.filter((x) => !c.messages.some((m) => m.text === x)) ?? [];
        const tip = tips.length && view.stages.some((x) => x.id === "proof" && x.current) ? [tips[c.turns % tips.length]] : [];
        const suggest = [...this.roleHello(c), ...view.suggest.slice(0, tip.length ? 2 : undefined)];
        suggest.splice(c.turns % 3, 0, ...tip);
        return { stages: view.stages, concern: view.concern, proof: view.proof, suggest: c.ended || c.offer ? [] : suggest, du: view.du };
      })(),
      summary: c.ended && !c.rita && !c.play ? summarize(c.mind) : undefined,
      whispers: c.whispers,
      duo: c.duo && { id: c.duo.id, role: c.duo.role, last: c.duo.last, harmony: c.duo.harmony },
      pair: c.pair?.halves.map((h) => ({ id: h.persona.id, name: h.persona.name, avatar: h.persona.avatar, trust: c.outcome === "paid" ? 100 : clamp(h.trust + c.trust - c.pair!.shown, 0, 100), proof: h.mind.done.proof })),
      rita: c.rita ? { claim: c.rita.claim, left: Math.max(0, RITA.turns - c.turns) } : undefined,
      place: c.play ? { id: c.play.place.id, on: c.play.on, left: Math.max(0, WRONG.wishes - c.turns) } : undefined,
      note: c.note || undefined,
      gimmick: c.gimmick ? { ...c.gimmick, used: [...c.gimmick.used] } : undefined,
      trade: c.trade ? { id: c.trade.id, until: c.trade.until, taken: c.trade.taken } : undefined,
      suspect: !c.dark && (this.has("detective") || this.knows("nose")) && !!c.persona.baiter,
      mottoUsed: [...c.mottoUsed],
      drifting: !c.ended && this.at("moon") && !this.finale && c.quiet >= (this.owned.includes("boots") ? MOON.graceBoots : MOON.grace),
      roles: (c.roles ??= offerRoles(c.persona.id, luckOf(`${this.code}${this.game}${this.day}${c.id}`))),
      role: c.role && { id: c.role.def.id, emoji: c.role.def.emoji, title: c.role.title, fit: c.role.fit, playerId: c.role.playerId },
      offer: c.offer && { role: { id: c.offer.def.id, emoji: c.offer.def.emoji, title: c.offer.title }, byId: c.offer.byId, endsAt: c.offer.endsAt },
      story: ((s) => s && { id: s.id, emoji: s.emoji, title: s.title[this.lang], choices: (c.story!.flip ? [1, 0] : [0, 1]).map((choice) => ({ choice, text: s.steps[this.stories.get(s.id)?.step ?? 0].choices[choice].text[this.lang] })) })(c.story ? storyById(c.story.id)! : null),
      vip: c.vip,
      regular: c.dark ? null : c.regular,
      sold: this.known.get(c.persona.id)?.sold ?? [],
    }));
    return {
      code: this.code,
      lang: this.lang,
      phase: this.phase,
      hostId: this.hostId,
      daySeconds: this.daily || (this.phase === "day" && !this.finale) ? this.shiftSeconds : (this.io.daySecondsOverride ?? this.daySeconds),
      day: this.day,
      quota: this.phase === "lobby" ? this.quotaOf(this.resumed ? this.day + 1 : 1) : this.quota,
      bucks: this.bucks,
      wallet: this.wallet,
      dayEndsAt: this.dayEndsAt,
      now: this.io.now(),
      players,
      queue: this.queue,
      rival: this.rival && this.phase === "day" && !this.finale ? { bucks: this.rival.bucks } : null,
      duel: this.duel,
      spot: this.phase === "shop" ? this.studio : null,
      aired: this.phase === "day" && !this.finale ? this.aired : null,
      logo: this.logo,
      visitor: this.phase === "day" && !this.finale ? this.visit : null,
      toss: this.toss,
      redButton: this.red && this.phase === "day" && !this.finale ? { stake: this.red.stake, line: this.red.line, tier: this.red.tier, pressed: this.red.pressed } : null,
      night: this.phase === "day" && this.ghostly ? { candles: this.candles } : null,
      calls,
      hacks: [...this.hacks.values()].map(({ closeAt: _c, ...h }) => h),
      chat: this.chat,
      bossLine: this.bossLine,
      review: this.review,
      owned: this.owned,
      cabinet: this.cabinet.map((x) => ({ ...x, price: this.phase === "shop" ? (this.prices[x.id] ?? 0) : 0 })),
      wish: this.wish,
      train: (() => {
        if (!this.train || this.phase !== "day" || this.finale) return null;
        const t = trainAt(this.io.now() - this.train.startedAt);
        return { part: t.part, until: Math.round(this.io.now() + t.left), startedAt: this.train.startedAt, region: this.region().id, next: this.region(1).id, words: this.owned.includes("tunnelradio") ? TRAIN.wordsRadio : TRAIN.words };
      })(),
      paul: this.alone && !this.daily && this.mode === "shift" ? { talents: this.talents, offer: this.phase === "day" && !this.finale ? this.paulOffer : [], ask: this.day % 3 } : null,
      radio: this.phase === "day" ? this.onAir : null,
      contest: this.contest && this.phase === "day" ? { emoji: this.contest.word.emoji, word: this.contest.word.word[this.lang], prize: this.contest.prize, until: this.contest.until } : null,
      omen: this.phase === "day" && !this.finale ? this.omen : null,
      tape: this.phase === "day" && !this.finale ? this.tape.map(({ id, name, avatar, emoji, text, time, personaId }) => ({ id, name, avatar, emoji, text, time, voice: personaId || "narrator" })) : [],
      jingle: this.jingle,
      decor: this.decor,
      hunt: this.hunt && (this.hunt.found || this.hunt.won) ? { clues: this.hunt.clues.slice(0, this.hunt.found), marks: { ...this.hunt.marks }, holes: [...this.hunt.holes], canDig: (this.phase === "review" || this.phase === "shop") && !this.dug && !this.hunt.won, chest: chestOf(this.hunt.found, this.hunt.holes.length, this.priceFactor), won: this.hunt.won ? { room: this.hunt.room, amount: this.hunt.won } : null } : null,
      standin: this.phase === "day" || this.phase === "review" ? (this.deputy?.id ?? "") : "",
      nest: { egg: this.egg && { ...this.egg }, pets: this.pets.map((p) => ({ ...p })), fresh: this.phase === "review" || this.phase === "shop" ? this.hatched : null },
      project: this.project,
      built: this.built,
      hold: this.phase === "day" ? (this.hold?.id ?? "") : "",
      evening: this.evening && this.phase === "evening" ? {
        id: this.evening.def.id, stage: this.evening.stage, endsAt: this.evening.endsAt, factor: this.priceFactor, choice: this.evening.choice, ending: this.evening.ending, coin: this.evening.coin, curio: this.evening.curio, days: this.evening.days, parcel: this.evening.parcel?.view() ?? null,
        votes: this.evening.def.choices.map((_, i) => [...this.evening!.votes].filter(([, v]) => v === i).map(([id]) => id)),
      } : null,
      votes: this.votes,
      schemes: this.openSchemes,
      season: this.season,
      mode: this.mode,
      difficulty: this.daily || this.mode === "daily" ? "normal" : this.difficulty,
      chiefId: this.players.get(this.chiefId)?.connected ? this.chiefId : "",
      chief: this.chief && {
        playerId: this.chiefId,
        energy: this.chief.energy,
        nextAt: this.chief.energy < CHIEF.maxEnergy ? this.chief.nextAt : 0,
        overtimes: this.chief.overtimes,
        coffee: this.chief.coffee,
        cheerUntil: this.chief.cheerUntil,
        order: this.chief.order,
      },
      verdict: this.verdict && { endsAt: this.verdict.endsAt, ...this.starRange() },
      today: dateOf(this.io.now()),
      swap: this.swap?.view() ?? null,
      repair: this.repair?.view() ?? null,
      post: this.post?.view() ?? null,
      paperGame: this.gazette?.view() ?? null,
      rush: this.phase === "rush" ? (this.rush?.view() ?? null) : null,
      escape: this.phase === "escape" ? (this.escape?.view() ?? null) : null,
      sing: this.phase === "sing" ? (this.sing?.view() ?? null) : null,
      flight: this.phase === "flight" ? (this.flight?.view() ?? null) : null,
      quiz: this.phase === "review" ? (this.quiz?.view() ?? null) : null,
      quizReady: this.phase === "review" && !this.quiz && this.asked.length >= QUIZ.least,
      paper: this.paper.map((x) => newsText(x, this.lang)),
      resume: this.resumed && this.phase === "lobby" ? { day: this.day, wallet: this.wallet, names: [...this.oldTotals.keys()] } : null,
      moleMode: this.moleMode,
      moleActive: !!this.mole,
      disruptions: this.disruptions,
      meeting: this.meeting && { endsAt: this.meeting.endsAt, voted: [...this.meeting.votes.keys()] },
      priceFactor: this.priceFactor,
      intern: this.alone ? (this.calls.some((c) => !c.ended && c.duo?.id === PAUL) ? this.L("👯 Telefoniert mit dir", "👯 On the phone with you") : this.paulCall ? `☎️ ${PAUL_CALLS[this.lang].busy[this.paulCall.line % 3].replace("{c}", shortName(this.paulCall.name))}` : this.intern ? `💻 ${this.hackText(this.calls.find((c) => c.id === this.intern!.callId)?.persona)}` : this.world.intern.idle[this.internIdle]) : null,
      mission: this.mission && { emoji: this.mission.def.emoji, title: this.missionTitle(), progress: this.mission.progress, goal: this.mission.goal, reward: this.mission.reward, done: this.mission.done },
      happening: this.happening,
      finale: this.finaleView(),
      ending: this.ending,
      finaleNext: this.finaleNext,
      branch: this.daily ? "office" : this.branch,
      waveAt: this.phase === "day" && !this.finale ? this.waveAt : 0,
      eruptsAt: this.phase === "day" && !this.finale ? this.eruptsAt : 0,
      courses: this.daily ? [] : this.courses,
      courseOffer: this.phase === "review" || this.phase === "shop" ? this.courseOffer : [],
      courseVotes: Object.fromEntries(this.courseOffer.map((c) => [c, [...this.courseVotes].filter(([, x]) => x === c).map(([id]) => id)])),
      motto: this.motto && this.phase === "day" && !this.finale ? { ...this.motto, hits: this.mottoHits } : null,
      game: this.game,
    };
  }
}

/** The day's numbers go into the player's total. */
function addStats(p: Player) {
  for (const k of Object.keys(p.stats) as (keyof PlayerStats)[]) p.total[k] += p.stats[k];
}

const hatOf = (x: unknown) => (HATS.some((h) => h.id === x) ? (x as string) : "none");
const levelOf = (x: unknown) => clamp(Math.floor(Number(x)) || 1, 1, LEVELS.length);

/** Lowercase letters and digits only, for comparing a said sentence with a tip. */
function normalizeTip(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9äöüß]+/g, " ").trim();
}
