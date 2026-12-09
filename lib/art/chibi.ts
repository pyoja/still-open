// 꼬마 모양(2~2.5등신) 청년 시험 2차(2026-12-10, 사장님 평가: 비율은 깔끔하나 귀엽지 않음).
// 24x34칸, 머리 15칸(2.3등신). 네모 점 눈 둘(2x2), 작은 입, 볼 한 점씩. 칠한 뒤 바깥 테두리는 자동으로 둘렀고 팔과 다리는 한 칸 띄워 따로 보인다. 테두리는 검정 대신 짙은 갈색 한 색.
// 한 사람 8색: o 테두리·눈·입 / s·d 살색 밝음·어두움 / c 볼 / h 머리 / t·T 윗옷 밝음·어두움 / p 아래옷. 빛은 왼쪽 위.
import type { Painter } from "./painter";
import { drawGrid } from "./sprite";
import type { Sex } from "./avatar";

export const CHIBI_W = 24;
export const CHIBI_H = 34;
/** 머리(테두리 포함) 높이. 키 34칸에 대해 15칸이라 2.3등신 */
export const CHIBI_HEAD = 15;

export const CHIBI_MALE: string[] = [
  ".......oooooooooo.......",
  "......ohhhhhhhhhho......",
  ".....ohhhhhhhhhhhho.....",
  "....ohhhhhhhhhhhhhho....",
  "....ohhhhhhhhhhhhhho....",
  "....ohhhhhhhhhhhhhho....",
  "....ohhhhhhhhhhhhhho....",
  "....ohhhsssssssshhho....",
  "....osssoossssoossdo....",
  "....osssoossssoossdo....",
  "....osssssssssssssdo....",
  "....osccssssssssccdo....",
  "....ossssssoosssssdo....",
  "....odssssssssssssdo....",
  ".....oddssssssssddo.....",
  ".....oootttttttTooo.....",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....osdopppppppposdo....",
  "....oddoppppppppoddo....",
  ".....oooppppppppooo.....",
  ".......opppoopppo.......",
  ".......opppoopppo.......",
  ".......opppoopppo.......",
  ".......opppoopppo.......",
  ".......opppoopppo.......",
  ".......opppoopppo.......",
  "......oooooooooooo......",
  "......oooooooooooo......",
  ".......oooo..oooo.......",
];

export const CHIBI_FEMALE: string[] = [
  ".......oooooooooo.......",
  "......ohhhhhhhhhho......",
  ".....ohhhhhhhhhhhho.....",
  "....ohhhhhhhhhhhhhho....",
  "....ohhhhhhhhhhhhhho....",
  "....ohhhhhhhhhhhhhho....",
  "..ooohhhhhhhhhhhhhhooo..",
  ".ohhhhhhsssssssshhhhhho.",
  ".ohhhhhsoossssooshhhhho.",
  ".ohhhhhsoossssooshhhhho.",
  ".ohhhhhsssssssssshhhhho.",
  ".ohhhhccsssssssscchhhho.",
  ".ohhhhhssssoosssshhhhho.",
  ".ohhhdssssssssssssdhhho.",
  "..ohooddssssssssddooho..",
  "...o.oootttttttTooo.o...",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....otTotttttttTotTo....",
  "....osdopppppppposdo....",
  "....oddppppppppppddo....",
  ".....ooppppppppppoo.....",
  "......oppppppppppo......",
  ".......ossdoossdo.......",
  ".......ossdoossdo.......",
  ".......ossdoossdo.......",
  ".......ossdoossdo.......",
  ".......ossdoossdo.......",
  "......oooooooooooo......",
  "......oooooooooooo......",
  ".......oooo..oooo.......",
];

export interface ChibiLook { hair: string; top: { light: string; dark: string }; bottom: string }
export const CHIBI_OUTLINE = "#4A2E2A";
export const CHIBI_SKIN = { light: "#F6C9A4", dark: "#DB9C76" };
export const CHIBI_CHEEK = "#EE8E7C";
export const CHIBI_LOOK: Record<Sex, ChibiLook> = {
  male: { hair: "#5A3A2A", top: { light: "#4F7FC0", dark: "#34599A" }, bottom: "#5E6573" },
  female: { hair: "#8A5230", top: { light: "#EE8FA4", dark: "#C0607A" }, bottom: "#7A5AA6" },
};

export function chibiColors(look: ChibiLook): Record<string, string> {
  return { o: CHIBI_OUTLINE, s: CHIBI_SKIN.light, d: CHIBI_SKIN.dark, c: CHIBI_CHEEK, h: look.hair, t: look.top.light, T: look.top.dark, p: look.bottom };
}

/** 꼬마 모양 청년을 (x, y)에 그린다. 키 CHIBI_H칸, 폭 CHIBI_W칸. */
export function drawChibi(p: Painter, sex: Sex, x: number, y: number, look: ChibiLook = CHIBI_LOOK[sex]): void {
  drawGrid(p, sex === "male" ? CHIBI_MALE : CHIBI_FEMALE, chibiColors(look), x, y);
}
