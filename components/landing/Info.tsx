// 랜딩 맨 아래: 이 게임의 숫자는 진짜인가요? (서버에서 빌드할 때 계산해 정적으로 보낸다)
import Link from "next/link";
import { gradeCounts, simVsReal } from "@/lib/landing/info";

const GRADES: { key: "A" | "B" | "C" | "D"; name: string; desc: string; color: string }[] = [
  { key: "A", name: "원표·원문 확인", desc: "통계 표나 법령 원문에서 직접 본 숫자", color: "bg-open" },
  { key: "B", name: "공식 안내", desc: "기관 보도자료·공식 안내", color: "bg-office" },
  { key: "C", name: "기사 인용", desc: "기사로만 확인한 숫자 — 화면에 \"기사 인용\"이라고 표시", color: "bg-warn" },
  { key: "D", name: "추정", desc: "통계에 없어 가정한 값 — 이유를 적어 둠", color: "bg-seal" },
];

const FAQ: [string, string][] = [
  ["이 숫자들은 모두 실제 통계인가요?", "대부분(약 74%)은 통계 표나 법령 원문에서 직접 확인했습니다. 기사로만 확인한 것은 화면에 \"기사 인용\"이라고 밝히고, 통계에 없어 가정한 6개는 \"추정\"으로 적었습니다. 모든 숫자의 출처는 출처 페이지에서 볼 수 있습니다."],
  ["내 선택이 결과를 바꾸나요?", "조금 바꿉니다. 같은 운에서 선택을 극단으로 바꿔도 폐업하는 해가 달라지는 판은 6~15%, 결말까지 달라지는 판은 1~7%였습니다. 실제 가게도 운과 구조의 몫이 크다는 통계를 따랐습니다."],
  ["어떤 가게를 열게 될지는 어떻게 정해지나요?", "카페·치킨집·스마트스토어·AI 앱 네 길이 똑같은 확률로 뽑힙니다. 나이·모아 둔 돈·창업 직전 처지·창업 계기·지역은 실제 통계의 비율대로 뽑습니다."],
  ["위에 \"방금 …\" 줄은 진짜 가게인가요?", "아닙니다. 연간 개업·폐업 수에서 나온 비율과 실제 지역 비중으로 만든 연출입니다. 실제 가게나 사람이 아닙니다."],
  ["내 기록은 어디에 저장되나요?", "이 브라우저 안에만 저장됩니다. 다른 기기에서는 보이지 않고, 브라우저 기록을 지우면 함께 지워집니다. 도감 페이지에서 내보내거나 지울 수 있습니다."],
  ["창업 조언인가요?", "아닙니다. 게임이며 창업·투자 조언이 아닙니다."],
];

export function Info() {
  const g = gradeCounts();
  const rows = simVsReal();
  return (
    <div className="flex flex-col gap-10">
      <section aria-label="이 게임의 숫자는 진짜인가요">
        <h2 className="font-sign text-3xl">이 게임의 숫자는 진짜인가요?</h2>
        <p className="mt-1 text-sm text-ink-2">게임에 들어간 통계 {g.total}개를 믿을 수 있는 정도에 따라 네 등급으로 나눠 표시합니다.</p>
        <div className="mt-4 flex h-5 overflow-hidden rounded-full" role="img" aria-label={`등급별 개수: ${GRADES.map((x) => `${x.key} ${g[x.key]}개`).join(", ")}`}>
          {GRADES.map((x) => <span key={x.key} className={x.color} style={{ width: `${(g[x.key] / g.total) * 100}%` }} />)}
        </div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {GRADES.map((x) => (
            <li key={x.key} className="flex gap-3 text-sm">
              <span className={`mt-1 inline-block h-3 w-3 shrink-0 rounded-sm ${x.color}`} />
              <span><b>{x.key} · {x.name}</b> <span className="font-mono font-bold">{g[x.key]}개</span><br /><span className="text-ink-2">{x.desc}</span></span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="실제와 시뮬레이션 비교">
        <h3 className="text-xl font-extrabold">실제 통계와 시뮬레이션은 얼마나 닮았나요?</h3>
        <p className="mt-1 text-sm text-ink-2">같은 조건으로 {rows[0].runs.toLocaleString("ko-KR")}판씩 굴려, 3년을 버틴 가게의 비율을 통계와 맞춰 봅니다. 한 판 한 판은 운이지만 많이 모이면 통계를 닮습니다.</p>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-rule text-left text-xs text-ink-2">
              <th className="py-2 font-normal">길</th><th className="py-2 text-right font-normal">실제 통계</th><th className="py-2 text-right font-normal">시뮬레이션</th><th className="py-2 text-right font-normal">차이</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.path} className="border-b border-rule/60">
                <td className="py-2 font-bold">{r.name}</td>
                <td className="py-2 text-right font-mono">{r.real}%</td>
                <td className="py-2 text-right font-mono">{r.sim}%</td>
                <td className="py-2 text-right font-mono text-ink-2">{(r.sim - r.real >= 0 ? "+" : "−") + Math.abs(r.sim - r.real).toFixed(1)}%p</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-ink-2">실제 통계: 국세청·통계청 생존율(자세한 출처는 <Link href="/sources" className="underline">출처 페이지</Link>).</p>
      </section>

      <section aria-label="통계가 아닌 부분">
        <h3 className="text-xl font-extrabold">통계가 아닌 부분은 무엇인가요?</h3>
        <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed">
          <li><b>사건 카드 선택의 효과 숫자</b>(예: 월세를 협의하면 −60만 원)는 통계가 아니라 게임을 위한 가정입니다. 카드 위의 통계 문장만 실제 통계입니다.</li>
          <li><b>스마트스토어 매출의 구간별 분포</b>는 통계에 없어 평균으로 대신한 추정값입니다.</li>
          <li><b>기사에서만 확인한 숫자 {g.C}개</b>는 &ldquo;기사 인용&rdquo;으로 표시했고, 나중에 원자료로 바꿔 갑니다.</li>
          <li><b>체력과 가게 넘기기 규칙</b>은 통계가 없어 가정했습니다. 체력이 50 밑으로 내려가면 건강 때문에 접을 위험이 커지고(0이면 3배), 가게·스토어·앱을 넘길 때는 창업 비용만큼 돌려받는다고 봤습니다.</li>
          <li><b>스마트스토어의 첫해 폐업</b>은 통계보다 아직 조금 적게 나옵니다(1년 생존율 시뮬레이션 65.0% ↔ 통계 69.8%). 3년·5년 생존율은 맞춤.</li>
          <li><b>가게 이름과 사건</b>은 모두 지어낸 것이며 실제 가게와 관계가 없습니다.</li>
        </ul>
      </section>

      <section aria-label="자주 묻는 질문">
        <h3 className="text-xl font-extrabold">자주 묻는 질문</h3>
        <div className="mt-2 divide-y divide-rule border-y border-rule">
          {FAQ.map(([q, a]) => (
            <details key={q} className="py-3">
              <summary className="cursor-pointer text-sm font-bold">{q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-label="도움 받을 곳" className="rounded-md border border-rule bg-sheet-2 p-4 text-sm leading-relaxed">
        <h3 className="font-extrabold">가게 일이 힘들 때</h3>
        <p className="mt-1">폐업과 빚은 실제로 많은 분이 겪는 일입니다. <b>희망리턴패키지</b>(폐업·재기 지원), <b>새출발기금</b>(채무 조정), <b>노란우산</b>(폐업 공제) 같은 제도가 있습니다. 조건과 금액은 해마다 바뀌니 공식 누리집에서 확인하세요. 마음이 많이 힘들 때는 자살예방 상담전화 109에 연락할 수 있습니다.</p>
      </section>

      <footer className="border-t border-rule pt-4 text-xs leading-relaxed text-ink-2">
        <p><b>게임이며 창업·투자 조언이 아닙니다.</b> 회사·가게 이름과 사건은 지어낸 것입니다.</p>
        <p className="mt-1">v0.1 베타 · 2026-10-30 — 첫 화면, 도트 골목, 도감과 추모관, 오늘의 공채를 열었습니다.</p>
      </footer>
    </div>
  );
}
