// 인생 엔진의 "통계에 없어서 맞춰 넣은 값"(D등급). 통계가 있는 값은 여기 두지 않고 data/*.json에서 읽는다.
// 각 값은 calibration.test.ts가 통계와 맞는지 시험한다(맞추는 대상을 옆에 적는다).
export const P = {
  startYear: 2026, // "지금 세상": 2026년에 태어나 지금의 사망·혼인·출산 확률로 평생을 산다
  maxAge: 105,

  // 지역 → 사망 위험: 시·도 기대수명이 전국보다 1년 낮으면 위험 9% 높다(곰페르츠 근사). 대상: 인구 가중 평균 사망 나이 ≈ 전국 기대수명
  mortalityPerYearLE: 0.09,

  // 학업·군대 (전국 대학 진학률·현역 복무 대상 비율은 통계 공백 — R16에서 채울 때까지 추정)
  collegeRate: 0.7,
  serveRate: 0.9,

  // 결혼 (대상: 조혼인율 4.7‰, 재혼 비중)
  everMarry: 0.72,
  spouseAgeGap: 2.2, // 남편이 아내보다 평균 2.2세 많음 = 평균 초혼 나이 33.85 − 31.62 (family.first_marriage_age.national)
  spouseAgeSd: 3.5,
  remarryGap: 4.4, // 평균 재혼 나이 51.93 − 47.46 (family.remarriage_age.national)
  remarryBase: 0.05, // 35세 이혼·사별자의 해마다 재혼 확률
  remarryDecay: 0.06,
  remarryMaleBoost: 1.6,

  // 이혼: 혼인 지속 기간 0~4·5~9·10~14·15~19·20년+ 별 해마다 확률 (대상: 조이혼율 1.7‰와 지속 기간 분포)
  divorceHaz: [0.015, 0.015, 0.0137, 0.0123, 0.0078],

  // 출산 (대상: 합계출산율 0.80, 출산 순위·어머니 나이 분포)
  birthK: 1.3,
  birthLateBoost: 0.05, // 32세가 넘으면 1년마다 출산 확률이 5%씩 더 높다(혼인 중인 여성 기준으로 바꾸면서 생긴 쏠림 보정). 대상: 어머니 나이 분포
  parityMult: [1, 0.75, 0.2, 0.08],

  // 일 (자영업 비율은 취업자 총수가 저장소에 없어 추정)
  waitSeekingShare: 0.7, // 첫 일자리를 기다리는 해 중 구직(실업)으로 잡히는 비율. 나머지는 취업 준비·쉼. 대상: 25~29세 실업률 5.9%
  selfEmployedShare: 0.22,
  selfEmployedStay: 0.92,
  incomeRho: 0.9, // 해마다 소득 위치가 이어지는 정도
  classZWeight: 0.35, // 집안 형편이 소득 위치에 미치는 영향
  parentalLeaveFatherBoost: 1,

  assetRho: 0.5, // 평생 자산 위치가 소득 위치(집안 형편 포함)와 이어지는 정도

  // 집 소유 (대상: 연령별 소유율)
  ownSellBase: 0.012,
  ownMeanM: 1.4,
  ownIncomeW: 0.5,
  ownMarriedW: 0.4,
} as const;

/** 형편 5분위 → 정규 점수(1분위 −1.4 … 5분위 +1.4) */
export const QUINTILE_Z = [-1.4, -0.53, 0, 0.53, 1.4];
