import { describe, expect, it } from "vitest";
import { deviceKey, timed } from "./db";

describe("서버 DB 도우미", () => {
  it("멈춘 DB 일은 시간이 지나면 실패로 돌린다", async () => {
    await expect(timed(new Promise(() => {}), 20)).rejects.toThrow("db timeout");
    await expect(timed(Promise.resolve(7), 20)).resolves.toBe(7);
  });
  it("기기 값은 형식이 맞을 때만 해시로 바꾼다", () => {
    expect(deviceKey("0123abcd-0000-4000-8000-000000000000")).toMatch(/^[0-9a-f]{32}$/);
    expect(deviceKey("x")).toBeNull();
    expect(deviceKey(3)).toBeNull();
  });
});
