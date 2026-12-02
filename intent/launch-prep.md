# 출시 준비와 돈 안 드는 홍보

- 상태: 진행 중(2026-12-02). 코드로 할 일은 끝. 주소 바꾸기와 방문 측정 켜기는 완료, A4 의견 폼은 만들지 않기로 함. 사용자 몫 A3(지인 시험), A7(고용센터 확인) 남음
- 사용자: 처음 보는 일반 플레이어(대부분 폰, 카카오톡과 커뮤니티 링크로 들어옴)
- 지켜야 할 조건: 수입 0원(실업급여 2027-05-17까지, 광고, 후원, 제휴, 상금 금지), 로그인 없음, 돈 드는 광고 없음
- 성공 기준: 지인 10명 비공개 시험에서 막힘 0건, 카톡 링크 미리보기에 그림과 제목이 뜸, 공개 첫 주에 공유 카드가 퍼지는지 방문 수로 확인

## 지금 있는 것 (2026-11-29 확인)
- 결과 공유 카드, 같은 출생 링크(?seed=), 추모관과 기록(브라우저 저장), 출처 페이지, 면책 문구, 상담 전화 안내(lib/life/help.ts)
- Vercel 프로젝트 연결됨(.vercel/project.json, 이름 still-open)
- 없는 것: 링크 미리보기(openGraph), 방문 측정, 의견 받는 통로, 익명 한 줄(Supabase, M4 미구현), 보안 헤더

## 출시 전 준비 (A 꼭, B 하면 좋음)
A1 링크 미리보기 그림과 문구(카톡, X, 디스코드). A2 폰 화면 직접 확인. A3 지인 비공개 시험 5~10명. A4 의견 통로(구글 폼 하나). A5 방문 측정(Vercel Web Analytics 무료). A6 개인정보 안내 한 단락. A7 고용센터에 무수익 개인 공개가 신고 대상인지 확인(사용자).
B1 이름과 주소(born-in-korea, vercel.app 무료 주소면 충분). B2 보안 헤더. B3 홍보용 화면 녹화 15초와 스크린샷. B4 익명 한 줄은 출시 뒤로 미룸(관리 부담).

## 한 것 (2026-11-29)
- 주소: 무료 주소 https://borninkorea.vercel.app (처음엔 still-open-lovat 그대로였다가 2026-11-29 Vercel 프로젝트 이름을 borninkorea로 바꿈). metadataBase는 `VERCEL_PROJECT_PRODUCTION_URL`을 따라가 이름을 바꿔도 된다.
- A1: `app/opengraph-image.tsx`(빌드 때 한 번 그림, 글꼴 `assets/fonts/BlackHanSans-Regular.ttf` OFL), `app/layout.tsx`에 openGraph와 twitter 카드.
- A2: 390px 폰 흉내로 첫 화면, 게임, 출처 화면 확인. 가로 넘침 없음. 흠 하나: 출생신고서의 "어머니 39세 · 아버지 41세"가 단어 중간에서 줄바꿈.
- A4: `NEXT_PUBLIC_FEEDBACK_URL`이 있을 때만 첫 화면 아래에 "알려 주세요" 링크.
- A5: `@vercel/analytics`의 `<Analytics />`. 대시보드에서 켜야 숫자가 쌓인다.
- A6: 첫 화면 아래 개인정보 안내 한 줄.
- B2: `next.config.ts`에 nosniff, Referrer-Policy, X-Frame-Options DENY, Permissions-Policy. CSP는 Pretendard와 측정 스크립트를 막을 수 있어 뺐다.
- 홍보 문구: `docs/launch/promo.md`(humanize-korean 윤문). 통계 개수는 데이터에서 센 556개.

## 홍보 순서
1 지인 시험 → 2 개발자 커뮤니티(GeekNews Show, 디스콰이엇) → 3 대중 커뮤니티와 X, 스레드(주말 저녁) → 4 쇼츠, 릴스 → 5 기자 제보. 연말 결산과 설 연휴를 소재로 쓴다.

## 변경 기록
- 2026-11-29: 처음 작성
- 2026-11-29: 무료 주소로 확정, A1, A2, A4(코드), A5(코드), A6, B2 구현
- 2026-11-29: 사용자 결정 반영. 게임과 무관한 스킬 3개(context-budget, strategic-compact, token-budget-advisor) 삭제 확정(git에서 복구 가능). 학원 3년 생존율(70.1%, C 등급, 국세청 2023 보도 인용 기사)은 등급 C 그대로 두고 원본 PDF 찾기는 출시 뒤로 미룸. 첫 화면 개인정보 안내를 습니다체로 맞추고, 출생증명서 칸의 낱말 중간 줄바꿈을 막음(break-keep)
- 2026-11-29: 배포 주소가 https://borninkorea.vercel.app 로 바뀜(Vercel 프로젝트 이름 변경). 옛 주소는 Vercel에 남아 계속 열림. `app/layout.tsx` 기본 주소와 홍보 문구의 주소를 새 주소로 바꿈
- 2026-12-02: 사용자 결정으로 의견 폼(A4)은 만들지 않음. 코드는 `NEXT_PUBLIC_FEEDBACK_URL`이 없으면 링크를 숨기므로 그대로 둠. 의견은 홍보 글 댓글로 받음. 방문 측정 켜짐 확인
- 2026-12-02: 검색 유입용으로 `app/sitemap.ts`, `app/robots.ts` 추가(주소는 `lib/site.ts` 한 곳). 구글 서치 콘솔과 네이버 서치어드바이저 등록은 사용자 몫
