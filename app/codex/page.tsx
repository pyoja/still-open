import { CodexClient } from "@/components/CodexClient";
import { gradeCounts } from "@/lib/landing/info";

export const metadata = { title: "도감과 추모관 · 태어나 보니 한국" };

export default function CodexPage() {
  return <CodexClient totalStats={gradeCounts().total} />;
}
