// G1 보강 R17: 일자리 업종·규모·고용형태 — 첫 일자리 통지서용. 실행: node --env-file=.env.local scripts/m1/gen-r17.mjs data/jobs.json
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const out = [];
const t = (s) => String(s).replace(/\s+/g, " ").trim();
const yearOf = (rows) => Number(String(rows[0].PRD_DE).slice(0, 4));

function pct(items) {
  const tot = items.reduce((s, x) => s + x.n, 0);
  const v = items.map((x) => ({ label: x.label, value: round((x.n / tot) * 100, 1) }));
  v[v.length - 1].value = round(v[v.length - 1].value + (100 - v.reduce((s, x) => s + x.value, 0)), 1);
  return v;
}

// ───────── 1. 졸업·중퇴 청년(15~29세) 취업자의 산업 분포 ─────────
{
  const T = ["101", "DT_1DE9072_11"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const items = [...new Set(rows.map((r) => t(r.C1_NM)))]
    .filter((c) => c !== "계")
    .map((c) => ({ label: c.replace(/\([A-Z]+\)$/, "").trim().replace(/\s{2,}/g, " "), n: num(rows.find((r) => t(r.C1_NM) === c && t(r.C2_NM) === "15~29세" && t(r.ITM_NM) === "졸업/중퇴 청년층 취업자").DT) }));
  out.push({ id: "work.first_job.industry.dist", values: pct(items), unit: "%", source: "국가데이터처 청년층 경제활동인구 부가조사 · 졸업/중퇴 취업자의 산업별 취업분포 (15~29세, 2026년 5월 조사)", year: y, url: kosisUrl(...T), grade: "A", note: "학교를 마친 15~29세 취업자가 일하는 산업의 비중. 첫 일자리 통지서의 업종 칸에 쓴다(첫 일자리만이 아니라 현재 일자리 기준)." });
}

// ───────── 2. 사업체 규모별 종사자 분포, 상용/임시·일용 구성 ─────────
{
  const T = ["118", "DT_118N_SAUPM50"];
  const rows = await fetchRows(...T, { n: 1, objL: ["INDUSTRY_11S0", "15118SEX0", "ALL"] });
  const y = yearOf(rows);
  const bySize = (code, item) => num(rows.find((r) => String(r.C3 ?? "") === code && r.ITM_ID === item).DT);
  const SZ = (c) => `15118SIZES_07${c}`;
  const groups = [["5인 미만", ["01"]], ["5~49인", ["02", "03", "04"]], ["50~299인", ["05", "06", "07"]], ["300인 이상", ["08", "09", "10"]]];
  const total = groups.map(([label, cs]) => ({ label, n: cs.reduce((s, c) => s + bySize(SZ(c), "16118ED_2"), 0) }));
  out.push({ id: "work.firm_size.workers.dist", values: pct(total), unit: "%", source: "고용노동부 사업체노동력조사 · 전국 산업별 성별 규모별 사업체수 및 종사자수 (전체 산업, 종사자 총수)", year: y, url: kosisUrl(...T), grade: "A", note: "일터(사업체) 규모별 종사자 비중. 자영업자·무급가족종사자를 포함한 종사자 총수 기준이라 임금근로자만의 비중과 다를 수 있다." });

  const reg = groups.map(([label, cs]) => ({ label, n: cs.reduce((s, c) => s + bySize(SZ(c), "16118ED_5"), 0) }));
  const temp = groups.map(([label, cs]) => ({ label, n: cs.reduce((s, c) => s + bySize(SZ(c), "16118ED_6"), 0) }));
  const R = reg.reduce((s, x) => s + x.n, 0);
  const Tm = temp.reduce((s, x) => s + x.n, 0);
  out.push({ id: "work.employment_type.dist", values: pct([{ label: "상용근로자", n: R }, { label: "임시·일용근로자", n: Tm }]), unit: "%", source: "고용노동부 사업체노동력조사 · 상용근로자와 임시 및 일용근로자 수 (전체 산업, 전규모)", year: y, url: kosisUrl(...T), grade: "A", note: "일터에 고용된 근로자 가운데 상용(1년 이상 계약)과 임시·일용의 비중. '정규직·비정규직'과 정의가 다르다." });
  out.push({ id: "work.temp_share.by_size", values: groups.map(([label], i) => ({ label, value: round((100 * temp[i].n) / (temp[i].n + reg[i].n), 1) })), unit: "%(임시·일용 비중)", source: "고용노동부 사업체노동력조사 · 규모별 상용·임시일용 근로자수", year: y, url: kosisUrl(...T), grade: "A", note: "사업체 규모별 근로자 중 임시·일용 비중. 5인 미만 일터가 가장 높다." });
}

for (const d of out) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
console.log("쓴 항목", out.length);
for (const d of out) console.log(d.id, d.year, d.values.map((v) => `${v.label} ${v.value}`).join(", ").slice(0, 300));
