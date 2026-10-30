"use client";

import dynamic from "next/dynamic";
import type { GameMode } from "./Game";

// 저장된 판과 난수 씨앗을 브라우저에서만 읽으므로 서버에서는 그리지 않는다.
const Game = dynamic(() => import("./Game").then((m) => m.Game), {
  ssr: false,
  loading: () => <p className="py-20 text-center text-sm text-ink-2">가게를 준비하는 중…</p>,
});

export function PlayClient({ mode }: { mode: GameMode }) {
  return <Game mode={mode} />;
}
