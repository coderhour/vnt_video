import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-leaning-rhombus-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const S3 = Math.sqrt(3);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, strike, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {strike !== undefined && <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 9, marginTop: -4, borderRadius: 5, background: RED, transform: `scaleX(${ease(f, strike, 10)})`, transformOrigin: '0 50%' }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the leaning rhombus on the triangle lattice ----------
// Lattice point (a, b) sits at x = a + b/2, y = b * sqrt(3) / 2 (y up); the rhombus leans right.
type IJ = [number, number];
type SP = [number, number][];
type G = { ox: number; oy: number; u: number };
const pt = (g: G, [a, b]: IJ): [number, number] => [g.ox + g.u * (a + b / 2), g.oy - (g.u * b * S3) / 2];
const L = (g: G, ps: IJ[]): SP => ps.map((p) => pt(g, p));
const str = (p: SP) => p.map((q) => q.join(',')).join(' ');
const ctr = (p: SP): [number, number] => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
/** Up triangle of side k at (a, b). */
const up = (a: number, b: number, k: number): IJ[] => [[a, b], [a + k, b], [a, b + k]];
/** Down triangle of side k in the same small rhombus. */
const dn = (a: number, b: number, k: number): IJ[] => [[a + k, b + k], [a, b + k], [a + k, b]];
/** Leaning rhombus of side k at (a, b). */
const rh = (a: number, b: number, k: number): IJ[] => [[a, b], [a + k, b], [a + k, b + k], [a, b + k]];

const GI: G = { ox: 510, oy: 700, u: 200 }; // intro
const GQ: G = { ox: 1130, oy: 690, u: 150 }; // question, asked
const GP: G = { ox: 120, oy: 800, u: 92 }; // pause card
const GS: G = { ox: 900, oy: 740, u: 160 }; // solution 1
const G2: G = { ox: 100, oy: 690, u: 150 }; // solution 2
const GT: G = { ox: 90, oy: 700, u: 140 }; // traps
const GV: G = { ox: 120, oy: 690, u: 130 }; // variant (side 4)
const GR: G = { ox: 1000, oy: 700, u: 150 }; // recap

/** The drawn lines of a side-n rhombus: flat, along b, and the falling ones (a + b constant). */
const Rh: React.FC<{ g: G; n: number; start?: number; stag?: number; dim?: number }> = ({ g, n, start = -99, stag = 5, dim = INF }) => {
  const f = useCurrentFrame();
  const ls: { p: IJ; q: IJ; fall: boolean }[] = [];
  for (let c = 0; c <= n; c++) ls.push({ p: [0, c], q: [n, c], fall: false });
  for (let c = 0; c <= n; c++) ls.push({ p: [c, 0], q: [c, n], fall: false });
  for (let c = 1; c < 2 * n; c++) {
    const m = Math.min(c, n);
    ls.push({ p: [m, c - m], q: [c - m, m], fall: true });
  }
  const bg = L(g, rh(0, 0, n));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <polygon points={str(bg)} fill="#fff" opacity={ease(f, start, 10)} />
      {ls.map((l, i) => {
        const p = ease(f, start + i * stag, 12);
        const [x1, y1] = pt(g, l.p);
        const [x2, y2] = pt(g, l.q);
        const edge = l.p[1] === 0 && l.q[1] === 0 ? true : false;
        return p > 0 && <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke="#5b6478" strokeWidth={l.fall ? 5 : edge ? 7 : 5} strokeLinecap="round" opacity={l.fall ? 1 - 0.85 * ease(f, dim, 14) : 1} />;
      })}
      <polygon points={str(bg)} fill="none" stroke="#5b6478" strokeWidth={8} strokeLinejoin="round" opacity={ease(f, start, 10)} />
    </svg>
  );
};

/** Turns everything inside by half a turn about `c`; it shrinks a little on the way so the corners stay clear of the caption. */
const HalfTurn: React.FC<{ c: [number, number]; start: number; dur?: number; children: React.ReactNode }> = ({ c, start, dur = 45, children }) => {
  const p = ease(useCurrentFrame(), start, dur);
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: `${c[0]}px ${c[1]}px`, transform: `rotate(${180 * p}deg) scale(${1 - 0.35 * Math.sin(Math.PI * p)})` }}>{children}</div>;
};

/** A filled / outlined polygon (screen points). */
const Poly: React.FC<{ p: SP; start: number; end?: number; color: string; a?: number; w?: number; dash?: boolean; nostroke?: boolean }> = ({
  p, start, end = INF, color, a = 0.28, w = 9, dash, nostroke,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 6) * (1 - ease(f, end - 7, 7));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o }} width={1920} height={1080}>
      <polygon points={str(p)} fill={dash ? 'none' : color} fillOpacity={a} stroke={nostroke ? 'none' : color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash ? '18 14' : undefined} />
    </svg>
  );
};

/** ONE shape sliding through its spots (it jumps from spot to spot), earlier spots stay as faint ghosts. */
const Slide: React.FC<{ spots: [SP, number][]; color: string; end?: number; ghost?: number }> = ({ spots, color, end = INF, ghost = 0.18 }) => {
  const f = useCurrentFrame();
  if (f < spots[0][1] || f >= end) return null;
  let i = 0;
  spots.forEach(([, s], k) => { if (f >= s) i = k; });
  const [cx, cy] = ctr(spots[i][0]);
  const s = 0.9 + 0.1 * Math.min(1.2, pop(f, spots[i][1]));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, spots[0][1], 6) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      {spots.slice(0, i).map(([p], k) => <polygon key={k} points={str(p)} fill={color} fillOpacity={ghost} />)}
      <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
        <polygon points={str(spots[i][0])} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={9} strokeLinejoin="round" />
      </g>
    </svg>
  );
};
/** Spot times spread evenly over [t0, t1). */
const spread = (ps: SP[], t0: number, t1: number): [SP, number][] => ps.map((p, i) => [p, Math.round(t0 + ((t1 - t0) * i) / ps.length)]);

const HLine: React.FC<{ g: G; b: number; n?: number; start: number; end?: number; color?: string }> = ({ g, b, n = 3, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = pt(g, [0, b]);
  const [x2, y2] = pt(g, [n, b]);
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};
const Brk: React.FC<{ x: number; y1: number; y2: number; start: number; end?: number; color: string }> = ({ x, y1, y2, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <path d={`M ${x - 18} ${y1} L ${x} ${y1} L ${x} ${y2} L ${x - 18} ${y2}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** All small triangles of a side-n rhombus: [up cells..., down cells...]. */
const smalls = (n: number) => {
  const o: { ups: IJ[][]; dns: IJ[][] } = { ups: [], dns: [] };
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { o.ups.push(up(a, b, 1)); o.dns.push(dn(a, b, 1)); }
  return o;
};
const Shimmer: React.FC<{ g: G; n: number; start: number }> = ({ g, n, start }) => {
  const f = useCurrentFrame();
  const { ups, dns } = smalls(n);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {[...ups.map((t, i) => [t, i, GRN] as const), ...dns.map((t, i) => [t, i, VIO] as const)].map(([t, i, c], k) => {
        const v = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start - i * 3) / 30)));
        return v > 0.01 && <polygon key={k} points={str(L(g, t))} fill={c} fillOpacity={0.55 * v} />;
      })}
    </svg>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 170, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The rhombus shown has {mk(m1, <>side length <Tex tex="3" size={sz} /></>)} and is {mk(m2, <>cut into <Tex tex="18" size={sz} /> small equilateral triangles</>)}. {/* fixed break: the bold highlight would re-wrap the line */}{mk(m3, <>How many triangles of{w < 1100 ? <br /> : ' '}any size</>)} are in the figure?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['18', '24', '26', '28', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the up / down table ----------
const COLX = [470, 760];
const rowY = (i: number) => 330 + i * 110;
const Tbl: React.FC<{ start: number; cells?: [number, number, string, number][]; hi?: [number, number, number][] }> = ({ start, cells = [], hi = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const box = (r: number, c: number): React.CSSProperties => ({ position: 'absolute', left: COLX[c] - 125, top: rowY(r), width: 250, height: 84, boxSizing: 'border-box', background: '#fff', border: '4px solid #cfd4e2', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: COLX[0] - 125, top: 232, width: 250, textAlign: 'center', fontSize: 56, fontWeight: 900, color: GRN }}>up</div>
      <div style={{ position: 'absolute', left: COLX[1] - 125, top: 232, width: 250, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO }}>down</div>
      {[1, 2, 3].map((k, r) => (
        <div key={k} style={{ position: 'absolute', left: 80, top: rowY(r) + 8, fontSize: 56, fontWeight: 900 }}>side {k}</div>
      ))}
      {[0, 1, 2].flatMap((r) => [0, 1].map((c) => <div key={`${r}${c}`} style={box(r, c)} />))}
      {hi.map(([r, s, e], i) => f >= s && f < e && <div key={i} style={{ position: 'absolute', left: 60, top: rowY(r) - 8, width: 860, height: 100, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 22, opacity: ease(f, s, 8) * (1 - ease(f, e - 7, 7)) }} />)}
      {cells.map(([r, c, t, s], i) => f >= s && <div key={i} style={{ ...box(r, c), background: 'transparent', border: 'none', color: c === 0 ? GRN : VIO, opacity: ease(f, s, 8), transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{t}</div>)}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Rh g={GI} n={3} start={4} stag={5} />
    <Label x={1600} y={300} start={wf(scene, 0, 'find')} size={170} weight={900} color={VIO}>?</Label>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = ['eighteen', 'twenty four', 'twenty six', 'twenty eight', 'thirty'].map((w) => wf(scene, 4, w));
  const t18 = wf(scene, 2, 'eighteen');
  const tAny = wf(scene, 3, 'any size');
  return (
    <>
      <QCard w={1000} sz={48} m1={wf(scene, 1, 'side length')} m2={wf(scene, 2, 'cut')} m3={wf(scene, 3, 'how many')} />
      <ChoiceRow x={60} y={560} size={48} pulses={pulses} />
      <Rh g={GQ} n={3} />
      <Label x={GQ.ox + 1.5 * GQ.u} y={GQ.oy + 14} start={wf(scene, 1, 'three')} size={60} weight={900} color={GRN}>3</Label>
      <Shimmer g={GQ} n={3} start={t18} />
      <Chip x={1470} y={200} center start={t18} end={tAny - 4} color={GRN} size={52}>18 small</Chip>
      <Chip x={1470} y={200} center start={tAny} color={VIO} size={52}>any size?</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const e = [wf(scene, 0, 'all three'), wf(scene, 0, 'sides'), wf(scene, 0, 'drawn')];
  const tri = L(GQ, up(1, 0, 1));
  return (
    <>
      <QCard w={1000} sz={48} />
      <ChoiceRow x={60} y={560} size={48} />
      <Rh g={GQ} n={3} />
      {f < L1 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, L1 - 8, 8) }} width={1920} height={1080}>
          {tri.map((p, i) => {
            const q = tri[(i + 1) % 3];
            const k = ease(f, e[i], 16);
            return k > 0 && <line key={i} x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * k} y2={p[1] + (q[1] - p[1]) * k} stroke={INK} strokeWidth={14} strokeLinecap="round" />;
          })}
        </svg>
      )}
      <Poly p={tri} start={wf(scene, 0, 'lines')} end={L1} color={GRN} a={0.3} nostroke />
      <Poly p={tri} start={wf(scene, 1, 'point up')} color={GRN} />
      <Poly p={L(GQ, dn(1, 0, 1))} start={wf(scene, 1, 'point down')} color={VIO} />
      <Label x={GQ.ox + 1.5 * GQ.u} y={GQ.oy + 14} start={-20} size={60} weight={900} color={GRN}>3</Label>
      <Chip x={1370} y={190} start={wf(scene, 1, 'point up', 1)} color={GRN} size={52}>up</Chip>
      <Chip x={1540} y={190} start={wf(scene, 1, 'point down', 1)} color={VIO} size={52}>down</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={440} size={48} />
    <Rh g={GP} n={3} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one size at a time ----------
const Small: SceneComponent = ({ scene }) => {
  const tSize = wf(scene, 0, 'by size');
  const tFirst = wf(scene, 0, 'first');
  const tRows = wf(scene, 1, 'three rows');
  const tUp = wf(scene, 1, 'pointing up');
  const tDn = wf(scene, 1, 'pointing down');
  const { ups, dns } = smalls(3);
  return (
    <>
      <Rh g={GS} n={3} />
      <Tbl start={tSize} hi={[[0, tFirst, INF]]} cells={[[0, 0, '3 × 3', tUp], [0, 1, '3 × 3', tDn]]} />
      <Chip x={80} y={680} start={wf(scene, 1, 'eighteen')} color={INK} soft size={56}>18 small</Chip>
      {[0, 1, 2].map((r) => <Poly key={r} p={L(GS, rh(0, r, 1).map(([a, b]): IJ => [a === 1 ? 3 : a, b]))} start={tRows + r * 14} end={tUp} color={AMB} a={0.2} w={6} />)}
      {ups.map((t, i) => <Poly key={`u${i}`} p={L(GS, t)} start={tUp + Math.floor(i / 3) * 10} color={GRN} a={0.3} w={6} />)}
      {dns.map((t, i) => <Poly key={`d${i}`} p={L(GS, t)} start={tDn + Math.floor(i / 3) * 10} color={VIO} a={0.3} w={6} />)}
    </>
  );
};

const U2 = [[0, 0], [1, 0], [0, 1], [1, 1]] as IJ[];
const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4), L2 = at(scene, 2);
  const tUp = wf(scene, 0, 'pointing up');
  const tBot = wf(scene, 1, 'bottom line');
  const tHigh = wf(scene, 1, 'one line');
  const tFit = wf(scene, 2, 'fits');
  const marks = [tFit, wf(scene, 2, 'spots'), wf(scene, 3, 'with'), wf(scene, 3, 'spots')];
  const n = marks.filter((m) => f >= m).length;
  const spots: [SP, number][] = U2.map(([a, b], i): [SP, number] => [L(GS, up(a, b, 2)), marks[i]]);
  const turn = wf(scene, 4, 'half');
  const col = f >= wf(scene, 4, 'become') ? VIO : GRN;
  const c = pt(GS, [1.5, 1.5]);
  const e3 = sq(scene, 3, 'two two four');
  const e5 = [wf(scene, 5, 'four'), wf(scene, 5, 'eight')];
  return (
    <>
      <HalfTurn c={c} start={turn} dur={50}>
        <Rh g={GS} n={3} />
        {U2.map(([a, b], i) => <Poly key={i} p={L(GS, up(a, b, 2))} start={L4 - 4} color={col} />)}
      </HalfTurn>
      <Chip x={80} y={190} start={wf(scene, 0, 'side two')} color={INK} size={56}>side 2</Chip>
      <Poly p={L(GS, up(0, 0, 2))} start={tUp} end={tHigh} color={GRN} />
      <Poly p={L(GS, up(0, 1, 2))} start={tHigh} end={tFit} color={GRN} />
      <Brk x={860} y1={GS.oy} y2={GS.oy - 2 * GS.u * S3 / 2} start={wf(scene, 0, 'two rows')} end={L2} color={GRN} />
      <Label x={620} y={585} center={false} start={wf(scene, 0, 'two rows')} end={L2} size={56} color={GRN}>2 rows</Label>
      <Brk x={1660} y1={GS.oy} y2={GS.oy - 3 * GS.u * S3 / 2} start={wf(scene, 1, 'three rows')} end={L2} color={INK} />
      <Label x={1680} y={510} center={false} start={wf(scene, 1, 'three rows')} end={L2} size={56}>3 rows</Label>
      <HLine g={GS} b={0} start={tBot} end={L4} />
      <HLine g={GS} b={1} start={tHigh} end={L4} />
      <Label x={1400} y={GS.oy - 36} center={false} start={wf(scene, 2, 'three long')} end={L4} size={52} color={AMB}>3 long</Label>
      <Label x={1480} y={GS.oy - 36 - GS.u * S3 / 2} center={false} start={wf(scene, 2, 'three long')} end={L4} size={52} color={AMB}>3 long</Label>
      <Slide spots={spots} color={GRN} end={L4 + 4} />
      <Chip x={80} y={320} start={marks[0]} color={GRN} soft size={56}>{n} up</Chip>
      <EqSplit x={80} y={470} parts={[[T`2 \times 2`, e3[0]], [T`= 4`, e3[2]]]} lastColor={GRN} />
      <Chip x={330} y={320} start={e5[0]} color={VIO} soft size={56}>4 down</Chip>
      <EqSplit x={80} y={610} parts={[[T`4 + 4`, e5[0]], [T`= 8`, e5[1]]]} lastColor={VIO} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const tUp = wf(scene, 0, 'pointing up');
  const col = f >= wf(scene, 1, "there's") ? VIO : GRN;
  const c = pt(GS, [1.5, 1.5]);
  const e1 = sq(scene, 1, 'one two');
  const e3 = sq(scene, 3, 'eighteen eight two is');
  const end = lineEnd(scene, 4);
  return (
    <>
      <HalfTurn c={c} start={wf(scene, 1, 'half')}>
        <Rh g={GS} n={3} />
        <Poly p={L(GS, up(0, 0, 3))} start={tUp} end={L2} color={col} />
      </HalfTurn>
      <Chip x={80} y={190} start={wf(scene, 0, 'side three')} end={L3} color={INK} size={56}>side 3</Chip>
      <Brk x={1660} y1={GS.oy} y2={GS.oy - 3 * GS.u * S3 / 2} start={wf(scene, 0, 'all three rows')} end={L1} color={INK} />
      <Label x={1680} y={510} center={false} start={wf(scene, 0, 'all three rows')} end={L1} size={56}>3 rows</Label>
      <HLine g={GS} b={0} start={wf(scene, 0, 'whole bottom')} end={L1} />
      <Chip x={80} y={320} start={wf(scene, 0, 'one')} end={L3} color={GRN} soft size={56}>1 up</Chip>
      <Chip x={330} y={320} start={e1[0]} end={L3} color={VIO} soft size={56}>1 down</Chip>
      <EqSplit x={80} y={470} end={L3} parts={[[T`1 + 1`, e1[0]], [T`= 2`, e1[1]]]} lastColor={VIO} />
      <Poly p={L(GS, up(0, 0, 4))} start={wf(scene, 2, 'four')} end={L3} color={RED} dash w={9} />
      <Label x={80} y={620} center={false} start={wf(scene, 2, 'four rows')} end={L3} size={56} color={RED}>needs 4 rows ✗</Label>
      <EqSplit x={80} y={420} parts={[[T`18`, e3[0]], [T`+ 8`, e3[1]], [T`+ 2`, e3[2]], [T`=`, e3[3]], [T`28`, L4]]} lastColor={OK} size={80} />
      <Badge x={350} y={700} size={220} value="D" start={wf(scene, 5, 'd')} />
      <Confetti x={350} y={700} start={wf(scene, 5, 'd')} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count rhombuses ----------
const sqr = (x0: number, y0: number, c: number, a: number, b: number, k: number): SP => {
  const x = x0 + a * c, y = y0 + (3 - b - k) * c;
  return [[x, y], [x + k * c, y], [x + k * c, y + k * c], [x, y + k * c]];
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const g = G2;
  const X0 = 1150, Y0 = 300, CC = 130;
  const tGrid = wf(scene, 3, 'squares');
  const e4 = sq(scene, 4, 'nine four one fourteen');
  const tB = wf(scene, 4, 'four');
  const tC = e4[2];
  const cellsK = (k: number) => { const o: IJ[] = []; for (let b = 0; b <= 3 - k; b++) for (let a = 0; a <= 3 - k; a++) o.push([a, b]); return o; };
  const slideTimes = (k: number, t0: number, t1: number) => {
    const cs = cellsK(k);
    const ts = spread(cs.map(() => [[0, 0]] as SP), t0, t1).map(([, t]) => t);
    return { cs, ts };
  };
  const s1 = slideTimes(1, e4[0] - 4, tB - 4), s2 = slideTimes(2, tB, tC - 4);
  const mk = (cs: IJ[], ts: number[], k: number, grid: boolean): [SP, number][] => cs.map(([a, b], i): [SP, number] => [grid ? sqr(X0, Y0, CC, a, b, k) : L(g, rh(a, b, k)), ts[i]]);
  const pairs: [IJ[], IJ[], number, number, number][] = [
    [up(1, 0, 2), rh(1, 0, 2), wf(scene, 2, 'every'), wf(scene, 2, 'comes'), wf(scene, 2, 'exactly') - 2],
    [dn(0, 0, 1), rh(0, 0, 1), wf(scene, 2, 'exactly'), wf(scene, 2, 'rhombuses'), wf(scene, 2, 'with') - 2],
    [up(0, 0, 3), rh(0, 0, 3), wf(scene, 2, 'with'), wf(scene, 2, 'length'), L3],
  ];
  const t5 = wf(scene, 5, 'two');
  return (
    <>
      <Rh g={g} n={3} dim={wf(scene, 3, 'so')} />
      <Poly p={L(g, rh(0, 2, 1))} start={wf(scene, 0, 'smaller')} end={L1} color={AMB} a={0.25} />
      <Poly p={L(g, rh(1, 0, 2))} start={wf(scene, 0, 'lean')} end={L1} color={AMB} a={0.25} />
      <Poly p={L(g, rh(0, 2, 1))} start={wf(scene, 1, 'cut')} end={L2} color={AMB} a={0.12} />
      <Poly p={L(g, [[1, 2], [0, 3]])} start={wf(scene, 1, 'short diagonal')} end={L2} color={INK} dash w={8} />
      <Poly p={L(g, up(0, 2, 1))} start={wf(scene, 1, 'pointing up', 1)} end={L2} color={GRN} a={0.4} />
      <Poly p={L(g, dn(0, 2, 1))} start={wf(scene, 1, 'pointing down', 1)} end={L2} color={VIO} a={0.4} />
      {pairs.map(([t, r, s, rs, e], i) => (
        <span key={i}>
          <Poly p={L(g, t)} start={s} end={e} color={i === 1 ? VIO : GRN} a={0.4} />
          <Poly p={L(g, r)} start={rs} end={e} color={AMB} a={0.12} w={12} />
        </span>
      ))}
      <Label x={1000} y={400} center={false} start={wf(scene, 1, 'cut')} end={L3} size={60}>1 rhombus</Label>
      <Label x={1000} y={490} center={false} start={wf(scene, 1, 'pointing up', 1)} end={L3} size={60} color={GRN}>= 1 up</Label>
      <Label x={1200} y={490} center={false} start={wf(scene, 1, 'pointing down', 1)} end={L3} size={60} color={VIO}>+ 1 down</Label>
      {f >= tGrid && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, tGrid, 14) }} width={1920} height={1080}>
          <rect x={X0} y={Y0} width={3 * CC} height={3 * CC} fill="#fff" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <line x1={X0} y1={Y0 + i * CC} x2={X0 + 3 * CC} y2={Y0 + i * CC} stroke="#5b6478" strokeWidth={5} />
              <line x1={X0 + i * CC} y1={Y0} x2={X0 + i * CC} y2={Y0 + 3 * CC} stroke="#5b6478" strokeWidth={5} />
            </g>
          ))}
        </svg>
      )}
      <Slide spots={mk(s1.cs, s1.ts, 1, false)} color={AMB} end={tB - 2} />
      <Slide spots={mk(s1.cs, s1.ts, 1, true)} color={AMB} end={tB - 2} />
      <Slide spots={mk(s2.cs, s2.ts, 2, false)} color={AMB} end={tC - 2} />
      <Slide spots={mk(s2.cs, s2.ts, 2, true)} color={AMB} end={tC - 2} />
      <Poly p={L(g, rh(0, 0, 3))} start={tC} color={AMB} a={0.25} />
      <Poly p={sqr(X0, Y0, CC, 0, 0, 3)} start={tC} color={AMB} a={0.25} />
      <EqSplit x={440} y={722} center parts={[[T`9`, e4[0]], [T`+ 4`, e4[1]], [T`+ 1`, e4[2]], [T`= 14`, e4[3]]]} />
      <EqSplit x={X0 + 1.5 * CC} y={722} center parts={[[T`14 \times 2`, t5], [T`= 28`, wf(scene, 5, 'twenty eight')]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 5)} />
      <Chip x={960} y={175} center start={wf(scene, 6, 'bigger')} color={VIO} soft size={52}>bigger figure? count rhombuses</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = [0, 1, 2, 3].map((i) => at(scene, i));
  const Lend = [Ls[1], Ls[2], Ls[3], INF];
  const { ups, dns } = smalls(3);
  const g = GT;
  const card = (i: number, letter: string, val: string, children: React.ReactNode) => (
    <>
      <Card x={800} y={190} w={1080} h={560} start={Ls[i]} end={Lend[i]} />
      <Win from={Ls[i]} to={Lend[i]}>
        <Chip x={850} y={220} start={Ls[i] + 4} color={RED} soft size={64} strike={lineEnd(scene, i) - 10}>{letter} {val}</Chip>
        {children}
      </Win>
    </>
  );
  const e3 = sq(scene, 3, 'nine four one fourteen');
  const tMiss = wf(scene, 2, 'in just');
  return (
    <>
      <Rh g={g} n={3} />
      {ups.map((t, i) => <Poly key={`u${i}`} p={L(g, t)} start={wf(scene, 0, 'counts') + i} end={Ls[1]} color={GRN} a={0.3} w={5} />)}
      {dns.map((t, i) => <Poly key={`d${i}`} p={L(g, t)} start={wf(scene, 0, 'counts') + 9 + i} end={Ls[1]} color={VIO} a={0.3} w={5} />)}
      <Poly p={L(g, up(0, 0, 3))} start={wf(scene, 1, 'largest')} end={Ls[2]} color={RED} dash />
      <Poly p={L(g, dn(0, 0, 3))} start={wf(scene, 1, 'largest')} end={Ls[2]} color={RED} dash />
      <Slide spots={spread(U2.map(([a, b]) => L(g, up(a, b, 2))), wf(scene, 2, "that's"), tMiss - 12)} color={GRN} end={tMiss} />
      <Slide spots={spread(U2.map(([a, b]) => L(g, dn(a, b, 2))), tMiss, tMiss + 40)} color={RED} ghost={0.14} end={Ls[3]} />
      {card(0, 'A', '18', (
        <>
          <Label x={850} y={370} center={false} start={wf(scene, 0, 'counts')} size={56}>only the small ones</Label>
          <EqSplit x={850} y={470} parts={[[T`9 + 9 = 18`, wf(scene, 0, 'small')]]} />
          <Label x={850} y={600} center={false} start={wf(scene, 0, 'triangles')} size={52} color={RED}>no side 2, no side 3</Label>
        </>
      ))}
      {card(1, 'C', '26', (
        <>
          <Label x={850} y={370} center={false} start={wf(scene, 1, 'leaves')} size={56}>the two largest left out</Label>
          <EqSplit x={850} y={470} parts={[[T`18 + 8`, wf(scene, 1, 'leaves')], [T`= 26`, wf(scene, 1, 'largest')]]} />
          <Label x={850} y={600} center={false} start={wf(scene, 1, 'largest')} size={52} color={RED}>no side-3 triangles</Label>
        </>
      ))}
      {card(2, 'B', '24', (
        <>
          <Label x={850} y={370} center={false} start={wf(scene, 2, "that's")} size={56}>side 2 counted one way</Label>
          <EqSplit x={850} y={470} parts={[[T`18 + 4 + 2 = 24`, wf(scene, 2, 'counted')]]} />
          <Label x={850} y={600} center={false} start={tMiss} size={52} color={RED}>the 4 pointing down are missing</Label>
        </>
      ))}
      {card(3, 'E', '30', (
        <>
          <Label x={850} y={370} center={false} start={wf(scene, 3, 'fifteen')} size={56}>needs 15 up and 15 down</Label>
          <EqSplit x={850} y={470} parts={[[T`9`, e3[0]], [T`+ 4`, e3[1]], [T`+ 1`, e3[2]], [T`= 14`, e3[3]]]} />
          <Label x={850} y={600} center={false} start={e3[3]} size={52} color={RED}>14 is less than 15</Label>
        </>
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Rh g={GV} n={4} start={4} stag={4} />
    <Label x={GV.ox + 2 * GV.u} y={GV.oy + 14} start={wf(scene, 0, 'four')} size={60} weight={900} color={GRN}>4</Label>
    <Chip x={1000} y={300} start={wf(scene, 0, 'thirty two')} color={GRN} size={56}>32 small</Chip>
    <Chip x={1000} y={450} start={wf(scene, 1, 'any size')} color={VIO} size={56}>any size?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Rh g={GV} n={4} />
    <Label x={GV.ox + 2 * GV.u} y={GV.oy + 14} start={0} size={60} weight={900} color={GRN}>4</Label>
    <Chip x={980} y={200} start={0} color={GRN} size={56}>32 small</Chip>
    <Chip x={980} y={320} start={0} color={VIO} size={56}>any size?</Chip>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const cellsAll = (n: number, k: number) => { const o: IJ[] = []; for (let b = 0; b <= n - k; b++) for (let a = 0; a <= n - k; a++) o.push([a, b]); return o; };
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const g = GV;
  const t16 = wf(scene, 0, 'sixteen'), t9 = wf(scene, 0, 'nine');
  const t4 = wf(scene, 1, 'four'), t1 = wf(scene, 1, 'one');
  const tTh = wf(scene, 1, 'thirty');
  const rs = (k: number) => cellsAll(4, k).map(([a, b]) => L(g, rh(a, b, k)));
  const tDouble = wf(scene, 2, 'double');
  return (
    <>
      <Rh g={g} n={4} />
      <Slide spots={spread(rs(1), wf(scene, 0, 'leaning'), t9 - 8)} color={AMB} end={t9} />
      <Slide spots={spread(rs(2), t9, L1 - 6)} color={AMB} end={L1 + 4} />
      <Slide spots={spread(rs(3), L1, t1 - 6)} color={AMB} end={t1} />
      <Slide spots={spread(rs(4), t1, t1 + 1)} color={AMB} end={L2} />
      <EqSplit x={980} y={280} parts={[[T`16`, t16], [T`+ 9`, t9], [T`+ 4`, t4], [T`+ 1`, t1], [T`= 30`, tTh]]} />
      <Poly p={L(g, rh(1, 1, 2))} start={wf(scene, 2, 'each')} end={L3} color={AMB} a={0.15} />
      <Poly p={L(g, [[3, 1], [1, 3]])} start={wf(scene, 2, 'each')} end={L3} color={INK} dash w={8} />
      <Poly p={L(g, up(1, 1, 2))} start={wf(scene, 2, 'pointing up', 1)} end={L3} color={GRN} a={0.4} />
      <Poly p={L(g, dn(1, 1, 2))} start={wf(scene, 2, 'pointing down', 1)} end={L3} color={VIO} a={0.4} />
      <EqSplit x={980} y={440} parts={[[T`30 \times 2 =`, tDouble]]} />
      <Badge x={1420} y={540} size={220} value="60" start={at(scene, 3)} />
      <Confetti x={1420} y={540} start={at(scene, 3)} seed={11} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const g = GR;
  const turn = wf(scene, 1, 'leaves');
  const col = f >= wf(scene, 1, 'ups') + 4 ? VIO : GRN;
  const c = pt(g, [1.5, 1.5]);
  const t = [wf(scene, 0, 'one'), wf(scene, 0, 'size'), wf(scene, 0, 'time')];
  return (
    <>
      <Tbl start={wf(scene, 0, 'count')} cells={[[0, 0, '9', t[0]], [0, 1, '9', t[0]], [1, 0, '4', t[1]], [1, 1, '4', t[1]], [2, 0, '1', t[2]], [2, 1, '1', t[2]]]} />
      <HalfTurn c={c} start={turn}>
        <Rh g={g} n={3} />
        {U2.map(([a, b], i) => <Poly key={i} p={L(g, up(a, b, 2))} start={L1} color={col} />)}
      </HalfTurn>
      <Label x={g.ox + 2.25 * g.u} y={200} start={wf(scene, 1, 'double')} size={80} weight={900} color={VIO}>ups × 2</Label>
      <SignOff start={wf(scene, 2, 'happy') - 8} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': Small,
  'sol1-two': Two,
  'sol1-three': Three,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the plain leaning rhombus with a "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { ox: 40, oy: 380, u: 130 };
  const bg = L(g, rh(0, 0, 3));
  const ls: [IJ, IJ][] = [];
  for (let c = 0; c <= 3; c++) { ls.push([[0, c], [3, c]]); ls.push([[c, 0], [c, 3]]); }
  for (let c = 1; c < 6; c++) { const m = Math.min(c, 3); ls.push([[m, c - m], [c - m, m]]); }
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Spot them', <span key="a" style={{ color: RED }}>all?</span>]}>
      <svg width={640} height={420} viewBox="0 0 640 420">
        <polygon points={str(bg)} fill="#fff" />
        {ls.map(([p, q], i) => { const [x1, y1] = pt(g, p), [x2, y2] = pt(g, q); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5b6478" strokeWidth={5} strokeLinecap="round" />; })}
        <polygon points={str(bg)} fill="none" stroke="#5b6478" strokeWidth={9} strokeLinejoin="round" />
        <text x={ctr(bg)[0]} y={ctr(bg)[1] + 6} textAnchor="middle" dominantBaseline="central" fontSize={170} fontWeight={900} fill={RED} stroke="#fff" strokeWidth={14} paintOrder="stroke">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
