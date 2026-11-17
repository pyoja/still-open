"use client";
// 결말의 도트 연출 둘: 장례에 온 가족을 하나씩 켜는 줄(FamilyDots), 인구 수만큼 깔린 점 가운데 하나만 남는 그림(OneDot).
// 이미지 생성 없이 기존 PixelAvatar와 캔버스 점만 쓴다. 움직임 줄이기 설정이면 처음부터 최종 모습.
import { useEffect, useRef } from "react";
import type { Sex, Stage } from "@/lib/art/avatar";
import { familyOf, parentsOf } from "@/lib/life/facts";
import type { Life } from "@/lib/life/simulate";
import { PixelAvatar } from "../PixelAvatar";
import css from "./EndingPixels.module.css";

const stageOfAge = (age: number): Stage => (age < 6 ? "toddler" : age < 13 ? "child" : age < 19 ? "teen" : age < 40 ? "young" : age < 65 ? "middle" : "elder");

interface Person { key: string; label: string; /** 얼굴 아래 이름(2026-11-17 C) */ name?: string; sex: Sex; stage: Stage; gone: boolean }

/** 장례에 온 사람(자녀, 곁에 있던 배우자)과 먼저 떠난 사람(부모, 먼저 떠난 배우자). 흐리게 보이는 쪽이 먼저 떠난 사람 */
export function mourners(life: Life): Person[] {
  const last = life.rows[life.rows.length - 1];
  const other: Sex = life.sex === "male" ? "female" : "male";
  const fo = familyOf(life.seed, life.sex, life.family, life.custom?.name);
  const par = parentsOf(life.seed, life.sex, fo.motherAge, fo.fatherAge, life.custom?.name);
  const parName = (role: string) => par.find((p) => p.role === role)?.name;
  const spouse = life.marriages[life.marriages.length - 1]?.spouseName;
  const friend = life.cast.find((c) => c.role === "친구")?.name;
  const out: Person[] = [
    { key: "mother", label: "어머니", name: parName("어머니"), sex: "female", stage: "elder", gone: true },
    { key: "father", label: "아버지", name: parName("아버지"), sex: "male", stage: "elder", gone: true },
  ];
  if (last?.marital === "married") out.push({ key: "spouse", label: "배우자", name: spouse, sex: other, stage: stageOfAge(life.deathAge), gone: false });
  else if (last?.marital === "widowed") out.push({ key: "spouse", label: "먼저 떠난 배우자", name: spouse, sex: other, stage: "elder", gone: true });
  life.births.forEach((b, i) => out.push({ key: `kid${i}`, label: b.name, name: b.name, sex: b.sex, stage: stageOfAge(Math.max(0, life.deathAge - b.age)), gone: false }));
  const top = out.slice(0, friend ? 7 : 8);
  if (friend) top.push({ key: "friend", label: "친구", name: friend, sex: life.sex, stage: stageOfAge(life.deathAge), gone: false }); // 단짝 친구도 마지막 길에 온다
  return top;
}

export function FamilyDots({ life, seed }: { life: Life; seed: number }) {
  const people = mourners(life);
  return (
    <ul className="mt-6 flex flex-wrap items-end justify-center gap-3" aria-label="마지막 길을 함께한 사람들">
      {people.map((p, i) => (
        <li key={p.key} className={`${css.person} ${p.gone ? css.gone : ""}`} style={{ animationDelay: `${0.6 + i * 0.7}s`, ["--final" as string]: p.gone ? 0.35 : 1 }}>
          <PixelAvatar stage={p.stage} sex={p.sex} seed={seed + i * 17} size={44} />
          {p.name && <span className="mt-1 block text-center text-[11px] leading-tight opacity-80">{p.name}</span>}
        </li>
      ))}
    </ul>
  );
}

// 검은 엔딩의 점 그림(2026-11-17 E): 예전엔 160칸에 점 2만 5천 개를 1px로 칠해 회색 네모가 되고 내 점이 묻혔다.
// 이제 듬성한 격자(36x24)에 점 하나가 수만 명이다. 처음엔 모든 점이 간판 불빛처럼 켜져 있다가 하나씩 어두워지고(DESIGN.md 엔딩: 불이 하나씩 꺼짐),
// 내 점 하나만 크고 밝게 남아 깜빡인다. 격자는 빈칸 없이 꽉 차 가운데가 비지 않는다. 움직임 줄이기면 처음부터 마지막 모습.
const COLS = 36;
const ROWS = 24;
const CELL = 8; // 캔버스 한 칸(px)
const DOT = 3; // 다른 점의 크기(px)

/** 점 하나의 칸 번호(씨앗으로 정함). 화면과 시험이 같은 값을 쓴다 */
export function pickCell(seed: number, cells: number): number {
  return Math.abs(Math.imul(seed ^ 0x9e3779b9, 2654435761) >>> 0) % cells;
}

/** 칸마다 정해진 0~1 값(꺼지는 차례와 남는 밝기) */
const cellHash = (i: number) => ((Math.imul(i + 1, 2246822519) ^ Math.imul(i + 7, 3266489917)) >>> 0) / 4294967296;

export function OneDot({ total, seed }: { total: number; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const cells = COLS * ROWS;
  const cell = pickCell(seed, cells);
  const per = Math.round(total / cells / 1000) * 1000;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const DUR = 2600;
    let raf = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      const t = still ? 1 : Math.min(1, (now - t0) / DUR);
      ctx.clearRect(0, 0, COLS * CELL, ROWS * CELL);
      for (let i = 0; i < cells; i++) {
        if (i === cell) continue;
        const h = cellHash(i);
        const off = t >= h * 0.85 + 0.1; // 칸마다 꺼지는 때가 다르다
        const a = off ? 0.16 + h * 0.14 : 0.75;
        ctx.fillStyle = off ? `rgba(255,255,255,${a.toFixed(2)})` : `rgba(255,211,107,${a})`;
        ctx.fillRect((i % COLS) * CELL + (CELL - DOT) / 2, Math.floor(i / COLS) * CELL + (CELL - DOT) / 2, DOT, DOT);
      }
      if (t < 1) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [cells, cell]);
  return (
    <figure className="mx-auto mb-6 w-[min(84vw,320px)]">
      <div className="relative" role="img" aria-label={`${total.toLocaleString("ko-KR")}명을 점 ${cells}개로 나타낸 그림. 다른 불빛이 꺼지고 나를 뜻하는 한 점만 밝게 남습니다.`}>
        <canvas ref={ref} width={COLS * CELL} height={ROWS * CELL} style={{ width: "100%", height: "auto", imageRendering: "pixelated" }} />
        <span className={css.one} style={{ left: `${((cell % COLS) + 0.5) / COLS * 100}%`, top: `${((Math.floor(cell / COLS) + 0.5) / ROWS) * 100}%` }} />
        <span aria-hidden className="absolute text-[11px] font-bold text-[#ffd36b]" style={{ left: `${((cell % COLS) + 0.5) / COLS * 100}%`, top: `${((Math.floor(cell / COLS) + 0.5) / ROWS) * 100}%`, transform: "translate(14px, -22px)" }}>나</span>
      </div>
      {per > 0 && <figcaption className="mt-2 text-xs text-white/50">점 하나가 약 {per.toLocaleString("ko-KR")}명, 밝은 한 점이 나입니다.</figcaption>}
    </figure>
  );
}
