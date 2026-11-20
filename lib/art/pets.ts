// 반려동물 도트 그림. 장면(1배)과 결말 방(2배)이 함께 쓴다. 움직임은 시각(tMs)만으로 정해지고 난수는 쓰지 않는다.
// 종마다 털색(깃색, 몸색) 3가지가 있고, 어느 색이 될지는 인생 씨앗값에서 정한다(petVariant).
import type { Painter } from "./painter";

export type PetKindArt = "dog" | "cat" | "bird" | "rabbit" | "fish";
export const PET_VARIANTS = 3;

/** 인생 씨앗값으로 털색 번호(0~2)를 정한다. 같은 인생이면 늘 같은 색 */
export function petVariant(seed: number): number {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) % PET_VARIANTS;
}

type Pal = Record<string, string>;
const EYE = "#2A2030", WHITE = "#FFFFFF", PINK = "#F4A6B4", NOSE = "#D9708A", SHADOW = "#6F6A5E";

const CAT: Pal[] = [
  { B: "#F2A65A", O: "#7A4A1C", P: "#D98F45", L: "#FBE3C4" }, // 치즈
  { B: "#9A9488", O: "#4A463F", P: "#7E786D", L: "#D8D3C6" }, // 고등어
  { B: "#3A3640", O: "#1A1820", P: "#2A2630", L: "#F2EEE8" }, // 턱시도
];
const DOG: Pal[] = [
  { O: "#6B4421", B: "#D9A066", D: "#A8703A", L: "#F6E3C4", P: "#C08850" }, // 황구
  { O: "#8C8478", B: "#F5F1EA", D: "#E0D8CC", L: "#FFFFFF", P: "#E8E1D6" }, // 흰둥이
  { O: "#2E1A0E", B: "#6B4423", D: "#4A2D17", L: "#A67C52", P: "#5A3A1E" }, // 초코
];
const RABBIT: Pal[] = [
  { O: "#8A7F78", B: "#F5F0EA", P: "#E3D9CF", L: "#FFFFFF" }, // 흰토끼
  { O: "#5A5A62", B: "#A9A9B2", P: "#8E8E98", L: "#D9D9DF" }, // 회색
  { O: "#5A3A22", B: "#B98A5E", P: "#9C6F46", L: "#E3C9A6" }, // 갈색
];
const BIRD: Pal[] = [
  { O: "#2E6B3A", G: "#4FAE5F", Y: "#F2D45C", Z: "#F7E27E" }, // 초록
  { O: "#2A5C8A", G: "#5AA7E0", Y: "#DDEFFB", Z: "#F2F9FE" }, // 하늘
  { O: "#9A7A10", G: "#F2D45C", Y: "#FFF1B0", Z: "#FFF8D2" }, // 노랑
];
const FISH: Pal[] = [
  { M: "#F28C28", D: "#A8581A", L: "#F7B15C" }, // 금붕어
  { M: "#3F7FD8", D: "#24488A", L: "#8DB8F0" }, // 파랑
  { M: "#D9433A", D: "#8A2420", L: "#F08A82" }, // 빨강
];
const BIRD_FIXED = { B: "#F2B705", c: "#F28C28", o: "#F28C28", E: EYE, W: WHITE, perch: "#7A5A3C" };
const TANK = { water: "#9FD4E8", top: "#D8EEF9", sand: "#E8D49A", glass: "#5A7C8C", plant: "#3F9A5A", plantLt: "#4FB06A", bubble: "#EAF7FF" };

const CAT_G = [".O........O.", "OpO......OpO", "OBBOOOOOOBBO", "OBBBBBBBBBBO", "OBWEBBBBWEBO", "OBEEBBBBEEBO", "OkBBBnnBBBkO", ".OBBBBBBBBO.", "..OOBBBBOO..", "..OBBLLBBO..", "..OBBLLBBO..", "..OPPOOPPO.."];
const DOG_G = ["...OOOOOOOO...", "..OBBBBBBBBO..", ".ODBBBBBBBBDO.", ".ODBWEBBWEBDO.", ".ODBEEBBEEBDO.", ".ODkBLLLLBkDO.", "..OBLLnnLLBO..", "...OBLLLLBO...", "..OOBBBBBBOO..", "..OBBBLLBBBO..", "..OBBBLLBBBO..", "..OPPOOOOPPO.."];
const RAB_G = ["..OO..OO..", ".OpO..OpO.", ".OpO..OpO.", ".OpO..OpO.", ".OBBBBBBO.", "OBBBBBBBBO", "OBWEBBWEBO", "OBEEBBEEBO", "OkBBnnBBkO", ".OBBBBBBO.", ".OBBBBBBO.", ".OBBLLBBO.", ".OBBLLBBO.", ".OPPOOPPO."];
const BIRD_G = ["...OOOO...", "..OGGGGO..", ".OGGGGGGO.", ".OGWEGWEO.", ".OGEEGEEO.", ".OcGBBGcO.", "..OGGGGO..", ".OGGYYGGO.", "OGGYYYYGGO", "OGGYYYYGGO", ".OGGYYGGO.", "..OGGGGO..", "..oo..oo.."];

/** 종마다 그림 상자 크기(칸). 상자 아래 한 줄은 바닥 그림자 */
export const PET_BOX: Record<PetKindArt, { w: number; h: number }> = {
  cat: { w: 16, h: 14 }, dog: { w: 19, h: 15 }, rabbit: { w: 14, h: 17 }, bird: { w: 14, h: 15 }, fish: { w: 22, h: 15 },
};

/** 한 주기(period) 끝쪽 len 동안만 켜진다. t=0에서는 모든 동작이 꺼져 있어 정지 그림이 평온하다 */
const on = (t: number, period: number, len: number) => t % period >= period - len;

/** 장면에서 쓰는 모든 색(색 제한 시험용) */
export function petColors(): string[] {
  const out = new Set<string>([EYE, WHITE, PINK, NOSE, SHADOW, "#F07A8C", "#2A2030", ...Object.values(BIRD_FIXED), ...Object.values(TANK)]);
  for (const list of [CAT, DOG, RABBIT, BIRD, FISH]) for (const pal of list) for (const c of Object.values(pal)) out.add(c.toUpperCase());
  return [...out].map((c) => c.toUpperCase());
}

/**
 * 반려동물을 그린다. (x, y)는 그림 상자의 왼쪽 아래, scale은 한 칸의 픽셀 수(장면 1, 결말 방 2).
 * variant는 petVariant(seed). tMs를 바꾸면 꼬리, 눈, 코, 몸이 움직인다.
 */
export function drawPet(p: Painter, kind: PetKindArt, x: number, y: number, tMs: number, variant: number, scale = 1): void {
  const s = scale, X = x, Y = y - PET_BOX[kind].h * s, t = tMs, v = ((variant % PET_VARIANTS) + PET_VARIANTS) % PET_VARIANTS;
  const d = (cx: number, cy: number, col: string) => p.rect(X + cx * s, Y + cy * s, s, s, col);
  const fill = (cx: number, cy: number, w: number, h: number, col: string) => p.rect(X + cx * s, Y + cy * s, w * s, h * s, col);
  const grid = (g: string[], pal: Pal, ox: number, oy: number, fn?: (ch: string, i: number, j: number) => string | null) => {
    for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) {
      const ch = g[j][i];
      if (ch === ".") continue;
      const col = fn ? fn(ch, i, j) : pal[ch];
      if (col) d(ox + i, oy + j, col);
    }
  };
  const ground = (x0: number, n: number, row: number) => fill(x0, row, n, 1, SHADOW);

  if (kind === "cat") {
    const co = CAT[v], pal: Pal = { ...co, p: PINK, E: EYE, W: WHITE, k: PINK, n: NOSE };
    const blink = on(t, 4000, 150);
    ground(2, 12, 13);
    grid(CAT_G, pal, 1, 1, (ch) => (blink && (ch === "E" || ch === "W") ? co.B : pal[ch]));
    const off = [0, 1, 2, 1][Math.floor(t / 200) % 4], tx = 12 + off, tx2 = tx + (off > 1 ? 1 : 0);
    d(tx, 9, co.O); d(tx, 10, co.B); d(tx2, 11, co.B); d(tx2, 12, co.O);
  } else if (kind === "dog") {
    const co = DOG[v], pal: Pal = { ...co, E: EYE, W: WHITE, k: PINK, n: EYE };
    const hop = on(t, 5000, 200) ? 1 : 0, oy = 2 - hop, blink = on(t, 3300, 150);
    ground(3, 12, 14);
    grid(DOG_G, pal, 2, oy, (ch) => (blink && (ch === "E" || ch === "W") ? co.B : pal[ch]));
    if (on(t, 4200, 1400)) { d(8, oy + 7, "#F07A8C"); d(9, oy + 7, "#F07A8C"); if (Math.floor(t / 200) % 2) d(8, oy + 8, "#F07A8C"); }
    if (Math.floor(t / 100) % 2 === 0) { d(15, oy + 10, co.B); d(16, oy + 9, co.B); d(16, oy + 8, co.B); d(17, oy + 8, co.O); }
    else { d(15, oy + 10, co.B); d(16, oy + 10, co.B); d(17, oy + 9, co.B); d(17, oy + 8, co.B); d(18, oy + 8, co.O); }
  } else if (kind === "rabbit") {
    const co = RABBIT[v], pal: Pal = { ...co, p: PINK, E: EYE, W: WHITE, k: PINK, n: NOSE };
    const hop = on(t, 3000, 300) ? 2 : 0, oy = 2 - hop, fold = on(t, 5200, 700), blink = on(t, 4400, 150), twitch = Math.floor(t / 200) % 2;
    ground(3, 9, 16);
    for (let j = 0; j < RAB_G.length; j++) for (let i = 0; i < RAB_G[j].length; i++) {
      const ch = RAB_G[j][i];
      if (ch === ".") continue;
      let col = pal[ch], cx = 2 + i, cy = oy + j;
      if (fold && j < 4 && i < 5) { cx -= 1; cy += 1; }
      if (blink && (ch === "E" || ch === "W")) col = co.B;
      if (ch === "n" && twitch) col = PINK;
      d(cx, cy, col);
    }
    d(12, oy + 12, co.O); d(13, oy + 12, co.O); d(12, oy + 13, co.L); d(13, oy + 13, co.O);
  } else if (kind === "bird") {
    const co = BIRD[v], pal: Pal = { ...BIRD_FIXED, ...co };
    const tilt = on(t, 4000, 700) ? 1 : 0, puff = on(t, 6000, 900), blink = on(t, 3600, 150), br = Math.floor(t / 700) % 2;
    fill(0, 14, 14, 1, BIRD_FIXED.perch);
    for (let j = 0; j < BIRD_G.length; j++) for (let i = 0; i < BIRD_G[j].length; i++) {
      const ch = BIRD_G[j][i];
      if (ch === ".") continue;
      let col = pal[ch];
      const cx = 2 + i + (j < 7 ? tilt : 0), cy = 1 + j;
      if (blink && (ch === "E" || ch === "W")) col = co.G;
      if (ch === "Y" && br) col = co.Z;
      d(cx, cy, col);
    }
    if (puff) { d(1, 9, co.G); d(12, 9, co.G); d(1, 10, co.O); d(12, 10, co.O); }
  } else {
    const co = FISH[v];
    fill(2, 2, 18, 11, TANK.water); fill(2, 2, 18, 1, TANK.top); fill(2, 11, 18, 2, TANK.sand);
    fill(1, 1, 1, 13, TANK.glass); fill(20, 1, 1, 13, TANK.glass); fill(1, 13, 20, 1, TANK.glass);
    const sw = Math.floor(t / 500) % 2;
    d(4, 10, TANK.plant); d(4 + sw, 9, TANK.plant); d(4, 8, TANK.plant); d(4 + sw, 7, TANK.plantLt);
    const ph = (t / 4500) % 2, tri = ph < 1 ? ph : 2 - ph, dir = ph < 1 ? 1 : -1;
    const fx = 4 + Math.round(tri * 8), fy = 5 + Math.round(Math.sin(t / 600)), wag = Math.floor(t / 200) % 2;
    const f = (dx: number, dy: number, col: string) => d(dir > 0 ? fx + 7 - dx : fx + dx, fy + dy, col); // dx 0이 머리, 6이 꼬리 끝
    for (const k of [1, 2, 3]) { f(k, 0, co.D); f(k, 3, co.D); }
    for (const k of [0, 1, 2, 3, 4]) { f(k, 1, co.M); f(k, 2, co.M); }
    f(0, 1, co.D); f(0, 2, co.D); f(1, 1, EYE); f(3, 2, co.L); f(5, 1, co.M); f(2, -1, co.L);
    f(5, wag, co.M); f(6, wag - 1, co.M); f(5, 3 - wag, co.M); f(6, 4 - wag, co.M); f(6, 1, co.M); f(6, 2, co.M);
    for (const k of [0, 1]) { const by = 11 - ((t / 350 + k * 4.5) % 9); if (by > 2) d(16 - k * 8, Math.floor(by), TANK.bubble); }
  }
}
