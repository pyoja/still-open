// 한마디(2026-12-01): 이름 없이 남기는 40자 한 줄. 화면과 서버가 같은 검사를 쓴다(순수 함수).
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

export type NoteCheck = { ok: true; text: string } | { ok: false; code: "short" | "long" | "link" | "banned" | "crisis" };

/** 공백을 하나로 모으고 보이지 않는 글자를 뺀다 */
export function normalizeNote(raw: string): string {
  return raw.normalize("NFC").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, "").replace(/\s+/g, " ").trim();
}

const LINK = /https?:|www\.|\.(com|net|org|kr|io|co|me|ly|gg|xyz|link)\b|@|오픈채팅|오픈톡|카톡아이디|텔레그램|텔레|디엠|dm\b/i;
const PHONE = /\d[\d\s.\-]{6,}\d/;

// 욕설, 자음 욕, 성적인 말, 혐오 표현, 정치인과 정당 이름. 띄어쓰기를 지운 뒤 찾는다
const BANNED = [
  "씨발", "시발", "씨바", "씨팔", "시팔", "ㅆㅂ", "ㅅㅂ", "ㅂㅅ", "ㅈㄹ", "ㅁㅊ", "ㄲㅈ", "ㄷㅊ", "ㅈ같", "좆", "존나", "졸라",
  "병신", "븅신", "빙신", "개새끼", "개색", "개세끼", "새끼야", "지랄", "미친놈", "미친년", "또라이", "꺼져", "닥쳐", "엿먹", "느금", "니애미", "니미", "애미", "애비",
  "섹스", "보지", "자지", "야동",
  "한남", "김치녀", "틀딱", "짱깨", "쪽바리", "홍어", "일베", "메갈", "급식충", "맘충",
  "윤석열", "이재명", "문재인", "박근혜", "이명박", "한동훈", "조국", "국민의힘", "국힘", "민주당", "더불어민주", "정의당", "개혁신당",
];
// 올리지 않고 도움 전화를 보여 준다
const CRISIS = ["죽고싶", "죽고시프", "자살", "살기싫", "사라지고싶", "끝내고싶", "극단적선택", "목숨을끊", "뛰어내리고"];

export function checkNote(raw: string): NoteCheck {
  const text = normalizeNote(raw);
  const n = [...text].length;
  if (n < NOTE_MIN) return { ok: false, code: "short" };
  if (n > NOTE_MAX) return { ok: false, code: "long" };
  const flat = text.replace(/\s/g, "").toLowerCase();
  if (CRISIS.some((w) => flat.includes(w))) return { ok: false, code: "crisis" };
  if (LINK.test(text) || PHONE.test(text)) return { ok: false, code: "link" };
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
