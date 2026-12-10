import { ADULT_STORIES } from "./adult";
import { FAMILY_CHOICES, FAMILY_STORIES } from "./adult_family";
import { SHOP_CHOICES, SHOP_STORIES } from "./adult_shop";
import { WORK_CHOICES, WORK_STORIES } from "./adult_work";
import { CULTURE_CHOICES, CULTURE_STORIES } from "./culture";
import { ELEMENTARY_CHOICES, ELEMENTARY_STORIES } from "./elementary";
import { CHILD_CHOICES, EARLY_CHOICES } from "./early_pool";
import { TODDLER_CHOICES } from "./toddler_pool";
import { INFANT_CHOICES, INFANT_STORIES } from "./infant";
import { LATER_CHOICES, LATER_STORIES } from "./later_life";
import { MILITARY_CHOICES, MILITARY_STORIES } from "./military";
import { PRESCHOOL_CHOICES, PRESCHOOL_STORIES } from "./preschool";
import { SCHOOL_CHOICES, SCHOOL_STORIES } from "./school";
import { YOUTH_CHOICES, YOUTH_STORIES } from "./youth";
import { CAST_STORIES } from "./cast_lines";
import { CHILD_LINE_STORIES, KID_Q_CHOICES } from "./child_lines";
import { PET_STORIES } from "./pet";
import { SIBLING_CHOICES, SIBLING_STORIES } from "./sibling_arcs";
import { NAMED_FAMILY_STORIES } from "./named_family";
import { ECHO_LATERS, ECHO_STORIES } from "./echo";
import { HARD_CHOICES } from "./hard_choices";
import { ROMANCE_CHOICES, ROMANCE_STORIES } from "./romance";
import { CHOICE_EXTRAS } from "./choice_extras";
import { SHOP_GROWTH_STORIES } from "./shop_growth";
import { SHOP_SCENE_CHOICES, SHOP_SCENE_STORIES } from "./shop_scenes";
import type { ChoiceDef, StoryDef } from "./types";

export const STORIES: StoryDef[] = [...INFANT_STORIES, ...PRESCHOOL_STORIES, ...ELEMENTARY_STORIES, ...SCHOOL_STORIES, ...MILITARY_STORIES, ...ADULT_STORIES, ...WORK_STORIES, ...SHOP_STORIES, ...SHOP_GROWTH_STORIES, ...SHOP_SCENE_STORIES, ...FAMILY_STORIES, ...LATER_STORIES, ...YOUTH_STORIES, ...CULTURE_STORIES, ...CAST_STORIES, ...NAMED_FAMILY_STORIES, ...PET_STORIES, ...ECHO_STORIES, ...ROMANCE_STORIES, ...CHILD_LINE_STORIES, ...SIBLING_STORIES];
const MERGED_INTO_PROMOTION = new Set(["wkc_promo_offer", "sal_focus"]); // 승진 사건 하나로 합쳤다(2026-11-13)
const RAW_CHOICES: ChoiceDef[] = [...INFANT_CHOICES, ...EARLY_CHOICES, ...TODDLER_CHOICES, ...CHILD_CHOICES, ...PRESCHOOL_CHOICES, ...ELEMENTARY_CHOICES, ...SCHOOL_CHOICES, ...MILITARY_CHOICES, ...WORK_CHOICES, ...SHOP_CHOICES, ...SHOP_SCENE_CHOICES, ...FAMILY_CHOICES, ...LATER_CHOICES, ...YOUTH_CHOICES, ...CULTURE_CHOICES, ...ROMANCE_CHOICES, ...KID_Q_CHOICES, ...SIBLING_CHOICES, ...HARD_CHOICES].filter((c) => !MERGED_INTO_PROMOTION.has(c.id));
/** 대표 선택지에 돈·확률·나중 일을 덧붙인다(choice_extras.ts). 나중 일이 없는 선택지에는 메아리 줄(echo.ts)을 나중 일로 붙인다 */
export const CHOICES: ChoiceDef[] = RAW_CHOICES.map((c) => {
  const x = CHOICE_EXTRAS[c.id], ec = ECHO_LATERS[c.id];
  if (!x && !ec) return c;
  return { ...c, options: c.options.map((o, i) => { const m = { ...o, ...x?.[i] }; return m.later || !ec?.[i] ? m : { ...m, later: ec[i] }; }) };
});
export const CHOICE_BY_ID = new Map(CHOICES.map((c) => [c.id, c]));

export { areaOf, compileChoice, drawFamily, newStoryState, choiceFits, pickChoice, pickStories, recentTag, record } from "./pick";
export type { StoryState } from "./pick";
export type { ChoiceDef, Family, ParentWork, SCtx, StoryDef } from "./types";
