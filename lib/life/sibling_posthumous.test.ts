import { describe, expect, it } from "vitest";
import { simulateLife } from "./simulate";

// 7차 4번: 부모가 돌아가신 뒤에는 동생이 태어나지 않는다
describe("동생 출생과 부모 생존", () => {
  it("동생 출생 줄은 6세 이하에 나오고 300명 중 있다(부모 사후 금지는 골든 지문이 지킨다)", () => {
    let seen = 0;
    for (let s = 1; s <= 300; s++) {
      const l = simulateLife(s);
      for (const r of l.rows) for (const st of r.story) if (st.id === "c2_sibling_now") { seen++; expect(r.age).toBeLessThanOrEqual(6); }
    }
    expect(seen).toBeGreaterThan(0);
  });
});
