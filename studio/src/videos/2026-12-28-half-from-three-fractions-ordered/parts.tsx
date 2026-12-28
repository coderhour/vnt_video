import { staticFile, useCurrentFrame } from 'remotion';
import { type Scene } from '../../lib/Explainer';
import WORDS from './words.json';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-half-from-three-fractions-ordered';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30; // "already there at frame 0"
export const GR = C.primary; // a
export const PU = C.violet; // b
export const AM = C.amber; // c
export const RED = C.red;
export const OK = C.green;
export const COLS = [GR, PU, AM];
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const tc = (col: string, tex: string) => String.raw`\textcolor{${col}}{${tex}}`;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** Absolutely positioned fade-in (and optional fade-out) box. `align=center` centres on x. */
export const Ab: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties }> = ({ x, y, start, end, tex, size = 56, color = C.ink, align = 'left', style }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={style}>
    <Tex tex={tex} size={size} color={color} />
  </Ab>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, align = 'left', weight = 800, style, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...style }}>{children}</Ab>
);

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</Ab>
);

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '12px 30px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...style }}>{children}</div>
  );
};

/** Red strike over a box of the given size at (x, y), drawn from frame `start`. */
export const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 56 }) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0) return null;
  return (
    <Svg>
      <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={p}>
        <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
        <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
      </g>
    </Svg>
  );
};

/** Answer choices A-E (10, 30, 43, 45, 46). show(i) = fade-in frame; glow(i) = [from, to] violet window; mark(i) = [frame, colour] border. */
export const CH = ['10', '30', '43', '45', '46'];
export const Choices: React.FC<{ x: number; y: number; size?: number; show: (i: number) => number; glow?: (i: number) => [number, number]; mark?: (i: number) => [number, string] | null }> = ({ x, y, size = 52, show, glow = () => [NEVER, NEVER], mark = () => null }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 12);
        const g = win(f, glow(i)[0], glow(i)[1]);
        const m = mark(i);
        const mc = m && f >= m[0] ? m[1] : null;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.06 * g})`, background: mc ? `${mc}22` : '#fff', border: `5px solid ${mc ?? (g > 0.3 ? PU : C.line)}`, borderRadius: 20, padding: '4px 26px', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900, color: mc ?? C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mc ?? (g > 0.3 ? PU : C.muted) }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Underline-sweep highlight for words in the question. */
export const Under: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

// ------------------------------------------------------------------ the pizza (same maths as verify.py: slice 1/n = 360/n degrees, y up)
export const rad = (d: number) => (d * Math.PI) / 180;
/** Sector path at (cx, cy), angles a0..a1 in degrees, y up, counterclockwise on screen. */
export const sector = (cx: number, cy: number, r: number, a0: number, a1: number) =>
  `M ${cx} ${cy} L ${cx + r * Math.cos(rad(a0))} ${cy - r * Math.sin(rad(a0))} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${cx + r * Math.cos(rad(a1))} ${cy - r * Math.sin(rad(a1))} Z`;
/** Slice angles: from the left end (180 degrees) clockwise, a first, then b, then c. */
export const slices = (ns: number[], angs?: number[]) => {
  let hi = 180;
  return ns.map((n, i) => { const lo = hi - (angs?.[i] ?? 360 / n); const o = { lo, hi }; hi = lo; return o; });
};

/** Scene-relative frame of a spoken phrase in line i (words.json). Throws when the phrase is not there. */
type Words = Record<string, [string, number][]>;
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

export const PC = { cx: 1500, cy: 700, r: 250 };

export type PizzaProps = {
  ns: number[];
  cx: number;
  cy: number;
  r: number;
  whole?: boolean; // a whole pizza (variant); default a half, flat edge down
  ghost?: boolean; // dashed outline of the missing half
  letters?: string[]; // slice labels (KaTeX) instead of 1/n
  angs?: number[]; // drawn angles when they are not 360/n (schematic pictures)
  start?: number;
  end?: number;
  at?: number[]; // per slice fade-in frame
  labAt?: number[]; // per label fade-in frame
  noLab?: boolean;
  out?: number; // slices with n >= out (default 8) put the label outside, on a leader line
};

export const Pizza: React.FC<PizzaProps> = ({ ns, cx, cy, r, ghost, letters, angs, start = ON, end, at, labAt, noLab, out = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const sl = slices(ns, angs);
  const pt = (rr: number, a: number): [number, number] => [cx + rr * Math.cos(rad(a)), cy - rr * Math.sin(rad(a))];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <Svg>
        {ghost && <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy} Z`} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="16 12" />}
        {sl.map((s, i) => {
          const col = COLS[i % 3];
          const so = win(f, at?.[i] ?? start);
          const m = (s.lo + s.hi) / 2;
          const [x0, y0] = pt(r + 4, s.lo), [x1, y1] = pt(r + 4, s.hi);
          const far = !letters && ns[i] >= out;
          const [lx0, ly0] = pt(r + 6, m), [lx1, ly1] = pt(r * 1.17, m);
          return (
            <g key={i} opacity={so}>
              <path d={sector(cx, cy, r, s.lo, s.hi)} fill={`${col}73`} stroke={col} strokeWidth={5} strokeLinejoin="round" />
              <path d={`M ${x0} ${y0} A ${r + 4} ${r + 4} 0 0 0 ${x1} ${y1}`} fill="none" stroke="#d9a066" strokeWidth={9} strokeLinecap="round" />
              {far && !noLab && <line x1={lx0} y1={ly0} x2={lx1} y2={ly1} stroke={col} strokeWidth={4} opacity={win(f, labAt?.[i] ?? at?.[i] ?? start)} />}
            </g>
          );
        })}
      </Svg>
      {!noLab && sl.map((s, i) => {
        const m = (s.lo + s.hi) / 2;
        const far = !letters && ns[i] >= out;
        const [x, y] = pt(far ? r * 1.38 : r * ((s.hi - s.lo) <= 52 ? 0.74 : 0.62), m);
        const lo = win(f, labAt?.[i] ?? at?.[i] ?? start);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: lo, whiteSpace: 'nowrap', fontWeight: 900 }}>
            <Tex tex={letters ? letters[i] : String.raw`\dfrac{1}{${ns[i]}}`} size={letters || r <= 250 ? 50 : 60} color={C.ink} />
          </div>
        );
      })}
    </div>
  );
};


/** The four numbers on screen tabs: "a = 3" ... */
export const TABS = [3, 4, 5, 6];
export const TabStrip: React.FC<{ x: number; y: number; active: [number, number][]; done?: [number, number, string][]; dim?: number[]; dimFrom?: number; start?: number }> = ({ x, y, active, done = [], dim = [], dimFrom = NEVER, start = ON }) => {
  const f = useCurrentFrame();
  const cur = active.reduce((k, [t, i]) => (f >= t ? i : k), -1);
  const o = win(f, start);
  return (
    <div style={{ opacity: o }}>
      {TABS.map((a, i) => {
        const on = cur === i;
        const d = dim.includes(i) ? 1 - 0.7 * ease(f, dimFrom, 10) : 1;
        const bd = done.find((q) => q[0] === i);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + i * 203, top: y, width: 188, height: 66, boxSizing: 'border-box', borderRadius: 18, background: on ? GR : '#fff', color: on ? '#fff' : C.ink, border: `5px solid ${on ? GR : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: d, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <i style={{ marginRight: 10 }}>a</i> = {a}
            </div>
            {bd && f >= bd[1] && (
              <div style={{ position: 'absolute', left: x + i * 203 + 94, top: y + 84, transform: `translateX(-50%) scale(${0.8 + 0.2 * ease(f, bd[1], 10)})`, opacity: ease(f, bd[1], 10), background: OK, color: '#fff', borderRadius: 999, padding: '0 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{bd[2]}</div>
            )}
          </div>
        );
      })}
      <Ab x={x + 4 * 203 + 8} y={y + 74} start={Math.min(...done.map((q) => q[1]))} style={{ fontSize: 48, fontWeight: 800, color: OK }}>sorted triples</Ab>
    </div>
  );
};

/** Horizontal table: header b values, "left" fractions, c values. col frames in the arrays. */
export type Col = { b: string; left?: string; c?: string; bad?: boolean; tb?: number; tl?: number; tc?: number };
export const TableH: React.FC<{ y: number; cols: Col[]; x0?: number; dx?: number; active?: number; lblX?: number }> = ({ y, cols, x0 = 400, dx = 150, lblX = 100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {([['b', 12], ['left', 87], ['c', 246]] as [string, number][]).map(([l, dy]) => (
        <Lbl key={l} x={lblX} y={y + dy + (l === 'left' ? 28 : 0)} start={ON} size={48} color={C.muted}>{l === 'left' ? 'left' : <i>{l}</i>}</Lbl>
      ))}
      {cols.map((c, i) => {
        const x = x0 + i * dx;
        return (
          <div key={i}>
            <TexAt x={x} y={y} start={c.tb ?? ON} tex={c.b} size={56} align="center" />
            {c.left && <TexAt x={x} y={y + 87} start={c.tl ?? ON} tex={c.left} size={52} align="center" color={c.bad ? RED : C.ink} />
            }
            {c.c && <TexAt x={x} y={y + 234} start={c.tc ?? ON} tex={c.c} size={56} align="center" color={c.bad ? RED : OK} />}
            {c.bad && c.tc !== undefined && f >= c.tc && <Svg><line x1={x - 66} y1={y + 298} x2={x + 66} y2={y + 250} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ease(f, c.tc, 8)} /></Svg>}
          </div>
        );
      })}
    </>
  );
};

/** Calc line shown for one line of narration then swapped. */
export const Calc: React.FC<{ y: number; x?: number; items: { t: number; e?: number; tex: string; color?: string }[]; size?: number }> = ({ y, x = 100, items, size = 52 }) => (
  <>
    {items.map((it, i) => <TexAt key={i} x={x} y={y} start={it.t} end={it.e} tex={it.tex} size={size} color={it.color} />)}
  </>
);

/** A plain half pizza with a big red "?" (no cuts). */
export const PlainHalf: React.FC<{ cx: number; cy: number; r: number; start: number; end?: number; q?: number }> = ({ cx, cy, r, start, end, q = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <Svg>
      <g opacity={o}>
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`} fill="#f7e8c8" stroke="#d9a066" strokeWidth={9} strokeLinejoin="round" />
        {q > 0 && <text x={cx} y={cy - r * 0.3} fontSize={r * 0.8} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central" opacity={win(f, q)}>?</text>}
      </g>
    </Svg>
  );
};

/** The "orders: later" note parked in the corner while the sorted list is built; pulses at `pulse`, gone at `end`. */
export const Parked: React.FC<{ start: number; end?: number; pulse?: number; text?: string }> = ({ start, end, pulse = NEVER, text = 'orders: later' }) => {
  const f = useCurrentFrame();
  const g = win(f, pulse, pulse + 40);
  return (
    <Ab x={1870} y={752} start={start} end={end} style={{ transform: `translateX(-100%) scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, g))})`, transformOrigin: '100% 50%', border: `5px dashed ${g > 0 ? PU : C.muted}`, borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 800, color: g > 0 ? PU : C.muted, background: '#fff' }}>{text}</Ab>
  );
};
