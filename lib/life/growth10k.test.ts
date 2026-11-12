// 희귀 성장 결말(작은 가게가 회사가 된 사람) 1만 판 측정. 오래 걸려 REPORT=1 일 때만 돈다.
// REPORT=1 npx vitest run lib/life/growth10k.test.ts
// 성장 확률은 통계가 아닌 게임 가정값(params.ts shopGrowChance, D등급)이고, 이 시험은 그 값이 1만 판 기준 0% 초과 1% 미만인지 지킨다.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lifeTitle } from "./ending";
import { simulateLife } from "./simulate";

const TITLE = "작은 가게가 회사가 된 사람";

describe.skipIf(!process.env.REPORT)("희귀 성장 결말 1만 판", () => {
  it("성장 결말 비율이 0% 초과 1% 미만이다", () => {
    const N = 10000;
    let n = 0;
    for (let s = 1; s <= N; s++) if (lifeTitle(simulateLife(s)).title === TITLE) n++;
    const pct = (n / N) * 100;
    const msg = `성장 결말 ${n}판 / ${N}판 = ${pct.toFixed(2)}%`;
    if (process.env.REPORT_OUT) writeFileSync(process.env.REPORT_OUT, msg);
    else console.log(msg);
    expect(n).toBeGreaterThan(0);
    expect(pct).toBeLessThan(1);
  }, 1_200_000);
});

describe("희귀 성장 줄기", () => {
  // 씨앗 1~300 가운데 회사가 된 판마다 단계 줄, 오른 소득, 결말이 이어지는지 본다
  it("회사가 된 판은 단계 줄 셋, 오른 소득, 드문 결말 표시를 갖는다", () => {
    const grown = Array.from({ length: 300 }, (_, i) => simulateLife(i + 1)).filter((l) => l.grown);
    expect(grown.length).toBeGreaterThan(0);
    for (const l of grown) {
      const ids = l.rows.flatMap((r) => r.story.map((x) => x.id));
      for (const id of ["shop_grow_hire", "shop_grow_desk", "shop_grow_corp"]) expect(ids, `씨앗 ${l.seed}`).toContain(id);
      const g = l.grown!;
      const before = l.rows.find((r) => r.age === g.corpAge - 5)!.income;
      const after = l.rows.find((r) => r.age === g.corpAge)!.income;
      expect(after, `씨앗 ${l.seed}`).toBeGreaterThan(before * 1.3);
      const t = lifeTitle(l);
      expect(t.title).toBe(TITLE);
      expect(t.why).toContain("드문 결말(게임 가정값)");
    }
  }, 600000);
});
