/** 커스텀 판 표시(2026-11-17 F): 출생 신고서와 결과 맨 위에 한 줄. 링크로 연 사람에게도 보인다 */
export function CustomNote() {
  return (
    <p className="rounded-md border border-dashed border-rule bg-sheet-2 px-3 py-2 text-xs leading-relaxed text-ink-2">
      <b className="mr-1 rounded-full border border-rule px-1.5 py-0.5 text-ink">커스텀 판</b>
      이름, 성별, 태어날 곳, 집안 형편 가운데 일부를 정해서 태어난 인생입니다. 기록에는 남지만 훈장과 도감, 첫 화면 통계에는 들어가지 않습니다.
    </p>
  );
}
