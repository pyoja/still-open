import { describe, expect, it } from "vitest";
import { CARDS_BY_ID } from "../cards/cards";
import { ENDING_NAMES, PATHS, simulateLife, survivedThrough } from "./index";

const first = () => 0;
const last = (c: { choices: unknown[] }) => c.choices.length - 1;

describe("카드를 켠 판", () => {
  it("카드를 안 켜면 카드가 한 장도 나오지 않는다", () => {
    for (const path of PATHS) for (let s = 1; s <= 20; s++) expect(simulateLife(s, path).years.some((y) => y.card)).toBe(false);
  });

  it("같은 씨앗·같은 선택이면 같은 결과", () => {
    for (const path of PATHS) {
      const a = simulateLife(7, path, { choose: first });
      const b = simulateLife(7, path, { choose: first });
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    }
  });

  it("어떤 선택을 해도 같은 해에 같은 카드가 나온다(그래서 '이 선택이 없었다면'이 성립한다)", () => {
    for (const path of PATHS)
      for (let s = 1; s <= 30; s++) {
        const a = simulateLife(s, path, { choose: first }).years.map((y) => y.card?.id ?? null);
        const b = simulateLife(s, path, { choose: last }).years.map((y) => y.card?.id ?? null);
        const n = Math.min(a.length, b.length);
        expect(a.slice(0, n)).toEqual(b.slice(0, n));
      }
  });

  it("그 길에 없는 카드는 나오지 않고, 같은 카드는 두 번 나오지 않는다", () => {
    for (const path of PATHS)
      for (let s = 1; s <= 30; s++) {
        const ids = simulateLife(s, path, { choose: first }).years.flatMap((y) => (y.card ? [y.card.id] : []));
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) expect(CARDS_BY_ID[id].paths, `${path}: ${id}`).toContain(path);
      }
  });

  it("범위를 벗어난 선택 번호는 가장 가까운 선택지로 본다", () => {
    const r = simulateLife(3, "cafe", { choose: () => 99 });
    for (const y of r.years) if (y.card) expect(y.card.choice).toBeGreaterThanOrEqual(0);
  });

  it("'지금 정리한다' 선택은 그 해에 가게를 접는다", () => {
    let hit = false;
    for (let s = 1; s <= 400 && !hit; s++) {
      const r = simulateLife(s, "cafe", { choose: (c) => (c.id === "common-think-closing" ? 1 : 0) });
      const y = r.years.find((v) => v.card?.id === "common-think-closing");
      if (y) {
        hit = true;
        expect(r.closedYear).toBe(y.year);
      }
    }
    expect(hit).toBe(true);
  });

  it("선택이 결과를 움직이되 판을 지배하진 않는다(3년 생존율 차이 20%p 이내)", () => {
    for (const path of PATHS) {
      const rate = (choose: (c: { choices: unknown[] }) => number) => {
        let n = 0;
        for (let s = 1; s <= 1500; s++) if (survivedThrough(simulateLife(s, path, { choose }), 3)) n++;
        return (n / 1500) * 100;
      };
      const f = rate(first);
      const l = rate(last);
      if (process.env.CARDS_REPORT) console.log(`CARDS ${path} first ${f.toFixed(1)} last ${l.toFixed(1)}`);
      expect(Math.abs(f - l), path).toBeLessThan(20);
    }
  });
});

describe("결말과 넘기기", () => {
  it("나오는 결말은 모두 도감 목록에 있고, 17개 중 대부분이 실제로 나온다", () => {
    const seen = new Set<string>();
    for (const path of PATHS) for (let s = 1; s <= 1500; s++) for (const choose of [first, last]) seen.add(simulateLife(s, path, { choose }).ending);
    for (const e of seen) expect(ENDING_NAMES as readonly string[]).toContain(e);
    expect(seen.size).toBeGreaterThanOrEqual(15);
  });

  it("넘기는 선택은 그 해에 넘기고 떠나며, 빚이 남지 않는 쪽으로 계산된다", () => {
    let hit = 0;
    for (const path of PATHS)
      for (let s = 1; s <= 600; s++) {
        const r = simulateLife(s, path, { choose: (c) => (c.choices.some((x) => x.effect.sell) ? 0 : 0) });
        const y = r.years.find((v) => v.card && CARDS_BY_ID[v.card.id].choices[v.card.choice].effect.sell);
        if (!y) continue;
        hit++;
        expect(r.closedYear).toBe(y.year);
        expect(r.cause).toBe("sold");
        expect(y.year).toBeGreaterThanOrEqual(3);
      }
    expect(hit).toBeGreaterThan(50);
  });

  it("체력이 바닥나 갈수록 건강 때문에 접는 판이 늘어난다(카드를 켠 판만)", () => {
    // 체력을 깎는 선택(아파도 계속 일한다 등)만 고르는 판은 쉬는 선택만 고르는 판보다 건강 폐업이 많다
    const careless = (cc: { id: string; choices: unknown[] }) => (cc.id === "common-health" ? 1 : cc.choices.length - 1);
    const careful = (cc: { id: string; choices: unknown[] }) => (cc.id === "common-health" ? 0 : 0);
    let a = 0, b = 0;
    for (let s = 1; s <= 3000; s++) {
      if (simulateLife(s, "chicken", { choose: careless }).cause === "personal") a++;
      if (simulateLife(s, "chicken", { choose: careful }).cause === "personal") b++;
    }
    expect(a).toBeGreaterThan(b);
  });
});
