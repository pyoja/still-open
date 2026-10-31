"use client";
// 출처 한 줄: `기관 · 연도`만 작게 보이고, 누르면 자세한 표 이름이 펼쳐진다
import { cite } from "@/lib/engine/data";

export function Src({ id }: { id: string }) {
  const c = cite(id);
  const org = c.source.split("·")[0].trim();
  const mark = c.grade === "C" || c.grade === "D" ? " · 기사 인용" : "";
  return (
    <details className="text-[10px] leading-snug text-ink-2/70">
      <summary className="cursor-pointer list-none">{org} · {c.year}{mark}</summary>
      <span className="block">{c.source}</span>
    </details>
  );
}

/** 값(크게) / 설명(작게, 왼쪽 세로선) / 출처(가장 작게) 세 단계 중 설명 + 출처 묶음 */
export function Note({ lines, ids = [] }: { lines: string[]; ids?: string[] }) {
  return (
    <div className="mt-1.5 border-l-2 border-rule bg-sheet-2 py-1 pl-2.5 pr-2">
      {lines.map((t) => <p key={t} className="text-xs leading-relaxed text-ink-2">{t}</p>)}
      {ids.map((id) => <Src key={id} id={id} />)}
    </div>
  );
}
