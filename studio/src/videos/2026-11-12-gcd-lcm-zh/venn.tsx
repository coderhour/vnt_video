import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, VIO } from './parts';

// Figure V: the prime-card Venn. Local (screen-size) coordinates; scale it with <VGroup>.
export const CW = 84;
export const CH = 100;
export const LC: [number, number] = [560, 470];
export const RC: [number, number] = [900, 470];
export const R = 260;
export const CENTRE: [number, number] = [730, 470];

export type Kind = 'L' | 'R' | 'M' | 'V' | 'N';
export const KCOL: Record<Kind, string> = { L: BLU, R: AMB, M: GRN, V: VIO, N: '#8a91a0' };
const TINT: Record<Kind, string> = { L: 'rgba(60,131,246,0.15)', R: 'rgba(245,159,10,0.17)', M: 'rgba(12,194,129,0.17)', V: 'rgba(123,97,255,0.15)', N: 'rgba(138,145,160,0.14)' };

export type P2 = [number, number];
const ys = (n: number) => (n === 1 ? [470] : n === 2 ? [400, 540] : [360, 470, 580]);
/** Slot centres for n cards in a region. */
export const slotsL = (n: number): P2[] => ys(n).map((y) => [430, y]);
export const slotsM = (n: number): P2[] => ys(n).map((y) => [730, y]);
export const slotsR = (n: number): P2[] => ys(n).map((y) => [1030, y]);

/** One prime card (84 × 100) centred at (x, y). */
export const Card: React.FC<{ x: number; y: number; t: string; kind: Kind; o?: number; s?: number; lift?: number; glow?: number; w?: number; fs?: number }> = ({ x, y, t, kind, o = 1, s = 1, lift = 0, glow = 0, w = CW, fs = 56 }) => {
  if (o <= 0.01) return null;
  const c = KCOL[kind];
  return (
    <g transform={`translate(${x} ${y - lift}) scale(${s})`} opacity={o}>
      {glow > 0 && <rect x={-w / 2 - 14} y={-CH / 2 - 14} width={w + 28} height={CH + 28} rx={24} fill={c} opacity={0.3 * glow} />}
      <rect x={-w / 2 + 2} y={-CH / 2 + 8 + lift * 0.4} width={w} height={CH} rx={14} fill="#1e2850" opacity={lift > 0 ? 0.16 : 0.07} />
      <rect x={-w / 2} y={-CH / 2} width={w} height={CH} rx={14} fill="#fff" />
      <rect x={-w / 2} y={-CH / 2} width={w} height={CH} rx={14} fill={TINT[kind]} stroke={c} strokeWidth={4 + glow * 3} />
      <text x={0} y={4} fontFamily={ZH_FONT} fontWeight={900} fontSize={fs} fill={c} textAnchor="middle" dominantBaseline="central">
        {t}
      </text>
    </g>
  );
};

/** Position of a card flying from a to b: lift 40 px, slide, drop (a pure translation, three legs). */
export const fly = (f: number, t0: number, d: number, a: P2, b: P2): { x: number; y: number; lift: number; u: number } => {
  const u = Math.max(0, Math.min(1, (f - t0) / d));
  const lift = 40 * (u < 0.2 ? u / 0.2 : u > 0.8 ? (1 - u) / 0.2 : 1);
  const w = Math.max(0, Math.min(1, (u - 0.2) / 0.6));
  const e = w * w * (3 - 2 * w);
  return { x: a[0] + (b[0] - a[0]) * e, y: a[1] + (b[1] - a[1]) * e, lift, u };
};

/** A card that sits at `a` until frame t0, flies to `b`, and stays there. */
export const FlyCard: React.FC<{ t0: number; d?: number; a: P2; b: P2; t: string; kind: Kind; kindAfter?: Kind; o?: number; s?: number; glow?: number; show?: number; fs?: number }> = ({ t0, d = 35, a, b, t, kind, kindAfter, o = 1, s = 1, glow = 0, show = 1, fs }) => {
  const f = useCurrentFrame();
  const p = fly(f, t0, d, a, b);
  return <Card x={p.x} y={p.y} t={t} kind={kindAfter && p.u >= 1 ? kindAfter : kind} o={o * show} s={s} lift={p.u > 0 && p.u < 1 ? p.lift : 0} glow={glow} fs={fs} />;
};

const UNION = `M 730 273.2 A 260 260 0 1 0 730 666.8 A 260 260 0 1 0 730 273.2`;

/** Circles (draw on), the two number labels above them, and the violet outline of the whole diagram. */
export const VennBase: React.FC<{ draw?: number; labels?: [string, string]; labelO?: number; violet?: number; pulseL?: number; pulseR?: number; labelSize?: number; fillO?: number; labelDy?: number }> = ({
  draw = 1,
  labels,
  labelO = 1,
  violet = 0,
  pulseL = 0,
  pulseR = 0,
  labelSize = 72,
  fillO = 1,
  labelDy = 0,
}) => (
  <g>
    <circle cx={LC[0]} cy={LC[1]} r={R} fill={BLU} fillOpacity={0.06 * fillO * Math.min(1, draw * 2)} />
    <circle cx={RC[0]} cy={RC[1]} r={R} fill={AMB} fillOpacity={0.06 * fillO * Math.min(1, draw * 2)} />
    {draw > 0 && (
      <>
        <circle cx={LC[0]} cy={LC[1]} r={R} fill="none" stroke={BLU} strokeWidth={5 + 5 * pulseL} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${LC[0]} ${LC[1]})`} />
        <circle cx={RC[0]} cy={RC[1]} r={R} fill="none" stroke={AMB} strokeWidth={5 + 5 * pulseR} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${RC[0]} ${RC[1]})`} />
      </>
    )}
    {violet > 0 && <path d={UNION} fill="none" stroke={VIO} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - violet} />}
    {labels && (
      <>
        <text x={480} y={175 + labelDy} fontFamily={ZH_FONT} fontWeight={900} fontSize={labelSize} fill={BLU} textAnchor="middle" dominantBaseline="central" opacity={labelO}>
          {labels[0]}
        </text>
        <text x={980} y={175 + labelDy} fontFamily={ZH_FONT} fontWeight={900} fontSize={labelSize} fill={AMB} textAnchor="middle" dominantBaseline="central" opacity={labelO}>
          {labels[1]}
        </text>
      </>
    )}
  </g>
);

/** Place Figure V on screen: scale `s` about the diagram's centre, which lands at (cx, cy). */
export const VGroup: React.FC<{ cx?: number; cy?: number; s?: number; o?: number; children: React.ReactNode }> = ({ cx = 730, cy = 470, s = 1, o = 1, children }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-CENTRE[0]} ${-CENTRE[1]})`} opacity={o}>
    {children}
  </g>
);

/** Static set of cards of a Venn: left-only, middle, right-only (everything at full opacity, no motion). */
export const VennCards: React.FC<{ l: string[]; m: string[]; r: string[]; o?: number; glowM?: number; dimSides?: number; lit?: (kind: Kind, i: number) => number }> = ({ l, m, r, o = 1, glowM = 0, dimSides = 1, lit }) => (
  <>
    {slotsL(l.length).map((p, i) => <Card key={`l${i}`} x={p[0]} y={p[1]} t={l[i]} kind="L" o={o * dimSides} s={1 + 0.12 * (lit?.('L', i) ?? 0)} glow={lit?.('L', i) ?? 0} />)}
    {slotsM(m.length).map((p, i) => <Card key={`m${i}`} x={p[0]} y={p[1]} t={m[i]} kind="M" o={o} s={1 + 0.12 * (lit?.('M', i) ?? 0)} glow={Math.max(glowM, lit?.('M', i) ?? 0)} />)}
    {slotsR(r.length).map((p, i) => <Card key={`r${i}`} x={p[0]} y={p[1]} t={r[i]} kind="R" o={o * dimSides} s={1 + 0.12 * (lit?.('R', i) ?? 0)} glow={lit?.('R', i) ?? 0} />)}
  </>
);

/** A white rounded tray (panel box) with an optional outline colour. */
export const Box: React.FC<{ x: number; y: number; w: number; h: number; color?: string; o?: number }> = ({ x, y, w, h, color = C.line, o = 1 }) => (
  <rect x={x} y={y} width={w} height={h} rx={26} fill="#fff" stroke={color} strokeWidth={5} opacity={o} />
);

void [ease];
