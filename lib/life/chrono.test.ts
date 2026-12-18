import { describe, expect, it } from "vitest";
import { chronoRank } from "./chrono";
import { simulateLife } from "./simulate";

// 입시 줄 시간순 시험(2026-12-18): 수능 날 아침 → 수능 마치고 → 졸업식 → 합격 발표 기다림 → 합격 발표 결과.
// 19세뿐 아니라 모든 나이의 모든 해에서 입시 줄의 순서가 거꾸로 가지 않는지 본다.
const N = Number(process.env.CHRONO_N ?? (process.env.DEEP_TEST ? 3000 : 1000));

describe("입시 줄 시간순", () => {
  it("모든 해에서 입시 줄이 시간순이고, 순서를 다룰 만한 해가 충분히 있다", () => {
    let tested = 0;
    const bad: string[] = [];
    for (let seed = 1; seed <= N; seed++) {
      for (const row of simulateLife(seed).rows) {
        const ranks = row.story.map((l) => chronoRank(l)).filter((r): r is number => r !== undefined);
        if (ranks.length >= 2) tested++;
        for (let i = 1; i < ranks.length; i++) if (ranks[i] < ranks[i - 1]) { bad.push(`seed ${seed} age ${row.age}: ${row.story.map((l) => l.id).join(">")}`); break; }
      }
    }
    expect(bad.slice(0, 3)).toEqual([]);
    expect(tested).toBeGreaterThan(N / 2);
  });
});
