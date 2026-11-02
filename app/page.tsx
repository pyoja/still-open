import Link from "next/link";
import { LifeSummary } from "@/components/landing/Collection";
import { StartCta } from "@/components/landing/StartBar";
import { SerialChip, TodayCounters } from "@/components/landing/TodayCounters";
import { Updates } from "@/components/landing/Updates";
import { topRegions } from "@/lib/life/facts";
import { gradeCounts } from "@/lib/landing/info";

const STEPS: [string, string][] = [
  ["태어나기", "동네와 형편이 통계 비율대로 정해져요."],
  ["해마다 이야기", "학교·군대·직장·가족이 한 해씩 흘러가요."],
  ["갈림길", "중요한 순간엔 멈춰서 직접 골라요."],
  ["끝", "인생 결산이 나오고 추모관에 남아요."],
];

export default function Home() {
  const total = gradeCounts().total;
  const top = topRegions("births", 10);
  const max = top[0].pct;
  return (
    <>
      <header className="sticky top-0 z-20 border-t-[6px] border-t-office border-b border-rule bg-paper/95 backdrop-blur">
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
            <SerialChip />
            <h1>
              <span className="relative inline-block rounded-md border-4 border-[#1a1f26] bg-sign px-6 py-3 font-sign text-[2.75rem] leading-[1.1] text-[#1a1f26] shadow-[6px_6px_0_#1a1f26] sm:px-8 sm:py-4 sm:text-[5.5rem]">
                <i aria-hidden className="absolute left-2 top-2 h-2 w-2 rounded-full bg-[#1a1f26]" />
                <i aria-hidden className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#1a1f26]" />
                <i aria-hidden className="absolute bottom-2 left-2 h-2 w-2 rounded-full bg-[#1a1f26]" />
                <i aria-hidden className="absolute bottom-2 right-2 h-2 w-2 rounded-full bg-[#1a1f26]" />
                태어나 보니<br />
                <span className="text-seal">한국</span>
              </span>
            </h1>
            <p className="text-xl font-extrabold leading-snug">어디서 태어날지는 고를 수 없습니다.</p>
            <p className="max-w-[34rem] text-base leading-relaxed text-ink-2">
              인구 비례로 뽑힌 시·군·구에서 태어나, 학교·군대·직장·가족을 겪으며 끝까지 살아 봅니다.
            </p>
            <p className="text-sm">출처와 연도가 붙은 통계 <b>{total}개</b> · 만 15세 이상</p>
            <TodayCounters />
            <StartCta />
            <p className="-mt-3 text-xs text-ink-2">가입 없이 바로 시작 · 기록은 이 브라우저에만 남아요 · 언제든 멈춰도 괜찮아요</p>
            <Updates />
            <section aria-label="이렇게 진행돼요" className="rounded-md border border-rule bg-sheet p-4">
              <h2 className="text-sm font-bold">이렇게 진행돼요</h2>
              <ol className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STEPS.map(([t, d]) => (
                  <li key={t} className="border-t-[3px] border-office pt-2 text-xs leading-snug">
                    <b className="block text-sm">{t}</b>
                    <span className="text-ink-2">{d}</span>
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
          게임이며 창업·투자 조언이 아닙니다. 이름과 사건은 지어낸 것입니다. 숫자의 출처와 한계는 <Link href="/sources" className="underline">출처 페이지</Link>에 있습니다. 마음이 힘들 땐 자살예방 상담전화 109(24시간)에 연락하세요.
        </p>
      </main>
    </>
  );
}
