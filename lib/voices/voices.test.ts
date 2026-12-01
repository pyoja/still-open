import { describe, expect, it } from "vitest";
import { checkNote, endedLabel, normalizeNote, ro } from "./voices";

describe("한마디 검사", () => {
  it("공백을 모으고 2~40자만 받는다", () => {
    expect(normalizeNote("  살아 보니\n\n  길었다 ")).toBe("살아 보니 길었다");
    expect(checkNote("아")).toEqual({ ok: false, code: "short" });
    expect(checkNote("가".repeat(41))).toEqual({ ok: false, code: "long" });
    expect(checkNote("가".repeat(40))).toEqual({ ok: true, text: "가".repeat(40) });
    expect(checkNote("살아 보니 별일 없는 날이 좋았다")).toEqual({ ok: true, text: "살아 보니 별일 없는 날이 좋았다" });
  });
  it("링크, 이메일, 전화번호, 메신저 아이디는 막는다", () => {
    for (const t of ["https://a.b 와봐", "www.site 보세요", "naver.com 검색", "a@b 연락", "010-1234-5678", "0101234 5678 연락", "오픈채팅 들어와"]) expect(checkNote(t).ok, t).toBe(false);
    expect(checkNote("109 전화를 알게 됐다").ok).toBe(true);
  });
  it("욕설, 자음 욕, 정치인 이름은 띄어 써도 막는다", () => {
    for (const t of ["시 발 인생", "ㅅㅂ 진짜", "병 신같은 회사", "윤석열 때문", "민주당 최고"]) expect(checkNote(t)).toEqual({ ok: false, code: "banned" });
  });
  it("힘든 마음을 적은 말은 올리지 않고 따로 알린다", () => {
    expect(checkNote("나도 죽고 싶다")).toEqual({ ok: false, code: "crisis" });
  });
});

describe("끝난 인생 이름표", () => {
  it("받침에 맞춰 로, 으로", () => {
    expect(ro("평범해서 특별한 한 사람")).toBe("으로");
    expect(ro("사장님")).toBe("으로");
    expect(ro("가게 하나")).toBe("로");
    expect(ro("한 길")).toBe("로");
    expect(endedLabel(81, "가게 하나")).toBe("81세에 「가게 하나」로 끝난 인생");
  });
});
