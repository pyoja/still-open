"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { num } from "@/lib/engine/data";
import { exampleLives } from "@/lib/landing/examples";
import { BADGES, lifeBook } from "@/lib/life/badges";
import { livedLongerShare } from "@/lib/life/facts";
import { Cite } from "../ui";
import { AlleyCanvas } from "./AlleyCanvas";
import { useLifeRecords } from "./hooks";

/** 나이 눈금 진행 줄: 인생이 어떻게 흘러가는지 한 줄로 */
export function AgeRuler() {
  const steps: [string, string, string][] = [
    ["0세", "태어나기", "동네와 형편이 통계 비율대로 정해져요."],
    ["학교·군대", "해마다 이야기", "한 해씩 흘러가고, 갈림길에서 멈춰 직접 골라요."],
    ["직장·가족", "일과 가족", "일, 결혼, 출산, 집이 이어져요."],
    ["끝", "결산·추모관", "인생 제목이 붙고 추모관에 남아요."],
  ];
  return (
    <section aria-label="이렇게 진행돼요" className="rounded-md border border-rule bg-sheet p-4">
      <h2 className="text-sm font-bold">이렇게 진행돼요</h2>
      <ol className="relative mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-4">
        <span aria-hidden className="absolute left-0 right-0 top-[7px] hidden h-[3px] bg-office/30 sm:block" />
        {steps.map(([age, t, d]) => (
          <li key={t} className="relative text-xs leading-snug">
            <span aria-hidden className="relative z-10 mb-1 block h-[15px] w-[15px] rounded-full border-[3px] border-office bg-sheet" />
            <span className="font-mono text-[11px] text-office">{age}</span>
            <b className="block text-sm">{t}</b>
            <span className="text-ink-2">{d}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** 끝낸 인생이 없을 때 모양을 보여 주는 예시 카드(고정 씨앗값으로 실제 엔진을 돌린 결과) */
export function ExampleMemorials() {
  const lives = exampleLives();
  return (
    <div className="mt-3">
      <ul className="grid gap-2 sm:grid-cols-3">
        {lives.map((l) => (
          <li key={l.seed} className="rounded-md border border-rule bg-paper p-3">
            <p className="flex items-center justify-between gap-2">
              <b>{l.name}</b>
              <span className="rounded-full border border-rule px-2 text-[11px] text-ink-2">예시</span>
            </p>
            <p className="text-xs text-ink-2">{l.region} · {l.deathAge}세</p>
            <p className="mt-1 text-sm font-bold">{l.title}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-ink-2">같은 씨앗값으로 실제 엔진을 돌린 결과예요. 한 인생을 끝내면 당신의 사람이 여기에 놓입니다.</p>
    </div>
  );
}

/** 훈장 진열장: 얻은 훈장은 색이 있고, 못 얻은 훈장은 흐리게 */
export function BadgeShelf() {
  const lives = useLifeRecords();
  const got = new Set(lifeBook(lives, 0).earned);
  return (
    <section aria-label="훈장 진열장" className="rounded-md border border-rule bg-sheet p-4">
      <h2 className="text-sm font-bold">훈장 진열장 <span className="font-normal text-ink-2">{got.size}/{BADGES.length}</span></h2>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {BADGES.map((b) => {
          const on = got.has(b.id);
          return (
            <li key={b.id} title={`${b.name} — ${b.how}`} className={`rounded-full border px-2.5 py-0.5 text-xs ${on ? "border-sign bg-sign/30 font-bold" : "border-rule text-ink-2 opacity-60"}`}>
              {on ? "★ " : ""}{b.name}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-ink-2">이름 위에 마우스를 올리면 얻는 방법이 보여요.</p>
    </section>
  );
}

/** 내 평균 vs 실제: 내 기록이 있을 때만 */
export function MyVsReal() {
  const lives = useLifeRecords();
  if (lives.length === 0) return null;
  const avg = lives.reduce((s, l) => s + l.deathAge, 0) / lives.length;
  const exp = lives.reduce((s, l) => s + num(l.sex === "male" ? "life.expectancy.male" : "life.expectancy.female"), 0) / lives.length;
  const longer = lives.reduce((s, l) => s + livedLongerShare(l.sex, l.deathAge), 0) / lives.length;
  return (
    <section aria-label="내 인생과 실제 통계" className="rounded-md border border-rule bg-sheet p-4">
      <h2 className="text-sm font-bold">내가 살아 본 {lives.length}번의 인생 vs 실제</h2>
      <table className="mt-2 w-full text-sm">
        <tbody>
          <tr className="border-b border-dashed border-rule"><th className="py-1 text-left font-normal text-ink-2">내 인생들의 평균 떠난 나이</th><td className="text-right font-mono font-bold">{avg.toFixed(1)}세</td></tr>
          <tr className="border-b border-dashed border-rule"><th className="py-1 text-left font-normal text-ink-2">실제 기대수명(같은 성별)</th><td className="text-right font-mono font-bold">{exp.toFixed(1)}세</td></tr>
          <tr><th className="py-1 text-left font-normal text-ink-2">내 인생보다 더 오래 산 실제 사람 비율</th><td className="text-right font-mono font-bold">{Math.round(longer)}%</td></tr>
        </tbody>
      </table>
      <p className="mt-1 text-xs text-ink-2">출처: <Cite id="life.expectancy.male" /> · 내 기록은 이 브라우저에만 있어요.</p>
    </section>
  );
}

/** 인생의 한 토막: 가게. 펼쳤을 때만 그림을 그린다 */
export function AlleyStrip() {
  const [open, setOpen] = useState(false);
  return (
    <details className="rounded-md border border-rule bg-sheet p-4" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer text-sm font-bold">인생의 한 토막: 가게를 열면 이런 골목이에요</summary>
      <div className="mt-3">{open && <AlleyCanvas />}</div>
    </details>
  );
}

/** 모바일 아래 고정 시작 바: 본문의 시작 버튼이 화면 위로 지나갔을 때만 보인다 */
export function StickyStart() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = document.getElementById("start-cta");
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div hidden={!show} className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 px-5 pt-2 backdrop-blur sm:hidden" style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom, 0px))" }}>
      <Link href="/life" className="flex h-[52px] w-full items-center justify-center rounded-md border-2 border-[#1a1f26] bg-sign text-lg font-extrabold text-[#1a1f26]">
        ▷ 일생 시작하기
      </Link>
    </div>
  );
}
