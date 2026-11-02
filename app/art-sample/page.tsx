"use client";

import Link from "next/link";
import { PixelCanvas } from "@/components/PixelCanvas";
import { drawPerson, drawRoom, PERSON_H, PERSON_W, ROOM_H, ROOM_W } from "@/lib/art/sample";
import type { Painter } from "@/lib/art/painter";
import { avatarSize, drawAvatar, drawFace, FACE_SIZE, HEAD_VARIANTS, STAGES, STAGE_LABEL, withHeadVariant, type HeadVariant } from "@/lib/art/avatar";
import { drawLifeRoom, LIFEROOM_H, LIFEROOM_W, roomItems } from "@/lib/art/lifeRoom";
import { simulateLife } from "@/lib/life/simulate";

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
      <h2 className="mt-8 text-lg font-bold">머리 모양 후보 (A~D)</h2>
      <div className="mt-2 grid grid-cols-4 gap-3">
        {(Object.keys(HEAD_VARIANTS) as HeadVariant[]).map((v) => (
          <div key={v} className="text-center text-xs">
            <div className="grid grid-cols-3 gap-1">
              {([["child", "male"], ["young", "female"], ["young", "male"]] as const).map(([st, sx]) => (
                <PixelCanvas key={st + sx} width={24} height={34} draw={(p) => withHeadVariant(v, () => { const s = avatarSize(st); drawAvatar(p, (24 - s.w) >> 1, 34 - s.h, st, sx, 7); })} label={`${v} ${st} ${sx}`} />
              ))}
            </div>
            <div className="mt-1 grid grid-cols-2 gap-1">
              <PixelCanvas width={FACE_SIZE} height={FACE_SIZE} draw={(p) => withHeadVariant(v, () => drawFace(p, "young", "female", 7))} label={`${v} 얼굴 여`} />
              <PixelCanvas width={FACE_SIZE} height={FACE_SIZE} draw={(p) => withHeadVariant(v, () => drawFace(p, "young", "male", 7))} label={`${v} 얼굴 남`} />
            </div>
            <b className="text-base">{v}</b>
          </div>
        ))}
      </div>
      <h2 className="mt-8 text-lg font-bold">나이별 사람 (2단계)</h2>
      <div className="mt-2 grid grid-cols-7 gap-2">
        {STAGES.flatMap((st) => (["male", "female"] as const).map((sx) => (
          <div key={st + sx} className="text-center text-xs">
            <PixelCanvas width={24} height={34} draw={(p) => { const s = avatarSize(st); drawAvatar(p, (24 - s.w) >> 1, 34 - s.h, st, sx, 7); }} label={`${STAGE_LABEL[st]} ${sx}`} />
            <PixelCanvas width={FACE_SIZE} height={FACE_SIZE} draw={(p) => drawFace(p, st, sx, 7)} label={`${STAGE_LABEL[st]} 얼굴`} />
            {STAGE_LABEL[st]}
          </div>
        )))}
      </div>
      <h2 className="mt-8 text-lg font-bold">삶이 남긴 방 (4단계) — 씨앗값 5·6·7</h2>
      <div className="mt-2 grid gap-3 sm:grid-cols-3">
        {[5, 6, 7].map((sd) => {
          const it = roomItems(simulateLife(sd));
          return <PixelCanvas key={sd} width={LIFEROOM_W} height={LIFEROOM_H} draw={(p) => drawLifeRoom(p, it)} label={`삶이 남긴 방 ${sd}`} />;
        })}
      </div>
      <h2 className="mt-8 text-lg font-bold">방 견본 (1단계)</h2>
      <div className="mt-2"><PixelCanvas width={ROOM_W} height={ROOM_H} draw={drawRoom} label="아늑한 방 견본" /></div>
    </main>
  );
}
