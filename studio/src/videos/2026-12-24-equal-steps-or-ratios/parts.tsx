import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-24-equal-steps-or-ratios';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const T = String.raw;
export const INK = C.ink;
export const GRN = C.primary; // arithmetic
export const VIO = C.violet; // geometric
export const RED = C.red;
export const BLU = C.blue; // odd
export const AMB = C.amber; // even
export const OK = C.green;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const cg = (s: string) => T`{\color{#0cc281}${s}}`;
export const cv = (s: string) => T`{\color{#7b61ff}${s}}`;
export const cr = (s: string) => T`{\color{#ef4343}${s}}`;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>{children}</svg>
);

/** Fade a group of absolutely positioned things in at `a` (and out at `b`). */
export const Show: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};

/** Scale pulse of a group around (cx, cy) starting at frame a. */
export const Pulse: React.FC<{ a: number; cx: number; cy: number; children: React.ReactNode }> = ({ a, cx, cy, children }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [a, a + 30], [0, 1], clamp);
  const s = 1 + 0.07 * Math.sin(Math.PI * k);
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${s})` }}>{children}</div>;
};

export const Lbl: React.FC<{ x: number; y: number; a?: number; b?: number; color?: string; size?: number; center?: boolean; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, a = -99, b, color = INK, size = 46, center = false, weight = 800, style, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 12}px)`, opacity: o, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.2, ...style }}>{children}</div>;
};

export const M: React.FC<{ x: number; y: number; tex: string; a?: number; b?: number; size?: number; color?: string; center?: boolean; box?: string; glow?: number }> = ({
  x, y, tex, a = -99, b, size = 56, color, center = false, box, glow,
}) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; a?: number; b?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, a = -99, b, color, size = 40, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.1, pop(f, a))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; a?: number; b?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, a = -99, b, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

/** Round number tile centred at (x, y). */
export const Tile: React.FC<{ x: number; y: number; s?: number; n: React.ReactNode; c?: string; solid?: boolean; dash?: boolean; fs?: number; ink?: string }> = ({ x, y, s = 70, n, c = INK, solid, dash, fs, ink }) => (
  <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, boxSizing: 'border-box', borderRadius: '50%', border: `${Math.max(4, s / 16)}px ${dash ? 'dashed' : 'solid'} ${c}`, background: solid ? c : '#fff', color: ink ?? (solid ? '#fff' : INK), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? Math.round(s * 0.46), fontWeight: 900, whiteSpace: 'nowrap' }}>{n}</div>
);

/** Arc arrow over two x positions at baseline y, with a label above. */
export const Arc: React.FC<{ x1: number; x2: number; y: number; c: string; label: React.ReactNode; h?: number; size?: number; lift?: number }> = ({ x1, x2, y, c, label, h = 60, size = 46, lift = 0 }) => {
  const m = (x1 + x2) / 2;
  const ang = (Math.atan2(2 * h, x2 - m) * 180) / Math.PI;
  return (
    <>
      <Svg>
        <path d={`M${x1} ${y} Q${m} ${y - 2 * h} ${x2} ${y}`} stroke={c} strokeWidth={7} fill="none" strokeLinecap="round" />
        <g transform={`translate(${x2} ${y}) rotate(${ang})`}><polygon points="0,0 -24,-13 -24,13" fill={c} /></g>
      </Svg>
      <Lbl center x={m} y={y - h - size - 18 - lift} color={c} size={size} weight={900}>{label}</Lbl>
    </>
  );
};

/** Three tiles with arcs between neighbours. */
export const Trio: React.FC<{ xs: number[]; y: number; nums: React.ReactNode[]; c: string; label: React.ReactNode | React.ReactNode[]; sizes?: number[]; size?: number; dash?: boolean[]; arcH?: number; lsize?: number; solid?: boolean; lift?: number }> = ({
  xs, y, nums, c, label, sizes, size = 110, dash, arcH = 60, lsize = 46, solid, lift,
}) => {
  const ss = sizes ?? [size, size, size];
  return (
    <>
      {[0, 1].map((i) => (
        <Arc key={i} x1={xs[i] + ss[i] * 0.4} x2={xs[i + 1] - ss[i + 1] * 0.55} y={y - Math.max(ss[i], ss[i + 1]) * 0.42} c={c} h={arcH} size={lsize} lift={lift} label={Array.isArray(label) ? label[i] : label} />
      ))}
      {nums.map((n, i) => <Tile key={i} x={xs[i]} y={y} s={ss[i]} n={n} c={c} dash={dash?.[i]} solid={solid} />)}
    </>
  );
};

export const Pills: React.FC<{ x: number; y: number; start: number; w?: number; size?: number; cols?: number; marks?: { i: number; t: number; c: string }[] }> = ({ x, y, start, w = 340, size = 46, cols = 5, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['144', '154', '160', '166', '288'].map((v, i) => {
        const mk = marks.filter((m) => m.i === i && f >= m.t).pop();
        const g = mk ? ease(f, mk.t, 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 20), top: y + Math.floor(i / cols) * 100, width: w, height: 82, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', ...fadeUp(f, start + i * 5, 10), background: g > 0 ? mk!.c : '#fff', color: g > 0 ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${g > 0 ? mk!.c : C.line}` }}>
            <span style={{ color: g > 0 ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{v}</span>
          </div>
        );
      })}
    </>
  );
};

export const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

/** The question card; `n` = top of the set. */
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; n: number; a?: number; hlSet?: number; hlKind?: number }> = ({ x, y, w, size, n, a = -99, hlSet = 1e9, hlKind = 1e9 }) => (
  <Card x={x} y={y} w={w} a={a} size={size} color={C.line}>
    How many 3-element subsets of <Hl on={hlSet} color={C.violetSoft}>{`{1, 2, 3, …, ${n}}`}</Hl> can be put in an order that forms an{' '}
    <Hl on={hlKind} color={C.primarySoft}><span style={{ color: GRN }}>arithmetic</span></Hl> sequence or a{' '}
    <Hl on={hlKind + 12} color={C.violetSoft}><span style={{ color: VIO }}>geometric</span></Hl> sequence?
  </Card>
);

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

export const Cross: React.FC<{ x: number; y: number; a: number; s?: number }> = ({ x, y, a, s = 26 }) => {
  const f = useCurrentFrame();
  const o = win(f, a);
  if (o <= 0) return null;
  const k = s * (0.5 + 0.5 * ease(f, a, 10));
  return (
    <Svg><g transform={`translate(${x} ${y})`} opacity={o}><circle r={k * 1.4} fill="#fff" fillOpacity={0.9} /><path d={`M${-k} ${-k} L${k} ${k} M${k} ${-k} L${-k} ${k}`} stroke={RED} strokeWidth={9} strokeLinecap="round" /></g></Svg>
  );
};

/** Red line-through over a text. */
export const Strike: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>{children}</span>
);
