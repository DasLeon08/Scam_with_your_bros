import { describe, expect, it } from "vitest";
import { AUDIENCE, REVIEWS, SING, SONGBOOK, applause, judgeTap, pack, singReview, songOf, songSeconds, syllables, type GameEvent, type RoomState } from "../../shared/src";
import { SmartBrain } from "../../server/src/brain";
import { GameEngine } from "../../server/src/engine";

function room(names: string[]) {
  let t = 1_000_000;
  let last: RoomState | null = null;
  const sung: Extract<GameEvent, { kind: "sing" }>[] = [];
  const eng = new GameEngine("K7QX2", { now: () => t, random: () => 0.1, brain: new SmartBrain(), season: () => null, send: () => {}, broadcast: (m) => { if (m.t === "state") last = JSON.parse(JSON.stringify(m.state)); if (m.t === "event" && m.event.kind === "sing") sung.push(m.event); } });
  const ids = names.map((name) => eng.join({ name, color: "", hair: "" })!.id);
  const go = async (msg: object, who = 0) => { await eng.handle(ids[who], msg as never); eng.flush(); };
  const g = {
    eng, ids, go, sung, state: () => last!, view: () => last!.sing!,
    wait: (s: number) => { t += s * 1000; eng.tick(); eng.flush(); },
    async start(song: string) { await go({ t: "settings", mode: "sing" }); await go({ t: "start" }); await go({ t: "sing", do: "song", id: song }); },
    /** To this second of the song. */
    to: (s: number) => { t = g.view().startAt + s * 1000; eng.tick(); eng.flush(); },
    /** Everybody sings all of it, this well. */
    async perform(q: 0 | 1 | 2) {
      for (const s of syllables(songOf(g.view().song)!)) {
        g.to(s.at + 0.05);
        const part = g.view().parts[s.line];
        for (const [n, id] of ids.entries()) if (!part || part === id) await go({ t: "sing", do: "hit", i: s.i, q }, n);
      }
      g.to(songSeconds(songOf(g.view().song)!) + SING.after + 0.1);
    },
  };
  return g;
}

describe("the songs", () => {
  it("both languages have a syllable for every note, and nobody has to tap faster than possible", () => {
    for (const song of SONGBOOK) {
      expect(song.chords).toHaveLength(song.lines.length * 2);
      const all = syllables(song);
      for (const [k, l] of song.lines.entries()) for (const lang of ["de", "en"] as const) {
        expect(l.text[lang].split(/[ -]/), `${song.id} ${lang}: ${l.text[lang]}`).toHaveLength(l.notes.length);
        expect(l.text[lang]).not.toMatch(/ß/);
        // put together again it's the line
        expect(all.filter((s) => s.line === k).map((s) => s.text[lang] + (s.joined[lang] ? "" : " ")).join("").trim()).toBe(l.text[lang].replaceAll("-", ""));
      }
      for (const [i, s] of all.entries()) {
        expect(s.i).toBe(i);
        if (i) expect(s.at - all[i - 1].at, `${song.id} ${i}`).toBeGreaterThan(SING.okay * 1.35);
        expect(s.midi).toBeGreaterThan(55);
        expect(s.midi).toBeLessThan(86);
      }
      const lanes = [0, 1, 2].map((l) => all.filter((s) => s.lane === l).length);
      expect(Math.min(...lanes), `${song.id} ${lanes}`).toBeGreaterThan(all.length / 8);
      // higher notes are never further left
      for (const a of all) for (const b of all) if (a.midi < b.midi) expect(a.lane).toBeLessThanOrEqual(b.lane);
      // on the first beat of a bar the tune belongs to the chord
      for (const [k, l] of song.lines.entries()) for (const [pos, midi] of l.notes) if (pos % song.bar === 0) expect(song.chords[k * 2 + pos / song.bar].map((x) => x % 12), `${song.id} line ${k}`).toContain(midi % 12);
      expect(songSeconds(song)).toBeGreaterThan(30);
      expect(songSeconds(song)).toBeLessThan(50);
      expect(song.lines.some((l) => l.all) && song.lines.some((l) => !l.all)).toBe(true);
    }
  });

  it("judges the beat, and the audience has an opinion about everything", () => {
    expect([0, 0.08, -0.08, 0.15, -0.19, 0.25].map(judgeTap)).toEqual([2, 2, 2, 1, 1, 0]);
    expect(applause(0, 0)).toBe(50);
    expect(applause(0, 40)).toBeLessThan(15);
    expect(applause(80, 40)).toBeGreaterThan(85);
    expect(REVIEWS.map((r) => singReview(r.from).name.de)).toEqual(REVIEWS.map((r) => r.name.de));
    for (const id of AUDIENCE) expect(pack("de").persona(id), id).toBeTruthy();
  });
});

describe("on stage", () => {
  it("two Bros take turns, sing the chorus together, and get what they deserve", async () => {
    const g = room(["Leon", "Mia"]);
    await g.start("hold");
    const song = songOf("hold")!;
    expect(g.view()).toMatchObject({ stage: "ready", song: "hold" });
    g.view().parts.forEach((p, k) => (song.lines[k].all ? expect(p).toBe("") : expect(g.ids).toContain(p)));
    const own = g.view().parts.filter(Boolean);
    expect(own.filter((x) => x === g.ids[0]).length).toBe(own.filter((x) => x === g.ids[1]).length + (own.length % 2));
    await g.perform(2);
    expect(g.view()).toMatchObject({ stage: "end", result: { share: 100, best: 0 } });
    expect(g.sung.at(-1)!.applause).toBeGreaterThan(90);
    const round = g.state().game;
    await g.go({ t: "sing", do: "song", id: "hold" });
    expect(g.state().game).toBe(round + 1);
    await g.perform(1);
    expect(g.view().result).toEqual({ share: 50, best: 100 });
    await g.go({ t: "sing", do: "lobby" });
    expect(g.state()).toMatchObject({ phase: "lobby", sing: null });
  });

  it("alone everything is mine, and silence is tomatoes", async () => {
    const g = room(["Leon"]);
    await g.start("goldfish");
    expect(g.view().parts.every((p) => p === "")).toBe(true);
    g.to(songSeconds(songOf("goldfish")!) + SING.after + 0.1);
    expect(g.view()).toMatchObject({ stage: "end", result: { share: 0 } });
    expect(singReview(0).emoji).toBe("🍅");
  });

  it("nobody sings for somebody else, twice, too early or out of the blue; whoever leaves leaves their lines to all", async () => {
    const g = room(["Leon", "Mia"]);
    await g.start("hold");
    const song = songOf("hold")!;
    const hit = (i: unknown, q: unknown, who = 0) => g.go({ t: "sing", do: "hit", i, q }, who);
    await hit(0, 2); // the band hasn't started yet
    const first = g.view().parts[0] === g.ids[0] ? 0 : 1;
    g.to(0.1);
    await hit(0, 2, 1 - first);
    for (const bad of [-1, 999, "x", null, 0.5]) await hit(bad, 2, first);
    await hit(50, 2, first); // that comes much later
    expect(g.sung).toHaveLength(0);
    await hit(0, 7, first); // nonsense is a miss
    await hit(0, 2, first);
    expect(g.sung).toHaveLength(1);
    expect(g.sung[0]).toMatchObject({ i: 0, q: 0, playerId: g.ids[first] });
    await g.go({ t: "sing", do: "song", id: "quota" }); // not in the middle of a song
    await g.go({ t: "sing", do: "stop" }, 1);
    expect(g.view()).toMatchObject({ stage: "sing", song: "hold" });
    g.eng.disconnect(g.ids[1]);
    g.eng.flush();
    expect(g.view().parts).toEqual(song.lines.map((_, k) => (g.view().parts[k] === g.ids[0] ? g.ids[0] : "")));
    await g.go({ t: "sing", do: "stop" });
    expect(g.view().stage).toBe("pick");
    await g.go({ t: "sing", do: "song", id: "constructor" });
    expect(g.view().stage).toBe("pick");
  });
});
