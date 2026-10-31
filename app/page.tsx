import Link from "next/link";
import { LifeSummary } from "@/components/landing/Collection";
import { StartCta } from "@/components/landing/StartBar";
import { topRegions } from "@/lib/life/facts";
import { gradeCounts } from "@/lib/landing/info";

const STEPS: [string, string][] = [
  ["태어나기", "한국의 어느 동네에서, 어떤 형편의 집에서 태어날지가 통계의 비율대로 정해져요."],
  ["해마다 이야기", "학교, 군대, 첫 직장, 결혼, 육아, 노년까지 한 해에 여러 줄씩 흘러가요."],
  ["갈림길", "진학, 상경, 창업, 이직, 은퇴 같은 중요한 순간에는 멈춰서 직접 골라요."],
  ["끝", "마지막 해를 지나면 인생 결산이 나오고, 추모관에 남아요."],
];

export default function Home() {
  const total = gradeCounts().total;
  const top = topRegions("births", 10);
  const max = top[0].pct;
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-rule bg-paper/95 backdrop-blur">
        <nav className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-3 text-sm" aria-label="사이트 메뉴">
          <Link href="/" className="font-sign text-lg">태어나 보니 한국</Link>
          <span className="flex gap-5 font-bold">
            <Link href="/life/records" className="hover:underline">내 기록</Link>
            <Link href="/sources" className="hover:underline">출처</Link>
          </span>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-16 pt-8">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div className="flex flex-col gap-6">
            <p className="font-mono text-xs text-ink-2">통계 {total}개 · 모든 숫자에 출처 공개 · 만 15세 이상</p>
            <h1>
              <span className="inline-block rounded-md border-[3px] border-[#1a1f26] bg-sign px-5 py-2 font-sign text-5xl leading-none text-[#1a1f26] shadow-[5px_5px_0_#1a1f26] sm:text-6xl">
                태어나 보니 <span className="text-seal">한국</span>
              </span>
            </h1>
            <p className="-mt-3 text-base font-bold">한국에서 태어난 한 사람의 일생</p>
            <p className="max-w-[34rem] text-lg leading-relaxed">
              어디서 누구의 아이로 태어날지는 고를 수 없습니다. 한국의 한 동네에서 태어난 사람이 되어 학교도, 군대도, 직장도, 가족도 겪으며 끝까지 살아 봅니다. 나오는 숫자는 모두 공개된 통계이고, 출처와 연도를 함께 보여 드립니다.
            </p>
            <StartCta />
            <section aria-label="이렇게 진행돼요" className="rounded-md border border-rule bg-sheet p-4">
              <h2 className="text-sm font-bold">이렇게 진행돼요</h2>
              <ol className="mt-3 flex flex-col gap-3">
                {STEPS.map(([t, d], i) => (
                  <li key={t} className="flex gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-office font-mono text-sm font-bold text-white dark:text-[#0d0f13]">{i + 1}</span>
                    <span className="text-sm"><b>{t}</b><br /><span className="text-ink-2">{d}</span></span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className="flex flex-col gap-5">
            <section className="rounded-md border border-rule bg-sheet p-4" aria-label="지금 태어나는 아기가 많은 동네">
              <h2 className="text-sm font-bold">지금 태어나는 아기가 가장 많은 동네</h2>
              <p className="text-xs text-ink-2">많이 태어나는 곳에서 더 자주 태어나게 됩니다.</p>
              <ul className="mt-3 flex flex-col gap-1.5">
                {top.map((r) => (
                  <li key={r.label} className="flex items-center gap-2 text-sm">
                    <span className="w-28 shrink-0">{r.label}</span>
                    <span className="h-3 grow overflow-hidden rounded-sm bg-rule"><span className="block h-full bg-office" style={{ width: `${(100 * r.pct) / max}%` }} /></span>
                    <span className="w-12 text-right font-mono text-xs">{r.pct.toFixed(1)}%</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-ink-2">전국 252개 시·군·구 중 상위 10곳 · 국가데이터처 · 2025</p>
            </section>
            <LifeSummary />
          </div>
        </div>

        <p className="mt-12 border-t border-rule pt-4 text-xs leading-relaxed text-ink-2">
          게임이며 창업·투자 조언이 아닙니다. 이름과 사건은 지어낸 것입니다. 숫자의 출처와 한계는 <Link href="/sources" className="underline">출처 페이지</Link>에 있습니다.
        </p>
      </main>
    </>
  );
}
