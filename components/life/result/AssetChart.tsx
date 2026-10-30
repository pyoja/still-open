// 남은 재산 곡선: 이 사람의 가구 자산 vs 같은 나이대 가구 자산 중위값. 꺾은선 2개(SVG).
import { Cite } from "@/components/ui";
import { formatMan } from "@/lib/life/narrate";
import type { CurvePoint } from "@/lib/life/result";

const W = 320;
const H = 150;
const PAD = { l: 8, r: 8, t: 8, b: 20 };

export function AssetChart({ points }: { points: CurvePoint[] }) {
  if (points.length < 2) return <p className="text-sm text-ink-2">재산을 그릴 만큼 오래 살지 못했습니다.</p>;
  const x0 = points[0].age;
  const x1 = points[points.length - 1].age;
  const max = Math.max(1, ...points.map((p) => Math.max(p.mine, p.median)));
  const x = (a: number) => PAD.l + ((a - x0) / Math.max(1, x1 - x0)) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / max) * (H - PAD.t - PAD.b);
  const line = (f: (p: CurvePoint) => number) => points.map((p) => `${x(p.age).toFixed(1)},${y(f(p)).toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  const label = `가구 자산 곡선. ${x0}세부터 ${x1}세까지. 마지막 해 이 사람의 자산 ${formatMan(last.mine)}, 같은 나이대 중위값 ${formatMan(last.median)}. 가장 높았던 값은 ${formatMan(Math.round(max))}.`;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full">
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} className="stroke-rule" strokeWidth={1} />
        <polyline points={line((p) => p.median)} fill="none" className="stroke-ink-2" strokeWidth={1.5} strokeDasharray="4 3" />
        <polyline points={line((p) => p.mine)} fill="none" className="stroke-office" strokeWidth={2.5} strokeLinejoin="round" />
        <text x={PAD.l} y={H - 5} className="fill-ink-2" fontSize={10}>{x0}세</text>
        <text x={W - PAD.r} y={H - 5} textAnchor="end" className="fill-ink-2" fontSize={10}>{x1}세</text>
      </svg>
      <figcaption className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-2">
        <span><span aria-hidden className="mr-1 inline-block h-0.5 w-4 bg-office align-middle" />이 사람 {formatMan(last.mine)}</span>
        <span><span aria-hidden className="mr-1 inline-block w-4 border-t-2 border-dashed border-ink-2 align-middle" />같은 나이대 중위값 {formatMan(last.median)}</span>
      </figcaption>
      <p className="mt-1"><Cite id="money.asset.median.by_age" /></p>
    </figure>
  );
}
