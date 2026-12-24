/** Writes down what happens in a week, and picks the best of it for the slides after the finale. */
import type { Slide } from "@bros/shared";

interface Who {
  id: string;
  name: string;
}
interface Caller {
  id: string;
  name: string;
}
export class WeekLog {
  private sentences = 0;
  private words = new Map<string, { who: Who; n: number }>();
  private hacks = new Map<string, { who: Who; n: number }>();
  private calls = new Map<string, { caller: Caller; n: number }>();
  private deals: { who: Who; caller: Caller; amount: number; turns: number; seconds: number }[] = [];
  private hangups: { who: Who; caller: Caller; last: string }[] = [];
  private worst: { who: Who; caller: Caller; text: string; delta: number } | null = null;
  private days: string[] = [];
  private calm: Who | null = null;
  private refunds = 0;
  private curios: string[] = [];
  private act: { who: Who; caller: Caller; place: string } | null = null;
  private trap: { who: Who; name: string } | null = null;

  private count<X extends { n: number }>(map: Map<string, X>, key: string, fresh: X, by = 1) {
    const x = map.get(key) ?? fresh;
    x.n += by;
    map.set(key, x);
  }
  said(who: Who, caller: Caller, text: string, delta: number) {
    this.sentences++;
    this.count(this.words, who.id, { who, n: 0 }, text.trim().split(/\s+/).length);
    if (delta < (this.worst?.delta ?? -7)) this.worst = { who, caller, text, delta };
  }
  answered = (caller: Caller) => this.count(this.calls, caller.id, { caller, n: 0 });
  hacked = (who: Who) => this.count(this.hacks, who.id, { who, n: 0 });
  deal = (who: Who, caller: Caller, amount: number, turns: number, seconds: number) => void this.deals.push({ who, caller, amount, turns, seconds });
  hangup = (who: Who, caller: Caller, last: string) => void this.hangups.push({ who, caller, last });
  day = (name: string) => void this.days.push(name);
  calmed = (who: Who) => void (this.calm = who);
  refunded = (n: number) => void (this.refunds += n);
  played = (who: Who, caller: Caller, place: string) => void (this.act = { who, caller, place });
  trapped = (who: Who, name: string) => void (this.trap = { who, name });
  curio = (name: string) => void this.curios.push(name);

  slides(): Slide[] {
    if (!this.sentences) return [];
    const top = <X>(xs: X[], by: (x: X) => number): X | undefined => [...xs].sort((a, b) => by(b) - by(a))[0];
    const out: Slide[] = [{ id: "start", n: this.sentences, m: this.sentences }];
    const big = top(this.deals, (d) => d.amount);
    if (big) out.push({ id: "big", p: big.who.name, b: big.who.id, c: big.caller.name, a: big.caller.id, n: big.amount });
    const quick = top(this.deals, (d) => -d.seconds);
    if (quick && this.deals.length > 1 && quick.seconds <= 75) out.push({ id: "quick", p: quick.who.name, b: quick.who.id, c: quick.caller.name, a: quick.caller.id, n: Math.max(1, Math.round(quick.seconds)) });
    const long = top(this.deals, (d) => d.turns);
    if (long && long.turns >= 9) out.push({ id: "long", p: long.who.name, b: long.who.id, c: long.caller.name, a: long.caller.id, n: long.turns });
    // the shorter, the funnier
    const oops = top(this.hangups.filter((h) => h.last), (h) => -h.last.length);
    if (oops) out.push({ id: "oops", p: oops.who.name, b: oops.who.id, c: oops.caller.name, a: oops.caller.id, t: oops.last });
    if (this.worst && this.worst.text !== oops?.last) out.push({ id: "worst", p: this.worst.who.name, b: this.worst.who.id, c: this.worst.caller.name, a: this.worst.caller.id, t: this.worst.text, n: this.worst.delta });
    const fan = top([...this.calls.values()], (x) => x.n);
    if (fan && fan.n >= 2) out.push({ id: "fan", c: fan.caller.name, a: fan.caller.id, n: fan.n });
    const talker = top([...this.words.values()], (x) => x.n);
    if (talker && talker.n >= 60) out.push({ id: "chatter", p: talker.who.name, b: talker.who.id, n: talker.n });
    const hacker = top([...this.hacks.values()], (x) => x.n);
    if (hacker && hacker.n >= 3) out.push({ id: "hacker", p: hacker.who.name, b: hacker.who.id, n: hacker.n });
    if (this.days.length) out.push({ id: "days", t: this.days.join(" + ") });
    if (this.calm) out.push({ id: "rita", p: this.calm.name, b: this.calm.id, a: "rita" });
    else if (this.refunds) out.push({ id: "refund", a: "rita", n: this.refunds });
    if (this.act) out.push({ id: "played", p: this.act.who.name, b: this.act.who.id, c: this.act.caller.name, a: this.act.caller.id, t: this.act.place });
    if (this.trap) out.push({ id: "trap", p: this.trap.who.name, b: this.trap.who.id, t: this.trap.name });
    if (this.curios.length) out.push({ id: "curios", n: this.curios.length, t: this.curios.at(-1) });
    if (this.deals.length + this.hangups.length > 2) out.push({ id: "sorry", n: this.deals.length, m: this.hangups.length });
    return [...out, { id: "end" }];
  }
}
