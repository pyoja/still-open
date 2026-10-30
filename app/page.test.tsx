import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("랜딩 화면", () => {
  const html = renderToStaticMarkup(<Home />);

  it("제목, 조언 아님 문구, 시작 버튼, 네 길의 확률 막대를 보인다", () => {
    expect(html).toContain("태어나 보니");
    expect(html).toContain("창업·투자 조언이 아닙니다");
    expect(html).toContain("창업하기");
    for (const name of ["카페", "치킨집", "스마트스토어", "AI 앱"]) expect(html).toContain(name);
    expect(html).toContain("어떤 가게를 받게 될까요?");
  });

  it("움직이는 숫자·추모관·도감·오늘의 공채·진짜 데이터 영역이 있다", () => {
    for (const t of ["오늘 0시부터 새로 문 연 곳", "간판 내린 가게들", "도감", "오늘의 공채", "이 게임의 숫자는 진짜인가요?", "통계가 아닌 부분은 무엇인가요?", "실제 통계와 시뮬레이션은 얼마나 닮았나요?"]) expect(html).toContain(t);
  });

  it("연출임을 밝힌다(환산값, 가짜 활동 아님)", () => {
    expect(html).toContain("환산값");
    expect(html).toContain("연출");
  });
});
