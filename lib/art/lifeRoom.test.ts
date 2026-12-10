import { describe, expect, it } from "vitest";
import { LIFEROOM_W, PERSON_SPAN, peopleRow, peopleSpots } from "./lifeRoom";
import { PET_BOX } from "./pets";

describe("결말 방 사람 줄", () => {
  it("반려동물 자리를 비운 채 1~8명이 모두 그 왼쪽에 선다", () => {
    for (const kind of Object.keys(PET_BOX) as (keyof typeof PET_BOX)[]) {
      const petW = PET_BOX[kind].w * 2 + 8;
      for (let n = 1; n <= 8; n++) {
        const { step, x0, avail } = peopleRow(n, petW);
        expect(avail).toBe(LIFEROOM_W - petW);
        expect(x0).toBeGreaterThanOrEqual(0);
        expect(x0 + step * n).toBeLessThanOrEqual(LIFEROOM_W - petW);
      }
    }
  });
});

import { scaledPainter } from "./lifeRoom";

describe("확대 그리기(12차 짝눈)", () => {
  it("한 칸짜리 점은 위치의 홀짝과 상관없이 같은 크기다", () => {
    for (const k of [1.25, 1.5]) {
      const seen = new Set<string>();
      const base = { width: 400, height: 200, glow: () => {}, rect: (_x: number, _y: number, w: number, h: number) => { seen.add(`${w}x${h}`); } };
      const sp = scaledPainter(base as never, k, 10, 20);
      for (let x = 0; x < 12; x++) for (let y = 0; y < 12; y++) sp.rect(x, y, 1, 1, "#000");
      expect(seen.size).toBe(1);
    }
  });
});

import { avatarSize } from "./avatar";
import { drawLifeRoom, type HobbyKind, type RoomItems } from "./lifeRoom";

describe("결말 방 겹침과 격자(2026-12-02)", () => {
  it("1.25배, 1.5배로 키워도 점 사이에 틈이 없다", () => {
    for (const k of [1.25, 1.5]) {
      const cov = new Set<string>();
      const base = { width: 400, height: 200, glow: () => {}, rect: (x: number, y: number, w: number, h: number) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) cov.add(`${x + i},${y + j}`); } };
      const sp = scaledPainter(base as never, k, 0, 0);
      for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) sp.rect(x, y, 1, 1, "#000");
      const end = Math.round(16 * k);
      for (let x = 0; x < end; x++) for (let y = 0; y < end; y++) expect(cov.has(`${x},${y}`), `${k}배 ${x},${y}`).toBe(true);
    }
  });

  it("취미 물건과 지팡이는 가장 큰 사람의 머리보다 위에서 끝난다", () => {
    const items: RoomItems = {
      home: "villa", married: false, divorced: false, widowed: false, kids: 0, college: false, military: false, wealth: 0, elder: false,
      companies: [], shops: [], lover: false, friend: false, coworker: false, pet: null, hobbies: [], retired: false, pension: false, car: false,
    } as unknown as RoomItems;
    const record = (it: RoomItems) => {
      const out: string[] = [];
      drawLifeRoom({ width: 320, height: 180, glow: () => {}, rect: (x: number, y: number, w: number, h: number) => { out.push(`${x},${y},${w},${h}`); } } as never, it);
      return out;
    };
    const plain = new Set(record(items));
    const tallest = Math.max(...(["young", "middle", "elder", "teen"] as const).map((s) => avatarSize(s).h));
    const headTop = 176 - tallest * 2; // 방 사람은 두 배로 그린다
    const kinds: HobbyKind[] = ["hike", "camera", "ball", "music", "books"];
    for (const a of kinds) for (const b of kinds) {
      for (const extra of record({ ...items, hobbies: [a, b], elder: true })) {
        if (plain.has(extra)) continue;
        const [, y, , hh] = extra.split(",").map(Number);
        expect(y + hh, `${a}, ${b}`).toBeLessThanOrEqual(headTop);
      }
    }
  });
});

describe("붐비는 방(2026-12-10)", () => {
  it("1~8명 모두 같은 줄 사람끼리 팔이 겹치지 않고, 방 밖이나 반려동물 자리로 나가지 않는다", () => {
    const widths = [0, ...Object.values(PET_BOX).map((b) => b.w * 2 + 8)];
    for (const petW of widths) for (let n = 1; n <= 8; n++) {
      const spots = peopleSpots(Array.from({ length: n }, () => 34), petW);
      for (const back of [true, false]) {
        const xs = spots.filter((s) => s.back === back).map((s) => s.cx).sort((a, b) => a - b);
        xs.slice(1).forEach((x, i) => expect(x - xs[i], `${n}명 ${petW}`).toBeGreaterThanOrEqual(PERSON_SPAN));
        for (const x of xs) {
          expect(x - PERSON_SPAN / 2).toBeGreaterThanOrEqual(0);
          expect(x + PERSON_SPAN / 2).toBeLessThanOrEqual(LIFEROOM_W - petW);
        }
      }
    }
  });
});
