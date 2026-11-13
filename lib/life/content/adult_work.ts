// 직장 업종별 일상·결정 풀. 업종별 줄은 adult_work_ind.ts, 규모·고용형태·연차·직장 문화·선택은 adult_work_gen.ts.
import { SALARY_CHOICES } from "./salary";
import { WORK_GEN_CHOICES, WORK_GEN_STORIES } from "./adult_work_gen";
import { WORK_IND_STORIES } from "./adult_work_ind";
import type { ChoiceDef, StoryDef } from "./types";

export const WORK_STORIES: StoryDef[] = [...WORK_IND_STORIES, ...WORK_GEN_STORIES];
export const WORK_CHOICES: ChoiceDef[] = [...WORK_GEN_CHOICES, ...SALARY_CHOICES];
