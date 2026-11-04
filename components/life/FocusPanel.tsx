"use client";
// 올해의 초점: 가운데 위 카드. 기본은 자동, 칩을 눌러 직접 정하고 다시 누르면 자동으로 돌아간다.
// 칩 이름은 단계별로 다르지만 효과는 엔진의 초점(study/health/people/rest) 중 하나로 이어진다.
// 직장에 다니는 동안은 초점 대신 "올해의 태도" 3버튼(버티기/이직 준비/딱 월급만큼)을 보인다. 이직 준비는 올해·내년 옮기는 선택 확률 +10%p.
import { FOCUS, type Focus } from "@/lib/life/events";
import type { Status } from "@/lib/life/simulate";
import { fxText } from "./Modals";

interface Chip { key: string; label: string; focus: Focus }

const STUDENT: Chip[] = [
  { key: "s-study", label: "공부", focus: "study" },
  { key: "s-friend", label: "친구와 놀기", focus: "people" },
  { key: "s-home", label: "집안 돕기", focus: "people" },
  { key: "s-sport", label: "운동", focus: "health" },
  { key: "s-hobby", label: "취미", focus: "rest" },
];
const ADULT: Chip[] = [
  { key: "a-work", label: "일", focus: "study" },
  { key: "a-family", label: "가족", focus: "people" },
  { key: "a-friend", label: "친구", focus: "people" },
  { key: "a-health", label: "건강", focus: "health" },
  { key: "a-rest", label: "쉼", focus: "rest" },
];
const WORK: Chip[] = [
  { key: "w-endure", label: "버티기", focus: "endure" },
  { key: "w-prep", label: "이직 준비", focus: "prep" },
  { key: "w-coast", label: "딱 월급만큼", focus: "coast" },
];
const SENIOR: Chip[] = [
  { key: "o-health", label: "건강", focus: "health" },
  { key: "o-family", label: "가족", focus: "people" },
  { key: "o-friend", label: "친구", focus: "people" },
  { key: "o-learn", label: "취미·배움", focus: "study" },
  { key: "o-rest", label: "쉼", focus: "rest" },
];

/** 나이·처지에 맞는 칩 목록. 6세 미만은 고를 수 없다. 직장에 다니면 태도 3버튼 */
export function chipsFor(age: number, status?: Status): Chip[] {
  return age < 6 ? [] : age <= 18 ? STUDENT : status === "job" ? WORK : age < 65 ? ADULT : SENIOR;
}

/** 고른 칩 → 엔진에 넘길 초점. 나이·처지가 바뀌어 목록에 없으면 자동(undefined) */
export function focusFor(key: string | undefined, age: number, status?: Status): Focus | undefined {
  return chipsFor(age, status).find((c) => c.key === key)?.focus;
}

export function FocusPanel({ age, status, value, onChange }: { age: number; status?: Status; value: string | undefined; onChange: (key: string | undefined) => void }) {
  const chips = chipsFor(age, status);
  const title = chips === WORK ? "올해의 태도" : "올해의 초점";
  const chosen = chips.find((c) => c.key === value);
  if (chips.length === 0) {
    return (
      <section className="rounded-md border border-rule bg-sheet px-4 py-3" aria-label="올해의 초점">
        <h3 className="text-base font-bold">올해의 초점</h3>
        <p className="mt-1 text-[15px] text-ink-2">아직 아기입니다. 어른들이 알아서 돌봐 주고, 올해의 초점은 6세부터 정할 수 있어요.</p>
      </section>
    );
  }
  return (
    <section className="rounded-md border-2 border-rule bg-sheet px-4 py-3" aria-label={title}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="text-base font-bold">{title}</h3>
        <p className={`text-[13px] font-bold ${chosen ? "text-ink-2" : "text-open"}`}>
          {chosen ? "직접 정했어요 · 같은 칩을 다시 누르면 자동으로" : "알아서 고르는 중 · 누르면 직접 정해요"}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`${title} 고르기`}>
        {chips.map((c) => (
          <button key={c.key} type="button" aria-pressed={chosen?.key === c.key} aria-label={`${title} ${c.label}: ${fxText(FOCUS[c.focus].fx)}`} onClick={() => onChange(chosen?.key === c.key ? undefined : c.key)} className={`min-h-11 rounded-full border px-4 py-1 text-[15px] font-bold lg:min-h-0 lg:px-4 ${chosen?.key === c.key ? "border-[#1a1f26] bg-sign text-[#1a1f26]" : "border-rule"}`}>
            {chosen?.key === c.key && <span aria-hidden="true">✓ </span>}{c.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-ink-2">
        {chosen ? `${chosen.label}: ${fxText(FOCUS[chosen.focus].fx)}${chosen.focus === "prep" ? " · 올해와 내년 이직 확률 +10%p" : ""}` : chips === WORK ? "회사에서 올해를 어떤 태도로 보낼지 정합니다. 이직 준비는 이직 확률도 올립니다." : "한 해 동안 어디에 마음을 쓸지 정합니다. 상태 막대에만 영향을 줍니다."}
      </p>
    </section>
  );
}
