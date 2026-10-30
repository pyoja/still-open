import { PlayClient } from "@/components/PlayClient";

export const metadata = { title: "오늘의 공채 · 아직 영업 중" };

export default function DailyPage() {
  return <PlayClient mode="daily" />;
}
