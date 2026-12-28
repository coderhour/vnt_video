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

export const SLUG = '2026-12-28-dodecagon-sharp-triangles';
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

/** The regular polygon outline (a faint circle through the corners only when `circ` = the frame it draws in) and its dots. */
const Fig: React.FC<{ g: G; dotAt?: (k: number) => number; dr?: number; o?: number; circ?: number; children?: React.ReactNode }> = ({ g, dotAt, dr = 12, o = 1, circ = INF, children }) => {
  const f = useCurrentFrame();
  const outline = range(g.n).map((k) => pt(g, k).join(',')).join(' ');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <polygon points={outline} fill="none" stroke="#c9ceda" strokeWidth={dr > 9 ? 4 : 3} strokeLinejoin="round" />
      {circ < INF && <circle cx={g.cx} cy={g.cy} r={g.r} fill="none" stroke="#c9ceda" strokeWidth={dr > 9 ? 4 : 3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(f, circ, 30)} transform={`rotate(-90 ${g.cx} ${g.cy})`} />}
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
  const d = Math.max(4, Math.min(22, (ghostAt - start) * 0.6)); // a stepped copy finishes drawing before it fades
  const o = (1 - ease(f, end - 7, 7)) * (1 - 0.86 * ease(f, ghostAt, 6)) * ease(f, start, 4);
  return (
    <polygon points={pts} fill={fill ? color : 'none'} fillOpacity={0.14 * ease(f, start + d * 0.45, d * 0.65)} stroke={color} strokeWidth={w} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(f, start, d)} opacity={o} />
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
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : f < on ? <span style={{ padding: '0 4px' }}>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Three of the vertices')} of {mk(m3, 'a regular 12-sided polygon')} are chosen to form a triangle. How many of these triangles are {mk(m2, 'acute')}?
    </div>
  );
};
const CH = ['40', '60', '100', '120', '160'];
const Choices5: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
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
const GI: G = { n: 12, cx: 960, cy: 460, r: 320 };
const Intro: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 0, 'join any three');
  const t1 = wf(scene, 0, 'every corner');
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
  const g: G = { n: 12, cx: 960 - 400 * k, cy: 460 + 10 * k, r: 320 - 20 * k };
  const p3 = sq(scene, 3, 'forty sixty hundred');
  const p4 = sq(scene, 4, 'hundred twenty hundred sixty');
  const pulses = [p3[0], p3[1], p3[2], p4[0], p4[2]];
  return (
    <>
      <Fig g={g}>
        <Poly g={g} ks={[0, 3, 7]} color="#555" start={-100} end={26} fill={false} />
      </Fig>
      <QCard x={980} y={130} w={880} sz={48} m1={wf(scene, 1, 'pick three')} m3={wf(scene, 1, 'regular')} m2={wf(scene, 2, 'acute')} />
      <Choices5 x={980} y={590} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sharp = wf(scene, 0, 'acute triangle');
  const L3 = at(scene, 2);
  const gc: G = { n: 12, cx: 960, cy: 636, r: 180 };
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={48} />
      <Choices5 x={60} y={340} />
      <Win from={0} to={L3}>
        <Icon kind="acute" x={80} y={440} start={wf(scene, 0, 'means an')} />
        <Seq x={310} y={470} parts={[[T`all 3 angles < 90°`, wf(scene, 0, 'all three angles')], ['→', sharp - 4], [<span key="a" style={{ color: ACU }}>acute</span>, sharp], ['(every corner sharp)', wf(scene, 0, 'every corner')]]} size={54} />
        <Icon kind="acute" x={110} y={590} start={wf(scene, 1, 'acute')} />
        <Icon kind="right" x={690} y={590} start={wf(scene, 1, 'right')} />
        <Icon kind="obtuse" x={1260} y={590} start={wf(scene, 1, 'obtuse')} />
        <Label x={130} y={745} start={wf(scene, 1, 'acute')} size={52} color={ACU} w={200}>acute</Label>
        <Label x={710} y={745} start={wf(scene, 1, 'right')} size={52} color={RIG} w={200}>right</Label>
        <Label x={1270} y={745} start={wf(scene, 1, 'obtuse')} size={52} color={OBT} w={200}>obtuse</Label>
        <Seq x={1490} y={640} parts={[['angle', wf(scene, 1, 'wider than')], [T`> 90°`, wf(scene, 1, 'ninety')]]} size={52} color={OBT} />
      </Win>
      <Win from={L3}>
        <Fig g={gc} dr={10} circ={wf(scene, 2, 'one circle')} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} />
    <Choices5 x={60} y={415} />
    <Fig g={{ n: 12, cx: 680, cy: 680, r: 145 }} dr={9} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const g = G12;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const slots = sq(scene, 1, 'twelve eleven ten');
  const six = w(3, 'six orders');
  const COLS = [BLU, PNK, TEA];
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const f = useCurrentFrame();
  const tA = w(0, 'count the');
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - w(0, 'first')) / 24)));
  return (
    <>
      <Fig g={g}>
        <Poly g={g} ks={[0, 3, 7]} color="#555" start={six} fill={false} />
        {[0, 3, 7].map((k, i) => <Hi key={k} g={g} k={k} color={COLS[i]} start={slots[i]} r={22} />)}
      </Fig>
      {/* L0 */}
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
      {/* L1 */}
      <Win from={L2} to={INF}>
        {[0, 1, 2].map((i) => {
          const s = [12, 11, 10][i];
          return (
            <div key={i} style={{ position: 'absolute', left: RX + i * 150, top: 190, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${COLS[i]}`, background: f >= slots[i] ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: COLS[i] }}>
              {f >= slots[i] ? <span style={{ transform: `scale(${Math.min(1.15, pop(f, slots[i]))})` }}>{s}</span> : null}
            </div>
          );
        })}
      </Win>
      {/* L2 */}
      <PE x={RX} y={320} size={64} pieces={[['12', slots[0]], [T`\times 11`, slots[1]], [T`\times 10`, slots[2]], ['= 1320', w(2, 'thousand')]]} />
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
      <PE x={RX} y={675} size={64} pieces={[['1320', w(3, 'divide')], [T`\div 6`, w(3, 'divide')], ['= 220' + T`\text{ triangles}`, w(3, 'two hundred twenty')]]} />
    </>
  );
};

// ---------- solution 1: the inscribed angle ----------
const SolAngle: SceneComponent = ({ scene }) => {
  const g = G12;
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cen_ = cen(g);
  const xm = pt(g, 0.5, 172);
  return (
    <>
      <Fig g={g} circ={0}>
        <Poly g={g} ks={[0, 3, 7]} color="#555" start={6} end={L5} fill={false} />
        <Hi g={g} k={0} color={BLU} start={w(0, 'each corner')} end={L5} glow />
        <Arc g={g} a={3} steps={4} color={BLU} start={w(0, 'looks across')} end={L5} w={18} />
        <Wedge g={g} a={3} steps={4} color={BLU} start={w(1, 'center angle')} end={L3} />
        <Seg a={cen_} b={pt(g, 3)} color={BLU} start={w(1, 'center angle')} end={L3} w={7} />
        <Seg a={cen_} b={pt(g, 7)} color={BLU} start={w(1, 'center angle')} end={L3} w={7} />
        <Dash x={g.cx} y={g.cy} r={10} color={BLU} start={w(1, 'center angle')} end={L3} />
        <Wedge g={g} a={0} steps={1} color={BLU} start={w(2, 'each step')} end={L5} op={0.35} />
        {/* L4: diameter + right angle */}
        <Poly g={g} ks={[0, 2, 6]} color={RIG} start={w(4, 'six steps')} />
        <Arc g={g} a={6} steps={6} color={RIG} start={w(4, 'half the')} w={18} />
        <RMark g={g} c={2} a={0} b={6} color={RIG} start={w(4, 'ninety')} />
        <Hi g={g} k={2} color={RIG} start={w(4, 'ninety')} r={30} />
      </Fig>
      <PopL x={xm[0]} y={xm[1]} start={w(2, 'thirty')} end={L5} size={48} color={BLU}>30°</PopL>
      {/* right panel */}
      <Tag x={RX} y={220} start={w(0, 'each corner')} end={L2} color={BLU} w={230}>corner</Tag>
      <Tag x={RX} y={310} start={w(0, 'looks across')} end={L2} color={BLU} soft>the arc it looks across</Tag>
      <Seq x={RX} y={240} parts={[['corner angle =', w(1, "corner's")], ['½ × center angle', w(1, 'half')]]} size={54} w={880} end={L3} />
      <PE x={RX} y={240} size={64} pieces={[[T`360^\circ`, w(2, 'three hundred sixty')], [T`\div 12`, w(2, 'three hundred sixty', 0, 12)], [T`= 30^\circ`, w(2, 'thirty')]]} />
      <PE x={RX} y={360} size={64} pieces={[[T`30^\circ \div 2`, w(3, 'half')], [col(BLU, T`= 15^\circ`), w(3, 'fifteen')]]} />
      <Label x={RX} y={470} start={w(3, 'each step')} size={52} color={BLU} w={880}>each step looked across: +15°</Label>
      <PE x={RX} y={600} size={64} pieces={[['6', w(4, 'six times')], [T`\times 15^\circ`, w(4, 'six times', 1)], [col(RIG, T`= 90^\circ`), w(4, 'ninety')]]} />
      <Tag x={RX} y={710} start={w(4, 'a right angle')} color={RIG} size={52}>a right angle!</Tag>
    </>
  );
};

// ---------- solution 1: right triangles ----------
const SolRight: SceneComponent = ({ scene }) => {
  const g = G12;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const dia = range(6).map((k) => w(1, 'six diameters', 0, 12 * k));
  const stepStart = w(1, 'can take');
  const third = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11];
  const iv = 8;
  const count = Math.max(0, Math.min(10, Math.floor((f - stepStart) / iv) + 1));
  const two = w(2, 'two diameter');
  return (
    <>
      <Fig g={g} circ={0}>
        <Seg a={pt(g, 0)} b={pt(g, 6)} color={RIG} start={w(0, 'diameter')} w={12} />
        {[1, 2, 3, 4, 5].map((k) => <Seg key={k} a={pt(g, k)} b={pt(g, k + 6)} color={RIG} start={dia[k]} end={w(1, 'each one')} w={9} />)}
        {third.map((j, i) => (
          <Poly key={j} g={g} ks={[0, 6, j]} color={RIG} start={stepStart + i * iv} ghostAt={stepStart + (i + 1) * iv} end={L3} w={7} />
        ))}
        <Seg a={pt(g, 2)} b={pt(g, 8)} color={RIG} start={two} w={9} />
        <Dash x={g.cx} y={g.cy} r={11} color={RIG} start={w(2, 'two diameter', 0, 20)} />
      </Fig>
      <Tag x={RX} y={220} start={w(0, 'six steps')} end={L2} color={RIG} soft>6 steps across</Tag>
      <Seq x={RX} y={220} parts={[['12 corners', w(1, 'twelve corners')], ['→ 6 diameters', w(1, 'six diameters')]]} size={54} end={L3} />
      <Tag x={RX} y={330} start={stepStart} end={L3} color={RIG} w={600} size={56}>{`third corner ×${count}`}</Tag>
      <PE x={RX} y={250} size={60} pieces={[['6', w(2, 'six')], [T`\times 10`, w(2, 'ten')], [col(RIG, '= 60'), w(2, 'sixty')], [T`\text{ right triangles}`, w(2, 'right triangles')]]} />
      <Seq x={RX} y={440} parts={[['no triangle has', w(2, 'no triangle')], ['2 diameter sides', two]]} size={54} w={880} />
    </>
  );
};

// ---------- solution 1: obtuse ----------
const SolObtuse: SceneComponent = ({ scene }) => {
  const g = G12;
  const a = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const sevAt = w(0, 'seven');
  const pairs: [number, number][] = [];
  for (let i = 1; i <= 5; i++) for (let j = i + 1; j <= 5; j++) pairs.push([i, j]);
  const pS = w(5, 'next five');
  const sM = w(4, 'the start');
  const goM = sM + 12;
  const ivM = (lineEnd(scene, 4) + 4 - goM) / 12;
  const cnt = Math.max(1, Math.min(12, Math.floor((f - goM) / ivM) + 1));
  const lab = pt(g, 8.5, 230);
  return (
    <>
      <Fig g={g} circ={0}>
        {/* L0: the example obtuse triangle and its far arc */}
        <Poly g={g} ks={[0, 2, 5]} color={OBT} start={w(0, 'a corner')} end={goM} w={9} />
        <Arc g={g} a={5} steps={7} color={OBT} start={w(0, 'across')} end={goM} w={18} />
        <Hi g={g} k={2} color={OBT} start={w(0, 'a corner')} end={a(2)} />
        {/* L1: the gaps */}
        <Arc g={g} a={0} steps={2} color={BLU} start={w(1, 'three gaps')} end={a(4)} w={18} />
        <Arc g={g} a={2} steps={3} color={TEA} start={w(1, 'three gaps', 0, 8)} end={a(4)} w={18} />
        {/* L3: six corners in a row */}
        <Arc g={g} a={0} steps={5} color={OBT} start={w(3, 'six corners')} end={a(4)} w={10} off={34} />
        {range(6).map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(3, 'six corners', 0, 6 + k * 5)} end={a(4)} r={22} />)}
        {/* L4: the start steps round */}
        <Hi g={g} k={cnt - 1} color={RIG} start={w(4, 'first corner')} end={a(5)} r={28} />
        {/* L5: the other two from the next five */}
        <Hi g={g} k={0} color={RIG} start={a(5)} r={28} />
        {[1, 2, 3, 4, 5].map((k) => <Hi key={k} g={g} k={k} color={OBT} start={pS} end={a(7)} r={22} />)}
        {pairs.map(([p, q], i) => <Poly key={i} g={g} ks={[0, p, q]} color={OBT} start={pS + 15 + i * 9} ghostAt={pS + 24 + i * 9} end={a(6)} w={6} />)}
        <Arc g={g} a={0} steps={5} color={OBT} start={pS} end={a(7)} w={10} off={34} />
        {/* L7: one big gap, so one start */}
        <Poly g={g} ks={[0, 2, 5]} color={OBT} start={a(7)} w={9} />
        <Arc g={g} a={5} steps={7} color={OBT} start={w(7, 'gap')} w={18} />
      </Fig>
      <PopL x={lab[0]} y={lab[1]} start={sevAt + 10} end={a(2)} size={56} color={OBT}>7</PopL>
      <PopL x={490} y={264} start={w(4, 'after the')} end={goM} size={50} color={RIG}>start</PopL>
      <PopL x={490} y={264} start={a(5)} size={50} color={RIG}>start</PopL>
      {/* right panel */}
      <PE x={RX} y={210} size={62} pieces={[['7', sevAt], [T`\times 15^\circ`, sevAt + 12], [col(OBT, T`= 105^\circ`), w(0, 'one hundred five')]]} end={a(4)} />
      <Tag x={RX} y={310} start={w(0, 'obtuse')} end={a(4)} color={OBT} w={240}>obtuse</Tag>
      <PE x={RX} y={400} size={56} pieces={[[T`\text{gap} + \text{gap} + \text{gap}`, w(1, 'three gaps')], [T`= 12 \text{ steps}`, w(1, 'twelve steps')]]} end={a(4)} />
      <PE x={RX} y={490} size={62} pieces={[['12 - 7', w(2, 'seven')], ['= 5', w(2, 'five')]]} end={a(4)} />
      <Seq x={RX} y={580} parts={[['other two gaps add to ≤', w(2, 'other two')], ['5', w(2, 'five')]]} size={52} w={880} end={a(4)} />
      <Seq x={RX} y={670} parts={[['all', w(3, 'all three')], ['3', w(3, 'all three', 1)], ['corners fit among', w(3, 'fit')], ['6', w(3, 'six')], ['corners in a row', w(3, 'in a row')]]} size={52} w={880} end={a(4)} color={OBT} />
      <Tag x={RX} y={205} start={goM} end={a(6)} color={RIG} w={420} size={56}>{`start ×${cnt}`}</Tag>
      <Seq x={RX} y={310} parts={[['pick 2 of the next 5', w(5, 'other two')]]} size={52} w={880} end={a(6)} color={OBT} />
      <PE x={RX} y={390} size={62} from={w(5, 'five times')} pieces={[[T`\dfrac{5 \times 4}{2}`, w(5, 'over two'), T`\dfrac{5 \times 4}{\phantom{2}}`], [T`= 10`, w(5, 'ten ways')]]} end={a(6)} />
      {pairs.map((p, i) => {
        const s = pS + 15 + i * 9;
        const mg: G = { n: 12, cx: RX + 70 + (i % 5) * 140, cy: 630 + Math.floor(i / 5) * 125, r: 55 };
        return (
          <Fig key={i} g={mg} dr={4} o={ease(f, s, 8) * (1 - ease(f, a(6) - 8, 8))}>
            <Poly g={mg} ks={[0, p[0], p[1]]} color={OBT} start={s} w={6} />
          </Fig>
        );
      })}
      <PE x={RX} y={280} size={64} pieces={[['12', w(6, 'twelve')], [T`\times 10`, w(6, 'times')], [col(OBT, '= 120'), w(6, 'one hundred twenty')], [T`\text{ obtuse}`, w(6, 'obtuse')]]} />
      <Seq x={RX} y={400} parts={[['only one gap ≥ 7', w(7, 'only one')], ['→ one start', w(7, 'just one')]]} size={52} color={OBT} />
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t40 = w(1, 'forty');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Fig g={G12} />
      <PE x={RX} y={230} size={76} pieces={[[col(GRY, '220'), w(0, 'two hundred twenty')], ['-', w(0, 'minus')], [col(RIG, '60'), w(0, 'sixty')], ['-', w(0, 'minus', 0, 0, 1)], [col(OBT, '120'), w(0, 'one hundred twenty')], ['=', w(0, 'leaves')], [col(ACU, '40'), t40]]} />
      <Choices5 x={920} y={560} greenAt={t40} />
      <Confetti x={1400} y={400} start={t40} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: gaps ----------
const MINI = (cx: number, cy: number): G => ({ n: 12, cx, cy, r: 70 });
const CARD_X = [980, 1280, 1580];
const Sol2: SceneComponent = ({ scene }) => {
  const g = G12;
  const a = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const minis = CARD_X.map((x) => MINI(x + 140, 400));
  const p1s = w(3, 'short gap');
  const p2s = w(4, 'short gap');
  const p3s = w(5, 'twelve');
  const iv1 = (lineEnd(scene, 3) - p1s) / 12;
  const iv2 = (w(4, 'then') - p2s) / 12;
  const iv3 = (w(5, 'but') - p3s) / 12;
  const c1 = Math.max(0, Math.min(12, Math.floor((f - p1s) / iv1) + 1));
  const c2 = Math.max(0, Math.min(12, Math.floor((f - p2s) / iv2) + 1));
  const c3 = Math.max(0, Math.min(12, Math.floor((f - p3s) / iv3) + 1));
  const act = f >= p3s ? 3 : f >= p2s ? 2 : f >= p1s ? 1 : 0;
  const hdrAt = [w(2, 'five five two'), w(2, 'five four three'), w(2, 'four four four')];
  const s1 = range(12).map((s) => [s, s + 2, s + 7].map((k) => mod(g, k)));
  const s2 = range(12).map((s) => [s, s + 3, s + 7].map((k) => mod(g, k)));
  const either = w(4, 'either');
  const three = w(5, 'three times');
  const L7 = a(7);
  return (
    <>
      <Fig g={g} circ={0}>
        <Arc g={g} a={0} steps={3} color={BLU} start={w(0, 'direct way')} end={a(2)} w={16} />
        <Arc g={g} a={3} steps={4} color={TEA} start={w(0, 'direct way', 0, 8)} end={a(2)} w={16} />
        <Arc g={g} a={7} steps={5} color={PNK} start={w(0, 'direct way', 0, 16)} end={a(2)} w={16} />
        <Poly g={g} ks={[0, 3, 7]} color={ACU} start={w(0, 'direct way')} end={a(2)} w={8} />
        {[[0, 2, 7], [0, 3, 7], [0, 4, 8]].map((ks, i) => <Poly key={'h' + i} g={g} ks={ks} color={ACU} start={hdrAt[i]} end={hdrAt[i + 1] ?? a(3)} w={8} />)}
        {s1.map((ks, s) => <Poly key={'a' + s} g={g} ks={ks} color={ACU} start={p1s + s * iv1} ghostAt={p1s + (s + 1) * iv1} end={p2s - 2} w={6} />)}
        {s2.map((ks, s) => <Poly key={'b' + s} g={g} ks={ks} color={ACU} start={p2s + s * iv2} ghostAt={p2s + (s + 1) * iv2} end={either} w={6} />)}
        <Poly g={g} ks={[0, 3, 7]} color={ACU} start={either} end={p3s - 2} w={9} />
        <Poly g={g} ks={[0, 3, 8]} color={BLU} start={either + 14} end={p3s - 2} w={9} />
        <Poly g={g} ks={[0, 4, 8]} color={ACU} start={p3s} end={L7} w={9} />
        <Hi g={g} k={0} color={RIG} start={p3s + 20} end={L7} r={26} />
        <Hi g={g} k={4} color={RIG} start={w(5, 'each')} end={L7} r={26} />
        <Hi g={g} k={8} color={RIG} start={three} end={L7} r={26} />
      </Fig>
      <PopL x={pt(g, 1.5, 258)[0]} y={pt(g, 1.5, 258)[1]} start={w(0, 'direct way', 0, 12)} end={a(2)} size={52} color={BLU}>3</PopL>
      <PopL x={pt(g, 5.5, 252)[0]} y={pt(g, 5.5, 252)[1]} start={w(0, 'direct way', 0, 20)} end={a(2)} size={52} color={TEA}>4</PopL>
      <PopL x={pt(g, 9.5, 258)[0]} y={pt(g, 9.5, 258)[1]} start={w(0, 'direct way', 0, 28)} end={a(2)} size={52} color={PNK}>5</PopL>
      <Tag x={RX} y={210} start={w(0, 'acute means')} end={a(1)} color={ACU} soft size={52}>acute: every gap</Tag>
      <Label x={RX + 500} y={219} start={w(0, 'six')} end={a(1)} size={56} color={ACU}>{'< 6'}</Label>
      <Win from={a(1)} to={a(2)}>
        <PE x={RX} y={230} size={62} pieces={[[T`\text{every gap} \le 5`, w(1, 'every gap')]]} />
        <PE x={RX} y={350} size={62} pieces={[[T`5 + 5 + 5`, w(1, 'three gaps')], [T`= 15`, w(1, 'fifteen')]]} />
        <PE x={RX} y={470} size={62} pieces={[[T`\text{but gaps add to } 12`, w(1, 'but we')]]} />
      </Win>
      {/* L2-L6: pattern cards */}
      <Win from={hdrAt[0]} to={L7}>
        {CARD_X.map((x, i) => <Box key={i} x={x} y={190} w={280} h={325} start={hdrAt[i]} color={act === i + 1 ? ACU : GRY} />)}
      </Win>
      {[T`(5, 5, 2)`, T`(5, 4, 3)`, T`(4, 4, 4)`].map((t, i) => <PE key={i} x={CARD_X[i] + 140} y={205} center size={56} pieces={[[t, hdrAt[i]]]} end={L7} />)}
      {minis.map((m, i) => (
        <Fig key={i} g={m} dr={6} o={Math.min(ease(f, hdrAt[i], 10), 1 - ease(f, L7 - 8, 8))}>
          <Poly g={m} ks={[[0, 2, 7], [0, 3, 7], [0, 4, 8]][i]} color={ACU} start={hdrAt[i] + 4} end={L7} w={6} />
          {i === 1 && <Poly g={m} ks={[0, 3, 8]} color={BLU} start={either + 14} end={L7} w={6} />}
        </Fig>
      ))}
      <Tag x={CARD_X[0] + 40} y={532} w={200} start={p1s} end={L7} color={ACU} size={52}>{`×${c1}`}</Tag>
      <Tag x={CARD_X[1] + 40} y={532} w={200} start={p2s} end={L7} color={ACU} size={52}>{`×${c2}`}</Tag>
      <Tag x={CARD_X[2] + 40} y={532} w={200} start={p3s} end={L7} color={ACU} size={52}>{`×${c3}`}</Tag>
      <PE x={CARD_X[0] + 140} y={640} center size={56} pieces={[[col(ACU, '= 12'), w(3, 'twelve triangles')]]} end={L7} />
      <PE x={CARD_X[1] + 140} y={640} center size={56} pieces={[[T`\times 2`, either], [col(ACU, '= 24'), w(4, 'twenty-four')]]} end={L7} />
      <PE x={CARD_X[2] + 140} y={640} center size={56} pieces={[[T`\div 3`, three], [col(ACU, '= 4'), w(5, 'leaves')]]} end={L7} />
      <PE x={RX} y={640} size={60} pieces={[[T`15 - 12`, w(2, 'shave')], [T`= 3`, w(2, 'three steps')]]} end={a(3)} />
      <PE x={RX} y={745} size={72} pieces={[['12', w(6, 'twelve')], ['+ 24', w(6, 'twenty-four')], ['+ 4', w(6, 'plus', 0, 0, 1)], [col(ACU, T`= 40 \;\checkmark`), w(6, 'forty')]]} />
      <Chime start={lineEnd(scene, 6)} />
      <Win from={L7} to={INF}>
        <Label x={RX} y={250} start={L7} size={64} color={ACU}>When to use it</Label>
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
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CX = [60, 980, 60, 980];
  const CY = [140, 140, 490, 490];
  const o = (i: number) => {
    const base = f < L[i] ? 0 : i < 3 && f >= L[i + 1] ? 0.4 : 1;
    return base * ease(f, L[i], 8);
  };
  const mg = (i: number): G => ({ n: 12, cx: CX[i] + 150, cy: CY[i] + 221, r: 80 });
  const hdr = (i: number, v: string, s: number) => <Tag x={CX[i] + 24} y={CY[i] + 14} start={s} color={RED} w={230} size={56}>{v}</Tag>;
  const m4: G = { n: 12, cx: CX[3] + 730, cy: CY[3] + 200, r: 85 };
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ opacity: o(i) }}><Box x={CX[i]} y={CY[i]} w={880} h={330} start={L[i]} /></div>
      ))}
      {/* card B: 60 */}
      <div style={{ opacity: o(0) }}>
        {hdr(0, 'B  60', w(0, 'sixty'))}
        <Fig g={mg(0)} dr={8}><Poly g={mg(0)} ks={[0, 6, 2]} color={RIG} start={w(0, 'diameter')} w={6} /><RMark g={mg(0)} c={2} a={0} b={6} color={RIG} start={w(0, 'right angle')} s={26} /></Fig>
        <Label x={CX[0] + 300} y={CY[0] + 100} start={w(0, 'diameter')} w={560} size={48} color={RIG}>diameter side → right angle, not acute</Label>
      </div>
      {/* card D: 120 */}
      <div style={{ opacity: o(1) }}>
        {hdr(1, 'D  120', w(1, 'one hundred twenty'))}
        <Fig g={mg(1)} dr={8}><Poly g={mg(1)} ks={[0, 2, 5]} color={OBT} start={w(1, 'obtuse')} w={6} /><Arc g={mg(1)} a={0} steps={5} color={OBT} start={w(1, 'fit')} w={7} off={20} /></Fig>
        <Label x={CX[1] + 300} y={CY[1] + 90} start={w(1, 'obtuse')} w={560} size={48} color={OBT}>obtuse → not acute</Label>
        <Label x={CX[1] + 300} y={CY[1] + 160} start={w(1, 'six')} w={560} size={48} color={C.ink}>fit in 6 corners in a row</Label>
      </div>
      {/* card E: 160 */}
      <div style={{ opacity: o(2) }}>
        {hdr(2, 'E  160', w(2, 'one hundred sixty'))}
        <PE x={CX[2] + 40} y={CY[2] + 118} size={60} pieces={[['220', w(2, 'two hundred twenty')], [col(RIG, '- 60'), w(2, 'minus')], ['= 160', w(2, 'removes')]]} />
        <Label x={CX[2] + 40} y={CY[2] + 215} start={w(2, 'forgets')} size={52} color={OBT}>forgot the obtuse ones</Label>
      </div>
      {/* card C: 100 */}
      <div style={{ opacity: o(3) }}>
        {hdr(3, 'C  100', w(3, 'one hundred is'))}
        <PE x={CX[3] + 40} y={CY[3] + 108} size={58} pieces={[['220', w(3, 'two hundred twenty')], [col(OBT, '- 120'), w(3, 'minus')], ['= 100', w(3, 'it')]]} />
        <Label x={CX[3] + 40} y={CY[3] + 193} start={w(3, 'forgets')} size={52} color={RIG}>forgot the right ones</Label>
        <Fig g={m4} dr={8}><Poly g={m4} ks={[0, 6, 2]} color={RIG} start={w(3, 'the right')} w={6} /><RMark g={m4} c={2} a={0} b={6} color={RIG} start={w(4, 'ninety')} s={26} /></Fig>
        <Label x={CX[3] + 40} y={CY[3] + 255} start={w(4, 'ninety')} size={48} color={RIG}>90° is not &lt; 90°</Label>
      </div>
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
      <Fig g={g} dotAt={(i) => t9 + i * 5} />
      <Tag x={1480} y={410} start={t9} end={L2} color={RIG} soft size={64}>9 corners</Tag>
      <div style={{ position: 'absolute', left: 980, top: 250, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, L2, 10) }}>
        Three of the vertices of a regular 9-sided polygon are chosen to form a triangle. How many of these triangles are acute?
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={{ n: 9, cx: 680, cy: 630, r: 195 }} />
    <div style={{ position: 'absolute', left: 60, top: 160, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Three of the vertices of a regular 9-sided polygon are chosen to form a triangle. How many of these triangles are acute?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G9;
  const a = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const t30 = w(5, 'thirty');
  const half = w(1, 'four and a half');
  return (
    <>
      <Fig g={g} circ={w(1, 'half the')}>
        {/* L1: the line from V0 through the centre lands between two corners */}
        <Seg a={pt(g, 0)} b={pt(g, 4.5)} color={RIG} start={w(1, 'half')} end={a(2)} w={9} />
        <Hi g={g} k={4.5} color={RIG} start={half} end={a(2)} r={18} />
        <Dash x={g.cx} y={g.cy} r={10} color={RIG} start={w(1, 'half')} end={a(2)} />
        <Arc g={g} a={3} steps={6} color={OBT} start={w(2, 'one gap')} end={a(4)} w={18} />
        {/* L2: obtuse example, five corners in a row */}
        <Poly g={g} ks={[0, 1, 3]} color={OBT} start={w(2, 'obtuse')} end={a(4)} w={9} />
        <Arc g={g} a={0} steps={4} color={OBT} start={w(2, 'among')} end={a(4)} w={10} off={34} />
        {range(5).map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(2, 'among', 0, 6 + k * 5)} end={a(3)} r={22} />)}
        {/* L3: the start and the next four */}
        <Hi g={g} k={0} color={RIG} start={w(3, 'nine')} end={a(4)} r={28} glow />
        {[1, 2, 3, 4].map((k) => <Hi key={k} g={g} k={k} color={OBT} start={w(3, 'next four')} end={a(4)} r={22} />)}
      </Fig>
      <PopL x={490} y={264} start={w(3, 'nine')} end={a(4)} size={50} color={RIG}>start</PopL>
      <PE x={RX} y={195} size={62} pieces={[['9', w(0, 'nine')], [T`\times 8`, w(0, 'eight')], [T`\times 7`, w(0, 'seven')], [T`\div 6`, w(0, 'over six')], [col(GRY, '= 84'), w(0, 'eighty-four')]]} end={a(4)} />
      <PE x={RX} y={295} size={62} pieces={[[T`9 \div 2 = 4.5 \text{ steps}`, half]]} end={a(4)} />
      <Tag x={RX} y={395} start={w(1, 'no right')} end={a(4)} color={RIG} soft size={52}>0 right triangles</Tag>
      <Tag x={RX} y={500} start={w(2, 'among')} end={a(3)} color={OBT} soft size={52}>fit in 5 corners in a row</Tag>
      <Tag x={RX} y={500} start={w(3, 'nine')} end={a(4)} color={RIG} w={420} size={52}>start × 9</Tag>
      <PE x={RX} y={615} size={62} from={w(3, 'four times')} pieces={[[T`\dfrac{4 \times 3}{2}`, w(3, 'over two'), T`\dfrac{4 \times 3}{\phantom{2}}`], [T`= 6`, w(3, 'six ways')]]} end={a(4)} />
      <PE x={RX} y={220} size={62} pieces={[['9', w(4, 'nine')], [T`\times 6`, w(4, 'times')], [col(OBT, '= 54'), w(4, 'fifty-four')], [T`\text{ obtuse}`, w(4, 'obtuse')]]} />
      <PE x={RX} y={350} size={72} pieces={[[col(GRY, '84'), w(4, 'eighty-four')], ['-', w(4, 'minus')], [col(OBT, '54'), w(4, 'fifty-four', 0, 0, 1)], ['=', w(4, 'leaves')], [col(ACU, '30'), t30]]} />
      <Tag x={RX} y={510} start={w(5, 'acute')} color={ACU} size={72}>30 acute triangles</Tag>
      <Confetti x={1450} y={400} start={t30} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const a: G = { n: 12, cx: 495, cy: 320, r: 150 };
  const b: G = { n: 12, cx: 1425, cy: 320, r: 150 };
  return (
    <>
      <Box x={80} y={140} w={830} h={520} start={0} color={RIG} />
      <Fig g={a} dr={9} o={ease(f, 4, 10)} circ={0}>
        <Poly g={a} ks={[0, 6, 2]} color={RIG} start={w(0, 'diameter')} w={8} />
        <RMark g={a} c={2} a={0} b={6} color={RIG} start={w(0, 'right angle')} s={30} />
      </Fig>
      <Label x={495} y={510} center start={w(0, 'diameter')} w={740} size={54} color={RIG}>diameter side → right angle</Label>
      <Box x={1010} y={140} w={830} h={520} start={L2} color={OBT} />
      <Fig g={b} dr={9} o={ease(f, L2 + 4, 10)} circ={L2}>
        <Wedge g={b} a={0} steps={5} color={OBT} start={w(1, 'less than half')} op={0.25} />
        <Poly g={b} ks={[0, 2, 5]} color={OBT} start={w(1, 'all three')} w={8} />
      </Fig>
      <Label x={1425} y={510} center start={w(1, 'obtuse')} w={740} size={54} color={OBT}>all corners in less than half → obtuse</Label>
      <PE x={960} y={720} center size={64} pieces={[[col(ACU, T`\text{acute}`) + ' =', w(1, 'acute')], [T`\text{all} -`, w(1, 'acute', 0, 14)], [col(RIG, T`\text{right}`) + ' -', w(1, 'the rest', 0, -10)], [col(OBT, T`\text{obtuse}`), w(1, 'the rest')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 12-gon, one neutral triangle, a "?" at each corner. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { n: 12, cx: 320, cy: 330, r: 235 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Every', 'Corner', <span key="s" style={{ color: RED }}>Sharp?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 660 }}>
        <svg width={640} height={660} viewBox="0 0 640 660" style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={range(12).map((k) => pt(g, k).join(',')).join(' ')} fill="none" stroke="#c9ceda" strokeWidth={6} strokeLinejoin="round" />
          <polygon points={[0, 3, 7].map((k) => pt(g, k).join(',')).join(' ')} fill="#555" fillOpacity={0.1} stroke="#555" strokeWidth={12} strokeLinejoin="round" />
          {range(12).map((k) => <circle key={k} cx={pt(g, k)[0]} cy={pt(g, k)[1]} r={17} fill={DOT} />)}
        </svg>
        {[0, 3, 7].map((k) => {
          const [x, y] = pt(g, k, g.r + 66);
          return <div key={k} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', fontSize: 100, fontWeight: 900, color: RIG, textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>?</div>;
        })}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
