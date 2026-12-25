import "./style.css";
import {
  SPOT_GRADES,
  judgeSpot,
  spotPlot,
  type SpotCut,
  type SpotSlot,
  NO_LOGO,
  paintAt,
  pixel,
  VISIT_PERKS,
  visitorOf,
  twistOf,
  POSTCARDS,
  prankOf,
  THINGY,
  saysIt,
  PLAIN_DECOR,
  decorItem,
  type DecorPart,
  GHOST,
  ZONES,
  SNACK,
  SNACKS,
  snackOf,
  standinOf,
  roomOf,
  MISHAPS,
  PROJECT,
  projectOf,
  placeOf,
  styleDef,
  EMOTES,
  FIVE,
  dayKind,
  dayName,
  TRAIN,
  TRAIN_ROUND,
  countWords,
  stationOf,
  trainAt,
  PAUL_ASKS,
  TALENT,
  paulTitle,
  talentOf,
  GIMMICK_RULE,
  WAYS,
  gimmickCheck,
  gimmickWords,
  GIMMICK,
  riddleOf,
  effectChips,
  CURIO,
  CURIO_KINDS,
  KRIMS,
  curioOf,
  curioPerks,
  type CurioKind,
  BADGES,
  badgeCount,
  badgeOf,
  type Badge,
  BRANCHES,
  SHIP,
  courseOf,
  type CourseId,
  mottoCheck,
  mottoDef,
  mottoText,
  MOTTO_TEAM,
  teamMotto,
  VOLCANO,
  heatAt,
  isBranch,
  type DuoRole,
  DIFFICULTIES,
  DIFFICULTY,
  daysOf,
  mondayOf,
  weekBefore,
  weekPoints,
  CHIEF,
  COLORS,
  CURES,
  HORNS,
  CUSTOM,
  FINALE,
  cleanLook,
  randomLook,
  HATS,
  LANGS,
  LEVELS,
  MOLE,
  RULES,
  STORIES,
  SWAP,
  THINGS,
  TROUBLES,
  affinity,
  customId,
  dateOf,
  isCustom,
  isPerfect,
  normalizeCode,
  officeClock,
  pack,
  priceFor,
  seasonOf,
  shortDate,
  shortName,
  tr,
  type BestLine,
  type CallOutcome,
  type CallView,
  type HackView,
  type FinaleView,
  type GameEvent,
  type PlayerView,
  type RoomState,
  type SaveGame,
  cleanSave,
  type SabotageId,
  type Secret,
  type SwapCard,
} from "@bros/shared";
import * as art from "./art";
import { XP_CHIEF, XP_DAILY, XP_FINALE, XP_MOLE, career, convinced, flew, xpForFlight, xpForSong, xpForEscape, xpForRush, rushed, myMail, newMail, readMail, keepLogo, decorate, dailyDone, earn, exposedBaiter, foundIntel, invented, level, levelInfo, meetMates, progress, storiesEnded, streak, unlocked, wear, weekAdd, weekScore, wornHat, xpForDay, xpForPost, xpForRepair, xpForSwap, type Reward, pin, wallSeen, watchEvent, watchNothing, watchState, wornPin } from "./career";
import { place, showFeedback, watchCrashes } from "./feedback";
import { L, qu, setUiLang, uiLang } from "./i18n";
import { Connection, createRoom, inToki, lastRoom, linkCode, onTokiHost, onTokiName, tellToki, tokiScore, wakeServer, type Profile } from "./net";
import { markTutorialDone, tour, tutorialDone } from "./tutorial";
import { duoBar, duoSentences, roleChoice } from "./duo";
import { showEvent } from "./events";
import { showCard } from "./card";
import { closeHint, firstShift, guideShiftDone, guided, hint, knows, startGuide, stopGuide } from "./guide";
import { hackBody, hackHint, hackLines, pickFeed, pushAt } from "./hack";
import { musicOn, setOurs, setTune, toggleMusic, type Tune } from "./music";
import { composer, type Composer } from "./composer";
import { photoBooth, type PhotoBooth } from "./photo";
import { buildingSite } from "./project";
import { showHatch } from "./pets";
import { mountPaper } from "./paper";
import { flightBeat, mountFlight } from "./flight";
import { heardSinging, mountSing } from "./karaoke";
import { dress, surprise, wardrobe, type WearPart } from "./wardrobe";
import { playSpot, spotRuns, stopSpot, studioHtml } from "./spot";
import { mountRush } from "./rush";
import { faxHtml, poachChip, rivalPin, rivalText } from "./rival";
import { brand, logoSvg, mountLogo, setLogo } from "./logo";
import { mountToss } from "./toss";
import { mountEscape } from "./escape";
import { cardFront, mailHtml } from "./postcard";
import { buttonPanel, playPrank, stopPrank } from "./button";
import { decorHtml, decorSays, decorStyle, windowOf } from "./decor";
import { drawQuiz } from "./quiz";
import { closeMap, drawMap, huntStrip, pickRoom, pickedRoom } from "./treasure";
import { emoteBar, lineOf, moveBro, office, officeKey, pokeThing } from "./office";
import { horns, isMuted, sfx, toggleMute } from "./sound";
import { mountPost } from "./post";
import { mountEvening } from "./evening";
import { showRecap } from "./recap";
import { closeTape, playTape, tapePanel } from "./tape";
import { bookHtml, markRead, meet, unread } from "./handbook";
import { mountRepair } from "./repair";
import { mountSwap } from "./swap";
import { canSpeak, hush, speak, toggleVoice, voiceOn } from "./voice";

/* ================================================================== */
/* state                                                              */
/* ================================================================== */

const stage = document.getElementById("stage")!;
let conn: Connection | null = null;
let me = "";
let S: RoomState | null = null;
let titleError = "";
let busy = false;
let lastCallId: string | null = null;
let resultCall: CallView | null = null;
/** Only I know this: am I the mole today? */
let secret: Secret | null = null;
/** The day whose mole was already revealed on this screen. */
let revealed = "";
let greeted = "";
let moleTimer = 0;
/** Role swap: my card while I am the caller. */
let swapCard: SwapCard | null = null;
/** The workshop is open: the parts picked so far. */
let workshop: { thing: string; trouble: string; cure: string } | null = null;
/** The shift of the day was chosen on the title screen. */
let wantsDaily = false;
/** The call for which I'm choosing a duo role. */
let pickDuo = "";
/** What I was typing before I went hacking in the middle of my call. */
let sayDraft = "";
let careerTab: "hats" | "badges" | "album" | "mail" | "stories" | "inventions" | "week" = "hats";
/** I'm choosing a role to put this call through. */
let pickRole = "";
/** The colleague's call I listen in on. */
let listenId: string | null = null;
/** A name for players who don't type one ("Bro" alone sounds like a bug). */
const funName = `Bro ${["Bernd", "Biene", "Bodo", "Bella", "Benno", "Britta", "Basti", "Bea", "Bommel", "Bibi"][Math.floor(Math.random() * 10)]}`;
/** The result screen goes back to the office by itself after this many seconds. */
const RESULT_SECONDS = 12;
let resultTimer = 0;
let hexTyped = "";
/** For sounds and voices: what the last state looked like. */
let heard = { queue: 0, msgs: 0, callId: "", lastAt: 0, whisper: 0, happening: 0, radio: 0, offers: "" };
let nameTouched = false;
let scored = "";
const invited = normalizeCode(linkCode());

const PROFILE_KEY = "bros.profile";
function loadProfile(): Profile {
  try {
    const p = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "{}");
    return {
      name: typeof p.name === "string" ? p.name.slice(0, 16) : "",
      color: COLORS.includes(p.color) ? p.color : COLORS[Math.floor(Math.random() * COLORS.length)],
      hair: cleanLook(p.hair) ?? randomLook(Math.random),
    };
  } catch {
    return { name: "", color: COLORS[0], hair: "cap" };
  }
}
let profile = loadProfile();
/** The last finished day of my latest game, to go on with later. */
const SAVE_KEY = "bros.save";
function loadSave(): SaveGame | null {
  try {
    return cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY) ?? "null"));
  } catch {
    return null;
  }
}
function keepSave(save: SaveGame | null) {
  try {
    if (save) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    else localStorage.removeItem(SAVE_KEY);
  } catch {}
}
/** A fresh lobby with the code of my saved game was opened again: the host brings the game back. */
function bringBack(state: RoomState) {
  const save = loadSave();
  if (save?.code === state.code && state.phase === "lobby" && state.game === 0 && !state.resume && state.hostId === me) send({ t: "restore", save });
}
const saveProfile = () => {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {}
};

/* ================================================================== */
/* helpers                                                            */
/* ================================================================== */

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => stage.querySelector<T>(sel);
const now = () => (conn ? conn.serverNow() : Date.now());
const player = (id: string | null | undefined) => S?.players.find((p) => p.id === id);
const meP = () => player(me);
const isHost = () => S?.hostId === me;
/** I'm on this call, alone or as one of two. */
const onCall = (c: CallView, id: string) => c.playerId === id || c.duo?.id === id;
const myCall = () => S?.calls.find((c) => onCall(c, me) && !c.ended);
const nameOf = (id: string) => (id === "paul" ? world().intern.name : esc(player(id)?.name ?? "?"));
/** Nobody else is here (except Paul the intern). */
const alone = () => !!S && !S.finale && S.players.filter((p) => p.connected).length === 1;
const myHack = () => S?.hacks.find((h) => h.playerId === me);
const first = shortName;
/** Callers, schemes and shop in the language of the room. */
const world = () => pack(S?.lang ?? uiLang());
/** A sentence the callers should understand: in the language of the room, not of the menus. */
const W = (de: string, en: string) => tr(S?.lang ?? uiLang(), de, en);
/** The levels carry both names. */
const levelName = (n: number) => LEVELS[Math.max(1, Math.min(LEVELS.length, n)) - 1][uiLang()];
const look = () => ({ color: profile.color, hair: profile.hair, hat: wornHat(), level: level(), pin: wornPin() });
/** The badge somebody wears. */
const pinned = (id: string) => { const x = badgeOf(id); return x ? `<span class="pin" title="${esc(x[uiLang()].title)}">${art.medal(x, 34)}</span>` : ""; };
const avatar = (p: Pick<PlayerView, "color" | "hair" | "hat">, w: number) => `<span>${art.bro(p.color, p.hair, w, p.hat)}</span>`;
const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** On a phone the game gets its own layout with big buttons (one column, or two when held sideways); otherwise the 1280×720 stage is scaled. */
let phone = false;
/** A phone held sideways: the same big buttons, but two columns. */
let wide = false;
function fit() {
  const view = window.visualViewport;
  // (not innerWidth: phones widen it when something sticks out)
  const { clientWidth: w, clientHeight: full } = document.documentElement;
  const h = Math.min(full, view?.height ?? full); // without the keyboard
  const typing = document.activeElement instanceof HTMLInputElement;
  // the keyboard makes the window flat: that is no reason to change the layout
  wide = (w >= full && full < 520 && w < 1100 && matchMedia("(pointer: coarse)").matches) || (wide && typing && w > 500);
  phone = wide || (w < full && w < 900) || (phone && typing && w < 900);
  document.body.classList.toggle("wide", wide);
  document.body.classList.toggle("phone", phone);
  if (phone) {
    // sideways the height decides, so that every screen has 420 points of it
    const width = wide ? Math.round(w / (Math.max(full, 300) / 420)) : w < 600 ? 420 : 600;
    const s = w / width;
    stage.style.width = `${width}px`;
    stage.style.height = `${h / s}px`;
    stage.style.transform = `translateY(${view?.offsetTop ?? 0}px) scale(${s})`;
    document.body.classList.toggle("kb", typing && h < full * 0.72);
  } else {
    stage.style.width = stage.style.height = "";
    stage.style.transform = `translate(-50%, -50%) scale(${Math.min(w / 1280, full / 720)})`;
  }
}
window.addEventListener("resize", fit);
window.visualViewport?.addEventListener("resize", fit);
window.visualViewport?.addEventListener("scroll", fit);
document.addEventListener("focusout", () => setTimeout(fit, 50));
fit();


/** Somebody used the soundboard: also visible without sound. */
function float(emoji: string, name: string) {
  const el = document.createElement("div");
  el.className = "floaty";
  el.style.left = `${20 + Math.random() * 60}%`;
  el.innerHTML = `<span>${emoji}</span><b>${esc(name)}</b>`;
  ($("#toasts")?.parentElement ?? document.body).append(el);
  setTimeout(() => el.remove(), 2400);
}

/** What's playing: calm outside the shift, lift music at work, and it gets tense at the end. */
function tune(): Tune {
  if (!S) return "lounge";
  if (S.phase === "swap" || S.phase === "post" || S.phase === "paper") return "office";
  if (spotRuns()) return /[1-9a-f]/.test(S.jingle) ? "ours" : "hold";
  if (S.phase === "rush") return S.rush?.stage === "play" ? (S.rush.lives <= 1 || S.rush.combo >= 15 ? "tension" : "office") : "lounge";
  if (S.phase === "escape") return S.escape?.stage === "play" ? (S.escape.endsAt - now() < 60_000 ? "tension" : "night") : "lounge";
  if (S.phase === "sing") return S.sing?.stage === "ready" || S.sing?.stage === "sing" ? "" : "lounge"; // we are the music
  if (S.phase === "flight") return S.flight?.stage === "fly" ? "office" : "lounge";
  if (S.phase === "repair") return S.repair?.stage === "fix" ? (S.repair.endsAt - now() < 45_000 ? "tension" : "office") : "lounge";
  if (S.phase === "meeting" || S.phase === "verdict") return "tension";
  if (S.phase !== "day") return "lounge";
  if (S.happening?.id === "blackout") return ""; // no power, no music
  if (myCall()?.offer) return "hold";
  // somebody is waiting, and nobody here is on the phone: that's our own music
  if (S.hold && !S.finale && !myCall() && !myHack() && S.queue.length && S.dayEndsAt - now() >= 30_000) return "ours";
  return S.finale || S.dayEndsAt - now() < 30_000 ? "tension" : S.night ? "night" : "office";
}

function showSound() {
  const box = $("#overlay")!;
  const rows = () =>
    ([
      ["all", isMuted() ? "🔇" : "🔊", L("Ton", "Sound"), !isMuted(), L("Alles, auch das Soundboard", "Everything, the soundboard included")],
      ["music", "🎵", L("Musik", "Music"), musicOn() && !isMuted(), L("Fahrstuhl-Gedudel und Warteschleife", "Lift music and hold music")],
      ...(canSpeak() ? [["voice", "🗣️", L("Stimmen", "Voices"), voiceOn() && !isMuted(), L("Die Anrufer sprechen laut", "The callers talk out loud")]] : []),
    ] as [string, string, string, boolean, string][])
      .map(([id, em, name, on, about]) => `<button type="button" class="srow ${on ? "on" : ""}" data-snd="${id}" role="switch" aria-checked="${on}" ${id !== "all" && isMuted() ? "disabled" : ""}><span>${em}</span><div><b>${name}</b><small>${about}</small></div><i>${on ? L("an", "on") : L("aus", "off")}</i></button>`)
      .join("");
  box.innerHTML = `<div class="overlay"><div class="dim" data-snd="close"></div><div class="panel modal snd" role="dialog" aria-label="${L("Ton", "Sound")}"><button type="button" class="btn xs ghost tut-skip" data-snd="close">✕</button><h2>🎧 ${L("Ton", "Sound")}</h2><div class="srows">${rows()}</div></div></div>`;
  box.firstElementChild!.addEventListener("click", (e) => {
    const what = (e.target as HTMLElement).closest<HTMLElement>("[data-snd]")?.dataset.snd;
    if (!what) return;
    if (what === "close") return void (box.innerHTML = "");
    if (what === "all") toggleMute();
    if (what === "music") toggleMusic();
    if (what === "voice") toggleVoice();
    sfx.tap();
    box.querySelector(".srows")!.innerHTML = rows();
    render();
  });
}
const soundButton = (size = "xs") => `<button type="button" class="btn ${size} ghost" data-act="sound" title="${L("Ton, Musik und Stimmen", "Sound, music and voices")}" aria-label="${L("Ton, Musik und Stimmen", "Sound, music and voices")}">${isMuted() ? "🔇" : "🔊"}</button>`;

function toast(text: string, kind: "" | "good" | "bad" = "") {
  const box = $("#toasts");
  if (!box) return;
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.textContent = text;
  box.append(el);
  setTimeout(() => el.remove(), 3400);
}

/** New badges: one after the other, bigger than the usual messages. */
function celebrate(won: Badge[]) {
  won.forEach((b, i) => setTimeout(() => {
    const box = $("#toasts");
    if (!box) return;
    if (phone) box.querySelectorAll(".medal").forEach((x) => x.remove()); // one at a time, there's little room
    sfx.badge();
    const el = document.createElement("div");
    el.className = "toast medal";
    el.innerHTML = `${art.medal(b, 62)}<div><small>${L("Neues Abzeichen", "New badge")}</small><b>${esc(b[uiLang()].title)}</b><span>${esc(b[uiLang()].how)}</span></div>`;
    box.append(el);
    setTimeout(() => el.remove(), phone ? 3600 : 5200);
  }, 500 + i * (phone ? 2600 : 1500)));
}

/* ================================================================== */
/* connection                                                         */
/* ================================================================== */

function join(code: string) {
  conn?.close();
  busy = true;
  renderTitleError(L("Verbinde…", "Connecting…"));
  conn = new Connection(code, { ...profile, ...look(), name: profile.name || funName, lang: uiLang(), week: weekScore(mondayOf(dateOf(Date.now()))) }, {
    onBeat: flightBeat,
    onWelcome(you, state) {
      busy = false;
      const lost = !!S && S.phase !== "lobby" && state.phase === "lobby" && state.game === 0;
      me = you;
      S = state;
      watchNothing();
      watchState(state, me);
      titleError = "";
      tellToki(state.code);
      render();
      bringBack(state);
      if (state.phase === "lobby" && state.hostId === you && !state.game && !state.resume && JSON.stringify(state.decor) === JSON.stringify(PLAIN_DECOR) && JSON.stringify(career.decor) !== JSON.stringify(PLAIN_DECOR)) send({ t: "decor", decor: career.decor });
      if (state.phase === "lobby" && state.hostId === you && !state.game && !state.resume && state.logo === NO_LOGO && career.logo !== NO_LOGO) send({ t: "logo", px: [...career.logo].map((_, i) => pixel(i, paintAt(career.logo, i))) });
      if (wantsDaily && state.phase === "lobby") send({ t: "settings", mode: "daily" });
      wantsDaily = false;
      // somebody's very first shift: gently
      if (firstShift() && isHost() && state.phase === "lobby" && state.game === 0 && !state.resume && state.players.length === 1) send({ t: "settings", difficulty: "easy" });
      // the server was restarted, and our browsers opened the room again
      if (lost) {
        const save = loadSave();
        toast(save?.code === state.code ? L(`💾 Der Server wurde neu gestartet. Weiter nach Tag ${save.day}!`, `💾 The server was restarted. On after day ${save.day}!`) : L("🔌 Der Server wurde neu gestartet. Ihr seid zurück in der Lobby.", "🔌 The server was restarted. You're back in the lobby."), "good");
      }
    },
    onSave: keepSave,
    onState(state) {
      listen(state);
      S = state;
      celebrate(watchState(state, me));
      meet(state, me);
      render();
    },
    onReconnecting(on) {
      document.getElementById("reconnect")?.classList.toggle("on", on);
    },
    onEvent: onEvent,
    onSecret(next) {
      secret = next;
      clearTimeout(moleTimer);
      // the buttons wake up when the next disruption is ready
      if (next?.mole) moleTimer = window.setTimeout(() => S && render(), Math.max(50, next.readyAt - now() + 60));
      if (S) render();
    },
    onCard(next) {
      swapCard = next;
      if (S?.phase === "swap") render();
    },
    onClosed(reason) {
      busy = false;
      document.getElementById("reconnect")?.classList.remove("on");
      const msg = {
        not_found: L("Diesen Raum gibt es nicht (mehr). Prüf den Code.", "This room doesn't exist (anymore). Check the code."),
        full: L(`Der Raum ist voll (${RULES.maxPlayers} von ${RULES.maxPlayers}).`, `The room is full (${RULES.maxPlayers} of ${RULES.maxPlayers}).`),
        offline: L("Keine Verbindung zum Spielserver. Versuch es gleich nochmal.", "No connection to the game server. Try again in a moment."),
        replaced: L("Du hast den Raum in einem anderen Fenster geöffnet.", "You opened the room in another window."),
        restarted: L("Der Raum ist nicht mehr da: Der Spielserver wurde neu gestartet. Erstellt einfach einen neuen.", "The room is gone: the game server was restarted. Just open a new one."),
      }[reason];
      leave(msg);
    },
  });
}

/** Opens a new room and joins it as host (the big button and Toki's "Invite friends"). */
async function createAndJoin(again?: string) {
  if (busy || S) return;
  busy = true;
  renderTitleError(L("Raum wird erstellt…", "Creating a room…"));
  const slow = setTimeout(() => busy && renderTitleError(L("Der Spielserver wacht gerade auf. Das kann bis zu einer Minute dauern…", "The game server is waking up. This can take up to a minute…")), 4000);
  try {
    const code = await createRoom(again);
    clearTimeout(slow);
    join(code);
  } catch (err) {
    clearTimeout(slow);
    busy = wantsDaily = false;
    titleError = (err as Error).message === "rate_limited" ? L("Zu viele neue Räume. Warte kurz.", "Too many new rooms. Wait a moment.") : L("Keine Verbindung zum Spielserver.", "No connection to the game server.");
    renderTitleError(titleError);
  }
}

function leave(error = "") {
  hush();
  listenId = null;
  secret = null;
  swapCard = null;
  workshop = null;
  pickRole = "";
  conn?.close();
  conn = null;
  S = null;
  me = "";
  lastCallId = null;
  resultCall = null;
  titleError = error;
  stopPrank();
  tellToki(null);
  render();
}

function send(msg: Parameters<Connection["send"]>[0]) {
  conn?.send(msg);
}

/** Plays a sound when a phone starts ringing or the caller reacts to me. */
function listen(next: RoomState) {
  if (next.phase === "day" && next.queue.length > heard.queue) sfx.ring();
  heard.queue = next.queue.length;
  const c = next.calls.find((x) => onCall(x, me) && !x.ended);
  const n = c?.messages.length ?? 0;
  if (c && n > heard.msgs) {
    const mine = [...c.messages].reverse().find((m) => m.from === "player" && m.playerId === me);
    if (mine?.delta !== undefined && c.messages.at(-1)?.from === "caller") (mine.delta >= 0 ? sfx.up : sfx.down)();
  }
  heard.msgs = n;

  // the caller speaks: on my call, on the call I listen to, and the last words of a call that just ended
  const voiced = c ?? next.calls.find((x) => x.id === listenId) ?? next.calls.find((x) => x.id === heard.callId);
  if (voiced) {
    const latest = voiced.messages.reduce((t, m) => Math.max(t, m.at), 0);
    if (voiced.id !== heard.callId) {
      heard.callId = voiced.id;
      heard.lastAt = voiced.playerId === me ? 0 : latest; // listening in starts now, my own call from the greeting
    }
    const fresh = voiced.messages.filter((m) => m.from === "caller" && m.at > heard.lastAt);
    if (fresh.length) {
      if (voiced.pair) fresh.forEach((m, i) => speak(voiced.pair![m.half ?? 0].id, m.text, next.lang, i > 0));
      else speak(voiced.personaId, fresh.map((m) => m.text).join(" "), next.lang);
      if (voiceOn() && !hinted("voice")) toast(L("🗣️ Die Anrufer sprechen laut. Ausschalten mit 🗣️ oben.", "🗣️ The callers talk out loud. Turn it off with 🗣️ at the top."));
    }
    heard.lastAt = Math.max(heard.lastAt, latest);
  } else if (heard.callId) {
    heard.callId = "";
  }

  // a colleague whispers me a tip
  const tips = c?.whispers ?? [];
  const newest = tips.reduce((t, w) => Math.max(t, w.id), 0);
  if (newest > heard.whisper && tips.some((w) => w.id > heard.whisper && !w.used)) sfx.whisper();
  heard.whisper = Math.max(heard.whisper, newest);

  // a colleague wants to put a call through, and I'm free
  const offers = c ? "" : next.calls.filter((x) => x.offer && x.offer.byId !== me).map((x) => x.id).join();
  if (offers && offers !== heard.offers) sfx.ring();
  heard.offers = offers;

  // Radio Coo: the jingle for everybody, the voice only for whoever isn't on the phone
  if (next.radio && next.radio.until !== heard.radio) {
    heard.radio = next.radio.until;
    sfx.jingle();
    if (!next.calls.some((c) => !c.ended && (c.playerId === me || c.duo?.id === me))) speak("gudrun", next.radio.text, next.lang);
  }
  // something happens in the office
  const h = next.happening;
  if (h && h.startedAt !== heard.happening) {
    heard.happening = h.startedAt;
    sfx.alarm();
    if (!h.inspect) toast(`${h.emoji} ${h.title}`, h.id === "boss" || h.id === "blackout" || h.id === "pigeon" ? "bad" : "good");
  }
}

/** When the list of ringing phones last changed. */
let queueMoved = 0;
let queueKey = "";
function onEvent(e: GameEvent) {
  celebrate(watchEvent(e, me));
  const mine = "playerId" in e && e.playerId === me;
  const who = "playerId" in e ? player(e.playerId)?.name ?? L("Jemand", "Someone") : "";
  const about = "callId" in e ? S?.calls.find((c) => c.id === e.callId)?.personaId : undefined;
  switch (e.kind) {
    case "paid":
      if (about) convinced(about);
      {
        const id = S?.calls.find((c) => c.id === e.callId)?.schemeId ?? "";
        if (isCustom(id) && invented(id, e.amount)) toast(`🎁 ${L("Perfekte Erfindung! Neu für deinen Kopf: Geistesblitz", "Perfect invention! New for your head: bright idea")}`, "good");
      }
      sfx.cash();
      toast(L(`💸 ${mine ? "Du hast" : `${who} hat`} ${e.amount} Bro-Bucks von ${first(e.name)} geholt!`, `💸 ${mine ? "You" : who} got ${e.amount} Bro-Bucks from ${first(e.name)}!`), "good");
      break;
    case "lost":
      if (mine && e.outcome !== "dropped") sfx.hangup();
      if (e.outcome !== "dropped") toast(L(`📴 ${first(e.name)} hat bei ${mine ? "dir" : who} aufgelegt.`, `📴 ${first(e.name)} hung up on ${mine ? "you" : who}.`), "bad");
      break;
    case "intel": {
      const secret = about && world().persona(about)?.intel.find((i) => i.label === e.label);
      if (about && secret) foundIntel(about, secret.id);
      sfx.intel();
      toast(L(`🔓 ${e.intern ? `${world().intern.name} hat` : mine ? "Du hast" : `${who} hat`} Intel gefunden!`, `🔓 ${e.intern ? world().intern.name : mine ? "You" : who} found intel!`), "good");
      break;
    }
    case "spot":
      watchSpot(e.cut);
      break;
    case "poached":
      sfx.down();
      toast(`🏁 ${L(`Schwipp & Schwager haben ${first(e.name)} weggeschnappt!`, `Cuz & Cousin have got ${first(e.name)}!`)} (+${e.amount} BB ${L("für die drüben", "for them")})`, "bad");
      break;
    case "snatched":
      sfx.up();
      toast(`🏁 ${L(`${first(e.name)} zurückgeschnappt! Zahlt 25 % mehr.`, `Snatched ${first(e.name)} back! They pay 25% more.`)}`, "good");
      break;
    case "missed":
      toast(L(`☎️ ${first(e.name)} hat zu lange gewartet und aufgelegt.`, `☎️ ${first(e.name)} waited too long and hung up.`), "bad");
      break;
    case "mission":
      sfx.cash();
      toast(`🎯 ${L("Tagesaufgabe geschafft!", "Daily task done!")} +${e.reward} Bro-Bucks`, "good");
      break;
    case "exposed":
      if (about && exposedBaiter(about)) toast(`🎁 ${L("Neu für deinen Kopf: Katzenohren!", "New for your head: cat ears!")}`, "good");
      toast(`🕵️ ${L("Scambaiter enttarnt!", "Scambaiter exposed!")} +${e.bonus} Bro-Bucks`, "good");
      break;
    case "baited":
      showBaiter(e.name, e.penalty, who);
      break;
    case "curio": {
      const x = curioOf(e.id);
      if (!x) break;
      if (e.price) {
        sfx.cash();
        krimsSays = KRIMS[uiLang()].sold[Math.floor(Math.random() * 3)];
        toast(`👒 ${x.emoji} ${x.name[uiLang()]}: +${e.price} Bro-Bucks`, "good");
      } else {
        sfx.intel();
        toast(`🏺 ${mine ? L("Du hast", "You have") : `${who} ${L("hat", "has")}`} ${L("ein Stück für die Vitrine", "a piece for the cabinet")}: ${x.emoji} ${x.name[uiLang()]}`, "good");
      }
      break;
    }
    case "paul":
      (e.amount ? sfx.cash : sfx.oops)();
      toast(`🧑‍🎓 ${e.text}`, e.amount ? "good" : "bad");
      break;
    case "word":
      sfx.cash();
      toast(`📻 ${e.word}! ${mine ? L("Du gewinnst", "You win") : `${who} ${L("gewinnt", "wins")}`} ${e.prize} Bro-Bucks!`, "good");
      break;
    case "motto":
      sfx.cash();
      toast(`${e.text} +${e.prize} Bro-Bucks`, "good");
      break;
    case "bought":
      toast(`🛒 ${L("Gekauft", "Bought")}: ${world().item(e.itemId)?.title ?? e.itemId}`, "good");
      break;
    case "chief":
      // the others read it in the chat; on a phone every message covers the call
      if (e.to !== "all" && e.to !== me && !(e.to === "crew" && S?.chief?.playerId !== me)) break;
      (e.good ? sfx.up : sfx.down)();
      toast(`${e.emoji} ${e.text}`, e.good ? "good" : "bad");
      break;
    case "cool":
      sfx.fan();
      float("💨", who);
      break;
    case "erupt":
      sfx.erupt();
      float("🌋", e.burned ? `−${e.burned} Bro-Bucks` : L("RUMMS!", "BOOM!"));
      document.body.classList.add("erupt");
      setTimeout(() => document.body.classList.remove("erupt"), 1100);
      break;
    case "sing":
      heardSinging(e);
      break;
    case "decor": {
      const x = decorItem(e.part, e.id)!;
      sfx.poke();
      if (mine) decorate({ [e.part]: e.id });
      if ($(".decor-modal")) {
        decorLine = decorSays(e.part, e.id);
        decorShown = ""; // drawn anew with the next state
      } else if (!mine) toast(`🎨 ${L(`${who} hat renoviert`, `${who} has redecorated`)}: ${x.name[uiLang()]}`);
      break;
    }
    case "snack": {
      const x = snackOf(e.id)!;
      sfx.poke();
      toast(mine ? `${x.emoji} ${L("Mampf! Sag etwas.", "Munch! Say something.")}` : `${x.emoji} ${who} ${L("isst", "is eating")}: ${x.name[uiLang()]}`, mine ? "good" : "");
      break;
    }
    case "piece":
      sfx.intel();
      toast(`🗺️ ${L(`Ein Stück Schatzkarte! ${e.n} von 4. Tippt im Büro auf die Karte.`, `A piece of a treasure map! ${e.n} of 4. Tap the map at the office.`)}`, "good");
      break;
    case "dug": {
      const x = roomOf(e.room)!;
      if (e.amount) sfx.fireworks();
      else sfx.oops();
      toast(e.amount ? `🏆 ${L("DER SCHATZ", "THE TREASURE")}! ${x.name[uiLang()]}: +${e.amount} BB` : `⛏️ ${x.name[uiLang()]}: ${x.junk[uiLang()]}`, e.amount ? "good" : "");
      break;
    }
    case "built": {
      const p = projectOf(e.id)!;
      if (e.mishap >= 0) {
        sfx.oops();
        toast(`🚧 ${MISHAPS[e.mishap][uiLang()]} −${e.cost} BB`, "bad");
      } else {
        (e.stage >= PROJECT.costs.length ? sfx.fireworks : sfx.cash)();
        toast(`${p.emoji} ${e.stage >= PROJECT.costs.length ? p.done[uiLang()] : `${L("Fertig", "Finished")}: ${p.stages[e.stage - 1].name[uiLang()]}`}`, "good");
      }
      break;
    }
    case "photo":
      // whoever has nothing else open joins in; everybody else hears about it
      if (!$(".photo-modal") && !$("#overlay")?.innerHTML && S && S.phase !== "day") openBooth();
      if ($(".photo-modal")) booth?.shoot({ bomb: e.bomb, seed: e.seed, guest: e.guest });
      else toast(L(`📸 ${who} macht ein Teamfoto!`, `📸 ${who} is taking a team photo!`));
      break;
    case "emote": {
      const x = EMOTES.find((y) => y.id === e.id);
      if (x && (moveBro(e.playerId, x.id, x.emoji) || mine)) sfx.tap();
      break;
    }
    case "pressed":
      playPrank(e.prank);
      toast(`🔴 ${mine ? L("Du hast es getan!", "You did it!") : L(`${who} hat gedrückt!`, `${who} pressed it!`)} ${prankOf(e.prank)!.say[uiLang()]}`, "bad");
      break;
    case "resisted":
      sfx.fireworks();
      toast(`🔴 ${L(`Widerstanden! Bruno zahlt ${e.amount} BB.`, `You resisted! Bruno pays ${e.amount} BB.`)}`, "good");
      break;
    case "guess":
      if (e.result === "right") {
        sfx.badge();
        toast(`🕯️ ${mine ? L(`Erkannt: ${e.name}!`, `Recognised: ${e.name}!`) : L(`${who} hat ${e.name} erkannt!`, `${who} recognised ${e.name}!`)} ${e.candles}/${GHOST.candles}`, "good");
      } else if (e.result === "wrong") {
        sfx.oops();
        toast(`💨 ${L(`Falsch geraten, es ist ${e.name}. Pffft!`, `Wrong guess, it's ${e.name}. Pffft!`)}`, "bad");
      }
      break;
    case "tape": {
      const n = e.name;
      if (e.what === "trap") {
        sfx.oops();
        toast(`🪤 ${L(`${who} ist auf «${n}» hereingefallen. Ein Callcenter! ${e.amount ? `−${e.amount} BB` : "Zum Glück ist die Kasse leer."}`, `${who} fell for “${n}”. A call centre! ${e.amount ? `−${e.amount} BB` : "Luckily, the till is empty."}`)}`, "bad");
      } else if (e.what === "smart") toast(`🗑️ ${L(`${n}? Durchschaut! +${e.amount} BB`, `${n}? Saw right through it! +${e.amount} BB`)}`, "good");
      else if (e.what === "hush") {
        sfx.cash();
        toast(`🤫 ${L(`Bruno zahlt ${who} Schweigegeld: +${e.amount} BB`, `Bruno pays ${who} hush money: +${e.amount} BB`)}`, "good");
      } else if (e.what === "busy" && mine) toast(L(`☎️ Besetzt: ${n} telefoniert gerade.`, `☎️ Engaged: ${n} is on the phone right now.`));
      break;
    }
    case "five": {
      const them = e.to === "paul" ? world().intern.name.split(" ").at(-1)! : (player(e.to)?.name ?? "?");
      if (e.hit) {
        sfx.clap();
        moveBro(e.playerId, "five", "🙌");
        moveBro(e.to, "five", "🙌");
        toast(`🙌 High Five! ${who} & ${them}${e.bonus ? ` · ${L("alle Anrufer", "all callers")} +${e.bonus} 💗` : ""}`, "good");
      } else {
        moveBro(e.playerId, "wave", "✋");
        if (e.missed) {
          sfx.oops();
          moveBro("paul", "palm", "💡");
          toast(L("🧑‍🎓 Paul hat danebengeschlagen. Die Lampe hat auch Ja gesagt.", "🧑‍🎓 Paul missed. The lamp said yes, though."));
        } else if (e.to === me) toast(L(`✋ ${who} will ein High Five! Tipp zurück!`, `✋ ${who} wants a high five! Tap back!`), "good");
        else if (mine) toast(L(`✋ Deine Hand ist oben. ${them} hat ${FIVE.seconds} Sekunden.`, `✋ Your hand is up. ${them} has ${FIVE.seconds} seconds.`));
      }
      break;
    }
    case "horn":
      horns[e.id]?.();
      float(HORNS.find((x) => x.id === e.id)?.emoji ?? "📣", who);
      break;
    case "poke":
      if (!$("#office-room")) break;
      sfx.poke();
      chatterAt = Date.now() + 12_000;
      pokeThing(stage, e.id, lineOf(e.id, e.line, S));
      // on a phone the armchair may be further down
      if (e.id === "visitor" && phone) toast(`🛋️ ${first(world().persona(S?.visitor?.id ?? "")?.name ?? "")}: ${qu(lineOf(e.id, e.line, S))}`);
      break;
    case "sabotage":
      sfx.alarm();
      toast(`${e.emoji} ${e.text}!`, "bad");
      break;
    case "filtered":
      toast(L("🚫 Links, Codes und Nummern sind im Chat nicht erlaubt.", "🚫 Links, codes and numbers aren't allowed in the chat."), "bad");
      break;
  }
}

/* ================================================================== */
/* screens                                                            */
/* ================================================================== */

interface Mounted {
  key: string;
  update(): void;
}
let screen: Mounted | null = null;

/** Draws the current screen; `again` builds it from scratch (after a change of language). */
/** Draws only what has changed: a button that is replaced while somebody presses it would swallow the click. */
const drawnAs = new WeakMap<Element, string>();
function put(el: Element, html: string) {
  if (drawnAs.get(el) === html) return;
  drawnAs.set(el, html);
  el.innerHTML = html;
}
let seenHatch = "";
let quizClosed = "";
/** Once the badges have flown past, so that nobody misses it. */
function hatchSoon(tries: number) {
  setTimeout(() => {
    const box = $("#overlay");
    if (!box || !S?.nest.fresh) return;
    if (tries && (box.innerHTML || $("#toasts")?.childElementCount)) return hatchSoon(tries - 1);
    if (!box.innerHTML) showHatch(box, S, (index, name) => send({ t: "petname", index, name }));
  }, 700);
}
function render(again = false) {
  const key = !S ? "title" : S.phase;
  for (const b of ["moon", "ship", "volcano", "train"]) document.body.classList.toggle(`at-${b}`, S?.branch === b);
  document.body.classList.toggle("night", !!S?.night);
  document.body.style.setProperty("--candles", String(S?.night?.candles ?? 0));
  const ringing = S?.queue.map((q) => q.id).join() ?? "";
  if (ringing !== queueKey) {
    queueKey = ringing;
    queueMoved = Date.now();
  }
  Object.assign(place, { screen: key === "day" && S?.finale ? "finale" : key, day: S?.day ?? 0, players: S?.players.filter((p) => p.connected).length ?? 0 });
  const festive = S ? S.season : seasonOf(new Date());
  art.setFestive(festive);
  art.setStandin(S?.standin ?? "");
  setLogo(S?.logo ?? NO_LOGO);
  if (again || screen?.key !== key) {
    stage.innerHTML = "";
    stage.dataset.screen = key;
    screen = MOUNTS[key]();
    stage.insertAdjacentHTML("beforeend", `<div class="toasts" id="toasts"></div><div id="overlay"></div>`);
    if (festive) stage.insertAdjacentHTML("afterbegin", art.decoration(festive));
  }
  screen.update();
  if ($(".photo-modal")) booth?.update();
  if (painter) S!.phase === "day" ? painter.close() : painter.update();
  if (breakRoom) S!.phase === "lobby" || S!.phase === "shop" || S!.phase === "review" ? breakRoom.update() : breakRoom.close();
  if ($(".hunt") && S) drawMap($("#overlay")!, S, isHost(), esc);
  // the quiz lies on top for everybody, until they close it
  if (S?.quiz && quizClosed !== `${S.code}:${S.day}`) {
    if ($("#overlay") && (!$("#overlay")!.innerHTML || $(".quiz"))) drawQuiz($("#overlay")!, S, me, esc);
    tickTimers();
  }
  // the egg: once per hatching, and only if nothing else lies on top
  const born = S?.nest.fresh ? `${S.code}:${S.day}:${S.nest.fresh.index}` : "";
  if (born && born !== seenHatch) {
    seenHatch = born;
    hatchSoon(16);
  }
  if (S && $(".decor-modal") && decorShown !== JSON.stringify(S.decor)) showDecor();
  if (composing && S) composing.box.isConnected && composing.box.querySelector(".cp") ? composing.update(S.jingle) : stopComposing();
  if ($(".course-modal")) S?.courseOffer.length ? showCourses() : ($("#overlay")!.innerHTML = "");
  showHint();
  if (S) meetMates(S.players.filter((p) => p.id !== me && p.week).map((p) => ({ ...p.week!, name: p.name, color: p.color, hair: p.hair, hat: p.hat })), S.today);
  // a new shift with a mole: everybody learns which side they are on
  if (secret?.fresh && S?.phase === "day" && S.day === secret.day) {
    secret.fresh = false;
    showSecret(secret.mole);
  }
  // New Year: the end of a shift is midnight
  if (S?.phase === "review" && S.season === "newyear" && greeted !== dayKey()) {
    greeted = dayKey();
    stage.insertAdjacentHTML("beforeend", `<div class="midnight" aria-hidden="true">${art.fireworks(12)}<h1>${L("Prosit Neujahr!", "Happy New Year!")}</h1></div>`);
    sfx.fireworks();
    setTimeout(() => $(".midnight")?.remove(), 6500);
  }
  if (S?.phase === "review" && S.review?.mole && revealed !== dayKey()) {
    revealed = dayKey();
    showMoleResult();
  }
}

/** What Paul says to beginners, above the desk; what to tap next glows. */
let shownHint = "";
function showHint() {
  const box = $("#guide");
  for (const el of document.querySelectorAll(".glow")) el.classList.remove("glow");
  if (!box) return;
  const h = S ? hint(S, me, !!$<HTMLInputElement>("#say")?.value.trim(), resultCall?.outcome ?? null) : null;
  if (h?.target) $(h.target)?.classList.add("glow");
  const text = h?.text ?? "";
  if (text === shownHint && !!text === !!box.innerHTML) return;
  shownHint = text;
  box.innerHTML = h
    ? `<span class="face">${art.intern(44)}</span><p>${esc(text)}</p><button class="btn xs mint" data-act="hintok" data-v="${h.id}">👍<span class="lbl"> ${L("Alles klar", "All right")}</span></button><button class="btn xs ghost" data-act="guideoff" title="${L("Hilfe ausschalten", "Turn off the guide")}" aria-label="${L("Hilfe ausschalten", "Turn off the guide")}">✕</button>`
    : "";
}

const MOUNTS: Record<string, () => Mounted> = { title: mountTitle, lobby: mountLobby, day: mountDay, meeting: mountMeeting, verdict: mountVerdict, review: mountReview, shop: mountShop, ending: mountEnding, evening: () => mountEvening(swapDeps), swap: () => mountSwap(swapDeps), repair: () => mountRepair(repairDeps), post: () => mountPost(postDeps), paper: () => mountPaper(postDeps), flight: () => mountFlight(flightDeps), sing: () => mountSing(singDeps), rush: () => mountRush(rushDeps), escape: () => mountEscape(escapeDeps) };

const swapDeps = {
  stage,
  state: () => S!,
  me: () => me,
  card: () => swapCard,
  world: () => world(),
  send: (msg: Parameters<Connection["send"]>[0]) => send(msg),
  esc: (x: unknown) => esc(x),
  chatPanel: (h: number) => chatPanel(h),
  soundButton: () => soundButton(),
  updateChat: () => updateChat(),
  tickTimers: () => tickTimers(),
  reward: (points: number, won: boolean) => careerStrip(earn(`${S!.code}:${S!.game}:swap`, xpForSwap(points, won), false, won ? ["swap"] : [])),
};

/* ---------------- title ---------------- */

const postDeps = {
  ...swapDeps,
  card: (best: BestLine) => void showCard($("#overlay")!, best, toast).catch(() => toast(L("Das Bild liess sich nicht zeichnen.", "The picture couldn't be drawn."), "bad")),
  reward: (hearts: number, extras: number, most: boolean) => careerStrip(earn(`${S!.code}:${S!.game}:post`, xpForPost(hearts, extras, most), false, most ? ["post"] : [])),
};
const escapeDeps = {
  ...swapDeps,
  now: () => now(),
  reward: (won: boolean, seconds: number, hints: number) => careerStrip(earn(`${S!.code}:${S!.game}:escape`, xpForEscape(won, seconds, hints), false, won ? ["escape"] : [])),
};
const rushDeps = {
  ...swapDeps,
  now: () => now(),
  reward: (score: number, best: number) => `${rushed(score) ? `<p class="hint">🏆 ${L("Neuer persönlicher Rekord!", "A new personal best!")}</p>` : career.rush ? `<p class="hint">${L("Dein Rekord", "Your best")}: ${career.rush}</p>` : ""}${careerStrip(earn(`${S!.code}:${S!.game}:rush`, xpForRush(score), false, best >= 20 ? ["rush"] : []))}`,
};
const singDeps = {
  ...swapDeps,
  now: () => now(),
  reward: (share: number) => careerStrip(earn(`${S!.code}:${S!.game}:sing`, xpForSong(share), false, [])),
};
const flightDeps = {
  ...swapDeps,
  now: () => now(),
  record: () => career.flight,
  reward: (m: number, letters: number) => {
    const best = flew(m);
    return `${best ? `<p class="hint">🏆 ${L("Neuer persönlicher Rekord!", "A new personal best!")}</p>` : ""}${careerStrip(earn(`${S!.code}:${S!.game}:flight`, xpForFlight(m, letters), false, m >= ZONES[2].from ? ["flight"] : []))}`;
  },
};
const repairDeps = {
  ...swapDeps,
  now: () => now(),
  reward: (won: number, rounds: number) => careerStrip(earn(`${S!.code}:${S!.game}:repair`, xpForRepair(won, rounds), false, won === rounds ? ["repair"] : [])),
};

function renderTitleError(text: string) {
  const el = $("#title-err");
  if (el) el.textContent = text;
}

/** The shift of the day, with the days in a row. */
function dailyButton() {
  const today = dateOf(Date.now());
  const row = streak(today);
  const done = career.daily.date === today;
  return `<button type="button" class="btn daily" data-act="daily" title="${L("Die Schicht des Tages: heute für alle gleich", "The shift of the day: the same for everyone today")}">📅<small>${done ? `✔ ${career.daily.best}` : L("Tagesschicht", "Daily shift")}${row > 1 ? ` 🔥${row}` : ""}</small></button>`;
}

/** A saved game waits: the last finished day of my latest game. */
function goOnButton() {
  const save = invited ? null : loadSave();
  if (!save) return "";
  const finale = save.day % FINALE.day === 0 && save.day / FINALE.day > save.weeks;
  const mates = save.totals.map((x) => x.name).filter((n) => n.toLowerCase() !== profile.name.toLowerCase()).slice(0, 3);
  return `<div class="goon"><button type="button" class="btn mint" data-act="goon">💾 ${L("Weiterspielen", "Continue")}: ${finale ? L("Finale", "Finale") : `${L("Tag", "Day")} ${save.day + 1}`}</button>
    <span>💰 ${save.wallet} BB${mates.length ? ` · ${L("mit", "with")} ${esc(mates.join(", "))}` : ""}</span><button type="button" class="x" data-act="forget" title="${L("Spielstand löschen", "Delete saved game")}">✕</button></div>`;
}

const langSwitch = () => `<div class="langs" role="group" aria-label="Language">${LANGS.map((l) => `<button type="button" class="${l === uiLang() ? "on" : ""}" data-act="lang" data-v="${l}">${l === "de" ? "Deutsch" : "English"}</button>`).join("")}</div>`;

function mountTitle(): Mounted {
  stage.innerHTML = `
  <section class="screen title-wrap">
    <div>
      ${langSwitch()}
      <h1 class="bigtitle">Scam with<span>your Bros</span></h1>
      <p class="tagline">${L(`Willkommen bei <b style="color:var(--mustard)">Bros Inc.</b> – dem absurdesten Callcenter der Welt. Erfinde Maschen, quatsch Fantasie-Anrufer weich und überlebe die Bewertung vom Chef.`, `Welcome to <b style="color:var(--mustard)">Bros Inc.</b> – the most absurd call center in the world. Invent schemes, sweet-talk fantasy callers and survive the boss' review.`)}</p>
      <div style="margin-top:22px; display:flex; gap:10px; flex-wrap:wrap">
        <span class="chip">${L("👥 1–8 Spieler", "👥 1–8 players")}</span><span class="chip">${L("🔑 Nur mit Raumcode", "🔑 Room code only")}</span><span class="chip">${L("🧠 Schlaue Anrufer", "🧠 Smart callers")}</span><span class="chip">${L("🍞 100 % fiktiv", "🍞 100% fictional")}</span>
      </div>
      <div class="building">${art.building()}</div>
    </div>
    <form class="panel join-card" data-form="join" autocomplete="off">
      ${invited ? `<div class="invite">${L(`💌 Du bist in Raum <b>${invited}</b> eingeladen!`, `💌 You're invited to room <b>${invited}</b>!`)}</div>` : ""}
      ${goOnButton()}
      <label for="name">${L("Dein Name", "Your name")}</label>
      <input id="name" class="input" maxlength="16" placeholder="${L("z. B.", "e.g.")} ${esc(funName)}" value="${esc(profile.name)}">
      <label>${L("Dein Bro", "Your Bro")}</label>
      <div class="me-row"><button type="button" class="me-pic" id="me-pic" data-act="wardrobe" title="${L("Bro gestalten", "Style your Bro")}" aria-label="${L("Bro gestalten", "Style your Bro")}"></button><div><button type="button" class="btn sm" data-act="wardrobe">🪞 ${L("Bro gestalten", "Style your Bro")}</button><button type="button" class="btn sm ghost" data-act="surprise" title="${L("Überrasch mich", "Surprise me")}" aria-label="${L("Überrasch mich", "Surprise me")}">🎲</button><div class="colors" id="colors"></div></div></div>
      <div class="create-row"><button type="button" class="btn ${invited ? "ghost" : "pink"}" data-act="create">📞 ${invited ? L("Lieber eigenen Raum erstellen", "Open my own room instead") : L("Raum erstellen", "Create a room")}</button>${invited ? "" : dailyButton()}</div>
      <div class="or">${L("– oder mit Code beitreten –", "– or join with a code –")}</div>
      <input id="code" class="input code-in" maxlength="5" placeholder="CODE" value="${esc(linkCode())}" aria-label="${L("Raumcode", "Room code")}">
      <button type="submit" class="btn ${invited ? "pink" : ""}" id="join-btn">${invited ? L(`Raum ${invited} beitreten`, `Join room ${invited}`) : L("Beitreten", "Join")}</button>
      <div class="err" id="title-err" role="status"></div>
      <div class="row two"><button type="button" class="btn ghost sm" data-act="career" title="${L("Karriere, Stufe", "Career, level")} ${level()}">⭐ ${L("Karriere", "Career")} ${level()}${career.unseen ? `<em class="btn-count" title="${L("Neue Abzeichen", "New badges")}">+${career.unseen}</em>` : ""}</button><button type="button" class="btn ghost sm" data-act="tutorial">${L("❓ So geht's", "❓ How to play")}</button><button type="button" class="btn ghost sm fbtn" data-act="feedback" title="Feedback" aria-label="Feedback">💬</button>${soundButton("sm fbtn")}</div>
    </form>
  </section>`;
  const codeIn = $<HTMLInputElement>("#code")!;
  codeIn.addEventListener("input", () => (codeIn.value = codeIn.value.toUpperCase().replace(/[^A-Z0-9]/g, "")));
  if (invited) setTimeout(() => $<HTMLButtonElement>("#join-btn")?.focus(), 0);
  $<HTMLInputElement>("#name")!.addEventListener("input", (e) => {
    nameTouched = true;
    profile.name = (e.target as HTMLInputElement).value.slice(0, 16);
    saveProfile();
  });
  return {
    key: "title",
    update() {
      $("#me-pic")!.innerHTML = art.bro(profile.color, profile.hair, 92, wornHat());
      $("#colors")!.innerHTML = COLORS.slice(0, 6).map((c) => `<button type="button" data-act="color" data-v="${c}" class="${c === profile.color ? "sel" : ""}" style="background:${c}" aria-label="${L("Farbe", "Colour")} ${c}"></button>`).join("");
      renderTitleError(titleError);
    },
  };
}

/* ---------------- shared bits ---------------- */

function chatPanel(height: number) {
  return `<div class="panel teamchat" style="height:${height}px">
    <h3><span>${L("💬 Team-Chat", "💬 Team chat")}</span><span class="horns">${HORNS.map((h) => `<button type="button" data-act="horn" data-v="${h.id}" title="${L(h.de, h.en)}" aria-label="${L(h.de, h.en)}">${h.emoji}</button>`).join("")}</span></h3>
    <div class="tc-msgs scroll" id="tc-msgs"></div>
    <form class="row" data-form="chat" autocomplete="off"><input id="tc-in" class="input" maxlength="200" placeholder="${L("Nachricht ans Team…", "Message to the team…")}"><button class="btn xs">➤</button></form>
  </div>`;
}

function updateChat() {
  const box = $("#tc-msgs");
  if (!box || !S) return;
  const stick = box.scrollHeight - box.scrollTop - box.clientHeight < 30;
  box.innerHTML = S.chat
    .map((m) => {
      if (!m.playerId) return `<div class="sys">${esc(m.text)}</div>`;
      const p = player(m.playerId);
      return `<div><b style="color:${p ? "var(--ink)" : "#888"}">${esc(p?.name ?? "?")}:</b>${esc(m.text)}</div>`;
    })
    .join("");
  if (stick) box.scrollTop = box.scrollHeight;
}

/** Radio Coo is on air. */
const radioCard = () => `<div class="panel boss-tick on-air"><span>${art.dj(54)}</span><p><b>📻 ${L("RADIO GURR", "RADIO COO")} <i>● LIVE</i></b>${esc(S!.radio!.text)}</p></div>`;
/** Paul wants to learn something: two things to choose from. */
function paulAsks(): string {
  const p = S!.paul;
  if (!p?.offer.length) return "";
  const lang = uiLang();
  return `<div class="paul-asks"><span>${art.intern(70)}</span><div><b>🧑‍🎓 ${esc(world().intern.name)} <small>${esc(paulTitle(p.talents.length, lang))}</small> ${ask("paul")}</b><p>${qu(esc(PAUL_ASKS[lang][p.ask]))}</p>
    <div class="paul-two">${p.offer.map((id) => { const x = talentOf(id)!; return `<button data-act="paul" data-v="${id}"><b>${x.emoji} ${esc(x.name[lang])}</b><small>${esc(x.text[lang])}</small></button>`; }).join("")}</div></div></div>`;
}
/** At the office: the word of the hour, and on a phone the radio, too (there is no column beside it). */
const onAirStrip = () => (S!.contest || (phone && S!.radio) ? `<div class="air-strip">${phone && S!.radio && S!.radio.until > now() ? radioCard() : ""}${contestChip(false)}</div>` : "");
/** The word of the hour; a tap puts it into the sentence. */
const contestChip = (inCall: boolean) => (S!.contest && S!.contest.until > now() ? `<${inCall ? `button type="button" data-act="word" data-v="${esc(S!.contest.word)}"` : "div"} class="contest">📻 ${L("Wort der Stunde", "Word of the hour")}: <b>${S!.contest.emoji} ${esc(S!.contest.word)}</b> <em>+${S!.contest.prize} BB</em> <span data-ends="${S!.contest.until}"></span></${inCall ? "button" : "div"}>` : "");

function bossTick() {
  const boss = S!.chief && player(S!.chief.playerId);
  if (S!.radio && S!.radio.until > now()) return radioCard();
  if (S!.standin) return ""; // they have a card of their own
  return `<div class="panel boss-tick"><span>${boss ? bossFace(54) : art.boss(54)}</span><p><b>${boss ? `${L("CHEF", "BOSS")} ${esc(boss.name.toUpperCase())}` : bossName()}</b>${qu(esc(S!.bossLine))}</p></div>`;
}

/* ---------------- lobby ---------------- */

function mountLobby(): Mounted {
  stage.innerHTML = `
  <section class="screen lobby">
    <div class="panel codebox">
      <div class="row"><h2 style="font-size:30px">${L("Dein Raum", "Your room")}</h2><button class="btn ghost xs logo-btn" style="margin-left:auto" data-act="logo" id="logo-btn"></button></div>
      <div class="code-big" id="code-big"></div>
      <div class="row tools"><button class="btn ghost sm" data-act="copy">${L("📋 Kopieren", "📋 Copy")}</button><button class="btn ghost sm" data-act="career" title="${L("Karriere", "Career")}" aria-label="${L("Karriere", "Career")}">⭐ ${level()}</button><button class="btn ghost sm" data-act="tutorial" title="${L("So geht's", "How to play")}">❓</button><button class="btn ghost sm" data-act="feedback" title="Feedback" aria-label="Feedback">💬</button>${soundButton("sm")}<button class="btn ghost sm" data-act="leave" title="${L("Raum verlassen", "Leave room")}">🚪</button></div>
      <p class="hint">${inToki ? L("Teile den Code oder nutze «Invite friends» auf Toki. ", "Share the code or use “Invite friends” on Toki. ") : ""}${L("Freunde treten nur mit diesem Code bei. Es gibt keine öffentlichen Räume und kein Matchmaking.", "Friends join with this code only. There are no public rooms and no matchmaking.")}</p>
      <div class="steps" id="how"></div>
      <div style="margin-top:auto; display:flex; flex-direction:column; gap:10px" id="lobby-start"></div>
    </div>
    <div class="panel players">
      <div class="row"><h1 style="font-size:40px">${L("Die Belegschaft", "The staff")}</h1><span class="staff-fun">${tossButton()}<button class="btn ghost xs" data-act="photo" title="${L("Teamfoto", "Team photo")}" aria-label="${L("Teamfoto", "Team photo")}">📸 <span class="lbl">${L("Teamfoto", "Team photo")}</span></button><button class="btn ghost xs" data-act="compose" title="${L("Warteschleife komponieren", "Compose the hold music")}" aria-label="${L("Warteschleife komponieren", "Compose the hold music")}">🎹 <span class="lbl">${L("Warteschleife", "Hold music")}</span></button></span><span class="chip" id="count"></span></div>
      <div class="pgrid" id="pgrid"></div>
      <div class="bossbox" id="bossbox"></div>
      ${chatPanel(0).replace('class="panel teamchat" style="height:0px"', 'class="teamchat" style="flex:1; min-height:0; height:auto; border:3px solid var(--ink); border-radius:14px; background:#fff"')}
    </div>
  </section>`;
  return {
    key: "lobby",
    update() {
      const s = S!;
      $("#code-big")!.textContent = s.code;
      put($("#logo-btn")!, `${s.logo === NO_LOGO ? "🖌️" : logoSvg(s.logo, 26)} ${L("Firmenlogo", "Company logo")}`);
      const online = s.players.filter((p) => p.connected);
      $("#count")!.textContent = `${online.length} / ${RULES.maxPlayers}`;
      const cards = online.map(
        (p) => `<div class="pcard ${p.id === me ? "me" : ""}" data-act="bro" data-v="${p.id}" data-bro="${p.id}" role="button" title="${p.id === me ? L("Das bist du: Mach eine Geste", "That's you: make a gesture") : L("High Five!", "High five!")}">${p.host ? `<div class="crown">${art.crown()}</div>` : ""}${p.id === me ? `<button type="button" class="me-edit" data-act="wardrobe" title="${L("Bro gestalten", "Style your Bro")}" aria-label="${L("Bro gestalten", "Style your Bro")}">🪞</button>` : ""}${art.bro(p.color, p.hair, online.length > 4 ? 58 : 76, p.hat)}${pinned(p.pin)}<b>${esc(p.name)}${p.id === me ? ` ${L("(du)", "(you)")}` : ""}</b><small class="lvl">⭐${p.level} ${levelName(p.level)}</small>
          <span class="chip" style="background:${p.host ? "var(--mustard)" : "var(--mint)"}">${p.host ? "Host" : L("Bereit", "Ready")}</span></div>`,
      );
      if (online.length === 1) cards.push(`<div class="pcard intern" data-act="bro" data-v="paul" data-bro="paul" role="button" title="${L("High Five!", "High five!")}">${art.intern(76)}<b>${world().intern.name}</b><span class="chip">${L(`Hilft, solange du alleine bist`, `Helps as long as you're alone`)}</span></div>`);
      while (cards.length < RULES.maxPlayers) cards.push(`<div class="pcard empty">${L("Platz frei", "Free seat")}</div>`);
      put($("#pgrid")!, cards.join(""));
      put($("#bossbox")!, `<span style="flex:none">${art.boss(64)}</span><p style="font-size:16px; font-weight:800"><b>${L("CHEF BRUNO BRÜLLMANN:", "BOSS BRUNO BELLOW:")}</b>${qu(esc(s.bossLine))}</p>`);
      const host = player(s.hostId);
      const alone = online.length === 1;
      const swap = s.mode === "swap";
      const daily = s.mode === "daily";
      const repair = s.mode === "repair";
      const post = s.mode === "post";
      const paper = s.mode === "paper";
      const flight = s.mode === "flight";
      const sing = s.mode === "sing";
      const escape = s.mode === "escape";
      const rush = s.mode === "rush";
      const other = swap || daily || repair || post || paper || flight || sing || escape || rush;
      // whoever has worked a few shifts knows how it goes
      $("#how")!.hidden = !other && career.xp >= 250;
      put($("#how")!, swap
        ? `<b class="display" style="font-size:17px">${L("So läuft der Rollentausch", "How role swap works")}</b><br>${L("🎭 Reihum spielt einer den Anrufer, mit einer geheimen Macke<br>✍️ Alle anderen schreiben gleichzeitig ihren besten Satz<br>🥇 Der Anrufer wählt den Sieger, ohne die Namen zu sehen", "🎭 You take turns being the caller, with a secret quirk<br>✍️ Everyone else writes their best sentence at the same time<br>🥇 The caller picks the winner without seeing any names")}`
        : rush
          ? `<b class="display" style="font-size:17px">⚡ ${L("Der heisse Draht", "The Hot Line")}</b><br>${L("☎️ Ein Anrufer, drei Sätze, ein paar Sekunden<br>👀 Die Schilder verraten, was er hören will<br>📴 Wer verdächtig klingt: einfach auflegen<br>🔥 Leben und Serie gehören dem ganzen Team", "☎️ One caller, three sentences, a few seconds<br>👀 The labels tell you what they want to hear<br>📴 Sounds suspicious? Just hang up<br>🔥 Lives and combo belong to the whole team")}`
        : escape
          ? `<b class="display" style="font-size:17px">🔐 ${L("Eingeschlossen!", "Locked In!")}</b><br>${L("🌙 Zwei Uhr nachts, und Bruno hat abgeschlossen<br>🔎 Drei Räume, vier Ziffern, jedes Mal andere Verstecke<br>👯 Teilt euch auf: Was einer findet, gehört allen<br>👤 Alleine geht es auch, Paul hilft am Telefon", "🌙 Two in the morning, and Bruno has locked up<br>🔎 Three rooms, four digits, new hiding places every time<br>👯 Split up: what one finds belongs to all<br>👤 Works alone, too, Paul helps on the phone")}`
        : sing
          ? `<b class="display" style="font-size:17px">🎤 ${L("Warteschleifen-Karaoke", "Hold Music Karaoke")}</b><br>${L("🎵 Vier eigene Lieder, vom Wiegenlied bis «Quote!»<br>👆 Tippt die Silben im Takt, nur dann erklingt die Melodie<br>👯 Jeder hat seine Zeilen, den Refrain singen alle<br>🍅 Das Publikum hat Rosen. Und Tomaten", "🎵 Four songs of our own, from a lullaby to “Quota!”<br>👆 Tap the syllables on the beat, or there won't be a tune<br>👯 Everybody has their own lines, all sing the chorus<br>🍅 The audience has roses. And tomatoes")}`
        : flight
          ? `<b class="display" style="font-size:17px">🐦 ${L("Gudruns Flugstunde", "Gudrun's Flying Lesson")}</b><br>${L("🪶 Jeder steuert genau einen Flügel der Taube<br>🏢 Flattert das Hochhaus hinauf, bis über die Wolken<br>✉️ Briefe einsammeln, Katzen und Balkonen ausweichen<br>👤 Alleine hast du beide Flügel", "🪶 Everybody controls exactly one wing of the pigeon<br>🏢 Flap your way up the tower block and above the clouds<br>✉️ Collect letters, avoid cats and balconies<br>👤 On your own you have both wings")}`
        : paper
          ? `<b class="display" style="font-size:17px">🗞️ ${L("Abendzeitung", "Evening Paper")}</b><br>${L("🙈 Jeder gibt blind ein paar Wörter ab<br>🗞️ Daraus entstehen drei Artikel über euch<br>❤️ Das lustigste Wort bekommt Herzen<br>👤 Alleine hilft Paul mit", "🙈 Everybody hands in a few words blind<br>🗞️ They become three articles about you<br>❤️ The funniest word gets the hearts<br>👤 Alone, Paul helps out")}`
        : post
          ? `<b class="display" style="font-size:17px">📜 ${L("Stille Post", "Pass It On")}</b><br>${L("✍️ Jeder schreibt einen Satz, dann wandert das Blatt<br>🙈 Du siehst nur den Satz davor<br>☎️ Am Schluss hört ein Anrufer alles<br>👤 Alleine schreibt Paul mit", "✍️ Everybody writes a sentence, then the sheet moves on<br>🙈 You only see the sentence before<br>☎️ In the end a caller hears it all<br>👤 Alone, Paul writes with you")}`
        : repair
          ? `<b class="display" style="font-size:17px">🧰 ${L("Technischer Notdienst", "Emergency Service")}</b><br>${L("🔧 Einer sieht ein durchgedrehtes Gerät<br>📖 Die anderen haben nur das Handbuch<br>🎙️ Redet miteinander, bevor es explodiert<br>👤 Alleine siehst du beides", "🔧 One of you sees an appliance gone mad<br>📖 The others only have the manual<br>🎙️ Talk to each other before it blows up<br>👤 Alone you see both")}`
        : daily
          ? `<b class="display" style="font-size:17px">📅 ${L("Die Schicht vom", "The shift of")} ${shortDate(s.today)}</b><br>${L("🌍 Heute haben alle dieselben Anrufer in derselben Reihenfolge<br>⏱ Eine Schicht von 4 Minuten, alleine oder im Team", "🌍 Today everyone gets the same callers in the same order<br>⏱ One shift of 4 minutes, alone or as a team")}${career.daily.date === s.today ? `<br>🏆 ${L("Dein Bestes heute", "Your best today")}: <b>${career.daily.best} BB</b>` : ""}<div class="week-lobby"><b class="display" style="font-size:17px">🏆 ${L("Bro der Woche", "Bro of the week")}</b>${weekList(mondayOf(s.today), 3)}</div>`
          : `<b class="display" style="font-size:17px">${L("So läuft eine Schicht", "How a shift works")}</b><br>
        ${L("☎️ Anrufe annehmen und eine Masche wählen<br>💬 Den Anrufer im Chat überzeugen<br>💻 Kollegen hacken Infos vom Fantasie-PC", "☎️ Take calls and choose a scheme<br>💬 Convince the caller in the chat<br>💻 Colleagues hack info from the fantasy PC")}<br>${s.difficulty === "normal" ? L("🎯 Tagesquote knacken, Chef glücklich machen", "🎯 Reach the quota, make the boss happy") : `${DIFFICULTY[s.difficulty].emoji} <b>${esc(DIFFICULTY[s.difficulty].hint[uiLang()])}</b>`}`);
      put($("#lobby-start")!, `
        ${s.resume ? `<div class="resume"><b>💾 ${L(`Weiter nach Tag ${s.resume.day}`, `On after day ${s.resume.day}`)}</b><span>💰 ${s.resume.wallet} BB${s.resume.names.length ? ` · ${L("Es fehlen noch", "Still missing")}: ${esc(s.resume.names.join(", "))}` : ""}</span>${isHost() ? `<button class="btn xs ghost" data-act="freshstart" title="${L("Lieber von vorne anfangen", "Start from scratch instead")}">✕</button>` : ""}</div>` : modeRow(online.length)}
        <div class="row" style="flex-wrap:wrap; ${other ? "display:none" : ""}">${RULES.dayOptions
          .map((d) =>
            isHost()
              ? `<button class="chip ${s.daySeconds === d ? "on" : ""}" data-act="daylen" data-v="${d}">${L(`⏱ ${d / 60} Min.`, `⏱ ${d / 60} min`)}</button>`
              : s.daySeconds === d ? `<span class="chip">${L(`⏱ Tag: ${d / 60} Min.`, `⏱ Day: ${d / 60} min`)}</span>` : "",
          )
          .join("")}<span class="chip">🎯 ${s.quota} BB</span></div>
        <div class="row" style="flex-wrap:wrap"><span class="sub">🌍 ${L("Anrufer sprechen", "Callers speak")}</span>${LANGS.map((l) => (isHost() ? `<button class="chip ${s.lang === l ? "on" : ""}" data-act="roomlang" data-v="${l}">${l === "de" ? "Deutsch" : "English"}</button>` : s.lang === l ? `<span class="chip">${l === "de" ? "Deutsch" : "English"}</span>` : "")).join("")}</div>
        ${other ? "" : `<div class="row extras">${difficultyRow()}${moleRow(online.length)}${chairRow(online.length)}</div>`}
        ${isHost()
          ? `<button class="btn pink" style="font-size:26px; padding:8px 22px" data-act="start" ${swap && online.length < SWAP.minPlayers ? "disabled" : ""}>▶ ${swap ? L("Rollentausch starten", "Start role swap") : daily ? L("Tagesschicht starten", "Start today's shift") : repair ? L("Zum Einsatz", "Off we go") : paper ? L("Zeitung drucken", "Print the paper") : flight ? L("Abheben!", "Take off!") : sing ? L("Auf die Bühne!", "On stage!") : rush ? L("Leitung frei!", "Open the lines!") : escape ? L("Licht aus!", "Lights out!") : post ? L("Stift raus!", "Pens out!") : s.resume ? L("Weiterspielen", "Continue") : alone ? L("Solo-Schicht starten", "Start solo shift") : L("Schicht starten", "Start shift")}</button>
             <p class="hint start-hint" style="text-align:center">${swap && online.length < SWAP.minPlayers ? L(`Dafür braucht es mindestens ${SWAP.minPlayers} Bros.`, `You need at least ${SWAP.minPlayers} Bros for this.`) : alone ? L("Freunde können auch später noch dazukommen.", "Friends can also join later.") : ""}</p>`
          : `<p class="hint" style="text-align:center; font-size:17px">${L(`Warte, bis ${esc(host?.name ?? L("der Host", "the host"))} die Schicht startet…`, `Wait for ${esc(host?.name ?? L("der Host", "the host"))} to start the shift…`)}</p>`}`);
      updateChat();
    },
  };
}

/** Normal shift or role swap. */
function modeRow(players: number) {
  const s = S!;
  const modes = [["shift", "📞", L("Schicht", "Shift")], ["daily", "📅", L("Heute", "Today")], ["swap", "🎭", L("Tausch", "Swap")], ["repair", "🧰", L("Notdienst", "Repairs")], ["post", "📜", L("Stille Post", "Pass it on")], ["paper", "🗞️", L("Zeitung", "Paper")], ["flight", "🐦", L("Flugstunde", "Flying")], ["sing", "🎤", L("Karaoke", "Karaoke")], ["escape", "🔐", "Escape"], ["rush", "⚡", L("Blitz", "Rush")]] as const;
  if (!isHost()) {
    const mode = modes.find(([id]) => id === s.mode)!;
    return s.mode !== "shift" ? `<div class="row"><span class="chip on">${mode[1]} ${mode[2]}</span></div>` : "";
  }
  return `<div class="modes">${modes.map(([id, em, name]) => `<button class="${s.mode === id ? "on" : ""}" data-act="mode" data-v="${id}"><span>${em}</span>${name}</button>`).join("")}</div>`;
}

/** Cosy, normal or chaos: the host taps through them. */
function difficultyRow() {
  const d = DIFFICULTY[S!.difficulty];
  const text = `${d.emoji} ${d.name[uiLang()]}`;
  if (!isHost()) return S!.difficulty === "normal" ? "" : `<span class="chip on" title="${esc(d.hint[uiLang()])}">${text}</span>`;
  return `<button class="chip ${S!.difficulty === "normal" ? "" : "on"}" data-act="difficulty" title="${esc(d.hint[uiLang()])}" aria-label="${L("Schwierigkeit", "Difficulty")}: ${d.name[uiLang()]}">${text}</button>`;
}

/** The list of the week: me, everybody in this room, and friends I played with before. */
function weekRows(monday: string) {
  const mine = weekScore(monday);
  const here = S?.players.filter((p) => p.id !== me && p.week?.id === monday) ?? [];
  const mates = career.mates.filter((m) => m.id === monday && !here.some((p) => p.name.toLowerCase() === m.name.toLowerCase()));
  return [
    { name: meP()?.name ?? (profile.name || funName), color: profile.color, hair: profile.hair, hat: wornHat(), sum: mine?.sum ?? 0, days: mine?.days ?? 0, me: true },
    ...here.map((p) => ({ name: p.name, color: p.color, hair: p.hair, hat: p.hat, sum: p.week!.sum, days: p.week!.days, me: false })),
    ...mates.map((m) => ({ ...m, me: false })),
  ].sort((a, b) => b.sum - a.sum);
}
function weekList(monday: string, max = 5) {
  const rows = weekRows(monday).filter((r) => r.sum || r.me);
  return `<ol class="week">${rows.slice(0, max).map((r, i) => `<li class="${r.me ? "me" : ""}"><b>${["🥇", "🥈", "🥉"][i] ?? `${i + 1}.`}</b>${art.bro(r.color, r.hair, 30, r.hat)}<span>${esc(r.name)}${r.me ? ` ${L("(du)", "(you)")}` : ""}</span><small>${r.days}/7<i> ${L("Tage", "days")}</i></small><b>${r.sum}</b></li>`).join("")}</ol>`;
}

/** The host decides whether there is a mole; everybody sees it. */
function moleRow(players: number) {
  const s = S!;
  const enough = players >= MOLE.minPlayers;
  const note = enough ? L("Einer von euch sabotiert heimlich", "One of you secretly sabotages") : L(`ab ${MOLE.minPlayers} Spielern`, `from ${MOLE.minPlayers} players`);
  if (!isHost()) return s.moleMode && enough ? `<span class="chip on" title="${note}">🕳️ ${L("Mit Maulwurf!", "With a mole!")}</span>` : "";
  return `<button class="chip ${s.moleMode ? "on" : ""}" data-act="mole" aria-pressed="${s.moleMode}" title="${note}">🕳️ ${L("Maulwurf", "Mole")}: ${s.moleMode ? L("an", "on") : L("aus", "off")}</button>${enough ? "" : `<span class="sub">${L("ab 3 Bros", "from 3 Bros")}</span>`}`;
}

/** The boss' chair: anyone may sit down in it, as long as it is free. */
function chairRow(players: number) {
  const s = S!;
  const boss = player(s.chiefId);
  const note = L("Ein Bro ist der Chef: keine Anrufe, aber Kaffee, Aufträge und die Bewertung", "One Bro is the boss: no calls, but coffee, orders and the review");
  if (boss) return `<button class="chip on" data-act="chair" data-v="" title="${note}" ${boss.id === me ? "" : "disabled"}>👔 ${L("Chef", "Boss")}: ${esc(boss.name)}${boss.id === me ? " ✕" : ""}</button>`;
  return players < CHIEF.minPlayers ? "" : `<button class="chip" data-act="chair" data-v="take" title="${note}">👔 ${L("Ich will Chef sein", "I want to be the boss")}</button>`;
}

/* ---------------- day ---------------- */

const OS: Record<string, [string, string]> = {
  gustav: ["GrummelOS 3.1", "GrumbleOS 3.1"], kiki: ["GlitzerOS ✨", "GlitterOS ✨"], balduin: ["KnopfDOS 6.0", "ButtonDOS 6.0"], wilma: ["TurboSchneck XP", "TurboSnail XP"],
  lotte: ["OmaOS 98", "GrannyOS 98"], ronny: ["GainzOS 💪", "GainzOS 💪"], bluemchen: ["BlümchenOS", "FlowerOS"], paragraf: ["Stempel-DOS 4.2", "Stamp-DOS 4.2"],
  zwirbel: ["SchlossOS Edel", "CastleOS Noble"], prudentia: ["LeseOS (bitte leise)", "ReadOS (quiet please)"], ulf: ["GIPFELOS 8000", "SUMMITOS 8000"], dezibel: ["BassOS 180", "BassOS 180"], teekanne: ["TeeOS 1.0", "TeaOS 1.0"], bargeld: ["GoldOS 24 Karat", "GoldOS 24 carat"], warteschleife: ["WarteOS (lädt…)", "HoldOS (loading…)"], neuling: ["NeuOS Testversion", "NewOS Trial"], konfetti: ["KonfettiOS 🎊", "ConfettiOS 🎊"], rita: ["NörgelOS 58", "NagOS 58"], minka: ["MiauOS 9 Leben", "MeowOS 9 Lives"], ottokar: ["DampfOS 1890", "SteamyOS 1890"], navina: ["RoutenOS (neu berechnet)", "RouteOS (recalculated)"], pferd: ["GaloppOS (2 Hälften)", "GallopOS (2 halves)"], krone: ["ThronOS MCXII", "ThroneOS MCXII"], wlan: ["FamilienOS (Passwort vergessen)", "FamilyOS (password forgotten)"], sphinx: ["PyramidOS 4500 v. Neustart", "PyramidOS 4500 B.R."], gerd: ["SOdnE 1.0-", "SOdnE 1.0-"], murmel: ["OrakelOS (Update folgt gestern)", "OracleOS (update due yesterday)"], streithahn: ["ZankOS für zwei", "SquabbleOS for two"], drache: ["HortOS 900", "HoardOS 900"], zisch: ["FunkenOS (nicht zünden)", "SparkOS (do not ignite)"], amor: ["HerzOS 3001", "HeartOS 3001"], donner: ["VulkanOS Platin", "VolcanoOS Platinum"], arie: ["OperOS Tremolo", "OperaOS Tremolo"], blubb: ["ZorpOS 7", "ZorpOS 7"], regina: ["KronOS III", "CrownOS III"],
  vesper: ["GruftOS 1612", "CryptOS 1612"], blechbert: ["ReimOS 2.0", "RhymeOS 2.0"], buh: ["SpukOS BETA", "SpookOS BETA"], kompass: ["KajütOS Nord", "CabinOS North"], yeti: ["SchneeOS (privat)", "SnowOS (private)"], rentier: ["StallOS 24.12", "StableOS 24.12"],
};

function mountDay(): Mounted {
  stage.innerHTML = `
  <section class="screen">
    <div class="panel top" id="top"></div>
    <div class="guide" id="guide" role="status"></div>
    <div class="day" id="day" data-tab="main">
      <div class="col"><div id="left" style="flex:1; display:flex; min-height:0"></div>${chatPanel(186)}</div>
      <div class="panel center" id="center"></div>
      <div class="col side" id="side"></div>
    </div>
    <nav class="ptabs" id="ptabs"></nav>
    <div class="events" id="events"></div>
    <div class="nightfall" aria-hidden="true"></div>
    <div class="blackout" id="blackout"></div>
    <div class="countdown" id="countdown" aria-hidden="true"></div>
  </section>`;
  let centerKey = "";
  phoneTab = "main";
  let wasTalking = false;
  return {
    key: "day",
    update() {
      const s = S!;
      const call = myCall();
      const hack = myHack();
      if (call) {
        lastCallId = call.id;
        resultCall = null;
      } else if (lastCallId) {
        const ended = s.calls.find((c) => c.id === lastCallId);
        if (ended?.ended) resultCall = ended;
        lastCallId = null;
      }
      if (hack) resultCall = null;
      if (resultCall) resultCall = s.calls.find((c) => c.id === resultCall!.id) ?? resultCall;

      // top bar
      put($("#top")!, `
        ${brand()}
        ${s.finale ? finaleBar(s.finale) : `<div class="clock"><span style="font-size:24px">🕑</span><b>${s.branch === "office" ? "" : `<span title="${esc(BRANCHES[s.branch].rule[uiLang()])}">${BRANCHES[s.branch].emoji}</span> `}${todayKind() ? `<span title="${esc(dayName(todayKind()!, s.day, uiLang()))}">${todayKind()!.emoji}</span> ` : ""}${L("Tag", "Day")} ${s.day} · <span data-clock></span></b></div>
        <div class="quota"><span class="display" style="font-size:18px">${L("Quote", "Quota")}</span>
          <div class="bar"><i style="width:${Math.min(100, (s.bucks / s.quota) * 100)}%; background:${s.bucks >= s.quota ? "var(--mustard)" : "var(--mint)"}"></i><span>${s.bucks} / ${s.quota}${(s.rival && phone) || s.players.length > 5 ? " BB" : " Bro-Bucks"}${s.bucks >= s.quota ? " ✔" : ""}${rivalText(s)}</span>${rivalPin(s)}</div></div>`}
        <span class="roomchip" title="${L("Raumcode", "Room code")}">${esc(s.code)}</span>
        <div class="avs">${s.players.map((p) => `<span class="${p.connected ? "" : "off"}" title="${esc(p.name)}">${art.bro(p.color, p.hair, s.players.length > 5 ? 27 : 38, p.hat)}</span>`).join("")}</div>
        ${isHost() && !s.finale ? `<button class="btn xs ghost" data-act="endday" title="${L("Schicht für alle beenden", "End the shift for everyone")}">🔔 <span class="lbl">${L("Feierabend", "End shift")}</span></button>` : ""}
        ${bookButton()}${soundButton()}
        <button class="btn xs ghost" data-act="leave" title="${L("Raum verlassen", "Leave room")}">🚪</button>`);

      // the finale: whoever isn't on the phone listens in
      if (s.finale) {
        const big = s.calls.find((c) => c.id === s.finale!.callId);
        if (big?.ended) resultCall = big;
        else {
          resultCall = null;
          listenId = big && !call ? big.id : null;
        }
        if (call && !wasTalking) {
          sfx.ring();
          toast(L("📞 Du bist dran! Sag etwas.", "📞 Your turn! Say something."), "good");
        }
      }
      wasTalking = !!call;

      // left: the caller I'm dealing with (or listening to), or my desk
      const listening = !call && !hack && !resultCall && listenId ? s.calls.find((c) => c.id === listenId && !c.ended) : undefined;
      const target = call ?? (hack && s.calls.find((c) => c.id === hack.callId)) ?? (resultCall && !hack ? resultCall : null) ?? listening ?? null;
      put($("#left")!, target ? callerCard(target) : deskCard());

      // center
      let key: string;
      if (!call || call.schemeId) workshop = null;
      if (call && !call.schemeId) key = `scheme:${call.id}${call.place ? ":wrong" : ""}`;
      else if (call && hack?.callId === call.id) key = `hack:${call.id}`; // alone, helping the intern
      else if (call) key = `call:${call.id}`;
      else if (hack) key = `hack:${hack.callId}`;
      else if (resultCall) key = `result:${resultCall.id}`;
      else key = "office";
      // listening in on a colleague's call (until it ends or I get busy)
      const listened = listenId ? s.calls.find((c) => c.id === listenId && !c.ended && c.schemeId) : undefined;
      if (listenId && !listened) listenId = null;
      if (key === "office" && listened) key = `listen:${listened.id}`;
      if (key === "office" && s.chief?.playerId === me) key = "chief";
      const center = $("#center")!;
      if (key !== centerKey) {
        if (key !== "office" && key !== "chief") phoneTab = "main"; // something new happens there
        centerKey = key;
        center.innerHTML = key.startsWith("call:") ? callSkeleton() : key.startsWith("listen:") ? listenSkeleton() : key === "chief" ? chiefSkeleton() : key === "office" ? `<div class="office scroll"><div id="office-list"></div><div id="office-room"></div></div>` : "";
        if (key.startsWith("call:") && sayDraft) $<HTMLInputElement>("#say")!.value = sayDraft;
        if (!key.startsWith("hack:")) sayDraft = "";
        if (key.startsWith("call:") && !phone) setTimeout(() => $<HTMLInputElement>("#say")?.focus(), 0);
        if (key.startsWith("listen:") && !phone) setTimeout(() => $<HTMLInputElement>("#whisper")?.focus(), 0);
      }
      if (key.startsWith("call:")) updateCall(call!);
      else if (key.startsWith("listen:")) updateListen(listened!);
      else if (key.startsWith("scheme:")) center.innerHTML = schemePicker(call!);
      else if (key.startsWith("hack:")) center.innerHTML = hackView();
      else if (key.startsWith("result:")) {
        center.innerHTML = resultView(resultCall!);
        const shown = resultCall!;
        clearTimeout(resultTimer);
        const left = resultUntil(shown) - now();
        resultTimer = window.setTimeout(() => {
          if (resultCall?.id !== shown.id) return;
          resultCall = null;
          render();
        }, Math.max(1000, left));
        if (s.finale) clearTimeout(resultTimer); // the credits follow by themselves
      }
      else if (key === "chief") updateChief();
      else {
        put($("#office-list")!, officeView());
        updateRoom();
      }

      // right side
      const boss = s.chief?.playerId === me; // also while listening in
      const free = !call && !boss;
      put($("#side")!, `
        ${s.finale ? finalePanel(s.finale) : ""}
        ${chiefPanel()}
        ${offerPanel()}
        ${key === "office" || s.finale ? "" : `<div class="panel ${s.queue.length > 3 ? "queue-mini" : ""}"><h3>📞 ${L("Warteschlange", "Queue")} (${s.queue.length})</h3>${
          s.queue.length
            ? s.queue
                .slice(0, 4)
                .map((q) => `<div class="qitem ${q.dark ? "shade" : ""} ${q.poach ? "poached" : ""}">${art.caller(q.avatar, 30)}<div><b>${q.poach ? "🏁 " : ""}${q.vip ? "👑 " : ""}${esc(q.name)}</b></div><span class="t" data-ends="${q.poach || q.expiresAt}"></span>${free ? `<button class="btn xs pink" data-act="answer" data-v="${q.id}" title="${L("Abnehmen", "Pick up")}">📞</button>` : ""}</div>`)
                .join("")
            : `<p class="hint">${L("Gerade ruhig…", "Quiet right now…")}</p>`
        }${s.queue.length > 4 ? `<p class="disc">${L(`… und ${s.queue.length - 4} weitere`, `… and ${s.queue.length - 4} more`)}</p>` : free ? "" : `<p class="disc">${boss ? L("Dein Team soll abnehmen, nicht du.", "Your team should pick up, not you.") : L("Erst auflegen, dann abnehmen.", "Hang up first, then pick up.")}</p>`}</div>`}
        ${placePanel()}
        ${happeningPanel()}
        ${standinCard()}
        ${missionPanel()}
        ${mottoPanel()}
        ${suspectPanel()}
        <div class="panel team ${s.players.length > 4 ? "team-mini" : ""}"><h3>🧑‍🤝‍🧑 Team</h3>${s.players
          .map((p) => `<div class="mate-row" title="${esc(p.status)}" style="${p.connected ? "" : "opacity:.5"}">${avatar(p, 30)}<div><b>${s.finale?.nextId === p.id ? "⏭️ " : ""}${esc(p.name)}${p.id === me ? ` ${L("(du)", "(you)")}` : ""}</b><span class="st">${esc(s.players.length > 4 ? p.status.split(" ")[0] : p.status)}</span></div></div>`)
          .join("")}${s.intern ? `<div class="mate-row">${art.intern(30)}<div><b>${s.paul?.talents.length ? `${esc(world().intern.name.split(" ").at(-1)!)} <small title="${esc(s.paul.talents.map((id) => `${talentOf(id)!.name[uiLang()]}: ${talentOf(id)!.text[uiLang()]}`).join("\n"))}">${s.paul.talents.map((id) => talentOf(id)!.emoji).join("")}</small>` : world().intern.name}</b><span class="st">${s.paul?.talents.length ? `${esc(paulTitle(s.paul.talents.length, uiLang()))} · ` : ""}${esc(s.intern)}</span></div></div>` : ""}</div>
        ${bossTick()}`);
      // a busy day: Bruno makes room first, then the daily task, then the team list
      const side = $("#side")!;
      if (!phone) for (const extra of [".boss-tick:not(.on-air)", ".standin small", ".motto", ".mission", ".team"]) if (side.scrollHeight > side.clientHeight + 2) side.querySelector(extra)?.remove();
      phoneTabs(key, !!target);
      const dark = s.happening?.id === "blackout";
      const bo = $("#blackout")!;
      bo.classList.toggle("on", dark);
      bo.innerHTML = dark ? `<div><b>${L("⚡ Stromausfall!", "⚡ Blackout!")}</b><span>${L("Niemand kann tippen. Noch <span", "Nobody can type. Still <span")} data-ends="${s.happening!.endsAt}"></span></span></div>` : "";
      showEvent($("#events")!, s.happening, me, now(), (n) => send({ t: "join", n }), { lang: s.lang, busy: !!myCall(), name: (id) => esc(player(id)?.name ?? "?"), players: s.players });
      updateChat();
      tickTimers();
    },
  };
}

/** Colleagues who want to put a call through. */
function offerPanel() {
  if (myCall() || S!.chief?.playerId === me) return "";
  return S!.calls
    .filter((c) => c.offer && !c.ended && c.offer.byId !== me)
    .slice(0, 2)
    .map((c) => `<div class="panel offer"><b>🔀 ${esc(player(c.offer!.byId)?.name ?? "?")} ${L("verbindet", "is transferring")} <span class="t" data-ends="${c.offer!.endsAt}"></span></b>
      <div class="row">${art.caller(c.avatar, 38)}<span>${esc(first(c.name))} ${L("will sprechen mit", "wants to talk to")}: <b>${c.offer!.role.emoji} ${esc(c.offer!.role.title)}</b></span></div>
      <button class="btn sm pink" data-act="take" data-v="${c.id}">${L("📞 Ich spiele das!", "📞 I'll play that!")}</button></div>`)
    .join("");
}

/** With a mole around: the last disruption and who could have done it. */
function suspectPanel() {
  const s = S!;
  if (!s.moleActive) return "";
  const last = s.disruptions.at(-1);
  return `<div class="panel suspects"><b>🕳️ ${L("Maulwurf im Büro", "Mole in the office")} <span class="t">${s.disruptions.length}×</span></b><span>${
    last ? `${last.clock} ${last.emoji} ${L("Nicht am Telefon", "Not on the phone")}: <b>${last.suspects.map(esc).join(", ")}</b>` : L("Noch ist alles ruhig. Augen auf!", "All quiet so far. Keep your eyes open!")
  }</span></div>`;
}

/** The mole's secret buttons on the desk. */
function molePanel() {
  const s = S!;
  if (!s.moleActive || !secret?.mole) return "";
  const others = s.calls.filter((c) => !c.ended && !onCall(c, me));
  const can: Record<SabotageId, boolean> = {
    pipes: others.some((c) => c.schemeId && !c.offer),
    firewall: s.hacks.some((h) => h.result === null && h.playerId !== me),
    cable: s.queue.length > 0,
  };
  const ready = secret.left > 0 && now() >= secret.readyAt;
  const button = (id: SabotageId, emoji: string, text: string, title: string) => `<button data-act="sabotage" data-v="${id}" title="${title}" ${ready && can[id] ? "" : "disabled"}><span>${emoji}</span>${text}</button>`;
  return `<div class="mole-desk"><b>${art.mole(34)} ${L("Psst… Störungen", "Psst… disruptions")}: ${secret.left}</b>
    <div>${button("pipes", "🎺", L("Panflöte", "Pan pipes"), L("Der beste Anruf eines Kollegen verliert Vertrauen", "A colleague's best call loses trust"))}${button("firewall", "🧱", "Firewall", L("Alle Hacks beginnen von vorne", "All hacks start over"))}${button("cable", "🔌", L("Kabel", "Cable"), L("Ein wartender Anrufer ist weg", "A waiting caller is gone"))}</div>
    <small>${secret.left <= 0 ? L("Alles verbraucht. Jetzt unschuldig schauen!", "All used up. Now look innocent!") : ready ? L("Wer dann telefoniert, ist unschuldig. Wähl den Moment gut!", "Whoever is on the phone is innocent. Pick your moment!") : `${L("Bereit in", "Ready in")} <span data-ends="${secret.readyAt}"></span>`}</small></div>`;
}

/** Phone: one thing at a time, with tabs at the bottom. */
let phoneTab: "main" | "card" | "team" | "chat" = "main";
let chatSeen = 0;
function phoneTabs(key: string, target: boolean) {
  const s = S!;
  const newest = s.chat.at(-1)?.id ?? 0;
  if (phoneTab === "chat" || !phone) chatSeen = newest;
  const unread = s.chat.filter((m) => m.id > chatSeen && m.playerId && m.playerId !== me).length;
  const offers = myCall() ? 0 : s.calls.filter((c) => c.offer && !c.ended && c.offer.byId !== me).length;
  const main = key.startsWith("hack:") ? ["💻", L("Hacken", "Hack")] : key.startsWith("listen:") ? ["👂", L("Mithören", "Listen")] : key === "chief" ? ["👔", L("Chefbüro", "Boss")] : key === "office" ? ["☎️", L("Büro", "Office")] : ["📞", L("Anruf", "Call")];
  const mole = secret?.mole && s.moleActive && !target ? "🕳️" : "";
  const tabs = [
    ["main", main[0], main[1], key !== "office" && key !== "chief" && phoneTab !== "main" ? "!" : key === "office" && s.queue.length ? String(s.queue.length) : ""],
    ["card", target ? "📇" : "🪑", target ? L("Anrufer", "Caller") : L("Ich", "Me"), mole],
    ["team", "👥", "Team", offers ? "🔀" : s.happening ? s.happening.emoji : ""],
    ["chat", "💬", "Chat", unread ? String(unread) : ""],
  ] as const;
  const tab = wide && phoneTab === "main" ? "card" : phoneTab; // sideways the main part is always there
  $("#day")!.dataset.tab = tab;
  put($("#ptabs")!, tabs.map(([id, em, name, badge]) => `<button class="${tab === id ? "on" : ""}" data-act="ptab" data-v="${id}"><span>${em}</span>${name}${badge ? `<i>${badge}</i>` : ""}</button>`).join(""));
}

/** The night train: a tunnel ahead, a tunnel right now, or a station, and what they like around here. */
function trainPanel(): string {
  const t = S!.train;
  if (!t) return "";
  const lang = uiLang();
  const here = stationOf(t.region)!;
  const next = stationOf(t.next)!;
  const clock = `<span class="t" data-ends="${t.until}"></span>`;
  const head = t.part === "tunnel" ? `🚇 ${L("TUNNEL!", "TUNNEL!")} ${clock}` : t.part === "stop" ? `🚉 ${esc(here.name[lang])} ${clock}` : `🚂 ${L("Unterwegs", "On the way")}`;
  return `<div class="panel place train ${t.part}"><b>${head}</b><span>${t.part === "tunnel" ? L(`Höchstens ${t.words} Wörter kommen ganz durch!`, `${t.words} words at most get through!`) : `${here.emoji} ${here.taste[lang]} <i>+${TRAIN.taste}</i>`}</span>
    <div class="rails"><i style="left:${(TRAIN.ride / TRAIN_ROUND) * 100}%; width:${(TRAIN.tunnel / TRAIN_ROUND) * 100}%"></i><em title="${esc(next.name[lang])}">🚉</em><b data-train="${t.startedAt}">🚂</b></div></div>`;
}
/** In a tunnel: do the words I'm typing get through? */
function tunnelLive() {
  const el = $("#tunnel");
  if (!el) return;
  const t = S?.train;
  const on = t?.part === "tunnel" && !!myCall()?.schemeId;
  const n = countWords($<HTMLInputElement>("#say")?.value ?? "");
  const html = on ? `<div class="tunnel ${n > t!.words ? "bad" : "good"}">🚇 ${L("Tunnel", "Tunnel")}: <b>${n}/${t!.words}</b> ${n > t!.words ? L("Wörter, ein Teil geht verloren!", "words, some will get lost!") : L("Wörter, kommt ganz durch", "words, gets through whole")}</div>` : "";
  if (el.innerHTML !== html) el.innerHTML = html;
}
/** On the moon, on the ship and in the volcano: what's special there. */
function placePanel() {
  const s = S!;
  return nightPanel() + branchPanel(s) + (s.redButton ? buttonPanel(s.redButton, player(s.redButton.pressed?.by ?? "")?.name ?? "?", ask("button"), esc) : "");
}
/** Ghost hour: the candles. */
function nightPanel() {
  const n = S!.night;
  if (!n) return "";
  return `<div class="panel place ghost"><b>🕯️ ${L("Geisterstunde", "Ghost Hour")} ${ask("ghost")}<span class="t">+${Math.round(n.candles * GHOST.pay * 100)} %</span></b><div class="candles">${Array.from({ length: GHOST.candles }, (_, i) => `<i class="${i < n.candles ? "on" : ""}"></i>`).join("")}</div>
    <span>${n.candles >= GHOST.candles ? L("Taghell! Alle Deals zahlen am meisten.", "Bright as day! All deals pay the most.") : L("Erkenne den Schatten, dann brennt eine mehr.", "Recognise the shadow and one more will burn.")}</span></div>`;
}
/** Who is on the line? A shadow, a sentence, three names. */
function whoIsThere(c: CallView) {
  const d = c.dark!;
  return `<div class="wrongno whois"><div class="row"><h2>🕯️ ${L("Wer ist da?", "Who's there?")} ${ask("ghost")}</h2><span class="timer display" style="margin-left:auto; font-size:20px">⏳ <span data-ends="${c.endsAt}"></span></span></div>
    <div class="wn-say"><span class="shade">${art.caller(c.avatar, 130)}</span><p>${qu(esc(d.line))}</p></div>
    <div class="wn-three">${d.choices.map((x) => `<button class="scard" data-act="guess" data-v="${x.id}"><b>${esc(x.name)}</b><span class="sub">${esc(x.tagline)}</span></button>`).join("")}</div>
    <div><button class="btn ghost sm" data-act="guess" data-v="">🔦 ${L("Keine Ahnung, sag es mir", "No idea, tell me")}</button></div></div>`;
}
function branchPanel(s: RoomState) {
  if (s.branch === "office" || s.finale) return "";
  if (s.branch === "moon") {
    const away = s.calls.find((c) => c.drifting && onCall(c, me));
    return `<div class="panel place moon ${away ? "alert" : ""}"><b>${away ? "🎈" : "🚀"} ${away ? L("Dein Anrufer schwebt davon!", "Your caller is floating away!") : L("Schwerelos", "Weightless")}</b><span>${away ? L("Schnell, sag etwas!", "Quick, say something!") : L("Vertrauen +25 %, aber nicht zu lange schweigen", "Trust +25%, but don't stay silent for too long")}</span></div>`;
  }
  if (s.branch === "train") return trainPanel();
  if (s.branch === "volcano")
    return `<div class="panel place volcano"><b>🌋 ${L("Hitze", "Heat")} <span class="t" data-heat></span></b><div class="heat"><i></i></div>
      <span class="cold">${L("Je heisser, desto mehr zahlen Deals", "The hotter, the more deals pay")}</span><span class="hotter">${L("Gleich bricht er aus!", "It's about to erupt!")}</span>${coolButton()}</div>`;
  const wave = inWave();
  return `<div class="panel place ship ${wave ? "alert" : ""}"><b>🌊 ${wave ? L("WELLE!", "WAVE!") : L("Nächste Welle", "Next wave")} <span class="t" data-ends="${wave ? s.waveAt + SHIP.wave * 1000 : s.waveAt}"></span></b><span>${wave ? L("Jeder Satz zählt doppelt!", "Every sentence counts double!") : L("Dann zählt jeder Satz doppelt", "Then every sentence counts double")}</span></div>`;
}
/** Fan some air into the volcano; everybody may, every few seconds. */
const coolButton = () => `<button class="btn xs mint" data-act="cool">💨 ${L("Fächeln", "Fan")}</button>`;
let cooledAt = 0;
const inWave = () => !!S?.waveAt && now() >= S.waveAt && now() < S.waveAt + SHIP.wave * 1000;

function happeningPanel() {
  const h = S!.happening;
  if (h?.inspect || h?.menu) return ""; // the card lies on top anyway
  if (!h || h.id === "blackout") return "";
  const more = h.id === "ants"
    ? L(`Noch ${h.notes!.length} Ameisen`, `${h.notes!.length} ants left`)
    : h.id === "leak"
    ? L(`Wasserstand: ${Math.round(h.water!)} %`, `Water level: ${Math.round(h.water!)}%`)
    : h.id === "cat"
    ? h.taps ? L("Fahr mit dem Finger oder der Maus über sie", "Move your finger or the mouse over her") : "❤️"
    : h.id === "frost"
    ? L(`Noch ${Object.values(h.ice!).filter((x) => x).length} im Eis`, `${Object.values(h.ice!).filter((x) => x).length} still frozen`)
    : h.notes
    ? L(`Noch ${h.notes.length} Scheine in der Luft`, `${h.notes.length} notes still in the air`)
    : h.taps !== undefined
      ? L(`Noch ${h.taps}× tippen, dann gibt sie auf`, `${h.taps} more taps and she gives up`)
      : h.wished?.length
        ? `🎉 ${h.wished.map((id) => esc(player(id)?.name ?? "?")).join(", ")}`
        : "";
  return `<div class="panel happening h-${h.id}"><b>${h.emoji} ${esc(h.title)} ${ask("happening")}<span class="t" data-ends="${h.endsAt}"></span></b><span>${esc(h.text)}</span>${more ? `<span class="more">${more}</span>` : ""}</div>`;
}

function trustBar(trust: number, h = 26) {
  return `<div class="bar" style="height:${h}px"><i style="width:${trust}%; background:linear-gradient(90deg,var(--red),var(--mustard) 45%,var(--mint))"></i></div>`;
}

/** VIP and how the caller remembers us. */
function callerBadges(c: { claim?: number; pair?: unknown; vip: boolean; regular: "happy" | "angry" | null; story?: unknown; suspect?: boolean }) {
  if (c.claim) return `<span class="chip claim" title="${L("Wer nicht abnimmt, zahlt alles zurück", "Don't pick up and you pay back everything")}">😡 −${c.claim} BB?</span>`;
  return `${c.pair ? `<span class="chip vip" title="${L("Zwei in einer Leitung: Beide müssen Ja sagen, dann zahlen sie doppelt", "Two on one line: both have to say yes, then they pay double")}">👥 ${L("Zahlt doppelt", "Pays double")}</span>` : ""}${c.suspect ? `<span class="chip tag-sus" title="${L("Der Detektivkurs hat sich gelohnt: Das ist ein Scambaiter", "The detective class paid off: this is a scambaiter")}">🔎 ${L("Verdächtig", "Suspicious")}</span>` : ""}${c.story ? `<span class="chip story" title="${L("Braucht euren Rat: Eine Geschichte geht weiter", "Needs your advice: a story goes on")}">💬 ${L("Braucht Rat", "Needs advice")}</span>` : ""}${c.vip ? `<span class="chip vip" title="${L("Zahlt doppelt, ist aber schwerer zu überzeugen", "Pays double, but is harder to convince")}">👑 VIP</span>` : ""}${
    c.regular === "happy" ? `<span class="chip happy" title="${L("Hat schon bei euch gekauft", "Has bought from you before")}">${L("💚 Stammkunde", "💚 Regular")}</span>` : c.regular === "angry" ? `<span class="chip angry" title="${L("Hat letztes Mal aufgelegt", "Hung up last time")}">${L("💢 Noch sauer", "💢 Still angry")}</span>` : ""
  }`;
}

function missionPanel() {
  const m = S!.mission;
  if (!m) return "";
  return `<div class="panel mission ${m.done ? "done" : ""}"><b>${m.done ? "✅" : m.emoji} ${L("Tagesaufgabe", "Daily task")} <span class="t">+${m.reward}</span></b><span>${esc(m.title)}</span><div class="bar"><i style="width:${(m.progress / m.goal) * 100}%"></i><span>${m.done ? L("Geschafft!", "Done!") : `${m.progress} / ${m.goal}`}</span></div></div>`;
}

/** What kind of day it is, if the team has picked one. */
const todayKind = () => dayKind(S!.omen?.day);
const todayName = () => { const k = todayKind(); return k ? `<small class="omen today" title="${esc(`${k.good[uiLang()]}. ${k.bad[uiLang()]}.`)}">${k.emoji} ${esc(dayName(k, S!.day, uiLang()))}</small>` : ""; };
/** What yesterday evening means for today. */
/** Bruno, or whoever stands in for him today. */
const bossName = () => { const x = standinOf(S?.standin); return x ? x.name[uiLang()].toUpperCase() : L("CHEF BRUNO", "BOSS BRUNO"); };
/** Their rule, as long as they are in charge. */
const standinCard = () => { const x = standinOf(S?.standin); return x ? `<div class="panel standin"><span>${art.boss(46)}</span><div><b>${esc(x.name[uiLang()])} ${ask("standin")}</b><p>${qu(esc(S!.bossLine))}</p><small>${esc(x.rule[uiLang()])}</small></div></div>` : ""; };
const omenChips = () => (S!.omen ? todayName() + effectChips({ ...S!.omen, wallet: 0, curio: undefined }, uiLang()).map((x) => `<small class="omen ${x.good ? "good" : "bad"}" title="${L("Wegen gestern Abend", "Because of yesterday evening")}">🌙 ${esc(x.text.replace(/ (morgen|tomorrow) /, " "))}</small>`).join("") : "");
/** The motto of the day: what it is, and how often you followed it. */
function mottoPanel() {
  const m = S!.motto;
  if (!m) return "";
  const def = mottoDef(m.id);
  const example = def.example[S!.lang];
  return `<div class="panel motto"><b>${def.emoji} ${def.name[uiLang()]} ${ask("motto")}<span class="t">+${def.trust}</span></b><span>${esc(mottoText(m, uiLang()))}</span>${teamMotto(m.id) ? mottoSteps(m.step) : example ? `<i>${qu(esc(example))}</i>` : ""}${m.hits ? `<small>✔ ${m.hits}× ${L("eingehalten", "followed")}</small>` : ""}${omenChips()}</div>`;
}
/** Mottos of the whole team: how many of the five steps are done. */
const mottoSteps = (step = 0) => `<span class="mt-steps" title="${L(`Fünf Schritte: +${MOTTO_TEAM.prize} Bro-Bucks`, `Five steps: +${MOTTO_TEAM.prize} Bro-Bucks`)}">${Array.from({ length: MOTTO_TEAM.steps }, (_, i) => `<i class="${i < step ? "is-on" : ""}"></i>`).join("")}<em>+${MOTTO_TEAM.prize}</em></span>`;
/** Above the input: the next letter, the number to stay below, or what is still missing in the pot. */
function mottoTeamLive(ok: string | null) {
  const el = $("#motto-row");
  if (!el || !S) return;
  const m = S.motto;
  const c = myCall();
  el.hidden = !m || !c?.schemeId || c.ended || !teamMotto(m.id);
  if (el.hidden || !m) return;
  const [dish, ...left] = m.extra.split("|");
  const what =
    m.id === "abc"
      ? `<b class="mt-big ${ok ? "is-ok" : ""}">${esc(m.extra)}</b><span>${L("ist der nächste Anfangsbuchstabe", "is the next first letter")}</span>`
      : m.id === "count"
        ? `<b class="mt-big ${ok ? "is-ok" : ""}">${m.extra ? `&lt; ${Number(m.extra).toLocaleString("de-CH")}` : "123"}</b><span>${m.extra ? L("Eine kleinere Zahl!", "A smaller number!") : L("Fangt mit irgendeiner Zahl an!", "Start with any number!")}</span>`
        : `<span class="mt-pot" title="${esc(dish)}">🍲</span>${left.map((x) => `<button type="button" class="chip ${ok === x.toLowerCase() ? "is-ok" : ""}" data-act="word" data-v="${esc(x)}">${esc(x)}</button>`).join("")}`;
  // what is left in the pot already says how far it is
  const html = `${what}${m.id === "recipe" ? `<em class="mt-prize">+${MOTTO_TEAM.prize}</em>` : mottoSteps(m.step)}`;
  if (el.innerHTML !== html) el.innerHTML = html;
}
/** Draws the word of the hour above the input, only when something has changed. */
function contestLive() {
  const el = $("#contest");
  if (!el || !S) return;
  const key = S.contest && myCall()?.schemeId ? `${S.contest.word}${S.contest.until}` : "";
  if (el.dataset.key === key) return;
  el.dataset.key = key;
  el.innerHTML = key ? contestChip(true) : "";
}
const names = (text: string, word: string) => text.toLowerCase().includes(word.toLowerCase());
/** Callers with a rule of their own: what counts, and whether what you are typing does. */
function gimmickLive() {
  contestLive();
  tunnelLive();
  const el = $("#gimmick");
  if (!el) return;
  const c = myCall();
  const g = c?.gimmick;
  el.hidden = !c || !g || !c.schemeId || c.ended;
  if (el.hidden || !g) return;
  const lang = S!.lang;
  const rule = GIMMICK_RULE[g.id];
  const text = $<HTMLInputElement>("#say")?.value ?? "";
  const riddle = g.id === "riddle" ? riddleOf(g.want) : null;
  const r = text.trim() ? gimmickCheck(g, text, lang) : null;
  const words = gimmickWords(g, lang);
  const taboo = g.id === "taboo";
  const html = `<b class="${r && !riddle && (g.id === "navi" ? r.delta > 0 : r.good.length) ? "ok" : taboo && r?.bad.length ? "caught" : ""}">${g.id === "navi" ? WAYS[g.want]?.arrow : rule.emoji}</b><span class="gw">${words
    .map((x) => taboo ? `<button type="button" class="chip taboo ${r?.bad.includes(x) ? "caught" : ""}" data-act="unword" data-v="${esc(x)}" title="${L("Im Satz ersetzen", "Replace it in the sentence")}">${esc(x)}</button>` : `<button type="button" class="chip ${riddle ? (names(text, x) ? "on" : "") : r && (r.good.includes(x) || (g.id === "navi" && r.delta > 0)) ? "ok" : ""}" data-act="word" data-v="${esc(x)}">${esc(x)}</button>`)
    .join("")}${r?.bad.length && !riddle && !taboo ? `<em>🕰️ ${L("Kennt er nicht", "Never heard of")}: ${r.bad.map(esc).join(", ")}</em>` : ""}</span>${riddle ? `<i title="${L("Drei gelöste Rätsel: +30 % beim Deal", "Three riddles solved: +30% on the deal")}">${"⭐".repeat(Math.min(GIMMICK.riddles, g.used.length))}${"☆".repeat(Math.max(0, GIMMICK.riddles - g.used.length))}</i>` : ""}<small>${riddle ? esc(riddle.ask[lang]) : esc(rule.text[uiLang()])}</small>`;
  if (el.innerHTML !== html) el.innerHTML = html;
}
/** Next to the input: lights up as soon as what you type follows the motto. */
function mottoLive() {
  gimmickLive();
  const el = $<HTMLButtonElement>("#motto-live");
  if (!el) return;
  const m = S?.motto;
  const c = myCall();
  el.hidden = !m || !c;
  if (!m || !c) return mottoTeamLive(null);
  const text = $<HTMLInputElement>("#say")?.value ?? "";
  const heard = c.messages.filter((x) => x.from === "caller").slice(-2).map((x) => x.text).join(" ");
  const key = text.trim() ? mottoCheck(m, text, { lang: S!.lang, caller: c.name, used: new Set(c.mottoUsed), heard }) : null;
  const ok = key !== null;
  mottoTeamLive(key);
  const def = mottoDef(m.id);
  el.classList.toggle("ok", ok);
  el.innerHTML = `${def.emoji}${ok ? "<i>✔</i>" : ""}`;
  el.title = `${def.name[uiLang()]}: ${mottoText(m, uiLang())}`;
  el.setAttribute("aria-label", `${el.title} ${ok ? L("Eingehalten!", "Followed!") : ""}`);
}

/** Who is asking: of two on one line the one who still has to be convinced. */
const asker = (c: CallView) => c.pair?.find((h) => !h.proof)?.name ?? [...(c.pair ?? [])].sort((a, b) => a.trust - b.trust)[0]?.name ?? first(c.name);
/** Two on one line: everybody has to be convinced in their own way. */
const pairBars = (c: CallView) => `<div class="pairbars">${c.pair!.map((h) => `<div><span>${art.caller(h.avatar, 30)}</span><div><small><b>${esc(h.name)}</b>${h.proof ? ` <i title="${L("Überzeugt", "Convinced")}">✔</i>` : ""} ${Math.round(h.trust)} %</small>${trustBar(h.trust)}</div></div>`).join("")}</div>`;

function callerCard(c: CallView) {
  const persona = world().persona(c.personaId);
  const revealed = c.outcome === "baited" && persona?.baiter;
  return `<div class="panel caller ${c.drifting ? "drifting" : ""}">
    <div class="portrait ${c.dark ? "shade" : ""}" style="background:${revealed ? "#2f2a45" : c.bg}">${art.caller(c.avatar, 112, !!revealed)}${c.ended ? "" : `<span class="chip ring" style="background:var(--mint)">● Live</span>`}</div>
    <div><h2>${esc(revealed ? persona!.baiter!.realName : c.name)}</h2><div class="sub">${esc(revealed ? persona!.baiter!.realTagline : c.tagline)}</div></div>
    ${c.pair ? pairBars(c) : ""}
    <div class="traits">${callerBadges(c)}${c.traits.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
    ${c.pair ? "" : `<div class="trust-l"><span>${c.place?.on ? L("Glaubt es</span><span>", "Belief</span><span>") : c.rita ? L("Ruhe</span><span>", "Calm</span><span>") : L("Vertrauen</span><span>", "Trust</span><span>")}${Math.round(c.trust)} %</span></div>
    ${trustBar(c.trust)}`}
    <div class="sub">${L("Stimmung", "Mood")}: <b>${esc(c.mood)}</b>${!onCall(c, me) ? ` · ${L("am Telefon", "on the phone")}: <b>${esc(player(c.playerId)?.name ?? "?")}</b>` : ""}</div>
    ${c.intel.map((i) => `<div class="intel ${i.used ? "used" : ""}"><b>🔓 ${L("Intel von", "Intel from")} ${esc(i.by)}${i.used ? L(" · benutzt", " · used") : ""}</b>${esc(i.label)}</div>`).join("")}
    ${c.hiddenIntel > 0 ? `<div class="sub">💻 ${L(`Auf dem PC sind noch ${c.hiddenIntel} Datei${c.hiddenIntel === 1 ? "" : "en"} versteckt.`, `${c.hiddenIntel} more file${c.hiddenIntel === 1 ? "" : "s"} hidden on the PC.`)}</div>` : ""}
  </div>`;
}

/* ---------------- one Bro is the boss ---------------- */

/** For the others: what the boss wants from whom right now. */
function chiefPanel() {
  const c = S!.chief;
  if (!c) return "";
  const lines = [
    c.order && `🎯 <b>${c.order.playerId === me ? L("Sonderauftrag für DICH", "A special order for YOU") : esc(player(c.order.playerId)?.name ?? "?")}</b>: ${L("ein Deal für", "a deal for")} +${c.order.reward} <span class="t" data-ends="${c.order.endsAt}"></span>`,
    c.coffee && `☕ <b>${c.coffee.playerId === me ? L("Kaffee für dich", "Coffee for you") : esc(player(c.coffee.playerId)?.name ?? "?")}</b>: +${CHIEF.coffeeTrust} ${L("Vertrauen pro Satz", "trust per sentence")} <span class="t" data-ends="${c.coffee.endsAt}"></span>`,
    c.cheerUntil > now() && `📣 ${L("Nächster Deal", "Next deal")} <b>+${Math.round((CHIEF.shoutBonus - 1) * 100)} %</b> <span class="t" data-ends="${c.cheerUntil}"></span>`,
  ].filter(Boolean);
  return lines.length ? `<div class="panel chief-now ${c.order?.playerId === me ? "mine" : ""}">${lines.map((x) => `<p>${x}</p>`).join("")}</div>` : "";
}

function chiefSkeleton() {
  return `<div class="chief-room"><div id="chief-top"></div>
    <form class="row" data-form="shout" autocomplete="off"><input class="input" id="shout" maxlength="90" placeholder="${L("Brüll etwas durchs Büro…", "Yell something through the office…")}"><button class="btn sm pink" id="shout-btn">📣 ${L("Brüllen", "Yell")} <small>⚡${CHIEF.costs.shout}</small></button></form>
    <div id="chief-crew" class="scroll"></div><div id="office-room"></div></div>`;
}

/** The office itself is only drawn anew when something changes, so that nothing jumps. */
let chatterAt = 0;
function updateRoom() {
  const box = $("#office-room");
  if (!box || !S) return;
  const key = officeKey(S);
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  box.innerHTML = office(S, (id) => world().item(id)?.title ?? id, me);
  chatterAt = Date.now() + 9000;
}
/** Every now and then something in the office talks to itself. */
function chatter() {
  if (Date.now() < chatterAt || !$("#office-room")) return;
  chatterAt = Date.now() + 14_000 + Math.random() * 14_000;
  const things = [...document.querySelectorAll<HTMLElement>("#office-room .thing")];
  const thing = things[Math.floor(Math.random() * things.length)];
  if (thing && !$(".bubble-say")) pokeThing(stage, thing.dataset.v!, lineOf(thing.dataset.v!, Math.floor(Math.random() * 1000)));
}

function updateChief() {
  updateRoom();
  const s = S!;
  const c = s.chief!;
  const can = (act: keyof typeof CHIEF.costs) => c.energy >= CHIEF.costs[act];
  put($("#chief-top")!, `<div class="row"><h2>👔 ${L("Dein Chefbüro", "Your office, boss")}</h2><span class="energy" title="${L("Energie für deine Befehle", "Energy for your orders")}">${Array.from({ length: CHIEF.maxEnergy }, (_, i) => `<i class="${i < c.energy ? "on" : ""}">⚡</i>`).join("")}${c.nextAt ? `<small data-ends="${c.nextAt}"></small>` : ""}</span></div>
    <p class="hint">${L("Du telefonierst nicht. Treib dein Team an, und schreib am Feierabend die Bewertung!", "You don't make calls. Push your team, and write the review after the shift!")}</p>
    <div class="row chief-acts"><button class="btn sm" data-act="chief" data-v="rush" ${can("rush") && !s.happening ? "" : "disabled"}>📞 ${L("Ansturm", "Rush")} <small>⚡${CHIEF.costs.rush}</small></button>
    <button class="btn sm" data-act="chief" data-v="overtime" ${can("overtime") && c.overtimes > 0 ? "" : "disabled"}>⏰ ${L("Überstunden", "Overtime")} +${CHIEF.overtimeSeconds} s <small>⚡${CHIEF.costs.overtime} · ${c.overtimes}×</small></button></div>`);
  $<HTMLButtonElement>("#shout-btn")!.disabled = !can("shout");
  put($("#chief-crew")!, s.players
    .filter((p) => p.connected && p.id !== me)
    .map((p) => {
      const call = s.calls.find((x) => !x.ended && onCall(x, p.id));
      return `<div class="crew-row">${art.bro(p.color, p.hair, 44, p.hat)}<div class="who"><b>${esc(p.name)}</b><span>${call ? `${esc(first(call.name))}${call.schemeId ? ` · ${Math.round(call.trust)} %` : ""}` : esc(p.status)}</span>${call?.schemeId ? trustBar(call.trust, 12) : ""}</div>
        <div class="crew-acts">${call?.schemeId ? `<button class="btn xs ghost" data-act="listen" data-v="${call.id}" title="${L("Mithören", "Listen in")}">👂</button>` : ""}
        <button class="btn xs" data-act="chief" data-v="coffee" data-who="${p.id}" ${can("coffee") && !c.coffee ? "" : "disabled"} title="${L(`${CHIEF.coffeeSeconds} Sekunden lang +${CHIEF.coffeeTrust} Vertrauen pro Satz`, `+${CHIEF.coffeeTrust} trust per sentence for ${CHIEF.coffeeSeconds} seconds`)}">☕ ${L("Kaffee", "Coffee")} <small>⚡${CHIEF.costs.coffee}</small></button>
        <button class="btn xs mint" data-act="chief" data-v="order" data-who="${p.id}" ${can("order") && !c.order ? "" : "disabled"} title="${L("Sonderauftrag: ein Deal in 60 Sekunden bringt einen Bonus", "Special order: a deal within 60 seconds brings a bonus")}">🎯 ${L("Auftrag", "Order")} <small>⚡${CHIEF.costs.order}</small></button></div></div>`;
    })
    .join(""));
}

/** After the shift the boss judges; the others tremble. */
function mountVerdict(): Mounted {
  const boss = S!.chiefId === me;
  let stars = S!.verdict!.stars;
  let best = "";
  const quotes = [
    L("Keks für alle! Ausser für den, der es war.", "Cookies for everyone! Except for whoever did it."),
    L("Ich bin nicht wütend. Ich bin nur LAUT.", "I'm not angry. I'm just LOUD."),
    L("Morgen will ich mehr sehen! Oder wenigstens etwas!", "I want to see more tomorrow! Or at least something!"),
  ];
  stage.innerHTML = `<section class="screen verdict"><div class="panel" id="verdict"></div></section>`;
  const root = $("#verdict")!;
  root.innerHTML = boss
    ? `<div class="row"><h1>${L("Deine Bewertung, Chef!", "Your review, boss!")}</h1><span class="chip" style="margin-left:auto; font-size:18px">⏱ <span data-ends="${S!.verdict!.endsAt}"></span></span></div>
      <p id="v-sum"></p>
      <div class="v-stars" id="v-stars"></div>
      <label>${L("Was sagst du deinem Team?", "What do you tell your team?")}</label>
      <input class="input" id="v-line" maxlength="160" placeholder="${L("Brüll einfach drauflos…", "Just start yelling…")}">
      <div class="row v-quotes">${quotes.map((x) => `<button type="button" class="chip" data-quote="${esc(x)}">${esc(x)}</button>`).join("")}</div>
      <label>🏅 ${L("Mitarbeiter des Tages", "Employee of the day")}</label>
      <div class="v-crew" id="v-crew"></div>
      <button class="btn pink" id="v-done" style="align-self:flex-end">📣 ${L("Verkünden!", "Announce it!")}</button>`
    : `<div class="sw-wait">${bossFace(170)}<h1>${esc(player(S!.chiefId)?.name ?? "?")} ${L("schreibt eure Bewertung…", "is writing your review…")}</h1><p id="v-sum"></p><p class="hint">${L("Schleimen ist im Chat erlaubt.", "Sucking up in the chat is allowed.")}</p></div>${chatPanel(210)}`;
  const draw = () => {
    const v = S!.verdict;
    if (!boss || !v) return;
    put($("#v-stars")!, Array.from({ length: 5 }, (_, i) => i + 1)
      .map((n) => `<button type="button" data-stars="${n}" ${n < v.min || n > v.max ? "disabled" : ""}>${art.star(n <= stars)}</button>`)
      .join(""));
    put($("#v-crew")!, S!.players
      .filter((p) => p.id !== me)
      .map((p) => `<button type="button" class="${best === p.id ? "on" : ""}" data-best="${p.id}">${art.bro(p.color, p.hair, 56, p.hat)}<b>${esc(p.name)}</b><small>☎️ ${p.stats.wins} · 💻 ${p.stats.hacks} · 🤫 ${p.stats.tips}</small></button>`)
      .join(""));
  };
  root.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("button");
    if (!el || (el as HTMLButtonElement).disabled || !boss) return;
    if (el.dataset.stars) stars = Number(el.dataset.stars);
    if (el.dataset.best) best = best === el.dataset.best ? "" : el.dataset.best;
    if (el.dataset.quote) $<HTMLInputElement>("#v-line")!.value = el.dataset.quote;
    if (el.id === "v-done") send({ t: "verdict", stars, line: $<HTMLInputElement>("#v-line")!.value, bestId: best });
    else sfx.tap();
    draw();
  });
  return {
    key: "verdict",
    update() {
      const s = S!;
      put($("#v-sum")!, `💰 <b>${s.bucks} / ${s.quota}</b> Bro-Bucks ${s.bucks >= s.quota ? L("✔ geschafft", "✔ reached") : L("✘ verfehlt", "✘ missed")}${boss ? ` · ${L("ein Stern mehr oder weniger ist erlaubt", "you may give one star more or less")}` : ""}`);
      draw();
      updateChat();
      tickTimers();
    },
  };
}
/** The face of whoever is the boss: a Bro with Bruno's moustache. */
const bossFace = (w: number) => {
  const p = player(S!.chiefId);
  return p ? art.bro(p.color, p.hair, w, "mustache") : art.boss(w);
};

/* ---------------- the shift of the day ---------------- */

const CALL_EMOJI: Record<CallOutcome, string> = { paid: "💸", hangup: "📴", timeout: "📴", dropped: "", baited: "🐱", exposed: "🕵️", calmed: "😌", refund: "😡", played: "🎭" };
/** The result as text for friends: no link, no code, no names. */
function dailyText() {
  const r = S!.review!;
  const d = r.daily!;
  const week = weekScore(mondayOf(d.date));
  return [
    `📞 Scam with your Bros · ${L("Schicht vom", "Shift of")} ${shortDate(d.date)}`,
    `💰 ${r.bucks} Bro-Bucks ${"⭐".repeat(r.stars)}`,
    d.calls.map((c) => CALL_EMOJI[c]).join("") || "🦗",
    ...(week && week.days > 1 ? [`🏆 ${L("Diese Woche", "This week")}: ${week.sum} (${week.days}/7)`] : []),
    `${d.team === 1 ? L("👤 alleine", "👤 alone") : `👥 ${d.team} Bros`}${career.daily.streak > 1 ? ` · 🔥 ${career.daily.streak} ${L("Tage in Folge", "days in a row")}` : ""}`,
  ].join("\n");
}

function deskCard() {
  const p = meP()!;
  if (S!.chief?.playerId === me) return `<div class="panel desk-me">${bossFace(130)}<h2 style="font-size:24px">${L("Chef", "Boss")} ${esc(p.name)}</h2><p class="hint" style="font-size:14px">${L("Niemand widerspricht dir. Zumindest nicht laut.", "Nobody disagrees with you. At least not out loud.")}</p></div>`;
  return `<div class="panel desk-me">
    ${art.bro(p.color, p.hair, 110, p.hat)}
    <h2 style="font-size:24px">${esc(p.name)}</h2>
    <div class="statline">
      <div><b>${p.stats.calls}</b>${L("Anrufe", "Calls")}</div><div><b>${p.stats.wins}</b>${L("Erfolge", "Deals")}</div>
      <div><b>${p.stats.bucks}</b>Bro-Bucks</div><div><b>${p.stats.hacks}</b>Hacks</div>
    </div>
    ${diplomas()}
    ${molePanel() || `<p class="hint" style="font-size:13px">${S!.intern ? L(`Nimm ein klingelndes Telefon ab. ${world().intern.name} hackt solange den PC des Anrufers.`, `Pick up a ringing phone. ${world().intern.name} hacks the caller's PC in the meantime.`) : L("Nimm ein klingelndes Telefon ab oder hilf Kollegen: Hack den PC ihres Anrufers und finde Infos, die Vertrauen bringen.", "Pick up a ringing phone or help your colleagues: hack their caller's PC and find info that builds trust.")}</p>`}
  </div>`;
}

/** There is room for a second one on this call. */
const canJoin = (c: CallView) => !!c.schemeId && !c.duo && !c.role && !c.offer && !c.ended && !S!.finale;

function officeView() {
  const s = S!;
  const others = s.calls.filter((c) => !c.ended && !onCall(c, me));
  const hackBusy = !!myHack();
  // who is ringing always comes first; on a small phone everything else would push them off the screen
  const around = `${onAirStrip()}${s.chief?.playerId === me ? "" : tapePanel(s.tape, esc, ask("tape"))}${phone && (s.night || s.redButton || s.branch === "volcano" || s.branch === "train") ? placePanel() : ""}${paulAsks()}${phone ? standinCard() + mottoPanel() : ""}`;
  const dead = !!s.happening?.menu && s.happening.menu.stage !== "human";
  return `<div class="row"><span>${art.phone(44)}</span><h2>${dead ? L("Die Leitung ist tot!", "The line is dead!") : s.queue.length ? L(`Es klingelt!`, `It's ringing!`) : L("Ruhe im Büro", "All quiet")}</h2>${s.hold ? `<span class="chip hold-chip" title="${esc(styleDef(s.hold)!.effect[uiLang()])}">🎹 ${styleDef(s.hold)!.emoji}<span class="lbl"> ${esc(styleDef(s.hold)!.name[uiLang()])}</span></span>` : ""}${visitChip()}${s.aired ? `<span class="chip aired" title="${esc(`${L("Alle haben euren Spot gesehen", "Everybody has seen your commercial")}: ${spotPlot(s.aired, uiLang())}`)}">📺 ${SPOT_GRADES[judgeSpot(s.aired).grade].emoji}</span>` : ""}<span class="chip" style="margin-left:auto" title="${L("Anrufer in der Leitung", "Callers on the line")}">${phone ? `☎️ ${s.queue.length}` : L(`${s.queue.length} in der Leitung`, `${s.queue.length} on the line`)}</span></div>
    ${s.queue.length
      ? `<div class="ringing">${s.queue
          .map((q, i) => `<div class="ringcard ${q.poach ? "poached" : ""} ${i === 0 ? "hot" : ""} ${q.vip ? "gold" : ""} ${q.dark ? "shade" : ""}">${art.caller(q.avatar, 54)}<div class="info"><b>${esc(q.name)}</b>${q.poach ? poachChip() : ""}${callerBadges(q) || (q.poach ? "" : esc(q.tagline))}</div>
            <div style="text-align:center"><div class="t" data-ends="${q.poach || q.expiresAt}"></div><button class="btn xs pink" data-act="answer" data-v="${q.id}" ${dead ? "disabled" : ""}>${L("📞 Abnehmen", "📞 Pick up")}</button></div></div>`)
          .join("")}</div>`
      : `<div class="empty-note">${L(`Gerade klingelt nichts. Gleich geht's weiter!`, `Nothing is ringing right now. More in a moment!`)}</div>`}
    ${around ? `<div class="around">${around}</div>` : ""}
    <div class="row" style="margin-top:6px"><h2 style="font-size:22px">${L("🧑‍💻 Laufende Gespräche", "🧑‍💻 Ongoing calls")}</h2></div>
    ${others.length
      ? others
          .map((c) => {
            const p = player(c.playerId);
            return `<div class="livecall">${art.caller(c.avatar, 44)}<div class="info"><b style="font-size:14px">${esc(c.name)}</b> ${L("mit", "with")} ${esc(p?.name ?? "?")}${c.duo ? ` &amp; ${nameOf(c.duo.id)}` : ""}${c.schemeId ? ` · ${qu(esc(world().scheme(c.schemeId)?.title))}` : L(" · wählt Masche", " · choosing a scheme")}
              <div class="bar"><i style="width:${c.trust}%; background:var(--mustard)"></i></div></div>
              <div class="lc-btns">${c.schemeId ? `<button class="btn xs" data-act="listen" data-v="${c.id}">${L("👂 Mithören", "👂 Listen in")}</button>` : ""}
              ${c.hiddenIntel > 0
                ? `<button class="btn xs mint" data-act="hack" data-v="${c.id}" ${hackBusy ? "disabled" : ""}>${L("💻 PC hacken", "💻 Hack PC")}</button>`
                : `<span class="chip">${L("🔒 Alles gefunden", "🔒 All found")}</span>`}
              ${knows("duo") && canJoin(c) ? `<button class="btn xs duo" data-act="duopick" data-v="${c.id}">${L("👯 Mitreden", "👯 Join in")}</button>` : ""}</div>${pickDuo === c.id && canJoin(c) ? roleChoice(c.id, L("Welche Rolle spielst du?", "Which role do you play?")) : ""}</div>`;
          })
          .join("")
      : s.intern
        ? `<div class="empty-note">${L(`Du bist alleine im Büro (fast: ${world().intern.name} ist da). Freunde können jederzeit mit dem Code <b>${esc(s.code)}</b> dazukommen und dir helfen.`, `You're alone in the office (almost: ${world().intern.name} is here). Friends can join any time with the code <b>${esc(s.code)}</b> and help you.`)}</div>`
        : `<div class="empty-note">${L(`Niemand telefoniert gerade. Sobald ein Kollege telefoniert, kannst du hier mithören, ihm Tipps flüstern oder den PC seines Anrufers hacken.`, `Nobody is on the phone. As soon as a colleague is, you can listen in, whisper tips or hack the caller's PC.`)}</div>`}
    ${s.paper.length ? `<div class="paper"><b>📰 ${L("Büro-Zeitung", "The Office Paper")}</b>${s.paper.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : ""}`;
}

/** How well a scheme suits a caller, as a label. */
function fitLabel(aff: number, again: boolean) {
  const pct = `${aff > 0 ? "+" : ""}${aff} %`;
  if (again) return `<span class="fit bad">${L("🔁 hat das schon", "🔁 already has it")} (${pct})</span>`;
  if (aff >= 10) return `<span class="fit great">${L("😍 liebt das", "😍 loves it")} (${pct})</span>`;
  if (aff > 0) return `<span class="fit">${L("🙂 passt", "🙂 fits")} (${pct})</span>`;
  if (aff === 0) return "";
  return `<span class="fit bad">${aff <= -10 ? L("😒 eher nicht", "😒 rather not") : L("😕 naja", "😕 meh")} (${pct})</span>`;
}

/** Build your own scheme: thing + problem + cure. */
function workshopView(c: CallView) {
  const w = workshop!;
  const persona = world().persona(c.personaId)!;
  const id = w.thing && w.trouble && w.cure ? customId(w.thing, w.trouble, w.cure) : "";
  const sc = id ? world().scheme(id) : undefined;
  const lang = S!.lang;
  const row = (kind: "thing" | "trouble" | "cure", title: string, parts: { id: string; emoji: string; text: string }[]) =>
    `<div class="ws-row"><b>${title}</b><div>${parts.map((p) => `<button class="chip ${w[kind] === p.id ? "on" : ""}" data-act="part" data-kind="${kind}" data-v="${p.id}">${p.emoji} ${esc(p.text)}</button>`).join("")}</div></div>`;
  return `<div class="schemes workshop">
    <div class="row"><h2>🧪 ${L("Die Werkstatt", "The workshop")}</h2><span class="sub">${L("Bastel eine Masche für", "Build a scheme for")} ${esc(first(c.name))}</span><span class="timer display" style="margin-left:auto; font-size:20px">⏳ <span data-ends="${c.endsAt}"></span></span></div>
    ${row("thing", L("1 · Was?", "1 · What?"), THINGS.map((t) => ({ id: t.id, emoji: t.emoji, text: t[lang].name })))}
    ${row("trouble", L("2 · Was hat es?", "2 · What's wrong?"), TROUBLES.map((t) => ({ id: t.id, emoji: t.emoji, text: t[lang].is })))}
    ${row("cure", L("3 · Eure Lösung", "3 · Your solution"), CURES.map((t) => ({ id: t.id, emoji: t.emoji, text: t[lang].name })))}
    <div class="ws-out ${sc ? "ready" : ""}">${
      sc
        ? `<span class="em">${sc.emoji}</span><div><b>${qu(esc(sc.title))}</b><span>${L(`${sc.amount} Bro-Bucks für die`, `${sc.amount} Bro-Bucks for the`)} ${esc(sc.goal)}</span><span>${isPerfect(id) ? `✨ <b>${L("Perfekte Lösung!", "Perfect solution!")}</b>` : L("🤔 Passt die Lösung zum Problem?", "🤔 Does the solution match the problem?")} ${fitLabel(affinity(persona, id) - (c.sold.includes(id) ? RULES.soldPenalty : 0), c.sold.includes(id))}</span></div>`
        : `<div><span>${L("Wähl aus jeder Reihe etwas. Je besser die Lösung zum Problem passt, desto mehr wird bezahlt.", "Pick something from every row. The better the solution matches the problem, the more they pay.")}</span></div>`
    }</div>
    <div class="row"><button class="btn ghost sm" data-act="workshop" data-v="">← ${L("Zurück", "Back")}</button><button class="btn ghost sm" data-act="wsrandom">🎲 ${L("Zufall", "Random")}</button><button class="btn pink sm" style="margin-left:auto" data-act="scheme" data-v="${id}" ${sc ? "" : "disabled"}>${L("Das erzähle ich!", "That's my story!")} ➤</button></div>
  </div>`;
}

/** Somebody thinks we're the pizzeria. Are we? */
function wrongNumber(c: CallView) {
  const x = placeOf(c.place!.id)!;
  const name = x.name[uiLang()];
  return `<div class="wrongno"><div class="row"><h2>☎️ ${L("Falsch verbunden!", "Wrong number!")} ${ask("wrong")}</h2><span class="timer display" style="margin-left:auto; font-size:20px">⏳ <span data-ends="${c.endsAt}"></span></span></div>
    <div class="wn-say">${art.caller(c.avatar, 110)}<p>${qu(esc(c.messages.at(-1)?.text ?? ""))}</p></div>
    <div class="wn-two"><button class="scard" data-act="pretend" data-v="yes"><span class="em">${x.emoji}</span><b>${L(`Klar, hier ist ${esc(name)}!`, `Sure, this is ${esc(name)}!`)}</b><span class="sub">${L("Spiel mit und erfüll vier Wünsche. Je echter du klingst, desto mehr zahlt der Anruf.", "Play along and grant four wishes. The more real you sound, the more the call pays.")}</span></button>
    <button class="scard" data-act="pretend" data-v="no"><span class="em">🙅</span><b>${L("Verwählt, hier ist Bros Inc.", "Wrong number, this is Bros Inc.")}</b><span class="sub">${L("Dann eben eine ganz normale Masche.", "Then it's just a perfectly normal scheme.")}</span></button></div></div>`;
}

function schemePicker(c: CallView) {
  const s = S!;
  if (workshop && !c.dark) return workshopView(c);
  if (c.dark) return whoIsThere(c);
  if (c.place && !c.place.on) return wrongNumber(c);
  const persona = world().persona(c.personaId)!;
  const likes = (id: string) => affinity(persona, id) - (c.sold.includes(id) ? RULES.soldPenalty : 0);
  const mine = world().schemes.filter((sc) => s.schemes.includes(sc.id));
  // a long list starts with what this caller likes
  if (mine.length > 6) mine.sort((a, b) => likes(b.id) - likes(a.id));
  return `<div class="schemes">
    <div class="row"><h2>${L("Wähle deine Masche für", "Choose your scheme for")} ${esc(first(c.name))}</h2><span class="timer display" style="margin-left:auto; font-size:20px">⏳ <span data-ends="${c.endsAt}"></span></span></div>
    <p class="hint">${esc(c.name)} ${L("ist dran und wartet. Welche absurde Geschichte erzählst du?", "is on the line, waiting. Which absurd story will you tell?")}</p>
    <div class="sgrid ${s.schemes.length > 3 ? "many" : ""}">${mine
      .map((sc) => {
        const fit = fitLabel(likes(sc.id), c.sold.includes(sc.id));
        return `<button class="scard" data-act="scheme" data-v="${sc.id}">${fit}<span class="em">${sc.emoji}</span><b>${qu(esc(sc.title))}</b><span class="sub">${L(`Ziel: ${sc.amount} Bro-Bucks für die`, `Goal: ${sc.amount} Bro-Bucks for the`)} ${esc(sc.goal)}</span>${twistOf(sc.id) ? `<span class="sidefx">${twistOf(sc.id)!.emoji} ${esc(twistOf(sc.id)!.text[uiLang()])}</span>` : ""}</button>`;
      })
      .join("")}${knows("workshop") ? `<button class="scard make" data-act="workshop" data-v="open"><span class="em">🧪</span><b>${L("Eigene Masche basteln", "Build your own scheme")}</b><span class="sub">${L(`Gegenstand + Problem + Lösung, bis ${CUSTOM.perfectAmount} Bro-Bucks`, `Thing + problem + solution, up to ${CUSTOM.perfectAmount} Bro-Bucks`)}</span></button>` : ""}</div>
    ${world().schemes.some((sc) => sc.shop && !s.schemes.includes(sc.id)) ? `<div class="locked"><span>${L("🔒 Im Bro-Shop:", "🔒 In the Bro Shop:")}</span>${world().schemes.filter((sc) => sc.shop && !s.schemes.includes(sc.id)).map((sc) => `<span class="chip">${sc.emoji} ${esc(sc.title)}</span>`).join("")}</div>` : ""}
    <div><button class="btn ghost sm" data-act="hangup" data-v="${c.id}">${L("📴 Auflegen", "📴 Hang up")}</button></div>
  </div>`;
}

/** Suggestions stay on one line; the phone has room to wrap them. */
const short = (x: string, max: number) => (phone || x.length <= max ? x : `${x.slice(0, max - 2)}…`);

function callSkeleton() {
  return `<div class="chat-h" id="call-h"></div>
    <div class="duo-bar" id="duo-bar"></div>
    <div class="msgs scroll" id="msgs"></div>
    <div class="composer">
      <div class="typing" id="typing"></div>
      <div id="contest"></div>
      <div id="tunnel"></div>
      <div class="gimmick" id="gimmick" hidden></div>
      <div class="mt-row" id="motto-row" hidden></div>
      <div class="sugg" id="sugg"></div>
      <form class="row" data-form="say" autocomplete="off"><button type="button" class="motto-live" id="motto-live" data-act="motto" hidden></button><input id="say" class="input" maxlength="220" placeholder="${L("Was sagst du dem Anrufer?", "What do you say to the caller?")}"><button class="btn sm" id="say-btn">${L("Senden ➤", "Send ➤")}</button></form>
    </div>`;
}

function updateCall(c: CallView) {
  const sc = world().scheme(c.schemeId!)!;
  const steps = c.stages
    .map((st) => `<span class="step ${st.done ? "done" : st.current ? "now" : ""}">${st.done ? "✔" : st.current ? "▶" : "·"} ${esc(st.label)}${st.id === "proof" && st.current ? ` ${c.proof[0]}/${c.proof[1]}` : ""}</span>`)
    .join("") + (c.rita ? `<span class="step now">💬 ${L(`Noch ${c.rita.left} Sätze`, `${c.rita.left} sentences left`)}</span><span class="step">${L("Sie nimmt", "She takes")}: ${Math.round((c.rita.claim * (1 - c.trust / 100)) / 10) * 10} BB</span>` : "") + (c.place ? `<span class="step now">💬 ${c.place.left === 1 ? L("Noch ein Wunsch", "One wish left") : L(`Noch ${c.place.left} Wünsche`, `${c.place.left} wishes left`)}</span>` : "") + (c.role ? `<span class="step role">${c.role.emoji} ${esc(c.role.title)}</span>` : "");
  put($("#call-h")!, `<span style="font-size:26px">${c.place ? placeOf(c.place.id)!.emoji : c.rita ? "😡" : sc.emoji}</span><div style="min-width:0"><div class="display">${c.place ? `${L("Du bist jetzt", "You are now")}: ${esc(placeOf(c.place.id)!.name[uiLang()])}` : c.rita ? `${L("Reklamation", "Complaint")}: ${c.rita.claim} BB` : `${L("Masche", "Scheme")}: ${qu(esc(sc.title))}`}</div><div class="stepbar">${steps}</div></div><span class="timer">⏳ <span data-ends="${c.endsAt}"></span></span>${c.pair ? `<div class="ph-pair">${pairBars(c)}</div>` : `<div class="ph-trust">${trustBar(c.trust, 16)}<b>${Math.round(c.trust)} %</b></div>`}${S?.finale ? `<div class="ph-mood">${S.finale.mood.emoji} <b>${esc(S.finale.mood.label)}:</b> ${esc(S.finale.mood.hint)}<br>${esc(S.finale.trick)}</div>` : inWave() ? `<div class="ph-mood alert">🌊 ${L("WELLE! Jeder Satz zählt doppelt", "WAVE! Every sentence counts double")}</div>` : c.drifting ? `<div class="ph-mood alert">🎈 ${esc(first(c.name))} ${L("schwebt davon! Sag etwas!", "is floating away! Say something!")}</div>` : S?.train ? `<div class="ph-mood railline ${S.train.part === "tunnel" ? "alert" : ""}">${S.train.part === "tunnel" ? `🚇 ${L(`TUNNEL! Höchstens ${S.train.words} Wörter`, `TUNNEL! ${S.train.words} words at most`)}` : `${stationOf(S.train.region)!.emoji} ${stationOf(S.train.region)!.taste[uiLang()]} +${TRAIN.taste}`}</div>` : S?.eruptsAt ? `<div class="ph-mood heatline"><span>🌋 <span data-heat></span></span><div class="heat"><i></i></div>${coolButton()}</div>` : ""}`);
  put($("#duo-bar")!, duoBar(c, me, nameOf));
  const box = $("#msgs")!;
  const fresh = !guided() && !c.rita && !c.place && !c.messages.some((m) => m.from === "player") && (meP()?.stats.calls ?? 0) < 2;
  const coach = fresh
    ? `<div class="coach"><b>${L(`👋 So geht's`, `👋 How it works`)}</b><span>${L(`${esc(first(c.name))} will der Reihe nach wissen: <b>Wer?</b> → <b>Was?</b> → <b>Beweis</b> → <b>Preis</b> → <b>Deal</b>. Stell dich zuerst vor.`, `${esc(first(c.name))} wants to know, one after the other: <b>Who?</b> → <b>What?</b> → <b>Proof</b> → <b>Price</b> → <b>Deal</b>. Introduce yourself first.`)}</span><span>${L(`Klick einen 💬-Vorschlag oder schreib selbst. <span class="kbd">Enter</span> sendet. Unter deiner Nachricht siehst du, was ankam.`, `Click a 💬 suggestion or write your own. <span class="kbd">Enter</span> sends. Below your message you see what worked.`)}</span></div>`
    : "";
  box.innerHTML = coach + c.messages.map((m) => msgHtml(c, m)).join("");
  put($("#typing")!, c.thinking ? `${esc(first(c.name))} ${L("denkt nach…", "is thinking…")}` : `<span class="concern">${c.place ? `🎭 <b>${L("Bleib in der Rolle und geh auf den Wunsch ein", "Stay in the role and answer the wish")}</b>` : c.rita ? `💔 <b>${esc(c.concern)}</b>` : `🎯 ${esc(asker(c))} ${L("will wissen", "wants to know")}: <b>${qu(esc(c.concern))}</b>`}</span>`);
  const tips = c.whispers
    .filter((w) => !w.used)
    .slice(-2)
    .reverse()
    .map((w) => `<button class="chip tip" data-act="insert" data-v="${esc(w.text)}" title="${L("Tipp von", "Tip from")} ${esc(w.name)}">🤫 ${esc(w.name)}: ${esc(short(w.text, 50))}</button>`);
  const chips = c.intel
    .filter((i) => !i.used)
    .map((i) => `<button class="chip hot" data-act="insert" data-v="${esc(`${W("Ich weiss da was:", "I know something:")} ${i.label}`)}">🔓 Intel: ${esc(short(i.label, 36))}</button>`);
  // sentences that fit the moment: the caller's brain knows what it wants to hear
  chips.unshift(...tips);
  // a personal question: the advice has consequences, and it costs nothing
  if (c.story) chips.unshift(`<div class="advice"><b>${c.story.emoji} ${L("Dein Rat hat Folgen", "Your advice has consequences")}: ${qu(esc(c.story.title))}</b>${c.story.choices.map((x) => `<button class="chip story" data-act="story" data-v="${x.choice}">${esc(x.text)}</button>`).join("")}</div>`);
  for (const x of duoSentences(c, me, nameOf, S!.lang)) chips.push(`<button class="chip say duo" data-act="insert" data-v="${esc(x)}">👯 ${esc(short(x, 58))}</button>`);
  if (c.note && c.playerId === me) chips.push(`<button class="chip say paulnote" data-act="insert" data-v="${esc(c.note)}">📝 ${L("Zettel von Paul", "Paul's note")}: ${esc(short(c.note, 48))} <b>+${TALENT.note}</b></button>`);
  for (const x of c.suggest) if (x !== c.note) chips.push(`<button class="chip say" data-act="insert" data-v="${esc(x)}">💬 ${esc(c.place ? x : short(x, 58))}</button>`);
  const munching = meP()?.snack;
  if (munching) chips.push(`<span class="chip snack-on">${snackOf(munching.id)!.emoji} ${munching.left === 1 ? L("noch ein Satz", "one sentence left") : L(`noch ${munching.left} Sätze`, `${munching.left} sentences left`)}</span>`);
  else if (!c.rita && !c.place && !S?.finale && S?.owned.includes("snacks") && (meP()?.snacksLeft ?? 0) > 0 && S.bucks >= SNACK.price) chips.push(`<button class="chip" data-act="snacks">🍫 ${L("Snack", "Snack")}</button>`);
  if (!c.rita && !c.place && knows("duo") && alone() && !c.duo && !c.role && !c.offer) chips.push(`<button class="chip duo" data-act="duopick" data-v="${c.id}" title="${L("Paul spielt die andere Rolle. Meistens gut.", "Paul plays the other role. Usually well.")}">${L("👯 Paul dazuholen", "👯 Bring in Paul")}</button>`);
  if (!c.rita && !c.place && knows("transfer") && !S?.finale && !c.role && !c.duo) {
    const free = !!S?.intern || S!.players.some((p) => p.id !== me && p.connected && p.id !== S!.chief?.playerId && !S!.calls.some((x) => !x.ended && onCall(x, p.id)));
    chips.push(`<button class="chip link" data-act="pickrole" data-v="${c.id}" ${free ? "" : "disabled"} title="${free ? L("Gib den Anruf an einen Kollegen, der eine Rolle spielt", "Give the call to a colleague who plays a role") : L("Gerade telefonieren alle", "Everyone is on the phone right now")}">${L("🔀 Weiterverbinden", "🔀 Put through")}</button>`);
  }
  if (alone() && c.hiddenIntel > 0) chips.push(`<button class="chip hackme" data-act="hack" data-v="${c.id}" title="${L("Der Anrufer wartet so lange", "The caller waits meanwhile")}">${L("💻 Selber hacken", "💻 Hack it yourself")}</button>`);
  if (!S?.finale) chips.push(`<button class="chip" data-act="hangup" data-v="${c.id}">${L("📴 Auflegen", "📴 Hang up")}</button>`);
  if (pickRole && (pickRole !== c.id || c.role || c.offer)) pickRole = "";
  if (pickDuo && (pickDuo !== c.id || c.duo)) pickDuo = "";
  put($("#sugg")!, c.offer ? holdView(c) : pickRole ? rolePicker(c) : pickDuo ? roleChoice(c.id, L("Welche Rolle spielst du?", "Which role do you play?")) : chips.join(""));
  mottoLive();
  box.scrollTop = box.scrollHeight; // only now: the suggestions decide how much room is left
  const dark = S?.happening?.id === "blackout";
  const stolen = S?.happening?.id === "pigeon";
  const btn = $<HTMLButtonElement>("#say-btn")!;
  btn.disabled = c.thinking || dark || stolen || !!c.offer;
  if (c.offer) put($("#typing")!, `<span class="concern">🎵 ${esc(first(c.name))} ${L("hört die Warteschleife…", "is listening to the hold music…")}</span>`);
  $<HTMLInputElement>("#say")!.placeholder = stolen ? L("🐦 Gudrun hat deinen Hörer!", "🐦 Gudrun has your receiver!") : dark ? L("⚡ Kein Strom… gleich geht's weiter.", "⚡ No power… back in a moment.") : L("Was sagst du dem Anrufer?", "What do you say to the caller?");
  if (stolen) $("#typing")!.textContent = L("🐦 Gurr… Der Anrufer wartet, bis die Taube aufgibt.", "🐦 Coo… The caller waits until the pigeon gives up.");
  if (dark) $("#typing")!.textContent = L("⚡ Stromausfall: Der Anrufer wartet.", "⚡ Blackout: the caller is waiting.");
}

/** "Ich verbinde Sie weiter": which role would convince this caller? */
function rolePicker(c: CallView) {
  const things = world().scheme(c.schemeId!)!.things;
  return `<div class="roles"><div class="row"><b>${S!.intern ? L("Welche Stimme verstellst du?", "Which voice will you put on?") : L("Mit wem verbindest du? Ein Kollege spielt die Rolle.", "Who do you put them through to? A colleague plays the role.")}</b><button class="btn xs ghost" data-act="pickrole" data-v="">✕</button></div>
    <div class="rgrid">${world().roles.filter((r) => c.roles.includes(r.id)).map((r) => `<button data-act="transfer" data-v="${r.id}"><span>${r.emoji}</span><b>${esc(r.title.replace("{things}", things))}</b><small>${esc(r.hint)}</small></button>`).join("")}</div></div>`;
}

/** Waiting for a colleague to take over. */
function holdView(c: CallView) {
  return `<div class="hold"><span class="notes3">🎵 🎶 🎵</span><b>${L("Gesucht", "Looking for")}: ${c.offer!.role.emoji} ${esc(c.offer!.role.title)}</b><span>${L("Noch", "Still")} <span data-ends="${c.offer!.endsAt}"></span></span><button class="btn xs ghost" data-act="transfer" data-v="">${L("Doch selber", "Never mind")}</button></div>`;
}

function listenSkeleton() {
  return `<div class="chat-h listen-h" id="listen-h"></div>
    <div class="msgs scroll" id="msgs"></div>
    <div class="composer">
      <div class="typing" id="typing"></div>
      <div class="tips-sent" id="tips-sent"></div>
      <div class="sugg" id="sugg"></div>
      <form class="row" data-form="whisper" autocomplete="off"><input id="whisper" class="input" maxlength="120" placeholder="${L("Flüster-Tipp…", "Whisper a tip…")}"><button class="btn sm pink" id="whisper-btn">${L("🤫 Flüstern", "🤫 Whisper")}</button></form>
    </div>`;
}

/** Listening in on a colleague's call: read along and whisper tips. */
function updateListen(c: CallView) {
  const sc = world().scheme(c.schemeId!)!;
  const talker = player(c.playerId);
  const steps = c.stages.map((st) => `<span class="step ${st.done ? "done" : st.current ? "now" : ""}">${st.done ? "✔" : st.current ? "▶" : "·"} ${esc(st.label)}</span>`).join("");
  put($("#listen-h")!, `<span style="font-size:26px">👂</span><div style="min-width:0"><div class="display">${L("Du hörst mit", "You're listening to")}: ${esc(first(talker?.name ?? "?"))} &amp; ${esc(first(c.name))}</div><div class="stepbar">${steps}<span class="step">${sc.emoji} ${Math.round(c.trust)} %</span>${c.role ? `<span class="step role">${c.role.emoji} ${esc(c.role.title)}</span>` : ""}</div></div>
    <span class="timer">⏳ <span data-ends="${c.endsAt}"></span></span>
    ${c.hiddenIntel > 0 && !myHack() && S?.chief?.playerId !== me ? `<button class="btn xs mint" data-act="hack" data-v="${c.id}">${L("💻 Hacken", "💻 Hack")}</button>` : ""}
    ${S?.finale ? "" : `<button class="btn xs ghost" data-act="unlisten" title="${L("Zurück ins Büro", "Back to the office")}">✕</button>`}`);
  const box = $("#msgs")!;
  const follow = box.dataset.call !== c.id || box.scrollHeight - box.scrollTop - box.clientHeight < 40;
  box.innerHTML = c.messages.map((m) => msgHtml(c, m)).join("");
  box.dataset.call = c.id;
  put($("#typing")!, c.thinking
    ? `${esc(first(c.name))} ${L("denkt nach…", "is thinking…")}`
    : `<span class="concern">🎯 ${esc(asker(c))} ${L("will wissen", "wants to know")}: <b>${qu(esc(c.concern))}</b></span>`);
  const mine = c.whispers.filter((w) => w.playerId === me);
  put($("#tips-sent")!, mine.length
    ? mine.map((w) => `<span class="${w.used ? "used" : ""}">${w.used ? "✔" : "🤫"} ${esc(w.text)}</span>`).join("")
    : `<span class="hint-s">${L(`Flüstere ${esc(first(talker?.name ?? "deinem Kollegen"))} einen Tipp. Wird er gesagt, gibt es Vertrauen extra.`, `Whisper a tip to ${esc(first(talker?.name ?? "your colleague"))}. If it's said out loud, trust goes up.`)}</span>`);
  // ideas: what this caller likes (from the caller card) and sentences that fit the moment
  const persona = world().persona(c.personaId);
  const said = c.messages.filter((m) => m.from === "player").map((m) => m.text.toLowerCase()).join(" ");
  const likes = (persona?.likes ?? []).filter((w) => w.length > 3 && !said.includes(w)).slice(0, 2);
  const cap = (w: string) => w[0].toUpperCase() + w.slice(1);
  const ideas = [...likes.map((w) => W(c.du ? `Apropos ${cap(w)}: Da kennst du dich doch aus, oder?` : `Apropos ${cap(w)}: Da kennen Sie sich doch aus, oder?`, `Speaking of ${w}: you know all about that, don't you?`)), ...c.suggest.slice(0, 2)];
  put($("#sugg")!, ideas
    .map((x) => `<button class="chip say" data-act="whisperins" data-v="${esc(x)}">💡 ${esc(short(x, 54))}</button>`)
    .join(""));
  if (c.offer) put($("#typing")!, `<span class="concern">🎵 ${L("Warteschleife", "Hold music")}: ${c.offer.role.emoji} ${esc(c.offer.role.title)}?</span>`);
  if (follow) box.scrollTop = box.scrollHeight; // only now: the ideas decide how much room is left
}

/** When I last said something on the phone, and a sentence that still has to wait. */
let lastSay = 0;
let sayTimer = 0;

function msgHtml(c: CallView, m: CallView["messages"][number]) {
  if (m.from === "system") return `<div class="msg sysm">${esc(m.text)}</div>`;
  if (m.from === "caller") {
    const half = m.half === undefined ? undefined : c.pair?.[m.half];
    return `<div class="msg ${m.half === 1 ? "second" : ""}"><span>${art.caller(half?.avatar ?? c.avatar, 36, c.outcome === "baited")}</span><div class="bubble ${m.story ? "story" : ""}"><span class="who">${esc(half?.name ?? first(c.name))}${m.story ? " 💬" : ""}</span>${esc(m.text)}</div></div>`;
  }
  const p = player(m.playerId);
  const paul = m.playerId === "paul";
  const d = m.delta === undefined ? "" : `<span class="delta ${m.delta < 0 ? "neg" : ""}">${m.delta > 0 ? "+" : ""}${m.delta}</span>`;
  const notes = m.notes?.length ? `<div class="why">${m.notes.map((n) => `<span class="${n.startsWith("+") ? "good" : n.startsWith("−") ? "bad" : ""}">${esc(n)}</span>`).join("")}</div>` : "";
  return `<div class="msg ${m.playerId === me ? "me" : "mate"}">${p ? avatar(p, 36) : paul ? `<span>${art.intern(36)}</span>` : ""}<div class="bubble"><span class="who">${paul ? world().intern.name : esc(p?.name ?? "?")} · ${m.as ? esc(m.as) : "Bros Inc."}</span>${esc(m.text)}${d}${notes}</div></div>`;
}

const missCost = (h: HackView) => (h.kind === "password" ? RULES.hackMissPassword : RULES.hackMissPenalty);
/** The clock of my hack jumped: that was a mistake. */
let hackClock = { id: "", endsAt: 0 };
function hackView() {
  const s = S!;
  const h = myHack()!;
  const c = s.calls.find((x) => x.id === h.callId);
  const persona = c ? world().persona(c.personaId) : undefined;
  const os = persona && OS[persona.id] ? L(...OS[persona.id]) : "BroOS";
  const found = h.result
    ? `<div class="panel found ${h.result === "fail" ? "fail" : ""}">
        ${h.result === "win"
          ? `<h3>${L("🔓 Intel gefunden!", "🔓 Intel found!")}</h3><p style="font-size:14px; margin:6px 0 10px">${esc(h.found)}</p><p class="disc">${L(`Steht jetzt beim Gespräch. Wer es erwähnt, bekommt Vertrauen.`, `It's shown with the call now. Mention it to gain trust.`)}</p>`
          : `<h3>${L("⌛ Zu langsam!", "⌛ Too slow!")}</h3><p style="font-size:14px; margin:6px 0 10px">${L("Die Firewall hat dich rausgeworfen.", "The firewall kicked you out.")}</p>`}
        <div class="row" style="margin-top:8px">${h.result === "fail" && c && !c.ended ? `<button class="btn sm" data-act="hack" data-v="${h.callId}">${L("Nochmal", "Again")}</button>` : ""}<button class="btn sm ghost" data-act="closehack">${L("Schliessen", "Close")}</button></div>
      </div>`
    : "";
  const missed = !h.result && hackClock.id === h.callId && h.endsAt < hackClock.endsAt;
  if (missed) sfx.oops();
  hackClock = { id: h.result ? "" : h.callId, endsAt: h.endsAt };
  return `<div class="desk ${missed ? "missed" : ""}">
    <div class="desk-bar"><div class="dots"><i></i><i></i><i></i></div><span class="dt">${L("Fernzugriff 😎", "Remote access 😎")} · <span class="mono">${esc(os)}</span> · </span>${L(`${esc(c ? first(c.name) : "?")}s Rechner`, `${esc(c ? first(c.name) : "?")}'s computer`)}
      <span class="chip hack-clock" style="margin-left:auto">⏱ <span data-ends="${h.endsAt}"></span></span><button class="btn xs ghost" data-act="closehack">✕</button></div>
    <div class="wall">
      <div class="icons">
        <div class="icon"><div class="ic">📁</div>${L("Dokumente</div>", "Documents</div>")}
        <div class="icon"><div class="ic">🐾</div>${L("Haustiere.txt", "Pets.txt")}</div>
        <div class="icon lock"><div class="ic">🔒</div>${L("GEHEIM", "SECRET")}</div>
        <div class="icon"><div class="ic">🗑</div>${L("Papierkorb", "Trash")}</div>
      </div>
      <div class="win">
        <div class="wt"><span>${L("Terminal von", "Terminal of")} ${esc(meP()?.name)}</span><span>${h.progress}/${h.steps}</span></div>
        <div class="term mono">
          <div class="intro"><span class="y">&gt;</span> ${L(`umgehe_firewall <span class="p">--mit-charme</span>`, `bypass_firewall <span class="p">--with-charm</span>`)}</div>
          <div class="intro">${L("  Firewall fühlt sich geschmeichelt… ✔", "  Firewall feels flattered… ✔")}</div>
          ${hackLines(h.kind).map((l) => `<div><span class="y">&gt;</span> ${l}</div>`).join("")}
        </div>
        ${hackBody(h, !!h.hideAt && now() >= h.hideAt)}
      </div>
      ${found}
    </div>
    <div class="taskbar"><span class="start">Start</span><span>Terminal</span><span class="disc" style="margin-left:auto">${hackHint(h.kind)} · ${L(`Fehler = −${missCost(h)} s · Reine Fantasie-Hackerei.`, `Mistake = −${missCost(h)} s · Pure fantasy hacking.`)}</span></div>
  </div>`;
}

/** Until when the result stays; an offer needs a moment to think. */
const resultUntil = (c: CallView) => (c.trade && !c.trade.taken && mayTrade(c) ? c.trade.until : (c.endedAt ?? now()) + RESULT_SECONDS * 1000);
const mayTrade = (c: CallView) => c.playerId === me || c.duo?.id === me;

/** "I'd rather give you my trombone": the thing next to the money. */
function tradeCard(c: CallView): string {
  const x = curioOf(c.trade?.id);
  if (!x || !c.trade || !mayTrade(c)) return "";
  const lang = uiLang();
  const kind = CURIO_KINDS[x.kind];
  const have = S!.cabinet.filter((y) => curioOf(y.id)?.kind === x.kind).length;
  if (c.trade.taken) return `<div class="trade done"><span class="thing-em">${x.emoji}</span><div><b>${esc(x.name[lang])}</b><small>${L("steht jetzt in eurer Vitrine.", "is in your cabinet now.")} <i>${qu(esc(x.sign[lang]))}</i></small></div></div>`;
  const poor = S!.bucks < (c.amount ?? 0);
  return `<div class="trade"><span class="thing-em">${x.emoji}</span><div><b>${esc(x.name[lang])}</b>
      <small>${ask("curio")} ${kind.emoji} ${kind.name[lang]} ${have + 1}/${CURIO.set}${have + 1 === CURIO.set ? ` → <b>${kind.perk[lang]}!</b>` : ""}${S!.wish === x.kind ? ` · 👒 ${L("Heute doppelt gesucht!", "Wanted today, pays double!")}` : ""}</small>
      <small class="calm">${L(`Die ${c.amount} BB zählen dann nicht für die Quote. Am Abend könnt ihr das Stück verkaufen, der Preis ist jeden Tag anders.`, `The ${c.amount} BB won't count for the quota then. In the evening you can sell the piece; the price is different every day.`)}</small></div>
    <div class="row"><button class="btn sm" data-act="trade" data-v="${c.id}" ${poor ? "disabled" : ""}>🏺 ${L("Ding nehmen", "Take the thing")}</button><button class="btn sm mint" data-act="dismiss">💸 ${L(`${c.amount} BB behalten`, `Keep the ${c.amount} BB`)} <span class="sub-t">(<span data-ends="${c.trade.until}"></span>)</span></button></div></div>`;
}

function resultView(c: CallView) {
  const map: Record<string, [string, string]> = {
    paid: ["💸", `+${c.amount ?? 0} Bro-Bucks!`],
    hangup: ["📴", L("Aufgelegt!", "Hung up!")],
    timeout: ["⌛", L("Keine Zeit mehr!", "Out of time!")],
    dropped: ["📴", L("Du hast aufgelegt.", "You hung up.")],
    baited: ["🐱", "Scambaiter!"],
    calmed: ["😌", `${L("Rita ist zufrieden!", "Rita is content!")} +${c.amount ?? 0}`],
    refund: ["😡", `−${c.amount ?? 0} Bro-Bucks`],
    played: [placeOf(c.place?.id)?.emoji ?? "🎭", `${L("Mitgespielt!", "Played along!")} +${c.amount ?? 0}`],
    exposed: ["🕵️", `${L("Enttarnt!", "Exposed!")} +${c.amount ?? 0}`],
  };
  const [em, title] = map[c.outcome ?? "dropped"];
  const lastCaller = [...c.messages].reverse().find((m) => m.from === "caller");
  const swapped = !!c.trade?.taken;
  return `<div class="result"><div>
    <div style="font-size:${c.trade ? 48 : 80}px">${swapped ? "🏺" : em}</div>
    <h1>${swapped ? L("Tauschgeschäft!", "Fair trade!") : esc(title)}</h1>
    ${lastCaller ? `<p style="font-size:17px; margin:14px auto; max-width:460px">${qu(esc(lastCaller.text))}<br><span class="sub">– ${esc(c.name)}</span></p>` : ""}
    ${tradeCard(c)}
    ${tradeCard(c) ? "" : c.summary && (c.summary.good.length || c.summary.bad.length)
      ? `<div class="debrief"><div><b>${L("👍 Kam gut an", "👍 Went down well")}</b>${c.summary.good.map((g) => `<span>${esc(g)}</span>`).join("") || "<span>–</span>"}</div><div><b>${L(`👎 Kam schlecht an`, `👎 Didn't work`)}</b>${c.summary.bad.map((g) => `<span>${esc(g)}</span>`).join("") || "<span>–</span>"}</div></div>`
      : ""}
    ${S?.finale || (c.trade && !c.trade.taken && mayTrade(c)) ? "" : `<button class="btn pink" data-act="dismiss" style="margin-top:10px">${L("Zurück ins Büro <span", "Back to the office <span")} class="sub-t">(<span data-ends="${resultUntil(c)}"></span>)</span></button>`}
  </div></div>`;
}

/* ---------------- finale ---------------- */

function finaleBar(f: FinaleView) {
  const c = S!.calls.find((x) => x.id === f.callId);
  const share = c ? (c.proof[0] / Math.max(1, c.proof[1])) * 100 : 0;
  return `<div class="clock"><b>🌩️ ${L("Das Finale", "The finale")}</b></div>
    <div class="quota"><span class="display" style="font-size:18px">${L("Überzeugt", "Convinced")}</span><div class="bar"><i style="width:${share}%; background:var(--violet)"></i><span>${c?.proof[0] ?? 0} / ${c?.proof[1] ?? 0}</span></div></div>`;
}

function finalePanel(f: FinaleView) {
  const c = S!.calls.find((x) => x.id === f.callId);
  const talker = player(c?.playerId);
  const next = player(f.nextId);
  return `<div class="panel mood-card m-${f.mood.id}"><b><span>${f.mood.emoji}</span>${esc(f.mood.label)}</b><p>${esc(f.mood.hint)}</p><p class="trick">${esc(f.trick)}</p>
      <div class="dots3">${Array.from({ length: f.moods }, (_, i) => `<i class="${i < f.moodIndex ? "done" : i === f.moodIndex ? "now" : ""}"></i>`).join("")}<small>${L("Laune", "mood")} ${f.moodIndex + 1}/${f.moods}</small></div></div>
    <div class="panel turn-card"><h3>📞 ${talker?.id === me ? L("Du bist dran!", "Your turn!") : esc(talker?.name ?? "?")} <span class="t" data-ends="${f.turnEndsAt}"></span></h3>${
      next ? `<p class="disc">⏭️ ${L("Danach", "Next")}: <b>${next.id === me ? L("du", "you") : esc(next.name)}</b></p>` : `<p class="disc">${L("Schweigen kostet Vertrauen.", "Silence costs trust.")}</p>`
    }</div>`;
}

/** This day of this game in this room: it gives experience once. */
const dayKey = () => `${S!.code}:${S!.game}:${S!.day}`;

function mountEnding(): Mounted {
  stage.innerHTML = `<section class="screen ending" id="ending"></section>`;
  return {
    key: "ending",
    update() {
      const s = S!;
      const e = s.ending!;
      const reward = earn(`${dayKey()}:${e.won ? "won" : "lost"}`, e.won ? XP_FINALE.won : XP_FINALE.lost, e.won, [...(e.stories.some((x) => x.level === 2) ? ["story"] : []), ...(e.won && e.branch !== "office" ? [e.branch] : [])]);
      storiesEnded(e.stories);
      const stars = e.days.reduce((n, d) => n + d.stars, 0);
      put($("#ending")!, `
        ${e.won ? `<div class="confetti">${Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%; background:${COLORS[i % COLORS.length]}; animation-delay:${(i % 12) * 0.25}s; animation-duration:${3 + (i % 5) * 0.5}s"></i>`).join("")}</div>` : ""}
        <div class="end-l">
          <h1 class="bigtitle small">${e.won ? L("Geschafft!<span>Legenden!</span>", "You did it!<span>Legends!</span>") : L("Aufgelegt…<span>Knapp daneben</span>", "Hung up…<span>So close</span>")}</h1>
          <div class="panel speech">${qu(esc(e.line))}</div>
          ${e.stories.length ? `<div class="panel became"><h3>📖 ${L("Was aus ihnen wurde", "What became of them")}</h3>${e.stories.map((x) => `<div class="l${x.level}"><span>${x.emoji}</span><p><b>${esc(x.title)}</b>${esc(x.text)}</p></div>`).join("")}</div>` : `<div class="end-boss">${art.bossBig()}</div>`}
        </div>
        <div class="panel end-r">
          <div class="resgrid">
            <div class="client"><span>${art.caller(e.client.avatar, 40)}</span><small>${esc(e.client.name)}</small><b>${e.won ? `+${e.amount} BB` : "0 BB"}</b></div>
            <div><small>${L("Insgesamt verdient", "Earned in total")}</small><b>${e.bucks} BB</b></div>
            <div><small>${L("Deals · Sterne", "Deals · stars")}</small><b>${e.deals} · ${stars}/${e.days.length * 5}</b></div>
          </div>
          <div class="days">${e.days.map((d) => `<div><small>${L("Tag", "Day")} ${d.day}</small><span>${"★".repeat(d.stars)}<i>${"★".repeat(5 - d.stars)}</i></span></div>`).join("")}</div>
          <div class="titles">${e.rows.map((r) => `<div>${art.bro(r.color, r.hair, 54, r.hat)}<div><b>${esc(r.name)}</b><span>${esc(r.title)}</span><small title="${L("Deals, Hacks, Tipps, weiterverbunden", "Deals, hacks, tips, put through")}">☎️ ${r.stats.wins} · 💻 ${r.stats.hacks} · 🤫 ${r.stats.tips} · 🔀 ${r.stats.handovers}</small></div></div>`).join("")}</div>
          ${e.best ? `<div class="best"><small>🏅 ${L("Spruch des Spiels", "Line of the game")} (+${e.best.delta})</small>${qu(esc(e.best.text))}<br><span class="sub">– ${esc(e.best.name)} ${L("zu", "to")} ${esc(e.best.caller)}</span> <button class="btn xs ghost" data-act="card" data-v="game">🖼️ ${L("Als Bild", "As a picture")}</button></div>` : ""}
          ${careerStrip(reward)}
          <div class="row end-extras">${e.recap.length > 2 ? `<button class="btn mint recap-btn" data-act="recap">🎬 ${L("Euer Rückblick: die Woche in Bildern", "Your week in pictures")} <small>${e.recap.length}</small></button>` : ""}<button class="btn ghost" data-act="photo">📸 ${L("Teamfoto", "Team photo")}</button></div>
          <div class="row" style="margin-top:auto; justify-content:flex-end; flex-wrap:wrap">
            ${isHost()
              ? `${e.won ? `<div class="moves"><b>🚚 ${L("Bros Inc. zieht um! Wohin?", "Bros Inc. is moving! Where to?")}</b>${Object.values(BRANCHES).filter((b) => b.id !== s.branch).map((b) => `<button class="btn pink" data-act="after" data-v="${b.id}" title="${esc(b.rule[uiLang()])}">${b.emoji} ${b.go[uiLang()]}</button>`).join("")}</div>` : ""}${e.won ? "" : `<button class="btn" data-act="after" data-v="retry">🔁 ${L("Nochmal versuchen", "Try again")}</button>`}<button class="btn ghost" data-act="after" data-v="new">🏠 ${L("Neues Spiel", "New game")}</button><button class="btn ${e.won ? "ghost" : "pink"}" data-act="after" data-v="endless">${e.won ? L("🪑 Hier bleiben", "🪑 Stay here") : `♾ ${L("Einfach weiter", "Just go on")}`}</button>`
              : `<p class="hint">${L("Warte auf", "Waiting for")} ${esc(player(s.hostId)?.name ?? "")}…</p><button class="btn ghost sm" data-act="leave">${L("🚪 Verlassen", "🚪 Leave")}</button>`}
          </div>
        </div>`);
    },
  };
}

/* ---------------- career ---------------- */

/** What the day brought for my career (below the review and in the credits). */
function careerStrip(r: Reward) {
  const p = progress();
  return `<div class="career-strip"><span class="badge">⭐ ${level()}</span><div style="flex:1; min-width:0"><b>${levelName(level())}</b>${r.xp ? ` <span class="xp">+${r.xp} XP</span>` : ""}
    <div class="bar"><i style="width:${Math.round(p.share * 100)}%; background:var(--mustard)"></i><span>${career.xp}${p.next ? ` / ${p.next}` : ""} XP</span></div></div>
    ${r.levelUp || r.hats.length ? `<span class="new">${r.levelUp ? `🎉 ${L("Neue Stufe!", "Level up!")}` : `🎁 ${L("Neu!", "New!")}`}${r.hats.map((h) => art.hatArt(h.id, 34)).join("")}</span>` : ""}
    ${newMail().length ? `<button class="btn xs mail-chip" data-act="mail" data-v="">📬 ${newMail().length} ${newMail().length === 1 ? L("neue Karte", "new card") : L("neue Karten", "new cards")}</button>` : ""}<button class="btn xs ghost" data-act="career">${L("Karriere", "Career")}</button></div>`;
}
/** The stack of postcards I am looking at. */
let mail = { ids: [] as string[], at: 0, turned: false };
function showMail() {
  const box = $("#overlay");
  if (!box || !mail.ids.length) return;
  const id = mail.ids[mail.at];
  const html = mailHtml(mail.ids, mail.at, mail.turned, !!career.exposed[id], esc);
  const open = box.querySelector<HTMLElement>(".mail-modal");
  // turning is an animation, a new card is a new card
  if (open && open.dataset.id === id) {
    open.querySelector(".postcard")!.classList.toggle("turned", mail.turned);
    open.querySelector(".pc-foot .hint")!.textContent = "";
  } else box.innerHTML = `<div class="overlay"><div class="dim" data-act="mailclose"></div><div class="panel modal mail-modal" data-id="${id}" role="dialog" aria-label="${L("Post", "Mail")}">${html}</div></div>`;
  readMail(id);
}

function showCareer() {
  const box = $("#overlay");
  if (!box) return;
  const p = progress();
  const w = pack(uiLang());
  const album = [...w.personas, ...w.pairs, ...w.clients];
  const secrets = album.reduce((n, x) => n + x.intel.length, 0);
  const how = (h: (typeof HATS)[number]) => (h.level ? `${L("Stufe", "Level")} ${h.level}` : ({ expose: L("Enttarne einen Scambaiter", "Expose a scambaiter"), finale: L("Gewinne das Finale", "Win the finale"), mole: L("Entkomme als Maulwurf", "Get away as the mole"), xmas: L("Weihnachts-Schicht", "Christmas shift"), newyear: L("Silvester-Schicht", "New Year's shift"), invent: L("Verkauf eine perfekte Erfindung", "Sell a perfect invention"), story: L("Erreiche ein grosses Ende", "Reach a big ending"), swap: L("Gewinne einen Rollentausch", "Win a role swap"), post: L("Stille Post: die meisten Herzen", "Pass it on: most hearts"), flight: L("Fliege mit Gudrun über die Wolken", "Fly above the clouds with Gudrun"), escape: L("Entkomme nachts aus dem Büro", "Escape from the office at night"), rush: L("Heisser Draht: eine Serie von 20", "Hot line: a combo of 20"), repair: L("Notdienst: alle Geräte gerettet", "Repairs: every appliance saved"), boss: L("Sei einmal der Chef", "Be the boss once"), streak: L("3 Tage in Folge", "3 days in a row"), moon: L("Finale auf dem Mond", "Finale on the moon"), ship: L("Finale auf dem Schiff", "Finale on the ship"), volcano: L("Finale im Vulkan", "Finale in the volcano"), train: L("Finale im Nachtzug", "Finale on the night train"), fasnacht: L("Fasnachts-Schicht", "Carnival shift"), valentine: L("Valentins-Schicht", "Valentine's shift") })[h.deed!]);
  const hats = () => `
      <h3>🎩 ${L("Für den Kopf", "For your head")}</h3>
      <div class="hatgrid">${HATS.map((h) => {
        const open = unlocked(h);
        return `<button class="${open ? "" : "locked"} ${wornHat() === h.id ? "on" : ""}" ${open ? `data-act="hat" data-v="${h.id}"` : "disabled"} title="${open ? h[uiLang()] : how(h)}">${art.hatArt(h.id, 44)}<small>${open ? h[uiLang()] : `🔒 ${how(h)}`}</small></button>`;
      }).join("")}</div>`;
  const badgeTab = () => {
    const won = BADGES.filter((x) => career.badges.won[x.id]);
    const names = { phone: ["📞", L("Am Telefon", "On the phone")], office: ["🪑", L("Im Büro", "At the office")], team: ["🤝", L("Im Team", "In the team")], secret: ["🤫", L("Geheim", "Secret")] } as const;
    return `<h3>🏅 ${L("Abzeichen", "Badges")} <small>${won.length}/${BADGES.length} · ${won.length ? L("Tipp eins an, um es anzustecken", "Tap one to wear it") : L("Das erste gibt es für deinen ersten Deal", "The first one is for your first deal")}</small></h3>
      ${(Object.keys(names) as (keyof typeof names)[]).map((g) => `<h4>${names[g][0]} ${names[g][1]}</h4><div class="bwall">${BADGES.filter((x) => x.group === g).map((x) => {
        const has = !!career.badges.won[x.id];
        const secret = g === "secret" && !has;
        const n = badgeCount(career.badges, x);
        const text = x[uiLang()];
        return `<button class="${has ? "won" : ""} ${wornPin() === x.id ? "on" : ""}" ${has ? `data-act="pin" data-v="${x.id}"` : "disabled"}>${art.medal(x, 58, has, secret)}<span><b>${secret ? "???" : esc(text.title)}</b><small>${secret ? `<i>${qu(esc(x.riddle![uiLang()]))}</i>` : esc(text.how)}</small>${has || x.goal === 1 || (secret && !n) ? "" : `<span class="bar"><i style="width:${(n / x.goal) * 100}%"></i><em>${n}/${x.goal}</em></span>`}</span></button>`;
      }).join("")}</div>`).join("")}`;
  };
  if (careerTab === "badges") wallSeen();
  const albumTab = () => `
      <h3>📖 ${L("Album", "Album")} <small>${album.filter((x) => career.callers[x.id] || career.exposed[x.id]).length}/${album.length} ${L("Anrufer", "callers")} · ${career.intel.length}/${secrets} ${L("Geheimnisse", "secrets")}</small></h3>
      <div class="album">${album
        .map((x) => {
          const n = career.callers[x.id] ?? 0;
          const caught = career.exposed[x.id] ?? 0;
          const seen = n || caught || career.intel.some((i) => i.startsWith(`${x.id}/`));
          const found = x.intel.filter((i) => career.intel.includes(`${x.id}/${i.id}`));
          return `<div class="${seen ? "" : "unknown"}" title="${esc(found.map((i) => i.label).join("\n"))}">${seen ? art.caller(x.avatar, 50, caught > 0) : art.unknown(50)}<div><b>${seen ? esc(caught && x.baiter ? x.baiter.realName : x.name) : "???"}</b><small>${
            x.baiter ? (caught ? `🕵️ ${L("enttarnt", "exposed")} ${caught}×` : seen ? "?" : L("noch nie gehört", "never met")) : n ? `💸 ${n}×` : seen ? L("noch nicht überzeugt", "not convinced yet") : x.season ? { xmas: L("nur an Weihnachten", "only at Christmas"), newyear: L("nur an Silvester", "only at New Year"), fasnacht: L("nur an Fasnacht", "only at carnival"), valentine: L("nur am Valentinstag", "only on Valentine's Day") }[x.season] : L("noch nie gehört", "never met")
          }${seen ? ` · 🔓 ${found.length}/${x.intel.length}` : ""}</small></div></div>`;
        })
        .join("")}</div>`;
  const mailTab = () => `<h3>📬 ${L("Dankespost", "Thank-you post")} <small>${myMail().length}/${POSTCARDS.length} · ${L("Wer überzeugt oder enttarnt wurde, schreibt eine Karte", "Whoever has been convinced or exposed writes a card")}</small></h3>
      <div class="mailbox">${POSTCARDS.map((c) => (myMail().includes(c.id) ? `<button type="button" data-act="mail" data-v="${c.id}" class="${career.mail.includes(c.id) ? "" : "fresh"}">${cardFront(c, !!career.exposed[c.id])}</button>` : `<span class="blank">?</span>`)).join("")}</div>`;
  const stories = () => `<h3>💬 ${L("Geschichten", "Stories")} <small>${career.endings.length}/${STORIES.length * 3} ${L("Enden gesehen", "endings seen")}</small></h3>
      <div class="cstories">${STORIES.map((x) => `<div><b>${x.emoji} ${esc(x.title[uiLang()])}</b>${x.endings.map((text, n) => (career.endings.includes(`${x.id}:${n}`) ? `<p class="l${n}">${["🥉", "🥈", "🥇"][n]} ${esc(text[uiLang()])}</p>` : `<p class="locked">${["🥉", "🥈", "🥇"][n]} ???</p>`)).join("")}</div>`).join("")}</div>`;
  const inventions = () => {
    const mine = Object.entries(career.inventions).filter(([id]) => isCustom(id)).sort((a, b) => b[1] - a[1]);
    const found = TROUBLES.filter((t) => mine.some(([id]) => isPerfect(id) && id.includes(`-${t.id}-`)));
    return `<h3>🧪 ${L("Erfindungen", "Inventions")} <small>${found.length}/${TROUBLES.length} ${L("perfekte Lösungen gefunden", "perfect solutions found")}</small></h3>
      <div class="cinv">${TROUBLES.map((t) => { const ok = found.includes(t); const cure = CURES.find((x) => x.id === t.cure)!; return `<div class="${ok ? "" : "unknown"}"><span>${t.emoji}</span><b>${esc(t[uiLang()].is)}</b><small>${ok ? `✨ ${cure.emoji} ${esc(cure[uiLang()].name)}` : "→ ???"}</small></div>`; }).join("")}</div>
      <h3>🏅 ${L("Eure besten Eigenbauten", "Your best creations")}</h3>
      <div class="cbest">${mine.slice(0, 6).map(([id, amount]) => { const x = w.scheme(id)!; return `<div><span>${x.emoji}</span><b>${qu(esc(x.title))}</b><small>${esc(x.goal)} · ${amount} BB</small></div>`; }).join("") || `<p class="hint">${L("Noch nichts verkauft. Die Werkstatt findest du bei der Wahl der Masche.", "Nothing sold yet. You find the workshop when you choose a scheme.")}</p>`}</div>`;
  };
  const week = () => {
    const monday = mondayOf(dateOf(Date.now()));
    const last = weekRows(weekBefore(monday)).filter((r) => r.sum);
    const names = L("Mo Di Mi Do Fr Sa So", "Mon Tue Wed Thu Fri Sat Sun").split(" ");
    return `<h3>🏆 ${L("Bro der Woche", "Bro of the week")} <small>${L("Die beste Tagesschicht jedes Tages zählt", "The best daily shift of every day counts")}</small></h3>
      <div class="wdays">${daysOf(monday).map((d, i) => `<div class="${career.week[d] ? "on" : ""}"><small>${names[i]}</small><b>${career.week[d] ?? "·"}</b></div>`).join("")}</div>
      ${weekList(monday, 10)}
      ${last.length ? `<p class="disc">👑 ${L("Letzte Woche gewann", "Last week's winner")}: <b>${esc(last[0].name)}</b> (${last[0].sum})</p>` : ""}
      <p class="disc">${L("Freunde stehen hier, sobald ihr zusammen in einem Raum wart. Ihr Stand ist der vom letzten Mal, als ihr euch getroffen habt. In grösseren Teams werden die Punkte umgerechnet, damit es fair bleibt.", "Friends show up here once you've been in a room together. You see their score from the last time you met. Points of bigger teams are converted to keep it fair.")}</p>`;
  };
  box.innerHTML = `<div class="overlay"><div class="dim" data-act="careerclose"></div>
    <div class="panel modal career" role="dialog" aria-label="${L("Karriere", "Career")}">
      <button class="btn xs ghost tut-skip" data-act="careerclose">${L("Schliessen ✕", "Close ✕")}</button>
      <div class="career-top">${art.bro(profile.color, profile.hair, 104, wornHat())}
        ${wornPin() ? `<span class="mypin">${art.medal(badgeOf(wornPin())!, 46)}</span>` : ""}<div style="flex:1"><small>${L("Stufe", "Level")} ${level()} ${L("von", "of")} ${LEVELS.length}</small><h2>${levelInfo()[uiLang()]}</h2>
          <div class="bar"><i style="width:${Math.round(p.share * 100)}%; background:var(--mustard)"></i><span>${career.xp}${p.next ? ` / ${p.next}` : ""} XP</span></div>
          <p class="disc">${p.next ? `${L("Als Nächstes", "Next")}: <b>${levelName(level() + 1)}</b>. ${L("Erfahrung gibt es für Deals, Hacks, Tipps und Sterne.", "Deals, hacks, tips and stars give experience.")}` : L("Höher geht's nicht. Chef Bruno hat Angst vor dir.", "You can't get higher. Boss Bruno is afraid of you.")}</p></div></div>
      <div class="ctabs">${([["hats", "🎩", L("Hüte", "Hats")], ["badges", "🏅", L("Abzeichen", "Badges")], ["album", "📖", L("Album", "Album")], ["mail", "📬", L("Post", "Mail")], ["stories", "💬", L("Geschichten", "Stories")], ["inventions", "🧪", L("Erfindungen", "Inventions")], ["week", "🏆", L("Woche", "Week")]] as const).map(([id, em, name]) => `<button class="tab ${careerTab === id ? "on" : ""}" data-act="careertab" data-v="${id}">${em} ${name}</button>`).join("")}</div>
      ${{ hats, badges: badgeTab, album: albumTab, mail: mailTab, stories, inventions, week }[careerTab]()}
    </div></div>`;
}

/* ---------------- the mole ---------------- */

/** At the start of the shift: which side am I on? Closes by itself. */
function showSecret(mole: boolean) {
  const box = $("#overlay");
  if (!box) return;
  if (mole) sfx.alarm();
  box.innerHTML = `<div class="overlay" data-secret><div class="dim" data-act="closesecret"></div><div class="panel modal secret ${mole ? "is-mole" : ""}" role="dialog">
    ${mole ? art.mole(150) : art.bro(profile.color, profile.hair, 130, wornHat())}
    <h2>${mole ? L("Du bist der MAULWURF!", "You are the MOLE!") : L("Du bist ein ehrlicher Bro.", "You are an honest Bro.")}</h2>
    <p>${mole
      ? L("Du arbeitest heimlich für die Scambaiter. An deinem Schreibtisch findest du geheime Knöpfe für Störungen. Lass dich am Feierabend nicht erwischen!", "You secretly work for the scambaiters. On your desk you'll find secret buttons for disruptions. Don't get caught after the shift!")
      : L("Aber einer von euch arbeitet für die Scambaiter! Merk dir bei jeder Störung, wer nicht am Telefon war. Am Feierabend wird abgestimmt.", "But one of you works for the scambaiters! At every disruption, remember who wasn't on the phone. After the shift you vote.")}</p>
    <button class="btn ${mole ? "pink" : "mint"}" data-act="closesecret">${mole ? L("Psst, verstanden 🤫", "Psst, got it 🤫") : L("Augen auf! 👀", "Eyes open! 👀")}</button></div></div>`;
  setTimeout(() => $("#overlay [data-secret]")?.remove(), 12_000);
}

/** The team argues in the chat and votes. */
function mountMeeting(): Mounted {
  stage.innerHTML = `<section class="screen meeting">
    <div class="col"><div class="panel log" id="mole-log"></div>${chatPanel(300)}</div>
    <div class="panel vote" id="mole-vote"></div>
  </section>`;
  let mine: string | null = null;
  stage.querySelector("#mole-vote")!.addEventListener("click", (e) => {
    const v = (e.target as HTMLElement).closest<HTMLElement>("[data-act=accuse]")?.dataset.v;
    if (v !== undefined) mine = v;
  });
  return {
    key: "meeting",
    update() {
      const s = S!;
      const voted = s.meeting?.voted ?? [];
      if (!voted.includes(me)) mine = null;
      put($("#mole-log")!, `<h2>🕳️ ${L("Störungen heute", "Today's disruptions")}</h2><div class="scroll">${
        s.disruptions.length
          ? s.disruptions.map((d) => `<div class="dis"><b>${d.clock} ${d.emoji}</b> ${esc(d.text)}<br><small>${L("Nicht am Telefon waren", "Not on the phone")}: <b>${d.suspects.map(esc).join(", ")}</b></small></div>`).join("")
          : `<p class="hint">${L("Keine einzige! Der Maulwurf war faul. Oder sehr schlau.", "Not a single one! The mole was lazy. Or very smart.")}</p>`
      }</div>`);
      const crew = s.players.filter((p) => p.connected);
      put($("#mole-vote")!, `
        <div class="row"><h1>${L("Krisensitzung!", "Crisis meeting!")}</h1><span class="chip" style="margin-left:auto; font-size:18px">⏱ <span data-ends="${s.meeting?.endsAt ?? 0}"></span></span></div>
        <p class="hint">${secret?.mole ? `🤫 <b>${L("Du bist der Maulwurf.", "You are the mole.")}</b> ${L("Red dich raus und lenk den Verdacht auf andere!", "Talk your way out and blame someone else!")}` : L("Wer ist der Maulwurf? Diskutiert im Chat oder laut, dann stimmt ab.", "Who is the mole? Argue in the chat or out loud, then vote.")}</p>
        <div class="vgrid ${crew.length > 4 ? "many" : ""}">${crew
          .map((p) => {
            const n = s.disruptions.filter((d) => d.suspects.includes(p.name)).length;
            const facts = s.disruptions.length ? `<small>${L(`verdächtig bei ${n} von ${s.disruptions.length}`, `suspect in ${n} of ${s.disruptions.length}`)}</small>` : "";
            return `<button class="vcard ${mine === p.id ? "on" : ""}" ${p.id === me ? "disabled" : `data-act="accuse" data-v="${p.id}"`}>${voted.includes(p.id) ? `<span class="tick">✔</span>` : ""}${art.bro(p.color, p.hair, crew.length > 4 ? 84 : 120, p.hat)}<b>${esc(p.name)}${p.id === me ? ` ${L("(du)", "(you)")}` : ""}</b>${facts}</button>`;
          })
          .join("")}</div>
        <div class="row" style="margin-top:auto"><button class="btn ghost ${mine === "" ? "on" : ""}" data-act="accuse" data-v="">🤷 ${L("Keine Ahnung", "No idea")}</button><span class="hint" style="margin-left:auto">${voted.length} ${L("von", "of")} ${crew.length} ${L("haben abgestimmt", "have voted")}</span></div>`);
      updateChat();
      tickTimers();
    },
  };
}

/** The big reveal on top of the review. */
function showMoleResult() {
  const box = $("#overlay");
  const m = S!.review!.mole!;
  if (!box) return;
  (m.caught ? sfx.cash : sfx.alarm)();
  box.innerHTML = `<div class="overlay"><div class="dim" data-act="closesecret"></div><div class="panel modal reveal ${m.caught ? "caught" : "escaped"}" role="dialog">
    <small>${L("Der Maulwurf war…", "The mole was…")}</small>
    <div class="who">${art.bro(m.color, m.hair, 150, "mole")}<h1>${esc(m.name)}!</h1></div>
    <h2>${m.caught ? L("🔦 Enttarnt!", "🔦 Busted!") : L("🕳️ Entkommen!", "🕳️ Got away!")} <span>${m.amount > 0 ? "+" : m.amount < 0 ? "−" : ""}${Math.abs(m.amount)} Bro-Bucks</span></h2>
    <div class="ballots">${m.votes.map((v) => `<span>${esc(v.by)} → <b>${v.for ? esc(v.for) : "🤷"}</b></span>`).join("") || `<span>${L("Niemand hat abgestimmt.", "Nobody voted.")}</span>`}</div>
    <button class="btn pink" data-act="closesecret">${L("Zur Chef-Bewertung", "To the boss' review")}</button></div></div>`;
}

/** Experience for the mole who got away, or for the right suspicion. */
function moleXp() {
  const m = S!.review?.mole;
  if (!m) return 0;
  if (m.playerId === me) return m.caught ? 0 : XP_MOLE.escaped;
  return m.votes.some((v) => v.by === meP()?.name && v.for === m.name) ? XP_MOLE.found : 0;
}

/** For the boss (shift and orders), and for the employee of the day. */
function chiefXp() {
  const c = S!.review?.chief;
  if (!c) return 0;
  return c.playerId === me ? XP_CHIEF.shift + c.orders * XP_CHIEF.order : c.bestId === me ? XP_CHIEF.best : 0;
}

/** Deeds of this day that unlock a hat. */
const deeds = () => [...(S!.review?.chief?.playerId === me ? ["boss"] : []), ...(S!.season ? [S!.season] : []), ...(S!.review?.mole?.playerId === me && !S!.review.mole.caught ? ["mole"] : [])];

/* ---------------- review ---------------- */

function mountReview(): Mounted {
  stage.innerHTML = `<section class="screen boss">
    <div class="boss-l"><div class="panel speech" id="speech"></div><div class="boss-portrait">${art.bossBig()}</div><div class="rv-foot"><div id="rv-fax"></div><div id="my-career"></div></div></div>
    <div class="panel report" id="report"></div>
  </section>`;
  return {
    key: "review",
    update() {
      const r = S!.review!;
      const mine = r.rows.find((x) => x.playerId === me);
      if (scored !== dayKey()) {
        scored = dayKey();
        tokiScore(r.bucks);
        const learned = guideShiftDone(dayKey());
        if (learned) toast(learned, "good");
        if (r.daily) {
          weekAdd(r.daily.date, weekPoints(r.bucks, r.daily.team));
          const week = weekScore(mondayOf(r.daily.date));
          if (week) send({ t: "week", week });
          const { record, hat } = dailyDone(r.daily.date, r.bucks, r.stars);
          if (record) toast(`🏆 ${L("Dein bestes Ergebnis heute!", "Your best result today!")}`, "good");
          if (hat) toast(`🎁 ${L("Drei Tage in Folge! Neu für deinen Kopf: eine Krone", "Three days in a row! New for your head: a crown")}`, "good");
        }
      }
      $("#speech")!.textContent = qu(r.line);
      $(".boss-portrait")!.innerHTML = r.chief && player(r.chief.playerId) ? art.bro(player(r.chief.playerId)!.color, player(r.chief.playerId)!.hair, 400, "mustache") : art.bossBig();
      $(".boss-l")!.classList.toggle("faxed", !!r.rival);
      put($("#rv-fax")!, r.rival ? faxHtml(r.rival, r.bucks, S!.logo, esc) : "");
      put($("#my-career")!, mine ? careerStrip(earn(r.daily ? `daily:${r.daily.date}` : dayKey(), xpForDay(mine.stats, r.stars, S!.mission?.done ?? false) + moleXp() + chiefXp() + (r.daily ? XP_DAILY : 0), false, deeds())) : "");
      put($("#report")!, `
        <div class="row" style="gap:16px">
          <div><div style="font-size:13px; font-weight:900; letter-spacing:2px; text-transform:uppercase; color:var(--teal)">${r.daily ? `📅 ${L("Schicht vom", "Shift of")} ${shortDate(r.daily.date)}` : L(`Feierabend · Tag ${r.day}`, `Closing time · Day ${r.day}`)}</div><h1>${r.chief ? `${L("Chef", "Boss")} ${esc(r.chief.name)} ${L("sagt:", "says:")}` : L(`Chef-Bewertung`, `Boss' review`)}</h1></div>
          <span class="rv-tools"><button class="btn xs ghost" data-act="photo" title="${L("Teamfoto", "Team photo")}" aria-label="${L("Teamfoto", "Team photo")}">📸</button>${soundButton()}</span><div class="stars" aria-label="${r.stars} ${L("von 5 Sternen", "of 5 stars")}">${[1, 2, 3, 4, 5].map((i) => art.star(i <= r.stars)).join("")}</div>
        </div>
        <div class="resgrid">
          <div><small>${L("Tagesquote", "Daily quota")}</small><b>${r.bucks} / ${r.quota}</b> <span class="chip" style="background:${r.bucks >= r.quota ? "var(--mint)" : "#ffd4d4"}">${r.bucks >= r.quota ? L("✔ geschafft", "✔ reached") : L("✘ verfehlt", "✘ missed")}</span></div>
          <div>${L("<small>Anrufe</small>", "<small>Calls</small>")}<b>${r.calls}</b> <span class="chip">${L(`${r.wins} erfolgreich`, `${r.wins} successful`)}</span></div>
          <div>${L("<small>Aufgelegt</small>", "<small>Hung up</small>")}<b>${r.hangups}</b> ${r.baited ? `<span class="chip" style="background:#ffd4d4">${r.baited} Scambaiter</span>` : ""}</div>
        </div>
        <table class="${r.rows.length > 5 ? "dense" : ""}"><tr><th>Bro</th><th>${L("Anrufe", "Calls")}</th><th>${L("Erfolge", "Deals")}</th><th>Hacks</th><th>${L("Tipps", "Tips")}</th><th>Bro-Bucks</th><th>${L("Auszeichnung", "Award")}</th></tr>
          ${r.rows.map((row) => `<tr><td>${art.bro(row.color, row.hair, 28, row.hat)}${esc(row.name)}</td><td>${row.stats.calls}</td><td>${row.stats.wins}</td><td>${row.stats.hacks}</td><td>${row.stats.tips}</td><td>${row.stats.bucks}</td><td><span class="award">${esc(row.award)}</span></td></tr>`).join("")}
        </table>
        ${huntStrip(S!)}
        ${S!.quizReady ? (isHost() ? `<button class="quiz-btn" data-act="quiz"><span>🧠</span><div><b>${L("Brunos Quiz", "Bruno's quiz")}</b><small>${L("Was ist heute wirklich passiert? Jede richtige Antwort bringt Bro-Bucks.", "What really happened today? Every right answer brings Bro-Bucks.")}</small></div><span style="margin-left:auto">▶</span></button>` : `<p class="hint">🧠 ${L("Der Host kann Brunos Quiz starten.", "The host can start Bruno's quiz.")}</p>`) : ""}
        <div class="notes ${r.daily ? "three" : ""}">
          <div><b class="display" style="font-size:17px">${L(`📝 Notizen vom Chef`, `📝 The boss' notes`)}</b><br>${r.notes.map(esc).join("<br>")}${r.best ? `<div class="line-day">🏅 ${qu(esc(short(r.best.text, 70)))} <button class="btn xs ghost" data-act="card" data-v="day">🖼️ ${L("Als Bild", "As a picture")}</button></div>` : ""}</div>
          ${r.daily
            ? `<div class="daily-note"><b class="display" style="font-size:17px">📋 ${L("Für deine Freunde", "For your friends")}</b><pre>${esc(dailyText())}</pre></div><div class="week-note"><b class="display" style="font-size:17px">🏆 ${L("Bro der Woche", "Bro of the week")}</b>${weekList(mondayOf(r.daily.date), 4)}</div>`
            : `<div class="tomorrow ${S!.finaleNext ? "finale-note" : ""}">${
              S!.finaleNext
                ? `<b class="display" style="font-size:17px">🌩️ ${L("Morgen: DAS FINALE", "Tomorrow: THE FINALE")}</b><br>${L("Ein Grosskunde ruft an, und niemand weiss, wer. Je mehr Sterne ihr habt, desto besser ist die Laune.", "A big client is going to call, and nobody knows who. The more stars you have, the better their mood.")}`
                : `<b class="display" style="font-size:17px">📅 ${L("Morgen: Tag", "Tomorrow: Day")} ${r.day + 1}</b><br>${L("Quote", "Quota")}: <b>${r.nextQuota} BB</b><br>${L("Team-Kasse", "Team wallet")}: <b>${S!.wallet} BB</b> ${L("für den Shop", "for the shop")}`
            }</div>`}
        </div>
        ${r.daily ? "" : coursePanel()}
        <div class="row next-row">
          ${r.daily ? `<button class="btn mint" data-act="sharedaily">📋 ${L("Ergebnis kopieren", "Copy result")}</button>${isHost() ? `<button class="btn ghost" data-act="dailynext" data-v="lobby">🏠 Lobby</button><button class="btn pink" data-act="dailynext" data-v="again">🔁 ${L("Nochmal", "Again")}</button>` : `<button class="btn ghost sm" data-act="leave">${L("🚪 Verlassen", "🚪 Leave")}</button>`}` : isHost()
            ? `<button class="btn ghost sm" data-act="feedback" title="Feedback" aria-label="Feedback" id="rv-fb">💬</button><button class="btn ghost sm" data-act="leave" style="margin-right:auto" title="${L("Der Spielstand bleibt gespeichert", "Your game is saved")}">💾 ${L("Schluss für heute", "That's it for today")}</button><button class="btn ghost" data-act="nextday">${S!.finaleNext ? L("🎬 Zum Finale", "🎬 To the finale") : L(`▶ Tag ${r.day + 1} starten`, `▶ Start day ${r.day + 1}`)}</button><button class="btn pink" data-act="toshop">${L("🛒 Ab in den Shop", "🛒 To the shop")}</button>`
            : `<p class="hint">${L("Warte auf", "Waiting for")} ${esc(player(S!.hostId)?.name ?? L("den Host", "the host"))}…</p><button class="btn ghost sm" data-act="leave" title="${L("Der Spielstand bleibt gespeichert", "Your game is saved")}">${L("🚪 Verlassen", "🚪 Leave")}</button>`}
        </div>`);
    },
  };
}

/* ---------------- training courses ---------------- */

/** Three cards after the shift: everybody votes, the most votes win when the host goes on. */
function courseCards() {
  const s = S!;
  return s.courseOffer.map((id) => {
    const c = courseOf(id);
    const voters = (s.courseVotes[id] ?? []).map((x) => player(x)).filter(Boolean) as PlayerView[];
    const mine = voters.some((v) => v.id === me);
    return `<button type="button" class="course ${mine ? "on" : ""}" data-act="course" data-v="${id}" aria-pressed="${mine}"><span class="em">${c.emoji}</span><span class="tx"><b>${esc(c.name[uiLang()])}</b><span class="good">+ ${esc(c.good[uiLang()])}</span><span class="bad">− ${esc(c.catch[uiLang()])}</span></span><span class="who">${voters.map((v) => avatar(v, 26)).join("")}${mine && s.players.length === 1 ? "✔" : ""}</span></button>`;
  }).join("");
}
const coursePanel = () => (S!.courseOffer.length ? `<div class="courses"><b class="display" style="font-size:17px">🎓 ${L("Fortbildung: Sucht euch eine aus", "Training: pick one")}</b><div class="course-row">${courseCards()}</div></div>` : "");
/** What the team has learned so far: little diplomas. */
const diplomas = () => (S!.courses.length ? `<div class="diplomas">${S!.courses.map((id) => { const c = courseOf(id); return `<button type="button" data-act="diploma" data-v="${id}" title="${esc(`${c.name[uiLang()]}: ${c.good[uiLang()]}. ${c.catch[uiLang()]}`)}" aria-label="${esc(c.name[uiLang()])}">${c.emoji}</button>`; }).join("")}</div>` : "");
/** The same choice in the shop, for whoever went there first (or brought back a saved game). */
function showCourses() {
  const box = $("#overlay");
  if (!box) return;
  box.innerHTML = `<div class="overlay"><div class="dim" data-act="coursesclose"></div><div class="panel modal course-modal" role="dialog" aria-label="${L("Fortbildung", "Training")}"><button class="btn xs ghost tut-skip" data-act="coursesclose">✕</button>${coursePanel()}${S!.courses.length ? `<p class="disc">${L("Schon gelernt", "Already learned")}:</p>${diplomas()}` : ""}</div></div>`;
}

/* ---------------- shop ---------------- */

let shopTab: "spot" | "upgrades" | "cosy" | "schemes" | "here" | "cabinet" | "music" | "site" = "upgrades";
let krimsSays = "";

/** The painter's catalogue. Everybody may; the room behind it changes for the whole team. */
let decorLine = "";
let decorShown = "";
function showDecor() {
  const box = $("#overlay");
  if (!box || !S) return;
  decorShown = JSON.stringify(S.decor);
  const top = box.querySelector(".decor-modal")?.scrollTop ?? 0;
  const p = meP();
  const room = `<div class="room b-office own" style="${decorStyle(S.decor)}"><i class="garland"></i><div class="shelf"><span class="thing">${windowOf(S.decor.view)}</span><span class="thing">${art.item.portrait ?? ""}</span></div><div class="floor"><span class="thing">${art.printer}</span>${p ? `<span class="desk-bro">${art.bro(p.color, p.hair, 46, p.hat)}<i>🖌️</i></span>` : ""}<span class="thing">${art.item.dog ?? ""}</span></div></div>`;
  const html = decorHtml(S.decor, Object.keys(career.badges.won).length, room, decorLine || L("Ihr wollt RENOVIEREN? Wehe, es wird gemütlich!", "You want to REDECORATE? Don't you dare make it cosy!"), esc);
  const open = box.querySelector(".decor-modal");
  if (open) {
    open.innerHTML = html;
    open.scrollTop = top;
  } else box.innerHTML = `<div class="overlay"><div class="dim" data-act="decorclose"></div><div class="panel modal decor-modal" role="dialog" aria-label="${L("Renovieren", "Redecorate")}">${html}</div></div>`;
}
/** The snack machine: six ways to sound different. */
function showSnacks() {
  const box = $("#overlay");
  const mine = meP();
  if (!box || !S || !mine) return;
  const can = mine.snacksLeft > 0 && !mine.snack && S.bucks >= SNACK.price;
  box.innerHTML = `<div class="overlay"><div class="dim" data-act="snackclose"></div><div class="panel modal snack-modal" role="dialog" aria-label="${L("Snack-Automat", "Snack machine")}"><div class="row"><h2>🍫 ${L("Snack-Automat", "Snack Machine")}</h2><button class="btn xs ghost" style="margin-left:auto" data-act="snackclose">${L("Schliessen ✕", "Close ✕")}</button></div>
    <p class="hint">${mine.snack ? L(`Erst aufessen! Noch ${mine.snack.left} Sätze.`, `Finish your snack first! ${mine.snack.left} sentences left.`) : !mine.snacksLeft ? L("Für heute reicht es. Denk an deinen Bauch!", "That's enough for today. Think of your tummy!") : S.bucks < SNACK.price ? L(`Ein Snack kostet ${SNACK.price} BB. So viel habt ihr heute noch nicht verdient.`, `A snack costs ${SNACK.price} BB. You haven't earned that much yet today.`) : L(`${SNACK.price} BB pro Snack, heute noch ${mine.snacksLeft} für dich. Wirkt ${SNACK.lasts} Sätze lang.`, `${SNACK.price} BB per snack, ${mine.snacksLeft} left for you today. Lasts for ${SNACK.lasts} sentences.`)}</p>
    <div class="snack-grid">${SNACKS.map((x) => `<button class="scard" data-act="snack" data-v="${x.id}" ${can ? "" : "disabled"}><span class="em">${x.emoji}</span><b>${esc(x.name[uiLang()])}</b><span class="sub">${esc(x.effect[uiLang()])}</span></button>`).join("")}</div></div></div>`;
}
/** The camera, while it is open. */
/** Who is visiting, and what it's good for. */
function visitChip() {
  const x = visitorOf(S!.visitor?.id);
  if (!x) return "";
  const perk = VISIT_PERKS[x.perk];
  return `<button type="button" class="chip visit-chip" data-act="poke" data-v="visitor" title="${esc(`${world().persona(x.id)!.name} ${x.how[uiLang()]}. ${perk.text[uiLang()]}`)}">🛋️ ${esc(first(world().persona(x.id)!.name))} ${perk.emoji} ${perk.short}</button>`;
}
/** The commercial, with our own logo and our own hold music. */
function watchSpot(cut: SpotCut) {
  const box = $("#overlay");
  if (!box || !S) return;
  playSpot(box, cut, esc, S.logo, () => render());
  render();
}
function showWardrobe() {
  const box = $("#overlay");
  if (!box) return;
  const top = box.querySelector(".wd-modal")?.scrollTop ?? 0;
  box.innerHTML = `<div class="overlay"><div class="dim" data-act="wardrobeclose"></div><div class="panel modal wd-modal" role="dialog" aria-label="${L("Der Kleiderschrank", "The wardrobe")}">${wardrobe(profile, wornHat(), profile.name || funName, esc)}</div></div>`;
  box.querySelector(".wd-modal")!.scrollTop = top;
}
/** Something new to wear: remember it, show it, and tell the others. */
function changedLook() {
  sfx.tap();
  saveProfile();
  if (S) send({ t: "look", ...look() });
  else screen?.update();
  if ($(".wd-modal")) showWardrobe();
}
let painter: ReturnType<typeof mountLogo> | null = null;
function openPainter() {
  const box = $("#overlay");
  if (!box || !S) return;
  painter?.close();
  painter = mountLogo(box, { logo: () => S!.logo, send: (px) => send({ t: "logo", px }), esc, keep: keepLogo }, () => (painter = null));
}
let breakRoom: ReturnType<typeof mountToss> | null = null;
function openBreakRoom() {
  const box = $("#overlay");
  if (!box || !S) return;
  breakRoom?.close();
  breakRoom = mountToss(box, { view: () => S!.toss, me: () => me, name: (id) => player(id)?.name ?? "?", thrown: (hit) => send({ t: "toss", hit }), esc }, () => (breakRoom = null));
}
const tossButton = (size = "xs") => `<button class="btn ghost ${size} toss-btn" data-act="toss" title="${L("Pausenraum: Papierkugeln werfen", "Break room: throw paper balls")}" aria-label="${L("Pausenraum", "Break room")}">🗑️${size === "xs" ? ` <span class="lbl">${L("Pause", "Break")}</span>` : ""}</button>`;
let booth: PhotoBooth | null = null;
const openBooth = () => {
  const box = $("#overlay");
  if (box && S) booth = photoBooth(box, { me: () => me, room: () => S, send, toast });
};
/** The grid for the hold music, wherever it is open. */
let composing: Composer | null = null;
function compose(box: HTMLElement) {
  stopComposing();
  drawnAs.delete(box); // it draws itself
  composing = composer(box, S!.jingle, (on, off) => send({ t: "notes", on, off }));
}
function stopComposing() {
  composing?.stop();
  composing = null;
}
function mountShop(): Mounted {
  shopTab = "upgrades";
  krimsSays = KRIMS[uiLang()].hello[S!.day % 3];
  stage.innerHTML = `<section class="screen shop">
    <div class="panel shop-h" id="shop-h"></div>
    <div class="tabs" id="shop-tabs"></div>
    <div class="items" id="items"></div>
  </section>`;
  return {
    key: "shop",
    update() {
      const s = S!;
      put($("#shop-h")!, `<span>${art.item.vending}</span>
        <div><h1>Bro-Shop</h1><div style="font-size:14px">${s.players.length === 1 ? L("Kauf Upgrades und neue Maschen für die nächste Schicht.", "Buy upgrades and new schemes for the next shift.") : L("Das Team kauft gemeinsam: Jeder stimmt ab, der Host kauft.", "The team buys together: everyone votes, the host pays.")}</div></div>
        ${tossButton("sm")}${soundButton("sm")}<div class="wallet">💰 ${s.wallet} BB</div>${chairRow(s.players.filter((p) => p.connected).length)}
        ${isHost() ? `<button class="btn pink" data-act="nextday">${s.finaleNext ? L("🎬 Zum Finale", "🎬 To the finale") : `▶ ${L("Tag", "Day")} ${s.day + 1}`}</button>` : `<span class="hint">${L("Warte auf den Host…", "Waiting for the host…")}</span>`}`);
      const inTab = (tab: typeof shopTab) => world().shop.filter((it) => (tab === "here" ? it.branch === s.branch : !it.branch && (it.scheme ? "schemes" : it.cosy ? "cosy" : "upgrades") === tab));
      if (shopTab === "here" && s.branch === "office") shopTab = "upgrades";
      const tabs = [["upgrades", "🛠️ Upgrades"], ["cosy", L("🪴 Einrichtung", "🪴 Furniture")], ["schemes", L("🎭 Neue Maschen", "🎭 New schemes")], ...(s.branch === "office" ? [] : [["here", `${BRANCHES[s.branch].emoji} ${L("Nur hier", "Only here")}`]])] as [typeof shopTab, string][];
      const cabinetTab = s.day >= CURIO.fromDay || s.cabinet.length > 0;
      put($("#shop-tabs")!, tabs
        .map(([id, label]) => {
          const list = inTab(id);
          const votes = list.reduce((n, it) => n + (s.votes[it.id]?.length ?? 0), 0);
          return `<button class="tab ${shopTab === id ? "on" : ""}" data-act="shoptab" data-v="${id}">${label} <small>${list.filter((it) => s.owned.includes(it.id)).length}/${list.length}</small>${votes ? `<span class="chip">👍 ${votes}</span>` : ""}</button>`;
        })
        .join("") + (cabinetTab ? `<button class="tab ${shopTab === "cabinet" ? "on" : ""}" data-act="shoptab" data-v="cabinet">🏺 ${L("Flohmarkt", "Flea market")} <small>${s.cabinet.length}</small></button>` : "") + (s.day >= PROJECT.fromDay ? `<button class="tab ${shopTab === "site" ? "on" : ""}" data-act="shoptab" data-v="site">🏗️ ${L("Baustelle", "Building site")}</button>` : "") + (s.spot ? `<button class="tab ${shopTab === "spot" ? "on" : ""}" data-act="shoptab" data-v="spot">🎬 ${L("Spot", "Spot")}</button>` : "") + `<button class="tab ${shopTab === "music" ? "on" : ""}" data-act="shoptab" data-v="music">🎹 ${L("Warteschleife", "Hold music")}</button>` + `${s.courseOffer.length ? `<button class="btn sm course-btn ${Object.values(s.courseVotes).some((v) => v.includes(me)) ? "ghost" : "mint"}" data-act="courses">🎓 ${L("Fortbildung", "Training")}${Object.values(s.courseVotes).some((v) => v.includes(me)) ? " ✔" : ""}</button>` : ""}`);
      $("#items")!.classList.toggle("music", shopTab === "music");
      if (shopTab === "music") {
        $("#items")!.classList.remove("many", "market");
        if (!$("#items .cp")) compose($("#items")!);
        return;
      }
      stopComposing();
      if (shopTab === "spot" && !s.spot) shopTab = "upgrades";
      if (shopTab === "spot") {
        $("#items")!.classList.remove("many", "market");
        $("#items")!.classList.add("music");
        put($("#items")!, studioHtml(s, isHost(), esc));
        return;
      }
      if (shopTab === "site") {
        $("#items")!.classList.remove("many", "market");
        $("#items")!.classList.add("music");
        put($("#items")!, buildingSite(s, isHost(), esc));
        return;
      }
      $("#items")!.classList.toggle("market", shopTab === "cabinet");
      if (shopTab === "cabinet") {
        $("#items")!.classList.remove("many");
        put($("#items")!, market(s));
        return;
      }
      $("#items")!.classList.toggle("many", inTab(shopTab).length > 8);
      put($("#items")!, inTab(shopTab).map((it) => {
        const owned = s.owned.includes(it.id);
        const voters = (s.votes[it.id] ?? []).map((id) => player(id)).filter(Boolean) as PlayerView[];
        const iVoted = voters.some((v) => v.id === me);
        const price = priceFor(it.price, s.priceFactor);
        const missing = price - s.wallet;
        return `<div class="panel item ${owned ? "owned" : ""}" data-item="${it.id}">
          ${owned ? `<span class="tag" style="background:var(--teal)">${L("Gekauft</span>", "Bought</span>")}` : voters.length >= 2 ? `<span class="tag">${L("Beliebt</span>", "Popular</span>")}` : ""}
          <div class="art" style="background:${it.bg}">${art.item[it.art] ?? ""}</div>
          <h3>${esc(it.title.replace(/^(Masche|Scheme): /, ""))}</h3><p>${esc((s.players.length === 1 && it.soloText) || it.text)}${it.scheme ? ` <b>${world().scheme(it.scheme)?.amount} ${L("BB pro Deal.", "BB per deal.")}</b>` : ""}</p>
          <div class="votes" title="${esc(voters.map((v) => v.name).join(", "))}">${voters.slice(0, 3).map((v) => avatar(v, 26)).join("")}${voters.length > 3 ? `<b>+${voters.length - 3}</b>` : ""}</div>
          <div class="buy"><span class="price" ${!owned && missing > 0 ? `title="${L(`Es fehlen noch ${missing} Bro-Bucks`, `${missing} Bro-Bucks missing`)}"` : ""}>${owned ? "✔" : `${price} BB`}</span>
            ${owned ? "" : `${s.players.length === 1 ? "" : `<button class="btn xs ${iVoted ? "" : "ghost"}" data-act="vote" data-v="${it.id}" title="${iVoted ? L("Stimme zurücknehmen", "Take back your vote") : L("Dafür stimmen", "Vote for it")}">👍</button>`}
              ${isHost() ? `<button class="btn xs pink" data-act="buy" data-v="${it.id}" ${missing > 0 ? "disabled" : ""}>${L("Kaufen</button>", "Buy</button>")}` : ""}`}
          </div></div>`;
      }).join("") + (shopTab === "cosy" && s.branch === "office" ? `<button class="panel item paint" data-act="decor"><span class="em">🎨</span><h3>${L("Renovieren", "Redecorate")}</h3><p>${L("Tapete, Boden, Fensterblick und Girlande. Gratis, eure Abzeichen schalten Neues frei.", "Wallpaper, floor, view and garland. Free of charge, your badges unlock new ones.")}</p></button>` : ""));
    },
  };
}

/** Mrs Knickknack, everything in the cabinet with tonight's price, and what three of a kind bring. */
function market(s: RoomState): string {
  const lang = uiLang();
  const lit = curioPerks(s.cabinet);
  const k = KRIMS[lang];
  return `<div class="panel krims">${art.caller("krims", 100)}<h3>${k.name}</h3><div class="bubble">${qu(esc(s.cabinet.length ? krimsSays : k.empty))}</div>
      <p>👒 ${k.wish} <b>${CURIO_KINDS[s.wish].some[lang]}</b> ${CURIO_KINDS[s.wish].emoji} <span class="chip">×${CURIO.wish}</span></p>
      <ul>${(Object.keys(CURIO_KINDS) as CurioKind[]).map((id) => { const x = CURIO_KINDS[id]; const n = s.cabinet.filter((y) => curioOf(y.id)?.kind === id).length; return `<li class="${lit.includes(id) ? "lit" : ""}" title="${esc(x.text[lang])}">${x.emoji} <b>${x.perk[lang]}</b> <span>${n}/${CURIO.set}</span><small>${esc(x.text[lang])}</small></li>`; }).join("")}</ul></div>
    <div class="stall">${s.cabinet.map((y) => {
      const x = curioOf(y.id)!;
      const up = y.price >= y.worth;
      const breaks = lit.includes(x.kind) && s.cabinet.filter((z) => curioOf(z.id)?.kind === x.kind).length === CURIO.set;
      return `<div class="panel piece"><span class="thing-em">${x.emoji}</span><b>${esc(x.name[lang])}</b><i>${qu(esc(x.sign[lang]))}</i><small>${CURIO_KINDS[x.kind].emoji} ${CURIO_KINDS[x.kind].name[lang]}${breaks ? ` · ⚠️ ${L("beendet", "ends")} ${CURIO_KINDS[x.kind].perk[lang]}` : ""}</small>
        <div class="row"><span class="price ${up ? "up" : "down"}" title="${L("Statt", "Instead of")} ${y.worth} BB">${up ? "📈" : "📉"} ${y.price} BB</span>${isHost() ? `<button class="btn xs pink" data-act="sell" data-v="${y.id}">${L("Verkaufen", "Sell")}</button>` : ""}</div></div>`;
    }).join("") || `<div class="nothing">🏺<p>${L("Eure Vitrine ist leer. Manche Anrufer bieten nach dem Deal ein Kuriosum statt Geld an.", "Your cabinet is empty. After the deal, some callers offer a curiosity instead of money.")}</p></div>`}</div>`;
}

/* ---------------- handbook ---------------- */

/** A small question mark that opens the handbook at the right page. */
const ask = (page: string) => `<button type="button" class="ask" data-act="book" data-v="${page}" title="${L("Im Handbuch nachschlagen", "Look it up in the handbook")}" aria-label="${L("Im Handbuch nachschlagen", "Look it up in the handbook")}">?</button>`;
const bookButton = () => `<button class="btn xs ghost bookbtn" data-act="book" data-v="" title="${L("Handbuch", "Handbook")}" aria-label="${L("Handbuch", "Handbook")}">📖${unread() && !firstShift() ? `<i>${unread()}</i>` : ""}</button>`;
function showBook(page: string) {
  const box = $("#overlay");
  if (!box) return;
  box.innerHTML = `<div class="overlay"><div class="dim" data-act="bookclose"></div><div class="panel modal handbook" role="dialog" aria-label="${L("Handbuch", "Handbook")}"><button class="btn xs ghost tut-skip" data-act="bookclose">${L("Schliessen ✕", "Close ✕")}</button>${bookHtml(page)}</div></div>`;
  (document.getElementById(`book-${page}`) ?? box.querySelector(".book .new"))?.scrollIntoView({ block: "center" });
  markRead();
}

/* ---------------- tutorial ---------------- */

function showTutorial(step = 0) {
  const box = $("#overlay");
  if (!box) return;
  const TUTORIAL = tour();
  const t = TUTORIAL[step];
  const last = step === TUTORIAL.length - 1;
  box.innerHTML = `<div class="overlay"><div class="dim"></div>
    <div class="panel modal tut" role="dialog" aria-label="${L("Anleitung", "How to play")}" data-step="${step}">
      <button class="btn xs ghost tut-skip" data-act="tutskip">${L("Überspringen ✕", "Skip ✕")}</button>
      <div class="tut-art" style="background:${t.bg}">${t.art}</div>
      <h2>${esc(t.title)}</h2>
      <p>${esc(t.text)}</p>
      <div class="tut-dots">${TUTORIAL.map((_, i) => `<i class="${i === step ? "on" : ""}"></i>`).join("")}</div>
      <div class="row" style="justify-content:space-between">
        <button class="btn ghost sm" data-act="book" data-v="" style="order:1">📖 ${L("Handbuch", "Handbook")}</button>
        ${!S && !guided() ? `<button class="btn mint sm" data-act="guideon" style="order:1">🎓 ${L("Mit Paul lernen", "Learn with Paul")}</button>` : ""}
        <button class="btn ghost sm" data-act="tutprev" ${step === 0 ? "disabled" : ""}>${L("← Zurück", "← Back")}</button>
        <button class="btn ${last ? "pink" : ""} sm" data-act="tutnext" style="order:2" autofocus>${last ? L("Los geht's! 📞", "Let's go! 📞") : L("Weiter →", "Next →")}</button>
      </div>
    </div></div>`;
}

/** The first visit: learn it while playing, or start right away. */
function showWelcome() {
  const t = tour()[0];
  $("#overlay")!.innerHTML = `<div class="overlay"><div class="dim"></div>
    <div class="panel modal tut welcome" role="dialog" aria-label="${L("Willkommen", "Welcome")}">
      <div class="tut-art" style="background:${t.bg}">${art.intern(150)}</div>
      <h2>${esc(t.title)}</h2>
      <p>${L("Ich bin Praktikant Paul. Spielst du zum ersten Mal? Dann zeige ich dir in der ersten Schicht alles Schritt für Schritt. Neue Funktionen kommen nach und nach dazu.", "I'm Paul the intern. Is this your first time? Then I'll show you everything step by step in your first shift. New features come one after the other.")}</p>
      <div class="row welcome-row">
        <button class="btn pink" data-act="guideon" autofocus>🎓 ${L("Ja, hilf mir", "Yes, help me")}</button>
        <button class="btn ghost" data-act="tutskip">${L("Nein, ich kenn das", "No, I know the game")}</button>
      </div>
    </div></div>`;
}
function closeTutorial() {
  markTutorialDone();
  const box = $("#overlay");
  if (box?.querySelector(".tut")) box.innerHTML = "";
}

/* ---------------- scambaiter overlay ---------------- */

function showBaiter(name: string, penalty: number, victim: string) {
  const box = $("#overlay");
  if (!box) return;
  const disguise = world().personas.find((p) => p.baiter?.realName === name);
  const cats = L("🐱 Katzen.exe", "🐱 Cats.exe");
  const pops = [
    [cats, L("Glückwunsch! Sie haben 400 Katzen abonniert!", "Congratulations! You have subscribed to 400 cats!"), 70, 120, -6],
    [cats, L("Miau. Miau. Miau. (387 weitere)", "Meow. Meow. Meow. (387 more)"), 1010, 150, 5],
    [L("🎺 Panflöte.mp3", "🎺 Panpipes.mp3"), L("Ihr Headset spielt jetzt nur noch Panflöte.", "Your headset will only play pan pipes from now on."), 90, 520, 3],
    [cats, L("Neue Katze! Sie heisst Kevin.", "New cat! It's called Kevin."), 1030, 510, -4],
    [L("🧦 Socken.zip", "🧦 Socks.zip"), L("Sie haben 12 Paar Fantasie-Socken bestellt.", "You have ordered 12 pairs of fantasy socks."), 560, 620, 2],
  ];
  box.innerHTML = `<div class="overlay">
    <div class="dim"></div>
    ${pops.map(([t, p, x, y, r]) => `<div class="popup" data-act="pop" style="left:${x}px; top:${y}px; transform:rotate(${r}deg)"><div class="wt"><span>${t}</span><span>✕</span></div><p>${p}</p></div>`).join("")}
    <div class="panel twist">
      <div class="band">${L("PLOT-TWIST! SCAMBAITER!", "PLOT TWIST! SCAMBAITER!")}</div>
      <div class="body">
        <div class="portrait">${art.caller(disguise?.avatar ?? "agent", 190, true)}</div>
        <div>
          <h2 style="font-size:28px; line-height:1">${qu(esc(disguise?.name ?? "?"))} ${L("ist in Wahrheit", "is really")}<br><span style="color:var(--pink)">${esc(name)}</span>!</h2>
          <p style="font-size:16px; margin-top:8px">${L(`«Haha! Ich habe ${esc(victim)} die ganze Zeit hingehalten. Jetzt schlage ICH zurück!»`, `“Haha! I've been stringing ${esc(victim)} along the whole time. Now it's MY turn!”`)}</p>
          <div class="effects"><div>${L(`💸 Team verliert bis zu <b>${penalty} Bro-Bucks</b>`, `💸 The team loses up to <b>${penalty} Bro-Bucks</b>`)}</div><div>${L("🐱 Katzen-Pop-ups auf allen Bildschirmen", "🐱 Cat pop-ups on every screen")}</div><div>${L("🎺 Headsets spielen Panflöte", "🎺 Headsets play pan pipes")}</div></div>
          <button class="btn mint" data-act="unbait">${L("🧹 Pop-ups wegklicken", "🧹 Click the pop-ups away")}</button>
        </div>
      </div>
    </div>
  </div>`;
  setTimeout(() => (box.innerHTML = ""), 12000);
}

/* ================================================================== */
/* input                                                              */
/* ================================================================== */

stage.addEventListener("click", async (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
  if (!el || (el as HTMLButtonElement).disabled) return;
  const v = el.dataset.v ?? "";
  switch (el.dataset.act) {
    case "color":
      profile.color = v;
      saveProfile();
      screen?.update();
      break;
    case "wardrobe":
      showWardrobe();
      break;
    case "wear":
      Object.assign(profile, dress(profile, el.dataset.kind as WearPart, v));
      changedLook();
      break;
    case "surprise":
      Object.assign(profile, surprise());
      changedLook();
      break;
    case "wardrobeclose":
      $("#overlay")!.innerHTML = "";
      break;
    case "lang":
    case "roomlang":
      if (el.dataset.act === "roomlang") send({ t: "settings", lang: v === "en" ? "en" : "de" });
      else {
        setUiLang(v === "en" ? "en" : "de");
        render(true);
        frame();
      }
      break;
    case "career":
      showCareer();
      break;
    case "careerclose":
      $("#overlay")!.innerHTML = "";
      render(true);
      break;
    case "hat":
      if (wear(v)) {
        sfx.tap();
        if (S) send({ t: "look", ...look() });
        showCareer();
      }
      break;
    case "trade":
      sfx.tap();
      send({ t: "trade", callId: v });
      break;
    case "sell":
      send({ t: "sell", id: v });
      break;
    case "paul":
      sfx.up();
      send({ t: "paul", id: v });
      break;
    case "unword": {
      // a word that has been foreseen: say something else
      const input = $<HTMLInputElement>("#say");
      if (!input || !S) break;
      input.value = input.value.split(/(?<=[^\p{L}])|(?=[^\p{L}])/u).map((w) => (/\p{L}/u.test(w) && saysIt(w, v) ? THINGY[S!.lang] : w)).join("").slice(0, 220);
      input.focus();
      mottoLive();
      break;
    }
    case "word": {
      const input = $<HTMLInputElement>("#say");
      if (!input) break;
      const at = input.selectionStart ?? input.value.length;
      const [a, b] = [input.value.slice(0, at), input.value.slice(at)];
      const add = `${a && !a.endsWith(" ") ? " " : ""}${v}${b && !b.startsWith(" ") ? " " : ""}`;
      input.value = `${a}${add}${b}`.slice(0, 220);
      input.focus();
      input.setSelectionRange(at + add.length, at + add.length);
      mottoLive();
      break;
    }
    case "project":
      send({ t: "project", id: v });
      break;
    case "build":
      send({ t: "build", cheap: v === "cheap" });
      break;
    case "mail":
      mail = { ids: v ? [v] : newMail(), at: 0, turned: false };
      sfx.shutter();
      showMail();
      break;
    case "mailturn":
      mail.turned = !mail.turned;
      sfx.tap();
      showMail();
      break;
    case "mailnext":
      mail = { ...mail, at: Math.min(mail.ids.length - 1, mail.at + 1), turned: false };
      showMail();
      break;
    case "mailclose":
      $("#overlay")!.innerHTML = "";
      // back to the album, if that's where the card was
      if (mail.ids.length === 1 && careerTab === "mail") showCareer();
      else render();
      break;
    case "decor":
      decorLine = "";
      showDecor();
      break;
    case "decorclose":
      $("#overlay")!.innerHTML = "";
      break;
    case "decorpick": {
      const part = el.dataset.part as DecorPart;
      if (S?.decor[part] === v) break;
      send({ t: "decor", decor: { [part]: v } });
      break;
    }
    case "snacks":
      showSnacks();
      break;
    case "snackclose":
      $("#overlay")!.innerHTML = "";
      break;
    case "snack":
      $("#overlay")!.innerHTML = "";
      send({ t: "snack", id: v });
      break;
    case "map":
      if (S?.hunt && $("#overlay")) {
        closeMap();
        drawMap($("#overlay")!, S, isHost(), esc);
      }
      break;
    case "mapclose":
      closeMap();
      $("#overlay")!.innerHTML = "";
      break;
    case "maproom":
      sfx.tap();
      pickRoom(v);
      drawMap($("#overlay")!, S!, isHost(), esc);
      break;
    case "mapmark":
      sfx.tap();
      send({ t: "mark", room: pickedRoom(), mark: S?.hunt?.marks[pickedRoom()] === v ? "" : (v as "x" | "?") });
      break;
    case "mapdig":
      send({ t: "dig", room: pickedRoom() });
      break;
    case "quiz":
      quizClosed = "";
      send({ t: "quiz", do: "start" });
      break;
    case "quizpick":
      sfx.tap();
      send({ t: "quiz", do: "answer", option: Number(v) });
      break;
    case "quizclose":
      quizClosed = `${S?.code}:${S?.day}`;
      $("#overlay")!.innerHTML = "";
      break;
    case "spotpick":
      send({ t: "spot", do: "pick", slot: el.dataset.kind as SpotSlot, id: v });
      break;
    case "spotshoot":
      send({ t: "spot", do: "shoot" });
      break;
    case "spotplay":
      if (S?.spot?.shot) watchSpot(S.spot.shot);
      break;
    case "spotclose":
      stopSpot();
      $("#overlay")!.innerHTML = "";
      render();
      break;
    case "logo":
      openPainter();
      break;
    case "logoclose":
      painter?.close();
      break;
    case "toss":
      openBreakRoom();
      break;
    case "tossclose":
      breakRoom?.close();
      break;
    case "photo":
      openBooth();
      break;
    case "compose": {
      const box = $("#overlay");
      if (!box || !S) break;
      box.innerHTML = `<div class="overlay"><div class="dim" data-act="composeclose"></div><div class="panel modal compose-modal" role="dialog" aria-label="${L("Eure Warteschleife", "Your hold music")}"><div class="row"><h2>🎹 ${L("Eure Warteschleife", "Your Hold Music")}</h2>${ask("music")}<button class="btn xs ghost" style="margin-left:auto" data-act="composeclose">${L("Schliessen ✕", "Close ✕")}</button></div><div class="compose-box"></div></div></div>`;
      compose(box.querySelector<HTMLElement>(".compose-box")!);
      break;
    }
    case "composeclose":
      stopComposing();
      $("#overlay")!.innerHTML = "";
      break;
    case "recap":
      if (S?.ending && $("#overlay")) showRecap($("#overlay")!, S.ending.recap, S.ending.rows, esc);
      break;
    case "book":
      sfx.tap();
      showBook(v);
      break;
    case "bookclose":
      $("#overlay")!.innerHTML = "";
      render(true);
      break;
    case "pin":
      if (pin(v)) {
        sfx.tap();
        if (S) send({ t: "look", ...look() });
        const at = $(".career")?.scrollTop ?? 0;
        showCareer();
        if ($(".career")) $(".career")!.scrollTop = at;
      }
      break;
    case "after":
      send({ t: "after", what: v === "retry" || v === "new" || isBranch(v) ? v : "endless" });
      break;
    case "create":
      await createAndJoin();
      break;
    case "goon": {
      const save = loadSave();
      if (!save) break;
      // the same code, so the others can come back with it
      await createAndJoin(save.code);
      break;
    }
    case "forget":
      if (!confirm(L("Diesen Spielstand wirklich löschen?", "Really delete this saved game?"))) break;
      keepSave(null);
      render(true);
      break;
    case "freshstart":
      if (confirm(L("Wirklich wieder bei Tag 1 anfangen? Der Spielstand bleibt auf dem Titelbild, bis ihr einen neuen Tag schafft.", "Really start over on day 1? The saved game stays on the title screen until you finish a new day."))) send({ t: "restore", save: null });
      break;
    case "copy": {
      // on Toki, friends join with the code (Toki has its own invite); elsewhere a link opens the room directly
      const link = new URL(location.href);
      link.search = "";
      link.searchParams.set("room", S!.code);
      const server = new URLSearchParams(location.search).get("server");
      if (server) link.searchParams.set("server", server);
      const text = inToki ? S!.code : `${L("Komm in meinen Raum bei «Scam with your Bros»:", "Join my room in “Scam with your Bros”:")} ${link.toString()} (Code ${S!.code})`;
      try {
        await navigator.clipboard.writeText(text);
        toast(inToki ? L("Code kopiert!", "Code copied!") : L("Einladung mit Link kopiert!", "Invitation with link copied!"), "good");
      } catch {
        toast(`Code: ${S!.code}`);
      }
      break;
    }
    case "leave":
      leave();
      break;
    case "daylen":
      send({ t: "settings", daySeconds: Number(v) });
      break;
    case "start":
      send({ t: "start" });
      break;
    case "endday":
      if (confirm(L("Schicht für alle beenden und zur Chef-Bewertung?", "End the shift for everyone and go to the boss' review?"))) send({ t: "endDay" });
      break;
    case "feedback":
      showFeedback($("#overlay")!);
      break;
    case "daily":
      wantsDaily = true;
      await createAndJoin();
      break;
    case "dailynext":
      send({ t: "daily", do: v === "again" ? "again" : "lobby" });
      break;
    case "sharedaily":
      try {
        await navigator.clipboard.writeText(dailyText());
        toast(L("📋 Kopiert! Ab damit in den Gruppenchat.", "📋 Copied! Off to the group chat."), "good");
      } catch {
        toast(L("Kopieren ging nicht. Markier den Text von Hand.", "Copying didn't work. Select the text by hand."), "bad");
      }
      break;
    case "chair":
      send({ t: "chair", take: v === "take" });
      break;
    case "chief":
      sfx.tap();
      send({ t: "chief", act: v as keyof typeof CHIEF.costs, playerId: el.dataset.who });
      break;
    case "ptab":
      phoneTab = v as typeof phoneTab;
      sfx.tap();
      render();
      if (phoneTab === "chat") $("#tc-msgs")!.scrollTop = 1e6;
      break;
    case "mode":
      send({ t: "settings", mode: v === "swap" || v === "daily" || v === "repair" || v === "post" || v === "paper" || v === "flight" || v === "sing" || v === "escape" || v === "rush" ? v : "shift" });
      break;
    case "careertab":
      careerTab = v as typeof careerTab;
      showCareer();
      break;
    case "workshop":
      workshop = v ? { thing: "", trouble: "", cure: "" } : null;
      render();
      break;
    case "part":
      if (workshop) workshop[el.dataset.kind as "thing"] = v;
      sfx.tap();
      render();
      break;
    case "wsrandom": {
      const any = (xs: { id: string }[]) => xs[Math.floor(Math.random() * xs.length)].id;
      workshop = { thing: any(THINGS), trouble: any(TROUBLES), cure: any(CURES) };
      sfx.tap();
      render();
      break;
    }
    case "story":
      sfx.tap();
      send({ t: "story", callId: myCall()?.id ?? "", choice: Number(v) });
      break;
    case "difficulty": {
      const next = DIFFICULTIES[(DIFFICULTIES.indexOf(S!.difficulty) + 1) % DIFFICULTIES.length];
      send({ t: "settings", difficulty: next });
      break;
    }
    case "motto": {
      const m = S?.motto;
      if (m) toast(`${mottoDef(m.id).emoji} ${mottoDef(m.id).name[uiLang()]}: ${mottoText(m, uiLang())} (+${mottoDef(m.id).trust})`);
      break;
    }
    case "course":
      send({ t: "course", id: S?.courseVotes[v]?.includes(me) ? "" : (v as CourseId) });
      sfx.tap();
      break;
    case "courses":
      showCourses();
      break;
    case "coursesclose":
      $("#overlay")!.innerHTML = "";
      break;
    case "diploma": {
      const c = courseOf(v as CourseId);
      toast(`${c.emoji} ${c.name[uiLang()]}: ${c.good[uiLang()]}. ${c.catch[uiLang()]}`);
      break;
    }
    case "hintok":
      closeHint(v);
      showHint();
      break;
    case "guideoff":
      stopGuide();
      render();
      toast(L("Hilfe ist aus. Unter «So geht's» findest du alles nochmal.", "The guide is off. You find everything under “How to play”."));
      break;
    case "guideon":
      startGuide();
      closeTutorial();
      if (S) render();
      else toast(L("🎓 Paul hilft dir. Erstell einen Raum, oder tritt mit einem Code bei.", "🎓 Paul will help you. Create a room, or join with a code."), "good");
      break;
    case "card": {
      const best = v === "day" ? S?.review?.best : S?.ending?.best;
      if (best) await showCard($("#overlay")!, best, toast).catch(() => toast(L("Das Bild liess sich nicht zeichnen.", "The picture couldn't be drawn."), "bad"));
      break;
    }
    case "mole":
      send({ t: "settings", mole: !S!.moleMode });
      break;
    case "duopick":
      pickDuo = v;
      render();
      break;
    case "duo":
      pickDuo = "";
      listenId = null;
      resultCall = null;
      send({ t: "duo", callId: v, role: (el.dataset.role ?? "") as DuoRole | "" });
      break;
    case "pickrole":
      pickRole = v;
      render();
      break;
    case "transfer": {
      const call = myCall();
      pickRole = "";
      if (call) send({ t: "transfer", callId: call.id, role: v as "" });
      render();
      break;
    }
    case "take":
      listenId = null;
      resultCall = null;
      send({ t: "take", callId: v });
      break;
    case "sabotage":
      sfx.tap();
      send({ t: "sabotage", kind: v as SabotageId });
      break;
    case "accuse":
      sfx.tap();
      send({ t: "accuse", playerId: v });
      break;
    case "closesecret":
      $("#overlay")!.innerHTML = "";
      break;
    case "answer":
      listenId = null;
      send({ t: "answer", callId: v });
      break;
    case "scheme":
      send({ t: "scheme", callId: myCall()!.id, schemeId: v });
      break;
    case "hangup":
      send({ t: "hangup", callId: v });
      break;
    case "insert": {
      const input = $<HTMLInputElement>("#say");
      if (input) {
        input.value = (v.includes(" ") && v.length > 24 ? v : `${input.value.trim()} ${v}`.trim()).slice(0, 220);
        if (!phone) input.focus();
        showHint();
        mottoLive();
      }
      break;
    }
    case "hack":
      sayDraft = $<HTMLInputElement>("#say")?.value ?? "";
      resultCall = null;
      listenId = null;
      send({ t: "hack", callId: v });
      break;
    case "feed": {
      const tap = pickFeed(el.dataset.side as "a" | "f", Number(v));
      sfx.tap();
      if (tap === null) render();
      else send({ t: "tap", index: tap });
      break;
    }
    case "cool":
      if (now() - cooledAt < VOLCANO.wait * 1000) break;
      cooledAt = now();
      send({ t: "cool" });
      tickTimers();
      break;
    case "tape":
      if (v) playTape(v, S?.tape ?? [], S?.lang ?? uiLang());
      else closeTape();
      render();
      break;
    case "press":
      // things move when a call comes in: nobody should press it by accident
      if (Date.now() - queueMoved > 600) send({ t: "press" });
      break;
    case "guess": {
      const c = myCall();
      if (c) send({ t: "guess", callId: c.id, id: v });
      break;
    }
    case "pretend": {
      const c = myCall();
      if (c) send({ t: "pretend", callId: c.id, yes: v === "yes" });
      break;
    }
    case "tapecall":
      hush();
      closeTape();
      send({ t: "tape", do: "call", id: v });
      break;
    case "tapedel":
      hush();
      closeTape();
      send({ t: "tape", do: "delete", id: v });
      break;
    case "bro":
      // my own Bro makes a gesture, everybody else gets a high five
      if (v === me) emoteBar(el.classList.contains("pcard") ? el : (el.closest<HTMLElement>(".room") ?? el));
      else send({ t: "five", to: v });
      break;
    case "emote":
      document.querySelectorAll(".emotes").forEach((x) => x.remove());
      send({ t: "emote", id: v });
      break;
    case "horn":
      send({ t: "horn", id: v as (typeof HORNS)[number]["id"] });
      break;
    case "poke":
      send({ t: "poke", id: v });
      break;
    case "sound":
      showSound();
      break;
    case "listen":
      listenId = v;
      resultCall = null;
      render();
      break;
    case "unlisten":
      listenId = null;
      hush();
      render();
      break;
    case "whisperins": {
      const input = $<HTMLInputElement>("#whisper");
      if (input) {
        input.value = v.slice(0, 120);
        if (!phone) input.focus();
      }
      break;
    }
    case "push": {
      const h = myHack();
      if (!h || h.result) break;
      sfx.tap();
      send({ t: "tap", index: pushAt(h) });
      break;
    }
    case "tap":
      sfx.tap();
      send({ t: "tap", index: Number(v) });
      break;
    case "closehack":
      send({ t: "closeHack" });
      break;
    case "dismiss":
      resultCall = null;
      render();
      break;
    case "toshop":
      send({ t: "toShop" });
      break;
    case "shoptab":
      shopTab = v === "schemes" || v === "here" || v === "cosy" || v === "cabinet" || v === "music" || v === "site" || v === "spot" ? v : "upgrades";
      render();
      break;
    case "vote":
      send({ t: "vote", itemId: v });
      break;
    case "buy":
      send({ t: "buy", itemId: v });
      break;
    case "nextday":
      send({ t: "nextDay" });
      break;
    case "pop":
      el.remove();
      break;
    case "unbait":
      $("#overlay")!.innerHTML = "";
      break;
    case "tutorial":
      showTutorial(0);
      break;
    case "tutnext": {
      const step = Number($(".tut")?.dataset.step ?? 0);
      if (step >= tour().length - 1) closeTutorial();
      else showTutorial(step + 1);
      break;
    }
    case "tutprev":
      showTutorial(Math.max(0, Number($(".tut")?.dataset.step ?? 0) - 1));
      break;
    case "tutskip":
      closeTutorial();
      break;
  }
});

stage.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  switch (form.dataset.form) {
    case "join": {
      if (busy) return;
      profile.name = $<HTMLInputElement>("#name")!.value.trim().slice(0, 16);
      saveProfile();
      const code = normalizeCode($<HTMLInputElement>("#code")!.value);
      if (!code) {
        titleError = L("Ein Raumcode hat 5 Zeichen (Buchstaben und Zahlen).", "A room code has 5 characters (letters and numbers).");
        renderTitleError(titleError);
        return;
      }
      join(code);
      break;
    }
    case "shout": {
      const input = $<HTMLInputElement>("#shout")!;
      if (!input.value.trim() || (S?.chief?.energy ?? 0) < CHIEF.costs.shout) return;
      send({ t: "chief", act: "shout", text: input.value });
      input.value = "";
      break;
    }
    case "chat": {
      const input = $<HTMLInputElement>("#tc-in")!;
      if (input.value.trim()) send({ t: "chat", text: input.value });
      input.value = "";
      break;
    }
    case "whisper": {
      const input = $<HTMLInputElement>("#whisper")!;
      if (!listenId || !input.value.trim()) return;
      send({ t: "whisper", callId: listenId, text: input.value });
      sfx.whisper();
      input.value = "";
      break;
    }
    case "say": {
      const input = $<HTMLInputElement>("#say")!;
      const call = myCall();
      if (!call || call.thinking || !input.value.trim()) return;
      const say = () => {
        lastSay = Date.now();
        send({ t: "say", callId: call.id, text });
      };
      // the server ignores messages that come too quickly: hold a fast one back for a moment
      const text = input.value;
      clearTimeout(sayTimer);
      const wait = lastSay + RULES.sayCooldown * 1000 - Date.now();
      if (wait > 0) sayTimer = window.setTimeout(say, wait);
      else say();
      sfx.send();
      input.value = "";
      break;
    }
  }
});

/* ================================================================== */
/* timers                                                             */
/* ================================================================== */

let waving = false;
let railPart = "";
function tickTimers() {
  const t = now();
  // the ship rolls with the waves; the panel changes at the same moment
  if (inWave() !== waving) {
    waving = !waving;
    document.body.classList.toggle("wave", waving);
    if (waving) sfx.wave();
    if (S?.phase === "day") render();
  }
  // the night train: where it is on the rails, dark in the tunnel, a whistle whenever something changes
  const train = S?.phase === "day" ? S.train : null;
  stage.querySelectorAll<HTMLElement>("[data-train]").forEach((el) => (el.style.left = `${(trainAt(Math.max(0, t - Number(el.dataset.train))).share * 100).toFixed(1)}%`));
  if ((train?.part ?? "") !== railPart) {
    railPart = train?.part ?? "";
    document.body.classList.toggle("in-tunnel", railPart === "tunnel");
    if (railPart === "tunnel" || railPart === "stop") sfx.train(railPart === "tunnel");
    tunnelLive();
  }
  // the volcano: how hot it is, everywhere on the screen
  const heat = S?.phase === "day" ? heatAt(S.eruptsAt, t) : 0;
  document.body.style.setProperty("--heat", heat.toFixed(3));
  document.body.classList.toggle("hot", heat >= 0.7);
  stage.querySelectorAll<HTMLElement>("[data-heat]").forEach((el) => (el.textContent = `+${Math.round(heat * VOLCANO.pay * 100)} %`));
  stage.querySelectorAll<HTMLButtonElement>("[data-act=cool]").forEach((el) => (el.disabled = t - cooledAt < VOLCANO.wait * 1000));
  setOurs(S?.jingle ?? "");
  setTune(tune(), (S?.season ?? seasonOf(new Date(t))) === "xmas");
  chatter();
  stage.querySelectorAll<HTMLElement>("[data-hide]").forEach((el) => el.classList.toggle("secret", t >= Number(el.dataset.hide)));
  stage.querySelectorAll<HTMLElement>("[data-ends]").forEach((el) => (el.textContent = mmss(Number(el.dataset.ends) - t)));
  if (S?.phase === "day") {
    const clock = officeClock(t, S.dayEndsAt, S.daySeconds);
    // New Year's Eve: the last ten seconds of the shift
    const left = Math.ceil((S.dayEndsAt - t) / 1000);
    const count = S.season === "newyear" && !S.finale && left > 0 && left <= 10 ? String(left) : "";
    const box = $("#countdown");
    if (box && box.textContent !== count) {
      box.textContent = count;
      box.classList.remove("tick");
      void box.offsetWidth;
      box.classList.toggle("tick", !!count);
      if (count) sfx.tap();
    }
    stage.querySelectorAll<HTMLElement>("[data-clock]").forEach((el) => {
      el.textContent = clock;
      el.title = L(`noch ${mmss(S!.dayEndsAt - t)}`, `${mmss(S!.dayEndsAt - t)} left`);
    });
  }
}
setInterval(tickTimers, 250);

watchCrashes();
render();
wakeServer();
/** The notice outside the stage: a lost connection. */
function frame() {
  document.getElementById("frame")?.remove();
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div id="frame"><div class="reconnect" id="reconnect" role="status">📡 ${L("Verbindung unterbrochen. Ich verbinde dich neu…", "Connection lost. Reconnecting you…")}</div></div>`,
  );
}
frame();
// reloaded in the middle of a game: straight back to the same seat
const before = lastRoom();
if (before && (!linkCode() || linkCode() === before)) join(before);
// first visit: the short tour (skippable, never forced again)
else if (!tutorialDone()) showWelcome();
/** Shows a one-time hint (remembered per device). */
function hinted(key: string): boolean {
  try {
    if (localStorage.getItem(`bros.hint.${key}`)) return true;
    localStorage.setItem(`bros.hint.${key}`, "1");
  } catch {
    /* private mode: show it every time, that's fine */
  }
  return false;
}

// hacking with the keyboard: type the two characters of the next code
window.addEventListener("keydown", (e) => {
  const h = myHack();
  if (!h || h.result !== null || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.target as HTMLElement).closest("input, textarea")) return;
  const k = e.key.toUpperCase();
  if (!/^[0-9A-F]$/.test(k)) return;
  hexTyped = (hexTyped + k).slice(-2);
  if (hexTyped.length < 2) return;
  const index = h.grid.indexOf(hexTyped);
  hexTyped = "";
  if (index < 0) return;
  sfx.tap();
  send({ t: "tap", index });
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && ($(".career") || $(".fb") || $(".snd"))) {
    $("#overlay")!.innerHTML = "";
    return;
  }
  const tut = $(".tut");
  if (!tut) return;
  const step = Number(tut.dataset.step ?? 0);
  if (e.key === "Escape") closeTutorial();
  else if (e.key === "ArrowRight") step >= tour().length - 1 ? closeTutorial() : showTutorial(step + 1);
  else if (e.key === "ArrowLeft" && step > 0) showTutorial(step - 1);
});

// typed something: Paul points to the next button
stage.addEventListener("input", (e) => {
  if ((e.target as HTMLElement).id !== "say") return;
  showHint();
  mottoLive();
});

// Toki: "Invite friends" before a room exists opens one; the Toki name fills in the name field
onTokiHost(() => void createAndJoin());
onTokiName((name) => {
  if (nameTouched) return;
  profile.name = name.slice(0, 16);
  saveProfile();
  const field = $<HTMLInputElement>("#name");
  if (field) field.value = profile.name;
});
