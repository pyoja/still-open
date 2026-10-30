import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { describeScene } from "@/lib/art/describe";
import { ENDING_STATE } from "@/lib/art/scenes";
import { PixelScene } from "./PixelScene";

describe("PixelScene", () => {
  it("그림마다 설명 글을 달고, 160×90 점 크기의 캔버스를 만든다", () => {
    const html = renderToStaticMarkup(<PixelScene path="cafe" state={ENDING_STATE} />);
    expect(html).toContain('width="160"');
    expect(html).toContain('height="90"');
    expect(html).toContain('role="img"');
    expect(html).toContain("셔터 닫힘, 폐업");
  });
  it("길마다 설명 글이 다르다(가게는 손님, 작업방은 주문 상자, 책상은 그래프)", () => {
    const s = { night: false, crowd: 2 as const, shutter: 0 as const, lit: true };
    expect(describeScene("chicken", s)).toContain("손님 많음");
    expect(describeScene("online", s)).toContain("주문 상자 가득");
    expect(describeScene("ai", s)).toContain("그래프 오름");
  });
});
