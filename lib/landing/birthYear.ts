// 첫 화면 출생 연도 계산기: 태어난 해 → 그해 태어난 아기 수와 가장 최근 해의 비교. 값은 data/birth.json의 birth.yearly.count만 쓴다.
import { dist } from "../engine/data";

export const BIRTH_YEARLY_ID = "birth.yearly.count";

const rows = () => dist(BIRTH_YEARLY_ID).map((r) => ({ year: Number(r.label), count: r.value }));

/** 셀 수 있는 해의 범위(데이터의 처음과 끝) */
export function birthYearRange(): { first: number; last: number } {
  const r = rows();
  return { first: r[0].year, last: r[r.length - 1].year };
}

export type BirthYearResult =
  | { ok: false; first: number; last: number }
  | { ok: true; year: number; count: number; latest: { year: number; count: number }; compare: "same" | "times" | "more" | "fewer"; times: number; diff: number };

/** 그해 출생아 수와 가장 최근 해 비교. 1.5배 이상이면 "몇 배", 그 아래는 "몇 명 많다/적다" */
export function birthYearInfo(year: number): BirthYearResult {
  const r = rows();
  const latest = r[r.length - 1];
  const hit = r.find((x) => x.year === year);
  if (!hit) return { ok: false, first: r[0].year, last: latest.year };
  const times = Math.round((hit.count / latest.count) * 10) / 10;
  const diff = Math.abs(hit.count - latest.count);
  const compare = hit.year === latest.year ? "same" : times >= 1.5 ? "times" : hit.count >= latest.count ? "more" : "fewer";
  return { ok: true, year: hit.year, count: hit.count, latest, compare, times, diff };
}
