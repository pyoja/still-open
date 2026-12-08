import { describe, expect, it } from "vitest";
import { decodeResult, encodeResult, resultOf, type SharedResult } from "./shareResult";
import { simulateLife } from "./simulate";

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");

describe("결과 공유 링크", () => {
  it("여러 인생을 실었다 풀면 같은 값이 나오고 링크는 짧다", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const r = resultOf(simulateLife(seed * 7777), "김하나");
      const code = encodeResult(r);
      expect(decodeResult(code)).toEqual(r);
      expect(code.length).toBeLessThan(200);
    }
  });

  it("커스텀 판은 이름을 싣지 않는다", () => {
    const life = simulateLife(5, { custom: {} });
    expect(resultOf(life, "홍길동").name).toBeNull();
  });

  it("지어낸 값이 섞이면 거절한다", () => {
    const ok = "1|서울 강남구|f|83|평범해서 특별한 한 사람|0|자영업|김하나";
    expect(decodeResult(b64(ok))).not.toBeNull();
    expect(decodeResult(b64(ok.replace("서울 강남구", "없는 동네")))).toBeNull();
    expect(decodeResult(b64(ok.replace("평범해서 특별한 한 사람", "병신 같은 인생")))).toBeNull();
    expect(decodeResult(b64(ok.replace("평범해서 특별한 한 사람", "visit evil.com")))).toBeNull();
    expect(decodeResult(b64(ok.replace("|0|", "|999|")))).toBeNull();
    expect(decodeResult(b64(ok.replace("자영업", "사기꾼")))).toBeNull();
    expect(decodeResult(b64(ok.replace("|83|", "|500|")))).toBeNull();
    expect(decodeResult("!!!")).toBeNull();
    expect(decodeResult(b64("2|x"))).toBeNull();
  });

  it("마지막 줄은 엔진 문장 그대로 돌아온다", () => {
    const r = resultOf(simulateLife(42), "김하나") as SharedResult;
    expect(decodeResult(encodeResult(r))!.last).toBe(simulateLife(42).deathLines[1]);
  });
});
