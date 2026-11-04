import Link from "next/link";

const QA: [string, React.ReactNode][] = [
  ["이 게임은 어떤 게임인가요?", "한국의 시·군·구 한 곳에서 태어난 평범한 한 사람이 되어, 학교와 군대와 직장과 가족을 거쳐 끝까지 살아 보는 게임입니다. 태어날 동네는 추첨으로 정해지고, 그 사이의 선택은 직접 합니다."],
  ["태어날 동네는 어떻게 뽑히나요?", "실제 출생 통계의 비중대로 뽑힙니다. 많이 태어나는 동네가 더 자주 나옵니다. 지도의 버블 위치는 대략적인 자리입니다."],
  ["누가, 어떻게 시작하나요?", "만 15세 이상이면 가입 없이 바로 시작할 수 있습니다. 언제든 멈춰도 괜찮습니다."],
  ["기록은 어디에 남나요?", "내 기록과 훈장은 이 브라우저에만 저장됩니다. 다른 기기에서는 보이지 않고, 브라우저 기록을 지우면 함께 지워집니다."],
  ["이름과 사건은 실제인가요?", <>이름과 사건은 지어낸 것입니다. 숫자는 공개 통계를 따르고, 출처와 기준 연도는 <Link href="/sources" className="underline">출처 페이지</Link>에 있습니다. 위 숫자 3개는 실제 집계가 아니라 공개 통계를 나눈 환산값입니다.</>],
];

/** 안내·유의 문구를 맨 아래에 모아 둔 곳. 평소엔 접혀 있어 첫 화면의 몰입을 깨지 않는다 */
export function About() {
  return (
    <section aria-label="이 게임에 대해" className="mt-12 border-t border-rule pt-6">
      <h2 className="font-sign text-xl">이 게임에 대해</h2>
      <div className="mt-3 grid gap-x-8 lg:grid-cols-2">
        {QA.map(([q, a]) => (
          <details key={q} className="border-b border-dashed border-rule py-3">
            <summary className="cursor-pointer text-sm font-bold">{q}</summary>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
