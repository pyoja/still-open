import { ADULT_STORIES } from "./adult";
import { ELEMENTARY_CHOICES, ELEMENTARY_STORIES } from "./elementary";
import { INFANT_CHOICES, INFANT_STORIES } from "./infant";
import { MILITARY_CHOICES, MILITARY_STORIES } from "./military";
import { PRESCHOOL_CHOICES, PRESCHOOL_STORIES } from "./preschool";
import { SCHOOL_CHOICES, SCHOOL_STORIES } from "./school";
import type { ChoiceDef, StoryDef } from "./types";

export const STORIES: StoryDef[] = [...INFANT_STORIES, ...PRESCHOOL_STORIES, ...ELEMENTARY_STORIES, ...SCHOOL_STORIES, ...MILITARY_STORIES, ...ADULT_STORIES];
export const CHOICES: ChoiceDef[] = [...INFANT_CHOICES, ...PRESCHOOL_CHOICES, ...ELEMENTARY_CHOICES, ...SCHOOL_CHOICES, ...MILITARY_CHOICES];
export const CHOICE_BY_ID = new Map(CHOICES.map((c) => [c.id, c]));

export { areaOf, compileChoice, drawFamily, newStoryState, pickChoice, pickStories, recentTag, record } from "./pick";
export type { StoryState } from "./pick";
export type { ChoiceDef, Family, SCtx, StoryDef } from "./types";
