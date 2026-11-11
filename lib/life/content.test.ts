// 콘텐츠 검사기 시험: 이야기 파일이 규칙(변주 3개 이상, 슬롯, 숫자 금지, 효과 범위, 근거 data id, heavy 규칙)을 지키는지.
import { describe, expect, it } from "vitest";
import { CHOICES, STORIES } from "./content";
import { areaOf, fill } from "./content/pick";
import type { SCtx } from "./content/types";
import { validateContent } from "./content/validate";
import { choice, story } from "./content/define";

const ctx: SCtx = {
  age: 3, sex: "female", status: "baby", marital: "single", children: 0, owner: false, sido: "경기", region: "경기 화성시", area: "metro", quintile: 3,
  family: { order: 2, parent: "dual", youngerAt: 4, youngerSex: "male", elderSex: "male", elderName: "도윤", youngerName: "민준", grand: true }, yin: 0, name: "서연", mem: new Map(), job: null, shop: null, kidAge: null, mYears: 0,
  cast: { 친구: "민재", 상사: "박 팀장", 동기: "유진", 거래처: "행복상회 최 사장님", 반려: "콩이", 선배: "한 선배", 전우: "재혁" },
  money: { 월급: "250만 원", 통장: "1,200만 원", 밀린돈: "500만 원", 가게: "온기카페" },
};

describe("콘텐츠 검사기", () => {
  it("실제 콘텐츠는 검사를 통과한다", () => {
    expect(validateContent(STORIES, CHOICES)).toEqual([]);
  });

  it("분량: 0~12세 줄 풀, 군대 풀, 선택이 약속한 만큼 있다", () => {
    const inRange = (lo: number, hi: number) => STORIES.filter((d) => d.ages[0] >= lo && d.ages[1] <= hi && d.tags[0] !== undefined);
    expect(inRange(0, 12).length).toBeGreaterThanOrEqual(75);
    expect(STORIES.filter((d) => d.when?.status?.includes("military")).length).toBeGreaterThanOrEqual(12); // 군대 개편(2026-11-11): 비슷한 줄을 줄여 21줄에서 13줄로
    expect(CHOICES.filter((d) => d.when?.status?.includes("military")).length).toBeGreaterThanOrEqual(3);
    expect(CHOICES.some((d) => d.major && d.at === 2)).toBe(true);
  });

  it("고장 난 콘텐츠를 잡아낸다", () => {
    const bad = [
      story("x1", ["가족"], [0, 1], ["하나", "둘"]), // 변주 부족
      story("x2", ["가족"], [0, 1], ["{없는슬롯} 하나", "둘", "셋"]), // 모르는 슬롯
      story("x3", ["가족"], [0, 1], ["올해 90%가 그렇습니다", "둘", "셋"]), // 숫자
      story("x4", ["가족"], [0, 1], ["하나", "둘", "셋"], { fx: { mind: 50 } }), // 효과 범위
      story("x5", ["가족"], [0, 1], ["하나", "둘", "셋"], { note: { id: "no.such.id", text: () => "문장입니다" } }), // 없는 data id
      story("x6", ["마음"], [0, 1], ["힘든 일이 있었습니다", "둘", "셋"], { heavy: true }), // heavy 줄의 도움은 접힘 줄이 맡는다(본문에 안 적는다)
      story("x7", ["마음"], [0, 1], ["도움을 청할 수 있습니다", "피를 흘렸습니다 도움", "도움"], { heavy: true }), // heavy 장면
    ];
    const probs = validateContent(bad, [choice("L2", "y1", ["가족"], [0, 1], "제목", "본문", [{ label: "하나", line: "문장", tone: "plain", fx: {} }], 3)]);
    for (const k of ["x1: 변주", "{없는슬롯}", "숫자", "효과 범위", "no.such.id", "x7#1: heavy인데 장면", "y1: 선택지", "y1: def"]) expect(probs.some((p) => p.includes(k)), k).toBe(true);
  });

  it("슬롯과 조사가 자연스럽게 채워진다", () => {
    expect(fill("{이름}(이)가 {동네}에서 {동생}(을)를 만났습니다.", ctx)).toBe("서연이 화성시에서 남동생 민준을 만났습니다.");
    expect(fill("{이름}(은)는 {손위}(과)와 {집}(으)로 갔습니다.", { ...ctx, name: "시우" })).toBe("시우는 오빠 도윤과 아파트로 갔습니다.");
    expect(areaOf("전남 신안군")).toBe("rural");
    expect(areaOf("서울 강남구")).toBe("metro");
    expect(areaOf("부산 해운대구")).toBe("city");
  });

  it("모든 이야기 문장이 채워진 뒤에도 슬롯·괄호가 남지 않는다", () => {
    for (const d of STORIES) for (const v of d.variants) expect(fill(v, ctx), d.id).not.toMatch(/[{}]|\([가-힣]+\)/);
  });
});

describe("개인 숫자 자리(S3)", () => {
  it("월급·통장·밀린 돈·가게 자리가 이 사람의 값으로 채워진다", () => {
    const body = (id: string) => fill(CHOICES.find((c) => c.id === id)!.body, ctx);
    expect(body("wkc_unpaid_wage")).toContain("밀린 돈이 500만 원이 됐습니다");
    expect(body("wkc_save")).toContain("월급 250만 원이 들어왔습니다");
    expect(body("y_c_friend_loan")).toContain("1,200만 원뿐입니다");
    expect(body("sx_close_think")).toContain("온기카페가 몇 달째");
  });
});
