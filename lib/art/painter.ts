// 그림을 그리는 도구의 약속. 브라우저 캔버스와 메모리 버퍼(시험·미리보기) 둘 다 같은 약속을 따른다.
export interface Painter {
  readonly width: number;
  readonly height: number;
  rect(x: number, y: number, w: number, h: number, color: string): void;
  /** 따뜻한 불빛을 투명도 a로 덧칠한다(밤의 간판·창·가로등) */
  glow(x: number, y: number, w: number, h: number, a: number): void;
}

export const GLOW_COLOR = "#FFE28C";

function parseHex(c: string): [number, number, number] {
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
}

/** 메모리 버퍼에 그린다(RGBA). 시험과 PNG 미리보기에 쓴다. */
export class BufferPainter implements Painter {
  readonly data: Uint8ClampedArray;
  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.data = new Uint8ClampedArray(width * height * 4);
  }
  private blend(x: number, y: number, rgb: [number, number, number], a: number) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const k = (y * this.width + x) * 4;
    for (let i = 0; i < 3; i++) this.data[k + i] = Math.round(this.data[k + i] * (1 - a) + rgb[i] * a);
    this.data[k + 3] = 255;
  }
  private fill(x: number, y: number, w: number, h: number, rgb: [number, number, number], a: number) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.blend(i, j, rgb, a);
  }
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.fill(x, y, w, h, parseHex(color), 1);
  }
  glow(x: number, y: number, w: number, h: number, a: number) {
    this.fill(x, y, w, h, parseHex(GLOW_COLOR), a);
  }
  pixel(x: number, y: number): string {
    const k = (y * this.width + x) * 4;
    return "#" + [0, 1, 2].map((i) => this.data[k + i].toString(16).padStart(2, "0")).join("").toUpperCase();
  }
}

/** 불빛을 겹겹이(바깥은 옅게) 칠해 네모 티가 덜 나게 한다 */
export function softGlow(p: Painter, x: number, y: number, w: number, h: number, a: number) {
  for (let g = 0; g < 3; g++) p.glow(x + g * 2, y + g * 2, w - g * 4, h - g * 4, a / (g + 1.4));
}

/** 어둡게(0~1 곱) */
export function dim(hex: string, k: number): string {
  const [r, g, b] = parseHex(hex);
  const h = (v: number) => Math.round(v * k).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}
