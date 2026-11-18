// 박사 졸업 때도 취업 갈림길 카드가 뜬다(2026-11-18 사용자: 박사 과정 중 집을 사자 선택 없이 합격통지서가 옴)
import { describe, expect, it } from "vitest";
import { gradEvent } from "./edu";
import { lifeRun, simulateLife } from "./simulate";

describe("박사 졸업 카드", () => {
  it("대학원 선택지 없이 바로 취업과 대기업 공채 준비만 있다", () => {
    const e = gradEvent(2, "공학", true);
    expect(e.title).toBe("박사 졸업이 다가옵니다");
    expect(e.options.map((o) => o.label)).toEqual(["바로 취업한다", "대기업 공채를 준비한다"]);
  });

  it("박사를 마치는 인생은 첫 일자리 통지서보다 먼저 졸업 카드가 나온다", () => {
    let seed = 1;
    while (simulateLife(seed).edu?.degree !== 2) seed++;
    const gen = lifeRun(seed, { interactive: true });
    const seen: string[] = [];
    let r = gen.next();
    while (!r.done) {
      const v = r.value;
      if (v.kind === "event" && v.event.id === "grad") seen.push(v.event.title);
      if (v.kind === "notice") { seen.push("notice"); break; }
      r = gen.next(undefined as never);
    }
    expect(seen.indexOf("박사 졸업이 다가옵니다")).toBeGreaterThanOrEqual(0);
    expect(seen.indexOf("박사 졸업이 다가옵니다")).toBeLessThan(seen.indexOf("notice"));
  }, 60000);
});
