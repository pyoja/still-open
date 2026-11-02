// 그림체 견본: 둥근 청년 남·여 + 방 하나(320×180). 사람의 한 해 모습이 아니라 "이 방식으로 그리면 이렇게 보인다"는 시안이다.
import type { Painter } from "./painter";
import { disc, drawGrid, rbox, shade, shadow, tone } from "./sprite";

export const ROOM_W = 320;
export const ROOM_H = 180;
export const PERSON_W = 20;
export const PERSON_H = 30;

const c = (s: string) => {
  const l = Math.floor((PERSON_W - s.length) / 2);
  return ".".repeat(l) + s + ".".repeat(PERSON_W - l - s.length);
};
const r = (ch: string, n: number) => ch.repeat(n);

/** 청년 남자. o 테두리 / h·H 머리 / s·S 살색 / e 눈 / b 볼 / m 입 / t·L·T 옷 / p·P 바지 / k 신발 / g 바닥 그림자 */
export const MALE: string[] = [
  c(""),
  c(r("o", 10)),
  c("oo" + "HHH" + r("h", 7) + "oo"),
  c("o" + "HHH" + r("h", 11) + "o"),
  c("o" + r("h", 14) + "o"),
  c("o" + r("h", 4) + r("s", 6) + r("h", 4) + "o"),
  c("o" + "hh" + r("s", 10) + "hh" + "o"),
  c("o" + "h" + r("s", 12) + "h" + "o"),
  c("o" + "sssessssssesss" + "o"),
  c("o" + "sssessssssesss" + "o"),
  c("o" + "ssbbssssssbbss" + "o"),
  c("o" + r("s", 6) + "mm" + r("s", 6) + "o"),
  c("o" + r("s", 11) + "S" + "o"),
  c("ooo" + r("S", 6) + "ooo"),
  c("o" + "ttLL" + r("t", 6) + "Tt" + "o"),
  c("o" + "ttL" + r("t", 10) + "T" + "o"),
  c("o" + "ttL" + r("t", 10) + "T" + "o"),
  c("o" + "ttL" + r("t", 10) + "T" + "o"),
  c("o" + "ss" + r("t", 10) + "ss" + "o"),
  c("o" + r("p", 12) + "o"),
  c("o" + "pppp" + "P" + "oo" + "P" + "pppp" + "o"),
  c("o" + "pppp" + "P" + "oo" + "P" + "pppp" + "o"),
  c("o" + "pppp" + "P" + "oo" + "P" + "pppp" + "o"),
  c("o" + "pppp" + "P" + "oo" + "P" + "pppp" + "o"),
  c("o" + "pppp" + "P" + "oo" + "P" + "pppp" + "o"),
  c("o" + "pppp" + "P" + "oo" + "P" + "pppp" + "o"),
  c("okkkko" + ".." + "okkkko"),
  c("oooooo" + ".." + "oooooo"),
  c(r("g", 14)),
  c(r("g", 8)),
];

/** 청년 여자: 같은 몸에 머리를 길게(얼굴 양옆을 머리색으로) */
export const FEMALE: string[] = MALE.map((row, j) => {
  if (j < 6 || j > 12) return row;
  const a = row.indexOf("o");
  const b = row.lastIndexOf("o");
  const ch = row.split("");
  ch[a + 1] = "h";
  ch[b - 1] = "h";
  if (j === 12) {
    ch[a + 1] = "h";
    ch[b - 1] = "h";
  }
  return ch.join("");
});

const SKIN = { s: "#F6CFA8", S: "#DDA57D", b: "#EE9F93", m: "#B5564C", e: "#2A2030", o: "#4A3128" };

export function maleColors(): Record<string, string> {
  return { ...SKIN, o: "#3B2A33", h: "#5A3B2A", H: "#8A6040", t: "#2FA37A", L: "#5FD0A0", T: "#1E7A59", p: "#3A5A96", P: "#27407A", k: "#3B3040", g: "#7A5A3A" };
}
export function femaleColors(): Record<string, string> {
  return { ...maleColors(), h: "#3A2A3A", H: "#6A4A66", t: "#E07A8E", L: "#F7A5B5", T: "#B5546A", p: "#4A4F7A", P: "#323660" };
}

export function drawPerson(p: Painter, female: boolean, x: number, y: number): void {
  drawGrid(p, female ? FEMALE : MALE, female ? femaleColors() : maleColors(), x, y);
}

const WALL = "#EAD8B8";

/** 아늑한 방: 커튼 달린 창, 액자, 시계, 선반, 기타, 소파, 러그, 화분, 강아지, 사람 둘 */
export function drawRoom(p: Painter): void {
  // 벽지 줄무늬 + 걸레받이
  p.rect(0, 0, ROOM_W, 116, WALL);
  for (let x = 0; x < ROOM_W; x += 16) p.rect(x, 0, 8, 116, "#E4D0AD");
  p.rect(0, 108, ROOM_W, 8, "#8A5A3A");
  p.rect(0, 108, ROOM_W, 1, "#A9744E");
  // 마루: 줄과 이음새
  p.rect(0, 116, ROOM_W, ROOM_H - 116, "#C58B52");
  for (let y = 116; y < ROOM_H; y += 10) {
    p.rect(0, y, ROOM_W, 1, "#A56F3F");
    const off = ((y / 10) * 37) % 60;
    for (let x = off; x < ROOM_W; x += 60) p.rect(x, y, 1, 10, "#A56F3F");
  }
  // 천장 등
  p.rect(160, 0, 1, 8, "#5A4030");
  disc(p, 160, 12, 6, tone("#F2D36B"));
  // 창문
  rbox(p, 36, 18, 68, 62, tone("#7B5636"), 2);
  p.rect(41, 23, 58, 52, "#9FD3F0");
  p.rect(41, 23, 58, 14, "#B7E0F5");
  disc(p, 82, 40, 7, tone("#FFD84D"));
  rbox(p, 48, 52, 24, 8, tone("#FFFFFF"), 2);
  rbox(p, 56, 46, 16, 8, tone("#FFFFFF"), 2);
  p.rect(69, 23, 2, 52, "#7B5636");
  p.rect(41, 48, 58, 2, "#7B5636");
  // 커튼
  rbox(p, 28, 14, 16, 70, tone("#D96B6B"), 2);
  rbox(p, 96, 14, 16, 70, tone("#D96B6B"), 2);
  for (const x of [33, 38, 101, 106]) p.rect(x, 20, 1, 58, "#B04F55");
  p.rect(22, 12, 96, 4, "#5A4030");
  // 햇빛 무늬
  for (let i = 0; i < 18; i++) p.glow(48 + i * 3, 118 + i, 44, 3, 0.18);
  // 액자 셋과 시계
  rbox(p, 136, 22, 26, 32, tone("#7B5636"), 2);
  p.rect(140, 26, 18, 24, "#F3E6CF");
  disc(p, 146, 36, 3, tone("#F6CFA8"));
  disc(p, 153, 38, 3, tone("#F6CFA8"));
  p.rect(143, 42, 14, 6, "#2FA37A");
  rbox(p, 170, 28, 22, 18, tone("#7B5636"), 2);
  p.rect(174, 32, 14, 10, "#8FC5E8");
  p.rect(174, 38, 14, 4, "#6DAF6B");
  rbox(p, 142, 60, 14, 12, tone("#7B5636"), 1);
  p.rect(145, 63, 8, 6, "#E9B8B8");
  disc(p, 222, 34, 10, tone("#FFFFFF"));
  p.rect(222, 28, 1, 6, "#3B2A33");
  p.rect(222, 34, 5, 1, "#3B2A33");
  // 선반과 책, 화분
  rbox(p, 212, 62, 88, 5, tone("#7B5636"), 1);
  const books = ["#E5483B", "#2F6FA3", "#F2B705", "#2FA37A", "#8A5CA8"];
  books.forEach((col, i) => rbox(p, 218 + i * 7, 48, 6, 14, tone(col), 1));
  rbox(p, 280, 52, 12, 10, tone("#B5533C"), 1);
  disc(p, 286, 48, 5, tone("#4FAE5F"));
  disc(p, 281, 51, 3, tone("#4FAE5F"));
  disc(p, 291, 51, 3, tone("#4FAE5F"));
  // 기타(벽에 기대어)
  p.rect(274, 76, 3, 30, "#5A3B2A");
  disc(p, 276, 96, 11, tone("#C97A3A"));
  disc(p, 276, 82, 8, tone("#C97A3A"));
  disc(p, 276, 90, 4, tone("#3B2A33"));
  // 소파
  rbox(p, 118, 84, 104, 18, tone("#4F78A8"), 3);
  rbox(p, 112, 96, 116, 30, tone("#5B87BB"), 4);
  rbox(p, 124, 98, 44, 18, tone("#6C97C8"), 3);
  rbox(p, 172, 98, 44, 18, tone("#6C97C8"), 3);
  rbox(p, 106, 98, 10, 28, tone("#4F78A8"), 3);
  rbox(p, 224, 98, 10, 28, tone("#4F78A8"), 3);
  // 러그
  rbox(p, 92, 138, 140, 36, tone("#B5533C"), 3);
  rbox(p, 100, 144, 124, 24, tone("#D98A5A"), 2);
  for (let x = 108; x < 218; x += 10) p.rect(x, 154, 4, 4, "#B5533C");
  // 화분
  rbox(p, 12, 98, 18, 16, tone("#B5533C"), 2);
  disc(p, 21, 86, 9, tone("#4FAE5F"));
  disc(p, 12, 92, 6, tone("#4FAE5F"));
  disc(p, 30, 92, 6, tone("#4FAE5F"));
  // 강아지
  shadow(p, 262, 158, 18, 4, "#9A6A3E");
  rbox(p, 246, 142, 28, 14, tone("#D9A066"), 4);
  rbox(p, 242, 154, 6, 6, tone("#D9A066"), 1);
  rbox(p, 268, 154, 6, 6, tone("#D9A066"), 1);
  disc(p, 246, 140, 8, tone("#D9A066"));
  disc(p, 239, 134, 3, tone(shade("#D9A066", 0.7)));
  p.rect(243, 138, 2, 2, "#2A2030");
  p.rect(238, 142, 3, 2, "#2A2030");
  rbox(p, 272, 140, 8, 4, tone("#D9A066"), 1);
  // 사람 둘 (발밑 그림자 포함)
  drawPerson(p, false, 140, 124);
  drawPerson(p, true, 176, 124);
}
