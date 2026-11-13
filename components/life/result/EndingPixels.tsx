"use client";
// 결말의 도트 연출 둘: 장례에 온 가족을 하나씩 켜는 줄(FamilyDots), 인구 수만큼 깔린 점 가운데 하나만 남는 그림(OneDot).
// 이미지 생성 없이 기존 PixelAvatar와 캔버스 점만 쓴다. 움직임 줄이기 설정이면 처음부터 최종 모습.
import { useEffect, useRef } from "react";
import type { Sex, Stage } from "@/lib/art/avatar";
import type { Life } from "@/lib/life/simulate";
import { PixelAvatar } from "../PixelAvatar";
import css from "./EndingPixels.module.css";

const stageOfAge = (age: number): Stage => (age < 6 ? "toddler" : age < 13 ? "child" : age < 19 ? "teen" : age < 40 ? "young" : age < 65 ? "middle" : "elder");

interface Person { key: string; label: string; sex: Sex; stage: Stage; gone: boolean }

/** 장례에 온 사람(자녀, 곁에 있던 배우자)과 먼저 떠난 사람(부모, 먼저 떠난 배우자). 흐리게 보이는 쪽이 먼저 떠난 사람 */
export function mourners(life: Life): Person[] {
  const last = life.rows[life.rows.length - 1];
  const other: Sex = life.sex === "male" ? "female" : "male";
  const out: Person[] = [
    { key: "mother", label: "어머니", sex: "female", stage: "elder", gone: true },
    { key: "father", label: "아버지", sex: "male", stage: "elder", gone: true },
  ];
  if (last?.marital === "married") out.push({ key: "spouse", label: "배우자", sex: other, stage: stageOfAge(life.deathAge), gone: false });
  else if (last?.marital === "widowed") out.push({ key: "spouse", label: "먼저 떠난 배우자", sex: other, stage: "elder", gone: true });
  life.births.forEach((b, i) => out.push({ key: `kid${i}`, label: b.name, sex: b.sex, stage: stageOfAge(Math.max(0, life.deathAge - b.age)), gone: false }));
  return out.slice(0, 8);
}

export function FamilyDots({ life, seed }: { life: Life; seed: number }) {
  const people = mourners(life);
  return (
    <ul className="mt-6 flex flex-wrap items-end justify-center gap-3" aria-label="마지막 길을 함께한 사람들">
      {people.map((p, i) => (
        <li key={p.key} className={`${css.person} ${p.gone ? css.gone : ""}`} style={{ animationDelay: `${0.6 + i * 0.7}s`, ["--final" as string]: p.gone ? 0.35 : 1 }}>
          <PixelAvatar stage={p.stage} sex={p.sex} seed={seed + i * 17} size={44} />
        </li>
      ))}
    </ul>
  );
}

const COLS = 160;
const PER_DOT = 2000; // 점 하나가 약 2,000명

/** 점 하나의 칸 번호(씨앗으로 정함). 화면과 시험이 같은 값을 쓴다 */
export function pickCell(seed: number, cells: number): number {
  return Math.abs(Math.imul(seed ^ 0x9e3779b9, 2654435761) >>> 0) % cells;
}

export function OneDot({ total, seed }: { total: number; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cells = Math.max(1, Math.round(total / PER_DOT));
  const rows = Math.ceil(cells / COLS);
  const cell = pickCell(seed, cells);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, COLS, rows);
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    for (let i = 0; i < cells; i++) ctx.fillRect(i % COLS, Math.floor(i / COLS), 1, 1);
  }, [cells, rows]);
  return (
    <div className="relative mx-auto mb-6 w-[min(72vw,260px)]" role="img" aria-label={`${total.toLocaleString("ko-KR")}명을 점으로 나타낸 그림. 그중 한 점이 깜빡입니다.`}>
      <canvas ref={ref} width={COLS} height={rows} style={{ width: "100%", height: "auto", imageRendering: "pixelated" }} />
      <span className={css.one} style={{ left: `${((cell % COLS) + 0.5) / COLS * 100}%`, top: `${((Math.floor(cell / COLS) + 0.5) / rows) * 100}%` }} />
    </div>
  );
}
