import { CodexClient } from "@/components/CodexClient";
import { gradeCounts } from "@/lib/landing/info";

export const metadata = { title: "도감과 추모관 · 아직 영업 중" };

export default function CodexPage() {
  return <CodexClient totalStats={gradeCounts().total} />;
}
