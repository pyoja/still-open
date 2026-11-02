// 한국 점 지도. 남한 윤곽을 도트 격자로 그리고 시·도 17곳의 위치 점을 찍는다.
// 근사 좌표 · 시·도 단위 위치: 윤곽 다각형과 시·도 중심은 공개된 지리 상식 수준으로 손으로 적은 근사값이다
// (측량·행정 경계 데이터가 아니다). 시·군·구의 정확한 좌표는 없어서 소속 시·도 점으로 대신 표시한다.
import type { Painter } from "./painter";

export const MAP_W = 320;
export const MAP_H = 304;
const STEP = 8; // 점 간격(px)
const LON0 = 124.4;
const LAT0 = 38.75;
const PX_PER_LAT = 50;
const PX_PER_LON = 50 * Math.cos((36 * Math.PI) / 180);

export type LonLat = [number, number];

// 남한 본토 윤곽(경도, 위도) — 휴전선 → 동해안 → 남해안 → 서해안 순서의 근사
const MAINLAND: LonLat[] = [
  [126.2, 37.8], [126.75, 37.78], [127.1, 38.0], [127.5, 38.3], [127.9, 38.3], [128.37, 38.62],
  [128.6, 38.2], [128.9, 37.75], [129.1, 37.2], [129.4, 36.5], [129.45, 36.0], [129.5, 35.5], [129.35, 35.1], [129.0, 35.0],
  [128.7, 35.0], [128.4, 34.7], [127.9, 34.8], [127.5, 34.65], [127.3, 34.4], [126.8, 34.3], [126.5, 34.3], [126.3, 34.5],
  [126.3, 35.0], [126.5, 35.3], [126.45, 35.7], [126.7, 35.95], [126.55, 36.2], [126.4, 36.6], [126.15, 36.8],
  [126.5, 37.0], [126.75, 37.2], [126.6, 37.5], [126.35, 37.7],
];
const JEJU: LonLat[] = [[126.15, 33.45], [126.55, 33.55], [126.95, 33.5], [126.9, 33.3], [126.5, 33.2], [126.2, 33.3]];
const ULLEUNG: LonLat[] = [[130.8, 37.45], [130.95, 37.45], [130.95, 37.58], [130.8, 37.58]];
const SHAPES = [MAINLAND, JEJU, ULLEUNG];

/** 시·도 17곳의 중심(근사 경도·위도). 이름은 data의 시·도 약칭과 같다. */
export const SIDO_LONLAT: Record<string, LonLat> = {
  서울: [126.98, 37.57], 부산: [129.06, 35.17], 대구: [128.6, 35.87], 인천: [126.7, 37.46],
  광주: [126.85, 35.16], 대전: [127.38, 36.35], 울산: [129.31, 35.54], 세종: [127.29, 36.48],
  경기: [127.45, 37.3], 강원: [128.25, 37.75], 충북: [127.75, 36.8], 충남: [126.85, 36.55],
  전북: [127.15, 35.72], 전남: [126.95, 34.85], 경북: [128.75, 36.45], 경남: [128.2, 35.35], 제주: [126.55, 33.4],
};

export function project([lon, lat]: LonLat): [number, number] {
  return [Math.round((lon - LON0) * PX_PER_LON), Math.round((LAT0 - lat) * PX_PER_LAT)];
}

function inPolygon(lon: number, lat: number, poly: LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function insideKorea(lon: number, lat: number): boolean {
  return SHAPES.some((s) => inPolygon(lon, lat, s));
}

/** 윤곽 도트의 화면 좌표(점 가운데) */
export function outlineDots(): [number, number][] {
  const dots: [number, number][] = [];
  for (let y = STEP / 2; y < MAP_H; y += STEP)
    for (let x = STEP / 2; x < MAP_W; x += STEP) {
      const lon = LON0 + x / PX_PER_LON;
      const lat = LAT0 - y / PX_PER_LAT;
      if (insideKorea(lon, lat)) dots.push([x, y]);
    }
  return dots;
}

const DOT = "#A5AEB9";
const SIDO_DOT = "#6B7685";
const MINE = "#E5483B";

/** pulse가 true인 순간에 내 위치 점이 커진다(깜빡임은 호출하는 쪽이 시간으로 정한다). sido가 없으면 윤곽만 그린다. */
export function drawKoreaMap(p: Painter, opts: { sido?: string; pulse?: boolean; mark?: number } = {}): void {
  for (const [x, y] of outlineDots()) p.rect(x - 2, y - 2, 4, 4, DOT);
  for (const [name, ll] of Object.entries(SIDO_LONLAT)) {
    if (name === opts.sido) continue;
    const [x, y] = project(ll);
    p.rect(x - 2, y - 2, 5, 5, SIDO_DOT);
  }
  const mine = opts.sido ? SIDO_LONLAT[opts.sido] : undefined;
  if (mine) {
    const [x, y] = project(mine);
    if (opts.pulse) {
      const r = Math.round(((opts.mark ?? 9) / 9) * 9); // 바깥 테두리(깜빡임)
      p.rect(x - r, y - r, 2 * r + 1, 2, MINE);
      p.rect(x - r, y + r - 1, 2 * r + 1, 2, MINE);
      p.rect(x - r, y - r, 2, 2 * r + 1, MINE);
      p.rect(x + r - 1, y - r, 2, 2 * r + 1, MINE);
    }
    const m = opts.mark ?? 9;
    p.rect(x - (m >> 1), y - (m >> 1), m, m, MINE);
  }
}
