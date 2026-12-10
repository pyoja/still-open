// 빠져 있던 고민 카드(intent/hard-choice-cards.md): 직장 괴롭힘, 술, 음주운전, 도박, 이른 은퇴, 가업, 심폐소생술, 출소 뒤.
// gate는 "이 인생에 이 카드가 오는가"를 정하는 게임 속 가정이며 통계가 아니다. 화면에 보이는 숫자는 note의 data id에서만 읽는다.
// 돈(만원)과 확률도 게임 속 가정이다. 음주운전과 도박은 어느 쪽으로도 이득이 되지 않는다.
import { dist, num } from "../../engine/data";
import { choice } from "./define";
import type { ChoiceDef } from "./types";

const at = (id: string, label: string) => dist(id).find((d) => d.label === label)!.value;
const ADULT_JOB_SIZES = ["5~49인", "50~299인", "300인 이상"];

const DUI_NOTE = { id: "hard.dui.accidents", text: () => `음주운전 교통사고는 한 해 ${num("hard.dui.accidents").toLocaleString("ko-KR")}건이 났습니다` };

export const HARD_CHOICES: ChoiceDef[] = [
  choice("L3", "hc_bully", ["일", "괴롭힘"], [23, 55], "회의실의 말",
    "팀장이 회의 때마다 사람들 앞에서 {이름}의 일을 비웃습니다. 밤에도 메신저가 온 지 벌써 석 달째입니다.",
    [
      { label: "아무 말 없이 버틴다", line: "아무 말 않고 버텼습니다. 메신저 알림음이 울리면 어깨부터 굳었습니다.", tone: "bad", fx: { skill: 2, mind: -1, health: -1 }, mem: ["hc_bully_endure"], later: { after: 2, line: "알림음을 바꿨는데도 밤에 진동이 오면 눈이 번쩍 떠졌습니다.", tone: "bad" } },
      { label: "들은 말을 적어 회사에 신고한다", line: "날짜와 들은 말을 적은 수첩을 인사 담당자 앞에 놓았습니다. 조사 끝에 자리가 나뉘었습니다.", tone: "good", fx: { mind: 2, skill: 1, bond: -2 }, chance: { base: 55, min: 30, max: 75, bar: "mind", fail: { line: "회사는 서로 오해였다고 정리했습니다. 수첩은 서랍에 남고 자리는 그대로였습니다.", fx: { mind: -4 } } }, later: { after: 1, line: "회의에서 먼저 의견을 꺼냈는데 끝까지 말을 마칠 수 있었습니다.", tone: "good" } },
      { label: "고용노동부에 진정을 넣는다", line: "수첩과 녹음 파일을 들고 노동청 창구에 앉았습니다. 몇 달 뒤 회사에 고치라는 지도가 내려갔습니다.", tone: "good", fx: { skill: 2, mind: 1, bond: -2 }, chance: { base: 45, min: 25, max: 70, bar: "skill", fail: { line: "증거가 모자란다는 답이 왔습니다. 녹음 파일은 지우지 않고 두었습니다.", fx: { mind: -3 } } }, later: { after: 2, line: "새로 온 후배에게 근무 중에 들은 말은 날짜까지 적어 두라고 알려 줬습니다.", tone: "plain" } },
      { label: "사직서를 내고 나온다", line: "짐을 싼 상자를 안고 건물을 나왔습니다. 그날 밤은 한 번도 깨지 않고 잤습니다.", tone: "plain", fx: { mind: 4, skill: -3 }, mem: ["wk_left_job"], out: [{ kind: "seek", years: 1 }], desc: "괴롭힘에서 벗어나지만 월급이 끊깁니다.", later: { after: 1, line: "새 자리 면접에서 왜 그만뒀느냐는 물음에 잠깐 천장을 올려다봤습니다.", tone: "plain" } },
    ], 0, { gate: 0.2, cooldown: 99, when: { status: ["job"], size: ADULT_JOB_SIZES }, help: "bully", note: { id: "hard.bully.experienced", text: () => `직장인 가운데 최근 한 해에 직장 괴롭힘을 직접 겪었다는 사람은 ${num("hard.bully.experienced")}%입니다` } }),

  choice("L2", "hc_bully_again", ["일", "괴롭힘"], [23, 60], "다시 시작된 말",
    "한동안 잠잠하던 팀장이 다시 사람들 앞에서 {이름}을 부르기 시작했습니다. 이번에도 그냥 넘길지 정해야 합니다.",
    [
      { label: "상담실부터 찾아간다", line: "점심시간에 상담실 문을 두드렸습니다. 처음 십 분은 컵만 만지작거렸습니다.", tone: "plain", fx: { mind: 1 }, later: { after: 1, line: "상담 때 적어 준 호흡법을 회의 직전마다 해 봤습니다.", tone: "plain" } },
      { label: "이번에는 정식으로 신고한다", line: "지난번에 못 낸 기록까지 묶어 신고서를 냈습니다. 가해자와 일하는 층이 갈라졌습니다.", tone: "good", fx: { mind: 3, bond: -2 }, chance: { base: 60, min: 35, max: 80, bar: "mind", fail: { line: "조사는 짧게 끝났고 달라진 것은 없었습니다. 신고서 사본만 가방에 남았습니다.", fx: { mind: -3 } } }, later: { after: 1, line: "복도에서 마주쳐도 걸음을 늦추지 않게 됐습니다.", tone: "good" } },
      { label: "다른 부서로 보내 달라고 한다", line: "승진이 늦어질 수 있다는 말을 듣고도 부서를 옮겼습니다. 새 책상은 창가였습니다.", tone: "plain", fx: { mind: 3, skill: -2 }, out: [{ kind: "income", mult: 0.97, years: 10 }], desc: "자리는 지키지만 연봉이 조금 덜 오릅니다.", later: { after: 1, line: "새 부서 사람들과 점심을 먹으며 웃다가 시간 가는 줄 몰랐습니다.", tone: "good" } },
    ], 0, { gate: 0.6, cooldown: 99, when: { status: ["job"], mem: "hc_bully_endure", memAgo: [1, 4] }, help: "bully" }),

  choice("L2", "hc_quit_drink", ["몸", "음주"], [35, 62], "검진 결과지",
    "건강검진 결과지에 간 수치가 빨간 글씨로 찍혀 있습니다. 의사는 술부터 끊으라고 합니다.",
    [
      { label: "당분간 줄여 본다", line: "평일 술을 끊고 주말에만 마셨습니다.", tone: "plain", fx: { health: 2, bond: -1 }, later: { after: 1, line: "다음 검진표를 받자마자 간 수치 칸부터 찾았습니다.", tone: "plain" } },
      { label: "상담을 받으며 끊는다", line: "병원 금주 상담에 이름을 올리고 냉장고 맥주를 모두 비워 냈습니다.", tone: "good", fx: { health: 4, bond: -3 }, chance: { base: 45, min: 25, max: 70, bar: "mind", fail: { line: "석 달 만에 잔을 다시 들었습니다. 상담 예약 문자는 지우지 않았습니다.", fx: { mind: -2 } } }, out: [{ kind: "mort", mult: 0.93, years: 30 }], later: { after: 2, line: "잔 대신 탄산수를 시키는 {이름}에게 더는 아무도 권하지 않았습니다.", tone: "good" } },
      { label: "마시던 대로 마신다", line: "결과지를 서랍에 넣고 저녁 약속을 잡았습니다.", tone: "bad", fx: { bond: 3, health: -3 }, out: [{ kind: "mort", mult: 1.1, years: 30 }], later: { after: 3, line: "계단을 오르다 오른쪽 옆구리를 짚고 멈춰 서는 일이 생겼습니다.", tone: "bad" } },
    ], 0, { gate: 0.2, cooldown: 99, help: "mind" }),

  choice("L3", "hc_dui", ["몸", "음주운전"], [25, 60], "자정의 차 키",
    "마지막 잔을 비우고 나오니 자정이 넘었습니다. 주머니에는 차 키가 있고 집은 차로 가깝습니다.",
    [
      { label: "차를 두고 걸어서 간다", line: "차를 두고 밤길을 한 시간 걸었습니다. 다음 날 아침 주차장에 차를 찾으러 갔습니다.", tone: "good", fx: { health: 2, mind: -1 }, later: { after: 1, line: "술 약속이 있는 날은 차 키를 아예 서랍에 두고 나섰습니다.", tone: "good" } },
      { label: "대리운전을 부른다", line: "대리 기사가 올 때까지 편의점 앞에서 물을 마셨습니다.", tone: "good", fx: { mind: 1 }, later: { after: 1, line: "휴대전화 첫 화면에 대리운전 번호를 올려 두었습니다.", tone: "plain" } },
      { label: "직접 몰고 간다", line: "단속 불빛 앞에서 측정기를 불었습니다. 면허가 취소됐고 벌금 고지서와 징계 통보가 이어서 왔습니다.", tone: "bad", fx: { skill: 1, mind: -1 }, cash: -700, out: [{ kind: "income", mult: 0.9, years: 10 }], mem: ["hc_dui_caught"], desc: "법을 어기는 일입니다. 벌금과 면허 취소, 직장의 불이익이 따릅니다.", later: { after: 1, line: "면허를 다시 따려고 교육장 맨 뒷자리에 앉았습니다.", tone: "bad" } },
    ], 1, { gate: 0.2, cooldown: 99, when: { status: ["job"] }, help: "mind", note: DUI_NOTE }),

  choice("L3", "hc_dui_again", ["몸", "음주운전"], [26, 65], "또 자정입니다",
    "단속에 걸렸던 밤을 잊었다고 생각했는데, 술자리가 끝나니 손에 다시 차 키가 들려 있습니다.",
    [
      { label: "차 키를 맡기고 걸어간다", line: "차 키를 가게 주인에게 맡기고 걸었습니다. 술이 깨는 데 한 시간이 걸렸습니다.", tone: "good", fx: { health: 1 }, later: { after: 1, line: "그 뒤로 술자리가 있는 날에는 차를 몰고 나가지 않았습니다.", tone: "good" } },
      { label: "술 문제 상담을 받는다", line: "날이 밝자 정신건강복지센터 번호를 눌렀습니다. 상담사 앞에서 일주일 동안 마신 병 수를 셌습니다.", tone: "good", fx: { health: 3, bond: -2 }, out: [{ kind: "mort", mult: 0.95, years: 20 }], later: { after: 1, line: "달력에 마시지 않은 날을 동그라미로 채워 갔습니다.", tone: "good" } },
      { label: "다시 운전대를 잡는다", line: "두 번째 적발은 벌금으로 끝나지 않았습니다. 징역형을 받아 교정시설에 들어갔고 다니던 일도 거기서 끝났습니다.", tone: "bad", fx: { skill: 1, bond: -1 }, cash: -1500, out: [{ kind: "seek", years: 2 }, { kind: "income", mult: 0.75, years: 40 }], mem: ["hc_prison"], desc: "징역형을 받을 수 있는 범죄입니다. 일과 사람을 함께 잃습니다.", later: { after: 1, line: "교정시설에서 받은 번호표를 버리지 못하고 지갑 안쪽에 넣었습니다.", tone: "bad" } },
    ], 0, { gate: 0.6, cooldown: 99, when: { status: ["job"], mem: "hc_dui_caught", memAgo: [1, 8] }, heavy: true, note: DUI_NOTE }),

  choice("L3", "hc_release", ["일", "출소"], [27, 70], "문 밖의 아침",
    "교정시설 문을 나서니 갈 곳을 정해야 합니다. 가방에는 옷 몇 벌과 얼마 안 되는 작업 장려금이 있습니다.",
    [
      { label: "법무보호복지공단을 찾아간다", line: "한국법무보호복지공단에서 임시 숙소와 직업 훈련을 신청했습니다.", tone: "good", fx: { skill: 3, mind: -2 }, out: [{ kind: "income", mult: 1.1, years: 30 }], later: { after: 1, line: "훈련 수료증을 받아 이력서 맨 윗줄에 적었습니다.", tone: "good" } },
      { label: "아는 사람 없는 동네에서 새로 시작한다", line: "낯선 동네 고시원에 짐을 풀고 일자리를 찾았습니다. 새벽 인력 사무소 번호표를 가장 먼저 뽑았습니다.", tone: "plain", fx: { skill: 2, bond: -2 }, chance: { base: 45, min: 25, max: 70, bar: "health", fail: { line: "면접마다 빈 경력 칸을 묻는 말에서 막혔습니다. 고시원 천장만 바라보는 날이 늘었습니다.", fx: { mind: -4 } } }, later: { after: 2, line: "월세를 밀리지 않고 열두 달을 채운 날 통장 기록을 한 줄씩 넘겨 봤습니다.", tone: "good" } },
      { label: "예전 술친구들에게 돌아간다", line: "갈 곳이 없어 예전 술친구들 방에 얹혀 지냈습니다. 낮에 자고 밤에 마시는 날이 이어졌습니다.", tone: "bad", fx: { bond: 3, health: -3 }, out: [{ kind: "mort", mult: 1.15, years: 20 }], later: { after: 2, line: "거울 속 얼굴이 누렇게 뜬 것을 보고 세면대 불을 껐습니다.", tone: "bad" } },
      { label: "당분간 가족 집에서 지낸다", line: "작은방에 가방을 내려놓았습니다. 저녁상에서는 아무도 먼저 묻지 않았습니다.", tone: "plain", fx: { bond: 2, skill: -1 }, later: { after: 1, line: "저녁 설거지를 맡은 지 한 달 만에 먼저 말을 건네는 소리를 들었습니다.", tone: "plain" } },
    ], 3, { gate: 1, cooldown: 99, when: { mem: "hc_prison", memAgo: [1, 5] }, heavy: true, note: { id: "hard.recidivism", text: () => `출소한 사람 가운데 삼 년 안에 다시 교정시설에 들어온 비율은 ${num("hard.recidivism")}%입니다` } }),

  choice("L3", "hc_gamble", ["돈", "도박"], [22, 55], "동료가 보낸 주소",
    "점심시간에 동료가 사설 도박 사이트 주소를 보냈습니다. 어제 하룻밤에 한 달 월급을 벌었다고 합니다.",
    [
      { label: "지우고 안 한다", line: "메시지를 지우고 식은 국을 마저 먹었습니다.", tone: "good", fx: { mind: 1 }, later: { after: 1, line: "그 동료가 월말마다 돈을 빌려 달라고 해서 지갑을 가방 깊이 넣었습니다.", tone: "plain" } },
      { label: "소액만 걸어 본다", line: "처음 며칠은 땄고 한 달 뒤에는 월급 통장이 비었습니다.", tone: "bad", fx: { skill: 1, mind: -1 }, cashMonths: -2, mem: ["hc_gamble_in"], desc: "불법입니다. 따는 날이 있어도 결국 잃습니다.", later: { after: 1, line: "대출 문자가 올 때마다 휴대전화를 엎어 놓았습니다.", tone: "bad" } },
    ], 0, { gate: 0.12, cooldown: 99, when: { status: ["job"] }, help: "gamble", note: { id: "hard.gamble.patients", text: () => `도박중독으로 병원 진료를 받은 사람은 한 해 ${num("hard.gamble.patients").toLocaleString("ko-KR")}명입니다` } }),

  choice("L3", "hc_gamble_stop", ["돈", "도박"], [23, 60], "새벽의 입금 버튼",
    "새벽 세 시, 잃은 돈을 한 번에 되찾겠다는 생각으로 입금 화면을 열었습니다. 손가락이 버튼 위에 있습니다.",
    [
      { label: "도박 문제 상담 전화를 건다", line: "휴대전화를 내려놓고 아침을 기다려 상담 전화를 걸었습니다. 잃은 금액을 처음으로 소리 내어 말했습니다.", tone: "good", fx: { mind: 3, bond: -2 }, later: { after: 1, line: "상담 모임에서 도박을 끊은 날짜를 말하는 순서가 왔습니다.", tone: "good" } },
      { label: "앱을 지우고 혼자 끊는다", line: "사이트를 차단하고 통장 비밀번호를 믿을 만한 사람에게 맡겼습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, chance: { base: 35, min: 15, max: 55, bar: "mind", fail: { line: "사흘 만에 차단을 풀었습니다. 다시 깐 앱의 아이콘이 첫 화면에 있었습니다.", fx: { mind: -5 } } }, later: { after: 2, line: "빚 갚는 표의 마지막 칸을 칠하고 형광펜 뚜껑을 닫았습니다.", tone: "good" } },
      { label: "한 번만 더 건다", line: "버튼을 눌렀고 해가 뜨기 전에 남은 돈이 사라졌습니다. 대출까지 받았습니다.", tone: "bad", fx: { skill: 1, mind: -1 }, cashMonths: -8, desc: "잃은 돈은 돌아오지 않습니다.", later: { after: 1, line: "빚 독촉 전화에 모르는 번호는 아예 받지 않게 됐습니다.", tone: "bad" } },
    ], 0, { gate: 1, cooldown: 99, when: { status: ["job", "seeking", "selfemp"], mem: "hc_gamble_in", memAgo: [1, 4] }, help: "gamble" }),

  choice("L3", "hc_early_retire", ["일", "은퇴"], [47, 57], "그만 다녀도 될까",
    "알람이 울리기 전에 눈이 떠진 아침, 통장에 있는 {통장}으로 얼마나 버틸 수 있을지 계산해 봅니다.",
    [
      { label: "정년까지 다닌다", line: "계산기를 끄고 겉옷을 걸쳤습니다.", tone: "plain", fx: { skill: 1 }, later: { after: 2, line: "서랍에 넣어 둔 계산 쪽지를 한 번 더 펴 봤습니다.", tone: "plain" } },
      { label: "일찍 그만두고 은퇴한다", line: "마지막 날 사원증을 반납하고 평일 낮의 거리를 걸었습니다.", tone: "plain", fx: { health: 3, skill: -2 }, out: [{ kind: "retire", years: 0 }], desc: "다음 달부터 월급이 들어오지 않습니다. 모아 둔 돈으로 살아야 합니다.", later: { after: 2, line: "평일 오전 도서관 창가 자리의 단골이 됐습니다.", tone: "good" } },
      { label: "주 며칠만 일하는 자리를 찾는다", line: "월급이 크게 줄어드는 자리로 옮겼습니다. 수요일과 금요일이 비었습니다.", tone: "plain", fx: { health: 2, skill: -1 }, out: [{ kind: "income", mult: 0.6, years: 20 }], chance: { base: 50, min: 25, max: 75, bar: "skill", fail: { line: "마땅한 자리가 없어 다음 날도 같은 책상에 앉았습니다.", fx: { mind: -2 } } }, desc: "시간이 생기는 대신 월급이 줄어듭니다.", later: { after: 1, line: "비는 요일에 심은 상추를 따서 저녁상에 올렸습니다.", tone: "good" } },
    ], 0, { gate: 0.3, cooldown: 99, when: { status: ["job"] } }),

  choice("L3", "hc_family_biz", ["가족", "가업"], [26, 42], "가게를 닫는 시간",
    "셔터를 내리던 {아빠}가 허리를 두드립니다. 가게를 언제까지 할 수 있을지 모르겠다고만 합니다.",
    [
      { label: "내 일을 계속한다", line: "셔터를 대신 내려 드리고 막차를 타고 돌아왔습니다.", tone: "plain", fx: { skill: 1 }, later: { after: 2, line: "명절에 들렀더니 가게 문에 일찍 닫는다는 종이가 붙어 있었습니다.", tone: "plain" } },
      { label: "가게를 이어받는다", line: "하던 일을 정리하고 앞치마를 물려받았습니다. 첫날은 거스름돈 통 위치부터 익혔습니다.", tone: "plain", fx: { bond: 3, mind: -2 }, out: [{ kind: "family", years: 0 }], desc: "물려받아도 손볼 곳에 돈이 들고, 가게는 문을 닫을 수 있습니다.", later: { after: 2, line: "간판 불을 켜는 시간만은 예전 그대로 지켰습니다.", tone: "plain" } },
      { label: "주말마다 내려가 돕는다", line: "토요일마다 첫차로 내려가 재고를 날랐습니다.", tone: "good", fx: { bond: 3, health: -2 }, later: { after: 1, line: "주말 달력에 가게라고 적힌 칸이 한 해를 채웠습니다.", tone: "plain" } },
    ], 0, { gate: 0.6, cooldown: 99, when: { status: ["job"], parent: ["shop"], parents: [1, 2] } }),

  choice("L2", "hc_cpr", ["몸", "구조"], [18, 68], "횡단보도 앞에서",
    "앞에 가던 사람이 쓰러져 불러도 대답이 없고 숨이 이상합니다. 주위 사람들은 멈춰 서기만 합니다.",
    [
      { label: "신고하고 안내를 따른다", line: "긴급 전화를 걸어 상담원이 묻는 대로 답하며 구급차를 기다렸습니다.", tone: "good", fx: { mind: 1 }, later: { after: 1, line: "안전 교육에서 가슴 압박 순서를 끝까지 따라 해 봤습니다.", tone: "plain" } },
      { label: "가슴 압박을 시작한다", line: "구급차가 올 때까지 손을 멈추지 않았습니다. 며칠 뒤 그 사람이 살아서 퇴원했다는 말을 전해 들었습니다.", tone: "good", fx: { mind: 3, health: -2 }, chance: { base: 15, min: 10, max: 25, bar: "health", fail: { line: "구급대원에게 자리를 넘기고도 팔이 한참 떨렸습니다. 그 뒤 소식은 듣지 못했습니다.", fx: { mind: -2 } } }, later: { after: 1, line: "그 사람이 보낸 손편지를 냉장고 문에 붙여 두었습니다.", tone: "good" } },
      { label: "사람들 틈에서 지켜본다", line: "누가 하겠지 하는 사이 몇 분이 지났습니다. 신호가 바뀌어 길을 건넜습니다.", tone: "bad", fx: { health: 1, mind: -1 }, later: { after: 1, line: "그 횡단보도를 지날 때마다 걸음이 느려졌습니다.", tone: "bad" } },
    ], 0, { gate: 0.1, cooldown: 99, help: "mind", note: { id: "hard.cpr.survival", text: () => `급성심장정지 환자는 일반인이 심폐소생술을 하면 ${at("hard.cpr.survival", "시행")}%, 하지 않으면 ${at("hard.cpr.survival", "미시행")}%가 살았습니다` } }),
];
