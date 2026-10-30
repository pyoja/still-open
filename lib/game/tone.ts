// 효과 칩의 색: 올라가면 좋은 말(매출·체력…)은 ▲ 초록·▼ 빨강, 올라가면 나쁜 말(비용·빚…)은 반대.
export type Tone = "good" | "bad" | "neutral";

const BAD_WHEN_UP = /^(비용|빚|이자|낡음|관리|위험|쓰러질 위험|이전 비용|준비|재고 부담|수고)/;

export function chipTone(chip: string): Tone {
  const up = chip.includes("▲");
  const down = chip.includes("▼");
  if (!up && !down) return "neutral";
  return up !== BAD_WHEN_UP.test(chip) ? "good" : "bad";
}
