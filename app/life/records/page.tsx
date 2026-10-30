import { MemorialClient } from "@/components/life/MemorialClient";
import { gradeCounts } from "@/lib/landing/info";

export const metadata = { title: "일생 추모관과 도감 · 태어나 보니 한국" };

export default function LifeRecordsPage() {
  return <MemorialClient totalNotes={gradeCounts().total} />;
}
