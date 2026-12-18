import type { StoryLine } from "./simulate";

// 19세 입시 줄을 시간순으로 세운다(2026-12-18 사용자: 합격 발표 낙방이 수능 날 아침보다 먼저 나왔다).
// 순서: 수능 날 아침 → 수능 마치고 → 졸업식 → 합격 발표 기다림 → 합격 발표 결과.
// 입시 줄들끼리만 자리를 바꾸고, 다른 줄(날씨, 용돈 같은 풍경 줄)은 그 자리를 그대로 지킨다.
export function chronoRank(l: StoryLine): number | undefined {
  switch (l.id) {
    case "cu_suneung_day": return 0;
    case "s18_suneung": return l.variant === 0 ? 0 : 1;
    case "cu_suneung_after":
    case "y_after_suneung": return 1;
    case "s18_graduation":
    case "cu_graduation": return 2;
    case "y_college_apply": return 3;
    case "csat_pick":
    case "csat": return 4;
    default: return undefined;
  }
}

/** story 안의 입시 줄을 시간순으로 다시 놓는다. 줄 개수와 자리는 그대로라 결과 줄을 넣는 자리(decAt)가 변하지 않는다 */
export function chronoOrder(story: StoryLine[]): void {
  const slots: number[] = [];
  story.forEach((l, i) => { if (chronoRank(l) !== undefined) slots.push(i); });
  if (slots.length < 2) return;
  const sorted = slots.map((i) => story[i]).sort((a, b) => chronoRank(a)! - chronoRank(b)!); // 안정 정렬
  slots.forEach((i, k) => { story[i] = sorted[k]; });
}
