// 가상의 이름. 실제 사람과 관계없이 흔한 성과 이름 글자를 씨앗값으로 섞는다(통계가 아니라 연출이다).
import { createRng } from "../engine/rng";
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

export function randomName(seed: number, sex: Sex): string {
  const r = createRng(seed).fork("name");
  return r.pickWeighted(SURNAME, SURNAME.map(() => 1)) + r.pickWeighted(GIVEN[sex], GIVEN[sex].map(() => 1));
}
