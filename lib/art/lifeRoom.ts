// 결말 "삶이 남긴 방": 한 인생의 기록으로 방의 소품을 채운다(2026-11-17 E, intent/fourth-play-28.md D9).
// 결혼, 자녀, 집, 학력, 군복무, 재산에 더해 다닌 회사(사원증), 가게 간판, 함께한 사람(연인, 친구 사진 액자), 취미, 반려동물,
// 은퇴와 연금, 자동차를 그린다. 값은 모두 Life와 그 기록(belongOf)에서 온다. 지어낸 분위기 소품은 두지 않는다(창가 화분만).
// 같은 인생이면 같은 방이고, 색은 회사와 가게 이름에서 정한다(난수 없음).
import { belongOf } from "../life/belong";
import type { Life } from "../life/simulate";
import type { HomeArt } from "./home";
import { avatarSize, drawAvatar, type Sex, type Stage } from "./avatar";
import type { Painter } from "./painter";
import { PET_BOX, drawPet, petVariant } from "./pets";
import { disc, rbox, shade, shadow, tone } from "./sprite";

export const LIFEROOM_W = 320;
export const LIFEROOM_H = 180;

export type HobbyKind = "hike" | "camera" | "ball" | "music" | "books";
export type PetArt = "dog" | "cat" | "bird" | "rabbit" | "fish";

export interface RoomItems {
  home: HomeArt;
  owner: boolean;
  married: boolean;
  divorced: boolean;
  widowed: boolean;
  kids: number;
  college: boolean;
  military: boolean;
  wealth: 0 | 1 | 2;
  elder: boolean;
  /** 다닌 회사의 사원증(다닌 차례, 많아야 4개). color는 회사 이름에서 */
  companies: { color: string; boss: boolean }[];
  /** 운영한 가게 간판(많아야 3개). 문을 닫은 가게는 불 꺼진 간판 */
  shops: { color: string; closed: boolean }[];
  /** 결혼하지 않고 사귄 사람이 있었다(연인 사진) */
  lover: boolean;
  /** 이름 있는 친구가 있었다(친구와 찍은 사진) */
  friend: boolean;
  /** 같이 일한 동료나 군대 전우가 있었다(단체 사진) */
  coworker: boolean;
  pet: { kind: PetArt; gone: boolean; variant: number } | null;
  hobbies: HobbyKind[];
  retired: boolean;
  /** 국민연금을 받았다(연금 증서) */
  pension: boolean;
  car: boolean;
}

const PALETTE = ["#E5483B", "#2F6FA3", "#2FA37A", "#8E5BB5", "#E08A2E", "#1F8A99", "#C23B6E", "#5A6B2E"];
const nameColor = (name: string) => {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619) >>> 0;
  return PALETTE[h % PALETTE.length];
};
const HOBBY_ART: Record<string, HobbyKind> = {
  등산: "hike", 산악회: "hike", 사진: "camera", 풋살: "ball", "운동 수업": "ball", "운동 동호회": "ball",
  동아리: "music", 동호회: "music", "취미 활동": "books", "새 취미": "books", "복지관 수업": "books",
};
const PET_ART: Record<string, PetArt> = { 강아지: "dog", 고양이: "cat", 앵무새: "bird", 토끼: "rabbit", 물고기: "fish" };

export function roomItems(life: Life): RoomItems {
  const last = life.rows[life.rows.length - 1];
  const owner = life.rows.some((r) => r.owner);
  const assets = last?.assets ?? 0;
  const b = belongOf(life.rows, life.cast, life.seed);
  const companies: string[] = [];
  let boss = "";
  for (const r of life.rows) {
    if (r.status !== "job" || !r.company) continue;
    if (!companies.includes(r.company)) companies.push(r.company);
    if (r.rank === "부장" || r.rank === "차장") boss = r.company;
  }
  const hobbies = [...new Set(b.hobbies.map((h) => HOBBY_ART[h.name]).filter(Boolean))].slice(0, 2);
  return {
    home: owner ? (life.quintile >= 4 ? "apartment" : "house") : life.quintile <= 2 ? "basement" : "villa",
    owner,
    married: life.marriages.length > 0,
    divorced: life.divorces.length > 0,
    widowed: last?.marital === "widowed",
    kids: Math.min(life.births.filter((b) => b.diedAt === undefined).length, 4),
    college: life.rows.some((r) => r.status === "college"),
    military: life.rows.some((r) => r.status === "military"),
    wealth: assets >= 100000 ? 2 : assets >= 20000 ? 1 : 0,
    elder: life.deathAge >= 70,
    companies: companies.slice(-4).map((n) => ({ color: nameColor(n), boss: n === boss })),
    shops: life.shops.slice(-3).map((s) => ({ color: nameColor(s.name), closed: s.closed })),
    lover: life.marriages.length === 0 && life.rows.some((r) => r.people?.some((p) => p.rel === "연인")),
    friend: life.cast.some((c) => c.role === "친구"),
    coworker: life.cast.some((c) => c.role === "동기" || c.role === "전우" || c.role === "선배"),
    pet: life.pet && PET_ART[life.pet] ? { kind: PET_ART[life.pet], gone: b.pet?.goneAt !== undefined, variant: petVariant(life.seed) } : null,
    hobbies,
    retired: last?.status === "retired",
    pension: life.rows.some((r) => (r.money?.pension ?? 0) > 0),
    car: b.items.some((x) => x.id === "car"),
  };
}

const HOBBY_NAME: Record<HobbyKind, string> = { hike: "등산 배낭", camera: "사진기", ball: "공", music: "기타", books: "배우던 책" };
const PET_NAME: Record<PetArt, string> = { dog: "강아지", cat: "고양이", bird: "새장", rabbit: "토끼", fish: "어항" };

/** 스크린 리더용 설명 */
export function roomCaption(it: RoomItems): string {
  const parts = [
    it.married ? (it.widowed ? "영정 옆의 결혼사진" : it.divorced ? "뒤집어 놓은 결혼사진" : "결혼사진") : "",
    it.lover ? "옛 연인과 찍은 사진" : "",
    it.kids ? `자녀 ${it.kids}명의 가족사진` : "",
    it.friend ? "친구와 찍은 사진" : "",
    it.coworker ? "동료들과 찍은 단체 사진" : "",
    it.companies.length ? `다닌 회사 ${it.companies.length}곳의 사원증` : "",
    it.shops.length ? `가게 ${it.shops.length}곳의 간판${it.shops.some((s) => s.closed) ? "(불 꺼진 간판 포함)" : ""}` : "",
    it.college ? "졸업장" : "",
    it.military ? "군모" : "",
    it.owner ? "내 집 모형" : "세 들어 살던 방",
    it.wealth === 2 ? "금괴" : it.wealth === 1 ? "저금통" : "",
    it.pension ? "연금 증서" : "",
    it.retired ? "은퇴 기념패" : "",
    it.car ? "자동차 열쇠" : "",
    ...it.hobbies.map((h) => HOBBY_NAME[h]),
    it.pet ? (it.pet.gone ? `${PET_NAME[it.pet.kind]} 사진` : PET_NAME[it.pet.kind]) : "",
    it.elder ? "지팡이" : "",
  ].filter(Boolean);
  return `삶이 남긴 방: ${parts.join(", ")}`;
}

const WALL: Record<HomeArt, string> = { basement: "#D6CFBC", villa: "#EAD8B8", apartment: "#F1E9DA", house: "#E3CDA2" };
const FLOOR: Record<HomeArt, string> = { basement: "#A58F6E", villa: "#BD9468", apartment: "#C9A57A", house: "#A98358" };
const SKIN = ["#F6CFA8", "#E9B48A", "#D9A47E"];

function frame(p: Painter, x: number, y: number, w: number, h: number, inner = "#F3E6CF") {
  rbox(p, x, y, w, h, tone("#7B5636"), 2);
  p.rect(x + 3, y + 3, w - 6, h - 6, inner);
}
/** 액자 속 사람 둘(얼굴과 옷) */
function twoPeople(p: Painter, x: number, y: number, a: string, b: string) {
  disc(p, x + 6, y + 6, 3, tone(SKIN[0]));
  disc(p, x + 14, y + 6, 3, tone(SKIN[1]));
  p.rect(x + 3, y + 10, 6, 7, a);
  p.rect(x + 11, y + 10, 6, 7, b);
}

/** 취미 물건을 바닥 앞쪽(아래 끝 y=162)에서 벽 밑(아래 끝 y=124)으로 올리는 칸 수 */
export const HOBBY_LIFT = 55;

function drawHobby(p: Painter, h: HobbyKind, x: number) {
  if (h === "hike") {
    rbox(p, x, 132, 16, 22, tone("#3F7A4A"), 3);
    rbox(p, x + 3, 140, 10, 8, tone("#2E5C37"), 1);
    p.rect(x + 2, 128, 12, 4, "#C2362B");
  } else if (h === "camera") {
    rbox(p, x - 2, 146, 22, 4, tone("#7B5636"), 1); // 작은 탁자
    p.rect(x + 2, 150, 2, 10, "#5E422A");
    p.rect(x + 14, 150, 2, 10, "#5E422A");
    rbox(p, x, 136, 18, 10, tone("#2B3140"), 2);
    disc(p, x + 9, 141, 3, tone("#8C939E"));
    p.rect(x + 2, 134, 5, 2, "#2B3140");
  } else if (h === "ball") {
    disc(p, x + 8, 150, 8, tone("#F7F7F4"));
    p.rect(x + 6, 147, 4, 4, "#2B3140");
    p.rect(x + 2, 151, 3, 2, "#2B3140");
    p.rect(x + 12, 152, 3, 2, "#2B3140");
  } else if (h === "music") {
    p.rect(x + 7, 112, 3, 28, "#5A3B2A");
    disc(p, x + 9, 152, 10, tone("#C97A3A"));
    disc(p, x + 9, 140, 7, tone("#C97A3A"));
    disc(p, x + 9, 147, 3, tone("#3B2A33"));
  } else {
    rbox(p, x, 150, 20, 5, tone("#2F6FA3"), 1);
    rbox(p, x + 2, 145, 18, 5, tone("#E5483B"), 1);
    rbox(p, x + 1, 140, 16, 5, tone("#F2B705"), 1);
  }
}

/** 방 안에 선 사람(9차 N6: 액자 속 얼굴이 아니라 이야기 장면처럼 전신 캐릭터로). gone이면 빛바랜 모습 */
export interface RoomPerson { stage: Stage; sex: Sex; seed: number; gone: boolean }

/** 그림을 k배로 키워 (ox, oy)에 놓는 붓. 모서리를 반올림해 틈 없이 메운다 */
export function scaledPainter(p: Painter, k: number, ox: number, oy: number): Painter {
  const X = (v: number) => Math.round(ox + v * k), Y = (v: number) => Math.round(oy + v * k);
  // 눈 같은 한 칸짜리 점은 위치의 홀짝에 따라 1칸 또는 2칸으로 갈려 짝눈이 됐다(12차). 한 칸짜리는 늘 같은 크기로 그린다.
  // 반올림(1.25배면 1칸)으로 줄이면 네 칸마다 틈이 생겨 사람에 격자 줄이 비쳤다(2026-12-02). 올림으로 틈을 덮는다(왼쪽 위부터 찍으니 넘친 칸은 다음 점이 덮는다)
  const W = (x: number, w: number) => (w <= 1 ? Math.ceil(w * k) : X(x + w) - X(x));
  const H = (y: number, h: number) => (h <= 1 ? Math.ceil(h * k) : Y(y + h) - Y(y));
  return {
    width: p.width, height: p.height,
    rect: (x, y, w, h, c) => p.rect(X(x), Y(y), W(x, w), H(y, h), c),
    glow: (x, y, w, h, a) => p.glow(X(x), Y(y), X(x + w) - X(x), Y(y + h) - Y(y), a),
  };
}

/** 사람 줄의 간격과 왼쪽 시작점. 반려동물이 서는 오른쪽 petW만큼은 비워 둔다(시험이 줄 오른쪽 끝을 지킨다) */
export function peopleRow(n: number, petW: number) {
  const avail = LIFEROOM_W - petW;
  const step = Math.min(52, (avail - 24) / n);
  return { step, x0: (avail - step * n) / 2, avail };
}

/** 두 배로 그린 어른 한 명의 그림 폭(점). 한 줄 간격이 이보다 좁으면 팔이 겹친다 */
export const PERSON_SPAN = 40;
/** 뒷줄 발끝이 앞줄보다 올라가는 높이(점). 뒷사람 얼굴이 앞사람 어깨 위로 보인다 */
const BACK_LIFT = 26;

/** 사람마다 설 자리(가운데 x, 뒷줄인지). 붐비면 가족사진처럼 두 줄로, 큰 사람이 뒤에 앞사람 사이로 선다(2026-12-10) */
export function peopleSpots(heights: number[], petW: number): { cx: number; back: boolean }[] {
  const n = heights.length;
  const one = peopleRow(n, petW);
  if (one.step >= PERSON_SPAN) return heights.map((_, i) => ({ cx: one.x0 + one.step * (i + 0.5), back: false }));
  const nBack = Math.floor(n / 2);
  const tall = new Set(heights.map((h, i) => [h, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, nBack).map(([, i]) => i));
  const slots = n - nBack + (n % 2 === 0 ? 0.5 : 0); // 짝수면 뒷줄이 반 칸 더 나간다
  const step = Math.min(52, (one.avail - 24) / slots);
  const x0 = (one.avail - step * slots) / 2;
  let f = 0, r = 0;
  return heights.map((_, i) => tall.has(i) ? { cx: x0 + step * (r++ + 1), back: true } : { cx: x0 + step * (f++ + 0.5), back: false });
}

/** 바닥에 사람들을 가로로 고르게 세운다. 앞줄 발끝은 바닥 아래쪽(y=176)에 맞춘다. 먼저 떠난 사람도 똑같이 그린다(11차 N5) */
function drawPeople(p: Painter, people: RoomPerson[], petW = 0) {
  if (people.length === 0) return;
  const k = 2; // 방(320칸)은 이야기 장면(160칸)의 두 배라, 같은 크기로 보이게 두 배로 그린다(2026-12-10)
  const spots = peopleSpots(people.map((m) => avatarSize(m.stage).h), petW);
  // 뒷줄을 먼저 그려야 앞사람이 앞에 온다
  for (const back of [true, false]) people.forEach((m, i) => {
    if (spots[i].back !== back) return;
    const s = avatarSize(m.stage);
    const w = s.w * k, h = s.h * k;
    const foot = back ? 176 - BACK_LIFT : 176;
    const x = Math.round(spots[i].cx - w / 2), y = Math.round(foot - h);
    shadow(p, x + Math.floor(w / 2), foot - 1, Math.floor(w / 2) + 2, 2, "#7A5A3C");
    drawAvatar(scaledPainter(p, k, x, y), 0, 0, m.stage, m.sex, m.seed);
  });
}

export function drawLifeRoom(p: Painter, it: RoomItems, people: RoomPerson[] = [], tMs = 0): void {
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
  rbox(p, 14, 16, 50, 50, tone("#7B5636"), 2);
  p.rect(19, 21, 40, 40, "#F3B98A");
  p.rect(19, 21, 40, 14, "#F7D2A8");
  disc(p, 46, 48, 7, tone("#FFB45A"));
  p.rect(38, 21, 2, 40, "#7B5636");
  p.rect(19, 40, 40, 2, "#7B5636");
  for (let i = 0; i < 16; i++) p.glow(22 + i * 3, 118 + i, 36, 3, 0.2);

  // 벽 위 줄: 사진 액자(결혼, 연인, 가족, 친구, 떠난 반려동물), 졸업장, 군모
  let wx = 74;
  const room = (w: number) => wx + w <= 314;
  if (it.married) {
    frame(p, wx, 12, 26, 30);
    twoPeople(p, wx + 3, 15, "#F7F7F4", "#2B3140");
    if (it.divorced && !it.widowed) p.rect(wx + 3, 15, 20, 24, "#8C7A62"); // 뒤집어 놓은 액자
    if (it.widowed) { p.rect(wx + 1, 14, 6, 2, "#1A1F26"); p.rect(wx + 3, 16, 6, 2, "#1A1F26"); }
    wx += 31;
  }
  if (it.lover && room(24)) {
    frame(p, wx, 16, 24, 26, "#F2D7DC");
    twoPeople(p, wx + 2, 19, "#C23B6E", "#2F6FA3");
    disc(p, wx + 12, 37, 2, tone("#E5483B"));
    wx += 29;
  }
  if (it.kids > 0 && room(18 + it.kids * 7)) {
    const w = 18 + it.kids * 7;
    frame(p, wx, 16, w, 26);
    for (let i = 0; i < it.kids + 2; i++) disc(p, wx + 6 + i * ((w - 12) / (it.kids + 1)), 27, i < 2 ? 3 : 2, tone(SKIN[i % 3]));
    p.rect(wx + 4, 33, w - 8, 6, "#2FA37A");
    wx += w + 5;
  }
  if (it.friend && room(22)) {
    frame(p, wx, 18, 22, 22, "#DCEBF2");
    twoPeople(p, wx + 1, 19, "#E08A2E", "#2FA37A");
    wx += 27;
  }
  if (it.coworker && room(24)) {
    frame(p, wx, 20, 24, 20, "#E4E6D4");
    for (let i = 0; i < 4; i++) disc(p, wx + 6 + i * 4, 28, 2, tone(SKIN[i % 3]));
    p.rect(wx + 4, 32, 16, 4, "#5A6B2E");
    wx += 29;
  }
  if (it.pet?.gone && room(18)) {
    frame(p, wx, 22, 18, 18, "#EDE3CF");
    disc(p, wx + 9, 31, 4, tone({ cat: "#8C8C94", fish: "#F28C28", dog: "#D9A066", rabbit: "#B9A99A", bird: "#6FB7E9" }[it.pet.kind]));
    wx += 23;
  }
  if (it.college && room(26)) {
    rbox(p, wx, 20, 26, 16, tone("#F7F7F4"), 1);
    p.rect(wx + 4, 25, 18, 1, "#8C939E");
    p.rect(wx + 4, 29, 12, 1, "#8C939E");
    disc(p, wx + 20, 32, 3, tone("#C2362B"));
    wx += 31;
  }
  if (it.military && room(24)) {
    rbox(p, wx, 26, 22, 10, tone("#5B6B3A"), 2);
    rbox(p, wx + 12, 32, 12, 4, tone("#3E4A28"), 1);
    wx += 27;
  }

  // 벽 아래 줄 왼쪽: 걸이에 건 사원증(다닌 회사마다 하나, 오래 다닌 곳의 높은 직급은 금색 줄), 자동차 열쇠
  rbox(p, 74, 50, 118, 3, tone("#7B5636"), 1);
  let bx = 80;
  for (const c of it.companies) {
    p.rect(bx + 5, 53, 1, 8, c.boss ? "#F2B705" : c.color);
    p.rect(bx + 10, 53, 1, 8, c.boss ? "#F2B705" : c.color);
    rbox(p, bx + 2, 60, 12, 17, tone("#F7F7F4"), 1);
    p.rect(bx + 2, 60, 12, 4, c.color);
    p.rect(bx + 5, 66, 6, 5, "#C9CED6");
    p.rect(bx + 4, 73, 8, 1, "#8C939E");
    bx += 20;
  }
  if (it.car) {
    p.rect(bx + 6, 53, 1, 6, "#8C939E");
    rbox(p, bx + 3, 59, 8, 6, tone("#2B3140"), 1);
    p.rect(bx + 6, 65, 2, 6, "#C9CED6");
  }

  // 선반: 가게 간판, 내 집 모형, 재산, 연금 증서, 은퇴 기념패
  rbox(p, 196, 80, 118, 5, tone("#7B5636"), 1);
  let sx = 200;
  for (const s of it.shops) {
    rbox(p, sx, 62, 22, 18, tone(s.closed ? "#6B6F7B" : s.color), 2);
    p.rect(sx + 3, 66, 16, 5, s.closed ? "#8C939E" : "#F2B705");
    p.rect(sx + 3, 73, 16, 5, s.closed ? "#5B5F6B" : "#D8EEF9");
    if (!s.closed) p.glow(sx + 1, 63, 20, 8, 0.25);
    sx += 25;
  }
  if (it.owner) {
    rbox(p, sx, 70, 18, 10, tone("#F1E3C4"), 1);
    p.rect(sx - 2, 66, 22, 4, "#C2362B");
    p.rect(sx + 2, 62, 14, 4, "#C2362B");
    sx += 23;
  }
  if (it.wealth === 2 && sx <= 296) {
    rbox(p, sx, 74, 14, 6, tone("#F2B705"), 1);
    rbox(p, sx + 3, 69, 8, 5, tone("#F2B705"), 1);
    sx += 18;
  } else if (it.wealth === 1 && sx <= 296) {
    disc(p, sx + 7, 73, 6, tone("#E8A0B0"));
    sx += 16;
  }
  if (it.pension && sx <= 300) {
    rbox(p, sx, 68, 12, 12, tone("#F7F7F4"), 1);
    p.rect(sx + 2, 71, 8, 1, "#2F6FA3");
    p.rect(sx + 2, 74, 6, 1, "#2F6FA3");
    sx += 15;
  }
  if (it.retired && sx <= 300) {
    rbox(p, sx, 64, 12, 16, tone("#7B5636"), 1);
    p.rect(sx + 2, 67, 8, 7, "#F2B705");
  }

  // 빈 안락의자와 깔개
  rbox(p, 130, 92, 56, 36, tone(it.widowed ? "#5B5F6B" : "#B5533C"), 4);
  rbox(p, 122, 106, 12, 24, tone(it.widowed ? "#4B4F5B" : "#9A4330"), 3);
  rbox(p, 182, 106, 12, 24, tone(it.widowed ? "#4B4F5B" : "#9A4330"), 3);
  rbox(p, 134, 110, 48, 18, tone(it.widowed ? "#6B6F7B" : "#C9654C"), 3);
  rbox(p, 96, 140, 140, 32, tone("#B5533C"), 3);
  rbox(p, 104, 146, 124, 20, tone("#D98A5A"), 2);

  // 바닥: 취미 물건(왼쪽), 지팡이, 지금 함께 사는 반려동물(오른쪽), 창가 화분.
  // 취미 물건과 지팡이는 벽에 붙여 세운다. 바닥 앞쪽에 두면 앞줄 사람과 겹쳤다(2026-12-02)
  const back = scaledPainter(p, 1, 0, -HOBBY_LIFT);
  it.hobbies.forEach((h, i) => drawHobby(back, h, 24 + i * 30));
  if (it.elder) {
    p.rect(188, 74, 3, 34, "#7A5A3C"); // 선반 왼쪽 빈 벽
    p.rect(188, 74, 8, 3, "#7A5A3C");
  }
  rbox(p, 2, 98, 14, 14, tone("#B5533C"), 2);
  disc(p, 9, 88, 7, tone("#4FAE5F"));
  disc(p, 3, 93, 5, tone("#4FAE5F"));
  disc(p, 15, 93, 5, tone("#4FAE5F"));
  const petW = it.pet ? PET_BOX[it.pet.kind].w * 2 + 8 : 0;
  drawPeople(p, people, petW);
  // 반려동물은 먼저 떠났어도 마지막으로 살던 집에서는 살아 있는 모습으로 움직인다(11차 N5). 사람들 앞에 그린다
  if (it.pet) drawPet(p, it.pet.kind, LIFEROOM_W - 6 - PET_BOX[it.pet.kind].w * 2, 168, tMs, it.pet.variant, 2);
}
