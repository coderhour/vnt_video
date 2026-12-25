import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-crossed-square-corner-snip';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const VIO = C.violet; // the short segment and what it adds
export const GRN = C.primary; // the triangle being counted
export const INK = '#333333';
export const U = 140; // one quarter side in px (square = 560)
export type Pt = [number, number];
export type PF = (p: Pt) => Pt;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pts = (P: PF, ps: Pt[]) => ps.map((p) => P(p).join(',')).join(' ');

// the points of the figure (units of a quarter side, y up)
export const A: Pt = [0, 0], B: Pt = [4, 0], Cc: Pt = [4, 4], D: Pt = [0, 4], M: Pt = [2, 2];
export const L: Pt = [0, 2], Bo: Pt = [2, 0], X: Pt = [1, 1], T: Pt = [2, 4], R: Pt = [4, 2], Y: Pt = [3, 3];
export const QUARTERS: Pt[][] = [[D, Cc, M], [B, Cc, M], [A, B, M], [A, D, M]]; // top, right, bottom, left
export const HALVES: Pt[][] = [[A, B, Cc], [A, D, Cc], [A, B, D], [B, Cc, D]];
export const CORNER: Pt[] = [A, L, Bo];

/** A triangle / polygon: soft fill + outline; `draw` (0..1) traces the outline. */
export const Poly: React.FC<{ P: PF; ps: Pt[]; c?: string; a?: number; fill?: number; w?: number; draw?: number; dash?: boolean }> = ({ P, ps, c = GRN, a = 1, fill = 0.28, w = 9, draw = 1, dash }) =>
  a <= 0 ? null : (
    <g opacity={a}>
      <polygon points={pts(P, ps)} fill={c} fillOpacity={fill * draw} stroke="none" />
      <polygon points={pts(P, ps)} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" pathLength={1} strokeDasharray={dash ? '0.03 0.02' : `${draw} 2`} />
    </g>
  );

/** The item in turn (full) + earlier ones as faint ghosts. Returns the count so far through `countAt`. */
export const countAt = (f: number, start: number, step: number, n: number) => Math.max(0, Math.min(n, Math.floor((f - start) / step) + 1));
export const Seq: React.FC<{ P: PF; items: Pt[][]; start: number; step: number; c?: string; keep?: boolean; end?: number }> = ({ P, items, start, step, c = GRN, keep = true, end }) => {
  const f = useCurrentFrame();
  const n = countAt(f, start, step, items.length);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <g opacity={o}>
      {items.map((it, i) => (i < n - 1 ? (keep ? <Poly key={i} P={P} ps={it} c={c} a={0.55} fill={0.1} w={5} /> : null) : i === n - 1 ? <Poly key={i} P={P} ps={it} c={c} /> : null))}
    </g>
  );
};

export const Dot: React.FC<{ P: PF; p: Pt; c?: string; a?: number; r?: number }> = ({ P, p, c = VIO, a = 1, r = 13 }) => {
  const [x, y] = P(p);
  return a <= 0 ? null : <circle cx={x} cy={y} r={r} fill={c} stroke="#fff" strokeWidth={4} opacity={a} />;
};

/** Parallel marks (two chevrons) at figure point p, along the segment's screen direction (1,1)/√2. */
export const Par: React.FC<{ P: PF; p: Pt; a: number; c?: string }> = ({ P, p, a, c = VIO }) => {
  const [x, y] = P(p), s = Math.SQRT1_2;
  const ch = (k: number) => {
    const cx = x + k * 14 * s, cy = y + k * 14 * s; // tip; the arms trail back along -d, spread along ±n, n = (s, -s)
    return `${cx - 12 * s + 14 * s},${cy - 12 * s - 14 * s} ${cx},${cy} ${cx - 12 * s - 14 * s},${cy - 12 * s + 14 * s}`;
  };
  return (
    <g opacity={a} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      <polyline points={ch(-1)} />
      <polyline points={ch(1)} />
    </g>
  );
};

export const Cross: React.FC<{ x: number; y: number; a: number; s?: number }> = ({ x, y, a, s = 44 }) => (
  <g opacity={a} stroke={C.red} strokeWidth={14} strokeLinecap="round">
    <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
    <line x1={x - s} y1={y + s} x2={x + s} y2={y - s} />
  </g>
);

/** The figure: square, both diagonals, the short segment (cut) and optionally a second one (cut2). Children draw in figure coordinates. */
export const Fig: React.FC<{
  ox?: number; oy?: number; w?: number; h?: number; lw?: number; cut?: number; cutP?: number; cutC?: string; cut2P?: number; dim?: number; diag?: number;
  pulseDiag?: number; pulseCut?: number; sides?: number; children?: (P: PF) => React.ReactNode;
}> = ({ ox = 170, oy = 790, w = 1920, h = 1080, lw = 5, cut = 1, cutP = 1, cutC = INK, cut2P = 0, dim = 1, diag = 1, pulseDiag = 0, pulseCut = 0, sides = 1, children }) => {
  const P: PF = ([x, y]) => [ox + x * U, oy - y * U];
  const seg = (p: Pt, q: Pt, k = 1) => { const [a, b] = P(p), [c, d] = P(q); return { x1: a, y1: b, x2: a + (c - a) * k, y2: b + (d - b) * k }; };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h} fill="none" strokeLinecap="round">
      <rect x={P(D)[0]} y={P(D)[1]} width={4 * U} height={4 * U} fill="#fff" stroke="none" />
      <g stroke={INK} strokeWidth={lw}>
        <line {...seg(A, B)} opacity={sides} />
        <line {...seg(A, D)} opacity={sides} />
        <line {...seg(D, Cc)} opacity={dim} />
        <line {...seg(B, Cc)} opacity={dim} />
        <line {...seg(A, Cc)} opacity={diag} />
        <line {...seg(D, B)} opacity={diag} />
      </g>
      {pulseDiag > 0 && (
        <g stroke={GRN} strokeWidth={lw + 6} opacity={pulseDiag}>
          <line {...seg(A, Cc)} />
          <line {...seg(D, B)} />
        </g>
      )}
      {cut > 0 && <line {...seg(L, Bo, cutP)} stroke={cutC} strokeWidth={lw + (cutC === VIO ? 2 : 0)} opacity={cut} />}
      {cut2P > 0 && <line {...seg(T, R, cut2P)} stroke={VIO} strokeWidth={lw + 2} />}
      {pulseCut > 0 && <line {...seg(L, Bo)} stroke={GRN} strokeWidth={lw + 6} opacity={pulseCut} />}
      {children?.(P)}
    </svg>
  );
};

export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; o?: number }> = ({ x, y, w, size, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    A square has both diagonals drawn, and a segment joins the midpoints of its left and bottom sides, as shown. How many triangles are in the figure?
  </div>
);

export const CHOICES = [8, 9, 10, 11, 12];
export const ChipRow: React.FC<{ x: number; y: number; show: (i: number) => number; good?: number; goodAt?: number; size?: number }> = ({ x, y, show, good = -1, goodAt = 1e9, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const g = i === good ? ease(f, goodAt, 10) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, show(i), 10), background: g > 0.5 ? C.green : C.card, color: g > 0.5 ? '#fff' : INK, border: `4px solid ${g > 0.5 ? C.green : C.line}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: g > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A label pill: coloured outline, ink text. */
export const Tag: React.FC<{ x: number; y: number; start: number; c?: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, c = VIO, size = 46, solid, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 10), background: solid ? c : C.card, color: solid ? '#fff' : INK, border: `5px solid ${c}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 800 }}>{children}</div>
  );
};

/** Big "×n" counter with a label above. */
export const Counter: React.FC<{ x: number; y: number; n: number; label: string; c?: string }> = ({ x, y, n, label, c = GRN }) =>
  n <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{label}</div>
      <div style={{ fontSize: 150, fontWeight: 900, color: c, lineHeight: 1.05 }}>×{n}</div>
    </div>
  );
