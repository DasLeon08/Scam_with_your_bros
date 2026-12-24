import { HOTLINE } from "./hotline";
/** Tunable numbers of the game. */
export const RULES = {
  maxPlayers: 8,
  dayOptions: [180, 360, 600] as const,
  defaultDaySeconds: 360,
  quotaStart: 1000,
  quotaGrowth: 1.5,
  /** Every new week starts this much higher than the first one. */
  quotaWeek: 0.5,
  /** Seconds a caller waits in the queue before giving up. */
  queueWait: 45,
  /** Max seconds of one call. */
  callSeconds: 150,
  /** Seconds a call waits for a player who lost the connection. */
  callGrace: 20,
  /** Seconds a finished call stays visible. */
  callLinger: 6,
  /** A new caller every N seconds (when the queue has room). */
  spawnEvery: 9,
  maxQueue: 4,
  /** Playing alone: fewer phones at once, and callers wait longer. */
  soloQueue: 2,
  soloQueueWait: 75,
  /** The intern finds something after this many seconds (min, max), if it works at all. */
  internSeconds: [12, 22] as const,
  internFails: 0.25,
  /** Minimum seconds between two messages of one player to a caller. */
  sayCooldown: 1.5,
  hackSeconds: 25,
  hackCoffeeBonus: 5,
  hackGrid: 18,
  hackSequence: 5,
  hackMissPenalty: 2,
  hackMissPassword: 4,
  /** Memory hack: seconds the order is shown at the start, and again after a mistake. */
  memoryShow: 5,
  memoryPeek: 1.5,
  memorySequence: 4,
  headsetBonus: 5,
  cactusFactor: 0.75,
  maxDelta: 20,
  chatHistory: 40,
  /** Seconds between two tips of one player. */
  whisperCooldown: 3,
  /** Tips kept per call. */
  whisperKeep: 4,
  /** Trust bonus when the person on the phone uses a colleague's tip. */
  tipBonus: 3,
  /** Callers who bought something last time start friendlier, annoyed ones colder. */
  regularBonus: 8,
  /** Selling the same scheme to the same caller again. */
  soldPenalty: 15,
  /** VIP callers start more suspicious (and pay double). */
  vipPenalty: 8,
};

/** The finale: after this day the big client calls, once per game. */
export const FINALE = {
  day: 5,
  moods: 3,
  /** Proof points per mood: small teams, bigger teams (from 3 players). */
  perMood: 2,
  perMoodTeam: 3,
  /** Seconds for the whole call: basis, and extra for bigger teams. */
  seconds: 270,
  secondsTeam: 360,
  /** Seconds one Bro has to say something before the phone moves on. */
  turnSeconds: 45,
  silencePenalty: 5,
  /** Start trust: a basis plus this much per average star. */
  trustBase: 10,
  trustPerStar: 6,
  /** Seconds the last words stay on screen before the credits. */
  linger: 6,
  /** For doing what always pleases this client (singing, "Your Majesty", …). */
  trick: 3,
};

/** Putting a call through to a colleague who plays a role (once per call). */
export const HANDOVER = {
  /** Seconds a colleague has to take over while the caller hears the hold music. */
  seconds: 12,
  /** Trust when the role suits the caller, doesn't matter, or is all wrong. */
  good: 10,
  ok: 3,
  bad: -8,
  /** Nobody took the call. */
  lost: -3,
  /** Extra on every good sentence in a role that suits. */
  inRole: 2,
};

/** One Bro secretly works for the scambaiters (host's choice, from 3 players). */
export const MOLE = {
  minPlayers: 3,
  /** Disruptions per shift, and one more for teams from this size. */
  sabotages: 3,
  bigTeam: 6,
  /** Seconds until the first one, between two, and until one shows (min, max). */
  first: 20,
  cooldown: 25,
  delay: [1.5, 4] as const,
  pipesTrust: 12,
  firewallSeconds: 5,
  /** Seconds to argue and vote after the shift. */
  meetingSeconds: 60,
  /** Bro-Bucks for the day when the mole is caught / gets away (times the size of the team). */
  bonus: 150,
  penalty: 100,
};

/** One Bro is the boss: no calls, but orders, coffee and the review (from 3 players). */
export const CHIEF = {
  minPlayers: 3,
  /** Energy: at the start, the most, and seconds until the next one. */
  energy: 2,
  maxEnergy: 5,
  every: 9,
  costs: { coffee: 1, shout: 1, order: 2, rush: 2, overtime: 4 },
  coffeeSeconds: 20,
  coffeeTrust: 3,
  /** After a shout the next deal within this time pays more. */
  shoutSeconds: 30,
  shoutBonus: 1.25,
  /** A special order: a deal within this time brings this much (times the size of the team). */
  orderSeconds: 60,
  orderReward: 80,
  overtimeSeconds: 20,
  overtimes: 2,
  /** Time for the review, and how long we wait if the boss loses the line meanwhile. */
  verdictSeconds: 60,
  graceSeconds: 10,
};
export type ChiefAct = keyof typeof CHIEF.costs;

/** The office clock shows 09:00–17:00, however long the shift is. */
export function officeClock(now: number, dayEndsAt: number, daySeconds: number): string {
  const p = Math.min(1, Math.max(0, 1 - (dayEndsAt - now) / (daySeconds * 1000)));
  const mins = 9 * 60 + Math.floor(p * 8 * 60);
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
}

/** Short office events during the shift. Durations in seconds. */
export const HAPPENINGS = {
  boss: { emoji: "👔", title: "Chef hört mit!", text: "Erfolge zählen doppelt, aufgelegte Anrufe kosten 30 Bro-Bucks.", seconds: 30 },
  blackout: { emoji: "⚡", title: "Stromausfall!", text: "Niemand kann tippen. Die Anrufer warten so lange.", seconds: 8 },
  coffee: { emoji: "☕", title: "Kaffee-Rush!", text: "Alle sind gut drauf: +3 Vertrauen pro Nachricht.", seconds: 25 },
  rush: { emoji: "📞", title: "Ansturm!", text: "Drei Telefone klingeln gleichzeitig!", seconds: 6 },
  money: { emoji: "🖨️", title: "Der Drucker druckt Geld!", text: "Fangt die Scheine, bevor der Chef sie sieht!", seconds: 15 },
  pigeon: { emoji: "🐦", title: "Gudrun klaut die Hörer!", text: "Kein Telefon geht mehr. Tippt auf die Taube, bis sie aufgibt!", seconds: 20 },
  lift: { emoji: "🛗", title: "Der Chef steckt im Aufzug!", text: "Sturmfrei: Fehler kosten nur halb so viel Vertrauen.", seconds: 35 },
  backwards: { emoji: "🔁", title: "Verdrehte Leitung!", text: "Alle Anrufer reden rückwärts. Wer trotzdem weiterredet, bekommt +3 Vertrauen.", seconds: 25 },
  hiccup: { emoji: "🤭", title: "Schluckauf!", text: "Alle Bros hicksen am Telefon. Die Anrufer finden das süss: +3 Vertrauen.", seconds: 25 },
  cake: { emoji: "🎂", title: "Chef Bruno hat Geburtstag!", text: "Schon wieder! Jeder Glückwunsch im Team-Chat bringt Bro-Bucks.", seconds: 30 },
  hotline: { emoji: "📵", title: "Die Leitung ist tot!", text: "Kein Telefon klingelt mehr. Wer frei ist, kämpft sich durch das Menü der Hotline.", seconds: HOTLINE.seconds },
  inspection: { emoji: "🕵️", title: "Das Amt ist da!", text: "Wir sind ein Blumenladen! Sucht die blumigste Ausrede. Am Telefon helfen Blumenwörter.", seconds: 62 },
  leak: { emoji: "☔", title: "Es regnet rein!", text: "Das Dach tropft. Stellt Eimer unter, bevor das Büro schwimmt!", seconds: 26 },
  ants: { emoji: "🐜", title: "Ameisen klauen Buchstaben!", text: "In den Sätzen der Anrufer fehlen welche. Verscheucht die Ameisen!", seconds: 34 },
  frost: { emoji: "🥶", title: "Die Klimaanlage spinnt!", text: "Alle sind eingefroren. Klopft euch frei, am schnellsten gegenseitig!", seconds: 24 },
  cat: { emoji: "🐈", title: "Eine Katze auf der Tastatur!", text: "Sie tippt überall mit. Streichelt sie, bis sie schnurrt!", seconds: 32 },
} as const;

/** Numbers for the events you can join in. */
export const EVENTS = {
  /** These need a hand (or an explanation) and don't come on the very first day. */
  later: ["hotline", "leak", "ants", "frost", "cat"],
  /** Leaks: how many at once (plus one for every second Bro), how fast the water rises per leak and second, what a dry floor brings. */
  leaks: 2,
  water: 2.3,
  dry: 120,
  flood: 80,
  /** Ants: how many (plus some per player), and the trust for giving back the letters. */
  ants: 7,
  antsPerPlayer: 2,
  antTrust: 4,
  /** Ice: taps to get out alone; somebody else knocks off this much at once; what it brings when all are free. */
  ice: 7,
  iceHelp: 2,
  thaw: 60,
  /** The cat: strokes until she purrs (plus some per player), and the trust for it. */
  strokes: 12,
  strokesPerPlayer: 4,
  purr: 6,
  /** Banknotes: how many (plus some per player), and what each one is worth (times the size of the team). */
  notes: 10,
  notesPerPlayer: 2,
  note: 12,
  /** Taps until the pigeon gives up (plus some per player), and the trust every caller gains when she does. */
  pigeon: 3,
  pigeonPerPlayer: 2,
  pigeonTrust: 4,
  /** For every player who congratulates the boss. */
  wish: 40,
  /** backwards, hiccup */
  trust: 3,
};

export function starsFor(bucks: number, quota: number): number {
  const r = quota > 0 ? bucks / quota : 0;
  if (r < 0.4) return 1;
  if (r < 0.75) return 2;
  if (r < 1.1) return 3;
  if (r < 1.5) return 4;
  return 5;
}

/** Bigger teams earn more: alone → 0.6, 2 Bros → 1, 4 → 1.8, 8 → 3.4. */
export const teamFactor = (players: number) => 1 + 0.4 * (Math.max(1, Math.min(RULES.maxPlayers, players)) - 2);

/** The day's quota: grows every day of the week, a little from week to week, with the team and with the length of the shift. */
export function quotaFor(day: number, players: number, daySeconds: number): number {
  const length = daySeconds / RULES.defaultDaySeconds;
  const week = Math.floor((day - 1) / FINALE.day);
  const growth = RULES.quotaGrowth ** ((day - 1) % FINALE.day) * (1 + RULES.quotaWeek * week);
  return Math.round((RULES.quotaStart * growth * teamFactor(players) * length) / 50) * 50;
}

/** Shop prices follow the size of the team, too. */
export const priceFor = (price: number, factor: number) => Math.round((price * factor) / 10) * 10;

export const BOSS = {
  name: "Chef Bruno Brüllmann",
  lobby: [
    "Ich will heute TAUSEND Bro-Bucks sehen! Und wer seinen Kaffee verschüttet, putzt die Möwen!",
    "Willkommen bei Bros Inc.! Hier wird nicht geschlafen, hier wird TELEFONIERT!",
  ],
  idle: [
    "Mehr Toaster! MEHR!",
    "Das Telefon klingelt! Warum klingelt das Telefon noch?!",
    "Ich zahle euch nicht fürs Blinzeln!",
    "Wer zuletzt auflegt, kriegt einen Keks. Vielleicht.",
    "Lächeln beim Telefonieren! Die Anrufer HÖREN das!",
    "Quote! Quote! QUOTE!",
  ],
  /** Mixed in during the Christmas season. */
  xmas: [
    "Wer den Lebkuchen auf meinem Schreibtisch gegessen hat, hat Glockendienst!",
    "Ich trage diese Mütze NICHT freiwillig!",
    "Frohes Telefonieren! Und jetzt ran an die Hörer, das Christkind zahlt eure Quote nicht!",
    "Es schneit. IM BÜRO. Wer hat das Fenster offen gelassen?!",
  ],
  moon: [
    "Wer hat die Tür offen gelassen?! Mir ist die Krawatte davongeflogen!",
    "Ein kleiner Schritt für mich, ein GROSSER Umsatz für Bros Inc.! LOS!",
    "Hier hört dich niemand brüllen. Das ist SCHRECKLICH!",
    "Mein Kaffee schwebt. Ich trinke ihn jetzt mit dem Schmetterlingsnetz.",
  ],
  ship: [
    "ALLE MANN AN DIE TELEFONE! Das wollte ich schon immer mal sagen!",
    "Mir ist nicht schlecht. Mir ist nur… GRÜN!",
    "Wer hat das Steuerrad gegen einen Bürostuhl getauscht?!",
    "Backbord, Steuerbord, KEYBOARD! Tippt schneller!",
  ],
  volcano: [
    "Bisschen warm hier. WER HAT DEN BODEN ANGEZÜNDET?!",
    "Meine Krawatte brennt! Weitertelefonieren, das sieht GUT aus!",
    "Heisse Angebote! Endlich darf ich das sagen und es STIMMT!",
    "Wer nicht fächelt, holt den Kaffee. Aus dem KRATER!",
  ],
  train: [
    "NÄCHSTER HALT: UMSATZ! Bitte alle EINSTEIGEN!",
    "Wer hat die Notbremse gezogen?! … Ach, das war ich. Weitermachen!",
    "Im Tunnel sieht euch niemand. ICH HÖRE EUCH ABER!",
    "Mein Schlafwagen ruckelt! Telefoniert GLEICHMÄSSIGER!",
  ],
  fasnacht: [
    "Wer hat meinen Stuhl gegen eine Pauke getauscht?! BUMM! … Oh. Das ist ja schön.",
    "Ich bin nicht verkleidet! Das ist mein GESICHT!",
    "Konfetti in der Tastatur! Ich kann nur noch bunt tippen!",
    "Feiert ruhig! Aber mit QUOTE!",
  ],
  valentine: [
    "Ich habe eine Valentinskarte bekommen! Von MIR! Sehr schöne Schrift!",
    "Liebe ist gut. QUOTE ist besser!",
    "Wer hat hier Pralinen liegen lassen?! … Zu spät. Sie waren köstlich.",
    "Herzchen im Kuchendiagramm?! Das bleibt. DAS BLEIBT!",
  ],
  newyear: [
    "Mein Vorsatz fürs neue Jahr: weniger brüllen. AB MORGEN!",
    "Wer hat Konfetti in die Kaffeemaschine getan?! … Schmeckt gar nicht schlecht.",
    "Noch wenige Stunden! Ich will dieses Jahr mit einer QUOTE beenden!",
    "Raketen gehören in den Himmel, nicht ans Telefon! Obwohl… wenn sie bezahlt?",
  ],
  paid: ["Sehr gut! So mag ich das!", "Ka-tsching! Weiter so!", "Na also, geht doch!"],
  lost: ["Aufgelegt?! Schon wieder?!", "Das war nix. Nächster!", "Ich hab das gehört. ALLE haben das gehört."],
  missed: ["Ein Anrufer ist eingeschlafen! Nehmt gefälligst ab!", "Klingeln lassen ist hier verboten!"],
  baited: ["WAS?! Ein Scambaiter?! Wer hat den reingelassen?!"],
  exposed: ["Ha! Einen Scambaiter enttarnt! Bonus für alle!"],
  review: {
    1: "Das war… nichts. Gar nichts. Morgen will ich Taten sehen, oder ihr sortiert Büroklammern!",
    2: "Mittelmässig. Sehr mittelmässig. Ich hatte schon Praktikanten, die mehr geschafft haben. Einen.",
    3: "Nicht schlecht, Bros. Aber nicht schlecht ist nicht GUT!",
    4: "Respekt! Das war ein starker Tag. Morgen will ich trotzdem mehr!",
    5: "UNGLAUBLICH! Ihr seid die besten Bros, die Bros Inc. je hatte! Keks für alle!",
  } as Record<number, string>,
};
