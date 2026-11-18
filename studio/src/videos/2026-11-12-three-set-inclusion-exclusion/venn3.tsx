import type { Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, NEUTRAL, PINK, SLATE, VIO, view, type Map } from './parts';

// Figure V (brief.md): maths units, y up, 75 px per unit, origin (520, 480). Checked in verify.py.
export const V3 = view(520, 480, 75);
export const R3 = 3;
export const CIRC: { k: 'A' | 'B' | 'C'; c: Pt; color: string; name: string; label: Pt }[] = [
  { k: 'A', c: [-1.5, 0.9], color: BLU, name: 'Art', label: [-4.3, 3.6] },
  { k: 'B', c: [1.5, 0.9], color: AMB, name: 'Band', label: [4.3, 3.6] },
  { k: 'C', c: [0, -1.7], color: PINK, name: 'Chess', label: [3.0, -4.3] },
];
export const INK = '#333333';
export const RCOL: Record<string, string> = { A: BLU, B: AMB, C: PINK };

export type DotDef = { p: Pt; set: string };
const d = (set: string, ...ps: Pt[]): DotDef[] => ps.map((p) => ({ p, set }));
/** 0-3 Art only, 4-6 Band only, 7-9 Chess only, 10-11 AB, 12-13 AC, 14-15 BC, 16 middle. */
export const DOTS: DotDef[] = [
  ...d('A', [-3.6, 1.2], [-2.6, 1.2], [-3.2, 2.2], [-2.2, 2.4]),
  ...d('B', [3.6, 1.2], [2.6, 1.2], [3.2, 2.2]),
  ...d('C', [-0.6, -3.4], [0.6, -3.4], [0, -4.2]),
  ...d('AB', [0, 1.78], [0, 2.78]),
  ...d('AC', [-1.52, -0.84], [-2.38, -1.34]),
  ...d('BC', [1.52, -0.84], [2.38, -1.34]),
  ...d('ABC', [0, 0.03]),
];
export const MID = 16;
export const idx = (set: string) => DOTS.map((x, i) => (x.set === set ? i : -1)).filter((i) => i >= 0);
export const isPairOnly = (i: number) => DOTS[i].set.length === 2;
export const isSingle = (i: number) => DOTS[i].set.length === 1;
export const PAIR_IDX = [10, 11, 12, 13, 14, 15];
export const SINGLE_IDX = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** Region label spots (maths units). */
export const LBL: Record<string, Pt> = { ABC: [0, -0.55], AB: [0.75, 2.3], AC: [-1.25, -1.75], BC: [1.25, -1.75], A: [-3.0, 0.3], B: [3.0, 0.3], C: [1.3, -3.9] };
/** Region number spots when there are no dots (cluster centres). */
export const NUM: Record<string, Pt> = { ABC: [0, 0.03], AB: [0, 2.2], AC: [-1.95, -1.1], BC: [1.95, -1.1], A: [-2.9, 1.7], B: [2.9, 1.7], C: [0, -3.7] };

export type Ring = { u: number; color: string; o: number; lift?: number };
export type DotSt = { o?: number; rings?: Ring[]; ghost?: number; s?: number; glow?: { color: string; o: number }; r?: number };

/** Default ring list for dot i (one ring per club, in club order, inside out), each with opacity `o(j, club)` (0..1). */
export const ringsOf = (i: number, o: (j: number, club: string) => number = () => 1, lift: (j: number, club: string) => number = () => 0): Ring[] =>
  DOTS[i].set.split('').map((club, j) => ({ u: 0.25 + 0.05 * j, color: RCOL[club], o: o(j, club), lift: lift(j, club) }));

const EXC = ['A', 'B', 'C', 'AB', 'AC', 'BC'];
const shape = (key: string): { inn: string; out: string } => {
  if (key.startsWith('lens')) return { inn: key.slice(4), out: '' };
  const out = 'ABC'.split('').filter((c) => !key.includes(c)).join('');
  return { inn: key, out };
};

export const Venn3: React.FC<{
  m: Map;
  k: number;
  uid?: string;
  a?: number;
  b?: number;
  c?: number;
  pul?: [number, number, number];
  /** region tints: key = 'A'|'B'|'C'|'AB'|'AC'|'BC'|'ABC' (exact regions) or 'lensAB' etc. (whole lens). */
  reg?: Record<string, { color: string; o: number }>;
  union?: number;
  names?: number;
  nameTexts?: [string, string, string];
  nameSize?: number;
  dots?: ((i: number) => DotSt | null) | null;
  fadeCircles?: number;
}> = ({ m, k, uid = 'v', a = 1, b = 1, c = 1, pul = [0, 0, 0], reg = {}, union = 0, names = 0, nameTexts, nameSize = 56, dots, fadeCircles = 1 }) => {
  const cs = CIRC.map((x) => m(x.c));
  const r = R3 * k;
  const prog = [a, b, c];
  const dst = (i: number): DotSt | null => (dots === undefined ? {} : dots === null ? null : dots(i));
  const ci = (ch: string) => 'ABC'.indexOf(ch);
  const clipNest = (inn: string, child: React.ReactNode) =>
    inn
      .split('')
      .reverse()
      .reduce<React.ReactNode>((acc, ch) => <g clipPath={`url(#${uid}-c${ch})`}>{acc}</g>, child);
  return (
    <>
      <defs>
        {'ABC'.split('').map((ch) => (
          <clipPath key={ch} id={`${uid}-c${ch}`}>
            <circle cx={cs[ci(ch)][0]} cy={cs[ci(ch)][1]} r={r} />
          </clipPath>
        ))}
        {EXC.map((ex) => (
          <mask key={ex} id={`${uid}-no${ex}`}>
            <rect x={-200} y={-200} width={3000} height={3000} fill="#fff" />
            {ex.split('').map((ch) => (
              <circle key={ch} cx={cs[ci(ch)][0]} cy={cs[ci(ch)][1]} r={r} fill="#000" />
            ))}
          </mask>
        ))}
      </defs>
      {union > 0 && (
        <g opacity={union} fill="none" stroke={INK} strokeWidth={20} strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 10px rgba(51,51,51,0.5))' }}>
          {'ABC'.split('').map((ch) => (
            <circle key={ch} cx={cs[ci(ch)][0]} cy={cs[ci(ch)][1]} r={r} mask={`url(#${uid}-no${'ABC'.replace(ch, '')})`} />
          ))}
        </g>
      )}
      {CIRC.map((x, i) =>
        prog[i] <= 0 ? null : (
          <g key={x.k} opacity={fadeCircles}>
            <circle cx={cs[i][0]} cy={cs[i][1]} r={r} fill={x.color} fillOpacity={0.1 * Math.min(1, prog[i] * 1.4)} />
            <circle cx={cs[i][0]} cy={cs[i][1]} r={r} fill="none" stroke={x.color} strokeWidth={5 + 6 * pul[i]} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog[i]} transform={`rotate(-90 ${cs[i][0]} ${cs[i][1]})`} strokeLinecap="round" />
          </g>
        ),
      )}
      {Object.entries(reg).map(([key, v]) => {
        if (v.o <= 0) return null;
        const { inn, out } = shape(key);
        const rect = <rect x={-200} y={-200} width={3000} height={3000} fill={v.color} fillOpacity={0.34 * v.o} mask={out ? `url(#${uid}-no${out})` : undefined} />;
        return <g key={key}>{clipNest(inn, rect)}</g>;
      })}
      {names > 0 &&
        CIRC.map((x, i) => (
          <text key={x.k} x={m(x.label)[0]} y={m(x.label)[1]} fill={x.color} opacity={names * Math.min(1, prog[i] * 2)} fontFamily={NUNITO} fontWeight={900} fontSize={nameSize} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
            {nameTexts ? nameTexts[i] : x.name}
          </text>
        ))}
      {dots !== null &&
        DOTS.map((dd, i) => {
          const st = dst(i);
          if (!st || (st.o ?? 1) <= 0) return null;
          const p = m(dd.p);
          const s = st.s ?? 1;
          const g = st.ghost ?? 0;
          return (
            <g key={i} opacity={st.o ?? 1}>
              {st.glow && st.glow.o > 0 && <circle cx={p[0]} cy={p[1]} r={0.5 * k * s} fill={st.glow.color} fillOpacity={0.3 * st.glow.o} stroke={st.glow.color} strokeWidth={4} strokeOpacity={st.glow.o} />}
              <circle cx={p[0]} cy={p[1]} r={(st.r ?? 0.18) * k * s} fill={NEUTRAL} fillOpacity={1 - g} stroke={SLATE} strokeWidth={2} strokeOpacity={1 - g} />
              {g > 0 && <circle cx={p[0]} cy={p[1]} r={0.2 * k * s} fill="none" stroke={SLATE} strokeWidth={3} strokeDasharray="7 6" opacity={g} />}
              {(st.rings ?? []).map((rg, j) => {
                const l = rg.lift ?? 0;
                return rg.o * (1 - l) > 0.01 && <circle key={j} cx={p[0]} cy={p[1] - 0.4 * k * s * l} r={rg.u * k * s} fill="none" stroke={rg.color} strokeWidth={3 * Math.max(1, s * 0.9)} opacity={rg.o * (1 - l)} />;
              })}
            </g>
          );
        })}
    </>
  );
};

/** Small helper: text in the SVG with a halo. */
export const T3: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number }> = ({ p, t, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );
void GRN;
void VIO;
