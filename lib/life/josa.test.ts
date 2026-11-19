import { describe, expect, it } from "vitest";
import { fillSlots } from "./josa";

describe("슬롯 뒤 조사 맞춤", () => {
  const v = (m: Record<string, string>) => (s: string) => m[s] ?? "";
  it("받침에 따라 이/가, 은/는, 을/를, 과/와가 바뀐다", () => {
    expect(fillSlots("{병}이 나왔습니다", v({ 병: "치매" }))).toBe("치매가 나왔습니다");
    expect(fillSlots("{병}가 나왔습니다", v({ 병: "폐암" }))).toBe("폐암이 나왔습니다");
    expect(fillSlots("{이름}은 웃었고 {이름}를 불렀습니다", v({ 이름: "민수" }))).toBe("민수는 웃었고 민수를 불렀습니다");
    expect(fillSlots("{친구}와 {친구}과", v({ 친구: "지은" }))).toBe("지은과 지은과");
  });
  it("조사 뒤에 한글이 이어지면 낱말이라 그대로 둔다", () => {
    expect(fillSlots("{친구}이름은", v({ 친구: "민수" }))).toBe("민수이름은");
  });
});
