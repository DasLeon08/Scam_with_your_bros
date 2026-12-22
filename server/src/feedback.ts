/**
 * What players tell us, and crashes their browsers report. It only goes into the server log, one line each:
 * no name, no room code, no address. Contact details in the text are cut out.
 */
import { sanitizeText } from "@bros/shared";

export const MAX_FEEDBACK = 4000;
const KINDS = ["bad", "good", "idea", "crash"] as const;

export interface Feedback {
  kind: (typeof KINDS)[number];
  text: string;
  /** Crashes: where in the code. */
  at?: string;
  screen: string;
  day: number;
  players: number;
  lang: "de" | "en";
  phone: boolean;
  v: string;
}

const word = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/[^\w.\- ]/g, "").slice(0, max) : "");
const int = (x: unknown, hi: number) => (typeof x === "number" && x > 0 ? Math.min(hi, Math.floor(x)) : 0);

export function cleanFeedback(body: string): Feedback | null {
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(body);
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object" || !KINDS.includes(raw.kind as Feedback["kind"])) return null;
  const kind = raw.kind as Feedback["kind"];
  const { text } = sanitizeText(raw.text, 500, "en");
  if (!text) return null;
  return {
    kind,
    text,
    // only file names, lines and functions
    ...(kind === "crash" && typeof raw.at === "string" ? { at: raw.at.replace(/https?:\/\/[^\s)]*\//g, "").replace(/[^\w.:\-<>() /|]/g, "").slice(0, 400) } : {}),
    screen: word(raw.screen, 20),
    day: int(raw.day, 999),
    players: int(raw.players, 8),
    lang: raw.lang === "en" ? "en" : "de",
    phone: raw.phone === true,
    v: word(raw.v, 10),
  };
}
