import { describe, expect, it } from "vitest";
import { CHOICES, STORIES } from "./index";
import { styleReport } from "./style";

// 문체 검사기. 배우자 조건·분위기 방향은 0이어야 하고, 설명 끝맺음은 고칠수록 기준을 낮춘다(늘면 실패).
const EXPLAIN_MAX = 99;

describe("문체 검사기", () => {
  const r = styleReport(STORIES, CHOICES);
  it("결혼 조건 없이 아내·남편·배우자가 나오지 않는다", () => expect(r.spouseNoCond).toEqual([]));
  it("이야기 줄의 분위기와 칩 부호가 반대인 줄이 없다", () => expect(r.moodVsChip).toEqual([]));
  it(`설명으로 끝나는 끝맺음이 ${EXPLAIN_MAX}개를 넘지 않는다`, () => expect(r.explainEnd.length).toBeLessThanOrEqual(EXPLAIN_MAX));
});
