import { describe, expect, it } from "vitest";
import { BufferPainter } from "./painter";
import { drawKoreaMap, insideKorea, MAP_H, MAP_W, outlineDots, project, SIDO_LONLAT } from "./koreamap";

describe("한국 점 지도", () => {
  it("시·도 17곳 모두 윤곽 안에 있고 화면 안에 찍힌다", () => {
    expect(Object.keys(SIDO_LONLAT)).toHaveLength(17);
    for (const [name, [lon, lat]] of Object.entries(SIDO_LONLAT)) {
      expect(insideKorea(lon, lat), name).toBe(true);
      const [x, y] = project([lon, lat]);
      expect(x, name).toBeGreaterThan(10);
      expect(x, name).toBeLessThan(MAP_W - 10);
      expect(y, name).toBeGreaterThan(10);
      expect(y, name).toBeLessThan(MAP_H - 10);
    }
  });

  it("바다·북한 쪽은 윤곽 밖이다", () => {
    expect(insideKorea(125.0, 36.0)).toBe(false); // 서해 한가운데
    expect(insideKorea(127.5, 39.5)).toBe(false); // 휴전선 북쪽
    expect(insideKorea(131.5, 35.0)).toBe(false); // 동해
  });

  it("점이 충분히 많고(윤곽) 같은 입력이면 같은 그림이다", () => {
    expect(outlineDots().length).toBeGreaterThan(300);
    const a = new BufferPainter(MAP_W, MAP_H);
    const b = new BufferPainter(MAP_W, MAP_H);
    drawKoreaMap(a, { sido: "경기", pulse: true });
    drawKoreaMap(b, { sido: "경기", pulse: true });
    expect(Buffer.from(a.data).equals(Buffer.from(b.data))).toBe(true);
  });

  it("내 위치 점은 붉고, 깜빡임에 따라 그림이 달라진다", () => {
    const a = new BufferPainter(MAP_W, MAP_H);
    const b = new BufferPainter(MAP_W, MAP_H);
    drawKoreaMap(a, { sido: "서울", pulse: false });
    drawKoreaMap(b, { sido: "서울", pulse: true });
    const [x, y] = project(SIDO_LONLAT["서울"]);
    expect(a.pixel(x, y)).toBe("#E5483B");
    expect(Buffer.from(a.data).equals(Buffer.from(b.data))).toBe(false);
  });
});
