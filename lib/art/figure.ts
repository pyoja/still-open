// 손으로 찍은 사람 그림(시험 1차, 청년 남·여 서 있는 자세만). 18~20칸 격자, 빛은 왼쪽 위, 테두리 한 색, 사람당 8색 이하.
// o 테두리(눈도) / s·d 살색 밝음·어두움 / h 머리 / t·T 윗옷 밝음·어두움 / p·P 아래옷 밝음·어두움
// 팔과 다리는 몸통과 따로 테두리를 두르고, 팔뚝 아래는 몸에서 한 칸 떼어 그렸다.
import type { Painter } from "./painter";
import { drawGrid } from "./sprite";
import { CLOTH, HAIR, OUTLINE, SKIN_PAIR, type Pair } from "./pal";
import type { Sex, Stage } from "./avatar";

export const FIG_W = 20;
export const FIG_H = 40;

/** 몸 전체 키에 대한 머리 높이 비율(머리 칸수 : 키 칸수). 청년 1:4가 시험 대상이고 나머지 나이는 다음 단계에서 쓴다. */
export const HEAD_RATIO: Record<Stage, number> = { baby: 2, toddler: 2.5, child: 3, teen: 3.6, young: 4, middle: 4.2, elder: 4.3 };

export const YOUNG_MALE: string[] = [
  ".......oooooo.......",
  "......ohhhhhho......",
  ".....ohhhhhhhho.....",
  ".....ohhhhhhhho.....",
  ".....ohhhssssdo.....",
  ".....ohsossosdo.....",
  ".....ossossosdo.....",
  ".....osssddssdo.....",
  "......osssssdo......",
  ".......oooooo.......",
  ".......osssdo.......",
  "....oooottttoooo....",
  "..ottttttttttTTTTo..",
  ".ottootttttttTooTTo.",
  ".ottootttttttTooTTo.",
  ".ottootttttttTooTTo.",
  ".ottootttttttTooTTo.",
  ".ottootttttttTooTTo.",
  "otto.otttttttTo.oTTo",
  "otto.otttttttTo.oTTo",
  "otto.otttttttTo.oTTo",
  "otto.otttttttTo.oTTo",
  "osso.opppppppPo.oddo",
  "oooo.opppppppPo.oooo",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  ".....oppPooppPo.....",
  "....oPPPPooPPPPo....",
  "....oooooooooooo....",
];

export const YOUNG_FEMALE: string[] = [
  ".......oooooo.......",
  "......ohhhhhho......",
  ".....ohhhhhhhho.....",
  ".....ohhhhhhhho.....",
  ".....ohhhssshho.....",
  ".....ohsossosho.....",
  ".....ohsossosho.....",
  ".....ohssddssho.....",
  "......osssssdo......",
  ".....ohooooooho.....",
  "....ohhosssdohho....",
  "....ohhottttohho....",
  "...othhtttttthhTo...",
  "...ottotttttToTTo...",
  "...ottotttttToTTo...",
  "...ottotttttToTTo...",
  "...ottotttttToTTo...",
  "...ottotttttToTTo...",
  ".otto.otttttTo.oTTo.",
  ".otto.otttttTo.oTTo.",
  ".otto.otttttTo.oTTo.",
  ".osso.otttttTo.oddo.",
  ".oooo.opppppPo.oooo.",
  ".....opppppppPo.....",
  "....opppppppppPo....",
  "....opppppppppPo....",
  "...opppppppppppPo...",
  "...opppppppppppPo...",
  "...oPPPPPPPPPPPPo...",
  "...oooooooooooooo...",
  "......ossoosdo......",
  "......ossoosdo......",
  "......ossoosdo......",
  "......ossoosdo......",
  "......ossoosdo......",
  "......ossoosdo......",
  "......ossoosdo......",
  "......ossoosdo......",
  "......oooooooo......",
  ".....oooooooooo.....",
];

export interface FigureLook { hair: string; top: Pair; bottom: Pair }
export const YOUNG_LOOK: Record<Sex, FigureLook> = {
  male: { hair: HAIR.black, top: CLOTH.navy, bottom: CLOTH.charcoal },
  female: { hair: HAIR.brown, top: CLOTH.pink, bottom: CLOTH.plum },
};

export function figureColors(look: FigureLook): Record<string, string> {
  return {
    o: OUTLINE, s: SKIN_PAIR.light, d: SKIN_PAIR.dark, h: look.hair,
    t: look.top.light, T: look.top.dark, p: look.bottom.light, P: look.bottom.dark,
  };
}

/** 청년 한 사람을 (x, y)에 그린다. 키 FIG_H칸, 폭 FIG_W칸. */
export function drawYoung(p: Painter, sex: Sex, x: number, y: number, look: FigureLook = YOUNG_LOOK[sex]): void {
  drawGrid(p, sex === "male" ? YOUNG_MALE : YOUNG_FEMALE, figureColors(look), x, y);
}
