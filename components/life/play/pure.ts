// 게임 진행 화면의 순수 함수: 처지 한 줄, 직위, 효과 칩, 이야기 줄 순차 표시, 자동 결정 규칙.
import type { States } from "@/lib/life/events";
import type { Status, YearRow } from "@/lib/life/simulate";
import { formatMan, STATUS_NAME, statusOf } from "@/lib/life/narrate";

/** 화면에 쓰는 상태 이름(엔진의 '건강'은 화면에서 '체력') */
export const STATE_LABEL: Record<keyof States, string> = { health: "체력", mind: "행복", skill: "역량", bond: "관계" };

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
  baby: "아기", college: "대학생", military: "군 복무", seeking: "구직 중", prep: "취업 준비", leave: "육아휴직", home: "전업", rest: "쉬는 중", retired: "은퇴",
};

/** 학교 단계가 시작되는 나이(narrate.ts의 6·13·16세와 같은 값). 경계는 여기서만 정한다 */
export const SCHOOL_START = { elementary: 6, middle: 13, high: 16 } as const;

export function schoolName(age: number): string {
  return age < SCHOOL_START.middle ? "초등학생" : age < SCHOOL_START.high ? "중학생" : "고등학생";
}

/** 인생 지도 칸 한 개의 표시: 글자(처지가 바뀌는 해), 학교 단계(칸 색 농도), 사건 점 */
export interface MapCell { char?: string; school?: 0 | 1 | 2; marks: string[] }

const MAP_CHAR: Partial<Record<Status, string>> = { college: "대", military: "군", prep: "준", job: "직", selfemp: "자", seeking: "구", leave: "휴", home: "집", rest: "쉼", retired: "은" };

/** 해마다 칸 표시를 정한다. 학교는 6·13·16세에 초·중·고, 일은 처음 시작하거나 회사가 바뀐 해에 직, 사건 점은 혼(결혼)·아(아이)·집(내 집) */
export function mapCells(rows: YearRow[]): MapCell[] {
  return rows.map((r, i) => {
    const prev = rows[i - 1];
    const cell: MapCell = { marks: [] };
    if (r.status === "school") {
      const stage = r.age === SCHOOL_START.elementary ? 0 : r.age === SCHOOL_START.middle ? 1 : r.age === SCHOOL_START.high ? 2 : undefined;
      cell.school = r.age < SCHOOL_START.middle ? 0 : r.age < SCHOOL_START.high ? 1 : 2;
      if (stage !== undefined) cell.char = ["초", "중", "고"][stage];
      else if (!prev || prev.status !== "school") cell.char = ["초", "중", "고"][cell.school];
    } else if (MAP_CHAR[r.status] && (!prev || prev.status !== r.status || (r.status === "job" && !!prev.company && !!r.company && prev.company !== r.company))) {
      cell.char = MAP_CHAR[r.status];
    }
    if (r.marital === "married" && prev && prev.marital !== "married") cell.marks.push("혼");
    if (r.kid) cell.marks.push("아");
    if (r.owner && prev && !prev.owner) cell.marks.push("집");
    return cell;
  });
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
export const AUTO_PICK_MS = 5000;

/** 자동 결정을 걸어도 되는 창인가: 켜져 있고 큰 갈림길·합격 통지서가 아닐 때만 */
export function autoAllowed(auto: boolean, major: boolean): boolean {
  return auto && !major;
}

/** 배속 여섯 칸. 숫자키 1~6이 차례로 이 칸에 대응한다(2026-11-14 사용자) */
export const SPEEDS = [1, 2, 4, 8, 12, 16] as const;

export type DigitAction = { kind: "pick"; index: number } | { kind: "speed"; speed: number } | null;

/** 숫자키 1~6: 결정 창이 떠 있으면 선택지 번호, 없으면 배속. 접힌 창에서는 아무 일도 없다(실수로 배속이 바뀌지 않게) */
export function digitAction(key: string, st: { modal: boolean; folded: boolean; optionCount: number }): DigitAction {
  if (!/^[1-6]$/.test(key)) return null;
  const i = Number(key) - 1;
  if (st.modal) return st.folded || i >= st.optionCount ? null : { kind: "pick", index: i };
  return { kind: "speed", speed: SPEEDS[i] };
}

const signedMan = (v: number) => (v < 0 ? `−${formatMan(-v)}` : formatMan(v));
const plusMan = (v: number) => (v > 0 ? `+${formatMan(v)}` : signedMan(v));
/** 연도 결산 한 줄: 일하는 해는 번 돈, 세금과 보험, 쓴 돈, 모은 돈, 이자, 투자, 통장. 일하지 않는 해는 굴린 돈이 있을 때만 투자와 통장(2026-11-17 D5) */
export function yearSum(x: YearRow): string | undefined {
  const m = x.money;
  if (!m) return undefined;
  const inv = m.invest ? `투자 ${plusMan(m.invest)}` : "";
  if (x.status !== "job" && x.status !== "selfemp") return inv ? `${inv}, 통장 ${signedMan(x.bank)}` : undefined;
  const saved = m.earn - m.tax - m.spend - m.loanPay;
  return `번 돈 ${formatMan(m.earn)}, 세금과 보험 ${formatMan(m.tax)}, 쓴 돈 ${formatMan(m.spend)}, 모은 돈 ${signedMan(saved)}, 이자 ${signedMan(m.interest)}${inv ? `, ${inv}` : ""}, 통장 ${signedMan(x.bank)}`;
}

/** 왼쪽 "일" 칸 3줄(2026-11-17 E): 1줄 처지와 회사(가게), 직급 / 2줄 연봉(한 해 수입) / 3줄 세후 월급(월 수입). 소득이 없으면 1줄만 */
export function workLines(x: YearRow | undefined): string[] {
  if (!x) return ["—"];
  if (x.status === "job") return [[STATUS_NAME.job, x.company, x.rank].filter(Boolean).join(", "), x.income > 0 ? `연봉 ${formatMan(x.annual ?? x.income * 12)}` : "", x.net ? `세후 월급 ${formatMan(x.net)}` : ""].filter(Boolean);
  const head = x.status === "selfemp" ? [STATUS_NAME.selfemp, x.shop].filter(Boolean).join(", ") : statusOf(x);
  return [head, x.income > 0 ? `한 해 수입 ${formatMan(x.income * 12)}` : "", x.income > 0 ? `월 수입 ${formatMan(x.income)}` : ""].filter(Boolean);
}

/** 잠시 멈춤 이정표 나이(2026-12-15): 성인 문턱, 서른, 마흔, 환갑 무렵(65), 팔십. 확률과 결과는 건드리지 않고 화면만 한 번 멈춘다 */
export const MILESTONE_AGES = [19, 30, 40, 65, 80] as const;

/** 이 나이에 이정표 카드를 띄울지(이미 보여 준 나이는 다시 띄우지 않는다) */
export function isMilestone(age: number, seen: ReadonlySet<number>): boolean {
  return (MILESTONE_AGES as readonly number[]).includes(age) && !seen.has(age);
}

export interface MilestoneRecap { age: number; job: string; family: string }

/** "여기까지 살았어요" 카드 내용: 나이, 하는 일, 가족 한 줄 */
export function milestoneRecap(row: YearRow): MilestoneRecap {
  const marital = { single: "미혼", married: "결혼", divorced: "이혼", widowed: "사별" }[row.marital];
  return { age: row.age, job: workLines(row)[0], family: `${marital}${row.children ? `, 아이 ${row.children}명` : ""}` };
}
