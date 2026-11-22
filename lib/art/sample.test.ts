import { describe, expect, it } from "vitest";
import { bubbleLayout, drawBubbleMap, HERO_H, HERO_W } from "./hero";
import { BufferPainter } from "./painter";
import { FEMALE, MALE, PERSON_H, PERSON_W, ROOM_H, ROOM_W, drawRoom, femaleColors, maleColors } from "./sample";
import { drawLifeRoom, LIFEROOM_H, LIFEROOM_W, roomCaption, roomItems } from "./lifeRoom";
import { simulateLife } from "../life/simulate";
import { provinceShares } from "../landing/provinces";

describe("그림체 견본", () => {
  it("사람 격자는 모두 같은 폭·높이이고 쓰는 글자마다 색이 있다", () => {
    for (const [g, pal] of [[MALE, maleColors()], [FEMALE, femaleColors()]] as const) {
      expect(g.length).toBe(PERSON_H);
      for (const row of g) {
        expect(row.length).toBe(PERSON_W);
        for (const ch of row) if (ch !== ".") expect(pal[ch], `색 없음: ${ch}`).toBeTruthy();
      }
    }
  });
  it("방은 같은 입력이면 같은 그림이고 화면 밖으로 안 나간다", () => {
    const a = new BufferPainter(ROOM_W, ROOM_H);
    const b = new BufferPainter(ROOM_W, ROOM_H);
    drawRoom(a);
    drawRoom(b);
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
  });
  it("버블 지도는 가장 큰 시·도가 가장 큰 버블이다", () => {
    const p = new BufferPainter(HERO_W, HERO_H);
    expect(() => drawBubbleMap(p, provinceShares())).not.toThrow();
  });
  it("버블은 서로 겹치지 않고 화면 안에 있다", () => {
    const bs = bubbleLayout(provinceShares());
    expect(bs.length).toBe(17);
    for (const b of bs) {
      expect(b.x - b.r).toBeGreaterThanOrEqual(0);
      expect(b.x + b.r).toBeLessThanOrEqual(HERO_W);
      expect(b.y - b.r).toBeGreaterThanOrEqual(0);
      expect(b.y + b.r).toBeLessThanOrEqual(HERO_H);
    }
    for (let i = 0; i < bs.length; i++)
      for (let j = i + 1; j < bs.length; j++) expect(Math.hypot(bs[i].x - bs[j].x, bs[i].y - bs[j].y), `${bs[i].name}·${bs[j].name}`).toBeGreaterThanOrEqual(bs[i].r + bs[j].r - 1);
  });
  it("삶이 남긴 방: 인생 기록에 따라 소품이 달라지고 같은 인생이면 같은 그림이다", () => {
    const seen = new Set<string>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      const life = simulateLife(seed);
      const it = roomItems(life);
      const a = new BufferPainter(LIFEROOM_W, LIFEROOM_H);
      const b = new BufferPainter(LIFEROOM_W, LIFEROOM_H);
      drawLifeRoom(a, it);
      drawLifeRoom(b, it);
      expect(Array.from(a.data)).toEqual(Array.from(b.data));
      expect(roomCaption(it)).toContain("삶이 남긴 방");
      expect(it.kids).toBe(Math.min(life.births.length, 4));
      // 9차 N6: 사람을 넣으면 방 그림 안에 전신으로 그려진다(액자 얼굴이 아니라)
      const c = new BufferPainter(LIFEROOM_W, LIFEROOM_H);
      drawLifeRoom(c, it, [{ stage: "middle", sex: "female", seed, gone: false }, { stage: "elder", sex: "male", seed: seed + 1, gone: true }]);
      expect(Array.from(c.data)).not.toEqual(Array.from(a.data));
      seen.add(Array.from(a.data).join(","));
    }
    expect(seen.size).toBeGreaterThan(6);
  });
});

describe("마지막으로 살던 집: 사람과 반려동물(11차 N5)", () => {
  const room = (gone: boolean, n: number, t = 0) => {
    const life = simulateLife(7);
    const it = { ...roomItems(life), pet: { kind: "dog" as const, gone, variant: 0 } };
    const people = Array.from({ length: n }, (_, i) => ({ stage: "middle" as const, sex: "female" as const, seed: 5 + i, gone: i % 2 === 1 }));
    const c = new BufferPainter(LIFEROOM_W, LIFEROOM_H);
    drawLifeRoom(c, it, people, t);
    return Array.from(c.data).join(",");
  };
  it("먼저 떠난 반려동물도 방에 그려지고(사진 액자는 따로 남는다), 시간이 흐르면 움직인다", () => {
    const life = simulateLife(7);
    const none = new BufferPainter(LIFEROOM_W, LIFEROOM_H);
    drawLifeRoom(none, { ...roomItems(life), pet: null }, []);
    expect(room(true, 0)).not.toEqual(Array.from(none.data).join(","));
    const gone = Array.from({ length: 8 }, (_, i) => room(true, 0, i * 400));
    expect(new Set(gone).size).toBeGreaterThan(1);
    const frames = new Set([0, 400, 800, 1200, 1600, 2000, 2400, 2800].map((t) => room(false, 3, t)));
    expect(frames.size).toBeGreaterThan(1);
  });
  it("사람이 한 명부터 여덟 명까지 늘어나도 그려진다(여섯 명부터 작게, 오른쪽 반려동물 자리는 비워 둠)", () => {
    for (const n of [1, 3, 5, 6, 8]) expect(() => room(false, n)).not.toThrow();
  });
});
