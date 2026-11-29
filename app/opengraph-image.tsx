// 링크 미리보기 그림(카톡, X, 디스코드 등). 빌드 때 한 번 만들어지는 정적 그림이다.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { gradeCounts } from "@/lib/landing/info";
import { regionCount } from "@/lib/life/facts";

export const alt = "태어나 보니 한국: 실제 통계로 사는 한 사람의 일생 게임";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// 파일 읽기를 캐시해 빌드 때 한 번만 그리게 한다(cacheComponents에서는 캐시 안 된 읽기가 요청마다 돈다).
async function load() {
  "use cache";
  cacheLife("max");
  const font = await readFile(join(process.cwd(), "assets/fonts/BlackHanSans-Regular.ttf"));
  return { font: new Uint8Array(font), regions: regionCount(), stats: gradeCounts().total };
}

export default async function Image() {
  const { font, regions, stats } = await load();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#eef1f4",
          color: "#1a1f26",
          fontFamily: "BlackHanSans",
          gap: 44,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            background: "#f2b630",
            border: "8px solid #1a1f26",
            borderRadius: 18,
            padding: "28px 72px",
            fontSize: 118,
            lineHeight: 1.1,
          }}
        >
          <div style={{ display: "flex" }}>태어나 보니</div>
          <div style={{ display: "flex", color: "#c2362b" }}>한국</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", fontSize: 44 }}>
            {`전국 ${regions}곳 중 한 동네에서 태어나 마지막 날까지 삽니다.`}
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#5b6470" }}>
            {`실제 통계 ${stats}개 · 숫자마다 출처와 연도 · 무료`}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "BlackHanSans", data: font.buffer as ArrayBuffer, style: "normal", weight: 400 }] },
  );
}
