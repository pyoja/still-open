// 연애·결혼·육아·가정 풀. 1부(이 파일): 학부모·청소년·입시·독립·부부·명절·집·반려동물·혼자·이혼·사별·재혼 + 선택. 2부는 adult_family_2.ts.
import { num, share } from "../../engine/data";
import { choice, story } from "./define";
import type { ChoiceDef, StoryDef } from "./types";
import { FAMILY_STORIES_2 } from "./adult_family_2";

const MARRIED = { marital: ["married" as const] };

const STORIES_1: StoryDef[] = [
  // ── 초등 학부모(막내 7~12) ──
  story("fm_elem_school_entry", ["가족", "입학"], [30, 50], [
    "입학식 날 책가방에 파묻힌 아이를 보다 눈이 뜨거워졌습니다.",
    "입학 첫 달은 알림장을 챙기느라 준비물이 매일 하나씩 빠졌습니다.",
    "새 친구 이름을 줄줄 외우며 하교한 아이의 세상이 금세 넓어졌습니다.",
  ], { when: { ...MARRIED, kid: [7, 7] }, tone: "good", fx: { bond: 2, mind: 1 }, cooldown: 99 }),
  story("fm_elem_homework", ["가족", "숙제"], [30, 52], [
    "곱셈 방식이 달라 부모가 먼저 헷갈려 아이와 영상을 같이 틀었습니다.",
    "숙제 안 하고 잠든 아이를 깨우지 않고 아침에 같이 마쳤습니다.",
    "만들기 재료를 구하러 밤늦게 달려 문 닫기 직전에 샀습니다.",
  ], { when: { kid: [7, 12] }, tone: "plain", fx: { mind: -1, bond: 1 }, cooldown: 3 }),
  story("fm_elem_afterschool", ["돈", "돌봄학원"], [30, 52], [
    "맞벌이라 방과 후 교실에 맡긴 아이를 늦게 데리러 가는 길이 미안했습니다.",
    "학원 셔틀에 맞추느라 퇴근 시간을 바꿨지만 아이 시간표는 더 빽빽했습니다.",
    "학부모 단체방 학원 이야기에 우리만 뒤처진 듯 조급했습니다.",
  ], {
    when: { kid: [7, 12], status: ["job", "selfemp"] }, tone: "plain", fx: { mind: -1 }, cooldown: 4,
    note: { id: "school.tutoring.participation", text: () => `초등학생의 ${share("school.tutoring.participation", "초등학교")}%가 사교육을 받습니다` },
  }),
  story("fm_elem_pto", ["사람", "학부모"], [30, 52], [
    "학부모 총회에 처음 가 어색하게 웃으며 맨 뒷자리에 앉았습니다.",
    "상담에서 선생님이 말한 아이의 장점은 몰랐던 모습이었습니다.",
    "새벽 횡단보도에서 아이들의 인사를 받자 피곤이 가셨습니다.",
  ], { when: { kid: [7, 12] }, tone: "plain", fx: { bond: 1 }, cooldown: 3 }),
  story("fm_elem_sports_day", ["가족", "운동회"], [30, 52], [
    "운동회에서 넘어졌다 끝까지 뛴 아이의 표정이 순위보다 오래 남았습니다.",
    "새벽에 싼 소풍 도시락을 아이가 친구들에게 자랑했다고 했습니다.",
    "학예회 맨 뒷줄에서 율동하는 아이를 찍는 손이 떨렸습니다.",
  ], { when: { kid: [7, 12] }, tone: "good", fx: { bond: 2, mind: 1 }, cooldown: 3 }),
  story("fm_elem_friends_trouble", ["마음", "친구문제"], [30, 52], [
    "친구와 다퉈 시무룩한 아이의 이야기를 저녁 내내 들어 주었습니다.",
    "단짝이 전학 가 말이 없던 아이와 편지를 같이 썼습니다.",
    "놀림받는다는 말에 선생님과 상담하며 방법을 찾았습니다.",
  ], { when: { kid: [7, 12] }, tone: "bad", fx: { mind: -2, bond: 1 }, cooldown: 4 }),
  story("fm_elem_summer", ["가족", "방학"], [30, 52], [
    "방학이 되자 점심 메뉴가 고민이라 라면과 달걀프라이가 자주 올랐습니다.",
    "계곡 물놀이에서 아이보다 어른이 더 소리를 질렀습니다.",
    "방학 숙제인 곤충 채집을 따라나섰다가 아이보다 부모가 더 신이 났습니다.",
  ], { when: { kid: [7, 12] }, tone: "good", fx: { bond: 2 }, cooldown: 3 }),
  story("fm_elem_tutor_cost", ["돈", "사교육비"], [32, 52], [
    "학원비 문자가 연달아 온 날 가계부를 폈지만 아이가 좋아해 줄이지 못했습니다.",
    "영어 학원을 더 보낼지 계산기를 두드리다 아이 의견을 처음 물었습니다.",
    "학원비와 생활비 사이에서 저울질하다 외식부터 줄였습니다.",
  ], {
    when: { kid: [7, 12], q: [1, 3] }, tone: "bad", fx: { mind: -2 }, cooldown: 4,
    note: { id: "school.tutoring.monthly_cost", text: () => `초등학생의 월평균 사교육비는 ${share("school.tutoring.monthly_cost", "초등학교")}만 원입니다` },
  }),

  // ── 청소년 자녀(막내 13~18) ──
  story("fm_teen_puberty", ["가족", "사춘기"], [36, 58], [
    "닫히는 방문과 단답에 서운하다가 나도 그랬지 싶었습니다.",
    "짜증 내는 아이에게 맞받아치고는 저녁에 간식을 문 앞에 두었습니다.",
    "사춘기 아이와 처음 둘이 먹은 외식은 말은 적어도 서로를 풀어 주었습니다.",
  ], { when: { kid: [13, 16] }, tone: "plain", fx: { mind: -2, bond: -1 }, cooldown: 3 }),
  story("fm_teen_phone", ["가족", "스마트폰"], [36, 58], [
    "스마트폰 규칙을 같이 정하자니 아이가 먼저 제안했습니다.",
    "식사 때 휴대폰 바구니를 투덜대던 아이가 어느새 들고 왔습니다.",
    "밤늦게 영상 보다 지각한 아이를 혼내는 대신 일찍 자는 법을 고민했습니다.",
  ], { when: { kid: [12, 18] }, tone: "plain", fx: { mind: -1, bond: 1 }, cooldown: 3 }),
  story("fm_teen_talk", ["가족", "대화"], [36, 60], [
    "고민을 털어놓는 아이의 말을 끝까지 들었더니 고맙다고 했습니다.",
    "아이의 진로 이야기에 걱정이 앞섰지만 이유부터 물었습니다.",
    "편의점 앞 컵라면 한 그릇에 아이가 더 솔직해졌습니다.",
  ], { when: { kid: [13, 19] }, tone: "good", fx: { bond: 3, mind: 1 }, cooldown: 3 }),
  story("fm_teen_worry", ["마음", "자녀걱정"], [36, 60], [
    "성적표를 받은 날 저녁 말을 꺼내지 못하고 수저만 들었다 놓았습니다.",
    "아이가 학교에 가기 싫다고 했습니다.",
    "요즘 아이 표정이 어두웠습니다.",
  ], { when: { kid: [13, 18] }, heavy: true, tone: "bad", fx: { mind: -3 }, cooldown: 4, w: 0.7 }),
  story("fm_teen_exam_food", ["가족", "입시뒷바라지"], [38, 60], [
    "도시락을 두 개씩 싸느라 새벽 알람이 부모의 수험 생활이 됐습니다.",
    "독서실에서 돌아온 아이의 빈 야식 그릇이 말없는 대답이었습니다.",
    "모의고사 결과가 나온 조용한 거실에서 수고했다는 말이 가장 어려웠습니다.",
  ], { when: { kid: [17, 19] }, tone: "plain", fx: { bond: 2, health: -1, mind: -1 }, cooldown: 3 }),
  story("fm_teen_teacher", ["사람", "진학상담"], [38, 60], [
    "진학 상담에서 성적과 희망 사이를 짚어 준 선생님 앞에서 아이가 부모보다 단단했습니다.",
    "쏟아지는 전형 이름에 아득했다가 집에서 아이와 표로 정리했습니다.",
    "우리 아이만 늦다는 말을 듣고 아이의 속도를 믿기로 했습니다.",
  ], { when: { kid: [16, 19] }, tone: "plain", fx: { mind: -1 }, cooldown: 3 }),
  story("fm_teen_exam_result", ["가족", "수능"], [40, 62], [
    "수능 날 고사장 앞에 아이를 내려 주고 차 안에서 기도하듯 앉아 있었습니다.",
    "합격 소식에 온 가족이 거실에서 소리를 지르며 긴장을 풀었습니다.",
    "조용한 아이 방 문 앞에 앉아 길은 하나가 아니라고 말해 주었습니다.",
  ], { when: { kid: [18, 19] }, tone: "plain", fx: { mind: -1, bond: 2 }, cooldown: 99 }),

  // ── 자녀 독립·결혼(막내 19~40) ──
  story("fm_kid_college_cost", ["돈", "등록금"], [40, 62], [
    "등록금과 보증금을 합쳐 잔액을 세었지만 아이 표정을 보면 접을 수 없었습니다.",
    "용돈은 알바로 해결하겠다는 아이의 닳은 운동화 밑창이 그날 밤 눈에 들어왔습니다.",
    "학자금 대출 안내문을 읽다 아이와 마주 앉아 무엇을 같이 감당할지 나눴습니다.",
  ], { when: { kid: [19, 24], q: [1, 3] }, tone: "bad", fx: { mind: -2, bond: 1 }, cooldown: 4 }),
  story("fm_kid_leave_home", ["가족", "독립"], [42, 68], [
    "아이가 독립한 날 방이 넓어 보이고 식탁에서 숟가락이 하나 줄었습니다.",
    "자취하는 아이가 보낸 반찬 사진 속 계란말이가 반쯤 타 있었습니다.",
    "아이 방에서 찾은 어릴 적 그림을 한참 보다 서랍에 다시 넣었습니다.",
  ], { when: { kid: [22, 34] }, tone: "plain", fx: { mind: -1, bond: 1 }, cooldown: 12 }),
  story("fm_empty_nest", ["마음", "빈둥지"], [46, 70], [
    "아이들이 떠난 집에서 부부가 오랜만에 서로의 얼굴을 보며 밥을 먹었습니다.",
    "조용한 집에 라디오를 켜 두는 날이 늘며 허전함에 여유가 생겼습니다.",
    "신혼 이후 처음 단둘이 떠난 여행에서 낯설다가 웃었습니다.",
  ], { when: { ...MARRIED, kid: [26, 45] }, tone: "plain", fx: { mind: 1, bond: 1 }, cooldown: 8 }),
  story("fm_kid_wedding", ["가족", "자녀결혼"], [48, 72], [
    "아이의 결혼 소식에 기쁨 사이로 스친 서운함에 밤새 뒤척였습니다.",
    "결혼식 날 혼주석에 앉아 눈물을 참느라 입술을 깨물었습니다.",
    "신혼집 이야기에 우리 때를 꺼내니 시대는 달라도 걱정은 비슷했습니다.",
  ], { when: { kid: [27, 40] }, tone: "good", fx: { bond: 2, mind: 1 }, cooldown: 20 }),
  story("fm_grandkid", ["가족", "손주"], [52, 80], [
    "손주 소식에 달려간 병원에서 작은 손이 내 손가락을 꼭 쥐었습니다.",
    "손주를 돌봐 달라는 말에 설렜다가 허리가 걱정돼 하루만 봐주기로 했습니다.",
    "손주가 처음 할머니 할아버지를 부른 날 하루 종일 그 장면을 떠올렸습니다.",
  ], { when: { kids: true }, tone: "good", fx: { mind: 3, bond: 2 }, cooldown: 6 }),

  // ── 부부 갈등과 화해(햇수별) ──
  story("fm_couple_fight_early", ["마음", "부부다툼"], [26, 46], [
    "말투 때문에 저녁 내내 말이 없다가 자기 전에 먼저 미안하다고 했습니다.",
    "돈 쓰는 습관이 달라 다투고 며칠 뒤 한 달 예산표를 같이 만들었습니다.",
    "부모님 이야기로 상한 감정을 산책하며 풀고 붕어빵 한 봉지를 나눴습니다.",
  ], { when: { ...MARRIED, mYears: [0, 6] }, tone: "plain", fx: { bond: -1, mind: -1 }, cooldown: 4 }),
  story("fm_couple_middle", ["마음", "부부권태"], [32, 58], [
    "식탁에서 서로 휴대폰만 보다 내려놓고 오래 이야기했습니다.",
    "아이 얘기 말고 할 말이 없는 게 낯설어 오랜만에 둘이 영화를 보러 갔습니다.",
    "결혼기념일을 잊고 머쓱하게 웃다 늦은 저녁에 케이크 하나는 샀습니다.",
  ], { when: { ...MARRIED, mYears: [7, 25] }, tone: "plain", fx: { bond: -1, mind: 1 }, cooldown: 4 }),
  story("fm_couple_money_fight", ["돈", "부부돈문제"], [30, 58], [
    "생활비 얘기에 높아진 목소리를 한 박자 쉬고 통장을 같이 펼쳐 달랬습니다.",
    "큰돈 나갈 일에 밤새 계산하고 아침에 서로 미안하다며 계획을 다시 짰습니다.",
    "각자 용돈을 정하니 처음엔 어색해도 다툼은 확실히 줄었습니다.",
  ], { when: { ...MARRIED, q: [1, 3] }, tone: "bad", fx: { mind: -2, bond: -1 }, cooldown: 4 }),
  story("fm_couple_reconcile", ["마음", "화해"], [30, 66], [
    "크게 다툰 뒤 마주 앉아 속마음을 털어놓고 눈물을 닦으며 다시 해 보자고 했습니다.",
    "서운함을 적은 편지를 읽은 상대가 한참 말이 없다가 손을 잡아 주었습니다.",
    "부부 상담에서는 전문가 앞이라 오히려 솔직해져 놀랐습니다.",
  ], { when: { ...MARRIED, mem: "fm_quarrel" }, tone: "good", fx: { bond: 3, mind: 2 }, cooldown: 6 }),
  story("fm_couple_together_old", ["가족", "노부부"], [55, 85], [
    "오랜 부부의 아침 산책은 말은 적어도 걸음 속도가 어느새 맞았습니다.",
    "서로 아픈 곳을 챙기며 함께 늙어 간다는 말의 뜻을 알았습니다.",
    "결혼 사진 속 두 사람은 서로 젊다고 웃을 만큼 지금보다 훨씬 긴장해 있었습니다.",
  ], { when: { ...MARRIED, mYears: [28, 70] }, tone: "good", fx: { bond: 2, mind: 2 }, cooldown: 4 }),

  // ── 명절·처가·시댁·부모님 ──
  story("fm_holiday_inlaw", ["가족", "명절"], [28, 65], [
    "시댁과 친정을 오가며 차 안에서 밥 먹고 돌아오는 길에 둘 다 졸았습니다.",
    "명절 부엌일이 한쪽으로 쏠려 한 해쯤은 나누자고 말을 꺼냈습니다.",
    "친척들이 아이 성적을 묻자 굳은 아이 표정에 대화를 슬쩍 돌렸습니다.",
  ], { when: { ...MARRIED, mYears: [3, 40] }, tone: "plain", fx: { mind: -1, bond: 1 }, cooldown: 4 }),
  story("fm_holiday_alone", ["가족", "명절혼자"], [26, 55], [
    "연휴 내내 집에 있으며 안부 전화로 마음을 대신했습니다.",
    "부모님 댁에서 밥만 얻어먹고 돌아오니 반찬통 가방을 들려 주던 어머니 얼굴이 아른거렸습니다.",
    "친구들과 짧은 여행을 떠나서도 가족과 연락은 이어졌습니다.",
  ], { when: { marital: ["single"] }, tone: "plain", fx: { mind: 1 }, cooldown: 4 }),
  story("fm_parent_allowance", ["돈", "부모님용돈"], [30, 62], [
    "매달 드리기 시작한 용돈을 손사래 치던 분이 슬며시 서랍에 넣으셨습니다.",
    "생신 선물과 봉투를 받는 부모님의 올려다보는 눈빛이 대답이었습니다.",
    "빠듯한 달에 용돈이 줄어 죄송했지만 부모님은 괜찮다며 반찬을 싸 주셨습니다.",
  ], { when: { status: ["job", "selfemp"] }, tone: "plain", fx: { bond: 2, mind: -1 }, cooldown: 4 }),
  story("fm_parent_care", ["가족", "부모님건강"], [40, 68], [
    "부모님 입원 소식에 주말마다 병원을 오가며 형제와 간병 순번을 나눴습니다.",
    "혼자 지내시는 부모님께 매일 안부 전화를 하니 목소리만 들어도 하루가 놓였습니다.",
    "요양 서비스를 알아보며 형제와 돈과 시간을 처음 솔직히 이야기하고 합의했습니다.",
  ], { when: { kids: true }, tone: "bad", fx: { health: -2, mind: -2, bond: 1 }, cooldown: 5 }),
  story("fm_siblings_adult", ["사람", "형제자매"], [28, 65], [
    "오랜만에 모인 형제자매가 어릴 적 별명을 부르며 한참 웃었습니다.",
    "돈을 빌려 달라는 형제에게 사정을 말하고 마음만 보탰습니다.",
    "조카 용돈을 몰래 넣어 주다 들키자 형제는 웃으며 못 이기는 척 받았습니다.",
  ], { tone: "plain", fx: { bond: 1 }, cooldown: 5 }),

  // ── 이사·전세·집 장만 ──
  story("fm_jeonse_renewal", ["돈", "전세만기"], [28, 60], [
    "보증금을 올려 달라는 집주인 앞에서 부부가 이자와 이사 비용을 한참 계산했습니다.",
    "갱신 조건이 그대로라 한숨 돌리고 치킨으로 작은 자축을 했습니다.",
    "집 보러 다니는 주말마다 마음에 드는 집은 예산보다 한 칸 위에 있었습니다.",
  ], { when: { owner: false, ...MARRIED }, tone: "bad", fx: { mind: -3 }, cooldown: 4 }),
  story("fm_move_day", ["돈", "이사"], [26, 60], [
    "이삿짐 사이로 햇빛이 들던 날 새 동네 편의점 커피가 맛있었습니다.",
    "이사 뒤 낯선 길을 헤매다 단골 빵집이 생기자 그 골목으로만 다녔습니다.",
    "이삿짐이 해 질 녘에야 들어와 짐 사이에서 먹은 짜장면이 맛있었습니다.",
  ], { tone: "plain", fx: { mind: 1 }, cooldown: 5 }),
  story("fm_house_buy", ["돈", "내집마련"], [30, 55], [
    "처음 내 이름의 집 계약서에 도장을 찍는 손이 떨려 서명이 삐뚤어졌습니다.",
    "계약을 마치고 말없이 손을 잡았지만 갚을 대출이 먼저 떠올랐습니다.",
    "이사한 첫날 빈방에서 소리를 질러 보니 메아리에 둘 다 웃었습니다.",
  ], { when: { owner: true, ...MARRIED, mYears: [2, 20] }, once: true, tone: "good", fx: { mind: 2, bond: 2 }, cooldown: 99 }),
  story("fm_house_loan", ["돈", "대출이자"], [30, 60], [
    "이자 인상 소식에 가계부를 폈고 외식부터 줄이기로 했습니다.",
    "이자와 원금이 빠져나가 통장이 비었어도 집이 있다는 안도감은 있었습니다.",
    "같이 세운 상환 계획표의 숫자가 줄어든 만큼 마음도 가벼워졌습니다.",
  ], { when: { owner: true, ...MARRIED, q: [1, 4] }, tone: "bad", fx: { mind: -2, bond: 1 }, cooldown: 5 }),
  story("fm_house_noise", ["사람", "이웃"], [28, 65], [
    "윗집 뛰는 소리에 예민했다가 만나서 이야기하니 쿠키 한 상자가 오갔습니다.",
    "엘리베이터에서 이웃이 먼저 말을 터 작은 인사가 서로를 가깝게 했습니다.",
    "주차 문제로 서운했던 이웃과 먼저 붙인 쪽지로 오해를 풀었습니다.",
  ], { when: { area: ["metro", "city"] }, tone: "plain", fx: { bond: 1 }, cooldown: 5 }),

  // ── 반려동물 ──
  story("fm_pet_adopt", ["가족", "반려동물"], [24, 62], [
    "보호소에서 데려온 {반려종}(을)를 {반려}(이)라고 불렀고 첫날 밤 낑낑대는 소리에 이불을 끌어안고 잤습니다.",
    "길에서 만난 {반려종}(을)를 집으로 들여 {반려}(이)라고 이름을 붙이니 식구가 늘었습니다.",
    "{친구}(이)가 맡긴 {반려}(을)를 데려왔더니 현관에서 기다리고 있었습니다.",
  ], { once: true, sets: ["fm_pet"], tone: "good", fx: { mind: 3, bond: 1 }, cooldown: 99 }),
  story("fm_pet_walk", ["건강", "산책"], [24, 70], [
    "{반려} 덕분에 매일 같은 시간에 걷게 되자 이웃이 {반려} 이름으로 먼저 인사했습니다.",
    "{반려}(이)가 얼굴을 핥아 깨우는 아침은 알람보다 확실해도 새벽 다섯 시는 일렀습니다.",
    "{반려}(이)가 아파 병원비가 많이 나갔지만 회복하는 모습에 아깝지 않았습니다.",
  ], { when: { mem: "fm_pet", noMem: "pet_gone" }, tone: "plain", fx: { health: 1, mind: 1 }, cooldown: 4 }),
  story("fm_pet_farewell", ["마음", "반려이별"], [30, 75], [
    "오래 함께한 {반려}(이)가 무지개다리를 건너 남은 장난감을 한참 치우지 못했습니다.",
    "{반려} 없는 집이 낯설어 현관만 쳐다보다 빈 밥그릇을 오래 들고 있었습니다.",
    "마지막 산책 사진을 정리하다 낡은 목줄을 서랍 안쪽에 넣어 두었습니다.",
  ], { when: { mem: "fm_pet", memAgo: [10, 25], noMem: "pet_gone" }, once: true, sets: ["pet_gone"], tone: "bad", fx: { mind: -3, bond: 1 }, cooldown: 99 }),

  // ── 비혼·혼자 사는 삶 ──
  story("fm_alone_home", ["마음", "혼자살기"], [28, 70], [
    "혼자 사는 집의 청소와 요리는 누구에게도 맞추지 않는 자유로 가벼웠습니다.",
    "아픈 날 혼자 약을 챙기다 서러웠는데 다음 날 {친구}(이)가 죽을 사 들고 와 주었습니다.",
    "혼자 장 봐 차린 한 사람 몫의 저녁은 소박했지만 근사했습니다.",
  ], {
    when: { marital: ["single"] }, tone: "plain", fx: { mind: 1, health: -1 }, cooldown: 4,
    note: { id: "family.single_household.rate.national", text: () => `전체 가구 가운데 혼자 사는 가구는 ${num("family.single_household.rate.national")}%입니다` },
  }),
  story("fm_alone_friends", ["사람", "친구모임"], [28, 62], [
    "한 달에 한 번 모이는 친구들은 처지가 제각각이라 이야깃거리가 풍성했습니다.",
    "장난처럼 만든 친구들의 비상연락망이 든든한 약속이 됐습니다.",
    "취미 동호회에서 만난 다양한 나이의 사람들과 가족은 아니어도 서로 챙기는 사이가 됐습니다.",
  ], { when: { marital: ["single"] }, tone: "good", fx: { bond: 2, mind: 1 }, cooldown: 4 }),
  story("fm_alone_money", ["돈", "혼자노후"], [30, 60], [
    "혼자 사니 월세와 관리비가 유난히 크게 느껴졌습니다.",
    "노후가 걱정돼 받은 연금과 적금 상담표를 냉장고에 붙여 두었습니다.",
    "큰 병이 걱정돼 보험을 정리하고 필요한 것만 남겼습니다.",
  ], { when: { marital: ["single"], status: ["job", "selfemp"] }, tone: "plain", fx: { mind: -1 }, cooldown: 5 }),

  // ── 이혼 후·사별 후·재혼 ──
  story("fm_divorced_start", ["마음", "이혼후"], [28, 62], [
    "이혼 뒤 낯선 집에서 새 하루를 시작했습니다.",
    "혼자 맞는 첫 명절이 허전했습니다.",
    "이혼 후 생활을 하나씩 다시 세웠습니다.",
  ], {
    when: { marital: ["divorced"] }, heavy: true, tone: "plain", fx: { mind: -2 }, cooldown: 5,
    note: { id: "family.divorce.rate", text: () => `인구 천 명당 이혼 건수는 ${num("family.divorce.rate")}건입니다` },
  }),
  story("fm_divorced_kids", ["가족", "이혼양육"], [28, 60], [
    "이혼 뒤 일과 돌봄을 번갈아 뛰며 아이를 키웠습니다.",
    "아이와 단둘이 보내는 주말이 소중했습니다.",
    "아이가 달라진 생활에 적응하느라 말수가 줄었습니다.",
  ], { when: { marital: ["divorced"], kids: true }, heavy: true, tone: "plain", fx: { mind: -2, bond: 2 }, cooldown: 5 }),
  story("fm_divorced_new", ["마음", "다시시작"], [30, 66], [
    "시간이 흘러 취미 모임에서 만난 새 사람들 덕에 웃는 날이 조금씩 늘었습니다.",
    "오랜만의 혼자 여행에서 나를 위한 시간이 필요했다는 걸 알았습니다.",
    "혼자가 된 뒤 처음 산 새 가구로 방 한 칸이 온전히 내 취향이 됐습니다.",
  ], { when: { marital: ["divorced"], yin: [3, 30] }, tone: "good", fx: { mind: 2 }, cooldown: 5 }),
  story("fm_widowed_after", ["마음", "사별후"], [40, 90], [
    "배우자를 떠나보낸 뒤 집이 너무 조용했습니다.",
    "함께 쓰던 물건을 정리하지 못하고 한참 두었습니다.",
    "기일에 사진 앞에 둘러앉아 그 사람 몫의 수저를 한 벌 더 놓았습니다.",
  ], {
    when: { marital: ["widowed"] }, heavy: true, tone: "bad", fx: { mind: -3, bond: 1 }, cooldown: 4, w: 3, sets: ["w_loss"],
    note: { id: "family.elderly_alone.rate.national", text: () => `전체 가구 가운데 혼자 사는 만 육십오 세 이상 노인 가구는 ${num("family.elderly_alone.rate.national")}%입니다` },
  }),
  story("fm_widowed_routine", ["마음", "일상회복"], [45, 92], [
    "아침 산책과 노인정 나들이로 하루를 채우니 사람 속에서 마음이 한결 가벼웠습니다.",
    "매주 오는 짧은 안부 전화가 이어지며 힘이 났습니다.",
    "복지관에서 비슷한 처지의 사람들과 밥을 먹으며 웃었습니다.",
  ], { when: { marital: ["widowed"], yin: [2, 30] }, tone: "good", fx: { mind: 2, bond: 2 }, cooldown: 4 }),
  story("fm_remarry", ["가족", "재혼"], [35, 70], [
    "재혼을 결심하고 서로의 가족에게 인사하니 어색하던 식탁에서 마음이 조금씩 풀렸습니다.",
    "아이와 새 가족이 한 집에 사는 일은 서두르지 않고 천천히 맞춰 갔습니다.",
    "나이 들어 만난 인연과 소박한 식사로 시작하며 서로의 지난 시간을 존중했습니다.",
  ], {
    when: { marital: ["married"], mem: "fm_remarry" }, tone: "good", fx: { bond: 3, mind: 2 }, cooldown: 20,
    note: { id: "family.remarriage_age.national", text: () => `재혼 평균 연령은 남편 ${share("family.remarriage_age.national", "남편")}세, 아내 ${share("family.remarriage_age.national", "아내")}세입니다` },
  }),
];

export const FAMILY_STORIES: StoryDef[] = [...STORIES_1, ...FAMILY_STORIES_2];

export const FAMILY_CHOICES: ChoiceDef[] = [
  choice("L2", "fmc_blind_date", ["사람", "소개팅선택"], [22, 40], "소개팅 제안", "{친구}(이)가 {연인}(을)를 소개해 주겠다고 합니다. {연인정보}(이)라고 합니다.", [
    { label: "한번 나가 본다", line: "{연인}(과)와 카페에서 마주 앉았습니다. {연인정보}(이)라고 했고, 헤어질 때 다음 약속 이야기가 나왔습니다.", tone: "good", fx: { bond: 2, mind: 1, health: -1 }, mem: ["fm_met"] },
    { label: "소개 앱에서 먼저 대화해 본다", line: "앱에서 {연인}(과)와 대화가 이어졌습니다. {연인정보}(이)라고 했고 사진과 실제가 크게 다르지 않아 안심했습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, mem: ["fm_met"] },
    { label: "아직은 혼자가 좋다", line: "정중히 거절하고 혼자만의 시간에 집중했습니다. 그 주말엔 휴대폰을 무음으로 두었습니다.", tone: "plain", fx: { skill: 2, bond: -1 } },
  ], 1, { when: { marital: ["single"], kids: false, noMem: ["dating", "fm_met"] }, p: 0.18, cooldown: 4 }),
  choice("L3", "fmc_prop", ["마음", "결혼결정"], [28, 40], "결혼 이야기", "사귄 지 오래된 {연인}(과)와 결혼 이야기가 나왔습니다. 집값과 일이 마음에 걸립니다.", [
    { label: "결혼하기로 한다", line: "결혼하기로 했습니다. 양가에 인사드릴 날을 잡았습니다.", tone: "good", fx: { bond: 3, mind: -2 }, mem: ["fm_prop"] },
    { label: "조금 더 시간을 갖는다", line: "조금 더 시간을 갖기로 했습니다. 불안과 안도가 함께 왔습니다.", tone: "plain", fx: { mind: 2, bond: -1 } },
    { label: "헤어지기로 한다", line: "{연인}(과)와 서로 다른 길을 가기로 했습니다. 오랜 연애를 담담히 정리했습니다.", tone: "bad", fx: { skill: 3, mind: -2 }, mem: ["fm_end", "fm_after"] },
  ], 1, { major: true, when: { marital: ["single"], mem: "dating", noMem: "fm_prop" }, p: 0.3, cooldown: 4 }),
  choice("L3", "fmc_wedding", ["돈", "결혼식선택"], [27, 42], "결혼식 규모", "예식장 견적이 예상보다 높게 나왔습니다. 어떻게 올릴지 정해야 합니다.", [
    { label: "하객을 줄인 작은 결혼식", line: "가까운 사람들만 초대해 작은 결혼식을 올렸습니다. 남은 돈으로 신혼집 커튼을 골랐습니다.", tone: "good", fx: { mind: 2, bond: -1 } },
    { label: "양가 뜻대로 보통 결혼식", line: "양가 뜻대로 평범한 결혼식을 올렸습니다. 축하는 풍성했고 비용은 만만치 않았습니다.", tone: "plain", fx: { bond: 2, mind: -1 } },
    { label: "결혼식 없이 혼인신고만", line: "결혼식 대신 가족 식사로 혼인을 알렸습니다. 그 돈은 신혼집 보증금으로 돌렸습니다.", tone: "plain", fx: { mind: 3, bond: -2 } },
  ], 0, { when: { marital: ["single"], mem: "fm_prop" }, p: 0.4, cooldown: 99 }),
  choice("L3", "fmc_newhome", ["돈", "신혼집"], [26, 40], "신혼집 고르기", "신혼집을 알아봅니다. 예산과 위치, 대출 사이에서 균형을 잡아야 합니다.", [
    { label: "대출을 내서 전세로 간다", line: "전세 대출로 직장과 가까운 집을 구했습니다. 매달 이자를 생각하며 생활을 짰습니다.", tone: "plain", fx: { bond: 2, mind: -1 } },
    { label: "월세로 시작한다", line: "목돈이 적어 월세로 시작했습니다. 매달 나가는 돈은 부담이었지만 몸은 가벼웠습니다.", tone: "plain", fx: { mind: 2, skill: -1 } },
    { label: "부모님 집에서 잠깐 지낸다", line: "부모님 집에서 몇 해 지내며 돈을 모으기로 했습니다. 불편했지만 큰 힘이 됐습니다.", tone: "plain", fx: { skill: 2, mind: -1 } },
    { label: "작은 평수로 줄인다", line: "예산에 맞춰 작은 집으로 줄였습니다. 좁아도 둘이 부대끼는 맛이 있었습니다.", tone: "good", fx: { bond: 2, health: -1 } },
  ], 0, { when: { ...MARRIED, owner: false, mYears: [0, 2] }, p: 0.4, cooldown: 99 }),
  choice("L3", "fmc_leave", ["가족", "육아휴직선택"], [26, 44], "육아휴직", "아이가 태어나 육아휴직을 낼 수 있는 때입니다. 일과 아이 사이에서 선택해야 합니다.", [
    { label: "휴직을 쓰고 아이와 지낸다", line: "육아휴직을 내고 아이와 하루를 보냈습니다. 수입은 줄었지만 아이의 첫 해를 곁에서 지켰습니다.", tone: "good", fx: { bond: 3, skill: -2 } },
    { label: "배우자가 휴직한다", line: "배우자가 휴직하기로 했습니다. 서로의 일을 존중하며 역할을 나눴습니다.", tone: "plain", fx: { mind: 2, skill: -1 } },
    { label: "눈치가 보여 쓰지 않는다", line: "직장 눈치가 보여 휴직을 쓰지 못했습니다. 짧은 육아 시간으로 버텼습니다.", tone: "bad", fx: { skill: 2, mind: -1 } },
  ], 0, {
    when: { ...MARRIED, kid: [0, 1], status: ["job"] }, p: 0.45, cooldown: 99,
    note: { id: "family.parental_leave.rate.by_parent", text: () => `출생아 부모 중 육아휴직 사용률은 어머니 ${share("family.parental_leave.rate.by_parent", "어머니")}%, 아버지 ${share("family.parental_leave.rate.by_parent", "아버지")}%입니다` },
  }),
  choice("L2", "fmc_night", ["건강", "밤육아"], [24, 44], "새벽 돌봄", "아이가 새벽에 또 깼습니다. 부부 모두 지쳐 있습니다.", [
    { label: "번갈아 가며 돌본다", line: "하루씩 번갈아 새벽을 맡기로 했습니다. 서로 고맙다는 말이 늘었습니다.", tone: "good", fx: { bond: 2, health: -1 } },
    { label: "내가 혼자 맡는다", line: "상대가 출근해야 해서 혼자 새벽을 맡았습니다. 몸이 닳아 갔습니다.", tone: "bad", fx: { mind: 3, health: -2 } },
    { label: "부모님께 도움을 청한다", line: "부모님이 며칠 와서 도와주셨습니다. 푹 잔 하룻밤이 다시 힘을 주었습니다.", tone: "good", fx: { health: 2, bond: -1 } },
  ], 0, { when: { ...MARRIED, kid: [0, 1] }, p: 0.3, cooldown: 3 }),
  choice("L2", "fmc_daycare", ["가족", "어린이집선택"], [26, 44], "아이 맡길 곳", "복직을 앞두고 아이를 어디에 맡길지 고민입니다.", [
    { label: "어린이집에 보낸다", line: "어린이집에 보내기로 했습니다. 첫 등원 날은 눈물바다였지만 곧 적응했습니다.", tone: "plain", fx: { skill: 2, bond: -1 } },
    { label: "조부모께 맡긴다", line: "조부모께 낮 동안 맡겼습니다. 믿음직했지만 부모님 건강이 걱정이었습니다.", tone: "plain", fx: { bond: 2, mind: -1 } },
    { label: "아이돌보미를 쓴다", line: "아이돌보미 서비스를 썼습니다. 믿을 만한 사람을 찾기까지 시간이 걸렸습니다.", tone: "plain", fx: { health: 2, skill: -1 } },
    { label: "내가 직접 돌본다", line: "일을 접고 직접 아이를 돌보기로 했습니다. 아이는 환하게 웃었고 마음은 복잡했습니다.", tone: "bad", fx: { bond: 3, skill: -2 } },
  ], 0, {
    when: { ...MARRIED, kid: [0, 3] }, p: 0.35, cooldown: 6,
    note: { id: "early.care.main_caregiver.dist", text: () => `만 오세 미만 영유아의 주 양육자는 어머니가 ${share("early.care.main_caregiver.dist", "어머니")}%입니다` },
  }),
  choice("L2", "fmc_tutor", ["돈", "학원선택"], [30, 52], "학원을 더 보낼까", "아이 친구들이 학원을 하나씩 더 다닙니다. 우리도 늘릴지 고민입니다.", [
    { label: "학원을 하나 더 보낸다", line: "학원을 하나 더 보냈습니다. 아이는 힘들어했고 성적은 조금 올랐습니다.", tone: "plain", fx: { skill: 2, mind: -1 } },
    { label: "지금처럼 유지한다", line: "지금 하는 것을 유지하기로 했습니다. 아이는 숨통이 트였고 부모는 조금 불안했습니다.", tone: "plain", fx: { mind: 2, skill: -1 } },
    { label: "아이에게 직접 묻는다", line: "아이에게 하고 싶은 것을 물었습니다. 아이가 말하자 방향이 잡혔습니다.", tone: "good", fx: { bond: 2, mind: -1 } },
  ], 2, { when: { kid: [8, 12] }, p: 0.3, cooldown: 5 }),
  choice("L2", "fmc_teen", ["가족", "사춘기대화"], [36, 58], "닫힌 방문", "사춘기 아이가 요즘 방문을 닫고 말이 없습니다.", [
    { label: "먼저 말을 걸어 본다", line: "간식을 들고 문을 두드려 말을 걸었습니다. 아이가 오늘 있었던 일을 짧게 털어놓았습니다.", tone: "good", fx: { bond: 2, mind: -1 } },
    { label: "아이가 말할 때까지 기다린다", line: "거리를 두고 기다렸습니다. 며칠 뒤 아이가 먼저 이야기를 꺼냈습니다.", tone: "good", fx: { mind: 2, bond: -1 } },
    { label: "엄하게 규칙을 정한다", line: "규칙을 세게 정했더니 집 안이 차가워졌습니다. 서로 상처를 입었습니다.", tone: "bad", fx: { skill: 2, bond: -1 } },
  ], 1, { when: { kid: [13, 17] }, p: 0.3, cooldown: 4 }),
  choice("L3", "fmc_exam_support", ["가족", "입시지원"], [38, 60], "아이의 진학", "아이가 원하는 길과 부모가 바라는 길이 조금 다릅니다.", [
    { label: "아이 뜻을 따른다", line: "아이의 선택을 믿고 응원하기로 했습니다. 걱정은 남았지만 아이 표정이 밝아졌습니다.", tone: "good", fx: { bond: 3, mind: -2 } },
    { label: "현실적인 길을 권한다", line: "안정적인 길을 권했습니다. 아이는 따랐지만 한동안 말수가 줄었습니다.", tone: "plain", fx: { skill: 2, bond: -1 } },
    { label: "재수를 허락한다", line: "한 번 더 도전하겠다는 아이를 받아들였습니다. 학원비와 시간을 같이 감당하기로 했습니다.", tone: "plain", fx: { bond: 2, health: -1 } },
    { label: "함께 선택지를 적어 본다", line: "종이에 가능한 길을 모두 적어 같이 따져 보았습니다. 의외로 생각이 가까웠습니다.", tone: "good", fx: { bond: 2, skill: -1 } },
  ], 3, { major: true, when: { kid: [17, 19] }, p: 0.4, cooldown: 4 }),
  choice("L2", "fmc_quarrel", ["마음", "부부갈등선택"], [28, 62], "서로 서운한 저녁", "말다툼이 길어져 서로 말을 하지 않는 저녁이 됐습니다.", [
    { label: "먼저 사과하고 대화한다", line: "먼저 말을 걸어 속마음을 털어놓았습니다. 서로 눈물을 닦으며 풀었습니다.", tone: "good", fx: { bond: 3, mind: -2 }, mem: ["fm_quarrel"] },
    { label: "며칠 말없이 지낸다", line: "며칠을 말없이 보냈습니다. 서먹함은 가라앉았지만 앙금이 남았습니다.", tone: "bad", fx: { mind: 2, bond: -1 } },
    { label: "부부 상담을 받아 본다", line: "부부 상담을 받았습니다. 상담실을 나와 오랜만에 같은 방향으로 걸었습니다.", tone: "good", fx: { bond: 2, mind: -1 }, mem: ["fm_quarrel"] },
  ], 0, { when: { ...MARRIED, mYears: [2, 40] }, p: 0.25, cooldown: 5 }),
  choice("L2", "fmc_holiday", ["가족", "명절선택"], [27, 62], "명절 연휴", "명절 연휴에 어디서 보낼지 양가 사이에서 고민합니다.", [
    { label: "양가를 모두 들른다", line: "양쪽을 모두 들러 인사를 했습니다. 서운한 사람은 없었고 몸이 지쳤습니다.", tone: "plain", fx: { bond: 3, health: -2 } },
    { label: "해마다 번갈아 간다", line: "한 해씩 번갈아 가기로 합의했습니다. 달력에 올해 갈 집 이름을 적어 두었습니다.", tone: "good", fx: { bond: 2, mind: -1 } },
    { label: "이번 명절은 우리끼리 쉰다", line: "올해는 집에서 쉬었습니다. 부모님께 전화와 선물로 마음을 전했습니다.", tone: "plain", fx: { mind: 2, bond: -1 } },
  ], 1, { when: { ...MARRIED, mYears: [1, 40] }, p: 0.25, cooldown: 4 }),
  choice("L2", "fmc_parent_money", ["돈", "부모님도움"], [32, 62], "부모님의 부탁", "부모님이 병원비와 생활비가 빠듯하다며 조심스럽게 말씀하셨습니다.", [
    { label: "형편껏 매달 보탠다", line: "형편에 맞게 매달 일정 금액을 보태기로 했습니다. 부모님은 미안해하면서도 한결 편해 보였습니다.", tone: "good", fx: { bond: 2, mind: -1 } },
    { label: "형제와 나눠 부담한다", line: "형제들과 상의해 같이 나누기로 했습니다. 서운한 이야기도 나왔지만 결국 합의했습니다.", tone: "plain", fx: { mind: 2, bond: -1 } },
    { label: "내 형편이 어렵다고 솔직히 말한다", line: "우리 형편이 지금은 어렵다고 솔직히 말했습니다. 부모님은 이해하며 복지 제도를 같이 알아봐 주셨습니다.", tone: "plain", fx: { skill: 2, bond: -1 } },
  ], 0, { when: { status: ["job", "selfemp"], q: [1, 4] }, p: 0.22, cooldown: 6 }),
  choice("L2", "fmc_pet", ["가족", "반려선택"], [24, 55], "강아지나 고양이를 가족으로 맞을까요?", "가족을 찾는 강아지와 고양이 이야기를 들었습니다. 들일지 고민입니다.", [
    { label: "가족으로 맞이한다", line: "보호소에서 만난 {반려}(을)를 식구로 데려왔습니다. 집 안이 소란스러워졌고 마음은 따뜻해졌습니다.", tone: "good", fx: { mind: 3, skill: -2 }, mem: ["fm_pet"] },
    { label: "책임질 자신이 없어 미룬다", line: "지금은 돌볼 여유가 없다고 인정하고 보호소에 작은 후원을 했습니다.", tone: "plain", fx: { mind: 1 } },
    { label: "임시 보호부터 해 본다", line: "임시 보호로 {반려}(을)를 먼저 맡아 보았습니다. 짧은 기간에도 정이 들었습니다.", tone: "plain", fx: { mind: 2, health: -1 }, mem: ["fm_pet"] },
  ], 1, { when: { noMem: "fm_pet" }, p: 0.18, cooldown: 99 }),
  choice("L3", "fmc_jeonse_move", ["돈", "전세만기선택"], [28, 58], "전세 만기가 다가온다", "집주인이 전세 보증금을 크게 올려 달라고 합니다. 이사할지 올려 줄지 정해야 합니다.", [
    { label: "보증금을 올려 준다", line: "대출을 더 받아 보증금을 올려 주었습니다. 이사 부담은 피했지만 이자가 늘었습니다.", tone: "plain", fx: { mind: 2, skill: -1 } },
    { label: "더 싼 동네로 이사한다", line: "출퇴근이 길어지는 대신 더 저렴한 집으로 옮겼습니다. 새 동네에 천천히 적응했습니다.", tone: "plain", fx: { skill: 2, bond: -1 } },
    { label: "월세로 바꾼다", line: "목돈 대신 월세로 바꾸었습니다. 매달 나가는 돈은 늘었지만 대출 걱정은 덜었습니다.", tone: "plain", fx: { health: 2, skill: -1 } },
    { label: "집주인과 조건을 협상한다", line: "집주인과 마주 앉아 오른 금액을 조금 낮추었습니다. 말을 꺼내길 잘했습니다.", tone: "good", fx: { skill: 2, mind: -1 } },
  ], 3, { when: { owner: false, kids: true }, p: 0.3, cooldown: 4 }),
  choice("L3", "fmc_buyhome", ["돈", "집장만선택"], [32, 52], "내 집 마련", "통장의 {통장}에 대출을 합치면 집을 살 수 있습니다. 하지만 빚도 만만치 않습니다.", [
    { label: "대출을 받아 집을 산다", line: "대출을 받아 내 집을 장만했습니다. 월급의 큰 부분이 상환으로 나가게 됐습니다.", tone: "plain", fx: { mind: 3, health: -2 } },
    { label: "조금 더 모은 뒤 산다", line: "조금 더 모으기로 했습니다. 안정은 늦어지지만 이자 부담은 덜었습니다.", tone: "plain", fx: { skill: 2, mind: -1 } },
    { label: "계속 전세로 산다", line: "계속 전세로 살기로 했습니다. 이사 걱정은 남지만 목돈이 묶이지 않았습니다.", tone: "plain", fx: { mind: 2, skill: -1 } },
  ], 2, { when: { owner: false, ...MARRIED }, p: 0.25, cooldown: 6 }),
  choice("L2", "fmc_kid_wedding_help", ["돈", "자녀결혼지원"], [50, 72], "아이의 결혼 준비", "아이가 결혼을 준비하며 신혼집 비용이 부족하다고 합니다.", [
    { label: "형편이 되는 만큼 보탠다", line: "가진 돈에서 보탤 수 있는 만큼 보탰습니다. 노후 걱정은 남았지만 아이가 환하게 웃었습니다.", tone: "plain", fx: { bond: 2, mind: -1 } },
    { label: "도울 수 없다고 솔직히 말한다", line: "우리 형편이 이만큼이라고 솔직히 말했습니다. 아이는 의외로 이해한다고 했습니다.", tone: "plain", fx: { mind: 2, bond: -1 } },
    { label: "마음만 전한다", line: "돈 대신 편지와 손수 만든 반찬으로 마음을 전했습니다.", tone: "good", fx: { bond: 1, mind: 1, skill: -1 } },
  ], 0, { when: { kid: [27, 38] }, p: 0.3, cooldown: 99 }),
  choice("L3", "fmc_remarry", ["가족", "재혼선택"], [35, 62], "새로운 인연", "이혼 뒤 시간이 흘러 마음이 가는 사람이 생겼습니다. 다시 가정을 이룰지 생각해 봅니다.", [
    { label: "천천히 만나 본다", line: "서두르지 않고 만남을 이어 갔습니다. 서로의 속도를 존중하는 시간이 쌓였습니다.", tone: "good", fx: { mind: 2, skill: -1 } },
    { label: "재혼을 결심한다", line: "가까운 가족에게 결심을 알렸습니다. 놀라는 사람도 있었지만 끝까지 들어 주었습니다.", tone: "good", fx: { bond: 3, mind: -2 }, mem: ["fm_remarry"] },
    { label: "당분간 혼자 지낸다", line: "지금은 혼자 시간을 갖기로 했습니다. 서두르지 않는 선택이 마음을 편하게 했습니다.", tone: "plain", fx: { skill: 2, bond: -1 } },
  ], 2, { when: { marital: ["divorced", "widowed"] }, p: 0.18, cooldown: 8 }),
];
