import { describe, expect, it } from "vitest";
import { ENDING_NAMES } from "../engine/simulate";
import { toFinishedLife, type LifeRecord } from "../records/life-store";
import { BADGES, CONTENT_IDS, LIFE_TITLES, SHOP_ENDINGS, lifeBook } from "./badges";
import { lifeTitle } from "./ending";
import { simulateLife } from "./simulate";

const lives: LifeRecord[] = Array.from({ length: 60 }, (_, i) => ({ ...toFinishedLife(simulateLife(i + 1)), id: `b:${i}`, at: i }));

describe("훈장·도감", () => {
  it("훈장은 24개 이상이고 id 가 겹치지 않는다", () => {
    expect(BADGES.length).toBeGreaterThanOrEqual(24);
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    for (const b of BADGES) expect(b.how.length).toBeGreaterThan(3);
  });

  it("기록이 없으면 훈장 0개, 있으면 첫 인생부터", () => {
    expect(lifeBook([], 100).earned).toEqual([]);
    expect(lifeBook(lives.slice(0, 1), 100).earned).toContain("first");
    expect(lifeBook(lives, 100).earned.length).toBeGreaterThan(10);
  });

  it("인생 제목 목록은 ending.ts 가 실제로 내는 제목을 모두 포함한다", () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 1500; s++) seen.add(lifeTitle(simulateLife(s)).title);
    for (const t of seen) expect(LIFE_TITLES as readonly string[]).toContain(t);
  }, 180000); // 전체 시험을 함께 돌리면 느려진다(혼자 24초)

  it("가게 결말 도감은 엔진 목록과 같고, 이야기 id 가 있다", () => {
    expect(SHOP_ENDINGS).toBe(ENDING_NAMES);
    expect(CONTENT_IDS.size).toBeGreaterThan(100);
  });

  it("진행 막대: 만난 이야기 id 는 총수를 넘지 않는다", () => {
    const b = lifeBook(lives, 300);
    for (const p of b.progress) expect(p.have).toBeLessThanOrEqual(p.total);
    expect(b.progress[2].have).toBeGreaterThan(0);
  });
});
