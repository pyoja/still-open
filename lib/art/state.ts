// 엔진의 한 해 기록 → 그림 상태. 숫자가 그림에 바로 드러난다.
import type { Path } from "../engine/params";
import { pathParams } from "../engine/params";
import type { YearLog } from "../engine/simulate";
import { ENDING_STATE, type SceneState } from "./scenes";

/**
 * 손님(주문): 올해 매출이 그 길의 평균 매출(월 매출 × 12)의 115% 이상이면 많음, 60% 이상이면 보통, 그 밑이면 없음.
 * 셔터: 폐업이면 닫힘, 현금이 바닥났거나 적자면 반쯤. AI 앱은 밤 작업 장면이라 밤으로 시작한다.
 */
export function sceneStateFromYear(path: Path, y: YearLog, closed: boolean): SceneState {
  if (closed) return { ...ENDING_STATE };
  const base = pathParams(path).rev0 * 12;
  const crowd = y.revenue >= base * 1.15 ? 2 : y.revenue >= base * 0.6 ? 1 : 0;
  const shutter = y.cash < 0 || y.profit < 0 ? 1 : 0;
  return { night: path === "ai", crowd, shutter, lit: true };
}
