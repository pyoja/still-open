// 첫 화면 시·도 17칸 지도용: 시·군·구 출생 수를 시·도로 합산한다. 좌표 자료가 없어 지도 대신 칸 배치로 보인다.
import { dist } from "../engine/data";
import { QUINTILE_NAME, familyOf } from "../life/facts";
import { peekBirth, peekFamily } from "../life/simulate";

/** [표시 이름, 데이터 접두어, 행, 열] — 대략의 위치만 닮은 칸 배치 */
export const PROVINCES: { name: string; key: string; row: number; col: number }[] = [
  { name: "인천", key: "인천", row: 1, col: 1 }, { name: "서울", key: "서울", row: 1, col: 2 }, { name: "경기", key: "경기", row: 1, col: 3 }, { name: "강원", key: "강원", row: 1, col: 4 },
  { name: "충남", key: "충남", row: 2, col: 2 }, { name: "세종", key: "세종", row: 2, col: 3 }, { name: "충북", key: "충북", row: 2, col: 4 }, { name: "경북", key: "경북", row: 2, col: 5 },
  { name: "전북", key: "전북", row: 3, col: 2 }, { name: "대전", key: "대전", row: 3, col: 3 }, { name: "대구", key: "대구", row: 3, col: 4 }, { name: "울산", key: "울산", row: 3, col: 5 },
  { name: "광주", key: "광주", row: 4, col: 2 }, { name: "경남", key: "경남", row: 4, col: 4 }, { name: "부산", key: "부산", row: 4, col: 5 },
  { name: "전남", key: "전남", row: 5, col: 3 }, { name: "제주", key: "제주", row: 6, col: 2 },
];

/** 시·도별 출생 비중(%). 접두어가 17곳에 안 맞는 값이 있으면 합계가 100이 안 되므로 시험이 잡는다 */
export function provinceShares(): { name: string; pct: number }[] {
  const rows = dist("region.births.sigungu");
  const total = rows.reduce((s, r) => s + r.value, 0);
  return PROVINCES.map((p) => ({
    name: p.name,
    pct: (100 * rows.filter((r) => r.label.split(" ")[0] === p.key).reduce((s, r) => s + r.value, 0)) / total,
  }));
}

const MONTHS = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"];

/** 출생신고서 미리보기에 돌려 보여 줄 값. 씨앗값이 같으면 엔진이 뽑는 값과 같다 */
export function sampleBirth(seed: number) {
  const b = peekBirth(seed);
  const f = familyOf(seed, b.sex, peekFamily(seed));
  return {
    region: b.region,
    income: QUINTILE_NAME[b.quintile - 1],
    order: f.order === 1 ? "첫째" : f.order === 2 ? "둘째" : f.order === 3 ? "셋째" : `${f.order}째`,
    month: MONTHS[(f.month - 1 + 12) % 12] ?? `${f.month}월`,
  };
}
