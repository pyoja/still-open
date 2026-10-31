import Link from "next/link";

/** 랜딩의 시작 버튼 하나. */
export function StartCta() {
  return (
    <Link
      href="/life"
      className="block rounded-md border-2 border-[#1a1f26] bg-sign px-5 py-4 text-center text-xl font-extrabold text-[#1a1f26] shadow-[3px_3px_0_#1a1f26] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#1a1f26] sm:max-w-sm"
    >
      일생 시작하기
    </Link>
  );
}
