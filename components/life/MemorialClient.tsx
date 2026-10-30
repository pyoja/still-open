"use client";
// 일생 편 기록 화면: 추모관 | 도감 | 내 기록. 기록은 이 브라우저(localStorage)에만 있다.
import Link from "next/link";
import { useMemo, useState } from "react";
import { LIFE_TITLES } from "@/lib/life/badges";
import { clearLives, type LifeRecord } from "@/lib/records/life-store";
import { notifyChange, useLifeRecords } from "../landing/hooks";
import { LifeCodex, MyRecords } from "./LifeCodex";
import { LifeCard } from "./records/LifeCard";

type Tab = "memorial" | "codex" | "mine";
type Sort = "recent" | "oldest" | "title";

const TABS: [Tab, string][] = [["memorial", "추모관"], ["codex", "도감"], ["mine", "내 기록"]];

function Memorial({ lives }: { lives: LifeRecord[] }) {
  const [sort, setSort] = useState<Sort>("recent");
  const [sex, setSex] = useState<"all" | "male" | "female">("all");
  const [title, setTitle] = useState("all");
  const [confirming, setConfirming] = useState(false);

  const shown = useMemo(() => {
    const f = lives.filter((l) => (sex === "all" || l.sex === sex) && (title === "all" || l.title === title));
    if (sort === "oldest") return [...f].sort((a, b) => b.deathAge - a.deathAge);
    if (sort === "title") return [...f].sort((a, b) => a.title.localeCompare(b.title, "ko") || b.at - a.at);
    return f;
  }, [lives, sort, sex, title]);

  if (lives.length === 0) {
    return (
      <div className="rounded-md border border-rule bg-sheet px-5 py-8 text-center">
        <p className="font-sign text-xl">아직 모신 분이 없습니다</p>
        <p className="mt-1 text-sm text-ink-2">한 사람의 일생을 끝까지 살면, 그 사람이 이곳 진열장에 놓입니다.</p>
        <Link href="/life" className="mt-4 inline-block rounded border-2 border-[#1a1f26] bg-sign px-4 py-2 font-extrabold text-[#1a1f26] shadow-[2px_2px_0_#1a1f26]">일생 시작하기</Link>
      </div>
    );
  }

  const sel = "rounded border border-rule bg-sheet px-2 py-1 text-sm";
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label className="flex items-center gap-1">정렬
          <select className={sel} value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="recent">최신순</option>
            <option value="oldest">오래 산 순</option>
            <option value="title">제목별</option>
          </select>
        </label>
        <label className="flex items-center gap-1">성별
          <select className={sel} value={sex} onChange={(e) => setSex(e.target.value as typeof sex)}>
            <option value="all">전체</option>
            <option value="male">남성</option>
            <option value="female">여성</option>
          </select>
        </label>
        <label className="flex items-center gap-1">제목
          <select className={sel} value={title} onChange={(e) => setTitle(e.target.value)}>
            <option value="all">전체</option>
            {LIFE_TITLES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <span className="text-xs text-ink-2">{shown.length}/{lives.length}명</span>
      </div>

      {shown.length === 0 ? <p className="text-sm text-ink-2">조건에 맞는 분이 없습니다.</p> : (
        <ul className="grid items-start gap-3 sm:grid-cols-2">
          {shown.map((l) => <LifeCard key={l.id} life={l} />)}
        </ul>
      )}

      <div className="border-t border-rule pt-3">
        {confirming ? (
          <p className="flex flex-wrap items-center gap-3 text-sm">
            <span>이 브라우저에 남은 인생 기록 {lives.length}개를 모두 지울까요? 되돌릴 수 없습니다.</span>
            <button type="button" onClick={() => { clearLives(); notifyChange(); setConfirming(false); }} className="rounded border-2 border-seal px-3 py-1 font-bold text-seal">모두 지우기</button>
            <button type="button" onClick={() => setConfirming(false)} className="text-ink-2 underline underline-offset-4">취소</button>
          </p>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="text-sm text-ink-2 underline underline-offset-4">기록 모두 지우기</button>
        )}
      </div>
    </div>
  );
}

export function MemorialClient({ totalNotes }: { totalNotes: number }) {
  const lives = useLifeRecords();
  const [tab, setTab] = useState<Tab>("memorial");
  return (
    <main className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col gap-6 px-5 py-8">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-sign text-4xl">일생 기록</h1>
        <span className="flex gap-4 text-sm font-bold text-office">
          <Link href="/life" className="underline underline-offset-4">일생 시작하기</Link>
          <Link href="/" className="underline underline-offset-4">← 처음으로</Link>
        </span>
      </header>
      <p className="text-sm text-ink-2">끝까지 산 인생을 모시는 곳입니다. 기록은 이 브라우저에만 저장되어, 다른 기기에서는 보이지 않고 브라우저 기록을 지우면 함께 지워집니다. 이 게임은 통계로 굴리는 이야기이며 어떤 조언도 아닙니다.</p>
      <div role="tablist" aria-label="기록 보기" className="flex gap-1 border-b border-rule">
        {TABS.map(([id, name]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-bold ${tab === id ? "border-office text-office" : "border-transparent text-ink-2"}`}>
            {name}
          </button>
        ))}
      </div>
      {tab === "memorial" && <Memorial lives={lives} />}
      {tab === "codex" && <LifeCodex lives={lives} totalNotes={totalNotes} />}
      {tab === "mine" && <MyRecords lives={lives} />}
    </main>
  );
}
