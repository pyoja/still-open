# 지금까지의 기획과 만든 것 (전체 정리)

- 상태: 완료(새 작업이 생기면 갱신)
- 날짜: 2026-10-31 (마지막 갱신 2026-11-20, 코드와 대조)
- 관련: CLAUDE.md, docs/PLAN.md, docs/LIFE-PLAN.md, docs/LIFE-LOGIC-PLAN.md, docs/LIFE-FLOW-PLAN.md, 링크 docs/status-page.html

## 한 줄
실제 통계로 굴리는 "한국 버전 80억분의 1". 한국의 시·군·구 한 곳(인구 비례)에서 태어난 평범한 한 사람이 죽을 때까지 산다. 제목 「태어나 보니 한국」. 참고작: 「80억분의 1」, 「랜덤입사게임」.

## 흐름(기획의 변천)
1. **가게 편**: 창업 게임(가게 뽑기·사업자등록증·사건 카드). 지금은 일생 안의 "창업 줄기"로 흡수됐다. 가게 엔진(`lib/engine`, `lib/cards`)은 창업 줄기가 그대로 쓰고, 화면(`/play`, `/codex`)은 링크만 끊긴 채 남아 있다. 정리 목록은 [docs/LEGACY-PLAY-CODEX.md](../docs/LEGACY-PLAY-CODEX.md).
2. **일생으로 확장**(2026-10-31 확정): 학교·군대·직장·가족·집·투자가 모두 인생의 한 토막.
3. **재설계**: 경쟁작 플레이 기록을 근거로 10가지 지적을 진단하고 사건 엔진 v2, 차별점 8가지(집·전세·대물림, 상경·귀향 등)를 정함.
4. **내용 채우기**: 이야기 814줄(변주 약 2,500), 선택 117, 사건 27, 줄기 6.
5. **결과·공유·추모관·도감**.
6. **시작 흐름·진행 화면 개편**(2026-10-31): 랜딩 정리, 출생 신고서 순차 공개, 글 중심 진행 화면.
7. **플레이 라운드**(2026-11-05~): 사용자가 직접 해 보고 지적한 것을 차수별로 고친다(2~10차, 반려동물 그림 개편까지). 차수별 기획과 상태는 [INDEX.md](INDEX.md).

## 만든 것
| 영역 | 내용 | 위치 |
|---|---|---|
| 통계 | 541개(A374, B31, C113, D23, 2026-11-20 `data/*.json` 집계), 출처와 연도 필수 | `data/*.json`, docs/M1-DATA.md |
| 엔진 | 씨앗값 기반 순수 함수 `lifeRun`, `simulateLife`(`lib/life/simulate.ts`). 분포는 `lib/life/calibration.test.ts`, 골든 지문은 `lib/life/golden.test.ts`(2026-11-20 기준 `76da53fa`) | `lib/life/` |
| 공용, 가게 엔진 | 통계 읽기 `data.ts`, 씨앗 난수 `rng.ts`, 창업 줄기가 부르는 가게 시뮬레이션 `simulate.ts`, `params.ts`와 사건 카드 | `lib/engine/`, `lib/cards/`, `lib/game/play.ts` |
| 내용 | 선언형 이야기·선택·사건·줄기, 검증기(문장에 숫자 금지·변주 3개 이상) | `lib/life/content/` |
| 화면 | 랜딩 `/` → `/life`(출생 신고서 → 진행 → 결말), 커스텀 모드 `/life/custom`, 출처 `/sources` | `app/`, `components/landing/`, `components/life/` |
| 결과 | 인생 결산, 인생 제목, 검은 엔딩, 남겨진 방 | `components/life/EndView.tsx`, `components/life/result/`, `lib/life/result.ts`, `lib/life/ending.ts` |
| 공유 | 공유 카드 이미지와 공유 링크 `/life?seed=…`(개인정보 없음) | `lib/life/share.ts`, `lib/life/shareCards.ts`, `components/life/share/` |
| 기록 | 추모관, 훈장, 도감(`LifeCodex`) | `/life/records`, `lib/records/life-store.ts`, `lib/life/badges.ts` |

## 지켜야 할 조건(요약)
결제·광고·후원·제휴 링크 없음(실업급여 2027-05-17까지) · 통계에 출처·연도 · API 키는 `.env.local`만 · "게임이며 조언 아님" 표기 · 폐업·빚 장면은 존중하는 말투 · 회사와 가게 이름은 지어내고 민간 브랜드는 패러디 이름만(공기업과 공공 단체, 경제단체는 실제 이름) · 익명 후기에 개인정보 금지 · 로그인 없음.

## 열린 결정(사용자 몫)
- 희귀 성장 결말, 공유 카드 후크, 선택 메아리(2026-11-12) → [choice-payoff-share-rare.md](choice-payoff-share-rare.md)
- Supabase 계정(익명 한 줄 후기, M4), 상표 확인, 도메인·공개 승인

- 여러 게임 모음(놀이공원) 방향 → [game-hub.md](game-hub.md): 2호 착수 시점, 판타지 구역 포함

## 2026-11-04 반영(사용자 "전부 추천대로")
이야기 S1~S5 → [life-voice.md](life-voice.md) 0~2단계(문체 검사기·색 규칙·한 판 중복 0) · 도움 전화번호 · 직장 태도 3버튼 · 확률 P1~P6 → [balance-and-causality.md](balance-and-causality.md) 1~6단계. 이야기 3~7단계(끝맺음·조연·되돌아봄·선택지 돈·확률·나중 일·개인 숫자·함께한 사람·처지 바꾸는 선택)까지 완료. 되돌아봄 줄 81줄, "이직 준비" 태도는 이직 확률 +10%p(사용자 결정). 플레이 전 확장([play-ready-expansion.md](play-ready-expansion.md)): 집 매매·전세·월세, 75세 이후 서로 다른 줄 201, 업종마다 8편, 줄기 22개, R16 통계 13개. 가게 업종 확장은 매출 통계가 없어 보류. 남은 것: 사용자가 직접 한 판 플레이하고 피드백.

## 2026-11-05 첫 플레이 피드백 → 이야기 전면 수정
사용자가 33세까지 해 보고 문장과 숫자가 따로 논다고 했다. 1단계(말한 것 바로잡기) 끝: 선택 배수 ×3 → ×2, 분위기 섞인 묶음 나눔, 연애 줄기, 입대 20~21세와 전역 뒤 진로, 회사 이름, 신입 월급 현실화, 선택마다 결과 창, 주사위 연출 삭제, 한 해 2~4줄. 2~7단계 기획 → [story-overhaul.md](story-overhaul.md).

## 알려진 빈틈
60세+ 은퇴 구간 이야기 부족 · 문장이 아직 평균 48~58자 · 신고서가 길다 · `/play`, `/codex` 잔재(정리 목록 [docs/LEGACY-PLAY-CODEX.md](../docs/LEGACY-PLAY-CODEX.md), 삭제는 승인 대기) · 모바일·공유 이미지 눈 확인 못 함 · R16 통계 중 생활 업종 세세분류 값만 없음([stats-data.md](stats-data.md)).
