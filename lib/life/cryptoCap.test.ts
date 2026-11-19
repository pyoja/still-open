import { describe, expect, it } from "vitest";
import { CRYPTO_CAP, assetStats, yearReturns } from "./invest";
import { createRng } from "../engine/rng";

describe("가상자산 상한(8차 D5)", () => {
  it("assetStats 평균은 상한 이하의 해만으로 계산돼 상한 이상 값이 없다", () => {
    const t = assetStats("crypto");
    expect(t.avg).toBeLessThanOrEqual(CRYPTO_CAP);
  });
  it("yearReturns의 가상자산 수익률은 상한을 넘지 않는다", () => {
    for (let s = 1; s <= 300; s++) {
      expect(yearReturns(createRng(s)).ret.crypto).toBeLessThanOrEqual(CRYPTO_CAP);
    }
  });
});
