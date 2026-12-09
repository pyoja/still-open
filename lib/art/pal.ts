// 고정 팔레트(2026-12-09 그림체 정리): 31색. 새 그림은 이 색만 쓰고, 어둡게·밝게는 곱셈(shade) 대신 짝 색을 고른다.
// 한 사람 그림은 8색 이하(테두리 1, 살색 2, 머리 1, 윗옷 2, 아래옷 2).
export const OUTLINE = "#2B2330"; // 테두리는 이 한 색만

/** 밝은 쪽(왼쪽 위에서 빛이 온다)과 어두운 쪽(오른쪽 아래) 짝 */
export interface Pair { light: string; dark: string }

export const SKIN_PAIR: Pair = { light: "#F2BE96", dark: "#D0906C" };
export const HAIR = { black: "#3B2F3A", brown: "#5A3A2A", gray: "#B9B6BE" };

export const CLOTH: Record<string, Pair> = {
  navy: { light: "#3A5A96", dark: "#27407A" },
  green: { light: "#2FA37A", dark: "#1E7A59" },
  red: { light: "#D8504A", dark: "#A8362F" },
  pink: { light: "#E88CA0", dark: "#B8586E" },
  yellow: { light: "#F2B630", dark: "#C48A1A" },
  gray: { light: "#8C939E", dark: "#5E6573" },
  khaki: { light: "#B8A070", dark: "#8A7650" },
  charcoal: { light: "#4A4F5E", dark: "#2E3240" },
  plum: { light: "#7A5AA6", dark: "#563C80" },
  white: { light: "#F4EFE6", dark: "#C9C3B8" },
  sky: { light: "#7FB8E0", dark: "#4F88B8" },
};

/** 팔레트 전체 색(시험용): 테두리 1 + 살색 2 + 머리 3 + 옷 22 = 28색 */
export function paletteColors(): string[] {
  return [OUTLINE, SKIN_PAIR.light, SKIN_PAIR.dark, ...Object.values(HAIR), ...Object.values(CLOTH).flatMap((p) => [p.light, p.dark])];
}
