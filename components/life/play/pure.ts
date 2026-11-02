// 게임 진행 화면의 순수 함수: 처지 한 줄, 직위, 효과 칩, 이야기 줄 순차 표시, 자동 결정 규칙.
import type { States } from "@/lib/life/events";
import type { Status, YearRow } from "@/lib/life/simulate";

/** 화면에 쓰는 상태 이름(엔진의 '건강'은 화면에서 '체력') */
export const STATE_LABEL: Record<keyof States, string> = { health: "체력", mind: "마음", skill: "역량", bond: "관계" };

/** 일한 햇수(끝낸 해) → 직위. 사원 0~2·대리 3~6·과장 7~11·차장 12~17·부장 18+ */
export function rankOf(yearsWorked: number): string {
  if (yearsWorked >= 18) return "부장";
  if (yearsWorked >= 12) return "차장";
  if (yearsWorked >= 7) return "과장";
  if (yearsWorked >= 3) return "대리";
  return "사원";
}

/** 지금까지(현재 해 포함) 직장인이었던 해의 수 */
export function workYearsOf(rows: YearRow[]): number {
  return rows.filter((r) => r.status === "job").length;
}

const BASIC: Record<Exclude<Status, "school" | "job" | "selfemp">, string> = {
  baby: "아기", college: "대학생", military: "군 복무", seeking: "구직 중", prep: "취업 준비", leave: "육아휴직", retired: "은퇴",
};

function schoolName(age: number): string {
  return age <= 12 ? "초등학생" : age <= 15 ? "중학생" : "고등학생";
}

export interface StandingInput { status: Status; age: number; workYears: number; industry?: string }

/** 머리줄용 처지 한 줄. 직장인은 "사원 · 제조업 · 1년 차"(1년 차 = 일한 햇수 0). 자영업은 "자영업 사장님" */
export function standingLong(s: StandingInput): string {
  if (s.status === "job") {
    const w = Math.max(1, s.workYears);
    return [rankOf(w - 1), s.industry, `${w}년 차`].filter(Boolean).join(" · ");
  }
  if (s.status === "selfemp") return "자영업 사장님";
  if (s.status === "school") return schoolName(s.age);
  return BASIC[s.status];
}

/** 사람 카드용 짧은 처지: 직장인은 "사원 · 제조업", 나머지는 처지 이름 */
export function standingShort(s: StandingInput): string {
  if (s.status === "job") return [rankOf(Math.max(1, s.workYears) - 1), s.industry].filter(Boolean).join(" · ");
  if (s.status === "selfemp") return "자영업";
  if (s.status === "school") return schoolName(s.age);
  return BASIC[s.status];
}

export interface FxChipData { key: keyof States; label: string; delta: number }

/** 효과 → 칩 데이터(0은 뺀다). 순서는 체력·마음·역량·관계 */
export function fxChips(fx: Partial<States> | undefined): FxChipData[] {
  if (!fx) return [];
  return (["health", "mind", "skill", "bond"] as (keyof States)[])
    .filter((k) => fx[k])
    .map((k) => ({ key: k, label: STATE_LABEL[k], delta: fx[k]! }));
}

/** 칩 글자: "체력 −5" / "마음 +4" */
export function fxChipText(c: FxChipData): string {
  return `${c.label} ${c.delta > 0 ? "+" : "−"}${Math.abs(c.delta)}`;
}

/** 이번 해 게이지(0~1)에서 이야기 n줄 중 몇 줄이 나와 있어야 하나. 줄은 게이지가 1/(n+1), 2/(n+1)… 차오를 때 하나씩 나온다 */
export function linesAtProgress(p: number, n: number): number {
  return Math.max(0, Math.min(n, Math.floor(p * (n + 1))));
}

/** 다음 결정까지 달리기·움직임 줄이기면 한꺼번에 */
export function isInstantReveal(fastForward: boolean, reducedMotion: boolean): boolean {
  return fastForward || reducedMotion;
}

/** 지금 보여 줄 줄 수 */
export function visibleCount(shown: number, total: number, instant: boolean): number {
  return instant ? total : Math.max(0, Math.min(shown, total));
}

/** 일반 사건의 자동 결정 시간(ms). 배속과 무관하게 고정 */
export const AUTO_PICK_MS = 12000;

/** 자동 결정을 걸어도 되는 창인가: 켜져 있고 큰 갈림길·합격 통지서가 아닐 때만 */
export function autoAllowed(auto: boolean, major: boolean): boolean {
  return auto && !major;
}
