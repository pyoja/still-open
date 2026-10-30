import { PlayClient } from "@/components/PlayClient";

export const metadata = { title: "오늘의 공채 · 태어나 보니 한국" };

export default function DailyPage() {
  return <PlayClient mode="daily" />;
}
