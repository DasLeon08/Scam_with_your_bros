/** The hacking minigames on the screen of a caller. The server decides what a tap does (server/src/hacks.ts). */
import { ROBOT_TASKS, feedTap, type HackKind, type HackView } from "@bros/shared";
import { L } from "./i18n";

const TEXT: Record<HackKind, () => { lines: [string, string]; hint: string }> = {
  codes: () => ({
    lines: [L("entschlüssle Krümel-Verschlüsselung", "decrypting crumb encryption"), L("tippe die Codes in dieser Reihenfolge:", "enter the codes in this order:")],
    hint: L("⌨️ Du kannst die Codes auch tippen", "⌨️ You can also type the codes"),
  }),
  icons: () => ({
    lines: [L("öffne Haustier-Passwort (sehr sicher)", "opening pet password (very secure)"), L("klicke die Symbole in dieser Reihenfolge:", "click the symbols in this order:")],
    hint: L("🔎 Genau hinschauen, manche sehen sich ähnlich", "🔎 Look closely, some look alike"),
  }),
  memory: () => ({
    lines: [L("Selbstzerstörender Notizzettel gefunden", "found a self-destructing note"), L("merk dir die Codes, gleich sind sie weg:", "remember the codes, they'll be gone soon:")],
    hint: L("🧠 Ein Fehler zeigt den Zettel kurz nochmal", "🧠 A mistake shows the note again for a moment"),
  }),
  feed: () => ({
    lines: [L("Festplatten-Tiere knabbern an den Dateien", "hard drive animals are nibbling at the files"), L("verbinde jedes Tier mit seinem Futter:", "connect every animal with its food:")],
    hint: L("🔌 Erst ein Tier antippen, dann sein Futter", "🔌 Tap an animal first, then its food"),
  }),
  cats: () => ({
    lines: [L("Katzen auf der Tastatur erkannt", "cats detected on the keyboard"), L("scheuch sie weg (zweimal tippen), aber weck die Hunde nicht:", "shoo them away (two taps), but let the dogs sleep:")],
    hint: L("🐈 Beim ersten Mal hüpfen sie nur woanders hin", "🐈 The first time they only jump somewhere else"),
  }),
  password: () => ({
    lines: [L("Passwort vergessen? Hier ist der Notizzettel", "forgot the password? here's the note"), L("nur eines passt zu allen drei Hinweisen:", "only one fits all three hints:")],
    hint: L("🕵️ Raten lohnt sich nicht", "🕵️ Guessing doesn't pay off"),
  }),
  robot: () => ({
    lines: [L("Sicherheitsfrage: Bist du ein Roboter?", "security question: are you a robot?"), L("beweise das Gegenteil:", "prove that you aren't:")],
    hint: L("🤖 Vier Felder pro Runde, zwei Runden", "🤖 Four tiles per round, two rounds"),
  }),
};
export const hackLines = (kind: HackKind) => TEXT[kind]().lines;
export const hackHint = (kind: HackKind) => TEXT[kind]().hint;

/** feed: what is tapped already and waits for its partner. */
let picked: { side: "a" | "f"; i: number } | null = null;
/** Returns the tap to send, or null while the partner is missing. */
export function pickFeed(side: "a" | "f", i: number): number | null {
  if (!picked || picked.side === side) {
    picked = picked?.i === i && picked.side === side ? null : { side, i };
    return null;
  }
  const tap = side === "f" ? feedTap(picked.i, i) : feedTap(i, picked.i);
  picked = null;
  return tap;
}

const WIRES = ["#ff5d8f", "#ffc63b", "#5be3b0", "#7cc8ff", "#c3a6ff"];

export function hackBody(h: HackView, hidden: boolean): string {
  const off = h.result ? "disabled" : "";
  switch (h.kind) {
    case "feed": {
      const n = h.grid.length;
      const y = (i: number) => ((i + 0.5) * 100) / n;
      const wires = h.links!.map((f, a) => (f < 0 ? "" : `<path d="M0 ${y(a)} C40 ${y(a)} 60 ${y(f)} 100 ${y(f)}" stroke="${WIRES[a]}"/>`)).join("");
      const column = (side: "a" | "f", xs: string[]) =>
        `<div class="fcol">${xs
          .map((x, i) => {
            const wire = side === "a" ? (h.links![i] >= 0 ? i : -1) : h.links!.indexOf(i);
            return `<button data-act="feed" data-side="${side}" data-v="${i}" class="${picked?.side === side && picked.i === i ? "on" : ""}" ${wire >= 0 ? `style="background:${WIRES[wire]}" disabled` : off}>${x}</button>`;
          })
          .join("")}</div>`;
      return `<div class="feed">${column("a", h.grid)}<svg class="wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${wires}</svg>${column("f", h.food!)}</div>`;
    }
    case "cats":
      return `<div class="catdesk">${h.grid
        .map((x, i) => (x ? `<button data-act="tap" data-v="${i}" class="${x}" ${off} aria-label="${x === "dog" ? L("schlafender Hund", "sleeping dog") : L("Katze", "cat")}">${x === "cat" ? "🐈" : x === "scared" ? "🙀" : "🐶<i>💤</i>"}</button>` : `<span aria-hidden="true">${"▁▃▂▅▁▂"[i % 6]}▂▃</span>`))
        .join("")}</div>`;
    case "password": {
      const p = h.hints!;
      const hints = [
        p.kind === "animal" ? L("🐾 Es kommt ein Tier drin vor", "🐾 There's an animal in it") : p.kind === "food" ? L("🍴 Man kann es essen", "🍴 You can eat it") : L("🛋️ Es gehört zur Einrichtung", "🛋️ It's part of the furniture"),
        p.high ? L("🔢 Die Zahl ist grösser als 5", "🔢 The number is above 5") : L("🔢 Die Zahl ist kleiner als 5", "🔢 The number is below 5"),
        p.loud ? L("📢 Es hört auf mit !", "📢 It ends with !") : L("🤔 Es hört auf mit ?", "🤔 It ends with ?"),
      ];
      return `<div class="passnotes">${hints.map((x) => `<span>${x}</span>`).join("")}</div><div class="hexgrid k-password">${h.grid.map((x, i) => `<button data-act="tap" data-v="${i}" ${off}>${x}</button>`).join("")}</div>`;
    }
    case "robot": {
      const task = ROBOT_TASKS.find((t) => t.id === h.task)!;
      return `<div class="captcha"><div class="ask">${L("Klicke alles an,", "Click everything")} <b>${L(task.de, task.en)}</b></div><div class="tiles">${h.grid
        .map((x, i) => `<button data-act="tap" data-v="${i}" class="${h.marked!.includes(i) ? "ok" : ""}" ${off}>${x}</button>`)
        .join("")}</div></div>`;
    }
    default:
      return `<div class="seq k-${h.kind} ${hidden ? "secret" : ""}" ${h.hideAt ? `data-hide="${h.hideAt}"` : ""}>${h.sequence.map((code, i) => `<span class="${i < h.progress ? "done" : i === h.progress ? "next" : ""}">${code}</span>`).join("")}</div>
        <div class="hexgrid k-${h.kind}">${h.grid
          .map((code, i) => `<button data-act="tap" data-v="${i}" class="${h.sequence.indexOf(code) > -1 && h.sequence.indexOf(code) < h.progress ? "ok" : ""}" ${off}>${code}</button>`)
          .join("")}</div>`;
  }
}
