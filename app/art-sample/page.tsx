"use client";

import Link from "next/link";
import { PixelCanvas } from "@/components/PixelCanvas";
import type { Painter } from "@/lib/art/painter";
import { avatarSize, drawAvatar, drawFace, FACE_SIZE, OUTFITS, STAGES, STAGE_LABEL, type Outfit, type Pose, type Sex, type Stage } from "@/lib/art/avatar";
import { pickScene, type SceneInput } from "@/lib/art/family";
import { drawStage, STAGE_H, STAGE_W } from "@/lib/art/stage";
import { drawLifeRoom, LIFEROOM_H, LIFEROOM_W, roomItems } from "@/lib/art/lifeRoom";
import { simulateLife } from "@/lib/life/simulate";

// 꼬마 모양 새 그림 전체 견본(2026-12-10). 옛 그림과의 비교는 뺐다. 나이별, 옷별, 장면별.
const SEXES: Sex[] = ["male", "female"];
const BOX_W = 28, BOX_H = 36;

const person = (stage: Stage, sex: Sex, outfit?: Outfit, pose: Pose = "stand", seed = 7) => (p: Painter) => {
  const s = avatarSize(stage);
  drawAvatar(p, (BOX_W - s.w) >> 1, BOX_H - s.h, stage, sex, seed, outfit, pose === "wave" ? 0 : 0, pose);
};
const face = (stage: Stage, sex: Sex) => (p: Painter) => drawFace(p, stage, sex, 7);

const roomLife = simulateLife(6);
const roomIt = roomItems(roomLife);
const roomPeople = [
  { stage: "young" as const, sex: "male" as const, seed: 7, gone: false },
  { stage: "young" as const, sex: "female" as const, seed: 9, gone: false },
  { stage: "child" as const, sex: "female" as const, seed: 4, gone: false },
  { stage: "elder" as const, sex: "male" as const, seed: 3, gone: false },
];
const room = (p: Painter) => drawLifeRoom(p, roomIt, roomPeople);

const base = { status: "employed", marital: "single", children: 0, ownerHome: false } as unknown as SceneInput;
const sc = (o: Partial<SceneInput>): SceneInput => ({ ...base, ...o });
const SCENES: { label: string; input: SceneInput }[] = [
  { label: "집, 아기", input: sc({ age: 1, sex: "female", siblings: 1, parents: 2 }) },
  { label: "학교, 아동", input: sc({ age: 9, sex: "male", siblings: 1, parents: 2 }) },
  { label: "학교, 청소년", input: sc({ age: 16, sex: "female", parents: 2 }) },
  { label: "군대", input: sc({ age: 21, sex: "male", status: "military" as never }) },
  { label: "직장", input: sc({ age: 28, sex: "female" }) },
  { label: "가족", input: sc({ age: 42, sex: "male", marital: "married" as never, children: 2, parents: 1 }) },
  { label: "노년", input: sc({ age: 72, sex: "female", marital: "married" as never, children: 2, grandchildren: 2, status: "retired" as never }) },
];
const scene = (input: SceneInput) => (p: Painter) => { drawStage(p, pickScene(input), 0, 7, "apartment"); };

export default function ArtSample() {
  return (
    <main className="mx-auto max-w-[900px] px-5 py-8">
      <Link href="/" className="text-sm underline">← 첫 화면</Link>
      <h1 className="mt-3 text-xl font-bold">꼬마 모양 도트 그림 전체 견본 (2026-12-10)</h1>
      <p className="mt-1 text-sm text-ink-2">2.3등신, 점 눈, 볼 한 점, 짙은 갈색 외곽선, 한 사람 8색, 빛은 왼쪽 위. 나이는 머리카락, 키, 주름 점, 안경, 지팡이로 나타낸다.</p>

      <h2 className="mt-6 text-lg font-bold">나이별 (남, 여)</h2>
      <div className="mt-2 grid grid-cols-7 gap-2 rounded-md border border-rule bg-sheet p-3">
        {STAGES.map((st) => (
          <div key={st} className="text-center">
            <div className="flex justify-center gap-1">
              {SEXES.map((sx) => <div key={sx} className="w-[56px]"><PixelCanvas width={BOX_W} height={BOX_H} draw={person(st, sx)} label={`${STAGE_LABEL[st]} ${sx}`} /></div>)}
            </div>
            <p className="mt-1 text-xs">{STAGE_LABEL[st]}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-6 text-lg font-bold">옷별 (청년 남, 여)</h2>
      <div className="mt-2 grid grid-cols-7 gap-2 rounded-md border border-rule bg-sheet p-3">
        {OUTFITS.map((o) => (
          <div key={o} className="text-center">
            <div className="flex justify-center gap-1">
              {SEXES.map((sx) => <div key={sx} className="w-[56px]"><PixelCanvas width={BOX_W} height={BOX_H} draw={person("young", sx, o)} label={`${o} ${sx}`} /></div>)}
            </div>
            <p className="mt-1 text-xs">{o}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-6 text-lg font-bold">자세 (걷기, 손 흔들기)와 다른 모습 (씨앗값)</h2>
      <div className="mt-2 flex flex-wrap items-end gap-3 rounded-md border border-rule bg-sheet p-3">
        {(["walk", "wave"] as Pose[]).flatMap((po) => (["child", "young", "elder"] as Stage[]).map((st) => (
          <div key={po + st} className="w-[56px]"><PixelCanvas width={BOX_W} height={BOX_H} draw={person(st, "female", undefined, po)} label={`${st} ${po}`} /></div>
        )))}
        {[0, 3, 9, 27, 54, 81, 162, 486].map((sd) => (
          <div key={sd} className="w-[56px]"><PixelCanvas width={BOX_W} height={BOX_H} draw={person("middle", sd % 2 ? "male" : "female", undefined, "stand", sd)} label={`중장년 씨앗 ${sd}`} /></div>
        ))}
      </div>

      <h2 className="mt-6 text-lg font-bold">신원 카드 얼굴</h2>
      <div className="mt-2 grid grid-cols-7 gap-2 rounded-md border border-rule bg-sheet p-3">
        {STAGES.map((st) => (
          <div key={st} className="text-center">
            {SEXES.map((sx) => <div key={sx} className="mx-auto mb-1 w-[64px]"><PixelCanvas width={FACE_SIZE} height={FACE_SIZE} draw={face(st, sx)} label={`${STAGE_LABEL[st]} 얼굴 ${sx}`} /></div>)}
            <p className="text-xs">{STAGE_LABEL[st]}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-6 text-lg font-bold">가운데 장면별</h2>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {SCENES.map((sc) => (
          <div key={sc.label}><p className="text-sm">{sc.label}</p><PixelCanvas width={STAGE_W} height={STAGE_H} draw={scene(sc.input)} label={sc.label} /></div>
        ))}
      </div>

      <h2 className="mt-6 text-lg font-bold">삶이 남긴 방</h2>
      <div className="mt-2"><PixelCanvas width={LIFEROOM_W} height={LIFEROOM_H} draw={room} label="방 장면" /></div>
    </main>
  );
}
