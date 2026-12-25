import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-root-and-its-square';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// colours of the brief: r purple, s / r² green, b orange, c blue, red = traps / too big
export const R = C.violet, S = C.primary, B = C.amber, CC = C.blue;
/** KaTeX colour helper. */
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; strike?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, strike, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, textDecoration: strike ? 'line-through' : undefined, textDecorationThickness: strike ? 6 : undefined }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center'; box?: string }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center', box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <span style={box ? { display: 'inline-block', border: `6px solid ${box}`, borderRadius: 24, padding: '4px 30px', background: '#fff' } : undefined}><Tex tex={tex} size={size} color={color} /></span>
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const c = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={c} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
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

// ---------------------------------------------------------------- GRID: b across, c UP, 0..100 at 5.6 px per unit
export const GX = (b: number) => 1180 + 5.6 * b;
export const GY = (c: number) => 800 - 5.6 * c;
export const PAIRS = [
  { r: 1, b: 2, c: 1, lx: 1420, ly: 762, ok: true },
  { r: 2, b: 6, c: 8, lx: 1250, ly: 725, ok: true },
  { r: 3, b: 12, c: 27, lx: 1275, ly: 645, ok: true },
  { r: 4, b: 20, c: 64, lx: 1320, ly: 442, ok: true },
  { r: 5, b: 30, c: 125, lx: 1376, ly: 100, ok: false },
];

/** The plot square; `dots[i]` = the frame pair i appears (omit for none). */
export const Grid: React.FC<{ dots?: number[]; labels?: boolean }> = ({ dots = [], labels = true }) => {
  const f = useCurrentFrame();
  const ticks = [10, 20, 30, 40, 50, 60, 70, 80, 90];
  return (
    <g>
      <rect x={GX(0)} y={GY(100)} width={560} height={560} rx={6} fill="#fff" stroke={C.line} strokeWidth={4} />
      {ticks.map((k) => <line key={'v' + k} x1={GX(k)} y1={GY(0)} x2={GX(k)} y2={GY(100)} stroke={C.line} strokeWidth={2} />)}
      {ticks.map((k) => <line key={'h' + k} x1={GX(0)} y1={GY(k)} x2={GX(100)} y2={GY(k)} stroke={C.line} strokeWidth={2} />)}
      <line x1={GX(0)} y1={GY(0)} x2={GX(100)} y2={GY(0)} stroke={C.muted} strokeWidth={4} />
      <line x1={GX(0)} y1={GY(0)} x2={GX(0)} y2={GY(100)} stroke={C.muted} strokeWidth={4} />
      <text x={GX(100)} y={GY(0) + 46} textAnchor="end" fontSize={40} fontWeight={800} fill={C.muted}>100</text>
      <text x={GX(0) - 12} y={GY(100) + 40} textAnchor="end" fontSize={40} fontWeight={800} fill={C.muted}>100</text>
      <text x={GX(50)} y={GY(0) + 46} textAnchor="middle" fontSize={44} fontWeight={900} fill={B}>b</text>
      <text x={GX(0) - 30} y={GY(50) + 14} textAnchor="middle" fontSize={44} fontWeight={900} fill={CC}>c</text>
      {PAIRS.map((p, i) => {
        const a = ease(f, dots[i] ?? NEVER, 10);
        if (a <= 0) return null;
        const colr = p.ok ? R : C.red;
        return (
          <g key={i} opacity={a}>
            <line x1={GX(p.b)} y1={GY(p.c)} x2={p.lx - 6} y2={p.ly} stroke={colr} strokeWidth={3} />
            <circle cx={GX(p.b)} cy={GY(p.c)} r={10 * (0.4 + 0.6 * a)} fill={colr} stroke="#fff" strokeWidth={3} />
            {labels && <text x={p.lx} y={p.ly + 17} fontSize={48} fontWeight={900} fill={colr}>({p.b}, {p.c})</text>}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- TABLE: r | b = r + r² | c = r³ | ok?
export const TX = { r: 150, b: 400, c: 660, ok: 890 };
export type Row = { r: number; b: number; c: number; ok: boolean; start: number; end?: number };
export const TableHead: React.FC<{ y: number; start: number; end?: number }> = ({ y, start, end }) => (
  <>
    <Lbl x={TX.r} y={y} w={140} align="center" size={50} color={R} start={start} end={end}>r</Lbl>
    <Lbl x={TX.b} y={y} w={300} align="center" size={50} color={B} start={start} end={end}>b = r + r²</Lbl>
    <Lbl x={TX.c} y={y} w={240} align="center" size={50} color={CC} start={start} end={end}>c = r³</Lbl>
    <Lbl x={TX.ok} y={y} w={140} align="center" size={50} color={C.muted} start={start} end={end}>ok?</Lbl>
  </>
);
export const TableRow: React.FC<{ y: number; row: Row }> = ({ y, row }) => (
  <>
    <Lbl x={TX.r} y={y} w={140} align="center" size={56} color={R} start={row.start} end={row.end}>{row.r}</Lbl>
    <Lbl x={TX.b} y={y} w={300} align="center" size={56} color={B} start={row.start + 4} end={row.end}>{row.b}</Lbl>
    <Lbl x={TX.c} y={y} w={240} align="center" size={56} color={row.ok ? CC : C.red} start={row.start + 8} end={row.end}>{row.c}</Lbl>
    <Mk x={TX.ok - 28} y={y + 2} ok={row.ok} start={row.start + 14} size={56} />
  </>
);
export const ROWS = [1, 2, 3, 4, 5].map((r) => ({ r, b: r + r * r, c: r ** 3, ok: r ** 3 <= 100 }));
export const rowY = (i: number, y0 = 340) => y0 + 90 * i;

// ---------------------------------------------------------------- question card + choices
export const CHOICES = ['2', '3', '4', '5', '9'];
export const Choices5: React.FC<{ x: number; y: number; light?: (i: number) => number; markC?: number }> = ({ x, y, light = () => NEVER, markC = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 28 }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, light(i), 8);
        const mk = i === 2 ? ease(f, markC, 10) : 0;
        const colr = mk > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.05 * Math.max(lit, mk)})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 || mk > 0 ? colr : C.line}`, borderRadius: 20, padding: '8px 34px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 60, fontWeight: 900 }}>
            <span style={{ color: lit > 0 || mk > 0 ? colr : C.muted, fontSize: 44 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: number[] }> = ({ x, y, w, size = 52, marks = [NEVER, NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>For how many ordered pairs <Tex tex="(b,c)" size={size} /> of integers with <Mark on={marks[1]}><Tex tex="1\le b\le 100" size={size} /> and <Tex tex="1\le c\le 100" size={size} /></Mark></div>
    <div>does <Mark on={marks[0]}><Tex tex="x^2-bx+c=0" size={size} /></Mark> have real roots <Tex tex="r" size={size} /> and <Tex tex="s" size={size} />,</div>
    <div><Mark on={marks[3]}>not necessarily different</Mark>, with <Mark on={marks[2]}><Tex tex={'s=r^2'} size={size} /></Mark>?</div>
  </div>
);
