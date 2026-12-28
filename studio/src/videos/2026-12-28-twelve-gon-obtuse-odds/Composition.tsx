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

export const SLUG = '2026-12-28-twelve-gon-obtuse-odds';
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
const G12: G = { n: 12, cx: 560, cy: 470, r: 300 };
const G9: G = { n: 9, cx: 560, cy: 470, r: 300 };
const ang = (g: G, k: number) => ((-90 + (360 / g.n) * k) * Math.PI) / 180;
const pt = (g: G, k: number, rr = g.r): [number, number] => [g.cx + rr * Math.cos(ang(g, k)), g.cy + rr * Math.sin(ang(g, k))];
const cen = (g: G): [number, number] => [g.cx, g.cy];
const mod = (g: G, k: number) => ((k % g.n) + g.n) % g.n;
const vis = (f: number, s: number, e: number) => ease(f, s, 10) * (1 - ease(f, e - 7, 7));

/** The polygon (edges from `polyAt`), the circle (drawn from `circleAt`, never if undefined) and the dots. */
const Fig: React.FC<{ g: G; dotAt?: (k: number) => number; dr?: number; o?: number; circleAt?: number; polyAt?: number; children?: React.ReactNode }> = ({ g, dotAt, dr = 12, o = 1, circleAt, polyAt = 0, children }) => {
  const f = useCurrentFrame();
  const edges = range(g.n).map((k) => pt(g, k).join(',')).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {polyAt < INF && <polygon points={edges} fill="none" stroke="#c9ceda" strokeWidth={dr > 9 ? 4 : 3} strokeLinejoin="round" opacity={ease(f, polyAt, 12)} />}
      {circleAt !== undefined && <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#c9ceda" strokeWidth={dr > 9 ? 4 : 3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(f, circleAt, 40)} />}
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

const mini = (cx: number, cy: number, r = 90, n = 12): G => ({ n, cx, cy, r });
const cnt = (f: number, start: number, iv: number, max: number) => Math.max(0, Math.min(max, Math.floor((f - start) / iv) + 1));
const FRAC = (a: number, b: number) => T`\dfrac{${a}}{${b}}`;

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[]; variant?: boolean }> = ({ x, y, w, sz, m = [], variant = false }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  const n = variant ? 9 : 12;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(1, `Three of the ${n} vertices`)} of {mk(0, `a regular ${n}-sided polygon`)} are chosen at random. What is the {mk(2, 'probability')} that they form an {mk(3, 'obtuse triangle')}?
    </div>
  );
};
const CH = [FRAC(2, 11), FRAC(3, 11), FRAC(6, 11), FRAC(8, 11), FRAC(9, 11)];
const Choices5: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: green ? ACU : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? ACU : p > 0.05 ? RIG : 'transparent'}`, borderRadius: 18, padding: '4px 10px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={58} color={green ? '#fff' : C.ink} />
            {green ? <span style={{ marginLeft: 8 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

const W = (scene: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);

// ---------- intro ----------
const GI: G = { n: 12, cx: 960, cy: 460, r: 320 };
const Intro: SceneComponent = ({ scene }) => {
  const w = W(scene);
  return (
    <>
      <Fig g={GI}>
        <Poly g={GI} ks={[1, 4, 9]} color="#555" start={w(0, 'pick three')} fill={false} />
      </Fig>
      <PopL x={GI.cx} y={GI.cy} start={w(0, 'obtuse')} color={OBT} size={140}>?</PopL>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = W(scene);
  const k = ease(f, 0, 26);
  const g: G = { n: 12, cx: 960 - 400 * k, cy: 460 + 10 * k, r: 320 - 65 * k };
  const pulses = [...sq(scene, 4, 'a b c'), ...sq(scene, 5, 'd e')];
  const t2 = w(2, 'three of');
  return (
    <>
      <Fig g={g}>
        <Poly g={g} ks={[1, 4, 9]} color="#555" start={-100} end={26} fill={false} />
        {[1, 4, 9].map((c, i) => <Hi key={c} g={g} k={c} color={RIG} start={t2 + 6 * i} end={at(scene, 3)} glow />)}
      </Fig>
      <QCard x={980} y={150} w={880} sz={48} m={[w(1, 'regular'), t2, w(3, 'probability'), w(3, 'obtuse')]} />
      <Choices5 x={980} y={590} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const GS: G = { n: 12, cx: 1690, cy: 700, r: 120 };
const Asked: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const f = useCurrentFrame();
  const ex = w(0, 'exactly');
  const no = w(0, 'count');
  return (
    <>
      <QCard x={60} y={126} w={1800} sz={48} />
      <Choices5 x={60} y={306} />
      <Icon kind="obtuse" x={80} y={480} start={w(0, 'obtuse')} />
      <Seq x={310} y={515} parts={[['angle', w(0, 'wider than')], [T`> 90°`, w(0, 'ninety')]]} size={56} color={OBT} />
      <Icon kind="right" x={800} y={480} start={ex} />
      <Seq x={1030} y={515} parts={[[T`= 90°`, w(0, 'ninety', 0, 0, 1)]]} size={56} color={RIG} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, no, 8) }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <line x1={790} y1={470} x2={1010} y2={640} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        <line x1={1010} y1={470} x2={790} y2={640} stroke={RED} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <Label x={1030} y={585} start={no} size={52} color={RED}>not obtuse</Label>
      <PE x={100} y={670} size={60} pieces={[['P =', w(1, 'we want')], [T`\dfrac{\text{obtuse triangles}}{\text{all triangles}}`, w(1, 'all'), T`\dfrac{\text{obtuse triangles}}{\phantom{\text{all triangles}}}`]]} />
      <Fig g={GS}>
        <Poly g={GS} ks={[1, 4, 9]} color="#555" start={0} fill={false} />
      </Fig>
    </>
  );
};

const GP: G = { n: 12, cx: 320, cy: 705, r: 105 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <Choices5 x={60} y={400} />
    <Fig g={GP} dr={9} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const g = G12;
  const w = W(scene);
  const slots = sq(scene, 1, 'twelve eleven ten');
  const six = w(2, 'six orders');
  const COLS = [BLU, PNK, TEA];
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const f = useCurrentFrame();
  const tA = w(0, 'count');
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - w(0, 'count')) / 24)));
  return (
    <>
      <Fig g={g}>
        <Poly g={g} ks={[0, 2, 5]} color="#555" start={w(2, 'each triangle')} fill={false} />
        {[0, 2, 5].map((k, i) => <Hi key={k} g={g} k={k} color={COLS[i]} start={w(2, 'each triangle')} r={22} />)}
      </Fig>
      <Win from={tA} to={L2}>
        <Tag x={RX} y={250} w={400} start={tA} color={GRY} soft size={56}>all triangles</Tag>
        <div style={{ position: 'absolute', left: RX - 10, top: 240, width: 420, height: 90, borderRadius: 45, border: `5px solid ${BLU}`, opacity: pulse }} />
      </Win>
      <Win from={L2} to={INF}>
        {[0, 1, 2].map((i) => {
          const s = [12, 11, 10][i];
          return (
            <div key={i} style={{ position: 'absolute', left: RX + i * 150, top: 190, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${COLS[i]}`, background: f >= slots[i] ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: COLS[i] }}>
              {f >= slots[i] ? <span style={{ transform: `scale(${Math.min(1.15, pop(f, slots[i]))})` }}>{s}</span> : null}
            </div>
          );
        })}
        <PE x={RX} y={320} size={64} pieces={[['12', slots[0]], [T`\times 11`, slots[1]], [T`\times 10`, slots[2]], ['= 1320', w(2, 'twenty')]]} />
      </Win>
      {PERMS.map((p, k) => {
        const s = six + 8 + k * 12;
        return (
          <Tag key={k} x={RX + (k % 3) * 220} y={450 + Math.floor(k / 3) * 90} w={200} start={s} color={GRY} soft size={48}>
            <span style={{ display: 'inline-flex', gap: 14, alignItems: 'center', height: 40 }}>
              {p.map((c, j) => <span key={j} style={{ display: 'inline-block', width: 32, height: 32, borderRadius: 16, background: COLS[c] }} />)}
            </span>
          </Tag>
        );
      })}
      <PE x={RX} y={650} size={60} pieces={[['1320', w(3, 'thousand')], [T`\div 6`, w(3, 'over six')], [col(OBT, '= 220') + T`\text{ triangles}`, w(3, 'two hundred')]]} />
    </>
  );
};

// ---------- solution 1: the inscribed angle ----------
const SolAngle: SceneComponent = ({ scene }) => {
  const g = G12;
  const a = (i: number) => at(scene, i);
  const w = W(scene);
  const cen_ = cen(g);
  const xm = pt(g, 0.5, 215);
  return (
    <>
      <Fig g={g} circleAt={w(0, 'draw')}>
        <Poly g={g} ks={[0, 4, 7]} color="#555" start={w(1, 'key')} end={a(5)} fill={false} />
        <Hi g={g} k={0} color={BLU} start={w(1, 'each corner')} end={a(5)} glow />
        <Arc g={g} a={4} steps={3} color={BLU} start={w(1, 'looks across')} end={a(5)} w={18} />
        <Wedge g={g} a={4} steps={3} color={BLU} start={w(2, 'half')} end={a(3)} />
        <Seg a={cen_} b={pt(g, 4)} color={BLU} start={w(2, 'half')} end={a(3)} w={7} />
        <Seg a={cen_} b={pt(g, 7)} color={BLU} start={w(2, 'half')} end={a(3)} w={7} />
        {range(12).map((k) => <Seg key={k} a={cen_} b={pt(g, k)} color="#9aa3b8" start={a(3) + 4 + k * 5} end={a(5)} w={4} />)}
        <Wedge g={g} a={0} steps={1} color={BLU} start={w(3, 'each step')} end={a(5)} op={0.35} />
        <Poly g={g} ks={[0, 2, 6]} color={RIG} start={w(5, 'six steps')} />
        <Arc g={g} a={6} steps={6} color={RIG} start={w(5, 'half the')} w={18} />
        <RMark g={g} c={2} a={0} b={6} color={RIG} start={w(5, 'ninety')} />
        <Hi g={g} k={2} color={RIG} start={w(5, 'ninety')} r={20} />
      </Fig>
      <PopL x={xm[0]} y={xm[1]} start={w(3, 'thirty')} end={a(5)} size={48} color={BLU}>30°</PopL>
      <Tag x={RX} y={220} start={w(1, 'each corner')} end={a(2)} color={BLU} w={230}>corner</Tag>
      <Tag x={RX} y={310} start={w(1, 'looks across')} end={a(2)} color={BLU} soft>the arc it looks across</Tag>
      <Seq x={RX} y={240} parts={[['corner angle =', w(2, "corner's")], ['½ × center angle', w(2, 'half')]]} size={54} w={880} end={a(3)} />
      <PE x={RX} y={240} size={64} pieces={[[T`360^\circ`, w(3, 'three hundred')], [T`\div 12`, w(3, 'degrees')], [T`= 30^\circ`, w(3, 'thirty')]]} />
      <PE x={RX} y={360} size={64} pieces={[[T`30^\circ \div 2`, w(4, 'half')], [col(BLU, T`= 15^\circ`), w(4, 'fifteen')]]} />
      <Label x={RX} y={470} start={w(4, 'adds')} size={52} color={BLU} w={880}>each step looked across: +15°</Label>
      <PE x={RX} y={600} size={64} pieces={[['6', w(5, 'six')], [T`\times 15^\circ`, w(5, 'times')], [col(RIG, T`= 90^\circ`), w(5, 'ninety')]]} />
      <Tag x={RX} y={710} start={w(5, 'a right angle')} color={RIG} size={52}>a right angle!</Tag>
    </>
  );
};

// ---------- solution 1: gaps ----------
const SolGap: SceneComponent = ({ scene }) => {
  const g = G12;
  const a = (i: number) => at(scene, i);
  const w = W(scene);
  const m = pt(g, 8.5, 235);
  return (
    <>
      <Fig g={g} circleAt={0}>
        <Poly g={g} ks={[0, 2, 5]} color={OBT} start={4} end={a(3)} w={9} />
        <Hi g={g} k={2} color={OBT} start={w(0, 'obtuse')} end={a(1)} />
        <Arc g={g} a={5} steps={7} color={OBT} start={w(0, 'seven')} w={18} />
        <Arc g={g} a={0} steps={2} color={BLU} start={w(1, 'three gaps')} end={a(3)} w={18} />
        <Arc g={g} a={2} steps={3} color={TEA} start={w(1, 'three gaps', 0, 8)} end={a(3)} w={18} />
        <Arc g={g} a={0} steps={5} color={OBT} start={w(3, 'six')} w={10} off={34} />
        {range(6).map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(3, 'six', 0, 6 + k * 5)} r={22} />)}
      </Fig>
      <PopL x={m[0]} y={m[1]} start={w(0, 'seven')} size={64} color={OBT}>7</PopL>
      <PE x={RX} y={210} size={62} pieces={[['7', w(0, 'seven', 0, 0, 1)], [T`\times 15^\circ`, w(0, 'times')], [col(OBT, T`= 105^\circ`), w(0, 'one hundred')]]} />
      <Tag x={RX} y={310} start={w(0, 'obtuse')} color={OBT} w={240}>obtuse</Tag>
      <PE x={RX} y={400} size={56} pieces={[[T`\text{gap} + \text{gap} + \text{gap}`, w(1, 'three gaps')], [T`= 12`, w(1, 'twelve')]]} />
      <PE x={RX} y={490} size={62} pieces={[['12 - 7', w(2, 'seven')], ['= 5', w(2, 'five')]]} />
      <Seq x={RX} y={580} parts={[['the other two add to ≤', w(2, 'other two')], ['5', w(2, 'five')]]} size={52} w={880} />
      <Seq x={RX} y={670} parts={[['all', w(3, 'all')], ['3', w(3, 'three')], ['corners fit in', w(3, 'corners')], ['6', w(3, 'six')], ['neighboring points', w(3, 'neighboring')]]} size={52} w={880} color={OBT} />
    </>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const g = G12;
  const a = (i: number) => at(scene, i);
  const w = W(scene);
  const f = useCurrentFrame();
  const pairs: [number, number][] = [];
  for (let i = 1; i <= 5; i++) for (let j = i + 1; j <= 5; j++) pairs.push([i, j]);
  const pS = w(1, 'next five');
  const cw = w(0, 'clockwise');
  const [hx, hy] = pt(g, 0);
  return (
    <>
      <Fig g={g} circleAt={0}>
        <Poly g={g} ks={[0, 2, 5]} color={OBT} start={2} end={a(1)} w={7} />
        <Arc g={g} a={5} steps={7} color={OBT} start={cw} end={a(1)} w={18} />
        <Hi g={g} k={0} color={RIG} start={w(0, 'start')} end={a(2)} r={28} glow />
        {[1, 2, 3, 4, 5].map((k) => <Hi key={k} g={g} k={k} color={OBT} start={pS} end={a(2)} r={22} />)}
        {pairs.map(([x, y], i) => <Poly key={i} g={g} ks={[0, x, y]} color={OBT} start={pS + 20 + i * 8} ghostAt={pS + 28 + i * 8} end={a(2)} w={6} />)}
        <Poly g={g} ks={[0, 2, 5]} color={OBT} start={a(2)} w={7} />
        <Arc g={g} a={5} steps={7} color={OBT} start={w(3, 'only one')} w={18} />
        <Hi g={g} k={0} color={RIG} start={w(3, 'one start')} r={28} glow />
        <polygon points={`${hx + 8},${hy} ${hx - 24},${hy - 20} ${hx - 24},${hy + 20}`} fill={OBT} opacity={ease(f, cw + 22, 6) * (1 - ease(f, a(1) - 7, 7))} />
      </Fig>
      <PopL x={560} y={228} start={w(0, 'start')} end={a(2)} size={50} color={RIG}>start</PopL>
      <Tag x={RX} y={220} start={w(0, 'twelve')} color={RIG} w={420} size={56}>start × 12</Tag>
      <Seq x={RX} y={324} parts={[['the other 2: the next 5 points', w(1, 'other two')]]} size={52} w={880} end={a(2)} color={OBT} />
      {pairs.map((p, i) => {
        const s = pS + 20 + i * 8;
        const mg = mini(RX + 60 + (i % 5) * 170, 630 + Math.floor(i / 5) * 122, 54);
        return (
          <Fig key={i} g={mg} dr={4} circleAt={0} polyAt={INF} o={ease(f, s, 8) * (1 - ease(f, a(2) - 8, 8))}>
            <Poly g={mg} ks={[0, p[0], p[1]]} color={OBT} start={s} w={6} />
          </Fig>
        );
      })}
      <PE x={RX} y={400} size={62} from={w(1, 'five times')} pieces={[[T`\dfrac{5 \times 4}{2}`, w(1, 'over two'), T`\dfrac{5 \times 4}{\phantom{2}}`], [T`= 10`, w(1, 'ten ways')]]} end={a(2)} />
      <PE x={RX} y={400} size={64} pieces={[['12', w(2, 'twelve')], [T`\times 10`, w(2, 'times ten')], [col(OBT, '= 120'), w(2, 'one hundred')], [T`\text{ obtuse}`, w(2, 'obtuse')]]} />
      <Seq x={RX} y={520} parts={[['only one gap ≥ 7 → one start', w(3, 'only one')]]} size={52} color={OBT} w={880} />
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const t6 = w(1, 'six');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Fig g={G12} circleAt={0}>
        <Poly g={G12} ks={[0, 2, 5]} color={OBT} start={0} w={7} />
      </Fig>
      <PE x={RX} y={160} size={76} from={w(0, 'one hundred')} pieces={[[FRAC(120, 220), w(0, 'out of'), T`\dfrac{120}{\phantom{220}}`]]} />
      <PE x={RX} y={390} size={76} pieces={[[T`\dfrac{120 \div 20}{220 \div 20}`, w(0, 'divide')], ['=', w(0, 'divide')], [FRAC(6, 11), t6, T`\;?`]]} />
      <Choices5 x={970} y={640} greenAt={t6} />
      <Confetti x={1400} y={400} start={t6} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: take away the rest ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = G12;
  const a = (i: number) => at(scene, i);
  const w = W(scene);
  const f = useCurrentFrame();
  const dia = range(6).map((k) => w(2, 'six diameters', 0, 10 * k));
  const stepStart = w(2, 'third corner');
  const third = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11];
  const iv = 7;
  const CXS = [1000, 1290, 1580];
  const mgs = CXS.map((x) => mini(x + 135, 550, 80));
  const act = (i: number) => f >= a(5 + i) && f < a(6 + i);
  // L5: card 1 steps round; L6: card 2 (and its mirror); L7: card 3
  const iv5 = 8, s5 = w(5, 'short gap');
  const iv6 = 5, iv6b = 3, s6 = w(6, 'twelve starts');
  const s6b = Math.max(w(6, 'either order'), s6 + 12 * iv6 + 4);
  const iv7 = 9, s7 = w(7, 'twelve starts');
  const c5 = cnt(f, s5, iv5, 12);
  const c6 = cnt(f, s6, iv6, 12) + cnt(f, s6b, iv6b, 12);
  const c7 = cnt(f, s7, iv7, 12);
  const rot = (s: number, d: number[]) => [s, ...d.map((x) => s + x)].map((k) => mod(g, k));
  const cardsIn = w(4, 'only');
  return (
    <>
      <Fig g={g} circleAt={0}>
        {/* L1 */}
        <Poly g={g} ks={[0, 2, 6]} color={RIG} start={w(1, 'right')} end={a(3)} />
        <Arc g={g} a={6} steps={6} color={RIG} start={w(1, 'six steps')} end={a(2)} w={18} />
        <Seg a={pt(g, 0)} b={pt(g, 6)} color={RIG} start={w(1, 'diameter')} end={a(3)} w={12} />
        <RMark g={g} c={2} a={0} b={6} color={RIG} start={w(1, 'diameter')} end={a(2)} />
        {/* L2 */}
        {[1, 2, 3, 4, 5].map((k) => <Seg key={k} a={pt(g, k)} b={pt(g, k + 6)} color={RIG} start={dia[k]} end={stepStart} w={8} />)}
        {third.map((j, i) => (
          <Poly key={j} g={g} ks={[0, 6, j]} color={RIG} start={stepStart + i * iv} ghostAt={stepStart + (i + 1) * iv} end={a(3)} w={6} />
        ))}
        {/* L3 */}
        <Arc g={g} a={0} steps={4} color={BLU} start={w(3, 'acute')} end={a(4)} w={16} />
        <Arc g={g} a={4} steps={3} color={TEA} start={w(3, 'acute', 0, 8)} end={a(4)} w={16} />
        <Arc g={g} a={7} steps={5} color={PNK} start={w(3, 'acute', 0, 16)} end={a(4)} w={16} />
        <Poly g={g} ks={[0, 4, 7]} color={ACU} start={w(3, 'acute')} end={a(4)} w={8} />
        {/* L9 */}
        <Poly g={g} ks={[0, 2, 5]} color={OBT} start={w(9, 'one hundred')} w={8} />
        {/* L5-L7 */}
        {range(12).map((s) => <Poly key={'a' + s} g={g} ks={rot(s, [2, 7])} color={ACU} start={s5 + s * iv5} ghostAt={s5 + (s + 1) * iv5} end={a(6)} w={6} />)}
        {range(12).map((s) => <Poly key={'b' + s} g={g} ks={rot(s, [3, 7])} color={ACU} start={s6 + s * iv6} ghostAt={s6 + (s + 1) * iv6} end={a(7)} w={6} />)}
        {range(12).map((s) => <Poly key={'c' + s} g={g} ks={rot(s, [5, 9])} color={PNK} start={s6b + s * iv6b} ghostAt={s6b + (s + 1) * iv6b} end={a(7)} w={6} />)}
        {range(12).map((s) => <Poly key={'d' + s} g={g} ks={rot(s, [4, 8])} color={ACU} start={s7 + s * iv7} ghostAt={s7 + (s + 1) * iv7} end={a(8)} w={6} />)}
      </Fig>
      <PopL x={pt(g, 9, 235)[0]} y={pt(g, 9, 235)[1]} start={w(1, 'six steps')} end={a(2)} size={64} color={RIG}>6</PopL>
      <PopL x={440} y={620} start={w(1, 'diameter')} end={a(2)} size={48} color={RIG}>diameter</PopL>
      <PopL x={560} y={470} start={w(7, 'counts each')} end={a(8)} size={52} color={ACU}>each one 3 times</PopL>
      {/* top row */}
      <PE x={RX} y={200} size={56} pieces={[[col(OBT, T`\text{obtuse}`) + ' =', w(0, 'check')], [T`\text{all}`, w(0, 'other')], [col(RIG, T`- \text{right}`), w(0, 'right')], [col(ACU, T`- \text{acute}`), w(0, 'acute')]]} />
      {/* L1 */}
      <Seq x={RX} y={300} parts={[['right: one gap =', w(1, 'right')], ['6', w(1, 'six')], ['steps', w(1, 'steps')]]} size={54} color={RIG} w={880} end={a(2)} />
      <Seq x={RX} y={390} parts={[['so one side is a diameter', w(1, 'diameter')]]} size={54} color={RIG} w={880} end={a(2)} />
      {/* L2 */}
      <Tag x={RX} y={300} start={stepStart} end={a(3)} color={RIG} w={600} size={56}>{`third corner ×${Math.max(1, Math.min(10, Math.floor((f - stepStart) / iv) + 1))}`}</Tag>
      <Seq x={RX} y={390} parts={[['6 diameters', dia[0]]]} size={54} color={RIG} w={880} end={stepStart} />
      <PE x={RX} y={420} size={64} pieces={[['6', w(2, 'six times')], [T`\times 10`, w(2, 'times')], [col(RIG, '= 60'), w(2, 'sixty')], [T`\text{ right}`, w(2, 'right')]]} end={a(3)} />
      {/* L3 */}
      <Seq x={RX} y={300} parts={[['acute: every gap ≤', w(3, 'acute')], ['5', w(3, 'five')]]} size={54} color={ACU} w={880} end={a(4)} />
      <PE x={RX} y={390} size={56} pieces={[[T`\text{gap} + \text{gap} + \text{gap}`, w(3, 'three gaps')], [T`= 12`, w(3, 'twelve')]]} end={a(4)} />
      {/* L4-L7: pattern cards */}
      <Win from={cardsIn} to={a(8)}>
        {CXS.map((x, i) => (
          <Box key={i} x={x} y={290} w={270} h={450} start={w(4, i === 0 ? 'two' : i === 1 ? 'three four five' : 'four four four')} color={act(i) ? ACU : GRY} />
        ))}
        <PE x={CXS[0] + 135} y={305} center size={56} pieces={[[T`(2, 5, 5)`, w(4, 'two')]]} />
        <PE x={CXS[1] + 135} y={305} center size={56} pieces={[[T`(3, 4, 5)`, w(4, 'three four five')]]} />
        <PE x={CXS[2] + 135} y={305} center size={56} pieces={[[T`(4, 4, 4)`, w(4, 'four four four')]]} />
        <PE x={CXS[1] + 135} y={380} center size={56} pieces={[[col(PNK, T`(5, 4, 3)`), s6b]]} />
        {[0, 1, 2].map((i) => (
          <Fig key={i} g={mgs[i]} dr={6} circleAt={0} polyAt={INF} o={ease(f, w(4, ['two', 'three four five', 'four four four'][i]), 10)}>
            <Poly g={mgs[i]} ks={[[0, 2, 7], [0, 3, 7], [0, 4, 8]][i]} color={ACU} start={w(4, ['two', 'three four five', 'four four four'][i]) + 4} w={6} />
            {i === 1 && <Poly g={mgs[1]} ks={[0, 5, 9]} color={PNK} start={s6b} w={6} />}
          </Fig>
        ))}
        <Tag x={CXS[0] + 35} y={648} w={200} start={s5} color={ACU} size={52}>{`×${c5}`}</Tag>
        <Tag x={CXS[1] + 35} y={648} w={200} start={s6} color={ACU} size={52}>{`×${c6}`}</Tag>
        <Tag x={CXS[2] + 35} y={648} w={200} start={s7} color={ACU} size={52}>{`×${f >= w(7, 'only four', 1) ? 4 : c7}`}</Tag>
      </Win>
      <PE x={CXS[1]} y={755} size={56} pieces={[['12', w(6, 'twelve')], [T`\times 2`, w(6, 'either')], [col(ACU, '= 24'), w(6, 'twenty-four')]]} end={a(7)} />
      <PE x={CXS[2] - 100} y={755} size={56} pieces={[['12', w(7, 'twelve')], [T`\div 3`, w(7, 'three times')], [col(ACU, '= 4'), w(7, 'only four', 1)]]} end={a(8)} />
      {/* L8-L10 */}
      <PE x={RX} y={300} size={62} pieces={[['12', w(8, 'twelve')], ['+ 24', w(8, 'twenty-four')], ['+ 4', w(8, 'plus four')], [col(ACU, '= 40'), w(8, 'forty')], [T`\text{ acute}`, w(8, 'acute')]]} />
      <PE x={RX} y={400} size={62} pieces={[['220', w(9, 'two hundred')], ['- 60', w(9, 'sixty')], ['- 40', w(9, 'forty')], [col(OBT, '= 120'), w(9, 'one hundred')]]} />
      <PE x={RX} y={510} size={76} pieces={[[FRAC(120, 220), w(9, 'one hundred')], ['=', w(9, 'one hundred')], [col(ACU, FRAC(6, 11) + T`\;\checkmark`), w(9, 'six'), T`\;?`]]} />
      <Tag x={RX} y={730} start={w(10, 'check')} color={ACU} soft size={52}>a check, or the acute count</Tag>
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const w = W(scene);
  const CX = [60, 980, 60, 980];
  const CY = [140, 140, 490, 490];
  const o = (i: number) => {
    if (i === 3) return ease(f, L[3], 8);
    const base = f < L[i] ? 0 : f < L[i + 1] ? 1 : 0.4;
    return base * (1 - ease(f, L[4] - 8, 8)) * ease(f, L[i], 8);
  };
  const mg = (i: number): G => mini(CX[i] + 150, CY[i] + 215, 92);
  const hdr = (i: number, v: string, s: number) => (
    <Tag x={CX[i] + 24} y={CY[i] + 14} start={s} color={RED} soft w={300} size={56}><span style={{ textDecoration: 'line-through' }}>{v}</span></Tag>
  );
  const g = G12;
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ opacity: o(i) }}><Box x={CX[i]} y={CY[i]} w={880} h={340} start={L[i]} /></div>
      ))}
      <div style={{ opacity: o(0) }}>
        {hdr(0, 'A  2/11', L[0])}
        <Fig g={mg(0)} dr={8} circleAt={0} polyAt={INF}><Poly g={mg(0)} ks={[0, 2, 7]} color={ACU} start={w(0, 'acute')} w={6} /></Fig>
        <PE x={CX[0] + 330} y={CY[0] + 80} size={64} from={w(0, 'forty')} pieces={[[FRAC(40, 220), w(0, 'two hundred'), T`\dfrac{40}{\phantom{220}}`]]} />
        <Label x={CX[0] + 330} y={CY[0] + 265} start={w(0, 'chance')} size={48} color={ACU} w={520}>the acute triangles</Label>
      </div>
      <div style={{ opacity: o(1) }}>
        {hdr(1, 'B  3/11', L[1])}
        <Fig g={mg(1)} dr={8} circleAt={0} polyAt={INF}><Poly g={mg(1)} ks={[0, 2, 6]} color={RIG} start={w(1, 'right')} w={6} /><RMark g={mg(1)} c={2} a={0} b={6} color={RIG} start={w(1, 'right')} s={26} /></Fig>
        <PE x={CX[1] + 330} y={CY[1] + 80} size={64} from={w(1, 'sixty')} pieces={[[FRAC(60, 220), w(1, 'two hundred'), T`\dfrac{60}{\phantom{220}}`]]} />
        <Label x={CX[1] + 330} y={CY[1] + 265} start={w(1, 'chance')} size={48} color={RIG} w={520}>the right triangles</Label>
      </div>
      <div style={{ opacity: o(2) }}>
        {hdr(2, 'D  8/11', L[2])}
        <PE x={CX[2] + 40} y={CY[2] + 100} size={56} pieces={[['220', w(2, 'took')], ['- 60', w(2, 'sixty')], ['= 160', w(2, 'forgot')], [T`\to \dfrac{160}{220}`, w(2, 'forgot', 0, 10), T`\vphantom{\dfrac{1}{2}}`]]} />
        <Label x={CX[2] + 40} y={CY[2] + 255} start={w(2, 'forgot')} size={52} color={RED} w={800}>forgot the acute ones</Label>
      </div>
      <div style={{ opacity: o(3) }}>
        {hdr(3, 'E  9/11', L[3])}
        <PE x={CX[3] + 40} y={CY[3] + 100} size={56} pieces={[['60', w(3, 'right')], ['+ 120', w(3, 'as obtuse')], ['= 180', w(3, 'too')], [T`\to \dfrac{180}{220}`, w(3, 'too', 0, 10), T`\vphantom{\dfrac{1}{2}}`]]} />
        <Label x={CX[3] + 40} y={CY[3] + 255} start={w(3, 'counted')} end={L[4]} size={52} color={RED} w={800}>counted right as obtuse</Label>
        <Label x={CX[3] + 40} y={CY[3] + 255} start={L[4] + 4} size={52} color={RIG} w={800}>exactly 90° is not obtuse</Label>
      </div>
      <Fig g={g} circleAt={0} o={ease(f, L[4], 10)}>
        <Poly g={g} ks={[0, 2, 6]} color={RIG} start={L[4]} w={10} />
        <RMark g={g} c={2} a={0} b={6} color={RIG} start={w(4, 'ninety')} />
      </Fig>
      <PopL x={pt(g, 2, 372)[0]} y={pt(g, 2, 372)[1]} start={w(4, 'ninety')} size={52} color={RIG}>90°</PopL>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const k = ease(f, L2, 26);
  const g: G = { n: 9, cx: 960 - 400 * k, cy: 460 + 10 * k, r: 330 - 30 * k };
  const t9 = wf(scene, 0, 'nine-sided');
  return (
    <>
      <Fig g={g} dotAt={(i) => 4 + i * 5} polyAt={54} />
      <Tag x={1480} y={410} start={t9} end={L2} color={RIG} soft size={64}>9 vertices</Tag>
      <Win from={L2}><QCard x={980} y={220} w={880} sz={52} variant /></Win>
    </>
  );
};

const GP9: G = { n: 9, cx: 560, cy: 620, r: 190 };
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GP9} />
    <QCard x={60} y={150} w={1240} sz={48} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G9;
  const a = (i: number) => at(scene, i);
  const w = W(scene);
  const end = lineEnd(scene, 5);
  const t9 = w(5, 'nine');
  const m = pt(g, 6.5, 235);
  const nums = sq(scene, 0, 'nine eight seven');
  return (
    <>
      <Fig g={g} circleAt={w(1, 'circle')}>
        <Poly g={g} ks={[0, 2, 4]} color={OBT} start={w(1, 'half')} end={a(3)} w={9} />
        <Arc g={g} a={4} steps={5} color={OBT} start={w(1, 'five')} end={a(2)} w={18} />
        <Arc g={g} a={0} steps={4} color={OBT} start={w(2, 'five neighboring')} end={a(4)} w={10} off={34} />
        {range(5).map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(2, 'five neighboring', 0, 6 + k * 5)} end={a(3)} r={22} />)}
        <Poly g={g} ks={[0, 2, 4]} color={OBT} start={a(4)} w={9} />
        <Hi g={g} k={0} color={RIG} start={w(3, 'nine starts')} end={a(4)} r={28} glow />
        {[1, 2, 3, 4].map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(3, 'next four')} end={a(4)} r={22} />)}
      </Fig>
      <PopL x={m[0]} y={m[1]} start={w(1, 'five')} end={a(2)} size={64} color={OBT}>5</PopL>
      <PopL x={560} y={228} start={w(3, 'nine starts')} end={a(4)} size={50} color={RIG}>start</PopL>
      <PE x={RX} y={210} size={62} pieces={[['9', nums[0]], [T`\times 8`, nums[1]], [T`\times 7`, nums[2]], [T`\div 6`, w(0, 'over six')], [col(GRY, '= 84'), w(0, 'eighty-four')]]} end={a(4)} />
      <Seq x={RX} y={320} parts={[['9 ÷ 2 =', w(1, 'half')], ['4½ steps', w(1, 'four')]]} size={60} w={880} end={a(2)} />
      <Seq x={RX} y={410} parts={[['obtuse: one gap ≥ 5', w(1, 'obtuse')]]} size={54} color={OBT} w={880} end={a(2)} />
      <Seq x={RX} y={320} parts={[['the other two add to ≤', w(2, 'other two')], ['4', w(2, 'four')]]} size={54} w={880} end={a(3)} />
      <Seq x={RX} y={410} parts={[['all 3 corners fit in 5 neighboring points', w(2, 'corners')]]} size={54} color={OBT} w={780} end={a(3)} />
      <Tag x={RX} y={320} start={w(3, 'nine starts')} end={a(4)} color={RIG} w={420} size={56}>start × 9</Tag>
      <PE x={RX} y={440} size={62} from={w(3, 'four times')} pieces={[[T`\dfrac{4 \times 3}{2}`, w(3, 'over two'), T`\dfrac{4 \times 3}{\phantom{2}}`], [T`= 6`, w(3, 'six ways')]]} end={a(4)} />
      <PE x={RX} y={250} size={64} pieces={[['9', w(4, 'nine')], [T`\times 6`, w(4, 'times')], [col(OBT, '= 54'), w(4, 'fifty-four')], [T`\text{ obtuse}`, w(4, 'obtuse')]]} />
      <PE x={RX} y={370} size={76} from={w(4, 'out of')} pieces={[[FRAC(54, 84), w(4, 'eighty-four'), T`\dfrac{54}{\phantom{84}}`]]} />
      <PE x={RX} y={610} size={76} pieces={[[T`\dfrac{54 \div 6}{84 \div 6}`, w(4, 'divide')], ['=', w(4, 'divide')], [col(ACU, FRAC(9, 14)), t9, T`\;?`]]} />
      <Confetti x={1450} y={400} start={t9} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G12;
  const w = W(scene);
  const half = w(0, 'less than half');
  return (
    <>
      <Fig g={g} circleAt={0}>
        <Wedge g={g} a={0} steps={5} color={OBT} start={half} op={0.22} />
        <Poly g={g} ks={[0, 2, 5]} color={OBT} start={w(0, 'triangle')} w={9} />
        <Arc g={g} a={0} steps={5} color={OBT} start={half} w={10} off={34} />
        <Hi g={g} k={0} color={RIG} start={w(1, 'start')} r={28} glow />
        {[1, 2, 3, 4, 5].map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(1, 'other two')} r={22} />)}
      </Fig>
      <Label x={RX} y={250} start={half} size={56} color={OBT} w={820}>all 3 corners in less than half the circle → obtuse</Label>
      <Seq x={RX} y={480} parts={[['1 start', w(1, 'start')], ['+ 2 of the next 5', w(1, 'other two')]]} size={58} color={RIG} w={880} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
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
  'sol1-gap': SolGap,
  'sol1-count': SolCount,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 12-gon, one neutral triangle, a "?" in the middle. No circle, no counts, no answer.
export const Thumb: React.FC = () => {
  const g: G = { n: 12, cx: 320, cy: 330, r: 235 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Likely', 'Is', <span key="s" style={{ color: RED }}>Wide?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 660 }}>
        <svg width={640} height={660} viewBox="0 0 640 660" style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={range(12).map((k) => pt(g, k).join(',')).join(' ')} fill="none" stroke="#c9ceda" strokeWidth={6} strokeLinejoin="round" />
          <polygon points={[1, 4, 9].map((k) => pt(g, k).join(',')).join(' ')} fill="#555" fillOpacity={0.1} stroke="#555" strokeWidth={12} strokeLinejoin="round" />
          {range(12).map((k) => <circle key={k} cx={pt(g, k)[0]} cy={pt(g, k)[1]} r={17} fill={DOT} />)}
        </svg>
        <div style={{ position: 'absolute', left: 320, top: 330, transform: 'translate(-50%, -50%)', fontSize: 150, fontWeight: 900, color: OBT, textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
