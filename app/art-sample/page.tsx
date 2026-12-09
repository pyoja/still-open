"use client";

import Link from "next/link";
import { PixelCanvas } from "@/components/PixelCanvas";
import { drawPerson, drawRoom, PERSON_H, PERSON_W, ROOM_H, ROOM_W } from "@/lib/art/sample";
import type { Painter } from "@/lib/art/painter";
import { avatarSize, drawAvatar, drawFace, FACE_SIZE, STAGES, STAGE_LABEL } from "@/lib/art/avatar";
import { drawLifeRoom, LIFEROOM_H, LIFEROOM_W, roomItems } from "@/lib/art/lifeRoom";
import { drawYoung, FIG_H, FIG_W } from "@/lib/art/figure";
import { simulateLife } from "@/lib/life/simulate";
import { CHIBI_H, CHIBI_W, drawChibi } from "@/lib/art/chibi";
import { shadow } from "@/lib/art/sprite";

const male = (p: Painter) => drawPerson(p, false, 0, 0);
const female = (p: Painter) => drawPerson(p, true, 0, 0);
const newMale = (p: Painter) => drawYoung(p, "male", 0, 0);
const newFemale = (p: Painter) => drawYoung(p, "female", 0, 0);
const oldAvatar = (sx: "male" | "female") => (p: Painter) => { const s = avatarSize("young"); drawAvatar(p, (FIG_W - s.w) >> 1, FIG_H - s.h, "young", sx, 7); };

const chM = (p: Painter) => drawChibi(p, "male", 0, 0);
const chF = (p: Painter) => drawChibi(p, "female", 0, 0);
const roomIt = roomItems(simulateLife(6));
// 같은 방 배경에 지금 사람 둘을 세운 장면과 꼬마 모양 둘을 세운 장면(꼬마는 정수 1배, 발끝 y=176)
const roomNow = (p: Painter) => drawLifeRoom(p, roomIt, [{ stage: "young", sex: "male", seed: 7, gone: false }, { stage: "young", sex: "female", seed: 9, gone: false }]);
const roomChibi = (p: Painter) => {
  drawLifeRoom(p, roomIt, []);
  [["male", 118], ["female", 166]].forEach(([sx, x]) => {
    shadow(p, (x as number) + 12, 175, 13, 2, "#7A5A3C");
    drawChibi(p, sx as "male" | "female", x as number, 176 - CHIBI_H);
  });
};

export default function ArtSample() {
  return (
    <main className="mx-auto max-w-[900px] px-5 py-8">
      <Link href="/" className="text-sm underline">← 첫 화면</Link>
      <h2 className="mt-3 text-lg font-bold">꼬마 모양 청년 시험 2차 (2026-12-10) — 지금 그림과 나란히, 실제 방 장면에</h2>
      <p className="mt-1 text-sm text-ink-2">왼쪽 둘: 꼬마 모양(2.3등신, 점 눈, 볼 한 점, 갈색 테두리, 8색). 오른쪽 둘: 지금 게임의 청년. 아래는 같은 방에 각각 세운 모습(방은 정수 배, 꼬마는 1배).</p>
      <div className="mt-3 flex flex-wrap items-end gap-6 rounded-md border border-rule bg-sheet p-4">
        <div className="w-[96px]"><PixelCanvas width={CHIBI_W} height={CHIBI_H} draw={chM} label="꼬마 남자 4배" /></div>
        <div className="w-[96px]"><PixelCanvas width={CHIBI_W} height={CHIBI_H} draw={chF} label="꼬마 여자 4배" /></div>
        <div className="w-[84px]"><PixelCanvas width={FIG_W} height={FIG_H} draw={oldAvatar("male")} label="지금 청년 남자 4배" /></div>
        <div className="w-[84px]"><PixelCanvas width={FIG_W} height={FIG_H} draw={oldAvatar("female")} label="지금 청년 여자 4배" /></div>
        <div className="w-[48px]"><PixelCanvas width={CHIBI_W} height={CHIBI_H} draw={chM} label="꼬마 남자 2배" /></div>
        <div className="w-[48px]"><PixelCanvas width={CHIBI_W} height={CHIBI_H} draw={chF} label="꼬마 여자 2배" /></div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><p className="text-sm">지금</p><PixelCanvas width={LIFEROOM_W} height={LIFEROOM_H} draw={roomNow} label="방 장면, 지금 사람" /></div>
        <div><p className="text-sm">꼬마 모양</p><PixelCanvas width={LIFEROOM_W} height={LIFEROOM_H} draw={roomChibi} label="방 장면, 꼬마 모양" /></div>
      </div>
      <h2 className="mt-8 text-lg font-bold">손으로 찍은 청년 시험 (2026-12-09) — 정수 4배와 3배, 지금 그림과 나란히</h2>
      <p className="mt-1 text-sm text-ink-2">왼쪽 둘: 새 그림(8색 이하, 왼쪽 위 빛, 테두리 한 색, 팔·다리 분리). 가운데 둘: 지금 게임에서 쓰는 청년. 오른쪽 둘: 1단계 견본.</p>
      <div className="mt-3 flex flex-wrap items-end gap-6 rounded-md border border-rule bg-sheet p-4">
        <div className="w-[80px]"><PixelCanvas width={FIG_W} height={FIG_H} draw={newMale} label="새 청년 남자 4배" /></div>
        <div className="w-[80px]"><PixelCanvas width={FIG_W} height={FIG_H} draw={newFemale} label="새 청년 여자 4배" /></div>
        <div className="w-[80px]"><PixelCanvas width={FIG_W} height={FIG_H} draw={oldAvatar("male")} label="지금 청년 남자 4배" /></div>
        <div className="w-[80px]"><PixelCanvas width={FIG_W} height={FIG_H} draw={oldAvatar("female")} label="지금 청년 여자 4배" /></div>
        <div className="w-[80px]"><PixelCanvas width={PERSON_W} height={PERSON_H} draw={male} label="1단계 견본 남자 4배" /></div>
        <div className="w-[80px]"><PixelCanvas width={PERSON_W} height={PERSON_H} draw={female} label="1단계 견본 여자 4배" /></div>
        <div className="w-[60px]"><PixelCanvas width={FIG_W} height={FIG_H} draw={newMale} label="새 청년 남자 3배" /></div>
        <div className="w-[60px]"><PixelCanvas width={FIG_W} height={FIG_H} draw={newFemale} label="새 청년 여자 3배" /></div>
      </div>
      <h1 className="mt-8 text-2xl font-extrabold">그림체 견본 (1단계)</h1>
      <p className="mt-1 text-sm text-ink-2">둥근 모서리·테두리·3단 명암을 코드로 그린 시안이에요. 마음에 드시면 사람 전체·집·결말 방으로 넓혀요.</p>
      <div className="mt-4 flex gap-6">
        <div className="w-[120px]"><PixelCanvas width={PERSON_W} height={PERSON_H} draw={male} label="청년 남자 견본" /></div>
        <div className="w-[120px]"><PixelCanvas width={PERSON_W} height={PERSON_H} draw={female} label="청년 여자 견본" /></div>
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
