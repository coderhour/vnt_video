import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-ten-dot-sharp-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ACU = '#21c45d'; // acute
const RIG = '#7b61ff'; // right
const OBT = '#f59e0b'; // obtuse
const RED = C.red;
const BLU = '#3c83f6';
const TEA = '#14b8a6';
const PNK = '#e0529c';
const GRY = '#8d9ab3';
const DOT = '#333';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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

const col = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;
const RX = 1000;

// ---------- geometry: n equally spaced dots; point k at -90deg + 360/n*k (k grows clockwise on screen) ----------
type G = { n: number; cx: number; cy: number; r: number };
const G10: G = { n: 10, cx: 560, cy: 470, r: 300 };
const G12: G = { n: 12, cx: 560, cy: 470, r: 300 };
const ang = (g: G, k: number) => ((-90 + (360 / g.n) * k) * Math.PI) / 180;
const pt = (g: G, k: number, rr = g.r): [number, number] => [g.cx + rr * Math.cos(ang(g, k)), g.cy + rr * Math.sin(ang(g, k))];
const cen = (g: G): [number, number] => [g.cx, g.cy];
const mod = (g: G, k: number) => ((k % g.n) + g.n) % g.n;
const vis = (f: number, s: number, e: number) => ease(f, s, 10) * (1 - ease(f, e - 7, 7));

const Fig: React.FC<{ g: G; dotAt?: (k: number) => number; dr?: number; o?: number; children?: React.ReactNode }> = ({ g, dotAt, dr = 12, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#c9ceda" strokeWidth={dr > 9 ? 4 : 3} />
      {children}
      {range(g.n).map((k) => {
        const [x, y] = pt(g, k);
        const s = dotAt ? pop(f, dotAt(k)) : 1;
        return <circle key={k} cx={x} cy={y} r={dr * Math.max(0, Math.min(1.15, s))} fill={DOT} />;
      })}
    </svg>
  );
};

const Poly: React.FC<{ g: G; ks: number[]; color: string; start: number; end?: number; ghostAt?: number; w?: number; fill?: boolean }> = ({
  g, ks, color, start, end = INF, ghostAt = INF, w = 8, fill = true,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const pts = ks.map((k) => pt(g, k).join(',')).join(' ');
  const o = (1 - ease(f, end - 7, 7)) * (1 - 0.86 * ease(f, ghostAt, 6)) * ease(f, start, 4);
  return (
    <polygon points={pts} fill={fill ? color : 'none'} fillOpacity={0.14 * ease(f, start + 10, 14)} stroke={color} strokeWidth={w} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(f, start, 22)} opacity={o} />
  );
};

const Seg: React.FC<{ a: [number, number]; b: [number, number]; color: string; start: number; end?: number; w?: number }> = ({ a, b, color, start, end = INF, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const p = ease(f, start, 16);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />;
};

const Arc: React.FC<{ g: G; a: number; steps: number; color: string; start: number; end?: number; w?: number; off?: number }> = ({ g, a, steps, color, start, end = INF, w = 14, off = 0 }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const rr = g.r + off;
  const [x1, y1] = pt(g, a, rr);
  const [x2, y2] = pt(g, a + steps, rr);
  return (
    <path d={`M ${x1} ${y1} A ${rr} ${rr} 0 ${steps * 2 > g.n ? 1 : 0} 1 ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(f, start, 22)} opacity={ease(f, start, 4) * (1 - ease(f, end - 7, 7))} />
  );
};

const Wedge: React.FC<{ g: G; a: number; steps: number; color: string; start: number; end?: number; op?: number }> = ({ g, a, steps, color, start, end = INF, op = 0.2 }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const [x1, y1] = pt(g, a);
  const [x2, y2] = pt(g, a + steps);
  return <path d={`M ${g.cx} ${g.cy} L ${x1} ${y1} A ${g.r} ${g.r} 0 ${steps * 2 > g.n ? 1 : 0} 1 ${x2} ${y2} Z`} fill={color} fillOpacity={op * ease(f, start, 14) * (1 - ease(f, end - 7, 7))} />;
};

const Hi: React.FC<{ g: G; k: number; color: string; start: number; end?: number; r?: number; glow?: boolean }> = ({ g, k, color, start, end = INF, r = 24, glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = pt(g, k);
  const rr = (r + (glow ? 6 * Math.sin(f / 5) : 0)) * Math.min(1.1, pop(f, start));
  return <circle cx={x} cy={y} r={rr} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={7} opacity={1 - ease(f, end - 7, 7)} />;
};

/** Square corner mark at corner c between the sides to a and b. */
const RMark: React.FC<{ g: G; c: number; a: number; b: number; color: string; start: number; end?: number; s?: number }> = ({ g, c, a, b, color, start, end = INF, s = 40 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [cx, cy] = pt(g, c);
  const un = (k: number): [number, number] => {
    const [x, y] = pt(g, k);
    const d = Math.hypot(x - cx, y - cy);
    return [(x - cx) / d, (y - cy) / d];
  };
  const u = un(a);
  const v = un(b);
  const P = (p: number, q: number) => `${cx + s * (p * u[0] + q * v[0])},${cy + s * (p * u[1] + q * v[1])}`;
  const sc = Math.min(1.25, pop(f, start));
  return (
    <polyline points={`${P(1, 0)} ${P(1, 1)} ${P(0, 1)}`} fill="none" stroke={color} strokeWidth={8} strokeLinejoin="miter" opacity={1 - ease(f, end - 7, 7)} transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`} />
  );
};

const Dash: React.FC<{ x: number; y: number; r?: number; color: string; start: number; end?: number }> = ({ x, y, r = 8, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={x} cy={y} r={r * Math.min(1.1, pop(f, start))} fill={color} />;
};

// ---------- HTML building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

type Part = [React.ReactNode, number];
const Seq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; weight?: number; center?: boolean; w?: number; end?: number }> = ({
  x, y, parts, size = 52, color = C.ink, weight = 800, center = false, w, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), display: 'inline-block', transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, marginRight: '0.28em' }}>{t}</span>
      ))}
    </div>
  );
};

type Piece = [string, number, string?];
/** One KaTeX row built piece by piece; each piece appears when its word is spoken. A piece may carry a phantom placeholder (fractions). */
const PE: React.FC<{ x: number; y: number; pieces: Piece[]; size?: number; color?: string; end?: number; center?: boolean; from?: number }> = ({ x, y, pieces, size = 60, color = C.ink, end = INF, center = false, from }) => {
  const f = useCurrentFrame();
  const s0 = from ?? pieces[0][1];
  if (f < s0 || f >= end) return null;
  const tex = pieces.map(([t, s, ph]) => (f >= s ? t : ph ?? '')).join(' ');
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, s0, 12)) * 14}px)`, opacity: ease(f, s0, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A label centred on (x, y) that pops in (corner marks, angle labels on the figure). */
const PopL: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 56, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, start))})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7), textShadow: '0 0 6px #f6f7fb, 0 0 6px #f6f7fb, 0 0 6px #f6f7fb' }}>{children}</div>
  );
};

/** Fixed-width rounded tag (pill). */
const Tag: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color, soft = false, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, p)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', textAlign: 'center',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 24px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Icon: React.FC<{ kind: 'acute' | 'right' | 'obtuse'; x: number; y: number; start: number }> = ({ kind, x, y, start }) => {
  const f = useCurrentFrame();
  const col_ = kind === 'acute' ? ACU : kind === 'right' ? RIG : OBT;
  const pts = kind === 'acute' ? '10,130 160,130 85,10' : kind === 'right' ? '10,130 160,130 10,10' : '10,130 190,130 50,96';
  return (
    <svg width={200} height={150} viewBox="0 0 200 150" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), transform: `scale(${0.85 + 0.15 * ease(f, start, 12)})` }}>
      <polygon points={pts} fill={col_} fillOpacity={0.18} stroke={col_} strokeWidth={9} strokeLinejoin="round" />
      {kind === 'right' && <polyline points="10,98 42,98 42,130" fill="none" stroke={col_} strokeWidth={7} />}
    </svg>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Ten points are equally spaced around a circle.')} How many triangles with vertices among these points have {mk(m2, 'all three angles less than 90°')}?
    </div>
  );
};
const CH = ['10', '20', '40', '60', '80'];
const Choices5: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ background: green ? ACU : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? ACU : p > 0.05 ? RIG : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const GI: G = { n: 10, cx: 960, cy: 460, r: 320 };
const Intro: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 0, 'join any three');
  const t1 = wf(scene, 0, 'sharp');
  return (
    <>
      <Fig g={GI}>
        <Poly g={GI} ks={[0, 3, 7]} color="#555" start={t0} fill={false} />
      </Fig>
      {[0, 3, 7].map((k, i) => {
        const [x, y] = pt(GI, k, GI.r + 62);
        return <PopL key={k} x={x} y={y} start={t1 + i * 6} color={RIG} size={80}>?</PopL>;
      })}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { n: 10, cx: 960 - 400 * k, cy: 460 + 10 * k, r: 320 - 65 * k };
  const pulses = sq(scene, 3, 'ten twenty forty sixty eighty');
  return (
    <>
      <Fig g={g}>
        <Poly g={g} ks={[0, 3, 7]} color="#555" start={-100} end={26} fill={false} />
      </Fig>
      <QCard x={RX} y={150} w={880} sz={48} m1={wf(scene, 1, 'ten points')} m2={wf(scene, 2, 'all three angles')} />
      <Choices5 x={RX} y={590} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sharp = wf(scene, 0, 'acute triangle');
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={48} />
      <Choices5 x={60} y={340} />
      <Icon kind="acute" x={80} y={440} start={wf(scene, 0, 'means an')} />
      <Seq x={310} y={470} parts={[[T`all 3 angles < 90°`, wf(scene, 0, 'all three angles')], ['→', sharp - 4], [<span key="a" style={{ color: ACU }}>acute</span>, sharp], ['(every corner sharp)', wf(scene, 0, 'every corner')]]} size={54} />
      <Icon kind="acute" x={110} y={590} start={wf(scene, 1, 'acute')} />
      <Icon kind="right" x={690} y={590} start={wf(scene, 1, 'right')} />
      <Icon kind="obtuse" x={1260} y={590} start={wf(scene, 1, 'obtuse')} />
      <Label x={130} y={745} start={wf(scene, 1, 'acute')} size={52} color={ACU} w={200}>acute</Label>
      <Label x={710} y={745} start={wf(scene, 1, 'right')} size={52} color={RIG} w={200}>right</Label>
      <Label x={1270} y={745} start={wf(scene, 1, 'obtuse')} size={52} color={OBT} w={200}>obtuse</Label>
      <Seq x={1490} y={640} parts={[['angle', wf(scene, 1, 'wider than')], [T`> 90°`, wf(scene, 1, 'ninety')]]} size={52} color={OBT} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} />
    <Choices5 x={60} y={470} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g = G10;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const slots = sq(scene, 1, 'ten nine eight');
  const six = w(2, 'six orders');
  const COLS = [BLU, PNK, TEA];
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const f = useCurrentFrame();
  const tA = w(0, 'count the');
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - w(0, 'first')) / 24)));
  return (
    <>
      <Fig g={g}>
        <Poly g={g} ks={[0, 2, 5]} color="#555" start={w(2, 'but each')} fill={false} />
        {[0, 2, 5].map((k, i) => <Hi key={k} g={g} k={k} color={COLS[i]} start={w(2, 'but each')} r={22} />)}
      </Fig>
      {/* L1 */}
      <Win from={tA} to={L2}>
        <Tag x={960} y={200} w={340} start={tA} color={GRY} soft size={50}>all triangles</Tag>
        <Label x={960} y={296} start={tA + 2} size={54}>=</Label>
        <Tag x={1020} y={290} w={210} start={tA + 4} color={ACU}>acute</Tag>
        <Label x={1242} y={296} start={tA + 6} size={54}>+</Label>
        <Tag x={1290} y={290} w={200} start={tA + 8} color={RIG}>right</Tag>
        <Label x={1502} y={296} start={tA + 10} size={54}>+</Label>
        <Tag x={1550} y={290} w={240} start={tA + 12} color={OBT}>obtuse</Tag>
        <div style={{ position: 'absolute', left: 1290, top: 385, width: 500, height: 22, borderLeft: `6px solid ${OBT}`, borderRight: `6px solid ${OBT}`, borderBottom: `6px solid ${OBT}`, boxSizing: 'border-box', opacity: ease(f, w(0, 'not acute'), 10) }} />
        <Label x={1540} y={420} center start={w(0, 'not acute')} size={52} color={OBT}>count these</Label>
        <div style={{ position: 'absolute', left: 950, top: 190, width: 360, height: 90, borderRadius: 45, border: `5px solid ${BLU}`, opacity: pulse }} />
      </Win>
      {/* L2 */}
      <Win from={L2} to={INF}>
        {[0, 1, 2].map((i) => {
          const s = [10, 9, 8][i];
          return (
            <div key={i} style={{ position: 'absolute', left: RX + i * 150, top: 190, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${COLS[i]}`, background: f >= slots[i] ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: COLS[i] }}>
              {f >= slots[i] ? <span style={{ transform: `scale(${Math.min(1.15, pop(f, slots[i]))})` }}>{s}</span> : null}
            </div>
          );
        })}
        <PE x={RX} y={320} size={64} pieces={[['10', slots[0]], [T`\times 9`, slots[1]], [T`\times 8`, slots[2]], ['= 720', w(1, 'seven')]]} />
      </Win>
      {/* L3 */}
      {PERMS.map((p, k) => {
        const s = six + 8 + k * 12;
        return (
          <Tag key={k} x={RX + (k % 3) * 220} y={470 + Math.floor(k / 3) * 90} w={200} start={s} color={GRY} soft size={48}>
            <span style={{ display: 'inline-flex', gap: 14, alignItems: 'center', height: 40 }}>
              {p.map((c, j) => <span key={j} style={{ display: 'inline-block', width: 32, height: 32, borderRadius: 16, background: COLS[c] }} />)}
            </span>
          </Tag>
        );
      })}
      <PE x={RX} y={650} size={64} pieces={[['720', w(2, 'seven')], [T`\div 6`, w(2, 'over six', 0, 0, 0)], [col(ACU, '= 120') + T`\text{ triangles}`, w(2, 'one hundred twenty')]]} />
    </>
  );
};

// ---------- solution 1: the inscribed angle ----------
const SolAngle: SceneComponent = ({ scene }) => {
  const g = G10;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cen_ = cen(g);
  const [x1, y1] = pt(g, 0, 215);
  const xm = pt(g, 0.5, 215);
  void x1; void y1;
  return (
    <>
      <Fig g={g}>
        <Poly g={g} ks={[0, 3, 7]} color="#555" start={6} end={L5} fill={false} />
        <Hi g={g} k={0} color={BLU} start={w(0, 'each corner')} end={L5} glow />
        <Arc g={g} a={3} steps={4} color={BLU} start={w(0, 'looks across')} end={L5} w={18} />
        <Wedge g={g} a={3} steps={4} color={BLU} start={w(1, 'center angle')} end={L3} />
        <Seg a={cen_} b={pt(g, 3)} color={BLU} start={w(1, 'center angle')} end={L3} w={7} />
        <Seg a={cen_} b={pt(g, 7)} color={BLU} start={w(1, 'center angle')} end={L3} w={7} />
        {range(10).map((k) => <Seg key={k} a={cen_} b={pt(g, k)} color="#9aa3b8" start={L3 + 6 + k * 7} end={L5} w={4} />)}
        <Wedge g={g} a={0} steps={1} color={BLU} start={w(2, 'each step')} end={L5} op={0.35} />
        {/* L5: diameter + right angle */}
        <Poly g={g} ks={[0, 2, 5]} color={RIG} start={w(4, 'five steps')} />
        <Arc g={g} a={5} steps={5} color={RIG} start={w(4, 'half the')} w={18} />
        <RMark g={g} c={2} a={0} b={5} color={RIG} start={w(4, 'ninety')} />
        <Hi g={g} k={2} color={RIG} start={w(4, 'ninety')} r={30} />
      </Fig>
      <PopL x={xm[0]} y={xm[1]} start={w(2, 'thirty-six')} end={L5} size={48} color={BLU}>36°</PopL>
      {/* right panel */}
      <Tag x={RX} y={220} start={w(0, 'each corner')} end={L2} color={BLU} w={230}>corner</Tag>
      <Tag x={RX} y={310} start={w(0, 'looks across')} end={L2} color={BLU} soft>the arc it looks across</Tag>
      <Seq x={RX} y={240} parts={[['corner angle =', w(1, "corner's")], ['½ × center angle', w(1, 'half')]]} size={54} w={880} end={L3} />
      <PE x={RX} y={240} size={64} pieces={[[T`360^\circ`, w(2, 'three hundred sixty')], [T`\div 10`, w(2, 'three hundred sixty', 0, 12)], [T`= 36^\circ`, w(2, 'thirty-six')]]} />
      <PE x={RX} y={360} size={64} pieces={[[T`36^\circ \div 2`, w(3, 'half')], [col(BLU, T`= 18^\circ`), w(3, 'eighteen')]]} />
      <Label x={RX} y={470} start={w(3, 'each step')} size={52} color={BLU} w={880}>each step looked across: +18°</Label>
      <PE x={RX} y={600} size={64} pieces={[['5', w(4, 'five')], [T`\times 18^\circ`, w(4, 'times')], [col(RIG, T`= 90^\circ`), w(4, 'ninety')]]} />
      <Tag x={RX} y={710} start={w(4, 'a right angle')} color={RIG} size={52}>a right angle!</Tag>
    </>
  );
};

// ---------- solution 1: right triangles ----------
const SolRight: SceneComponent = ({ scene }) => {
  const g = G10;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const dia = range(5).map((k) => w(1, 'five diameters', 0, 14 * k));
  const stepStart = w(1, 'can take');
  const third = [1, 2, 3, 4, 6, 7, 8, 9];
  const iv = 14;
  const count = Math.max(0, Math.min(8, Math.floor((f - stepStart) / iv) + 1));
  const tIdx = Math.max(0, Math.min(7, Math.floor((f - stepStart) / iv)));
  void tIdx;
  const two = w(2, 'two diameter');
  return (
    <>
      <Fig g={g}>
        <Seg a={pt(g, 0)} b={pt(g, 5)} color={RIG} start={w(0, 'diameter')} w={12} />
        {[1, 2, 3, 4].map((k) => <Seg key={k} a={pt(g, k)} b={pt(g, k + 5)} color={RIG} start={dia[k]} end={w(1, 'each one')} w={9} />)}
        {third.map((j, i) => (
          <Poly key={j} g={g} ks={[0, 5, j]} color={RIG} start={stepStart + i * iv} ghostAt={stepStart + (i + 1) * iv} end={L3} w={7} />
        ))}
        <Seg a={pt(g, 2)} b={pt(g, 7)} color={RIG} start={two} w={9} />
        <Dash x={g.cx} y={g.cy} r={11} color={RIG} start={w(2, 'no triangle', 0, 20)} />
      </Fig>
      <Tag x={RX} y={220} start={w(0, 'five steps')} end={L2} color={RIG} soft>5 steps across</Tag>
      <Seq x={RX} y={220} parts={[['10 points', w(1, 'ten points')], ['→ 5 diameters', w(1, 'five diameters')]]} size={54} end={L3} />
      <Tag x={RX} y={330} start={stepStart} end={L3} color={RIG} w={600} size={56}>{`third corner ×${count}`}</Tag>
      <PE x={RX} y={250} size={60} pieces={[['5', w(2, 'five')], [T`\times 8`, w(2, 'eight')], [col(RIG, '= 40'), w(2, 'forty')], [T`\text{ right triangles}`, w(2, 'right triangles')]]} />
      <Seq x={RX} y={440} parts={[['no triangle has', w(2, 'no triangle')], ['2 diameter sides', two]]} size={54} w={880} />
    </>
  );
};

// ---------- solution 1: obtuse ----------
const SolObtuse: SceneComponent = ({ scene }) => {
  const g = G10;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const sixAt = w(0, 'six steps');
  const pairs: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
  const pS = w(4, 'the next four');
  return (
    <>
      <Fig g={g}>
        {/* L1: the example obtuse triangle and its far arc */}
        <Poly g={g} ks={[0, 2, 4]} color={OBT} start={w(0, 'a corner')} end={L4} w={9} />
        <Arc g={g} a={4} steps={6} color={OBT} start={w(0, 'across')} end={L4} w={18} />
        <Hi g={g} k={2} color={OBT} start={w(0, 'a corner')} end={L3} />
        {/* L2: the gaps */}
        <Arc g={g} a={0} steps={2} color={BLU} start={w(1, 'the three gaps')} end={L4} w={18} off={-0} />
        <Arc g={g} a={2} steps={2} color={TEA} start={w(1, 'the three gaps', 0, 8)} end={L4} w={18} />
        {/* L3: five neighbours */}
        <Arc g={g} a={0} steps={4} color={OBT} start={w(2, 'corners')} end={L4} w={10} off={34} />
        {range(5).map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(2, 'corners', 0, 6 + k * 5)} end={L4} r={22} />)}
        {/* L4-L6: start and the next four */}
        <Hi g={g} k={0} color={RIG} start={w(3, 'the start')} end={L5} r={28} glow />
        {[1, 2, 3, 4].map((k) => <Hi key={k} g={g} k={k} color={OBT} start={pS} r={22} />)}
        {pairs.map(([a, b], i) => <Poly key={i} g={g} ks={[0, a, b]} color={OBT} start={pS + 30 + i * 16} ghostAt={pS + 46 + i * 16} w={6} />)}
        <Arc g={g} a={0} steps={4} color={OBT} start={pS} w={10} off={34} />
      </Fig>
      <PopL x={341} y={541} start={sixAt + 10} end={L4} size={56} color={OBT}>6</PopL>
      <PopL x={560} y={228} start={w(3, 'the start')} end={L5} size={50} color={RIG}>start</PopL>
      {/* right panel */}
      <PE x={RX} y={210} size={62} pieces={[['6', sixAt], [T`\times 18^\circ`, sixAt + 12], [col(OBT, T`= 108^\circ`), w(0, 'one hundred eight')]]} end={L3} />
      <Tag x={RX} y={310} start={w(0, 'obtuse')} end={L3} color={OBT} w={240}>obtuse</Tag>
      <PE x={RX} y={400} size={56} pieces={[[T`\text{gap} + \text{gap} + \text{gap}`, w(1, 'the three gaps')], [T`= 10 \text{ steps}`, w(1, 'ten steps')]]} end={L4} />
      <PE x={RX} y={490} size={62} pieces={[['10 - 6', w(2, 'six or more')], ['= 4', w(2, 'four or less')]]} end={L4} />
      <Seq x={RX} y={580} parts={[['the other two gaps ≤', w(2, 'the other two')], ['4', w(2, 'four or less')]]} size={52} w={880} end={L4} />
      <Seq x={RX} y={670} parts={[['all', w(2, 'all three')], ['3', w(2, 'all three', 1)], ['corners fit in', w(2, 'corners')], ['5', w(2, 'five')], ['neighboring points', w(2, 'neighboring')]]} size={52} w={880} end={L4} color={OBT} />
      <Tag x={RX} y={220} start={w(3, 'there are ten')} end={L5} color={RIG} w={420} size={56}>start × 10</Tag>
      <Seq x={RX} y={310} parts={[['the other 2 come from the next 4 points', w(4, 'the other two')]]} size={52} w={880} end={L6} color={OBT} />
      {pairs.map((p, i) => {
        const s = pS + 30 + i * 16;
        const mg: G = { n: 10, cx: RX + 60 + (i % 3) * 140, cy: 530 + Math.floor(i / 3) * 140, r: 54 };
        return (
          <Fig key={i} g={mg} dr={4} o={ease(f, s, 8) * (1 - ease(f, L6 - 8, 8))}>
            <Poly g={mg} ks={[0, p[0], p[1]]} color={OBT} start={s} w={6} />
          </Fig>
        );
      })}
      <PE x={RX + 420} y={520} size={62} from={w(4, 'four times')} pieces={[[T`\dfrac{4 \times 3}{2}`, w(4, 'over two'), T`\dfrac{4 \times 3}{\phantom{2}}`], [T`= 6`, w(4, 'six ways')]]} end={L6} />
      <PE x={RX} y={640} size={64} pieces={[['10', w(5, 'ten')], [T`\times 6`, w(5, 'times six')], [col(OBT, '= 60'), w(5, 'sixty')], [T`\text{ obtuse}`, w(5, 'obtuse')]]} />
      <Seq x={RX} y={740} parts={[['only one gap ≥ 6', w(5, 'only one')]]} size={50} color={OBT} />
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t20 = w(1, 'twenty');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Fig g={G10} />
      <PE x={RX} y={230} size={84} pieces={[[col(GRY, '120'), w(0, 'one hundred twenty')], ['-', w(0, 'minus')], [col(RIG, '40'), w(0, 'forty')], ['-', w(0, 'minus', 0, 0, 1)], [col(OBT, '60'), w(0, 'sixty')], ['=', w(0, 'leaves')], [col(ACU, '20'), t20]]} />
      <Choices5 x={RX} y={560} greenAt={t20} />
      <Confetti x={1400} y={400} start={t20} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: gaps ----------
const MINI = (cx: number, cy: number): G => ({ n: 10, cx, cy, r: 95 });
const Sol2: SceneComponent = ({ scene }) => {
  const g = G10;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const m1 = MINI(1210, 395), m2 = MINI(1665, 395);
  const p1s = w(3, 'short gap'), p2s = w(3, 'same');
  const p2End = lineEnd(scene, 3) - 6;
  const iv1 = (p2s - 4 - p1s) / 10, iv2 = (p2End - p2s) / 10;
  const c1 = Math.max(0, Math.min(10, Math.floor((f - p1s) / iv1) + 1));
  const c2 = Math.max(0, Math.min(10, Math.floor((f - p2s) / iv2) + 1));
  const act = f < p2s ? 1 : 2;
  const s1 = range(10).map((s) => [s, s + 2, s + 6].map((k) => mod(g, k)));
  const s2 = range(10).map((s) => [s, s + 3, s + 6].map((k) => mod(g, k)));
  return (
    <>
      <Fig g={g}>
        <Arc g={g} a={0} steps={3} color={BLU} start={w(0, 'direct way')} end={L3} w={16} />
        <Arc g={g} a={3} steps={4} color={TEA} start={w(0, 'direct way', 0, 8)} end={L3} w={16} />
        <Arc g={g} a={7} steps={3} color={PNK} start={w(0, 'direct way', 0, 16)} end={L3} w={16} />
        <Poly g={g} ks={[0, 3, 7]} color={ACU} start={w(0, 'direct way')} end={L3} w={8} />
        {s1.map((ks, s) => <Poly key={'a' + s} g={g} ks={ks} color={ACU} start={p1s + s * iv1} ghostAt={p1s + (s + 1) * iv1} end={p2s - 2} w={6} />)}
        {s2.map((ks, s) => <Poly key={'b' + s} g={g} ks={ks} color={ACU} start={p2s + s * iv2} ghostAt={p2s + (s + 1) * iv2} end={L6} w={6} />)}
      </Fig>
      <Tag x={RX} y={210} start={w(0, 'acute means')} end={L2} color={ACU} soft size={52}>acute: every gap</Tag>
      <Label x={RX + 470} y={216} start={w(0, 'five')} end={L2} size={56} color={ACU}>{'< 5'}</Label>
      <Win from={L2} to={L3}>
        <PE x={RX} y={230} size={62} pieces={[[T`\text{every gap} \le 4`, w(1, 'every gap')]]} />
        <PE x={RX} y={350} size={62} pieces={[[T`4 + 4 + 4`, w(1, 'three gaps')], [T`= 12`, w(1, 'twelve')]]} />
        <PE x={RX} y={470} size={62} pieces={[[T`\text{but gaps add to } 10`, w(1, 'but we')]]} />
      </Win>
      {/* L3-L5: pattern cards */}
      <Win from={w(2, 'two four four')} to={L6}>
        <Box x={1000} y={200} w={420} h={400} start={w(2, 'two four four')} color={act === 1 && f >= p1s && f < L5 ? ACU : GRY} />
        <Box x={1450} y={200} w={430} h={400} start={w(2, 'three three four')} color={act === 2 && f >= p2s && f < L5 ? ACU : GRY} />
      </Win>
      <PE x={1210} y={215} center size={60} pieces={[[T`(2, 4, 4)`, w(2, 'two four four')]]} end={L6} />
      <PE x={1665} y={215} center size={60} pieces={[[T`(3, 3, 4)`, w(2, 'three three four')]]} end={L6} />
      <Fig g={m1} dr={6} o={Math.min(ease(f, w(2, 'two four four'), 10), 1 - ease(f, L6 - 8, 8))}>
        <Poly g={m1} ks={[0, 2, 6]} color={ACU} start={w(2, 'two four four') + 4} end={L6} w={6} />
      </Fig>
      <Fig g={m2} dr={6} o={Math.min(ease(f, w(2, 'three three four'), 10), 1 - ease(f, L6 - 8, 8))}>
        <Poly g={m2} ks={[0, 3, 6]} color={ACU} start={w(2, 'three three four') + 4} end={L6} w={6} />
      </Fig>
      <Tag x={1210 - 100} y={610} w={200} start={p1s} end={L6} color={ACU} size={52}>{`×${c1}`}</Tag>
      <Tag x={1665 - 100} y={610} w={200} start={p2s} end={L6} color={ACU} size={52}>{`×${c2}`}</Tag>
      <PE x={RX} y={710} size={76} pieces={[['10', w(4, 'ten')], ['+ 10', w(4, 'plus')], [col(ACU, T`= 20 \;\checkmark`), w(4, 'twenty')]]} end={L6} />
      <Win from={L6} to={INF}>
        <Label x={RX} y={250} start={L6} size={64} color={ACU}>When to use it</Label>
        <div style={{ position: 'absolute', left: RX, top: 350, width: 840, boxSizing: 'border-box', background: '#fff', border: `5px solid ${ACU}`, borderRadius: 40, padding: '20px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.25 }}>
          evenly spaced points, only a few gap patterns
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const L5 = L[4];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CX = [60, 980, 60, 980];
  const CY = [140, 140, 490, 490];
  const o = (i: number) => {
    const next = i < 3 ? L[i + 1] : L5;
    const base = f < L[i] ? 0 : f < next ? 1 : 0.4;
    return base * (1 - ease(f, L5 - 8, 8)) * ease(f, L[i], 8);
  };
  const mg = (i: number): G => ({ n: 10, cx: CX[i] + 150, cy: CY[i] + 212, r: 92 });
  const hdr = (i: number, v: string, s: number) => <Tag x={CX[i] + 24} y={CY[i] + 14} start={s} color={RED} w={130} size={56}>{v}</Tag>;
  const g = G10;
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ opacity: o(i) }}><Box x={CX[i]} y={CY[i]} w={880} h={330} start={L[i]} /></div>
      ))}
      {/* card 1: 40 */}
      <div style={{ opacity: o(0) }}>
        {hdr(0, '40', w(0, 'forty'))}
        <Fig g={mg(0)} dr={8}><Poly g={mg(0)} ks={[0, 5, 2]} color={RIG} start={w(0, 'diameter')} w={6} /><RMark g={mg(0)} c={2} a={0} b={5} color={RIG} start={w(0, 'right angle')} s={26} /></Fig>
        <Label x={CX[0] + 300} y={CY[0] + 100} start={w(0, 'diameter')} w={560} size={48} color={RIG}>diameter side → right angle, not acute</Label>
      </div>
      {/* card 2: 60 */}
      <div style={{ opacity: o(1) }}>
        {hdr(1, '60', w(1, 'sixty'))}
        <Fig g={mg(1)} dr={8}><Poly g={mg(1)} ks={[0, 2, 4]} color={OBT} start={w(1, 'obtuse')} w={6} /><Arc g={mg(1)} a={0} steps={4} color={OBT} start={w(1, 'fit')} w={7} off={20} /></Fig>
        <Label x={CX[1] + 300} y={CY[1] + 90} start={w(1, 'obtuse')} w={560} size={48} color={OBT}>obtuse → not acute</Label>
        <Label x={CX[1] + 300} y={CY[1] + 160} start={w(1, 'five')} w={560} size={48} color={C.ink}>fit in 5 neighboring points</Label>
      </div>
      {/* card 3: 80 */}
      <div style={{ opacity: o(2) }}>
        {hdr(2, '80', w(2, 'eighty'))}
        <PE x={CX[2] + 40} y={CY[2] + 100} size={60} pieces={[['120', w(2, 'one hundred twenty')], ['- 40', w(2, 'minus')], ['= 80', w(2, 'forty', 0, 10)]]} end={INF} />
        <PE x={CX[2] + 540} y={CY[2] + 100} size={60} pieces={[[col(OBT, '- 60'), w(2, 'forgets')]]} />
        <Label x={CX[2] + 40} y={CY[2] + 200} start={w(2, 'forgets')} size={52} color={OBT}>forgot the obtuse ones</Label>
      </div>
      {/* card 4: 10 */}
      <div style={{ opacity: o(3) }}>
        {hdr(3, '10', w(3, 'ten'))}
        <PE x={CX[3] + 40} y={CY[3] + 100} size={58} pieces={[[T`\text{only } (3, 3, 4)`, w(3, 'only')], [T`\to 10`, w(3, 'four', 0, 12)]]} />
        <Tag x={CX[3] + 40} y={CY[3] + 210} start={w(3, 'missed')} color={RED} soft size={52}>(2, 4, 4) missed</Tag>
      </div>
      {/* L5: (2,4,4) really is acute */}
      <Fig g={g} o={ease(f, L5, 10)}>
        <Poly g={g} ks={[0, 2, 6]} color="#555" start={L5} end={w(4, 'all sharp')} w={9} />
        <Poly g={g} ks={[0, 2, 6]} color={ACU} start={w(4, 'all sharp')} w={11} />
      </Fig>
      <PopL x={330} y={770} start={w(4, 'thirty-six')} size={52} color={BLU}>36°</PopL>
      <PopL x={632} y={305} start={w(4, 'seventy-two')} size={52} color={BLU}>72°</PopL>
      <PopL x={742} y={396} start={w(4, 'seventy-two', 0, 0, 1)} size={52} color={BLU}>72°</PopL>
      <PE x={RX} y={200} size={80} pieces={[[T`(2, 4, 4)`, L5 + 2]]} />
      <Seq x={RX} y={350} parts={[['36° faces 2 steps', w(4, 'thirty-six')]]} size={52} color={BLU} />
      <Seq x={RX} y={440} parts={[['72° faces 4 steps', w(4, 'seventy-two')]]} size={52} color={BLU} />
      <Tag x={RX} y={600} start={w(4, 'all sharp')} color={ACU} size={64}>all sharp!</Tag>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const k = ease(f, L2, 26);
  const g: G = { n: 12, cx: 960 - 400 * k, cy: 460 + 10 * k, r: 330 - 30 * k };
  const t12 = wf(scene, 0, 'twelve points');
  return (
    <>
      <Fig g={g} dotAt={(i) => t12 + i * 5} />
      <Tag x={1480} y={410} start={t12} end={L2} color={RIG} soft size={64}>12 points</Tag>
      <div style={{ position: 'absolute', left: RX, top: 250, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, L2, 10) }}>
        How many triangles have all 3 angles &lt; 90°?
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G12} />
    <Tag x={RX} y={96} start={0} color={ACU} size={52}>Your turn!</Tag>
    <div style={{ position: 'absolute', left: RX, top: 180, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      How many triangles have all 3 angles &lt; 90°?
    </div>
    <Countdown scene={scene} seconds={5} x={1440} y={625} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G12;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const diaS = w(1, 'six diameters');
  const t40 = w(5, 'forty');
  return (
    <>
      <Fig g={g}>
        {range(6).map((k) => <Seg key={k} a={pt(g, k)} b={pt(g, k + 6)} color={RIG} start={diaS + 8 + k * 11} end={L3} w={8} />)}
        <Arc g={g} a={0} steps={5} color={OBT} start={w(2, 'six neighboring')} end={L5} w={10} off={34} />
        {range(6).map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(2, 'six neighboring', 0, 6 + k * 5)} end={L4} r={22} />)}
        <Hi g={g} k={0} color={RIG} start={w(2, 'twelve starts', 0, -30)} end={L5} r={28} glow />
        {[1, 2, 3, 4, 5].map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(3, 'the next five')} end={L5} r={22} />)}
      </Fig>
      <PopL x={560} y={228} start={w(2, 'twelve starts', 0, -30)} end={L5} size={50} color={RIG}>start</PopL>
      <PE x={RX} y={210} size={62} pieces={[['12', w(0, 'twelve')], [T`\times 11`, w(0, 'eleven')], [T`\times 10`, w(0, 'ten')], [T`\div 6`, w(0, 'over six')], [col(GRY, '= 220'), w(0, 'two hundred twenty')]]} end={L5} />
      <PE x={RX} y={320} size={62} pieces={[['6', diaS], [T`\times 10`, w(1, 'ten other')], [col(RIG, '= 60'), w(1, 'sixty')], [T`\text{ right}`, w(1, 'right triangles')]]} end={L5} />
      <Tag x={RX} y={400} start={w(2, 'six neighboring')} end={L4} color={OBT} soft size={52}>fit in 6 neighboring points</Tag>
      <Tag x={RX} y={485} start={w(2, 'twelve starts')} end={L4} color={RIG} w={420} size={52}>start × 12</Tag>
      <PE x={RX} y={440} size={62} from={w(3, 'five times')} pieces={[[T`\dfrac{5 \times 4}{2}`, w(3, 'over two'), T`\dfrac{5 \times 4}{\phantom{2}}`], [T`= 10`, w(3, 'ten ways')]]} end={L5} />
      <PE x={RX} y={650} size={62} pieces={[['12', w(3, 'twelve')], [T`\times 10`, w(3, 'times ten')], [col(OBT, '= 120'), w(3, 'one hundred twenty')], [T`\text{ obtuse}`, w(3, 'obtuse')]]} end={L5} />
      <PE x={RX} y={280} size={72} pieces={[[col(GRY, '220'), L5 + 4], ['-', w(4, 'minus')], [col(RIG, '60'), w(4, 'sixty')], ['-', w(4, 'minus', 0, 0, 1)], [col(OBT, '120'), w(4, 'one hundred twenty')], ['=', w(4, 'leaves')], [col(ACU, '40'), t40]]} />
      <Tag x={RX} y={470} start={w(5, 'acute')} color={ACU} size={72}>40 acute triangles</Tag>
      <Confetti x={1450} y={400} start={t40} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const a: G = { n: 10, cx: 495, cy: 320, r: 150 };
  const b: G = { n: 10, cx: 1425, cy: 320, r: 150 };
  return (
    <>
      <Box x={80} y={140} w={830} h={520} start={0} color={RIG} />
      <Fig g={a} dr={9} o={ease(f, 4, 10)}>
        <Poly g={a} ks={[0, 5, 2]} color={RIG} start={w(0, 'diameter')} w={8} />
        <RMark g={a} c={2} a={0} b={5} color={RIG} start={w(0, 'right angle')} s={30} />
      </Fig>
      <Label x={495} y={510} center start={w(0, 'diameter')} w={740} size={54} color={RIG}>diameter side → right angle</Label>
      <Box x={1010} y={140} w={830} h={520} start={L2} color={OBT} />
      <Fig g={b} dr={9} o={ease(f, L2 + 4, 10)}>
        <Wedge g={b} a={0.5} steps={4} color={OBT} start={w(1, 'less than half')} op={0.25} />
        <Poly g={b} ks={[1, 2, 4]} color={OBT} start={w(1, 'all three')} w={8} />
      </Fig>
      <Label x={1425} y={510} center start={w(1, 'obtuse')} w={740} size={54} color={OBT}>all corners in less than half → obtuse</Label>
      <PE x={960} y={720} center size={64} pieces={[[col(ACU, T`\text{acute}`) + ' =', w(1, 'acute')], [T`\text{all} -`, w(1, 'acute', 0, 14)], [col(RIG, T`\text{right}`) + ' -', w(1, 'the rest', 0, -10)], [col(OBT, T`\text{obtuse}`), w(1, 'the rest')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Pick three hours on a clock face and test your own triangle. See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': SolTotal,
  'sol1-angle': SolAngle,
  'sol1-right': SolRight,
  'sol1-obtuse': SolObtuse,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 10-dot circle, one neutral triangle, a "?" at each corner. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { n: 10, cx: 320, cy: 330, r: 235 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Every', 'Corner', <span key="s" style={{ color: RED }}>Sharp?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 660 }}>
        <svg width={640} height={660} viewBox="0 0 640 660" style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#c9ceda" strokeWidth={6} />
          <polygon points={[0, 3, 7].map((k) => pt(g, k).join(',')).join(' ')} fill="#555" fillOpacity={0.1} stroke="#555" strokeWidth={12} strokeLinejoin="round" />
          {range(10).map((k) => <circle key={k} cx={pt(g, k)[0]} cy={pt(g, k)[1]} r={17} fill={DOT} />)}
        </svg>
        {[0, 3, 7].map((k) => {
          const [x, y] = pt(g, k, g.r + 52);
          return <div key={k} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', fontSize: 100, fontWeight: 900, color: RIG, textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>?</div>;
        })}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
