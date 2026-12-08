import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // data/load.ts가 실행 중에 data/*.json을 폴더째 읽는다(첫 화면, /sources). 검색 로봇 요청은
  // 미리 만든 화면 대신 서버에서 새로 그리는데, 이 파일들이 함수 묶음에 없으면 500이 났다.
  outputFileTracingIncludes: { "/**": ["./data/*.json"] },
  // 미리보기 로봇에게는 og 태그를 <head>에 바로 넣어 준다. Next 기본 목록에 카카오톡(kakaotalk-scrap)과
  // 다음(Daumoa)이 없어 결과 공유 링크(/r/<코드>)의 미리보기가 비었다. 설정하면 기본 목록을 덮어쓰므로 기본값도 함께 적는다.
  htmlLimitedBots:
    /[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|kakaotalk-scrap|Daumoa|TelegramBot/i,
  // 기본 보안 헤더. CSP는 Pretendard(jsdelivr)와 방문 측정 스크립트를 막을 수 있어 넣지 않았다.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
