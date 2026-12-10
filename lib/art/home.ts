// 방 배경: 형편과 동네에 따라 집이 네 가지. 시각 t(ms)만 받아 그리는 움직이는 도트 그림.
import { softGlow, type Painter } from "./painter";
import { disc, rbox, tone } from "./sprite";

export const HOME_W = 160;
export const HOME_H = 90;
export type HomeArt = "basement" | "villa" | "apartment" | "house";

const WALL: Record<HomeArt, [string, string]> = {
  basement: ["#C9C2B0", "#B3AB97"],
  villa: ["#E4D6BC", "#D1C2A4"],
  apartment: ["#EEE6D6", "#DCD2BE"],
  house: ["#D9C29A", "#C4AB80"],
};
const FLOOR: Record<HomeArt, string> = { basement: "#8B7B62", villa: "#A98B62", apartment: "#C2A074", house: "#9A7A52" };

function window_(p: Painter, kind: HomeArt, t: number) {
  const x = 58, y = kind === "basement" ? 8 : 6, w = kind === "basement" ? 32 : 40, h = kind === "basement" ? 12 : 28;
  rbox(p, x - 3, y - 3, w + 6, h + 6, tone("#7A5A3C"), 2);
  p.rect(x, y, w, h, "#A9D6EE");
  if (kind === "apartment") {
    // 높은 건물들이 멀리 보인다
    [[2, 14, 8], [12, 8, 9], [23, 16, 7], [31, 10, 8]].forEach(([bx, bh, bw]) => {
      p.rect(x + bx, y + h - bh, bw, bh, "#8C939E");
      for (let r = 0; r < bh - 2; r += 3) p.rect(x + bx + 1, y + h - bh + 1 + r, 1, 1, "#D8EEF9");
    });
  } else if (kind === "villa") {
    p.rect(x, y + 8, w, h - 8, "#B9A58A"); // 맞은편 빌라 벽
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) p.rect(x + 4 + c * 9, y + 11 + r * 6, 5, 3, "#7A8DA6");
  } else if (kind === "house") {
    p.rect(x, y + 16, w, h - 16, "#7FB06A"); // 논밭
    p.rect(x, y + 12, w, 4, "#5E8F5A"); // 먼 산
    p.rect(x + 6, y + 6, 10, 6, "#5E8F5A");
    const sway = Math.floor(t / 600) % 2;
    for (let c = 0; c < 8; c++) p.rect(x + 3 + c * 5, y + 20 + (c % 2) * 3, 1, 3 + sway, "#4F8A4E");
  } else {
    // 반지하: 창밖으로 지나가는 사람 발
    p.rect(x, y + 8, w, h - 8, "#8C939E");
    const walk = Math.floor(t / 250) % (w + 8) - 4;
    p.rect(x + walk, y + h - 3, 2, 3, "#24406B");
    p.rect(x + walk + 3, y + h - 3, 2, 3, "#24406B");
  }
  p.rect(x + Math.floor(w / 2), y, 1, h, "#7A5A3C");
  p.rect(x, y + Math.floor(h / 2), w, 1, "#7A5A3C");
  p.rect(x + 2, y + 2, 5, 3, "#D8EEF9");
  if (kind !== "basement") {
    const cur = kind === "apartment" ? "#8FB8D8" : kind === "villa" ? "#D98A8A" : "#C9A06B";
    rbox(p, x - 8, y - 4, 9, h + 10, tone(cur), 2);
    rbox(p, x + w - 1, y - 4, 9, h + 10, tone(cur), 2);
  }
}

/** 벽 소품: 집 종류마다 다르게(창 양옆의 빈 벽에만 둔다) */
function props(p: Painter, kind: HomeArt) {
  if (kind === "basement") {
    disc(p, 24, 22, 7, tone("#B3AB97")); // 습기 얼룩
    p.rect(0, 4, HOME_W, 2, "#8C939E"); // 배관
    rbox(p, 118, 22, 22, 14, tone("#7A5A3C"), 1); // 작은 선반
    rbox(p, 122, 12, 14, 10, tone("#5B6470"), 1); // 라디오
    p.rect(126, 15, 6, 3, "#D8EEF9");
  } else if (kind === "villa") {
    rbox(p, 14, 12, 22, 16, tone("#7A5A3C"), 1);
    p.rect(17, 15, 16, 10, "#F7F7F4");
    disc(p, 25, 20, 3, tone("#7FB06A"));
    rbox(p, 114, 28, 34, 4, tone("#7A5A3C"), 1);
    ["#C2362B", "#24406B", "#F2B630", "#1E8A5A"].forEach((c, i) => rbox(p, 117 + i * 6, 17, 5, 11, tone(c), 1));
    disc(p, 143, 24, 4, tone("#4FAE5F"));
  } else if (kind === "apartment") {
    rbox(p, 12, 10, 14, 18, tone("#7A5A3C"), 1);
    p.rect(15, 13, 8, 12, "#F7F7F4");
    rbox(p, 30, 14, 14, 10, tone("#7A5A3C"), 1);
    p.rect(33, 17, 8, 4, "#A9D6EE");
    disc(p, 128, 20, 8, tone("#F7F7F4"));
    p.rect(128, 15, 1, 5, "#1A1F26");
    p.rect(128, 20, 4, 1, "#1A1F26");
    rbox(p, 142, 44, 12, 14, tone("#B5533C"), 1);
    disc(p, 148, 38, 7, tone("#4FAE5F"));
  } else {
    rbox(p, 14, 10, 18, 24, tone("#F7F7F4"), 1); // 달력
    p.rect(17, 14, 12, 3, "#C2362B");
    rbox(p, 116, 30, 32, 4, tone("#7A5A3C"), 1);
    rbox(p, 120, 18, 10, 12, tone("#8A5A3C"), 3); // 항아리
    rbox(p, 134, 20, 9, 10, tone("#8A5A3C"), 3);
  }
}

/** 방 배경(벽·바닥·창). 이야기 장면(stage.ts)이 쓴다. */
export function drawRoomBackdrop(p: Painter, kind: HomeArt, tMs: number) {
  const [w1, w2] = WALL[kind];
  p.rect(0, 0, HOME_W, HOME_H, w1);
  for (let x = 0; x < HOME_W; x += 8) p.rect(x, 0, 4, 58, w2);
  p.rect(0, 58, HOME_W, 4, "#8A5A3A");
  p.rect(0, 58, HOME_W, 1, "#A9744E");
  p.rect(0, 62, HOME_W, 28, FLOOR[kind]);
  for (let y = 62; y < HOME_H; y += 7) {
    p.rect(0, y, HOME_W, 1, "#7A5A3C");
    const off = ((y * 11) % 30) + 4;
    for (let x = off; x < HOME_W; x += 30) p.rect(x, y, 1, 7, "#7A5A3C");
  }
  window_(p, kind, tMs);
  props(p, kind);
  softGlow(p, 58, kind === "basement" ? 8 : 6, 40, kind === "basement" ? 12 : 28, 0.1);
}
