import type { Pt } from '../../lib/grid';
import { lerp, Ln, Tk, rng } from './fig';
import { GRN, TEAL } from './parts';

/** Figure H: seven friends on a circle, centre (520, 470), radius 290. */
export const HP: Pt[] = [[520, 180], [747, 289], [803, 535], [646, 731], [394, 731], [237, 535], [293, 289]];

const pairs: [number, number][] = [];
for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) pairs.push([i, j]);

const toward = (a: Pt, b: Pt, d: number): Pt => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [a[0] + ((b[0] - a[0]) / L) * d, a[1] + ((b[1] - a[1]) / L) * d];
};

/** p0[j-1] = draw progress of the P0->Pj spoke (teal); all = opacity of all 21 segments (colour `allColor`); glow = P0-P1 emphasis (hand marks at both ends). */
export const HFig: React.FC<{ o?: number; p0?: number[]; p0o?: number; all?: number; allColor?: string; allW?: number; glow?: number; mark?: number; start?: number }> = ({
  o = 1, p0 = [], p0o = 1, all = 0, allColor = GRN, allW = 3, glow = 0, mark = 0, start = 0,
}) => (
  <g opacity={o}>
    {all > 0 && pairs.map(([i, j]) => <Ln key={`${i}-${j}`} a={HP[i]} b={HP[j]} color={allColor} w={allW} o={all} />)}
    {rng(6).map((k) => (
      <Ln key={`s${k}`} a={HP[0]} b={HP[k + 1]} color={TEAL} w={5} o={p0o} p={p0[k] ?? 0} />
    ))}
    {glow > 0 && <Ln a={HP[0]} b={HP[1]} color={TEAL} w={12} o={glow} />}
    {/* hand marks: a teal ring on the token end of each drawn spoke */}
    {rng(6).map((k) => {
      const p = p0[k] ?? 0;
      if (p < 0.98 || mark <= 0) return null;
      const m = toward(HP[k + 1], HP[0], 56);
      return <circle key={`h${k}`} cx={m[0]} cy={m[1]} r={13} fill={TEAL} opacity={mark * p0o} />;
    })}
    {glow > 0 &&
      [toward(HP[0], HP[1], 56), toward(HP[1], HP[0], 56)].map((m, i) => <circle key={`g${i}`} cx={m[0]} cy={m[1]} r={20} fill={TEAL} stroke="#fff" strokeWidth={4} opacity={glow} />)}
    {HP.map((p, i) => (
      <Tk key={i} cx={p[0]} cy={p[1]} r={40} o={lerp(1, 1, start)} />
    ))}
  </g>
);
