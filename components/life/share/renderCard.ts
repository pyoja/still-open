// 그리기 명령(lib/life/shareCards.ts)을 브라우저 캔버스에 그린다.
import { CanvasPainter } from "@/lib/art/canvasPainter";
import { ART_SIZE, CARD_H, CARD_W, paintArt, type Op } from "@/lib/life/shareCards";

const FONT = `"Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif`;

export function renderCard(canvas: HTMLCanvasElement, ops: Op[], height = CARD_H): void {
  canvas.width = CARD_W;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, CARD_W, height);
  for (const o of ops) {
    if (o.t === "rect") {
      ctx.fillStyle = o.fill;
      if (o.r) { ctx.beginPath(); ctx.roundRect(o.x, o.y, o.w, o.h, o.r); ctx.fill(); }
      else ctx.fillRect(o.x, o.y, o.w, o.h);
    } else if (o.t === "text") {
      ctx.font = `${o.bold ? 700 : 400} ${o.size}px ${FONT}`;
      ctx.fillStyle = o.color;
      ctx.textAlign = o.align ?? "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(o.s, o.x, o.y + o.size * 0.82);
    } else if (o.t === "line") {
      ctx.strokeStyle = o.color;
      ctx.lineWidth = o.width;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      o.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    } else if (o.t === "dot") {
      ctx.fillStyle = o.color;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const { w, h } = ART_SIZE[o.art.k];
      const tmp = document.createElement("canvas");
      tmp.width = w;
      tmp.height = h;
      const tctx = tmp.getContext("2d");
      if (!tctx) continue;
      paintArt(new CanvasPainter(tctx, w, h), o.art);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tmp, o.x, o.y, o.w, o.h);
    }
  }
}
