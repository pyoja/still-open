// 출처 페이지용 표 생성. 실행: node scripts/m1/sources-table.mjs  → docs/DATA-SOURCES.md
import fs from "node:fs";

const all = fs
  .readdirSync("data")
  .filter((f) => f.endsWith(".json"))
  .flatMap((f) => JSON.parse(fs.readFileSync(`data/${f}`, "utf8")).map((d) => ({ file: f.replace(".json", ""), ...d })));

const fmt = (d) => {
  if (d.values) return `${d.values.length}칸 분포`;
  const v = d.value;
  return Number.isInteger(v) && Math.abs(v) >= 10000 ? v.toLocaleString("ko-KR") : String(v);
};
const esc = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
const gradeName = { A: "A 원표·원문", B: "B 보도자료·공식 안내", C: "C 기사·정리 글", D: "D 대체값(추정)" };
const count = (g) => all.filter((d) => d.grade === g).length;

let md = `# 통계 출처 표 (자동 생성)\n\n`;
md += `> \`node scripts/m1/sources-table.mjs\`로 만든다. 직접 고치지 않는다. 숫자의 원본은 \`data/*.json\`.\n`;
md += `> 총 ${all.length}개: ${["A", "B", "C", "D"].map((g) => `${gradeName[g]} ${count(g)}개`).join(" · ")}.\n`;
md += `> 같은 이름의 지표라도 **조사마다 정의가 달라 값이 다를 수 있다**(예: 3년 생존율은 국세청 사업자 기준과 통계청 신생기업 기준이 다르다). 각 행의 설명(note)은 \`data/*.json\`에 있다.\n\n`;

for (const g of ["D", "C", "B", "A"]) {
  const rows = all.filter((d) => d.grade === g);
  md += `## ${gradeName[g]} (${rows.length}개)\n\n`;
  md += `| id | 값 | 단위 | 기준 연도 | 출처 | 링크 |\n|---|---|---|---|---|---|\n`;
  for (const d of rows) md += `| ${esc(d.id)} | ${esc(fmt(d))} | ${esc(d.unit)} | ${d.year} | ${esc(d.source)} | [열기](${d.url}) |\n`;
  md += `\n`;
}
fs.writeFileSync("docs/DATA-SOURCES.md", md, "utf8");
console.log("docs/DATA-SOURCES.md", all.length, "행");
