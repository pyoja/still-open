// 분식집과 동네 학원: 통계가 없어 수입 계산은 비슷한 기존 업종 숫자를 빌려 쓰고, 이름과 이야기만 다르다(2026-11-24 13차 B안)
import type { Path } from "../engine/params";

export type Skin = "bunsik" | "academy";
export const SKIN_BASE: Record<Skin, Path> = { bunsik: "chicken", academy: "cafe" };
export const SKIN_NAME: Record<Skin, string> = { bunsik: "분식집", academy: "동네 학원" };
/** 가게 이름은 지어낸 것. 실제 상호를 쓰지 않는다 */
export const SKIN_SHOP_NAMES: Record<Skin, string[]> = {
  bunsik: ["골목 떡볶이 신호등", "김 오르는 분식", "포장마차 한 칸 분식", "늦은 점심 김밥"],
  academy: ["작은 책상 학원", "골목 끝 공부방", "방과 후 연필 학원", "한 칸 교실 학원"],
};
