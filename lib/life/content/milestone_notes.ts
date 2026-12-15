// 인생의 이정표 줄(결혼, 출산, 집, 첫 일, 은퇴 등)과 영유아 일상 줄에 "자료" 줄을 붙이는 표(intent/source-lines.md).
// 줄을 만든 코드나 카드에 note가 없을 때만 쓴다. 숫자는 모두 data/*.json에서 읽는다(공식 통계, 출처와 연도는 화면이 붙인다).
// 같은 자료 줄은 한 인생에서 한 번만 붙는다(simulate.ts의 usedNotes). 난수를 쓰지 않아 인생 결과와 지문은 그대로다.
import { dist, num, share } from "../../engine/data";
import type { Sex } from "../tables";

export interface NoteCtx { age: number; sex: Sex; text: string }
type Note = { text: string; id: string };
type NoteFn = (c: NoteCtx) => Note | null;

const num0 = (id: string, label: string) => Math.round(share(id, label));
const n1 = (v: number) => Math.round(v * 10) / 10;
const ageBand = (id: string, age: number): { label: string; value: number } | undefined => {
  const nums = (l: string) => (l.match(/\d+/g) ?? []).map(Number);
  return dist(id).find((d) => { const [a, b] = nums(d.label); return b === undefined ? (d.label.includes("이하") ? age <= a : age >= a) : age >= a && age <= b; });
};

const MARRY_AGE: NoteFn = (c) => ({ id: "family.first_marriage_age.national", text: `첫 결혼 평균 나이는 남편 ${n1(share("family.first_marriage_age.national", "남편"))}세, 아내 ${n1(share("family.first_marriage_age.national", "아내"))}세입니다` });
const REMARRY_AGE: NoteFn = () => ({ id: "family.remarriage_age.national", text: `다시 결혼하는 평균 나이는 남편 ${n1(share("family.remarriage_age.national", "남편"))}세, 아내 ${n1(share("family.remarriage_age.national", "아내"))}세입니다` });
const PENSION_AGE: NoteFn = () => ({ id: "life.pension.start_age", text: `국민연금 노령연금은 ${num("life.pension.start_age")}세부터 받습니다` });

export const MILESTONE_NOTES: Record<string, NoteFn> = {
  // 결혼, 출산, 이혼
  marry_plan: MARRY_AGE,
  partner: (c) => (c.text.includes("다시 가정") ? REMARRY_AGE(c) : { id: "family.marriage.count", text: `한 해 결혼 신고는 ${Math.round(num("family.marriage.count") / 10000)}만 건 남짓입니다` }),
  child_plan: () => ({ id: "birth.mother_age.avg", text: `아이를 낳은 어머니의 평균 나이는 ${n1(num("birth.mother_age.avg"))}세입니다` }),
  divorce_split: () => ({ id: "family.divorce.count", text: `한 해 이혼은 ${Math.round(num("family.divorce.count") / 10000 * 10) / 10}만 건 남짓입니다` }),
  // 집
  house_buy: (c) => { const b = ageBand("money.homeownership.by_age", c.age); return b ? { id: "money.homeownership.by_age", text: `${b.label} 가운데 집을 가진 사람은 ${b.value}%입니다` } : null; },
  // 학교와 첫 일
  edu_in: (c) => (c.age <= 21 ? { id: "school.college_rate", text: `고등학교 졸업자의 ${share("school.college_rate", "2024")}%가 바로 대학에 갑니다` } : null),
  edu_grad: () => ({ id: "events.first_job.months", text: `졸업하고 첫 일자리를 얻기까지 평균 ${num("events.first_job.months")}개월이 걸립니다(15~29세)` }),
  first_day: () => ({ id: "work.employment_type.dist", text: `임금 근로자 가운데 상용 근로자는 ${share("work.employment_type.dist", "상용근로자")}%, 임시·일용 근로자는 ${share("work.employment_type.dist", "임시·일용근로자")}%입니다` }),
  pre_mil: () => ({ id: "military.service_months", text: `복무 기간은 육군·해병대 ${share("military.service_months", "육군·해병대")}개월, 해군 ${share("military.service_months", "해군")}개월, 공군 ${share("military.service_months", "공군")}개월입니다` }),
  // 건강, 은퇴
  health_dx: () => ({ id: "health.checkup.verdict", text: `건강검진 결과는 정상 ${share("health.checkup.verdict", "정상")}%, 질환 의심 ${share("health.checkup.verdict", "질환의심")}%, 질환자 ${share("health.checkup.verdict", "유질환자")}%입니다` }),
  retire: () => ({ id: "work.longest_job.leave_age.avg", text: `55~79세가 평생 가장 오래 일한 일자리를 그만둔 나이는 평균 ${num("work.longest_job.leave_age.avg")}세입니다` }),
  teinen_retire: PENSION_AGE,
  // 영유아와 학령기 일상
  c0_postpartum_home: () => ({ id: "early.postpartum_center.rate.by_area", text: `산후조리원 이용률은 동 지역 ${share("early.postpartum_center.rate.by_area", "동 지역")}%, 읍·면 지역 ${share("early.postpartum_center.rate.by_area", "읍·면 지역")}%입니다` }),
  c1_daycare_wait: () => ({ id: "early.daycare.rate.by_group", text: `만 0~2세 아이의 ${share("early.daycare.rate.by_group", "만 0~2세(영아)")}%가 어린이집에 다닙니다` }),
  c2_daycare_enter: () => ({ id: "early.daycare.rate.by_group", text: `만 0~2세 아이의 ${share("early.daycare.rate.by_group", "만 0~2세(영아)")}%가 어린이집에 다닙니다` }),
  c2_home_care: () => ({ id: "early.care.main_caregiver.dist", text: `아이를 주로 돌보는 사람은 어머니가 ${share("early.care.main_caregiver.dist", "어머니")}%입니다` }),
  c3_kinder_enter: () => ({ id: "early.preschool.share.age3_5", text: `만 3~5세는 유치원 ${share("early.preschool.share.age3_5", "유치원")}%, 어린이집 ${share("early.preschool.share.age3_5", "어린이집")}%에 다닙니다` }),
  y_vacation_special: (c) => ({ id: "school.tutoring.participation", text: `${c.age >= 16 ? "고등학생" : "중학생"}의 ${share("school.tutoring.participation", c.age >= 16 ? "고등학교" : "중학교")}%가 사교육을 받습니다` }),
  y_no_academy: () => ({ id: "school.tutoring.participation", text: `고등학생의 ${share("school.tutoring.participation", "고등학교")}%가 사교육을 받습니다` }),
  // 학령기와 취업 준비
  s13_midterm: () => ({ id: "school.tutoring.participation", text: `중학생의 ${share("school.tutoring.participation", "중학교")}%가 사교육을 받습니다` }),
  s16_night_study: () => ({ id: "school.tutoring.participation", text: `고등학생의 ${share("school.tutoring.participation", "고등학교")}%가 사교육을 받습니다` }),
  y_nae_rank: () => ({ id: "school.tutoring.participation", text: `고등학생의 ${share("school.tutoring.participation", "고등학교")}%가 사교육을 받습니다` }),
  s18_graduation: (c) => (c.age <= 21 ? { id: "school.college_rate", text: `고등학교 졸업자의 ${share("school.college_rate", "2024")}%가 바로 대학에 갑니다` } : null),
  y_college_apply: (c) => (c.age <= 21 ? { id: "school.college_rate", text: `고등학교 졸업자의 ${share("school.college_rate", "2024")}%가 바로 대학에 갑니다` } : null),
  s17_q1_part_time: () => ({ id: "events.wage.minimum", text: `최저임금은 시급 ${num("events.wage.minimum").toLocaleString()}원입니다` }),
  y_p_interview: () => ({ id: "events.first_job.months", text: `졸업하고 첫 일자리를 얻기까지 평균 ${num("events.first_job.months")}개월이 걸립니다(15~29세)` }),
  y_p_rejection: () => ({ id: "events.first_job.months", text: `졸업하고 첫 일자리를 얻기까지 평균 ${num("events.first_job.months")}개월이 걸립니다(15~29세)` }),
  fm_elem_school_entry: () => ({ id: "school.tutoring.participation", text: `초등학생의 ${share("school.tutoring.participation", "초등학교")}%가 사교육을 받습니다` }),
  fmc_tutor: () => ({ id: "school.tutoring.monthly_cost.avg", text: `초·중·고 학생 한 명이 쓰는 사교육비는 월평균 ${num("school.tutoring.monthly_cost.avg")}만 원입니다` }),
  // 가족, 집, 혼자 사는 삶
  fmc_wedding: MARRY_AGE,
  fm_house_buy: (c) => { const b = ageBand("money.homeownership.by_age", c.age); return b ? { id: "money.homeownership.by_age", text: `${b.label} 가운데 집을 가진 사람은 ${b.value}%입니다` } : null; },
  fmc_buyhome: (c) => { const b = ageBand("money.homeownership.by_age", c.age); return b ? { id: "money.homeownership.by_age", text: `${b.label} 가운데 집을 가진 사람은 ${b.value}%입니다` } : null; },
  fm_jeonse_renewal: () => ({ id: "events.rent.renewal_years", text: `세입자는 처음 계약까지 합쳐 최대 ${num("events.rent.renewal_years")}년까지 계약 갱신을 요구할 수 있습니다` }),
  fm_alone_friends: () => ({ id: "family.single_household.rate.national", text: `1인 가구는 전체 가구의 ${num("family.single_household.rate.national")}%입니다` }),
  fm_holiday_alone: () => ({ id: "family.single_household.rate.national", text: `1인 가구는 전체 가구의 ${num("family.single_household.rate.national")}%입니다` }),
  fm_divorced_kids: () => ({ id: "family.divorce.minor_children.dist", text: `이혼한 부부의 ${n1(100 - share("family.divorce.minor_children.dist", "없음"))}%는 미성년 자녀가 있습니다` }),
  fm_divorced_new: REMARRY_AGE,
  fmc_remarry: REMARRY_AGE,
  l1_divorce_late: () => ({ id: "family.divorce.duration.dist", text: `이혼한 부부의 ${share("family.divorce.duration.dist", "20년 이상")}%는 결혼 20년 이상입니다` }),
  fm_widowed_routine: () => ({ id: "family.elderly_alone.rate.national", text: `65세 이상이 혼자 사는 가구는 전체 가구의 ${num("family.elderly_alone.rate.national")}%입니다` }),
  l2_widow_year: () => ({ id: "family.elderly_alone.rate.national", text: `65세 이상이 혼자 사는 가구는 전체 가구의 ${num("family.elderly_alone.rate.national")}%입니다` }),
  l3_widow_table: () => ({ id: "family.elderly_alone.rate.national", text: `65세 이상이 혼자 사는 가구는 전체 가구의 ${num("family.elderly_alone.rate.national")}%입니다` }),
  l3_meal_delivery: () => ({ id: "family.elderly_alone.rate.national", text: `65세 이상이 혼자 사는 가구는 전체 가구의 ${num("family.elderly_alone.rate.national")}%입니다` }),
  // 중년 이후 건강
  l1_checkup_normal: () => ({ id: "health.checkup.verdict", text: `건강검진 결과는 정상 ${share("health.checkup.verdict", "정상")}%, 질환 의심 ${share("health.checkup.verdict", "질환의심")}%, 질환자 ${share("health.checkup.verdict", "유질환자")}%입니다` }),
  l1_blood_pressure: () => ({ id: "health.checkup.verdict", text: `건강검진 결과는 정상 ${share("health.checkup.verdict", "정상")}%, 질환 의심 ${share("health.checkup.verdict", "질환의심")}%, 질환자 ${share("health.checkup.verdict", "유질환자")}%입니다` }),
  l3_health_check60: () => ({ id: "health.checkup.verdict", text: `건강검진 결과는 정상 ${share("health.checkup.verdict", "정상")}%, 질환 의심 ${share("health.checkup.verdict", "질환의심")}%, 질환자 ${share("health.checkup.verdict", "유질환자")}%입니다` }),
  l1_quit_smoking: (c) => { const b = ageBand(`health.smoking.current_rate.${c.sex}.by_age`, c.age); return b ? { id: `health.smoking.current_rate.${c.sex}.by_age`, text: `${b.label} ${c.sex === "male" ? "남자" : "여자"}의 흡연율은 ${b.value}%입니다` } : null; },
  l1_cancer_year: () => ({ id: "events.health.cancer_share", text: `전체 사망자의 ${num("events.health.cancer_share")}%가 암으로 숨졌습니다` }),
  l2_cancer_survivor: () => ({ id: "health.cancer.survival5y_stage", text: `암 5년 상대생존율은 국한 ${share("health.cancer.survival5y_stage", "국한")}%, 국소 ${share("health.cancer.survival5y_stage", "국소")}%, 원격 ${share("health.cancer.survival5y_stage", "원격")}%입니다` }),
  l2_memory_forget: (c) => { const b = ageBand("health.dementia.by_age", c.age); return b ? { id: "health.dementia.by_age", text: `${b.label}의 치매 유병률은 ${b.value}%입니다` } : null; },
  l2_fall_caution: () => ({ id: "life.remaining_at_65.male", text: `65세 남자의 기대여명은 ${num("life.remaining_at_65.male")}년, 여자는 ${num("life.remaining_at_65.female")}년입니다` }),
  // 은퇴와 노후
  l1_pension_call: PENSION_AGE,
  l2_pension_first: PENSION_AGE,
  l3_pension_day: () => ({ id: "life.pension.avg", text: `국민연금 노령연금 월평균은 약 ${Math.round(share("life.pension.avg", "노령연금 전체 월평균(2025-12)") / 10000)}만 원입니다` }),
  l1_retire_dream: () => ({ id: "life.retire.need_monthly", text: `적정 노후 생활비는 혼자 월 ${num0("life.retire.need_monthly", "개인")}만 원, 부부 월 ${num0("life.retire.need_monthly", "부부")}만 원으로 꼽힙니다` }),
  l2_budget_easy: () => ({ id: "life.retire.need_monthly", text: `적정 노후 생활비는 혼자 월 ${num0("life.retire.need_monthly", "개인")}만 원, 부부 월 ${num0("life.retire.need_monthly", "부부")}만 원으로 꼽힙니다` }),
  l1_farewell_office: () => ({ id: "work.longest_job.leave_age.avg", text: `55~79세가 평생 가장 오래 일한 일자리를 그만둔 나이는 평균 ${num("work.longest_job.leave_age.avg")}세입니다` }),
  l1_seeking_to_retire: () => ({ id: "work.longest_job.leave_age.avg", text: `55~79세가 평생 가장 오래 일한 일자리를 그만둔 나이는 평균 ${num("work.longest_job.leave_age.avg")}세입니다` }),
  l2_renter_old: (c) => { const b = ageBand("money.homeownership.by_age", c.age); return b ? { id: "money.homeownership.by_age", text: `${b.label} 가운데 집을 가진 사람은 ${b.value}%입니다` } : null; },
  l2_guard_job: () => ({ id: "work.senior.employment_rate", text: `65~79세의 고용률은 ${share("work.senior.employment_rate", "65~79세")}%입니다` }),
  l2_clean_job: () => ({ id: "work.senior.employment_rate", text: `65~79세의 고용률은 ${share("work.senior.employment_rate", "65~79세")}%입니다` }),
  l2_taxi_job: () => ({ id: "work.senior.employment_rate", text: `65~79세의 고용률은 ${share("work.senior.employment_rate", "65~79세")}%입니다` }),
  l2_senior_job_program: () => ({ id: "work.senior.want_work", text: `55~79세의 ${num("work.senior.want_work")}%가 앞으로도 일하기를 원합니다` }),
  l2_seeking_old: () => ({ id: "work.senior.want_work", text: `55~79세의 ${num("work.senior.want_work")}%가 앞으로도 일하기를 원합니다` }),
};
