// 결과 공유 링크를 연 친구가 보는 화면: 보낸 사람의 결과 카드 → [나도 태어나기]. 주소 규칙은 lib/life/shareResult.ts
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { decodeResult } from "@/lib/life/shareResult";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = decodeResult((await params).code);
  if (!r) return { title: "태어나 보니 한국" };
  const title = `${r.name ? `${r.name}의 일생` : "한 사람의 일생"}: ${r.title}`;
  const description = `${r.region}에서 태어나 ${r.age}세에 떠났습니다. ${r.last}`;
  return {
    title: `${title} | 태어나 보니 한국`,
    description,
    openGraph: { title, description, siteName: "태어나 보니 한국", locale: "ko_KR", type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

async function Result({ params }: Props) {
  const { code } = await params;
  const r = decodeResult(code);
  if (!r) return <p className="text-center text-sm text-ink-2">링크가 잘렸거나 잘못되어 결과를 열 수 없습니다.</p>;
  return (
    <figure className="flex flex-col gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element -- 같은 경로의 미리보기 그림을 그대로 보여 준다 */}
      <img
        src={`/r/${code}/opengraph-image`}
        width={1200}
        height={630}
        alt={`${r.name ?? "한 사람"}의 일생. ${r.region}에서 태어나 ${r.age}세. ${r.last}`}
        className="h-auto w-full rounded-md border border-rule"
      />
      <figcaption className="text-center text-sm text-ink-2">
        {r.name ? `${r.name}의 일생` : "한 사람의 일생"}: <b className="text-ink">{r.title}</b>
      </figcaption>
    </figure>
  );
}

export default function SharedResultPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center gap-6 px-4 py-10">
      <p className="font-sign text-2xl">태어나 보니 한국</p>
      <Suspense fallback={<div className="aspect-[1200/630] w-full rounded-md border border-rule bg-night" />}>
        <Result params={params} />
      </Suspense>
      <Link href="/life" className="sign-btn max-w-sm py-4 text-center text-xl">나도 태어나기</Link>
      <p className="text-center text-sm text-ink-2">태어날 동네는 추첨이고 학교와 일과 가족은 실제 통계대로 굴러갑니다.</p>
      <p className="text-center text-xs text-ink-2">게임이며 창업, 투자 조언이 아닙니다. 이름과 사건은 지어낸 것입니다.</p>
    </main>
  );
}
