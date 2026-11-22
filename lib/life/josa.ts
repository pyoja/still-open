// 슬롯 값 바로 뒤에 글로 박아 둔 조사(이/가, 은/는, 을/를, 과/와)를 값의 받침에 맞춘다(2026-11-19 10차).
// 조사 뒤에 한글이 이어지면(예: "{친구}이름") 조사가 아니라 낱말 시작이므로 건드리지 않는다.
const PAIRS: Record<string, [string, string]> = { 였: ["이었", "였"], 이: ["이", "가"], 가: ["이", "가"], 은: ["은", "는"], 는: ["은", "는"], 을: ["을", "를"], 를: ["을", "를"], 과: ["과", "와"], 와: ["과", "와"] };

/** 값의 마지막 글자가 한글이면 받침 여부, 아니면 undefined */
function hasBatchim(v: string): boolean | undefined {
  const c = v.charCodeAt(v.length - 1) - 0xac00;
  return c >= 0 && c <= 11171 ? c % 28 !== 0 : undefined;
}

/** `{슬롯}` 뒤의 글로 박아 둔 조사를 값에 맞춰 바꾸며 값을 채운다 */
export function fillSlots(text: string, value: (slot: string) => string): string {
  return text.replace(/\{([^}]+)\}((?:이|가|은|는|을|를|과|와)(?![가-힣])|였)?/g, (_, slot: string, josa?: string) => {
    const v = value(slot);
    if (!josa) return v;
    const b = hasBatchim(v);
    return v + (b === undefined ? josa : PAIRS[josa]![b ? 0 : 1]);
  });
}
