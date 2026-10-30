// 랜딩의 "골목의 하루": 시각 t(ms)만 받아 그리는 움직이는 도트 장면. 같은 t면 같은 그림.
// 한 가게는 28초마다 셔터가 내려오고 불이 꺼지고 공사를 거쳐 새 가게가 연다. 9번 중 8번만 닫는다(실제 폐업:개업 = 1250:1407 ≈ 8:9).
import { drawText, textWidth } from "./font";
import { DAY, HAIR, NIGHT, SHIRT, SKIN, type Palette } from "./palette";
import { softGlow, type Painter } from "./painter";

export const ALLEY_W = 160;
export const ALLEY_H = 90;
export const CYCLE_MS = 28_000;
const SIGNS = ["CAFE", "COOK", "STORE", "AI"];
const BX = [6, 44, 82, 120];

export type ShopState = "open" | "half" | "closed" | "dark" | "works" | "grand";

/** 이번 순환에서 바뀌는 가게와 그 상태 */
export function shopPhase(tMs: number): { cycle: number; idx: number; state: ShopState; closes: boolean } {
  const cycle = Math.floor(tMs / CYCLE_MS);
  const s = (tMs % CYCLE_MS) / 1000;
  const closes = cycle % 9 !== 8;
  let state: ShopState = "open";
  if (closes) {
    if (s >= 10 && s < 12) state = "half";
    else if (s >= 12 && s < 15) state = "closed";
    else if (s >= 15 && s < 18) state = "dark";
    else if (s >= 18 && s < 22) state = "works";
    else if (s >= 22 && s < 25) state = "grand";
  } else if (s >= 22 && s < 25) state = "grand";
  return { cycle, idx: cycle % 4, state, closes };
}

function person(p: Painter, x: number, y: number, k: number, frame: number) {
  p.rect(x, y, 3, 2, SKIN[k % SKIN.length]);
  p.rect(x, y, 3, 1, HAIR[k % HAIR.length]);
  p.rect(x, y + 2, 3, 4, SHIRT[k % SHIRT.length]);
  p.rect(x, y + 6, 1, 2, "#1A1F26");
  p.rect(x + 2, y + 6, 1, 2, "#1A1F26");
  if (frame) p.rect(x + 1, y + 7, 1, 1, "#1A1F26");
}

function building(p: Painter, P: Palette, night: boolean, i: number, state: ShopState, tMs: number) {
  const x = BX[i];
  p.rect(x, 24, 34, 4, P.roof);
  p.rect(x, 24, 34, 1, P.roofHi);
  p.rect(x, 28, 34, 38, P.wall);
  p.rect(x, 28, 2, 38, P.wallShade);
  const lit = state === "open" || state === "half" || state === "grand";
  const flicker = i === 1 && Math.floor(tMs / 700) % 11 === 0; // 한 간판만 가끔 깜박(초당 3번 이하)
  const signOn = lit && state !== "half" && !flicker;
  // 간판
  p.rect(x + 3, 30, 28, 8, state === "works" ? P.wood : signOn || state === "half" ? P.sign : P.signOff);
  if (state !== "works") {
    const t = SIGNS[i];
    drawText(p, t, x + 3 + Math.floor((28 - textWidth(t)) / 2), 31, signOn || state === "half" ? P.signInk : P.floorLine);
  }
  // 차양
  for (let k = 0; k < 34; k += 3) p.rect(x + k, 38, Math.min(3, 34 - k), 3, (k / 3) % 2 === 0 ? P.awA : P.awB);
  // 창과 문
  p.rect(x + 3, 43, 16, 12, P.navy);
  p.rect(x + 4, 44, 14, 10, P.glass);
  p.rect(x + 5, 45, 4, 3, P.glassHi);
  p.rect(x + 22, 46, 9, 20, P.navy);
  p.rect(x + 23, 47, 7, 19, P.glass);
  if (night && lit) {
    softGlow(p, x + 3, 43, 16, 12, 0.35);
    softGlow(p, x + 22, 46, 9, 20, 0.25);
    if (signOn) softGlow(p, x + 3, 30, 28, 8, 0.3);
  }
  // 셔터(내려오는 중/닫힘)
  const down = state === "half" ? 53 : state === "closed" || state === "dark" ? 66 : 0;
  if (down) {
    p.rect(x + 3, 43, 28, down - 43, P.roofHi);
    for (let y = 44; y < down; y += 3) p.rect(x + 3, y, 28, 1, P.roof);
  }
  if (state === "works") {
    p.rect(x + 1, 40, 1, 26, P.wood);
    p.rect(x + 32, 40, 1, 26, P.wood);
    for (let y = 44; y < 66; y += 7) p.rect(x + 1, y, 32, 1, P.wood);
    p.rect(x + 12, 60, 8, 6, "#C97B3A"); // 공사 콘
  }
  if (state === "grand") {
    const c = [P.awA, P.sign, P.leaf];
    for (let k = 0; k < 3; k++) p.rect(x + 6 + k * 9, 40 + ((Math.floor(tMs / 400) + k) % 2), 3, 4, c[k]);
  }
}

export function drawAlley(p: Painter, tMs: number, night: boolean): void {
  const P = night ? NIGHT : DAY;
  p.rect(0, 0, ALLEY_W, 24, P.sky1);
  p.rect(0, 24, ALLEY_W, 42, P.sky2);
  if (night) {
    for (let i = 0; i < 9; i++) if ((Math.floor(tMs / 900) + i) % 3 !== 0) p.rect((i * 37 + 11) % 150, (i * 13 + 3) % 18, 1, 1, "#F7F7F4");
    p.rect(138, 5, 7, 7, "#F7F7F4");
    p.rect(141, 4, 6, 7, P.sky1);
  } else {
    for (let i = 0; i < 3; i++) {
      const x = Math.floor(((tMs * 0.004 + i * 60) % (ALLEY_W + 40)) - 20);
      const y = 4 + i * 6;
      p.rect(x, y, 16, 3, "#F7F7F4");
      p.rect(x + 3, y - 2, 9, 3, "#F7F7F4");
    }
  }
  const ph = shopPhase(tMs);
  for (let i = 0; i < 4; i++) building(p, P, night, i, i === ph.idx ? ph.state : "open", tMs);
  // 보도와 도로
  p.rect(0, 66, ALLEY_W, 8, P.walk);
  p.rect(0, 73, ALLEY_W, 1, P.walkLine);
  p.rect(0, 74, ALLEY_W, 16, P.road);
  const dash = Math.floor(tMs * 0.02) % 16;
  for (let x = -16; x < ALLEY_W; x += 16) p.rect(x + dash, 82, 8, 1, P.roadLine);
  // 가로등
  for (const lx of [1, 157]) {
    p.rect(lx, 50, 2, 24, P.chalk);
    p.rect(lx - 1, 49, 4, 2, P.chalk);
    if (night) softGlow(p, lx - 5, 44, 12, 14, 0.35);
  }
  // 걷는 사람들
  const frame = Math.floor(tMs / 260) % 2;
  for (let w = 0; w < 5; w++) {
    const dir = w % 2 === 0 ? 1 : -1;
    const v = 0.006 + w * 0.0015;
    const span = ALLEY_W + 12;
    const raw = (tMs * v * dir + w * 41) % span;
    const x = Math.floor(((raw + span) % span) - 6);
    person(p, x, 63 + (w % 2), w, frame);
  }
  // 배달 오토바이
  const mx = Math.floor((tMs * 0.05) % (ALLEY_W + 30)) - 15;
  p.rect(mx, 80, 10, 2, P.awA);
  p.rect(mx + 2, 77, 4, 3, SHIRT[1]);
  p.rect(mx + 3, 74, 2, 3, SKIN[0]);
  p.rect(mx + 1, 82, 3, 3, P.ink);
  p.rect(mx + 7, 82, 3, 3, P.ink);
  if (night) softGlow(p, mx + 10, 79, 6, 3, 0.5);
}
