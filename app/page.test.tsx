import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("첫 화면", () => {
  it("제목 「아직 영업 중」과 조언 아님 문구, 네 갈림길, 장면 줄이기 스위치를 보인다", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain("아직 영업 중");
    expect(html).toContain("창업·투자 조언이 아닙니다");
    for (const name of ["카페", "치킨집", "스마트스토어", "AI 앱"]) expect(html).toContain(name);
    expect(html).toContain("빚·폐업 장면 줄이기");
  });
});
