"use client";
// 결말의 도트 연출 둘: 장례에 온 가족을 하나씩 켜는 줄(FamilyDots), 산 곳을 이은 인생 지도(LifeMap).
// 이미지 생성 없이 기존 PixelAvatar와 캔버스 점만 쓴다. 움직임 줄이기 설정이면 처음부터 최종 모습.
import { useEffect, useRef } from "react";
import type { Sex, Stage } from "@/lib/art/avatar";
import { familyOf, parentsOf } from "@/lib/life/facts";
import { placesOf } from "@/lib/life/lifeMap";
import type { Life } from "@/lib/life/simulate";
import { MAP_H, MAP_W, outlineDots, project, SIDO_LONLAT } from "@/lib/art/koreamap";
import { IntFit } from "@/components/IntFit";
import { PixelAvatar } from "../PixelAvatar";
import css from "./EndingPixels.module.css";

const stageOfAge = (age: number): Stage => (age < 7 ? "toddler" : age < 14 ? "child" : age < 20 ? "teen" : age < 40 ? "young" : age < 65 ? "middle" : "elder");

interface Person { key: string; /** 이름 아래 관계 표시(4글자 이하, 2026-11-18 6차 C21) */ label: string; /** 얼굴 아래 이름(2026-11-17 C) */ name?: string; sex: Sex; stage: Stage; gone: boolean }

/** 장례에 온 사람(자녀, 곁에 있던 배우자)과 먼저 떠난 사람(부모, 먼저 떠난 배우자). 흐리게 보이는 쪽이 먼저 떠난 사람 */
export function mourners(life: Life): Person[] {
  const last = life.rows[life.rows.length - 1];
  const other: Sex = life.sex === "male" ? "female" : "male";
  const fo = familyOf(life.seed, life.sex, life.family, life.custom?.name);
  const par = parentsOf(life.seed, life.sex, fo.motherAge, fo.fatherAge, life.custom?.name);
  const parName = (role: string) => par.find((p) => p.role === role)?.name;
  const spouse = life.marriages[life.marriages.length - 1]?.spouseName;
  const friend = life.cast.find((c) => c.role === "친구")?.name;
  // 부모님: 부모 각자의 수명(parentsOf)이 내 사망 나이 안에 끝나면 먼저 떠난 분, 아니면 장례에 온다(6차 C21)
  const pOf = (role: string) => par.find((p) => p.role === role)!;
  const goneBy = (role: string) => pOf(role).deathAge - pOf(role).ageAtBirth <= life.deathAge;
  const out: Person[] = [
    { key: "mother", label: "어머니", name: parName("어머니"), sex: "female", stage: goneBy("어머니") ? "elder" : stageOfAge(fo.motherAge + life.deathAge), gone: goneBy("어머니") },
    { key: "father", label: "아버지", name: parName("아버지"), sex: "male", stage: goneBy("아버지") ? "elder" : stageOfAge(fo.fatherAge + life.deathAge), gone: goneBy("아버지") },
  ];
  if (last?.marital === "married") out.push({ key: "spouse", label: "배우자", name: spouse, sex: other, stage: stageOfAge(life.deathAge), gone: false });
  else if (last?.marital === "widowed") out.push({ key: "spouse", label: "배우자", name: spouse, sex: other, stage: "elder", gone: true });
  life.births.forEach((b, i) => out.push({ key: `kid${i}`, label: ["첫째", "둘째", "셋째", "넷째"][i] ?? "자녀", name: b.name, sex: b.sex, stage: b.diedAt !== undefined ? stageOfAge(b.diedAt) : stageOfAge(Math.max(0, life.deathAge - b.age)), gone: b.diedAt !== undefined }));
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
          <PixelAvatar stage={p.stage} sex={p.sex} seed={seed + i * 17} size={64} />
          {p.name && <span className="mt-1 block text-center text-[11px] leading-tight opacity-80">{p.name}</span>}
          <span className="block text-center text-[10px] leading-tight opacity-60">{p.label}</span>
        </li>
      ))}
    </ul>
  );
}

// 결말 인생 지도(2026-11-18 6차 C9): 한국 점 지도 위에 산 곳을 선으로 잇고 마지막 곳을 밝힌다. 곳마다 몇 해를 살았는지 아래에 적는다.
export function LifeMap({ life }: { life: Life }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const places = placesOf(life);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, MAP_W, MAP_H);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    for (const [x, y] of outlineDots()) ctx.fillRect(x - 2, y - 2, 4, 4);
    // 모두 네모 점으로만 그린다(둥근 점·번짐·빛 번짐 없음). 길은 2칸 굵기 계단선.
    const pts = places.map((p) => project(SIDO_LONLAT[p.sido] ?? SIDO_LONLAT["서울"]));
    ctx.fillStyle = "#b8934a";
    for (let i = 1; i < pts.length; i++) {
      let [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        ctx.fillRect(x0 - 1, y0 - 1, 2, 2);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    }
    pts.forEach(([x, y], i) => {
      const last = i === pts.length - 1;
      const r = last ? 5 : 3; // 점 반지름(네모는 2r+1 칸)
      if (last) { ctx.fillStyle = "#7a5a1c"; ctx.fillRect(x - r - 1, y - r - 1, 2 * r + 3, 2 * r + 3); }
      ctx.fillStyle = last ? "#ffd36b" : "#b8934a";
      ctx.fillRect(x - r, y - r, 2 * r + 1, 2 * r + 1);
      if (last) { ctx.fillStyle = "#fff0b8"; ctx.fillRect(x - r, y - r, 2 * r + 1, 2); ctx.fillRect(x - r, y - r, 2, 2 * r + 1); }
    });
  }, [places]);
  const desc = places.map((p) => `${p.sido} ${p.years}년`).join(", ");
  return (
    <figure className="mx-auto mb-6 w-[min(84vw,300px)]">
      <IntFit w={MAP_W}><canvas ref={ref} width={MAP_W} height={MAP_H} role="img" aria-label={`내가 산 곳 지도: ${desc}`} className="block w-full" style={{ imageRendering: "pixelated" }} /></IntFit>
      <figcaption className="mt-2 text-sm text-white/70 break-keep">{places.length === 1 ? `${places[0].sido}에서 ${places[0].years}년을 살았습니다.` : places.map((p) => `${p.sido} ${p.years}년`).join(" → ")}</figcaption>
    </figure>
  );
}
