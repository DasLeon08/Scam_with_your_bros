import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { BADGES, BRANCHES, type RoomState } from "../../shared/src";

const store = new Map<string, string>();
let book: typeof import("../../client/src/handbook");
beforeAll(async () => {
  vi.stubGlobal("document", { documentElement: {}, getElementById: () => null });
  vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
});
beforeEach(async () => {
  store.clear();
  vi.resetModules();
  book = await import("../../client/src/handbook");
});

/** A quiet day at the office. */
const state = (more: Partial<Record<keyof RoomState, unknown>> = {}) =>
  ({ phase: "day", mode: "shift", branch: "office", queue: [], calls: [], hacks: [], cabinet: [], courseOffer: [], ...more }) as unknown as RoomState;

describe("the handbook", () => {
  it("is complete in both languages, and the numbers in it are right", () => {
    expect(new Set(book.PAGES.map((x) => x.id)).size).toBe(book.PAGES.length);
    expect(new Set(book.PAGES.map((x) => x.emoji)).size).toBe(book.PAGES.length);
    for (const x of book.PAGES) for (const t of [x.title, x.text]) for (const s of t) expect(s.length > 3 && !/ß/.test(s), x.id).toBe(true);
    const text = (id: string) => book.PAGES.find((x) => x.id === id)!.text;
    for (const s of text("badges")) expect(s).toContain(String(BADGES.length));
    for (const [i, lang] of (["de", "en"] as const).entries()) for (const b of Object.values(BRANCHES)) if (b.id !== "office") expect(text("branches")[i].toLowerCase()).toContain({ moon: ["mond", "moon"], ship: ["schiff", "ship"], volcano: ["vulkan", "volcano"], train: ["nachtzug", "night train"], office: ["", ""] }[b.id][lang === "de" ? 0 : 1]);
  });

  it("knows which page belongs to what is going on", () => {
    const call = { id: "c1", playerId: "me", ended: false, schemeId: "toaster" };
    expect(book.pagesOf(state(), "me")).toEqual([]);
    expect(book.pagesOf(state({ calls: [call] }), "me")).toEqual(["steps", "trust"]);
    expect(book.pagesOf(state({ calls: [call] }), "mia")).toEqual(["whisper"]);
    expect(book.pagesOf(state({ motto: {}, radio: {}, mission: {} }), "me")).toEqual(["mission", "motto", "radio"]);
    expect(book.pagesOf(state({ happening: { inspect: {} } }), "me")).toEqual(["inspection"]);
    expect(book.pagesOf(state({ happening: {} }), "me")).toEqual(["happening"]);
    expect(book.pagesOf(state({ branch: "train", queue: [{ pair: true, vip: true }] }), "me")).toEqual(["vip", "pair", "branches"]);
    const ids = new Set(book.PAGES.map((x) => x.id));
    for (const id of book.pagesOf(state({ calls: [{ ...call, story: {}, gimmick: {}, duo: {}, trade: {} }], evening: {}, finale: {}, chief: {}, moleActive: true, paul: { offer: ["x"] } }), "me")) expect(ids.has(id), id).toBe(true);
  });

  it("marks what I have met as new until I have looked, also after a reload", async () => {
    expect(book.unread()).toBe(0);
    expect(book.meet(state({ motto: {} }), "me")).toBe(true);
    expect(book.meet(state({ motto: {} }), "me")).toBe(false);
    expect(book.unread()).toBe(1);
    expect(book.bookHtml("motto")).toMatch(/id="book-motto" class="at new"/);
    vi.resetModules();
    const again = await import("../../client/src/handbook");
    expect(again.isNew("motto")).toBe(true);
    again.markRead();
    expect(again.unread()).toBe(0);
    expect(again.bookHtml("")).not.toContain('class=" new"');
    store.set("bros.book", '{"met":["nope",3,"motto"],"read":7}');
    vi.resetModules();
    expect((await import("../../client/src/handbook")).unread()).toBe(1);
  });
});
