// 첫 화면 큰 그림: 아기부터 노년까지 한 골목을 걸어가는 일곱 사람. 순수 함수: 같은 입력이면 같은 그림.
import { avatarSize, drawAvatar, STAGES, type Sex } from "./avatar";
import { DAY } from "./palette";
import { disc, rbox, shadow, tone } from "./sprite";
import type { Painter } from "./painter";

export const LL_W = 224;
export const LL_H = 96;
const GROUND = 80; // 발이 닿는 줄
const SLOT = LL_W / STAGES.length;
const SEXES: Sex[] = ["female", "male", "female", "male", "female", "male", "female"];

/** 사람 i의 가운데 가로 위치(%) — 그림 아래 나이 꼬리표를 맞출 때 쓴다 */
export const slotCenterPct = (i: number) => (100 * (SLOT * i + SLOT / 2)) / LL_W;

function sky(p: Painter) {
  const bands = ["#CFE3F2", "#D8E8F4", "#E3EEF6", "#EEF4F8"];
  bands.forEach((c, i) => p.rect(0, i * 16, LL_W, 16, c));
  disc(p, 196, 18, 8, tone("#F2B630")); // 해
  [[24, 14, 22], [92, 8, 18], [150, 22, 16]].forEach(([x, y, w]) => {
    p.rect(x, y, w, 4, "#FFFFFF");
    p.rect(x + 4, y - 3, w - 9, 3, "#FFFFFF");
  });
}

function skyline(p: Painter) {
  // 먼 산
  for (let x = 0; x < LL_W; x++) {
    const h = 10 + Math.round(6 * Math.sin(x / 19) + 4 * Math.sin(x / 7 + 1));
    p.rect(x, 52 - h, 1, h + 2, "#B7CBC4");
  }
  // 아파트와 상가
  const blocks: [number, number, number, string][] = [
    [6, 30, 22, "#9AA3AF"], [30, 22, 18, "#AEB6C1"], [52, 34, 24, "#97A0AD"], [80, 24, 16, "#B3BAC4"],
    [100, 30, 26, "#9AA3AF"], [130, 20, 20, "#AEB6C1"], [154, 32, 22, "#97A0AD"], [180, 24, 18, "#B3BAC4"], [200, 28, 20, "#9AA3AF"],
  ];
  blocks.forEach(([x, h, w, c]) => {
    p.rect(x, 62 - h, w, h, c);
    for (let r = 4; r < h - 3; r += 5) for (let k = 3; k < w - 3; k += 5) p.rect(x + k, 62 - h + r, 2, 2, "#D8EEF9");
  });
}

function street(p: Painter) {
  p.rect(0, 62, LL_W, 6, DAY.wall); // 가게 밑단
  p.rect(0, 62, LL_W, 1, DAY.wallShade);
  [[10, DAY.awA], [66, DAY.sign], [122, DAY.navy], [178, DAY.leaf]].forEach(([x, c]) => {
    const xx = Number(x);
    rbox(p, xx, 56, 34, 7, tone(String(c)), 1); // 차양
    for (let k = 0; k < 34; k += 6) p.rect(xx + k, 56, 3, 7, "#F7F7F4");
  });
  p.rect(0, 68, LL_W, 14, DAY.walk); // 인도
  for (let x = 4; x < LL_W; x += 16) p.rect(x, 74, 8, 1, DAY.walkLine);
  p.rect(0, 82, LL_W, 1, DAY.walkLine);
  p.rect(0, 83, LL_W, 13, DAY.road); // 차도
  for (let x = 6; x < LL_W; x += 24) p.rect(x, 90, 12, 1, DAY.roadLine);
  // 가로수
  [38, 150].forEach((x) => {
    p.rect(x, 52, 2, 18, DAY.pot);
    disc(p, x + 1, 50, 7, tone(DAY.leaf));
  });
}

/** tMs: 걸음 모양(0이면 서 있고, 한 박자 뒤로 갈수록 발이 바뀐다) */
export function drawLifeLine(p: Painter, beat: boolean): void {
  sky(p);
  skyline(p);
  street(p);
  const t = beat ? 900 : 0;
  STAGES.forEach((st, i) => {
    const s = avatarSize(st);
    const cx = Math.round(SLOT * i + SLOT / 2);
    shadow(p, cx, GROUND + 1, (s.w >> 1) + 1, 1, "#9AA1AD");
    drawAvatar(p, cx - (s.w >> 1), GROUND - s.h, st, SEXES[i], 7 + i * 5, undefined, t, "walk");
  });
}
