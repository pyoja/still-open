// 콘텐츠를 짧게 쓰기 위한 도우미. 계산은 하지 않고 모양만 맞춘다.
import type { ChoiceDef, StoryDef } from "./types";

type StoryOpts = Partial<Omit<StoryDef, "id" | "tags" | "ages" | "variants">>;
/** L1 일상 줄: story("아이디", ["영역","세부"], [처음나이, 끝나이], ["변주1","변주2","변주3"], { 옵션 }) */
export const story = (id: string, tags: string[], ages: [number, number], variants: string[], o: StoryOpts = {}): StoryDef => ({ id, tags, ages, variants, ...o });

type ChoiceOpts = Partial<Omit<ChoiceDef, "id" | "tags" | "ages" | "title" | "body" | "options" | "def" | "layer">>;
/** 작은 선택(L2)·중대 결정(L3) */
export const choice = (layer: "L2" | "L3", id: string, tags: string[], ages: [number, number], title: string, body: string, options: ChoiceDef["options"], def: number, o: ChoiceOpts = {}): ChoiceDef => ({
  id, layer, tags, ages, title, body, options, def, p: 0.2, ...o,
});
