// 배포 주소. Vercel이 운영 주소를 넣어 주므로 프로젝트 이름을 바꿔도 따라간다.
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://borninkorea.vercel.app";
