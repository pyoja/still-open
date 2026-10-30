// KOSIS 호출 도우미 (저장소 밖). 키는 환경변수 KOSIS_API_KEY, 출력에 절대 찍지 않는다.
// 사용: node --env-file=<.env.local> kosis.mjs search "검색어" [개수]
//       node --env-file=<.env.local> kosis.mjs data <orgId> <tblId> [prdSe=Y] [최근개수=3] [objL1=ALL] [objL2=] [objL3=] [itmId=ALL]
//       node --env-file=<.env.local> kosis.mjs meta <orgId> <tblId>
const key = process.env.KOSIS_API_KEY;
if (!key) { console.error("KOSIS_API_KEY 없음"); process.exit(1); }
const [cmd, ...a] = process.argv.slice(2);
const base = "https://kosis.kr/openapi/";
async function get(url) {
  const res = await fetch(url);
  const t = await res.text();
  return t.split(key).join("<KEY>");
}
if (cmd === "search") {
  const q = new URLSearchParams({ method: "getList", apiKey: key, searchNm: a[0], format: "json", jsonVD: "Y", resultCount: a[1] || "20", sort: "RANK" });
  const t = await get(base + "statisticsSearch.do?" + q);
  try {
    for (const r of JSON.parse(t)) console.log(`${r.ORG_ID}/${r.TBL_ID} | ${r.TBL_NM} | ${r.ORG_NM} | ${r.STRT_PRD_DE}~${r.END_PRD_DE} | ${r.PRD_SE || ""}`);
  } catch { console.log(t.slice(0, 500)); }
} else if (cmd === "data") {
  const [orgId, tblId, prdSe = "Y", n = "3", o1 = "ALL", o2 = "", o3 = "", itm = "ALL"] = a;
  const q = new URLSearchParams({ method: "getList", apiKey: key, itmId: itm, objL1: o1, format: "json", jsonVD: "Y", prdSe, newEstPrdCnt: n, orgId, tblId });
  if (o2) q.set("objL2", o2);
  if (o3) q.set("objL3", o3);
  const t = await get(base + "Param/statisticsParameterData.do?" + q);
  try {
    const rows = JSON.parse(t);
    if (!Array.isArray(rows)) { console.log(t.slice(0, 500)); } else {
      console.log("rows:", rows.length);
      for (const r of rows.slice(0, 400)) console.log([r.PRD_DE, r.C1_NM, r.C2_NM, r.C3_NM, r.ITM_NM, r.DT, r.UNIT_NM].filter((x) => x !== undefined && x !== "").join(" | "));
    }
  } catch { console.log(t.slice(0, 500)); }
} else if (cmd === "auto") {
  // auto orgId tblId [prdSe=Y] [n=1] [maxRows=80] : 메타를 읽어 모든 분류를 ALL로 요청
  const [orgId, tblId, prdSe = "Y", n = "1", max = "80"] = a;
  const mq = new URLSearchParams({ method: "getMeta", apiKey: key, type: "ITM", format: "json", jsonVD: "Y", orgId, tblId });
  const meta = JSON.parse(await get(base + "statisticsData.do?" + mq));
  const objs = [...new Set(meta.map((m) => m.OBJ_ID).filter((o) => o !== "ITEM"))];
  console.log("분류:", objs.join(","), "| 항목:", meta.filter((m) => m.OBJ_ID === "ITEM").map((m) => m.ITM_NM).join(","));
  const q = new URLSearchParams({ method: "getList", apiKey: key, itmId: "ALL", format: "json", jsonVD: "Y", prdSe, newEstPrdCnt: n, orgId, tblId });
  objs.slice(0, 8).forEach((o, i) => q.set("objL" + (i + 1), "ALL"));
  const t = await get(base + "Param/statisticsParameterData.do?" + q);
  try {
    const rows = JSON.parse(t);
    if (!Array.isArray(rows)) { console.log(t.slice(0, 400)); } else {
      console.log("rows:", rows.length);
      for (const r of rows.slice(0, +max)) console.log([r.PRD_DE, r.C1_NM, r.C2_NM, r.C3_NM, r.C4_NM, r.ITM_NM, r.DT, r.UNIT_NM].filter((x) => x !== undefined && x !== "").join(" | "));
    }
  } catch { console.log(t.slice(0, 400)); }
} else if (cmd === "meta") {
  const q = new URLSearchParams({ method: "getMeta", apiKey: key, type: "ITM", format: "json", jsonVD: "Y", orgId: a[0], tblId: a[1] });
  const t = await get(base + "statisticsData.do?" + q);
  try {
    const rows = JSON.parse(t);
    for (const r of rows) console.log([r.OBJ_ID, r.OBJ_NM, r.ITM_ID, r.ITM_NM, r.UNIT_NM].join(" | "));
  } catch { console.log(t.slice(0, 500)); }
}
