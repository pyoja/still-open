// 4개 길의 장면. 160×90 점 격자(16:9). 같은 상태(낮밤·손님·셔터·간판)가 길마다 가게 모양만 달리 드러난다.
import { drawText, textWidth } from "./font";
import { dim, softGlow, type Painter } from "./painter";
import { DAY, HAIR, NIGHT, SHIRT, SKIN, type Palette } from "./palette";

export type ArtPath = "cafe" | "chicken" | "online" | "ai" | "bunsik" | "academy";

export interface SceneState {
  night: boolean;
  crowd: 0 | 1 | 2; // 손님(주문) 많고 적음
  shutter: 0 | 1 | 2; // 0 열림 · 1 반쯤(위기) · 2 닫힘(폐업)
  lit: boolean; // 간판·등이 켜져 있나
}

export const SCENE_W = 160;
export const SCENE_H = 90;

/** 폐업 엔딩 장면: 밤, 셔터 닫힘, 간판 꺼짐 */
export const ENDING_STATE: SceneState = { night: true, crowd: 0, shutter: 2, lit: false };

interface ShopLook {
  text: string; // 간판 글자(영문 대문자)
  signBg: string; signBgOff: string; textColor: string; iconColor: string; iconKind: "cup" | "drum" | "bowl" | "book";
  awA: string; awB: string;
  plant: boolean; scooter: boolean;
}

function drawShop(p: Painter, s: SceneState, P: Palette, look: ShopLook) {
  const R = p.rect.bind(p);
  const lit = s.lit;
  R(0, 0, 160, 90, P.sky1); R(0, 36, 160, 30, P.sky2);
  if (s.night) {
    for (const [x, y] of [[8, 6], [30, 12], [52, 4], [88, 9], [120, 5], [148, 14], [142, 30], [12, 30], [70, 26]]) R(x, y, 1, 1, "#FFFFFF");
    const moon = ["01110", "11111", "11111", "11111", "01110"];
    moon.forEach((row, r) => [...row].forEach((c, q) => { if (c === "1") R(124 + q, 6 + r, 1, 1, "#F4EBC8"); }));
    moon.forEach((row, r) => [...row].forEach((c, q) => { if (c === "1") R(126 + q, 5 + r, 1, 1, P.sky1); }));
  }
  R(16, 16, 128, 50, P.wall); R(16, 16, 5, 50, P.wallShade); R(139, 16, 5, 50, P.wallShade);
  for (let by = 20; by < 40; by += 4) for (let bx = 22; bx < 138; bx += 8) R(bx + ((by / 4) % 2 ? 4 : 0), by, 6, 1, P.wallShade);
  R(14, 12, 132, 6, P.roof); R(14, 12, 132, 1, P.roofHi);
  if (s.night && lit) softGlow(p, 40, 13, 80, 23, 0.2);
  // 간판
  R(46, 18, 68, 13, P.signInk); R(47, 19, 66, 11, lit ? look.signBg : look.signBgOff);
  const tx = 47 + Math.floor((66 - textWidth(look.text)) / 2);
  drawText(p, look.text, tx, 21, lit ? look.textColor : s.night ? "#59606C" : "#8B846F");
  const icon = lit ? look.iconColor : s.night ? "#59606C" : "#8B846F";
  for (const cx of [51, 104]) {
    if (look.iconKind === "cup") { R(cx, 22, 5, 4, icon); R(cx + 5, 23, 1, 2, icon); R(cx + 1, 20, 1, 2, icon); R(cx + 3, 20, 1, 2, icon); }
    else if (look.iconKind === "bowl") { R(cx, 24, 7, 3, icon); R(cx + 1, 27, 5, 1, icon); R(cx + 1, 20, 1, 3, icon); R(cx + 4, 20, 1, 3, icon); }
    else if (look.iconKind === "book") { R(cx, 21, 7, 6, icon); R(cx + 3, 21, 1, 6, lit ? look.signBg : "#8B846F"); }
    else { R(cx, 21, 5, 5, lit ? "#C97B3A" : icon); R(cx + 4, 25, 3, 2, lit ? "#F7F7F4" : icon); R(cx + 6, 24, 2, 1, lit ? "#F7F7F4" : icon); }
  }
  // 차양
  for (let i = 0; i < 27; i++) { const c = i % 2 ? look.awB : look.awA; R(24 + i * 4, 32, 4, 6, c); R(24 + i * 4 + 1, 38, 2, i % 2 ? 1 : 2, c); }
  // 창·문
  const open = s.shutter !== 2;
  R(30, 43, 46, 21, P.navy); R(32, 45, 42, 17, s.night ? (open ? "#F2B630" : P.glass) : P.glass);
  if (!s.night) { R(34, 46, 2, 10, P.glassHi); R(38, 46, 1, 7, P.glassHi); }
  const inner = s.night ? "#7A4A12" : P.table;
  R(38, 56, 10, 2, inner); R(42, 58, 2, 4, inner); R(56, 56, 10, 2, inner); R(60, 58, 2, 4, inner);
  if (s.night && open) { R(44, 52, 4, 3, "#FFF1C2"); R(62, 52, 4, 3, "#FFF1C2"); }
  R(92, 43, 20, 23, P.navy); R(94, 45, 16, 15, s.night ? (open ? "#F2B630" : P.glass) : P.glass); R(106, 54, 2, 3, "#F2B630");
  R(97, 47, 10, 5, open ? "#1E8A5A" : "#C2362B"); R(100, 49, 4, 1, "#F7F7F4");
  R(80, 50, 8, 12, P.chalk); R(82, 52, 4, 1, "#D9DEE6"); R(82, 55, 4, 1, "#D9DEE6"); R(82, 58, 3, 1, "#D9DEE6");
  if (look.plant) { R(118, 58, 7, 6, P.pot); R(117, 50, 9, 9, P.leaf); R(119, 48, 5, 3, P.leaf); }
  // 셔터
  if (s.shutter > 0) {
    const h = s.shutter === 1 ? 11 : 25;
    for (let y = 41; y < 41 + h; y += 2) R(28, y, 104, 2, (y / 2) % 2 ? "#8C939E" : "#7A818C");
    R(28, 41 + h, 104, 2, "#5B6470");
  }
  // 길
  R(0, 66, 160, 6, P.walk); for (let sx = 0; sx < 160; sx += 16) R(sx, 66, 1, 6, P.walkLine);
  R(0, 72, 160, 2, P.walkLine); R(0, 74, 160, 16, P.road); for (let dx = 6; dx < 160; dx += 22) R(dx, 82, 10, 1, P.roadLine);
  if (s.night && open) softGlow(p, 30, 66, 46, 6, 0.2);
  R(8, 30, 2, 40, P.roof); R(5, 28, 8, 3, P.roof);
  if (s.night) { softGlow(p, 0, 24, 18, 18, 0.2); R(6, 31, 6, 1, "#FFE9A8"); }
  // 배달 오토바이(주문이 있을 때)
  if (look.scooter && s.shutter !== 2 && s.crowd > 0) {
    const k = s.night ? 0.6 : 1;
    R(104, 64, 20, 5, s.night ? dim("#C2362B", k) : "#C2362B"); R(108, 61, 8, 3, P.ink); R(100, 56, 8, 8, s.night ? dim("#F2B630", k) : "#F2B630");
    R(104, 69, 5, 5, P.ink); R(118, 69, 5, 5, P.ink); R(120, 58, 2, 6, P.ink);
  }
  // 손님
  const base = look.scooter ? [34, 52, 62, 128, 138] : [34, 48, 62, 84, 122, 138];
  let spots: number[] = s.crowd === 2 ? base : s.crowd === 1 ? [52, 118] : [];
  if (!open) spots = [];
  spots.forEach((x, i) => {
    const y = 61, k = s.night ? 0.6 : 1;
    const sk = s.night ? dim(SKIN[i % 3], k) : SKIN[i % 3];
    R(x + 1, y, 3, 3, sk); R(x + 1, y, 3, 1, HAIR[(i + 1) % 3]);
    R(x, y + 3, 5, 4, s.night ? dim(SHIRT[i % 6], k) : SHIRT[i % 6]); R(x + 1, y + 7, 1, 3, P.ink); R(x + 3, y + 7, 1, 3, P.ink);
  });
}

const CAFE_LOOK: ShopLook = { text: "CAFE", signBg: DAY.sign, signBgOff: DAY.signOff, textColor: DAY.signInk, iconColor: "#F7F7F4", iconKind: "cup", awA: DAY.awA, awB: DAY.awB, plant: true, scooter: false };
const CHICKEN_LOOK: ShopLook = { text: "CHICKEN", signBg: DAY.navy, signBgOff: "#46536B", textColor: DAY.sign, iconColor: DAY.sign, iconKind: "drum", awA: DAY.awA, awB: DAY.sign, plant: false, scooter: true };

const BUNSIK_LOOK: ShopLook = { text: "SNACK", signBg: "#C2362B", signBgOff: "#8B846F", textColor: "#F7F7F4", iconColor: "#F7F7F4", iconKind: "bowl", awA: "#C2362B", awB: DAY.awB, plant: false, scooter: false };
const ACADEMY_LOOK: ShopLook = { text: "CLASS", signBg: "#1E8A5A", signBgOff: "#8B846F", textColor: "#F7F7F4", iconColor: "#F7F7F4", iconKind: "book", awA: "#1E8A5A", awB: DAY.awB, plant: true, scooter: false };

/** 작업방(스마트스토어)과 책상(AI 앱): 안쪽이 보이는 단면 */
function drawRoom(p: Painter, s: SceneState, P: Palette, kind: "online" | "ai") {
  const R = p.rect.bind(p);
  const off = s.shutter === 2;
  const wall = kind === "ai" ? P.navy : P.wall;
  R(0, 0, 160, 62, wall); R(0, 60, 160, 3, kind === "ai" ? P.ink : P.wallShade);
  R(0, 62, 160, 28, P.floor); for (const y of [70, 78, 86]) R(0, y, 160, 1, P.floorLine);
  // 창
  const win = kind === "online" ? { x: 112, y: 12, w: 36, h: 30 } : { x: 16, y: 10, w: 80, h: 38 };
  R(win.x, win.y, win.w, win.h, kind === "ai" ? P.ink : P.navy);
  R(win.x + 2, win.y + 2, win.w - 4, win.h - 4, s.night ? P.glass : P.sky1);
  if (s.night) {
    if (kind === "ai") {
      for (let i = 0; i < 9; i++) { const bx = win.x + 3 + i * 8, bh = 8 + ((i * 7) % 5) * 4; R(bx, win.y + win.h - 2 - bh, 7, bh, P.ink); for (let w = 0; w < bh - 3; w += 4) if ((i + w) % 3 !== 0 && !off) R(bx + 1 + ((w / 4) % 2) * 3, win.y + win.h - 2 - bh + 2 + w, 2, 2, "#F2B630"); }
    } else for (const [x, y] of [[116, 16], [124, 20], [136, 15], [142, 22]]) R(x, y, 1, 1, "#FFFFFF");
  } else {
    R(win.x + 4, win.y + 4, 2, 10, P.glassHi);
    if (kind === "ai") for (let i = 0; i < 9; i++) { const bx = win.x + 3 + i * 8, bh = 8 + ((i * 7) % 5) * 4; R(bx, win.y + win.h - 2 - bh, 7, bh, "#9FA7B3"); }
  }
  if (s.shutter > 0) { const ex = s.shutter === 2 ? win.h - 4 : Math.floor((win.h - 4) / 2); for (let y = win.y + 2; y < win.y + 2 + ex; y += 5) R(win.x + 2, y, win.w - 4, 3, "#8C939E"); }
  if (kind === "online") {
    // 택배 선반: 주문이 많을수록 상자가 쌓인다
    R(8, 10, 3, 52, P.wood); R(61, 10, 3, 52, P.wood); for (const y of [24, 42, 60]) R(8, y, 56, 3, P.wood);
    const slots: [number, number][] = [];
    for (const y of [14, 32, 50]) for (const x of [12, 26, 40]) slots.push([x, y]);
    const n = off ? 0 : [1, 4, 8][s.crowd];
    slots.slice(0, n).forEach(([x, y], i) => { R(x, y, 12, 10, P.box); R(x + 5, y, 2, 10, P.boxTape); if (i % 2) R(x + 1, y + 1, 3, 2, "#F7F7F4"); });
  } else {
    R(110, 30, 34, 18, P.ink); R(112, 32, 30, 14, off ? P.chalk : P.navy);
  }
  // 책상
  R(24, 60, 112, 4, P.wood); R(28, 64, 4, 20, P.wood); R(128, 64, 4, 20, P.wood); R(96, 64, 24, 10, P.table);
  // 화면: 오른쪽 그래프(주문·사용자)가 오르면 초록, 보합 노랑, 내리면 빨강
  const bars = s.crowd === 2 ? [4, 6, 8, 10, 12] : s.crowd === 1 ? [6, 6, 7, 6, 7] : [5, 4, 3, 2, 1];
  const barColor = s.crowd === 2 ? "#1E8A5A" : s.crowd === 1 ? "#F2B630" : "#C2362B";
  const m = kind === "online" ? { x: 58, y: 38, w: 38, h: 20 } : { x: 56, y: 38, w: 46, h: 20 };
  R(m.x, m.y, m.w, m.h, P.ink); R(m.x + 2, m.y + 2, m.w - 4, m.h - 4, off ? P.chalk : P.screen);
  if (!off) bars.forEach((h, i) => R(m.x + 5 + i * 7, m.y + m.h - 4 - h, 5, h, s.shutter === 1 ? "#9FA7B3" : barColor));
  R(m.x + Math.floor(m.w / 2) - 3, m.y + m.h, 6, 4, P.ink); R(m.x + Math.floor(m.w / 2) - 8, m.y + m.h + 3, 16, 2, P.ink);
  if (kind === "online") { R(104, 50, 18, 8, P.ink); R(105, 51, 16, 6, off ? P.chalk : P.screen); R(102, 58, 22, 2, P.ink); }
  else { R(112, 54, 12, 2, "#7A5AA6"); R(110, 56, 3, 5, "#7A5AA6"); R(123, 56, 3, 5, "#7A5AA6"); }
  R(40, 55, 5, 5, "#F7F7F4"); R(45, 56, 1, 3, "#F7F7F4");
  if (kind === "ai" && !off) { R(41, 51, 1, 3, "#9FA7B3"); R(43, 49, 1, 4, "#9FA7B3"); }
  if (kind === "online") { R(48, 57, 5, 3, "#C9A06B"); R(120, 56, 6, 4, "#C9A06B"); }
  else { R(132, 54, 6, 6, P.pot); R(131, 46, 8, 9, P.leaf); }
  // 책상 등
  const lampOn = s.lit && !off;
  R(14, 34, 2, 26, P.ink); R(8, 32, 12, 3, lampOn ? "#F2B630" : "#8B846F");
  if (s.night && lampOn) softGlow(p, 2, 30, 26, 30, 0.2);
}

export function drawScene(p: Painter, path: ArtPath, s: SceneState): void {
  const P = s.night ? NIGHT : DAY;
  if (path === "cafe") drawShop(p, s, P, s.night ? nightLook(CAFE_LOOK, P) : CAFE_LOOK);
  else if (path === "chicken") drawShop(p, s, P, s.night ? nightLook(CHICKEN_LOOK, P) : CHICKEN_LOOK);
  else if (path === "bunsik") drawShop(p, s, P, s.night ? nightLook(BUNSIK_LOOK, P) : BUNSIK_LOOK);
  else if (path === "academy") drawShop(p, s, P, s.night ? nightLook(ACADEMY_LOOK, P) : ACADEMY_LOOK);
  else drawRoom(p, s, P, path);
}

function nightLook(l: ShopLook, P: Palette): ShopLook {
  const night = { ...l };
  if (l.signBg === DAY.sign) night.signBg = P.sign;
  night.signBgOff = P.signOff;
  night.awA = dim(l.awA, 0.5); night.awB = l.awB === DAY.awB ? P.awB : dim(l.awB, 0.5);
  return night;
}
