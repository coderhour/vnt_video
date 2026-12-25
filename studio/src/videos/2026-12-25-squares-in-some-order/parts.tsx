import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-25-squares-in-some-order';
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

// ---------------------------------------------------------------- squares-in-some-order pieces
export const COL = { a: '#7b61ff', b: '#0cc281', c: '#e08a00', grey: '#666', gold: '#d4a017' } as const;
export const SQ: Record<string, Item> = {
  a: { tex: 'a^2', color: COL.a, w: 1, h: 1 },
  b: { tex: 'b^2', color: COL.b, w: 1, h: 1 },
  c: { tex: 'c^2', color: COL.c, w: 1, h: 1 },
};
export type Item = { tex: string; color: string; w: number; h: number };
export const TileBox: React.FC<{ x: number; y: number; w: number; h: number; tex: string; color: string; o?: number; size?: number; dy?: number }> = ({ x, y, w, h, tex, color, o = 1, size, dy = 0 }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2 + dy, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `7px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={size ?? Math.max(48, Math.min(w, h) * 0.42)} color={color} />
  </div>
);

/** Three tiles that slide between slots: orders = [[frame, order]...], first entry is the start order. */
export const Row3: React.FC<{ keys: string[]; items?: Record<string, Item>; xs: number[]; cy: number; size: number; orders: [number, string[]][]; o?: number; dy?: (k: string) => number; unit?: number; bottom?: boolean; dur?: number }> = ({ keys: ks, items = SQ, xs, cy, size, orders, o = 1, dy, unit, bottom, dur = 26 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  return (
    <>
      {ks.map((k) => {
        let x = xs[orders[0][1].indexOf(k)];
        for (let i = 1; i < orders.length; i++) x += (xs[orders[i][1].indexOf(k)] - x) * ease(f, orders[i][0], dur);
        const it = items[k];
        const w = unit ? 175 : size * it.w, h = unit ? unit * it.h : size * it.h;
        return <TileBox key={k} x={x} y={bottom ? cy - h / 2 : cy} w={w} h={h} tex={it.tex} color={it.color} o={o} dy={dy ? dy(k) : 0} size={unit ? 48 : undefined} />;
      })}
    </>
  );
};

/** Three slots, the middle one outlined thick. glow = frame the middle starts to glow; q = frame its "?" appears. */
export const Slots: React.FC<{ xs: number[]; cy: number; w: number; h: number; glow?: number; q?: number; o?: number; labels?: React.ReactNode[] }> = ({ xs, cy, w, h, glow = NEVER, q = NEVER, o = 1, labels }) => {
  const f = useCurrentFrame();
  const g = ease(f, glow, 12);
  const qq = ease(f, q, 12);
  return (
    <div style={{ opacity: o }}>
      {xs.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `${i === 1 ? 9 : 4}px ${i === 1 ? 'solid' : 'dashed'} ${i === 1 && g > 0 ? C.green : C.muted}`, background: i === 1 ? `rgba(33,196,93,${0.14 * g})` : 'transparent', boxShadow: i === 1 && g > 0 ? `0 0 ${40 * g}px rgba(33,196,93,0.5)` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.min(h, 200) * 0.6, fontWeight: 900, color: C.green }}>
          {i === 1 && <span style={{ opacity: qq }}>?</span>}
          {labels?.[i]}
        </div>
      ))}
    </div>
  );
};

export const ARC = (x1: number, x2: number, y: number, h: number) => `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * h} ${x2} ${y}`;
export const ArcLbl: React.FC<{ x1: number; x2: number; y: number; h?: number; start: number; end?: number; label: string; color?: string; size?: number }> = ({ x1, x2, y, h = 50, start, end, label, color = COL.grey, size = 46 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <path d={ARC(x1, x2, y, h)} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
      <text x={(x1 + x2) / 2} y={y - h - 16} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{label}</text>
    </g>
  );
};

// number line: zero at x = 860, 150 px per unit, ticks -5..6
export const NX = (v: number) => 860 + 150 * v;
export const NumLine: React.FC<{ y: number; o?: number }> = ({ y, o = 1 }) => (
  <g opacity={o}>
    <line x1={90} y1={y} x2={1790} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
    {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((k) => (
      <g key={k}>
        <line x1={NX(k)} y1={y - (k === 0 ? 24 : 11)} x2={NX(k)} y2={y + (k === 0 ? 24 : 11)} stroke={C.muted} strokeWidth={k === 0 ? 6 : 4} />
        <text x={NX(k)} y={y + 62} textAnchor="middle" fontSize={38} fontWeight={800} fill={C.muted}>{k < 0 ? `\u2212${-k}` : k}</text>
      </g>
    ))}
  </g>
);
export const NDot: React.FC<{ v: number; y: number; color: string; start: number; end?: number; r?: number }> = ({ v, y, color, start, end, r = 17 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <circle cx={NX(v)} cy={y - 10 * (1 - o)} r={r * (0.5 + 0.5 * o)} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;
};
/** Growing horizontal bar between two x positions. */
export const Bar: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color: string; w?: number }> = ({ x1, x2, y, start, end, color, w = 16 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 16);
  return <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
export const Cross: React.FC<{ x: number; y: number; start: number; size?: number; end?: number }> = ({ x, y, start, size = 90, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o }} width={size} height={size} viewBox="0 0 54 54">
      <path d="M8 8 L46 46 M46 8 L8 46" stroke={C.red} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};

export const Row: React.FC<{ y: number; start: number; end?: number; tex: string; x?: number; size?: number; color?: string; w?: number }> = ({ y, start, end, tex, x = 940, size = 52, color = C.ink, w = 940 }) => <TexAt x={x} y={y} w={w} align="left" start={start} end={end} tex={tex} size={size} color={color} />;

export const RuleCard: React.FC<{ start: number; end?: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: 124, opacity: o, background: '#fff', border: `4px solid ${C.violet}`, borderRadius: 22, padding: '2px 22px', whiteSpace: 'nowrap' }}>
      <Tex tex={'\\text{middle}\\times\\text{middle}=\\text{end}\\times\\text{end}'} size={48} />
    </div>
  );
};
export const DChip: React.FC<{ start: number }> = ({ start }) => <Chip x={1330} y={44} start={start} color={C.violet} size={48} solid>{'d > 0'}</Chip>;

/** Question card; marks: 0 a<b<c, 1 arithmetic, 2 sum, 3 squares, 4 in some order, 5 geometric, 6 sum of all values. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; sum?: string; marks?: number[]; o?: number }> = ({ x, y, w, size = 46, sum = '3', marks = [], o = 1 }) => {
  const m = (i: number) => marks[i] ?? NEVER;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Real numbers <Mark on={m(0)}><Tex tex="a<b<c" size={size} /></Mark> form an <Mark on={m(1)}>arithmetic sequence</Mark> with <Mark on={m(2)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={`a+b+c=${sum}`} size={size} /></span></Mark>.
      {' '}The numbers <Mark on={m(3)}><Tex tex="a^2" size={size} />, <Tex tex="b^2" size={size} /> and <Tex tex="c^2" size={size} /></Mark>, <Mark on={m(4)}>in some order</Mark>, form a <Mark on={m(5)}>geometric sequence</Mark>.
      {' '}What is the <Mark on={m(6)}>sum of all possible values of <Tex tex="a" size={size} /></Mark>?
    </div>
  );
};

export const CHOICES = ['-1-\\sqrt2', '-2', '1-\\sqrt2', '4', '5+\\sqrt2'];
/** Choice row; lights[i] = [frame, colour]; markIdx turns one green at markAt; dim fades the others. */
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show?: number; lights?: ([number, string] | undefined)[]; markIdx?: number; markAt?: number; dim?: boolean }> = ({ x, y, size = 50, show = 0, lights = [], markIdx = -1, markAt = NEVER, dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, show, 10), whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const li = lights[i];
        const lit = li ? ease(f, li[0], 8) : 0;
        const mk = i === markIdx ? ease(f, markAt, 10) : 0;
        const col = mk > 0 ? C.green : li ? li[1] : C.violet;
        const on = Math.max(lit, mk);
        return (
          <div key={i} style={{ opacity: dim && markIdx >= 0 && i !== markIdx ? 1 - 0.5 * mk : 1, transform: `scale(${1 + 0.05 * on})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${on > 0 ? col : C.line}`, borderRadius: 20, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: on > 0 ? col : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
