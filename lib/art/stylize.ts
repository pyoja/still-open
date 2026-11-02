// 둥근 도트 후처리. 기존 네모 그림(아바타·얼굴)을 임시 그림판에 그린 뒤
// ① 튀어나온 귀퉁이 한 칸 깎기 ② 가장자리 밝은 줄/어두운 줄 ③ 안쪽 색을 닮은 테두리 한 칸 을 입혀 본 그림판에 옮긴다.
// 참고 그림을 베끼지 않고 "모서리 깎기·테두리·명암" 원칙만 쓴다(intent/pixel-art-style.md).
import { BufferPainter, type Painter } from "./painter";
import { shade } from "./sprite";

const M = 2; // 테두리·장식이 밖으로 나갈 여유

class Offset implements Painter {
  constructor(private b: BufferPainter, readonly width: number, readonly height: number) {}
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.b.rect(x + M, y + M, w, h, color);
  }
  glow() {}
}

function luma(hex: string): number {
  return parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16);
}

/** draw를 (0,0)~(w,h) 안에 그려 둥글게 후처리한 뒤 p의 (x,y)에 옮긴다. transparent에 든 색은 비어 있는 것으로 본다. */
export function stylizeInto(p: Painter, x: number, y: number, w: number, h: number, draw: (q: Painter) => void, transparent?: Set<string>, outline?: string): void {
  const W = w + 2 * M;
  const H = h + 2 * M;
  const buf = new BufferPainter(W, H);
  draw(new Offset(buf, w, h));
  const col: (string | null)[] = new Array(W * H).fill(null);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      if (buf.data[(j * W + i) * 4 + 3] === 0) continue;
      const c = buf.pixel(i, j);
      if (!transparent?.has(c)) col[j * W + i] = c;
    }
  const at = (i: number, j: number) => (i < 0 || j < 0 || i >= W || j >= H ? null : col[j * W + i]);
  // ① 귀퉁이 깎기(원래 모양을 기준으로 한 번에)
  const keep = col.slice();
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      if (!col[j * W + i]) continue;
      const u = at(i, j - 1), d = at(i, j + 1), l = at(i - 1, j), r = at(i + 1, j);
      const corner = (!u && !l && r && d && at(i + 1, j + 1)) || (!u && !r && l && d && at(i - 1, j + 1)) || (!d && !l && r && u && at(i + 1, j - 1)) || (!d && !r && l && u && at(i - 1, j - 1));
      if (corner) keep[j * W + i] = null;
    }
  const k = (i: number, j: number) => (i < 0 || j < 0 || i >= W || j >= H ? null : keep[j * W + i]);
  // ②③ 명암과 테두리
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const c = keep[j * W + i];
      if (c) {
        let out = c;
        if (luma(c) > 150) {
          if (!k(i, j - 1)) out = shade(c, 1.1);
          else if (!k(i, j + 1) || !k(i + 1, j)) out = shade(c, 0.88);
        }
        p.rect(x - M + i, y - M + j, 1, 1, out);
      } else {
        const n = k(i, j + 1) ?? k(i - 1, j) ?? k(i + 1, j) ?? k(i, j - 1);
        if (n) p.rect(x - M + i, y - M + j, 1, 1, outline ?? shade(n, 0.5));
      }
    }
}
