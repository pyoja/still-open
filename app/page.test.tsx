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

  it("가게 편의 흔적(창업하기·시험판·무료 가입 없음·골목·가게 뽑기)이 없다", () => {
    for (const t of ["창업하기", "시험판", "가입 없음", "골목의 하루", "어떤 가게를 받게 될까요", "오늘의 공채", "간판 내린 가게들", "오늘 0시부터 새로 문 연 곳"]) expect(html).not.toContain(t);
  });

  it("지금 태어나는 아기가 많은 동네와 일생 추모관 요약을 보인다", () => {
    expect(html).toContain("지금 태어나는 아기가 가장 많은 동네");
    expect(html).toContain("일생 추모관");
    expect(html).toContain("출처");
  });
});
