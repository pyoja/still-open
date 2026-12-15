# 통계 출처 표 (자동 생성)

> `node scripts/m1/sources-table.mjs`로 만든다. 직접 고치지 않는다. 숫자의 원본은 `data/*.json`.
> 총 584개: A 원표·원문 404개 · B 보도자료·공식 안내 35개 · C 기사·정리 글 118개 · D 대체값(추정) 27개.
> 같은 이름의 지표라도 **조사마다 정의가 달라 값이 다를 수 있다**(예: 3년 생존율은 국세청 사업자 기준과 통계청 신생기업 기준이 다르다). 각 행의 설명(note)은 `data/*.json`에 있다.

## D 대체값(추정) (27개)

| id | 값 | 단위 | 기준 연도 | 출처 | 링크 |
|---|---|---|---|---|---|
| edu.csat.grade3_ratio | 67.1 | %(수능 원서접수자 중 재학생 비중. 고3 학생수 대비 응시율이 아님) | 2025 | 교육부·한국교육과정평가원 발표, 뉴시스 보도(2025-09-08) | [열기](https://www.newsis.com/view/NISX20250908_0003319735) |
| edu.univ.enrolled_type.dist | 3칸 분포 | % | 2026 | 한국교육개발원 교육기본통계 분석, 파이낸셜뉴스 보도(2026-10-05) | [열기](https://www.fnnews.com/news/202610051046475956) |
| edu.univ.sky.share | 4 | %(SKY 신입생 / 전국 4년제 일반대 입학자) | 2025 | 대학알리미(KNN 2026-01-23)와 교육통계서비스(위키트리 2025-01-06) 합성 | [열기](https://news.knn.co.kr/news/article_sns/867) |
| edu.grad_school.advance_rate | 6.9 | %(고등교육기관 졸업자 전체 진학률. 대학원 진학률이 아님) | 2024 | 교육부·한국교육개발원 2024년도 고등교육기관 졸업자 취업통계, 파이낸셜뉴스 보도(2025-12-30) | [열기](https://www.fnnews.com/news/202512301015072365) |
| edu.student.parttime_hours | 55 | 시간/월 | 2010 | 게임 가정(참고: 알바몬 대학생 설문 2010, 아르바이트 월 수입 56만 5천원) | [열기](https://biz.newdaily.co.kr/site/data/html/2010/07/30/2010073010015.html) |
| era.game.hit_share | 4칸 분포 | 비율(0~1) | 2026 | 게임 가정 | [열기](https://borninkorea.vercel.app) |
| family.kid_life.has_kids_if_married | 80 | % | 2026 | 게임 가정(D): 결혼한 자녀가 아이를 하나 이상 낳을 비율 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A12) |
| family.kid_life.athlete_track | 25 | % | 2026 | 게임 가정(D): 꿈이 운동선수인 아이가 학교 운동부에 들어갈 비율 | [열기](https://biz.newdaily.co.kr/site/data/html/2024/12/04/2024120400248.html) |
| family.kid_life.athlete_pro | 10 | % | 2026 | 게임 가정(D): 학교 운동부 아이가 열여덟 살에(고등학교 졸업 무렵) 실업, 프로 팀에 들어갈 비율 | [열기](https://biz.newdaily.co.kr/site/data/html/2024/12/04/2024120400248.html) |
| health.exam.private_cost_man | 3칸 분포 | 만원 | 2026 | 글라스월렛 · 내시경 비용 비교(민간 사이트) | [열기](https://glasswallet.com/calculate/endoscopy-cost/) |
| health.model.followup_result | 4칸 분포 | % | 2026 | 게임 가정(출처 없음) | [열기](https://www.nhis.or.kr/) |
| health.model.assumptions | 7칸 분포 | 게임 가정(단위는 항목마다 다름) | 2026 | 게임 가정(출처 없음) | [열기](https://www.cancer.go.kr/lay1/S1T648C652/contents.do) |
| health.checkup.precise.price | 133 | 만 원(종합검진 정밀형 남성 기준 133만 원대, 여성 152만 원대) | 2026 | 한국건강관리협회(KAHP) 종합검진 안내 | [열기](https://www.kahp.or.kr/ho/hlthChk/cprsvchk/cprsvchkIntro.do) |
| work.wage.by_size.25_29 | 4칸 분포 | 천원/월 | 2025 | 고용노동부 고용형태별근로실태조사 · 규모, 학력, 연령계층, 성별 임금 및 근로조건 (25~29세, 전학력, 월임금총액) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAY0004) |
| tax.standard_credit | 13 | 만원/년 | 2025 | 소득세법 제59조의4 표준세액공제(근로소득자 13만 원) | [열기](https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7875) |
| work.exec.share | 0.83 | % | 2025 | 한국CXO연구소 100대 상장사 직원 대비 임원 비율(한국경제 보도) | [열기](https://www.hankyung.com/article/202610199421g) |
| money.house_type.price_ratio | 2칸 분포 | 아파트 평균가 대비 배율 | 2026 | 대체값(게임 가정). 유형별 전국 평균 매매가를 한국부동산원과 KB 자료에서 못 찾음 | [열기](https://www.data.go.kr/data/15112205/fileData.do) |
| online.sales.dist | 211,258,000 | 원/년 | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) — 분포 대신 평균(대체값) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| store.chicken.food_ratio | 63.3 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (치킨 전문점) − 서비스업조사 인건비 비율 (계산) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_029) |
| store.delivery.order_share | 37 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 1일 평균 방문 및 배달/테이크아웃 고객 수 (치킨 전문점) 계산 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_023) |
| store.cafe.food_ratio | 54.8 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (비알코올 음료점업(카페 포함)) − 서비스업조사 인건비 비율 (계산) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_029) |
| store.delivery.order_share_cafe | 9.5 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 1일 평균 방문 및 배달/테이크아웃 고객 수 (비알코올 음료점업(카페 포함)) 계산 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_023) |
| store.cost.food_ratio | 57.2 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (외식업 전체) − 서비스업조사 인건비 비율 (계산) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_029) |
| military.savings.game_rate | 25 | % | 2026 | 게임 가정 (병 월급 중 저축하는 몫(4분의 1)) | [열기](https://www.fsc.go.kr/no010101/87056) |
| pet.cost.small_monthly | 3칸 분포 | 만 원/월 | 2025 | 게임 가정 (소동물 월 양육비) | [열기](https://www.twig24.com/news/2026/02/12/20260212500164) |
| pet.lifespan.small | 3칸 분포 | 년 | 2019 | 게임 가정 (PetMD 수의사 글의 범위에서 가운데 값) | [열기](https://petmd.com/exotic/care/life-expectancies-10-popular-unique-pets) |
| household.single_earner.husband_share | 70 | % | 2025 | 게임 가정 (외벌이 가구에서 남편만 일하는 비중) | [열기](https://www.newsis.com/view/NISX20260618_0003673686) |

## C 기사·정리 글 (118개)

| id | 값 | 단위 | 기준 연도 | 출처 | 링크 |
|---|---|---|---|---|---|
| ai.genai.paid_rate | 7.9 | % | 2025 | 과학기술정보통신부 2025 인터넷이용실태조사 (뉴스서울 기사 인용) | [열기](https://newsseoul.co.kr/news/view/1065588010791034) |
| ai.saas.median_revenue | 500 | 달러/월 | 2026 | Dodo Payments 블로그 micro-saas-ideas-2026 (해외 업체 정리글) | [열기](https://dodopayments.com/blogs/micro-saas-ideas-2026) |
| ai.saas.under_1000_share | 70 | % | 2026 | Dodo Payments 블로그 micro-saas-ideas-2026 (해외 업체 정리글) | [열기](https://dodopayments.com/blogs/micro-saas-ideas-2026) |
| ai.genai.usage_rate_msit | 44.5 | % | 2025 | 과학기술정보통신부 2025 인터넷이용실태조사 (뉴스서울 기사 인용) | [열기](https://newsseoul.co.kr/news/view/1065588010791034) |
| ai.app.median_under50_monthly | 50 | 달러/월 | 2024 | RevenueCat 2024 구독 앱 보고서 (TechCrunch·iMore 등 보도 인용) | [열기](https://techcrunch.com/2024/03/12/most-subscription-mobile-apps-dont-make-money-new-report-shows/) |
| birth.name.top5_2025 | 10칸 분포 | 명(출생신고 건수) | 2025 | 대법원 전자가족관계등록시스템 상위 출생신고 이름 현황(메인타임스 기사 인용) | [열기](https://v.daum.net/v/KVYCHLd8Gf) |
| birth.name.top_by_decade | 4칸 분포 | 연대(값은 연대 시작 연도) | 2016 | 세계일보, 대법원 출생신고 자료 분석 인용 | [열기](https://www.segye.com/newsView/20160509000370) |
| birth.religion.dist | 5칸 분포 | % | 2015 | 국가데이터처(구 통계청) 2015 인구주택총조사 종교 조사 — 코리아타임스 2017-01-10 보도(확인일 2026-10-30) | [열기](https://www.koreatimes.co.kr/amp/lifestyle/others/20170110/more-koreans-now-non-believers-census-shows) |
| edu.csat.applicants | 554,174 | 명(2026학년도 수능 원서접수 지원자) | 2025 | 교육부·한국교육과정평가원 발표, 뉴시스 보도(2025-09-08) | [열기](https://www.newsis.com/view/NISX20250908_0003319735) |
| edu.csat.applicants.by_status | 3칸 분포 | % | 2025 | 교육부·한국교육과정평가원 발표, 뉴시스 보도(2025-09-08) | [열기](https://www.newsis.com/view/NISX20250908_0003319735) |
| edu.csat.takers.first_period | 497,080 | 명(2026학년도 수능 1교시 국어 실제 응시자) | 2025 | 교육부 발표, 국민일보 보도(2025-11-13) | [열기](https://www.kukinews.com/article/view/kuk202511130169) |
| edu.csat.absent_rate | 9.4 | %(2026학년도 수능 1교시 결시율) | 2025 | 교육부 발표, 국민일보 보도(2025-11-13) | [열기](https://www.kukinews.com/article/view/kuk202511130169) |
| edu.vocational.employment_rate | 55.2 | %(직업계고 졸업자 중 진학·입대·제외인정자 뺀 취업률) | 2025 | 교육부·한국교육개발원 2025년 직업계고 졸업자 취업통계, 뉴시스 보도(2025-11-25) | [열기](https://www.newsis.com/view/NISX20251125_0003415817) |
| edu.vocational.college_rate | 49.2 | %(직업계고 졸업자 진학률) | 2025 | 교육부·한국교육개발원 2025년 직업계고 졸업자 취업통계, 뉴시스 보도(2025-11-25) | [열기](https://www.newsis.com/view/NISX20251125_0003415817) |
| edu.vocational.bigco_share | 36.3 | %(직업계고 취업자 중 300인 이상 사업장 비중) | 2025 | 교육부·한국교육개발원 2025년 직업계고 졸업자 취업통계, 뉴시스 보도(2025-11-25) | [열기](https://www.newsis.com/view/NISX20251125_0003415817) |
| edu.univ.freshmen_region.dist | 4칸 분포 | % | 2024 | 종로학원이 교육통계서비스 '대학 입학자 통계'를 분석, 위키트리 보도(2025-01-06) | [열기](https://www.wikitree.co.kr/articles/1015643) |
| edu.univ.sky.freshmen | 13,475 | 명(서울대+연세대+고려대 신입생 합계) | 2025 | 대학알리미 공시, KNN 보도(2026-01-23) | [열기](https://news.knn.co.kr/news/article_sns/867) |
| edu.univ.junior_college.capacity | 169,940 | 명(전문대학 입학정원, 130개교) | 2026 | 한국전문대학교육협의회 발표, 대학저널 보도 | [열기](https://dhnews.co.kr/news/view/1065578412035881) |
| edu.wage.monthly.by_degree | 4칸 분포 | 만원/월(졸업자 중 취업자 월평균 소득) | 2024 | 교육부·한국교육개발원 2024년도 고등교육기관 졸업자 취업통계, 파이낸셜뉴스 보도(2025-12-30) | [열기](https://www.fnnews.com/news/202512301015072365) |
| edu.wage.index.by_degree | 4칸 분포 | 지수(고졸=100) | 2023 | OECD 교육지표(Education at a Glance 2025), 뉴시스 보도(2025-09-09) | [열기](https://mobile.newsis.com/view/NISX20250909_0003321852) |
| edu.grad.employment_rate_by_type | 4칸 분포 | %(졸업자 취업률, 학교 유형별) | 2024 | 교육부·한국교육개발원 2024년도 고등교육기관 졸업자 취업통계, 파이낸셜뉴스 보도(2025-12-30) | [열기](https://www.fnnews.com/news/202512301015072365) |
| edu.bigco.worker_edu_mix | 6칸 분포 | %(300인 이상 사업체 임금근로자의 학력 구성) | 2023 | 통계청 KOSIS 자료 분석, 아시아경제 보도(2024-04-24) | [열기](https://www.asiae.co.kr/en/article/2024042410043477677) |
| edu.csat.grade3_apply_ratio | 83.8 | %(2026학년도 수능 재학생 원서접수자 / 2025년 고3 학생수) | 2025 | 교육부·한국교육과정평가원 발표(뉴시스 2025-09-08)의 재학생 접수 371,897명 ÷ 한국교육개발원 고3 학생수 443,546명 | [열기](https://www.newsis.com/view/NISX20250908_0003319735) |
| edu.hs.general.college_rate | 79 | %(2025학년도 전국 일반고 1,684개교 졸업생의 대학 진학률 평균, 4년제와 전문대 합산) | 2025 | 한국경제 생글생글 일반고 대학진학률 분석(2026-01-05) | [열기](https://sgsg.hankyung.com/article/2026010163031) |
| edu.hs.general.college4_rate | 63.5 | %(2025학년도 전국 일반고 졸업생의 4년제 대학 진학률 평균) | 2025 | 한국경제 생글생글 일반고 대학진학률 분석(2026-01-05) | [열기](https://sgsg.hankyung.com/article/2026010163031) |
| edu.univ.sky.share.2025 | 3.9 | %(2025학년도 서울대+연세대+고려대 신입생 13,475명 / 전국 대학교 입학자 347,163명) | 2025 | 대학알리미 공시 분석 보도(KNN 2026-01-23)의 SKY 신입생 합계 ÷ 한국교육개발원 교육통계 대학교 입학자수 | [열기](https://news.knn.co.kr/news/article_sns/867) |
| edu.univ.seoul.share.2025 | 26.1 | %(2025학년도 서울 소재 42개 대학 신입생 90,572명 / 전국 대학교 입학자 347,163명) | 2025 | 산에듀 입시리포트(2025-07-17, 대학알리미 신입생의 출신 고등학교 유형별 현황 분석) ÷ 한국교육개발원 교육통계 | [열기](https://sanedu.com/?p=31324) |
| edu.grad.univ4.advance_rate | 8.1 | %(2025년 전국 4년제 대학 졸업자 중 대학원 등 진학자 비율, 졸업자 314,622명 중 25,456명) | 2025 | 대학알리미 졸업생의 진로 현황을 1318대학진학연구소가 분석한 산에듀 입시리포트(2026-01-22) | [열기](https://sanedu.com/?p=34121) |
| edu.bigco.local_univ_hire_share.2011 | 42.3 | %(2011년 전경련 조사 대기업 20곳 대졸 신규채용 25,751명 중 지방대 출신 10,885명) | 2011 | 전국경제인연합회 대학 소재별 채용 조사, 서울신문 보도(2013-05-21) | [열기](https://m.go.seoul.co.kr/news/2013/05/21/20130521003007) |
| edu.csat.repeaters.share | 31.9 | %(2025학년도 수능 응시자 중 N수생) | 2025 | 지역 언론 보도(로컬내일), 2025학년도 수능 응시자 구성 | [열기](https://www.localnaeil.com/News/View/652468/1) |
| edu.csat.explore.social_share | 57 | %(2026학년도 수능 응시 조합 중 사회탐구만 고른 비율) | 2025 | 금강일보 보도(평가원 원자료 아님) | [열기](https://www.ggilbo.com/news/articleView.html?idxno=1128423) |
| hard.bully.experienced | 16.7 | % | 2024 | 고용노동부 2024년 직장 내 괴롭힘 실태조사(국정감사 자료 보도) | [열기](https://www.ilyoseoul.co.kr/news/articleView.html?idxno=508296) |
| hard.dui.accidents | 11,037 | 건/년 | 2024 | 경찰청 음주운전 교통사고 자료(보도) | [열기](https://economist.co.kr/article/view/ecn202604300046) |
| hard.gamble.patients | 3391 | 명/년 | 2024 | 사행산업통합감독위원회 자료(문화일보 보도) | [열기](https://www.munhwa.com/article/11538237) |
| family.pet.household | 29.2 | %(반려동물 양육 가구) | 2025 | 농림축산식품부 「2025년 반려동물 양육현황 조사」(2026-02 발표), 데일리벳 보도 | [열기](https://www.dailyvet.co.kr/news/policy/273697) |
| family.grandparent.care.paid_share | 24.1 | %(손주를 돌보는 조부모 중 자녀에게 대가를 받는 비율) | 2023 | 국민연금연구원 국민노후소득보장패널조사(2023.8~11, 50세 이상 8,736명), 2025-01 보도 | [열기](https://v.daum.net/v/20250128150031023) |
| family.child_hope_job.elementary | 7칸 분포 | % | 2024 | 교육부·한국직업능력연구원 2024년 초·중등 진로교육 현황조사(뉴데일리 보도) | [열기](https://biz.newdaily.co.kr/site/data/html/2024/12/04/2024120400248.html) |
| health.dementia.central_center | 2칸 분포 | %(유병률) | 2025 | 중앙치매센터 · 대한민국 치매현황(2025 기준), 검색 요약 인용 | [열기](https://weekly.khan.co.kr/article/202503121436001) |
| work.wage.entry.bigco | 5001 | 만원/년 | 2023 | 한국경영자총협회 「우리나라 대졸 초임 분석 및 한·일 대졸 초임 비교」(2025-01 발표) 보도 | [열기](https://www.hankyung.com/article/202501120596Y) |
| life.pension.avg | 3칸 분포 | 원/월 | 2025 | 국민연금공단 공표통계(2025년 말 기준), 한경Business 2026-05-03 보도 및 쿠키뉴스 인용 | [열기](https://magazine.hankyung.com/business/article/202605032406b) |
| life.care.cost | 2칸 분포 | 원 | 2026 | 요양원 수가: 민간 사이트 다수(복지부 고시 원문 미확인); 요양병원 간병비: 머니투데이 2026-07-28 보도(장석용 연세대 교수, 227개 요양병원 7,167명 조사, 복지부 공청회 2026-07-28) | [열기](https://www.mt.co.kr/thebio/2026/07/28/2026072811274013149) |
| money.tenure.groups | 3칸 분포 | %(자가점유율) | 2024 | 국토교통부 2024년도 주거실태조사 결과 보도(한국세정신문, 뉴시스 인용) | [열기](https://www.taxtimes.co.kr/news/article.html?no=272423) |
| money.subscription.competition | 2칸 분포 | 대 1 | 2025 | KB주택시장 리뷰 2026년 2월호(주택 분양), 자료: 한국부동산원 | [열기](https://kbthink.com/realestate/insights/research/260213-6.html) |
| money.kospi.year_end | 16칸 분포 | 포인트(연말 종가) | 2025 | 한국어 위키백과 '코스피' 역대 지수 표(마감종가). 2025 4,214.17, 2021 2,977.65, 2024 2,399.49는 아시아경제 보도와 일치 | [열기](https://ko.wikipedia.org/wiki/코스피) |
| pay.rate.pension | 4.75 | % | 2026 | 국민연금 보험료율 2026년 9.5%(근로자와 사업주가 절반씩) 보도 | [열기](https://v.daum.net/v/20251229140102638) |
| pay.cap.pension_monthly | 659 | 만원/월 | 2026 | 보건복지부고시 제2026-31호 기준소득월액 상한액(요약 자료) | [열기](https://korea.legal/wiki/%eb%b3%b4%ea%b1%b4%eb%b3%b5%ec%a7%80%eb%b6%80%ea%b3%a0%ec%8b%9c-%ec%a0%9c2026-31%ed%98%b8-%ea%b5%ad%eb%af%bc%ec%97%b0%ea%b8%88-%ea%b8%b0%ec%a4%80%ec%86%8c%eb%93%9d%ec%9b%94/) |
| pay.rate.health | 3.595 | % | 2026 | 건강보험정책심의위원회 2026년 건강보험료율 7.19% 의결 보도 | [열기](https://medicaltimes.com/Mobile/News/NewsView.html?ID=1164975) |
| pay.rate.care | 0.4724 | % | 2026 | 장기요양위원회 2026년 장기요양보험료율 소득 대비 0.9448% 보도 | [열기](https://www.dailian.co.kr/news/view/1568654) |
| pay.rate.employment | 0.9 | % | 2026 | 고용보험 실업급여 보험료율 근로자 부담 안내 | [열기](https://www.bizforms.co.kr/smartblock/93) |
| tax.basic_deduction | 150 | 만원/년 | 2025 | 소득세법 제50조 기본공제(1인 연 150만 원), 국세청 안내 | [열기](https://www.nts.go.kr/upload/english/sub/2020%20Easy%20Guide%20for%20Foreigners'%20Year-end%20Tax%20Settlement.pdf) |
| tax.local_share | 10 | %(소득세 대비) | 2025 | 지방소득세 특별징수(원천징수 소득세의 10%) 안내 | [열기](https://www.geumcheon.go.kr/portal/contents.do?key=201) |
| money.return.sp500_krw | 20칸 분포 | %(원화 환산 연간 총수익률) | 2025 | S&P 500 연간 총수익률(위키백과 Performance 표)에 한국은행 원/달러 매매기준율 연말값(KOSIS DT_731Y001)으로 환율 변화를 곱함 | [열기](https://en.wikipedia.org/wiki/S%26P_500) |
| money.return.bitcoin | 12칸 분포 | %(연간 등락률, 달러 기준) | 2025 | 비트코인 연간 등락률 표(Coin Metrics 기준 정리 자료) | [열기](https://www.simianx.ai/stories/bitcoin-returns-by-year-every-year-2011-2026-table) |
| invest.stock.loss_share | 54.6 | % | 2025 | NH투자증권 분석(연합뉴스 의뢰) 국내 주식 잔고 보유 고객 중 손실 계좌 비율 | [열기](https://www.fnnews.com/news/202511100800479153) |
| work.severance.days | 30 | 일분/계속근로 1년 | 2025 | 근로자퇴직급여 보장법 제8조 제1항(계속근로기간 1년에 30일분 이상의 평균임금) | [열기](https://korea.legal/wiki/%ea%b7%bc%eb%a1%9c%ec%9e%90%ed%87%b4%ec%a7%81%ea%b8%89%ec%97%ac-%eb%b3%b4%ec%9e%a5%eb%b2%95-%ec%a0%9c8%ec%a1%b0/) |
| work.wage.entry.public | 4099 | 만원/년 | 2026 | 인크루트 공공기관 채용박람회 자료 전일제 신입 평균 초임(139개 기관) 보도 | [열기](https://www.wikitree.co.kr/articles/1115572) |
| life.pension.by_years | 2칸 분포 | 원/월 | 2026 | 국민연금공단 공표통계 가입기간별 노령연금 월평균(언론 보도 인용) | [열기](https://v.daum.net/v/20260706060246119) |
| work.senior_job.monthly | 29 | 만원/월 | 2026 | 노인일자리 공익활동형 월 활동비(월 30시간 기준). 복지부 운영안내 원문은 못 찾아 정보 사이트로 확인 | [열기](https://www.make2t.kr/2026/09/senior-job-pay-2026.html) |
| work.exec.pay | 41,717 | 만원/년 | 2024 | 한국CXO연구소 주요 대기업 120사 임원 평균 보수(2024년 사업보고서, 다음 뉴스 보도) | [열기](https://v.daum.net/v/20250428005123873) |
| work.raise.avg | 7.5 | % | 2026 | 인크루트 2026년 연봉협상 조사(직장인 1,305명, 인상자 평균 인상률) | [열기](https://magazine.hankyung.com/job-joy/article/202603034624d) |
| online.sidejob.count | 540,000 | 명 | 2023 | 부업 직장인 수 (이투데이 기사 인용) | [열기](https://www.etoday.co.kr/news/view/2215395) |
| online.fee.rate | 1.77 | % | 2025 | 네이버 스마트스토어 수수료 안내 (블로그·언론 정리 인용, 부가세 별도) | [열기](https://glasswallet.com/calculate/smartstore-fee/payment-fees) |
| online.fee.payment_small1 | 2.33 | % | 2025 | 네이버 스마트스토어 수수료 안내 (블로그·언론 정리 인용, 부가세 별도) | [열기](https://glasswallet.com/calculate/smartstore-fee/payment-fees) |
| online.fee.payment_small2 | 2.48 | % | 2025 | 네이버 스마트스토어 수수료 안내 (블로그·언론 정리 인용, 부가세 별도) | [열기](https://glasswallet.com/calculate/smartstore-fee/payment-fees) |
| online.fee.payment_small3 | 2.73 | % | 2025 | 네이버 스마트스토어 수수료 안내 (블로그·언론 정리 인용, 부가세 별도) | [열기](https://glasswallet.com/calculate/smartstore-fee/payment-fees) |
| online.fee.payment_general | 3.3 | % | 2025 | 네이버 스마트스토어 수수료 안내 (블로그·언론 정리 인용, 부가세 별도) | [열기](https://glasswallet.com/calculate/smartstore-fee/payment-fees) |
| online.fee.sales_search | 2.73 | % | 2025 | 네이버 스마트스토어 수수료 안내 (블로그·언론 정리 인용, 부가세 별도) | [열기](https://glasswallet.com/calculate/smartstore-fee/payment-fees) |
| online.fee.sales_marketing_link | 0.91 | % | 2025 | 네이버 스마트스토어 수수료 안내 (블로그·언론 정리 인용, 부가세 별도) | [열기](https://glasswallet.com/calculate/smartstore-fee/payment-fees) |
| online.fee.total_small_search | 4.5 | % | 2025 | 네이버 스마트스토어 수수료 안내 (계산: 결제 1.77% + 판매 2.73%) | [열기](https://glasswallet.com/calculate/smartstore-fee/payment-fees) |
| school.violence.victim_rate | 3칸 분포 | %(피해응답률) | 2025 | 교육부 2025년 1차 학교폭력 실태조사(전수조사) 결과 — 한국경제·티에프뉴스 등 보도 인용 | [열기](https://www.hankyung.com/article/2025091668567) |
| school.violence.victim_rate.all | 2.5 | % | 2025 | 교육부 2025년 1차 학교폭력 실태조사(전수조사) 결과 — 한국경제 보도 인용 | [열기](https://www.hankyung.com/article/2025091668567) |
| store.delivery.fee_rate_before | 9.8 | % | 2024 | 배달의민족·쿠팡이츠 중개수수료 (한국경제 기사 인용) | [열기](https://www.hankyung.com/article/2025061791837) |
| store.delivery.fee_rate | 7.8 | % | 2025 | 배달의민족·쿠팡이츠 상생요금제 중개수수료 (한국경제 기사 인용) | [열기](https://www.hankyung.com/article/2025061791837) |
| store.delivery.fee_rate_mid | 6.8 | % | 2025 | 배달의민족·쿠팡이츠 상생요금제 중개수수료 (한국경제 기사 인용) | [열기](https://www.hankyung.com/article/2025061791837) |
| store.delivery.fee_rate_low | 2 | % | 2025 | 배달의민족·쿠팡이츠 상생요금제 중개수수료 (한국경제 기사 인용) | [열기](https://www.hankyung.com/article/2025061791837) |
| store.loan.total_balance | 1,067,600,000,000,000 | 원 | 2025 | 한국은행 2025년 상반기 금융안정보고서 (뉴데일리 기사 인용) | [열기](https://biz.newdaily.co.kr/site/data/html/2025/06/25/2025062500337.amp.html) |
| support.hope_return | 4 | 개 지원 항목 | 2026 | 소상공인시장진흥공단 희망리턴패키지 원스톱 폐업지원 (2026년 정리 글 인용 — 공식 사이트는 읽지 못함) | [열기](https://blanclucy.co.kr/hope-return-package-startup-2026/) |
| support.hope_return.demolition_cap | 6,000,000 | 원 | 2026 | 소상공인시장진흥공단 희망리턴패키지 점포 철거비 (2026년 정리 글 인용) | [열기](https://blanclucy.co.kr/hope-return-package-startup-2026/) |
| support.hope_return.job_allowance_max | 1,000,000 | 원 | 2026 | 소상공인시장진흥공단 희망리턴패키지 전직장려수당 (2026년 정리 글 인용) | [열기](https://blanclucy.co.kr/hope-return-package-startup-2026/) |
| support.selfemployed_insurance | 60 | % | 2026 | 자영업자 고용보험 실업급여 (2026년 정리 글 인용 — 근로복지공단 공식 페이지는 읽지 못함) | [열기](https://foxcg.com/self-employed-unemployment-benefits/) |
| support.selfemployed_insurance.premium_rate | 2.25 | % | 2026 | 자영업자 고용보험 보험료율 (2026년 정리 글 인용) | [열기](https://studygov.kr/blog/0449-self-employed-employment-insurance-2026/) |
| support.restart | 90 | % | 2026 | 금융위원회 새출발기금 제도 개편 보도 (뉴스서울 기사 인용) | [열기](https://newsseoul.co.kr/news/view/1065582015185743) |
| support.restart.avg_reduction | 73 | % | 2026 | 새출발기금 채무조정 확정자 평균 원금감면율 (언론 보도 인용) | [열기](https://www.dailian.co.kr/news/view/1689486) |
| support.restart.applicants | 200,000 | 명 | 2026 | 새출발기금 채무조정 신청자 (SBS Biz 기사 인용) | [열기](https://biz.sbs.co.kr/amp/article/20000318901) |
| market.startups.tech_share | 19.5 | % | 2025 | 중소벤처기업부 2025 연간 창업기업동향 (아시아경제 기사 인용) | [열기](https://view.asiae.co.kr/article/2026022516495939459) |
| market.nonwage.total | 6,554,000 | 명 | 2025 | 경제활동인구조사 비임금근로 부가조사 (뉴데일리 기사 인용) | [열기](https://biz.newdaily.co.kr/site/data/html/2025/11/05/2025110500267.html) |
| market.selfemployed.no_employee | 4,241,000 | 명 | 2025 | 경제활동인구조사 비임금근로 부가조사 (뉴데일리 기사 인용) | [열기](https://biz.newdaily.co.kr/site/data/html/2025/11/05/2025110500267.html) |
| market.selfemployed.with_employee | 1,435,000 | 명 | 2025 | 경제활동인구조사 비임금근로 부가조사 (뉴데일리 기사 인용) | [열기](https://biz.newdaily.co.kr/site/data/html/2025/11/05/2025110500267.html) |
| market.livingbiz.businesses | 3,000,000 | 곳 | 2023 | 국세청 100대 생활업종 (SBS Biz 기사 인용) | [열기](https://biz.sbs.co.kr/amp/article/20000178813) |
| survival.all.lifespan | 105 | 개월 | 2022 | 국세청 국세통계포털 (택스타임즈 기사 인용) | [열기](https://taxtimes.co.kr/mobile/article.html?no=259484) |
| survival.cafe.lifespan | 37 | 개월 | 2022 | 국세청 국세통계포털 (택스타임즈 기사 인용) | [열기](https://taxtimes.co.kr/mobile/article.html?no=259484) |
| survival.online_seller.lifespan | 31 | 개월 | 2022 | 국세청 국세통계포털 (택스타임즈 기사 인용) | [열기](https://taxtimes.co.kr/mobile/article.html?no=259484) |
| store.startup_cost.chicken_article | 93,940,000 | 원 | 2025 | 치킨집 창업 비용 (세계일보 기사 인용) | [열기](https://www.segye.com/newsView/20250708505520) |
| survival.seoul.closures.total | 6696 | 곳 | 2025 | 서울시 상권분석서비스 (머니투데이 기사 인용) | [열기](https://www.mt.co.kr/living/2026/03/25/2026032515485442938) |
| survival.seoul.closures.chicken | 1031 | 곳 | 2025 | 서울시 상권분석서비스 (머니투데이 기사 인용) | [열기](https://www.mt.co.kr/living/2026/03/25/2026032515485442938) |
| survival.closure.avg_years | 6.5 | 년 | 2025 | 중소기업중앙회 2025 노란우산 폐업 소상공인 조사 (뉴데일리 기사 인용) | [열기](https://biz.newdaily.co.kr/site/data/html/2025/03/19/2025031900050.html) |
| survival.closure.within3y_share | 39.9 | % | 2025 | 중소기업중앙회 2025 노란우산 폐업 소상공인 조사 (뉴데일리 기사 인용) | [열기](https://biz.newdaily.co.kr/site/data/html/2025/03/19/2025031900050.html) |
| survival.closure.debt_avg | 102,360,000 | 원 | 2025 | 중소기업중앙회 2025 노란우산 폐업 소상공인 조사 (뉴데일리 기사 인용) | [열기](https://biz.newdaily.co.kr/site/data/html/2025/03/19/2025031900050.html) |
| survival.closure.cost_avg | 21,880,000 | 원 | 2025 | 중소기업중앙회 2025 노란우산 폐업 소상공인 조사 (뉴데일리 기사 인용) | [열기](https://biz.newdaily.co.kr/site/data/html/2025/03/19/2025031900050.html) |
| survival.closure.rate_all | 8.64 | % | 2025 | 중소벤처기업부 2026.6 소상공인 폐업 실태 (세계일보 기사 인용) | [열기](https://www.segye.com/newsView/20260630507808) |
| survival.closure.rate_6sectors | 11.08 | % | 2025 | 중소벤처기업부 2026.6 소상공인 폐업 실태 (세계일보 기사 인용) | [열기](https://www.segye.com/newsView/20260630507808) |
| survival.closure.debt_avg_closed_survey | 85,310,000 | 원 | 2025 | 중소벤처기업부 2026.6 소상공인 폐업 실태 (세계일보 기사 인용) | [열기](https://www.segye.com/newsView/20260630507808) |
| survival.livingbiz.1y.avg | 77.9 | % | 2023 | 국세청 100대 생활업종 생존율 통계 (국세통계포털 테마통계 '통계로 보는 생활업종', 한국세정신문 인용) | [열기](https://www.taxtimes.co.kr/news/article.html?no=269466) |
| survival.closure.aftermath | 4칸 분포 | % | 2026 | 중소벤처기업부 폐업 소상공인 실태조사 (매일일보 기사 인용) | [열기](https://www.m-i.kr/news/articleView.html?idxno=1418601) |
| survival.closure.hardship | 4칸 분포 | % | 2026 | 중소벤처기업부 폐업 소상공인 실태조사 (매일일보 기사 인용) | [열기](https://www.m-i.kr/news/articleView.html?idxno=1418601) |
| survival.closure.had_debt_share | 68.5 | % | 2026 | 중소벤처기업부 폐업 소상공인 실태조사 (매일일보 기사 인용) | [열기](https://www.m-i.kr/news/articleView.html?idxno=1418601) |
| survival.closure.prefer_job_share | 59.3 | % | 2025 | 중소기업중앙회 2025 폐업 소상공인 실태조사 (뉴시스 등 보도 인용) | [열기](https://www.newsis.com/view/NISX20250319_0003104135) |
| survival.academy.3y | 70.1 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29) (교습학원 3년 생존율, 언론 보도 인용) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| pet.household.rate | 29.2 | % | 2025 | 농림축산식품부 「2025년 반려동물 양육현황 조사」 (보도 기사 인용, 3,000가구 방문 면접) | [열기](https://www.dailyvet.co.kr/v/273697) |
| pet.species.share | 5칸 분포 | % | 2025 | 농림축산식품부 「2025년 반려동물 양육현황 조사」 (보도 기사 인용) | [열기](https://www.dailyvet.co.kr/v/273697) |
| pet.cost.monthly | 2칸 분포 | 만 원/월 | 2025 | 농림축산식품부 「2025년 반려동물 양육현황 조사」 (보도 기사 인용) | [열기](https://www.twig24.com/news/2026/02/12/20260212500164) |
| pet.lifespan.dog_cat | 2칸 분포 | 년 | 2023 | 로얄캐닌과 밴필드 공동 연구 (Frontiers in Veterinary Science 2023, 보도 기사 인용) | [열기](https://www.dailyvet.co.kr/?p=184502) |
| marriage.cohab_agree | 67.4 | % | 2024 | 통계청 「2024년 사회조사」 (보도 기사 인용, '결혼하지 않고도 함께 살 수 있다' 동의) | [열기](https://www.dailian.co.kr/news/view/1428120/) |
| marriage.must_marry | 52.5 | % | 2024 | 통계청 「2024년 사회조사」 (보도 기사 인용, '결혼해야 한다' 동의) | [열기](https://www.dailian.co.kr/news/view/1428120/) |
| marriage.dating_months | 15.7 | 개월 | 2025 | 결혼정보회사 듀오 「2025 성혼커플 분석 보고서」 (보도 기사 인용) | [열기](https://isplus.com/article/view/isp202607240037) |
| marriage.wedding_cost | 5912 | 만 원 | 2026 | 결혼정보회사 듀오 「2026 결혼비용 보고서」 (보도 기사 인용, 최근 2년 내 결혼한 신혼부부 1,000명) | [열기](https://www.insight.co.kr/news/564646) |
| household.dual_income_rate | 48.6 | % | 2025 | 국가데이터처 「2025년 하반기 지역별고용조사 맞벌이 가구 현황」 (보도 기사 인용) | [열기](https://www.newsis.com/view/NISX20260618_0003673686) |
| work.retire.legal_age | 60 | 세 | 2016 | 고용상 연령차별금지 및 고령자고용촉진에 관한 법률 제19조(정년) | [열기](https://www.law.go.kr/법령/고용상연령차별금지및고령자고용촉진에관한법률/제19조) |

## B 보도자료·공식 안내 (35개)

| id | 값 | 단위 | 기준 연도 | 출처 | 링크 |
|---|---|---|---|---|---|
| ai.toss.revenue_share | 71 | % | 2026 | 토스 앱인토스 파트너 블로그 · 1인 개발자 미니앱 수익 (2026-04-16, 내부 집계) | [열기](https://toss.im/apps-in-toss/blog/solo-developer-revenue-apps-in-toss) |
| ai.toss.days_to_first_revenue | 3 | 일 | 2026 | 토스 앱인토스 파트너 블로그 · 1인 개발자 미니앱 수익 (2026-04-16, 내부 집계) | [열기](https://toss.im/apps-in-toss/blog/solo-developer-revenue-apps-in-toss) |
| ai.toss.revenue_share_all_accounts | 74 | % | 2026 | 토스 앱인토스 파트너 블로그 · 1인 개발자 미니앱 수익 (2026-04-16, 내부 집계) | [열기](https://toss.im/apps-in-toss/blog/solo-developer-revenue-apps-in-toss) |
| ai.app.revenue_dist | 2칸 분포 | %(누적 도달) | 2025 | RevenueCat State of Subscription Apps 2025 (약 75,000개 구독 앱, iOS·Android) | [열기](https://www.revenuecat.com/state-of-subscription-apps-2025/) |
| ai.app.year1_top5_revenue | 8880 | 달러 | 2025 | RevenueCat State of Subscription Apps 2025 (약 75,000개 구독 앱, iOS·Android) | [열기](https://www.revenuecat.com/state-of-subscription-apps-2025/) |
| ai.app.year1_bottom25_revenue | 19 | 달러 | 2025 | RevenueCat State of Subscription Apps 2025 (약 75,000개 구독 앱, iOS·Android) | [열기](https://www.revenuecat.com/state-of-subscription-apps-2025/) |
| edu.grad.stipend_min | 2칸 분포 | 만원/월 | 2025 | 과학기술정보통신부 보도자료(2025-02-19) 이공계 연구생활장려금 최소 보장액, 복지로 게시 | [열기](https://www.bokjiro.go.kr/ssis-tbu/cms/pc/news/promotion/1307865_1118.html) |
| edu.grad.employment.by_major | 7칸 분포 | %(계열별 졸업자 취업률) | 2024 | 교육부 「2024년도 고등교육기관 졸업자 취업통계」 보도자료 | [열기](https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=105011&lev=0&m=020402) |
| edu.grad.industry.health_welfare | 18.2 | %(졸업자 중 보건·사회복지업 취업 비중, 전체 계열) | 2024 | 교육부 「2024년도 고등교육기관 졸업자 취업통계」 보도자료 | [열기](https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=105011&lev=0&m=020402) |
| events.wage.minimum | 10,320 | 원/시간 | 2026 | 고용노동부 보도자료 '2026년 적용 최저임금 시간급 10,320원'(2025-08-05 고시) | [열기](https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=18144) |
| events.wage.minimum_2025 | 10,030 | 원/시간 | 2025 | 고용노동부 보도자료 '2026년 적용 최저임금 시간급 10,320원'(2025-08-05)에서 역산 | [열기](https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=18144) |
| events.health.total_deaths | 362,968 | 명 | 2025 | 국가데이터처 2025년 사망원인통계(2026-09-22 발표 보도자료, KDI 게재본) | [열기](https://eiec.kdi.re.kr/policy/materialView.do?num=287300) |
| era.unemployment.imf | 2칸 분포 | 실업률(퍼센트) | 2022 | 한국노동연구원 노동리뷰 2022년 1월호(통계청 경제활동인구조사 인용) | [열기](https://repository.kli.re.kr/bitstream/2021.oak/6872/2/%eb%85%b8%eb%8f%99%eb%a6%ac%eb%b7%b0_no.202_2022.1_9.pdf) |
| era.heat.days_2025 | 29.7 | 일 | 2025 | 기상청 2025년 연 기후특성 보도자료(2026-01-06) | [열기](https://www.kma.go.kr/kma/flexer/html/press/2026/01/06/ATC202601060911462_7e624c59-f194-4470-91d0-20747cc19e92.hwp.files/Sections1.html) |
| era.heat.days_normal | 11 | 일 | 2025 | 기상청 2025년 연 기후특성 보도자료(2026-01-06) | [열기](https://www.kma.go.kr/kma/flexer/html/press/2026/01/06/ATC202601060911462_7e624c59-f194-4470-91d0-20747cc19e92.hwp.files/Sections1.html) |
| hard.cpr.survival | 2칸 분포 | 생존율(퍼센트) | 2025 | 질병관리청 2025년 급성심장정지조사 통계 발표 | [열기](https://www.kdca.go.kr/bbs/kdca/42/313670/artclView.do) |
| family.wedding.service.avg | 2101 | 만 원(예식장과 스드메 합산 평균) | 2025 | 한국소비자원 결혼서비스 가격 조사 | [열기](https://www.kca.go.kr/webzine/board/view?menuId=MENU00307&linkId=868&div=kca_2507) |
| health.social_support.korea | 79.8 | %(비율) | 2025 | 국가데이터처 삶의 질 지표 · 사회적 지원 (대한민국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2KAC003) |
| health.dementia.by_age | 6칸 분포 | %(유병률) | 2023 | 보건복지부 · 2023년 치매역학조사 및 실태조사 결과 발표(2025-03-13 보도자료) | [열기](https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1484959&tag=&nPage=1) |
| health.screen.copay_upper50 | 10 | %(국가암검진 본인부담률) | 2026 | 서울시 소식 · 2026 국가암검진 안내 | [열기](https://news.seoul.go.kr/welfare/?p=200754) |
| health.checkup.verdict | 3칸 분포 | % | 2023 | 국민건강보험공단 · 일반건강검진 종합판정(보도 인용) | [열기](https://www.twig24.com/news/health-welfare/2023/12/29/20231229500168) |
| health.vaccination.complete_rate | 5칸 분포 | %(완전접종률) | 2025 | 질병관리청 2025 전국 어린이 예방접종률 현황(예방접종도우미) | [열기](https://nip.kdca.go.kr/irhp/infm/goNatnVcntStatView.do) |
| life.retire.need_monthly | 2칸 분포 | 만원/월(적정 노후 생활비) | 2024 | 국민연금연구원 국민노후보장패널 제10차 부가조사(50세 이상이 답한 적정 생활비) | [열기](https://www.nps.or.kr/pnsgdnc/nscvrgdata/getOHAE0002M1.do?hmpgBbsCd=BS20240145&hmpgCd=01&menuId=MN24000898&pageIndex=1&pstId=ZZ202500000000001624&searchGbu=&searchText=&sortSe=FR) |
| work.wage_arrears.workers | 25.6 | 만명 | 2025 | 고용노동부 보도자료(임금체불 피해 근로자 수) | [열기](https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=20192) |
| life.pension.start_age | 65 | 세 | 2026 | 국민연금공단 노령연금 수급 개시 연령 안내 | [열기](https://nps.or.kr/pbcpgdnc/mainbiz/getOHAG0058M0.do?menuId=MN24001568) |
| school.tutoring.monthly_cost.participants | 1칸 분포 | 만원 | 2025 | 교육부·국가데이터처 2025년 초중고 사교육비 조사 결과 보도자료 · 학교급별 사교육 참여학생 1인당 월평균 사교육비 | [열기](https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=105597&lev=0&m=020402) |
| school.tutoring.cost_by_type | 5칸 분포 | 만원 | 2025 | 교육부·국가데이터처 2025년 초중고 사교육비 조사 결과 보도자료 · 표10 참여유형별 학생 1인당 월평균 사교육비(초등학교, 일반교과, 참여학생 기준) | [열기](https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=105597&lev=0&m=020402) |
| school.college_rate | 8칸 분포 | %(당해 고교 졸업자 중 진학자, 재수생 제외) | 2024 | 한국교육개발원·교육부 유·초·중등교육통계 (청소년정책분석평가센터 재게시표) | [열기](https://www.ypec.re.kr/mps/youthStat/education/collegeEmployRate?menuId=MENU00757) |
| store.franchise.avg_sales_by_sector | 4칸 분포 | 억 원(가맹점 1곳 연 평균 매출) | 2024 | 공정거래위원회 2025년도 가맹사업 현황(서울시 게재) | [열기](https://news.seoul.go.kr/economy/archives/572148) |
| support.yellow_umbrella | 6,000,000 | 원/년 | 2026 | 중소기업중앙회 노란우산 공식 사이트 (8899.or.kr) · 소득공제 한도 | [열기](https://www.8899.or.kr) |
| support.yellow_umbrella.rate_example | 3.4 | % | 2026 | 중소기업중앙회 노란우산 공식 사이트 (8899.or.kr) · 계산기 예시 이율 | [열기](https://www.8899.or.kr) |
| military.pay.monthly | 4칸 분포 | 만 원/월 | 2026 | 금융위원회 보도자료 「軍 입영 후 기초군사훈련 중인 청년들도 청년미래적금에 가입할 수 있게 지원 예정입니다」 | [열기](https://www.fsc.go.kr/no010101/87056) |
| military.tomorrow_support.monthly | 55 | 만 원/월 | 2026 | 금융위원회 보도자료 (장병내일준비적금 정부 지원금, 납입금의 100%, 월 최대) | [열기](https://www.fsc.go.kr/no010101/87056) |
| military.savings.monthly_cap | 55 | 만 원/월 | 2025 | 정책브리핑 정책뉴스 · 병무청 「장병내일준비적금 납입한도 상향」 안내 | [열기](https://www.korea.kr/news/policyNewsView.do?newsId=148938864) |
| military.savings.example_total | 3칸 분포 | 만 원 | 2026 | 금융위원회 보도자료 (육군 18개월 복무, 월 55만 원 납입, 금리 5% 가정, 우대금리 미반영) | [열기](https://www.fsc.go.kr/no010101/87056) |

## A 원표·원문 (404개)

| id | 값 | 단위 | 기준 연도 | 출처 | 링크 |
|---|---|---|---|---|---|
| ai.genai.usage_rate | 38.9 | % | 2025 | 방송미디어통신위원회 방송미디어이용행태조사 · 생성형 AI 이용 경험 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=164&tblId=DT_164004_2025175) |
| ai.app.firms.count | 82,930 | 개 | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| ai.app.sales.avg_annual | 252,816,000 | 원/년 | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| ai.app.sales.net_income_avg | 31,039,000 | 원/년 | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| ai.app.sales.net_margin | 12.3 | % | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| ai.app.debt.avg | 77,561,000 | 원 | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| ai.app.first_sale.dist | 5칸 분포 | % | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A034) |
| ai.app.first_sale.avg_months | 4.5 | 개월 | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A034) |
| ai.app.breakeven.dist | 6칸 분포 | % | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A050) |
| ai.app.breakeven.avg_months | 37.3 | 개월 | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A050) |
| ai.app.main_trade.dist | 5칸 분포 | % | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A056) |
| ai.app.closure.reasons | 11칸 분포 | %(중복응답) | 2024 | 중소벤처기업부 1인창조기업실태조사 (출판·영상·방송통신 및 정보서비스업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A018) |
| ai.genai.usage_rate_20s | 51.9 | % | 2025 | 방송미디어통신위원회 방송미디어이용행태조사 · 생성형 AI 이용 경험 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=164&tblId=DT_164004_2025175) |
| ai.genai.usage_rate_30s | 65.4 | % | 2025 | 방송미디어통신위원회 방송미디어이용행태조사 · 생성형 AI 이용 경험 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=164&tblId=DT_164004_2025175) |
| birth.order.dist | 4칸 분포 | % | 2025 | 국가데이터처 인구동향조사 · 시도/성/모의 연령(5세계급)/출산순위별 출생 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A12) |
| birth.mother_age.dist | 7칸 분포 | % | 2025 | 국가데이터처 인구동향조사 · 시군구/모의 평균 출산연령, 모의 연령별(5세간격) 출생 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A28) |
| birth.mother_age.avg | 33.85 | 세 | 2025 | 국가데이터처 인구동향조사 · 시군구/모의 평균 출산연령, 모의 연령별(5세간격) 출생 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A28) |
| birth.mother_age.avg.sido | 17칸 분포 | 세 | 2025 | 국가데이터처 인구동향조사 · 시군구/모의 평균 출산연령, 모의 연령별(5세간격) 출생 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A28) |
| birth.surname.top20 | 20칸 분포 | %(내국인 인구) | 2015 | 국가데이터처 인구주택총조사 · 성씨, 본관별 인구(5인 이상) - 전국 (KOSIS DT_1IN15SD) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1IN15SD) |
| birth.parent_occupation.age30_49 | 9칸 분포 | %(30~49세 취업자) | 2026 | 국가데이터처 지역별고용조사 · 전국 직업/연령/교육정도/종사상지위별 취업자 (KOSIS DT_1ES3B28J) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1ES3B28J) |
| birth.yearly.count | 56칸 분포 | 명 | 2025 | 통계청 인구동향조사 「인구동태건수 및 동태율 추이(출생, 사망, 혼인, 이혼)」, 출생아수 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B8000F) |
| early.daycare.children.by_age | 6칸 분포 | 명 | 2025 | 교육부 어린이집 현황 · 연령별 보육아동 현황 (매년 12월 말 기준) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=112&tblId=DT_15407_NN005) |
| early.daycare.rate.by_group | 2칸 분포 | %(같은 나이 인구 대비) | 2025 | 교육부 어린이집 현황 · 연령별 보육아동 현황 ÷ 국가데이터처 시군구/성/연령(1세)별 주민등록연앙인구 (2025) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=112&tblId=DT_15407_NN005) |
| early.preschool.share.age3_5 | 2칸 분포 | %(만 3~5세 인구 대비) | 2025 | 교육부 어린이집 현황(만 3~5세 보육아동) · 유치원 원아수(전국, 국가데이터처 KOSIS) ÷ 주민등록연앙인구 만 3~5세 합 (2025) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL21211) |
| early.care.main_caregiver.dist | 9칸 분포 | % | 2023 | 성평등가족부(KOSIS 통계표 '기관이용 외 시간 영유아 주 돌봄자') | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=154&tblId=DT_154001_24AA008000) |
| early.care.main_caregiver.dist.employed | 9칸 분포 | % | 2023 | 성평등가족부(KOSIS 통계표 '기관이용 외 시간 영유아 주 돌봄자') | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=154&tblId=DT_154001_24AA008000) |
| early.health_check.rate.by_age | 8칸 분포 | %(검진 대상 대비 수검) | 2024 | 국민건강보험공단 영유아건강검진 대상 및 수검인원 현황 (직역·성별 합계) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=350&tblId=DT_35007_N147) |
| early.postpartum.place.rate | 5칸 분포 | %(복수 응답) | 2023 | 보건복지부 출산력 및 가족보건·복지 실태조사 · 산후 6주간 산후조리 장소별 이용률 (전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=117&tblId=DT_117101_2023A003) |
| early.postpartum_center.rate.by_area | 2칸 분포 | %(산후조리원 이용률) | 2023 | 보건복지부 출산력 및 가족보건·복지 실태조사 · 거주지(동부·읍면부)별 산후조리원 이용률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=117&tblId=DT_117101_2023A003) |
| early.parents.dual_income.by_youngest_age | 4칸 분포 | %(맞벌이 비율) | 2025 | 국가데이터처 지역별고용조사 · 막내 자녀 연령별 맞벌이 가구(18세 미만 자녀가 있는 유배우 가구) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1ES4F14S) |
| early.siblings.household.dist | 3칸 분포 | % | 2025 | 국가데이터처 미성년 자녀가 있는 가구의 자녀수별 가구 (전국, 인구주택총조사 등록센서스) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BC1601) |
| early.private_edu.rate.elementary_grade | 6칸 분포 | %(사교육 참여율) | 2025 | 국가데이터처·교육부 초중등사교육비조사 · 학년 및 특성별 사교육 참여율(초등학교, 전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1PE102_1) |
| early.private_edu.rate.by_level | 4칸 분포 | %(사교육 참여율) | 2025 | 국가데이터처·교육부 초중등사교육비조사 · 학교급별 사교육 참여율 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1PE301) |
| region.migration.net.age20_29.sido | 17칸 분포 | 명(순이동 = 전입 − 전출) | 2025 | 국가데이터처 국내인구이동통계 · 시도/성/연령(5세)별 이동자수 중 순이동 (성별 계, 시도 간 이동 포함 총전입−총전출) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B26001_A04) |
| region.migration.net.age30_39.sido | 17칸 분포 | 명(순이동 = 전입 − 전출) | 2025 | 국가데이터처 국내인구이동통계 · 시도/성/연령(5세)별 이동자수 중 순이동 (성별 계, 시도 간 이동 포함 총전입−총전출) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B26001_A04) |
| region.migration.net.age0_4.sido | 17칸 분포 | 명(순이동 = 전입 − 전출) | 2025 | 국가데이터처 국내인구이동통계 · 시도/성/연령(5세)별 이동자수 중 순이동 (성별 계, 시도 간 이동 포함 총전입−총전출) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B26001_A04) |
| edu.hs.grade3.students | 443,546 | 명(2025년 고등학교 3학년 학생수, 4월 1일 기준 교육기본통계) | 2025 | 한국교육개발원 교육통계서비스 · 고등학교 개황 (KOSIS) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=334&tblId=DT_1963003_004) |
| edu.wage.total.by_degree.2025 | 4칸 분포 | 천원/월(월임금총액, 5인 이상 사업체 전체 규모) | 2025 | 고용노동부 고용형태별근로실태조사 · 규모, 학력, 연령계층, 성별 임금 및 근로조건 (KOSIS) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAY0004) |
| edu.wage.total.by_degree.25_29 | 3칸 분포 | 천원/월(월임금총액, 25~29세, 5인 이상 사업체 전체 규모) | 2025 | 고용노동부 고용형태별근로실태조사 · 규모, 학력, 연령계층, 성별 임금 및 근로조건 (KOSIS) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAY0004) |
| edu.student.work_experience | 41.1 | % | 2026 | 국가데이터처 경제활동인구조사 청년층 부가조사 · 성별 직장체험유무 및 기간 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9051S) |
| edu.phd.status | 4칸 분포 | % | 2025 | 한국직업능력연구원 국내 신규 박사학위 취득자 조사 · 경제활동상태 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=389&tblId=DT_920009_A14) |
| events.compare.median_wage | 2,882,830 | 원/월 | 2024 | 국가데이터처 임금근로일자리 소득(보수) 결과 · 연령대별 소득 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1EP_2006) |
| events.first_job.months | 11.2 | 개월 | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 첫 취업 소요기간 (15~29세 졸업·중퇴 후 취업 유경험자) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9058S) |
| events.health.cancer_share | 24.9 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인/성/연령별 사망자수 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| events.compare.avg_wage | 3,751,998 | 원/월 | 2024 | 국가데이터처 임금근로일자리 소득(보수) 결과 · 연령대별 소득 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1EP_2006) |
| events.compare.median_wage_25_29 | 2,841,350 | 원/월 | 2024 | 국가데이터처 임금근로일자리 소득(보수) 결과 · 연령대별 소득 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1EP_2006) |
| events.compare.avg_wage_25_29 | 3,035,060 | 원/월 | 2024 | 국가데이터처 임금근로일자리 소득(보수) 결과 · 연령대별 소득 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1EP_2006) |
| events.compare.wage_dist_25_29 | 10칸 분포 | % | 2024 | 국가데이터처 임금근로일자리 소득(보수) 결과 · 연령대별 소득 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1EP_2006) |
| events.first_job.duration_dist | 6칸 분포 | % | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 첫 취업 소요기간 (15~29세 졸업·중퇴 후 취업 유경험자) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9058S) |
| events.health.cancer_deaths | 90,203 | 명 | 2025 | 국가데이터처 사망원인통계 · 사망원인/성/연령별 사망자수 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| events.economy.growth_volatility | 1.75 | %p | 2025 | 한국은행 경제통계 · 주요지표(연간지표) 국내총생산(실질성장률) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=301&tblId=DT_200Y101) |
| events.economy.growth_avg_20y | 3.06 | % | 2025 | 한국은행 경제통계 · 주요지표(연간지표) 국내총생산(실질성장률) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=301&tblId=DT_200Y101) |
| events.economy.growth_series_20y | 20칸 분포 | %(연도별) | 2025 | 한국은행 경제통계 · 주요지표(연간지표) 국내총생산(실질성장률) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=301&tblId=DT_200Y101) |
| events.economy.negative_growth_years | 3칸 분포 | %(연도별) | 2025 | 한국은행 경제통계 · 주요지표(연간지표) 국내총생산(실질성장률) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=301&tblId=DT_200Y101) |
| events.care.longterm | 1,235,045 | 명 | 2025 | 국민건강보험공단 노인장기요양보험 통계 · 시·도별 등급별 인정신청 구분별 인정 현황 (합계) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=350&tblId=DT_35006_N010) |
| events.care.longterm_grade_dist | 6칸 분포 | % | 2025 | 국민건강보험공단 노인장기요양보험 통계 · 시·도별 등급별 인정신청 구분별 인정 현황 (합계) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=350&tblId=DT_35006_N010) |
| events.wage.minimum_2027 | 10,700 | 원/시간 | 2026 | 고용노동부 고시 제2026-60호 '2027년 적용 최저임금'(2026-08-05 고시) — 최저임금위원회 공지와 고용노동부 고시 페이지 | [열기](https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20260800150) |
| events.rent.increase_cap | 5 | % | 2018 | 상가건물 임대차보호법 시행령 제4조(차임 등 증액청구의 기준) — 한국법제연구원 법령 국·영문 서비스 | [열기](https://elaw.klri.re.kr/kor_service/lawViewMultiContent.do?hseq=69179) |
| events.rent.renewal_years | 10 | 년 | 2025 | 상가건물 임대차보호법 제10조 제2항 (국가법령정보센터) | [열기](https://law.go.kr/LSW/lsLinkCommonInfo.do?ancYnChk=&chrClsCd=010202&lsJoLnkSeq=1013685301) |
| era.unemployment.gfc | 2칸 분포 | 실업률(퍼센트) | 2009 | 국가데이터처 경제활동인구조사 · 연령별 경제활동인구 총괄 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DA7002S) |
| era.unemployment.covid | 2칸 분포 | 실업률(퍼센트) | 2020 | 국가데이터처 경제활동인구조사 · 연령별 경제활동인구 총괄 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DA7002S) |
| era.typhoon.affect_normal | 3.4 | 개/년 | 2020 | 기상청 날씨누리 태풍 통계 | [열기](https://www.weather.go.kr/w/hazard/typhoon/stat.do) |
| hard.recidivism | 21.2 | % | 2025 | 법무부 재복역률(e-나라지표) | [열기](https://www.index.go.kr/unity/potal/main/EachDtlPageDetail.do?idx_cd=2818) |
| family.first_marriage_age.national | 2칸 분포 | 세 | 2025 | 국가데이터처 인구동향조사 · 시도별 평균초혼연령 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B83A05) |
| family.first_marriage_age.husband.sido | 17칸 분포 | 세 | 2025 | 국가데이터처 인구동향조사 · 시도별 평균초혼연령 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B83A05) |
| family.first_marriage_age.wife.sido | 17칸 분포 | 세 | 2025 | 국가데이터처 인구동향조사 · 시도별 평균초혼연령 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B83A05) |
| family.remarriage_age.national | 2칸 분포 | 세 | 2025 | 국가데이터처 인구동향조사 · 평균 재혼연령(시도) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=INH_1B83A10) |
| family.first_marriage_age.husband.dist | 7칸 분포 | % | 2025 | 국가데이터처 인구동향조사 · 초혼부부의 연령별 혼인 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B83A36) |
| family.first_marriage_age.wife.dist | 7칸 분포 | % | 2025 | 국가데이터처 인구동향조사 · 초혼부부의 연령별 혼인 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B83A36) |
| family.marriage.count | 240,326 | 건 | 2025 | 국가데이터처 인구동향조사 · 인구동태건수 및 동태율 추이 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B8000F) |
| family.marriage.rate | 4.7 | 천명당 | 2025 | 국가데이터처 인구동향조사 · 인구동태건수 및 동태율 추이 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B8000F) |
| family.divorce.count | 88,130 | 건 | 2025 | 국가데이터처 인구동향조사 · 인구동태건수 및 동태율 추이 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B8000F) |
| family.divorce.rate | 1.7 | 천명당 | 2025 | 국가데이터처 인구동향조사 · 인구동태건수 및 동태율 추이 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B8000F) |
| family.marriage_type.dist | 3칸 분포 | % | 2025 | 국가데이터처 인구동향조사 · 시도/부부의 혼인종류별 혼인 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B83A11) |
| family.divorce.duration.dist | 5칸 분포 | % | 2025 | 국가데이터처 인구동향조사 · 시도/혼인지속기간(동거기간)별 이혼 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B85006) |
| family.divorce.minor_children.dist | 4칸 분포 | % | 2025 | 국가데이터처 인구동향조사 · 시도/미성년자녀수별 이혼 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B85007) |
| family.single_household.rate.national | 36.6 | %(비율) | 2025 | 국가데이터처 · 1인가구비율(시도/시/군/구) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL21161) |
| family.single_household.rate.sido | 17칸 분포 | %(비율) | 2025 | 국가데이터처 · 1인가구비율(시도/시/군/구) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL21161) |
| family.elderly_alone.rate.national | 10.9 | %(비율) | 2025 | 국가데이터처 · 독거노인가구비율(시도/시/군/구) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL12701) |
| family.elderly_alone.rate.sido | 17칸 분포 | %(비율) | 2025 | 국가데이터처 · 독거노인가구비율(시도/시/군/구) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL12701) |
| family.parental_leave.rate.by_parent | 3칸 분포 | %(사용률) | 2024 | 국가데이터처 · 출생아 부모의 육아휴직 사용률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_CC2024D002) |
| family.parental_leave.rate.by_age.mother | 4칸 분포 | %(사용률) | 2024 | 국가데이터처 · 출생아 부모의 육아휴직 사용률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_CC2024D002) |
| family.parental_leave.rate.by_age.father | 4칸 분포 | %(사용률) | 2024 | 국가데이터처 · 출생아 부모의 육아휴직 사용률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_CC2024D002) |
| family.parental_leave.rate.by_size.mother | 6칸 분포 | %(사용률) | 2024 | 국가데이터처 · 기업체 규모별 출생아 부모의 육아휴직 사용률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_CC2024D003) |
| family.parental_leave.rate.by_size.father | 6칸 분포 | %(사용률) | 2024 | 국가데이터처 · 기업체 규모별 출생아 부모의 육아휴직 사용률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_CC2024D003) |
| future.elderly_share.path | 27칸 분포 | %(비중) | 2026 | 국가데이터처 장래인구추계 · 주요 연령계층별 추계인구 (중위 추계, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BPB003) |
| future.working_age.path | 27칸 분포 | 천명 | 2026 | 국가데이터처 장래인구추계 · 주요 연령계층별 추계인구 (중위 추계, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BPB003) |
| future.school_age.path | 27칸 분포 | 천명 | 2026 | 국가데이터처 장래인구추계 · 주요 연령계층별 추계인구 (중위 추계, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BPB003) |
| future.young_child_share.path | 27칸 분포 | %(비중) | 2026 | 국가데이터처 장래인구추계 · 주요 연령계층별 추계인구 (중위 추계, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BPB003) |
| future.age_structure.2026 | 3칸 분포 | % | 2026 | 국가데이터처 장래인구추계 · 주요 연령계층별 추계인구 (중위 추계, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BPB003) |
| future.age_structure.2030 | 3칸 분포 | % | 2026 | 국가데이터처 장래인구추계 · 주요 연령계층별 추계인구 (중위 추계, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BPB003) |
| future.age_structure.2040 | 3칸 분포 | % | 2026 | 국가데이터처 장래인구추계 · 주요 연령계층별 추계인구 (중위 추계, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BPB003) |
| future.age_structure.2050 | 3칸 분포 | % | 2026 | 국가데이터처 장래인구추계 · 주요 연령계층별 추계인구 (중위 추계, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BPB003) |
| future.tfr.path | 7칸 분포 | 명(합계출산율) | 2026 | 국가데이터처 장래인구추계 · 장래 연령별 출산율 (중위 추계, 전국, TFR) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1BPB101) |
| health.cancer.prevalence_5y.male.by_age | 18칸 분포 | 명/10만 명 | 2023 | 보건복지부·국립암센터 암등록통계 · 24개 암종/성/연령(5세)별 5년 암유병자수, 유병률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=117&tblId=DT_117N_A00124) |
| health.cancer.prevalence_5y.female.by_age | 18칸 분포 | 명/10만 명 | 2023 | 보건복지부·국립암센터 암등록통계 · 24개 암종/성/연령(5세)별 5년 암유병자수, 유병률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=117&tblId=DT_117N_A00124) |
| health.smoking.current_rate.male.by_age | 15칸 분포 | %(흡연율) | 2024 | 국민건강보험공단 건강검진통계 · 연령별 성별 흡연 관련 문항 (일반건강검진 수검자) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=350&tblId=DT_35007_N045) |
| health.smoking.current_rate.female.by_age | 15칸 분포 | %(흡연율) | 2024 | 국민건강보험공단 건강검진통계 · 연령별 성별 흡연 관련 문항 (일반건강검진 수검자) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=350&tblId=DT_35007_N045) |
| health.high_risk_drinking.sido | 17칸 분포 | %(비율) | 2025 | 질병관리청 지역사회건강조사 · 고위험음주율(시도/시/군/구) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL20291E) |
| health.stress_perceived.sido | 17칸 분포 | %(비율) | 2025 | 질병관리청 지역사회건강조사 · 스트레스인지율(시도/시/군/구) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL21041E) |
| health.cancer.survival5y_stage | 3칸 분포 | %(5년 상대생존율) | 2023 | 국립암센터 · 국가암등록통계(병기별 5년 상대생존율, 전체 암) | [열기](https://www.cancer.go.kr/lay1/S1T648C652/contents.do) |
| health.cancer.special_copay | 5 | %(본인부담률) | 2022 | 국민건강보험공단 소식지 · 암 산정특례 | [열기](https://www.nhis.or.kr/static/alim/paper/oldpaper/202211/sub/26.html) |
| work.first_job.industry.dist | 16칸 분포 | % | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 졸업/중퇴 취업자의 산업별 취업분포 (15~29세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9072_11) |
| work.firm_size.workers.dist | 4칸 분포 | % | 2024 | 고용노동부 사업체노동력조사 · 전국 산업별 성별 규모별 사업체수 및 종사자수 (전체 산업, 종사자 총수) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_SAUPM50) |
| work.employment_type.dist | 2칸 분포 | % | 2024 | 고용노동부 사업체노동력조사 · 상용근로자와 임시 및 일용근로자 수 (전체 산업, 전규모) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_SAUPM50) |
| work.temp_share.by_size | 4칸 분포 | %(임시·일용 비중) | 2024 | 고용노동부 사업체노동력조사 · 규모별 상용·임시일용 근로자수 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_SAUPM50) |
| life.qx.male | 101칸 분포 | 확률(0~1) | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| life.lx.male | 101칸 분포 | 명(10만 명 중) | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| life.ex.male | 101칸 분포 | 년 | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| life.expectancy.male | 80.8 | 세 | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| life.remaining_at_65.male | 19.5 | 년 | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| life.qx.female | 101칸 분포 | 확률(0~1) | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| life.lx.female | 101칸 분포 | 명(10만 명 중) | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| life.ex.female | 101칸 분포 | 년 | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| life.expectancy.female | 86.6 | 세 | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| life.remaining_at_65.female | 23.7 | 년 | 2024 | 국가데이터처 완전생명표(1세별) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B42) |
| death.cause.male.age_0 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 0세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_1_9 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 1~9세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_10_19 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 10대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_20_29 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 20대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_30_39 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 30대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_40_49 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 40대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_50_59 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 50대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_60_69 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 60대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_70_79 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 70대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_80_84 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 80~84세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_85_89 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 85~89세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.male.age_90_plus | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (남자 90세 이상) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_0 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 0세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_1_9 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 1~9세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_10_19 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 10대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_20_29 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 20대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_30_39 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 30대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_40_49 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 40대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_50_59 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 50대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_60_69 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 60대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_70_79 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 70대) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_80_84 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 80~84세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_85_89 | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 85~89세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| death.cause.female.age_90_plus | 32칸 분포 | % | 2025 | 국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (여자 90세 이상) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B34E01) |
| money.homeownership.by_age | 12칸 분포 | %(소유율) | 2024 | 국가데이터처 주택소유통계 · 주택소유 여부별 인구 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1LC0017) |
| money.homeownership.count.dist | 3칸 분포 | % | 2024 | 국가데이터처 주택소유통계 · 주택소유 여부별 인구 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1LC0017) |
| money.homeownership.all | 34.6 | %(소유율) | 2024 | 국가데이터처 주택소유통계 · 주택소유 여부별 인구 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1LC0017) |
| money.tenure.dist | 3칸 분포 | % | 2024 | 국토교통부 주거실태조사 · (일반가구)지역별 소득계층별 점유형태 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=116&tblId=DT_MLTM_6908) |
| money.tenure.dist.low | 3칸 분포 | % | 2024 | 국토교통부 주거실태조사 · (일반가구)지역별 소득계층별 점유형태 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=116&tblId=DT_MLTM_6908) |
| money.tenure.dist.mid | 3칸 분포 | % | 2024 | 국토교통부 주거실태조사 · (일반가구)지역별 소득계층별 점유형태 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=116&tblId=DT_MLTM_6908) |
| money.tenure.dist.high | 3칸 분포 | % | 2024 | 국토교통부 주거실태조사 · (일반가구)지역별 소득계층별 점유형태 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=116&tblId=DT_MLTM_6908) |
| money.housing_supply.national | 102.9 | %(보급률) | 2024 | 국토교통부 주택보급률(시도) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL13401E) |
| money.housing_supply.sido | 17칸 분포 | %(보급률) | 2024 | 국토교통부 주택보급률(시도) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL13401E) |
| money.asset.avg.by_age | 5칸 분포 | 만원 | 2025 | 국가데이터처 가계금융복지조사 · 가구특성별 자산·부채 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAD01) |
| money.asset.median.by_age | 5칸 분포 | 만원 | 2025 | 국가데이터처 가계금융복지조사 · 가구특성별 자산·부채 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAD01) |
| money.debt.avg.by_age | 5칸 분포 | 만원 | 2025 | 국가데이터처 가계금융복지조사 · 가구특성별 자산·부채 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAD01) |
| money.debt.holding_rate.by_age | 5칸 분포 | %(보유율) | 2025 | 국가데이터처 가계금융복지조사 · 가구특성별 자산·부채 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAD01) |
| money.asset.avg.all | 56,678 | 만원 | 2025 | 국가데이터처 가계금융복지조사 · 가구특성별 자산·부채 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAD01) |
| money.asset.median.all | 30,270 | 만원 | 2025 | 국가데이터처 가계금융복지조사 · 가구특성별 자산·부채 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAD01) |
| money.debt.avg.all | 9534 | 만원 | 2025 | 국가데이터처 가계금융복지조사 · 가구특성별 자산·부채 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAD01) |
| money.household_income.dist | 6칸 분포 | % | 2025 | 국가데이터처 가계금융복지조사 · 가구특성별 소득구간별 가구분포 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAB03) |
| money.deposit_rate.annual | 11칸 분포 | 연리% | 2025 | 한국은행 예금은행 수신금리(신규취급액 기준) · 정기예금 연 평균 (KOSIS 제공) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=301&tblId=DT_121Y002) |
| money.inflation.annual | 10칸 분포 | %(상승률) | 2025 | 국가데이터처 소비자물가지수(2020=100) 전국 연 평균 — 전년 대비 상승률은 지수에서 계산 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1J22003) |
| money.cpi.2020base | 14칸 분포 | 지수(2020=100) | 2025 | 국가데이터처 소비자물가지수(2020=100) 전국 연 평균 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1J22003) |
| money.jeonse_ratio.sido | 18칸 분포 | %(매매가격 대비 전세가격) | 2026 | 한국부동산원 전국주택가격동향조사 · 유형별 매매가격 대비 전세가격 비율, 아파트 (KOSIS DT_30404_N0006_R1) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=408&tblId=DT_30404_N0006_R1) |
| money.tenure.detail_2019 | 6칸 분포 | %(일반가구) | 2019 | 국토교통부 주거실태조사 · (일반가구)행정구역별 점유형태 (KOSIS DT_MLTM_5402) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=116&tblId=DT_MLTM_5402) |
| money.apt_index.year_end | 5칸 분포 | 지수(전국 아파트 매매가격지수, 표마다 기준 다름) | 2026 | 한국부동산원 전국주택가격동향조사 · 유형별 매매가격지수 (KOSIS DT_40803_N0001 구판 2003.11~2025.03, DT_30404_C012 신판 2021.06~2026.09) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=408&tblId=DT_30404_C012) |
| tax.earned.deduction | 5칸 분포 | %(라벨은 총급여 구간 상한, 만원) | 2025 | 국세청 근로소득금액(근로소득공제) | [열기](https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6435&cntntsId=7871) |
| tax.earned.deduction_cap | 2000 | 만원 | 2025 | 국세청 근로소득금액(근로소득공제 한도) | [열기](https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6435&cntntsId=7871) |
| tax.income.brackets | 8칸 분포 | %(라벨은 과세표준 구간 상한, 만원) | 2025 | 국세청 종합소득세 세율(2023~2025 귀속) | [열기](https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=2227&cntntsId=7667) |
| tax.earned_credit.threshold | 130 | 만원 | 2025 | 국세청 근로소득세액공제(산출세액 130만 원 이하 55%, 초과분 30%) | [열기](https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7875) |
| tax.earned_credit.limit | 3칸 분포 | 만원(라벨은 총급여 상한, 만원) | 2025 | 국세청 근로소득세액공제 한도 | [열기](https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7875) |
| money.consumption.by_household | 5칸 분포 | 만원/월 | 2024 | 국가데이터처 가계동향조사 · 가구원수별 가구당 월평균 가계수지(전국, 1인 이상) 소비지출 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1L9U005) |
| money.return.kospi | 20칸 분포 | %(연간 가격 등락률) | 2025 | 한국거래소 코스피 지수 연간 등락률(KOSIS 제공, 주가구분별 등락률) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=343&tblId=DT_343_2010_S0027) |
| money.gold.avg_price | 12칸 분포 | 원/g(해마다 거래 가중 평균) | 2025 | 한국거래소 금시장 금 거래실적(KOSIS 원표, 거래량과 거래대금 합계) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=343&tblId=DT_343_2010_S0170) |
| money.return.gold | 11칸 분포 | %(평균 가격의 전년 대비) | 2025 | 한국거래소 금시장 금 거래실적(KOSIS 원표, 거래량과 거래대금 합계) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=343&tblId=DT_343_2010_S0170) |
| money.tenure.detail_khfc | 6칸 분포 | %(표본 5,000) | 2024 | 한국주택금융공사 주택금융 및 보금자리론 수요실태조사 · 점유형태 (KOSIS DT_KHFC_026) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=321&tblId=DT_KHFC_026) |
| money.cpi.yearly | 30칸 분포 | %(전년 대비 상승률) | 2025 | 국가데이터처 소비자물가지수 · 총지수 전년 대비 등락률(지수종류 0, 항목 T) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1J22041) |
| money.house_price.change | 343칸 분포 | %(전년 대비 변동률) | 2025 | 한국부동산원 주택가격동향 · 주택매매가격변동률(시도/시/군/구), KOSIS 제공 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL1701) |
| money.consumption.by_networth_quintile | 5칸 분포 | 만원/년 | 2025 | 국가데이터처 가계금융복지조사 · 순자산 5분위별 소비지출(비목 00) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAB07) |
| money.consumption.by_head_age | 3칸 분포 | 만원/월 | 2025 | 국가데이터처 가계동향조사 · 가구주 연령별 월평균 소비지출(항목 T110, 가계수지 F) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1L9U108) |
| money.housing_pension.per_100m | 5칸 분포 | 만원/월(주택가격 1억원당, 종신지급 정액형) | 2026 | 한국주택금융공사 주택연금 월지급금 예시(부부 중 연소자 나이 기준, 일반주택) | [열기](https://www.hf.go.kr/ko/sub03/sub03_01_01_02.do) |
| money.lotto.odds.first | 8,145,060 | 분의 1(로또 6/45 1등 확률) | 2026 | 동행복권 로또 6/45 소개 페이지 | [열기](https://www.dhlottery.co.kr/lt645/intro) |
| online.firms.count | 324,637 | 개 | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| online.sales.avg_annual | 211,258,000 | 원/년 | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| online.sales.net_income_avg | 21,604,000 | 원/년 | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| online.sales.net_margin | 10.2 | % | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| online.debt.avg | 37,972,000 | 원 | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A043) |
| online.first_sale.dist | 5칸 분포 | % | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A034) |
| online.first_sale.avg_months | 2.4 | 개월 | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A034) |
| online.breakeven.dist | 6칸 분포 | % | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A050) |
| online.breakeven.avg_months | 21.8 | 개월 | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A050) |
| online.main_trade.dist | 5칸 분포 | % | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A056) |
| online.closure.reasons | 11칸 분포 | %(중복응답) | 2024 | 중소벤처기업부 1인창조기업실태조사 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A018) |
| online.sellers.closures | 152,688 | 명 | 2025 | 국세청 100대 생활밀접업종 폐업 사업자 현황 (통신판매업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=DT_133001_9832) |
| online.market.size | 274,944,156,000,000 | 원/년 | 2025 | 국가데이터처 온라인쇼핑동향조사 · 온라인쇼핑몰 판매매체별/상품군별 거래액 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1KE10071) |
| online.market.mobile_share | 77.5 | % | 2025 | 국가데이터처 온라인쇼핑동향조사 · 온라인쇼핑몰 판매매체별/상품군별 거래액 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1KE10071) |
| region.pop.total | 51,117,378 | 명 | 2025 | 행정안전부 주민등록인구통계 · 행정구역(시군구)별, 성별 인구수 (총인구수) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B040A3) |
| region.births.total | 254,341 | 명 | 2025 | 국가데이터처 인구동향조사 · 시군구/출생아수, 합계출산율 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A23) |
| region.tfr.national | 0.799 | 명(가임여자 1명당) | 2025 | 국가데이터처 인구동향조사 · 시군구/출생아수, 합계출산율 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A23) |
| region.units.count | 252 | 곳 | 2025 | 국가데이터처 인구동향조사 · 시군구/출생아수, 합계출산율 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A23) |
| region.births.sigungu | 252칸 분포 | 명 | 2025 | 국가데이터처 인구동향조사 · 시군구/출생아수, 합계출산율 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A23) |
| region.pop.sigungu | 252칸 분포 | 명 | 2025 | 행정안전부 주민등록인구통계 · 행정구역(시군구)별, 성별 인구수 (총인구수) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B040A3) |
| region.tfr.sigungu | 252칸 분포 | 명(가임여자 1명당) | 2025 | 국가데이터처 인구동향조사 · 시군구/출생아수, 합계출산율 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A23) |
| region.life_expectancy.male.sido | 17칸 분포 | 세 | 2023 | 국가데이터처 기대여명(시도) · 출생 시 기대수명(남자) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL0301E) |
| region.life_expectancy.female.sido | 17칸 분포 | 세 | 2023 | 국가데이터처 기대여명(시도) · 출생 시 기대수명(여자) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL0301E) |
| region.household_income.sido | 17칸 분포 | 만원 | 2025 | 국가데이터처 가계금융복지조사 · 가구소득(지역별) 전가구 평균 경상소득(시도) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=INH_1HD_AAA01_01) |
| region.household_income.national | 7427 | 만원 | 2025 | 국가데이터처 가계금융복지조사 · 가구소득(지역별) 전가구 평균 경상소득(시도) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=INH_1HD_AAA01_01) |
| region.apt_price.sido | 17칸 분포 | 만원/㎡ | 2026 | 한국부동산원 아파트 매매 실거래 평균가격(시도) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=408&tblId=DT_KAB_11672_S15) |
| region.apt_price.national | 643 | 만원/㎡ | 2026 | 한국부동산원 아파트 매매 실거래 평균가격(시도) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=408&tblId=DT_KAB_11672_S15) |
| region.sex_ratio.sido | 17칸 분포 | 남아/여아 100명 | 2025 | 국가데이터처 인구동향조사 · 시도/출산순위별 출생성비(총출생성비) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A19) |
| region.sex_ratio.national | 105.8 | 남아/여아 100명 | 2025 | 국가데이터처 인구동향조사 · 시도/출산순위별 출생성비(총출생성비) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1B81A19) |
| school.tutoring.participation | 3칸 분포 | %(참여율) | 2025 | 국가데이터처 사교육비조사 · 학교급별 사교육 참여율 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1PE301) |
| school.tutoring.participation.avg | 75.7 | % | 2025 | 국가데이터처 사교육비조사 · 학교급별 사교육 참여율 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1PE301) |
| school.tutoring.monthly_cost | 3칸 분포 | 만원 | 2025 | 국가데이터처 사교육비조사 · 학교급별 학생 1인당 월평균 사교육비 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1PE201) |
| school.tutoring.monthly_cost.avg | 45.8 | 만원 | 2025 | 국가데이터처 사교육비조사 · 학교급별 학생 1인당 월평균 사교육비 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1PE201) |
| school.household_income.dist | 8칸 분포 | % | 2025 | 국가데이터처 사교육비조사 · 가구의 월평균 소득별 학생 1인당 월평균 사교육비 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1PE209) |
| school.tutoring.monthly_cost.by_income | 8칸 분포 | 만원 | 2025 | 국가데이터처 사교육비조사 · 가구의 월평균 소득별 학생 1인당 월평균 사교육비 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1PE209) |
| school.tutoring.monthly_cost.by_area | 4칸 분포 | 만원 | 2025 | 국가데이터처 사교육비조사 · 지역별 학생 1인당 월평균 사교육비 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1PE202) |
| military.active_enlistees | 86,889 | 명 | 2025 | 병무청 병무통계 · 현역병 입영현황 - 신체등급별 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=144&tblId=TX_14401_A058) |
| military.enlistee_grade.dist | 4칸 분포 | % | 2025 | 병무청 병무통계 · 현역병 입영현황 - 신체등급별 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=144&tblId=TX_14401_A058) |
| military.service_months | 3칸 분포 | 개월 | 2026 | 병무청 병역이행안내 · 현역병 복무기간 (mma.go.kr 공식 안내 페이지를 2026-10-30에 직접 확인) | [열기](https://www.mma.go.kr/contents.do?mc=usr0000041) |
| military.service_months.social_service | 21 | 개월 | 2026 | 병무청 병역이행안내 · 사회복무요원 복무기간 (mma.go.kr, 2026-10-30 확인) | [열기](https://www.mma.go.kr/contents.do?mc=usr0000041) |
| start.founder.age_dist | 6칸 분포 | % | 2025 | 중소벤처기업부 창업기업동향 · 업종별·연령별 창업기업수 (전체 업종) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_142N_F202A) |
| start.founder.age_dist.food | 6칸 분포 | % | 2025 | 중소벤처기업부 창업기업동향 · 업종별·연령별 창업기업수 (숙박 및 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_142N_F202A) |
| start.founder.age_dist.retail | 6칸 분포 | % | 2025 | 중소벤처기업부 창업기업동향 · 업종별·연령별 창업기업수 (도매 및 소매업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_142N_F202A) |
| start.founder.age_dist.ict | 6칸 분포 | % | 2025 | 중소벤처기업부 창업기업동향 · 업종별·연령별 창업기업수 (정보통신업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_142N_F202A) |
| market.startups.count | 1,135,561 | 개 | 2025 | 중소벤처기업부 창업기업동향 · 업종별·연령별 창업기업수 (합계) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_142N_F202A) |
| start.founder.first_age_dist | 4칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 대표자 최초 창업 연령 (소상공인) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_D24018) |
| start.founder.first_age_avg | 47.21 | 세 | 2024 | 중소벤처기업부 소상공인실태조사 · 대표자 최초 창업 연령 (소상공인) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_D24018) |
| start.youth.assets_20s | 154,996,831 | 원 | 2025 | 국가데이터처 가계금융복지조사 · 가구주연령계층별 자산, 부채, 소득 현황 (가구주 29세 이하) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA06) |
| start.youth.assets_20s_median | 72,600,000 | 원 | 2025 | 국가데이터처 가계금융복지조사 · 가구주연령계층별 자산, 부채, 소득 현황 (가구주 29세 이하) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA06) |
| start.youth.financial_assets_20s | 88,431,091 | 원 | 2025 | 국가데이터처 가계금융복지조사 · 가구주연령계층별 자산, 부채, 소득 현황 (가구주 29세 이하) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA06) |
| start.youth.savings_20s_median | 19,300,000 | 원 | 2025 | 국가데이터처 가계금융복지조사 · 가구주연령계층별 자산, 부채, 소득 현황 (가구주 29세 이하) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA06) |
| start.youth.debt_20s | 47,033,064 | 원 | 2025 | 국가데이터처 가계금융복지조사 · 가구주연령계층별 자산, 부채, 소득 현황 (가구주 29세 이하) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA06) |
| start.youth.household_income_20s | 45,086,143 | 원 | 2025 | 국가데이터처 가계금융복지조사 · 가구주연령계층별 자산, 부채, 소득 현황 (가구주 29세 이하) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA06) |
| start.youth.income_20s | 3,469,000 | 원/월 | 2025 | 고용노동부 임금 및 근로조건 · 규모,학력,연령계층,성별 (25~29세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAY0004) |
| start.youth.income_20s_small_firm | 2,754,000 | 원/월 | 2025 | 고용노동부 임금 및 근로조건 · 규모,학력,연령계층,성별 (25~29세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAY0004) |
| start.youth.income_20s_by_edu | 3칸 분포 | 원/월 | 2025 | 고용노동부 임금 및 근로조건 · 규모,학력,연령계층,성별 (25~29세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAY0004) |
| start.youth.workers_20s | 1,341,403 | 명 | 2025 | 고용노동부 임금 및 근로조건 · 규모,학력,연령계층,성별 (25~29세) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAY0004) |
| start.youth.first_job_wage_dist | 6칸 분포 | % | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 첫 일자리 월평균임금 (15~29세 졸업·중퇴 후 취업 경험자) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9080S) |
| start.status.dist | 3칸 분포 | % | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 연령별 경제활동상태 (25~29세, 졸업·중퇴) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9046S) |
| start.household.networth_dist | 5칸 분포 | 원 | 2025 | 국가데이터처 가계금융복지조사 · 순자산5분위별 자산, 부채, 소득 현황 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA12) |
| start.motive.dist | 4칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 창업동기별 기업체수 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0112) |
| start.status.before_founding | 4칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 창업직전 종사상지위별 기업체수 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0110) |
| start.motive.dist.retail | 4칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 창업동기별 기업체수 (소매업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0112) |
| start.status.before_founding.retail | 4칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 창업직전 종사상지위별 기업체수 (소매업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0110) |
| start.motive.dist.all | 4칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 창업동기별 기업체수 (전산업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0112) |
| start.status.before_founding.all | 4칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 창업직전 종사상지위별 기업체수 (전산업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0110) |
| start.prep.months_dist | 5칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 창업준비 기간별 기업체수 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0113) |
| start.prep.months_avg | 12.4 | 개월 | 2024 | 중소벤처기업부 소상공인실태조사 · 창업준비 기간별 기업체수 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0113) |
| start.funds.dist | 8칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 창업 당시 자금 조달경로 (전체 업종) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A035) |
| start.funds.total_avg | 63,750,000 | 원 | 2024 | 중소벤처기업부 소상공인실태조사 · 창업 당시 자금 조달경로 (전체 업종) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A035) |
| start.funds.dist.online | 8칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 창업 당시 자금 조달경로 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A035) |
| start.funds.total_avg.online | 32,255,000 | 원 | 2024 | 중소벤처기업부 소상공인실태조사 · 창업 당시 자금 조달경로 (전자상거래업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_2024_A035) |
| start.region.dist | 17칸 분포 | % | 2025 | 중소벤처기업부 창업기업동향 · 창업기업수(시도) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1YL20551E_1) |
| store.cafe.monthly_revenue | 14,695,231 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (커피 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.cafe.operating_profit_rate | 8.3 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (커피 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.cafe.labor_ratio | 15.9 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (커피 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.cafe.rent_monthly | 846,957 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (커피 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.cafe.employees_per_shop | 2.74 | 명 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (커피 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.cafe.shop_count | 107,055 | 개 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (커피 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.chicken.monthly_revenue | 20,850,532 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.chicken.operating_profit_rate | 8.4 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.chicken.labor_ratio | 7.5 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.chicken.rent_monthly | 714,739 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.chicken.employees_per_shop | 2.01 | 명 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.chicken.shop_count | 39,853 | 개 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.restaurant.monthly_revenue | 21,010,461 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.restaurant.operating_profit_rate | 8.2 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.cost.labor_ratio | 14.4 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.rent.monthly_avg | 1,041,653 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.cafe.delivery_adoption | 28.9 | % | 2024 | 국가데이터처 서비스업조사 · [소매업, 음식주점업] 산업별 배달(택배) 판매 여부 현황 (커피 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9031) |
| store.chicken.delivery_adoption | 83 | % | 2024 | 국가데이터처 서비스업조사 · [소매업, 음식주점업] 산업별 배달(택배) 판매 여부 현황 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9031) |
| store.restaurant.delivery_adoption | 32.3 | % | 2024 | 국가데이터처 서비스업조사 · [소매업, 음식주점업] 산업별 배달(택배) 판매 여부 현황 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9031) |
| store.sbiz.restaurant.revenue_annual | 156,000,000 | 원/년 | 2023 | 중소벤처기업부 소상공인실태조사 · 시도/산업중분류별 주요지표 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0100) |
| store.sbiz.restaurant.cost_annual | 124,000,000 | 원/년 | 2023 | 중소벤처기업부 소상공인실태조사 · 시도/산업중분류별 주요지표 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0100) |
| store.sbiz.restaurant.profit_annual | 33,000,000 | 원/년 | 2023 | 중소벤처기업부 소상공인실태조사 · 시도/산업중분류별 주요지표 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0100) |
| store.sbiz.restaurant.startup_cost | 101,000,000 | 원 | 2024 | 중소벤처기업부 소상공인실태조사 · 시도/산업중분류별/창업비용 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0126) |
| store.sbiz.restaurant.startup_cost_dist | 3칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 시도/산업중분류별/창업비용 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0126) |
| store.sbiz.restaurant.own_funds | 74,000,000 | 원 | 2024 | 중소벤처기업부 소상공인실태조사 · 시도/산업중분류별/창업비용 (음식점 및 주점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0126) |
| store.chicken.operating_profit_rate_survey | 9.2 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_029) |
| store.chicken.food_labor_ratio | 70.8 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_029) |
| store.startup_cost.chicken | 58,299,000 | 원 | 2025 | 농림축산식품부 외식업체경영실태조사 · 개업 시 투자 비용 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_072) |
| store.delivery.app_use.chicken | 74.5 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.delivery.agency_use.chicken | 69.8 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.delivery.app_cost.chicken | 555,376 | 원 | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.delivery.agency_cost.chicken | 860,806 | 원 | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.cafe.operating_profit_rate_survey | 9.1 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (비알코올 음료점업(카페 포함)) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_029) |
| store.cafe.food_labor_ratio | 70.7 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (비알코올 음료점업(카페 포함)) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_029) |
| store.startup_cost.cafe | 79,157,000 | 원 | 2025 | 농림축산식품부 외식업체경영실태조사 · 개업 시 투자 비용 (비알코올 음료점업(카페 포함)) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_072) |
| store.delivery.app_use.cafe | 31.2 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (비알코올 음료점업(카페 포함)) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.delivery.agency_use.cafe | 31.2 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (비알코올 음료점업(카페 포함)) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.delivery.app_cost.cafe | 214,963 | 원 | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (비알코올 음료점업(카페 포함)) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.delivery.agency_cost.cafe | 957,302 | 원 | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (비알코올 음료점업(카페 포함)) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.restaurant.operating_profit_rate_survey | 8.7 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (외식업 전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_029) |
| store.restaurant.food_labor_ratio | 71.6 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (외식업 전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_029) |
| store.delivery.app_use.restaurant | 30 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (외식업 전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.delivery.agency_use.restaurant | 29.4 | % | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (외식업 전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.delivery.app_cost.restaurant | 358,404 | 원 | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (외식업 전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.delivery.agency_cost.restaurant | 882,387 | 원 | 2025 | 농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (외식업 전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_016) |
| store.rent.per_sqm | 20,646 | 원/㎡ | 2026 | 한국부동산원 상업용부동산 임대동향조사 · 상권별 소규모 상가 임대료 (전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=408&tblId=DT_40801_N4203_06) |
| store.loan.interest_rate | 4.63 | % | 2026 | 한국은행 예금은행 대출금리(신규취급액 기준) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=301&tblId=DT_121Y006) |
| store.loan.interest_rate_credit | 6.49 | % | 2026 | 한국은행 예금은행 대출금리(신규취급액 기준) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=301&tblId=DT_121Y006) |
| store.loan.interest_rate_bank_credit_sme | 5.24 | % | 2025 | 중소기업은행 중소기업금융실태조사 · 은행 신규대출 평균 금리(신용대출) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=303&tblId=DT_303003_722) |
| store.loan.interest_rate_policy_fund | 3.11 | % | 2025 | 중소기업은행 중소기업금융실태조사 · 정책자금 평균 대출금리 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=303&tblId=DT_303003_739) |
| store.loan.avg_balance | 124,794,027 | 원 | 2025 | 국가데이터처 가계금융복지조사 · 가구주 종사상지위별 자산, 부채, 소득 현황 (자영업자) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA09) |
| store.loan.median_balance | 80,000,000 | 원 | 2025 | 국가데이터처 가계금융복지조사 · 가구주 종사상지위별 자산, 부채, 소득 현황 (자영업자) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1HDAAA09) |
| store.smallbiz.sales_per_firm | 7칸 분포 | 백만 원(기업체당 연 매출) | 2023 | 중소벤처기업부 소상공인실태조사 · 시도/산업중분류별 주요지표 (KOSIS DT_3ME0100, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0100) |
| store.smallbiz.profit_per_firm | 7칸 분포 | 백만 원(기업체당 연 영업이익) | 2023 | 중소벤처기업부 소상공인실태조사 · 시도/산업중분류별 주요지표 (KOSIS DT_3ME0100, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0100) |
| store.smallbiz.startup_cost | 7칸 분포 | 백만 원(기업체당 창업비용) | 2024 | 중소벤처기업부 소상공인실태조사 · 시도/산업중분류별/창업비용 (KOSIS DT_3ME0126, 전국) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_3ME0126) |
| store.bunsik.monthly_revenue | 15,092,095 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (김밥 및 기타 간이 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.bunsik.operating_profit_rate | 7.4 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (김밥 및 기타 간이 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.bunsik.labor_ratio | 10.1 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (김밥 및 기타 간이 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.bunsik.rent_monthly | 924,231 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (김밥 및 기타 간이 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.bunsik.employees_per_shop | 2.14 | 명 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (김밥 및 기타 간이 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.bunsik.shop_count | 46,488 | 개 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (김밥 및 기타 간이 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.academy.monthly_revenue | 13,592,307 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (일반 교과 학원) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.academy.operating_profit_rate | 18.6 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (일반 교과 학원) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.academy.labor_ratio | 20 | % | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (일반 교과 학원) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.academy.rent_monthly | 1,050,361 | 원/월 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (일반 교과 학원) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.academy.employees_per_shop | 2.51 | 명 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (일반 교과 학원) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.academy.shop_count | 105,586 | 개 | 2024 | 국가데이터처 서비스업조사 · 시도/산업별 총괄 (일반 교과 학원) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9001) |
| store.bunsik.delivery_adoption | 46 | % | 2024 | 국가데이터처 서비스업조사 · [소매업, 음식주점업] 산업별 배달(택배) 판매 여부 현황 (김밥 및 기타 간이 음식점업 56191) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_3KB9031) |
| store.startup_cost.bunsik | 48,008,000 | 원 | 2025 | 농림축산식품부 외식업체경영실태조사 · 개업 시 투자 비용 (김밥 및 기타 간이 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_072) |
| survival.livingbiz.3y.avg | 53.8 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (100대 생활업종 3년 생존율 평균) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.salon.3y | 73.4 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (미용실 3년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.pension.3y | 73.1 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (펜션·게스트하우스 3년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.chicken.3y | 45.4 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (치킨전문점 3년 생존율(보도자료 본문의 3년 생존율 순위: 제과점 58.5, 커피음료점 53.2, 피자·햄버거 51.0, 치킨전문점 45.4). 표에는 따로 행이 없고 본문 순위에만 나온다) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.firm.1y | 63.9 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (전체 산업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.firm.5y | 36.5 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (전체 산업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.firm.2y | 53.5 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (전체 산업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.firm.3y | 46.5 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (전체 산업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.firm.4y | 40.2 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (전체 산업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.food_lodging.1y | 67.2 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (숙박 및 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.food_lodging.2y | 50.5 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (숙박 및 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.food_lodging.3y | 39.6 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (숙박 및 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.food_lodging.4y | 32.3 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (숙박 및 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.food_lodging.5y | 27.8 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (숙박 및 음식점업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.retail.1y | 54.1 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (도매 및 소매업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.retail.3y | 37.3 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (도매 및 소매업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.retail.5y | 32.2 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (도매 및 소매업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.ict.1y | 64 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (정보통신업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.ict.3y | 45 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (정보통신업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.ict.5y | 39.4 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율 (정보통신업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1103) |
| survival.food_lodging.individual_3y | 39.4 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 조직형태별 신생기업 생존율 (숙박 및 음식점업, 개인) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1105) |
| survival.food_lodging.individual_5y | 27.6 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 조직형태별 신생기업 생존율 (숙박 및 음식점업, 개인) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1105) |
| survival.food_lodging.solo_3y | 37.2 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 종사자규모별 신생기업 생존율 (숙박 및 음식점업, 1인) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1101) |
| survival.food_lodging.solo_5y | 26.2 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 종사자규모별 신생기업 생존율 (숙박 및 음식점업, 1인) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1101) |
| survival.food_lodging.multi_3y | 51.3 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 종사자규모별 신생기업 생존율 (숙박 및 음식점업, 2인 이상) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1101) |
| survival.food_lodging.multi_5y | 36.1 | % | 2024 | 국가데이터처 기업생멸행정통계 · 산업별 종사자규모별 신생기업 생존율 (숙박 및 음식점업, 2인 이상) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_2BD1101) |
| survival.cafe.openings | 17,477 | 명 | 2025 | 국세청 100대 생활밀접업종 신규 사업자 현황 (커피음료점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=DT_133001N_9825) |
| survival.cafe.closures | 18,579 | 명 | 2025 | 국세청 100대 생활밀접업종 폐업 사업자 현황 (커피음료점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=DT_133001_9832) |
| survival.online_seller.openings | 202,480 | 명 | 2025 | 국세청 100대 생활밀접업종 신규 사업자 현황 (통신판매업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=DT_133001N_9825) |
| survival.online_seller.closures | 152,688 | 명 | 2025 | 국세청 100대 생활밀접업종 폐업 사업자 현황 (통신판매업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=DT_133001_9832) |
| survival.hansik.openings | 64,149 | 명 | 2025 | 국세청 100대 생활밀접업종 신규 사업자 현황 (한식음식점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=DT_133001N_9825) |
| survival.hansik.closures | 68,363 | 명 | 2025 | 국세청 100대 생활밀접업종 폐업 사업자 현황 (한식음식점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=DT_133001_9832) |
| survival.openings.annual | 513,669 | 명 | 2025 | 국세청 100대 생활밀접업종 신규 사업자 현황 (100대 생활밀접업종 전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=DT_133001N_9825) |
| survival.closures.annual | 456,106 | 명 | 2025 | 국세청 100대 생활밀접업종 폐업 사업자 현황 (100대 생활밀접업종 전체) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=DT_133001_9832) |
| survival.closure.reasons | 8칸 분포 | % | 2025 | 국세청 폐업자 현황 Ⅳ(폐업사유, 지역, 업태) (음식업) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=133&tblId=TX_13301_A169) |
| survival.closure.plan_reasons | 8칸 분포 | % | 2024 | 중소벤처기업부 소상공인실태조사 · 폐업 계획 이유 (소상공인) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=142&tblId=DT_D24069) |
| survival.chicken.lifespan | 9.6 | 년 | 2025 | 농림축산식품부 외식업체경영실태조사 · 종사기간 및 운영기간 (치킨 전문점) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_002) |
| survival.cafe.operating_years | 5.8 | 년 | 2025 | 농림축산식품부 외식업체경영실태조사 · 종사기간 및 운영기간 (비알코올 음료점업(카페 포함)) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=114&tblId=DT_114054_002) |
| survival.cafe.3y | 53.2 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (커피음료점 3년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.online_seller.3y | 45.7 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (통신판매업 3년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.livingbiz.5y.avg | 39.6 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (100대 생활업종 5년 생존율 평균) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.cafe.1y | 83.5 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (커피음료점 1년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.cafe.5y | 34.6 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (커피음료점 5년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.online_seller.1y | 69.8 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (통신판매업 1년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.online_seller.5y | 33.6 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (통신판매업 5년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.hansik.3y | 50.1 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (한식음식점 3년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.hansik.5y | 34 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (한식음식점 5년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.cafe.2y | 65 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (커피음료점 2년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.cafe.4y | 43.5 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (커피음료점 4년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.online_seller.2y | 55.3 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (통신판매업 2년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.online_seller.4y | 41.1 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (통신판매업 4년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.hansik.1y | 80.3 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (한식음식점 1년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.hansik.2y | 61.1 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (한식음식점 2년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.hansik.4y | 41.4 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (한식음식점 4년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.convenience.1y | 90.3 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (편의점 1년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.convenience.3y | 69.1 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (편의점 3년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.convenience.5y | 48.9 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (편의점 5년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.fastfood.3y | 46.8 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (패스트푸드점 3년 생존율(치킨·피자·햄버거 등을 묶은 분류)) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| survival.snackbar.3y | 46.6 | % | 2023 | 국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF (분식점 3년 생존율) | [열기](https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284) |
| work.first_job.wage.dist | 6칸 분포 | % | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 성별 첫 일자리 월평균임금 (15~29세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9080S) |
| work.first_job.wait.dist | 6칸 분포 | % | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 성별/첫 취업 소요기간 및 평균소요기간 (15~29세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9058S) |
| work.first_job.leave_reason.dist | 7칸 분포 | % | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 성별 첫일자리를 그만둔 사유 (15~29세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9063S) |
| work.first_job.tenure_months | 18.8 | 개월 | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 첫직장 근속기간 (15~29세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9059S) |
| work.first_job.tenure_months.left | 14.3 | 개월 | 2026 | 국가데이터처 청년층 경제활동인구 부가조사 · 첫직장 근속기간 (15~29세, 첫 일자리를 그만둔 경우, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE9059S) |
| work.longest_job.leave_age.dist | 7칸 분포 | % | 2026 | 국가데이터처 고령층 경제활동인구 부가조사 · 성별 가장 오래 근무한 일자리를 그만둔 연령 (55~79세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE8036S) |
| work.longest_job.leave_age.avg | 53 | 세 | 2026 | 국가데이터처 고령층 경제활동인구 부가조사 · 가장 오래 근무한 일자리를 그만둔 평균 연령 (55~79세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE8036S) |
| work.longest_job.leave_reason.dist | 7칸 분포 | % | 2026 | 국가데이터처 고령층 경제활동인구 부가조사 · 성별 가장 오래 근무한 일자리를 그만둔 이유 (55~79세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE8037S) |
| work.job_move.rate.by_age | 5칸 분포 | %(이동률) | 2024 | 국가데이터처 일자리이동통계 · 연령별·기업규모별 일자리 이동 (1년 내 이동자 ÷ 근로자 총계) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1JTJ_A011) |
| work.job_move.rate.by_size | 2칸 분포 | %(이동률) | 2024 | 국가데이터처 일자리이동통계 · 연령별·기업규모별 일자리 이동 (1년 내 이동자 ÷ 근로자 총계) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1JTJ_A011) |
| work.unemployment.by_age | 8칸 분포 | %(실업률) | 2025 | 국가데이터처 경제활동인구조사 · 성/연령별 실업률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DA7102S) |
| work.employment.by_sex_age | 14칸 분포 | %(연령대 인구 대비 고용률) | 2025 | 국가데이터처 경제활동인구조사 · 성/연령별 경제활동인구(연간, 고용률) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DA7012S) |
| work.unemployment.all | 2.8 | % | 2025 | 국가데이터처 경제활동인구조사 · 성/연령별 실업률 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DA7102S) |
| work.wage.median.by_age | 12칸 분포 | 만원/월 | 2024 | 국가데이터처 임금근로일자리 소득(보수) 결과 · 연령대별 소득 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1EP_2006) |
| work.wage.avg.by_age | 12칸 분포 | 만원/월 | 2024 | 국가데이터처 임금근로일자리 소득(보수) 결과 · 연령대별 소득 | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1EP_2006) |
| work.wage.formal.by_age | 10칸 분포 | 만원/월 | 2025 | 고용노동부 고용형태별근로실태조사 연령별 월임금총액 (5인 이상 사업체, 상용·임시일용, 2025년 6월 기준, KOSIS DT_118N_PAY0004) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAY0004) |
| work.wage.by_tenure | 5칸 분포 | 만원/월 | 2025 | 고용노동부 고용형태별근로실태조사 근속연수별 월임금총액 (5인 이상 사업체, 2025년 6월 기준, KOSIS DT_118N_PAYN49) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAYN49) |
| work.wage.total.55_59_60plus | 2칸 분포 | 천원/월 | 2025 | 고용노동부 고용형태별근로실태조사 · 연령별 월임금총액(5인 이상, 전 규모, 항목 16118DD_10) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_PAY0004) |
| work.occupation.count | 72칸 분포 | 천명 | 2026 | 국가데이터처 지역별고용조사 · 전국 직업/성별 취업자(소분류, 2026년 상반기) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1ES3B32J) |
| work.wage.by_occupation_major | 10칸 분포 | 천원/월 | 2025 | 고용노동부 고용형태별근로실태조사 · 직종별 임금 및 근로시간(표준직업분류 7차, 전체 근로자 월임금총액) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=118&tblId=DT_118N_LCE306) |
| work.senior.want_work | 69.2 | % | 2026 | 국가데이터처 고령층 경제활동인구 부가조사 · 취업상태별 장래 근로 희망의사(55~79세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE8045S) |
| work.senior.employment_rate | 2칸 분포 | %(연령대 인구 대비 고용률) | 2026 | 국가데이터처 고령층 경제활동인구 부가조사 · 연령별 경제활동상태(2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE8031S) |
| work.senior.job_dist.65_79 | 6칸 분포 | 천명 | 2026 | 국가데이터처 고령층 경제활동인구 부가조사 · 연령/직업별 취업분포(8차, 65~79세, 2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE8063_8) |
| work.senior.job_unrelated | 28.9 | % | 2026 | 국가데이터처 고령층 경제활동인구 부가조사 · 성별 최근 일자리와 생애 주된 일자리와의 관련성(2026년 5월 조사) | [열기](https://kosis.kr/statHtml/statHtml.do?orgId=101&tblId=DT_1DE8043S) |

