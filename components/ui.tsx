"use client";
// 화면 공통 부품. 모양은 docs/DESIGN.md 5절을 따른다.
import { useState, type ReactNode, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { cite } from "@/lib/engine/data";
import { chipTone } from "@/lib/game/tone";
import { formatWon } from "@/lib/game/format";

export function SignButton({ children, onClick, disabled }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="sign-btn" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function GhostButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="w-full py-2 text-sm text-ink-2 underline underline-offset-4">
      {children}
    </button>
  );
}

/** 둘 중 하나(또는 여럿 중 하나)를 고르는 큰 알약 버튼 묶음. 체크박스·라디오를 대신한다. */
export function Segmented<T extends string | number | boolean>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; title: string; hint?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-2">
      <p className="text-sm font-bold">{label}</p>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={`rounded-md border-2 px-3 py-2.5 text-left transition-colors ${on ? "border-[#1a1f26] bg-sign text-[#1a1f26] shadow-[2px_2px_0_#1a1f26]" : "border-rule bg-sheet"}`}
            >
              <span className="block text-sm font-bold">{o.title}</span>
              {o.hint && <span className={`block text-xs ${on ? "text-[#1a1f26]/70" : "text-ink-2"}`}>{o.hint}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** 효과 칩: 좋은 변화는 초록, 나쁜 변화는 빨강, 방향 없는 말은 회색. ▲▼ 글자도 같이 써서 색만으로 뜻을 전하지 않는다. */
export function Chip({ text }: { text: string }) {
  const tone = chipTone(text);
  const cls = tone === "good" ? "bg-open/15 text-open" : tone === "bad" ? "bg-seal/15 text-seal" : "border border-rule text-ink-2";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${cls}`}>{text}</span>;
}

/** 서류 한 장: 위에 남색 머리띠, 모서리 3px. */
export function Doc({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`overflow-hidden rounded-[3px] border border-rule bg-sheet ${className}`}>
      <div className="bg-office px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-white dark:text-[#0d0f13]">{title}</div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-md border border-rule bg-sheet p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)] ${className}`}>
      {title && <h3 className="mb-2 text-sm font-bold">{title}</h3>}
      {children}
    </section>
  );
}

/** 도장 */
export function Stamp({ children, tone = "seal", className = "" }: { children: ReactNode; tone?: "seal" | "open"; className?: string }) {
  const c = tone === "seal" ? "border-seal text-seal" : "border-open text-open";
  return (
    <span className={`stamp-in inline-grid h-16 w-16 place-items-center rounded-full border-4 text-sm font-black ${c} ${className}`}>
      {children}
    </span>
  );
}

export function Cite({ id, dark }: { id: string; dark?: boolean }) {
  const c = cite(id);
  return (
    <span className={`text-[13px] ${dark ? "text-white/50" : "text-ink-2"}`}>
      {c.source.length > 46 ? `${c.source.slice(0, 44)}…` : c.source} · {c.year}
      {c.grade === "C" || c.grade === "D" ? " · 기사 인용" : ""}
    </span>
  );
}

/** 접고 펴는 화살표(글자 대신 선 두 개라 어느 글꼴에서도 같은 모양) */
export function Chevron({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" className={`shrink-0 self-center text-ink-2 transition-transform ${open ? "rotate-180" : ""}`}>
      <path d="M2 4.2 6 8l4-3.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 통계 줄: 초록 "통계" 라벨 + 한 문장 + `기관 · 연도` + ⌄. 기본은 한 줄로 접혀 있고, 누르면 문장 전체와 전체 출처가 펼쳐진다. */
export function NoteLine({ text, id, className = "" }: { text: string; id: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const c = cite(id);
  const org = c.source.split("·")[0].trim();
  const mark = c.grade === "C" || c.grade === "D" ? " · 기사 인용" : "";
  return (
    <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={`통계: ${text}. 출처 ${c.source} ${c.year}`} className={`block w-full text-left ${className}`}>
      <span className="flex items-baseline gap-2">
        <span className="shrink-0 rounded-sm bg-open/15 px-1.5 text-[13px] font-bold text-open">통계</span>
        <span className={`min-w-0 flex-1 text-[14px] leading-snug ${open ? "" : "truncate"}`}>{text}</span>
        {!open && <span className="hidden shrink-0 text-[13px] text-ink-2 sm:inline">{org} · {c.year}</span>}
        <Chevron open={open} />
      </span>
      {open && <span className="mt-0.5 block text-[13px] text-ink-2">{c.source} · {c.year}{mark}</span>}
    </button>
  );
}

/** 값이 바뀐 만큼 ▲ 초록 / ▼ 빨강. goodWhenUp=false면(빚·비용) 반대로 칠한다. */
export function Delta({ value, fmt = formatWon, goodWhenUp = true }: { value: number; fmt?: (n: number) => string; goodWhenUp?: boolean }) {
  if (Math.abs(value) < 1) return <span className="font-mono text-xs text-ink-2">–</span>;
  const up = value > 0;
  const good = up === goodWhenUp;
  return (
    <span className={`font-mono text-xs font-bold ${good ? "text-open" : "text-seal"}`}>
      {up ? "▲" : "▼"} {fmt(Math.abs(value))}
    </span>
  );
}

/** 상태 칸 하나: 이름, 값, 바뀐 만큼 */
export function Stat({ label, value, delta, tone }: { label: string; value: string; delta?: ReactNode; tone?: "bad" }) {
  return (
    <div className="rounded-md bg-sheet-2 px-3 py-2">
      <p className="text-[13px] text-ink-2">{label}</p>
      <p className={`font-mono text-base font-bold tabular-nums ${tone === "bad" ? "text-seal" : ""}`}>{value}</p>
      <div className="h-4">{delta}</div>
    </div>
  );
}

/** 체력 막대. 낮아질수록 노랑 → 빨강. 숫자도 같이 쓴다. help가 있으면 마우스를 올리거나 누르면 "이 막대가 하는 일" 한 줄이 뜬다 */
export function Meter({ label, value, delta, help }: { label: string; value: number; delta?: number; help?: string }) {
  const [show, setShow] = useState(false);
  const color = value > 50 ? "bg-open" : value > 25 ? "bg-warn" : "bg-seal";
  const tip = help
    ? { role: "button", tabIndex: 0, "aria-expanded": show, onClick: () => setShow((s) => !s), onKeyDown: (e: RKeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setShow((s) => !s); } }, onPointerEnter: (e: RPointerEvent) => { if (e.pointerType === "mouse") setShow(true); }, onPointerLeave: (e: RPointerEvent) => { if (e.pointerType === "mouse") setShow(false); }, onBlur: () => setShow(false) }
    : {};
  return (
    <div className={`relative rounded-md bg-sheet-2 px-3 py-2 ${help ? "cursor-help" : ""}`} {...tip}>
      {help && show && <span role="tooltip" className="absolute inset-x-0 top-full z-20 mt-1 rounded border border-rule bg-sheet p-2 text-xs leading-snug text-ink shadow-md">{help}</span>}
      <div className="flex items-baseline justify-between">
        <p className="text-[13px] text-ink-2">{label}</p>
        <p className="font-mono text-sm font-bold">{Math.round(value)}</p>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-rule" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
        <div className={`h-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
      <div className="mt-0.5 h-4">{delta !== undefined && <Delta value={delta} fmt={(n) => String(Math.round(n))} />}</div>
    </div>
  );
}
