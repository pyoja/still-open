// 한마디(2026-12-01): 이름 없이 남기는 40자 한 줄. 화면과 서버가 같은 검사를 쓴다(순수 함수).
import words from "./words.json";
export const NOTE_MIN = 2;
export const NOTE_MAX = 40;
/** 기기 하나가 하루에 남길 수 있는 수, 숨김까지 신고 수, 첫 화면에 처음 보이는 수 */
export const DAILY_LIMIT = 3;
export const HIDE_AT = 3;
export const FIRST_SHOWN = 6;
/** 이 수보다 적게 살았으면 "지금까지 N명" 줄을 숨긴다(작은 숫자는 오해를 부른다) */
export const STATS_MIN = 30;
/** 한마디가 이보다 적으면 첫 한마디 안내와 방금 끝난 인생을 함께 보인다 */
export const FEW_NOTES = 3;

export type NoteCheck = { ok: true; text: string } | { ok: false; code: "short" | "long" | "link" | "ad" | "banned" | "crisis" };

/** 공백을 하나로 모으고 보이지 않는 글자를 뺀다 */
export function normalizeNote(raw: string): string {
  return raw.normalize("NFC").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "").replace(/\s+/g, " ").trim();
}

// 링크, 이메일, 메신저 아이디(카톡 abc123처럼 뒤에 영문, 숫자가 붙은 것)
const LINK = /https?:|www\.|\.(com|net|org|kr|io|co|me|ly|gg|xyz|link)\b|@|\bdm\b|(카톡|카카오톡?|텔레)\s*(아이디|id)?\s*[:：]?\s*[a-z0-9_.]{3,}/i;
const PHONE = /\d[\d\s.\-]{6,}\d/;

// 금칙어는 lib/voices/words.json 한 곳에 둔다. 욕설, 혐오 표현, 정치인과 정당 이름(banned), 광고(ad), 걸리면 안 되는 말(allow), 위기(crisis)
const { banned: BANNED, ad: AD, allow: ALLOW, crisis: CRISIS } = words;

/** 띄어쓰기, 숫자, 기호를 지우고(시1발, ㅅ.ㅂ) 소문자로. 걸리면 안 되는 말(시발점)은 먼저 지운다 */
export function flatten(text: string): string {
  let f = text.toLowerCase().replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z]/g, "");
  for (const w of ALLOW) f = f.split(w).join("");
  return f;
}

export function checkNote(raw: string): NoteCheck {
  const text = normalizeNote(raw);
  const n = [...text].length;
  if (n < NOTE_MIN) return { ok: false, code: "short" };
  if (n > NOTE_MAX) return { ok: false, code: "long" };
  const flat = flatten(text);
  if (CRISIS.some((w) => flat.includes(w))) return { ok: false, code: "crisis" };
  if (LINK.test(text) || PHONE.test(text)) return { ok: false, code: "link" };
  if (AD.some((w) => flat.includes(w))) return { ok: false, code: "ad" };
  if (BANNED.some((w) => flat.includes(w))) return { ok: false, code: "banned" };
  return { ok: true, text };
}

const batchim = (s: string) => {
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  return c >= 0 && c <= 11171 ? c % 28 : -1;
};
/** 받침이 없거나 ㄹ이면 "로", 있으면 "으로" */
export const ro = (s: string) => { const b = batchim(s); return b === 0 || b === 8 ? "로" : b > 0 ? "으로" : "로"; };

/** "81세에 「결말」로 끝난 인생" */
export function endedLabel(age: number, title: string): string {
  return `${age}세에 「${title}」${ro(title)} 끝난 인생`;
}
