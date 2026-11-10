// 엔진을 고칠 때 "원래 인생이 그대로인지" 지키는 지문. 일부러 바꿨다면 새 값으로 갱신한다.
import { describe, expect, it } from "vitest";
import { simulateLife } from "./simulate";

function fingerprint(): string {
  let h = 2166136261;
  for (let seed = 1; seed <= 300; seed++) {
    const l = simulateLife(seed);
    const s = [l.region, l.sex, l.quintile, l.deathAge, l.cause, l.marriages.length, l.divorces.length, l.births.length, l.rows.reduce((a, r) => a + r.income, 0), l.rows.filter((r) => r.owner).length].join("|");
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  }
  return h.toString(16);
}

describe("인생 엔진 기준 지문", () => {
  it("씨앗 1~300의 인생이 이전과 같다", () => {
    // 2026-11-10 일부러 바꿈(5차): 이야기 흐름 고치기. 선택 간격 통합(한 해 한 장, 갈림길과 이어지는 이야기와 정해진 나이 선택도 간격을 받음), 대기업 불합격 뒤 해마다 선택(자동 입사 제거), 창업 대출과 창업 뒤 3년 채무 조정 없음, 군 복무 중 군 풀과 예외만.
    // 2026-11-10 일부러 바꿈(4차): 이야기 공감 고치기. 선택 간격과 반복 제한, 졸업 뒤 취업 갈림길과 입사 연결, 연애 줄기(소개팅 상대 이름, 이별과 사귐 이어짐), 이사 장치 삭제, 가족 줄 조건(부모 별세 해 작별 줄, 8세 미만 별세 장면).
    // 2026-11-06 일부러 바꿈(3차): 전문대 소득 배율 0.856→0.88(25~29세 임금 비율 1.05/1.19), 전문대 대기업 가중치 1.0→0.55, 연인 이름이 배우자로 이어짐, 일터 선배, 선택 메아리, 재수와 공시 갈림길.
    // 2026-11-06 일부러 바꿈(2차): 대학 점수대 비율과 학력별 소득, 대기업 가중치를 edu.json 통계에 맞춰 조정, 채무 조정 줄 5년에 한 번(이야기). 2026-11-06 일부러 바꿈: 수능, 대학 점수대, 학과, 대학원에 따른 소득 배율과 대기업 가중치 추가(가정). 2026-11-05 일부러 바꿈: 신입 월급 퍼짐 축소, 입대 20~21세, 군 복무 중 생활비 버그 수정, 큰 선택 배수 ×2(이야기 전면 수정 1단계)
    expect(fingerprint()).toBe("eef5763a");
  });
});
