import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, GRN, Lbl, PINK, Tex, VIO } from './parts';

/** Circle outline (px). p = 0..1 draws it on. */
export const Circ: React.FC<{ c: Pt; r: number; p?: number; color?: string; w?: number; o?: number }> = ({ c, r, p = 1, color = C.ink, w = 4, o = 1 }) =>
  p <= 0 || o <= 0 ? null : (
    <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${c[0]} ${c[1]})`} />
  );

/** Arc of a circle centre c, radius r, from maths angle a0 up to a1 (counter-clockwise). */
export const CircArc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; w?: number; o?: number }> = ({ c, r, a0, a1, color, w = 12, o = 1 }) => {
  if (o <= 0) return null;
  const P = (a: number): Pt => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];
  const s = P(a0);
  const e = P(a1);
  const span = (((a1 - a0) % 360) + 360) % 360;
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 ${span > 180 ? 1 : 0} 0 ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Angle marks at V between the rays to X and Y (px points): n concentric arcs on the smaller angle. */
export const AngArc: React.FC<{ V: Pt; X: Pt; Y: Pt; r?: number; n?: number; color?: string; w?: number; o?: number }> = ({ V, X, Y, r = 46, n = 1, color = C.ink, w = 5, o = 1 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(X[1] - V[1], X[0] - V[0]);
  const a2 = Math.atan2(Y[1] - V[1], Y[0] - V[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const sweep = d > 0 ? 1 : 0;
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const rr = r + i * 12;
        const s: Pt = [V[0] + rr * Math.cos(a1), V[1] + rr * Math.sin(a1)];
        const e: Pt = [V[0] + rr * Math.cos(a2), V[1] + rr * Math.sin(a2)];
        return <path key={i} d={`M ${s[0]} ${s[1]} A ${rr} ${rr} 0 0 ${sweep} ${e[0]} ${e[1]}`} />;
      })}
    </g>
  );
};

/** Bracket from a to b, pushed `off` px to the left of a->b (negative = right), with an optional label. */
export const Bracket: React.FC<{ a: Pt; b: Pt; off?: number; color: string; label?: string; size?: number; o?: number; w?: number; lab?: number }> = ({ a, b, off = 34, color, label, size = 48, o = 1, w = 6, lab = 38 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Pt = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len]; // screen "left" of a->b
  const a2: Pt = [a[0] + n[0] * off, a[1] + n[1] * off];
  const b2: Pt = [b[0] + n[0] * off, b[1] + n[1] * off];
  const t = (p: Pt, s: number): Pt => [p[0] - n[0] * s, p[1] - n[1] * s];
  const sg = off >= 0 ? 1 : -1;
  const labm = Math.abs(lab);
  const lp: Pt = [(a2[0] + b2[0]) / 2 + n[0] * labm * sg, (a2[1] + b2[1]) / 2 + n[1] * labm * sg];
  return (
    <g opacity={o}>
      <path d={`M ${t(a2, 12 * sg)} L ${t(a2, -12 * sg)} M ${a2} L ${b2} M ${t(b2, 12 * sg)} L ${t(b2, -12 * sg)}`.replace(/,/g, ' ')} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
      {label && <Lbl p={lp} text={label} color={color} size={size} />}
    </g>
  );
};

/** A labelled dot. */
export const PL: React.FC<{ p: Pt; name: string; dx?: number; dy?: number; color?: string; size?: number; o?: number; dot?: boolean; r?: number }> = ({ p, name, dx = 0, dy = 0, color = C.ink, size = 48, o = 1, dot = true, r = 10 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {dot && <circle cx={p[0]} cy={p[1]} r={r} fill={C.ink} />}
      <Lbl p={[p[0] + dx, p[1] + dy]} text={name} color={color} size={size} />
    </g>
  );

/** Tex centred on a pixel point (HTML over the stage). */
export const TexAt: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number; bg?: boolean; z?: number }> = ({ p, tex, size = 48, color = C.ink, o = 1, bg = false, z }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity: o, zIndex: z, ...(bg && { background: 'rgba(246,247,251,0.92)', borderRadius: 14, padding: '0 10px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** White card on the right panel with a fade-up. */
export const Card: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode; size?: number }> = ({ x, y, w, start, children, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.28, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

export const Line: React.FC<{ start: number; children: React.ReactNode; color?: string }> = ({ start, children, color }) => {
  const f = useCurrentFrame();
  return <div style={{ ...fadeUp(f, start), color, marginTop: 4 }}>{children}</div>;
};

export type Choice = { node: React.ReactNode; start: number; right?: number; wrong?: number; tag?: React.ReactNode; tagStart?: number; tagDy?: number; tagDx?: number };
/** A row of answer choices (letters A-E); right = frame it turns green, wrong = frame it turns red, with a tag underneath. */
export const ChoiceRow: React.FC<{ x: number; y: number; items: Choice[]; gap?: number; out?: number; minW?: number; tagSize?: number }> = ({ x, y, items, gap = 18, out, minW = 120, tagSize = 30 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: fo }}>
      {items.map((c, i) => {
        const wr = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const rt = c.right === undefined ? 0 : ease(f, c.right, 8);
        const bg = rt > 0 ? C.green : wr > 0 ? C.red : C.card;
        const fg = rt > 0 || wr > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '8px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', minWidth: minW, boxSizing: 'border-box', justifyContent: 'center' }}>
            <span style={{ opacity: 0.6, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.node}
            {c.tag && (
              <div style={{ position: 'absolute', left: -14, right: -14, top: '100%', marginTop: 6 + (c.tagDy ?? 0), transform: `translateX(${c.tagDx ?? 0}px)`, textAlign: 'center', fontSize: tagSize, fontWeight: 800, lineHeight: 1.1, whiteSpace: 'nowrap', color: C.red, opacity: ease(f, c.tagStart ?? 0, 8) }}>{c.tag}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Little pictures of the three cases: inside / outside / tangent. */
export const Icon: React.FC<{ kind: 'in' | 'out' | 'tan'; size?: number; o?: number }> = ({ kind, size = 170, o = 1 }) => {
  const s = size / 170;
  return (
    <svg width={size} height={size} viewBox="0 0 170 170" style={{ opacity: o }}>
      <g transform={`scale(1)`}>
        {kind === 'in' && (
          <>
            <circle cx={85} cy={85} r={68} fill="none" stroke={C.ink} strokeWidth={5} />
            <line x1={20} y1={72} x2={150} y2={96} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
            <line x1={62} y1={26} x2={104} y2={146} stroke={VIO} strokeWidth={7} strokeLinecap="round" />
            <circle cx={80} cy={84} r={7} fill={C.ink} />
          </>
        )}
        {kind === 'out' && (
          <>
            <circle cx={112} cy={85} r={52} fill="none" stroke={C.ink} strokeWidth={5} />
            <line x1={6} y1={104} x2={158} y2={70} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
            <line x1={6} y1={104} x2={150} y2={134} stroke={VIO} strokeWidth={7} strokeLinecap="round" />
            <circle cx={6} cy={104} r={7} fill={C.ink} />
          </>
        )}
        {kind === 'tan' && (
          <>
            <circle cx={112} cy={85} r={52} fill="none" stroke={C.ink} strokeWidth={5} />
            <line x1={6} y1={118} x2={158} y2={85} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
            <line x1={6} y1={118} x2={90} y2={40} stroke={AMB} strokeWidth={7} strokeLinecap="round" />
            <circle cx={6} cy={118} r={7} fill={C.ink} />
          </>
        )}
      </g>
      <text x={0} y={0} fontFamily={NUNITO} fontSize={s} />
    </svg>
  );
};

export const NotToScale: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: 28, fontWeight: 700, color: C.muted, fontStyle: 'italic' }}>not to scale</div>
);

export { PINK };
