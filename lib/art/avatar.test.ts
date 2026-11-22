import { describe, expect, it } from "vitest";
import { avatarColors, avatarSize, drawAvatar, drawFace, FACE_SIZE, OUTFITS, STAGES, stageOf, type Sex } from "./avatar";
import { BufferPainter, type Painter } from "./painter";

const SEXES: Sex[] = ["male", "female"];

class Recorder implements Painter {
  colors = new Set<string>();
  constructor(readonly width: number, readonly height: number) {}
  rect(_x: number, _y: number, _w: number, _h: number, color: string) { this.colors.add(color.toUpperCase()); }
  glow() {}
}

function face(stage: (typeof STAGES)[number], sex: Sex, seed: number, outfit?: (typeof OUTFITS)[number], t = 0) {
  const p = new BufferPainter(FACE_SIZE, FACE_SIZE);
  drawFace(p, stage, sex, seed, outfit, t);
  return p;
}
function body(stage: (typeof STAGES)[number], sex: Sex, seed: number, outfit?: (typeof OUTFITS)[number], t = 0) {
  const p = new BufferPainter(20, 36);
  p.rect(0, 0, 20, 36, "#CFE3F2");
  drawAvatar(p, 2, 2, stage, sex, seed, outfit, t);
  return Array.from(p.data).join(",");
}

describe("나이 단계", () => {
  it("나이를 7단계로 나눈다", () => {
    expect([0, 1, 2, 5, 6, 12, 13, 19, 20, 34, 35, 64, 65, 99].map(stageOf)).toEqual([
      "baby", "baby", "toddler", "toddler", "child", "child", "teen", "teen", "young", "young", "middle", "middle", "elder", "elder",
    ]);
  });
});

describe("도트 캐릭터", () => {
  it("모든 단계·성별·의상이 에러 없이 그려지고 자기 상자 안에 머문다", () => {
    for (const st of STAGES) for (const sex of SEXES) for (const o of OUTFITS) {
      const { w, h } = avatarSize(st);
      const p = new BufferPainter(w + 8, h + 8);
      drawAvatar(p, 4, 4, st, sex, 3, o, 500);
      // 상자 가장자리 바깥 1칸(위는 모자 때문에 2칸 여유)은 비어 있어야 한다
      for (let x = 0; x < w + 8; x++) expect(p.data[((h + 7) * (w + 8) + x) * 4 + 3]).toBe(0);
      for (let y = 0; y < h + 8; y++) { expect(p.data[(y * (w + 8)) * 4 + 3]).toBe(0); }
    }
  });
  it("같은 입력이면 같은 그림, 다르면 다른 그림", () => {
    expect(body("young", "male", 5, "suit", 700)).toBe(body("young", "male", 5, "suit", 700));
    const seen = new Set(STAGES.map((st) => body(st, "male", 5)));
    expect(seen.size).toBe(7);
    expect(body("young", "male", 5)).not.toBe(body("young", "female", 5));
    expect(body("young", "male", 5, "suit")).not.toBe(body("young", "male", 5, "military"));
    expect(body("young", "male", 5)).not.toBe(body("young", "male", 6 + 54));
  });
  it("역할 의상 7종이 서로 다르게 보인다", () => {
    expect(new Set(OUTFITS.map((o) => body("young", "female", 8, o))).size).toBe(OUTFITS.length);
  });
  it("시간이 흐르면 움직인다(호흡·깜빡임)", () => {
    const set = new Set([0, 900, 1800, 2900].map((t) => body("middle", "female", 2, undefined, t)));
    expect(set.size).toBeGreaterThan(1);
  });
  it("그림은 정해 둔 색만 쓴다", () => {
    const ok = avatarColors();
    for (const st of STAGES) for (const sex of SEXES) for (const o of OUTFITS) for (const seed of [0, 17, 250, 999]) {
      const r = new Recorder(32, 32);
      drawAvatar(r, 0, 0, st, sex, seed, o, 0, "wave");
      drawFace(r, st, sex, seed, o);
      for (const c of r.colors) expect(ok.has(c), `${st}/${sex}/${o}: ${c}`).toBe(true);
    }
  });
});

describe("신원 카드 얼굴", () => {
  it("32×32를 빈틈없이 채우고, 모든 단계·성별·의상이 그려진다", () => {
    for (const st of STAGES) for (const sex of SEXES) for (const o of OUTFITS) {
      const p = face(st, sex, 4, o);
      for (let i = 3; i < p.data.length; i += 4) expect(p.data[i]).toBe(255);
    }
  });
  it("같은 입력이면 같은 그림이고 단계·성별마다 다르다", () => {
    expect(Array.from(face("elder", "female", 9).data)).toEqual(Array.from(face("elder", "female", 9).data));
    const imgs = STAGES.flatMap((st) => SEXES.map((sex) => Array.from(face(st, sex, 9).data).join(",")));
    expect(new Set(imgs).size).toBe(14);
  });
});
