/** The hacking minigames on the screen of a caller. The server decides what a tap does (server/src/hacks.ts). */
import { COOKIE_WINDOWS, LOADING, ROBOT_TASKS, pointerAt, feedTap, type HackKind, type HackView } from "@bros/shared";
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
  cookies: () => ({
    lines: [L("Keks-Fenster versperren den Weg", "cookie windows are blocking the way"), L("lehn alles ab. Wirklich alles:", "decline everything. Really everything:")],
    hint: L("🍪 Der schönste Knopf ist immer der falsche", "🍪 The prettiest button is always the wrong one"),
  }),
  cables: () => ({
    lines: [L("Kabelsalat unter dem Schreibtisch gefunden", "found a cable salad under the desk"), L("folg dem Kabel nach oben und zieh den richtigen Stecker:", "follow the cable upwards and pull the right plug:")],
    hint: L("👀 Mit dem Finger folgen ist erlaubt", "👀 You may use your finger"),
  }),
  loading: () => ({
    lines: [L("Ladebalken hängt seit 2009 bei 99 %", "loading bar has been stuck at 99% since 2009"), L("schubs ihn, wenn der Zeiger im grünen Feld ist:", "push it while the pointer is in the green field:")],
    hint: L("👉 Viermal schubsen, es wird jedes Mal schneller", "👉 Four pushes, and it gets faster every time"),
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

/** loading: moves the pointer as long as it is on the screen. */
function movePointer() {
  const pin = document.getElementById("ld-pin");
  if (!pin) return;
  pin.style.left = `${(pointerAt(performance.now(), Number(pin.dataset.way)) / LOADING.end) * 100}%`;
  requestAnimationFrame(movePointer);
}
/** Where the pointer is right now; a hair beside the green field still counts, fingers are slow. */
export function pushAt(h: HackView): number {
  const [start, width, way] = h.sequence.map(Number);
  const at = pointerAt(performance.now(), way);
  return at < start && at >= start - 3 ? start : at > start + width && at <= start + width + 3 ? start + width : at;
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
    case "cookies": {
      const x = COOKIE_WINDOWS.find((y) => y.id === h.task)!;
      const lang = h.grid.includes(x.no.de) ? "de" : "en";
      const left = h.steps - h.progress - (h.result === "win" ? 1 : 0);
      return `<div class="cookies">${Array.from({ length: Math.max(0, left - 1) }, (_, i) => `<i style="transform:translate(${(i + 1) * 9}px,${(i + 1) * 8}px) rotate(${(i % 2 ? -1 : 1) * (i + 1)}deg)"></i>`).reverse().join("")}<div class="cwin"><div class="cbar">🍪 cookie_${h.progress + 1}.exe<span>✕</span></div><p>${x.ask[lang]}</p><div class="cbtns">${h.grid
        .map((t, i) => { const k = t === x.no[lang] ? "cb-no" : t === x.yes[lang][0] ? "cb-big" : "cb-mid"; return `<button data-act="tap" data-v="${i}" class="${k}" ${off}>${t}</button>`; })
        .join("")}</div></div></div>`;
    }
    case "cables": {
      const n = h.grid.length;
      const x = (i: number) => ((i + 0.5) * 100) / n;
      const rows = h.sequence.map((r) => [...r].map(Number));
      const wire = (d: number) => {
        const way = [x(d), x(rows[1][d]), x(rows[0][d]), x(h.links![d])];
        const path = `M${way[0]} 100 ${way.slice(1).map((to, i) => `C${way[i]} ${83 - i * 33.3} ${to} ${83 - i * 33.3} ${to} ${66.7 - i * 33.3}`).join(" ")}`;
        return `<path d="${path}" class="under"/><path d="${path}" stroke="${d % 2 ? "#ff5d8f" : "#5be3b0"}"/>`;
      };
      return `<div class="cables"><div class="crow">${h.grid.map((_, i) => `<button data-act="tap" data-v="${i}" ${off} aria-label="${L("Stecker", "Plug")} ${i + 1}">🔌</button>`).join("")}</div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${h.grid.map((_, d) => wire(d)).join("")}</svg>
        <div class="crow">${h.food!.map((e, d) => `<span class="${String(d) === h.task ? "ask" : ""}">${e}</span>`).join("")}</div></div>`;
    }
    case "loading": {
      const [start, width, way] = h.sequence.map(Number);
      const pct = (v: number) => (v / LOADING.end) * 100;
      requestAnimationFrame(movePointer);
      const share = [99, 99.3, 99.6, 99.9, 100][h.progress] ?? 100;
      return `<div class="loading"><div class="ld-top"><span>GEHEIM_final_v2_NEU.zip</span><b>${String(share).replace(".", L(",", "."))} %</b></div><div class="ld-bar"><i style="width:${share}%"></i></div>
        <div class="ld-track"><i class="ld-zone" style="left:${pct(start)}%; width:${pct(width)}%"></i><i class="ld-pin" id="ld-pin" data-way="${way}"></i></div>
        <button class="btn pink ld-push" data-act="push" ${off}>👉 ${L("SCHUBS!", "PUSH!")}</button><p>${[L("Verbleibende Zeit: 14 Jahre", "Time left: 14 years"), L("Verbleibende Zeit: gleich", "Time left: soon"), L("Verbleibende Zeit: doch nicht", "Time left: maybe not"), L("Verbleibende Zeit: JETZT ABER", "Time left: ANY SECOND NOW")][Math.min(3, h.progress)]}</p></div>`;
    }
    default:
      return `<div class="seq k-${h.kind} ${hidden ? "secret" : ""}" ${h.hideAt ? `data-hide="${h.hideAt}"` : ""}>${h.sequence.map((code, i) => `<span class="${i < h.progress ? "done" : i === h.progress ? "next" : ""}">${code}</span>`).join("")}</div>
        <div class="hexgrid k-${h.kind}">${h.grid
          .map((code, i) => `<button data-act="tap" data-v="${i}" class="${h.sequence.indexOf(code) > -1 && h.sequence.indexOf(code) < h.progress ? "ok" : ""}" ${off}>${code}</button>`)
          .join("")}</div>`;
  }
}
