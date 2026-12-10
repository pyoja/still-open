// 나이별 꼬마 모양 사람(2026-12-10, 사장님 결정: 2.3등신 꼬마 모양을 게임 전체로).
// 한 사람 8색만 쓴다: o 테두리·눈·입 / s·d 살색 밝음·어두움 / c 볼(또는 포인트) / h 머리 / t·T 윗옷 밝음·어두움 / p 아래옷.
// 빛은 왼쪽 위. 모양을 칠한 뒤 빈 칸 중 칠한 칸과 닿는 칸에 테두리 o를 자동으로 두른다(팔다리가 몸에서 떨어져 보이는 것도 이 때문).
// 나이 차이는 머리 크기 대비 몸 크기, 머리카락, 볼과 주름 점, 안경, 지팡이로 낸다.
import { dim } from "./painter";
import { HAIR, SHIRT, SKIN } from "./palette";

export type Stage = "baby" | "toddler" | "child" | "teen" | "young" | "middle" | "elder";
export type Sex = "male" | "female";
export type Outfit = "casual" | "uniform" | "military" | "suit" | "work" | "apron" | "hanbok";
export type Pose = "stand" | "walk" | "wave";

export const CHIBI_OUTLINE_COLOR = "#4A2E2A";
export const CHIBI_CHEEK_COLOR = "#EE8E7C";
const GRAY_HAIR = "#E6E8EC";
const PANTS = ["#24406B", "#2B3140", "#8A7B55"];

const NAVY = "#24406B", CHARCOAL = "#2B3140", OLIVE = "#5B6B3A", OLIVE_PANTS = "#4A5530", LIGHT_BLUE = "#6FA8D6", KHAKI = "#8A7B55";
const CREAM = "#F2EBDD", RED = "#C2362B", PINK = "#E8A0B0", HANBOK_BLUE = "#3E7CB1", YELLOW = "#F2B630", PLAID = "#8C939E";

export interface Look { skin: string; hair: string; top: string; pants: string; style: number; extra: number }
function pick(seed: number, div: number, n: number): number { return Math.floor(Math.abs(seed) / div) % n; }
export function lookOf(stage: Stage, seed: number): Look {
  return {
    skin: SKIN[pick(seed, 1, 3)], hair: stage === "elder" ? GRAY_HAIR : HAIR[pick(seed, 3, 3)], top: SHIRT[pick(seed, 9, 6)],
    pants: PANTS[pick(seed, 54, 3)], style: pick(seed, 162, 3), extra: pick(seed, 486, 2),
  };
}

/** 나이대 치수: hw·hh 머리, tw 몸통 폭, bh 몸통 높이, lh 허리 아래 전체 높이, aw 팔 폭, W 가로 */
interface Dim { W: number; hw: number; hh: number; tw: number; bh: number; lh: number; aw: number }
const DIM: Record<Stage, Dim> = {
  baby: { W: 18, hw: 12, hh: 10, tw: 6, bh: 4, lh: 4, aw: 1 },
  toddler: { W: 20, hw: 12, hh: 11, tw: 6, bh: 5, lh: 5, aw: 1 },
  child: { W: 22, hw: 14, hh: 12, tw: 8, bh: 6, lh: 8, aw: 2 },
  teen: { W: 24, hw: 14, hh: 14, tw: 8, bh: 7, lh: 10, aw: 2 },
  young: { W: 24, hw: 14, hh: 14, tw: 8, bh: 7, lh: 11, aw: 2 },
  middle: { W: 24, hw: 14, hh: 14, tw: 10, bh: 8, lh: 10, aw: 2 },
  elder: { W: 26, hw: 14, hh: 14, tw: 8, bh: 7, lh: 9, aw: 2 },
};
export function chibiSize(stage: Stage): { w: number; h: number } {
  const D = DIM[stage];
  return { w: D.W, h: 1 + D.hh + D.bh + D.lh + 1 };
}

type Colors = Record<"o" | "s" | "d" | "c" | "h" | "t" | "T" | "p", string>;

function outfitColors(outfit: Outfit, sex: Sex, L: Look): { t: string; p: string } {
  const girl = sex === "female";
  switch (outfit) {
    case "uniform": return { t: NAVY, p: girl ? PLAID : CHARCOAL };
    case "military": return { t: OLIVE, p: OLIVE_PANTS };
    case "suit": return { t: CHARCOAL, p: CHARCOAL };
    case "work": return { t: LIGHT_BLUE, p: KHAKI };
    case "apron": return { t: CREAM, p: NAVY };
    case "hanbok": return girl ? { t: PINK, p: RED } : { t: YELLOW, p: HANBOK_BLUE };
    default: return { t: L.top, p: L.pants };
  }
}

export function figureColors(stage: Stage, sex: Sex, outfit: Outfit, seed: number): Colors {
  const L = lookOf(stage, seed);
  const oc = outfitColors(outfit, sex, L);
  return {
    o: CHIBI_OUTLINE_COLOR, s: L.skin, d: dim(L.skin, 0.88), c: CHIBI_CHEEK_COLOR, h: L.hair, t: oc.t, T: dim(oc.t, 0.8), p: oc.p,
  };
}

/** 그림이 쓸 수 있는 색의 전부(시험용) */
export function avatarColors(): Set<string> {
  const s = new Set<string>(["#E3EEF6", "#CFE3F2", CHIBI_OUTLINE_COLOR, CHIBI_CHEEK_COLOR, GRAY_HAIR, ...HAIR, ...SKIN, ...SKIN.map((c) => dim(c, 0.88)), ...PANTS]);
  for (const c of [...SHIRT, NAVY, CHARCOAL, OLIVE, OLIVE_PANTS, LIGHT_BLUE, KHAKI, CREAM, RED, PINK, HANBOK_BLUE, YELLOW, PLAID]) { s.add(c.toUpperCase()); s.add(dim(c, 0.8)); }
  return s;
}

type Grid = string[][];
function newGrid(W: number, H: number): Grid { return Array.from({ length: H }, () => Array<string>(W).fill(".")); }
function fill(g: Grid, x0: number, x1: number, y0: number, y1: number, c: string) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y] && x >= 0 && x < g[0].length) g[y][x] = c;
}

interface Opts { blink: boolean; step: number; wave: number }

/** 머리 윤곽의 계단: 위아래 줄을 몇 칸씩 깎아 둥글게 만든다(2026-12-10 사장님 지적: 얼굴이 사각형에 가깝다) */
function headInset(r: number, hw: number, hh: number): number {
  const steps = hw >= 20 ? [6, 4, 2, 1, 1] : hw >= 14 ? [4, 2, 1] : [3, 1];
  return steps[r] ?? steps[hh - 1 - r] ?? 0;
}

/** 머리(살+머리카락+얼굴)를 (x0,y0)에서 hw×hh로 칠한다. 얼굴 카드도 같은 함수를 큰 치수로 쓴다 */
function paintHead(g: Grid, x0: number, y0: number, hw: number, hh: number, stage: Stage, sex: Sex, outfit: Outfit, L: Look, o: Opts) {
  const girl = sex === "female";
  const x1 = x0 + hw - 1, y1 = y0 + hh - 1;
  const ins = (y: number) => headInset(y - y0, hw, hh);
  /** 머리 윤곽 안의 줄만 칠한다. min은 좌우로 더 깎는 칸 수 */
  const round = (ya: number, yb: number, c: string, min = 0) => {
    for (let y = ya; y <= yb; y++) { const i = Math.max(min, ins(y)); fill(g, x0 + i, x1 - i, y, y, c); }
  };
  /** 좌우 대칭: 왼쪽 xa..xb(머리 왼쪽 끝 기준)를 오른쪽에도 */
  const both = (xa: number, xb: number, ya: number, yb: number) => { fill(g, x0 + xa, x0 + xb, ya, yb, "h"); fill(g, x1 - xb, x1 - xa, ya, yb, "h"); };
  round(y0, y1, "s");
  const small = stage === "baby" || stage === "toddler";
  const fr = Math.max(2, Math.round(hh * (L.style === 2 && !girl ? 0.3 : 0.42))); // 머리카락이 꽉 찬 줄 수
  const sideW = Math.max(2, Math.round(hw * 0.21));
  /** 옆머리: 줄마다 윤곽에서 w칸 */
  const side = (ya: number, yb: number, w: number) => { for (let y = ya; y <= yb; y++) { const i = ins(y); both(i, i + w - 1, y, y); } };
  if (stage === "baby") {
    fill(g, x0 + Math.floor(hw / 2) - 2, x0 + Math.floor(hw / 2) + 1, y0, y0 + 1, "h"); // 정수리 몇 가닥
    if (girl) fill(g, x1 - 4, x1 - 2, y0 + 1, y0 + 2, "c"); // 머리핀
  } else if (small) {
    round(y0, y0 + fr - 1, "h"); side(y0 + fr, y0 + fr + 1, sideW - 1); // 점 눈이 옆머리에 묻히지 않게
  } else if (stage === "elder" || (stage === "middle" && !girl && L.extra === 1)) {
    // 노년과 숱 적은 중년 남자: 윗머리가 줄고 옆머리만 남는다
    const topRows = stage === "elder" && !girl ? 2 : Math.max(2, fr - 2);
    round(y0, y0, "h"); round(y0 + 1, y0 + topRows - 1, "h", 1);
    if (!(stage === "elder" && !girl)) side(y0 + topRows, y0 + fr + 1, sideW);
    else side(y0 + 2, y0 + fr, 2);
    if (stage === "elder" && girl) { // 짧은 파마머리: 머리 둘레로 한 칸 더 부푼다
      for (let y = y0 + 1; y <= y0 + fr - 1; y++) { const i = Math.max(0, ins(y) - 1); fill(g, x0 + i, x1 - i, y, y, "h"); }
      both(-1, 1, y0 + 3, y0 + fr); both(0, 1, y0 + 2, y0 + fr + 1);
    }
  } else {
    round(y0, y0 + fr - 1, "h"); side(y0 + fr, y0 + fr + 1, sideW);
    if (L.style === 1 && !girl) fill(g, x0 + Math.floor(hw / 2), x0 + Math.floor(hw / 2), y0 + 2, y0 + fr, "s"); // 가르마
  }
  if (girl && stage !== "baby") {
    const longEnd = L.style === 1 || stage === "toddler" ? y1 - 1 : y1 + 1;
    if (stage === "elder") { /* 짧은 파마 */ }
    else if (L.style === 2 && (stage === "child" || stage === "teen" || stage === "toddler")) { // 양 갈래
      const py = y0 + Math.round(hh * 0.5);
      both(-1, -1, py, py + 3); both(-2, -2, py + 1, py + 2);
      side(y0 + fr, y0 + Math.round(hh * 0.6), sideW);
    } else { // 긴 머리나 단발: 얼굴 윤곽을 따라 둥글게 흘러내린다
      for (let y = y0 + fr; y <= longEnd; y++) {
        const inner = y === y0 + fr ? sideW - 1 : y > y1 ? 1 : Math.max(1, ins(y));
        const outer = stage === "toddler" || y === y0 + fr ? 0 : y === longEnd || y === y0 + fr + 1 ? -1 : -2;
        both(outer, inner, y, y);
      }
    }
  }
  // 모자
  if (outfit === "military") {
    const capEnd = y0 + Math.max(3, fr - 1);
    round(y0, capEnd, "T");
    fill(g, x0 + 3, x1 - 1, capEnd + 1, capEnd + 1, "T"); // 챙
  }
  if (outfit === "hanbok" && stage === "baby") { round(y0, y0 + 3, "t"); fill(g, x0 + 1, x1 - 1, y0 + 4, y0 + 4, "T"); }

  // 눈(한쪽에 점 하나), 입, 볼
  const off = Math.round(hw * 0.28);
  const ey = y0 + Math.round(hh * 0.55);
  const ex1 = x0 + off, ex2 = x1 - off;
  if (o.blink) { fill(g, ex1 - 1, ex1, ey, ey, "o"); fill(g, ex2, ex2 + 1, ey, ey, "o"); } // 감은 눈은 짧은 줄
  else { fill(g, ex1, ex1, ey, ey, "o"); fill(g, ex2, ex2, ey, ey, "o"); }
  const my = y1 - 2;
  const cxm = x0 + Math.floor(hw / 2);
  fill(g, cxm - 1, cxm, my, my, "o");
  const cy = Math.min(my, ey + 1);
  if (stage !== "elder" || girl) { fill(g, ex1 - 2, ex1 - 1, cy, cy, "c"); fill(g, ex2 + 1, ex2 + 2, cy, cy, "c"); }
  // 나이 단서: 주름 점과 안경, 콧수염
  if (stage === "middle" || stage === "elder") {
    fill(g, ex1 - 1, ex1 - 1, cy, cy, "d"); fill(g, ex2 + 1, ex2 + 1, cy, cy, "d");
    if (stage === "elder") { fill(g, ex1 - 1, ex1 - 1, ey - 2, ey - 2, "d"); fill(g, ex2 + 1, ex2 + 1, ey - 2, ey - 2, "d"); fill(g, cxm - 2, cxm - 2, my - 1, my - 1, "d"); fill(g, cxm + 1, cxm + 1, my - 1, my - 1, "d"); }
    if (L.extra === 0) { // 안경: 모서리를 뺀 둥근 테(아래옷 색)
      for (const ex of [ex1, ex2]) { fill(g, ex - 1, ex + 1, ey - 1, ey - 1, "p"); fill(g, ex - 1, ex + 1, ey + 1, ey + 1, "p"); g[ey][ex - 2] = "p"; g[ey][ex + 2] = "p"; }
      fill(g, ex1 + 3, ex2 - 3, ey, ey, "p");
    } else if (!girl && stage === "middle") fill(g, cxm - 2, cxm + 1, my - 1, my - 1, "h"); // 콧수염
  }
}

function build(stage: Stage, sex: Sex, outfit: Outfit, seed: number, pose: Pose, o: Opts): string[] {
  const D = DIM[stage];
  const L = lookOf(stage, seed);
  const girl = sex === "female";
  const W = D.W, H = 1 + D.hh + D.bh + D.lh + 1;
  const g = newGrid(W, H);
  const hx0 = (W - D.hw) >> 1;
  paintHead(g, hx0, 1, D.hw, D.hh, stage, sex, outfit, L, o);

  // 몸통과 팔
  const ty = 1 + D.hh; // 몸통 첫 줄
  const tx0 = (W - D.tw) >> 1, tx1 = tx0 + D.tw - 1;
  const hipH = Math.max(1, Math.round(D.lh * 0.27));
  const shoeH = D.lh >= 6 ? 2 : 1;
  const legTop = ty + D.bh + hipH; // 다리 첫 줄
  const legEnd = ty + D.bh + D.lh - 1 - shoeH; // 다리 마지막 줄(신발 바로 위)
  fill(g, tx0, tx1, ty, ty + D.bh - 1, "t");
  const armR0 = tx1 + 2, armL1 = tx0 - 2; // 팔과 몸통 사이 한 칸은 테두리가 된다
  const handH = D.aw >= 2 ? 2 : 1;
  const armEnd = ty + D.bh - 1 - 0; // 팔 윗옷은 몸통 끝줄까지
  fill(g, armL1 - D.aw + 1, armL1, ty + 1, armEnd, "t");
  fill(g, armL1 - D.aw + 1, armL1, armEnd + 1, armEnd + handH, "s");
  if (pose === "wave") {
    const ax = armR0 + D.aw + o.wave;
    fill(g, armR0, ax + D.aw - 1, ty + 1, ty + 2, "t"); // 옆으로 뻗은 소매
    fill(g, ax, ax + D.aw - 1, ty - 3, ty, "t"); // 위로 올린 팔
    fill(g, ax, ax + D.aw - 1, ty - 3 - handH, ty - 4, "s");
  } else {
    fill(g, armR0, armR0 + D.aw - 1, ty + 1, armEnd, "t");
    fill(g, armR0, armR0 + D.aw - 1, armEnd + 1, armEnd + handH, "s");
  }
  // 허리 아래: 치마는 다리가 살색, 바지는 아래옷 색
  const skirt = girl && ((outfit === "casual" && L.extra === 0 && stage !== "baby") || outfit === "uniform" || outfit === "hanbok" || (outfit === "suit" && L.extra === 1) || (outfit === "work" && L.extra === 0));
  const gap = 2;
  const lw = (D.tw - gap) >> 1;
  const lx0 = tx0, rx0 = tx1 - lw + 1;
  const stepL = pose === "walk" && o.step === 1 ? 1 : 0, stepR = pose === "walk" && o.step === 0 ? 1 : 0;
  fill(g, tx0, tx1, ty + D.bh, ty + D.bh + hipH - 1, "p");
  if (skirt) {
    const sk = Math.max(2, Math.round(D.lh * 0.28));
    fill(g, tx0 - 1, tx1 + 1, ty + D.bh + 1, ty + D.bh + sk, "p");
    fill(g, lx0, lx0 + lw - 1, ty + D.bh + sk + 1, legEnd - stepL, "s"); fill(g, rx0, rx0 + lw - 1, ty + D.bh + sk + 1, legEnd - stepR, "s");
  } else {
    fill(g, lx0, lx0 + lw - 1, legTop, legEnd - stepL, "p"); fill(g, rx0, rx0 + lw - 1, legTop, legEnd - stepR, "p");
  }
  const sy = legEnd + 1;
  fill(g, lx0 - 1, lx0 + lw - 1, sy - stepL, sy + shoeH - 1 - stepL, "o"); fill(g, rx0, rx0 + lw, sy - stepR, sy + shoeH - 1 - stepR, "o");

  // 역할 의상 장식: 쓰는 글자는 그대로 8색 안
  const cx = tx0 + (D.tw >> 1);
  switch (outfit) {
    case "uniform": case "suit":
      fill(g, cx - 1, cx, ty, ty + 1, "s"); // 목 아래 깃
      if (!girl || outfit === "uniform") fill(g, cx - 1, cx, ty + 2, ty + Math.min(4, D.bh - 2), "c"); // 넥타이나 리본
      break;
    case "work": fill(g, cx - 1, cx, ty, ty, "s"); fill(g, tx0 + 1, tx0 + 2, ty + 2, ty + 3, "T"); break;
    case "apron": fill(g, tx0 + 1, tx1 - 1, ty + 1, ty + D.bh - 1, "t"); fill(g, tx0 + 2, tx0 + 3, ty + 2, ty + 3, "c"); fill(g, tx0, tx1, ty, ty, "T"); break;
    case "hanbok": fill(g, cx - 1, cx, ty, ty + D.bh - 2, "T"); fill(g, cx - 2, cx - 2, ty, ty, "s"); if (girl) fill(g, cx, cx + 1, ty + 2, ty + 3, "c"); break;
    case "military": for (let i = 1; i < D.bh - 1; i += 2) fill(g, tx0 + 1 + ((i * 3) % Math.max(2, D.tw - 3)), tx0 + 2 + ((i * 3) % Math.max(2, D.tw - 3)), ty + i, ty + i, "T"); break;
    default:
  }
  // 노년의 지팡이: 손 오른쪽에 짚는다
  if (stage === "elder") {
    const cxx = armR0 + D.aw + 1;
    fill(g, cxx, cxx, armEnd, H - 2, "p"); fill(g, cxx - 1, cxx, armEnd - 1, armEnd - 1, "p");
  }

  // 빛: 오른쪽 끝과 아래쪽 끝 칸은 어두운 쪽으로
  const dark: Record<string, string> = { s: "d", t: "T" };
  const snap = g.map((r) => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = snap[y][x];
    if (c !== "s" && c !== "t") continue;
    const right = x + 1 < W ? snap[y][x + 1] : ".", below = y + 1 < H ? snap[y + 1][x] : ".";
    if (right === "." || (below === "." && y > 1)) g[y][x] = dark[c];
  }
  // 윤곽선
  const out = g.map((r) => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x] !== ".") continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < W && yy >= 0 && yy < H && g[yy][xx] !== ".") { out[y][x] = "o"; break; }
    }
  }
  return out.map((r) => r.join(""));
}

const cache = new Map<string, string[]>();
export function figureGrid(stage: Stage, sex: Sex, outfit: Outfit, seed: number, pose: Pose = "stand", tMs = 0): string[] {
  const blink = Math.floor((tMs + seed * 57) / 130) % 24 === 0;
  const step = Math.floor(tMs / 260) % 2;
  const wave = pose === "wave" ? Math.floor(tMs / 300) % 2 : 0;
  const L = lookOf(stage, seed);
  const key = `${stage}|${sex}|${outfit}|${L.style}|${L.extra}|${pose}|${blink ? 1 : 0}|${pose === "walk" ? step : 0}|${wave}`;
  let v = cache.get(key);
  if (!v) { v = build(stage, sex, outfit, seed, pose, { blink, step, wave }); cache.set(key, v); }
  return v;
}

/** 얼굴 카드(32×32)용 큰 머리와 어깨. 배경은 건드리지 않는다. */
export function faceGrid(stage: Stage, sex: Sex, outfit: Outfit, seed: number, tMs = 0): string[] {
  const blink = Math.floor((tMs + seed * 57) / 130) % 24 === 0;
  const L = lookOf(stage, seed);
  const hw = stage === "baby" || stage === "toddler" || stage === "child" ? 22 : 20, hh = stage === "child" ? 17 : 18;
  const SZ = 32;
  const g = newGrid(SZ, SZ);
  const hx0 = (SZ - hw) >> 1, hy0 = 3;
  const D = DIM[stage];
  // 어깨
  const sy = hy0 + hh;
  fill(g, 4, SZ - 5, sy + 1, SZ - 1, "t");
  fill(g, 6, SZ - 7, sy, sy, "t");
  paintHead(g, hx0, hy0, hw, hh, stage, sex, outfit, L, { blink, step: 0, wave: 0 });
  fill(g, 14, 17, sy - 1, sy, "s");
  void D;
  const cx = 16;
  switch (outfit) {
    case "uniform": case "suit": fill(g, cx - 2, cx + 1, sy + 1, sy + 3, "s"); fill(g, cx - 1, cx, sy + 4, sy + 8, "c"); break;
    case "hanbok": fill(g, cx - 1, cx, sy + 1, SZ - 1, "T"); break;
    case "work": fill(g, cx - 2, cx + 1, sy + 1, sy + 2, "s"); break;
    case "apron": fill(g, 8, SZ - 9, sy + 2, SZ - 1, "t"); fill(g, 10, 12, sy + 5, sy + 7, "c"); break;
    case "military": fill(g, 8, 10, sy + 4, sy + 4, "T"); fill(g, 21, 23, sy + 6, sy + 6, "T"); break;
    default:
  }
  const dark: Record<string, string> = { s: "d", t: "T" };
  const snap = g.map((r) => r.slice());
  for (let y = 0; y < SZ; y++) for (let x = 0; x < SZ; x++) {
    const c = snap[y][x];
    if (c !== "s" && c !== "t") continue;
    const right = x + 1 < SZ ? snap[y][x + 1] : ".", below = y + 1 < SZ ? snap[y + 1][x] : ".";
    if (right === "." || (below === "." && y > 1 && y < sy)) g[y][x] = dark[c];
  }
  const out = g.map((r) => r.slice());
  for (let y = 0; y < SZ; y++) for (let x = 0; x < SZ; x++) {
    if (g[y][x] !== ".") continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < SZ && yy >= 0 && yy < SZ && g[yy][xx] !== ".") { out[y][x] = "o"; break; }
    }
  }
  return out.map((r) => r.join(""));
}
