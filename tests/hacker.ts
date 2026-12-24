import { COOKIE_WINDOWS, FEED_PAIRS, PASS_WORDS, ROBOT_TASKS, feedTap, type HackView } from "../shared/src";

/** Plays any minigame with what's on the screen: the next right tap. */
export function rightTap(h: HackView): number {
  switch (h.kind) {
    case "feed": {
      const a = h.links!.indexOf(-1);
      return feedTap(a, h.food!.indexOf(FEED_PAIRS.find(([x]) => x === h.grid[a])![1]));
    }
    case "cats":
      return h.grid.findIndex((x) => x === "cat" || x === "scared");
    case "password": {
      const { kind, high, loud } = h.hints!;
      return h.grid.findIndex((x) => [...PASS_WORDS.de[kind], ...PASS_WORDS.en[kind]].some((w) => x.startsWith(w)) && Number(x.match(/\d/)![0]) > 5 === high && x.endsWith("!") === loud);
    }
    case "robot": {
      const task = ROBOT_TASKS.find((t) => t.id === h.task)!;
      return h.grid.findIndex((x, i) => task.yes.includes(x) && !h.marked!.includes(i));
    }
    case "cookies": {
      const x = COOKIE_WINDOWS.find((y) => y.id === h.task)!;
      return h.grid.findIndex((t) => t === x.no.de || t === x.no.en);
    }
    case "cables":
      return h.links![Number(h.task)];
    case "loading":
      return Number(h.sequence[0]) + 1;
    default:
      return h.grid.indexOf(h.sequence[h.progress]);
  }
}

/** A wrong one. */
export function wrongTap(h: HackView): number {
  switch (h.kind) {
    case "feed": {
      const a = h.links!.indexOf(-1);
      const right = rightTap(h) % 10;
      return feedTap(a, h.food!.findIndex((_, i) => i !== right && !h.links!.includes(i)));
    }
    case "cats":
      return h.grid.indexOf("dog");
    case "password":
      return rightTap(h) === 0 ? 1 : 0;
    case "robot":
      return h.grid.findIndex((x) => !ROBOT_TASKS.find((t) => t.id === h.task)!.yes.includes(x));
    case "cookies":
    case "cables":
      return rightTap(h) === 0 ? 1 : 0;
    case "loading":
      return Number(h.sequence[0]) - 1;
    default:
      return h.grid.findIndex((x) => x !== h.sequence[h.progress]);
  }
}
