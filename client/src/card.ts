/** A sentence as a picture for the group chat. Drawn in the browser; nothing is uploaded. */
import { pack, type BestLine } from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";

const SIZE = 1080;

function wrap(c: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (c.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return [...lines, line];
}
const box = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = 9;
  c.strokeStyle = "#1b1530";
  c.stroke();
};
const picture = (svg: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });

/** Draws the card and returns it as a PNG. */
export async function drawCard(best: BestLine): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const c = canvas.getContext("2d")!;
  await Promise.all([document.fonts.load("60px Lilita"), document.fonts.load("800 40px Nunito")]).catch(() => {});
  const w = pack(uiLang());
  const caller = w.persona(best.personaId ?? "");

  c.fillStyle = "#1f7a6d";
  c.fillRect(0, 0, SIZE, SIZE);
  c.fillStyle = "rgba(255,255,255,.08)";
  for (let y = 24; y < SIZE; y += 48) for (let x = 24 + ((y / 48) % 2) * 24; x < SIZE; x += 48) c.fillRect(x, y, 6, 6);

  // title
  c.textBaseline = "alphabetic";
  c.font = "74px Lilita, sans-serif";
  c.lineJoin = "round";
  c.lineWidth = 16;
  c.strokeStyle = "#1b1530";
  c.strokeText("Scam with your Bros", 70, 122);
  c.fillStyle = "#ffc63b";
  c.fillText("Scam with your Bros", 70, 122);

  // what was said: as large as it fits
  let size = 78;
  let lines: string[] = [];
  do {
    size -= 4;
    c.font = `800 ${size}px Nunito, sans-serif`;
    lines = wrap(c, qu(best.text), SIZE - 240);
  } while (lines.length * size * 1.25 > 430 && size > 30);
  const height = Math.max(230, lines.length * size * 1.25 + 170);
  box(c, 70, 176, SIZE - 140, height, 44, "#ffc63b");
  c.fillStyle = "#1b1530";
  lines.forEach((line, i) => c.fillText(line, 120, 176 + 60 + size * (i + 0.85) * 1.25));
  c.font = "46px Lilita, sans-serif";
  c.fillText(`– ${best.name}`, 120, 176 + height - 40);
  c.textAlign = "right";
  box(c, SIZE - 330, 176 + height - 38, 210, 84, 42, "#5be3b0");
  c.fillStyle = "#1b1530";
  c.fillText(`+${best.delta}`, SIZE - 180, 176 + height + 22);
  c.textAlign = "left";

  // to whom
  const y = SIZE - 330;
  box(c, 70, y, 260, 260, 44, caller?.bg ?? "#7cc8ff");
  c.drawImage(await picture(art.caller(caller?.avatar ?? "", 240)), 80, y + 12, 240, 240);
  c.fillStyle = "#fff";
  c.font = "56px Lilita, sans-serif";
  const to = wrap(c, `${L("zu", "to")} ${caller?.name ?? best.caller}`, SIZE - 460).slice(0, 2);
  to.forEach((line, i) => c.fillText(line, 370, y + 86 + i * 62));
  c.font = "800 32px Nunito, sans-serif";
  wrap(c, caller?.tagline ?? "", SIZE - 460).slice(0, 2).forEach((line, i) => c.fillText(line, 370, y + 80 + to.length * 62 + i * 40));
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no picture"))), "image/png"));
}

/** Shows the card with buttons to share and save it. */
export async function showCard(place: HTMLElement, best: BestLine, toast: (text: string, kind?: "" | "good" | "bad") => void) {
  const blob = await drawCard(best);
  const file = new File([blob], "bros.png", { type: "image/png" });
  const url = URL.createObjectURL(blob);
  const canShare = !!navigator.canShare?.({ files: [file] });
  place.innerHTML = `<div class="overlay"><div class="dim" data-card="close"></div><div class="panel modal card-modal" role="dialog" aria-label="${L("Spruch als Bild", "Your line as a picture")}">
    <button type="button" class="btn xs ghost tut-skip" data-card="close">✕</button>
    <img src="${url}" alt="${L("Der Spruch als Bild", "Your line as a picture")}">
    <p class="disc">${L("Am Handy: lange auf das Bild drücken, um es zu speichern.", "On a phone: press and hold the picture to save it.")}</p>
    <div class="row" style="justify-content:center">${canShare ? `<button type="button" class="btn pink sm" data-card="share">${L("📤 Teilen", "📤 Share")}</button>` : ""}<a class="btn mint sm" href="${url}" download="scam-with-your-bros.png">${L("💾 Speichern", "💾 Save")}</a></div></div></div>`;
  place.firstElementChild!.addEventListener("click", (e) => {
    const what = (e.target as HTMLElement).closest<HTMLElement>("[data-card]")?.dataset.card;
    if (what === "close") {
      place.innerHTML = "";
      URL.revokeObjectURL(url);
    }
    if (what === "share") navigator.share({ files: [file] }).catch((err) => (err as Error).name !== "AbortError" && toast(L("Teilen ging nicht. Speicher das Bild.", "Sharing didn't work. Save the picture."), "bad"));
  });
}
