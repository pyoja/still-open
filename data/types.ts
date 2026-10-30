// 숫자 하나의 모양. 규칙은 CLAUDE.md "통계 숫자"와 docs/M1-DATA.md 2절.
export type Grade = "A" | "B" | "C" | "D";

export interface Datum {
  id: string; // 영역.대상.항목
  value?: number; // value 또는 values 중 하나
  values?: { label: string; value: number }[]; // 구간 비중처럼 여러 칸인 분포
  unit: string;
  source: string;
  year: number; // 기준 연도. 모르면 게시·보도 연도를 적고 note에 밝힌다
  url: string;
  grade: Grade;
  note: string;
}
