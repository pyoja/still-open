// 출생 신고서와 결과 화면이 보여 줄 값. 숫자는 data/*.json에서만 읽고, 어느 통계인지 id를 같이 돌려준다.
import { dist, num } from "../engine/data";
import { peekBirth } from "./simulate";
import { LE, QX, type Sex } from "./tables";

export type HomeKind = "basement" | "villa" | "apartment" | "house";

const METRO = ["서울", "경기", "인천"];

/** 형편(1~5분위)과 동네로 어린 시절 집의 모양을 정한다 */
export function homeKind(region: string, quintile: number): HomeKind {
  const rural = region.endsWith("군");
  if (rural) return "house";
  if (quintile === 1 && METRO.includes(region.split(" ")[0])) return "basement";
  if (quintile <= 2) return "villa";
  return "apartment";
}

export const HOME_NAME: Record<HomeKind, string> = {
  basement: "반지하 빌라",
  villa: "빌라·다세대",
  apartment: "아파트",
  house: "시골 단독주택",
};

export const QUINTILE_NAME = ["하위 20%", "하위 20~40%", "중간 40~60%", "상위 20~40%", "상위 20%"];

const byLabel = (id: string, label: string) => dist(id).find((d) => d.label === label)!.value;

export interface BirthFacts {
  region: string;
  sido: string;
  sex: Sex;
  quintile: number;
  /** 이 아기가 이 동네에서 태어날 확률(%) */
  probability: number;
  lifeExpectancy: { mine: number; national: number; id: string };
  motherAge: { mine: number; national: number; id: string };
  householdIncome: { mine: number; national: number; id: string };
  infantDeath: { mine: number; id: string };
  home: HomeKind;
}

export function birthFacts(seed: number, basis: "births" | "pop" = "births"): BirthFacts {
  const b = peekBirth(seed, basis);
  const src = dist(basis === "births" ? "region.births.sigungu" : "region.pop.sigungu");
  const total = src.reduce((s, d) => s + d.value, 0);
  const leId = `region.life_expectancy.${b.sex}.sido`;
  return {
    ...b,
    probability: (100 * src.find((d) => d.label === b.region)!.value) / total,
    lifeExpectancy: { mine: byLabel(leId, b.sido), national: LE[b.sex], id: leId },
    motherAge: { mine: byLabel("birth.mother_age.avg.sido", b.sido), national: num("birth.mother_age.avg"), id: "birth.mother_age.avg.sido" },
    householdIncome: { mine: byLabel("region.household_income.sido", b.sido), national: num("region.household_income.national"), id: "region.household_income.sido" },
    infantDeath: { mine: QX[b.sex][0] * 1000, id: "life.qx." + b.sex },
    home: homeKind(b.region, b.quintile),
  };
}

/** 지금 태어나는 아기가 많이 나오는 동네 상위 n곳(%) */
export function topRegions(basis: "births" | "pop", n = 10): { label: string; pct: number }[] {
  const src = dist(basis === "births" ? "region.births.sigungu" : "region.pop.sigungu");
  const total = src.reduce((s, d) => s + d.value, 0);
  return [...src].sort((a, b) => b.value - a.value).slice(0, n).map((d) => ({ label: d.label, pct: (100 * d.value) / total }));
}

export const regionLabels = (basis: "births" | "pop") => dist(basis === "births" ? "region.births.sigungu" : "region.pop.sigungu").map((d) => d.label);

/** 같은 해 태어난 한국인 중 deathAge보다 더 오래 산 사람의 비율(%) — 생명표 생존자 수로 */
export function livedLongerShare(sex: Sex, deathAge: number): number {
  const lx = dist(`life.lx.${sex}`).map((d) => d.value);
  return (100 * lx[Math.min(100, deathAge + 1)]) / lx[0];
}

/** 나이별 생존 비율(%) 곡선 0~100세 */
export function survivalCurve(sex: Sex): number[] {
  const lx = dist(`life.lx.${sex}`).map((d) => d.value);
  return lx.map((v) => (100 * v) / lx[0]);
}
