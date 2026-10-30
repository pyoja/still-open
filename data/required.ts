// M1에서 반드시 채워야 하는 숫자(docs/M1-DATA.md 4절 ★). round는 찾는 라운드.
export interface Required {
  id: string;
  round: string;
}

const r = (round: string, ids: string[]): Required[] =>
  ids.map((id) => ({ id, round }));

export const REQUIRED: Required[] = [
  ...r("R1", [
    "store.cafe.monthly_revenue",
    "store.chicken.monthly_revenue",
    "store.cafe.operating_profit_rate",
    "store.chicken.operating_profit_rate",
    "store.rent.monthly_avg",
    "store.rent.per_sqm",
    "store.cost.food_ratio",
    "store.cost.labor_ratio",
    "store.delivery.order_share",
    "store.delivery.fee_rate",
    "store.startup_cost.cafe",
    "store.startup_cost.chicken",
    "store.loan.avg_balance",
    "store.loan.interest_rate",
  ]),
  ...r("R2", [
    "survival.cafe.3y",
    "survival.chicken.3y",
    "survival.online_seller.3y",
    "survival.cafe.lifespan",
    "survival.chicken.lifespan",
    "survival.online_seller.lifespan",
    "survival.openings.annual",
    "survival.closures.annual",
    "survival.closure.reasons",
    "survival.closure.debt_avg",
    "survival.closure.aftermath",
  ]),
  ...r("R3", [
    "start.founder.age_dist",
    "start.youth.assets_20s",
    "start.youth.income_20s",
    "start.status.dist",
    "start.household.networth_dist",
    "start.motive.dist",
    "start.funds.dist",
    "start.region.dist",
  ]),
  ...r("R4", [
    "online.sellers.closures",
    "online.sales.dist",
    "online.fee.rate",
    "online.sidejob.count",
  ]),
  ...r("R5", [
    "ai.toss.revenue_share",
    "ai.app.revenue_dist",
    "ai.genai.usage_rate",
  ]),
  ...r("R6", [
    "events.wage.minimum",
    "events.care.longterm",
    "events.health.cancer_share",
    "events.economy.growth_volatility",
    "events.rent.increase_cap",
    "events.compare.median_wage",
    "events.first_job.months",
  ]),
  ...r("R7", [
    "support.hope_return",
    "support.yellow_umbrella",
    "support.selfemployed_insurance",
    "support.restart",
  ]),
  ...r("R9", [
    "region.pop.total",
    "region.births.total",
    "region.tfr.national",
    "region.units.count",
    "region.births.sigungu",
    "region.pop.sigungu",
    "region.tfr.sigungu",
    "region.life_expectancy.male.sido",
    "region.life_expectancy.female.sido",
    "region.household_income.sido",
    "region.apt_price.sido",
    "region.sex_ratio.sido",
  ]),
  ...r("R10", [
    "life.qx.male",
    "life.qx.female",
    "life.lx.male",
    "life.lx.female",
    "life.expectancy.male",
    "life.expectancy.female",
    "death.cause.male.age_40_49",
    "death.cause.female.age_80_plus",
    "birth.order.dist",
    "birth.mother_age.dist",
    "birth.mother_age.avg",
  ]),
];
