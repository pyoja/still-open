/** 원 → "1억 2,345만 원". 만 원 아래는 버린다. */
export function formatWon(n: number): string {
  const sign = n < 0 ? "−" : "";
  const man = Math.round(Math.abs(n) / 10_000);
  if (man === 0) return "0원";
  const eok = Math.floor(man / 10_000);
  const rest = man % 10_000;
  const parts = [];
  if (eok > 0) parts.push(`${eok.toLocaleString("ko-KR")}억`);
  if (rest > 0) parts.push(`${rest.toLocaleString("ko-KR")}만`);
  return `${sign}${parts.join(" ")} 원`;
}
