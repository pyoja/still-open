// 결말 문장을 문장마다 한 줄로 나눈다. 마침표 뒤에 공백이 올 때만 자르므로 "0.799명" 같은 소수점은 그대로 둔다.
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
