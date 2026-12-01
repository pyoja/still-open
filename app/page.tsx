import Link from "next/link";
import { LifeSummary } from "@/components/landing/Collection";
import { BirthHero } from "@/components/landing/BirthPanel";
import { BirthYear } from "@/components/landing/BirthYear";
import { About } from "@/components/landing/About";
import { LifeLineHero } from "@/components/landing/LifeLineHero";
import { AgeRuler, BadgeShelf, MyVsReal, StickyStart } from "@/components/landing/Extras";
import { StartCta } from "@/components/landing/StartBar";
import { TodayCounters } from "@/components/landing/TodayCounters";
import { Updates } from "@/components/landing/Updates";
import { VoiceList } from "@/components/voices/VoiceList";
import { regionCount, topRegions } from "@/lib/life/facts";
import { gradeCounts } from "@/lib/landing/info";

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
          <div className="hero-ledger flex flex-col gap-6">
            <h1>
              <span className="sign-glow relative block rounded-md text-center border-4 border-[#1a1f26] bg-sign px-6 py-3 font-sign text-[2.75rem] leading-[1.1] text-[#1a1f26] shadow-[6px_6px_0_#1a1f26] sm:px-8 sm:py-4 sm:text-[5.5rem]">
                <i aria-hidden className="absolute left-2 top-2 h-2 w-2 rounded-full bg-[#1a1f26]" />
                <i aria-hidden className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#1a1f26]" />
                <i aria-hidden className="absolute bottom-2 left-2 h-2 w-2 rounded-full bg-[#1a1f26]" />
                <i aria-hidden className="absolute bottom-2 right-2 h-2 w-2 rounded-full bg-[#1a1f26]" />
                태어나 보니<br />
                <span className="text-seal">한국</span>
              </span>
            </h1>
            <p className="flex flex-col gap-0.5 rounded-[3px] border border-rule border-t-[6px] border-t-office bg-sheet px-4 py-3">
              <b className="font-sign text-[2.2rem] font-normal leading-tight text-office sm:text-[2.8rem]">{regionCount()}곳 중 한 곳</b>
              <span className="text-base leading-snug">당신이 태어날 동네는 추첨이에요. 사는 사람이 많은 동네일수록 더 자주 뽑혀요.</span>
              <small className="text-[11px] text-ink-2">전국 시·군·구 {regionCount()}곳 · 국가데이터처 · 2025</small>
            </p>
            <StartCta />
            <p className="text-sm">통계 <b>{total}개</b> · 숫자마다 출처와 연도</p>
            <TodayCounters />
            <Updates />
            <AgeRuler />
            <MyVsReal />
            <BadgeShelf />
          </div>

          <div className="flex flex-col gap-5">
            <LifeLineHero />
            <BirthHero>
              <details aria-label="지금 태어나는 아기가 많은 동네">
                <summary className="cursor-pointer text-sm font-bold">지금 태어나는 아기가 가장 많은 동네 TOP10</summary>
                <p className="mt-2 text-xs text-ink-2">많이 태어나는 곳에서 더 자주 태어나게 됩니다.</p>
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
              </details>
            </BirthHero>
            <BirthYear />
            <LifeSummary />
            <VoiceList />
          </div>
        </div>

        <About />

        <p className="mt-8 border-t border-rule pt-4 text-xs leading-relaxed text-ink-2">
          게임이며 창업·투자 조언이 아닙니다. 이름과 사건은 지어낸 것입니다. 선택지의 확률(🎲)은 게임 속 확률이며 통계가 아닙니다. 숫자의 출처와 한계는 <Link href="/sources" className="underline">출처 페이지</Link>에 있습니다. 마음이 힘들 땐 자살예방 상담전화 109(24시간)에 연락하세요.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-ink-2">
          기록은 이 브라우저에만 저장됩니다. 남긴 한마디와 끝난 인생의 나이, 결말, 지역만 이름 없이 서버에 모여 첫 화면에 보입니다. 이름과 연락처는 받지 않고 로그인도 없습니다. 방문 수는 쿠키 없이 숫자로만 셉니다(Vercel Web Analytics).
        </p>
        {process.env.NEXT_PUBLIC_FEEDBACK_URL && (
          <p className="mt-2 text-xs leading-relaxed text-ink-2">
            이상한 장면이나 틀린 숫자를 봤다면{" "}
            <a href={process.env.NEXT_PUBLIC_FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className="underline">
              알려 주세요
            </a>
            .
          </p>
        )}
      </main>
      <StickyStart />
    </>
  );
}
