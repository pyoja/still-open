"use client";
// 자동 결정 카운트다운: 켜져 있으면 막대가 줄어들다 0이 되면 onDone. 카드를 누르거나 선택 위에 마우스를 올리면 멈춘다.
import { useEffect, useRef, useState } from "react";

export function useAutoPick(auto: boolean, ms: number, onDone: () => void) {
  const [left, setLeft] = useState(1);
  const [touched, setTouched] = useState(false); // 카드를 눌렀다 = 끝까지 직접 고른다
  const [hover, setHover] = useState(false); // 선택 위에 마우스
  const leftRef = useRef(1);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  const halted = touched || hover;
  useEffect(() => {
    if (!auto || halted) return;
    const id = setInterval(() => {
      leftRef.current = Math.max(0, leftRef.current - 100 / ms);
      setLeft(leftRef.current);
      if (leftRef.current <= 0) { clearInterval(id); done.current(); }
    }, 100);
    return () => clearInterval(id);
  }, [auto, halted, ms]);
  return {
    left,
    stopped: halted,
    panelProps: { onPointerDown: () => setTouched(true) },
    optionsProps: { onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false) },
  };
}
