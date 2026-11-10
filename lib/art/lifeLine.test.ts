import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { drawLifeLine, LL_H, LL_W, slotCenterPct } from "./lifeLine";
import { BufferPainter } from "./painter";

const render = (beat: boolean) => {
  const p = new BufferPainter(LL_W, LL_H);
  drawLifeLine(p, beat);
  return p;
};

describe("첫 화면 인생 행렬 그림", () => {
  it("같은 입력이면 같은 그림이고, 빈 칸이 없다", () => {
    const a = render(false), b = render(false);
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
    for (let i = 3; i < a.data.length; i += 4) expect(a.data[i]).toBe(255);
  });
  it("한 박자 뒤에는 걸음 모양이 바뀐다", () => {
    expect(Array.from(render(true).data)).not.toEqual(Array.from(render(false).data));
  });
  it("나이 꼬리표 자리가 왼쪽에서 오른쪽으로 일곱 칸", () => {
    const xs = [0, 1, 2, 3, 4, 5, 6].map(slotCenterPct);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(xs[0]).toBeGreaterThan(0);
    expect(xs[6]).toBeLessThan(100);
  });
});

// 미리보기: `LL_PREVIEW=경로.png npx vitest run lib/art/lifeLine.test.ts`
describe.skipIf(!process.env.LL_PREVIEW)("미리보기 PNG", () => {
  it("3배 확대해 저장", () => {
    const S = 3, p = render(false), W = LL_W * S, H = LL_H * S;
    const raw = Buffer.alloc((W * 4 + 1) * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = (Math.floor(y / S) * LL_W + Math.floor(x / S)) * 4, o = y * (W * 4 + 1) + 1 + x * 4;
      raw[o] = p.data[k]; raw[o + 1] = p.data[k + 1]; raw[o + 2] = p.data[k + 2]; raw[o + 3] = 255;
    }
    const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
    const crc = (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const chunk = (t: string, d: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
    writeFileSync(process.env.LL_PREVIEW!, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
  });
});
