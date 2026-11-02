// 나이별 도트 캐릭터. 전신(drawAvatar)과 신원 카드 얼굴(drawFace). 순수 함수: 같은 입력·같은 시각이면 같은 그림.
import { dim, type Painter } from "./painter";
import { HAIR, SHIRT, SKIN } from "./palette";
import { stylizeInto } from "./stylize";
import { shade } from "./sprite";

export type Stage = "baby" | "toddler" | "child" | "teen" | "young" | "middle" | "elder";
export type Sex = "male" | "female";
export type Outfit = "casual" | "uniform" | "military" | "suit" | "work" | "apron" | "hanbok";
export type Pose = "stand" | "walk" | "wave";

export const STAGES: Stage[] = ["baby", "toddler", "child", "teen", "young", "middle", "elder"];
export const OUTFITS: Outfit[] = ["casual", "uniform", "military", "suit", "work", "apron", "hanbok"];

export const STAGE_LABEL: Record<Stage, string> = {
  baby: "아기", toddler: "유아", child: "아동", teen: "청소년", young: "청년", middle: "중장년", elder: "노년",
};

export function stageOf(age: number): Stage {
  if (age <= 1) return "baby";
  if (age <= 5) return "toddler";
  if (age <= 12) return "child";
  if (age <= 18) return "teen";
  if (age <= 34) return "young";
  if (age <= 64) return "middle";
  return "elder";
}

export function defaultOutfit(stage: Stage): Outfit {
  return stage === "teen" ? "uniform" : "casual";
}

/** 그림에 쓰는 색(팔레트 SKIN·HAIR·SHIRT 외 추가분) */
export const A = {
  eye: "#1A1F26", mouth: "#B5543F", blush: "#E8A99B", white: "#F7F7F4", grayHair: "#E6E8EC", midGray: "#9FA7B3",
  navy: "#24406B", charcoal: "#2B3140", khaki: "#8A7B55", olive: "#5B6B3A", oliveDk: "#3E4A28",
  red: "#C2362B", pink: "#E8A0B0", hanbokBlue: "#3E7CB1", yellow: "#F2B630", cane: "#7A5A3C",
  glasses: "#46536B", plaid: "#8C939E", lightBlue: "#A9D6EE", bg: "#E3EEF6", bg2: "#CFE3F2", ink: "#1A1F26",
};

const PANTS = [A.navy, A.charcoal, A.khaki];

/** 얼굴 그림에서 쓰는 피부 그늘색(코·주름) */
export function skinShade(skin: string): string {
  return dim(skin, 0.88);
}

/** 이 파일이 쓸 수 있는 색의 전부(시험용) */
export function avatarColors(): Set<string> {
  const s = new Set<string>([...Object.values(A), ...SHIRT, ...SKIN, ...HAIR, ...SKIN.map(skinShade)]);
  // 둥근 후처리가 만드는 밝은 줄(×1.1)·어두운 줄(×0.88)·테두리(×0.5)도 정해 둔 색에서 나온 것이다
  const base = [...s].map((c) => c.toUpperCase());
  return new Set([...base, ...base.flatMap((c) => [shade(c, 1.1), shade(c, 0.88), shade(c, 0.5)])]);
}

function pick(seed: number, div: number, n: number): number {
  return Math.floor(Math.abs(seed) / div) % n;
}

interface Look {
  skin: string; hair: string; top: string; pants: string; style: number; extra: number;
}
function lookOf(stage: Stage, seed: number): Look {
  const hair = stage === "elder" ? A.grayHair : HAIR[pick(seed, 3, 3)];
  return {
    skin: SKIN[pick(seed, 1, 3)], hair, top: SHIRT[pick(seed, 9, 6)], pants: PANTS[pick(seed, 54, 3)],
    style: pick(seed, 162, 3), extra: pick(seed, 486, 2),
  };
}

interface Spec { w: number; h: number; hw: number; hh: number; bw: number; bh: number; lh: number }
const SPEC: Record<Stage, Spec> = {
  baby: { w: 8, h: 10, hw: 6, hh: 5, bw: 6, bh: 4, lh: 1 },
  toddler: { w: 8, h: 14, hw: 7, hh: 6, bw: 6, bh: 5, lh: 3 },
  child: { w: 10, h: 20, hw: 8, hh: 7, bw: 6, bh: 7, lh: 6 },
  teen: { w: 12, h: 28, hw: 8, hh: 7, bw: 8, bh: 10, lh: 11 },
  young: { w: 12, h: 32, hw: 8, hh: 7, bw: 8, bh: 11, lh: 14 },
  middle: { w: 12, h: 32, hw: 8, hh: 7, bw: 9, bh: 11, lh: 14 },
  elder: { w: 14, h: 29, hw: 8, hh: 7, bw: 8, bh: 10, lh: 12 },
};

export function avatarSize(stage: Stage): { w: number; h: number } {
  return { w: SPEC[stage].w, h: SPEC[stage].h };
}

interface Cloth { top: string; bottom: string; skirt: number; skirtColor: string; socks: boolean; shoe: string }

function clothOf(stage: Stage, sex: Sex, outfit: Outfit, L: Look, S: Spec): Cloth {
  const girl = sex === "female";
  const base: Cloth = { top: L.top, bottom: L.pants, skirt: 0, skirtColor: L.pants, socks: false, shoe: A.ink };
  switch (outfit) {
    case "uniform":
      base.top = A.navy; base.bottom = A.charcoal; base.socks = girl;
      if (girl) { base.skirt = Math.max(2, Math.floor(S.lh * 0.45)); base.skirtColor = A.plaid; }
      break;
    case "military":
      base.top = A.olive; base.bottom = A.olive; base.shoe = A.oliveDk;
      break;
    case "suit":
      base.top = A.charcoal; base.bottom = A.charcoal;
      if (girl && L.extra === 1) { base.skirt = Math.floor(S.lh * 0.5); base.skirtColor = A.charcoal; }
      break;
    case "work":
      base.top = L.extra ? A.white : A.lightBlue; base.bottom = A.khaki;
      if (girl && L.extra === 0) { base.skirt = Math.floor(S.lh * 0.5); base.skirtColor = A.navy; }
      break;
    case "apron":
      base.bottom = A.navy;
      break;
    case "hanbok":
      if (girl) { base.top = A.pink; base.bottom = A.red; base.skirt = S.lh; base.skirtColor = A.red; }
      else { base.top = A.yellow; base.bottom = A.hanbokBlue; }
      break;
    default:
      if (girl && L.extra === 0 && stage !== "baby") {
        base.skirt = Math.max(1, Math.floor(S.lh * 0.4)); base.skirtColor = L.top; // 원피스
      }
  }
  return base;
}

function hairStyle(p: Painter, stage: Stage, sex: Sex, L: Look, hx: number, hy: number, S: Spec, outfit: Outfit) {
  const { hw, bh } = S;
  const c = L.hair;
  const R = p.rect.bind(p);
  if (stage === "baby") { R(hx + 1, hy, hw - 2, 1, c); R(hx + 2, hy - 1, 2, 1, c); if (sex === "female") R(hx + hw - 2, hy, 2, 2, A.pink); return; }
  if (stage === "elder") {
    if (sex === "male") {
      R(hx + 1, hy, hw - 2, 1, c); R(hx, hy + 1, 1, 2, c); R(hx + hw - 1, hy + 1, 1, 2, c);
    } else {
      R(hx, hy, hw, 2, c); R(hx, hy + 2, 1, 3, c); R(hx + hw - 1, hy + 2, 1, 3, c);
    }
    return;
  }
  if (sex === "male") {
    if (L.style === 2) { R(hx + 1, hy, hw - 2, 1, c); R(hx, hy + 1, hw, 1, c); }
    else {
      R(hx, hy, hw, 2, c); R(hx, hy + 2, 1, 2, c); R(hx + hw - 1, hy + 2, 1, 2, c);
      if (L.style === 1) R(hx + 1, hy + 2, 3, 1, c);
    }
  } else {
    R(hx, hy, hw, 2, c);
    const side = L.style === 1 ? 4 : stage === "toddler" ? 3 : Math.min(bh, 7) + 3;
    R(hx - 1, hy + 1, 1, side, c); R(hx + hw, hy + 1, 1, side, c);
    if (L.style === 2) { R(hx + hw + 1, hy + 2, 1, 6, c); R(hx + 1, hy + 2, 2, 1, c); } // 묶은 머리
    else R(hx, hy + 2, 1, 2, c);
  }
  if (stage === "middle" && L.extra) { R(hx, hy + 2, 1, 1, A.midGray); R(hx + hw - 1, hy + 2, 1, 1, A.midGray); } // 흰머리 몇 가닥
  void outfit;
}

/** 둥글게 후처리하지 않은 원본 네모 그림(시험·후처리 입력용) */
export function drawAvatarRaw(
  p: Painter, x: number, y: number, stage: Stage, sex: Sex, seed: number, outfit: Outfit = defaultOutfit(stage), tMs = 0, pose: Pose = "stand",
) {
  const S = SPEC[stage];
  const L = lookOf(stage, seed);
  const C = clothOf(stage, sex, outfit, L, S);
  const R = p.rect.bind(p);
  const girl = sex === "female";
  const bob = Math.floor((tMs + seed * 131) / 900) % 2;
  const blink = Math.floor((tMs + seed * 57) / 130) % 24 === 0;
  const step = Math.floor(tMs / 260) % 2;
  const bx = x + ((S.w - S.bw) >> 1);
  const hx = x + ((S.w - S.hw) >> 1) + (stage === "elder" ? 1 : 0);
  const ty = y + S.hh;
  const ly = ty + S.bh;
  const lw = S.bw >= 8 ? 3 : 2;
  const gap = S.bw - 2 * lw;

  // 다리(걷기면 번갈아 짧아진다)
  const lenL = pose === "walk" && step ? S.lh - 1 : S.lh;
  const lenR = pose === "walk" && !step ? S.lh - 1 : S.lh;
  const legCol = C.skirt > 0 ? L.skin : C.bottom;
  const lx = bx, rx = bx + lw + gap;
  R(lx, ly, lw, lenL, legCol); R(rx, ly, lw, lenR, legCol);
  if (S.lh >= 3) {
    if (C.socks) { R(lx, ly + lenL - 3, lw, 2, A.white); R(rx, ly + lenR - 3, lw, 2, A.white); }
    R(lx, ly + lenL - 1, lw, 1, C.shoe); R(rx, ly + lenR - 1, lw, 1, C.shoe);
  }
  if (C.skirt > 0) R(bx - 1, ly - 1, S.bw + 2, C.skirt + 1, C.skirtColor);

  // 몸통과 팔
  R(bx, ty, S.bw, S.bh, C.top);
  if (outfit === "military") { for (let i = 0; i < S.bh; i += 2) R(bx + 1 + ((i * 3) % (S.bw - 2)), ty + i, 2, 1, A.oliveDk); }
  const armLen = Math.max(2, S.bh - 2);
  R(bx - 1, ty + 1, 1, armLen, C.top);
  R(bx - 1, ty + armLen, 1, 1, L.skin);
  if (pose === "wave") {
    const f = Math.floor(tMs / 300) % 2;
    R(bx + S.bw + f, ty - 2, 1, 3, C.top); R(bx + S.bw + f, ty - 3, 1, 1, L.skin);
  } else {
    R(bx + S.bw, ty + 1, 1, armLen, C.top); R(bx + S.bw, ty + armLen, 1, 1, L.skin);
  }

  // 역할 의상 장식
  const cx = bx + (S.bw >> 1);
  switch (outfit) {
    case "uniform":
      R(cx - 1, ty, 2, 2, A.white); R(cx, ty + 2, 1, girl ? 1 : 3, A.red);
      if (girl) R(cx - 1, ty + 2, 3, 1, A.red);
      break;
    case "suit":
      R(cx - 1, ty, 2, 3, A.white); R(cx, ty + 1, 1, 4, girl ? A.white : A.red);
      break;
    case "work":
      R(cx - 1, ty, 2, 1, A.white); R(cx - 2, ty + 2, 1, 4, A.yellow); R(cx - 3, ty + 6, 3, 2, A.white);
      break;
    case "apron": {
      const ap = Math.max(2, S.bh - 2);
      R(bx + 1, ty + 1, S.bw - 2, ap, A.white); R(bx + 1, ty + S.bh - 1, S.bw - 2, Math.max(2, Math.floor(S.lh * 0.5)), A.white);
      R(bx + 2, ty + 2, 2, 1, A.red); R(bx + S.bw - 4, ty + 3, 2, 2, A.red);
      break;
    }
    case "hanbok":
      R(cx - 1, ty, 2, 2, A.white);
      if (!girl) { R(bx, ty + 2, 1, S.bh - 2, A.hanbokBlue); R(bx + S.bw - 1, ty + 2, 1, S.bh - 2, A.hanbokBlue); }
      else R(bx, ty + S.bh - 1, S.bw, 1, A.white);
      break;
    default:
  }

  // 머리
  const hy = y + (stage === "elder" ? 1 : 0) + bob;
  R(hx, hy, S.hw, S.hh, L.skin);
  hairStyle(p, stage, sex, L, hx, hy, S, outfit);
  const eyeY = hy + Math.floor(S.hh / 2);
  const e1 = hx + Math.floor(S.hw / 4), e2 = hx + S.hw - 1 - Math.floor(S.hw / 4);
  if (!blink) { R(e1, eyeY, 1, 1, A.eye); R(e2, eyeY, 1, 1, A.eye); }
  if (S.hh >= 6) R(hx + Math.floor(S.hw / 2) - 1, hy + S.hh - 2, 2, 1, A.mouth);
  if (stage === "baby" || stage === "toddler" || stage === "child") { R(e1, eyeY + 1, 1, 1, A.blush); R(e2, eyeY + 1, 1, 1, A.blush); }
  if (stage === "elder" && L.extra) { // 안경테
    R(e1 - 1, eyeY - 1, 3, 1, A.glasses); R(e2 - 1, eyeY - 1, 3, 1, A.glasses);
    R(e1 - 1, eyeY + 1, 3, 1, A.glasses); R(e2 - 1, eyeY + 1, 3, 1, A.glasses);
  }

  // 머리 위 장식
  if (outfit === "military") { R(hx, hy - 1, S.hw, 3, A.olive); R(hx + S.hw - 3, hy + 2, 4, 1, A.oliveDk); }
  if (outfit === "hanbok" && stage === "baby") { R(hx, hy - 1, S.hw, 3, A.ink); R(hx, hy + 2, S.hw, 1, A.yellow); }
  if (outfit === "hanbok" && stage === "toddler" && girl) R(hx + 1, hy - 1, 2, 2, A.red);

  // 노년의 지팡이
  if (stage === "elder") {
    const cxx = x + S.w - 1;
    R(cxx, ty + S.bh - 2, 1, S.h - (S.hh + S.bh - 2) + 1, A.cane);
    R(cxx - 1, ty + S.bh - 2, 2, 1, A.cane);
  }
}

/** 둥근 도트 전신: 원본을 그린 뒤 모서리 깎기·명암·테두리를 입힌다 */
export function drawAvatar(
  p: Painter, x: number, y: number, stage: Stage, sex: Sex, seed: number, outfit: Outfit = defaultOutfit(stage), tMs = 0, pose: Pose = "stand",
) {
  const S = SPEC[stage];
  stylizeInto(p, x, y, S.w, S.h, (q) => drawAvatarRaw(q, 0, 0, stage, sex, seed, outfit, tMs, pose));
}

/** 신원 카드 얼굴 클로즈업 32×32 */
export const FACE_SIZE = 32;

interface FaceSpec { hw: number; hh: number; top: number }
const FACE: Record<Stage, FaceSpec> = {
  baby: { hw: 20, hh: 17, top: 8 }, toddler: { hw: 19, hh: 17, top: 7 }, child: { hw: 18, hh: 18, top: 6 },
  teen: { hw: 17, hh: 19, top: 5 }, young: { hw: 16, hh: 20, top: 4 }, middle: { hw: 16, hh: 20, top: 4 }, elder: { hw: 16, hh: 20, top: 4 },
};

const FACE_BG = new Set([A.bg.toUpperCase(), A.bg2.toUpperCase()]);

/** 둥근 도트 얼굴: 배경은 그대로 두고 사람에게만 모서리 깎기·명암·테두리를 입힌다 */
export function drawFace(p: Painter, stage: Stage, sex: Sex, seed: number, outfit: Outfit = defaultOutfit(stage), tMs = 0) {
  p.rect(0, 0, FACE_SIZE, FACE_SIZE, A.bg);
  p.rect(0, 22, FACE_SIZE, 10, A.bg2);
  stylizeInto(p, 0, 0, FACE_SIZE, FACE_SIZE, (q) => drawFaceRaw(q, stage, sex, seed, outfit, tMs), FACE_BG);
}

export function drawFaceRaw(p: Painter, stage: Stage, sex: Sex, seed: number, outfit: Outfit = defaultOutfit(stage), tMs = 0) {
  const F = FACE[stage];
  const S = SPEC[stage];
  const L = lookOf(stage, seed);
  const C = clothOf(stage, sex, outfit, L, S);
  const R = p.rect.bind(p);
  const girl = sex === "female";
  const blink = Math.floor((tMs + seed * 57) / 130) % 24 === 0;
  const shade = skinShade(L.skin);
  R(0, 0, FACE_SIZE, FACE_SIZE, A.bg);
  R(0, 22, FACE_SIZE, 10, A.bg2);

  const hx = 16 - (F.hw >> 1), hy = F.top;
  const shoulderTop = hy + F.hh + 3;
  // 어깨·목
  R(hx - 5, shoulderTop, F.hw + 10, FACE_SIZE - shoulderTop, C.top);
  R(hx - 3, shoulderTop - 1, F.hw + 6, 1, C.top);
  R(13, hy + F.hh - 1, 6, shoulderTop - (hy + F.hh) + 2, L.skin);
  R(13, hy + F.hh + 1, 6, 1, shade);
  // 머리(모서리를 깎아 둥글게)
  R(hx + 1, hy, F.hw - 2, F.hh, L.skin);
  R(hx, hy + 2, F.hw, F.hh - 4, L.skin);
  R(hx + 3, hy + F.hh, F.hw - 6, 1, L.skin);
  R(hx - 1, hy + Math.floor(F.hh / 2), 1, 4, L.skin); R(hx + F.hw, hy + Math.floor(F.hh / 2), 1, 4, L.skin); // 귀

  // 머리카락
  const c = L.hair;
  if (stage === "baby") { R(hx + 4, hy, F.hw - 8, 2, c); R(hx + 8, hy - 2, 3, 2, c); if (girl) R(hx + 12, hy, 5, 3, A.pink); }
  else if (stage === "elder") {
    if (sex === "male") { R(hx + 3, hy, F.hw - 6, 2, c); R(hx, hy + 3, 2, 6, c); R(hx + F.hw - 2, hy + 3, 2, 6, c); R(hx + 2, hy + 2, 3, 1, c); }
    else { R(hx, hy, F.hw, 4, c); R(hx - 1, hy + 2, 3, 10, c); R(hx + F.hw - 2, hy + 2, 3, 10, c); R(hx + 2, hy + 4, 4, 1, c); }
  } else if (!girl) {
    R(hx + 1, hy - 1, F.hw - 2, 4, c); R(hx, hy + 2, 3, 5, c); R(hx + F.hw - 3, hy + 2, 3, 5, c);
    if (L.style === 1) R(hx + 3, hy + 3, 7, 2, c); else if (L.style === 0) R(hx + 3, hy + 3, F.hw - 6, 1, c);
    else R(hx + 3, hy + 3, 3, 1, c);
  } else {
    R(hx, hy - 1, F.hw, 5, c); R(hx + 4, hy + 4, F.hw - 8, 1, c);
    const len = L.style === 1 ? 10 : 16;
    R(hx - 2, hy + 1, 4, len, c); R(hx + F.hw - 2, hy + 1, 4, len, c);
    if (L.style === 2) R(hx + F.hw + 1, hy + 4, 3, 10, c);
  }
  if (stage === "middle" && L.extra) { R(hx, hy + 5, 2, 3, A.midGray); R(hx + F.hw - 2, hy + 5, 2, 3, A.midGray); }

  // 눈·눈썹·코·입
  const ey = hy + Math.floor(F.hh * 0.5);
  const small = stage === "baby" || stage === "toddler" || stage === "child";
  const ex1 = hx + (small ? 4 : 3), ex2 = hx + F.hw - (small ? 7 : 6);
  if (!blink) {
    const eh = small ? 3 : 2;
    R(ex1, ey, 3, eh, A.eye); R(ex2, ey, 3, eh, A.eye);
    if (small) { R(ex1, ey, 1, 1, A.white); R(ex2, ey, 1, 1, A.white); }
  } else { R(ex1, ey + 1, 3, 1, A.eye); R(ex2, ey + 1, 3, 1, A.eye); }
  if (!small) { R(ex1, ey - 2, 3, 1, c); R(ex2, ey - 2, 3, 1, c); }
  R(hx + (F.hw >> 1) - 1, ey + 3, 2, 3, shade);
  const my = hy + F.hh - 4;
  R(hx + (F.hw >> 1) - 2, my, 4, 1, A.mouth);
  if (small || girl) { R(ex1 - 1, ey + 4, 2, 1, A.blush); R(ex2 + 2, ey + 4, 2, 1, A.blush); }
  if (stage === "elder") { R(ex1 - 1, ey + 3, 4, 1, shade); R(ex2 - 1, ey + 3, 4, 1, shade); R(hx + 3, my - 1, 1, 2, shade); R(hx + F.hw - 4, my - 1, 1, 2, shade); R(hx + 3, hy + 5, 4, 1, shade); }
  if (stage === "middle") { R(hx + 3, my - 1, 1, 1, shade); R(hx + F.hw - 4, my - 1, 1, 1, shade); }
  if (!girl && stage === "middle" && L.extra) R(hx + 5, my - 1, F.hw - 10, 1, c);
  if ((stage === "elder" || stage === "middle") && L.extra) { // 안경
    R(ex1 - 1, ey - 1, 5, 1, A.glasses); R(ex1 - 1, ey + 2, 5, 1, A.glasses); R(ex1 - 1, ey - 1, 1, 4, A.glasses); R(ex1 + 3, ey - 1, 1, 4, A.glasses);
    R(ex2 - 1, ey - 1, 5, 1, A.glasses); R(ex2 - 1, ey + 2, 5, 1, A.glasses); R(ex2 - 1, ey - 1, 1, 4, A.glasses); R(ex2 + 3, ey - 1, 1, 4, A.glasses);
    R(ex1 + 4, ey, ex2 - ex1 - 4, 1, A.glasses);
  }

  // 의상 장식
  const cx = 16;
  switch (outfit) {
    case "uniform":
      R(cx - 4, shoulderTop, 8, 3, A.white); R(cx - 1, shoulderTop + 3, 2, 5, A.red); if (girl) R(cx - 3, shoulderTop + 3, 6, 2, A.red);
      break;
    case "suit":
      R(cx - 3, shoulderTop, 6, 5, A.white); R(cx - 1, shoulderTop + 2, 2, 6, girl ? A.white : A.red);
      break;
    case "work":
      R(cx - 3, shoulderTop, 6, 2, A.white); R(cx - 5, shoulderTop + 2, 1, 6, A.yellow); R(cx - 6, shoulderTop + 8, 4, 2, A.white);
      break;
    case "apron":
      R(cx - 5, shoulderTop + 1, 10, 10, A.white); R(cx - 6, shoulderTop, 2, 10, A.white); R(cx + 4, shoulderTop, 2, 10, A.white); R(cx - 3, shoulderTop + 4, 3, 2, A.red);
      break;
    case "hanbok":
      R(cx - 4, shoulderTop, 8, 3, A.white); R(cx - 1, shoulderTop + 3, 2, 5, girl ? A.red : A.hanbokBlue);
      break;
    case "military":
      R(hx - 1, hy - 3, F.hw + 2, 6, A.olive); R(hx + F.hw - 6, hy + 3, 8, 2, A.oliveDk); R(hx + 2, hy, 3, 1, A.oliveDk); R(hx + 8, hy + 1, 3, 1, A.oliveDk);
      R(cx - 4, shoulderTop + 2, 3, 1, A.oliveDk); R(cx + 2, shoulderTop + 4, 3, 1, A.oliveDk);
      break;
    default:
  }
  if (outfit === "hanbok" && stage === "baby") { R(hx - 1, hy - 3, F.hw + 2, 6, A.ink); R(hx - 1, hy + 3, F.hw + 2, 1, A.yellow); }
}
