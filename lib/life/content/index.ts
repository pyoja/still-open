import { ADULT_STORIES } from "./adult";
import { FAMILY_CHOICES, FAMILY_STORIES } from "./adult_family";
import { SHOP_CHOICES, SHOP_STORIES } from "./adult_shop";
import { WORK_CHOICES, WORK_STORIES } from "./adult_work";
import { CULTURE_CHOICES, CULTURE_STORIES } from "./culture";
import { ELEMENTARY_CHOICES, ELEMENTARY_STORIES } from "./elementary";
import { INFANT_CHOICES, INFANT_STORIES } from "./infant";
import { LATER_CHOICES, LATER_STORIES } from "./later_life";
import { MILITARY_CHOICES, MILITARY_STORIES } from "./military";
import { PRESCHOOL_CHOICES, PRESCHOOL_STORIES } from "./preschool";
import { SCHOOL_CHOICES, SCHOOL_STORIES } from "./school";
import { YOUTH_CHOICES, YOUTH_STORIES } from "./youth";
import { CAST_STORIES } from "./cast_lines";
import type { ChoiceDef, StoryDef } from "./types";

export const STORIES: StoryDef[] = [...INFANT_STORIES, ...PRESCHOOL_STORIES, ...ELEMENTARY_STORIES, ...SCHOOL_STORIES, ...MILITARY_STORIES, ...ADULT_STORIES, ...WORK_STORIES, ...SHOP_STORIES, ...FAMILY_STORIES, ...LATER_STORIES, ...YOUTH_STORIES, ...CULTURE_STORIES, ...CAST_STORIES];
export const CHOICES: ChoiceDef[] = [...INFANT_CHOICES, ...PRESCHOOL_CHOICES, ...ELEMENTARY_CHOICES, ...SCHOOL_CHOICES, ...MILITARY_CHOICES, ...WORK_CHOICES, ...SHOP_CHOICES, ...FAMILY_CHOICES, ...LATER_CHOICES, ...YOUTH_CHOICES, ...CULTURE_CHOICES];
export const CHOICE_BY_ID = new Map(CHOICES.map((c) => [c.id, c]));

export { areaOf, compileChoice, drawFamily, newStoryState, pickChoice, pickStories, recentTag, record } from "./pick";
export type { StoryState } from "./pick";
export type { ChoiceDef, Family, SCtx, StoryDef } from "./types";
