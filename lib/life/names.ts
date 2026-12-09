// 가상의 이름. 실제 사람과 관계없이 흔한 성과 이름 글자를 씨앗값으로 섞는다(통계가 아니라 연출이다).
import { createRng, type Rng } from "../engine/rng";
import type { Sex } from "./tables";

const SURNAME = ["김", "이", "박", "최", "정", "강", "조", "윤", "장", "임", "한", "오", "서", "신", "권", "황", "안", "송", "류", "홍"];
const GIVEN: Record<Sex, string[]> = {
  male: ["민준", "서준", "도윤", "예준", "시우", "하준", "주원", "지호", "지후", "준우", "현우", "건우", "우진", "승현", "지훈", "태양", "유찬", "도현"],
  female: ["서연", "서윤", "지우", "하윤", "민서", "지유", "채원", "수아", "지민", "하은", "예은", "유진", "소율", "다은", "은서", "하린", "아윤", "나은"],
};

/** 부모 세대(1990년대생 안팎)에 흔한 이름 글자. 가족 칸에서 쓴다 */
const PARENT_GIVEN: Record<Sex, string[]> = {
  male: ["성민", "재훈", "준호", "동현", "민수", "상우", "현석", "정훈", "영준", "진우", "승민", "태호"],
  female: ["지영", "수진", "은정", "미영", "혜진", "선영", "지현", "보람", "은영", "민정", "소영", "다혜"],
};
export function parentName(seed: number, sex: Sex, surname?: string): string {
  const r = createRng(seed).fork("parent-name");
  return (surname ?? r.pickWeighted(SURNAME, SURNAME.map(() => 1))) + r.pickWeighted(PARENT_GIVEN[sex], PARENT_GIVEN[sex].map(() => 1));
}

/** 형제자매의 이름(성 뺀 이름). 씨앗값과 자리 표시(tag)가 같으면 항상 같고, avoid에 든 이름(나, 다른 형제)과는 겹치지 않는다. 난수 줄기는 따로 써서 다른 굴림에 영향이 없다 */
export function siblingName(seed: number, sex: Sex, tag: string, avoid: string[]): string {
  const pool = GIVEN[sex];
  const start = pool.indexOf(createRng(seed).fork("sib-" + tag).pickWeighted(pool, pool.map(() => 1)));
  for (let k = 0; k < pool.length; k++) {
    const n = pool[(start + k) % pool.length];
    if (!avoid.includes(n)) return n;
  }
  return pool[start];
}

/** 주어진 난수 줄기로 흔한 이름 하나(성 뺀 이름). avoid에 든 이름과 겹치지 않게 다음 이름으로 넘긴다(손주 이름, 가족 깊이 L) */
export function pickGiven(r: Rng, sex: Sex, avoid: string[]): string {
  const pool = GIVEN[sex];
  const start = pool.indexOf(r.pickWeighted(pool, pool.map(() => 1)));
  for (let k = 0; k < pool.length; k++) { const n = pool[(start + k) % pool.length]; if (!avoid.includes(n)) return n; }
  return pool[start];
}

export function randomName(seed: number, sex: Sex): string {
  const r = createRng(seed).fork("name");
  return r.pickWeighted(SURNAME, SURNAME.map(() => 1)) + r.pickWeighted(GIVEN[sex], GIVEN[sex].map(() => 1));
}

/** 이름 목록을 다 쓴 판에서만 쓰는 이름(드묾) */
const EXTRA_GIVEN: Record<Sex, string[]> = {
  male: ["태민", "성훈", "재민", "동욱", "민성", "현준"],
  female: ["수빈", "예진", "가영", "혜원", "소연", "다인"],
};
/** 한 판 안에서 겹치지 않는 이름(성 붙임, 2026-11-17 C). randomName과 같은 이름을 뽑되 이미 쓴 이름(성 뺀 이름)이면 목록의 다음 이름으로 넘긴다. 고른 이름은 used에 넣는다 */
export function uniqueName(seed: number, sex: Sex, used: Set<string>): string {
  const full = randomName(seed, sex);
  const pool = [...GIVEN[sex], ...EXTRA_GIVEN[sex]];
  const start = pool.indexOf(full.slice(1));
  let g = full.slice(1);
  for (let k = 1; k <= pool.length && used.has(g); k++) g = pool[(start + k) % pool.length];
  used.add(g);
  return full[0] + g;
}

/** 반려동물 종. 이름(cast.ts PET 목록, 씨앗값으로 뽑힌 이름)마다 종이 하나로 고정되어 같은 판에서는 평생 같다. 난수는 쓰지 않는다 */
const PET_KIND: Record<string, "강아지" | "고양이"> = { 콩이: "강아지", 보리: "강아지", 두부: "고양이", 나비: "고양이", 까미: "고양이", 호두: "강아지", 모카: "강아지", 탄이: "강아지", 솜이: "고양이", 밤이: "고양이" };
export const petKind = (name: string): "강아지" | "고양이" => PET_KIND[name] ?? "강아지";
