/** "Gudrun's flying lesson": a canvas, one pigeon, and usually two people who each have a wing. Rules: shared/src/flight.ts. */
import {
  FLIGHT, LAUNDRY, ZONES, airTime, ballX, fanAt, flap, flyTo, gapOf, metres, newBird, pack, pawOut, rowAt, verdictAt, zoneAt,
  type Beat, type Bird, type ClientMsg, type FlightBeat, type FlightView, type RoomState, type Row, type Wing,
} from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { sfx } from "./sound";
import { hush, speak } from "./voice";

export interface FlightDeps {
  stage: HTMLElement;
  state(): RoomState;
  me(): string;
  now(): number;
  send(msg: ClientMsg): void;
  esc(x: unknown): string;
  chatPanel(height: number): string;
  soundButton(): string;
  updateChat(): void;
  tickTimers(): void;
  /** My own record in metres, and what I get for this flight. */
  record(): number;
  reward(metres: number, letters: number): string;
}
const INK = "#1b1430";
/** The colours of the sky: metres, top, bottom. */
const SKY: [number, string, string][] = [[0, "#8fd8e6", "#ffe7c2"], [85, "#8fd8e6", "#ffe7c2"], [130, "#ff9f8a", "#ffdba0"], [195, "#ff9f8a", "#ffdba0"], [240, "#6fb1ff", "#dff2ff"], [330, "#5a93f0", "#cfe6ff"], [390, "#14102b", "#43327a"]];
const mix = (a: string, b: string, t: number) => {
  const p = (x: string, i: number) => parseInt(x.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)).join()})`;
};
const skyAt = (m: number): [string, string] => {
  const i = Math.max(1, SKY.findIndex((x) => x[0] > m) < 0 ? SKY.length - 1 : SKY.findIndex((x) => x[0] > m));
  const [a, b] = [SKY[i - 1], SKY[i]];
  const t = Math.max(0, Math.min(1, (m - a[0]) / (b[0] - a[0])));
  return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
};

const looks = (id: string) => pack("de").persona(id)?.avatar ?? id;

/** Where the server says she is; main.ts passes it on. */
let onBeat: ((b: FlightBeat) => void) | null = null;
export const flightBeat = (b: FlightBeat) => onBeat?.(b);

export function mountFlight(d: FlightDeps) {
  const { esc } = d;
  d.stage.innerHTML = `<section class="screen swap flight-game">
    <div class="panel sw-top" id="fl-top"></div>
    <div class="panel sw-left" id="fl-left"></div>
    <div class="panel fl-mid"><div class="fl-sky"><canvas id="fl-sky"></canvas><div class="fl-hud" id="fl-hud"></div><div class="fl-say" id="fl-say" hidden></div></div>
      <div class="fl-wings" id="fl-wings"></div><div class="fl-over" id="fl-over"></div></div>
    <div class="sw-right"><div class="panel sw-scores" id="fl-crew"></div>${d.chatPanel(230)}</div>
  </section>`;
  const root = d.stage.querySelector<HTMLElement>(".flight-game")!;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const v = () => d.state().flight!;
  const player = (id: string) => d.state().players.find((p) => p.id === id);
  const isHost = () => d.state().hostId === d.me();
  const has = (w: Wing) => !!v()?.wings[w].includes(d.me());
  const both = () => has("left") && has("right");
  const canvas = $<HTMLCanvasElement>("#fl-sky");
  const g = canvas.getContext("2d")!;

  /* ---------------- where she is ---------------- */

  /** What I show, what the server last said, and my beats that aren't in there yet. */
  let live: Bird = newBird();
  let off = { x: 0, y: 0 };
  let mine: (Beat & { n: number })[] = [];
  let sent: [number, number] = [0, 0];
  let seen = { letters: 0, clocks: 0, bumps: 0, zone: 0, fan: -1, line: -1 };
  let camera = 0;
  const time = () => (d.now() - v().startAt) / 1000;

  onBeat = (b) => {
    if (!root.isConnected || !v() || v().stage === "end") return;
    const [l, r] = b.n[d.me()] ?? [0, 0];
    sent = [Math.max(sent[0], l), Math.max(sent[1], r)];
    mine = mine.filter((x) => x.n > (x.wing === "left" ? l : r) && x.t > b.bird.t - 1);
    const before = { x: live.x + off.x, y: live.y + off.y };
    live = { ...b.bird, taken: [...b.bird.taken] };
    flyTo(live, v().seed, Math.max(live.t, time()), [...b.soon.filter((x) => x.id !== d.me()), ...mine]);
    // what I got wrong disappears within a moment, not at once
    off = { x: before.x - live.x, y: before.y - live.y };
    if (Math.hypot(off.x, off.y) > 40) off = { x: 0, y: 0 };
    // sounds only for what has really happened
    if (b.bird.letters > seen.letters) sfx.letter();
    if (b.bird.clocks > seen.clocks) sfx.badge();
    if (b.bird.bumps > seen.bumps) sfx.bonk();
    if (b.bird.line !== seen.line && b.bird.line >= 0) sfx.poke();
    seen = { ...seen, letters: b.bird.letters, clocks: b.bird.clocks, bumps: b.bird.bumps, line: b.bird.line };
  };
  function beat(w: Wing) {
    if (v()?.stage !== "fly" || !has(w) || time() < 0) return;
    if (!flap(live, w)) return;
    const i = w === "left" ? 0 : 1;
    const x = { wing: w, t: live.t, n: ++sent[i] };
    mine.push(x);
    sfx.flap();
    d.send({ t: "fly", do: "flap", wing: w, n: x.n, at: x.t });
    const button = $(`#fl-wings [data-wing=${w}]`);
    button?.classList.remove("hit");
    void button?.offsetWidth;
    button?.classList.add("hit");
  }

  /* ---------------- input ---------------- */

  $(".fl-sky").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    beat(both() ? (e.clientX < r.left + r.width / 2 ? "left" : "right") : has("left") ? "left" : "right");
  });
  root.addEventListener("pointerdown", (e) => {
    const w = (e.target as HTMLElement).closest<HTMLElement>("[data-wing]")?.dataset.wing;
    if (w === "left" || w === "right") {
      e.preventDefault();
      beat(w);
    }
  });
  const keys = (e: KeyboardEvent) => {
    if (!root.isConnected) return document.removeEventListener("keydown", keys);
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("input, textarea")) return;
    const w = e.key === "ArrowLeft" || e.key.toLowerCase() === "a" ? "left" : e.key === "ArrowRight" || e.key.toLowerCase() === "d" ? "right" : "";
    if (w) beat(both() ? w : has("left") ? "left" : "right");
    else if ((e.key === " " || e.key === "ArrowUp") && !both()) beat(has("left") ? "left" : "right");
    else return;
    e.preventDefault();
  };
  document.addEventListener("keydown", keys);
  root.addEventListener("click", (e) => {
    const what = (e.target as HTMLElement).closest<HTMLElement>("[data-fl]")?.dataset.fl;
    if (what === "stop") {
      if (confirm(L("Den Flug für alle beenden?", "End the flight for everyone?"))) d.send({ t: "fly", do: "stop" });
    } else if (what === "again" || what === "lobby") d.send({ t: "fly", do: what });
  });

  /* ---------------- drawing ---------------- */

  const pictures = new Map<string, HTMLImageElement>();
  /** One of our drawings as an image for the canvas. */
  function picture(key: string, svg: () => string) {
    let img = pictures.get(key);
    if (!img) {
      img = new Image();
      img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg())}`;
      pictures.set(key, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  }
  const emojis = new Map<string, HTMLCanvasElement>();
  function emoji(x: string, cx: number, cy: number, size: number, turn = 0) {
    let c = emojis.get(x);
    if (!c) {
      c = document.createElement("canvas");
      c.width = c.height = 96;
      const h = c.getContext("2d")!;
      h.font = "72px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
      h.textAlign = "center";
      h.textBaseline = "middle";
      h.fillText(x, 48, 54);
      emojis.set(x, c);
    }
    g.save();
    g.translate(cx, cy);
    if (turn) g.rotate(turn);
    g.drawImage(c, -size * 0.67, -size * 0.67, size * 1.34, size * 1.34);
    g.restore();
  }
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string, line = 2.5) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
    if (line) {
      g.lineWidth = line;
      g.strokeStyle = INK;
      g.stroke();
    }
  };
  const disc = (x: number, y: number, r: number, fill: string, line = 2.5) => {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fillStyle = fill;
    g.fill();
    if (line) {
      g.lineWidth = line;
      g.strokeStyle = INK;
      g.stroke();
    }
  };

  let W = 0;
  let H = 0;
  let k = 1;
  let x0 = 0;
  const X = (x: number) => x0 + x * k;
  const Y = (y: number) => H - (y - camera) * k;

  function backdrop(m: number, t: number) {
    const [top, bottom] = skyAt(m);
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, top);
    sky.addColorStop(1, bottom);
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    if (m > 330) {
      g.fillStyle = "#fff";
      g.globalAlpha = Math.min(1, (m - 330) / 60);
      for (let i = 0; i < 46; i++) g.fillRect((i * 97.3) % W, (i * 61.7 + camera * 0.6) % H, i % 5 ? 1.6 : 2.8, i % 5 ? 1.6 : 2.8);
      disc(W * 0.8, H * 0.2, 34, "#fff3c4", 3);
      disc(W * 0.8 - 11, H * 0.2 - 7, 6, "#e6d79a", 0);
      disc(W * 0.8 + 11, H * 0.2 + 9, 8, "#e6d79a", 0);
      g.globalAlpha = 1;
    } else {
      // clouds that move more slowly than the building
      g.fillStyle = "rgba(255,255,255,.55)";
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 0.37 + t * 0.006 * (1 + (i % 3))) % 1.3) * W - W * 0.15;
        const cy = (((i * 173 + camera * k * 0.35) % (H + 120)) + H + 120) % (H + 120) - 60;
        for (const [dx, r] of [[-26, 15], [0, 23], [27, 16]] as const) {
          g.beginPath();
          g.arc(cx + dx, cy, r, 0, 7);
          g.fill();
        }
      }
    }
    // the tower block, as high as it is
    const roof = ZONES[1].from * FLIGHT.metre;
    if (camera < roof) {
      const y = Math.max(-4, Y(roof));
      g.fillStyle = "#f3cfa4";
      g.fillRect(X(-7), y, 114 * k, H - y);
      g.fillStyle = "rgba(160, 95, 55, .2)";
      const brick = 11.5;
      for (let i = Math.floor(camera / brick); i * brick < Math.min(roof, camera + H / k); i++) for (let j = 0; j < 4; j++) g.fillRect(X(((j * 27 + (i % 2) * 13) % 104) - 1), Y(i * brick + 7), 9 * k, 3.4 * k);
      g.fillStyle = "#c98a5a";
      for (const x of [-7, 101]) g.fillRect(X(x), y, 6 * k, H - y);
      g.strokeStyle = INK;
      g.lineWidth = 3;
      for (const x of [-7, -1, 101, 107]) {
        g.beginPath();
        g.moveTo(X(x), y);
        g.lineTo(X(x), H);
        g.stroke();
      }
      if (Y(roof) > -20) box(X(-10), Y(roof) - 9, 120 * k, 14, 3, "#c2352b", 3);
    } else {
      // up here two ropes show how far she can go
      g.setLineDash([9, 9]);
      g.lineWidth = 3;
      g.strokeStyle = m > 330 ? "rgba(255,255,255,.4)" : "rgba(27,20,48,.35)";
      for (const x of [0, 100]) {
        g.beginPath();
        g.moveTo(X(x), 0);
        g.lineTo(X(x), H);
        g.stroke();
      }
      g.setLineDash([]);
    }
    if (camera < 4) {
      box(-6, Y(0), W + 12, H, 0, "#8a8a96", 3);
      g.fillStyle = "#fff";
      for (let i = 0; i < 8; i++) g.fillRect((i * W) / 7 - 14, Y(0) + 13, 30, 5);
    }
  }
  /** A window (or, up here, a little balloon) with somebody in it. */
  function fan(row: Row) {
    const who = fanAt(v().seed, row.i);
    if (!who) return;
    const cx = X(row.side < 0 ? 74 : 26);
    const cy = Y(row.y + 23);
    const s = 21 * k;
    const face = picture(who.id, () => (who.id === "bruno" ? art.boss(120) : art.caller(looks(who.id), 120)));
    g.save();
    if (metres(row.y) < ZONES[1].from) {
      box(cx - s / 2 - 5, cy - s / 2 - 5, s + 10, s + 10, 5, "#fff4dc", 3);
      box(cx - s / 2, cy - s / 2, s, s, 2, "#7fb9dd", 2.5);
    } else {
      disc(cx, cy, s * 0.62, metres(row.y) < ZONES[3].from ? "#ffd3e0" : "#c9d6ff", 3);
    }
    if (face) g.drawImage(face, cx - s * 0.46, cy - s * 0.44, s * 0.92, s * 0.92);
    g.restore();
  }
  function cat(x: number, y: number, side: number, m: number) {
    disc(x, y - 5 * k, 5.4 * k, "#ffb04d");
    for (const a of [-1, 1]) {
      g.beginPath();
      g.moveTo(x + a * 5 * k, y - 7 * k);
      g.lineTo(x + a * 4.6 * k, y - 13 * k);
      g.lineTo(x + a * 1.2 * k, y - 9.8 * k);
      g.closePath();
      g.fillStyle = "#ffb04d";
      g.fill();
      g.stroke();
      disc(x + a * 2 * k - side * k * 0.6, y - 5.6 * k, 0.9 * k, INK, 0);
    }
    g.beginPath();
    g.arc(x - side * k * 0.6, y - 4 * k, 1.5 * k, 0.2, 2.9);
    g.stroke();
    // up in space even a cat needs a helmet
    if (m >= ZONES[3].from) {
      g.beginPath();
      g.arc(x, y - 6.4 * k, 8.4 * k, 0, 7);
      g.fillStyle = "rgba(190, 225, 255, .3)";
      g.fill();
      g.stroke();
    }
  }
  function storey(row: Row, t: number) {
    const m = metres(row.y);
    const zone = zoneAt(m).id;
    const y = Y(row.y);
    const wall = row.side < 0 ? X(0) : X(100);
    g.strokeStyle = INK;
    if (row.kind === "ledge" || row.kind === "paw") {
      const w = (row.kind === "ledge" ? row.reach : 13) * k;
      const left = row.side < 0 ? wall : wall - w;
      if (zone === "house") {
        if (row.kind === "ledge") {
          g.lineWidth = 2.5;
          for (let i = 0; i <= 5; i++) {
            const px = left + 6 + ((w - 12) * i) / 5;
            g.beginPath();
            g.moveTo(px, y);
            g.lineTo(px, y - 10 * k);
            g.stroke();
          }
          box(left + 3, y - 11.4 * k, w - 6, 2.2 * k, 3, "#ff5d8f");
          emoji(["🪴", "🌵", "🌷", "🍅"][row.i % 4], left + w * (row.side < 0 ? 0.24 : 0.76), y - 7 * k, 8 * k);
        }
        box(left - 3, y - 2.5 * k, w + 6, 5 * k, 4, "#fff4dc", 3);
      } else if (zone === "roof") {
        box(left - 3, y - 2.5 * k, w + 6, 5 * k, 2, "#e8553f", 3);
        g.lineWidth = 2;
        for (let px = left + 4; px < left + w - 6; px += 11) {
          g.beginPath();
          g.moveTo(px, y + 2 * k);
          g.lineTo(px + 6, y - 2 * k);
          g.lineTo(px + 11, y + 2 * k);
          g.stroke();
        }
        if (row.kind === "ledge") emoji("📡", left + w * (row.side < 0 ? 0.2 : 0.8), y - 8 * k, 10 * k);
      } else if (zone === "sky") {
        const n = Math.max(2, Math.round(w / (9 * k)));
        for (const pass of [0, 1]) for (let i = 0; i <= n; i++) disc(left + (w * i) / n, y - (i % 2) * 1.6 * k, (4.6 + (i % 3) * 0.9) * k, "#fff", pass ? 0 : 5);
      } else {
        box(left - 4, y - 2.5 * k, w + 8, 5.4 * k, 9, "#b9b3cf", 3);
        for (let i = 0; i < 4; i++) disc(left + w * (0.16 + i * 0.23), y + (i % 2 ? 0.6 : -0.6) * k, (0.8 + (i % 2) * 0.5) * k, "#8f88ad", 0);
      }
    }
    if (row.kind === "paw") {
      const out = pawOut(row, t);
      const phase = ((t + row.beat) % 2.4) / 0.8;
      const reach = (out ? 14 + (row.reach - 14) * Math.min(1, Math.sin(Math.min(1, phase) * Math.PI) * 1.7) : 14) * k;
      const tip = wall - row.side * reach;
      cat(wall - row.side * 7 * k, y - 2.5 * k, row.side, m);
      if (out) {
        g.lineCap = "round";
        for (const [width, colour] of [[4.8 * k + 5, INK], [4.8 * k, "#ffb04d"]] as const) {
          g.beginPath();
          g.moveTo(wall - row.side * 11 * k, y - 6 * k);
          g.lineTo(tip, y - 9 * k);
          g.lineWidth = width;
          g.strokeStyle = colour;
          g.stroke();
        }
        disc(tip, y - 9 * k, 3.6 * k, "#fff");
      } else if ((t + row.beat) % 2.4 > 1.9) emoji("❗", wall - row.side * 7 * k, y - 21 * k, 7 * k); // she is about to do it
    }
    if (row.kind === "line") {
      const [g0, g1] = gapOf(row);
      g.lineWidth = 3;
      g.strokeStyle = zone === "space" ? "#fff" : INK;
      for (const [a, b] of [[0, g0], [g1, 100]] as const) {
        if (b - a < 3) continue;
        g.beginPath();
        g.moveTo(X(a), y);
        g.quadraticCurveTo(X((a + b) / 2), y + 3 * k, X(b), y);
        g.stroke();
        for (let x = a + 7; x < b - 3; x += 13) emoji(LAUNDRY[(row.i + Math.floor(x / 13)) % LAUNDRY.length], X(x), y + 6 * k, 9 * k, Math.sin(t * 2 + x) * 0.12);
      }
      g.strokeStyle = INK;
      for (const x of [g0, g1]) if (x > 0 && x < 100) disc(X(x), y, 1.5 * k, "#ffc63b");
    }
    if (row.kind === "wind") {
      const from = wall - row.side * 6 * k;
      g.lineCap = "round";
      g.lineWidth = 3;
      g.strokeStyle = "rgba(255,255,255,.75)";
      for (let i = 0; i < 6; i++) {
        const p = (t * 0.9 + i * 0.29) % 1;
        const px = from - row.side * p * 86 * k;
        g.beginPath();
        g.moveTo(px, y + (i - 2.5) * 4.6 * k);
        g.lineTo(px - row.side * 11 * k, y + (i - 2.5) * 4.6 * k);
        g.stroke();
      }
      disc(from, y, 11 * k, "#cfd5e6", 3);
      g.save();
      g.translate(from, y);
      g.rotate(t * 14);
      for (let i = 0; i < 3; i++) {
        g.rotate((Math.PI * 2) / 3);
        box(-2.2 * k, -9.4 * k, 4.4 * k, 9 * k, 6, "#7a86a8", 2);
      }
      g.restore();
      disc(from, y, 2.4 * k, "#ffc63b");
    }
    if (row.kind === "ball") {
      const cx = X(ballX(row, t));
      if (zone === "house") {
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(cx, y + 7 * k);
        g.quadraticCurveTo(cx + 3 * k, y + 12 * k, cx - 1 * k, y + 17 * k);
        g.stroke();
        disc(cx, y, 7.4 * k, ["#ff5d8f", "#ffc63b", "#7cc8ff"][row.i % 3], 3);
        disc(cx - 2.6 * k, y - 2.8 * k, 1.5 * k, "rgba(255,255,255,.8)", 0);
      } else emoji(zone === "roof" ? "🪁" : zone === "sky" ? "🛩️" : "🛸", cx, y, 17 * k, Math.sin(t * 2 + row.beat) * 0.15);
    }
    if (!live.taken.includes(row.i)) {
      const [lx, ly] = [X(row.letter.x), Y(row.letter.y + Math.sin(t * 3 + row.i) * 1.2)];
      box(lx - 5 * k, ly - 3.5 * k, 10 * k, 7 * k, 3, "#fffaf0", 2.5);
      g.beginPath();
      g.moveTo(lx - 5 * k, ly - 3 * k);
      g.lineTo(lx, ly + 0.8 * k);
      g.lineTo(lx + 5 * k, ly - 3 * k);
      g.stroke();
      disc(lx, ly + 0.8 * k, 1.1 * k, "#ff5d8f", 0);
    }
    if (row.clock && !live.taken.includes(-row.i)) emoji("⏰", X(row.clock.x), Y(row.clock.y + Math.sin(t * 4) * 1.2), 10 * k, Math.sin(t * 9) * 0.12);
  }

  function pigeon(t: number) {
    const x = X(live.x + off.x);
    const y = Y(live.y + off.y);
    const hurt = t - live.hurt < 0.6;
    const colour = (w: Wing) => player(v().wings[w][0])?.color || "#9aa3b8";
    g.save();
    g.translate(x, y);
    g.scale(k * 1.12, k * 1.12);
    g.rotate(Math.max(-0.5, Math.min(0.5, live.vx * 0.011)) + (hurt ? Math.sin(t * 40) * 0.12 : 0));
    g.lineJoin = "round";
    g.lineCap = "round";
    const line = (w: number) => {
      g.lineWidth = w;
      g.strokeStyle = INK;
      g.stroke();
    };
    // the tail
    g.beginPath();
    g.moveTo(-2.4, 3);
    g.lineTo(-3.6, 9.4);
    g.lineTo(0, 8.2);
    g.lineTo(3.6, 9.4);
    g.lineTo(2.4, 3);
    g.fillStyle = "#7a839b";
    g.fill();
    line(0.7);
    for (const side of [-1, 1] as const) {
      const since = t - (side < 0 ? live.left : live.right);
      // up quickly, then down with a lot of feeling
      const a = since < 0.07 ? -0.35 - since * 12 : since < 0.3 ? -1.19 + (since - 0.07) * 8 : 0.62;
      g.save();
      g.translate(side * 3.6, -0.6);
      g.scale(side, 1);
      g.rotate(a);
      g.beginPath();
      g.moveTo(-1, -1.4);
      g.quadraticCurveTo(6, -4.6, 12.4, -1);
      g.lineTo(10.4, 0.8);
      g.lineTo(9.4, 3);
      g.lineTo(7, 2.6);
      g.lineTo(5.6, 4.4);
      g.lineTo(3.4, 3.2);
      g.lineTo(0, 3.6);
      g.closePath();
      g.fillStyle = colour(side < 0 ? "left" : "right");
      g.fill();
      line(0.75);
      g.beginPath();
      g.moveTo(2.4, 0.9);
      g.lineTo(8.4, 0.2);
      line(0.5);
      g.restore();
    }
    // body, head, headset
    g.beginPath();
    g.ellipse(0, 1, 5.2, 5.6, 0, 0, 7);
    g.fillStyle = "#9aa3b8";
    g.fill();
    line(0.75);
    g.beginPath();
    g.ellipse(0, 2.4, 3.2, 3.6, 0, 0, 7);
    g.fillStyle = "#cdd3e2";
    g.fill();
    for (const f of [-1.7, 1.7]) {
      g.beginPath();
      g.moveTo(f, 6.4);
      g.lineTo(f, 8);
      g.lineWidth = 0.9;
      g.strokeStyle = "#ff5d8f";
      g.stroke();
    }
    g.beginPath();
    g.arc(0, -5, 3.9, 0, 7);
    g.fillStyle = "#8d97b0";
    g.fill();
    line(0.75);
    g.beginPath();
    g.arc(0, -5, 4.5, Math.PI * 1.04, Math.PI * 1.96);
    line(0.9);
    disc(-4.2, -4.8, 1.2, "#ffc63b", 0.5);
    disc(4.2, -4.8, 1.2, "#ffc63b", 0.5);
    for (const e of [-1.5, 1.5]) {
      if (hurt) {
        g.beginPath();
        g.moveTo(e - 0.8, -6.3);
        g.lineTo(e + 0.8, -4.7);
        g.moveTo(e + 0.8, -6.3);
        g.lineTo(e - 0.8, -4.7);
        line(0.5);
      } else {
        disc(e, -5.6, 1.25, "#fff", 0.35);
        disc(e + Math.max(-0.4, Math.min(0.4, live.vx * 0.01)), -5.6 - Math.max(-0.4, Math.min(0.4, live.vy * 0.01)), 0.6, INK, 0);
      }
    }
    g.beginPath();
    g.moveTo(-1.3, -4);
    g.lineTo(0, live.vy < -30 ? -1.4 : -2.2);
    g.lineTo(1.3, -4);
    g.closePath();
    g.fillStyle = "#ffc63b";
    g.fill();
    line(0.5);
    if (live.hat >= 0) emoji(LAUNDRY[live.hat], 0, -10.2, 6.4, -0.12);
    if (hurt) for (let i = 0; i < 3; i++) emoji("⭐", Math.cos(t * 9 + i * 2.1) * 7, -9 + Math.sin(t * 9 + i * 2.1) * 2, 2.6);
    g.restore();
  }

  let lastFrame = 0;
  let sharp = 2;
  let slow = 0;
  let hud = "";
  function frame(at: number) {
    if (!root.isConnected) return;
    requestAnimationFrame(frame);
    const x = v();
    if (!x) return;
    const w = canvas.parentElement!.clientWidth;
    const h = canvas.parentElement!.clientHeight;
    const dpr = Math.min(sharp, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    } else if (x.stage === "end" && at - lastFrame < 250) return; // nothing moves any more
    const dt = Math.min(0.1, (at - lastFrame) / 1000);
    lastFrame = at;
    // a slow phone gets a coarser picture instead of a jerky one
    slow = Math.max(0, slow + (dt > 0.021 ? 1 : -1));
    if (slow > 30 && sharp > 1) {
      sharp -= 0.5;
      slow = 0;
    }
    if (!w || !h) return;
    W = w;
    H = h;
    k = Math.min(w / (w > 520 ? 122 : 104), h / 128);
    x0 = (w - 100 * k) / 2;
    if (x.stage === "fly") flyTo(live, x.seed, Math.min(time(), airTime(live)), mine.filter((b) => b.t > live.t));
    const ease = Math.exp(-dt * 9);
    off = { x: off.x * ease, y: off.y * ease };
    const goal = Math.max(-7, live.y + off.y - (h / k) * 0.4);
    camera += (goal - camera) * (1 - Math.exp(-dt * 6));
    if (Math.abs(goal - camera) > 150) camera = goal;
    const t = x.stage === "ready" ? at / 1000 : live.t;
    const m = metres(live.y);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    backdrop(metres(camera + (h / k) * 0.4), at / 1000);
    const first = Math.max(0, Math.floor((camera - FLIGHT.first) / FLIGHT.storey) - 1);
    const rows = Array.from({ length: Math.ceil(h / k / FLIGHT.storey) + 3 }, (_, i) => rowAt(x.seed, first + i));
    for (const row of rows) fan(row);
    // how high I have ever been
    const record = d.record();
    if (record > 5) {
      const y = Y(record * FLIGHT.metre + FLIGHT.size);
      if (y > -20 && y < h + 20) {
        g.setLineDash([12, 8]);
        g.strokeStyle = "#ffc63b";
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(X(0), y);
        g.lineTo(X(100), y);
        g.stroke();
        g.setLineDash([]);
        emoji("🏆", X(6), y - 12, 18);
      }
    }
    for (const row of rows) storey(row, t);
    pigeon(t);
    // what she sees on the way
    if (x.stage === "fly") {
      const zone = ZONES.indexOf(zoneAt(m));
      if (zone !== rung) {
        rung = zone;
        ladder();
      }
      if (zone > seen.zone) {
        seen.zone = zone;
        say(`<b>${ZONES[zone].emoji} ${esc(ZONES[zone].name[uiLang()])}!</b>`, 2600);
        sfx.jingle();
      }
      const i = Math.floor((live.y - FLIGHT.first - 14) / FLIGHT.storey);
      const who = i > seen.fan ? fanAt(x.seed, i) : undefined;
      if (who && live.y < FLIGHT.first + i * FLIGHT.storey + 40) {
        seen.fan = i;
        const line = who.say[d.state().lang];
        say(`${who.id === "bruno" ? art.boss(44) : art.caller(looks(who.id), 44)}<span>${qu(esc(line))}</span>`, 3400);
        speak(who.id, line, d.state().lang);
      }
    }
    const text = `<b>${m} m</b><span>✉️ ${live.letters}</span><span class="${airTime(live) - live.t < 10 && x.stage === "fly" ? "hurry" : ""}">⏳ ${Math.max(0, Math.ceil(airTime(live) - live.t))}</span>`;
    if (text !== hud) $("#fl-hud").innerHTML = hud = text;
  }
  let quiet = 0;
  function say(html: string, ms: number) {
    const el = $("#fl-say");
    el.innerHTML = html;
    el.hidden = false;
    clearTimeout(quiet);
    quiet = window.setTimeout(() => (el.hidden = true), ms);
  }

  /* ---------------- around it ---------------- */

  const names = (x: FlightView, w: Wing) => x.wings[w].map((id) => (id === d.me() ? L("du", "you") : player(id)?.name ?? "?")).join(" + ") || "–";
  const wingName = (w: Wing) => (w === "left" ? L("Linker Flügel", "Left wing") : L("Rechter Flügel", "Right wing"));
  let overKey = "";
  function over(x: FlightView): string {
    if (x.stage === "ready") {
      const w = both() ? "" : has("left") ? "left" : "right";
      return `<div class="fl-card"><h1>${w ? (w === "left" ? "↖️ " : "↗️ ") : "🐦 "}${w ? L(`Du bist der ${w === "left" ? "LINKE" : "RECHTE"} Flügel!`, `You are the ${w === "left" ? "LEFT" : "RIGHT"} wing!`) : L("Du hast beide Flügel!", "You have both wings!")}</h1>
        <p>${w ? L("Tippen heisst flattern. Ihr kommt nur gerade hoch, wenn ihr euch abwechselt.", "Tapping means flapping. You only go straight up if you take turns.") : L("Links tippen: nach links oben. Rechts tippen: nach rechts oben. Abwechselnd geht es geradeaus.", "Tap left: up and to the left. Tap right: up and to the right. Taking turns gets you straight up.")}</p>
        <p class="hint">✉️ +${FLIGHT.letter} · ⏰ +${FLIGHT.clock} ${L("Sekunden", "seconds")} · ${L("Balkone, Katzen und Wäsche meiden", "avoid balconies, cats and laundry")}</p><div class="fl-count" data-ends="${x.startAt}"></div></div>`;
    }
    if (x.stage !== "end" || !x.result) return "";
    const r = x.result;
    const flaps = d.state().players.map((p) => ({ p, n: r.flaps[p.id] ?? 0 })).filter((y) => y.n);
    const sides = (["left", "right"] as const).map((w) => x.wings[w].reduce((n, id) => n + (r.flaps[id] ?? 0), 0));
    const rhythm = flaps.length > 1 && Math.max(...sides) ? Math.round((Math.min(...sides) / Math.max(...sides)) * 100) : 0;
    const zone = zoneAt(r.metres);
    return `<div class="fl-card end"><div class="fl-res"><h1>${zone.emoji} ${r.metres} ${L("Meter hoch!", "metres high!")}</h1>${r.score > r.best && r.best ? `<span class="chip good">🏆 ${L("Rekord in diesem Raum!", "Best in this room!")}</span>` : r.best ? `<span class="chip">🏆 ${L("Zu schlagen", "To beat")}: ${r.best} ${L("Punkte", "points")}</span>` : ""}</div>
      <div class="fl-nums"><div><b>${r.score}</b>${L("Punkte", "points")}</div><div><b>✉️ ${r.letters}</b>${L("Briefe", "letters")}</div><div><b>🤕 ${r.bumps}</b>${L("Beulen", "bumps")}</div>${rhythm ? `<div><b>🎵 ${rhythm} %</b>${L("Taktgefühl", "rhythm")}</div>` : ""}</div>
      <div class="fl-boss">${art.boss(58)}<p>${qu(esc(verdictAt(r.metres).say[uiLang()]))}</p></div>
      ${flaps.length > 1 ? `<p class="hint">${flaps.map((y) => `<b style="border-bottom:4px solid ${y.p.color}">${esc(y.p.name)}</b> ${y.n}×`).join(" · ")} ${L("geflattert", "flaps")}</p>` : ""}
      ${d.reward(r.metres, r.letters)}
      ${isHost() ? `<div class="row"><button class="btn pink" data-fl="again">🐦 ${flaps.length > 1 ? L("Nochmal, Flügel tauschen", "Again, swap wings") : L("Nochmal", "Again")}</button><button class="btn ghost" data-fl="lobby">${L("Zur Lobby", "To the lobby")}</button></div>` : `<p class="hint">${L("Der Host entscheidet, ob ihr nochmal fliegt.", "The host decides whether you fly again.")}</p>`}</div>`;
  }

  /** How far up we have got, next to the picture. */
  let rung = -1;
  function ladder() {
    const m = metres(live.best);
    for (const el of root.querySelectorAll<HTMLElement>(".fl-ladder [data-from]")) el.classList.toggle("on", m >= Number(el.dataset.from));
  }
  let stageWas = "";
  function update() {
    const x = v();
    if (!x) return;
    const s = d.state();
    if (x.stage === "ready" && stageWas !== `ready${x.seed}`) {
      live = newBird();
      off = { x: 0, y: 0 };
      mine = [];
      sent = [0, 0];
      seen = { letters: 0, clocks: 0, bumps: 0, zone: 0, fan: -1, line: -1 };
    }
    if (x.stage === "end" && !stageWas.startsWith("end")) {
      hush();
      sfx.cash();
    }
    stageWas = `${x.stage}${x.seed}`;
    $("#fl-top").innerHTML = `<div class="logo-s">Bros Inc.<small>CALLCENTER</small></div><h2>🐦 ${L("Gudruns Flugstunde", "Gudrun's Flying Lesson")}</h2><span class="roomchip">${s.code}</span>${d.soundButton()}${isHost() && x.stage !== "end" ? `<button class="btn xs ghost" data-fl="stop">${L("Beenden", "End")}</button>` : ""}`;
    $("#fl-left").innerHTML = `<div class="pa-gudrun">${art.pigeon}</div><p class="bubble">${qu(L("Gurr. Ich habe Flugangst. Aber nur, wenn IHR fliegt.", "Coo. I'm afraid of flying. But only when YOU do it."))}</p>
      <ul class="fl-how"><li>↖️ ${L("Linker Flügel: links hoch", "Left wing: up and left")}</li><li>↗️ ${L("Rechter Flügel: rechts hoch", "Right wing: up and right")}</li><li>⌨️ ${L("Pfeiltasten oder tippen", "Arrow keys or tap")}</li></ul>
      <div class="fl-ladder">${[...ZONES].reverse().map((z) => `<div data-from="${z.from}"><span>${z.emoji}</span><b>${esc(z.name[uiLang()])}</b><small>${z.from ? `${z.from} m` : ""}</small></div>`).join("")}${d.record() ? `<p>🏆 ${L("Dein Rekord", "Your record")}: ${d.record()} m</p>` : ""}</div>`;
    ladder();
    const wings = (["left", "right"] as const).map((w) => `<button type="button" data-wing="${w}" class="${has(w) ? "" : "off"}" ${x.stage === "fly" ? "" : "disabled"} style="--c:${player(x.wings[w][0])?.color ?? "#ccc"}"><span>${w === "left" ? "↖" : "↗"}</span><b>${wingName(w)}</b><small>${esc(names(x, w))}</small></button>`).join("");
    if ($("#fl-wings").dataset.key !== wings) {
      $("#fl-wings").dataset.key = wings;
      $("#fl-wings").innerHTML = wings;
    }
    const key = `${x.stage}${x.seed}${x.stage === "ready" ? names(x, "left") + names(x, "right") : ""}${s.hostId}`;
    if (key !== overKey) {
      overKey = key;
      $("#fl-over").innerHTML = over(x);
      $("#fl-over").classList.toggle("on", x.stage !== "fly");
      $("#fl-wings").inert = x.stage !== "fly";
    }
    $("#fl-crew").innerHTML = `<h3>🪶 ${L("Die Flügel", "The wings")}</h3>${s.players.map((p) => `<div class="${p.connected ? "" : "off"}">${art.bro(p.color, p.hair, 30, p.hat)}<b>${esc(p.name)}</b><span>${x.wings.left.includes(p.id) ? "↖" : ""}${x.wings.right.includes(p.id) ? "↗" : ""}</span></div>`).join("")}`;
    d.updateChat();
    d.tickTimers();
  }
  requestAnimationFrame(frame);
  return { key: "flight", update };
}
