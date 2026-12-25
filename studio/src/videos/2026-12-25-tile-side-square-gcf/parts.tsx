import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-tile-side-square-gcf';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const VIO = C.violet;
export const GRN = C.primary;
export const RED = C.red;
export const OK = C.green;
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export type Pt = [number, number];
// prime colours: 2 blue, 3 orange, 5 pink
export const PC: Record<number, string> = { 2: '#3c83f6', 3: '#f59f0a', 5: '#ec4899' };
export const pt = (p: number, s: string) => String.raw`\textcolor{${PC[p]}}{${s}}`;
export const TA = String.raw`\textcolor{#0cc281}{a}`;
export const TB = String.raw`\textcolor{#7b61ff}{b}`;


// ---------------------------------------------------------------- overlays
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


/** Group fading in at `from`, out at `to`. */
export const Grp: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to, children }) => {
  const f = useCurrentFrame();
  const o = win(f, from, to);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Centred maths row (centre x). */
export const RowC: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, start, end, size = 56, color, w = 1000 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A prime tile (top-left x,y), optionally travelling from -> to. */
export const PTile: React.FC<{ p: number; x: number; y: number; to?: Pt; start?: number; dur?: number; end?: number; size?: number; op?: number; ring?: number; show?: number }> = ({ p, x, y, to, start = -99, dur = 22, end, size = 90, op = 1, ring, show }) => {
  const f = useCurrentFrame();
  const o = win(f, show ?? (to ? -99 : start), end) * op;
  if (o <= 0) return null;
  const k = to ? ease(f, start, dur) : 0;
  const px = to ? x + (to[0] - x) * k : x, py = to ? y + (to[1] - y) * k : y;
  const r = ring === undefined ? 0 : ease(f, ring, 10);
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: PC[p], color: '#fff', fontSize: size * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: r > 0 ? `0 0 0 ${6 * r}px #fff, 0 0 0 ${12 * r}px ${GRN}` : '0 3px 10px rgba(30,40,80,0.18)' }}>{p}</div>
  );
};

/** Choices A-E (8, 27, 64, 81, 125). */
export const CH = ['8', '27', '64', '81', '125'];
export const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; cols?: number; green?: number; greenT?: number }> = ({ x, y, start, w = 240, size = 50, cols = 3, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 20), top: y + Math.floor(i / cols) * 104, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

/** The question card. */
export const QCard: React.FC<{ scene: Scene; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 960, size = 46, x = 900, y = 110 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <span style={{ color: GRN }}>a</span> and <span style={{ color: VIO }}>b</span> are positive integers, <Hl on={h(0, 0.45)}><Tex tex="ab = 30^4" size={size} /></Hl>, and{' '}
      <Tex tex={String.raw`\gcd(a, b)`} size={size} /> is a <Hl on={h(1, 0.15)}>perfect square</Hl>. How many <Hl on={h(1, 0.6)}>ordered pairs</Hl> <Tex tex="(a, b)" size={size} />?
    </div>
  );
};

/** Schematic floor with sides a (top, green) and b (left, violet). */
export const MiniFloor: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; q?: number; ls?: number }> = ({ x, y, w, h, start = -99, end, q, ls = 64 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = Math.min(w, h) * 0.3;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', border: `6px solid ${INK}`, borderRadius: 10 }} />
      <div style={{ position: 'absolute', left: 0, top: -ls - 26, width: w, textAlign: 'center', fontSize: ls, fontWeight: 900, color: GRN }}>a</div>
      <div style={{ position: 'absolute', left: -ls * 0.8 - 24, top: h / 2 - ls * 0.7, fontSize: ls, fontWeight: 900, color: VIO }}>b</div>
      {q !== undefined && <div style={{ position: 'absolute', right: 6, bottom: 6, width: s, height: s, background: C.primarySoft, border: `5px solid ${GRN}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.6, fontWeight: 900, color: GRN, opacity: ease(f, q, 10) }}>?</div>}
    </div>
  );
};

/** Split table (5 rows of the 2s splits). rowT: frame each row appears; ok flags; dim on bad rows after dimT. */
export const SPLITS: [number, number, number, boolean][] = [[0, 4, 0, true], [1, 3, 1, false], [2, 2, 2, true], [3, 1, 1, false], [4, 0, 0, true]];
export const SplitTable: React.FC<{ x: number; y: number; cx: number[]; rowT: number[]; hdrT?: number; hdr2T?: number; dimT?: number; evenT?: number; oddT?: number; rowH?: number; end?: number; bad?: number }> = ({ x, y, cx, rowT, hdrT = -99, hdr2T = -99, dimT = NEVER, evenT = NEVER, oddT = NEVER, rowH = 95, end, bad = 1 }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.45 * ease(f, dimT, 12);
  const H: [string, number, string, number][] = [['2s in a', cx[0], GRN, hdrT], ['2s in b', cx[1], VIO, hdrT], ['smaller share', cx[2], INK, hdr2T], ['works?', cx[3], INK, hdr2T]];
  return (
    <>
      {H.map(([t, c, col, st], i) => <Lbl key={i} x={x + c - 20} y={y - 70} start={st} end={end} color={col} size={40}>{t}</Lbl>)}
      {SPLITS.map(([a, b, s, ok], i) => {
        const t = rowT[i];
        const o = win(f, t, end) * (ok ? 1 : bad === 1 ? dim : 1);
        if (o <= 0) return null;
        const yy = y + i * rowH;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: yy, height: rowH - 10, width: 1, opacity: o }}>
            <div style={{ position: 'absolute', left: -30, top: 0, width: cx[3] + 200, height: rowH - 10, borderRadius: 20, background: ok ? C.primarySoft : 'rgba(239,67,67,0.10)', border: `3px solid ${ok ? GRN : RED}` }} />
            {[[a, cx[0], GRN], [b, cx[1], VIO], [s, cx[2], ok ? INK : RED]].map(([v, c, col], j) => (
              <div key={j} style={{ position: 'absolute', left: (c as number) + 20, top: 0, fontSize: 60, fontWeight: 900, color: col as string, lineHeight: `${rowH - 10}px` }}>{v}</div>
            ))}
            <div style={{ position: 'absolute', left: cx[3] + 20, top: 0, fontSize: 60, fontWeight: 900, color: ok ? OK : RED, lineHeight: `${rowH - 10}px` }}>{ok ? '✓' : '✗'}</div>
            {ok && f >= evenT && <Tag x={cx[0] + 70} y={20} color={OK} o={ease(f, evenT + i * 4, 8)}>even</Tag>}
            {ok && f >= evenT && <Tag x={cx[1] + 70} y={20} color={OK} o={ease(f, evenT + i * 4, 8)}>even</Tag>}
            {!ok && f >= oddT && <Tag x={cx[0] + 70} y={20} color={RED} o={ease(f, oddT + i * 8, 8)}>odd</Tag>}
            {!ok && f >= oddT && <Tag x={cx[1] + 70} y={20} color={RED} o={ease(f, oddT + i * 8, 8)}>odd</Tag>}
          </div>
        );
      })}
    </>
  );
};
const Tag: React.FC<{ x: number; y: number; color: string; o: number; children: React.ReactNode }> = ({ x, y, color, o, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: 36, fontWeight: 900, color, border: `3px solid ${color}`, background: '#fff', borderRadius: 999, padding: '0 14px', lineHeight: '46px', opacity: o, whiteSpace: 'nowrap' }}>{children}</div>
);

/** A box (a or b) outline with its letter above. */
export const Box: React.FC<{ x: number; y: number; w: number; h: number; letter: 'a' | 'b'; start?: number; end?: number }> = ({ x, y, w, h, letter, start = -99, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const col = letter === 'a' ? GRN : VIO;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `8px solid ${col}`, borderRadius: 30, background: letter === 'a' ? C.primarySoft : C.violetSoft, opacity: o }}>
      <div style={{ position: 'absolute', left: 0, top: -86, width: w, textAlign: 'center', fontSize: 72, fontWeight: 900, color: col }}>{letter}</div>
    </div>
  );
};
