"use client";
// 도감 탭(훈장·진행 막대)과 내 기록 탭(끝낸 인생 수·평균 수명·제목 분포).
import { useMemo } from "react";
import { BADGES, LIFE_TITLES, lifeBook } from "@/lib/life/badges";
import { lifeStats, type LifeRecord } from "@/lib/records/life-store";

function Bar({ name, have, total }: { name: string; have: number; total: number }) {
  const pct = total ? Math.round((have / total) * 100) : 0;
  return (
    <li>
      <p className="flex items-baseline justify-between text-sm"><b>{name}</b><span className="font-mono text-xs font-bold tabular-nums">{have}/{total}</span></p>
      <span className="mt-0.5 block h-2.5 overflow-hidden rounded-full bg-rule"><span className="block h-full bg-office" style={{ width: `${pct}%` }} /></span>
    </li>
  );
}

export function LifeCodex({ lives, totalNotes }: { lives: LifeRecord[]; totalNotes: number }) {
  const b = useMemo(() => lifeBook(lives, totalNotes), [lives, totalNotes]);
  return (
    <div className="flex flex-col gap-6">
      <section aria-label="수집 진행" className="rounded-md border border-rule bg-sheet p-4">
        <h2 className="mb-3 text-sm font-bold">모은 것</h2>
        <ul className="flex flex-col gap-3">
          <Bar name="훈장" have={b.earned.length} total={BADGES.length} />
          {b.progress.map((p) => <Bar key={p.name} {...p} />)}
        </ul>
      </section>

      <section aria-label="훈장">
        <h2 className="mb-2 font-sign text-2xl">훈장 {b.earned.length}/{BADGES.length}</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {BADGES.map((x) => {
            const on = b.earned.includes(x.id);
            return (
              <li key={x.id} className={`rounded-md border px-3 py-2 text-sm ${on ? "border-open/50 bg-open/10" : "border-rule text-ink-2 opacity-60"}`}>
                <p className="flex items-center justify-between gap-2">
                  <b>{on ? "🏅 " : "🔒 "}{x.name}</b>
                  <span className="text-[11px] text-ink-2">{x.rarity}</span>
                </p>
                <p className="text-xs">{x.how}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="인생 제목">
        <h2 className="mb-2 font-sign text-2xl">인생 제목 {b.progress[0].have}/{LIFE_TITLES.length}</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {LIFE_TITLES.map((t) => {
            const on = b.titles.has(t);
            return <li key={t} className={`rounded-md border px-3 py-2 text-sm ${on ? "border-open/50 bg-open/10 font-bold" : "border-rule text-ink-2"}`}>{on ? t : "???"}</li>;
          })}
        </ul>
      </section>
    </div>
  );
}

export function MyRecords({ lives }: { lives: LifeRecord[] }) {
  const st = useMemo(() => lifeStats(lives), [lives]);
  const rows = Object.entries(st.titles).sort((a, b) => b[1] - a[1]);
  return (
    <div className="flex flex-col gap-5">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["끝낸 인생", `${st.count}번`],
          ["평균 수명", st.count ? `${st.avgAge}세` : "-"],
          ["만난 통계", `${st.noteIds.size}개`],
          ["만난 이야기·사건", `${st.eventIds.size}개`],
        ].map(([k, v]) => (
          <li key={k} className="rounded-md border border-rule bg-sheet px-3 py-3 text-center">
            <p className="text-xs text-ink-2">{k}</p>
            <p className="font-mono text-lg font-bold tabular-nums">{v}</p>
          </li>
        ))}
      </ul>
      {st.longest && (
        <p className="rounded-md border border-rule bg-sheet-2 px-4 py-3 text-sm">
          가장 오래 산 사람: <b>{st.longest.name}</b> {st.longest.deathAge}세 · {st.longest.region} · {st.longest.title}
        </p>
      )}
      <section aria-label="제목 분포">
        <h2 className="mb-2 text-sm font-bold">인생 제목 분포</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-ink-2">아직 끝낸 인생이 없습니다.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {rows.map(([t, n]) => (
              <li key={t}>
                <p className="flex justify-between text-sm"><span>{t}</span><span className="font-mono text-xs">{n}</span></p>
                <span className="block h-2 overflow-hidden rounded-full bg-rule"><span className="block h-full bg-office" style={{ width: `${(n / st.count) * 100}%` }} /></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
