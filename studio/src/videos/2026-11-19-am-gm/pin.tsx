import { ease } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, BLU, HOLE, Lbl } from './kit';

export const S = 4.8; // big square side in units
export const TINT = [
  ['#dbeafe', '#3c83f6'],
  ['#fef3c7', '#f59f0a'],
  ['#dcfce7', '#21c45d'],
  ['#ede9fe', '#7b61ff'],
] as const;
export const NEUTRAL = '#f1f5f9';

export type PinState = {
  a: number; // long side in units (b = S - a)
  draw1?: number; // R1 outline draw-on 0..1
  fill1?: number; // R1 tint 0..1
  m?: [number, number, number]; // R2, R3, R4 move progress 0..1 (already eased)
  neutral?: number; // all four go neutral + ab labels
  frame?: number; // big square outline draw-on
  hole?: number; // hole visibility
  holePulse?: number;
  holeLabel?: number;
  flash?: [number, number, number, number];
  hideLabels?: boolean;
};

export const mapper = (ox: number, oy: number, k: number) => (u: number, v: number): Pt => [ox + k * u, oy + k * v];

/** The pinwheel: R1 lying flat top-left, copies R2..R4 rotate into place, hole in the middle. a may change (a+b stays 4.8). */
export const Pinwheel: React.FC<{ ox: number; oy: number; k: number; s: PinState; frame0?: number }> = ({ ox, oy, k, s }) => {
  const P = mapper(ox, oy, k);
  const a = s.a;
  const b = S - a;
  const m = s.m ?? [1, 1, 1];
  const neutral = s.neutral ?? 0;
  const c1: Pt = [a / 2, b / 2];
  const fin: Pt[] = [c1, [(a + S) / 2, a / 2], [(b + S) / 2, (a + S) / 2], [b / 2, (b + S) / 2]];
  const rotF = [0, 90, 180, -90];
  const prog = [1, m[0], m[1], m[2]];
  const lbl = 48 * Math.max(0.6, Math.min(1, k / 100));
  return (
    <g>
      {/* hole */}
      {(s.hole ?? 0) > 0 && a - b > 0.02 && (
        <g opacity={s.hole}>
          <rect x={P(b, b)[0]} y={P(b, b)[1]} width={(a - b) * k} height={(a - b) * k} fill={HOLE} stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" style={{ transformOrigin: `${P((a + b) / 2, (a + b) / 2)[0]}px ${P((a + b) / 2, (a + b) / 2)[1]}px`, transform: `scale(${1 + 0.06 * (s.holePulse ?? 0)})` }} />
        </g>
      )}
      {[0, 1, 2, 3].map((i) => {
        if (i > 0 && prog[i] <= 0) return null;
        const e = prog[i];
        const cx = c1[0] + (fin[i][0] - c1[0]) * e;
        const cy = c1[1] + (fin[i][1] - c1[1]) * e;
        const [px, py] = P(cx, cy);
        const [tint, edge] = TINT[i];
        const moving = i > 0 && e > 0 && e < 1;
        const o1 = i === 0 ? s.fill1 ?? 1 : 1;
        const draw = i === 0 ? s.draw1 ?? 1 : 1;
        if (i === 0 && draw <= 0) return null;
        const w = a * k;
        const h = b * k;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${rotF[i] * e})`} style={{ filter: moving ? 'drop-shadow(0 10px 10px rgba(30,40,80,0.28))' : undefined }}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={tint} opacity={o1 * (1 - neutral)} />
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={NEUTRAL} opacity={neutral} />
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={edge} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} opacity={1 - neutral} />
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" opacity={neutral} />
          </g>
        );
      })}
      {/* ab labels */}
      {!s.hideLabels && neutral > 0 &&
        fin.map((c, i) => {
          const [x, y] = P(c[0], c[1]);
          return (
            <text key={i} x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={lbl} textAnchor="middle" dominantBaseline="central" opacity={neutral}>
              <tspan fill={BLU}>a</tspan>
              <tspan fill={AMB}>b</tspan>
            </text>
          );
        })}
      {/* flashes (final positions, a = 3 state) */}
      {(s.flash ?? [0, 0, 0, 0]).map((fl, i) => {
        if (fl <= 0.01) return null;
        const rects: [number, number, number, number][] = [
          [0, 0, a, b],
          [a, 0, b, a],
          [b, a, a, b],
          [0, b, b, a],
        ];
        const [u, v, w, h] = rects[i];
        const [x, y] = P(u, v);
        return <rect key={i} x={x} y={y} width={w * k} height={h * k} fill={TINT[i][1]} opacity={0.45 * fl} stroke={TINT[i][1]} strokeWidth={8} />;
      })}
      {(s.frame ?? 0) > 0 && <rect x={ox} y={oy} width={S * k} height={S * k} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (s.frame ?? 0)} />}
      {(s.holeLabel ?? 0) > 0 && a - b > 0.3 && <Lbl p={P((a + b) / 2, (a + b) / 2)} text="a − b" color={C.muted} size={lbl} o={s.holeLabel} />}
    </g>
  );
};

export const ez = ease;
