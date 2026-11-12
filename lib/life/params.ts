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
  unemployScale: 0.8, // 폐업 뒤 구직 기간이 실업률에 더해지므로 일반 실업 확률을 줄인다. 대상: 나이대별 실업률 ±2%p
  waitSeekingShare: 0.7, // 첫 일자리를 기다리는 해 중 구직(실업)으로 잡히는 비율. 나머지는 취업 준비·쉼. 대상: 25~29세 실업률 5.9%
  shopEntry: 0.0155, // 일하는 사람이 해마다 가게를 열 확률. 가게 엔진이 다루는 4개 업종만이라 자영업 전체(약 22%)가 아니라 이 가게들만 약 10%가 되도록 맞춘다(평생 한 번이라도 여는 사람 약 45%)
  shockPerYear: 0.18, // 큰 충격·행운이 한 해에 올 확률(허구, 2026-11-02 D13)
  shockBadW: 1.6, // 충격 쪽 가중치(나쁜 일이 좋은 일보다 잦게)
  // ── 통장 가계부(허구 가정, 만 원) ──
  taxRate: 0.12, // 세금·4대보험
  livingBase: 1500, // 혼자 사는 1년 생활비
  marriedExtra: 900, // 결혼하면 더 드는 1년 생활비
  perChild: 700, // 미성년 자녀 1명의 1년 비용
  rent: 700, // 세입자의 1년 주거비(월세·이자 합)
  lifestyleShare: 0.35,
  workSpendCap: 0.9, // 일하는 해의 지출 상한(세후 소득 대비). 2026-11-05: 일한 지 9년인데 통장이 마이너스인 판이 23%여서. 근로자가구 흑자율(약 30%)보다 느슨한 게임 가정 // 생활비를 넘는 순소득 중 씀씀이로 느는 몫
  spouseIncomeShare: 0.6, // 배우자 소득은 같은 나이 중위 임금의 이 비율
  shopDrawShare: 0.6, // 가게 사장이 해마다 가져가는 몫(나머지는 가게에 남아 폐업·정리 때 정산)
  pensionMonthly: 80, // 65세부터 월 연금
  depositRate: 0.02,
  debtRate: 0.06,
  loanRate: 0.045,
  loanAnnualShare: 0.058, // 30년 원리금 균등 상환
  maxDownShare: 0.5, // 모은 돈으로 낼 수 있는 집값 비율의 상한
  maxLtv: 0.7,
  loanIncomeMult: 4, // 대출은 연 가구 소득의 몇 배까지
  homeArea: 60, // 사는 집 크기(㎡)
  debtLimit: 10000, // 통장이 이 금액보다 더 마이너스가 되면 채무 조정
  debtKeep: 3000, // 조정 뒤 남는 빚
  debtGraceAfterStartup: 3, // 창업한 해부터 이 햇수 동안은 채무 조정이 나오지 않는다(창업 대출이 막 생긴 빚을 바로 지우는 모순 방지, 2026-11-10 게임 가정, D 등급)
  startupSmallScale: 0.6, // "규모를 줄여 연다"의 창업 비용과 매출 배율(통계 없음, D 등급 가정)
  // 희귀 성장 줄기(가게가 직원을 둔 회사로 큼, 2026-11-12). D 등급 게임 가정: 자영업이 중견기업으로 크는 비율 통계가 없어,
  // 1만 판 기준 성장 결말이 1% 미만(0% 초과)이 되게 맞춘 값이다. 실제 성장 확률이 아니다(growth10k.test.ts가 잰다)
  shopGrowChance: 0.05, // 문 닫지 않고 shopGrowMinYears 넘게 갈 가게가 회사로 클 확률
  shopGrowMinYears: 10,
  shopGrowAfter: 3, // 연 지 몇 해 뒤에 첫 직원이 오는가(그 뒤 2년마다 다음 단계: 책상이 모자람, 법인 전환)
  shopGrowIncome: [1.3, 1.7, 2.3], // 첫 직원, 책상이 모자람, 법인 전환 뒤 사장 소득 배율
  shopGrowSaleMan: 30000, // 은퇴 때 회사를 넘기며 받는 지분 값(만원)
  bigRetryBoost: 5, // 대기업 공채에 재도전할 때마다 합격 확률에 더하는 %p(통계 없음, D 등급 가정)
  bigRetryBoostMax: 4, // 위 보정이 쌓이는 최대 횟수
  weddingCost: 2500,
  helpByQuintile: [0, 0.05, 0.1, 0.15, 0.25], // 집 살 때 가족이 보태는 집값 비율
  incomeRho: 0.9, // 해마다 소득 위치가 이어지는 정도
  classZWeight: 0.35, // 집안 형편이 소득 위치에 미치는 영향
  // 첫 일자리는 사람 간 차이가 좁고 일한 햇수만큼 벌어진다(대상: 첫 일자리 월급 분포 start.youth.first_job_wage_dist, 300만 원 이상 8.9%)
  wageSpreadStart: 0.35,
  wageSpreadPerYear: 0.065,
  entryWageAge: 22, // 신입 월급은 20~24세 중위 월급에서 시작해 해마다 두 살씩 따라잡는다
  parentalLeaveFatherBoost: 1,

  assetRho: 0.5, // 평생 자산 위치가 소득 위치(집안 형편 포함)와 이어지는 정도

  // 집 소유 (대상: 연령별 소유율)
  ownSellBase: 0.012,
  ownMeanM: 1.4,
  ownIncomeW: 0.5,
  ownMarriedW: 0.4,

  // 이동 결정(게임 가정, 기본 선택에는 쓰이지 않음)
  aptOwnW: 0.25, // 태어난 시·도보다 아파트 ㎡당 가격이 2배인 곳으로 이사하면 집 장만 확률이 2^-0.25배
} as const;

/** 형편 5분위 → 정규 점수(1분위 −1.4 … 5분위 +1.4) */
export const QUINTILE_Z = [-1.4, -0.53, 0, 0.53, 1.4];
