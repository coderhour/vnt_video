import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-three-corners-same-size';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pls = (f: number, a: number, len = 40) => Math.sin(Math.min(1, Math.max(0, (f - a) / len)) * Math.PI);

export const GREEN = '#0cc281';
export const PURPLE = '#7b61ff';
export const AMBER = '#f5b800';
export const AMBER_D = '#8a5a00';
export const BLUE = '#3c83f6';
export const RED = C.red;

export type XY = [number, number];
export type G = { A: XY; B: XY; C: XY; D: XY; E: XY; F: XY };
export const MAIN: G = { A: [120, 750], B: [900, 750], C: [900, 230], D: [120, 230], E: [900, 551], F: [418, 230] };
export const VAR: G = { A: [120, 750], B: [770, 750], C: [770, 230], D: [120, 230], E: [770, 611], F: [294, 230] };
export const mid = (p: XY, q: XY): XY => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
export const cen = (p: XY[]): XY => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
export const lerp2 = (p: XY, q: XY, t: number): XY => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export const tris = (g: G) => ({ abe: [g.A, g.B, g.E], ecf: [g.E, g.C, g.F], fda: [g.F, g.D, g.A], aef: [g.A, g.E, g.F] }) as Record<K, XY[]>;
export type K = 'abe' | 'ecf' | 'fda' | 'aef';
export const KEYS: K[] = ['abe', 'ecf', 'fda', 'aef'];
export const COL: Record<K, string> = { abe: GREEN, ecf: AMBER, fda: PURPLE, aef: BLUE };
export const COLD: Record<K, string> = { abe: '#07845a', ecf: AMBER_D, fda: '#4b35c9', aef: '#1f5fd0' };
export const pts = (p: XY[]) => p.map((q) => q.join(',')).join(' ');
export const rot = (p: XY[], c: XY, th: number): XY[] =>
  p.map(([x, y]) => [c[0] + (x - c[0]) * Math.cos(th) - (y - c[1]) * Math.sin(th), c[1] + (x - c[0]) * Math.sin(th) + (y - c[1]) * Math.cos(th)]);

export const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{children}</svg>
);

export const Tx: React.FC<{ x: number; y: number; start?: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start = 0, end, color = C.ink, size = 56, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={o}>{children}</text>;
};

export const Seg: React.FC<{ a: XY; b: XY; color: string; w?: number; start: number; end?: number; dur?: number; dash?: string }> = ({ a, b, color, w = 10, start, end, dur = 14, dash }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (p <= 0 || o <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

/** n tick marks across the middle of a-b */
export const Tick: React.FC<{ a: XY; b: XY; n?: number; color: string; start: number }> = ({ a, b, n = 1, color, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
  const ux = dx / l, uy = dy / l, c = mid(a, b);
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const k = (i - (n - 1) / 2) * 16, px = c[0] + ux * k, py = c[1] + uy * k;
        return <line key={i} x1={px + uy * 16} y1={py - ux * 16} x2={px - uy * 16} y2={py + ux * 16} />;
      })}
    </g>
  );
};

/** bracket from a to b, shifted by off; label placed at (lx, ly) */
export const Bk: React.FC<{ a: XY; b: XY; off: XY; color: string; start: number; end?: number; label?: string; lx?: number; ly?: number; size?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ a, b, off, color, start, end, label, lx = 0, ly = 0, size = 52, anchor = 'middle' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const l = Math.hypot(...off), cx = (off[0] / l) * -12, cy = (off[1] / l) * -12;
  const ax = a[0] + off[0], ay = a[1] + off[1], bx = b[0] + off[0], by = b[1] + off[1];
  return (
    <g opacity={o}>
      <path d={`M${ax + cx},${ay + cy} L${ax},${ay} L${bx},${by} L${bx + cx},${by + cy}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      {label && <Tx x={lx} y={ly} color={color} size={size} anchor={anchor}>{label}</Tx>}
    </g>
  );
};

export type Fa = Partial<Record<K, number>>;
/** The card figure in 780x520-ish px, y down. Corner fills `fa`, dashed cuts, dots, letters, sides. */
export const Fig: React.FC<{ g: G; tf?: string; fa?: Fa; letters?: number; dots?: number; cuts?: number; sides?: number; sv?: [string, string]; lift?: number; children?: React.ReactNode }> = ({ g, tf, fa = {}, letters = 1, dots = 1, cuts = 0, sides = 1, sv = ['6', '4'], lift = 0, children }) => {
  const T = tris(g);
  const ca = cen(T.aef);
  const lab = (t: string, x: number, y: number, o: number) => o > 0 && <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={54} fontWeight={900} fill={C.ink} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={o}>{t}</text>;
  const w = g.B[0] - g.A[0];
  return (
    <g transform={tf}>
      {KEYS.map((k) => {
        const o = fa[k] ?? 0;
        if (o <= 0) return null;
        const c = cen(T[k]);
        let d = [0, 0];
        if (lift && k !== 'aef') { const v = [c[0] - ca[0], c[1] - ca[1]]; const l = Math.hypot(v[0], v[1]); d = [(v[0] / l) * lift, (v[1] / l) * lift]; }
        return <polygon key={k} points={pts(T[k].map((p) => [p[0] + d[0], p[1] + d[1]] as XY))} fill={COL[k]} fillOpacity={o} stroke={COLD[k]} strokeOpacity={Math.min(1, o * 3)} strokeWidth={6} strokeLinejoin="round" />;
      })}
      <rect x={g.D[0]} y={g.D[1]} width={w} height={g.A[1] - g.D[1]} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {cuts > 0 && (
        <g stroke={C.ink} strokeWidth={5} strokeDasharray="14 11" opacity={0.7 * cuts} fill="none">
          <polygon points={pts(T.aef)} strokeLinejoin="round" />
        </g>
      )}
      {dots > 0 && [g.E, g.F].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={13 * Math.min(1.2, dots)} fill={C.ink} stroke="#fff" strokeWidth={3} opacity={Math.min(1, dots)} />)}
      {letters > 0 && (
        <>
          {lab('A', g.A[0] - 48, g.A[1] + 45, letters)}
          {lab('B', g.B[0] + 28, g.B[1] + 45, letters)}
          {lab('C', g.C[0] + 28, g.C[1] - 28, letters)}
          {lab('D', g.D[0] - 48, g.D[1] - 28, letters)}
          {dots > 0 && lab('E', g.E[0] + 36, g.E[1] + 14, Math.min(1, dots))}
          {dots > 0 && lab('F', g.F[0] + 4, g.F[1] - 38, Math.min(1, dots))}
        </>
      )}
      {sides > 0 && (
        <>
          {lab(sv[0], (g.A[0] + g.B[0]) / 2, g.A[1] + 66, sides)}
          {lab(sv[1], g.B[0] + 56, 400, sides)}
        </>
      )}
      {children}
    </g>
  );
};

// ---------------------------------------------------------------- html bits
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translate(-50%,-50%) ' : ''}translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '2px 22px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; glow?: number }> = ({ x, y, tex, start, end, size = 54, color, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : pls(f, glow, 30);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, transformOrigin: 'left center' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 44, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.35, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>{children}</div>
  );
};
export const Reveal: React.FC<{ x: number; y: number; w: number; start: number; chimeAt: number; children: React.ReactNode }> = ({ x, y, w, start, chimeAt, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, background: C.green, color: '#fff', borderRadius: 28, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900 }}>{children}</div>
      )}
    </>
  );
};

export const CH = ['18-6\\sqrt5', '18\\sqrt5-30', '12\\sqrt5-12', '30-6\\sqrt5', '6\\sqrt5+6'];
export const Choice: React.FC<{ x: number; y: number; i: number; o?: number; w?: number; size?: number; border?: string; bg?: string }> = ({ x, y, i, o = 1, w = 400, size = 48, border = C.line, bg = '#fff' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: 80, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 20, padding: '0 22px', background: bg, border: `5px solid ${border}`, borderRadius: 20, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
    <span style={{ fontSize: 40, fontWeight: 900, color: C.muted, width: 40 }}>{'ABCDE'[i]}</span>
    <Tex tex={CH[i]} size={size} />
  </div>
);
export const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; col?: boolean; w?: number; gap?: number; border?: (i: number) => string | undefined; bg?: (i: number) => string | undefined }> = ({ x, y, start, col, w = 420, gap = 90, border, bg }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((_, i) => (
        <Choice key={i} i={i} x={col ? x : x + (i % 2) * (w + 24)} y={col ? y + i * gap : y + Math.floor(i / 2) * gap} w={w} o={ease(f, start(i), 10)} border={border?.(i)} bg={bg?.(i)} />
      ))}
    </>
  );
};
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean }> = ({ x, y, w, size, variant }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {variant
      ? 'Now AB = 5 and BC = 4. E is on BC and F is on CD. Triangles ABE and FDA have equal areas, but ECF has twice that area. What is the area of triangle AEF?'
      : 'Rectangle ABCD has AB = 6 and BC = 4. Point E is on side BC and point F is on side CD so that triangles ABE, ECF and FDA all have the same area. What is the area of triangle AEF?'}
  </div>
);

/** the two bars of equal fraction x (0.382 of their own length) */
export const Bars: React.FC<{ start: number; lit?: number; pill?: number }> = ({ start, lit = 0, pill }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 26);
  if (p <= 0) return null;
  const fx = 0.382, x0 = 1150;
  const bars = [{ y: 580, len: 400, col: GREEN, lab: '4' }, { y: 700, len: 600, col: PURPLE, lab: '6' }];
  return (
    <g opacity={Math.min(1, p * 3)}>
      {bars.map((b) => (
        <g key={b.lab}>
          <rect x={x0} y={b.y} width={b.len} height={46} rx={10} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <rect x={x0} y={b.y} width={b.len * fx * p} height={46} rx={10} fill={b.col} />
          <rect x={x0 + b.len * fx} y={b.y} width={b.len * (1 - fx)} height={46} rx={10} fill={AMBER} fillOpacity={0.5 * lit} stroke={AMBER_D} strokeOpacity={lit} strokeWidth={5} />
          <Tx x={x0 - 24} y={b.y + 23} anchor="end" size={52}>{b.lab}</Tx>
          <Tx x={x0 + (b.len * fx) / 2} y={b.y - 26} size={48} color={b.col} start={start + 20}>x</Tx>
          {lit > 0 && <Tx x={x0 + b.len * fx + (b.len * (1 - fx)) / 2} y={b.y - 26} size={44} color={AMBER_D} start={start}>1 − x</Tx>}
        </g>
      ))}
      {pill !== undefined && <Tx x={x0 + 300} y={815} size={44} color={C.violet} start={pill}>same fraction x of its own side</Tx>}
    </g>
  );
};
export { ease, fadeUp };
