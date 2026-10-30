// 청소년·대학·청년 풀. 세 파일(청소년 youth_teen, 대학·취업·독립 youth_college, 직장·연애·군대 보강 youth_work)을 합친다.
import { YOUTH_COLLEGE_CHOICES, YOUTH_COLLEGE_STORIES } from "./youth_college";
import { YOUTH_TEEN_CHOICES, YOUTH_TEEN_STORIES } from "./youth_teen";
import { YOUTH_WORK_CHOICES, YOUTH_WORK_STORIES } from "./youth_work";
import type { ChoiceDef, StoryDef } from "./types";

export const YOUTH_STORIES: StoryDef[] = [...YOUTH_TEEN_STORIES, ...YOUTH_COLLEGE_STORIES, ...YOUTH_WORK_STORIES];
export const YOUTH_CHOICES: ChoiceDef[] = [...YOUTH_TEEN_CHOICES, ...YOUTH_COLLEGE_CHOICES, ...YOUTH_WORK_CHOICES];
