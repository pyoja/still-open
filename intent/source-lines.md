# 근거 줄 늘리기 (7단계)

- 상태: 구현 완료(최종 측정 대기)
- 날짜: 2026-12-15
- 관련: lib/life/content/milestone_notes.ts, lib/life/simulate.ts, lib/life/sourceCoverage.test.ts

## 무엇을, 왜
화면의 "자료 ..." 줄(근거 줄)이 인생 단계마다 고르게 나오게 한다. 공식 통계가 실제로 있는 장면(직장, 결혼, 자녀, 건강, 집, 은퇴, 죽음)에만 붙인다.

## 범위
- 한다: 카드 id별 근거 줄 표(`milestone_notes.ts`)를 만들고, `simulate.ts`가 이야기 줄에 이미 근거가 없을 때만 붙인다. 같은 줄은 한 인생에 한 번만.
- 안 한다: 확률과 결과를 바꾸지 않는다(난수를 쓰지 않아 지문 불변). 새 통계 수집이나 1in8b.life 호출과 복제는 하지 않는다. 기존 카드의 되풀이(인생당 약 10줄)는 그대로 둔다.

## 지켜야 할 조건
이미 `data/*.json`에 출처와 연도가 있는 지표만 쓴다(새 출처 없음이라 docs/DATA-SOURCES.md 표는 그대로). 새로 쓴 지표 id: school.tutoring.participation, school.tutoring.monthly_cost.avg, school.college_rate, events.first_job.months, events.wage.minimum, money.homeownership.by_age, events.rent.renewal_years, family.single_household.rate.national, family.divorce.minor_children.dist, family.divorce.duration.dist, family.elderly_alone.rate.national, health.checkup.verdict, health.smoking.current_rate.*.by_age, events.health.cancer_share, health.cancer.survival5y_stage, health.dementia.by_age, life.remaining_at_65.*, life.pension.avg, life.retire.need_monthly, work.longest_job.leave_age.avg, work.senior.employment_rate, work.senior.want_work 외 앞 단계에서 정한 결혼, 출산, 이혼, 진단, 은퇴 줄.

## 성공 기준
- 근거 줄이 있는 해 비율이 눈에 띄게 오른다(1500명 측정: 35.8% 에서 46.3%).
- 인생 단계별 근거 줄 있는 인생 비율 99% 이상 유지, 청소년 13~18 해 비율 29.5% 에서 31.9%.
- 기존 지문 시험이 바뀌지 않는다.

## 열린 결정
- [ ] 청소년 13~18과 50~64 구간은 여전히 낮다. 공식 통계가 있는 장면이 적어 억지로 늘리지 않았다.

## 변경 기록
- 2026-12-15: 처음 정리와 구현.
