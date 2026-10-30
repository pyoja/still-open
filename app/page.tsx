import Link from "next/link";
import { AlleyCanvas } from "@/components/landing/AlleyCanvas";
import { CodexSummary, DailyCard, Memorial } from "@/components/landing/Collection";
import { Info } from "@/components/landing/Info";
import { LiveCounters } from "@/components/landing/LiveCounters";
import { StartCta } from "@/components/landing/StartBar";
import { CARDS } from "@/lib/cards/cards";
import { dist } from "@/lib/engine/data";
import { PATHS, PATH_NAME } from "@/lib/engine/params";
import { gradeCounts } from "@/lib/landing/info";

const PATH_NOTE: Record<(typeof PATHS)[number], string> = {
  cafe: "한 잔씩 내리며 오래 서 있는 일",
  chicken: "밤마다 불이 켜지는 가게",
  online: "집에서 시작하는 작은 가게",
  ai: "혼자 만들어 세상에 내놓는 일",
};

const STEPS: [string, string][] = [
  ["뽑기", "어떤 가게를 열지, 어떤 사람인지가 통계의 비율대로 뽑혀요."],
  ["개업", "사업자등록증에 도장을 찍고 문을 열어요."],
  ["해마다 한 장", "그해의 사건 카드와 실제 통계를 보고 선택해요. 한 판은 약 10분."],
  ["결말", "문을 닫거나 20년을 채워요. 결과는 추모관과 도감에 남아요."],
];

export default function Home() {
  const total = gradeCounts().total;
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-rule bg-paper/95 backdrop-blur">
        <nav className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-3 text-sm" aria-label="사이트 메뉴">
          <Link href="/" className="font-sign text-lg">태어나 보니 한국</Link>
          <span className="flex gap-5 font-bold">
            <Link href="/codex" className="hover:underline">도감·추모관</Link>
            <Link href="/life/records" className="hover:underline">내 기록</Link>
            <Link href="/sources" className="hover:underline">출처</Link>
            <Link href="/play" className="rounded border-2 border-[#1a1f26] bg-sign px-3 py-0.5 text-[#1a1f26] shadow-[2px_2px_0_#1a1f26]">창업하기</Link>
          </span>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-16 pt-8">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div className="flex flex-col gap-6">
            <p className="font-mono text-xs text-ink-2">v0.1 베타 · 무료 · 통계 {total}개 · 출처 공개 · 만 15세 이상</p>
            <h1>
              <span className="inline-block rounded-md border-[3px] border-[#1a1f26] bg-sign px-5 py-2 font-sign text-5xl leading-none text-[#1a1f26] shadow-[5px_5px_0_#1a1f26] sm:text-6xl">
                태어나 보니 <span className="text-seal">한국</span>
              </span>
            </h1>
            <p className="-mt-3 text-base font-bold">한국에서 태어난 한 사람의 일생</p>
            <p className="max-w-[34rem] text-lg leading-relaxed">
              어디서 누구의 아이로 태어날지는 고를 수 없습니다. 한국의 한 동네에서 태어난 사람이 되어 직장도, 가게도, 가족도 겪으며 끝까지 살아 봅니다. 나오는 숫자는 모두 공개된 통계이고, 출처와 연도를 함께 보여 드립니다.
              <span className="mt-2 block rounded-md border border-rule bg-sheet-2 px-3 py-2 text-sm">
                <b>일생 시험판</b>(태어나서 죽을 때까지)을 열었습니다. 직장·가정 이야기와 결말은 아직 만드는 중이고, <b>가게 편</b>(문을 열고 닫는 이야기)은 그대로 해 볼 수 있어요.
              </span>
            </p>
            <LiveCounters />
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
            <div>
              <h2 className="mb-2 text-sm font-bold">골목의 하루</h2>
              <AlleyCanvas />
              <p className="mt-2 text-xs leading-relaxed text-ink-2">
                사람이 걷고 가게가 열고 닫는 모습은 통계의 <b>비율</b>(문 연 곳 : 닫은 곳 = 1407 : 1250)을 따른 연출이고, 속도는 실제보다 훨씬 빠릅니다. 접속한 시각이 밤이면 밤 장면이 나옵니다.
              </p>
            </div>
            <section className="rounded-md border border-rule bg-sheet p-4" aria-label="어떤 가게를 받게 될까요">
              <h2 className="text-sm font-bold">어떤 가게를 받게 될까요?</h2>
              <p className="text-xs text-ink-2">네 길이 똑같은 확률로 뽑힙니다.</p>
              <ul className="mt-3 flex flex-col gap-2.5">
                {PATHS.map((p) => (
                  <li key={p}>
                    <p className="flex items-baseline justify-between text-sm"><b>{PATH_NAME[p]}</b><span className="font-mono text-xs font-bold">25%</span></p>
                    <span className="mt-0.5 block h-2.5 overflow-hidden rounded-full bg-rule"><span className="block h-full bg-office" style={{ width: "25%" }} /></span>
                    <p className="mt-0.5 text-xs text-ink-2">{PATH_NOTE[p]}</p>
                  </li>
                ))}
              </ul>
            </section>
            <DailyCard />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-12">
          <Memorial totalStats={total} />
          <CodexSummary totalStats={total} totalCards={CARDS.length} totalRegions={dist("start.region.dist").length} />
          <Info />
        </div>
      </main>
    </>
  );
}
