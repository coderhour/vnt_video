import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB_F, PINK, TEAL, TEAL_F, tBl, tN, tP } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const NEUT = '#e8edf5';
export const SLATE = '#64748b';
export const tint = (k: number) => (k % 2 === 1 ? { fill: AMB_F, stroke: C.amber } : { fill: TEAL_F, stroke: TEAL });

// ---------------------------------------------------------------------------------------------
// Progressive TeX: all parts are laid out from the start; those not yet due are transparent.
// ---------------------------------------------------------------------------------------------
export type Part = [string, number]; // [tex, frame it appears]
const strip = (t: string) => t.replace(/\\color\{#[0-9a-fA-F]+\}/g, '');
export const progTex = (parts: Part[], f: number) => parts.map(([t, s]) => (f >= s ? t : `{\\color{transparent}${strip(t)}}`)).join(' ');

/** A formula row whose parts appear on their words. Fades up from the first part's frame. `out` fades the row away. */
export const PRow: React.FC<{ x: number; y: number; parts: Part[]; fn?: (f: number) => string; size?: number; out?: number; center?: number; color?: string; scale?: number; bg?: boolean }> = ({ x, y, parts, fn, size = 56, out, center, color = C.ink, scale, bg }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, parts[0][1], 10);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const pos: React.CSSProperties = center ? { left: x - center / 2, width: center, display: 'flex', justifyContent: 'center' } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', ...pos, ...s, opacity: op, ...(scale && { transform: `${s.transform} scale(${scale})`, transformOrigin: '0 0' }) }}>
      <div style={bg ? { background: C.card, borderRadius: 22, padding: '8px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' } : undefined}>
        <Tex tex={fn ? fn(f) : progTex(parts, f)} size={size} color={color} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------
// The four formula cards
// ---------------------------------------------------------------------------------------------
const n = tN('n');
export const SUMBOX = `\\fcolorbox{#e0458b}{#fdecf4}{$${n}^2$}`;
export const bx = (t: string) => `\\fcolorbox{#3c83f6}{#e8f0ff}{$\\color{#3c83f6}${t}$}`;
export const CARD_TEX = [
  { name: 'triangle number', parts: (s: number[]): Part[] => [[`1 + 2 + \\cdots + ${n}`, s[0]], ['=', s[1]], [`\\dfrac{${n}(${n}+1)}{2}`, s[2]], ['=', s[3]], [bx('T_n'), s[3]]] },
  { name: 'odd numbers', parts: (s: number[]): Part[] => [[`1 + 3 + 5 + \\cdots + (2${n} - 1)`, s[0]], ['=', s[1]], [SUMBOX, s[2]]] },
  { name: 'squares', parts: (s: number[]): Part[] => [[`1^2 + 2^2 + \\cdots + ${n}^2`, s[0]], ['=', s[1]], [`\\dfrac{${n}\\,(${n}+1)\\,(2${n}+1)}{6}`, s[2]]] },
  { name: 'cubes', parts: (s: number[]): Part[] => [[`1^3 + 2^3 + \\cdots + ${n}^3`, s[0]], ['=', s[1]], [bx('T_n^2'), s[2]]] },
];
/** Card i with every part visible. */
export const cardAll = (i: number): Part[] => CARD_TEX[i].parts([-1, -1, -1, -1]);

// ---------------------------------------------------------------------------------------------
// Figure R: two staircases make a rectangle (n = 4)
// ---------------------------------------------------------------------------------------------
export const RFig: React.FC<{ ox: number; oy: number; u: number; flip?: number; slide?: number; show?: number; copy?: boolean }> = ({ ox, oy, u, flip = 1, slide = 1, show = 1, copy = true }) => {
  // blue staircase: column c (0..3) has c + 1 blocks. slate copy rotates 180 deg about the rectangle's centre and slides onto it.
  const cx = ox + 2 * u;
  const cy = oy - 2.5 * u;
  const cells: [number, number][] = [];
  for (let c = 0; c < 4; c++) for (let h = c + 1; h < 5; h++) cells.push([c, h]);
  return (
    <g opacity={show}>
      {[0, 1, 2, 3].flatMap((c) => Array.from({ length: c + 1 }, (_, h) => <rect key={`${c}-${h}`} x={ox + c * u + 2} y={oy - (h + 1) * u + 2} width={u - 4} height={u - 4} rx={4} fill="rgba(60,131,246,0.30)" stroke={C.blue} strokeWidth={3} />))}
      {copy && (
        <g transform={`translate(${(1 - slide) * 330} 0) rotate(${(1 - flip) * 180} ${cx} ${cy})`}>
          {cells.map(([c, h]) => (
            <rect key={`${c}-${h}`} x={ox + c * u + 2} y={oy - (h + 1) * u + 2} width={u - 4} height={u - 4} rx={4} fill="rgba(100,116,139,0.25)" stroke={SLATE} strokeWidth={3} />
          ))}
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Figure O: odd numbers as L-shapes
// ---------------------------------------------------------------------------------------------
export const layerCells = (k: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = 0; j < k; j++) out.push([k - 1, j]); // column part, bottom up
  for (let i = k - 2; i >= 0; i--) out.push([i, k - 1]); // row part, right to left
  return out;
};

export const OFig: React.FC<{
  ox: number; oy: number; u: number; // bottom-left corner of the square, unit px
  layers?: number; // how many layers exist (1..)
  appear?: (k: number, idx: number) => number; // frame each cell drops in
  split?: number; // 0..1 gap on layer `splitK`
  splitK?: number;
  glow?: number; // 0..1 whole-square glow
  glowK?: number; // layer to glow
  glowAmt?: number;
}> = ({ ox, oy, u, layers = 4, appear = () => -999, split = 0, splitK = 4, glow = 0, glowK = 0, glowAmt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: layers }, (_, k0) => k0 + 1).flatMap((k) =>
        layerCells(k).map(([i, j], idx) => {
          const p = ease(f, appear(k, idx), 10);
          if (p <= 0) return null;
          const t = tint(k);
          const gapX = k === splitK && split > 0 ? (j === k - 1 && i < k - 1 ? 0 : 0) : 0;
          const dx = k === splitK ? split * 6 * (i === k - 1 ? 1 : 0) : 0;
          const dy = k === splitK ? split * -6 * (j === k - 1 ? 1 : 0) : 0;
          const gl = k === glowK ? glowAmt : 0;
          return (
            <rect
              key={`${k}-${i}-${j}`}
              x={ox + u * i + 2 + dx + gapX}
              y={oy - u * (j + 1) + 2 + dy - (1 - p) * 60}
              width={u - 4}
              height={u - 4}
              rx={6}
              fill={t.fill}
              stroke={t.stroke}
              strokeWidth={3 + gl * 3}
              opacity={p}
              style={gl > 0 ? { filter: `drop-shadow(0 0 ${14 * gl}px ${t.stroke})` } : undefined}
            />
          );
        }),
      )}
      {glow > 0 && <rect x={ox - 4} y={oy - u * layers - 4} width={u * layers + 8} height={u * layers + 8} rx={8} fill="none" stroke={C.green} strokeWidth={8} opacity={glow} />}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Figure C: the 10 x 10 square peeled into 4 L-layers (maths coords, unit px, v up)
// ---------------------------------------------------------------------------------------------
export const TRI = [0, 1, 3, 6, 10];
export type Rc = { x: number; y: number; w: number; h: number };
/** The two arms of layer k (1..4), in maths coordinates (u, v, w, h), v up. */
export const arms = (k: number): { right: [number, number, number, number]; top: [number, number, number, number] } => ({
  right: [TRI[k - 1], 0, k, TRI[k]],
  top: [0, TRI[k - 1], TRI[k - 1], k],
});

export const CFig: React.FC<{
  ox: number; oy: number; u: number; // bottom-left corner, unit px
  show?: (k: number) => number; // fill progress per layer
  outline?: number; // outline draw progress of the whole square
  grid?: number;
  lift?: number; // 0..1 lifts layer 4 out
  glowK?: number; glow?: number; // layer to glow
  allGlow?: number;
  dim?: (k: number) => number; // 1 = normal
}> = ({ ox, oy, u, show = () => 1, outline = 1, grid = 0.35, lift = 0, glowK = 0, glow = 0, allGlow = 0, dim = () => 1 }) => {
  const R = (a: [number, number, number, number], k: number, key: string) => {
    const t = tint(k);
    const s = k === 4 ? lift : 0;
    const gl = k === glowK ? glow : 0;
    return (
      <rect key={key} x={ox + a[0] * u + 1.5 + 14 * s} y={oy - (a[1] + a[3]) * u + 1.5 - 14 * s} width={a[2] * u - 3} height={a[3] * u - 3} fill={t.fill} stroke={t.stroke} strokeWidth={3 + gl * 3} rx={3} style={s > 0 || gl > 0 ? { filter: `drop-shadow(${6 * s}px ${6 * s}px ${8 * s + 12 * gl}px ${gl > 0 ? t.stroke : 'rgba(30,40,80,0.35)'})` } : undefined} />
    );
  };
  return (
    <g>
      <rect x={ox} y={oy - 10 * u} width={10 * u} height={10 * u} fill="none" stroke={SLATE} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - outline} opacity={outline > 0 ? 1 : 0} />
      {grid > 0 &&
        Array.from({ length: 9 }, (_, g) => (
          <g key={g} opacity={grid * outline}>
            <line x1={ox + (g + 1) * u} x2={ox + (g + 1) * u} y1={oy} y2={oy - 10 * u} stroke={C.line} strokeWidth={1.5} />
            <line y1={oy - (g + 1) * u} y2={oy - (g + 1) * u} x1={ox} x2={ox + 10 * u} stroke={C.line} strokeWidth={1.5} />
          </g>
        ))}
      {[1, 2, 3, 4].map((k) => {
        const p = show(k);
        if (p <= 0) return null;
        const a = arms(k);
        return (
          <g key={k} opacity={p * dim(k)}>
            {R(a.right, k, 'r')}
            {R(a.top, k, 't')}
          </g>
        );
      })}
      {allGlow > 0 && <rect x={ox - 5} y={oy - 10 * u - 5} width={10 * u + 10} height={10 * u + 10} rx={6} fill="none" stroke={C.green} strokeWidth={8} opacity={allGlow} />}
    </g>
  );
};

/** Text label in SVG (heavy, with a bg-coloured halo). */
export const T: React.FC<{ x: number; y: number; t: string; size?: number; color?: string; o?: number; anchor?: 'middle' | 'start' | 'end'; halo?: boolean }> = ({ x, y, t, size = 52, color = C.ink, o = 1, anchor = 'middle', halo = true }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" {...(halo && { paintOrder: 'stroke', stroke: C.bg, strokeWidth: 8, strokeLinejoin: 'round' })}>
      {t}
    </text>
  );

/** KaTeX placed by its (cx, cy) centre in an HTML overlay layer. */
export const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; o?: number; anchor?: 'center' | 'left' | 'right' }> = ({ x, y, tex, size = 52, color = C.ink, o = 1, anchor = 'center' }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0'}, -50%)`, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** Horizontal brace (a ] bracket) with an optional label (TexAt must be drawn by the caller). */
export const HBrace: React.FC<{ x0: number; x1: number; y: number; color: string; dir?: 1 | -1; o?: number; w?: number }> = ({ x0, x1, y, color, dir = -1, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const mid = (x0 + x1) / 2;
  const h = 16 * dir;
  return <path d={`M ${x0} ${y} Q ${x0} ${y + h} ${x0 + 22} ${y + h} L ${mid - 22} ${y + h} Q ${mid} ${y + h} ${mid} ${y + h * 1.8} Q ${mid} ${y + h} ${mid + 22} ${y + h} L ${x1 - 22} ${y + h} Q ${x1} ${y + h} ${x1} ${y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
export const VBrace: React.FC<{ y0: number; y1: number; x: number; color: string; dir?: 1 | -1; o?: number; w?: number }> = ({ y0, y1, x, color, dir = -1, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const mid = (y0 + y1) / 2;
  const h = 16 * dir;
  return <path d={`M ${x} ${y0} Q ${x + h} ${y0} ${x + h} ${y0 + 22} L ${x + h} ${mid - 22} Q ${x + h} ${mid} ${x + h * 1.8} ${mid} Q ${x + h} ${mid} ${x + h} ${mid + 22} L ${x + h} ${y1 - 22} Q ${x + h} ${y1} ${x} ${y1}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

export const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }} />
);

/** Round-cornered chip with KaTeX or text inside. */
export const ChipT: React.FC<{ x: number; y: number; start: number; bg: string; fg?: string; tex?: string; size?: number; children?: React.ReactNode; out?: number }> = ({ x, y, start, bg, fg = '#fff', tex, size = 48, children, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, color: fg, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: op }}>
      {tex ? <Tex tex={tex} size={size} color={fg} /> : children}
    </div>
  );
};

export { PINK };
