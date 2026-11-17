"use client";
// 끝: 검은 엔딩 4장면 → 인생 한 권의 결산 (docs/LIFE-PLAN.md 7절). 조립만 한다 — 계산은 lib/life/result.ts, 부품은 result/.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SignButton } from "@/components/ui";

const OUTLINE = "min-h-12 rounded-md border-2 border-[#1a1f26] bg-sheet px-3 py-2.5 text-[15px] font-extrabold leading-tight text-ink shadow-[3px_3px_0_#1a1f26] transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#1a1f26] dark:border-ink dark:shadow-[3px_3px_0_var(--ink)]";
import type { BirthFacts } from "@/lib/life/facts";
import type { LogLine } from "@/lib/life/narrate";
import type { BirthOptions, Life } from "@/lib/life/simulate";
import { ShareCards } from "./ShareCards";
import { CustomNote } from "./CustomNote";
import { BlackEnding } from "./result/BlackEnding";
import { LeftBehindRoom } from "./result/LeftBehindRoom";
import { AssetDoc, CastDoc, CompareDoc, LedgerDoc, LostDoc, PeersDoc, ScenesDoc, TitleRecord, TurningDoc, UnlivedDoc } from "./result/Sections";

export function EndView({ life, log, name, facts, onAgain, seed, basis, onSameDay }: {
  life: Life;
  log: LogLine[];
  name: string;
  facts: BirthFacts;
  onAgain: () => void;
  /** 같은 날 태어난 4명을 굴리는 데 쓴다(없으면 그 칸을 숨긴다) */
  seed?: number;
  basis?: BirthOptions["basis"];
  /** [같은 날 태어난 사람으로 다시] — 없으면 버튼을 숨긴다 */
  onSameDay?: () => void;
}) {
  const router = useRouter();
  const [shown, setShown] = useState(false);
  if (!shown) return <BlackEnding life={life} name={name} onDone={() => setShown(true)} />;

  return (
    <div className="mx-auto w-full max-w-xl px-5 py-8 lg:max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[auto_auto_1fr] lg:gap-x-8 flex flex-col gap-4">
      <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1">
        {facts.custom && <CustomNote />}
        <TitleRecord life={life} facts={facts} />
      </div>
      <div className="flex flex-col gap-4 lg:col-start-1 lg:row-span-3 lg:row-start-1">
        <LeftBehindRoom life={life} />
        <TurningDoc life={life} />
        <AssetDoc life={life} />
        <LedgerDoc life={life} />
        {seed !== undefined && <PeersDoc life={life} seed={seed} basis={basis} />}
        <LostDoc life={life} />
        <CompareDoc life={life} />
        <ScenesDoc log={log} />
        <CastDoc life={life} />
        <UnlivedDoc life={life} />
      </div>
      <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-2 lg:mt-4">
        {seed !== undefined && <ShareCards life={life} log={log} name={name} facts={facts} seed={seed} basis={basis ?? "births"} />}
        {/* 마지막 버튼(2026-11-17 D7): 큰 버튼 하나와 같은 크기 테두리 버튼 둘 */}
        <div className="mt-2 flex flex-col gap-3">
          <SignButton onClick={onAgain}>새로 태어나기</SignButton>
          <div className="grid grid-cols-2 gap-3">
            {onSameDay
              ? <button type="button" onClick={onSameDay} className={OUTLINE}>같은 날 태어난<br className="sm:hidden" /> 사람으로</button>
              : <button type="button" onClick={() => router.push("/life/records")} className={OUTLINE}>내 기록 보기</button>}
            <button type="button" onClick={() => router.push("/")} className={OUTLINE}>처음 화면으로</button>
          </div>
        </div>
      </div>
      {/* 면책 문구는 결과 맨 아래 두 줄 하나만(2026-11-17 D8, CLAUDE.md 규칙) */}
      <footer className="lg:col-span-2 mt-2 border-t border-rule pt-3 text-center text-xs leading-relaxed text-ink-2">
        <p>게임이며 창업, 투자 조언이 아닙니다. 이름과 회사, 가게, 사건은 지어낸 것입니다.</p>
        <p>숫자의 출처는 <a className="underline" href="/sources">출처 페이지</a>에 있고, 결말 비율과 🎲 확률은 게임 속 값입니다.</p>
      </footer>
    </div>
  );
}
