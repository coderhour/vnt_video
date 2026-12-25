import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-growing-odd-moves';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const GREY = '#9aa1b0';
export const RIGHT = '#0cc281';
export const UP = '#7b61ff';
export const HOLE = '#ef4343';
export const ANS = '#21c45d';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 960, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Red circle with a cross, or green with a check, popping in at `start`. */
export const Mk: React.FC<{ x: number; y: number; ok?: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};


export const CHOICES = ['51', '97', '99', '100', '101'];
export const Choices: React.FC<{ x: number; y: number; size?: number; show: number; light?: (i: number) => number; markC?: number }> = ({ x, y, size = 56, show, light, markC = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: o }}>
      {CHOICES.map((c, i) => {
        const lit = light ? ease(f, light(i), 8) : 0;
        const mk = i === 2 ? ease(f, markC, 10) : 0;
        const col = mk > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ opacity: 0.55 + 0.45 * Math.max(lit, mk), background: mk > 0 ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${lit > 0 || mk > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 10, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 || mk > 0 ? col : C.muted, fontSize: Math.max(48, size * 0.8) }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; goalT?: number }> = ({ x, y, w, size = 42, goalT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, goalT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>A robot starts at <Tex tex="(0,0)" size={size + 8} /> and makes <Tex tex="10" size={size + 8} /> moves. On its <Tex tex="k" size={size + 8} />th move it goes <Tex tex="2k-1" size={size + 8} /> units, either right or up (it chooses each time).</div>
      <div><span style={{ background: `rgba(245,159,10,${0.35 * g})`, borderRadius: 10, padding: '0 8px', fontWeight: 900 }}>How many different points</span> can the robot end at?</div>
    </div>
  );
};

/** ---- street grid: P(x, y) = (180 + 6.8x, 820 - 6.8y) ---- */
export const px = (x: number) => 180 + 6.8 * x;
export const py = (y: number) => 820 - 6.8 * y;
export const ROUTE: [number, number][] = [[0, 0], [1, 0], [1, 3], [6, 3], [6, 10], [15, 10], [15, 21], [28, 21], [28, 36], [45, 36], [45, 55]];
export const Street: React.FC<{ op?: number; labels?: boolean }> = ({ op = 1, labels = true }) => (
  <g opacity={op}>
    <rect x={180} y={140} width={680} height={680} fill="#fff" stroke={C.line} strokeWidth={3} />
    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
      <g key={i} stroke={C.line} strokeWidth={2}>
        <line x1={px(i * 10)} y1={140} x2={px(i * 10)} y2={820} />
        <line x1={180} y1={py(i * 10)} x2={860} y2={py(i * 10)} />
      </g>
    ))}
    <line x1={180} y1={820} x2={870} y2={820} stroke={GREY} strokeWidth={5} />
    <line x1={180} y1={820} x2={180} y2={130} stroke={GREY} strokeWidth={5} />
    {labels && (
      <g fontSize={48} fontWeight={800} fill={C.muted}>
        <text x={852} y={800} textAnchor="end">100</text>
        <text x={140} y={832} textAnchor="end">0</text>
        <text x={140} y={165} textAnchor="end">100</text>
      </g>
    )}
  </g>
);
/** Route drawn up to progress p (0..n segments), right moves green, up moves purple. */
export const Route: React.FC<{ pts?: [number, number][]; p: number; w?: number; X?: (x: number) => number; Y?: (y: number) => number }> = ({ pts = ROUTE, p, w = 9, X = px, Y = py }) => (
  <g strokeWidth={w} strokeLinecap="round" fill="none">
    {pts.slice(1).map((q, i) => {
      const a = pts[i];
      const t = Math.max(0, Math.min(1, p - i));
      if (t <= 0) return null;
      const x2 = a[0] + (q[0] - a[0]) * t;
      const y2 = a[1] + (q[1] - a[1]) * t;
      return <line key={i} x1={X(a[0])} y1={Y(a[1])} x2={X(x2)} y2={Y(y2)} stroke={q[0] !== a[0] ? RIGHT : UP} />;
    })}
  </g>
);
export const routePos = (pts: [number, number][], p: number): [number, number] => {
  const i = Math.max(0, Math.min(pts.length - 2, Math.floor(p)));
  const t = Math.max(0, Math.min(1, p - i));
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
};
export const Robot: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-20} y={-24} width={40} height={36} rx={9} fill={C.blue} stroke="#fff" strokeWidth={4} />
    <circle cx={-8} cy={-9} r={5} fill="#fff" /><circle cx={8} cy={-9} r={5} fill="#fff" />
    <line x1={0} y1={-24} x2={0} y2={-36} stroke={C.blue} strokeWidth={4} /><circle cx={0} cy={-38} r={5} fill={C.red} />
  </g>
);

/** ---- tiles ---- */
export type Tile = { n: number | string; col: string; hole?: boolean; op?: number; sc?: number };
export const TileBox: React.FC<{ x: number; y: number; t: Tile; w?: number }> = ({ x, y, t, w = 78 }) => {
  const o = t.op ?? 1;
  if (o <= 0) return null;
  const s = String(t.n);
  const fs = t.hole ? 44 : w < 40 ? 0 : 48;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${t.sc ?? 1})`}>
      {t.hole ? <rect x={-w / 2} y={-w / 2} width={w} height={w} rx={14} fill="none" stroke={HOLE} strokeWidth={6} strokeDasharray="12 8" /> : <rect x={-w / 2} y={-w / 2} width={w} height={w} rx={14} fill={t.col} />}
      <text y={3} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={t.hole ? HOLE : '#fff'}>{s}</text>
    </g>
  );
};
export const tx = (t: number) => 256 + 88 * t;

/** Long bar cell: X(t) = 180 + 15.6 t, cells 15.6 wide */
export const bx = (t: number) => 180 + 15.6 * t;
export const Cells: React.FC<{ from: number; to: number; y: number; col: string; holes?: number[]; op?: number; h?: number }> = ({ from, to, y, col, holes = [], op = 1, h = 80 }) => (
  <g opacity={op}>
    {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((t) =>
      holes.includes(t) ? <rect key={t} x={bx(t) + 1} y={y + 1} width={13.6} height={h - 2} fill="none" stroke={HOLE} strokeWidth={3} strokeDasharray="6 4" /> : <rect key={t} x={bx(t)} y={y} width={15.6} height={h} fill={col} stroke="#fff" strokeWidth={1.5} />,
    )}
  </g>
);
export { fadeUp };
