import { describe, expect, it } from "vitest";
import { PATHS } from "../engine/params";
import { formatWon } from "./format";
import { bestWhatIf, runLife, shopName } from "./play";

const O = { waitYears: 0, sideJob: false };

describe("금액 표기", () => {
  it("억·만 단위로 쓴다", () => {
    expect(formatWon(123_450_000)).toBe("1억 2,345만 원");
    expect(formatWon(-5_000_000)).toBe("−500만 원");
    expect(formatWon(100_000_000)).toBe("1억 원");
    expect(formatWon(3_000)).toBe("0원");
  });
});

describe("한 판 진행", () => {
  it("고른 선택이 기록되고, 같은 선택이면 같은 판이다", () => {
    for (const path of PATHS) {
      const a = runLife(11, path, O, {});
      const c: Record<number, number> = {};
      for (const y of a.years) if (y.card) c[y.year] = y.card.choice;
      expect(JSON.stringify(runLife(11, path, O, c))).toBe(JSON.stringify(a));
    }
  });

  it("'이 선택이 없었다면'은 선택 하나만 바꿔 통장 차이를 돌려준다", () => {
    let found = 0;
    for (let s = 1; s <= 60; s++) {
      const base = runLife(s, "cafe", O, {});
      const w = bestWhatIf(s, "cafe", O, base);
      if (!w) continue;
      found++;
      expect(w.instead).not.toBe(w.picked);
      const made: Record<number, number> = {};
      for (const y of base.years) if (y.card) made[y.year] = y.card.choice;
      const alt = runLife(s, "cafe", O, { ...made, [w.year]: w.instead });
      expect(alt.netWorthAtEnd - base.netWorthAtEnd).toBeCloseTo(w.diff, 3);
    }
    expect(found).toBeGreaterThan(30);
  });

  it("가게 이름은 같은 씨앗이면 같고 실제 상호가 아니다", () => {
    expect(shopName(5, "ai")).toBe(shopName(5, "ai"));
    for (const p of PATHS) for (let s = 0; s < 4; s++) expect(shopName(s, p)).not.toMatch(/스타벅스|네이버|배민|토스/);
  });
});

describe("길 뽑기", () => {
  it("같은 씨앗이면 같은 길이고, 여러 씨앗에서 네 길이 고르게 나온다", async () => {
    const { pickPath } = await import("./play");
    const count: Record<string, number> = {};
    for (let s = 1; s <= 4000; s++) {
      const p = pickPath(s);
      expect(pickPath(s)).toBe(p);
      count[p] = (count[p] ?? 0) + 1;
    }
    for (const p of PATHS) expect(count[p]).toBeGreaterThan(850);
  });
});
