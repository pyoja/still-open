// 나이별 꼬마 모양 캐릭터(2026-12-10 전면 교체). 전신(drawAvatar)과 신원 카드 얼굴(drawFace). 순수 함수: 같은 입력·같은 시각이면 같은 그림.
// 실제 모양은 chibiAge.ts가 칠한다(한 사람 8색, 짙은 갈색 외곽선, 왼쪽 위 빛).
import type { Painter } from "./painter";
import { drawGrid } from "./sprite";
import { avatarColors, chibiSize, faceGrid, figureColors, figureGrid, type Outfit, type Pose, type Sex, type Stage } from "./chibiAge";

export type { Outfit, Pose, Sex, Stage };
export { avatarColors };

export const STAGES: Stage[] = ["baby", "toddler", "child", "teen", "young", "middle", "elder"];
export const OUTFITS: Outfit[] = ["casual", "uniform", "military", "suit", "work", "apron", "hanbok"];

export const STAGE_LABEL: Record<Stage, string> = {
  baby: "아기", toddler: "유아", child: "아동", teen: "청소년", young: "청년", middle: "중장년", elder: "노년",
};

export function stageOf(age: number): Stage {
  if (age <= 1) return "baby";
  if (age <= 5) return "toddler";
  if (age <= 12) return "child";
  if (age <= 19) return "teen";
  if (age <= 34) return "young";
  if (age <= 64) return "middle";
  return "elder";
}

export function defaultOutfit(stage: Stage): Outfit {
  return stage === "teen" ? "uniform" : "casual";
}

export function avatarSize(stage: Stage): { w: number; h: number } {
  return chibiSize(stage);
}

export function drawAvatar(
  p: Painter, x: number, y: number, stage: Stage, sex: Sex, seed: number, outfit: Outfit = defaultOutfit(stage), tMs = 0, pose: Pose = "stand",
) {
  drawGrid(p, figureGrid(stage, sex, outfit, seed, pose, tMs), figureColors(stage, sex, outfit, seed), x, y);
}

/** 신원 카드 얼굴 클로즈업 32×32 */
export const FACE_SIZE = 32;
const FACE_BG = "#E3EEF6", FACE_BG2 = "#CFE3F2";

export function drawFace(p: Painter, stage: Stage, sex: Sex, seed: number, outfit: Outfit = defaultOutfit(stage), tMs = 0) {
  p.rect(0, 0, FACE_SIZE, FACE_SIZE, FACE_BG);
  p.rect(0, 22, FACE_SIZE, 10, FACE_BG2);
  drawGrid(p, faceGrid(stage, sex, outfit, seed, tMs), figureColors(stage, sex, outfit, seed), 0, 0);
}
