/** The wardrobe: haircut, hair colour, skin, face and jumper. What can be chosen: shared/src/look.ts. */
import { COLORS, CUTS, FACES, SKINS, TINTS, lookCode, parseLook, randomLook, type BroLook } from "@bros/shared";
import * as art from "./art";
import { L, uiLang } from "./i18n";
import { sfx } from "./sound";

export interface Wearing { color: string; hair: string }
export type WearPart = "cut" | "tint" | "skin" | "face" | "color";

/** Everything new at once. */
export const surprise = (): Wearing => ({ color: COLORS[Math.floor(Math.random() * COLORS.length)], hair: randomLook(Math.random) });
/** One thing changed. */
export function dress(now: Wearing, part: WearPart, v: string): Wearing {
  if (part === "color") return COLORS.includes(v) ? { ...now, color: v } : now;
  const x: BroLook = parseLook(now.hair) ?? { cut: "cap", skin: 0, tint: 0, face: 0 };
  return { ...now, hair: lookCode({ ...x, [part]: part === "cut" ? v : Number(v) }) };
}

export function wardrobe(now: Wearing, hat: string, name: string, esc: (x: unknown) => string): string {
  const x = parseLook(now.hair)!;
  const lang = uiLang();
  const row = (title: string, cls: string, inner: string) => `<div class="wd-row"><b>${title}</b><div class="${cls}">${inner}</div></div>`;
  const button = (part: WearPart, v: string | number, on: boolean, inner: string, label: string, style = "") => `<button type="button" data-act="wear" data-kind="${part}" data-v="${v}" class="${on ? "sel" : ""}" ${style ? `style="${style}"` : ""} aria-pressed="${on}" aria-label="${esc(label)}" title="${esc(label)}">${inner}</button>`;
  return `<div class="row"><h2>🪞 ${L("Der Kleiderschrank", "The Wardrobe")}</h2><button class="btn xs ghost" style="margin-left:auto" data-act="wardrobeclose" aria-label="${L("Fertig", "Done")}">${L("Fertig", "Done")} ✕</button></div>
    <div class="wd-main"><div class="wd-me"><div class="wd-mirror">${art.bro(now.color, now.hair, 230, hat)}</div><b>${esc(name)}</b><button type="button" class="btn sm" data-act="surprise">🎲 ${L("Überrasch mich", "Surprise me")}</button><small>${L("Hüte gibt es in der Karriere.", "Hats are in your career.")}</small></div>
      <div class="wd-rows">
        ${row(L("Frisur", "Hair"), "wd-cuts", CUTS.map((c) => button("cut", c.id, c.id === x.cut, art.bro(now.color, lookCode({ ...x, cut: c.id }), 56), c.name[lang])).join(""))}
        ${row(L("Haarfarbe", "Hair colour"), "wd-dots", TINTS.map((c, i) => button("tint", i, i === x.tint, c ? "" : "✨", i ? `${L("Haarfarbe", "Hair colour")} ${i}` : L("Passend zur Frisur", "Whatever suits"), c ? `background:${c}` : "")).join(""))}
        ${row(L("Haut", "Skin"), "wd-dots", SKINS.map((c, i) => button("skin", i, i === x.skin, "", `${L("Haut", "Skin")} ${i + 1}`, `background:${c}`)).join(""))}
        ${row(L("Gesicht", "Face"), "wd-faces", FACES.map((f, i) => button("face", i, i === x.face, `<i>${f.emoji}</i>`, f.name[lang])).join(""))}
        ${row(L("Pullover", "Jumper"), "wd-dots", COLORS.map((c) => button("color", c, c === now.color, "", `${L("Farbe", "Colour")} ${c}`, `background:${c}`)).join(""))}
      </div></div>`;
}
export const wardrobeSound = () => sfx.tap();
