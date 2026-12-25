/** The break room: pull the paper ball back, let go, hit the bin. Flight and scenes: shared/src/toss.ts. */
import { TOSS, binAt, guardAt, tossScene, tossSign, tossStep, tossThrow, type Flight, type TossScene, type TossView } from "@bros/shared";
import { L, uiLang } from "./i18n";
import { sfx } from "./sound";
import { INK } from "./svg";

export interface TossDeps {
  view(): TossView;
  me(): string;
  /** Who threw last, for the others. */
  name(id: string): string;
  thrown(hit: boolean): void;
  esc(x: unknown): string;
}

const NS = "http://www.w3.org/2000/svg";
const ball = `<circle r="${TOSS.r}" fill="#fffdf4"/><path d="M-8 -3 L-2 -7 L3 -2 L9 -4 M-6 5 L0 1 L5 6 M-2 -7 L0 1 L9 3" fill="none" stroke-width="1.8"/>`;
const bin = (w: number) => {
  const a = w / 2, b = a - 9, h = TOSS.tall;
  return `<path d="M${-a} 0 L${-b} ${h} H${b} L${a} 0Z" fill="#9fb4d8"/><path d="M${-a + 14} 4 L${-b + 9} ${h - 4} M${-a / 3} 4 L${-b / 3} ${h - 4} M${a / 3} 4 L${b / 3} ${h - 4} M${a - 14} 4 L${b - 9} ${h - 4} M${-a + 4} ${h / 3} H${a - 4} M${-b - 3} ${(h * 2) / 3} H${b + 3}" stroke-width="2" opacity=".5"/><ellipse rx="${a}" ry="7" fill="#5f7499"/>`;
};
export const pigeon = `<g><path class="ts-wing" d="M-4 -4 Q-18 -30 -26 -10 Q-16 -2 -4 4Z" fill="#7a839b"/><ellipse rx="19" ry="13" fill="#9aa3b8"/><circle cx="16" cy="-10" r="9" fill="#9aa3b8"/><circle cx="19" cy="-12" r="2.200" fill="${INK}" stroke="none"/><path d="M24 -10 L34 -7 L24 -5Z" fill="#ffc63b"/><path d="M-18 2 L-32 8 L-18 9Z" fill="#7a839b"/></g>`;

/** Everything that stands still for one throw. */
function backdrop(s: TossScene, sign: string, esc: (x: unknown) => string): string {
  const high = TOSS.floor - TOSS.tall - s.y;
  const lines = sign.split("|");
  return `<rect width="${TOSS.w}" height="${TOSS.h}" fill="#ffe3b8" stroke="none"/><path d="M0 ${TOSS.floor} H${TOSS.w} V${TOSS.h} H0Z" fill="#c98b58"/><path d="M0 ${TOSS.floor - 26} H${TOSS.w}" stroke-width="3" opacity=".35"/>
    <g transform="rotate(-1.5 210 60)"><rect x="108" y="20" width="204" height="${22 + lines.length * 19}" fill="#fffdf4" stroke-width="3"/><circle cx="210" cy="26" r="4" fill="#ff5d8f" stroke-width="2"/>${lines.map((x, i) => `<text x="210" y="${50 + i * 19}" text-anchor="middle" font-family="Lilita, system-ui, sans-serif" font-size="${Math.min(15.5, 330 / Math.max(12, x.length))}" fill="${INK}" stroke="none">${esc(x)}</text>`).join("")}</g>
    <path d="M40 ${TOSS.floor} V318 M150 ${TOSS.floor} V318" stroke-width="7"/><rect x="26" y="302" width="138" height="16" rx="4" fill="#a5673f"/><path d="M132 302 V284 H150 V302 M150 288 q9 2 0 10" fill="#fff"/>
    ${s.guard === "lamp" ? `<path d="M${s.gx} 0 V${s.gy - 22}" stroke-width="4"/>` : ""}
    ${high ? `<rect x="${s.x - 40}" y="${TOSS.floor - high}" width="80" height="${high}" rx="4" fill="#8a77cf"/>${Array.from({ length: Math.max(1, Math.floor(high / 44)) }, (_, i, all = Math.max(1, Math.floor(high / 44))) => `<rect x="${s.x - 32}" y="${TOSS.floor - high + 6 + (i * (high - 8)) / all}" width="64" height="${(high - 8) / all - 6}" rx="3" fill="#a896e6" stroke-width="3"/><path d="M${s.x - 9} ${TOSS.floor - high + 6 + ((i + 0.45) * (high - 8)) / all} h18" stroke-width="4"/>`).join("")}` : ""}`;
}

export function mountToss(box: HTMLElement, d: TossDeps, close: () => void) {
  box.innerHTML = `<div class="overlay"><div class="dim" data-act="tossclose"></div><div class="panel modal toss-modal" role="dialog" aria-label="${L("Pausenraum", "Break room")}">
    <div class="row"><h2>🗑️ ${L("Der Pausenraum", "The Break Room")}</h2><span class="ts-score" id="ts-score"></span><button class="btn xs ghost" data-act="tossclose" aria-label="${L("Schliessen", "Close")}"><span class="lbl">${L("Schliessen", "Close")} </span>✕</button></div>
    <div class="ts-box" id="ts-box" tabindex="0" aria-label="${L("Zieh die Papierkugel zurück und lass los", "Pull the paper ball back and let go")}"><svg viewBox="0 0 ${TOSS.w} ${TOSS.h}" xmlns="${NS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g id="ts-back"></g><g id="ts-guard"></g><g id="ts-bin"></g><g id="ts-dots" stroke="none" fill="${INK}"></g><path id="ts-pull" fill="none" stroke="#ff5d8f" stroke-width="5" stroke-dasharray="3 9"/><g id="ts-ball">${ball}</g></svg><span class="ts-wind" id="ts-wind"></span><b class="ts-word" id="ts-word"></b></div>
    <p class="hint" id="ts-hint">${L("Zieh die Papierkugel zurück wie ein Gummiband und lass los.", "Pull the paper ball back like a rubber band and let go.")}</p></div></div>`;
  const $ = <E extends Element = HTMLElement>(id: string) => box.querySelector<E>(`#${id}`)!;
  const area = $("ts-box");
  const svg = area.querySelector("svg")!;
  let scene = tossScene(0, Math.random);
  let flight: Flight | null = null;
  let pull: { x: number; y: number } | null = null;
  // for the arrow keys: angle and strength
  const aim = { a: 52, p: 95 };
  let clock = 0;
  let last = performance.now();
  let owed = 0;
  let raf = 0;
  let wait = 0;
  let seen = d.view().n;
  let touched = false;

  const load = () => {
    if (!area.isConnected) return;
    const v = d.view();
    scene = tossScene(v.streak, Math.random);
    flight = null;
    $("ts-back").innerHTML = backdrop(scene, tossSign(v.streak)[uiLang()], d.esc);
    $("ts-bin").innerHTML = `${scene.swing ? `<g transform="translate(0 ${TOSS.tall - 8})"><path d="M-46 22 V8 Q-46 0 -36 0 H36 Q46 0 46 8 V22Z" fill="#ff8ac6"/><path d="M-9 8 q4 -6 9 0 q5 -6 9 0 q0 6 -9 11 q-9 -5 -9 -11Z" fill="#fff" stroke-width="2"/><circle cx="-34" cy="24" r="6" fill="${INK}"/><circle cx="34" cy="24" r="6" fill="${INK}"/></g><g transform="translate(0 -14)">${bin(scene.w)}</g>` : bin(scene.w)}`;
    $("ts-guard").innerHTML = scene.guard === "lamp" ? `<path d="M-26 14 Q-26 -22 0 -24 Q26 -22 26 14Z" fill="#ff5d8f"/><ellipse cy="14" rx="26" ry="6" fill="#ffe27a"/>` : scene.guard === "pigeon" ? pigeon : "";
    const wind = $("ts-wind");
    wind.hidden = !scene.wind;
    wind.innerHTML = scene.wind ? `🌀 ${L("Ventilator", "Fan")} <b>${scene.wind > 0 ? "→" : "←"}</b> ${Math.max(1, Math.round(Math.abs(scene.wind) / 50))}` : "";
    draw();
  };
  const at = (id: string, x: number, y: number, turn = 0) => $<SVGGElement>(id).setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})${turn ? ` rotate(${turn.toFixed(0)})` : ""}`);
  const draw = () => {
    // the vacuum cleaner carries the bin a little higher, the opening stays where the rules say
    at("ts-bin", binAt(scene, clock), scene.y + (scene.swing ? 14 : 0));
    if (scene.guard) { const g = guardAt(scene, clock); at("ts-guard", g.x, g.y); }
    if (flight) at("ts-ball", flight.x, flight.y, flight.x * 1.7);
    else at("ts-ball", TOSS.x - (pull?.x ?? 0) * 0.42, TOSS.y - (pull?.y ?? 0) * 0.42);
    $<SVGPathElement>("ts-pull").setAttribute("d", pull && !flight ? `M${TOSS.x} ${TOSS.y} L${TOSS.x - pull.x * 0.42} ${TOSS.y - pull.y * 0.42}` : "");
    let dots = "";
    if (pull && !flight) {
      // only the beginning of the way: the rest is feeling
      const f = tossThrow(pull.x, pull.y, clock);
      for (let i = 1; i <= 44; i++) { tossStep(f, { ...scene, guard: "", x: 9999 }); if (i % 8 === 0) dots += `<circle cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" r="${(5 - i / 14).toFixed(1)}"/>`; }
    }
    $("ts-dots").innerHTML = dots;
  };
  const word = (text: string, good: boolean) => {
    const el = $("ts-word");
    el.textContent = text;
    el.className = `ts-word ${good ? "good" : "bad"}`;
    void el.offsetWidth;
    el.classList.add("show");
  };
  const pickOne = (x: string[]) => x[Math.floor(Math.random() * x.length)];
  const landed = (hit: boolean, touchedSomething: boolean) => {
    (hit ? sfx.cash : sfx.down)();
    word(hit ? (touchedSomething ? pickOne([L("Mit Absicht!", "On purpose!"), L("Über Bande!", "Off the wall!"), L("Physik!", "Physics!")]) : pickOne([L("Drin!", "In!"), L("Sauber!", "Clean!"), L("Plopp!", "Plop!"), L("Recycelt!", "Recycled!")])) : pickOne([L("Knapp!", "Close!"), L("Der Boden dankt.", "The floor says thanks."), L("Das war Kunst.", "That was art."), L("Paul räumt das weg.", "Paul will clean that up.")]), hit);
    d.thrown(hit);
    wait = window.setTimeout(load, hit ? 750 : 950);
  };
  /** Something else has taken over the overlay: the room closes without touching it. */
  const gone = () => {
    if (area.isConnected) return false;
    cancelAnimationFrame(raf);
    clearTimeout(wait);
    close();
    return true;
  };
  const frame = (now: number) => {
    if (gone()) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    owed += dt;
    while (owed >= TOSS.step) {
      owed -= TOSS.step;
      clock += TOSS.step;
      if (flight && !flight.end) {
        tossStep(flight, scene);
        if (flight.end) landed(flight.end === "hit", flight.touched);
      }
    }
    if (flight?.end === "hit") flight.y = Math.min(flight.y + dt * 260, scene.y + TOSS.tall - 14);
    draw();
  };

  const point = (e: PointerEvent) => { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * TOSS.w, y: ((e.clientY - r.top) / r.height) * TOSS.h }; };
  let from: { x: number; y: number } | null = null;
  const throwIt = () => {
    if (!pull || flight || Math.hypot(pull.x, pull.y) < 22) { pull = null; return; }
    flight = tossThrow(pull.x, pull.y, clock);
    pull = null;
    touched = true;
    sfx.tap();
  };
  area.addEventListener("pointerdown", (e) => { if (flight) return; from = point(e); pull = { x: 0, y: 0 }; try { area.setPointerCapture(e.pointerId); } catch { /* a finger that is gone already */ } e.preventDefault(); });
  area.addEventListener("pointermove", (e) => {
    if (!from || flight) return;
    const p = point(e);
    const x = from.x - p.x, y = from.y - p.y, len = Math.hypot(x, y) || 1, k = Math.min(TOSS.pull, len) / len;
    pull = { x: x * k, y: y * k };
  });
  area.addEventListener("pointerup", () => { from = null; throwIt(); });
  area.addEventListener("pointercancel", () => { from = null; pull = null; });
  area.addEventListener("keydown", (e) => {
    const step: Record<string, () => void> = { ArrowUp: () => (aim.a = Math.min(85, aim.a + 2)), ArrowDown: () => (aim.a = Math.max(5, aim.a - 2)), ArrowRight: () => (aim.p = Math.min(TOSS.pull, aim.p + 3)), ArrowLeft: () => (aim.p = Math.max(25, aim.p - 3)) };
    if (step[e.key] && !flight) { step[e.key](); pull = { x: Math.cos((aim.a * Math.PI) / 180) * aim.p, y: -Math.sin((aim.a * Math.PI) / 180) * aim.p }; e.preventDefault(); }
    else if ((e.key === " " || e.key === "Enter") && pull) { throwIt(); e.preventDefault(); }
  });

  const score = () => {
    const v = d.view();
    $("ts-score").innerHTML = `${L("Serie", "Streak")} <b>${v.streak}</b> · ${L("Rekord", "Record")} <b>${v.best}</b>`;
  };
  load();
  score();
  raf = requestAnimationFrame(frame);
  if (matchMedia("(pointer: fine)").matches) area.focus({ preventScroll: true });
  return {
    /** The others throw, too. */
    update() {
      if (gone()) return;
      const v = d.view();
      score();
      if (v.n === seen) return;
      seen = v.n;
      if (touched) $("ts-hint").textContent = "";
      if (v.by !== d.me()) {
        $("ts-hint").textContent = v.hit ? `✅ ${d.name(v.by)} ${L("trifft!", "hits!")}` : `💥 ${d.name(v.by)} ${L("wirft daneben. Alles von vorn!", "misses. Back to the start!")}`;
        // the next throw is a new one for everybody
        if (!flight && !pull) load();
      }
    },
    close() { if (gone()) return; cancelAnimationFrame(raf); clearTimeout(wait); box.innerHTML = ""; close(); },
  };
}
