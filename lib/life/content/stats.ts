// 통계 데이터와 NoteLine을 활용한 간결한 표시 로직
// 사용자는 이 파일을 직접 수정하지 마세요 — CLAUDE.md의 통계 규칙을 따릅니다.

import type { SCtx } from "./types";
import { Note } from "../../engine/note";

export interface Stat {
  id: string;
  value: number;
  unit: string;
  source: string;
  year: number | null; // 연도 필수(null 불가)
  url: string | null;
  grade: "A" | "B" | "C" | "D"; // A(원표 확인)·B(보도자료)·C(기사만)·D(대체값, 이유 필수)
  note?: string; // D등급일 때 이유 필수
}

export interface StatCompare {
  id: string;
  mine: number;
  national: number;
  unit: string;
  source: string;
  year: number | null;
  url: string | null;
}

// NoteLine 컴포넌트로 통계 표시 — 2줄 이내로 간결화
export function formatStat(stat: Stat, compact: boolean = true): string {
  let base = `${stat.value}${stat.unit}`;
  if (compact) {
    // 중위값일 때만 출처 표시
    if (stat.grade === "A" || stat.grade === "B") {
      base += ` (${stat.source}${stat.year ? ", ${stat.year}년" : ""})`;
    }
  }
  return base;
  }

export function formatCompare(compare: StatCompare, compact: boolean = true): string {
  let mine = formatStat({ value: compare.mine, unit: compare.unit, source: compare.source, year: compare.year, grade: "A" }, compact);
  let national = formatStat({ value: compare.national, unit: compare.unit, source: compare.source, year: compare.year, grade: "A" }, compact);
  if (compact) {
    return `${mine} / ${national}`;
  }
  return `${mine} (전국 ${national})`;
}

// NoteLine으로 통계 설명 — 접기 기능 활용
export function statNote(stat: Stat): string {
  if (stat.grade === "D") {
    return `${stat.value}${stat.unit} (${stat.note})`;
  }
  return `${stat.value}${stat.unit}`;
}

// 비교 테이블을 NoteLine으로 생성
export function compareNote(compare: StatCompare, label: string = "비교"): Note {
  return {
    text: () => `${label}: ${formatCompare(compare)}`,
    id: compare.id,
    collapsed: true,
    children: () => [
      { text: () => `출처: ${compare.source}`, id: `${compare.id}-source` },
      { text: () => `연도: ${compare.year}`, id: `${compare.id}-year` },
      { text: () => `등급: ${compare.grade}`, id: `${compare.id}-grade` },
    ],
  };
}

// 2줄 이내로 통계 설명 생성
export function briefStat(stat: Stat, limit: number = 30): string {
  let s = `${stat.value}${stat.unit}`;
  if (s.length > limit) {
    s = s.substring(0, limit) + "…";
  }
  return s;
}