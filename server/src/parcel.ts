/** The parcel without a sender: see shared/src/parcel.ts. Knows what's inside, and tells everybody only what they found out. */
import { CONTENTS, PARCEL, contentOf, packParcel, senseOf, signOf, testsEach, type ParcelView } from "@bros/shared";

export class ParcelGame {
  readonly was: string;
  private list: string[];
  private tests: ParcelView["tests"] = [];
  private crossed: Record<string, string> = {};
  private picks = new Map<string, string>();
  private said = "";
  private open = false;

  constructor(private crew: () => string[], seen: string[], private random: () => number) {
    const { was, list } = packParcel(PARCEL.list, seen, random);
    this.was = was;
    this.list = list;
  }
  /** Shake, knock, smell …: every way only once, and everybody has only a few. */
  test(by: string, sense: unknown): boolean {
    const s = senseOf(sense);
    if (this.open || !s || this.tests.some((x) => x.sense === s.id) || this.tests.filter((x) => x.by === by).length >= testsEach(this.crew().length)) return false;
    this.tests.push({ by, sense: s.id, sign: signOf(contentOf(this.was)!, s.id) });
    return true;
  }
  /** "It can't be that." Anybody can take it back. */
  cross(by: string, id: unknown): boolean {
    if (this.open || typeof id !== "string" || !this.list.includes(id)) return false;
    if (Object.hasOwn(this.crossed, id)) delete this.crossed[id];
    else {
      this.crossed[id] = by;
      for (const [who, what] of this.picks) if (what === id) this.picks.delete(who);
    }
    return true;
  }
  pick(by: string, id: unknown): boolean {
    if (this.open || typeof id !== "string" || !this.list.includes(id) || Object.hasOwn(this.crossed, id)) return false;
    if (this.picks.get(by) === id) this.picks.delete(by);
    else this.picks.set(by, id);
    return true;
  }
  get agreed() {
    return this.crew().every((id) => this.picks.has(id));
  }
  /** The lid goes up: most votes win, otherwise Gudrun points at something that is left. */
  lift(): { right: boolean; coin: boolean } {
    const crew = this.crew();
    const votes = this.list.map((id) => [...this.picks].filter(([who, x]) => x === id && crew.includes(who)).length);
    const most = Math.max(...votes);
    const left = this.list.filter((id, i) => (most ? votes[i] === most : !Object.hasOwn(this.crossed, id)));
    const pool = left.length ? left : this.list;
    this.said = pool[Math.floor(this.random() * pool.length)];
    this.open = true;
    return { right: this.said === this.was, coin: pool.length > 1 || !most };
  }
  get outcome() {
    const x = contentOf(this.was) ?? CONTENTS[0];
    return this.said === this.was ? x.right : x.wrong;
  }
  view(): ParcelView {
    return { list: this.list, tests: this.tests.map((x) => ({ ...x })), each: testsEach(this.crew().length), crossed: { ...this.crossed }, picks: Object.fromEntries(this.picks), was: this.open ? this.was : "", said: this.said };
  }
}
