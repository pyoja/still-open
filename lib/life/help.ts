// 무거운 장면(사별·병·돌봄·외로움·학교의 어려움·빚) 아래에 작은 글씨로 붙는 도움 줄.
// 번호는 2026-11-04 공식 사이트에서 확인했다:
// 109 kfsp.or.kr · 1577-0199 mentalhealth.go.kr · 1388 mogef.go.kr · 129 mohw.go.kr · 1899-9988 nid.or.kr · 1397 kinfa.or.kr · 1350 1350.moel.go.kr
// 1303 국방헬프콜(국방부조사본부, 24시간, 현역 장병과 가족 모두 이용): new.mnd.go.kr 국방헬프콜 누리집과 korea.kr 정책뉴스에서 2026-11-11 확인
// 1336 도박문제 헬프라인(09:00~22:00, 365일): 110.go.kr 정부민원안내 상담사례에서 2026-12-10 확인
// 117(학교폭력)은 현행 공식 안내 페이지를 찾지 못해 넣지 않았다.

export const HELP = {
  mind: "마음이 힘들 때: 자살예방 상담전화 109 · 정신건강 위기상담 1577-0199 (24시간)",
  youth: "청소년 상담 1388 (24시간) · 자살예방 상담전화 109",
  military: "군 생활이 힘들 때: 국방헬프콜 1303 (24시간) · 자살예방 상담전화 109",
  care: "돌봄이 힘들 때: 치매상담콜센터 1899-9988 · 보건복지상담센터 129",
  sick: "보건복지상담센터 129 · 마음이 힘들 때 자살예방 상담전화 109",
  debt: "빚 상담: 서민금융콜센터 1397",
  wage: "임금체불 상담: 고용노동부 고객상담센터 1350",
  bully: "직장 괴롭힘 상담: 고용노동부 고객상담센터 1350 · 마음이 힘들 때 자살예방 상담전화 109",
  gamble: "도박 문제 상담 1336 (매일 오전 9시~밤 10시) · 자살예방 상담전화 109",
  scam: "전화 금융사기 의심: 경찰 112 · 금융감독원 1332",
} as const;

const CARE = new Set(["부모돌봄", "요양", "돌봄자", "기억"]);

/** 무거운 줄의 태그(둘째 태그가 세부 주제)와 나이로 도움 줄을 고른다 */
export function helpFor(tags: readonly string[], age: number): string {
  if (age < 20) return HELP.youth;
  if (tags.includes("병영")) return HELP.military;
  if (tags.some((t) => CARE.has(t))) return HELP.care;
  if (tags.includes("치료")) return HELP.sick;
  return HELP.mind;
}
