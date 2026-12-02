import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// 검색 엔진(구글 서치 콘솔, 네이버 서치어드바이저)에 알려 줄 주소 목록
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/life", "/sources"].map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "weekly" }));
}
