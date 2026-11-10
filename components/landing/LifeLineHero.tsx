"use client";

import { PixelCanvas } from "@/components/PixelCanvas";
import { STAGES, STAGE_LABEL } from "@/lib/art/avatar";
import { drawLifeLine, LL_H, LL_W, slotCenterPct } from "@/lib/art/lifeLine";

const AGES = ["0세", "3세", "10세", "17세", "25세", "50세", "75세"];

/** 첫 화면 큰 그림: 아기부터 노년까지 한 골목을 걸어가는 일곱 사람(출생신고서 위) */
export function LifeLineHero() {
  return (
    <figure className="overflow-hidden rounded-[3px] border border-rule border-t-[6px] border-t-office bg-sheet">
      <div className="relative">
        <PixelCanvas
          width={LL_W}
          height={LL_H}
          draw={drawLifeLine}
          beatMs={700}
          label="도트 그림: 아기, 유아, 아동, 청소년, 청년, 중장년, 노년까지 일곱 사람이 한 골목을 나란히 걸어갑니다."
        />
        <span aria-hidden className="absolute left-3 top-3 rounded-md border-[3px] border-[#1a1f26] bg-sign px-3 py-1 font-sign text-lg leading-tight text-[#1a1f26] shadow-[3px_3px_0_#1a1f26]">
          0세에서 끝까지
        </span>
      </div>
      <ol aria-hidden className="relative h-9 border-t border-dashed border-rule">
        {STAGES.map((st, i) => (
          <li key={st} className="absolute top-1.5 -translate-x-1/2 text-center leading-tight" style={{ left: `${slotCenterPct(i)}%` }}>
            <b className="block font-mono text-[11px] text-office">{AGES[i]}</b>
            <span className="block text-[10px] text-ink-2">{STAGE_LABEL[st]}</span>
          </li>
        ))}
      </ol>
      <figcaption className="border-t border-dashed border-rule px-4 py-2 text-xs text-ink-2">
        한 사람이 태어나서 끝까지 살아요. 아래 출생신고서가 그 첫 장이에요.
      </figcaption>
    </figure>
  );
}
