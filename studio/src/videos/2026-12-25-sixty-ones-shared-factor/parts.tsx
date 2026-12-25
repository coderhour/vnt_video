import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-sixty-ones-shared-factor';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const VIO = C.violet;
export const GRN = C.primary;
export const RED = C.red;
export const OK = C.green;
export const AMB = C.amber;
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export type Pt = [number, number];
export const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>{children}</svg>
);

export const Pulse: React.FC<{ p: Pt; start: number; color?: string; r?: number }> = ({ p, start, color = RED, r = 56 }) => {
  const f = useCurrentFrame();
  const k = (f - start) / 40;
  if (k < 0 || k > 2) return null;
  const kk = k % 1;
  return <circle cx={p[0]} cy={p[1]} r={14 + r * kk} fill="none" stroke={color} strokeWidth={6} opacity={(1 - kk) * 0.9} />;
};

export const Cross: React.FC<{ p: Pt; start: number; size?: number; color?: string; end?: number }> = ({ p, start, size = 40, color = RED, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = size * (0.5 + 0.5 * ease(f, start, 10));
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <circle r={s * 1.3} fill="#fff" fillOpacity={0.85} />
      <path d={`M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}`} stroke={color} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

/** A grey/violet pick dot that can travel and glow. */
export const PDot: React.FC<{ from: Pt; to?: Pt; start: number; dur?: number; end?: number; r?: number; color?: string; glow?: number; num?: string }> = ({ from, to, start, dur = 18, end, r = 28, color = '#9aa1b2', glow, num }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = to ? ease(f, start, dur) : 0;
  const px = to ? from[0] + (to[0] - from[0]) * k : from[0];
  const py = to ? from[1] + (to[1] - from[1]) * k : from[1];
  const g = glow === undefined ? 0 : ease(f, glow, 10);
  return (
    <g opacity={o}>
      {g > 0 && <circle cx={px} cy={py} r={r + 14 + 5 * Math.sin(f / 5)} fill={VIO} opacity={0.28 * g} />}
      <circle cx={px} cy={py} r={r} fill={g > 0 ? VIO : color} />
      {num && <text x={px} y={py + 2} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.05} fontWeight={900} fill="#fff">{num}</text>}
    </g>
  );
};

export const Arrow: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number }> = ({ a, b, start, end, color = INK, w = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ease(f, start, 14);
  const e: Pt = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (da: number): string => `${e[0] - 24 * Math.cos(ang + da)},${e[1] - 24 * Math.sin(ang + da)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" strokeLinejoin="round">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      {k > 0.8 && <polyline points={`${hd(0.5)} ${e[0]},${e[1]} ${hd(-0.5)}`} />}
    </g>
  );
};

// ---------------------------------------------------------------- html overlay helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 56, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 80, width: 240, height: 160, borderRadius: 50, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};


export const CH = ['16', '40', '44', '48', '59'];
/** Choice chips (A–E). */
export const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; cols?: number; green?: number; greenT?: number }> = ({ x, y, start, w = 240, size = 50, cols = 3, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 20), top: y + Math.floor(i / cols) * 104, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', opacity: o, transform: `translateY(${(1 - o) * 12}px)`, background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

export const PURPLE = '#7b61ff';
export const GREY = '#c3c8d4';
export const BLUE = C.blue;
export const ORANGE = C.amber;

/** A strip of "1" cells. x0 = left edge, `hi(i)` = cell fill colour. Cells appear left to right. */
export const Ones: React.FC<{ n: number; x: number; y: number; size?: number; gap?: number; start?: number; per?: number; fill?: (i: number) => string; tint?: string; end?: number; fs?: number }> = ({ n, x, y, size = 56, gap = 0, start = -99, per = 0, fill, tint = '#fff', end, fs }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', opacity: o }}>
      {Array.from({ length: n }, (_, i) => {
        const a = per ? ease(f, start + per * i, 6) : 1;
        return (
          <div key={i} style={{ width: size, height: size, marginRight: gap, boxSizing: 'border-box', border: `3px solid ${C.line}`, background: fill ? fill(i) : tint, fontSize: fs ?? Math.round(size * 0.82), fontWeight: 900, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a, transform: `scale(${0.6 + 0.4 * a})` }}>1</div>
        );
      })}
    </div>
  );
};

/** The 60-ones number as two rows of 30 cells with a tag. */
export const Sixty: React.FC<{ y: number; start?: number; per?: number; fill?: (i: number) => string; end?: number }> = ({ y, start = -99, per = 0, fill, end }) => (
  <>
    <Ones n={30} x={120} y={y} start={start} per={per} fill={fill ? (i) => fill(i) : undefined} end={end} />
    <Ones n={30} x={120} y={y + 80} start={start + 30 * per} per={per} fill={fill ? (i) => fill(i + 30) : undefined} end={end} />
  </>
);

export const QCard: React.FC<{ scene: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, hl = true, x = 80, y = 120, w = 1760, size = 52 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Let <Tex tex="R_k" size={size} /> be the positive integer written with <i>k</i> ones. For how many <i>k</i> with <span style={{ whiteSpace: 'nowrap' }}><Hl on={h(1, 0.3)}><Tex tex="1 \le k \le 60" size={size} /></Hl></span> do <Tex tex="R_k" size={size} /> and <Tex tex="R_{60}" size={size} /> have <Hl on={h(1, 0.7)}>a common factor greater than 1</Hl>?
    </div>
  );
};

/** Outline box (svg) that fades in/out. */
export const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; r?: number; sw?: number }> = ({ x, y, w, h, start, end, color = VIO, r = 14, sw = 7 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: o }} width={1920} height={1080}><rect x={x} y={y} width={w} height={h} rx={r} fill="none" stroke={color} strokeWidth={sw} /></svg>;
};

/** Row of digit cells (right-aligned columns). chars[i] with colour per char. */
export const Dig: React.FC<{ s: string; x: number; y: number; cw?: number; light?: number[]; start: number; end?: number; color?: string }> = ({ s, x, y, cw = 80, light = [], start, end, color = INK }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
      {s.split('').map((c, i) => <div key={i} style={{ width: cw, height: cw, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cw * 0.78, fontWeight: 900, color: light.includes(i) ? '#b9a8ff' : color, border: `3px solid ${C.line}`, background: '#fff', boxSizing: 'border-box' }}>{c}</div>)}
    </div>
  );
};

/** Purple length bar of n unit cells. */
export const Bar: React.FC<{ n: number; x: number; y: number; unit?: number; start: number; end?: number; color?: string; label?: string; alt?: boolean; h?: number }> = ({ n, x, y, unit = 40, start, end, color = PURPLE, label, alt, h = 44 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const w = n * unit * ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ width: w, height: h, background: alt ? '#a99aff' : color, borderRadius: 10, overflow: 'hidden', display: 'flex' }}>
        {Array.from({ length: n }, (_, i) => <div key={i} style={{ width: unit, flex: 'none', height: h, borderRight: '3px solid #fff', boxSizing: 'border-box' }} />)}
      </div>
      {label && <div style={{ position: 'absolute', left: n * unit + 18, top: -2, fontSize: 40, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

/** Numbered grid; cells tinted by `tints` (disjoint sets). */
export type Tint = { ns: number[]; at: (n: number) => number; color: string };
export const Grid: React.FC<{ total: number; cols: number; x: number; y: number; cell?: number; start: number; tints?: Tint[]; ring?: Record<number, number>; fs?: number }> = ({ total, cols, x, y, cell = 100, start, tints = [], ring = {}, fs }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cols * cell, opacity: o }}>
      {Array.from({ length: total }, (_, k) => {
        const n = k + 1;
        const t = tints.find((q) => q.ns.includes(n));
        const a = t ? ease(f, t.at(n), 8) : 0;
        const ra = ring[n] === undefined ? 0 : ease(f, ring[n], 8);
        return (
          <div key={n} style={{ position: 'absolute', left: (k % cols) * cell, top: Math.floor(k / cols) * cell, width: cell - 6, height: cell - 6, borderRadius: 14, background: '#fff', border: `3px solid ${C.line}`, boxSizing: 'border-box', fontSize: fs ?? cell * 0.46, fontWeight: 800, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {t && <div style={{ position: 'absolute', inset: 0, background: t.color, opacity: 0.55 * a }} />}
            {ra > 0 && <div style={{ position: 'absolute', inset: 0, border: `7px solid ${VIO}`, borderRadius: 14, opacity: ra }} />}
            <span style={{ position: 'relative' }}>{n}</span>
          </div>
        );
      })}
    </div>
  );
};
