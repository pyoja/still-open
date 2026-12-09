"use client";
// 도트 캔버스를 정수 배로만 키워 번지지 않게 하는 틀. 남는 폭은 양옆 여백(레터박스)으로 둔다.
// 기기 화소(devicePixelRatio) 기준으로 정수 배를 구한다: 화소 비율 2인 폰에서는 1.5배도 정수 배다.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** 칸 폭(css px)과 그림 폭(점), 기기 화소 비율로 정수 배를 정한 뒤 css 폭을 돌려준다. 못 채우면 null(꽉 채움) */
export function snapWidth(avail: number, w: number, dpr: number): number | null {
  const k = Math.floor((avail * dpr) / w);
  return k >= 1 ? (k * w) / dpr : null;
}

export function IntFit({ w, children, className }: { w: number; children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [css, setCss] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setCss(snapWidth(el.clientWidth, w, window.devicePixelRatio || 1));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={box} className={className}>
      <div className="mx-auto overflow-hidden rounded-md" style={{ width: css ?? "100%", boxShadow: "0 0 0 1px var(--color-rule)" }}>
        {children}
      </div>
    </div>
  );
}
