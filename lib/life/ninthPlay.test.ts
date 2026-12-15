// 9차 플레이(N3, N5): 첫 월급 투자 카드는 직장인이 되면 빠짐없이 나오고, 의약 전공자는 대부분 보건 일자리로 간다.
import { describe, expect, it } from "vitest";
import { lifeRun, type Life } from "./simulate";

const N = process.env.DEEP_TEST ? 600 : 150;

function play(seed: number) {
  const run = lifeRun(seed, { interactive: true });
  const asked: string[] = [];
  let r = run.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event") { asked.push(v.event.id); r = run.next(undefined); }
    else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return { life: r.value as Life, asked };
}

describe("9차 플레이", () => {
  it("N5: 직장에서 세 해 넘게 일한 사람은 첫 월급 투자 카드를 거의 다 본다", () => {
    let worked = 0, missed = 0;
    for (let s = 1; s <= N; s++) {
      const { life, asked } = play(s);
      const work = life.rows.filter((r) => r.status === "job" || r.status === "selfemp");
      if (work.length < 3 || work[0].status !== "job") continue; // 첫 일이 가게나 자영업이면 "첫 직장" 카드는 없다(설계)
      worked++;
      if (!asked.includes("first_pay")) missed++;
    }
    expect(worked).toBeGreaterThan(N / 2);
    expect(missed / worked).toBeLessThan(0.06); // 고치기 전 약 27%, 고친 뒤 약 1%, 학교를 한 해 늦춘 뒤 약 3%(늦은 취직 뒤 바로 퇴사)
  });
  it("N3: 의약 전공으로 일자리를 얻은 사람은 대부분 보건업이다", () => {
    let med = 0, health = 0;
    for (let s = 1; s <= N * 20; s++) {
      const { life } = play(s);
      if (life.edu?.major !== "의약" || !life.job) continue;
      med++;
      if (life.job.industry.startsWith("보건")) health++;
    }
    expect(med).toBeGreaterThanOrEqual(5);
    expect(health / med).toBeGreaterThan(0.5); // 의약 전공자가 열 명 안팎이라 표본이 작다. 시드가 바뀌면 흔들려서 1500판으로 늘렸다
  });
});
