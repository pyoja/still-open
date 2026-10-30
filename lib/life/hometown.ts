// 고향 카드의 계산. 내 시·군·구를 전국 평균과 나란히 놓는다. 숫자는 모두 data/*.json에서 읽는다(출처 id를 함께 돌려준다).
import { dist, num } from "../engine/data";

const POP = dist("region.pop.sigungu");
const BIRTHS = new Map(dist("region.births.sigungu").map((d) => [d.label, d.value]));
const TFR = new Map(dist("region.tfr.sigungu").map((d) => [d.label, d.value]));
const bySido = (id: string) => new Map(dist(id).map((d) => [d.label, d.value]));
const LE_M = bySido("region.life_expectancy.male.sido");
const LE_F = bySido("region.life_expectancy.female.sido");
const INCOME = bySido("region.household_income.sido");
const APT = bySido("region.apt_price.sido");

export interface Pair { value: number; national: number; id: string; nationalId: string }

export interface Hometown {
  region: string;
  sido: string;
  pop: Pair;
  /** 인구 순위(1이 가장 큼)와 전체 곳 수 */
  rank: number;
  of: number;
  births: number;
  /** 지금 태어나는 아기 가운데 이 동네 몫(%) */
  birthShare: number;
  tfr: Pair;
  /** 인구 1천 명당 출생아 수와 전국 값 */
  birthRate: { value: number; national: number };
  /** 인구 대비 출생아 수가 전국의 몇 %인가(100이면 전국 평균). 값이 낮을수록 아기가 적게 태어나는 동네 */
  birthRateIndex: number;
  lifeExpectancyMale: Pair;
  lifeExpectancyFemale: Pair;
  income: Pair;
  aptPrice: Pair;
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

export function hometown(region: string): Hometown {
  const popRow = POP.find((d) => d.label === region);
  if (!popRow) throw new Error(`없는 시·군·구: ${region}`);
  const sido = region.split(" ")[0];
  const sorted = [...POP].sort((a, b) => b.value - a.value);
  const births = BIRTHS.get(region) ?? 0;
  const popTotal = num("region.pop.total");
  const birthsTotal = num("region.births.total");
  const nationalRate = (birthsTotal / popTotal) * 1000;
  const rate = (births / popRow.value) * 1000;
  const pair = (value: number, national: number, id: string, nationalId: string): Pair => ({ value, national, id, nationalId });
  return {
    region, sido,
    pop: pair(popRow.value, popTotal, "region.pop.sigungu", "region.pop.total"),
    rank: sorted.findIndex((d) => d.label === region) + 1,
    of: POP.length,
    births,
    birthShare: round((100 * births) / birthsTotal),
    tfr: pair(TFR.get(region)!, num("region.tfr.national"), "region.tfr.sigungu", "region.tfr.national"),
    birthRate: { value: round(rate), national: round(nationalRate) },
    birthRateIndex: Math.round((100 * rate) / nationalRate),
    lifeExpectancyMale: pair(LE_M.get(sido)!, num("life.expectancy.male"), "region.life_expectancy.male.sido", "life.expectancy.male"),
    lifeExpectancyFemale: pair(LE_F.get(sido)!, num("life.expectancy.female"), "region.life_expectancy.female.sido", "life.expectancy.female"),
    income: pair(INCOME.get(sido)!, num("region.household_income.national"), "region.household_income.sido", "region.household_income.national"),
    aptPrice: pair(APT.get(sido)!, num("region.apt_price.national"), "region.apt_price.sido", "region.apt_price.national"),
  };
}

/** 태어난 곳과 지금 사는 곳을 견준 표(같은 곳이면 null) */
export function compareHometowns(birthRegion: string, region: string) {
  if (birthRegion === region) return null;
  const a = hometown(birthRegion);
  const b = hometown(region);
  const ratio = (x: number, y: number) => round(y / x, 2);
  return { from: a, to: b, aptPriceRatio: ratio(a.aptPrice.value, b.aptPrice.value), incomeRatio: ratio(a.income.value, b.income.value), tfrDiff: round(b.tfr.value - a.tfr.value, 3), popRatio: ratio(a.pop.value, b.pop.value) };
}
