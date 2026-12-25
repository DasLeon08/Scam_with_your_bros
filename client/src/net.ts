import { CLIENT_VERSION, CLOSE, type ClientMsg, type FlightBeat, type GameEvent, type Lang, type RoomState, type SaveGame, type Secret, type ServerMsg, type SwapCard, type WeekScore } from "@bros/shared";

declare const __SERVER_URL__: string;

/** Where the game server runs: ?server=… wins, then the build setting, then localhost. */
export function serverUrl(): string {
  try {
    const q = new URLSearchParams(location.search).get("server");
    if (q && /^https?:\/\//.test(q)) return q.replace(/\/+$/, "");
  } catch {}
  const built = (typeof __SERVER_URL__ === "string" && __SERVER_URL__) || "";
  return (built || "http://127.0.0.1:8787").replace(/\/+$/, "");
}

/** Free hosting puts the server to sleep: knock early so it is awake when the player clicks. */
export function wakeServer() {
  fetch(`${serverUrl()}/api/health?title`, { cache: "no-store" }).catch(() => {});
}

/** Opens a room; with `again` the one with this code (a friend may have been faster, then it's the same room). */
export async function createRoom(again?: string): Promise<string> {
  const res = await fetch(`${serverUrl()}/api/rooms`, { method: "POST", ...(again ? { body: JSON.stringify({ code: again }) } : {}) }).catch(() => null);
  if (!res) throw new Error("offline");
  if (res.status === 429) throw new Error("rate_limited");
  const data = (await res.json().catch(() => ({}))) as { code?: string; error?: string };
  if (!res.ok || !data.code) throw new Error(data.error || "offline");
  return data.code;
}

export interface Profile {
  name: string;
  color: string;
  hair: string;
  hat?: string;
  level?: number;
  /** My shifts of the day this week. */
  week?: WeekScore | null;
  /** The language the callers of a new room speak. */
  lang?: Lang;
}

export interface ConnHandlers {
  onWelcome(you: string, state: RoomState): void;
  onState(state: RoomState): void;
  onEvent(event: GameEvent): void;
  onBeat(beat: FlightBeat): void;
  /** Only for me: am I the mole? */
  onSecret(secret: Secret | null): void;
  /** Role swap, only for me: the caller's card. */
  onCard(card: SwapCard | null): void;
  /** A saved game to keep (null = the game is over). */
  onSave(save: SaveGame | null): void;
  onClosed(reason: "not_found" | "full" | "offline" | "replaced" | "restarted"): void;
  /** The connection dropped and is being restored (true), or is back (false). */
  onReconnecting(on: boolean): void;
}

const tokenKey = (code: string) => `bros.token.${code}`;

/** One WebSocket to one room, with automatic reconnects that keep the player's seat. */
/** The room this tab was in before a reload (the seat is still ours), or "". */
export function lastRoom(): string {
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i) ?? "";
      if (k.startsWith(tokenKey(""))) return k.slice(tokenKey("").length);
    }
  } catch {}
  return "";
}

export class Connection {
  private ws: WebSocket | null = null;
  private closedByUs = false;
  private retries = 0;
  private welcomed = false;
  /** We had a seat in this room: if it is gone, it may be opened again. */
  private known = false;
  private reopening = false;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  offset = 0;

  constructor(readonly code: string, private profile: Profile, private h: ConnHandlers) {
    this.open();
  }

  private open() {
    const url = `${serverUrl().replace(/^http/, "ws")}/ws/${this.code}`;
    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      this.h.onClosed("offline");
      return;
    }
    this.ws = ws;
    ws.onopen = () => {
      let token: string | undefined;
      try {
        token = sessionStorage.getItem(tokenKey(this.code)) ?? undefined;
      } catch {}
      if (token) this.known = true;
      this.send({ t: "hello", ...this.profile, phone: document.body.classList.contains("phone"), token, v: CLIENT_VERSION });
      this.pingTimer = setInterval(() => this.send({ t: "ping", c: Date.now() }), 5000);
    };
    ws.onmessage = (e) => {
      let msg: ServerMsg;
      try {
        msg = JSON.parse(e.data);
      } catch {
        return;
      }
      switch (msg.t) {
        case "welcome":
          this.welcomed = true;
          this.retries = 0;
          this.h.onReconnecting(false);
          try {
            sessionStorage.setItem(tokenKey(this.code), msg.token);
          } catch {}
          this.offset = msg.state.now - Date.now();
          this.h.onWelcome(msg.you, msg.state);
          this.reopening = false;
          break;
        case "state":
          this.offset = msg.state.now - Date.now();
          this.h.onState(msg.state);
          break;
        case "event":
          this.h.onEvent(msg.event);
          break;
        case "beat":
          this.h.onBeat(msg.beat);
          break;
        case "secret":
          this.h.onSecret(msg.secret);
          break;
        case "save":
          this.h.onSave(msg.save);
          break;
        case "card":
          this.h.onCard(msg.card);
          break;
        case "pong":
          this.offset = msg.now - (msg.c + Date.now()) / 2;
          break;
      }
    };
    ws.onclose = (e) => {
      if (this.pingTimer) clearInterval(this.pingTimer);
      this.pingTimer = null;
      if (this.closedByUs) return;
      if (e.code === CLOSE.notFound && (this.welcomed || this.known) && !this.reopening) {
        // the server was restarted: open the same room again, everybody finds it with the old code
        this.h.onReconnecting(true);
        this.forgetSeat();
        this.known = false;
        this.reopening = true;
        createRoom(this.code)
          .then(() => !this.closedByUs && this.open())
          .catch(() => this.h.onClosed("restarted"));
        return;
      }
      if (e.code === CLOSE.notFound) {
        this.forgetSeat();
        return this.h.onClosed(this.welcomed ? "restarted" : "not_found");
      }
      if (e.code === CLOSE.full) return this.h.onClosed("full");
      if (e.reason === "replaced") return this.h.onClosed("replaced");
      // keep the seat: try again a few times
      // (a server that is just waking up can take a minute)
      if ((this.welcomed || this.known) && this.retries < 20) {
        this.retries++;
        this.h.onReconnecting(true);
        setTimeout(() => !this.closedByUs && this.open(), Math.min(5000, 600 * this.retries));
        return;
      }
      this.h.onClosed("offline");
    };
  }

  send(msg: ClientMsg) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg));
  }

  serverNow() {
    return Date.now() + this.offset;
  }

  private forgetSeat() {
    try {
      sessionStorage.removeItem(tokenKey(this.code));
    } catch {}
  }

  close() {
    this.closedByUs = true;
    this.forgetSeat();
    try {
      this.ws?.close(1000, "bye");
    } catch {}
  }
}

/* ---------------- Toki ---------------- */

interface TokiApi {
  room?: (code: string | null) => void;
  score?: (n: number) => void;
  onHost?: (fn: () => void) => void;
  onName?: (fn: (name: string) => void) => void;
  name?: string | null;
}
const toki = () => (window as unknown as { toki?: TokiApi }).toki;

/** Puts the team's Bro-Bucks of a day on the game's Toki leaderboard (higher is better). */
export function tokiScore(points: number) {
  try {
    toki()?.score?.(points);
  } catch {}
}

/** Toki's "Invite friends" before a room is open: Toki asks the game to open one. */
export function onTokiHost(fn: () => void) {
  try {
    toki()?.onHost?.(fn);
  } catch {}
}

/** The name the player goes by on Toki (now if known, and again when it changes). */
export function onTokiName(fn: (name: string) => void) {
  try {
    toki()?.onName?.(fn);
  } catch {}
}

/** Lets Toki offer "Invite friends" for this room. Joining still needs the code. */
export function tellToki(code: string | null) {
  try {
    toki()?.room?.(code);
  } catch {}
}

export const inToki = (() => {
  try {
    return window.parent !== window;
  } catch {
    return true;
  }
})();

/** A room code in the address (?room=K7QX2) from a Toki invite. It fills in the field; the player joins with one click. */
export function linkCode(): string {
  try {
    return (new URLSearchParams(location.search).get("room") ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
  } catch {
    return "";
  }
}
