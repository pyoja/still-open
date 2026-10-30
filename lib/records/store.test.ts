import { describe, expect, it } from "vitest";
import { ENDING_NAMES, simulateLife } from "../engine/simulate";
import { PATHS } from "../engine/params";
import { runLife } from "../game/play";
import { MEDALS, addRun, book, clearGame, clearRuns, exportRuns, loadGame, loadRuns, makeRecord, saveGame, type StorageLike } from "./store";

const mem = (): StorageLike => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};
const O = { waitYears: 0, sideJob: false };
const rec = (seed: number, path: (typeof PATHS)[number], daily?: string) => makeRecord(runLife(seed, path, O, {}), seed, `2026-10-30T00:00:${String(seed % 60).padStart(2, "0")}Z`, daily);

describe("내 기록", () => {
  it("결말 이름 목록은 엔진이 실제로 내는 결말을 모두 포함한다", () => {
    const seen = new Set<string>();
    for (const p of PATHS) for (let s = 1; s <= 400; s++) seen.add(simulateLife(s, p).ending);
    for (const e of seen) expect(ENDING_NAMES as readonly string[]).toContain(e);
  });

  it("저장·불러오기·지우기·내보내기, 깨진 값은 빈 기록으로", () => {
    const s = mem();
    expect(loadRuns(s)).toEqual([]);
    addRun(s, rec(1, "cafe"));
    addRun(s, rec(2, "chicken"));
    expect(loadRuns(s).map((r) => r.seed)).toEqual([2, 1]);
    expect(JSON.parse(exportRuns(s))).toHaveLength(2);
    clearRuns(s);
    expect(loadRuns(s)).toEqual([]);
    s.setItem("born-in-korea:runs", "{깨짐");
    expect(loadRuns(s)).toEqual([]);
  });

  it("같은 기록은 두 번 쌓이지 않고 200개까지만 남긴다", () => {
    const s = mem();
    const r = rec(3, "ai");
    addRun(s, r);
    addRun(s, r);
    expect(loadRuns(s)).toHaveLength(1);
    for (let i = 0; i < 210; i++) addRun(s, { ...r, id: `x${i}` });
    expect(loadRuns(s)).toHaveLength(200);
  });

  it("하던 판을 저장하고 이어서 할 수 있다", () => {
    const s = mem();
    expect(loadGame(s)).toBeNull();
    saveGame(s, { seed: 5, waitYears: 1, sideJob: false, choices: { 1: 2 }, year: 3, phase: "card" });
    expect(loadGame(s)?.year).toBe(3);
    clearGame(s);
    expect(loadGame(s)).toBeNull();
  });

  it("도감과 훈장이 기록에서 계산된다", () => {
    expect(MEDALS).toHaveLength(12);
    expect(book([]).medals).toEqual([]);
    const runs = PATHS.flatMap((p, i) => [rec(10 + i, p, i === 0 ? "2026-10-30" : undefined)]);
    const b = book(runs);
    expect(b.medals).toContain("first");
    expect(b.medals).toContain("four");
    expect(b.medals).toContain("daily");
    expect(b.stats.size).toBeGreaterThan(8);
    expect(b.endings.size).toBeGreaterThan(0);
    expect(b.longest).not.toBeNull();
  });

  it("기록의 통계 id는 모두 실제 데이터에 있다", async () => {
    const { loadAll } = await import("../../data/load");
    const ids = new Set(loadAll().map((x) => x.datum.id));
    for (let s = 1; s <= 30; s++) for (const id of rec(s, PATHS[s % 4]).statIds) expect(ids.has(id), id).toBe(true);
  });
});
