// 데이터 생성 공용 도우미 (저장소 밖). 키는 출력하지 않는다.
const key = process.env.KOSIS_API_KEY;
const base = "https://kosis.kr/openapi/";
const get = async (u) => (await (await fetch(u)).text()).split(key).join("<KEY>");

export async function fetchRows(orgId, tblId, { prdSe = "Y", n = 1, objL = null } = {}) {
  const mq = new URLSearchParams({ method: "getMeta", apiKey: key, type: "ITM", format: "json", jsonVD: "Y", orgId, tblId });
  const meta = JSON.parse(await get(base + "statisticsData.do?" + mq));
  const objs = [...new Set(meta.map((m) => m.OBJ_ID).filter((o) => o !== "ITEM"))];
  const q = new URLSearchParams({ method: "getList", apiKey: key, itmId: "ALL", format: "json", jsonVD: "Y", prdSe, newEstPrdCnt: String(n), orgId, tblId });
  objs.slice(0, 8).forEach((_, i) => q.set("objL" + (i + 1), objL?.[i] ?? "ALL"));
  const rows = JSON.parse(await get(base + "Param/statisticsParameterData.do?" + q));
  if (!Array.isArray(rows)) throw new Error(`${tblId}: ${JSON.stringify(rows).slice(0, 200)}`);
  return rows;
}

export const num = (s) => {
  const v = Number(String(s).replace(/,/g, ""));
  if (!Number.isFinite(v)) throw new Error("숫자 아님: " + s);
  return v;
};

// 조건에 맞는 행을 정확히 1개 찾는다. 0개나 2개 이상이면 에러(잘못된 값을 조용히 쓰지 않기 위해).
export function one(rows, pred, label) {
  const f = rows.filter(pred);
  if (f.length !== 1) throw new Error(`${label}: 행 ${f.length}개`);
  return f[0];
}

export const kosisUrl = (org, tbl) => `https://kosis.kr/statHtml/statHtml.do?orgId=${org}&tblId=${tbl}`;
export const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
