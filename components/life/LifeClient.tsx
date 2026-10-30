"use client";

import dynamic from "next/dynamic";

// 난수 씨앗을 브라우저에서 뽑으므로 서버에서는 그리지 않는다.
const LifeGame = dynamic(() => import("./LifeGame").then((m) => m.LifeGame), {
  ssr: false,
  loading: () => <p className="py-20 text-center text-sm text-ink-2">한 사람의 일생을 준비하는 중…</p>,
});

export function LifeClient() {
  return <LifeGame />;
}
