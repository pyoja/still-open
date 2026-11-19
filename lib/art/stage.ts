// 가운데 장면 6종(160×90): 가족과 집을 함께 그린다. 어떤 장면에 누가 나오는지는 family.ts 의 pickScene 이 정한다.
import { avatarSize, drawAvatar, type Pose } from "./avatar";
import type { BizKind, Person, ScenePlan } from "./family";
import { drawRoomBackdrop, HOME_H, HOME_W, type HomeArt } from "./home";
import type { Painter } from "./painter";
import { SHIRT } from "./palette";

export const STAGE_W = HOME_W;
export const STAGE_H = HOME_H;

/** 장면이 쓰는 색(시험이 이 안에 있는지 확인한다) */
export const C = {
  sky1: "#CFE3F2", sky2: "#E3EEF6", cloud: "#F7F7F4", hill: "#B7D3C0", hillDk: "#8FB59C",
  grass: "#7FB06A", grassDk: "#5E8F5A", leaf: "#4F8A4E", trunk: "#7A5A3C", trunkLt: "#A98B62",
  walk: "#CBD0D8", walkLine: "#B3B9C3", road: "#6E7581", roadLine: "#E6E9EE",
  brick: "#B9754F", brickDk: "#9A5B3C", sand: "#D9C29A", sandDk: "#C4AB80", cream: "#E9DCC6", creamDk: "#D3C3A6",
  concrete: "#B9B2A0", concreteDk: "#8B846F", roofTile: "#5B6470", roofRed: "#8C4A3A", gray: "#8C939E", grayLt: "#D9DEE6",
  glass: "#A9D6EE", glassHi: "#D8EEF9", glassDk: "#46536B", frame: "#7A5A3C", door: "#8A5A3C",
  navy: "#24406B", ink: "#1A1F26", red: "#C2362B", yellow: "#F2B630", green: "#1E8A5A", white: "#F7F7F4",
  olive: "#5B6B3A", oliveDk: "#3E4A28", hillOlive: "#7C9560", mat: "#E9D9B0", wood: "#A98B62", screen: "#EAF2F8",
  bed: "#7A8DA6", steam: "#FFFFFF",
};

export interface Placed { role: Person["role"]; x: number; y: number; w: number; h: number }

function slots(n: number, x0: number, x1: number): number[] {
  if (n <= 0) return [];
  if (n === 1) return [Math.round((x0 + x1) / 2)];
  return Array.from({ length: n }, (_, i) => Math.round(x0 + ((x1 - x0) * i) / (n - 1)));
}

function put(p: Painter, cast: Person[], xs: number[], baseY: number, seed: number, t: number, poseOf: (q: Person) => Pose = () => "stand"): Placed[] {
  return cast.map((q, i) => {
    const { w, h } = avatarSize(q.stage);
    const x = xs[i] - (w >> 1), y = baseY - h;
    drawAvatar(p, x, y, q.stage, q.sex, seed + q.seedAdd, q.outfit, t, poseOf(q));
    return { role: q.role, x, y, w, h };
  });
}

function sky(p: Painter, t: number, hills: string = C.hill) {
  const r = p.rect.bind(p);
  r(0, 0, STAGE_W, 64, C.sky1); r(0, 34, STAGE_W, 30, C.sky2);
  const hs = [8, 12, 10, 15, 18, 15, 11, 9, 13, 17, 13, 9, 11, 15, 18, 14, 10, 12, 16, 12];
  hs.forEach((h, i) => r(i * 8, 64 - h, 8, h, hills));
  [[10, 8], [90, 14], [130, 4]].forEach(([off, y], k) => {
    const x = ((Math.floor(t / 140) + off * 7 + k * 60) % 200) - 30;
    r(x, y, 14, 3, C.cloud); r(x + 3, y - 2, 8, 2, C.cloud);
  });
}
function lawn(p: Painter) {
  p.rect(0, 64, STAGE_W, 26, C.grass);
  for (let y = 66; y < 90; y += 5) p.rect(0, y, STAGE_W, 1, C.grassDk);
}
function pavement(p: Painter, y0 = 64) {
  p.rect(0, y0, STAGE_W, 90 - y0, C.walk);
  for (let x = 6; x < STAGE_W; x += 20) p.rect(x, y0, 1, 90 - y0, C.walkLine);
  p.rect(0, y0, STAGE_W, 1, C.walkLine);
}
function tree(p: Painter, x: number, g: number, t: number) {
  const sw = Math.floor(t / 700) % 2;
  p.rect(x, g - 12, 3, 12, C.trunk);
  p.rect(x - 5, g - 24, 13, 9, C.leaf); p.rect(x - 3 + sw, g - 29, 9, 6, C.leaf); p.rect(x - 6, g - 20, 15, 3, C.leaf);
}
function win(p: Painter, x: number, y: number, w: number, h: number, lit = false) {
  p.rect(x - 1, y - 1, w + 2, h + 2, C.frame); p.rect(x, y, w, h, lit ? C.yellow : C.glass); p.rect(x, y, 2, 1, C.glassHi);
}

const FRONT_W: Record<HomeArt, number> = { basement: 56, villa: 56, apartment: 44, house: 62 };

/** 집 앞모습. g = 땅 높이. 문 가운데 x 를 돌려준다. */
function houseFront(p: Painter, kind: HomeArt, x: number, g: number, t: number): number {
  const r = p.rect.bind(p);
  if (kind === "basement") {
    r(x, g - 34, 56, 34, C.concrete); r(x - 1, g - 36, 58, 3, C.concreteDk);
    win(p, x + 8, g - 28, 10, 8); win(p, x + 38, g - 28, 10, 8);
    r(x + 24, g - 17, 9, 17, C.door); r(x + 31, g - 9, 1, 2, C.yellow);
    r(x + 4, g - 5, 18, 10, C.concreteDk); r(x + 5, g - 4, 16, 6, C.glassDk); // 반지하 창과 창가 구덩이
    for (let k = 0; k < 16; k += 3) r(x + 5 + k, g - 4, 1, 6, C.ink);
    return x + 28;
  }
  if (kind === "villa") {
    r(x, g - 46, 56, 46, C.brick); r(x - 1, g - 49, 58, 3, C.roofTile);
    r(x + 40, g - 58, 8, 9, C.gray); r(x + 39, g - 59, 10, 1, C.concreteDk); // 옥상 물탱크
    for (let f = 0; f < 3; f++) for (let c = 0; c < 2; c++) {
      if (f === 2 && c === 0) { r(x + 22, g - 17, 10, 17, C.door); continue; }
      win(p, x + 8 + c * 28, g - 41 + f * 14, 12, 8);
    }
    r(x + 6, g - 28, 16, 1, C.concreteDk); r(x + 36, g - 14, 16, 1, C.concreteDk);
    return x + 27;
  }
  if (kind === "apartment") {
    r(x, g - 62, 44, 62, C.cream); r(x + 40, g - 62, 4, 62, C.creamDk); r(x - 1, g - 64, 46, 3, C.roofTile);
    for (let rr = 0; rr < 5; rr++) for (let c = 0; c < 4; c++) {
      const lit = (rr * 7 + c * 3 + Math.floor(t / 2500)) % 6 === 0;
      win(p, x + 4 + c * 10, g - 58 + rr * 10, 6, 6, lit);
    }
    r(x + 16, g - 10, 12, 10, C.glass); r(x + 21, g - 10, 1, 10, C.frame); r(x + 18, g - 13, 8, 2, C.green);
    return x + 22;
  }
  r(x + 3, g - 22, 56, 22, C.cream); // 주택
  for (let k = 0; k < 14; k++) { const w = 12 + k * 4; r(x + 31 - (w >> 1), g - 36 + k, w, 1, C.roofRed); }
  r(x + 44, g - 42, 5, 8, C.brickDk);
  win(p, x + 8, g - 17, 10, 8); win(p, x + 44, g - 17, 10, 8);
  r(x + 26, g - 15, 9, 15, C.door); r(x + 33, g - 8, 1, 2, C.yellow);
  return x + 30;
}

function fence(p: Painter, x0: number, x1: number, y: number) {
  p.rect(x0, y - 5, x1 - x0, 1, C.trunkLt);
  for (let x = x0; x < x1; x += 4) p.rect(x, y - 7, 1, 7, C.trunkLt);
}

function homeEarly(p: Painter, plan: ScenePlan, t: number, seed: number, home: HomeArt): Placed[] {
  drawRoomBackdrop(p, home, t);
  p.rect(20, 14, 14, 11, C.frame); p.rect(22, 16, 10, 7, C.white);
  SHIRT.slice(0, 3).forEach((c, k) => p.rect(23 + k * 3, 19, 2, 3, c)); // 가족사진
  p.rect(120, 14, 9, 9, C.white); p.rect(124, 15, 1, 4, C.ink); p.rect(124, 18, 3, 1, C.ink);
  const xs = slots(plan.cast.length, 24, 136);
  const si = plan.cast.findIndex((q) => q.role === "self");
  p.rect(xs[si] - 22, 76, 44, 8, C.mat); p.rect(xs[si] - 22, 83, 44, 1, C.concreteDk);
  SHIRT.slice(1, 4).forEach((c, k) => p.rect(xs[si] + 9 + k * 4, 79 - (k % 2) * 2, 3, 3, c)); // 장난감 블록
  return put(p, plan.cast, xs, 84, seed, t);
}

function school(p: Painter, plan: ScenePlan, t: number, seed: number, home: HomeArt): Placed[] {
  sky(p, t); pavement(p);
  const r = p.rect.bind(p);
  houseFront(p, home, 4, 64, t);
  // 학교
  r(104, 22, 54, 42, C.sand); r(102, 18, 58, 4, C.roofTile); r(104, 22, 54, 2, C.sandDk);
  for (let f = 0; f < 3; f++) for (let c = 0; c < 5; c++) win(p, 108 + c * 10, 28 + f * 11, 6, 6);
  r(125, 52, 12, 12, C.door); r(131, 52, 1, 12, C.sand);
  r(125, 10, 12, 8, C.sandDk); r(129, 11, 5, 5, C.white); r(131, 12, 1, 2, C.ink); r(131, 13, 2, 1, C.ink); // 시계
  r(99, 8, 1, 56, C.gray); r(100 + (Math.floor(t / 400) % 2), 8, 8, 5, C.red); // 깃발
  const pars = plan.cast.filter((q) => q.role === "father" || q.role === "mother").length;
  const others = plan.cast.length - pars;
  const xs = [...slots(pars, 18, 38), ...slots(others, 62, 98)];
  const out: Placed[] = put(p, plan.cast, xs, 84, seed, t, (q) => (q.role === "mother" || q.role === "father" ? "wave" : "walk"));
  return out;
}

function youth(p: Painter, plan: ScenePlan, t: number, seed: number, home: HomeArt): Placed[] {
  const r = p.rect.bind(p);
  if (plan.place === "room") {
    drawRoomBackdrop(p, home, t);
    const tiny = home === "basement" || home === "villa";
    r(10, 50, 44, 3, C.wood); r(12, 53, 2, 21, C.trunk); r(50, 53, 2, 21, C.trunk); // 책상
    r(24, 36, 16, 11, C.ink); r(25, 37, 14, 9, Math.floor(t / 700) % 2 ? C.screen : C.glassHi); r(31, 47, 2, 3, C.gray);
    p.glow(22, 34, 20, 18, 0.06);
    r(44, 46, 4, 4, C.red); // 컵
    if (tiny) { r(104, 66, 40, 10, C.white); r(104, 62, 4, 14, C.trunkLt); r(112, 66, 32, 5, C.bed); r(112, 40, 30, 22, C.trunkLt); r(114, 42, 26, 8, C.cream); }
    else { r(98, 64, 52, 12, C.white); r(98, 60, 4, 16, C.trunkLt); r(108, 64, 42, 6, C.bed); }
    return put(p, plan.cast, [78], 84, seed, t);
  }
  sky(p, t, plan.place === "base" ? C.hillOlive : C.hill); pavement(p);
  if (plan.place === "campus") {
    r(84, 28, 72, 36, C.sand); r(84, 24, 72, 4, C.roofTile); r(104, 12, 32, 12, C.sandDk); r(118, 6, 4, 6, C.sandDk);
    for (let c = 0; c < 5; c++) r(88 + c * 14, 30, 3, 34, C.white);
    r(112, 46, 16, 18, C.door); r(116, 15, 8, 6, C.white); r(119, 16, 1, 3, C.ink);
    tree(p, 22, 66, t); tree(p, 60, 64, t);
    r(0, 78, STAGE_W, 1, C.walkLine);
    return put(p, plan.cast, [48], 84, seed, t, () => "walk");
  }
  // 군부대 정문
  r(0, 40, STAGE_W, 24, C.olive); for (let x = 0; x < STAGE_W; x += 6) r(x, 40, 1, 24, C.oliveDk);
  r(60, 28, 7, 40, C.concrete); r(104, 28, 7, 40, C.concrete); r(58, 26, 11, 3, C.concreteDk); r(102, 26, 11, 3, C.concreteDk);
  r(67, 30, 37, 14, C.white); r(76, 34, 3, 3, C.red); r(84, 34, 3, 3, C.red); r(92, 34, 3, 3, C.red); // 부대 표지(별 모양 점)
  for (let k = 0; k < 7; k++) r(67 + k * 5, 52, 3, 2, C.red); // 차단봉(올려 둠)
  r(67, 54, 37, 1, C.white);
  r(122, 30, 30, 34, C.oliveDk); r(126, 36, 22, 10, C.glass); r(126, 36, 3, 1, C.glassHi);
  r(18, 8, 1, 56, C.gray); r(19 + (Math.floor(t / 400) % 2), 8, 10, 6, C.red);
  return put(p, plan.cast, [38], 84, seed, t, () => "stand");
}

function bizSign(p: Painter, biz: BizKind, t: number) {
  const r = p.rect.bind(p);
  const bg = { food: C.red, cafe: C.green, retail: C.yellow, service: C.navy }[biz];
  r(50, 22, 60, 12, bg); r(50, 22, 60, 1, C.ink);
  const ink = biz === "retail" ? C.ink : C.white;
  if (biz === "food") { r(62, 28, 16, 3, ink); r(64, 31, 12, 1, ink); const s = Math.floor(t / 400) % 2; r(66 + s, 24, 1, 3, C.steam); r(70 - s, 24, 1, 3, C.steam); r(74 + s, 25, 1, 2, C.steam); }
  else if (biz === "cafe") { r(64, 25, 10, 7, ink); r(74, 26, 3, 4, ink); r(66, 22, 1, 2, C.steam); }
  else if (biz === "retail") { r(62, 25, 14, 8, C.brick); r(62, 28, 14, 1, C.sand); r(68, 25, 2, 8, C.sand); }
  else { r(62, 24, 3, 9, ink); r(70, 24, 3, 9, ink); r(64, 28, 7, 1, ink); }
  for (let k = 0; k < 4; k++) r(84 + k * 6, 26, 4, 4, ink); // 글자 대신 점 묶음
}

function work(p: Painter, plan: ScenePlan, t: number, seed: number): Placed[] {
  const r = p.rect.bind(p);
  sky(p, t, C.hillDk);
  if (plan.place === "shop") {
    pavement(p);
    r(0, 18, 38, 46, C.cream); r(122, 24, 38, 40, C.creamDk);
    for (let f = 0; f < 3; f++) { win(p, 6, 24 + f * 12, 8, 6); win(p, 22, 24 + f * 12, 8, 6); }
    for (let f = 0; f < 3; f++) { win(p, 130, 30 + f * 11, 8, 6); win(p, 146, 30 + f * 11, 8, 6); }
    r(38, 16, 84, 48, C.cream); r(38, 14, 84, 3, C.roofTile); r(38, 16, 3, 48, C.creamDk);
    bizSign(p, plan.biz, t);
    for (let k = 0; k < 14; k++) r(40 + k * 6, 36, 6, 6, k % 2 ? C.white : C.red); // 차양
    r(40, 42, 80, 1, C.concreteDk);
    r(44, 46, 40, 18, C.glass); r(44, 46, 4, 1, C.glassHi); r(63, 46, 1, 18, C.frame);
    r(94, 46, 16, 18, C.glassDk); r(95, 47, 14, 17, C.glass); r(101, 47, 1, 17, C.frame);
    r(114, 48, 5, 3, Math.floor(t / 600) % 2 ? C.green : C.walkLine); // 영업 중 표시등
    return put(p, plan.cast, slots(plan.cast.length, 70, 108), 84, seed, t);
  }
  // 직장 건물
  r(0, 76, STAGE_W, 14, C.road); for (let x = 4; x < STAGE_W; x += 16) r(x, 83, 8, 1, C.roadLine);
  r(0, 64, STAGE_W, 12, C.walk); r(0, 64, STAGE_W, 1, C.walkLine);
  r(0, 28, 34, 36, C.gray); for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) r(4 + c * 10, 32 + f * 8, 6, 4, C.glass);
  r(126, 20, 34, 44, C.concrete); for (let f = 0; f < 5; f++) for (let c = 0; c < 3; c++) r(130 + c * 10, 24 + f * 8, 6, 4, C.glassHi);
  r(40, 8, 80, 56, C.glassDk); r(38, 6, 84, 3, C.roofTile);
  for (let f = 0; f < 6; f++) for (let c = 0; c < 8; c++) r(42 + c * 9, 11 + f * 8, 8, 6, (f * 3 + c + Math.floor(t / 3000)) % 7 === 0 ? C.yellow : C.glass);
  r(62, 0, 36, 6, C.navy); r(66, 2, 3, 3, C.yellow); r(70, 2, 3, 3, C.white); r(76, 3, 18, 1, C.white); // 간판(글자 없이 로고 모양만)
  r(70, 50, 20, 14, C.glass); r(79, 50, 2, 14, C.frame); r(68, 48, 24, 2, C.navy);
  const carX = ((Math.floor(t / 60) + 40) % 200) - 20;
  r(carX, 79, 14, 4, C.red); r(carX + 3, 76, 7, 3, C.red); r(carX + 4, 77, 5, 2, C.glass); r(carX + 2, 83, 3, 1, C.ink); r(carX + 9, 83, 3, 1, C.ink);
  return put(p, plan.cast, [30], 78, seed, t, () => "walk");
}

function yard(p: Painter, plan: ScenePlan, t: number, seed: number, home: HomeArt, ownerHome: boolean): Placed[] {
  sky(p, t); lawn(p);
  const w = FRONT_W[home];
  houseFront(p, home, 4, 64, t);
  if (ownerHome) { fence(p, 4 + w + 2, 66, 66); tree(p, 150, 64, t); } else { tree(p, 150, 62, t); }
  p.rect(26, 64, 12, 26, C.walk);
  return put(p, plan.cast, slots(plan.cast.length, 80, 142), 84, seed, t);
}

function elder(p: Painter, plan: ScenePlan, t: number, seed: number, home: HomeArt): Placed[] {
  const r = p.rect.bind(p);
  sky(p, t);
  if (plan.place === "pavilion") {
    lawn(p); tree(p, 12, 66, t); tree(p, 148, 64, t);
    r(24, 74, 72, 10, C.trunk); r(24, 74, 72, 2, C.trunkLt); // 정자 마루
    for (let k = 0; k < 4; k++) r(28 + k * 22, 44, 3, 30, C.brick);
    for (let k = 0; k < 10; k++) r(18 + k, 40 + k, 84 - 2 * k, 1, C.roofRed); // 기와지붕(처마 올림)
    r(14, 38, 92, 2, C.roofTile); r(54, 32, 12, 8, C.roofRed);
    r(28, 66, 64, 1, C.brickDk);
    return put(p, plan.cast, [60], 80, seed, t);
  }
  if (plan.place === "care") {
    lawn(p);
    r(6, 28, 106, 36, C.cream); r(4, 25, 110, 4, C.roofTile);
    for (let c = 0; c < 8; c++) win(p, 12 + c * 12, 34, 7, 8);
    r(46, 46, 22, 18, C.glassDk); r(47, 47, 20, 17, C.glass); r(56, 47, 1, 17, C.frame); r(44, 44, 26, 2, C.green);
    r(88, 8, 14, 14, C.white); r(93, 10, 4, 10, C.green); r(90, 13, 10, 4, C.green); // 십자 표지
    r(72, 62, 28, 3, C.concrete); r(100, 61, 1, 3, C.concrete); // 경사로
    tree(p, 128, 64, t);
    return put(p, plan.cast, slots(plan.cast.length, 112, 144), 84, seed, t);
  }
  lawn(p);
  houseFront(p, home, 4, 64, t);
  r(76, 74, 16, 2, C.trunk); r(77, 76, 1, 4, C.trunk); r(90, 76, 1, 4, C.trunk); // 평상
  tree(p, 152, 64, t);
  return put(p, plan.cast, slots(plan.cast.length, 100, 142), 84, seed, t);
}

/** 함께 사는 반려동물: 바닥 한쪽에 작게(약 12px) */
function smallPet(p: Painter, kind: NonNullable<ScenePlan["pet"]>, x: number, y: number) {
  if (kind === "dog" || kind === "cat") {
    const c = kind === "dog" ? "#D9A066" : "#8C8C94";
    p.rect(x, y - 6, 10, 5, c); p.rect(x + 1, y - 1, 2, 2, c); p.rect(x + 7, y - 1, 2, 2, c);
    p.rect(x - 2, y - 8, 5, 5, c); p.rect(x - 1, y - 7, 1, 1, "#2A2030");
    if (kind === "cat") { p.rect(x - 2, y - 10, 1, 2, c); p.rect(x + 2, y - 10, 1, 2, c); p.rect(x + 10, y - 9, 1, 6, c); }
  } else if (kind === "rabbit") {
    p.rect(x, y - 5, 8, 5, "#F2EEE8"); p.rect(x - 2, y - 8, 5, 4, "#F2EEE8");
    p.rect(x - 1, y - 12, 1, 4, "#F2EEE8"); p.rect(x + 1, y - 12, 1, 4, "#F2EEE8"); p.rect(x - 1, y - 7, 1, 1, "#2A2030");
  } else if (kind === "bird") {
    p.rect(x, y - 12, 8, 12, "#F3E6CF"); p.rect(x, y - 12, 8, 1, "#B09A62"); p.rect(x + 3, y - 7, 3, 3, "#4FAE5F");
  } else {
    p.rect(x, y - 7, 12, 7, "#9FD4E8"); p.rect(x, y - 7, 12, 1, "#D8EEF9"); p.rect(x + 4, y - 4, 3, 2, "#F28C28");
  }
}

/** 가운데 장면을 그리고, 그려진 인물의 위치를 돌려준다. */
export function drawStage(p: Painter, plan: ScenePlan, tMs: number, seed: number, home: HomeArt, ownerHome = false): Placed[] {
  const placed = drawScene(p, plan, tMs, seed, home, ownerHome);
  if (plan.pet && plan.kind !== "work" && !(plan.kind === "elder" && (plan.place === "pavilion" || plan.place === "care"))) { // 일터 장면과 정자, 요양 장면만 빼고 어느 장면에서나 곁에 선다(9차 N1: 초등학생 장면에 홍돌돌이 없던 것)
    smallPet(p, plan.pet, plan.kind === "family" ? 44 : 6, 86);
  }
  return placed;
}

function drawScene(p: Painter, plan: ScenePlan, tMs: number, seed: number, home: HomeArt, ownerHome: boolean): Placed[] {
  switch (plan.kind) {
    case "homeEarly": return homeEarly(p, plan, tMs, seed, home);
    case "school": return school(p, plan, tMs, seed, home);
    case "youth": return youth(p, plan, tMs, seed, home);
    case "work": return work(p, plan, tMs, seed);
    case "family": return yard(p, plan, tMs, seed, home, ownerHome);
    default: return elder(p, plan, tMs, seed, home);
  }
}
