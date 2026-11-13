// 이야기 5단계(2026-11-04 결정): 대표 선택지 30개에 돈·확률·나중 일을 붙인다.
// 기본 선택(자동으로 고르는 쪽)에는 붙이지 않는다 — 자동으로 굴린 인생(통계 시험)은 그대로다.
// 돈(만원)과 확률은 게임 속 가정이며 통계가 아니다. 확률은 화면에 "게임 속 확률"로 보이고, 실패하면 돈·나중 일 없이 실패 줄만 남는다.
import type { ChoiceOption } from "./types";

type Extra = Pick<ChoiceOption, "cash" | "chance" | "later" | "out" | "desc" | "cashMonths">;

export const CHOICE_EXTRAS: Record<string, Record<number, Extra>> = {
  m_choice_pay: {
    1: { cash: -10 },
    2: { cash: -15 },
  },
  wkc_change_job: {
    0: {
      chance: { base: 55, min: 30, max: 80, bar: "skill", move: true, fail: { line: "마지막 면접에서 다른 사람이 뽑히자 써 둔 사직서를 서랍에 다시 넣었습니다.", fx: { mind: -2 } } },
      out: [{ kind: "income", mult: 1.1, years: 40 }],
      desc: "통하면 연봉이 {연봉}에서 {연봉이직}쯤으로 오르고 새 직장에서 다시 시작합니다.",
      later: { after: 2, line: "새 회사 사원증 사진이 이제야 얼굴에 익어 목걸이 줄을 새것으로 바꿨습니다.", tone: "good", fx: { skill: 1 } },
    },
    2: { chance: { base: 50, min: 25, max: 75, bar: "skill", fail: { line: "연봉 이야기를 꺼냈지만 인사팀이 내년에 보자고 해서, 회의실을 나와 식은 커피를 마셨습니다.", fx: { mind: -1 } } }, out: [{ kind: "income", mult: 1.05, years: 40 }], desc: "통하면 연봉이 {연봉}에서 {연봉조금}으로 오릅니다. 안 통하면 마음만 상합니다." },
  },
  wkc_early_retire: {
    0: { out: [{ kind: "seek", years: 1 }], cashMonths: 24, desc: "위로금으로 월급 두 해 치({위로금})쯤 받지만 월급은 끊깁니다.", later: { after: 3, line: "가계부 맨 윗줄에 위로금 통장 잔액을 옮겨 적었는데, 해마다 그 줄이 조금씩 짧아졌습니다.", tone: "plain" } },
    2: { chance: { base: 45, min: 20, max: 70, bar: "skill", move: true, fail: { line: "마감 날까지 연락 온 곳이 없었지만 다음 날도 같은 책상에 가방을 내려놓았습니다.", fx: { mind: -2 } } } },
  },
  wkc_save: {
    1: { cash: -40 },
    2: { cash: -30, later: { after: 1, line: "어머니가 그때 받은 용돈 봉투를 아직 화장대 서랍에 두고 있었습니다.", tone: "good", fx: { bond: 1 } } },
  },
  sx_rent_hike: {
    1: { chance: { base: 50, min: 25, max: 75, bar: "bond", fail: { line: "건물주가 한 푼도 깎아 주지 않아 계약서에 도장을 찍고 나왔습니다.", fx: { mind: -2 } } } },
    2: { cash: -500, later: { after: 2, line: "옮긴 자리에도 단골 얼굴이 하나둘 늘어 새 간판 아래 화분을 내놓았습니다.", tone: "good", fx: { bond: 1 } } },
  },
  sx_hire: {
    1: { later: { after: 2, line: "혼자 버틴 손목에 파스를 붙이고 셔터를 올렸습니다.", tone: "bad", fx: { health: -2 } } },
  },
  sx_delivery: {
    2: { cash: -50 },
  },
  sx_price: {
    2: { later: { after: 1, line: "얇아진 마진을 메우려 새벽 도매시장에 직접 다녔습니다.", tone: "bad", fx: { health: -1 } } },
  },
  sx_tax: {
    1: { cash: 30 },
    2: { cash: -80 },
  },
  sx_online_ad: {
    0: { cash: -100, chance: { base: 50, min: 25, max: 75, bar: "skill", fail: { line: "광고를 늘렸지만 주문 알림은 조용했고, 광고비 영수증만 서랍에 쌓였습니다.", fx: { mind: -2 } } } },
    2: { cash: 40 },
  },
  sx_family_help: {
    2: { cash: -200 },
  },
  sx_expand: {
    0: {
      cash: -2000,
      chance: { base: 40, min: 15, max: 65, bar: "skill", fail: { line: "알아본 자리 계약이 막판에 엎어져 받아 둔 인테리어 견적서를 접어 두었습니다.", fx: { mind: -2 } } },
      later: { after: 2, line: "두 가게를 오가느라 차 계기판의 주행 거리가 부쩍 늘었습니다.", tone: "plain", fx: { health: -1 } },
    },
  },
  fmc_wedding: {
    1: { cash: -1000 },
  },
  fmc_newhome: {
    2: { later: { after: 3, line: "부모님 집을 나와 두 사람 이름이 적힌 계약서를 받았습니다.", tone: "good", fx: { mind: 1 } } },
  },
  fmc_tutor: {
    0: { cash: -300, later: { after: 2, line: "학원 가방이 하나 더 늘었고 아이의 저녁은 편의점 삼각김밥이 됐습니다.", tone: "bad", fx: { bond: -1 } } },
  },
  fmc_exam_support: {
    2: { cash: -800, later: { after: 1, line: "재수 학원 버스가 아침마다 아이를 데려갔고, 일 년 뒤 아이는 새 학교 정문 앞에서 사진을 찍었습니다.", tone: "good", fx: { bond: 1 } } },
  },
  fmc_jeonse_move: {
    1: { cash: -150, later: { after: 1, line: "새 동네 버스 노선을 외워 출근 시간을 맞췄습니다.", tone: "plain" } },
  },
  l_retire_next: {
    0: { chance: { base: 55, min: 30, max: 80, bar: "skill", fail: { line: "교육은 마쳤지만 나이를 묻는 면접관 앞에서 말이 막혀, 수료증은 서류 봉투에 그대로 두었습니다.", fx: { mind: -2 } } } },
    2: { cash: -1000 },
    3: { out: [{ kind: "shop", years: 0 }], /* 창업 비용은 가게를 열 때 빠진다 */ chance: { base: 40, min: 15, max: 65, bar: "skill", fail: { line: "가게 자리를 알아보다 권리금 앞에서 접고 퇴직금은 통장에 그대로 두었습니다.", fx: { mind: -1 } } } },
  },
  l_after_retire_work: {
    0: { chance: { base: 60, min: 35, max: 85, bar: "health", fail: { line: "면접 자리에서 무릎이 시원찮다는 말을 듣고 고용센터 번호표를 다시 뽑았습니다.", fx: { mind: -1 } } } },
  },
  l_house_decision: {
    0: { later: { after: 2, line: "작은 집 베란다에 화분 셋을 겨우 놓았습니다.", tone: "plain" } },
  },
  l_pension_timing: {
    1: { later: { after: 5, line: "미뤄 둔 연금의 첫 입금 문자가 온 날, 저녁에 동네 국밥집에서 한 그릇을 샀습니다.", tone: "good", fx: { mind: 1 } } },
  },
  y_c_after_exam: {
    1: { cash: -60 },
    2: { cash: -50 },
  },
  y_c_oneroom: {
    0: { cash: -500 },
    1: { cash: -100 },
    2: { cash: -250 },
  },
  y_c_rent_hike: {
    2: { cash: -100 },
  },
  y_c_friend_loan: {
    0: { cash: -100, later: { after: 1, line: "{친구}(이)가 빌린 돈을 봉투에 담아 돌려주었는데, 봉투 안에 커피 쿠폰이 하나 들어 있었습니다.", tone: "good", fx: { bond: 1 }, cash: 100 } },
    2: { cash: -400, later: { after: 3, line: "빌려준 돈 이야기는 끝내 다시 나오지 않았고 {친구}의 연락도 뜸해졌습니다.", tone: "bad", fx: { bond: -2 } } },
  },
  cu_ch_wedding_money: {
    0: { cash: -20 },
  },
  cu_ch_first_car: {
    1: { cash: -300, later: { after: 2, line: "할부 마지막 달 문자가 온 날, 퇴근길에 세차장에 들렀습니다.", tone: "good", fx: { mind: 1 } } },
  },
  cu_ch_year_end_tax: {
    0: { cash: 30 },
  },
  cu_c_jeonse_renew: {
    1: { cash: -150 },
  },
  // 이야기 개편 5단계(2026-11-06): 큰 선택 뒤 몇 해 지나 한 줄로 되돌아온다. 자동 선택(기본)쪽에는 붙이지 않는다.
  fmc_prop: {
    0: { later: { after: 2, line: "신혼 때 산 수건이 아직 쓸 만해서, 두 사람 수건이 어느새 같은 색으로 낡아 있었습니다.", tone: "good", fx: { bond: 1 } } },
    2: { later: { after: 3, line: "서랍을 정리하다 그 사람과 찍은 사진이 나왔는데, 오래 보지 않고 봉투째 제자리에 넣었습니다.", tone: "plain" } },
  },
  fmc_buyhome: {
    0: { later: { after: 3, line: "대출 이자 고지서가 매달 같은 날 도착해서, 이제는 열어 보기 전에 숫자가 먼저 떠오릅니다.", tone: "plain", fx: { mind: -1 } } },
    1: { later: { after: 3, line: "집값 뉴스가 나올 때마다 통장 잔액을 한 번 더 확인하지만, 늦게 사는 대신 잠은 잘 잡니다.", tone: "plain", fx: { mind: 1 } } },
  },
  y_c_quit_first: {
    0: { later: { after: 3, line: "이력서 경력 칸이 한 줄 길어졌는데, 면접관은 그 한 줄만 물었습니다.", tone: "good", fx: { skill: 1 } } },
    2: { later: { after: 2, line: "쉬던 몇 달이 이력서에 빈칸으로 남아, 면접에서 그 빈칸이 나올 때마다 외워 둔 답을 했습니다.", tone: "plain", fx: { mind: -1 } } },
  },
  fmc_kid_wedding_help: {
    1: { later: { after: 2, line: "솔직히 말한 뒤로 아이가 명절 용돈 봉투를 먼저 내밀었고, 받지 않으려 해도 소용없었습니다.", tone: "good", fx: { bond: 1 } } },
    2: { later: { after: 3, line: "손수 만든 반찬통이 신혼집 냉장고 첫 칸에 들어가 있었고, 통은 돌려받지 않았습니다.", tone: "good", fx: { bond: 1 } } },
  },
  fmc_remarry: {
    0: { later: { after: 2, line: "천천히 만난 지 두 해, 두 사람 칫솔이 한 컵에 꽂히게 됐습니다.", tone: "good", fx: { mind: 1 } } },
    1: { later: { after: 2, line: "함께 사는 집 현관에 신발이 한 켤레 늘어, 신발장 문이 처음으로 잘 닫히지 않았습니다.", tone: "good", fx: { bond: 1 } } },
  },
};
