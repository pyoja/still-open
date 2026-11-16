"use client";
// 커스텀 모드 정하는 화면(2026-11-17 F, intent/fourth-play-28.md D6): 이름, 성별, 태어날 곳, 집안 형편. 나머지는 씨앗값대로.
// 정한 값은 이 화면 상태로만 LifeGame에 넘긴다(이름은 주소, 서버, 익명 한 줄 어디에도 보내지 않는다).
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SignButton } from "@/components/ui";
import { QUINTILE_NAME } from "@/lib/life/facts";
import { SIDO_LIST, cleanCustom, cleanName, pickInSido, sigunguOf, type Custom } from "@/lib/life/custom";

const LifeGame = dynamic(() => import("./LifeGame").then((m) => m.LifeGame), {
  ssr: false,
  loading: () => <p className="py-20 text-center text-sm text-ink-2">한 사람의 일생을 준비하는 중…</p>,
});

const RANDOM = "";
const field = "w-full min-w-0 rounded border border-rule bg-sheet px-3 py-2 text-base text-ink";
const label = "text-sm font-bold text-office";

/** 세 칸 이상 고르기 버튼(무작위 포함) */
function Choice<T extends string | number>({ value, onChange, items, name }: { value: T; onChange: (v: T) => void; items: [T, string][]; name: string }) {
  return (
    <div role="radiogroup" aria-label={name} className="grid grid-cols-3 gap-2">
      {items.map(([v, t]) => (
        <button key={String(v)} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={`rounded border-2 px-2 py-2 text-sm font-bold ${value === v ? "border-[#1a1f26] bg-sign text-[#1a1f26] dark:border-ink" : "border-rule bg-sheet text-ink"}`}>
          {t}
        </button>
      ))}
    </div>
  );
}

export function CustomSetup() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [sex, setSex] = useState<"" | "female" | "male">(RANDOM);
  const [sido, setSido] = useState(RANDOM);
  const [region, setRegion] = useState(RANDOM);
  const [q, setQ] = useState<number>(0);
  const [custom, setCustom] = useState<Custom | null>(null);

  const nm = cleanName(name);
  if (custom) return <LifeGame custom={custom} />;

  const start = () => {
    if (!nm.ok) return;
    const reg = region || (sido ? pickInSido(sido, Math.random()) : undefined);
    const c = cleanCustom({ name: nm.name || undefined, sex: sex || undefined, region: reg, quintile: q || undefined });
    // 아무것도 정하지 않았으면 평소 판(훈장도 받는다)
    if (!c) { router.push("/life"); return; }
    setCustom(c);
  };

  return (
    <div className="mx-auto flex w-full max-w-[34rem] flex-col gap-4 px-4 pb-16 pt-6">
      <section className="rounded-md border border-rule bg-sheet p-4">
        <h1 className="font-sign text-2xl">커스텀 모드</h1>
        <p className="mt-1 text-sm leading-relaxed text-ink-2">이름, 성별, 태어날 곳, 집안 형편만 정합니다. 나머지 일생은 평소처럼 통계대로 굴러갑니다. 비워 두거나 &lsquo;무작위&rsquo;로 두면 그 칸은 운에 맡깁니다.</p>

        <div className="mt-4 flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className={label}>이름 <span className="font-normal text-ink-2">(성 붙여 한글 2~5자, 비우면 무작위)</span></span>
            <input className={field} value={name} maxLength={12} onChange={(e) => setName(e.target.value)} placeholder="예: 김하늘" autoComplete="off" aria-invalid={!nm.ok} />
            {!nm.ok && <span className="text-xs text-seal">{nm.why}</span>}
          </label>

          <div className="flex flex-col gap-1">
            <span className={label}>성별</span>
            <Choice name="성별" value={sex} onChange={setSex} items={[[RANDOM, "무작위"], ["female", "여"], ["male", "남"]]} />
          </div>

          <div className="flex flex-col gap-1">
            <span className={label}>태어날 곳</span>
            <div className="grid grid-cols-2 gap-2">
              <select className={field} aria-label="시도" value={sido} onChange={(e) => { setSido(e.target.value); setRegion(RANDOM); }}>
                <option value={RANDOM}>시도 무작위</option>
                {SIDO_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <select className={field} aria-label="시군구" value={region} onChange={(e) => setRegion(e.target.value)} disabled={!sido}>
                <option value={RANDOM}>시군구 무작위</option>
                {sido && sigunguOf(sido).map((r) => <option key={r} value={r}>{r.split(" ").slice(1).join(" ")}</option>)}
              </select>
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className={label}>집안 형편 <span className="font-normal text-ink-2">(가구 소득 순서)</span></span>
            <select className={field} value={q} onChange={(e) => setQ(Number(e.target.value))}>
              <option value={0}>무작위</option>
              {QUINTILE_NAME.map((t, i) => <option key={t} value={i + 1}>{t}</option>)}
            </select>
          </label>
        </div>
      </section>

      <p className="text-xs leading-relaxed text-ink-2">이름은 이 화면에서만 쓰고 주소나 서버로 보내지 않습니다. 공유 링크에는 이름을 뺀 값만 담깁니다. 커스텀 판은 기록에 &lsquo;커스텀&rsquo;으로 남고 훈장과 도감, 첫 화면 통계에는 들어가지 않습니다.</p>

      <SignButton onClick={start} disabled={!nm.ok}>이대로 태어나기</SignButton>
      <Link href="/" className="text-center text-sm text-ink-2 underline underline-offset-4">처음 화면으로</Link>
      <p className="border-t border-rule pt-3 text-center text-xs text-ink-2">게임이며 창업, 투자 조언이 아닙니다.</p>
    </div>
  );
}
