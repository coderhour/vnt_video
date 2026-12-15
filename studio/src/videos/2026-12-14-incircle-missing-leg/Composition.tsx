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

export const SLUG = '2026-12-14-incircle-missing-leg';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) if (p) out.push([p, fr]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = INK, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = 1 + 0.06 * Math.sin(Math.PI * Math.min(1, (f - start) / 24));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 24, opacity: ease(f, start, 8), transform: `scale(${s})` }} />;
};

// ---------- svg figure ----------
type P = { x: number; y: number };
const p_ = (x: number, y: number): P => ({ x, y });
type G = { C: P; B: P; A: P; O: P; r: number; TB: P; TA: P; TH: P };
const mkG = (C_: P, B_: P, A_: P, O: P, r: number): G => {
  const dx = B_.x - A_.x, dy = B_.y - A_.y;
  const t = ((O.x - A_.x) * dx + (O.y - A_.y) * dy) / (dx * dx + dy * dy);
  return { C: C_, B: B_, A: A_, O, r, TB: p_(O.x, C_.y), TA: p_(C_.x, O.y), TH: p_(A_.x + t * dx, A_.y + t * dy) };
};
const G0 = mkG(p_(300, 780), p_(700, 780), p_(300, 300), p_(427.6, 652.4), 127.6); // off-scale (AC/BC = 1.2), circle tangent to the drawn triangle
const sm = (p: P) => p_(200 + (p.x - 300) * 0.75, 780 + (p.y - 780) * 0.75);
const G0S = mkG(sm(G0.C), sm(G0.B), sm(G0.A), sm(G0.O), G0.r * 0.75); // same drawing, smaller (pause cards)
const GS = mkG(p_(300, 780), p_(620, 780), p_(300, 180), p_(420, 660), 120); // to scale, 40 px per unit
const GV = mkG(p_(300, 780), p_(468, 780), p_(300, 204), p_(372, 708), 72); // variant to scale, 24 px per unit
const add = (a: P, b: P, k = 1) => p_(a.x + b.x * k, a.y + b.y * k);
const mid = (a: P, b: P) => p_((a.x + b.x) / 2, (a.y + b.y) / 2);
const unit = (a: P, b: P) => { const d = Math.hypot(b.x - a.x, b.y - a.y); return p_((b.x - a.x) / d, (b.y - a.y) / d); };

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const fo = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Ln: React.FC<{ a: P; b: P; start?: number; end?: number; color?: string; w?: number; dash?: string; dur?: number }> = ({ a, b, start = 0, end = INF, color = INK, w = 6, dash, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * p} y2={a.y + (b.y - a.y) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} />;
};
const Dot: React.FC<{ p: P; start?: number; end?: number; color?: string; r?: number }> = ({ p, start = 0, end = INF, color = AMB, r = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p.x} cy={p.y} r={r * Math.min(1.25, pop(f, start))} fill={color} opacity={1 - ease(f, end - 7, 7)} />;
};
const Poly: React.FC<{ pts: P[]; start?: number; end?: number; fill: string; stroke?: string; sw?: number }> = ({ pts, start = 0, end = INF, fill, stroke, sw = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((q) => `${q.x},${q.y}`).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={fo(f, start, end)} />;
};
const Rect: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; fill: string; stroke?: string }> = ({ x, y, w, h, start = 0, end = INF, fill, stroke }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={stroke ? 4 : 0} opacity={fo(f, start, end)} />;
};
const RA: React.FC<{ p: P; u: P; v: P; s?: number; start?: number; end?: number; color?: string }> = ({ p, u, v, s = 24, start = 0, end = INF, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = add(p, u, s), b = add(add(p, u, s), v, s), c = add(p, v, s);
  return <polyline points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y}`} fill="none" stroke={color} strokeWidth={4} opacity={fo(f, start, end)} />;
};
const Pulse: React.FC<{ p: P; start: number; r?: number; color?: string }> = ({ p, start, r = 44, color = AMB }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 28;
  if (t < 0 || t > 1) return null;
  return <circle cx={p.x} cy={p.y} r={r * (1 + 0.7 * t)} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;
};
const Tx: React.FC<{ x: number; y: number; start?: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start = 0, end = INF, color = INK, size = 56, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={900} fill={color} opacity={fo(f, start, end)}>{children}</text>;
};
/** Tick marks across a segment's midpoint (equal-piece marks). */
const Ticks: React.FC<{ a: P; b: P; n: number; start?: number; end?: number; color?: string }> = ({ a, b, n, start = 0, end = INF, color = INK }) => {
  const u = unit(a, b), nv = p_(-u.y, u.x), m = mid(a, b);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c = add(m, u, (i - (n - 1) / 2) * 16);
        return <Ln key={i} a={add(c, nv, -16)} b={add(c, nv, 16)} start={start} end={end} color={color} w={7} dur={6} />;
      })}
    </>
  );
};

const Base: React.FC<{ g: G; op?: number; fill?: string; letters?: boolean }> = ({ g, op = 1, fill = 'rgba(60,80,140,0.05)', letters = true }) => (
  <g opacity={op}>
    <polygon points={`${g.C.x},${g.C.y} ${g.B.x},${g.B.y} ${g.A.x},${g.A.y}`} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={g.O.x} cy={g.O.y} r={g.r} fill={C.primarySoft} stroke={GRN} strokeWidth={7} />
    <polyline points={`${g.C.x},${g.C.y - 26} ${g.C.x + 26},${g.C.y - 26} ${g.C.x + 26},${g.C.y}`} fill="none" stroke={INK} strokeWidth={4} />
    {letters && (
      <>
        <Tx x={g.A.x} y={g.A.y - 24} size={58}>A</Tx>
        <Tx x={g.B.x + 44} y={g.B.y + 18} size={58}>B</Tx>
        <Tx x={g.C.x - 52} y={g.C.y + 36} size={58}>C</Tx>
      </>
    )}
  </g>
);
const GlowCircle: React.FC<{ g: G; start: number }> = ({ g, start }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 40;
  if (t < 0 || t > 1) return null;
  return <circle cx={g.O.x} cy={g.O.y} r={g.r + 4} fill="none" stroke={GRN} strokeWidth={18} opacity={0.5 * Math.sin(Math.PI * t)} />;
};
/** Pre-pause labels: BC value under the leg, radius 3 (never to a touch point), "?" beside AC. Each from its own frame. */
const OffLabels: React.FC<{ g: G; bc: string; bcAt?: number; radAt?: number; threeAt?: number; qAt?: number }> = ({ g, bc, bcAt = 0, radAt = 0, threeAt = 0, qAt = 0 }) => {
  const d = p_(Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6));
  const tip = add(g.O, d, g.r);
  const m = add(g.O, d, g.r / 2);
  return (
    <>
      <Tx x={(g.C.x + g.B.x) / 2} y={g.C.y + 60} start={bcAt} size={60}>{bc}</Tx>
      <Ln a={g.O} b={tip} start={radAt} color={GRN} w={6} />
      <Dot p={g.O} start={radAt} color={GRN} r={9} />
      <Tx x={m.x + 22} y={m.y + 52} start={threeAt} color={GRN} size={60}>3</Tx>
      <Tx x={g.C.x - 58} y={(g.A.y + g.C.y) / 2 + 30} start={qAt} color={VIO} size={96}>?</Tx>
    </>
  );
};

// ---------- question card and the five value chips (no letters: A, B, C are the corners) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Right triangle <Tex tex="ABC" size={sz} /> has {mk(m1, <>a right angle at <Tex tex="C" size={sz} /></>)} and {mk(m2, <Tex tex="BC = 8" size={sz} />)}.{' '}
      {mk(m3, 'The circle inside the triangle that touches all three sides')} has {mk(m4, <>radius <Tex tex="3" size={sz} /></>)}. {mk(m5, <>What is <Tex tex="AC" size={sz} />?</>)}
    </div>
  );
};
const CHOICES = [11, 12, 13, 15, 17];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, start = 0, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = c === 15 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={c} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t12 = wf(scene, 0, 'twelve');
  const wr = wf(scene, 0, 'wrong');
  return (
    <>
      <Svg><Base g={G0} /></Svg>
      <Chip x={900} y={420} start={t12} color={RED} soft size={84}>Dana: 12</Chip>
      {f >= wr && (
        <div style={{ position: 'absolute', left: 1360, top: 380, fontSize: 150, fontWeight: 900, color: RED, opacity: ease(f, wr, 8), transform: `scale(${pop(f, wr)}) rotate(${Math.sin((f - wr) / 3) * 8 * (1 - ease(f, wr, 30))}deg)` }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const sq = wf(scene, 1, 'square corner');
  const eight = wf(scene, 1, 'eight');
  const touch = wf(scene, 2, 'touches');
  const rad = wf(scene, 2, 'radius');
  const three = wf(scene, 2, 'three', 0, 0, 1);
  const wh = wf(scene, 3, 'what');
  const pulses = [wf(scene, 3, 'eleven'), wf(scene, 3, 'twelve'), wf(scene, 3, 'thirteen'), wf(scene, 3, 'fifteen'), wf(scene, 3, 'seventeen')];
  return (
    <>
      <Svg>
        <Base g={G0} />
        <GlowCircle g={G0} start={touch} />
        <OffLabels g={G0} bc="8" bcAt={eight} radAt={rad} threeAt={three} qAt={wh} />
        <Pulse p={p_(G0.C.x + 13, G0.C.y - 13)} start={sq} r={36} />
        <Pulse p={p_((G0.C.x + G0.B.x) / 2, G0.C.y + 38)} start={eight} r={34} />
        <Pulse p={p_(G0.O.x + 73, G0.O.y + 14)} start={three} r={32} />
        <Pulse p={p_(G0.C.x - 40, (G0.A.y + G0.C.y) / 2)} start={wh} r={44} />
      </Svg>
      <QCard x={780} y={150} w={1100} sz={48} m1={sq} m2={wf(scene, 1, 'b c', 0, 0, 1)} m3={touch} m4={rad} m5={wh} />
      <ChoiceRow x={780} y={520} size={60} start={40} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const ac = wf(scene, 0, 'other');
  const ab = wf(scene, 1, 'long');
  return (
    <>
      <Svg>
        <Base g={G0} />
        <OffLabels g={G0} bc="8" radAt={0} />
        <Ln a={G0.C} b={G0.A} start={ac} color={VIO} w={16} />
        <Ln a={G0.A} b={G0.B} start={ab} color={AMB} w={16} />
      </Svg>
      <Card x={820} y={170} w={900} h={570} color={GRN} />
      <Label x={870} y={190} start={0} size={56} color={GRN}>What we know</Label>
      <Eq x={880} y={290} start={wf(scene, 0, 'eight')} tex={T`BC = 8`} />
      <Eq x={880} y={390} start={wf(scene, 0, 'three')} tex={T`r = 3`} />
      <Eq x={880} y={490} start={wf(scene, 0, 'a c')} tex={T`AC = ?`} color={VIO} />
      <Eq x={880} y={600} start={wf(scene, 1, 'a b')} tex={T`AB = ?`} color="#c47f00" />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Base g={G0S} /><OffLabels g={G0S} bc="8" /></Svg>
    <QCard x={600} y={140} w={740} sz={48} />
    <ChoiceRow x={600} y={640} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={600} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Svg><Base g={G0S} /><OffLabels g={G0S} bc="7" /></Svg>
    <VarCard x={600} y={260} w={740} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);
const VarCard: React.FC<{ x: number; y: number; w: number; sz: number; at2?: number }> = ({ x, y, w, sz, at2 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Right triangle <Tex tex="ABC" size={sz} />, right angle at <Tex tex="C" size={sz} />, <Tex tex="BC = 7" size={sz} />.
      <span style={{ opacity: ease(f, at2, 10) }}> The circle inside has radius <Tex tex="3" size={sz} />. <Tex tex="AC" size={sz} /> = ?</span>
    </div>
  );
};

// ---------- solution 1 figure (to scale, left half) ----------
const Sq1: React.FC<{ g: G; dots?: number[]; rad?: number[]; ra?: number[]; fill?: number }> = ({ g, dots = [0, 0, 0], rad = [0, 0], ra = [0, 0], fill = 0 }) => (
  <>
    <Poly pts={[g.C, g.TB, g.O, g.TA]} start={fill} fill="rgba(12,194,129,0.30)" />
    <Ln a={g.O} b={g.TA} start={rad[0]} color={GRN} w={6} />
    <Ln a={g.O} b={g.TB} start={rad[1]} color={GRN} w={6} />
    <RA p={g.TA} u={p_(1, 0)} v={p_(0, -1)} start={ra[0] + 8} />
    <RA p={g.TB} u={p_(0, -1)} v={p_(-1, 0)} start={ra[1] + 8} />
    <Dot p={g.TB} start={dots[0]} />
    <Dot p={g.TA} start={dots[1]} />
    <Dot p={g.TH} start={dots[2]} />
  </>
);
const Fade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <g opacity={ease(f, 0, 16)}>{children}</g>;
};
const THREE_POS = [p_(360, 832), p_(248, 738), p_(462, 738), p_(360, 638)];
// to-scale labels (GS, 40 px/unit): A pieces, B pieces, AB label
const XL1 = p_(255, 416), XL2 = p_(386, 448), FV1 = p_(520, 832), FV2 = p_(612, 689);

const S1Square: SceneComponent = ({ scene }) => {
  const [d0, d1, d2] = [wf(scene, 0, 'mark'), wf(scene, 0, 'touches'), wf(scene, 0, 'each')];
  const r0 = wf(scene, 1, 'draw');
  const r1 = wf(scene, 1, 'radii');
  const b = wf(scene, 2, 'fence');
  const t3 = wf(scene, 2, 'both');
  const g = GS;
  return (
    <>
      <Svg>
        <Fade><Base g={g} /></Fade>
        <Sq1 g={g} dots={[d0, d1, d2]} rad={[r0, r0 + 10]} ra={[r0, r0 + 10]} fill={b + 10} />
        {THREE_POS.map((q, i) => <Tx key={i} x={q.x} y={q.y} start={b + 30 + i * 14} color={GRN} size={56}>3</Tx>)}
        <Ln a={g.C} b={g.TB} start={t3 + 30} color={AMB} w={14} />
        <Ln a={g.C} b={g.TA} start={t3 + 40} color={AMB} w={14} />
        <Pulse p={mid(g.C, g.TB)} start={t3 + 30} r={30} />
        <Pulse p={mid(g.C, g.TA)} start={t3 + 40} r={30} />
      </Svg>
      <Chip x={900} y={250} start={wf(scene, 1, 'right angle')} color={GRN} soft size={56}>Radius ⟂ side</Chip>
      <Chip x={900} y={380} start={wf(scene, 2, 'tiny')} color={VIO} soft size={56}>a square: equal sides</Chip>
    </>
  );
};

// ---------- sol1 pieces ----------
const Brackets: React.FC<{ g: G; ac?: [number, string]; ab?: [number, string]; end?: number; accolor?: string; abcolor?: string }> = ({ g, ac, ab, end = INF, accolor = INK, abcolor = INK }) => {
  const n = p_(0.8824, -0.4706);
  const a2 = add(g.A, n, 80), b2 = add(g.B, n, 80);
  const m = add(mid(a2, b2), n, 50);
  return (
    <>
      {ac && (
        <>
          <Ln a={p_(g.C.x - 105, g.A.y)} b={p_(g.C.x - 105, g.C.y)} start={ac[0]} end={end} color={accolor} w={5} />
          <Tx x={g.C.x - 175} y={(g.A.y + g.C.y) / 2 + 20} start={ac[0]} end={end} color={accolor} size={56}>{ac[1]}</Tx>
        </>
      )}
      {ab && (
        <>
          <Ln a={a2} b={b2} start={ab[0]} end={end} color={abcolor} w={5} />
          <Tx x={m.x} y={m.y + 18} start={ab[0]} end={end} color={abcolor} size={56}>{ab[1]}</Tx>
        </>
      )}
    </>
  );
};

const S1Pieces: SceneComponent = ({ scene }) => {
  const g = GS;
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const pB = wf(scene, 1, 'piece');
  const f5a = wf(scene, 1, 'five');
  const f5b = wf(scene, 1, 'five', 0, 0, 1);
  const xs = wf(scene, 2, 'x');
  return (
    <>
      <Svg>
        <Base g={g} />
        <Sq1 g={g} fill={0} dots={[0, 0, 0]} />
        {THREE_POS.map((q, i) => <Tx key={i} x={q.x} y={q.y} color={GRN} size={56}>3</Tx>)}
        <Pulse p={mid(g.C, g.TB)} start={wf(scene, 0, 'equal')} r={30} />
        <Pulse p={mid(g.C, g.TA)} start={wf(scene, 0, 'equal')} r={30} />
        {/* L2: B pieces */}
        <Ln a={g.B} b={g.TB} start={pB} end={L3} color={AMB} w={14} />
        <Tx x={FV1.x} y={FV1.y} start={f5a} color={AMB} size={56}>5</Tx>
        <Ln a={g.B} b={g.TH} start={f5b - 14} color={AMB} w={14} />
        <Tx x={FV2.x} y={FV2.y} start={f5b} color={AMB} size={56}>5</Tx>
        <Ticks a={g.B} b={g.TB} n={2} start={f5b} />
        <Ticks a={g.B} b={g.TH} n={2} start={f5b} />
        {/* L3: A pieces */}
        <Ln a={g.A} b={g.TA} start={wf(scene, 2, 'pieces')} color={VIO} w={14} />
        <Ln a={g.A} b={g.TH} start={wf(scene, 2, 'pieces') + 6} color={VIO} w={14} />
        <Tx x={XL1.x} y={XL1.y} start={xs} color={VIO} size={60}>x</Tx>
        <Tx x={XL2.x} y={XL2.y} start={xs + 10} color={VIO} size={60}>x</Tx>
        <Brackets g={g} ac={[wf(scene, 3, 'a c'), 'AC']} ab={[wf(scene, 3, 'a b'), 'AB']} />
      </Svg>
      {/* L1 rule card */}
      <Win from={wf(scene, 0, 'key')} to={at(scene, 1)}>
        <Card x={860} y={200} w={980} h={330} color={GRN} />
        <Label x={900} y={230} start={0} size={56} color={GRN}>From any corner,</Label>
        <Label x={900} y={310} start={0} size={56}>the two pieces to the circle</Label>
        <Label x={900} y={390} start={0} size={56}>are equal</Label>
      </Win>
      {/* L2 */}
      <Win from={at(scene, 1)} to={L4}>
        <EqSplit x={880} y={280} parts={[[T`8`, wf(scene, 1, 'eight')], [T`-`, wf(scene, 1, 'minus')], [T`3`, wf(scene, 1, 'three')], [T`= 5`, f5a]]} />
      </Win>
      {/* L4 */}
      <EqSplit x={880} y={300} parts={[[T`AC =`, wf(scene, 3, 'a c')], [T`x +`, wf(scene, 3, 'x')], [T`3`, wf(scene, 3, 'three')]]} />
      <EqSplit x={880} y={400} parts={[[T`AB =`, wf(scene, 3, 'a b')], [T`x +`, wf(scene, 3, 'x', 0, 0, 1)], [T`5`, wf(scene, 3, 'five')]]} />
      {/* L5 */}
      <Boxed x={850} y={520} w={470} h={110} start={wf(scene, 4, 'longer')} />
      <EqSplit x={880} y={535} parts={[[T`AB =`, wf(scene, 4, 'long')], [T`AC +`, wf(scene, 4, 'exactly')], [T`2`, wf(scene, 4, 'two')]]} />
    </>
  );
};

// ---------- sol1 border (Pythagoras + square picture) ----------
const SQ = { x: 500, y: 460, s: 300, b: 40 };
const S1Border: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const grow = wf(scene, 1, 'grow');
  const gp = ease(f, grow, 30);
  const end = lineEnd(scene, 5);
  const ans = wf(scene, 5, 'fifteen');
  const sa = SQ.x + SQ.s, ya = SQ.y - SQ.b * gp;
  const split = f >= L3 + 20;
  const g = GS;
  const M = (p: P) => p_(40 + (p.x - 210) * 0.3, 182 + (p.y - 180) * 0.3);
  const fill = 'rgba(123,97,255,0.16)';
  return (
    <>
      <Confetti x={1560} y={640} start={end} seed={4} />
      <Svg>
        {/* mini figure, top-left */}
        <polygon points={[g.C, g.B, g.A].map((q) => `${M(q).x},${M(q).y}`).join(' ')} fill="rgba(60,80,140,0.05)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={M(g.O).x} cy={M(g.O).y} r={g.r * 0.3} fill={C.primarySoft} stroke={GRN} strokeWidth={4} />
        {/* the square on AC and its border */}
        <Rect x={SQ.x} y={SQ.y} w={SQ.s} h={SQ.s} start={wf(scene, 1, 'square')} fill={fill} stroke={VIO} />
        <Tx x={SQ.x + SQ.s / 2} y={SQ.y + SQ.s / 2 + 22} start={wf(scene, 1, 'a c')} color={VIO} size={72}>AC</Tx>
        {f >= grow && (
          <>
            <Rect x={sa} y={SQ.y} w={SQ.b * gp} h={SQ.s} fill={split ? 'rgba(245,159,10,0.42)' : 'rgba(245,159,10,0.30)'} stroke={split ? '#fff' : undefined} />
            <Rect x={SQ.x} y={ya} w={SQ.s} h={SQ.b * gp} fill={split ? 'rgba(123,97,255,0.42)' : 'rgba(245,159,10,0.30)'} stroke={split ? '#fff' : undefined} />
            <Rect x={sa} y={ya} w={SQ.b * gp} h={SQ.b * gp} fill={split ? 'rgba(60,131,246,0.55)' : 'rgba(245,159,10,0.30)'} stroke={split ? '#fff' : undefined} />
          </>
        )}
        <Tx x={sa + SQ.b + 24} y={SQ.y + 170} start={wf(scene, 1, 'two')} end={L3 + 10} color="#c47f00" size={60} anchor="start">2</Tx>
        <Tx x={SQ.x + SQ.s / 2} y={SQ.y - SQ.b - 14} start={wf(scene, 1, 'two')} end={L3 + 10} color="#c47f00" size={60}>2</Tx>
        <Tx x={SQ.x + (SQ.s + SQ.b) / 2} y={832} start={wf(scene, 1, 'a b')} color={INK} size={56}>AC + 2</Tx>
        <Tx x={sa + SQ.b + 24} y={SQ.y + 170} start={L3 + 40} color="#c47f00" size={56} anchor="start">AC × 2</Tx>
        <Tx x={SQ.x + SQ.s / 2} y={SQ.y - SQ.b - 14} start={wf(scene, 2, 'strips')} color={VIO} size={56}>AC × 2</Tx>
        <Tx x={sa + SQ.b + 24} y={SQ.y - SQ.b + 36} start={wf(scene, 2, 'two', 0, 0, 2)} color="#3c83f6" size={56} anchor="start">2 × 2</Tx>
      </Svg>
      <EqSplit x={1100} y={165} center parts={[[T`AC^2`, wf(scene, 0, 'a c')], [T`+ 8^2`, wf(scene, 0, 'eight')], [T`= AB^2`, wf(scene, 0, 'equals')]]} />
      <EqSplit x={1080} y={300} parts={[[T`\text{border} =`, wf(scene, 3, 'border')], [T`4 \times AC`, wf(scene, 3, 'four')], [T`+`, wf(scene, 3, 'plus')], [T`4`, wf(scene, 3, 'four', 0, 0, 1)]]} />
      <EqSplit x={1080} y={395} parts={[[T`\text{border} =`, wf(scene, 3, 'says')], [T`8^2`, wf(scene, 3, 'eight')], [T`= 64`, wf(scene, 3, 'sixty')]]} />
      <EqSplit x={1080} y={500} parts={[[T`4 \times AC`, wf(scene, 4, 'four', 0, 0, 1)], [T`= 60`, wf(scene, 4, 'sixty')]]} />
      <Chip x={1640} y={505} start={wf(scene, 4, 'take')} end={wf(scene, 4, 'divide')} color={AMB} soft size={52}>− 4</Chip>
      <Chip x={1640} y={505} start={wf(scene, 4, 'divide')} color={GRN} soft size={52}>÷ 4</Chip>
      <Win from={at(scene, 5)}>
        <EqSplit x={1080} y={585} size={90} parts={[[T`AC =`, ans], [T`15`, ans]]} lastColor={OK} />
      </Win>
      <ChoiceRow x={1000} y={725} size={56} start={0} greenAt={ans} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol1 check ----------
const S1Check: SceneComponent = ({ scene }) => {
  const g = GS;
  const t12 = wf(scene, 0, 'twelve');
  const t15 = wf(scene, 0, 'fifteen');
  const t17 = wf(scene, 0, 'seventeen');
  return (
    <>
      <Svg>
        <Base g={g} />
        <Sq1 g={g} fill={0} />
        <Ln a={g.A} b={g.TA} color={VIO} w={14} />
        <Ln a={g.A} b={g.TH} color={VIO} w={14} />
        <Tx x={XL1.x} y={XL1.y} start={0} end={t12} color={VIO} size={60}>x</Tx>
        <Tx x={XL2.x} y={XL2.y} start={0} end={t12} color={VIO} size={60}>x</Tx>
        <Tx x={XL1.x} y={XL1.y} start={t12} color={VIO} size={60}>12</Tx>
        <Tx x={XL2.x} y={XL2.y} start={t12} color={VIO} size={60}>12</Tx>
        <Brackets g={g} ac={[0, '']} ab={[0, '']} />
        <Tx x={g.C.x - 175} y={(g.A.y + g.C.y) / 2 + 20} start={0} end={t15} size={56}>AC</Tx>
        <Tx x={g.C.x - 175} y={(g.A.y + g.C.y) / 2 + 20} start={t15} color={OK} size={56}>15</Tx>
        <Tx x={575} y={437} start={0} end={t17} size={56}>AB</Tx>
        <Tx x={575} y={437} start={t17} color={OK} size={56}>17</Tx>
      </Svg>
      <EqSplit x={880} y={230} parts={[[T`x =`, wf(scene, 0, 'a')], [T`12`, t12]]} />
      <EqSplit x={880} y={330} parts={[[T`AB =`, wf(scene, 0, 'a b')], [T`15 +`, t15], [T`2`, wf(scene, 0, 'two')], [T`= 17`, t17]]} />
      <EqSplit x={880} y={470} parts={[[T`64 +`, wf(scene, 1, 'sixty four')], [T`225`, wf(scene, 1, 'twenty five')], [T`= 289`, wf(scene, 1, 'eighty nine')]]} />
      <EqSplit x={880} y={580} parts={[[T`289 = 17^2`, wf(scene, 1, 'seventeen')], [<span key="c" style={{ color: OK, fontSize: 64 }}>✓</span>, wf(scene, 1, 'squared')]]} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = GS;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const L4b = at(scene, 4);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const c0 = w(2, 'center'), c1 = w(2, 'all'), c2 = w(2, 'corners');
  const h0 = w(3, 'radius');
  return (
    <>
      <Svg>
        <Base g={g} fill="rgba(60,80,140,0.05)" />
        <Poly pts={[g.C, g.A, g.B]} start={w(1, 'area')} end={L3} fill="rgba(245,159,10,0.18)" />
        <Poly pts={[g.O, g.B, g.C]} start={w(2, 'cuts')} fill="rgba(12,194,129,0.22)" />
        <Poly pts={[g.O, g.C, g.A]} start={w(2, 'triangle')} fill="rgba(123,97,255,0.20)" />
        <Poly pts={[g.O, g.A, g.B]} start={w(2, 'into')} fill="rgba(245,159,10,0.24)" />
        <Ln a={g.O} b={g.C} start={c0} color={INK} w={5} />
        <Ln a={g.O} b={g.A} start={c1} color={INK} w={5} />
        <Ln a={g.O} b={g.B} start={c2} color={INK} w={5} />
        <Ln a={g.C} b={g.B} start={w(4, 'add')} end={L5} color={GRN} w={14} />
        <Ln a={g.C} b={g.A} start={w(4, 'slices')} end={L5} color={VIO} w={14} />
        <Ln a={g.A} b={g.B} start={w(4, 'over')} end={L5} color={AMB} w={14} />
        <Ln a={g.O} b={g.TA} start={h0} color={GRN} w={6} dash="10 8" />
        <Ln a={g.O} b={g.TB} start={h0 + 14} color={GRN} w={6} dash="10 8" />
        <Ln a={g.O} b={g.TH} start={h0 + 28} color={GRN} w={6} dash="10 8" />
        <Tx x={360} y={638} start={h0} color={GRN} size={56}>3</Tx>
        <Tx x={462} y={738} start={h0 + 14} color={GRN} size={56}>3</Tx>
        <Tx x={452} y={612} start={h0 + 28} color={GRN} size={56}>3</Tx>
        <Tx x={460} y={832} start={w(1, 'eight')} size={56}>8</Tx>
        <Tx x={g.C.x - 70} y={(g.A.y + g.C.y) / 2 + 20} start={w(1, 'a c')} color={VIO} size={56}>AC</Tx>
      </Svg>
      <Win from={0} to={L2}>
        <Chip x={880} y={190} start={w(0, 'twice')} color={VIO} size={64}>Area, two ways</Chip>
      </Win>
      <Win from={L2} to={L5}>
        <EqSplit x={880} y={170} parts={[[T`\text{Area} =`, w(1, 'area')], [T`\dfrac{1}{2}`, w(1, 'half')], [T`\times 8`, w(1, 'eight')], [T`\times AC`, w(1, 'a c')]]} />
        <EqSplit x={880} y={320} parts={[[T`\text{Area} =`, w(1, 'four')], [T`4 \times AC`, w(1, 'times', 1)]]} />
      </Win>
      <Chip x={880} y={450} start={wf(scene, 2, 'three', 0, 0, 1)} end={L4} color={GRN} soft size={56}>3 slices</Chip>
      <Win from={L4} to={L5}>
        <EqSplit x={880} y={430} size={56} parts={[[T`\text{slice} =`, w(3, 'triangle')], [T`\dfrac{1}{2}`, w(3, 'base')], [T`\times \text{side}`, w(3, 'side')], [T`\times 3`, w(3, 'three')]]} />
      </Win>
      <Win from={L4b} to={L5}>
        <EqSplit x={880} y={600} parts={[[T`\text{Area} =`, w(4, 'slices')], [T`\dfrac{3}{2}`, w(4, 'three', 1)], [T`\times \text{perimeter}`, w(4, 'times')]]} />
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={880} y={170} parts={[[T`\text{Area} = \dfrac{3}{2} \times \text{perimeter}`, L5]]} />
        <EqSplit x={880} y={330} size={56} parts={[[T`\text{perimeter} =`, w(5, 'eight')], [T`8 +`, w(5, 'eight')], [T`AC + (AC + 2)`, w(5, 'plus', 1)]]} />
        <EqSplit x={880} y={420} size={56} parts={[[T`\text{perimeter} =`, w(5, 'is')], [T`2AC + 10`, w(5, 'a', 2)]]} />
        <EqSplit x={880} y={510} size={56} parts={[[T`\dfrac{3}{2} \times (2AC + 10)`, w(5, 'times')], [T`= 3AC + 15`, w(5, 'that\'s')]]} />
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={880} y={250} parts={[[T`4AC`, w(6, 'four')], [T`= 3AC + 15`, w(6, 'equals')]]} />
        <Chip x={1600} y={255} start={w(6, 'take')} color={AMB} soft size={52}>− 3AC</Chip>
        <EqSplit x={880} y={400} size={90} parts={[[T`AC =`, w(6, 'a', 2)], [T`15`, w(6, 'fifteen')]]} lastColor={OK} />
      </Win>
      <Win from={L7}>
        <Chip x={880} y={200} start={w(7, 'pick')} color={VIO} size={60}>When to use it</Chip>
        <Label x={880} y={330} start={w(7, 'know')} size={60}>Know the inside radius?</Label>
        <EqSplit x={880} y={440} parts={[[T`\text{Area} =`, w(7, 'area')], [T`r \times`, w(7, 'radius', 1)], [T`\dfrac{1}{2} \times \text{perimeter}`, w(7, 'half')]]} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ value: string; from: number; to?: number; strikeAt?: number }> = ({ value, from, to = INF, strikeAt = INF }) => (
  <Win from={from} to={to}>
    <Card x={720} y={160} w={1160} h={630} />
    <Label x={780} y={178} start={0} size={110} color={RED} weight={900}>{value}</Label>
    {strikeAt < INF && <Strike x={770} y={248} w={value.length * 70 + 20} start={strikeAt} />}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const g = GS;
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  return (
    <>
      <Svg>
        <Base g={g} />
        {/* 12: the pieces from A, then the piece from C */}
        <Ln a={g.A} b={g.TA} start={w(0, 'piece')} end={L(2)} color={VIO} w={14} />
        <Ln a={g.A} b={g.TH} start={w(0, 'piece') + 6} end={L(2)} color={VIO} w={14} />
        <Tx x={XL1.x} y={XL1.y} start={w(0, 'twelve')} end={L(2)} color={VIO} size={60}>12</Tx>
        <Tx x={XL2.x} y={XL2.y} start={w(0, 'twelve')} end={L(2)} color={VIO} size={60}>12</Tx>
        <Ln a={g.C} b={g.TA} start={w(1, 'piece')} end={L(2)} color={AMB} w={14} />
        <Tx x={248} y={738} start={w(1, 'three')} end={L(2)} color={AMB} size={56}>3</Tx>
        {/* 17: AB red, AC green */}
        <Ln a={g.A} b={g.B} start={L(2)} end={L(3)} color={RED} w={16} />
        <Brackets g={g} ab={[L(2), '17']} end={L(3)} abcolor={RED} />
        <Ln a={g.C} b={g.A} start={w(2, 'a c')} end={L(3)} color={OK} w={16} />
        {/* 13: 5 and 12 */}
        <Ln a={g.B} b={g.TB} start={w(3, 'five')} end={L(5)} color={AMB} w={14} />
        <Ln a={g.B} b={g.TH} start={w(3, 'five')} end={L(5)} color={AMB} w={14} />
        <Tx x={FV1.x} y={FV1.y} start={w(3, 'five')} end={L(5)} color={AMB} size={56}>5</Tx>
        <Tx x={FV2.x} y={FV2.y} start={w(3, 'five')} end={L(5)} color={AMB} size={56}>5</Tx>
        <Ln a={g.A} b={g.TA} start={w(3, 'twelve')} end={L(5)} color={VIO} w={14} />
        <Ln a={g.A} b={g.TH} start={w(3, 'twelve')} end={L(5)} color={VIO} w={14} />
        <Tx x={XL1.x} y={XL1.y} start={w(3, 'twelve')} end={L(5)} color={VIO} size={60}>12</Tx>
        <Tx x={XL2.x} y={XL2.y} start={w(3, 'twelve')} end={L(5)} color={VIO} size={60}>12</Tx>
        {/* 11: leg 8 and radius 3 */}
        <Ln a={g.C} b={g.B} start={w(5, 'eight')} end={L(6)} color={AMB} w={14} />
        <Tx x={460} y={832} start={w(5, 'eight')} end={L(6)} color={AMB} size={56}>8</Tx>
        <Ln a={g.O} b={g.TB} start={w(5, 'three')} end={L(6)} color={GRN} w={8} />
        <Tx x={462} y={738} start={w(5, 'three')} end={L(6)} color={GRN} size={56}>3</Tx>
      </Svg>
      {/* 12 */}
      <TrapHead value="12" from={0} to={L(2)} />
      <Chip x={1010} y={185} start={w(0, "dana's")} end={L(2)} color={RED} soft size={56}>Dana: 12</Chip>
      <Label x={780} y={340} start={w(0, 'only')} end={L(2)} size={56}>only the piece from A</Label>
      <Label x={780} y={410} start={w(1, 'also')} end={L(2)} size={56}>AC also has the piece from C</Label>
      <EqSplit x={780} y={510} size={72} color={OK} parts={[[T`12 +`, w(1, 'twelve')], [T`3`, w(1, 'three', 1)], [T`= 15`, w(1, 'fifteen')]]} end={L(2)} />
      {/* 17 */}
      <TrapHead value="17" from={L(2)} to={L(3)} />
      <Label x={780} y={340} start={w(2, 'long')} end={L(3)} size={56} color={RED}>AB: the long side</Label>
      <Label x={780} y={430} start={w(2, 'leg')} end={L(3)} size={56} color={OK}>AC: the leg we want</Label>
      {/* 13 */}
      <TrapHead value="13" from={L(3)} to={L(5)} strikeAt={w(4, 'not', 0)} />
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={780} y={310} parts={[[T`AC = 13`, w(4, 'a c')], [T`\to AB =`, w(4, 'a b')], [T`15`, w(4, 'fifteen')]]} />
        <EqSplit x={780} y={420} parts={[[T`64 +`, w(4, 'sixty four')], [T`169`, w(4, 'sixty nine')], [T`= 233`, w(4, 'thirty three')]]} />
        <EqSplit x={780} y={530} parts={[[T`15^2 =`, w(4, 'not')], [T`225`, w(4, 'twenty five')]]} />
        <EqSplit x={780} y={640} color={RED} parts={[[T`233 \ne 225`, w(4, 'not')]]} />
      </Win>
      <Svg>
        {/* ghost 5-12-13 triangle in the 13 card */}
        <Win2 from={w(3, 'grabbed')} to={L(4)}>
          <polygon points="900,620 1188,620 900,500" fill="rgba(239,67,67,0.10)" stroke={RED} strokeWidth={6} strokeLinejoin="round" />
          <Tx x={1044} y={685} start={w(3, 'twelve', 1)} size={56}>12</Tx>
          <Tx x={852} y={578} start={w(3, 'five', 1)} size={56}>5</Tx>
          <Tx x={1080} y={525} start={w(3, 'thirteen', 1)} size={56} color={RED}>13</Tx>
        </Win2>
      </Svg>
      {/* 11 */}
      <TrapHead value="11" from={L(5)} strikeAt={w(6, 'not', 0)} />
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={780} y={330} parts={[[T`8 +`, w(5, 'eight')], [T`3`, w(5, 'three')], [T`= 11`, w(5, 'three', 0, 20)]]} />
        <Chip x={780} y={450} start={w(5, 'three', 0, 30)} color={RED} soft size={52}>not a side of the triangle</Chip>
      </Win>
      <Win from={L(6)}>
        <EqSplit x={780} y={310} parts={[[T`AC = 11`, w(6, 'a b')], [T`\to AB =`, w(6, 'a b', 0, 10)], [T`13`, w(6, 'thirteen')]]} />
        <EqSplit x={780} y={420} parts={[[T`64 +`, w(6, 'sixty four')], [T`121`, w(6, 'twenty one')], [T`= 185`, w(6, 'eighty five')]]} />
        <EqSplit x={780} y={530} parts={[[T`13^2 =`, w(6, 'not')], [T`169`, w(6, 'sixty nine')]]} />
        <EqSplit x={780} y={640} color={RED} parts={[[T`185 \ne 169`, w(6, 'not')]]} />
      </Win>
    </>
  );
};
const Win2: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <g opacity={ease(f, from, 10) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const sev = wf(scene, 0, 'seven');
  const L2 = at(scene, 1);
  return (
    <>
      <Chip x={780} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Svg>
        <Base g={G0} />
        <OffLabels g={G0} bc="7" bcAt={sev} radAt={L2} threeAt={wf(scene, 1, 'three')} qAt={wf(scene, 1, 'what')} />
      </Svg>
      <VarCard x={780} y={270} w={1080} sz={52} at2={L2} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = GV;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const SX = 550, SY = 520, S = 288, B = 30;
  const f = useCurrentFrame();
  const gp = ease(f, w(1, 'around'), 30);
  const t3 = w(0, 'three');
  const pf = w(0, 'four');
  return (
    <>
      <Svg>
        <Base g={g} />
        <Poly pts={[g.C, g.TB, g.O, g.TA]} start={t3 - 10} fill="rgba(12,194,129,0.30)" />
        <Ln a={g.O} b={g.TA} start={t3 - 20} color={GRN} w={6} />
        <Ln a={g.O} b={g.TB} start={t3 - 20} color={GRN} w={6} />
        <Dot p={g.TB} start={t3 - 20} /><Dot p={g.TA} start={t3 - 20} /><Dot p={g.TH} start={t3 - 20} />
        <Tx x={336} y={832} start={t3} color={GRN} size={52}>3</Tx>
        <Tx x={250} y={758} start={t3} color={GRN} size={52}>3</Tx>
        <Ln a={g.B} b={g.TB} start={w(0, 'seven')} color={AMB} w={14} />
        <Ln a={g.B} b={g.TH} start={w(0, 'four') - 10} color={AMB} w={14} />
        <Tx x={420} y={832} start={pf} color={AMB} size={52}>4</Tx>
        <Tx x={498} y={739} start={pf} color={AMB} size={52}>4</Tx>
        <Ln a={g.A} b={g.TA} start={w(0, 'so')} color={VIO} w={14} />
        <Ln a={g.A} b={g.TH} start={w(0, 'so')} color={VIO} w={14} />
        {/* square on AC + a band of 1 */}
        <Rect x={SX} y={SY} w={S} h={S} start={L2} fill="rgba(123,97,255,0.16)" stroke={VIO} />
        <Tx x={SX + S / 2} y={SY + S / 2 + 22} start={L2} color={VIO} size={72}>AC</Tx>
        <Rect x={SX + S} y={SY} w={B * gp} h={S} start={L2} fill="rgba(245,159,10,0.45)" stroke="#fff" />
        <Rect x={SX} y={SY - B * gp} w={S} h={B * gp} start={L2} fill="rgba(123,97,255,0.45)" stroke="#fff" />
        <Rect x={SX + S} y={SY - B * gp} w={B * gp} h={B * gp} start={L2} fill="rgba(60,131,246,0.7)" stroke="#fff" />
        <Tx x={SX + S + B + 28} y={SY + 150} start={w(1, 'two')} color="#c47f00" size={52} anchor="start">AC × 1</Tx>
        <Tx x={SX + S / 2} y={SY - B - 18} start={w(1, 'strips')} color={VIO} size={52}>AC × 1</Tx>
        <Tx x={SX + S + B + 28} y={SY - B + 36} start={w(1, 'one', 2)} color="#3c83f6" size={52} anchor="start">1 × 1</Tx>
        <Tx x={SX + S + B + 28} y={SY + 230} start={w(1, 'two')} color={INK} size={52} anchor="start">2 strips</Tx>
      </Svg>
      <EqSplit x={1100} y={170} parts={[[T`7`, w(0, 'seven')], [T`-`, w(0, 'minus')], [T`3`, w(0, 'three', 1)], [T`= 4`, pf]]} />
      <Boxed x={1080} y={265} w={520} h={105} start={w(0, 'longer')} />
      <EqSplit x={1110} y={280} parts={[[T`AB =`, w(0, 'a b', 0, 3)], [T`AC +`, w(0, 'one') + 0], [T`1`, w(0, 'one') + 6]]} />
      <Win from={L3} to={L4}>
        <EqSplit x={1100} y={400} parts={[[T`2 \times AC + 1`, w(2, 'two')], [T`= 49`, w(2, 'forty nine')]]} />
        <EqSplit x={1100} y={490} parts={[[T`7^2`, w(2, 'seven')], [T`= 49`, w(2, 'forty nine')]]} />
        <EqSplit x={1100} y={580} parts={[[T`2 \times AC`, w(2, 'two', 1)], [T`= 48`, w(2, 'forty eight')]]} />
        <Chip x={1580} y={575} start={w(2, 'and')} color={GRN} soft size={52}>÷ 2</Chip>
      </Win>
      <Win from={L4}>
        <EqSplit x={1180} y={640} size={100} parts={[[T`AC =`, w(3, 'twenty four')]]} />
        <Badge x={1660} y={720} value="24" start={w(3, 'twenty four')} />
        <Confetti x={1660} y={720} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = GS;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const eq = wf(scene, 0, 'equal');
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Svg>
        <Base g={g} />
        <Sq1 g={g} fill={0} />
        <Ticks a={g.C} b={g.TB} n={1} start={eq - 30} color={GRN} />
        <Ticks a={g.C} b={g.TA} n={1} start={eq - 30} color={GRN} />
        <Ticks a={g.B} b={g.TB} n={2} start={eq - 15} color={AMB} />
        <Ticks a={g.B} b={g.TH} n={2} start={eq - 15} color={AMB} />
        <Ticks a={g.A} b={g.TA} n={3} start={eq} color={VIO} />
        <Ticks a={g.A} b={g.TH} n={3} start={eq} color={VIO} />
      </Svg>
      <Win from={0} to={L2}>
        <Card x={860} y={200} w={980} h={420} color={GRN} />
        <Label x={900} y={230} start={w(0, 'any')} size={60} color={GRN}>From any corner,</Label>
        <Label x={900} y={320} start={w(0, 'pieces')} size={60}>the two pieces to the</Label>
        <Label x={900} y={410} start={w(0, 'inside')} size={60}>inside circle are equal</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Chip x={900} y={230} start={w(1, 'name')} color={GRN} soft size={60}>Name the unknown piece</Chip>
        <Chip x={900} y={360} start={w(1, 'write')} color={VIO} soft size={60}>Write each side with it</Chip>
        <Chip x={900} y={490} start={w(1, 'pythagoras')} color={AMB} soft size={60}>Pythagoras finishes</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-square': S1Square,
  'sol1-pieces': S1Pieces,
  'sol1-border': S1Border,
  'sol1-check': S1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale triangle with its circle, 8, 3 and a big "?" on AC. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: RED }}>12</span> Is</span>, 'a Trap']}>
    <svg width={640} height={640} viewBox="170 240 600 660">
      <Base g={G0} letters={false} />
      <OffLabels g={G0} bc="8" bcAt={-100} radAt={-100} threeAt={-100} qAt={-100} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void vc;
void W;
