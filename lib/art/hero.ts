// 첫 화면 버블 지도: 한국 점 지도 위에 시·도별 출생 비중만큼 둥근 버블을 얹는다.
// 위치는 근사 좌표(lib/art/koreamap.ts), 크기는 국가데이터처 2025 시·군·구 출생 수를 시·도로 합산한 비중.
import { MAP_H, MAP_W, SIDO_LONLAT, outlineDots, project } from "./koreamap";
import type { Painter } from "./painter";
import { disc, shadow, tone } from "./sprite";

const DOT = "#C9CFD6";
const BUBBLE = tone("#F2B705");
const TOP = tone("#E5483B");

export function bubbleRadius(pct: number): number {
  return Math.round(3 + Math.sqrt(pct) * 2.8);
}

/** shares: 시·도 이름 → 비중(%). beat가 true면 큰 버블 몇 개가 한 칸 커진다(숨 쉬는 느낌) */
export function drawBubbleMap(p: Painter, shares: { name: string; pct: number }[], opts: { beat?: boolean } = {}): void {
  for (const [x, y] of outlineDots()) p.rect(x - 2, y - 2, 4, 4, DOT);
  const order = [...shares].sort((a, b) => b.pct - a.pct);
  const topName = order[0]?.name;
  // 큰 것부터 그려 작은 버블이 위에 오게 한다
  order.forEach((s, i) => {
    const ll = SIDO_LONLAT[s.name];
    if (!ll) return;
    const [x, y] = project(ll);
    const r = bubbleRadius(s.pct) + (opts.beat && i % 2 === 0 ? 1 : 0);
    shadow(p, x + 2, y + r + 2, r, Math.max(2, Math.round(r / 3)), "#B7BEC7");
    disc(p, x, y, r, s.name === topName ? TOP : BUBBLE);
  });
}

export const HERO_W = MAP_W;
export const HERO_H = MAP_H;
