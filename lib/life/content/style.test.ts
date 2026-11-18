import { describe, expect, it } from "vitest";
import { CHOICES, STORIES } from "./index";
import { allLines, COMFORT_TWIST, longLines, MAX_SENTENCES, MAX_SENTENCE_LEN, styleReport } from "./style";

// 문체 검사기. 배우자 조건·분위기 방향은 0이어야 하고, 설명 끝맺음은 고칠수록 기준을 낮춘다(늘면 실패).
const EXPLAIN_MAX = 0;

describe("문체 검사기", () => {
  const r = styleReport(STORIES, CHOICES);
  it("결혼 조건 없이 아내·남편·배우자가 나오지 않는다", () => expect(r.spouseNoCond).toEqual([]));
  it("이야기 줄의 분위기와 칩 부호가 반대인 줄이 없다", () => expect(r.moodVsChip).toEqual([]));
  it(`설명으로 끝나는 끝맺음이 ${EXPLAIN_MAX}개를 넘지 않는다`, () => expect(r.explainEnd.length).toBeLessThanOrEqual(EXPLAIN_MAX));
  it("선택 직후 줄이 다른 선택지의 말을 담지 않는다", () => expect(r.optionEcho).toEqual([]));
  it("이름 있는 조연은 두 곳 이상에서 다시 불린다", () => expect(r.castOnce).toEqual([]));
  it("친해졌다, 단짝이 됐다 같은 낱말은 만남이나 친해짐 단계 줄에서만 쓴다", () => expect(r.castStage).toEqual([]));
  it("군대와 공장 낱말은 그 처지 조건이 있는 줄에서만 쓴다", () => expect(r.settingWord).toEqual([]));
});

// 슬픈 줄(tone bad)의 위로 반전은 쓰지 않는다. 슬픔은 물건 하나로 담담히 둔다.
describe("위로 반전", () => {
  it("tone이 bad인 이야기 줄에 슬픔을 곧바로 뒤집는 말이 없다", () => {
    const hits = STORIES.flatMap((d) => d.variants.map((v, i) => ({ v, tone: d.vtone?.[i] ?? d.tone, at: `${d.id}#${i}` })))
      .filter((x) => x.tone === "bad" && COMFORT_TWIST.test(x.v)).map((x) => x.at);
    expect(hits).toEqual([]);
  });
});

// 한 줄 최대 두 문장, 한 문장 글자 수 상한(style.ts의 MAX_SENTENCES, MAX_SENTENCE_LEN).

describe("한 줄 길이", () => {
  it(`한 줄은 ${MAX_SENTENCES}문장 이하, 한 문장은 ${MAX_SENTENCE_LEN}자 이하`, () => expect(longLines(allLines(STORIES, CHOICES))).toEqual([]));
});
