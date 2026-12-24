/** Puts together what is on the answering machine in the morning. */
import { NEEDS, POCKET, TAPE, TRAPS, type Lang, type TapeKind } from "@bros/shared";

export interface Message {
  id: string;
  kind: TapeKind;
  /** Who it is: a caller, or nobody we know. */
  personaId: string;
  avatar: string;
  emoji: string;
  name: string;
  text: string;
  /** Minutes after midnight. */
  time: number;
  /** The scheme they talked about. */
  want: string;
}
interface Someone {
  id: string;
  name: string;
  avatar: string;
}
export interface TapeWorld {
  day: number;
  lang: Lang;
  players: number;
  schemes: string[];
  boss: string;
  /** Who could need this. */
  callers: (scheme: string) => Someone[];
  random: () => number;
}

export function lastNight(w: TapeWorld): Message[] {
  const pick = <X>(xs: X[]) => xs[Math.min(xs.length - 1, Math.floor(w.random() * xs.length))];
  const out: Omit<Message, "id" | "time">[] = [];
  const total = TAPE.count + (w.players >= 3 ? 1 : 0);
  const schemes = w.schemes.filter((s) => NEEDS[s]);
  while (out.length < total - 1 && schemes.length) {
    const want = schemes.splice(Math.floor(w.random() * schemes.length), 1)[0];
    const free = w.callers(want).filter((c) => !out.some((x) => x.personaId === c.id));
    if (!free.length) continue;
    const who = pick(free);
    out.push({ kind: "need", personaId: who.id, avatar: who.avatar, emoji: "", name: who.name, text: pick(NEEDS[want])[w.lang], want });
  }
  if (w.random() < 0.65) {
    const x = pick(TRAPS);
    out.push({ kind: "trap", personaId: "", avatar: "", emoji: x.emoji, name: x.name[w.lang], text: x.text[w.lang], want: "" });
  } else out.push({ kind: "bruno", personaId: "", avatar: "boss", emoji: "🚿", name: w.boss, text: pick(POCKET)[w.lang], want: "" });
  // in any order, but the clock goes forward
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(w.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  let time = 20;
  return out.map((m, i) => ({ ...m, id: `t${w.day}-${i}`, time: (time += 25 + Math.floor(w.random() * 70)) }));
}
