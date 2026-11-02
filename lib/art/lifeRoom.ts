// 결말 "삶이 남긴 방": 한 인생의 기록(결혼·자녀·집·가게·학력·군복무·재산)으로 방의 소품을 채운다.
// 값은 모두 Life에서 온다. 강아지·기타·화분은 씨앗값으로 정하는 분위기 소품이다(사실 주장이 아니다).
import type { Life } from "../life/simulate";
import type { HomeArt } from "./home";
import type { Painter } from "./painter";
import { disc, rbox, shade, shadow, tone } from "./sprite";

export const LIFEROOM_W = 320;
export const LIFEROOM_H = 180;

export interface RoomItems {
  home: HomeArt;
  owner: boolean;
  married: boolean;
  divorced: boolean;
  widowed: boolean;
  kids: number;
  shops: number;
  college: boolean;
  military: boolean;
  wealth: 0 | 1 | 2;
  elder: boolean;
  dog: boolean;
  guitar: boolean;
}

export function roomItems(life: Life): RoomItems {
  const last = life.rows[life.rows.length - 1];
  const owner = life.rows.some((r) => r.owner);
  const assets = last?.assets ?? 0;
  return {
    home: owner ? (life.quintile >= 4 ? "apartment" : "house") : life.quintile <= 2 ? "basement" : "villa",
    owner,
    married: life.marriages.length > 0,
    divorced: life.divorces.length > 0,
    widowed: last?.marital === "widowed",
    kids: Math.min(life.births.length, 4),
    shops: Math.min(life.shops.length, 3),
    college: life.rows.some((r) => r.status === "college"),
    military: life.rows.some((r) => r.status === "military"),
    wealth: assets >= 100000 ? 2 : assets >= 20000 ? 1 : 0,
    elder: life.deathAge >= 70,
    dog: life.seed % 3 === 0,
    guitar: life.seed % 4 === 0,
  };
}

/** 스크린 리더용 설명 */
export function roomCaption(it: RoomItems): string {
  const parts = [
    it.married ? (it.widowed ? "영정 옆의 결혼사진" : it.divorced ? "뒤집어 놓은 결혼사진" : "결혼사진") : "",
    it.kids ? `자녀 ${it.kids}명의 가족사진` : "",
    it.shops ? `가게 ${it.shops}곳의 간판 모형` : "",
    it.college ? "졸업장" : "",
    it.military ? "군모" : "",
    it.owner ? "내 집 모형" : "세 들어 살던 방",
    it.wealth === 2 ? "트로피와 금화" : it.wealth === 1 ? "저금통" : "",
    it.dog ? "함께 살던 강아지" : "",
  ].filter(Boolean);
  return `삶이 남긴 방: ${parts.join(", ")}`;
}

const WALL: Record<HomeArt, string> = { basement: "#D6CFBC", villa: "#EAD8B8", apartment: "#F1E9DA", house: "#E3CDA2" };
const FLOOR: Record<HomeArt, string> = { basement: "#A58F6E", villa: "#BD9468", apartment: "#C9A57A", house: "#A98358" };

function frame(p: Painter, x: number, y: number, w: number, h: number) {
  rbox(p, x, y, w, h, tone("#7B5636"), 2);
  p.rect(x + 3, y + 3, w - 6, h - 6, "#F3E6CF");
}

export function drawLifeRoom(p: Painter, it: RoomItems): void {
  const wall = WALL[it.home];
  p.rect(0, 0, LIFEROOM_W, 116, wall);
  for (let x = 0; x < LIFEROOM_W; x += 16) p.rect(x, 0, 8, 116, shade(wall, 0.96));
  p.rect(0, 108, LIFEROOM_W, 8, "#8A5A3A");
  p.rect(0, 108, LIFEROOM_W, 1, "#A9744E");
  p.rect(0, 116, LIFEROOM_W, 64, FLOOR[it.home]);
  for (let y = 116; y < LIFEROOM_H; y += 10) {
    p.rect(0, y, LIFEROOM_W, 1, shade(FLOOR[it.home], 0.82));
    for (let x = ((y / 10) * 37) % 60; x < LIFEROOM_W; x += 60) p.rect(x, y, 1, 10, shade(FLOOR[it.home], 0.82));
  }
  // 창: 저녁빛
  rbox(p, 24, 18, 60, 56, tone("#7B5636"), 2);
  p.rect(29, 23, 50, 46, "#F3B98A");
  p.rect(29, 23, 50, 16, "#F7D2A8");
  disc(p, 64, 52, 8, tone("#FFB45A"));
  p.rect(53, 23, 2, 46, "#7B5636");
  p.rect(29, 45, 50, 2, "#7B5636");
  for (let i = 0; i < 16; i++) p.glow(32 + i * 3, 118 + i, 40, 3, 0.2);

  // 벽: 사진·졸업장·군모
  let wx = 100;
  if (it.married) {
    frame(p, wx, 22, 30, 36);
    disc(p, wx + 11, 36, 4, tone("#F6CFA8"));
    disc(p, wx + 20, 36, 4, tone("#F6CFA8"));
    p.rect(wx + 7, 41, 8, 11, "#F7F7F4");
    p.rect(wx + 17, 41, 8, 11, "#2B3140");
    if (it.divorced && !it.widowed) p.rect(wx + 3, 25, 24, 30, "#8C7A62"); // 뒤집어 놓은 액자
    if (it.widowed) { p.rect(wx + 1, 24, 6, 2, "#1A1F26"); p.rect(wx + 3, 26, 6, 2, "#1A1F26"); }
    wx += 38;
  }
  if (it.kids > 0) {
    const w = 18 + it.kids * 8;
    frame(p, wx, 28, w, 30);
    for (let i = 0; i < it.kids + 1; i++) disc(p, wx + 9 + i * 8, 40, 3, tone(i === 0 ? "#F1C9A5" : "#D9A47E"));
    p.rect(wx + 5, 46, w - 10, 6, "#2FA37A");
    wx += w + 8;
  }
  if (it.college && wx < 220) {
    rbox(p, wx, 30, 28, 16, tone("#F7F7F4"), 1);
    p.rect(wx + 4, 35, 20, 1, "#8C939E");
    p.rect(wx + 4, 39, 14, 1, "#8C939E");
    disc(p, wx + 21, 42, 3, tone("#C2362B"));
    wx += 34;
  }
  if (it.military && wx < 240) {
    rbox(p, wx, 36, 24, 10, tone("#5B6B3A"), 2);
    rbox(p, wx + 14, 42, 14, 4, tone("#3E4A28"), 1);
    wx += 32;
  }

  // 선반: 가게 간판 모형·내 집 모형·재산
  rbox(p, 196, 80, 112, 5, tone("#7B5636"), 1);
  let sx = 202;
  for (let i = 0; i < it.shops; i++) {
    rbox(p, sx, 62, 22, 18, tone(["#E5483B", "#2F6FA3", "#2FA37A"][i]), 2);
    p.rect(sx + 3, 66, 16, 5, "#F2B705");
    p.rect(sx + 3, 73, 16, 5, "#D8EEF9");
    sx += 26;
  }
  if (it.owner) {
    rbox(p, sx, 70, 18, 10, tone("#F1E3C4"), 1);
    p.rect(sx - 2, 66, 22, 4, "#C2362B");
    p.rect(sx + 2, 62, 14, 4, "#C2362B");
    sx += 24;
  }
  if (it.wealth === 2) {
    rbox(p, sx + 2, 74, 12, 6, tone("#F2B705"), 1);
    disc(p, sx + 8, 68, 5, tone("#F2B705"));
    sx += 20;
  } else if (it.wealth === 1) {
    disc(p, sx + 8, 72, 7, tone("#E8A0B0"));
    sx += 18;
  }

  // 빈 안락의자와 사람이 남긴 흔적
  rbox(p, 130, 92, 56, 36, tone(it.widowed ? "#5B5F6B" : "#B5533C"), 4);
  rbox(p, 122, 106, 12, 24, tone(it.widowed ? "#4B4F5B" : "#9A4330"), 3);
  rbox(p, 182, 106, 12, 24, tone(it.widowed ? "#4B4F5B" : "#9A4330"), 3);
  rbox(p, 134, 110, 48, 18, tone(it.widowed ? "#6B6F7B" : "#C9654C"), 3);
  rbox(p, 96, 140, 140, 32, tone("#B5533C"), 3);
  rbox(p, 104, 146, 124, 20, tone("#D98A5A"), 2);

  // 소품: 지팡이, 기타, 강아지, 화분
  if (it.elder) {
    p.rect(250, 100, 3, 40, "#7A5A3C");
    p.rect(250, 100, 10, 3, "#7A5A3C");
  }
  if (it.guitar) {
    p.rect(284, 100, 3, 28, "#5A3B2A");
    disc(p, 286, 144, 11, tone("#C97A3A"));
    disc(p, 286, 130, 8, tone("#C97A3A"));
    disc(p, 286, 138, 4, tone("#3B2A33"));
  }
  rbox(p, 12, 98, 18, 16, tone("#B5533C"), 2);
  disc(p, 21, 86, 9, tone("#4FAE5F"));
  disc(p, 12, 92, 6, tone("#4FAE5F"));
  disc(p, 30, 92, 6, tone("#4FAE5F"));
  if (it.dog) {
    shadow(p, 262, 168, 18, 4, "#8A5A32");
    rbox(p, 246, 152, 28, 14, tone("#D9A066"), 4);
    rbox(p, 242, 164, 6, 6, tone("#D9A066"), 1);
    rbox(p, 268, 164, 6, 6, tone("#D9A066"), 1);
    disc(p, 246, 150, 8, tone("#D9A066"));
    p.rect(243, 148, 2, 2, "#2A2030");
    rbox(p, 272, 150, 8, 4, tone("#D9A066"), 1);
  }
}
