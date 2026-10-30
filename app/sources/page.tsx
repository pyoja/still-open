import Link from "next/link";
import { loadAll } from "@/data/load";

export const metadata = { title: "출처 · 태어나 보니 한국" };

const GRADE: Record<string, string> = { A: "원표·원문", B: "공식 안내", C: "기사 인용", D: "추정" };

const show = (d: { value?: number; values?: { label: string; value: number }[]; unit: string }) =>
  d.value !== undefined ? `${d.value.toLocaleString("ko-KR")} ${d.unit}` : (d.values ?? []).map((v) => `${v.label} ${v.value}`).join(" · ");

export default function SourcesPage() {
  const rows = loadAll().map((x) => x.datum);
  return (
    <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-8">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-sign text-4xl">출처</h1>
        <Link href="/" className="text-sm font-bold text-office underline underline-offset-4">← 처음으로</Link>
      </header>
      <p className="mt-2 text-sm text-ink-2">게임에 들어간 통계 {rows.length}개의 값, 출처, 기준 연도, 등급입니다. 기사 인용(C)과 추정(D)은 계속 원자료로 바꿔 갑니다.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-xs">
          <thead>
            <tr className="border-b border-rule text-ink-2">
              <th className="py-2 pr-3 font-normal">이름(id)</th>
              <th className="py-2 pr-3 font-normal">값</th>
              <th className="py-2 pr-3 font-normal">출처</th>
              <th className="py-2 pr-3 font-normal">연도</th>
              <th className="py-2 pr-3 font-normal">등급</th>
              <th className="py-2 font-normal">비고</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id} className="border-b border-rule/60 align-top">
                <td className="py-2 pr-3 font-mono">{d.id}</td>
                <td className="py-2 pr-3">{show(d)}</td>
                <td className="py-2 pr-3">{d.url ? <a href={d.url} className="underline" target="_blank" rel="noreferrer">{d.source}</a> : d.source}</td>
                <td className="py-2 pr-3 font-mono">{d.year}</td>
                <td className="py-2 pr-3 font-bold">{d.grade} · {GRADE[d.grade]}</td>
                <td className="py-2 text-ink-2">{d.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
