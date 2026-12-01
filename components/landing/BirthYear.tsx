"use client";
// 첫 화면 출생 연도 계산기. 넣은 해는 이 화면 상태에만 있고 어디에도 저장하지 않는다.
import Link from "next/link";
import { useState } from "react";
import { Cite } from "@/components/ui";
import { BIRTH_YEARLY_ID, birthYearInfo, birthYearRange } from "@/lib/landing/birthYear";
import { BIRTH_YEAR } from "@/lib/life/facts";

const fmt = (n: number) => n.toLocaleString("ko-KR");

export function BirthYear() {
  const { first, last } = birthYearRange();
  const [text, setText] = useState("");
  const year = Number(text);
  const r = text.length === 4 ? birthYearInfo(year) : null;
  return (
    <section aria-labelledby="birth-year-h" className="rounded-[3px] border border-rule border-t-[6px] border-t-office bg-sheet px-4 py-3">
      <h2 id="birth-year-h" className="text-base font-bold">내가 태어난 해에는 몇 명이 태어났을까</h2>
      <p className="mt-1 text-xs text-ink-2">태어난 해를 넣으면 그해 태어난 아기 수를 보여 드립니다. 넣은 숫자는 어디에도 저장하지 않습니다.</p>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <span className="shrink-0 font-bold">태어난 해</span>
        <input
          type="text"
          inputMode="numeric"
          maxLength={4}
          placeholder={String(last - 30)}
          value={text}
          onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, 4))}
          className="w-24 rounded-md border-2 border-rule bg-paper px-2 py-1.5 font-mono text-base"
        />
        <span>년</span>
      </label>
      <div aria-live="polite" className="mt-3 min-h-6 text-sm leading-relaxed">
        {r && !r.ok && <p className="text-ink-2">{first}년부터 {last}년까지만 셀 수 있습니다.</p>}
        {r && r.ok && (
          <>
            <p className="text-lg font-bold break-keep">{r.year}년에 태어난 아기는 <span className="font-mono text-office">{fmt(r.count)}</span>명입니다.</p>
            <p className="break-keep">
              {r.compare === "same" && "이 게임이 쓰는 가장 최근 해입니다."}
              {r.compare === "times" && `${r.latest.year}년에 태어난 아기(${fmt(r.latest.count)}명)의 ${r.times}배입니다.`}
              {r.compare === "more" && `${r.latest.year}년에 태어난 아기(${fmt(r.latest.count)}명)보다 ${fmt(r.diff)}명 많습니다.`}
              {r.compare === "fewer" && `${r.latest.year}년에 태어난 아기(${fmt(r.latest.count)}명)보다 ${fmt(r.diff)}명 적습니다.`}
            </p>
            <p className="mt-1"><Cite id={BIRTH_YEARLY_ID} /></p>
          </>
        )}
      </div>
      {r && r.ok && (
        <div className="mt-3">
          <Link href="/life" className="block rounded-md border-2 border-[#1a1f26] bg-sign px-4 py-2.5 text-center text-sm font-bold text-[#1a1f26]">지금 태어나는 아기로 살아 보기</Link>
          <p className="mt-1 text-xs text-ink-2">게임 속 아기는 모두 {BIRTH_YEAR}년에 태어납니다.</p>
        </div>
      )}
    </section>
  );
}
