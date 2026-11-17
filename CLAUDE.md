# 태어나 보니 한국

실제 통계로 굴리는 **"한국 버전 80억분의 1"** 웹 게임(2026-10-30 확정). 한국의 시·군·구 한 곳(인구 비례로 뽑힘)에서 태어난 평범한 한 사람이 죽는 날까지 산다 — 직장·창업·알바·구직·가족·집·투자가 모두 인생의 한 토막. 제목 「태어나 보니 한국」, 저장소 `born-in-korea`(폴더·GitHub·Vercel 이름은 사용자가 직접 바꿈). 지금은 일생 전체(출생 → 학교·군대·직장·가족 → 결말·공유·추모관)가 `/life`에 만들어져 있고, 가게는 그 안의 창업 줄기다(옛 `/play`·`/codex`는 링크만 끊긴 잔재). 현재 상태는 [intent/00-overview.md](intent/00-overview.md), 기획은 [docs/LIFE-PLAN.md](docs/LIFE-PLAN.md). 참고: 「80억분의 1」(1in8b.life), 「랜덤입사게임」(excelkospi.ai/random-hire).

## 먼저 읽을 것 (순서대로)
1. [docs/PLAN.md](docs/PLAN.md) — 단계와 끝의 기준. **지금 어느 단계인지 여기서 확인**
2. [docs/GAME.md](docs/GAME.md) — 게임 기획 전체 (흐름, 갈림길, 사건 카드, 결말, 결과 화면, 공유, 익명 한 줄)
3. [docs/DESIGN.md](docs/DESIGN.md) — 디자인 방향 (사업자등록증, 간판, 검은 엔딩, 색·글꼴 초안)
4. [docs/STATS.md](docs/STATS.md) — 쓸 통계와 출처, 아직 못 찾은 것
5. [docs/LIFE-PLAN.md](docs/LIFE-PLAN.md) — **현재 기획(v2.1)**. [docs/LIFE-DATA-PLAN.md](docs/LIFE-DATA-PLAN.md) — 필요한 통계 기획
6. [docs/REFERENCE-PLAYTHROUGH.md](docs/REFERENCE-PLAYTHROUGH.md)·[-B](docs/REFERENCE-PLAYTHROUGH-B.md) — 두 참고 게임을 처음부터 끝까지 직접 플레이한 기록(REFERENCE.md는 이전 요약)

- 원본 기록은 옵시디언 vault: `C:/Users/wjdgn/Desktop/mycode/obsidian/03 Projects/아직 영업 중/`. 결정은 `아직 영업 중 결정 기록.md`, 남은 일은 `아직 영업 중 할 일.md`에도 남긴다.
- 기획의 뿌리: vault `03 Projects/창업/아이디어/아이디어 - 통계 인생 게임.md`

## 꼭 지킬 것
- **결제·광고·후원·제휴 링크를 넣지 않는다.** 실업급여 기간(2027-05-17까지)이라 수입이 생기면 안 된다. 사업자도 휴업 중.
- **통계 숫자는 출처·기준 연도 없이 넣지 않는다.** 데이터(`data/*.json`)에 `{ id, value, unit, source, year, url, grade, note }`. `grade`는 A(원표 확인)·B(보도자료)·C(기사만)·D(대체값, 이유 필수). 연도는 필수(null 금지). 기준 연도를 모르면 게시·보도 연도를 적고 note에 "기준 연도 불명"이라고 밝힌다. 자세한 규칙은 [docs/M1-DATA.md](docs/M1-DATA.md).
- **API 키(`KOSIS_API_KEY` 등)는 `.env.local`에만 있다.** 값을 출력·커밋·대화에 붙이지 않는다.
- "게임이며 창업·투자 조언이 아님"을 첫 화면과 결과에 보인다.
- 폐업·빚을 다루는 장면은 존중하는 말투. (2026-10-30 사용자 결정: "빚·폐업 장면 줄이기" 스위치는 두지 않는다.)
- 회사·가게 이름과 사건은 지어낸다. 실제 브랜드 이름은 그대로 쓰지 않고, 한두 글자 비튼 패러디 이름만 허용한다(2026-11-03 사용자 결정). 이름만 비틀고 사건·사장·월급은 모두 지어내며, 실제 회사의 평판을 말하지 않는다.
- 익명 한 줄 후기에는 이름·연락처·링크를 받지 않는다. 금칙어·신고·하루 횟수 제한.
- 로그인은 만들지 않는다(지금은).

## 기획은 intent/에 자동으로 남긴다 (사용자가 말하지 않아도)
앤트로픽 「AI 네이티브 개발 플레이북」의 Intent.md 방식. CLAUDE.md는 "이 저장소에서 일하는 법", `intent/<작업이름>.md`는 "이번에 무엇을 왜 만드는지"를 적은 기획서다. 양식과 흐름은 [intent/README.md](intent/README.md), 목록은 [intent/INDEX.md](intent/INDEX.md), 지금까지의 전체 정리는 [intent/00-overview.md](intent/00-overview.md).
- 사용자가 새 기능·아이디어·개편을 이야기하거나 기획·계획·정리를 시키면, 구현에 들어가기 **전에** 범위·사용자·지켜야 할 조건·성공 기준을 묻거나 스스로 정해 `intent/`에 한 장 쓴다. "intent에 정리해"라는 말을 기다리지 않는다.
- 이미 있는 작업이면 새 파일을 만들지 말고 그 파일을 고친다(결정이 바뀌면 "변경 기록"에 날짜와 이유).
- 새 파일을 만들면 `intent/INDEX.md`에 한 줄 추가한다. 작업이 끝나면 `상태`를 바꾸고 `00-overview.md`의 표를 맞춘다.
- 기획 변화는 옵시디언 결정 기록에도 남기는 기존 규칙과 함께 간다. 한 번 쓰고 끝날 잡담·사소한 수정은 쓰지 않는다.
- 작업을 마칠 때 이 `CLAUDE.md`가 사실과 어긋난 곳(낡은 단계·없어진 기능·바뀐 결정)이 있는지 보고, 있으면 고칠 곳을 제안하거나 작은 것은 바로 고친다. 새로 알게 된 명령어·함정도 같은 때 후보로 적는다.
- `docs/`는 오래 두는 큰 계획서, `intent/`는 작업 단위 기획서다. 겹치면 intent에 링크만 건다.

## 기술
- Next.js + TypeScript + Tailwind + vitest. 배포 Vercel(연결은 사용자). M4부터 Supabase(익명 한 줄만).
- 게임 로직은 `lib/engine/`의 순수 함수, 씨앗값 기반 난수 하나만. 화면과 분리해 테스트한다.
- 스캐폴딩 주의: 이 폴더에 이미 `CLAUDE.md`·`docs/`가 있어 `create-next-app .`이 거절할 수 있다. 그러면 임시 폴더에 만든 뒤 옮긴다.
- 유료 호출(이미지 생성 AI 등)은 쓰기 전에 사용자에게 묻는다.
- 함정(2026-11-17): 엔진(`lib/life/simulate.ts`)을 바꾸면 골든 지문 말고도 사망 나이 지문 시험 2개(`lib/life/cause.test.ts`, `lib/life/military_saving.test.ts`)의 기준값을 같이 고친다. 분포가 맞는지는 `calibration.test.ts`가 따로 지킨다.
- 시험 두 가지(2026-11-17): 평소엔 `npm test`(빠른 시험, 대량 시뮬레이션을 1천 명 안팎으로 줄여 돎). 엔진을 크게 바꿨거나 푸시 전 큰 작업을 마쳤을 땐 `npm run test:deep`(깊은 시험, 1만 명, 오래 걸림). 대량 시험에 인원을 넣을 땐 `process.env.DEEP_TEST`로 평소와 깊은 시험 값을 나눈다.

## 커밋·푸시 (클린카피와 같은 규칙)
작업이 끝나고 `npm test`와 `npm run build`가 통과하면 한글 커밋 메시지로 커밋하고 `master`에 푸시한다. 강제 푸시 금지. 실패하면 커밋하지 않고 보고. `.env*`와 비밀 키는 커밋하지 않는다. 일을 시작하기 전과 커밋 직전에 `git pull --rebase origin master`. 푸시 뒤 `git log origin/master -1`로 확인하고 보고한다.

```
<종류>: <무엇을 했는지 한 줄>

- 바뀐 것:
- 이유:
- 결과: <테스트·측정 숫자>
```
종류: `기능` / `수정` / `데이터` / `엔진` / `테스트` / `문서` / `설정`
