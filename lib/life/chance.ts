// 게임 속 확률(2026-11-04 결정 P1~P6). 통계가 아니라 게임 가정이다.
// 확률 = 기본 + (관련 막대 − 50) × 0.3 + (형편 분위 − 3) × 3(진로 준비만) + 오기 보너스 → 5% 단위로 반올림, 항목 범위와 10~90% 안으로.
// 보이는 확률 = 실제로 굴리는 확률(몰래 보정 없음). 굴림은 별도 난수 줄기를 써서 다른 통계 줄기에 영향이 없다.
import type { States } from "./events";

export interface ChanceSpec {
  /** 기본 확률(%) */
  base: number;
  /** 이 항목의 범위(%) */
  min: number;
  max: number;
  /** 확률에 영향을 주는 막대 */
  bar: keyof States;
  /** 형편 분위를 반영하는가(진로 준비만) */
  wealth?: boolean;
  /** 실패했을 때 */
  fail: { line: string; fx: Partial<States> };
}

/** 2번 연속 실패하면 다음 확률에 붙는 보이는 보정(P2). 성공하면 사라진다 */
export const GRIT = 15;

export function chancePct(spec: ChanceSpec, st: States, quintile: number, grit: boolean): number {
  let p = spec.base + (st[spec.bar] - 50) * 0.3 + (spec.wealth ? (quintile - 3) * 3 : 0);
  p = Math.min(spec.max, Math.max(spec.min, p)) + (grit ? GRIT : 0);
  return Math.min(90, Math.max(10, Math.round(p / 5) * 5));
}

/** P1 말: 70% 이상 가능성 높음 · 40~65% 반반 · 40% 아래 도전 */
export function chanceWord(pct: number): string {
  return pct >= 70 ? "가능성 높음" : pct >= 40 ? "반반" : "도전";
}
