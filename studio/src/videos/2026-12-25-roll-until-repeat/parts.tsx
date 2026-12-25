import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-25-roll-until-repeat';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
/** Eased value through keyframes [frame, value] (the spinning line's slope). */
export const keys = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), { ...clamp, easing: Easing.inOut(Easing.ease) });
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));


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
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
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


// ---------------------------------------------------------------- shared figures
import { pop, range } from '../../lib/anim';
export const TC: Record<number, string> = { 1: '#0cc281', 2: '#7b61ff', 3: '#f59e0b', 4: '#3b82f6' };
export const GREY = '#64748b';
/** Dot-chart groups by game length: columns [a, b), rolls, colour. */
export const GROUPS: { a: number; b: number; rolls: number; col: string }[] = [
  { a: 24, b: 32, rolls: 2, col: GREY },
  { a: 12, b: 24, rolls: 3, col: '#0cc281' },
  { a: 3, b: 12, rolls: 4, col: '#7b61ff' },
  { a: 0, b: 3, rolls: 5, col: '#f59e0b' },
];
export const clen = (c: number) => (c < 3 ? 5 : c < 12 ? 4 : c < 24 ? 3 : 2);
export const gOf = (c: number) => GROUPS.find((g) => c >= g.a && c < g.b)!;
export const dx = (c: number) => 300 + 44 * c;
export const dy = (r: number) => 250 + 85 * (r - 1);

/** Four-sided die as two flat faces, no numbers. `hops` = frames where it hops and wobbles. */
export const Die: React.FC<{ cx: number; cy: number; s?: number; hops?: number[]; o?: number }> = ({ cx, cy, s = 1, hops = [], o = 1 }) => {
  const f = useCurrentFrame();
  let up = 0, rot = 0;
  for (const h of hops) {
    const t = (f - h) / 16;
    if (t > 0 && t < 1) { up -= 70 * Math.sin(Math.PI * t); rot += 10 * Math.sin(2 * Math.PI * t); }
  }
  return (
    <g transform={`translate(${cx},${cy + up}) rotate(${rot}) scale(${s})`} opacity={o}>
      <polygon points="0,-120 -125,80 95,95" fill="#0cc281" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
      <polygon points="0,-120 95,95 140,25" fill="#099f69" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** Number tile centred on (x, y). n = 0 shows "?"; ghost = empty dashed slot. */
export const Tile: React.FC<{ x: number; y: number; n: number; start: number; end?: number; size?: number; ring?: string; ringAt?: number; pulse?: number; dashed?: boolean; ghost?: boolean; hl?: number }> = ({ x, y, n, start, end, size = 110, ring, ringAt = 0, pulse, dashed, ghost, hl = 0 }) => {
  const f = useCurrentFrame();
  const s = Math.min(1.08, pop(f, start)) * (1 - ease(f, end ?? 1e9, 8));
  if (s <= 0.01) return null;
  const pu = pulse !== undefined ? 1 + 0.16 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - pulse) / 24)) * Math.PI)) : 1;
  const rg = ring ? ease(f, ringAt, 8) : 0;
  const base: React.CSSProperties = { position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, transform: `scale(${s * pu})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900 };
  if (ghost) return <div style={{ ...base, border: `5px dashed ${hl > 0 ? C.violet : C.line}`, background: hl > 0 ? C.violetSoft : 'transparent' }} />;
  return (
    <div style={{ ...base, color: dashed ? C.muted : '#fff', background: dashed ? '#fff' : TC[n], border: dashed ? `5px dashed ${C.muted}` : undefined, boxShadow: rg > 0 ? `0 0 0 ${8 * rg}px ${ring}` : '0 6px 18px rgba(30,40,80,0.15)' }}>
      {n === 0 ? '?' : n}
    </div>
  );
};

/** Small 56 px chip; `used` greys it and adds a tick. */
export const Mini: React.FC<{ x: number; y: number; n: number; start: number; used?: number; size?: number }> = ({ x, y, n, start, used = 0, size = 56 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  const u = ease(f, used, 8);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: 12, background: u > 0.5 ? '#cbd2de' : TC[n], color: '#fff', fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
      {n}
      {u > 0.5 && (
        <svg width={26} height={26} viewBox="0 0 54 54" style={{ position: 'absolute', right: -9, top: -9 }}>
          <circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

export const Arc: React.FC<{ x1: number; x2: number; y: number; h?: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, x2, y, h = 90, start, end, color = C.red, w = 8 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16) * (1 - ease(f, end ?? 1e9, 8));
  if (p <= 0) return null;
  return <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y - 2 * h} ${x2} ${y}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
};

export const Stop: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <Chip x={x} y={y} color={C.red} solid size={40} start={start} end={end}>STOP</Chip>
);

/** The 32-game dot chart. fill(c, r) gives [colour, opacity] of a filled dot, or null (hollow outline only). */
export const Chart: React.FC<{ fill: (c: number, r: number) => [string, number] | null; hollow?: number }> = ({ fill, hollow = 1 }) => (
  <g>
    {range(5).map((i) => <text key={i} x={250} y={dy(i + 1) + 14} fontSize={40} fontWeight={800} fill={C.muted} textAnchor="end" opacity={hollow}>roll {i + 1}</text>)}
    {range(32).flatMap((c) => range(clen(c)).map((i) => {
      const r = i + 1, v = fill(c, r);
      return (
        <g key={`${c}-${r}`}>
          <circle cx={dx(c)} cy={dy(r)} r={16} fill="none" stroke={C.line} strokeWidth={3} opacity={hollow} />
          {v && v[1] > 0 && <circle cx={dx(c)} cy={dy(r)} r={16} fill={v[0]} opacity={v[1]} />}
        </g>
      );
    }))}
  </g>
);

export const CHOICES = ['\\dfrac{71}{32}', '\\dfrac{103}{32}', '\\dfrac72', '\\dfrac{15}{4}', '\\dfrac{17}{4}'];
export const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start: (i: number) => number; mark?: number; size?: number }> = ({ x, y, w = 1080, start, mark = NEVER, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, start(i), 10);
        const m = i === 1 ? ease(f, mark, 10) : 0;
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.05 * m})`, background: m > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${m > 0 ? C.green : C.line}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: m > 0 ? C.green : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

export const QUESTION = (marks: number[], size: number): React.ReactNode => (
  <>
    A fair 4-sided die with faces 1, 2, 3, 4 is rolled again and again <Mark on={marks[0]}>until a number appears for the second time</Mark>. The count of rolls <Mark on={marks[1]}>includes that last roll</Mark>. What is the <Mark on={marks[2]}>expected number of rolls</Mark>?
    <span style={{ display: 'none' }}>{size}</span>
  </>
);
export const QBox: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {QUESTION(marks, size)}
  </div>
);

export const Tot: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; pulse?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, pulse, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const pu = pulse !== undefined ? 1 + 0.18 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - pulse) / 22)) * Math.PI)) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${pu})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};
