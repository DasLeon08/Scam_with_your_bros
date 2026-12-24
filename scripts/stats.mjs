/**
 * Sums up what gets played. Reads server logs (any text with "[stat] {…}" and "[feedback] {…}" lines) from stdin or files:
 *   node scripts/stats.mjs log.txt
 */
import { readFileSync } from "node:fs";

const text = (process.argv.length > 2 ? process.argv.slice(2).map((f) => readFileSync(f, "utf8")) : [readFileSync(0, "utf8")]).join("\n");
const rows = [];
for (const [, src, json] of text.matchAll(/\[(stat|feedback)\] (\{.*?\})(?=["\s]*(?:$|\n|,|"))/gm)) {
  // logs copied from JSON have escaped quotes
  for (const s of [json, json.replace(/\\"/g, '"')])
    try {
      rows.push({ src, ...JSON.parse(s) });
      break;
    } catch {
      /* try the other spelling */
    }
}
const of = (e) => rows.filter((r) => r.src === "stat" && r.e === e);
const count = (xs) => Object.entries(xs.reduce((n, x) => ((n[x] = (n[x] ?? 0) + 1), n), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}: ${n}`).join(", ") || "–";
const avg = (xs) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : "–");

const days = of("day"), ends = of("end"), finales = of("finale");
console.log(`Titelbild geöffnet:   ${of("visits").reduce((n, x) => n + x.n, 0)}×`);
console.log(`Spiele gestartet:     ${of("start").length} (${count(of("start").map((x) => x.mode))})`);
console.log(`Teamgrösse:           ${count(of("start").map((x) => `${x.players}`))} · am Handy: ${of("start").reduce((n, x) => n + x.phones, 0)}`);
console.log(`Schichten gespielt:   ${days.length} · Sterne im Schnitt: ${avg(days.map((x) => x.stars))} · Quote erreicht: ${days.filter((x) => x.share >= 100).length}`);
console.log(`Bis zu welchem Tag:   ${count(ends.filter((x) => x.mode === "shift").map((x) => `Tag ${x.day}`))}`);
console.log(`Aufgehört in:         ${count(ends.map((x) => x.phase))} · Spielzeit im Schnitt: ${avg(ends.map((x) => x.minutes))} Min.`);
console.log(`Finale:               ${finales.length} (${finales.filter((x) => x.won).length} gewonnen) · ${count(finales.map((x) => x.client))}`);
console.log(`Duo-Anrufe: ${days.reduce((n, x) => n + (x.duos ?? 0), 0)} · Hacks: ${days.reduce((n, x) => n + x.hacks, 0)} · Rollentausch: ${of("swap").length} · Notdienst: ${of("repair").length} · Stille Post: ${of("post").length} · Dinge statt Geld: ${of("curio").filter((x) => !x.price).length} · Feierabende: ${count(of("evening").map((x) => `${x.id}/${x.choice + 1}`))} · Filialen: ${count(days.map((x) => x.branch))}`);
console.log(`Schwierigkeit:        ${count(days.map((x) => x.level ?? "normal"))}`);
for (const f of rows.filter((r) => r.src === "feedback")) console.log(`💬 ${f.kind}: ${f.text}${f.at ? ` (${f.at})` : ""} · ${f.screen}, Tag ${f.day}, v${f.v}`);
