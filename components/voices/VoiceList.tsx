"use client";
// 첫 화면 "먼저 살아 본 사람들의 한마디"와 결과 화면의 최근 세 줄. 서버가 꺼져 있으면 아무것도 그리지 않는다.
import { useState } from "react";
import { endedLabel, FEW_NOTES, FIRST_SHOWN, STATS_MIN } from "@/lib/voices/voices";
import { reportedIds, reportNote, useVoices, type VoiceNote } from "./api";

function NoteItem({ n, reported, onReport }: { n: VoiceNote; reported?: boolean; onReport?: () => void }) {
  return (
    <li className="border-b border-rule pb-2 last:border-b-0">
      <p className="break-keep text-base leading-snug">“{n.text}”</p>
      <p className="mt-0.5 flex items-center justify-between gap-2 text-xs text-ink-2">
        <span>{endedLabel(n.age, n.title)}</span>
        {onReport && (
          <button type="button" onClick={onReport} disabled={reported} className="shrink-0 underline underline-offset-2 disabled:no-underline disabled:opacity-60">
            {reported ? "신고됨" : "신고"}
          </button>
        )}
      </p>
    </li>
  );
}

export function VoiceList() {
  const v = useVoices();
  const [all, setAll] = useState(false);
  const [reported, setReported] = useState<number[] | null>(null);
  if (!v) return null;
  const done = reported ?? reportedIds();
  const notes = v.notes.filter((n) => !done.includes(n.id));
  const shown = all ? notes : notes.slice(0, FIRST_SHOWN);
  const few = notes.length < FEW_NOTES;
  return (
    <section aria-labelledby="voices-h" className="rounded-md border border-rule bg-sheet p-4">
      <h2 id="voices-h" className="font-sign text-2xl">먼저 살아 본 사람들의 한마디</h2>
      {v.top && v.total >= STATS_MIN && <p className="mt-1 text-sm text-ink-2">지금까지 {v.total.toLocaleString("ko-KR")}명이 살았고 가장 많은 결말은 「{v.top}」입니다.</p>}
      {shown.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {shown.map((n) => (
            <NoteItem key={n.id} n={n} onReport={() => { setReported([...done, n.id]); reportNote(n.id); }} />
          ))}
        </ul>
      )}
      {!all && notes.length > FIRST_SHOWN && (
        <button type="button" onClick={() => setAll(true)} className="mt-2 text-sm font-bold text-office underline underline-offset-4">한마디 {notes.length - FIRST_SHOWN}개 더 보기</button>
      )}
      {few && (
        <>
          <p className="mt-2 text-sm">아직 한마디가 적습니다. 한 판 살고 첫 줄을 남겨 주세요.</p>
          {v.recent.length > 0 && (
            <>
              <h3 className="mt-3 text-sm font-bold">방금 끝난 인생들</h3>
              <ul className="mt-1 flex flex-col gap-1 text-sm">
                {v.recent.map((r, i) => (
                  <li key={i}><span className="text-ink-2">{r.region}</span> {endedLabel(r.age, r.title)}</li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}

/** 결과 화면 "새로 태어나기" 위의 최근 한마디 세 줄 */
export function RecentVoices() {
  const v = useVoices();
  const notes = v?.notes.slice(0, 3) ?? [];
  if (!notes.length) return null;
  return (
    <section aria-labelledby="recent-voices-h" className="w-full rounded-md border border-rule bg-sheet p-3">
      <h3 id="recent-voices-h" className="text-sm font-bold">먼저 살아 본 사람들의 한마디</h3>
      <ul className="mt-2 flex flex-col gap-2">
        {notes.map((n) => <NoteItem key={n.id} n={n} />)}
      </ul>
    </section>
  );
}
