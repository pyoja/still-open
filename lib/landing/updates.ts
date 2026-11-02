// 첫 화면의 업데이트 기록. 최신이 위. 화면에서 보이는 변화만 이용자의 말로 적는다(코드·파일 이름 금지).
export type UpdateEntry = { date: string; text: string };

export const UPDATES: UpdateEntry[] = [
  { date: "2026-11-02", text: "첫 화면을 새로 꾸몄습니다. 제목이 커지고, 오늘 태어난 아기·혼인신고·새로 문 연 가게 숫자(환산값)가 시간에 따라 올라갑니다." },
  { date: "2026-11-02", text: "진로 질문이 19세에 한 번 나옵니다. 25~29세 실업률이 지나치게 높게 나오던 문제도 고쳤습니다." },
  { date: "2026-10-31", text: "출생 신고서의 칸이 처음부터 제자리에 있고, 마음에 안 들면 다시 뽑을 수 있습니다. 시작 버튼은 화면 아래에 붙어 있습니다." },
  { date: "2026-10-31", text: "진행 화면의 버튼 위치를 조정했고, 새 이야기가 올라오면 화면이 자동으로 따라 내려갑니다." },
  { date: "2026-10-31", text: "청소년기와 직장 생활 이야기에 선택의 대가와 역경이 더해졌습니다." },
];

/** "2026-11-02" → "11월 2일" */
export function formatUpdateDate(date: string): string {
  const [, m, d] = date.split("-");
  return `${Number(m)}월 ${Number(d)}일`;
}
