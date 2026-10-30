import type { Metadata } from "next";
import { Black_Han_Sans } from "next/font/google";
import "./globals.css";

const blackHanSans = Black_Han_Sans({
  variable: "--font-sign",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "아직 영업 중",
  description: "실제 통계로 굴리는 가게 하나의 일생",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${blackHanSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
