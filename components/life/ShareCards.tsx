"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { sameDay } from "@/lib/life/cohort";
import type { BirthFacts } from "@/lib/life/facts";
import type { LogLine } from "@/lib/life/narrate";
import { resultOf, resultUrl } from "@/lib/life/shareResult";
import { buildCard, CARD_H, CARD_KINDS, CARD_LABEL, CARD_W, cardAlt, SITE_NAME, STORY_H, storyOps, type CardKind } from "@/lib/life/shareCards";
import type { Life } from "@/lib/life/simulate";
import { renderCard } from "./share/renderCard";

// 카카오톡 공유 버튼 자리: 사용자가 카카오 개발자 계정을 만든 뒤 여기에 추가한다(지금은 만들지 않는다).

const noop = () => () => {};
const originNow = () => window.location.origin;
const canShareNow = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

/** 결과 화면의 공유 카드 5종: 미리보기 탭, 크기(4:5 피드, 9:16 스토리), 이미지 저장, 링크 복사, 공유하기(가능한 기기에서만). line은 공유 글 맨 앞에 붙는 한마디 */
export function ShareCards({ life, log, name, facts, seed, basis, line = "" }: { life: Life; log: LogLine[]; name: string; facts: BirthFacts; seed: number; basis: "births" | "pop"; line?: string }) {
  const origin = useSyncExternalStore(noop, originNow, () => "");
  const canShare = useSyncExternalStore(noop, canShareNow, () => false);
  const [kind, setKind] = useState<CardKind>("four");
  const [story, setStory] = useState(false);
  const height = story ? STORY_H : CARD_H;
  const [note, setNote] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const peers = useMemo(() => sameDay(seed, { basis }), [seed, basis]);
  const input = useMemo(() => ({ life, log, name, facts, seed, basis, peers, siteUrl: origin }), [life, log, name, facts, seed, basis, peers, origin]);
  const ops = useMemo(() => (story ? storyOps(buildCard(kind, input)) : buildCard(kind, input)), [kind, input, story]);
  const link = useMemo(() => (origin ? resultUrl(origin, resultOf(life, name)) : ""), [origin, life, name]); // 결과 링크(/r/…): 친구가 이 결과 카드를 먼저 본다

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    renderCard(c, ops, height);
    let live = true;
    // 글꼴이 늦게 도착하면 한 번 더 그린다
    document.fonts?.ready.then(() => { if (live && ref.current) renderCard(ref.current, ops, height); });
    return () => { live = false; };
  }, [ops, height]);

  const toBlob = () => new Promise<Blob | null>((res) => ref.current?.toBlob(res, "image/png") ?? res(null));
  const fileName = `${SITE_NAME}-${CARD_LABEL[kind]}${story ? "-스토리" : ""}.png`.replace(/\s/g, "");

  const save = async () => {
    const b = await toBlob();
    if (!b) return setNote("이미지를 만들지 못했습니다.");
    const url = URL.createObjectURL(b);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNote("이미지를 저장했습니다.");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(line ? `${line}\n${link}` : link);
      setNote("링크를 복사했습니다. 받는 사람은 이 결과 카드부터 봅니다.");
    } catch {
      setNote("자동 복사가 막혔습니다. 아래 주소를 직접 복사해 주세요.");
    }
  };
  const share = async () => {
    const text = `${line ? `${line}\n` : ""}${name}의 일생 「${SITE_NAME}」`;
    try {
      const b = await toBlob();
      const file = b ? new File([b], fileName, { type: "image/png" }) : null;
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text, url: link });
      else await navigator.share({ text, url: link });
    } catch {
      /* 공유 창을 닫은 경우 */
    }
  };

  return (
    <section aria-labelledby="share-h" className="flex flex-col gap-3 rounded-md border border-rule bg-sheet p-4">
      <h3 id="share-h" className="text-base font-bold">이 삶을 카드로 남기기</h3>
      <div role="tablist" aria-label="공유 카드 종류" className="flex gap-1.5">
        {CARD_KINDS.map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            id={`share-tab-${k}`}
            aria-selected={k === kind}
            aria-controls="share-panel"
            onClick={() => setKind(k)}
            className={`min-w-0 flex-1 whitespace-nowrap rounded-md border-2 px-1 py-1.5 text-xs font-bold sm:text-sm ${k === kind ? "border-[#1a1f26] bg-sign text-[#1a1f26]" : "border-rule bg-sheet"}`}
          >
            {CARD_LABEL[k]}
          </button>
        ))}
      </div>
      <div role="group" aria-label="카드 크기" className="flex gap-1.5">
        {([[false, "4:5 피드"], [true, "9:16 스토리"]] as const).map(([v, label]) => (
          <button key={label} type="button" aria-pressed={story === v} onClick={() => setStory(v)} className={`flex-1 rounded-md border-2 px-2 py-1 text-xs font-bold ${story === v ? "border-[#1a1f26] bg-[#1a1f26] text-white" : "border-rule bg-sheet"}`}>{label}</button>
        ))}
      </div>
      <div id="share-panel" role="tabpanel" aria-labelledby={`share-tab-${kind}`} className="mx-auto w-full max-w-2xl">
        <canvas
          ref={ref}
          width={CARD_W}
          height={height}
          role="img"
          aria-label={cardAlt(kind, input)}
          className={`rounded-md border border-rule ${story ? "mx-auto w-full max-w-sm" : "w-full"}`}
          style={{ aspectRatio: `${CARD_W} / ${height}` }}
        />
      </div>
      {/* 9차 N7: 카드에 딸린 버튼 셋은 한 줄로 묶는다. 다음 인생으로 가는 버튼은 EndView에서 따로 떼어 놓았다 */}
      <div className="mx-auto flex w-full max-w-2xl gap-2">
        <button type="button" onClick={save} className="min-w-0 flex-[2] rounded-md border-2 border-[#1a1f26] bg-sign px-3 py-2.5 text-sm font-bold text-[#1a1f26]">이미지 저장</button>
        <button type="button" onClick={copy} disabled={!link} className="min-w-0 flex-1 rounded-md border-2 border-rule bg-sheet px-2 py-2.5 text-sm font-bold disabled:opacity-50">링크 복사</button>
        {canShare && <button type="button" onClick={share} className="min-w-0 flex-1 rounded-md border-2 border-rule bg-sheet px-2 py-2.5 text-sm font-bold">공유하기</button>}
      </div>
      <p role="status" className="min-h-5 text-xs text-ink-2">{note}</p>
    </section>
  );
}
