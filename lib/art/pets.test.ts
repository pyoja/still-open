import { describe, expect, it } from "vitest";
import { BufferPainter } from "./painter";
import { drawPet, PET_BOX, PET_VARIANTS, petColors, petVariant, type PetKindArt } from "./pets";

const KINDS: PetKindArt[] = ["cat", "dog", "rabbit", "bird", "fish"];

class Rec extends BufferPainter {
  colors = new Set<string>();
  rect(x: number, y: number, w: number, h: number, color: string) { this.colors.add(color.toUpperCase()); super.rect(x, y, w, h, color); }
}
function shot(kind: PetKindArt, t: number, v = 0, scale = 1) {
  const b = PET_BOX[kind];
  const p = new Rec(b.w * scale + 4, b.h * scale + 4);
  drawPet(p, kind, 2, b.h * scale + 2, t, v, scale);
  return { p, key: Array.from(p.data).join(",") };
}

describe("반려동물 그림", () => {
  it("같은 시각이면 같은 그림, 시각이 다르면 움직인다", () => {
    for (const k of KINDS) {
      expect(shot(k, 1234).key, k).toBe(shot(k, 1234).key);
      const keys = new Set([0, 200, 400, 4100, 6000].map((t) => shot(k, t).key));
      expect(keys.size, `${k} 움직임`).toBeGreaterThan(1);
    }
  });
  it("털색 3가지는 서로 다르고, 인생 씨앗값에서 정해지며 세 색 모두 나온다", () => {
    for (const k of KINDS) expect(new Set([0, 1, 2].map((v) => shot(k, 0, v).key)).size, k).toBe(PET_VARIANTS);
    const seen = new Set<number>();
    for (let s = 1; s <= 200; s++) { const v = petVariant(s); expect(v).toBe(petVariant(s)); seen.add(v); }
    expect([...seen].sort()).toEqual([0, 1, 2]);
  });
  it("정해 둔 색만 쓰고, 2배 크기는 같은 모양을 네 배 넓이로 그린다", () => {
    const ok = new Set(petColors());
    for (const k of KINDS) for (let v = 0; v < PET_VARIANTS; v++) for (const t of [0, 300, 4100, 5200, 6000]) {
      const { p } = shot(k, t, v);
      p.colors.forEach((c) => expect(ok.has(c), `${k}/${v}/${c}`).toBe(true));
    }
    for (const k of KINDS) {
      const b = PET_BOX[k], a = shot(k, 0, 1, 1).p, big = shot(k, 0, 1, 2).p;
      let n1 = 0, n2 = 0;
      for (let i = 3; i < a.data.length; i += 4) if (a.data[i]) n1++;
      for (let i = 3; i < big.data.length; i += 4) if (big.data[i]) n2++;
      expect(n1, `${k} 상자 ${b.w}x${b.h}`).toBeGreaterThan(30);
      expect(n2, k).toBe(n1 * 4);
    }
  });
});
