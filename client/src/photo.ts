/** The team photo: a live preview for everybody, a countdown, and a picture to keep. Drawn in the browser; nothing is uploaded. */
import { BOMBS, BRANCHES, PHOTO, POSES, PROPS, poseOf, propOf, type BombId, type BranchId, type RoomState } from "@bros/shared";
import * as art from "./art";
import { L, uiLang } from "./i18n";
import { logoSvg } from "./logo";
import { sfx } from "./sound";

const W = 1120;
const H = 700;
const INK = "#1b1530";

/** Always the same picture for the same number, on every screen. */
const dice = (seed: number) => () => ((seed = (seed * 16807 + 11) % 2147483647) / 2147483647);

const flags = `<g stroke="${INK}" stroke-width="4"><path d="M-10 36 Q280 110 560 60 T1130 44" fill="none"/>${Array.from({ length: 14 }, (_, i) => { const x = 30 + i * 80; const y = 56 + Math.sin(i / 2.1) * 20 + 12; return `<path d="M${x} ${y} l44 2 l-24 46 Z" fill="${["#ff5d8f", "#ffc63b", "#5ce0b0", "#5cb8ff"][i % 4]}"/>`; }).join("")}</g>`;
const BACK: Record<BranchId, string> = {
  office: `<rect width="${W}" height="${H}" fill="#ffdca8"/><rect y="560" width="${W}" height="140" fill="#c98a50"/><path d="M0 560 H${W}" stroke="${INK}" stroke-width="6"/><g stroke="${INK}" stroke-width="6"><rect x="70" y="170" width="220" height="190" rx="8" fill="#bfe6ff"/><path d="M180 170 V360 M70 265 H290"/><rect x="840" y="190" width="190" height="130" rx="8" fill="#fff"/><path d="M870 290 L910 250 L950 270 L1000 220" fill="none" stroke="#ff5d5d" stroke-width="9"/></g>`,
  moon: `<rect width="${W}" height="${H}" fill="#1d1f4d"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 277) % W}" cy="${(i * 149) % 520}" r="${2 + (i % 3) * 1.5}" fill="#fff"/>`).join("")}<circle cx="930" cy="200" r="92" fill="#3f9be0" stroke="${INK}" stroke-width="6"/><path d="M880 160 q40 -34 74 6 q30 30 -8 54 q-52 12 -66 -60Z" fill="#5ce0b0"/><path d="M-20 600 Q280 520 560 590 T1140 570 V720 H-20Z" fill="#c9c6d6" stroke="${INK}" stroke-width="6"/><ellipse cx="250" cy="640" rx="70" ry="18" fill="#a9a5bb"/><ellipse cx="820" cy="650" rx="90" ry="20" fill="#a9a5bb"/>`,
  ship: `<rect width="${W}" height="${H}" fill="#9fdcff"/><circle cx="200" cy="200" r="66" fill="#ffd54a" stroke="${INK}" stroke-width="6"/><path d="M0 430 Q140 390 280 430 T560 430 T840 430 T1120 430 V700 H0Z" fill="#2f86c9" stroke="${INK}" stroke-width="6"/><rect y="600" width="${W}" height="100" fill="#b97b47" stroke="${INK}" stroke-width="6"/><g stroke="${INK}" stroke-width="6" fill="#fff"><path d="M0 500 H${W}" stroke-width="16"/><path d="M0 500 H${W}" stroke="#fff" stroke-width="7"/></g>`,
  volcano: `<rect width="${W}" height="${H}" fill="#ff9a5c"/><path d="M120 620 L440 200 Q560 250 680 200 L1010 620Z" fill="#7a3b3b" stroke="${INK}" stroke-width="7"/><path d="M440 200 Q560 250 680 200 L650 300 Q610 270 590 380 Q560 300 520 340 Q500 260 470 290Z" fill="#ff5a2b" stroke="${INK}" stroke-width="6"/><g fill="#8b7f86" opacity=".7"><circle cx="560" cy="130" r="60"/><circle cx="640" cy="90" r="46"/><circle cx="480" cy="96" r="42"/></g><rect y="600" width="${W}" height="100" fill="#5b2f35" stroke="${INK}" stroke-width="6"/>`,
  train: `<rect width="${W}" height="${H}" fill="#6f4b8f"/><g stroke="${INK}" stroke-width="7"><rect x="60" y="150" width="300" height="230" rx="26" fill="#1d2350"/><rect x="410" y="150" width="300" height="230" rx="26" fill="#1d2350"/><rect x="760" y="150" width="300" height="230" rx="26" fill="#1d2350"/></g><circle cx="560" cy="230" r="38" fill="#ffeeb0"/><path d="M60 350 Q180 280 360 340 M760 340 Q900 270 1060 350" stroke="#3b4a86" stroke-width="16" fill="none"/><rect y="590" width="${W}" height="110" fill="#8f3b47" stroke="${INK}" stroke-width="6"/>`,
};

export interface Shot {
  bomb: BombId;
  seed: number;
  /** Who peeks in. */
  guest: string;
}
/** The picture as one drawing: used for the preview and for the file. */
export function scene(s: Pick<RoomState, "players" | "branch" | "intern">, shot: Shot | null): string {
  const people = s.players.filter((p) => p.connected).map((p) => ({ draw: (w: number) => art.bro(p.color, p.hair, w, p.hat), pose: poseOf(p.pose[0]) ?? POSES[0], prop: propOf(p.pose[1]) ?? PROPS[0] }));
  if (s.players.length === 1) people.push({ draw: (w) => art.intern(w), pose: POSES[2], prop: PROPS[0] });
  const front = people.length <= 4 ? people.length : Math.ceil(people.length / 2);
  const bros = people
    .map((p, i) => {
      const row = i < front ? 0 : 1;
      const inRow = row ? people.length - front : front;
      const size = (people.length <= 2 ? 380 : people.length === 3 ? 340 : people.length === 4 ? 290 : 270) * (row ? 0.86 : 1);
      const at = (((row ? i - front : i) + 0.5) * W) / inRow;
      const { x = 0, y = 0, turn = 0, size: grow = 1, depth = 0 } = p.pose;
      const k = size / 100;
      const [px, py, ps] = p.prop.at;
      const thing = p.prop.id === "none" ? "" : `<text x="${px * k}" y="${py * k}" font-size="${ps * k}" text-anchor="middle" dominant-baseline="central">${p.prop.emoji}</text>`;
      // people in the back row look over the shoulders of the front one
      const top = H - size / 2 - (row ? size * 0.62 : 0) + (y * size) / 380;
      return { z: depth * 10 - row, svg: `<g transform="translate(${at + x} ${top}) rotate(${turn}) scale(${grow}) translate(${-size / 2} ${-size / 2})">${p.draw(size)}${thing}</g>` };
    })
    .sort((a, b) => a.z - b.z)
    .map((x) => x.svg)
    .join("");
  const rnd = dice(shot?.seed ?? 1);
  const x = 120 + rnd() * 560;
  const extra: Record<BombId, () => string> = {
    "": () => "",
    tilt: () => "",
    gudrun: () => `<g transform="translate(${x} ${90 + rnd() * 160}) rotate(${-18 + rnd() * 36}) scale(3.4)">${art.thief}</g>`,
    thumb: () => `<g transform="rotate(-24 1010 640)" stroke="${INK}" stroke-width="7"><ellipse cx="1010" cy="620" rx="250" ry="150" fill="#ffc9a0"/><ellipse cx="850" cy="610" rx="66" ry="84" fill="#ffe3cd"/></g>`,
    boss: () => `<g transform="translate(${x} ${H - 470})">${art.boss(560)}</g>`,
    caller: () => `<g transform="translate(-70 ${200 + rnd() * 120}) rotate(24)">${art.caller(shot!.guest, 330)}</g>`,
    toast: () => Array.from({ length: 11 }, () => `<text x="${rnd() * W}" y="${60 + rnd() * 520}" font-size="${70 + rnd() * 70}" text-anchor="middle" transform="rotate(${-40 + rnd() * 80} ${rnd() * W} ${rnd() * H})">🍞</text>`).join(""),
  };
  const all = `${BACK[s.branch] ?? BACK.office}${flags}${bros}${shot ? extra[shot.bomb]() : ""}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" stroke-linejoin="round">${shot?.bomb === "tilt" ? `<g transform="translate(${W / 2} ${H / 2}) rotate(-11) scale(1.26) translate(${-W / 2} ${-H / 2})">${all}</g>` : all}</svg>`;
}
const load = (svg: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
const caption = (s: Pick<RoomState, "day" | "branch">) => `Bros Inc.${s.day ? ` · ${L("Tag", "Day")} ${s.day}` : ""}${s.branch === "office" ? "" : ` · ${BRANCHES[s.branch].name[uiLang()]}`}`;
const says = (id: BombId) => BOMBS.find((b) => b.id === id)!.says[uiLang()];

async function develop(s: RoomState, shot: Shot): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W + 80;
  canvas.height = H + 210;
  const c = canvas.getContext("2d")!;
  await Promise.all([document.fonts.load("52px Lilita"), document.fonts.load("800 30px Nunito")]).catch(() => {});
  c.fillStyle = "#fffdf6";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.save();
  c.beginPath();
  c.rect(40, 40, W, H);
  c.clip();
  c.drawImage(await load(scene(s, shot)), 40, 40, W, H);
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = 6;
  c.strokeRect(40, 40, W, H);
  c.fillStyle = INK;
  c.font = "52px Lilita, sans-serif";
  const logo = logoSvg(s.logo, 120);
  if (logo) { c.imageSmoothingEnabled = false; c.drawImage(await load(logo), 44, H + 58, 60, 60); }
  c.fillText(caption(s), logo ? 118 : 44, H + 108);
  c.textAlign = "right";
  c.font = "34px Lilita, sans-serif";
  c.fillStyle = "#1f7a6d";
  c.fillText("Scam with your Bros", W + 36, H + 104);
  c.textAlign = "left";
  c.fillStyle = "#6b5f80";
  let size = 31;
  const names = `${s.players.filter((p) => p.connected).map((p) => p.name).join(", ")}  ·  ${says(shot.bomb)}`;
  do c.font = `800 ${--size}px Nunito, sans-serif`;
  while (c.measureText(names).width > W - 8 && size > 15);
  c.fillText(names, 44, H + 164);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no picture"))), "image/png"));
}

interface Deps {
  me: () => string;
  room: () => RoomState | null;
  send: (m: { t: "pose"; pose: string; prop: string } | { t: "photo" }) => void;
  toast: (text: string, kind?: "" | "good" | "bad") => void;
}
export interface PhotoBooth {
  update(): void;
  shoot(shot: Shot): void;
}
/** Opens the booth in this place. */
export function photoBooth(place: HTMLElement, d: Deps): PhotoBooth {
  let drawn = "";
  let url = "";
  let busy = false;
  const lang = uiLang();
  place.innerHTML = `<div class="overlay"><div class="dim" data-ph="close"></div><div class="panel modal photo-modal" role="dialog" aria-label="${L("Teamfoto", "Team photo")}">
    <div class="row"><h2>📸 ${L("Teamfoto", "Team Photo")}</h2><button type="button" class="btn xs ghost" style="margin-left:auto" data-ph="close">${L("Schliessen ✕", "Close ✕")}</button></div>
    <div class="ph-frame"><div class="ph-pic"></div><b class="ph-count" aria-live="assertive"></b><i class="ph-flash"></i></div>
    <div class="ph-tools"></div></div></div>`;
  const el = <E extends HTMLElement>(q: string) => place.querySelector<E>(q);
  const mine = () => d.room()?.players.find((p) => p.id === d.me())?.pose ?? ["stand", "none"];
  const tools = () => {
    const [pose, prop] = mine();
    const row = (what: string, all: { id: string; emoji: string; name: Record<"de" | "en", string> }[], now: string) => `<div class="ph-row">${all.map((x) => `<button type="button" class="${x.id === now ? "on" : ""}" data-ph="${what}" data-v="${x.id}" title="${x.name[lang]}" aria-label="${x.name[lang]}">${x.emoji}</button>`).join("")}</div>`;
    el(".ph-tools")!.innerHTML = `<small>${L("Deine Pose", "Your pose")}: <b>${(poseOf(pose) ?? POSES[0]).name[lang]}</b></small>${row("pose", POSES, pose)}<small>${L("Deine Requisite", "Your prop")}: <b>${(propOf(prop) ?? PROPS[0]).name[lang]}</b></small>${row("prop", PROPS, prop)}<button type="button" class="btn pink" data-ph="shoot">📸 ${L("Abdrücken!", "Say cheese!")}</button>`;
  };
  const update = () => {
    const s = d.room();
    if (!s || busy || url || !el(".ph-pic")) return;
    const key = JSON.stringify([s.branch, s.players.map((p) => [p.id, p.connected, p.color, p.hair, p.hat, p.pose])]);
    if (key === drawn) return;
    drawn = key;
    el(".ph-pic")!.innerHTML = scene(s, null);
    tools();
  };
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const again = () => {
    if (url) URL.revokeObjectURL(url);
    url = drawn = "";
    update();
  };
  const shoot = async (shot: Shot) => {
    const s = d.room();
    if (busy || !s || !el(".ph-pic")) return;
    if (url) again();
    busy = true;
    el(".ph-tools")!.classList.add("wait");
    for (let n = PHOTO.countdown; n > 0; n--) {
      if (!el(".ph-count")) return;
      el(".ph-count")!.textContent = String(n);
      sfx.tap();
      await wait(800);
    }
    const now = d.room();
    if (!el(".ph-count") || !now) return;
    el(".ph-count")!.textContent = "";
    el(".ph-flash")!.classList.add("go");
    sfx.shutter();
    try {
      const blob = await develop(now, shot);
      if (!el(".ph-pic")) return;
      url = URL.createObjectURL(blob);
      const file = new File([blob], "bros-teamfoto.png", { type: "image/png" });
      const canShare = !!navigator.canShare?.({ files: [file] });
      el(".ph-pic")!.innerHTML = `<img src="${url}" alt="${L("Das Teamfoto", "The team photo")}">`;
      el(".ph-tools")!.innerHTML = `<p class="ph-says">${says(shot.bomb)}</p><div class="row" style="justify-content:center; flex-wrap:wrap">${canShare ? `<button type="button" class="btn pink sm" data-ph="share">📤 ${L("Teilen", "Share")}</button>` : ""}<a class="btn mint sm" href="${url}" download="bros-teamfoto.png">💾 ${L("Speichern", "Save")}</a><button type="button" class="btn ghost sm" data-ph="again">📸 ${L("Nochmal", "Again")}</button></div>`;
      share = () => navigator.share({ files: [file] }).catch((e) => (e as Error).name !== "AbortError" && d.toast(L("Teilen ging nicht. Speicher das Bild.", "Sharing didn't work. Save the picture."), "bad"));
    } catch {
      d.toast(L("Der Film ist gerissen. Nochmal!", "The film broke. Once more!"), "bad");
    }
    busy = false;
    el(".ph-tools")?.classList.remove("wait");
    setTimeout(() => el(".ph-flash")?.classList.remove("go"), 700);
    if (!url) again();
  };
  let share: () => unknown = () => {};
  place.firstElementChild!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-ph]");
    const [pose, prop] = mine();
    switch (b?.dataset.ph) {
      case "close":
        if (url) URL.revokeObjectURL(url);
        place.innerHTML = "";
        break;
      case "pose":
        sfx.tap();
        d.send({ t: "pose", pose: b.dataset.v!, prop });
        break;
      case "prop":
        sfx.tap();
        d.send({ t: "pose", pose, prop: b.dataset.v! });
        break;
      case "shoot":
        if (!busy) d.send({ t: "photo" });
        break;
      case "again":
        again();
        break;
      case "share":
        share();
        break;
    }
  });
  update();
  return { update, shoot: (x) => void shoot(x) };
}
