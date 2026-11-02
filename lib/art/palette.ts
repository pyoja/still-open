// 정해 둔 팔레트(docs/DESIGN.md 3절 색 + 장면 색). 그림은 이 색만 쓴다.
export interface Palette {
  sky1: string; sky2: string; wall: string; wallShade: string; roof: string; roofHi: string;
  awA: string; awB: string; sign: string; signOff: string; signInk: string;
  glass: string; glassHi: string; navy: string; walk: string; walkLine: string; road: string; roadLine: string;
  pot: string; leaf: string; chalk: string; ink: string; table: string;
  floor: string; floorLine: string; wood: string; box: string; boxTape: string; screen: string; lamp: string;
}

export const DAY: Palette = {
  sky1: "#CFE3F2", sky2: "#E3EEF6", wall: "#E9DCC6", wallShade: "#D3C3A6", roof: "#5B6470", roofHi: "#7A828E",
  awA: "#C2362B", awB: "#F7F7F4", sign: "#F2B630", signOff: "#CFC7B0", signInk: "#1A1F26",
  glass: "#A9D6EE", glassHi: "#D8EEF9", navy: "#24406B", walk: "#CBD0D8", walkLine: "#B3B9C3", road: "#6E7581", roadLine: "#E6E9EE",
  pot: "#8A5A3C", leaf: "#1E8A5A", chalk: "#2B3140", ink: "#1A1F26", table: "#7A5A3C",
  floor: "#B58B5A", floorLine: "#9C7547", wood: "#7A5A3C", box: "#C9A06B", boxTape: "#E9D9B0", screen: "#EAF2F8", lamp: "#F2B630",
};

export const NIGHT: Palette = {
  sky1: "#0D0F13", sky2: "#151A23", wall: "#2A2F3A", wallShade: "#222733", roof: "#14171E", roofHi: "#232833",
  awA: "#7A2A23", awB: "#A9A9A6", sign: "#FFD36B", signOff: "#343945", signInk: "#1A1F26",
  glass: "#1B2230", glassHi: "#26304A", navy: "#16253D", walk: "#2E343F", walkLine: "#252A33", road: "#1A1E26", roadLine: "#4A515E",
  pot: "#5A3C28", leaf: "#14603F", chalk: "#1A1F2A", ink: "#0D0F13", table: "#4A3A28",
  floor: "#3A2E22", floorLine: "#2E241B", wood: "#4A3A28", box: "#7A6244", boxTape: "#9A8A66", screen: "#243247", lamp: "#FFD36B",
};

export const SHIRT = ["#C2362B", "#24406B", "#1E8A5A", "#F2B630", "#7A5AA6", "#2E8FA3"];
export const SKIN = ["#F8E0C8", "#F4D3AB", "#EEC795"]; // 밝은 살구색~연한 황인 톤(어둡게 가지 않는다)
export const HAIR = ["#1A1F26", "#2E2420", "#4A3426"];

/** 낮 장면이 쓸 수 있는 색의 전부(시험용) */
export function dayColors(): Set<string> {
  return new Set<string>([
    ...Object.values(DAY),
    ...SHIRT, ...SKIN, ...HAIR,
    "#F7F7F4", "#8B846F", "#B9B2A0", "#8C939E", "#7A818C", "#5B6470", "#D9DEE6", "#F2B630", "#1E8A5A", "#C2362B",
    "#C97B3A", "#FFFFFF", "#2E8FA3", "#8FD3A8", "#E2A33A", "#9FA7B3", "#46536B",
  ].map((c) => c.toUpperCase()));
}
