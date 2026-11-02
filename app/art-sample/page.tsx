"use client";

import Link from "next/link";
import { PixelCanvas } from "@/components/PixelCanvas";
import { drawPerson, drawRoom, PERSON_H, PERSON_W, ROOM_H, ROOM_W } from "@/lib/art/sample";
import type { Painter } from "@/lib/art/painter";

const male = (p: Painter) => drawPerson(p, false, 0, 0);
const female = (p: Painter) => drawPerson(p, true, 0, 0);

export default function ArtSample() {
  return (
    <main className="mx-auto max-w-[900px] px-5 py-8">
      <Link href="/" className="text-sm underline">← 첫 화면</Link>
      <h1 className="mt-3 text-2xl font-extrabold">그림체 견본 (1단계)</h1>
      <p className="mt-1 text-sm text-ink-2">둥근 모서리·테두리·3단 명암을 코드로 그린 시안이에요. 마음에 드시면 사람 전체·집·결말 방으로 넓혀요.</p>
      <div className="mt-4 flex gap-6">
        <div className="w-[120px]"><PixelCanvas width={PERSON_W} height={PERSON_H} draw={male} label="청년 남자 견본" /></div>
        <div className="w-[120px]"><PixelCanvas width={PERSON_W} height={PERSON_H} draw={female} label="청년 여자 견본" /></div>
      </div>
      <div className="mt-6"><PixelCanvas width={ROOM_W} height={ROOM_H} draw={drawRoom} label="아늑한 방 견본" /></div>
    </main>
  );
}
