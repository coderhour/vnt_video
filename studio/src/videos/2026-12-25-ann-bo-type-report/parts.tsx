import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-ann-bo-type-report';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      const t = (f - a) / Math.max(1, b - a);
      return va + (vb - va) * (t * t * (3 - 2 * t));
    }
  }
  return pts[pts.length - 1][1];
};

type TP = { x: number; y: number; start: number; end?: number };

export const Lbl: React.FC<TP & { color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<TP & { tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<TP & { color: string; size?: number; solid?: boolean; dim?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, dim = 1, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o * dim, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const c = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={c} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<TP & { w: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};


export const NEG = -10; // visible from frame 0
export const TEAL = C.primary;
export const VIO = C.violet;
export const GREY = '#8a91a0';
export const px = (min: number) => 300 + 60 * min;
const stripes = (c: string) => `repeating-linear-gradient(135deg, ${c} 0 11px, #ffffff 11px 22px)`;
const TORN = 'polygon(0 0, calc(100% - 18px) 0, 100% 14%, calc(100% - 18px) 28%, 100% 42%, calc(100% - 18px) 56%, 100% 70%, calc(100% - 18px) 84%, 100% 100%, 0 100%)';

/** A word bar. grow = frame it starts to draw in (else it fades in). */
export const Bar: React.FC<TP & { w: number; h?: number; color: string; bg?: string; label?: React.ReactNode; torn?: boolean; hatched?: boolean; dashed?: boolean; size?: number; grow?: boolean; dark?: boolean }> = ({ x, y, start, end, w, h = 90, color, bg, label, torn, hatched, dashed, size = 48, grow, dark }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const ww = grow ? w * ease(f, start, 22) : w;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', opacity: o, overflow: 'hidden', background: hatched ? stripes(color + '66') : dashed ? 'rgba(255,255,255,0.7)' : bg ?? color, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 14, clipPath: torn ? TORN : undefined, color: hatched || dashed || dark ? C.ink : '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', padding: '0 18px', whiteSpace: 'nowrap' }}>
      {label}
    </div>
  );
};

/** Vertical flag line with a label above. */
export const Flag: React.FC<TP & { y2: number; color?: string; label?: string; size?: number; drop?: boolean; labelAt?: 'top' | 'mid' }> = ({ x, y, y2, start, end, color = C.ink, label, size = 40, drop }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const d = drop ? (1 - ease(f, start, 14)) * -70 : 0;
  return (
    <div style={{ position: 'absolute', left: x - 3, top: y, opacity: o, transform: `translateY(${d}px)` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 6, height: y2 - y, background: color, borderRadius: 3 }} />
      {label && <div style={{ position: 'absolute', left: -300, width: 606, top: -size * 1.35, textAlign: 'center', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

/** Minute axis: a tick every minute 0..20; nums = minute -> frame its number appears. */
export const Axis: React.FC<{ y?: number; start: number; end?: number; nums?: Record<number, number>; to?: number }> = ({ y = 470, start, end, nums = {}, to = 20 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: px(0), top: y, width: 60 * to, height: 5, background: C.muted, borderRadius: 3 }} />
      {Array.from({ length: to + 1 }, (_, n) => (
        <div key={n} style={{ position: 'absolute', left: px(n) - 2, top: y - 10, width: 4, height: 24, background: C.muted }} />
      ))}
      {Object.entries(nums).map(([n, s]) => (
        <div key={n} style={{ position: 'absolute', left: px(+n) - 60, width: 120, top: y + 22, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, s, 8) }}>{n}</div>
      ))}
      <div style={{ position: 'absolute', left: px(to) + 20, top: y - 18, fontSize: 36, fontWeight: 800, color: C.muted }}>min</div>
    </div>
  );
};

/** Soft amber outline that pulses once at frame `at`. */
export const Glow: React.FC<{ x: number; y: number; w: number; h: number; at: number }> = ({ x, y, w, h, at }) => {
  const f = useCurrentFrame();
  const o = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at) / 44)));
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x - 12, top: y - 12, width: w + 24, height: h + 24, border: `7px solid ${C.amber}`, borderRadius: 24, opacity: o, boxShadow: `0 0 28px ${C.amber}` }} />;
};

/** Figure A: the two plans (+ the time arrow). Local coordinates: Plan 1 bar y 0, Plan 2 bar y 220, arrow y 470. */
export const FigA: React.FC<{ x: number; y: number; scale?: number; start: number; end?: number; pulse1?: number; pulse2?: number; flag1?: number; flag2?: number; brk?: number; arrow?: boolean }> = ({ x, y, scale = 1, start, end, pulse1 = NEVER, pulse2 = NEVER, flag1 = NEVER, flag2 = NEVER, brk = NEVER, arrow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1700, height: 600, transform: `scale(${scale})`, transformOrigin: '0 0', opacity: o }}>
      <Lbl x={285} y={22} w={230} size={52} align="right" start={NEG}>Plan 1</Lbl>
      <Lbl x={285} y={242} w={230} size={52} align="right" start={NEG}>Plan 2</Lbl>
      {/* Plan 1: the split point is unknown, so a soft zone with a ? */}
      <div style={{ position: 'absolute', left: 300, top: 0, width: 1200, height: 110, boxSizing: 'border-box', border: `4px solid ${C.ink}`, borderRadius: 18, background: `linear-gradient(90deg, ${TEAL} 0 30%, ${VIO} 70% 100%)`, color: '#fff', fontSize: 52, fontWeight: 900 }}>
        <span style={{ position: 'absolute', left: 30, top: 24 }}>Ann</span>
        <span style={{ position: 'absolute', left: 560, top: 8, fontSize: 76 }}>?</span>
        <span style={{ position: 'absolute', right: 30, top: 24 }}>Bo</span>
      </div>
      <Bar x={300} y={220} w={600} h={110} color={TEAL} label="Ann" size={52} start={NEG} />
      <Bar x={900} y={220} w={600} h={110} color={VIO} label="Bo" size={52} start={NEG} />
      <div style={{ position: 'absolute', left: 897, top: 205, width: 6, height: 140, background: C.ink, borderRadius: 3 }} />
      <Lbl x={900} y={340} w={400} size={44} align="center" color={C.muted} start={NEG}>half | half</Lbl>
      <Glow x={300} y={0} w={1200} h={110} at={pulse1} />
      <Glow x={300} y={220} w={1200} h={110} at={pulse2} />
      {arrow && (
        <>
          <div style={{ position: 'absolute', left: 300, top: 468, width: 1200, height: 5, background: C.muted, borderRadius: 3 }} />
          <Flag x={900} y={440} y2={500} start={flag1} color={C.ink} drop />
          <Lbl x={880} y={404} w={560} size={48} align="right" start={flag1 + 6}>Plan 1 done</Lbl>
          <Flag x={1200} y={440} y2={500} start={flag2} color={C.red} drop />
          <Lbl x={1220} y={404} w={560} size={48} align="left" start={flag2 + 6}>Plan 2 done</Lbl>
          <div style={{ position: 'absolute', left: 900, top: 520, width: 300 * ease(f, brk, 16), height: 6, background: C.red, borderRadius: 3 }} />
          <Lbl x={1050} y={532} w={300} size={52} align="center" color={C.red} start={brk + 8}>5 min</Lbl>
        </>
      )}
    </div>
  );
};

export const Choices: React.FC<{ x: number; y: number; items: string[]; size?: number; w?: number; show: number; marks?: Record<number, { start: number; color: string }> }> = ({ x, y, items, size = 54, w = 1700, show, marks = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {items.map((c, i) => {
        const o = ease(f, show + i * 4, 12);
        const m = marks[i];
        const mo = m ? ease(f, m.start, 10) : 0;
        const cc = mo > 0 ? m.color : C.line;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.06 * mo})`, background: mo > 0 ? (m.color === C.red ? 'rgba(239,67,67,0.10)' : 'rgba(33,196,93,0.14)') : '#fff', border: `5px solid ${cc}`, borderRadius: 20, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mo > 0 ? cc : C.muted, fontSize: Math.round(size * 0.7), fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};
export const CHOICES = ['21', '64', '85', '100', '106'];

/** Highlight span: a coloured sweep behind the content from `on` to `off`. */
export const Hl: React.FC<{ on: number; off?: number; color?: string; children: React.ReactNode }> = ({ on, off, color = C.amber, children }) => {
  const f = useCurrentFrame();
  const a = win(f, on, off);
  return <span style={{ background: `linear-gradient(90deg, ${color}66 ${a * 100}%, transparent ${a * 100}%)`, borderRadius: 10, padding: '2px 6px' }}>{children}</span>;
};

/** A big card with one text block; hl = frames each underline starts at. */
export const TextCard: React.FC<{ x: number; y: number; w: number; size: number; children: React.ReactNode }> = ({ x, y, w, size, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
);
