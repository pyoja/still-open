import type { YearRow } from "./simulate";

/**
 * 가족과 삶 패널의 연인, 친구, 반려동물, 취미, 가진 것(2026-11-13 사용자 6번).
 * 새 난수를 쓰지 않는다. 해마다 쌓인 사건 id와 줄에서만 읽어 내므로 simulate.ts, 골든 지문과 무관하다.
 * 통계가 없는 값(취미 Lv, 스마트폰 13세, 자동차 시기)은 게임 가정 D등급이다. 이유: 한국 첫 스마트폰 나이,
 * 취미별 참여율, 연령별 자동차 보유율을 못 찾아(docs/RESEARCH-SECOND-PLAY.md) 화면용 장식으로만 쓴다.
 */
export type FriendStage = "met" | "close" | "best" | "drift";
export interface Belong {
  lover?: { name?: string; since: number };
  friend?: { name?: string; stage: FriendStage; since: number };
  pet?: { name?: string; kind?: string; since: number; goneAt?: number };
  hobbies: { name: string; since: number; lv: number }[];
  items: { id: "phone" | "laptop" | "car" | "home"; name: string; since: number }[];
}

const FRIEND_STAGE: Record<string, FriendStage> = {
  cast_buddy_meet: "met", cast_friend_meet: "met", cast_friend_school: "met", cast_friend_high: "met", cast_friend_college: "met", cast_friend_adult: "met", cast_friend_late: "met",
  cast_friend_close: "close", cast_friend_best: "best", cast_friend_drift: "drift",
};
const PET_GONE = new Set(["pet_leave", "fm_pet_farewell", "pet_gone"]);
/** 연애가 이어지는 중임을 보이는 사건 */
const LOVE_ON = new Set(["fmc_second_date", "fm_date_course", "fm_office_love", "fmc_dating_fork", "fm_meet_parents", "fm_before_wedding_talk", "fm_live_together", "fmc_prop", "fm_date_poor", "y_c_confess"]);
const LOVE_OFF = new Set(["fm_breakup", "fm_lapse"]);
const HOBBY: Record<string, string> = {
  hobby: "취미 활동", hobby_deep_hike: "등산", hobby_deep_photo: "사진", hobby_deep_futsal: "풋살",
  l_hobby_start: "새 취미", l_hobby_start_later: "새 취미", l3_c_hobby_class: "복지관 수업", l3_c_hobby_class_later: "복지관 수업",
  l2_hike: "등산", l2_exercise_class: "운동 수업", club_regular: "동호회", l3_mountain_club: "산악회", s14_club_choice: "동아리", c10_sport_club: "운동 동호회",
};

const lv = (years: number) => Math.min(5, 1 + Math.floor(years / 3));

/** rows(지금까지의 해)에서 지금 시점의 소속을 읽는다. cast는 이름 채우기용(끝난 삶에만 있음) */
export function belongOf(rows: YearRow[], cast?: { role: string; name: string; first: number; last: number }[], seed = 0): Belong {
  const out: Belong = { hobbies: [], items: [] };
  if (rows.length === 0) return out;
  const nameOf = (role: string, r?: YearRow) => cast?.find((c) => c.role === role)?.name ?? (r?.who ? r.who[role as "친구" | "반려"] : undefined);
  const cur = rows[rows.length - 1];
  let lover: Belong["lover"];
  let friend: Belong["friend"];
  let pet: Belong["pet"];
  const hobbies = new Map<string, number>();
  for (const r of rows) {
    const ids = r.story.filter((s) => s.id !== "y_c_confess" || /사귀/.test(s.text)).map((s) => s.id ?? "");
    if (r.marital === "married") lover = undefined; // 결혼 중에는 가족 칸의 배우자가 대신한다
    else {
      if (ids.some((i) => LOVE_OFF.has(i))) lover = undefined;
      else if (ids.some((i) => LOVE_ON.has(i)) && !lover) lover = { since: r.age };
      if (lover && r.age - lover.since >= 4 && !ids.some((i) => LOVE_ON.has(i))) lover = undefined; // 소식 없이 흐지부지된 연애
    }
    for (const i of ids) {
      const st = FRIEND_STAGE[i];
      if (st) friend = { name: nameOf("친구", r), stage: st, since: friend?.since ?? r.age };
      if (i === "fm_pet_adopt") pet = { name: nameOf("반려", r), kind: r.story.find((x) => x.id === i)?.text.match(/강아지|고양이|앵무새|토끼|물고기/)?.[0], since: r.age };
      if (PET_GONE.has(i) && pet && pet.goneAt === undefined) pet.goneAt = r.age;
      if (HOBBY[i]) {
        // 복지관 수업은 고른 수업 이름으로(2026-11-18 7차 25번: 서예를 골랐으면 서예)
        const cls = i.startsWith("l3_c_hobby_class") ? r.story.find((s) => s.id === i)?.text.match(/^(.+?)반에 들었습니다/)?.[1] : undefined;
        const nm = cls ?? HOBBY[i];
        if (!hobbies.has(nm) && hobbies.size < 3) hobbies.set(nm, r.age);
      }
    }
  }
  if (lover && cur.marital !== "married") out.lover = lover;
  if (friend) out.friend = friend;
  if (pet) out.pet = pet;
  out.hobbies = [...hobbies].map(([name, since]) => ({ name, since, lv: lv(cur.age - since) }));
  // 가진 것
  if (cur.age >= 14) out.items.push({ id: "phone", name: "스마트폰", since: 14 });
  const col = rows.find((r) => r.status === "college" || r.status === "job" || r.status === "selfemp");
  if (col) out.items.push({ id: "laptop", name: "노트북", since: col.age });
  const carAge = 27 + (((seed * 2654435761) >>> 0) % 9); // 27~35세 사이에 처음 차를 산다(D등급 가정)
  if (cur.age >= carAge && cur.income > 0 && cur.status !== "retired") out.items.push({ id: "car", name: "자동차", since: carAge });
  else if (cur.age >= carAge && cur.status === "retired" && cur.bank > 0 && cur.age < 75) out.items.push({ id: "car", name: "자동차", since: carAge });
  if (cur.owner) out.items.push({ id: "home", name: "내 집", since: rows.find((r) => r.owner)?.age ?? cur.age });
  return out;
}
