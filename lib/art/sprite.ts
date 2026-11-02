// 둥근 도트 그리기 도구. 네모(rect)만 있는 Painter 위에서 모서리 깎기·테두리·3단 명암을 만든다.
// 참고 그림을 베낀 것이 아니라 "테두리 + 밝은 줄 + 어두운 줄 + 둥근 모서리"라는 그리기 원칙만 쓴다.
import type { Painter } from "./painter";

/** 글자 격자 스프라이트. '.'은 비움, 나머지 글자는 pal의 색 */
export function drawGrid(p: Painter, rows: string[], pal: Record<string, string>, x: number, y: number): void {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) {
      const c = pal[r[i]];
      if (r[i] !== "." && c) p.rect(x + i, y + j, 1, 1, c);
    }
  });
}

export interface Tone {
  base: string;
  light: string;
  dark: string;
  line: string;
}

/** 둥근 원(구슬): 테두리 1칸, 왼쪽 위 밝게, 오른쪽 아래 어둡게 */
export function disc(p: Painter, cx: number, cy: number, r: number, t: Tone): void {
  for (let dy = -r; dy <= r; dy++)
    for (let dx = -r; dx <= r; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > r * r + r * 0.5) continue;
      const edge = d2 > (r - 1) * (r - 1) + (r - 1) * 0.5;
      const k = (dx + dy) / (2 * r);
      const c = edge ? t.line : k < -0.35 ? t.light : k > 0.4 ? t.dark : t.base;
      p.rect(cx + dx, cy + dy, 1, 1, c);
    }
}

/** 둥근 모서리 상자: 네 귀퉁이를 깎고 테두리, 위·왼쪽 밝은 줄, 아래·오른쪽 어두운 줄 */
export function rbox(p: Painter, x: number, y: number, w: number, h: number, t: Tone, cut = 1): void {
  if (w < 3 || h < 3) return;
  p.rect(x + cut, y, w - 2 * cut, h, t.line);
  p.rect(x, y + cut, w, h - 2 * cut, t.line);
  const ix = x + 1;
  const iy = y + 1;
  const iw = w - 2;
  const ih = h - 2;
  const c2 = Math.max(0, cut - 1);
  p.rect(ix + c2, iy, iw - 2 * c2, ih, t.base);
  p.rect(ix, iy + c2, iw, ih - 2 * c2, t.base);
  if (iw > 2 && ih > 2) {
    p.rect(ix + c2, iy, iw - 2 * c2, 1, t.light);
    p.rect(ix, iy + c2 + 1, 1, Math.max(0, ih - 2 * c2 - 1), t.light);
    p.rect(ix + c2, iy + ih - 1, iw - 2 * c2, 1, t.dark);
    p.rect(ix + iw - 1, iy + c2, 1, Math.max(0, ih - 2 * c2 - 1), t.dark);
  }
}

/** 바닥 그림자(납작한 타원) */
export function shadow(p: Painter, cx: number, cy: number, rx: number, ry: number, color: string): void {
  for (let dy = -ry; dy <= ry; dy++) {
    const half = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry + 0.01)));
    p.rect(cx - half, cy + dy, half * 2 + 1, 1, color);
  }
}

/** 색을 어둡게(k<1)·밝게(k>1) */
export function shade(hex: string, k: number): string {
  const v = [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)));
  return "#" + v.map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase();
}

/** 한 색에서 밝은/어두운/테두리 색을 뽑아 Tone을 만든다 */
export function tone(base: string): Tone {
  return { base, light: shade(base, 1.18), dark: shade(base, 0.8), line: shade(base, 0.45) };
}
