"use client";
// 고향 카드: 내 시·군·구를 전국 평균과 나란히 놓는다. 계산은 lib/life/hometown.ts, 숫자는 모두 data에서 온다.
import { Cite } from "@/components/ui";
import { compareHometowns, hometown, type Pair } from "@/lib/life/hometown";

const fmt = (n: number, d = 0) => n.toLocaleString("ko-KR", { maximumFractionDigits: d });

function Row({ label, value, nat, unit, p, digits = 0 }: { label: string; value: number; nat: number; unit: string; p: Pair; digits?: number }) {
  return (
    <div className="border-b border-ink/10 py-2">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-ink-2">{label}</span>
        <span>
          <b>{fmt(value, digits)}</b>{unit} <span className="text-xs text-ink-2">/ 전국 {fmt(nat, digits)}{unit}</span>
        </span>
      </div>
      <div className="text-right"><Cite id={p.id} /></div>
    </div>
  );
}

export function HometownCard({ region, birthRegion }: { region: string; birthRegion?: string }) {
  const h = hometown(region);
  const cmp = birthRegion && birthRegion !== region ? compareHometowns(birthRegion, region) : null;
  return (
    <section className="rounded-md border border-ink/20 bg-paper p-4" aria-label={`${region} 고향 카드`}>
      <h3 className="text-base font-bold">{region}</h3>
      <p className="mt-1 text-sm">
        인구 {h.of}곳 중 <b>{h.rank}위</b>. 1년에 약 <b>{fmt(h.births)}명</b>이 태어나는 동네이고, 지금 태어나는 아기 중 <b>{h.birthShare}%</b>가 이곳에서 태어납니다.
      </p>
      <p className="mt-1 text-sm text-ink-2">
        인구 1천 명당 출생아는 {h.birthRate.value}명(전국 {h.birthRate.national}명). 전국 평균의 {h.birthRateIndex}% 수준입니다.
      </p>
      <div className="mt-2">
        <Row label="인구" value={h.pop.value} nat={h.pop.national} unit="명" p={h.pop} />
        <Row label="합계출산율" value={h.tfr.value} nat={h.tfr.national} unit="명" p={h.tfr} digits={2} />
        <Row label={`${h.sido} 기대수명(남)`} value={h.lifeExpectancyMale.value} nat={h.lifeExpectancyMale.national} unit="세" p={h.lifeExpectancyMale} digits={1} />
        <Row label={`${h.sido} 기대수명(여)`} value={h.lifeExpectancyFemale.value} nat={h.lifeExpectancyFemale.national} unit="세" p={h.lifeExpectancyFemale} digits={1} />
        <Row label={`${h.sido} 가구 소득`} value={h.income.value} nat={h.income.national} unit="만원" p={h.income} />
        <Row label={`${h.sido} 아파트 ㎡당`} value={h.aptPrice.value} nat={h.aptPrice.national} unit="만원" p={h.aptPrice} />
      </div>
      {cmp && (
        <p className="mt-3 rounded-sm bg-open/10 p-2 text-sm">
          태어난 곳 {cmp.from.region}과 견주면, 지금 사는 {cmp.to.region}은 아파트 ㎡당 가격이 {cmp.aptPriceRatio}배, 가구 소득이 {cmp.incomeRatio}배, 인구가 {cmp.popRatio}배, 합계출산율은 {cmp.tfrDiff >= 0 ? "+" : ""}{cmp.tfrDiff} 차이입니다.
        </p>
      )}
    </section>
  );
}
