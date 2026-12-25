import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-arrows-to-group-leaders';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const G1 = '#f59f0a';
export const G2 = '#3c83f6';
export const G3 = '#e0489b';
export const GOLD = '#f5b50a';

// ---------------------------------------------------------------- number line with arrows
export type Disc = { op?: number; tint?: string; lead?: number; circ?: number; halo?: number; plain?: boolean };
export type Arr = { a: number; b: number; t: number; col?: string; op?: number; dash?: boolean; glow?: number; gc?: string; out?: number };
export type Geo = { n: number; x0: number; dx: number; y: number; r: number };
export const E5: Geo = { n: 5, x0: 180, dx: 190, y: 560, r: 46 };
export const E6: Geo = { n: 6, x0: 150, dx: 165, y: 560, r: 42 };
export const DX = (g: Geo, k: number) => g.x0 + g.dx * (k - 1);

const Crown: React.FC<{ cx: number; cy: number; s: number }> = ({ cx, cy, s }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <path d="M-24 34 L-28 4 L-12 18 L0 -2 L12 18 L28 4 L24 34 Z" fill={GOLD} stroke="#c98d00" strokeWidth={3} strokeLinejoin="round" />
  </g>
);

const Arrow: React.FC<{ g: Geo; v: Arr }> = ({ g, v }) => {
  const f = useCurrentFrame();
  const { a, b, t, col = C.violet, op = 1, dash, glow = NEVER, gc = G1, out = NEVER } = v;
  const r = g.r;
  const xa = DX(g, a);
  const xb = DX(g, b);
  const y = g.y - r * 0.95;
  const gl = ease(f, glow, 8);
  const color = gl > 0.5 ? gc : col;
  const sw = r * 0.09 * (1 + 0.7 * gl);
  let d: string;
  let ex: number;
  let cx: number;
  let cy: number;
  if (a === b) {
    ex = xa + r * 0.4;
    cx = xa + r * 1.15;
    cy = y - r * 1.9;
    d = `M ${xa - r * 0.4} ${y} C ${xa - r * 1.15} ${y - r * 1.9}, ${cx} ${cy}, ${ex} ${y}`;
  } else {
    const sx = xa + (b < a ? -r * 0.3 : r * 0.3);
    ex = xb + (b < a ? r * 0.3 : -r * 0.3);
    const dist = Math.abs(xa - xb);
    cx = (sx + ex) / 2;
    cy = y - 2 * 0.45 * dist;
    d = `M ${sx} ${y} Q ${cx} ${cy} ${ex} ${y}`;
  }
  const p = dash ? 1 : ease(f, t, 18);
  const o = op * (dash ? ease(f, t, 12) : 1) * (1 - ease(f, out, 10));
  if (o <= 0.01 || p <= 0) return null;
  const vx = ex - cx;
  const vy = y - cy;
  const L = Math.hypot(vx, vy);
  const ux = vx / L;
  const uy = vy / L;
  const hl = r * 0.55;
  const hw = r * 0.3;
  const head = `${ex},${y} ${ex - ux * hl - uy * hw},${y - uy * hl + ux * hw} ${ex - ux * hl + uy * hw},${y - uy * hl - ux * hw}`;
  return (
    <g opacity={o}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash ? '0.025 0.02' : '1 1'} strokeDashoffset={dash ? 0 : 1 - p} />
      <polygon points={head} fill={color} opacity={dash ? 1 : ease(f, t + 15, 5)} />
    </g>
  );
};

export const NumLine: React.FC<{ g: Geo; discs?: Disc[]; arrows?: Arr[]; ids?: number[] }> = ({ g, discs = [], arrows = [], ids }) => {
  const f = useCurrentFrame();
  const r = g.r;
  const list = ids ?? Array.from({ length: g.n }, (_, i) => i + 1);
  return (
    <>
      {arrows.map((v, i) => <Arrow key={i} g={g} v={v} />)}
      {list.map((k) => {
        const d = discs[k - 1] ?? {};
        const lead = d.lead !== undefined ? ease(f, d.lead, 8) : 0;
        const isL = lead > 0.5;
        const cp = d.lead !== undefined ? 1 + 0.15 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - d.lead) / 14))) : 1;
        const x = DX(g, k);
        const tint = d.tint;
        const halo = d.halo !== undefined ? ease(f, d.halo, 10) : 0;
        const circ = d.circ !== undefined ? ease(f, d.circ, 10) : 0;
        return (
          <g key={k} opacity={d.op ?? 1}>
            {halo > 0 && <circle cx={x} cy={g.y} r={r + 14 * halo} fill="none" stroke={C.primary} strokeWidth={r * 0.14} opacity={halo * (0.55 + 0.3 * Math.sin(f / 5))} />}
            <circle cx={x} cy={g.y} r={r * cp} fill={isL ? C.primary : tint ? `${tint}33` : '#fff'} stroke={tint ?? '#9aa1b2'} strokeWidth={tint ? r * 0.14 : r * 0.08} />
            <text x={x} y={g.y + r * 0.04} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.2} fontWeight={900} fill={isL ? '#fff' : C.ink}>{k}</text>
            {circ > 0 && <circle cx={x} cy={g.y} r={r + 13} fill="none" stroke={C.ink} strokeWidth={r * 0.1} strokeDasharray="10 8" opacity={circ} />}
            {isL && <Crown cx={x} cy={g.y + r + 18} s={(r / 46) * lead * cp} />}
          </g>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- HTML helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; tex?: string; center?: boolean; children?: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, tex, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : C.ink, border: `4px solid ${color}`, borderRadius: 999, padding: '2px 26px', fontSize: size, fontWeight: 900 }}>
      {tex ? <Tex tex={tex} size={size} /> : children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 72 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------------------------------------------------------------- question card + choices
export const CHOICES = ['32', '42', '52', '120', '196'];

export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light?: (i: number) => number }> = ({ x, y, size = 60, w = 1700, gap = 22, show, light = () => NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        return (
          <div key={i} style={{ opacity: o * (0.6 + 0.4 * lit), background: '#fff', border: `5px solid ${lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 ? C.violet : C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

const Set5 = '\\{1,2,3,4,5\\}';
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m1?: number; m2?: number }> = ({ x, y, w, size = 52, m1 = NEVER, m2 = NEVER }) => {
  const f = useCurrentFrame();
  const a = ease(f, m1, 18);
  const b = ease(f, m2, 18);
  const hl = (p: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={fadeUp(f, 0)}>How many functions <Tex tex="f" size={size + 6} /> from <Tex tex={Set5} size={size + 6} /> to <Tex tex={Set5} size={size + 6} /> satisfy both</div>
      <div style={fadeUp(f, 0)}><span style={hl(a)}><Tex tex={'f(x)\\le x'} size={size + 6} /></span> and <span style={hl(b)}><Tex tex={'f(f(x))=f(x)'} size={size + 6} /></span> for every <Tex tex="x" size={size + 6} />?</div>
    </div>
  );
};
