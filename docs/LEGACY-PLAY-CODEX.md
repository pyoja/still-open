# 옛 `/play`, `/codex` 잔재 정리 목록 (지우기 전 조사)

- 날짜: 2026-11-20
- 상태: **조사만 함. 아무것도 지우지 않았다.** 실제 삭제는 사용자 승인 뒤 별도 작업으로.
- 조사 방법: `app/`, `components/`, `lib/`, `scripts/`에서 import 문과 `href`를 grep으로 따라감(이 날 커밋 `ac1f3ac` 기준).

## 한 줄 결론
가게 게임 화면(`/play`, `/codex`)은 첫 화면 어디에서도 링크되지 않는다. 하지만 **가게 엔진(`lib/engine`, `lib/cards`, `lib/game/play.ts`)은 일생 게임의 창업 줄기가 그대로 쓰고 있어 지우면 안 된다.** 지워도 되는 것은 화면 껍데기와 그 껍데기만 쓰는 부품이다.

## 위험도 기준
| 등급 | 뜻 |
|---|---|
| 낮음 | 살아 있는 화면(`/`, `/life`, `/life/custom`, `/life/records`, `/sources`)에서 아무도 가져다 쓰지 않는다. 지워도 빌드와 시험만 확인하면 된다 |
| 중간 | 파일 일부만 죽었거나, 지우면 사용자 브라우저에 남은 옛 기록이 그냥 버려진다. 파일을 나눠서 손봐야 한다 |
| 높음 | 일생 게임이 쓰고 있다. **지우면 안 된다** |

## 1. 지울 수 있는 파일 (위험 낮음)

| 파일 | 하는 일 | 누가 쓰나 |
|---|---|---|
| `app/play/page.tsx`, `app/play/daily/page.tsx`, `app/play/resume/page.tsx` | 가게 게임 주소 3개 | 없음(주소를 직접 쳐야 들어감) |
| `app/codex/page.tsx` | 가게 도감 주소 | 없음 |
| `components/PlayClient.tsx` | `/play` 세 주소의 껍데기 | `app/play/**`만 |
| `components/Game.tsx` | 가게 한 판 진행 | `PlayClient.tsx`만 |
| `components/StartScreens.tsx`, `components/PlayScreen.tsx`, `components/EndScreens.tsx` | 가게 시작, 진행, 결말 화면 | `Game.tsx`(와 서로)만 |
| `components/CodexClient.tsx` | 가게 도감 화면 | `app/codex/page.tsx`만 |
| `components/PixelScene.tsx`, `components/PixelScene.test.tsx` | 가게 골목 장면 그림 | 위 가게 화면들, `Collection.tsx`의 죽은 함수, `AlleyCanvas.tsx`(`CanvasPainter`만 가져감)만 |
| `components/landing/AlleyCanvas.tsx` | 옛 첫 화면 골목 그림 | 없음 |
| `components/landing/LiveCounters.tsx` | 옛 첫 화면 개업, 폐업 실시간 숫자 | 없음 |
| `components/landing/Info.tsx` | 옛 첫 화면 정보 영역(가게 생존율 비교) | 없음 |
| `lib/game/daily.ts`, `lib/game/daily.test.ts` | 가게 "오늘의 판" 씨앗 | `Game.tsx`, `Collection.tsx`의 죽은 `DailyCard`만 |
| `lib/art/state.ts` | 가게 연도 기록 → 장면 상태 | `PlayScreen.tsx`, `lib/art/art.test.ts`만 |
| `lib/art/scenes.ts`, `lib/art/describe.ts` | 가게 장면 그림과 설명 | `PixelScene.tsx`, `EndScreens.tsx`, `state.ts`, 시험만 |
| `lib/art/alley.ts`, `lib/art/alley.test.ts` | 골목 그림 | `AlleyCanvas.tsx`만 |
| `lib/art/font.ts` | 그림 속 글자 | `alley.ts`, `scenes.ts`만 |
| `lib/art/art.test.ts` | 위 가게 장면 시험 | (시험 파일) |

## 2. 일부만 손볼 파일 (위험 중간)

| 파일 | 죽은 부분 | 살아 있는 부분 | 주의 |
|---|---|---|---|
| `components/landing/Collection.tsx` | `Memorial`, `CodexSummary`, `DailyCard`(여기에 `/codex`, `/play/daily` 링크 4곳). `MemorialCard`는 `CodexClient.tsx`와 같이 지운다 | `LifeSummary`(첫 화면 `app/page.tsx`가 씀, 안에서 `Extras.tsx`의 `ExampleMemorials`를 부름) | `LifeSummary`만 남기고 import 정리 |
| `components/landing/hooks.ts` | `useRuns`, `useSavedGame` | `notifyChange`, `useLifeRecords`, `useNow`, `useReducedMotion` | 가게 기록 구독을 빼면 `lib/records/store`의 `RUNS_KEY`, `GAME_KEY` 읽기도 빠진다 |
| `lib/records/store.ts`, `store.test.ts` | 가게 판 기록 저장(`RUNS_KEY`, `GAME_KEY`, `MEDALS`, `book`) | `StorageLike` 타입(`lib/life/custom.test.ts`가 씀) | 타입을 `life-store.ts`로 옮긴 뒤에 지울 수 있다. 사용자 브라우저에 남은 `born-in-korea:runs`, `born-in-korea:game` 값은 읽히지 않고 남는다(해는 없음) |
| `lib/landing/info.ts` | `simVsReal`(죽은 `Info.tsx`만 씀) | `gradeCounts`(첫 화면, `/life/records`, `/codex`가 씀) | 함수 하나만 지운다 |
| `lib/landing/rates.ts`, `rates.test.ts` | `LiveCounters.tsx`만 쓰던 부분 | `TodayCounters.tsx`(첫 화면)가 쓰는 부분 | 함수 단위로 확인 필요 |
| `app/art-sample/page.tsx`, `lib/art/sample.ts`, `sample.test.ts` | 그림체 견본 주소(가게와는 별개) | 없음 | `lib/landing/updates.ts`의 첫 화면 업데이트 기록이 `/art-sample`을 글로 안내한다. 지우면 그 문구도 같이 손볼지 사용자 결정 |

## 3. 지우면 안 되는 것 (위험 높음)

| 파일 | 왜 남기나 |
|---|---|
| `lib/engine/*`(`simulate.ts`, `params.ts`, `data.ts`, `rng.ts`, `index.ts`와 시험) | `lib/life/simulate.ts`가 창업 줄기에서 `simulateLife as simulateShop`, `pathParams`를 부른다. `data.ts`(통계 읽기)와 `rng.ts`(씨앗 난수)는 `lib/life` 전체와 화면이 쓴다. 엔진 시험(`calibration`, `golden`)도 그대로 의미가 있다 |
| `lib/cards/*` | `lib/engine/simulate.ts`가 가게 사건 카드를 뽑는다 |
| `lib/game/play.ts`, `lib/game/format.ts` | `shopName`(가게 이름), `formatWon`을 `lib/life/simulate.ts`가 쓴다 |
| `lib/game/tone.ts` | `components/ui.tsx`(일생 화면 공용 부품)가 `chipTone`을 쓴다 |
| `lib/art/painter.ts`, `canvasPainter.ts`, `palette.ts`, `sprite.ts` 등 | 일생 화면 그림이 모두 쓴다 |
| `components/PixelCanvas.tsx`, `components/ui.tsx` | 첫 화면과 일생 결과 화면이 쓴다 |
| `components/life/LifeCodex.tsx` | 이름에 codex가 들어가지만 **일생 도감**이다(`/life/records`의 탭). 잔재 아님 |

## 4. 문서 속 참조 (코드 아님, 지울 때 같이 고칠 곳)
- `docs/LANDING.md` 54, 104줄: `/play`, `/codex`로 길을 나눈다는 옛 설계
- `docs/LIFE-PLAN.md` 5, 220줄: "`/play` 유지", "G3가 끝날 때까지 그대로 둔다"
- `CLAUDE.md` 첫 문단, `intent/00-overview.md` 흐름 1번과 "알려진 빈틈"

## 지우게 되면 확인할 것
1. 1번 표 파일 삭제 → `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`
2. 2번 표는 파일마다 따로 커밋(되돌리기 쉽게)
3. 골든 지문은 바뀌지 않아야 한다(엔진을 안 건드리므로). 바뀌면 3번 표의 무언가를 건드린 것
4. 배포 뒤 `/play`, `/codex` 주소는 404가 된다. 예전에 공유된 링크가 있다면 `/life`로 넘기는 리다이렉트를 둘지 결정
