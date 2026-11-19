import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { cl } from './parts';

export const AMB = C.amber;
export const GRN = C.primary;
export const VIO = C.violet;
export const GREY = '#e3e6ee';
export const SLATE = '#64748b';
export const MRED = '#e2504c';
export const MBLUE = '#2f6fe0';

export const tA = (s = 'A') => cl(GRN, s);
export const tB = (s = 'B') => cl(AMB, s);
export const tV = (s: string) => cl(VIO, s);
export const tG = (s: string) => cl(GRN, s);
export const tM = (s: string) => cl(AMB, s);
export const tRd = (s: string) => cl(C.red, s);

/** Centred KaTeX (HTML) that fades up at `start` and out at `out`. */
export const CTex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; out?: number; scale?: number; o?: number }> = ({ x, y, tex, size = 56, color = C.ink, start, out, scale = 1, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const op = p * (out === undefined ? 1 : 1 - ease(f, out, 10)) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: op, transform: `translate(-50%, calc(-50% + ${(1 - p) * 20}px)) scale(${scale})` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Centred text (HTML), fades up at `start`. */
export const CText: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; weight?: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, out, size = 48, color = C.ink, weight = 800, w, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const op = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', textAlign: 'center', fontSize: size, fontWeight: weight, color, lineHeight: 1.15, opacity: op, transform: `translate(-50%, calc(-50% + ${(1 - p) * 20}px))`, ...style }}>
      {children}
    </div>
  );
};

/** White rounded card with a soft shadow. */
export const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, out, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const op = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', opacity: op, transform: `translateX(${(1 - p) * 80}px)`, boxSizing: 'border-box', ...style }}>{children}</div>
  );
};

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
export const Die: React.FC<{ x: number; y: number; s: number; face: number | '?'; o?: number; ring?: string }> = ({ x, y, s, face, o = 1, ring }) => {
  if (o <= 0) return null;
  const pr = s * 0.085;
  return (
    <g opacity={o}>
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.2} fill="#fff" stroke={ring ?? '#cbd2de'} strokeWidth={ring ? 6 : 3} />
      {face === '?' ? (
        <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={s * 0.62} fill={SLATE}>?</text>
      ) : (
        PIPS[face].map(([a, b], i) => <circle key={i} cx={x + a * s * 0.25} cy={y + b * s * 0.25} r={pr} fill={SLATE} />)
      )}
    </g>
  );
};

// ---------- the 6 x 6 grid ----------
export type CellSt = { ob?: number; am?: number; gr?: number; gy?: number; o?: number; slate?: number; ring?: string; ghost?: number; dash?: number; pulse?: number };
export const cellPos = (ox: number, oy: number, pitch: number, c: number, r: number): [number, number] => [ox + (c - 1) * pitch, oy + (r - 1) * pitch];

export const DiceGrid: React.FC<{
  ox: number;
  oy: number;
  cell: number;
  pitch: number;
  st: (c: number, r: number) => CellSt;
  hdr?: number; // header die size, 0 = none
  hdrO?: number;
  hy?: number; // centre y of the top header row (default: just above the grid)
}> = ({ ox, oy, cell, pitch, st, hdr = 0, hdrO = 1, hy }) => (
  <g>
    {hdr > 0 &&
      [1, 2, 3, 4, 5, 6].map((k) => (
        <g key={k}>
          <Die x={ox + (k - 1) * pitch + cell / 2} y={hy ?? oy - cell / 2 - hdr * 0.2 - 4} s={hdr} face={k as 1} o={hdrO} />
          <Die x={ox - cell / 2 - hdr * 0.2 - 4} y={oy + (k - 1) * pitch + cell / 2} s={hdr} face={k as 1} o={hdrO} />
        </g>
      ))}
    {[1, 2, 3, 4, 5, 6].flatMap((r) =>
      [1, 2, 3, 4, 5, 6].map((c) => {
        const s = st(c, r);
        const [x, y] = cellPos(ox, oy, pitch, c, r);
        const am = s.am ?? 0;
        const gr = s.gr ?? 0;
        const gy = s.gy ?? 0;
        const o = s.o ?? 1;
        const pu = s.pulse ?? 0;
        const sc = 1 + 0.12 * pu;
        return (
          <g key={`${c}-${r}`}>
            {(s.ghost ?? 0) > 0 && <rect x={x} y={y} width={cell} height={cell} rx={cell * 0.11} fill="none" stroke="#c4cad6" strokeWidth={3} strokeDasharray="8 7" opacity={s.ghost} />}
            {o > 0 && (
              <g opacity={o * (1 - 0.6 * gy)} transform={`translate(${x + cell / 2} ${y + cell / 2}) scale(${sc}) translate(${-x - cell / 2} ${-y - cell / 2})`}>
                <rect x={x} y={y} width={cell} height={cell} rx={cell * 0.11} fill="#fff" stroke={C.line} strokeWidth={2} />
                {gy > 0 && <rect x={x} y={y} width={cell} height={cell} rx={cell * 0.11} fill={GREY} opacity={gy} />}
                {am > 0 && <rect x={x} y={y} width={cell} height={cell} rx={cell * 0.11} fill={`rgba(245,159,10,${0.28 * am})`} stroke={AMB} strokeWidth={3} strokeOpacity={am} />}
                {gr > 0 && <rect x={x} y={y} width={cell} height={cell} rx={cell * 0.11} fill={`rgba(12,194,129,${0.45 * gr})`} stroke={GRN} strokeWidth={4} strokeOpacity={gr} />}
                {(s.ob ?? 0) > 0 && <rect x={x - 1.5} y={y - 1.5} width={cell + 3} height={cell + 3} rx={cell * 0.12} fill="none" stroke={AMB} strokeWidth={3} opacity={s.ob} />}
                {(s.slate ?? 0) > 0 && <rect x={x + 2} y={y + 2} width={cell - 4} height={cell - 4} rx={cell * 0.1} fill="none" stroke={SLATE} strokeWidth={2} opacity={s.slate} />}
                {s.ring && <rect x={x - 1} y={y - 1} width={cell + 2} height={cell + 2} rx={cell * 0.12} fill="none" stroke={s.ring} strokeWidth={4} />}
                {(s.dash ?? 0) > 0 && <rect x={x - 3} y={y - 3} width={cell + 6} height={cell + 6} rx={cell * 0.13} fill="none" stroke={AMB} strokeWidth={5} strokeDasharray="10 8" opacity={s.dash} />}
              </g>
            )}
          </g>
        );
      }),
    )}
  </g>
);

// ---------- marbles and sacks ----------
export const Marble: React.FC<{ x: number; y: number; r: number; color: string; o?: number; ring?: string; q?: boolean }> = ({ x, y, r, color, o = 1, ring, q }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {ring && <circle cx={x} cy={y} r={r + 7} fill="none" stroke={ring} strokeWidth={6} />}
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#fff" opacity={0.85} />
      {q && (
        <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.2} fill="#fff">?</text>
      )}
    </g>
  );

/** A cloth sack with its marbles inside. n marbles: `red` red then the rest blue. */
export const Sack: React.FC<{ x: number; y: number; w: number; h: number; red: number; n: number; o?: number; plain?: boolean; marbleO?: number[] }> = ({ x, y, w, h, red, n, o = 1, plain, marbleO }) => {
  if (o <= 0) return null;
  const r = w * 0.155;
  const sp = w * 0.35;
  const spots: [number, number][] = n === 2 ? [[-sp / 2, h * 0.12], [sp / 2, h * 0.12]] : [[-sp / 2, h * 0.02], [sp / 2, h * 0.02], [-sp / 2, h * 0.02 + sp], [sp / 2, h * 0.02 + sp]];
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={h * 0.1} rx={w / 2} ry={h * 0.42} fill="#ecd9b0" stroke="#b08a4a" strokeWidth={4} />
      <path d={`M ${-w * 0.2} ${-h * 0.28} L ${-w * 0.26} ${-h * 0.5} L ${w * 0.26} ${-h * 0.5} L ${w * 0.2} ${-h * 0.28} Z`} fill="#ecd9b0" stroke="#b08a4a" strokeWidth={4} strokeLinejoin="round" />
      <rect x={-w * 0.24} y={-h * 0.34} width={w * 0.48} height={10} rx={5} fill="#b08a4a" />
      {!plain && spots.slice(0, n).map(([a, b], i) => <Marble key={i} x={a} y={b} r={r} color={i < red ? MRED : MBLUE} o={marbleO ? marbleO[i] : 1} />)}
      {plain && (
        <text x={0} y={h * 0.12} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={w * 0.5} fill="#8a6a2e">?</text>
      )}
    </g>
  );
};

// ---------- the formula card ----------
/** F = P(A|B) = P(A and B) / P(B), built left part, numerator, then bar + denominator. */
export const FormulaCard: React.FC<{ x: number; y: number; size?: number; scale?: number; t: [number, number, number]; o?: number }> = ({ x, y, size = 96, scale = 1, t, o = 1 }) => {
  const f = useCurrentFrame();
  const a = ease(f, t[0], 12);
  const b = ease(f, t[1], 12);
  const c = ease(f, t[2], 12);
  if (a <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${scale})`, display: 'flex', alignItems: 'center', gap: size * 0.2, whiteSpace: 'nowrap', opacity: o }}>
      <div style={{ opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
        <Tex tex={`P(${tA()} \\mid ${tB()}) =`} size={size} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', textAlign: 'center' }}>
        <div style={{ opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>
          <Tex tex={`P(${tA()} \\text{ and } ${tB()})`} size={size} />
        </div>
        <div style={{ height: Math.max(4, size * 0.05), background: C.ink, borderRadius: 3, margin: `${size * 0.04}px 0`, opacity: c, transformOrigin: 'left', transform: `scaleX(${c})` }} />
        <div style={{ opacity: c, transform: `translateY(${(1 - c) * 20}px)` }}>
          <Tex tex={`P(${tB()})`} size={size} />
        </div>
      </div>
    </div>
  );
};

/** A plain fraction built from HTML parts (numerator / denominator are nodes), for strikes on parts of it. */
export const Frac: React.FC<{ x: number; y: number; num: React.ReactNode; den: React.ReactNode; start: number; out?: number; size?: number }> = ({ x, y, num, den, start, out, size = 64 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const op = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${(1 - p) * 20}px))`, opacity: op, display: 'flex', flexDirection: 'column', alignItems: 'stretch', textAlign: 'center', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>
      <div>{num}</div>
      <div style={{ height: 5, background: C.ink, borderRadius: 3, margin: '4px 0' }} />
      <div>{den}</div>
    </div>
  );
};

/** Text with a red strike line drawn across it as `s` goes 0 to 1. */
export const Struck: React.FC<{ s: number; color?: string; children: React.ReactNode }> = ({ s, color, children }) => (
  <span style={{ position: 'relative', display: 'inline-block', color, opacity: 1 - 0.3 * s }}>
    {children}
    {s > 0 && <span style={{ position: 'absolute', left: -3, top: '55%', height: 7, width: `calc(${s * 100}% + 6px)`, background: C.red, borderRadius: 4 }} />}
  </span>
);

export const XStamp: React.FC<{ x: number; y: number; size: number; o: number; color?: string; w?: number }> = ({ x, y, size, o, color = '#b7bdca', w = 18 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round">
      <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
      <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
    </g>
  );

/** Scissors mark at a cut. */
export const Scissor: React.FC<{ x: number; y: number; o: number; size?: number }> = ({ x, y, o, size = 44 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size} opacity={o}>✂</text>
  );

export const ease2 = ease;

/** A row of KaTeX pieces that fade in one by one, centred at (x, y). */
export const Parts: React.FC<{ x: number; y: number; size?: number; gap?: number; out?: number; parts: { tex: string; start: number; color?: string }[] }> = ({ x, y, size = 52, gap = 14, out, parts }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0 || ease(f, Math.min(...parts.map((p) => p.start)), 8) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: fo }}>
      {parts.map((p, i) => {
        const e = ease(f, p.start, 10);
        return (
          <span key={i} style={{ opacity: e, transform: `translateY(${(1 - e) * 16}px)`, display: 'inline-block' }}>
            <Tex tex={p.tex} size={size} color={p.color ?? C.ink} />
          </span>
        );
      })}
    </div>
  );
};

/** Line a to b that draws on as p goes 0 to 1. */
export const Edge: React.FC<{ a: [number, number]; b: [number, number]; p: number; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, p, color = '#9aa3b5', w = 7, dash, o = 1 }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;

export type ChipItem = { label: React.ReactNode; start: number; wrong?: number; right?: number; dim?: number };
/** Answer chips at fixed centres: x0 + i * pitch. */
export const ChipRow: React.FC<{ x0: number; y: number; pitch: number; w: number; items: ChipItem[]; size?: number; out?: number }> = ({ x0, y, pitch, w, items, size = 48, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const e = ease(f, c.start, 10);
        const bg = right > 0 ? C.green : wrong > 0 ? '#d9dce4' : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : wrong > 0 || dim > 0 ? '#9aa0ad' : C.ink;
        if (e <= 0 || fo <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * pitch - w / 2, top: y, width: w, transform: `translateY(${(1 - e) * 24 - 0}px)`, opacity: e * fo, background: bg, color: fg, borderRadius: 18, padding: '10px 14px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            {c.label}
            {wrong > 0 && (
              <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 54 54" style={{ marginLeft: 6, opacity: wrong, flexShrink: 0 }}>
                <circle cx={27} cy={27} r={27} fill={C.red} />
                <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};
