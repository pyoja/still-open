"use client";
// 끝: 검은 엔딩 4장면 → 인생 한 권의 결산 (docs/LIFE-PLAN.md 7절). 조립만 한다 — 계산은 lib/life/result.ts, 부품은 result/.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SignButton } from "@/components/ui";

const SMALL = "rounded-md border-2 border-[#1a1f26] bg-sheet px-3 py-1.5 text-sm font-bold leading-tight text-ink shadow-[3px_3px_0_#1a1f26] transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#1a1f26] dark:border-ink dark:shadow-[3px_3px_0_var(--ink)]";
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
    <div className="mx-auto w-full max-w-xl px-5 py-8 lg:max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[auto_1fr] lg:gap-x-8 flex flex-col gap-4">
      {/* 8차 플레이 N10~N11: 마지막으로 살던 집을 왼쪽 큰 칸 맨 위에 크게, 오른쪽 사망 기록은 따라다니지 않게(sticky 제거) */}
      <div className="flex flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
        {facts.custom && <CustomNote />}
        <TitleRecord life={life} facts={facts} />
      </div>
      <div className="flex flex-col gap-4 lg:col-start-1 lg:row-span-2 lg:row-start-1">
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
      {/* 카드와 마지막 버튼은 화면 맨 아래 가로 전체에(2026-11-18 6차 C11): 미리보기를 크게, 버튼은 그 아래, 새로 태어나기와 작은 버튼 둘은 맨 끝 가운데 */}
      <div className="flex flex-col gap-4 lg:col-span-2 lg:mt-4">
        {seed !== undefined && <ShareCards life={life} log={log} name={name} facts={facts} seed={seed} basis={basis ?? "births"} />}
        <div className="mx-auto mt-2 flex w-full max-w-sm flex-col items-center gap-3">
          <SignButton onClick={onAgain}>새로 태어나기</SignButton>
          <div className="grid w-full grid-cols-2 gap-2">
            {onSameDay
              ? <button type="button" onClick={onSameDay} className={`${SMALL} w-full`}>같은 날 태어난 사람으로</button>
              : <button type="button" onClick={() => router.push("/life/records")} className={`${SMALL} w-full`}>내 기록 보기</button>}
            <button type="button" onClick={() => router.push("/")} className={`${SMALL} w-full`}>처음 화면으로</button>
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
