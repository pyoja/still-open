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
  // 몸통·다리·머리카락 명암(×1.18·×0.8·×0.82·×1.4)도 정해 둔 색에서 나온 것이다
  const tones = [...base, ...base.flatMap((c) => [shade(c, 1.18), shade(c, 0.8), shade(c, 0.82), shade(c, 1.4)])];
  return new Set([...tones, ...tones.flatMap((c) => [shade(c, 1.1), shade(c, 0.88), shade(c, 0.5)])]);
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

/** w 전체 가로, hw·hh 머리, tw 팔 포함 몸통 가로, bh 몸통 세로, lh 다리, inset 다리가 몸통에서 안쪽으로 들어간 칸, gap 다리 사이 */
interface Spec { w: number; hw: number; hh: number; tw: number; bh: number; lh: number; inset: number; gap: number; top: number }
const SPEC: Record<Stage, Spec> = {
  baby: { w: 14, hw: 12, hh: 10, tw: 8, bh: 4, lh: 2, inset: 1, gap: 0, top: 1 },
  toddler: { w: 16, hw: 12, hh: 11, tw: 10, bh: 5, lh: 3, inset: 1, gap: 2, top: 1 },
  child: { w: 18, hw: 14, hh: 12, tw: 12, bh: 7, lh: 6, inset: 2, gap: 2, top: 1 },
  teen: { w: 20, hw: 14, hh: 12, tw: 14, bh: 9, lh: 9, inset: 2, gap: 2, top: 1 },
  young: { w: 20, hw: 14, hh: 12, tw: 14, bh: 8, lh: 9, inset: 2, gap: 2, top: 1 },
  middle: { w: 20, hw: 14, hh: 12, tw: 16, bh: 9, lh: 8, inset: 2, gap: 2, top: 1 },
  elder: { w: 22, hw: 14, hh: 12, tw: 14, bh: 9, lh: 7, inset: 2, gap: 2, top: 2 },
};

export function avatarSize(stage: Stage): { w: number; h: number } {
  const S = SPEC[stage];
  return { w: S.w, h: S.top + S.hh - 1 + S.bh + S.lh };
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

/** 머리 모양 후보(고르기용). 모서리 둥글기·앞머리 모양만 다르다 */
export type HeadVariant = "A" | "B" | "C" | "D";
export const HEAD_VARIANTS: Record<HeadVariant, { cut: number; bangs: number; flat: boolean }> = {
  A: { cut: 0.14, bangs: 0.48, flat: false },
  B: { cut: 0.26, bangs: 0.48, flat: false },
  C: { cut: 0.2, bangs: 0.4, flat: true },
  D: { cut: 0.2, bangs: 0.36, flat: false },
};
let headVariant: HeadVariant = "A";
export function withHeadVariant<T>(v: HeadVariant, fn: () => T): T {
  const old = headVariant;
  headVariant = v;
  try { return fn(); } finally { headVariant = old; }
}

interface Head { x0: number; y0: number; hw: number; hh: number }

function inEll(x: number, y: number, cx: number, cy: number, rx: number, ry: number): boolean {
  // 타원보다 네모에 가까운 둥근 사각형(1단계 견본의 머리 모양): 위·옆이 곧고 모서리만 둥글다
  const dx = Math.abs(x + 0.5 - cx) / rx, dy = Math.abs(y + 0.5 - cy) / ry;
  return dx ** 3 + dy ** 3 <= 1;
}

/** 둥근 머리: 살색 타원 → 머리카락(모자) → 눈·볼·입. 몸 그림(hw 12~14)과 얼굴 카드(hw 16~20)가 같은 규칙을 비율로 쓴다 */
function paintHead(p: Painter, H: Head, stage: Stage, sex: Sex, L: Look, blink: boolean, outfit: Outfit): void {
  const R = p.rect.bind(p);
  const { x0, y0, hw, hh } = H;
  const cx = x0 + hw / 2, cy = y0 + hh / 2, rx = hw / 2, ry = hh / 2;
  const big = hw >= 16;
  const small = stage === "baby" || stage === "toddler" || stage === "child";
  const girl = sex === "female";
  const sk = L.skin, shd = skinShade(sk);
  const fy = (f: number) => y0 + Math.round(hh * f);

  // 살
  // 머리 모양: 1단계 견본처럼 위·아래 두세 줄만 안으로 들어오고 나머지는 곧은 둥근 사각형(지붕처럼 뾰족해지지 않게)
  const HV = HEAD_VARIANTS[headVariant];
  const cut = Math.max(1, Math.round(hw * HV.cut));
  const inHead = (x: number, y: number): boolean => {
    const r = y - y0;
    if (r < 0 || r >= hh) return false;
    const inset = Math.max(r < cut ? cut - r : 0, hh - 1 - r < cut - 1 ? cut - 1 - (hh - 1 - r) : 0);
    return x >= x0 + inset && x < x0 + hw - inset;
  };
  for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) if (inHead(x, y)) R(x, y, 1, 1, sk);

  // 머리카락
  const sw = Math.max(1, Math.round(hw / 9));
  const he = inHead;
  const side = (x: number) => x < x0 + sw || x >= x0 + hw - sw;
  const ax = (x: number) => Math.abs(x + 0.5 - cx) / rx; // 0 가운데 ~ 1 옆끝
  const taper = (x: number, y: number, f: number) => HV.flat ? (y < fy(f) && (ax(x) > 0.55 || y < fy(f * 0.7))) : y < fy(f * 0.62) || (y < fy(f * 0.8) && ax(x) > 0.5) || (y < fy(f) && ax(x) > 0.78); // 앞머리가 옆으로 갈수록 길어진다
  const hairAt = (x: number, y: number): boolean => {
    if (stage === "baby") return (he(x, y) && y < y0 + 2 && Math.abs(x + 0.5 - cx) < rx * 0.55) || (y === y0 - 1 && (x === Math.floor(cx) - 1 || x === Math.floor(cx)));
    if (stage === "elder") {
      if (!girl) return he(x, y) && (y < fy(0.16) || (side(x) && y >= fy(0.2) && y < fy(0.5)));
      return (he(x, y) && (y < fy(0.36) || (side(x) && y < fy(0.62)))) || (y >= y0 - 2 && y < y0 && Math.abs(x + 0.5 - cx) < 2);
    }
    if (!girl) {
      if (L.style === 2) return he(x, y) && y < fy(0.24);
      if (he(x, y) && (taper(x, y, HV.bangs) || (side(x) && y < fy(0.58)))) return true;
      return L.style === 1 && he(x, y) && y < fy(0.44) && x < cx + 1;
    }
    if (he(x, y) && (taper(x, y, HV.bangs + 0.02) || (side(x) && y < fy(0.7)))) return true;
    const longY = y >= fy(0.3) && y < y0 + hh + (L.style === 1 ? Math.round(hh * 0.1) : Math.round(hh * 0.4));
    if (longY && ((x >= x0 && x < x0 + sw) || (x >= x0 + hw - sw && x < x0 + hw))) return true;
    return L.style === 2 && y >= fy(0.3) && y < y0 + hh + Math.round(hh * 0.1) && x >= x0 + hw - 1 && x <= x0 + hw;
  };
  const hlo = shade(L.hair, 1.4);
  for (let y = y0 - 3; y < y0 + hh + Math.round(hh * 0.5); y++)
    for (let x = x0 - 3; x <= x0 + hw + 3; x++) {
      if (!hairAt(x, y)) continue;
      const hl = y <= y0 + 1 && x >= cx - rx * 0.65 && x < cx - rx * 0.1 && stage !== "baby";
      R(x, y, 1, 1, hl ? hlo : L.hair);
    }
   // 앞머리 아래 그늘
  if (stage === "baby" && girl) R(x0 + hw - 4, y0, 3, 2, A.pink);
  if (stage === "toddler" && girl && outfit === "hanbok") R(x0 + 1, y0, 2, 2, A.red);
  if (stage === "middle" && L.extra) { R(x0, fy(0.3), 1, 2, A.midGray); R(x0 + hw - 1, fy(0.3), 1, 2, A.midGray); }

  // 눈·볼·입
  const ew = big ? (small ? 3 : 2) : small ? 2 : 1;
  const eh = big ? (small ? 4 : 3) : 2;
  const ey = y0 + Math.round(hh * (small ? 0.5 : 0.58));
  const off = Math.round(hw * 0.28);
  const ex1 = x0 + off, ex2 = x0 + hw - ew - off;
  if (blink) { R(ex1, ey + eh - 1, ew, 1, A.eye); R(ex2, ey + eh - 1, ew, 1, A.eye); }
  else {
    R(ex1, ey, ew, eh, A.eye); R(ex2, ey, ew, eh, A.eye);
    if (ew >= 2) { R(ex1, ey, 1, 1, A.white); R(ex2, ey, 1, 1, A.white); }
  }
  if (big && !small) { R(ex1 - 1, ey - 2, ew + 2, 1, L.hair); R(ex2 - 1, ey - 2, ew + 2, 1, L.hair); } // 눈썹
  if (small || girl || stage === "young") { const bw = big ? 3 : 2; R(ex1 - 1, ey + eh, bw, 1, A.blush); R(ex2 + ew - bw + 1, ey + eh, bw, 1, A.blush); }
  const mw = big ? 4 : 2;
  const my = y0 + hh - (big ? 3 : 2);
  R(Math.floor(cx - mw / 2), my, mw, 1, A.mouth);
  if (big) R(Math.floor(cx) - 1, ey + eh, 2, 2, shd); // 코
  if (stage === "elder") { R(ex1 - 1, ey + eh, 1, 1, shd); R(ex2 + ew, ey + eh, 1, 1, shd); if (big) { R(ex1 - 1, ey + eh + 1, ew + 2, 1, shd); R(ex2 - 1, ey + eh + 1, ew + 2, 1, shd); } }
  if (stage === "middle") R(ex1 - 1, ey + eh, 1, 1, shd);
  if ((stage === "elder" || stage === "middle") && L.extra) { // 안경
    for (const ex of [ex1, ex2]) { R(ex - 1, ey - 1, ew + 2, 1, A.glasses); R(ex - 1, ey + eh, ew + 2, 1, A.glasses); R(ex - 1, ey, 1, eh, A.glasses); R(ex + ew, ey, 1, eh, A.glasses); }
    R(ex1 + ew + 1, ey, Math.max(0, ex2 - ex1 - ew - 2), 1, A.glasses);
  }
  if (!girl && stage === "middle" && L.extra && big) R(Math.floor(cx) - 3, my - 1, 6, 1, L.hair); // 콧수염

  // 머리 위 모자
  if (outfit === "military") {
    for (let y = y0 - 3; y < fy(0.4); y++) for (let x = x0 - 2; x <= x0 + hw + 1; x++) if (he(x, y)) R(x, y, 1, 1, A.olive);
    R(x0 + Math.round(hw * 0.45), fy(0.4), Math.round(hw * 0.5) + 1, 1, A.oliveDk);
    R(x0 + 2, fy(0.15), 2, 1, A.oliveDk); R(x0 + Math.round(hw * 0.6), fy(0.25), 2, 1, A.oliveDk);
  }
  if (outfit === "hanbok" && stage === "baby") {
    for (let y = y0 - 2; y < fy(0.4); y++) for (let x = x0 - 1; x <= x0 + hw; x++) if (he(x, y)) R(x, y, 1, 1, A.ink);
    R(x0, fy(0.38), hw, 1, A.yellow);
  }
}

/** 둥글게 후처리하지 않은 원본 그림(시험·후처리 입력용) */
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
  const bx = x + ((S.w - S.tw) >> 1);
  const ty = y + S.top + S.hh - 1;
  const ly = ty + S.bh;
  const span = S.tw - 2 * S.inset;
  const lw = (span - S.gap) >> 1;
  const aw = S.tw >= 12 ? 2 : 1;
  const cx = bx + (S.tw >> 1);

  // 다리(걷기면 번갈아 짧아진다)
  const lenL = pose === "walk" && step ? S.lh - 1 : S.lh;
  const lenR = pose === "walk" && !step ? S.lh - 1 : S.lh;
  const legCol = C.skirt > 0 ? L.skin : C.bottom;
  const lx = bx + S.inset, rx = lx + lw + S.gap;
  R(lx, ly, lw, lenL, legCol); R(rx, ly, lw, lenR, legCol);
  R(rx + lw - 1, ly, 1, lenR, shade(legCol, 0.82)); // 오른쪽 다리 그늘
  if (S.lh >= 3) {
    if (C.socks) { R(lx, ly + lenL - 3, lw, 2, A.white); R(rx, ly + lenR - 3, lw, 2, A.white); }
    R(lx, ly + lenL - 1, lw, 1, C.shoe); R(rx, ly + lenR - 1, lw, 1, C.shoe);
    R(lx - 1, ly + lenL - 1, 1, 1, C.shoe); R(rx + lw, ly + lenR - 1, 1, 1, C.shoe); // 발끝이 살짝 나옴
  }
  if (C.skirt > 0) R(bx, ly - 1, S.tw, C.skirt + 1, C.skirtColor);

  // 몸통(팔 포함)과 손
  R(bx, ty, S.tw, S.bh, C.top);
  R(bx + 1, ty + 1, 1, Math.max(1, S.bh - 3), shade(C.top, 1.18));
  R(bx + S.tw - 2, ty + 1, 1, Math.max(1, S.bh - 3), shade(C.top, 0.8));
  if (aw === 2) { R(bx + 2, ty + 2, 1, Math.max(1, S.bh - 4), shade(C.top, 0.82)); R(bx + S.tw - 3, ty + 2, 1, Math.max(1, S.bh - 4), shade(C.top, 0.82)); }
  if (outfit === "military") { for (let i = 1; i < S.bh - 1; i += 2) R(bx + 2 + ((i * 3) % Math.max(2, S.tw - 6)), ty + i, 2, 1, A.oliveDk); }
  R(bx, ty + S.bh - 1, aw, 1, L.skin);
  if (pose === "wave") {
    const f = Math.floor(tMs / 300) % 2;
    R(bx + S.tw - aw, ty + S.bh - 1, aw, 1, C.top);
    R(bx + S.tw + f, ty - 3, aw, 4, C.top); R(bx + S.tw + f, ty - 4, aw, 1, L.skin);
  } else R(bx + S.tw - aw, ty + S.bh - 1, aw, 1, L.skin);

  // 역할 의상 장식
  switch (outfit) {
    case "uniform":
      R(cx - 2, ty, 4, 2, A.white); R(cx - 1, ty + 2, 2, girl ? 1 : Math.min(4, S.bh - 3), A.red);
      if (girl) R(cx - 2, ty + 2, 4, 1, A.red);
      break;
    case "suit":
      R(cx - 2, ty, 4, 3, A.white); R(cx - 1, ty + 1, 2, Math.max(2, S.bh - 3), girl ? A.white : A.red);
      break;
    case "work":
      R(cx - 2, ty, 4, 1, A.white); R(cx - 3, ty + 1, 1, Math.min(4, S.bh - 2), A.yellow); R(cx - 4, ty + 1 + Math.min(4, S.bh - 2), 3, 2, A.white);
      break;
    case "apron":
      R(bx + 3, ty + 1, S.tw - 6, S.bh - 1, A.white);
      R(bx + 4, ty + 2, 2, 1, A.red); R(bx + S.tw - 6, ty + 3, 2, 2, A.red);
      break;
    case "hanbok":
      R(cx - 2, ty, 4, 2, A.white);
      if (!girl) { R(bx + 2, ty + 2, 1, S.bh - 3, A.hanbokBlue); R(bx + S.tw - 3, ty + 2, 1, S.bh - 3, A.hanbokBlue); }
      else { R(cx - 1, ty + 2, 2, 3, A.red); R(bx, ty + S.bh - 1, S.tw, 1, A.white); }
      break;
    default:
  }

  // 머리
  const hy = y + S.top + bob;
  paintHead(p, { x0: x + ((S.w - S.hw) >> 1), y0: hy, hw: S.hw, hh: S.hh }, stage, sex, L, blink, outfit);

  // 노년의 지팡이
  if (stage === "elder") {
    const cxx = bx + S.tw + 1;
    R(cxx, ty + S.bh - 3, 1, S.lh + 3, A.cane);
    R(cxx - 1, ty + S.bh - 3, 2, 1, A.cane);
  }
}

/** 둥근 도트 전신: 원본을 그린 뒤 모서리 깎기·명암·테두리를 입힌다 */
export function drawAvatar(
  p: Painter, x: number, y: number, stage: Stage, sex: Sex, seed: number, outfit: Outfit = defaultOutfit(stage), tMs = 0, pose: Pose = "stand",
) {
  const S = SPEC[stage];
  stylizeInto(p, x, y, avatarSize(stage).w, avatarSize(stage).h, (q) => drawAvatarRaw(q, 0, 0, stage, sex, seed, outfit, tMs, pose));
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
  // 머리·머리카락·눈코입(몸 그림과 같은 규칙, 얼굴 크기로)
  paintHead(p, { x0: hx, y0: hy, hw: F.hw, hh: F.hh }, stage, sex, L, blink, outfit);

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
      R(cx - 4, shoulderTop + 2, 3, 1, A.oliveDk); R(cx + 2, shoulderTop + 4, 3, 1, A.oliveDk);
      break;
    default:
  }
}
