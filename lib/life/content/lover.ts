// 사귀는 사람, 소개팅 상대의 소개 한 줄(2026-11-06 이야기 공감 고치기 포크 2).
// 이름은 엔진이 지어 내고, 이 파일은 그 이름에서 나이와 직업을 정해 "스물아홉 살 간호사"처럼 한 줄로 만든다.
// 이름 글자로만 정하므로 난수 줄기를 건드리지 않고, 한 사람은 평생 같은 소개로 불린다. 지어낸 사람이다.
import { nativeAge } from "./pick";

const JOBS = [
  "간호사", "초등학교 교사", "디자이너", "개발자", "회계사무소 직원", "약사", "은행원", "마케터", "물리치료사",
  "건축 설계사", "영양사", "번역가", "구청 공무원", "편집자", "물류회사 직원", "연구원", "카페 사장", "방송국 작가",
];

const hash = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

/** 나와 비슷한 또래(위아래 세 해)의 직업 있는 사람 */
export function loverInfo(name: string, myAge: number): string {
  const h = hash(name);
  const age = Math.max(20, myAge + (h % 7) - 3);
  return `${nativeAge(age)} ${JOBS[Math.floor(h / 7) % JOBS.length]}`;
}
