import type { Metadata } from "next";
import { Black_Han_Sans, IBM_Plex_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const blackHanSans = Black_Han_Sans({
  variable: "--font-sign",
  weight: "400",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  weight: ["500", "600"],
  subsets: ["latin"],
});

const description =
  "태어날 동네는 추첨이고 학교와 일, 가족과 집은 실제 통계대로 굴러갑니다. 한국에서 태어난 한 사람의 일생 게임.";

// 미리보기 그림 주소의 기준. Vercel이 운영 주소를 넣어 주므로 프로젝트 이름을 바꿔도 따라간다.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://still-open-lovat.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "태어나 보니 한국",
  description,
  openGraph: { title: "태어나 보니 한국", description, siteName: "태어나 보니 한국", locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image", title: "태어나 보니 한국", description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${blackHanSans.variable} ${plexMono.variable} h-full antialiased`}>
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/pretendard.css" />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
