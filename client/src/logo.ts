/** The company logo: a small picture that everybody paints at the same time. Paint box and templates: shared/src/logo.ts. */
import { LOGO, LOGOS, NO_LOGO, PAINTS, RIVAL_NAME, fillLogo, paintAt, paintLogo, pixel } from "@bros/shared";
import { L, uiLang } from "./i18n";
import { sfx } from "./sound";

const cache = new Map<string, string>();
/** As a picture: neighbours of the same colour become one bar. Empty logos draw nothing. */
export function logoSvg(logo: string, width: number, cls = ""): string {
  if (logo === NO_LOGO) return "";
  let inner = cache.get(logo);
  if (inner === undefined) {
    inner = "";
    for (let y = 0; y < LOGO.size; y++)
      for (let x = 0; x < LOGO.size; ) {
        const c = paintAt(logo, y * LOGO.size + x);
        let n = 1;
        while (x + n < LOGO.size && paintAt(logo, y * LOGO.size + x + n) === c) n++;
        if (c) inner += `<rect x="${x}" y="${y}" width="${n}.05" height="1.05" fill="${PAINTS[c]}"/>`;
        x += n;
      }
    if (cache.size > 60) cache.clear();
    cache.set(logo, inner);
  }
  return `<svg class="pix ${cls}" viewBox="0 0 16 16" width="${width}" height="${width}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">${inner}</svg>`;
}

let current = NO_LOGO;
/** Set before anything is drawn, so that every screen shows it at the top left. */
export const setLogo = (logo: string) => void (current = logo);
export const brand = () => `<div class="logo-s">${logoSvg(current, 34)}<span>Bros Inc.<small>CALLCENTER</small></span></div>`;

export interface LogoDeps {
  logo(): string;
  send(px: number[]): void;
  esc(x: unknown): string;
  /** Mine, to keep for the next room. */
  keep(logo: string): void;
}
type Tool = "pen" | "fill" | "rubber";

export function mountLogo(box: HTMLElement, d: LogoDeps, close: () => void) {
  const lang = uiLang();
  let tool: Tool = "pen";
  let paint = 1;
  let mirror = true;
  /** What I see: the team's picture plus my own pixels that are still on their way. */
  let shown = d.logo();
  let mine: number[] = [];
  let timer = 0;
  // one step back: what was there before each of my strokes
  const back: number[][] = [];
  let stroke: Map<number, number> | null = null;

  box.innerHTML = `<div class="overlay"><div class="dim" data-act="logoclose"></div><div class="panel modal logo-modal" role="dialog" aria-label="${L("Euer Firmenlogo", "Your company logo")}">
    <div class="row"><h2>🖌️ ${L("Euer Firmenlogo", "Your Company Logo")}</h2><span class="hint">${L("Alle dürfen gleichzeitig malen", "Everybody may paint at the same time")}</span><button class="btn xs ghost" style="margin-left:auto" data-act="logoclose" aria-label="${L("Schliessen", "Close")}"><span class="lbl">${L("Fertig", "Done")} </span>✕</button></div>
    <div class="lg-main"><canvas id="lg-grid" width="${LOGO.size * 28}" height="${LOGO.size * 28}" role="img" aria-label="${L("Malfläche, 16 mal 16 Pixel", "Canvas, 16 by 16 pixels")}"></canvas>
      <div class="lg-side"><div class="lg-paints" id="lg-paints">${PAINTS.map((c, i) => (i ? `<button type="button" data-lg="paint" data-v="${i}" style="background:${c}" aria-label="${L("Farbe", "Colour")} ${i}"></button>` : "")).join("")}</div>
        <div class="lg-tools" id="lg-tools"><button type="button" class="btn xs ghost" data-lg="pen">✏️ ${L("Stift", "Pen")}</button><button type="button" class="btn xs ghost" data-lg="fill">🪣 ${L("Füllen", "Fill")}</button><button type="button" class="btn xs ghost" data-lg="rubber">🧽 ${L("Radierer", "Rubber")}</button><button type="button" class="btn xs ghost" data-lg="mirror">🪞 ${L("Spiegeln", "Mirror")}</button><button type="button" class="btn xs ghost" data-lg="undo">↩️ ${L("Zurück", "Undo")}</button><button type="button" class="btn xs ghost" data-lg="clear">🗑️ ${L("Leeren", "Clear")}</button></div>
        <small class="lg-label">${L("Oder nehmt eine Vorlage:", "Or start from one of these:")}</small><div class="lg-stamps">${LOGOS.map((x) => `<button type="button" data-lg="stamp" data-v="${x.id}" title="${d.esc(x.name[lang])}" aria-label="${d.esc(x.name[lang])}">${logoSvg(x.art, 40)}</button>`).join("")}</div>
        <div class="lg-preview" id="lg-preview"></div></div></div></div></div>`;
  const $ = <E extends Element = HTMLElement>(id: string) => box.querySelector<E>(`#${id}`)!;
  const canvas = $<HTMLCanvasElement>("lg-grid");
  const g = canvas.getContext("2d")!;
  const cell = 28;

  const draw = () => {
    if (!canvas.isConnected) return; // something else has taken over the overlay
    for (let i = 0; i < LOGO.cells; i++) {
      const x = i % LOGO.size, y = Math.floor(i / LOGO.size), c = paintAt(shown, i);
      g.fillStyle = c ? PAINTS[c] : (x + y) % 2 ? "#f1ead9" : "#fffaf0";
      g.fillRect(x * cell, y * cell, cell, cell);
    }
    if (mirror && tool !== "fill") { g.fillStyle = "rgba(255, 93, 143, .55)"; for (let y = 0; y < LOGO.size * cell; y += 14) g.fillRect((LOGO.size * cell) / 2 - 1, y, 2, 7); }
    $("lg-preview").innerHTML = shown === NO_LOGO ? `<p>${L("Noch leer. Malt einfach drauflos!", "Still empty. Just start painting!")}</p>` : `<div>${logoSvg(shown, 52)}<b>Bros Inc.</b></div><div class="copy">${logoSvg(shown, 52, "stolen")}<b>${d.esc(RIVAL_NAME[lang])}<small>${L("«Reiner Zufall!»", "“Pure coincidence!”")}</small></b></div>`;
    box.querySelectorAll<HTMLElement>("[data-lg]").forEach((b) => {
      const k = b.dataset.lg!;
      b.classList.toggle("on", k === "paint" ? tool !== "rubber" && Number(b.dataset.v) === paint : k === "mirror" ? mirror : k === tool);
      if (k === "undo") (b as HTMLButtonElement).disabled = !back.length;
    });
  };
  const flush = () => {
    clearTimeout(timer);
    timer = 0;
    if (mine.length) d.send(mine.splice(0));
  };
  /** Paint a few pixels here at once, and tell the others a moment later. */
  const put = (cells: number[], c: number) => {
    const px = cells.filter((i) => paintAt(shown, i) !== c).map((i) => { stroke?.has(i) || stroke?.set(i, paintAt(shown, i)); return pixel(i, c); });
    if (!px.length) return;
    shown = paintLogo(shown, px);
    mine.push(...px);
    if (mine.length > 200) flush();
    else timer ||= window.setTimeout(flush, 90);
    draw();
  };
  const both = (i: number) => (mirror ? [i, i - (i % LOGO.size) + (LOGO.size - 1 - (i % LOGO.size))] : [i]);
  const cellAt = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * LOGO.size), y = Math.floor(((e.clientY - r.top) / r.height) * LOGO.size);
    return x < 0 || y < 0 || x >= LOGO.size || y >= LOGO.size ? -1 : y * LOGO.size + x;
  };
  let lastCell = -1;
  const paintTo = (i: number) => {
    if (i < 0) return void (lastCell = -1);
    // a quick finger skips pixels: draw the line in between
    const cells = new Set<number>();
    const [x1, y1] = [i % LOGO.size, Math.floor(i / LOGO.size)];
    const [x0, y0] = lastCell < 0 ? [x1, y1] : [lastCell % LOGO.size, Math.floor(lastCell / LOGO.size)];
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) for (const j of both(Math.round(y0 + ((y1 - y0) * k) / n) * LOGO.size + Math.round(x0 + ((x1 - x0) * k) / n))) cells.add(j);
    lastCell = i;
    put([...cells], tool === "rubber" ? 0 : paint);
  };
  const endStroke = () => {
    if (stroke?.size) { back.push([...stroke].map(([i, c]) => pixel(i, c))); if (back.length > 30) back.shift(); }
    stroke = null;
    lastCell = -1;
    draw();
  };
  canvas.addEventListener("pointerdown", (e) => {
    const i = cellAt(e);
    if (i < 0) return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch { /* the finger is gone already */ }
    stroke = new Map();
    if (tool === "fill") { put(fillLogo(shown, i), paint); sfx.tap(); }
    else paintTo(i);
  });
  canvas.addEventListener("pointermove", (e) => { if (stroke && tool !== "fill") paintTo(cellAt(e)); });
  for (const x of ["pointerup", "pointercancel"] as const) canvas.addEventListener(x, endStroke);
  const whole = (art: string) => { stroke = new Map(); const px = [...art].map((_, i) => i); for (let c = 0; c < PAINTS.length; c++) { const cells = px.filter((i) => paintAt(art, i) === c); if (cells.length) put(cells, c); } endStroke(); };
  box.querySelector(".logo-modal")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-lg]");
    if (!b) return;
    const k = b.dataset.lg!;
    sfx.tap();
    if (k === "paint") { paint = Number(b.dataset.v); if (tool === "rubber") tool = "pen"; }
    else if (k === "mirror") mirror = !mirror;
    else if (k === "undo") { const px = back.pop(); if (px) { shown = paintLogo(shown, px); mine.push(...px); flush(); } }
    else if (k === "clear") whole(NO_LOGO);
    else if (k === "stamp") whole(LOGOS.find((x) => x.id === b.dataset.v)!.art);
    else tool = k as Tool;
    draw();
  });
  draw();
  return {
    /** The others paint, too; what I have just painted stays until the server knows it. */
    update() { if (!canvas.isConnected) return close(); const next = paintLogo(d.logo(), mine); if (next !== shown) { shown = next; draw(); } },
    close() { flush(); d.keep(shown); if (canvas.isConnected) box.innerHTML = ""; close(); },
  };
}
