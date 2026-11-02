"use client";
// 이번 해 게이지 + 시계. 해가 차오르면 onYear를 부른다. 배속에 맞춰 차오르고 멈춤·결정 중엔 선다.
// 다시 그리기는 이 컴포넌트 안에서만 일어나게 해서(0.05초마다) 화면 전체가 흔들리지 않게 한다.
import { useEffect, useRef, useState } from "react";

const TICK = 50;

export function YearClock({ running, ms, age, skip, onYear, onProgress }: { running: boolean; ms: number; age: number; skip: number; onYear: () => void; onProgress?: (p: number) => void }) {
  const [p, setP] = useState(0);
  const pr = useRef(1); // 처음엔 바로 첫 해를 굴린다
  const cb = useRef(onYear);
  const lastSkip = useRef(skip);
  const prog = useRef(onProgress);
  useEffect(() => { cb.current = onYear; prog.current = onProgress; });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      pr.current += TICK / ms;
      if (pr.current >= 1) { pr.current = 0; setP(0); cb.current(); prog.current?.(0); } else { setP(pr.current); prog.current?.(pr.current); }
    }, TICK);
    return () => clearInterval(id);
  }, [running, ms]);

  // Enter: 한 해 즉시 넘기기(멈춤 중에도 한 해씩)
  useEffect(() => {
    if (skip === lastSkip.current) return;
    lastSkip.current = skip;
    const t = setTimeout(() => { pr.current = 0; setP(0); cb.current(); }, 0);
    return () => clearTimeout(t);
  }, [skip]);

  return (
    <div aria-label="이번 해 진행">
      <div className="flex justify-between text-[13px] text-ink-2">
        <span>{age}세 → {age + 1}세</span>
        <span>{running ? "이번 해가 흘러가는 중" : "시간이 멈춰 있어요"}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-rule" role="progressbar" aria-label="이번 해 진행률" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}>
        <div className={`h-full ${running ? "bg-office" : "bg-ink-2"}`} style={{ width: `${p * 100}%` }} />
      </div>
    </div>
  );
}
