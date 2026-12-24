/** One call to the hotline: which menu is on, and what a key does. */
import { HOTLINE, HUMAN, ON_HOLD, nextMenu, type Lang, type MenuView, type MenuWorld, type Prompt } from "@bros/shared";

export class Hotline {
  readonly view: MenuView = { n: 0, of: HOTLINE.steps, text: "", stage: "menu", until: 0, key: null, by: "", ok: false, wrong: 0 };
  private prompt!: Prompt;
  private used: string[] = [];
  private last = -1;
  private since = 0;

  constructor(
    private lang: Lang,
    private world: () => Omit<MenuWorld, "last" | "random">,
    private random: () => number,
    now: number,
    steps: number = HOTLINE.steps,
  ) {
    this.view.of = steps;
    this.next(now);
  }

  private next(now: number) {
    const m = nextMenu({ ...this.world(), last: this.last, random: this.random }, this.used);
    this.used.push(m.id);
    this.prompt = m.prompt;
    this.since = now;
    Object.assign(this.view, { stage: "menu", text: m.prompt.text[this.lang], until: m.prompt.right === "still" ? now + HOTLINE.still * 1000 : 0 });
  }
  private say = (all: Record<Lang, string>[]) => all[Math.min(all.length - 1, Math.floor(this.random() * all.length))][this.lang];

  private forward(now: number, key: number) {
    this.view.n++;
    this.last = key;
    if (this.view.n < this.view.of) return this.next(now);
    Object.assign(this.view, { stage: "human", text: this.say(HUMAN), until: 0 });
  }

  /** True if something has changed. */
  press(playerId: string, key: unknown, now: number): boolean {
    if (this.view.stage !== "menu" || !Number.isInteger(key) || (key as number) < 0 || (key as number) > 11 || now - this.since < HOTLINE.bounce * 1000) return false;
    const k = key as number;
    const ok = this.prompt.right !== "still" && this.prompt.right.includes(k);
    Object.assign(this.view, { key: k, by: playerId, ok });
    if (ok) this.forward(now, k);
    else {
      this.view.wrong++;
      Object.assign(this.view, { stage: "hold", text: this.say(ON_HOLD), until: now + HOTLINE.hold * 1000 });
    }
    return true;
  }

  tick(now: number): boolean {
    if (!this.view.until || now < this.view.until) return false;
    if (this.view.stage === "hold") this.next(now);
    else {
      Object.assign(this.view, { key: null, by: "", ok: true });
      this.forward(now, -1); // nobody has touched anything
    }
    return true;
  }
}
