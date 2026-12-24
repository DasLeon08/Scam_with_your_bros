/** "Hold music karaoke": three lanes, falling syllables, and an audience with roses and tomatoes. Rules: shared/src/karaoke.ts. */
import {
  AUDIENCE, SING, SONGBOOK, judgeTap, pack, singReview, songOf, syllables,
  type ClientMsg, type GameEvent, type Hit, type KaraokeSong, type RoomState, type SingView, type Syllable,
} from "@bros/shared";
import * as art from "./art";
import { L, qu, uiLang } from "./i18n";
import { playStep } from "./music";
import { audio, sfx } from "./sound";
import { hush } from "./voice";

export interface SingDeps {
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
  reward(share: number): string;
}
/** Seconds a syllable takes from the top to the line. */
const FALL = 2.1;
/** Where the line is (share of the height). */
const LINE = 0.82;

let onSung: ((e: Extract<GameEvent, { kind: "sing" }>) => void) | null = null;
export const heardSinging = (e: Extract<GameEvent, { kind: "sing" }>) => onSung?.(e);

/** One sung note. Everybody has a voice of their own; a wrong one is wrong for all to hear. */
function voice(midi: number, seconds: number, who: number, q: Hit, vol = 1, delay = 0) {
  const a = audio();
  if (!a) return;
  const at = a.currentTime + delay;
  const o = a.createOscillator();
  const lfo = a.createOscillator();
  const wobble = a.createGain();
  const f = a.createBiquadFilter();
  const g = a.createGain();
  o.type = (["triangle", "sawtooth", "square"] as const)[who % 3];
  const freq = 440 * 2 ** ((midi - 69 + (q ? 0 : -1.4)) / 12);
  o.frequency.setValueAtTime(freq * 0.94, at);
  o.frequency.exponentialRampToValueAtTime(freq, at + 0.05);
  if (!q) o.frequency.linearRampToValueAtTime(freq * 0.86, at + seconds);
  lfo.frequency.value = 5.6;
  wobble.gain.value = freq * (q ? 0.011 : 0.035);
  f.type = "lowpass";
  f.frequency.value = who % 3 ? 1500 : 3200;
  const loud = (who % 3 ? 0.075 : 0.15) * vol * (q === 2 ? 1 : 0.75);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(loud, at + 0.03);
  g.gain.setValueAtTime(loud, at + Math.max(0.05, seconds * 0.6));
  g.gain.exponentialRampToValueAtTime(0.0001, at + seconds + 0.08);
  lfo.connect(wobble).connect(o.frequency);
  o.connect(f).connect(g).connect(a.destination);
  for (const x of [o, lfo]) {
    x.start(at);
    x.stop(at + seconds + 0.12);
  }
}

export function mountSing(d: SingDeps) {
  const { esc } = d;
  d.stage.innerHTML = `<section class="screen swap sing-game">
    <div class="panel sw-top" id="sg-top"></div>
    <div class="panel sg-stage">
      <div class="sg-lyrics" id="sg-lyrics"></div>
      <div class="sg-track" id="sg-track"><i class="lane"></i><i class="lane"></i><i class="lane"></i><div class="sg-line"></div><div class="sg-pop" id="sg-pop"></div></div>
      <div class="sg-pads" id="sg-pads">${["⬅", "⬆", "➡"].map((x, i) => `<button type="button" data-lane="${i}" aria-label="${[L("tief", "low"), L("mittel", "middle"), L("hoch", "high")][i]}">${x}</button>`).join("")}</div>
      <div class="sg-crowd" id="sg-crowd">${AUDIENCE.map((id) => `<span>${art.caller(pack("de").persona(id)?.avatar ?? id, 52)}</span>`).join("")}</div>
      <div class="fl-over" id="sg-over"></div>
    </div>
    <div class="sw-right"><div class="panel sg-crew" id="sg-crew"></div>${d.chatPanel(230)}</div>
  </section>`;
  const root = d.stage.querySelector<HTMLElement>(".sing-game")!;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const v = () => d.state().sing!;
  const player = (id: string) => d.state().players.find((p) => p.id === id);
  const number = (id: string) => Math.max(0, d.state().players.findIndex((p) => p.id === id));
  const isHost = () => d.state().hostId === d.me();
  const time = () => (d.now() - v().startAt) / 1000;

  let song: KaraokeSong | null = null;
  let notes: Syllable[] = [];
  let run = 0;
  let mine = new Map<number, Hit>();
  let heard = new Set<number>();
  let tiles = new Map<number, HTMLElement>();
  let mood = 50;
  let streak = 0;
  let shownLine = -2;
  const isMine = (s: Syllable) => !v().parts[s.line] || v().parts[s.line] === d.me();
  const lengthOf = (s: Syllable) => Math.min(0.75, Math.max(0.16, ((notes[s.i + 1]?.at ?? s.at + 0.6) - s.at) * 0.92));

  /* ---------------- singing ---------------- */

  function result(s: Syllable, q: Hit, loud: boolean) {
    mine.set(s.i, q);
    d.send({ t: "sing", do: "hit", i: s.i, q });
    if (loud) voice(s.midi, lengthOf(s), number(d.me()), q);
    streak = q ? streak + 1 : 0;
    const tile = tiles.get(s.i);
    tile?.classList.add(q ? "hit" : "miss", `q${q}`);
    pop(q === 2 ? (streak >= 8 ? `🔥 ${streak}×` : L("Perfekt!", "Perfect!")) : q ? L("Gut", "Good") : loud ? L("Schief!", "Off key!") : L("Verpasst", "Missed"), q);
    word(s, q);
    if (q === 2 && streak % 8 === 0) toss("🌹");
    if (!q) toss("🍅");
  }
  function tap(lane: number) {
    const pad = $(`[data-lane="${lane}"]`);
    pad.classList.remove("hit");
    void pad.offsetWidth;
    pad.classList.add("hit");
    const x = v();
    if (x?.stage !== "sing" && x?.stage !== "ready") return;
    const now = time();
    const near = notes.filter((s) => isMine(s) && !mine.has(s.i) && Math.abs(s.at - now) <= SING.okay).sort((a, b) => Math.abs(a.at - now) - Math.abs(b.at - now));
    const s = near.find((y) => y.lane === lane) ?? near[0];
    if (s) result(s, s.lane === lane ? judgeTap(s.at - now) : 0, true);
  }
  onSung = (e) => {
    if (!root.isConnected) return;
    mood = e.applause;
    const who = root.querySelector<HTMLElement>(`#sg-crew [data-who="${CSS.escape(e.playerId)}"]`);
    if (e.playerId !== d.me() && who) {
      who.classList.remove("up", "down");
      void who.offsetWidth;
      who.classList.add(e.q ? "up" : "down");
      if (!e.q) toss("🍅");
    }
  };

  /* ---------------- the stage ---------------- */

  const moodFace = () => (mood >= 75 ? "🌹" : mood >= 55 ? "👏" : mood >= 35 ? "🙂" : "🍅");
  let popped = 0;
  function pop(text: string, q: Hit) {
    const el = $("#sg-pop");
    el.className = `sg-pop q${q}`;
    void el.offsetWidth;
    el.textContent = text;
    el.classList.add("on");
    clearTimeout(popped);
    popped = window.setTimeout(() => el.classList.remove("on"), 500);
  }
  /** Something flies from the audience to the stage. */
  function toss(what: string) {
    if (root.querySelectorAll(".sg-toss").length > 7) return;
    const el = document.createElement("span");
    el.className = "sg-toss";
    el.textContent = what;
    el.style.left = `${8 + Math.random() * 84}%`;
    el.style.setProperty("--dx", `${Math.round(Math.random() * 90 - 45)}px`);
    $(".sg-stage").append(el);
    setTimeout(() => el.remove(), 1000);
  }
  function word(s: Syllable, q: Hit) {
    root.querySelector(`#sg-lyrics [data-i="${s.i}"]`)?.classList.add(`q${q}`);
  }
  const singer = (id: string) => (id ? `${id === d.me() ? L("Du", "You") : esc(player(id)?.name ?? "?")}` : d.state().players.filter((p) => p.connected).length > 1 ? L("ALLE", "ALL") : L("Du", "You"));
  function lyrics(k: number) {
    const lang = d.state().lang;
    const text = (n: number, now: boolean) => {
      const l = song!.lines[n];
      if (!l) return "";
      const part = v().parts[n];
      const words = notes.filter((s) => s.line === n).map((s) => `<span data-i="${s.i}" class="${mine.has(s.i) ? `q${mine.get(s.i)}` : ""}">${esc(s.text[lang])}</span>${s.joined[lang] ? "" : " "}`).join("");
      return `<div class="${now ? "now" : "next"} ${part && part !== d.me() ? "other" : ""}" style="--c:${player(part)?.color ?? "#ffc63b"}"><b>${singer(part)}</b><p>${words}</p></div>`;
    };
    $("#sg-lyrics").innerHTML = text(Math.max(0, k), k >= 0) + text(Math.max(0, k) + 1, false);
  }

  let out: AudioNode | null = null;
  let step = 0;
  /** The band: chords, bass and brushes; the tune is up to us. */
  function band(now: number) {
    const a = audio();
    if (!a || !song) return;
    if (!out || out.context !== a) {
      const g = a.createGain();
      g.gain.value = 1.5;
      g.connect(a.destination);
      out = g;
    }
    const beat = 60 / song.speed;
    if (step * beat < now - 0.05) step = Math.ceil(now / beat);
    const steps = song.lines.length * song.bar * 2;
    for (; step < steps && step * beat < now + 0.25; step++) playStep(a, out, { speed: song.speed, bar: song.bar, chords: song.chords as [number, ...number[]][], bass: song.bass, comp: song.comp as [number[], number[]], lead: [], leadType: "sine", hat: song.hat }, step, a.currentTime + Math.max(0, step * beat - now));
    // counting in
    for (let i = 1; i <= 4; i++) {
      const at = -i * beat * 2;
      if (!heard.has(-i) && now >= at - 0.02 && now < at + 0.2) {
        heard.add(-i);
        sfx.tap();
      }
    }
  }

  function frame() {
    if (!root.isConnected) return;
    requestAnimationFrame(frame);
    const x = v();
    if (!x || !song || (x.stage !== "ready" && x.stage !== "sing")) return;
    const now = time();
    band(now);
    const track = $("#sg-track");
    const h = track.clientHeight;
    for (const s of notes) {
      const left = s.at - now;
      const el = tiles.get(s.i);
      if (left > FALL || left < -0.45) {
        if (el) {
          el.remove();
          tiles.delete(s.i);
        }
        continue;
      }
      const own = isMine(s);
      let tile = el;
      if (!tile) {
        tile = document.createElement("span");
        tile.className = `sg-note ${own ? "" : "other"} ${song.lines[s.line].all ? "all" : ""}`;
        tile.style.left = `${(s.lane * 100) / SING.lanes}%`;
        tile.style.setProperty("--c", own ? (player(d.me())?.color ?? "#ffc63b") : (player(x.parts[s.line])?.color ?? "#ccc"));
        tile.innerHTML = `<b>${esc(s.text[d.state().lang])}</b>`;
        tiles.set(s.i, tile);
        track.append(tile);
      }
      if (!tile.classList.contains("hit")) tile.style.transform = `translateY(${(1 - left / FALL) * LINE * h}px)`;
      if (own && !mine.has(s.i) && left < -SING.okay) result(s, 0, false);
      // the others: I hear them on the beat
      if (!own && left < 0.02 && !heard.has(s.i)) {
        heard.add(s.i);
        voice(s.midi, lengthOf(s), number(x.parts[s.line]), 2, 0.7, Math.max(0, left));
        tile.classList.add("hit", "q2");
        word(s, 2);
      }
    }
    const k = now < -1.5 ? -1 : Math.min(song.lines.length - 1, Math.floor((now + 0.25) / (song.bar * 2 * (60 / song.speed))));
    if (k !== shownLine) {
      shownLine = k;
      lyrics(k);
    }
    const bounce = Math.abs(Math.sin(now * Math.PI * (song.speed / 120)));
    $("#sg-crowd").style.setProperty("--b", now < 0 ? "0" : bounce.toFixed(2));
    const bar = root.querySelector<HTMLElement>("#sg-mood i");
    if (bar) {
      bar.style.width = `${mood}%`;
      $("#sg-mood b").textContent = moodFace();
    }
  }

  /* ---------------- input ---------------- */

  root.addEventListener("pointerdown", (e) => {
    const pad = (e.target as HTMLElement).closest<HTMLElement>("[data-lane]");
    const track = (e.target as HTMLElement).closest<HTMLElement>("#sg-track");
    if (pad) tap(Number(pad.dataset.lane));
    else if (track) {
      const r = track.getBoundingClientRect();
      tap(Math.max(0, Math.min(SING.lanes - 1, Math.floor(((e.clientX - r.left) / r.width) * SING.lanes))));
    } else return;
    e.preventDefault();
  });
  const keys = (e: KeyboardEvent) => {
    if (!root.isConnected) return document.removeEventListener("keydown", keys);
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest("input, textarea")) return;
    const lane = { ArrowLeft: 0, a: 0, "1": 0, ArrowUp: 1, ArrowDown: 1, s: 1, "2": 1, ArrowRight: 2, d: 2, "3": 2 }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (lane === undefined) return;
    e.preventDefault();
    tap(lane);
  };
  document.addEventListener("keydown", keys);
  root.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-sg]");
    const what = el?.dataset.sg;
    if (what === "song") d.send({ t: "sing", do: "song", id: el!.dataset.v! });
    else if (what === "stop") {
      if (confirm(L("Das Lied für alle abbrechen?", "Stop the song for everyone?"))) d.send({ t: "sing", do: "stop" });
    } else if (what === "lobby") d.send({ t: "sing", do: "lobby" });
  });

  /* ---------------- around it ---------------- */

  const songs = (last = "") => `<div class="sg-songs">${SONGBOOK.map((x) => `<button type="button" class="scard" data-sg="song" data-v="${x.id}" ${isHost() ? "" : "disabled"}><span class="em">${x.emoji}</span><b>${esc(x.name[uiLang()])}</b><span class="sub">${"🎤".repeat(x.level)} ${esc(x.about[uiLang()])}</span>${x.id === last ? `<i>🔁 ${L("Nochmal", "Again")}</i>` : ""}</button>`).join("")}</div>`;
  function over(x: SingView): string {
    if (x.stage === "pick") return `<div class="fl-card"><h1>🎤 ${L("Was singen wir?", "What shall we sing?")}</h1><p>${L("Die Silben fallen auf die Linie: Tipp genau dann auf ihre Spur. Die Melodie hört man nur, wenn ihr trefft!", "The syllables fall towards the line: tap their lane at the right moment. You can only hear the tune if you hit them!")}</p>${songs()}
      ${isHost() ? `<div class="row"><button class="btn ghost sm" data-sg="lobby">${L("Zur Lobby", "To the lobby")}</button></div>` : `<p class="hint">${L("Der Host sucht das Lied aus. Ruft laut!", "The host picks the song. Shout!")}</p>`}</div>`;
    if (x.stage !== "end" || !x.result || !song) return "";
    const r = singReview(x.result.share);
    const rows = d.state().players.filter((p) => x.hits[p.id]).map((p) => {
      const [miss, okay, perfect] = x.hits[p.id];
      return `<div>${art.bro(p.color, p.hair, 34, p.hat)}<b>${esc(p.name)}</b><span>✨ ${perfect}</span><span>👌 ${okay}</span><span>💨 ${miss}</span></div>`;
    });
    return `<div class="fl-card end"><div class="fl-res"><h1>${r.emoji} ${esc(r.name[uiLang()])}</h1><span class="chip ${x.result.share > x.result.best && x.result.best ? "good" : ""}">${song.emoji} ${esc(song.name[uiLang()])} · ${x.result.share} %${x.result.best ? (x.result.share > x.result.best ? ` · 🏆 ${L("Rekord!", "Record!")}` : ` · 🏆 ${x.result.best} %`) : ""}</span></div>
      <div class="sg-rows">${rows.join("")}</div>
      <div class="fl-boss">${art.boss(54)}<p>${qu(esc(r.say[uiLang()]))}</p></div>
      ${d.reward(x.result.share)}
      ${songs(song.id)}
      ${isHost() ? `<div class="row"><button class="btn ghost sm" data-sg="lobby">${L("Zur Lobby", "To the lobby")}</button></div>` : `<p class="hint">${L("Der Host sucht die Zugabe aus.", "The host picks the encore.")}</p>`}</div>`;
  }
  let overKey = "";
  let stageWas = "";
  function update() {
    const x = v();
    if (!x) return;
    const s = d.state();
    if (x.stage === "ready" && run !== x.startAt) {
      run = x.startAt;
      song = songOf(x.song)!;
      notes = syllables(song);
      mine = new Map();
      heard = new Set();
      for (const el of tiles.values()) el.remove();
      tiles = new Map();
      mood = 50;
      streak = step = 0;
      shownLine = -2;
      hush();
    } else if (!song && x.song) {
      // somebody who comes in the middle of a song
      run = x.startAt;
      song = songOf(x.song)!;
      notes = syllables(song);
      for (const y of notes) if (y.at < time()) heard.add(y.i), mine.set(y.i, 0);
    }
    if (x.stage === "end" && stageWas !== "end") (x.result!.share >= 55 ? sfx.clap : sfx.oops)();
    stageWas = x.stage;
    $("#sg-top").innerHTML = `<div class="logo-s">Bros Inc.<small>CALLCENTER</small></div><h2>🎤 ${song && (x.stage === "ready" || x.stage === "sing") ? esc(song.name[uiLang()]) : L("Warteschleifen-Karaoke", "Hold Music Karaoke")}</h2><span class="roomchip">${s.code}</span>${d.soundButton()}${isHost() && (x.stage === "ready" || x.stage === "sing") ? `<button class="btn xs ghost" data-sg="stop">${L("Abbrechen", "Stop")}</button>` : ""}`;
    const key = `${x.stage}${x.startAt}${s.hostId}`;
    if (key !== overKey) {
      overKey = key;
      $("#sg-over").innerHTML = over(x);
      $("#sg-over").classList.toggle("on", x.stage === "pick" || x.stage === "end");
      $("#sg-pads").inert = x.stage === "pick" || x.stage === "end";
    }
    if (x.stage === "pick") $("#sg-lyrics").innerHTML = "";
    $("#sg-crew").innerHTML = `<h3>👏 ${L("Das Publikum", "The audience")}</h3><div class="sg-mood" id="sg-mood"><b>${moodFace()}</b><div><i style="width:${mood}%"></i></div></div>${s.players.map((p) => `<div class="sg-who ${p.connected ? "" : "off"}" data-who="${p.id}">${art.bro(p.color, p.hair, 34, p.hat)}<b>${esc(p.name)}</b><span>🎤</span></div>`).join("")}`;
    d.updateChat();
    d.tickTimers();
  }
  requestAnimationFrame(frame);
  return { key: "sing", update };
}
