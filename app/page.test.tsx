import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("랜딩 화면", () => {
  const html = renderToStaticMarkup(<Home />);

  it("제목, 조언 아님 문구, 시작 버튼 하나를 보인다", () => {
    expect(html).toContain("태어나 보니");
    expect(html).toContain("창업·투자 조언이 아닙니다");
    expect(html).toContain("일생 시작하기");
    expect(html).toContain('href="/life"');
  });

  it("둘째 줄은 내 기록·커스텀 모드(준비 중)이고 오늘의 인생은 없다", () => {
    expect(html).toContain("내 기록");
    expect(html).toContain("커스텀 모드");
    expect(html).toContain("준비 중");
    expect(html).not.toContain("오늘의 인생");
  });

  it("버튼 아래에 업데이트 기록과 모두 보기를 보인다", () => {
    expect(html).toContain("업데이트 기록");
    expect(html).toContain("모두 보기");
    expect(html.indexOf("커스텀 모드")).toBeLessThan(html.indexOf("업데이트 기록"));
  });

  it("오늘 태어난 아기·혼인신고·새 가게 환산 숫자와 109를 보이고 번호 칩은 없다", () => {
    for (const t of ["오늘 태어난 아기", "오늘 올린 혼인신고", "오늘 새로 문 연 가게", "환산값", "출생신고서", "어디서 태어날지는 고를 수 없습니다", "109", "숫자 8가지와 출처 보기", "문 닫은 가게", "세상을 떠난 사람", "암으로 세상을 떠난 사람", "추첨으로 정해진 동네에서 태어나", "숫자마다 출처와 연도", "만 15세 이상"]) expect(html).toContain(t);
    expect(html).not.toMatch(/제\d{4}-\d{5}호/);
  });

  it("시·도 버블 지도, 출생신고서 미리보기, 진행 눈금, 추모관 예시, 훈장 진열장을 보인다", () => {
    for (const t of ["태어날 동네는 추첨으로 정해져요", "버블이 클수록 뽑힐 확률이 높아요", "출 생 신 고 서", "접수", "이렇게 진행돼요", "결산·추모관", "예시", "같은 씨앗값으로 실제 엔진을 돌린 결과", "훈장 진열장"]) expect(html).toContain(t);
  });

  it("가게 편의 흔적(창업하기·시험판·무료 가입 없음·골목·가게 뽑기)이 없다", () => {
    for (const t of ["창업하기", "시험판", "가입 없음", "골목의 하루", "어떤 가게를 받게 될까요", "오늘의 공채", "간판 내린 가게들", "오늘 0시부터 새로 문 연 곳"]) expect(html).not.toContain(t);
  });

  it("출생신고서가 지도보다 먼저 나온다", () => {
    expect(html.indexOf("출 생 신 고 서")).toBeLessThan(html.indexOf("태어날 동네는 추첨으로 정해져요"));
  });

  it("지금 태어나는 아기가 많은 동네와 일생 추모관 요약을 보인다", () => {
    expect(html).toContain("지금 태어나는 아기가 가장 많은 동네");
    expect(html).toContain("일생 추모관");
    expect(html).toContain("출처");
  });
});
