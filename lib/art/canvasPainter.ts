// 브라우저 캔버스에 그리는 Painter. (메모리 버퍼용은 painter.ts 의 BufferPainter)
import { GLOW_COLOR, type Painter } from "./painter";

export class CanvasPainter implements Painter {
  constructor(
    private ctx: CanvasRenderingContext2D,
    readonly width: number,
    readonly height: number,
  ) {}
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }
  glow(x: number, y: number, w: number, h: number, a: number) {
    this.ctx.globalAlpha = a;
    this.ctx.fillStyle = GLOW_COLOR;
    this.ctx.fillRect(x, y, w, h);
    this.ctx.globalAlpha = 1;
  }
  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }
}
