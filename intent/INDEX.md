# intent 목록

## 상태 표기 규칙 (2026-11-20 통일)
상태 칸은 아래 네 낱말 중 하나로 시작하고, 필요하면 괄호에 날짜나 짧은 메모를 붙인다. `끝`, `구현 끝`, `구현 완료`, `기획` 같은 다른 낱말은 쓰지 않는다.

| 낱말 | 뜻 |
|---|---|
| 구상 | 기획만 있고 구현은 시작 전 |
| 진행 | 구현을 시작했고, 이번 범위 안에 아직 할 단계가 남음 |
| 완료 | 이번 범위의 구현이 끝남. 괄호에 보류한 항목, 사용자 확인 대기, 남은 후보를 적을 수 있다 |
| 보류 | 작업 전체를 멈춤 |

이 표가 각 파일 머리의 `상태:` 줄과 다르면 파일 본문(변경 기록)과 git 기록을 보고 맞춘다.

| 파일 | 한 줄 | 상태 |
|---|---|---|
| [00-overview.md](00-overview.md) | 지금까지 기획하고 만든 것 전체 정리 | 완료(새 작업이 생기면 갱신) |
| [life-game-pivot.md](life-game-pivot.md) | 가게 게임 → 한국 일생 게임으로 전환 | 진행 |
| [stats-data.md](stats-data.md) | 통계 410개와 출처 규칙 | 진행(R16 3차 끝, 생활 업종 세세분류 값만 없음) |
| [life-engine-and-content.md](life-engine-and-content.md) | 인생 엔진과 이야기·선택·줄기 | 진행 |
| [result-share-memorial.md](result-share-memorial.md) | 결과 화면·공유·추모관·도감 | 완료(눈 확인 일부 남음) |
| [ui-and-content-polish.md](ui-and-content-polish.md) | 사용자 피드백 반영(랜딩·진행화면·밸런스) | 진행 |
| [game-hub.md](game-hub.md) | 여러 웹게임을 한 곳에(통계 구역 + 판타지 구역) | 구현 완료 |
| [start-flow-and-play-ui.md](start-flow-and-play-ui.md) | 랜딩, 출생 신고서, 진행 화면 개편, 19세 갈림길 | 완료 |
| [landing-redesign.md](landing-redesign.md) | 첫 화면 버튼 줄·업데이트 기록 새로 짜기 | 완료(1~3차, 시·군·구 점 지도는 좌표 자료가 없어 제외) |
| [pixel-art-style.md](pixel-art-style.md) | 그림체를 둥글고 디테일 있게(버블 지도·사람·방·결말 방) | 완료(1~4단계, 창구 장면 보류, 폰 폭 눈 확인 남음) |
| [balance-and-causality.md](balance-and-causality.md) | 선택의 대가·이야기-효과 일치·자산 정합·한국 공감(군대·수능) 개편 | 진행(1단계와 확률 P1~P6 완료, 이야기 줄 부호, 흐름, 자산, 한국 공감 남음) |
| [landing-polish.md](landing-polish.md) | 첫 화면 다듬기(번호 칩 삭제·환산값 한 줄·신고서 위로·지도+순위판) | 완료(2026-11-02) |
| [life-voice.md](life-voice.md) | 인생 기록 말투·중복 제거(80억분의 1 비교) | 완료(0~7단계, 2026-11-04) |
| [play-ready-expansion.md](play-ready-expansion.md) | 플레이 전 확장: 집 매매·전세·월세, 노년·직무별 이야기, 줄기 20, 가게 업종, R16 통계 | 완료(가게 업종 보류) |
| [story-overhaul.md](story-overhaul.md) | 이야기 전면 수정: 문장과 숫자 일치, 처지 순서 줄기, 선택 숫자, 돈 현실화 | 진행(1단계 완료, 2단계부터 기획) |
| [story-empathy.md](story-empathy.md) | 이야기 공감 개편(포크 1~4) | 완료(2026-11-10, 사용자 플레이 확인 대기) |
| [career-money-realism.md](career-money-realism.md) | 취업 뒤 이야기와 돈 현실화, 랜덤입사게임 30판 분석(구현, 세후, 생활비, 돈 굴리기, 퇴직금, 회사 이름, 연봉 통지서, 회상) | 완료 |
| [story-flow-rework.md](story-flow-rework.md) | 선택 간격, 처지 줄기, 취업과 창업 인과, 군대 이야기 | 진행(1~4단계와 군대 개편 완료, 말투 마무리 남음, 2026-11-12) |
| [play-ui-names.md](play-ui-names.md) | 이름 있는 가족, 첫 소개, 간결한 문장, 속도, 결정창, 기록 색, 인생 지도 | 완료(2026-11-12) |
| [choice-payoff-share-rare.md](choice-payoff-share-rare.md) | 고른 것이 보이게, 공유 카드 후크, 희귀 성장 결말 | 완료(2026-11-12) |
| [shop-pet-tone.md](shop-pet-tone.md) | 자영업 속 보이기, 반려동물 줄기, 말투 마무리 | 완료(2026-11-13) |
| [realism-popup-salary.md](realism-popup-salary.md) | 월급 현실화와 연봉 표기, 중대 결정창 개편, 첫 결정 다양화, 색과 칩 절제, 자영업과 건강 정합성 | 완료(2026-11-13) |
| [second-play-14.md](second-play-14.md) | 2차 플레이 지적 14가지: 색 복원, 친구 연결, 인생 지도, 가족과 삶, 첫 월급, 결혼과 아이, 실직과 복직, 승진, 집 시기, 선택지, 결말, 회사 이름 | 완료(2026-11-14, 카드 3갈래 확장 등 후속 후보 남음) |
| [third-play-10.md](third-play-10.md) | 3차 플레이 지적 10가지: 반려동물과 결혼 선택 카드, 배속 1~16, 군 저축, 아이콘 삭제, 이름 굵게, 사인과 전조, 부모 직업, 신원 카드와 패널, 색 | 완료(2026-11-14) |
| [fast-tests.md](fast-tests.md) | 빠른 시험(평소)과 깊은 시험(1만 명) 나누기, 같은 인생을 한 번만 만들기 | 완료(2026-11-17) |
| [fourth-play-28.md](fourth-play-28.md) | 4차 플레이 지적 28가지: 돈 현실성(학생 수입, 정년, 연금, 집값, 돈 단위), 투자 바꾸기, 연애 기회, 상태 효과, 결과 화면, 커스텀 모드 | 완료(2026-11-17) |
| [fifth-play-23.md](fifth-play-23.md) | 5차 플레이 지적 23가지: 소개 나이, 이름 굵게, 집 위치, 연봉 협상, 해고 전조, 승진 사다리, 노년 모순, 마지막 장면, 결과 화면 | 진행(1~5단계 완료, 6단계 사용자 6차 플레이 대기) |
| [sixth-play-27.md](sixth-play-27.md) | 6차 플레이 지적 27가지: 문구 반복, 최저임금, 집 유형, 창업 업종, 초록과 빨강, 결과 화면 | 진행(결정 C1~C12 확정, 1단계 진행, 2026-11-17) |
| [seventh-play-32.md](seventh-play-32.md) | 7차 플레이 지적 32가지: 그림과 가족 불일치, 반복 카드, 문구 명확화, 재미 기획(노년과 어린 시절), 결과 화면 | 진행(결정 확정, 1~2단계 완료, 3단계 진행 중, 2026-11-18) |
| [death-foreshadow.md](death-foreshadow.md) | 죽음의 전조: 오래 앓는 사인은 1~2년 전 진단과 치료의 해, 증상 카드 2장 | 완료 |
| [eighth-play-13.md](eighth-play-13.md) | 8차 플레이 지적 13가지: 반려동물, 연애 흐름, 글 윤문, 금액 중복, 투자 하락과 가상자산 상한, 결과 화면 | 완료(2026-11-19 푸시) |
| [ninth-play-8.md](ninth-play-8.md) | 9차 플레이 지적 8가지: 반려동물 장면, 연애 속도, 전공과 일자리, 첫 월급 카드, 방 안 캐릭터, 결과 버튼, 공유 이미지 면책 | 완료(2026-11-19, 8ebdc06 푸시됨) |
| [tenth-play-5.md](tenth-play-5.md) | 10차 플레이 지적: 대학교 일터 제외, 수능 안 본 판, 조사, 새 상사, 충격 문장 반복 | 완료(1~6, 4는 2026-11-19 해결, 7 보류, 8은 tenth-play-8-balance) |
| [tenth-play-8-balance.md](tenth-play-8-balance.md) | 10차 8순위: 투자 정답, 쓸쓸한 결말, 첫 10분 부모 선택 | 완료(2026-11-20) |
| [pet-art.md](pet-art.md) | 반려동물 그림 개편: 5종을 귀엽게 다시 그리고 꼬리 흔들기, 깜빡임 등 움직임 추가, 종마다 털색 3가지 | 완료(2026-11-20) |
| [eleventh-play-5](eleventh-play-5.md) | 11차 플레이: 학령 한 살 뒤로, 영유아 결정 풀, 반려동물 중간과 상실 줄, 병 앞선 증상 줄 | 구현 완료 |
| [twelfth-play-fun-first](twelfth-play-fun-first.md) | 12차 플레이: 통계보다 재미, 창업 업종 선택, 은퇴 뒤 사건, 선택지 갈등 | 기획 |
| [thirteenth-health-and-fun](thirteenth-health-and-fun.md) | 13차: 점검과 개선 로드맵 6단계, 스킬 활용 | 기획 |
| [launch-prep](launch-prep.md) | 출시 준비와 돈 안 드는 홍보: 링크 미리보기, 지인 시험, 측정, 홍보 순서 | 진행 중 |
| [hanmadi-share](hanmadi-share.md) | 참고 게임 분석 7가지: 한마디, 공유 앞 한 줄, 효과 힌트, 실제 플레이 수, 9:16 카드, 출생 연도 계산기, 새 결말 문장 | 구현 완료 |
| [family-depth-s](family-depth-s.md) | 가족 깊이 S: 엄마 아빠 슬롯, 아이 이름, 아이 곁 일상 줄, 아이가 묻는 카드 네 장, 부모님 복수 문장 | 구현 완료 |
| [family-depth-m](family-depth-m.md) | 가족 깊이 M: 아이 평생 기록과 이정표 줄, 꿈 카드 되돌아봄, 사람마다의 사이, 형제 이야기 | 구현 완료 |
| [family-depth-l](family-depth-l.md) | 가족 깊이 L: 아이마다 사이를 본 줄로 가르기(M 다듬기), 손주, 노년의 자녀, 남은 사람들, 부모 시점 군대, 운동선수 길, 아이가 먼저 떠나는 드문 일 | 구현 완료 |
| [job-diversity](job-diversity.md) | 직업 다양성: 한국 직업 84개, 연령대 이직률대로 옮기기, 은퇴 뒤 일자리 | 구현 완료 |
| [era-events](era-events.md) | 시대의 큰 사건: 1997, 2008, 코로나는 부모의 기억으로, 태풍과 폭염은 본인 인생에서 | 구현 완료 |
| [hard-choice-cards](hard-choice-cards.md) | 빠진 고민 카드: 직장 괴롭힘, 술, 음주운전, 도박, 이른 은퇴, 가업, 심폐소생술, 출소 뒤 | 완료 |
| [death-cause-check](death-cause-check.md) | 사망원인 공식 통계 대조: 80세 이상 나누기, 만성질환 부풀림 고치기 | 구현 완료 |
| [work-break-states](work-break-states.md) | 일을 쉬는 상태(전업, 쉬는 중)로 40세 고용률을 공식에 맞추기 | 구현 완료 |
| [source-lines](source-lines.md) | 근거 줄 늘리기: 카드 id별 공식 통계 줄을 단계마다 고르게 | 구현 완료 |
| [pause-milestones](pause-milestones.md) | 잠시 멈춤 이정표: 19, 30, 40, 65, 80세에 돌아보기 카드 | 보류(2026-12-17 끔) |
| [story-flow-engine](story-flow-engine.md) | 이야기 흐름: 한 해에 큰일과 결정 창 하나, 전역 해 창 없음, 첫 취업 이야기 | 구현 완료 |
| [story-flow-fix-plan](story-flow-fix-plan.md) | 이야기 흐름 고치기: 큰일 몰림, 결정 창 위치, 은퇴 나이, 결과 화면 폭 | 구현 완료 |

새 파일을 만들면 이 표에 한 줄 추가한다(맨 아래 표 안에, 위 규칙의 상태 낱말로).
