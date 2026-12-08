// 중장년·돌봄·은퇴·노년 풀(1): 갱년기·건강검진·자녀 독립·부모 돌봄·은퇴 준비와 그 선택들. 은퇴 이후는 later_life_2.ts.
// 작성 방법은 types.ts 와 define.ts, 예시는 adult.ts 를 본다. 이야기는 허구이며 숫자는 note로만 읽는다.
import { num, share } from "../../engine/data";
import { choice, story } from "./define";
import { LATER_STORIES_2 } from "./later_life_2";
import { LATER_CHOICES_3, LATER_STORIES_3 } from "./later_life_3";
import { LATER_STORIES_4 } from "./later_life_4";
import type { ChoiceDef, Cond, NoteDef, StoryDef } from "./types";

const JOB: Cond = { status: ["job"] };
const NOTE_ALONE: NoteDef = { id: "family.elderly_alone.rate.national", text: () => `전체 일반가구 가운데 65세 이상이 혼자 사는 가구는 ${num("family.elderly_alone.rate.national")}%입니다(전국)` };
const NOTE_CARE: NoteDef = { id: "events.care.longterm", text: () => `노인 장기요양 인정을 받은 사람은 한 해에 ${Math.round(num("events.care.longterm") / 10000)}만 명 남짓입니다` };
const NOTE_LEAVE: NoteDef = { id: "work.longest_job.leave_age.avg", text: () => `55~79세가 평생 가장 오래 일한 일자리를 그만둔 나이는 평균 ${num("work.longest_job.leave_age.avg")}세입니다` };
const NOTE_FAMILY_CARE: NoteDef = { id: "work.longest_job.leave_reason.dist", text: () => `일자리를 그만둔 이유 가운데 가족을 돌보기 위해가 ${share("work.longest_job.leave_reason.dist", "가족을 돌보기 위해")}%입니다(55~79세)` };
const NOTE_SOCIAL: NoteDef = { id: "health.social_support.korea", text: () => `어려울 때 의지할 사람이 있다고 답한 비율은 ${num("health.social_support.korea")}%로 보입니다(정의 확인 필요)` };
const NOTE_ASSET: NoteDef = { id: "money.asset.median.all", text: () => `전 가구 자산 중앙값은 ${num("money.asset.median.all")}만 원입니다` };
const NOTE_HOME: NoteDef = { id: "money.homeownership.all", text: () => `집을 가진 사람은 ${num("money.homeownership.all")}%입니다(전 연령 평균 아님)` };
const NOTE_AGING: NoteDef = { id: "future.elderly_share.path", text: () => "우리나라는 빠르게 늙어 가는 중입니다(고령 인구 비중 전망)" };

const LATER_STORIES_1: StoryDef[] = [
  // ---------- 갱년기·중년의 몸 ----------
  story("l1_menopause", ["건강", "갱년기"], [46, 56], [
    "밤마다 열이 올라 이불을 걷어찼고 아침이면 베개가 땀에 젖어 있었습니다.",
    "이유 없이 짜증이 늘어 가족에게 자꾸 사과했고 갱년기라는 말을 처음 인정했습니다.",
    "친구들과 갱년기 증상을 이야기하다 다들 비슷하다는 걸 알고 웃음이 터졌습니다.",
  ], { when: { sex: "female" }, tone: "bad", fx: { health: -3, mind: -2 }, cooldown: 6, once: true, w: 5 }),
  story("l1_male_menopause", ["건강", "갱년기"], [48, 58], [
    "기운이 없고 의욕이 줄어 병원에 갔더니 호르몬 검사를 받아 보라고 했습니다.",
    "가족이 요즘 짜증이 늘었다고 하자 거울 속 미간에 주름이 하나 늘어 있었습니다.",
    "운동을 시작한 지 한 달 만에 잠이 달라졌고 몸이 가벼워지자 마음도 따라왔습니다.",
  ], { when: { sex: "male" }, tone: "plain", fx: { health: -2, mind: -1 }, cooldown: 8 }),
  story("l1_checkup_normal", ["건강", "건강검진"], [40, 70], [
    "검진 결과표에 콜레스테롤이 조금 높게 나와 식단을 살피기로 했습니다.",
    "내시경 검사를 앞두고 하루 종일 굶은 채 대기실에서 번호표를 꼭 쥐고 있었습니다.",
    "검진 결과 몇 가지가 주의 단계였는데 의사는 생활 습관만 바꿔도 좋아진다고 했습니다.",
  ], { when: { status: ["job", "selfemp", "retired", "seeking"] }, tone: "plain", fx: { health: 1 }, cooldown: 3, w: 2 }),
  story("l1_blood_pressure", ["건강", "혈압"], [45, 80], [
    "혈압이 조금 높다는 말에 짠 음식을 줄이고 아침마다 혈압을 재기 시작했습니다.",
    "평생 먹을 혈압약이라는 말에 요일별 약통을 하나 샀습니다.",
    "아침마다 잰 혈압을 공책에 적어 의사에게 보였더니 꼼꼼히 봐 주어 고마웠습니다.",
  ], { when: {}, tone: "bad", fx: { health: -2 }, cooldown: 10 }),
  story("l1_sugar", ["건강", "당뇨"], [45, 80], [
    "혈당이 높다는 결과지를 몇 번이나 다시 읽고 나서 밥공기를 줄이고 식후 걷기를 시작했습니다.",
    "단 음식은 좀처럼 줄지 않았는데 가족이 같이 식단을 바꿔 주어 버텼습니다.",
    "몇 달 만에 수치가 안정돼 의사에게 칭찬을 듣고 작은 변화가 쌓이는 맛을 알았습니다.",
  ], { when: {}, tone: "bad", fx: { health: -2, mind: -1 }, cooldown: 10 }),
  story("l1_knee_back", ["건강", "관절"], [45, 80], [
    "계단에서 무릎이 시큰거려 정형외과에 갔더니 체중을 줄이라고 했습니다.",
    "허리가 뻐근해 물리치료를 받고 집에서도 스트레칭을 챙겼습니다.",
    "어깨 통증으로 팔이 올라가지 않았는데 재활 운동 한 달 만에 팔이 다시 올라갔습니다.",
  ], { when: {}, tone: "bad", fx: { health: -2 }, cooldown: 8 }),
  story("l1_surgery", ["건강", "수술"], [45, 80], [
    "수술 날짜가 잡혀 잠을 설치는 동안 가족이 곁에서 손을 꼭 잡아 주었습니다.",
    "수술을 무사히 마치고 병실에서 눈을 뜨자 간호사가 건넨 물 한 모금이 달았습니다.",
    "재활 치료는 길었어도 하루하루 나아졌고 첫 산책 날에는 바람을 오래 맞고 서 있었습니다.",
  ], { when: {}, tone: "bad", fx: { health: -4, mind: -1 }, cooldown: 12, sets: ["l_surgery"], once: true, w: 0.6 }),
  story("l1_sleep_tired", ["건강", "수면"], [45, 70], [
    "새벽에 자주 깨 낮에는 졸려 일에 집중하기 어려웠습니다.",
    "잠들기 전 스마트폰을 줄이고 차를 한 잔 데워 마셨더니 조금씩 잘 수 있었습니다.",
    "숙면 베개도 사 봤는데 효과는 낮 산책이 가장 좋았습니다.",
  ], { when: {}, tone: "bad", fx: { health: -1, mind: -1 }, cooldown: 7 }),
  story("l1_walk_habit", ["건강", "운동"], [42, 70], [
    "퇴근길에 한 정거장 먼저 내려 걸었더니 한 달 뒤 허리띠 구멍이 하나 줄었습니다.",
    "동네 헬스장에서 숨이 차 금방 내려왔는데 다음 날 또 러닝머신에 올랐습니다.",
    "주말 아침 배드민턴 모임에 들어가 땀 흘린 뒤 먹는 국밥이 꿀맛이었습니다.",
  ], { when: { status: ["job", "selfemp", "seeking"] }, tone: "good", fx: { health: 3, mind: 1, bond: 1 }, cooldown: 6 }),
  story("l1_quit_smoking", ["건강", "금연"], [40, 65], [
    "보건소 금연 클리닉에서 상담사 도움으로 금연 첫 한 주를 버텼습니다.",
    "금연 한 달째 껌을 씹으며 버텼고 계단을 오를 때 숨이 덜 차서 놀랐습니다.",
    "금연 석 달 기념으로 가족이 소박한 저녁을 차렸고 친구가 써 준 응원 편지에 눈시울이 붉어졌습니다.",
  ], { when: {}, tone: "good", fx: { health: 3, mind: 2 }, cooldown: 20, once: true, w: 0.8 }),
  story("l1_drink_less", ["건강", "음주"], [40, 65], [
    "회식 자리에서 술을 사양하는 법을 익혔고 처음엔 어색했어도 다음 날 아침이 가벼웠습니다.",
    "간 수치가 높게 나와 술을 멀리하는 대신 저녁 산책이 새 친구가 됐습니다.",
    "{친구}(과)와 술 대신 차를 마시기로 했더니 말이 오히려 더 길어졌습니다.",
  ], { when: {}, tone: "plain", fx: { health: 2 }, cooldown: 8, once: true }),
  story("l1_vitamin_trend", ["건강", "건강식품"], [45, 75], [
    "{친구}(이)가 권한 영양제를 몇 가지 샀더니 약통이 가득 차 약사가 중복 성분을 짚어 주었습니다.",
    "홈쇼핑 건강식품 광고에 혹해 전화기를 들었다가 병원 진료가 먼저라는 가족의 말에 멈췄습니다.",
    "식탁에 채소를 늘리고 영양제는 줄였더니 몸이 오히려 가벼워졌습니다.",
  ], { when: {}, tone: "plain", fx: { health: 1 }, cooldown: 7 }),
  // ---------- 40~50대 일과 돈 ----------
  story("l1_forty_slump", ["마음", "중년의위기"], [42, 55], [
    "거울 속 얼굴이 낯설어 이렇게 일만 하다 끝나는 걸까 하는 생각이 퇴근길에 불쑥 들었습니다.",
    "동창 모임에서 친구들의 근황을 듣고 나도 모르게 비교하다 보니 집에 오는 길이 길었습니다.",
    "일요일 밤 이유도 모르게 눈물이 나서 불 켜진 거실 소파에 가만히 앉아 있었습니다.",
  ], { when: JOB, tone: "bad", fx: { mind: -3 }, cooldown: 8 }),
  story("l1_job_new_skill", ["일", "배움"], [42, 58], [
    "후배에게 새 프로그램 쓰는 법을 배우며 부끄러움보다 새로 안 즐거움이 컸습니다.",
    "주말 강의를 신청해 오랜만에 필기를 하며 머리가 아직 말랑하다는 걸 확인했습니다.",
    "자격증 시험 준비를 시작해 아이 책상 옆에 앉아 같이 공부하며 서로 응원이 됐습니다.",
  ], { when: JOB, tone: "good", fx: { skill: 3, mind: 1 }, cooldown: 6 }),
  story("l1_pressure_senior", ["일", "직장내입지"], [45, 58], [
    "회의에서 내 의견이 후배들 말에 묻혀 한발 물러서서 지켜보는 연습을 해 봤습니다.",
    "팀장이 젊은 후배로 바뀌자, 첫 회의 전에 지난 자료를 정리해 그 자리에 놓아 두었습니다.",
    "업무 메신저가 낯설어 헤매다 옆자리 후배가 천천히 알려 주어 얼굴이 붉어졌습니다.",
  ], { when: JOB, tone: "bad", fx: { mind: -2, skill: 1 }, cooldown: 6 }),
  story("l1_honor_retire", ["일", "희망퇴직"], [48, 58], [
    "회사에 희망퇴직 안내문이 돌아 점심시간에도 동료들 사이에 침묵이 길었습니다.",
    "나보다 오래 다닌 선배가 먼저 짐을 싸는 모습을 책상 앞에서 오래 서서 봤습니다.",
    "퇴직 위로금과 남은 월급을 계산기로 몇 번이나 두드려도 결론이 쉽게 나지 않았습니다.",
  ], { when: { ...JOB, industry: ["제조", "금융", "정보통신", "도매", "건설"], size: ["50~299인", "300인 이상"] }, tone: "bad", fx: { mind: -3 }, cooldown: 6, note: NOTE_LEAVE }),
  story("l1_small_firm_close", ["일", "작은회사"], [45, 62], [
    "일하던 작은 회사가 문을 닫는다며 사장님이 직원들에게 고개를 숙였습니다.",
    "거래처가 줄어 월급이 밀리는 날에도 동료들과 서로 다독이며 버텼습니다.",
    "사장님이 마지막 월급을 챙겨 주며 고생했다고 하셔서 서로 눈이 붉어졌습니다.",
  ], { when: { ...JOB, size: ["5인 미만", "5~49인"] }, tone: "bad", fx: { mind: -3 }, cooldown: 8 }),
  story("l1_pre_retire_plan", ["일", "은퇴준비"], [52, 62], [
    "퇴직 뒤 무엇을 할지 공책에 적다 보니 하고 싶은 일이 생각보다 많았습니다.",
    "연금 예상액을 조회해 보고 노후 계획 공책의 첫 장을 찢어 새로 썼습니다.",
    "퇴직 준비 교육에서 재무 설계사가 일단 천천히 시작하라고 한 말이 남았습니다.",
  ], { when: JOB, tone: "plain", fx: { skill: 1, mind: 1 }, cooldown: 5, note: NOTE_LEAVE }),
  story("l1_farewell_office", ["일", "퇴직식"], [55, 66], [
    "마지막 출근 날 꽃다발과 롤링페이퍼를 받고 사무실 문을 나서다 두 번 뒤를 돌아봤습니다.",
    "퇴직 인사 메일을 몇 번이나 고쳐 쓰고 저녁까지 하나둘 쌓이는 답장을 열어 봤습니다.",
    "책상 위 물건을 상자에 담다 짐이 이렇게 적었나 싶어 웃음이 났습니다.",
  ], { when: { status: ["retired"], yin: [0, 0] }, once: true, w: 40, tone: "plain", fx: { mind: -1, bond: 2 } }),
  story("l1_seeking_fifty", ["일", "구직"], [48, 64], [
    "경력이 길어서 오히려 부담스러워 보일까 걱정하며 상담사와 이력서 문장을 같이 다듬었습니다.",
    "지원한 곳에서 연락이 없는 날이 이어져 구직 급여 신청서를 챙겨 고용센터에 갔습니다.",
    "직업훈련 과정에 등록해 아들뻘 동기들과 같은 교실에 앉으니 묘한 기분이었습니다.",
  ], { when: { status: ["seeking"] }, tone: "bad", fx: { mind: -2, skill: 1 }, cooldown: 6 }),
  story("l1_shop_hard_old", ["일", "가게"], [48, 65], [
    "무릎이 아파 오래 서 있기 힘든 날이 늘어 가게에 의자를 들여놓고 틈틈이 쉬었습니다.",
    "가게 매출이 줄어 직원 한 명을 줄이며 미안한 마음에 마지막 월급 봉투에 얼마를 보탰습니다.",
    "가게 터를 넘기자는 제안이 들어와 가족과 밤늦도록 이야기해도 결론이 나지 않았습니다.",
  ], { when: { status: ["selfemp"] }, tone: "bad", fx: { mind: -2, health: -1 }, cooldown: 6 }),
  story("l1_savings_worry", ["돈", "노후"], [45, 62], [
    "아이 학비와 노후 자금을 한 장에 적어 놓고 통장 잔액과 맞춰 보며 계산기를 두드렸습니다.",
    "{친구}(이)가 연금 저축을 늘렸다는 말을 듣고 나도 이번 달부터 조금씩 늘리기로 했습니다.",
    "퇴직 전에 대출 한 건은 꼭 정리하자고 다짐해 월급날 가장 먼저 상환액을 옮겼습니다.",
  ], { when: { status: ["job", "selfemp"], q: [1, 3] }, tone: "plain", fx: { mind: -1 }, cooldown: 6, note: NOTE_ASSET }),
  story("l1_house_burden", ["돈", "집"], [42, 62], [
    "집 대출 이자가 올라 가계부에 붉은 줄이 늘자 외식을 줄이고 배달 앱을 지웠습니다.",
    "이웃집이 이사 간다는 소식에 우리 집값이 궁금해 부동산 앱을 몇 번이나 열어 봤습니다.",
    "오래된 집 보일러가 한겨울에 고장 나 수리를 했고 더운물이 나오자 수도꼭지를 틀어 둔 채 손을 담갔습니다.",
  ], { when: { owner: true, status: ["job", "selfemp", "retired"] }, tone: "plain", fx: { mind: -1 }, cooldown: 6, note: NOTE_HOME }),
  // ---------- 자녀 독립(빈 둥지) ----------
  story("l1_empty_nest", ["가족", "빈둥지"], [48, 64], [
    "{막내}(이)가 독립하자 집이 갑자기 조용해져, 빈 방 문을 닫지 않고 열어 두었습니다.",
    "저녁 반찬 양이 저절로 줄어 불 꺼진 아이 방 앞을 지날 때마다 걸음이 느려졌습니다.",
    "아이 방을 서재로 바꿔 책장을 채우며 새 시작을 하는 기분이 들었습니다.",
  ], { when: { kids: true, kid: [22, 34] }, tone: "plain", fx: { mind: -2, bond: -1 }, cooldown: 12, once: true, w: 6 }),
  story("l1_kid_job", ["가족", "자녀취업"], [48, 66], [
    "자녀가 첫 월급으로 사 온 내복이 내 용돈보다 더 값졌습니다.",
    "자녀의 취업 소식에 온 가족이 모여 오랜 걱정이 한꺼번에 풀렸습니다.",
    "자녀가 취업 준비로 고생하는 걸 지켜보며 용돈 봉투를 슬쩍 밀어 주는 것밖에 못 해 미안했습니다.",
  ], { when: { kids: true, kid: [22, 32] }, tone: "plain", fx: { bond: 2, mind: 1 }, cooldown: 8 }),
  story("l1_kid_wedding", ["가족", "자녀결혼"], [52, 72], [
    "자녀가 결혼 날짜를 잡았다는 말에 달력을 넘겨 그날에 동그라미를 쳤습니다.",
    "결혼식 내내 웃다가 마지막엔 몰래 눈물을 훔치며 내가 이렇게 늙었나 싶었습니다.",
    "혼수와 예단을 두고 사돈과 조심스레 이야기했는데 서로 배려해 의외로 쉽게 풀렸습니다.",
  ], { when: { kids: true, kid: [27, 38] }, tone: "good", fx: { bond: 3, mind: 2 }, cooldown: 12, once: true, w: 4 }),
  story("l1_kid_stay", ["가족", "자녀동거"], [48, 68], [
    "다 큰 자녀가 집에 머무는 날이 길어져 마주칠 때마다 서로 눈치를 살폈습니다.",
    "자녀가 직장을 옮기며 한동안 집에 와 있어 식탁이 다시 시끌시끌해져 반갑고 번거로웠습니다.",
    "자녀에게 독립을 미루는 이유를 조심스레 물었다가 방값이 부담이라는 말에 더 묻지 않고 밥을 펐습니다.",
  ], { when: { kids: true, kid: [25, 38] }, tone: "plain", fx: { bond: 1, mind: -1 }, cooldown: 7 }),
  story("l1_couple_time", ["가족", "부부"], [48, 66], [
    "아이들이 떠난 뒤 부부가 오랜만에 영화를 보며 팝콘을 나눠 먹고 신혼 때 이야기를 했습니다.",
    "아내와 저녁 산책에서 처음으로 보폭을 맞추니 오래 함께했는데도 새로웠습니다.",
    "남편이 서툰 솜씨로 끓여 온 라면은 면이 불어 있었는데 국물까지 다 마셨습니다.",
  ], { when: { marital: ["married"], kids: true, mYears: [15, 50], status: ["job", "selfemp", "retired"] }, tone: "good", fx: { bond: 3, mind: 1 }, cooldown: 6 }),
  story("l1_couple_clash", ["가족", "부부"], [46, 70], [
    "사소한 말다툼이 커져 하루 종일 말을 안 하다 저녁에 먼저 건넨 한마디가 얼음을 녹였습니다.",
    "따로 쓰던 시간이 줄어든 탓에 서로의 생활 습관이 새삼 거슬렸습니다.",
    "큰 소리를 낸 뒤 둘 다 머쓱해 웃었고 사과 대신 간식을 건네는 게 우리 방식이었습니다.",
  ], { when: { marital: ["married"], mYears: [15, 50] }, tone: "bad", fx: { bond: -1, mind: -1 }, cooldown: 7 }),
  story("l1_divorce_late", ["가족", "황혼이혼"], [48, 70], [
    "오래 쌓인 마음의 거리 끝에 각자의 길을 가기로 하고 정리하는 동안 서로 예의를 지키려 애썼습니다.",
    "혼자 살 집을 알아보며 짐을 나누니 오래 함께 쓴 물건이 생각보다 많았습니다.",
    "이혼 뒤 첫 겨울은 쓸쓸했고 혼자 쓰는 전기장판이 낯설었습니다.",
  ], { when: { marital: ["divorced"], yin: [0, 3] }, tone: "bad", fx: { mind: -3, bond: -2 }, cooldown: 12, once: true, w: 3 }),
  story("l1_single_fifty", ["마음", "혼자"], [45, 70], [
    "혼자 사는 삶이 편한 날과 허전한 날이 번갈아 왔고 주말 약속이 생기면 달력에 미리 동그라미를 쳤습니다.",
    "친구들이 자녀 이야기를 할 때는 한 걸음 물러나 듣고 대신 여행 계획으로 내 시간을 채웠습니다.",
    "혼자 먹는 저녁이 길어질 때 동네 식당에 가면 사장님이 반갑게 맞아 주었습니다.",
  ], { when: { marital: ["single", "divorced", "widowed"], status: ["job", "selfemp", "seeking"] }, tone: "plain", fx: { mind: -1, bond: 1 }, cooldown: 6, note: NOTE_ALONE }),
  // ---------- 부모 돌봄·부모의 노년 ----------
  story("l1_parent_old", ["가족", "부모님"], [42, 65], [
    "부모님 댁에 갈 때마다 가구 위치가 조금씩 달라져 거동이 불편해진 것을 눈으로 확인했습니다.",
    "부모님 병원길에 동행해 접수 창구 앞에서 예전과 거꾸로 내가 손을 잡았습니다.",
    "전화로 괜찮다고만 하시던 부모님 냉장고를 열자 반찬통이 텅 비어 있었습니다.",
  ], { when: {}, tone: "plain", fx: { mind: -1, bond: 1 }, cooldown: 6, note: NOTE_CARE }),
  story("l1_parent_hospital", ["가족", "부모님"], [42, 68], [
    "부모님이 입원해 형제들과 교대로 곁을 지키며 병실 복도에서 서로 안쓰러운 얼굴을 마주했습니다.",
    "부모님 병원비를 형제들과 나눠 부담하며 계산을 놓고 조금 다퉜다가 다시 풀었습니다.",
    "퇴원하는 날 휠체어에 앉은 부모님이 환하게 웃었고 휠체어를 미는 걸음이 조금 빨라졌습니다.",
  ], { when: {}, tone: "bad", fx: { mind: -2, health: -1, bond: 1 }, cooldown: 7 }),
  story("l1_care_work", ["일", "돌봄과일"], [45, 64], [
    "부모님 병원 일정과 회사 일정이 겹쳐 연차를 쪼개 썼는데 {상사}(이)가 사정을 이해해 주어 한숨 돌렸습니다.",
    "주말마다 부모님 댁에 내려가기가 몸에 부담이었고 돌아오는 길엔 반찬 보따리가 무거웠습니다.",
    "돌봄과 일을 병행하느라 점심을 거르는 날이 늘자 동료가 건넨 간식 봉지가 책상 서랍에 쌓였습니다.",
  ], { when: JOB, tone: "bad", fx: { health: -2, mind: -2 }, cooldown: 6, note: NOTE_FAMILY_CARE }),
  story("l1_parent_sibling", ["가족", "형제"], [42, 66], [
    "부모님 돌봄을 두고 형제들과 의견이 갈렸다가 긴 대화 끝에 요일을 나눠 맡기로 했습니다.",
    "명절에 형제들이 모여 부모님의 앞날을 의논하다 얼굴을 붉혔는데 끝에는 다 같이 한숨만 쉬었습니다.",
    "형제 중 하나가 병원비를 선뜻 맡겠다고 해서 나는 고개만 끄덕였습니다.",
  ], { when: { order: [1, 2, 3] }, tone: "plain", fx: { bond: 1, mind: -1 }, cooldown: 7 }),
  story("l1_parent_farewell_child", ["가족", "부모님"], [1, 7], [
    "{떠난부모}(이)가 세상을 떠나 어른들이 검은 옷을 입고 모여 오래 속삭였습니다.",
    "{떠난부모}(이)가 세상을 떠난 뒤 신발장의 신발 한 켤레가 그대로였고 친척 어른이 등을 두드리며 안아 주었습니다.",
    "{떠난부모}(이)가 떠난 뒤 이유를 다 알지 못한 채, 사진 속 웃는 얼굴 앞에 오래 앉아 있었습니다.",
  ], { when: { parLeft: true }, heavy: true, tone: "bad", fx: { mind: -5, bond: 1 }, w: 60, cooldown: 0 }),
  story("l1_parent_farewell", ["가족", "부모님"], [8, 100], [
    "{떠난부모}(이)가 세상을 떠나셨고 장례 내내 이웃이 건넨 흰 봉투가 상 위에 쌓였습니다.",
    "{떠난부모}(이)가 떠나신 뒤 빈 집을 정리하며 옷장 속 낡은 옷에 오래 눈길이 머물렀습니다.",
    "{떠난부모} 장례를 치르고 모인 가족이 사진 앞에서 말없이 서 있다가 식은 찻잔을 치웠습니다.",
  ], { when: { parLeft: true }, heavy: true, tone: "bad", fx: { mind: -5, bond: 1 }, w: 60, cooldown: 0, sets: ["par_left"] }),
  story("l1_parent_inheritance", ["돈", "상속"], [48, 70], [
    "부모님이 남기신 집을 두고 형제들이 모여 앉아 서두르지 않고 서로의 사정을 들었습니다.",
    "상속 서류를 챙기러 관공서를 오가는 일이 번거로웠는데 법무사 안내를 받아 하나씩 마쳤습니다.",
    "부모님의 낡은 통장과 도장이 서랍에서 나와, 찢어질세라 한 장 한 장 넘겼습니다.",
  ], { when: { sex: "male", parents: [0, 0] }, tone: "plain", fx: { mind: -1 }, once: true, w: 1, cooldown: 30 }), // "부모님이 남기신"은 두 분이 다 떠난 뒤에만(가족 깊이 M)
  story("l1_parent_inlaw", ["가족", "시부모"], [42, 66], [
    "시부모님 댁에 조심스러운 마음으로 반찬을 들고 다녀오는 일이 쉽지 않았습니다.",
    "시부모님 생신 상 차리기가 해마다 부담이었는데 올해는 식당을 예약해 서로 편했습니다.",
    "시어머니가 건넨 한마디에, 그날 저녁 설거지는 둘이 나란히 서서 했습니다.",
  ], { when: { marital: ["married"], sex: "female" }, tone: "plain", fx: { mind: -1, bond: 1 }, cooldown: 7 }),
  // ---------- 친구·사람·동네 (중년) ----------
  story("l1_friend_mid", ["사람", "친구"], [42, 66], [
    "오랜 친구와 연락이 닿아 저녁 약속을 잡았는데 만나자마자 학창 시절 별명이 튀어나왔습니다.",
    "{친구}(이)가 아프다는 소식에 병문안을 가서 평소 못 한 말을 서툴게 건넸습니다.",
    "중년 이후엔 친구가 더 귀하다는 말을 실감해 먼저 연락하는 일이 어색해도 계속 해 보기로 했습니다.",
  ], { when: {}, tone: "good", fx: { bond: 3, mind: 1 }, cooldown: 6 }),
  story("l1_friend_fund", ["사람", "모임"], [45, 68], [
    "동창 모임에서 올해는 다 같이 여행을 가자는 말이 나와 날짜 잡느라 단체방이 시끌시끌했습니다.",
    "모임 회비를 두고 사소한 말다툼이 있었는데 총무가 장부를 공개하자 정리됐습니다.",
    "동네 계모임에서 서로의 건강 이야기를 하다 시간이 훌쩍 가고 서로의 사정을 이해하게 됐습니다.",
  ], { when: {}, tone: "plain", fx: { bond: 2 }, cooldown: 6 }),
  story("l1_town_mid", ["동네", "이웃"], [42, 66], [
    "이웃집 부부가 여행 다녀오며 건넨 작은 기념품이 별것 아닌데도 오래 남았습니다.",
    "엘리베이터에서 마주친 이웃과 안부를 주고받다 이사 온 지 오래되어서야 이름을 알았습니다.",
    "아파트 반상회에서 주차 문제로 의견이 갈렸다가 서로 양보하기로 했습니다.",
  ], { when: {}, tone: "plain", fx: { bond: 1 }, cooldown: 6 }),
  story("l1_late_study", ["일", "늦공부"], [45, 66], [
    "방송통신대학교 등록 안내를 받고 한 주를 고민하다 첫 학기를 신청했습니다.",
    "자격증 수업에서 나이는 가장 많았어도 필기는 누구보다 열심이었고 쉬는 시간엔 동료들과 간식을 나눴습니다.",
    "평생 교육원 사진 수업에서 처음 카메라를 쥐었고 내 사진 한 장이 벽에 걸리자 그 앞에서 휴대폰으로 사진을 찍었습니다.",
  ], { when: {}, tone: "good", fx: { skill: 3, mind: 2 }, cooldown: 8 }),
  story("l1_weekend_mid", ["마음", "여가"], [42, 66], [
    "주말 아침 늦잠을 자고 느긋하게 커피를 마시며 아무 일정이 없다는 것이 귀했습니다.",
    "가까운 근교로 드라이브를 다녀와 차 안에서 오래된 노래를 목청껏 따라 불렀습니다.",
    "텃밭을 분양받아 첫 주말에 상추를 심고 다음 날 아침 싹이 났는지 보러 또 갔습니다.",
  ], { when: { status: ["job", "selfemp", "seeking"] }, tone: "good", fx: { mind: 2, health: 1 }, cooldown: 4 }),
  story("l1_news_aging", ["마음", "세상"], [45, 70], [
    "뉴스에서 나라가 빠르게 늙어 간다는 이야기가 나와 남의 일이 아니라는 생각이 들었습니다.",
    "동네 어린이집이 문을 닫고 요양 시설이 들어선다고 해 풍경이 천천히 바뀌고 있었습니다.",
    "손주 세대가 짊어질 몫을 생각하며 신문 기사를 오래 읽다 어른으로서 무엇을 남길지 궁금했습니다.",
  ], { when: {}, tone: "plain", fx: { mind: -1 }, cooldown: 12, note: NOTE_AGING }),
  story("l1_rural_fifty", ["동네", "시골"], [45, 66], [
    "마을 농사일이 해가 갈수록 줄어 농기계 소리가 줄어든 들판이 허전했습니다.",
    "읍내 병원 가는 버스가 줄어 진료 날이면 일찍 집을 나서야 했고 시골살이의 불편함을 몸으로 겪었습니다.",
    "이웃 어르신들 농사를 거들고 받은 수확물이 밥상에 올랐습니다.",
  ], { when: { area: ["rural"], status: ["job", "selfemp", "retired"] }, tone: "plain", fx: { bond: 1 }, cooldown: 6 }),
  story("l1_metro_fifty", ["동네", "도시"], [45, 66], [
    "지하철이 해마다 더 붐비는 것 같았는데 오늘은 모처럼 자리에 앉아 눈을 붙였습니다.",
    "아파트 단지 상가가 하나둘 바뀌더니 오래된 분식집 자리에 임대 문의 종이가 붙었습니다.",
    "도심 근처 공원을 걸으며 계절이 바뀌는 걸 확인하고 작은 숲에서 큰 위안을 얻었습니다.",
  ], { when: { area: ["metro"], status: ["job", "selfemp", "retired"] }, tone: "plain", fx: { mind: 1 }, cooldown: 6 }),
  story("l1_retire_dream", ["마음", "퇴직꿈"], [52, 62], [
    "언젠가 시골에 작은 집을 짓고 싶다는 꿈이 떠올라 지도를 펼쳐 마음에 드는 마을을 찾아봤습니다.",
    "퇴직하면 전국 일주를 하고 싶다고 가족에게 말하자 모두 그럴 만하다며 웃어 주었습니다.",
    "서재 한 칸을 정리해 퇴직 후 작업실로 쓸 계획을 세우며 줄자로 책상 자리를 세 번 쟀습니다.",
  ], { when: JOB, tone: "good", fx: { mind: 2 }, cooldown: 6 }),
  story("l1_health_scare", ["건강", "재검"], [45, 70], [
    "검진 결과에 재검 권유가 있어 며칠 잠을 설쳤는데 정밀 검사에서 큰 문제가 없다는 말을 들었습니다.",
    "재검 대기가 길어 하루 종일 번호표만 쥐고 있었고 가족이 옆자리에서 같이 기다려 주었습니다.",
    "작은 혹이 발견됐는데 경과를 지켜보자는 말을 듣고 정기 검사 날짜를 달력에 크게 적어 두었습니다.",
  ], { when: {}, tone: "bad", fx: { health: -1, mind: -3 }, cooldown: 7 }),
  story("l1_cancer_year", ["건강", "치료"], [45, 75], [
    "정밀 검사 끝에 치료를 시작했습니다.",
    "치료 기간 가족이 번갈아 곁을 지켰습니다.",
    "치료를 마치고 정기 검사 날짜를 달력에 적어 둔 뒤, 그사이 아침 산책을 하루도 거르지 않았습니다.",
  ], { when: {}, heavy: true, tone: "bad", fx: { health: -5, mind: -3, bond: 2 }, once: true, w: 0.5, cooldown: 30, sets: ["l_surgery"] }),
  story("l1_stress_worker", ["마음", "스트레스"], [42, 62], [
    "업무량이 늘어 퇴근 뒤에도 머릿속이 복잡했습니다.",
    "아침에 이불 밖으로 나오지 못하는 날이 이어졌습니다.",
    "잠이 오지 않는 밤이 길었습니다.",
  ], { when: { status: ["job", "selfemp", "seeking"] }, heavy: true, tone: "bad", fx: { mind: -4 }, cooldown: 8 }),
  story("l1_good_year", ["마음", "좋은해"], [45, 65], [
    "올해는 큰 탈 없이 지나가 연말에 가족이 모여 한 해를 돌아보며 고마움을 나눴습니다.",
    "작은 일이 모여 한 해가 풍성해져 일기장에 감사한 것을 적는 습관이 생겼습니다.",
    "가족 모두 건강하게 한 해를 보낸 것이 가장 큰 복이라 새해 소원은 이대로 쭉 가자는 것이었습니다.",
  ], { when: {}, tone: "good", fx: { mind: 3, health: 1, bond: 1 }, cooldown: 4 }),
  story("l1_lunch_alone", ["일", "점심"], [48, 62], [
    "후배들은 점심 약속이 빽빽한데 나는 혼자 도시락을 먹으며 창가에서 파란 하늘을 봤습니다.",
    "구내식당에서 모르는 얼굴들 틈에 앉아 국을 뜨니 늘 먹던 메뉴가 유난히 맛있었습니다.",
    "점심시간에 옥상 정원을 한 바퀴만 걸어도 오후가 가벼웠습니다.",
  ], { when: JOB, tone: "plain", fx: { mind: 1 }, cooldown: 6 }),
  story("l1_wedding_season", ["사람", "경조사"], [42, 66], [
    "주말마다 결혼식과 장례식이 번갈아 있어 서랍에 흰 봉투가 늘 한 묶음 있었습니다.",
    "친구 자녀의 결혼식에서 옛 동료들을 만나 서로 흰머리를 놀리며 웃었습니다.",
    "경조사비가 해마다 늘어 가계부에 따로 한 줄이 생겼어도 얼굴 비치는 일은 빠뜨리지 않으려 합니다.",
  ], { when: {}, tone: "plain", fx: { bond: 1 }, cooldown: 6 }),
  story("l1_phone_old", ["마음", "디지털"], [45, 65], [
    "스마트폰 새 기능이 낯설어 조카에게 물었더니 몇 번 터치하면 끝나는 일이었습니다.",
    "단체 메신저 방에 이모티콘을 처음 보냈더니 답이 줄줄이 달려 화면을 몇 번이나 올려 봤습니다.",
    "영상통화 앱이 처음엔 어색했는데 이제는 아침마다 가족과 인사하는 도구가 됐습니다.",
  ], { when: {}, tone: "good", fx: { skill: 1, bond: 1 }, cooldown: 7 }),
  story("l1_sibling_mid", ["가족", "형제"], [42, 66], [
    "형제들이 모처럼 한자리에 모여 어릴 적 싸우던 기억이 웃음거리가 됐습니다.",
    "동생이 힘든 일을 겪는다는 소식에 곧장 전화를 걸었고 서툰 말이었어도 동생은 끝까지 들어 주었습니다.",
    "형제 단체방에 가족 사진이 올라오자 저절로 웃음이 나 오랜만에 가까워진 느낌이었습니다.",
  ], { when: { order: [1, 2, 3] }, tone: "good", fx: { bond: 2 }, cooldown: 7 }),
  story("l1_seeking_to_retire", ["일", "구직끝"], [55, 66], [
    "더는 일자리를 찾지 않기로 하고 구인 사이트 알림을 끈 뒤, 낮에 소파에서 잠깐 눈을 붙였습니다.",
    "구직을 접고 집안일을 도맡자 가족이 고맙다는 말을 건넸습니다.",
    "이력서를 서랍에 넣으며 긴 한숨을 쉬고 미뤄 둔 산책을 나섰습니다.",
  ], { when: { status: ["seeking"], yin: [3, 20] }, tone: "plain", fx: { mind: -1 }, cooldown: 12 }),
  story("l1_pension_call", ["돈", "연금"], [52, 64], [
    "국민연금공단에서 온 예상 연금 안내문을 탁자에 놓고 오래 보며 가입 기간이 아쉬웠습니다.",
    "연금 개시를 앞당길지 미룰지 가족이 의견을 나누는 동안 숫자가 눈앞에서 어른거렸습니다.",
    "퇴직 전에 연금 상담 창구를 찾아 상담사가 천천히 설명해 주어 막막함이 줄었습니다.",
  ], { when: { status: ["job", "selfemp", "retired", "seeking"] }, tone: "plain", fx: { mind: 1 }, cooldown: 8 }),
];

export const LATER_STORIES: StoryDef[] = [...LATER_STORIES_1, ...LATER_STORIES_2, ...LATER_STORIES_3, ...LATER_STORIES_4];

export const LATER_CHOICES: ChoiceDef[] = [
  ...LATER_CHOICES_3,
  choice("L2", "l_checkup_result", ["건강", "재검"], [45, 68], "건강검진에서 재검 권유를 받았습니다", "검진 결과표에 재검이 필요하다고 적혀 있습니다. 바쁜 일정 사이에서 어떻게 하시겠어요?", [
    { label: "바로 병원에 가서 정밀 검사를 받는다", line: "일정을 바꿔 정밀 검사를 받았습니다. 결과를 기다리는 시간은 길었지만 마음의 짐은 덜었습니다.", tone: "good", fx: { health: 3, mind: -2 }, mem: ["l_checked"] },
    { label: "식단과 운동부터 바꿔 본다", line: "식단과 운동부터 바꾸고 석 달 뒤 다시 검사를 받았습니다. 수치가 조금 나아져 안도했습니다.", tone: "plain", fx: { health: 2, mind: -1 } },
    { label: "바쁘다며 일단 미룬다", line: "일이 바빠 재검을 미뤘습니다. 걱정이 남아 일에 집중하기 어려웠습니다.", tone: "bad", fx: { mind: 3, health: -2 } },
  ], 0, { p: 0.2, cooldown: 10, note: { id: "health.cancer.prevalence_5y.male.by_age", text: () => "정기 검진은 암 같은 병을 일찍 찾는 데 도움이 됩니다" } }),
  choice("L2", "l_menopause_care", ["건강", "갱년기"], [46, 56], "갱년기 증상이 힘들어졌습니다", "열감과 불면, 짜증이 이어져 일상이 버겁습니다. 어떻게 대처할까요?", [
    { label: "병원에서 상담하고 치료를 받는다", line: "병원에서 상담을 받고 맞는 치료를 시작했습니다. 몇 주 뒤 밤잠이 조금씩 돌아왔습니다.", tone: "good", fx: { health: 3, mind: -2 } },
    { label: "운동과 취미로 이겨 낸다", line: "걷기와 새 취미로 몸과 마음을 달랬습니다. 땀 흘린 만큼 기분이 가벼워졌습니다.", tone: "good", fx: { health: 2, bond: -1 } },
    { label: "참고 견딘다", line: "그저 참으며 지냈습니다. 주위 사람에게 미안한 날이 이어졌습니다.", tone: "bad", fx: { skill: 2, health: -1 } },
  ], 1, { p: 0.25, cooldown: 12, when: { sex: "female" } }),
  choice("L2", "l_empty_nest_choice", ["가족", "빈둥지"], [48, 62], "다 큰 자녀가 집으로 돌아오겠다고 합니다", "독립했던 자녀가 월세 부담 때문에 다시 같이 살고 싶다고 합니다. 어떻게 하시겠어요?", [
    { label: "기꺼이 받아 준다", line: "빈방을 다시 정리해 자녀를 맞았습니다. 북적이는 집이 오랜만에 반가웠습니다.", tone: "good", fx: { bond: 3, health: -2 } },
    { label: "조건을 정해 함께 산다", line: "생활비와 집안일 분담 규칙을 정하고 같이 살기로 했습니다. 냉장고에 당번표가 붙었습니다.", tone: "plain", fx: { bond: 2, mind: -1 } },
    { label: "독립을 응원하며 용돈만 보탠다", line: "독립을 이어 가도록 용돈을 보탰습니다. 자녀는 고마워하면서도 조금 쓸쓸한 얼굴이었습니다.", tone: "plain", fx: { mind: 2, bond: -1 } },
  ], 1, { p: 0.2, cooldown: 12, when: { kids: true, kid: [24, 36] } }),
  choice("L2", "l_parent_care_way", ["가족", "부모돌봄"], [45, 65], "부모님 돌봄을 어떻게 나눌까요", "부모님의 거동이 불편해져 돌봄이 필요합니다.", [
    { label: "직접 모시며 돌본다", line: "부모님을 집으로 모셨습니다. 하루가 숨 가빴지만 곁을 지킨다는 마음은 단단했습니다.", tone: "plain", fx: { bond: 4, health: -3 }, mem: ["l_care_home"] },
    { label: "주간 보호와 방문 요양을 함께 쓴다", line: "서로의 부담이 줄었습니다.", tone: "good", fx: { mind: 2, bond: -1 }, mem: ["l_care_service"] },
    { label: "형제들과 요일을 나눠 교대한다", line: "형제들과 돌봄 요일을 정했습니다. 서로 짐을 덜어 주니 든든했습니다.", tone: "good", fx: { bond: 3, health: -2 } },
    { label: "요양 시설을 알아본다", line: "결정하기까지 여러 날 밤잠을 설쳤습니다.", tone: "plain", fx: { mind: 3, bond: -2 } },
  ], 1, { p: 0.22, cooldown: 12, heavy: true, note: NOTE_CARE }),
  choice("L3", "l_retire_next", ["일", "은퇴선택"], [54, 62], "퇴직을 앞두고 다음 길을 정합니다", "퇴직이 가까워졌습니다. 앞으로의 삶을 어떻게 이어 가시겠어요?", [
    { label: "재취업 교육을 받고 일을 이어 간다", line: "직업훈련 과정을 듣고 새 일자리를 찾기 시작했습니다. 월급은 줄었지만 나갈 곳이 있어 든든했습니다.", tone: "plain", fx: { skill: 3, mind: -2 }, mem: ["l_rework"] },
    { label: "당분간 푹 쉬며 계획을 세운다", line: "먼저 몸과 마음을 쉬기로 했습니다. 느긋한 아침이 처음엔 낯설다가 곧 익숙해졌습니다.", tone: "plain", fx: { health: 1, mind: 2, skill: -1 } },
    { label: "시골로 내려가 새 삶을 시작한다", line: "오래 꿈꾼 시골 생활을 시작했습니다. 낯선 곳에서 맞는 첫 아침이 설렜습니다.", tone: "good", fx: { mind: 3, bond: -2 }, mem: ["l_village"] },
    { label: "작은 가게를 열어 본다", line: "퇴직금을 조금 들여 작은 가게를 열었습니다. 배울 일이 많아 하루가 빨리 갔습니다.", tone: "plain", fx: { skill: 3, health: -2 }, mem: ["l_shop_late"] },
  ], 1, { at: 58, major: true, p: 1, when: { status: ["job"] }, note: NOTE_LEAVE }),
  choice("L2", "l_after_retire_work", ["일", "퇴직후일"], [58, 70], "퇴직 뒤 용돈벌이라도 할까요", "퇴직하고 시간이 많아졌지만 생활비도 신경 쓰입니다. 어떻게 하시겠어요?", [
    { label: "경비·청소·주차 같은 일자리를 알아본다", line: "고용센터에서 소개받은 일자리를 시작했습니다. 몸은 고되지만 월급날이 기다려졌습니다.", tone: "plain", fx: { bond: 2, health: -1 }, mem: ["l_parttime"] },
    { label: "노인 일자리 사업에 신청한다", line: "지역 노인 일자리 사업에 신청해 선발됐습니다. 아침마다 갈 곳이 생겼습니다.", tone: "good", fx: { mind: 2, skill: -1 }, mem: ["l_parttime"] },
    { label: "일하지 않고 쉬기로 한다", line: "연금과 모아 둔 돈으로 지내기로 했습니다. 마음은 편했지만 가계부를 자주 살폈습니다.", tone: "plain", fx: { health: 1, mind: 2, bond: -1 } },
  ], 1, { p: 0.35, cooldown: 12, when: { status: ["retired"], yin: [0, 3] } }),
  choice("L3", "l_village_move", ["동네", "귀촌"], [55, 70], "시골로 내려가 살아 볼까요", "나이 들면 조용한 시골에서 지내고 싶다는 마음이 커집니다. 어떻게 하시겠어요?", [
    { label: "작은 집을 마련해 이사한다", line: "시골 작은 집으로 이사했습니다. 이웃이 먼저 찾아와 첫 달이 외롭지 않았습니다.", tone: "good", fx: { mind: 3, bond: -2 }, mem: ["l_village"] },
    { label: "일단 주말 농장부터 해 본다", line: "주말마다 작은 밭에 다니기 시작했습니다. 몸은 피곤해도 흙 냄새가 좋았습니다.", tone: "plain", fx: { health: 2, skill: -1 }, mem: ["l_garden"] },
    { label: "도시에서 그대로 산다", line: "병원과 가까운 도시에서 살기로 했습니다. 아쉬움은 근교 나들이로 달랬습니다.", tone: "plain", fx: { bond: 2, mind: -1 } },
  ], 2, { p: 0.15, cooldown: 30, major: true, when: { status: ["retired", "job"], area: ["metro", "city"] } }),
  choice("L2", "l_grand_ask", ["가족", "손주돌봄"], [56, 74], "자녀가 손주 돌봄을 부탁합니다", "맞벌이하는 자녀가 손주를 맡아 줄 수 있느냐고 조심스레 묻습니다. 어떻게 하시겠어요?", [
    { label: "평일 낮 동안 기꺼이 돌본다", line: "매일 아침 손주 집으로 출근합니다. 몸은 고돼도 아이 웃음이 하루를 채웠습니다.", tone: "good", fx: { bond: 4, health: -3 }, mem: ["l_grand"] },
    { label: "일주일에 이틀만 돌본다", line: "이틀만 돌보기로 했습니다. 나머지 시간은 내 몫으로 지켰습니다.", tone: "plain", fx: { bond: 2, health: -1 }, mem: ["l_grand"] },
    { label: "어렵다고 정중히 사양한다", line: "아직 내 시간을 지키고 싶다고 솔직히 말했습니다. 자녀는 잠깐 말이 없더니 알겠다고 했습니다.", tone: "plain", fx: { mind: 2, bond: -1 } },
  ], 1, { p: 0.3, cooldown: 12, when: { kids: true, kid: [26, 40] } }),
  choice("L2", "l_hobby_start", ["마음", "취미"], [58, 78], "새 취미를 시작해 볼까요", "시간이 넉넉해졌습니다. 무엇을 해 보고 싶으세요?", [
    { label: "등산 모임에 나간다", line: "새벽 등산 모임에 합류했습니다. 정상에서 마신 믹스 커피가 꿀맛이었습니다.", tone: "good", fx: { health: 2, bond: 1, skill: -2 }, mem: ["l_hike"] },
    { label: "서예나 그림을 배운다", line: "문화센터에서 서예를 배우기 시작했습니다. 먹 가는 소리만 들리는 교실이었습니다.", tone: "good", fx: { mind: 2, health: -1 }, mem: ["l_calli"] },
    { label: "악기를 배운다", line: "중고 악기를 구해 동호회에 들어갔습니다. 소리가 어설퍼도 같이 웃는 시간이 즐거웠습니다.", tone: "good", fx: { skill: 2, bond: -1 }, mem: ["l_music"] },
    { label: "텃밭을 가꾼다", line: "동네 텃밭을 분양받아 상추를 심었습니다. 손톱 밑에 흙이 낀 채로 저녁을 먹었습니다.", tone: "good", fx: { mind: 3, skill: -2 }, mem: ["l_garden"] },
  ], 0, { p: 0.35, cooldown: 12, when: { status: ["retired"], yin: [0, 6] } }),
  choice("L2", "l_senior_center_go", ["사람", "경로당"], [64, 84], "경로당이나 복지관에 가 볼까요", "이웃이 같이 가 보자고 합니다. 낯설어서 망설여집니다.", [
    { label: "이웃과 함께 가 본다", line: "이웃 손에 이끌려 처음 가 봤습니다. 점심 한 끼에 낯선 얼굴이 금세 친근해졌습니다.", tone: "good", fx: { bond: 3, mind: -2 }, mem: ["l_center"] },
    { label: "복지관 프로그램만 골라 다닌다", line: "복지관 교실을 몇 개 골라 다녔습니다. 배우는 즐거움과 사람 사귀는 즐거움이 함께 왔습니다.", tone: "good", fx: { mind: 2, bond: -1 }, mem: ["l_center"] },
    { label: "아직은 혼자가 편하다", line: "혼자 있는 시간이 편하다며 사양했습니다. 대신 동네 산책을 더 자주 나갔습니다.", tone: "plain", fx: { health: 2, bond: -1 } },
  ], 0, { p: 0.4, cooldown: 12, when: { status: ["retired"] } }),
  choice("L2", "l_loneliness", ["마음", "외로움"], [66, 90], "요즘 마음이 허전합니다", "혼자 보내는 시간이 길어졌습니다.", [
    { label: "복지관 상담과 모임을 찾아간다", line: "달력 화요일 칸마다 동그라미가 생겼습니다.", tone: "good", fx: { bond: 3, mind: -2 }, mem: ["l_center"] },
    { label: "가까운 사람에게 먼저 연락한다", line: "친구와 가족에게 먼저 안부 전화를 걸었습니다. 신호가 두 번 가기도 전에 받았습니다.", tone: "good", fx: { bond: 2, mind: -1 } },
    { label: "그냥 참고 지낸다", line: "그저 참으며 하루하루를 보냈습니다. 마음의 무게가 쉽게 가시지 않았습니다.", tone: "bad", fx: { health: 2, mind: -1 } },
  ], 0, { p: 0.25, cooldown: 10, heavy: true, when: { status: ["retired"], marital: ["single", "divorced", "widowed"] }, note: NOTE_SOCIAL }),
  choice("L2", "l_house_decision", ["돈", "집"], [62, 78], "살던 집을 어떻게 할까요", "관리하기 벅찬 집이 부담입니다. 어떻게 하시겠어요?", [
    { label: "작은 집으로 줄여 이사한다", line: "작은 집으로 옮기며 짐을 많이 덜었습니다. 남은 돈은 노후 자금으로 챙겼습니다.", tone: "plain", fx: { mind: 2, bond: -1 } },
    { label: "그냥 살던 집에서 산다", line: "낡아도 정든 집에서 계속 지내기로 했습니다. 해마다 수리를 하나씩 하며 버텼습니다.", tone: "plain", fx: { bond: 2, mind: -1 } },
    { label: "주택연금을 알아본다", line: "한국주택금융공사 상담에서 주택연금 설명을 들었습니다. 가족과 조건을 꼼꼼히 비교했습니다.", tone: "plain", fx: { skill: 2, bond: -1 } },
  ], 1, { p: 0.2, cooldown: 20, when: { status: ["retired"], owner: true }, note: NOTE_HOME }),
  choice("L2", "l_travel_long", ["마음", "여행"], [58, 80], "오래 미룬 여행을 떠날까요", "퇴직하면 가자던 여행입니다. 몸이 허락할 때 떠날까요?", [
    { label: "가까운 사람과 길게 다녀온다", line: "열흘 가까이 천천히 여행했습니다. 사진을 정리하는 시간이 한 달은 즐거웠습니다.", tone: "good", fx: { mind: 3, health: -2 } },
    { label: "당일치기로 가까운 곳만 다닌다", line: "가까운 곳을 하루씩 다녔습니다. 몸에 부담이 없고 일상이 가벼웠습니다.", tone: "good", fx: { bond: 2, mind: -1 } },
    { label: "비용이 부담되어 접는다", line: "여행 비용을 따져 보다 접었습니다. 대신 옛 사진을 보며 마음으로 다녀왔습니다.", tone: "plain", fx: { health: 2, mind: -1 } },
  ], 1, { p: 0.3, cooldown: 12, when: { status: ["retired"], q: [2, 5] } }),
  choice("L2", "l_memoir_write", ["마음", "자서전"], [62, 88], "살아온 이야기를 남겨 볼까요", "자녀가 어렸을 적 이야기를 궁금해합니다. 어떻게 하시겠어요?", [
    { label: "공책에 직접 적어 본다", line: "하루 한 쪽씩 살아온 이야기를 적었습니다. 쓰는 동안 오랜 기억이 환하게 되살아났습니다.", tone: "good", fx: { mind: 3, health: -2 }, mem: ["l_memoir"] },
    { label: "자녀에게 말로 들려준다", line: "자녀와 마주 앉아 옛이야기를 들려주었습니다. 자녀가 눈을 반짝이며 귀 기울였습니다.", tone: "good", fx: { bond: 3, mind: -2 }, mem: ["l_memoir"] },
    { label: "다 지난 일이라며 접어 둔다", line: "굳이 꺼낼 일이 아니라며 접어 두었습니다. 가끔 서랍 속 사진첩만 열어 봤습니다.", tone: "plain", fx: { health: 1 } },
  ], 0, { p: 0.2, cooldown: 20, when: { status: ["retired"], kids: true } }),
  choice("L2", "l_will_prepare", ["마음", "정리"], [66, 92], "남은 일들을 미리 정리해 둘까요", "재산과 마지막 부탁을 정리해 두는 일은 마음이 무겁습니다.", [
    { label: "법률상담을 받고 가족에게 알린다", line: "서류 봉투는 장롱 맨 위 칸에 두었습니다.", tone: "good", fx: { bond: 3, mind: -2 } },
    { label: "편지로 마음을 남긴다", line: "가까운 사람들에게 보내는 편지를 써서 봉투에 넣어 두었습니다. 봉투마다 이름을 또박또박 적었습니다.", tone: "good", fx: { mind: 3, health: -2 } },
    { label: "아직은 이르다며 미룬다", line: "아직 이르다며 미뤘습니다. 그래도 서랍은 조금 정리했습니다.", tone: "plain", fx: { health: 1 } },
  ], 1, { p: 0.2, cooldown: 20, heavy: true, when: { status: ["retired"] } }),
  choice("L2", "l_pension_timing", ["돈", "연금시기"], [58, 66], "연금을 언제부터 받을까요", "국민연금 수령 시기를 앞당기면 적게, 미루면 더 많이 받는다고 합니다. 어떻게 하시겠어요?", [
    { label: "정해진 나이부터 받는다", line: "정해진 시기부터 연금을 받기 시작했습니다. 달마다 들어오는 돈이 생활의 뼈대가 됐습니다.", tone: "plain", fx: { mind: 2, health: -1 } },
    { label: "조금 미루어 더 받는다", line: "일을 이어 가며 수령을 미뤘습니다. 나중에 더 받는다는 생각에 든든했습니다.", tone: "plain", fx: { skill: 2, mind: -1 } },
    { label: "앞당겨서 먼저 받는다", line: "생활비가 급해 연금을 앞당겨 받았습니다. 액수는 줄었어도 숨통이 트였습니다.", tone: "plain", fx: { health: 2, skill: -1 } },
  ], 0, { p: 0.35, cooldown: 20, when: { status: ["retired", "job", "seeking"] }, note: NOTE_LEAVE }),
];
