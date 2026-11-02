// 첫 화면 버블 지도: 한국 점 지도 위에 시·도별 출생 비중만큼 둥근 버블을 얹는다.
// 위치는 근사 좌표(lib/art/koreamap.ts), 크기는 국가데이터처 2025 시·군·구 출생 수를 시·도로 합산한 비중.
// 본토만 좌우를 바짝 잘라 그리고(울릉도 점 제외), 겹치는 버블은 서로 밀어내 간격을 둔다.
import { SIDO_LONLAT, outlineDots, project } from "./koreamap";
import type { Painter } from "./painter";
import { disc, shadow, tone } from "./sprite";

const OX = 60; // 왼쪽을 이만큼 잘라 낸다
export const HERO_W = 160;
export const HERO_H = 288;

const DOT = "#C9CFD6";
const TIERS = [tone("#E8A200"), tone("#F2B705"), tone("#F7D468")]; // 많음 → 적음
const MINE = tone("#E5483B");

export function bubbleRadius(pct: number): number {
  return Math.round(2 + Math.sqrt(pct) * 2.7);
}

export interface Bubble {
  name: string;
  pct: number;
  x: number;
  y: number;
  r: number;
  tier: 0 | 1 | 2;
}

/** 시·도 중심에서 출발해 겹치지 않도록 서로 밀어낸 버블 위치(같은 입력이면 같은 결과) */
export function bubbleLayout(shares: { name: string; pct: number }[]): Bubble[] {
  const bs: Bubble[] = shares
    .filter((s) => SIDO_LONLAT[s.name])
    .map((s) => {
      const [x, y] = project(SIDO_LONLAT[s.name]);
      return { name: s.name, pct: s.pct, x: x - OX, y, r: bubbleRadius(s.pct), tier: s.pct >= 10 ? 0 : s.pct >= 3 ? 1 : 2 } as Bubble;
    });
  for (let it = 0; it < 400; it++) {
    let moved = false;
    for (let i = 0; i < bs.length; i++)
      for (let j = i + 1; j < bs.length; j++) {
        const a = bs[i], b = bs[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        let d = Math.hypot(dx, dy);
        const min = a.r + b.r + 1;
        if (d >= min) continue;
        if (d < 0.01) { dx = 1; dy = 0; d = 1; }
        const push = min - d;
        const wa = b.r / (a.r + b.r), wb = a.r / (a.r + b.r);
        a.x -= (dx / d) * push * wa; a.y -= (dy / d) * push * wa;
        b.x += (dx / d) * push * wb; b.y += (dy / d) * push * wb;
        moved = true;
      }
    for (const b of bs) {
      b.x = Math.min(HERO_W - b.r - 1, Math.max(b.r + 1, b.x));
      b.y = Math.min(HERO_H - b.r - 1, Math.max(b.r + 1, b.y));
    }
    if (!moved) break;
  }
  return bs.map((b) => ({ ...b, x: Math.round(b.x), y: Math.round(b.y) }));
}

/** shares: 시·도 이름 → 비중(%). mark는 신고서에 적힌 시·도(빨간 버블) */
export function drawBubbleMap(p: Painter, shares: { name: string; pct: number }[], opts: { mark?: string } = {}): void {
  for (const [x, y] of outlineDots()) if (x > OX && x < OX + HERO_W) p.rect(x - OX - 2, y - 2, 4, 4, DOT);
  const order = bubbleLayout(shares).sort((a, b) => b.r - a.r);
  for (const b of order) {
    if (b.name === opts.mark) continue;
    shadow(p, b.x, b.y + b.r + 1, Math.round(b.r * 0.7), 1, "#D5DAE0");
    disc(p, b.x, b.y, b.r, TIERS[b.tier]);
  }
  const mine = order.find((b) => b.name === opts.mark);
  if (mine) {
    shadow(p, mine.x, mine.y + mine.r + 1, Math.round(mine.r * 0.7), 1, "#D5DAE0");
    disc(p, mine.x, mine.y, mine.r, MINE);
  }
}
