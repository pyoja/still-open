import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { simulateLife } from "../engine/simulate";
import { BufferPainter } from "./painter";
import { dayColors } from "./palette";
import { drawScene, ENDING_STATE, SCENE_H, SCENE_W, type ArtPath, type SceneState } from "./scenes";
import { sceneStateFromYear } from "./state";

const PATHS: ArtPath[] = ["cafe", "chicken", "online", "ai", "bunsik", "academy"];
const DAY_OPEN: SceneState = { night: false, crowd: 2, shutter: 0, lit: true };
const render = (path: ArtPath, s: SceneState) => {
  const p = new BufferPainter(SCENE_W, SCENE_H);
  drawScene(p, path, s);
  return p;
};
const hash = (p: BufferPainter) => Array.from(p.data).reduce((h, v) => (Math.imul(h, 31) + v) >>> 0, 7);

describe("그림 장면", () => {
  it.each(PATHS)("%s: 같은 상태면 같은 그림이고, 화면 전체를 칠한다", (path) => {
    const a = render(path, DAY_OPEN), b = render(path, DAY_OPEN);
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
    for (let i = 3; i < a.data.length; i += 4) expect(a.data[i]).toBe(255); // 빈 칸 없음
  });

  it("6개 길의 그림이 서로 다르다", () => {
    const hashes = new Set(PATHS.map((p) => hash(render(p, DAY_OPEN))));
    expect(hashes.size).toBe(6);
  });

  it.each(PATHS)("%s: 손님·셔터·낮밤·간판 상태가 바뀌면 그림도 바뀐다", (path) => {
    const base = hash(render(path, DAY_OPEN));
    const variants: SceneState[] = [
      { ...DAY_OPEN, crowd: 0 }, { ...DAY_OPEN, shutter: 1 }, { ...DAY_OPEN, shutter: 2 }, { ...DAY_OPEN, night: true }, { ...DAY_OPEN, lit: false },
    ];
    for (const v of variants) expect(hash(render(path, v))).not.toBe(base);
  });

  it.each(PATHS)("%s: 낮 그림은 정해 둔 팔레트의 색만 쓴다", (path) => {
    const allowed = dayColors();
    const bad = new Set<string>();
    for (const s of [DAY_OPEN, { ...DAY_OPEN, crowd: 1 as const }, { ...DAY_OPEN, crowd: 0 as const, shutter: 1 as const }, { ...DAY_OPEN, crowd: 0 as const, shutter: 2 as const, lit: false }]) {
      const p = render(path, s);
      for (let y = 0; y < SCENE_H; y++) for (let x = 0; x < SCENE_W; x++) { const c = p.pixel(x, y); if (!allowed.has(c)) bad.add(c); }
    }
    expect([...bad]).toEqual([]);
  });
});

describe("엔진 상태 → 그림 상태", () => {
  it("폐업이면 밤·셔터 닫힘·간판 꺼짐 엔딩 장면", () => {
    const r = simulateLife(1, "cafe");
    expect(sceneStateFromYear("cafe", r.years[0], true)).toEqual(ENDING_STATE);
  });
  it("영업 중인 해는 닫히지 않고, 적자·현금 부족이면 셔터가 반쯤", () => {
    const r = simulateLife(3, "chicken");
    const ok = { ...r.years[0], cash: 1, profit: 1, revenue: 1e9 };
    expect(sceneStateFromYear("chicken", ok, false)).toMatchObject({ shutter: 0, crowd: 2, lit: true });
    expect(sceneStateFromYear("chicken", { ...ok, cash: -1 }, false).shutter).toBe(1);
    expect(sceneStateFromYear("chicken", { ...ok, revenue: 0 }, false).crowd).toBe(0);
  });
  it("AI 앱은 밤 장면으로 시작한다", () => {
    const r = simulateLife(3, "ai");
    expect(sceneStateFromYear("ai", r.years[0], false).night).toBe(true);
  });
});

// 미리보기: `ART_PREVIEW=1 npx vitest run lib/art/art.test.ts` → docs/art/preview-4-paths.png
describe.skipIf(!process.env.ART_PREVIEW)("미리보기 PNG", () => {
  it("4개 길 × 대표 상태를 한 장에 모은다", () => {
    const states: SceneState[] = [DAY_OPEN, { ...DAY_OPEN, crowd: 1, shutter: 1 }, { ...DAY_OPEN, night: true, crowd: 1 }, ENDING_STATE];
    const S = 2, G = 4, cols = 4, rows = PATHS.length;
    const OW = (SCENE_W * S + G) * cols - G, OH = (SCENE_H * S + G) * rows - G;
    const out = Buffer.alloc(OW * OH * 4, 255);
    PATHS.forEach((path, r) => states.forEach((st, c) => {
      const p = render(path, st), ox = c * (SCENE_W * S + G), oy = r * (SCENE_H * S + G);
      for (let y = 0; y < SCENE_H * S; y++) for (let x = 0; x < SCENE_W * S; x++) {
        const k = (Math.floor(y / S) * SCENE_W + Math.floor(x / S)) * 4, o = ((oy + y) * OW + ox + x) * 4;
        out[o] = p.data[k]; out[o + 1] = p.data[k + 1]; out[o + 2] = p.data[k + 2]; out[o + 3] = 255;
      }
    }));
    const raw = Buffer.alloc((OW * 4 + 1) * OH);
    for (let y = 0; y < OH; y++) { raw[y * (OW * 4 + 1)] = 0; out.copy(raw, y * (OW * 4 + 1) + 1, y * OW * 4, (y + 1) * OW * 4); }
    const table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
    const crc = (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const chunk = (t: string, d: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(OW, 0); ihdr.writeUInt32BE(OH, 4); ihdr[8] = 8; ihdr[9] = 6;
    mkdirSync("docs/art", { recursive: true });
    writeFileSync("docs/art/preview-4-paths.png", Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
  });
});
