import { describe, expect, it } from "vitest";
import { BufferPainter } from "./painter";
import { stylizeInto } from "./stylize";

describe("둥근 도트 후처리", () => {
  it("네모 블록의 귀퉁이를 깎고 바깥에 테두리 한 칸을 두른다", () => {
    const p = new BufferPainter(20, 20);
    stylizeInto(p, 5, 5, 6, 6, (q) => q.rect(0, 0, 6, 6, "#F6CFA8"));
    const has = (x: number, y: number) => p.data[(y * 20 + x) * 4 + 3] === 255;
    expect(has(5, 5)).toBe(true); // 깎인 귀퉁이 칸에는 테두리색이 놓인다
    expect(p.pixel(5, 5)).not.toBe("#F6CFA8"); // 원래 살색이 아니다
    expect(has(4, 4)).toBe(false); // 바깥 대각선 칸은 비어 둥글게 보인다
    expect(has(7, 4)).toBe(true); // 위쪽 테두리
    expect(has(4, 7)).toBe(true); // 왼쪽 테두리
    expect(has(7, 7)).toBe(true); // 안쪽
    expect(p.pixel(7, 4)).not.toBe(p.pixel(7, 7)); // 테두리는 안쪽보다 어둡다
  });
  it("한 줄짜리 가는 선은 사라지지 않는다", () => {
    const p = new BufferPainter(20, 20);
    stylizeInto(p, 5, 5, 1, 6, (q) => q.rect(0, 0, 1, 6, "#F6CFA8"));
    expect(p.data[(7 * 20 + 5) * 4 + 3]).toBe(255);
  });
});
