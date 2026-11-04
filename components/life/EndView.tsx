"use client";
// 끝: 검은 엔딩 4장면 → 인생 한 권의 결산 (docs/LIFE-PLAN.md 7절). 조립만 한다 — 계산은 lib/life/result.ts, 부품은 result/.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GhostButton, SignButton } from "@/components/ui";
import type { BirthFacts } from "@/lib/life/facts";
import type { LogLine } from "@/lib/life/narrate";
import type { BirthOptions, Life } from "@/lib/life/simulate";
import { ShareCards } from "./ShareCards";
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
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-5 py-8">
      <TitleRecord life={life} facts={facts} />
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
      {seed !== undefined && <ShareCards life={life} log={log} name={name} facts={facts} seed={seed} basis={basis ?? "births"} />}
      <p className="text-xs text-ink-2">이 게임은 실제 통계를 바탕으로 한 시뮬레이션이며 창업·투자 조언이 아닙니다. 숫자의 출처는 <a className="underline" href="/sources">출처 페이지</a>에 있습니다.</p>
      {onSameDay && <SignButton onClick={onSameDay}>같은 날 태어난 사람으로 다시</SignButton>}
      {onSameDay ? <GhostButton onClick={onAgain}>새로 태어나기</GhostButton> : <SignButton onClick={onAgain}>새로 태어나기</SignButton>}
      <GhostButton onClick={() => router.push("/")}>처음 화면으로</GhostButton>
    </div>
  );
}
