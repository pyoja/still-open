"use client";

import { useEffect, useRef } from "react";
import { UPDATES, formatUpdateDate } from "@/lib/landing/updates";

const PREVIEW = 3;

/** 시작 버튼 바로 아래의 업데이트 기록. 최근 몇 줄만 보이고 "모두 보기"로 창을 연다 */
export function Updates() {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    // 바깥(배경)을 누르면 닫힌다
    const onClick = (e: MouseEvent) => { if (e.target === d) d.close(); };
    d.addEventListener("click", onClick);
    return () => d.removeEventListener("click", onClick);
  }, []);
  return (
    <section aria-label="업데이트 기록" className="rounded-md border border-rule bg-sheet p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold">업데이트 기록</h2>
        <button type="button" onClick={() => ref.current?.showModal()} className="text-sm font-bold text-office underline underline-offset-4">모두 보기</button>
      </div>
      <ul className="mt-2 flex flex-col gap-2">
        {UPDATES.slice(0, PREVIEW).map((u) => (
          <li key={u.date + u.text} className="text-sm leading-snug">
            <time className="font-mono text-xs text-office">{formatUpdateDate(u.date)}</time>
            <p>{u.text}</p>
          </li>
        ))}
      </ul>
      <dialog ref={ref} aria-label="업데이트 기록" className="m-auto max-h-[80vh] w-[min(28rem,calc(100vw-2rem))] rounded-xl border-2 border-[#1a1f26] bg-sheet p-0 text-ink shadow-[4px_4px_0_#1a1f26] backdrop:bg-black/50 dark:border-ink">
        <div className="sticky top-0 flex items-center justify-between border-b border-rule bg-sheet px-4 py-3">
          <h2 className="font-bold">업데이트 기록</h2>
          <button type="button" onClick={() => ref.current?.close()} className="text-sm text-ink-2" aria-label="닫기">✕ 닫기</button>
        </div>
        <ul>
          {UPDATES.map((u) => (
            <li key={u.date + u.text} className="border-b border-dashed border-rule px-4 py-3 text-sm leading-relaxed last:border-b-0">
              <time className="font-mono text-xs text-office">{formatUpdateDate(u.date)}</time>
              <p>{u.text}</p>
            </li>
          ))}
        </ul>
      </dialog>
    </section>
  );
}
