// 통계 분포를 "나이 → 값"으로 바꾸는 조회 표. 숫자는 data/*.json에서만 읽는다.
import { dist, num } from "../engine/data";

export type Sex = "male" | "female";
export interface Item { label: string; value: number }

/** "20~24세" "30세 미만" "60세 이상" "19세 이하" "15-29세" → [시작, 끝] */
export function parseBand(label: string): [number, number] {
  const l = label.replace(/\s+/g, "");
  let m = /^(\d+)[~-](\d+)세/.exec(l);
  if (m) return [Number(m[1]), Number(m[2])];
  m = /^(\d+)세(이상)/.exec(l);
  if (m) return [Number(m[1]), 200];
  m = /^(\d+)세(미만)/.exec(l);
  if (m) return [0, Number(m[1]) - 1];
  m = /^(\d+)세(이하)/.exec(l);
  if (m) return [0, Number(m[1])];
  throw new Error("연령 구간 못 읽음: " + label);
}

/** 나이 구간 분포에서 나이에 맞는 칸의 값(없으면 가장 가까운 칸) */
export function bandTable(id: string): (age: number) => number {
  const bands = dist(id).map((d) => ({ range: parseBand(d.label), v: d.value }));
  return (age) => {
    const hit = bands.find((b) => age >= b.range[0] && age <= b.range[1]);
    if (hit) return hit.v;
    return age < bands[0].range[0] ? bands[0].v : bands[bands.length - 1].v;
  };
}

/** 구간 가운데 나이들 사이를 이은 선으로 나이별 값을 만든다(소유율처럼 완만한 곡선용) */
export function smoothTable(id: string, zeroAge: number): (age: number) => number {
  const pts = dist(id).map((d) => {
    const [lo, hi] = parseBand(d.label);
    return { x: hi >= 200 ? lo + 2 : (lo + hi) / 2, v: d.value };
  });
  return (age) => {
    if (age <= zeroAge) return 0;
    if (age < pts[0].x) return (pts[0].v * (age - zeroAge)) / (pts[0].x - zeroAge);
    for (let i = 1; i < pts.length; i++)
      if (age <= pts[i].x) return pts[i - 1].v + ((pts[i].v - pts[i - 1].v) * (age - pts[i - 1].x)) / (pts[i].x - pts[i - 1].x);
    return pts[pts.length - 1].v;
  };
}

/** 분포 → 누적 비율(0~1) 목록 */
export function weights(id: string): { items: Item[]; w: number[] } {
  const items = dist(id);
  return { items, w: items.map((i) => i.value) };
}

const series = (id: string) => dist(id).map((d) => d.value);

export const QX: Record<Sex, number[]> = { male: series("life.qx.male"), female: series("life.qx.female") };
export const LE: Record<Sex, number> = { male: num("life.expectancy.male"), female: num("life.expectancy.female") };
