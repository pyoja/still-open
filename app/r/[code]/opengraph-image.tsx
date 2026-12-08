// 결과 공유 링크(/r/<코드>)의 미리보기 그림. 마지막 문장을 가장 크게, 태어난 곳과 나이는 작게. 점수나 등급은 넣지 않는다.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { decodeResult } from "@/lib/life/shareResult";

export const alt = "태어나 보니 한국: 한 사람의 일생 결과 카드";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// 글꼴(Pretendard 일부 글자만 남긴 판, assets/fonts/Pretendard-OFL.txt)은 서버가 뜬 뒤 한 번만 읽는다.
// "use cache"로 담으면 캐시에서 꺼낸 바이트가 깨져 두 번째 요청부터 그림이 실패했다(Unsupported OpenType signature).
// 경로는 고정 문자열로 둔다: 그래야 배포 때 이 파일들이 함수 묶음에 실린다.
const ab = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
let loaded: Promise<ArrayBuffer[]> | undefined;
const fonts = () =>
  (loaded ??= Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Pretendard-Bold-sub.otf")).then(ab),
    readFile(join(process.cwd(), "assets/fonts/Pretendard-Medium-sub.otf")).then(ab),
  ]));

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const r = decodeResult(code);
  const [bold, medium] = await fonts();
  const last = r?.last ?? "한국의 한 동네에서 태어나 마지막 날까지 살아 보는 게임";
  const big = last.length > 48 ? 50 : last.length > 34 ? 58 : 66;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0d0f13", color: "#ffffff", fontFamily: "Pretendard", padding: "56px 72px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28, fontWeight: 700 }}>
          <div style={{ display: "flex", color: "#f2b630" }}>태어나 보니 한국</div>
          {r && <div style={{ display: "flex", color: "rgba(255,255,255,0.6)", fontWeight: 500 }}>{r.title}</div>}
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: big, fontWeight: 700, lineHeight: 1.4, wordBreak: "keep-all" }}>{last}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 30, fontWeight: 500, color: "rgba(255,255,255,0.75)" }}>
          <div style={{ display: "flex", gap: 24 }}>
            {r ? [r.name, `${r.region}에서 태어나 ${r.age}세`, r.job].filter(Boolean).map((t) => <div key={t} style={{ display: "flex" }}>{t}</div>) : "실제 통계로 사는 한 사람의 일생"}
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.5)" }}>게임 속 인생입니다</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Pretendard", data: bold, style: "normal", weight: 700 },
        { name: "Pretendard", data: medium, style: "normal", weight: 500 },
      ],
    },
  );
}
