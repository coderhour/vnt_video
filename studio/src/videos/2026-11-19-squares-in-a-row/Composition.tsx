import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-squares-in-a-row';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const INK = '#2f3a4a';
const FILL = '#dff5ec';

// ---------- timing from the WAVs: voiced segments per line (segs.json), phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};

// ---------- geometry: a row of squares, maths coords (y up), screen = ox + u*x, base - u*y ----------
type G = { ox: number; base: number; u: number };
type Rec = Record<number, number>;
const G6: G = { ox: 90, base: 780, u: 50 };
const G7: G = { ox: 90, base: 780, u: 40 };
const GW: G = { ox: 435, base: 800, u: 50 }; // sol2: best row centred

const Q = [3, 1, 5, 6, 4, 2];
const BEST = [6, 1, 5, 2, 4, 3];
const SMALL = [1, 2, 3, 4, 5, 6];
const TRAPC = [6, 1, 5, 3, 4, 2];
const VQ = [3, 6, 1, 5, 7, 2, 4];
const VBEST = [7, 1, 6, 2, 5, 3, 4];

const starts = (o: number[]) => o.map((_, i) => o.slice(0, i).reduce((a, b) => a + b, 0));
const layoutXs = (o: number[], gap = 0): Rec => {
  const st = starts(o);
  return Object.fromEntries(o.map((s, i) => [s, st[i] + gap * i]));
};
const sx = (g: G, x: number) => g.ox + g.u * x;
const sy = (g: G, y: number) => g.base - g.u * y;
const skyPts = (o: number[]): [number, number][] => {
  const st = starts(o);
  const pts: [number, number][] = [[0, 0]];
  o.forEach((a, k) => {
    pts.push([st[k], a], [st[k] + a, a]);
  });
  pts.push([st[o.length - 1] + o[o.length - 1], 0]);
  return pts;
};

type Key = { at: number; order: number[]; gap?: number };
/** Squares slide (lift, slide, drop) from one layout to the next, in order, never resizing. */
const seqPos = (f: number, keys: Key[], dur = 50): { xs: Rec; lift: Rec } => {
  let k = 0;
  keys.forEach((kk, i) => {
    if (f >= kk.at) k = i;
  });
  const to = layoutXs(keys[k].order, keys[k].gap ?? 0);
  if (k === 0 || f >= keys[k].at + dur) return { xs: to, lift: {} };
  const from = layoutXs(keys[k - 1].order, keys[k - 1].gap ?? 0);
  const reorder = keys[k].order.join() !== keys[k - 1].order.join();
  const n = keys[k].order.length;
  const t = (f - keys[k].at) / dur;
  const d = 0.4 / (n - 1);
  const xs: Rec = {};
  const lift: Rec = {};
  keys[k].order.forEach((s, i) => {
    const p = clamp01((t - i * d) / 0.6);
    const e = p * p * (3 - 2 * p);
    xs[s] = from[s] + (to[s] - from[s]) * e;
    lift[s] = reorder && from[s] !== to[s] ? Math.sin(Math.PI * e) * 0.45 : 0;
  });
  return { xs, lift };
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ---------- drawing ----------
const bump = (f: number, p?: number) => (p === undefined || f < p || f > p + 26 ? 0 : Math.max(0, Math.sin(((f - p) / 26) * Math.PI)));

/** The squares. Labels are the data: each square's size matches its label. */
const Fig: React.FC<{ g: G; sides: number[]; xs: Rec; lift?: Rec; op?: number; pulse?: Rec; hi?: Record<number, string>; lab?: number; hideLab?: boolean }> = ({ g, sides, xs, lift = {}, op = 1, pulse, hi, lab = 52, hideLab }) => {
  const f = useCurrentFrame();
  if (op <= 0) return null;
  const order = [...sides].sort((a, b) => (lift[a] ?? 0) - (lift[b] ?? 0));
  return (
    <Stage>
      <g opacity={op}>
        {order.map((s) => {
          const x = sx(g, xs[s]);
          const top = sy(g, s) - (lift[s] ?? 0) * g.u;
          const w = s * g.u;
          const b = bump(f, pulse?.[s]);
          const above = w < 90;
          return (
            <g key={s}>
              <rect x={x} y={top} width={w} height={w} fill={FILL} stroke={hi?.[s] ?? INK} strokeWidth={hi?.[s] ? 9 : 4} strokeLinejoin="round" />
              {!hideLab && (
                <text x={x + w / 2} y={above ? top - 14 : top + w / 2 + lab * 0.35} textAnchor="middle" fontSize={lab * (1 + 0.3 * b)} fontWeight={900} fill={b > 0 ? GRN : INK}>
                  {s}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

const pathD = (g: G, pts: [number, number][], closed = false) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(g, x)} ${sy(g, y)}`).join(' ') + (closed ? ' Z' : '');
const along = (g: G, pts: [number, number][], p: number): [number, number] => {
  const L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let d = p * L.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.length; i++) {
    if (d <= L[i] || i === L.length - 1) {
      const t = L[i] ? Math.min(1, d / L[i]) : 0;
      return [sx(g, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t), sy(g, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t)];
    }
    d -= L[i];
  }
  return [0, 0];
};

/** Outline of the whole shape, drawn from the bottom-left corner. */
const Outline: React.FC<{ g: G; order: number[]; p: number; color?: string; width?: number; dot?: boolean; op?: number }> = ({ g, order, p, color = GRN, width = 13, dot, op = 1 }) => {
  if (p <= 0) return null;
  const pts = [...skyPts(order), [0, 0] as [number, number]];
  const [dx, dy] = along(g, pts, Math.min(1, p));
  return (
    <Stage>
      <g opacity={op}>
        <path d={pathD(g, pts)} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, p)} />
        {dot && <circle cx={dx} cy={dy} r={18} fill={AMB} stroke="#fff" strokeWidth={5} />}
      </g>
    </Stage>
  );
};

/** Hidden join pieces: red segments from the baseline up the shorter side, with its length under the baseline. */
const Joins: React.FC<{ g: G; order: number[]; times: number[]; labels?: boolean; color?: string; op?: number; end?: number }> = ({ g, order, times, labels = true, color = RED, op = 1, end = INF }) => {
  const f = useCurrentFrame();
  const st = starts(order);
  return (
    <Stage>
      <g opacity={op * (1 - ease(f, end - 8, 8))}>
        {order.slice(1).map((s, i) => {
          const h = Math.min(order[i], s);
          const t = times[i];
          if (f < t) return null;
          const p = ease(f, t, 12);
          const x = sx(g, st[i + 1]);
          return (
            <g key={i}>
              <line x1={x} y1={g.base} x2={x} y2={g.base - h * g.u * p} stroke={color} strokeWidth={14} strokeLinecap="round" />
              {labels && (
                <text x={x} y={g.base + 48} textAnchor="middle" fontSize={50} fontWeight={900} fill={color} opacity={p} transform={`translate(0 ${(1 - p) * -10})`}>
                  {h}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

const Seg: React.FC<{ g: G; a: [number, number]; b: [number, number]; start: number; color: string; width?: number; dash?: string; end?: number }> = ({ g, a, b, start, color, width = 14, dash, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <Stage>
      <line x1={sx(g, a[0])} y1={sy(g, a[1])} x2={sx(g, a[0] + (b[0] - a[0]) * p)} y2={sy(g, a[1] + (b[1] - a[1]) * p)} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 8, 8)} />
    </Stage>
  );
};

// ---------- text blocks ----------
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; color?: string; strike?: number; gap?: number; center?: boolean }> = ({ x, y, parts, end = INF, size = 56, color = C.ink, strike, gap = 18, center }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ position: 'relative', display: 'flex', gap, alignItems: 'center' }}>
        {parts.map(([tex, st], i) => (
          <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
            <Tex tex={tex} size={size} color={color} />
          </div>
        ))}
        {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -8, top: '52%', height: 9, borderRadius: 5, background: RED, width: `calc(${ease(f, strike, 12) * 100}% + 16px)` }} />}
      </div>
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '18px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number }> = ({ x, y, start, end = INF, color = C.green, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Arrow: React.FC<{ x: number; y: number; start: number; end?: number; dir?: 'down' | 'swap'; color?: string }> = ({ x, y, start, end = INF, dir = 'down', color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: p * (1 - ease(f, end - 7, 7)) }} width={90} height={80} viewBox="0 0 90 80">
      {dir === 'down' ? (
        <path d="M45 6 L45 64 M20 40 L45 68 L70 40" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M8 26 L80 26 M60 8 L82 26 L60 44 M82 54 L10 54 M30 36 L8 54 L30 72" stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start?: number; lit?: number[]; end?: number; win?: number }> = ({ x, y, start = 0, lit = [], end = INF, win }) => {
  const f = useCurrentFrame();
  const L = [...lit, end];
  const items = ['54', '60', '64', '66', '84'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 10) }}>
      {items.map((c, i) => {
        const on = lit.length > i && f >= L[i] && f < L[i + 1];
        const w = win !== undefined && f >= win && i === 3;
        return (
          <div key={i} style={{ background: w ? 'rgba(33,196,93,0.2)' : C.card, border: `4px solid ${w ? C.green : on ? GRN : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + (on ? 0.08 : 0) + (w ? 0.1 : 0)})` }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const R1 = 175, R2 = 265, R3 = 355;

// ---------- the question figure, shared by the scenes before the pause ----------
const QFig: React.FC<{ pulse?: Rec; hi?: Record<number, string> }> = ({ pulse, hi }) => <Fig g={G6} sides={Q} xs={layoutXs(Q)} pulse={pulse} hi={hi} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <QFig />
    <Label x={960} y={185} start={4} size={78} weight={900} w={1700}>Which order gives the longest outline?</Label>
    <Chip x={960} y={305} center start={wf(scene, 0, 'guess')} color={AMB} size={58}>Guess!</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const num = ['one', 'two', 'three', 'four', 'five', 'and six'];
  const pulse: Rec = {};
  [1, 2, 3, 4, 5, 6].forEach((s, i) => (pulse[s] = wf(scene, 0, num[i], 0)));
  const tBase = wf(scene, 1, 'bottoms', 0);
  const tJoin = wf(scene, 1, 'touches', 0);
  const st = starts(Q);
  return (
    <>
      <QFig pulse={pulse} />
      <Card x={90} y={165} w={1740} start={2} size={40}>
        Squares with sides 1, 2, 3, 4, 5 and 6 are placed in a row, in some order, with their bottoms on one line and each touching the next. What is the largest possible perimeter of the whole shape?
      </Card>
      <ChoiceRow x={90} y={380} start={4} lit={[2, 3, 4, 5, 6].length ? ['choice a', 'b:', 'c:', 'd:', 'e:'].map((p) => wf(scene, 2, p, 0)) : []} />
      <Seg g={G6} a={[0, -0.12]} b={[21, -0.12]} start={tBase} end={tBase + 50} color={GRN} width={12} />
      {Q.slice(1).map((s, i) => (
        <Seg key={i} g={G6} a={[st[i + 1], 0]} b={[st[i + 1], Math.min(Q[i], s)]} start={tJoin + i * 6} end={tJoin + 56} color={VIO} width={12} />
      ))}
      {f < 0 && null}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 1, 0) + wf(scene, 1, 'the perimeter', 0) - at(scene, 1, 0);
  const t1 = wf(scene, 1, 'we want it', 0);
  const p = interpolate(f, [t0, t1 + 20], [0, 1], clamp);
  const tc = wf(scene, 1, 'we choose', 0);
  return (
    <>
      <QFig />
      <Outline g={G6} order={Q} p={p} dot={f >= t0 && p < 1} op={f > t1 + 80 ? 1 - ease(f, t1 + 80, 20) : 1} />
      <Chip x={90} y={205} start={tc} color={VIO} soft size={50}>
        we pick the order
      </Chip>
      <Arrow x={560} y={192} start={tc + 8} dir="swap" color={VIO} />
      <Chip x={90} y={305} start={wf(scene, 1, 'we want it', 0)} color={GRN} size={50}>
        goal: longest outline
      </Chip>
    </>
  );
};

// ---------- pause scenes ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QFig />
    <Label x={90} y={190} start={2} size={64} weight={900} center={false}>Largest possible perimeter?</Label>
    <ChoiceRow x={90} y={300} start={2} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: what the joins hide ----------
const SolHide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tApart = wf(scene, 0, 'pull', 0);
  const tBack = at(scene, 4, 0);
  const tIn = at(scene, 2, 0);
  const tOut = at(scene, 4, 0);
  const keys: Key[] = [
    { at: 0, order: Q },
    { at: tApart, order: Q, gap: 0.4 },
    { at: tBack, order: Q, gap: 0 },
  ];
  const { xs, lift } = seqPos(f, keys, 30);
  const mainOp = f < tIn ? 1 : f < tOut ? 1 - ease(f, tIn, 8) : ease(f, tOut, 8);
  const glow = f >= wf(scene, 1, 'each square', 0) && f < tIn;
  const hi: Record<number, string> = glow ? Object.fromEntries(Q.map((s) => [s, GRN])) : {};
  // inset: the 5 and the 2 pushed together
  const GI: G = { ox: 300, base: 780, u: 60 };
  const tPush = wf(scene, 2, 'push', 0);
  const tTouch = wf(scene, 2, 'side against', 0);
  const k = interpolate(f, [tPush, tTouch + 10], [0, 1], clamp);
  const ek = k * k * (3 - 2 * k);
  const insetOp = f < tIn ? 0 : f < tOut ? ease(f, tIn, 8) : 1 - ease(f, tOut, 8);
  const tRed = wf(scene, 3, 'that touching', 0);
  const pr = ease(f, tRed, 14);
  const jx = sx(GI, 5);
  const tJoins = wf(scene, 4, 'six squares', 0);
  const jt = Array.from({ length: 5 }, (_, i) => tJoins + i * 16);
  const st = starts(Q);
  const gPx = (i: number) => sx(G6, st[i]);
  return (
    <>
      <Fig g={G6} sides={Q} xs={xs} lift={lift} op={mainOp} hi={hi} />
      <Fig g={GI} sides={[5, 2]} xs={{ 5: 0, 2: 6.4 - 1.4 * ek }} op={insetOp} />
      {insetOp > 0 && f >= tRed && (
        <Stage>
          <g opacity={insetOp}>
            <line x1={jx - 5} y1={GI.base} x2={jx - 5} y2={GI.base - 2 * GI.u * pr} stroke={RED} strokeWidth={14} strokeLinecap="round" />
            <line x1={jx + 5} y1={GI.base} x2={jx + 5} y2={GI.base - 2 * GI.u * pr} stroke={RED} strokeWidth={14} strokeLinecap="round" />
            <text x={jx} y={GI.base + 56} textAnchor="middle" fontSize={56} fontWeight={900} fill={RED} opacity={pr}>
              2
            </text>
          </g>
        </Stage>
      )}
      {/* rows */}
      <Eq x={90} y={R1} end={tIn} parts={[[T`1 + 2 + 3 + 4 + 5 + 6`, wf(scene, 0, 'one plus', 0)], [T`= 21`, wf(scene, 0, 'is twenty-one', 0)]]} />
      <Eq x={90} y={R2} end={tIn} parts={[[T`4 \times 21`, wf(scene, 1, 'four times', 0)], [T`= 84`, wf(scene, 1, 'eighty-four', 0)]]} />
      <Eq x={90} y={R1} end={at(scene, 4, 0)} parts={[[T`2 + 2 = 4`, wf(scene, 3, 'two plus two', 0)]]} />
      {/* joins numbered 1-5 */}
      {f >= tJoins && (
        <Stage>
          <g opacity={ease(f, tJoins, 6)}>
            {jt.map((t, i) =>
              f >= t ? (
                <g key={i} transform={`translate(${gPx(i + 1)} ${G6.base + 38}) scale(${pop(f, t)})`}>
                  <circle r={22} fill={VIO} />
                  <text y={13} textAnchor="middle" fontSize={36} fontWeight={900} fill="#fff">
                    {i + 1}
                  </text>
                </g>
              ) : null,
            )}
          </g>
        </Stage>
      )}
      <Card x={90} y={R1 - 8} w={1700} start={wf(scene, 4, 'every join', 0)} end={wf(scene, 5, 'so the perimeter', -4)} size={52} border={RED}>
        each join costs 2 × the shorter side
      </Card>
      <Chip x={1500} y={R2 + 34} start={wf(scene, 4, 'make five', 0)} end={wf(scene, 5, 'so the perimeter', -4)} color={VIO} size={52}>
        5 joins
      </Chip>
      <Eq x={90} y={R1} parts={[[T`\text{perimeter} = 84 - 2 \times (\text{5 shorter sides})`, wf(scene, 5, 'so the perimeter', 0)]]} size={54} />
      <Chip x={90} y={R2 + 10} start={wf(scene, 5, 'we want them', 0)} color={GRN} soft size={50}>
        want them small
      </Chip>
      <Arrow x={590} y={R2 + 4} start={wf(scene, 5, 'we want them', 0) + 6} />
    </>
  );
};

// ---------- solution 1: the best order ----------
const SolBest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSlide = wf(scene, 3, 'try six', 0);
  const { xs, lift } = seqPos(f, [{ at: 0, order: Q }, { at: tSlide, order: BEST }], 54);
  const settled = f >= tSlide + 54;
  const tN = wf(scene, 0, 'at most two', 0);
  const hi: Record<number, string> = {};
  if (f < at(scene, 1, 0)) {
    hi[6] = GRN;
    if (f >= tN) {
      hi[5] = VIO;
      hi[4] = VIO;
    }
  } else if (f < tSlide) hi[1] = GRN;
  const stQ = starts(Q);
  const tPieces = wf(scene, 1, 'twice at most', 0);
  const tJ0 = wf(scene, 3, 'are one', 0);
  const tJ1 = wf(scene, 3, 'yes', 0);
  const jt = Array.from({ length: 5 }, (_, i) => Math.max(tSlide + 56, tJ0 + ((tJ1 - tJ0) * i) / 5.3));
  const tAns = wf(scene, 6, 'sixty', 0);
  const op = ease(f, tAns - 4, 60);
  return (
    <>
      <Fig g={G6} sides={Q} xs={xs} lift={lift} hi={hi} />
      {/* the 1 between 3 and 5: two red pieces of length 1 */}
      {[1, 2].map((i) => (
        <Seg key={i} g={G6} a={[stQ[i], 0]} b={[stQ[i], 1]} start={tPieces + (i - 1) * 10} end={tSlide} color={RED} />
      ))}
      <Joins g={G6} order={BEST} times={jt} />
      <Outline g={G6} order={BEST} p={interpolate(f, [tAns - 4, tAns + 64], [0, 1], clamp)} width={13} />
      <Chip x={90} y={R1} start={wf(scene, 0, 'the six is never', 0)} end={at(scene, 1, 0)} color={GRN} soft size={52}>
        the 6 is never the shorter side
      </Chip>
      <Chip x={90} y={R1} start={wf(scene, 1, 'so the one', 0)} end={at(scene, 2, 0)} color={RED} soft size={52}>
        the 1 is shorter twice at most
      </Chip>
      <Chip x={90} y={R2 + 10} start={wf(scene, 1, 'same for', 0)} end={at(scene, 2, 0)} color={VIO} soft size={52}>
        same for 2, 3, …
      </Chip>
      <Eq x={90} y={R1} end={at(scene, 4, 0)} parts={[[T`1 + 1 + 2 + 2 + 3`, wf(scene, 2, 'one, one', 0)], [T`= 9`, wf(scene, 2, 'they add', 0)]]} />
      <Chip x={90} y={R2 + 10} start={wf(scene, 2, 'the smallest', 0)} end={at(scene, 3, 0)} color={AMB} size={50}>
        smallest possible
      </Chip>
      <CheckMark x={1500} y={R1 - 4} start={wf(scene, 3, 'yes', 0)} end={at(scene, 4, 0)} />
      <Eq x={90} y={R1} parts={[[T`84 - 2 \times 9`, wf(scene, 4, 'eighty-four minus', 0)], [T`= 84 - 18`, wf(scene, 4, 'is eighty-four', 0)]]} />
      <Eq x={90} y={R2} parts={[[T`= 66`, wf(scene, 6, 'sixty', 0)]]} color={C.green} size={66} />
      <ChoiceRow x={90} y={380} start={at(scene, 5, 0)} win={wf(scene, 6, "that's d", 0)} />
      <Confetti x={1560} y={600} start={tAns + 10} seed={11} />
      <Badge x={1560} y={600} value="66" start={tAns} />
      <Chime start={lineEnd(scene, 6)} />
      {settled && f < 0 && op < 0 && null}
    </>
  );
};

// ---------- solution 2: walk the skyline ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = BEST;
  const P = skyPts(o);
  const st = starts(o);
  const g = GW;
  const heights = [0, ...o, 0];
  const tB = wf(scene, 1, 'the bottom', 0);
  const tTops = wf(scene, 1, 'the six tops', 0);
  const tops = o.map((_, i) => tTops + 4 + i * 9);
  const wallT = [wf(scene, 2, 'six up', 0), wf(scene, 2, 'five down', 0), wf(scene, 2, 'four up', 0), wf(scene, 2, 'three down', 0), wf(scene, 3, 'two up', 0), wf(scene, 3, 'one down', 0), wf(scene, 3, 'three down', 0)];
  const tEnd = lineEnd(scene, 3) - 20;
  const uu = interpolate(f, [...wallT, tEnd], [0, 2, 4, 6, 8, 10, 12, 13], clamp);
  const i0 = Math.min(12, Math.floor(uu));
  const dotX = sx(g, P[i0][0] + (P[i0 + 1][0] - P[i0][0]) * (uu - i0));
  const dotY = sy(g, P[i0][1] + (P[i0 + 1][1] - P[i0][1]) * (uu - i0));
  const tWalls = at(scene, 9, 0);
  // heights strip (L5)
  const sxs = (i: number) => 250 + i * 200;
  const tStrip = wf(scene, 5, 'seven walls', 0);
  const tBr = wf(scene, 5, 'every height', 0);
  const tAbs = wf(scene, 6, 'taller', 0);
  const stripEnd = at(scene, 8, 0);
  const near = f >= wallT[0];
  return (
    <>
      <Fig g={g} sides={o} xs={layoutXs(o)} op={1} lab={52} />
      {/* L1: bottom, tops */}
      <Seg g={g} a={[0, 0]} b={[21, 0]} start={tB} end={at(scene, 4, 0)} color={GRN} />
      {o.map((a, i) => (
        <Seg key={i} g={g} a={[st[i], a]} b={[st[i] + a, a]} start={tops[i]} end={at(scene, 4, 0)} color={BLU} />
      ))}
      {/* walls in violet as the walker passes */}
      {Array.from({ length: 7 }, (_, i) => (
        <Seg key={i} g={g} a={P[2 * i]} b={P[2 * i + 1]} start={wallT[i]} end={tWalls} color={VIO} />
      ))}
      {/* walker dot */}
      <Stage>
        <circle cx={f >= wallT[0] - 30 ? dotX : sx(g, 0)} cy={f >= wallT[0] - 30 ? dotY : sy(g, 0)} r={18} fill={AMB} stroke="#fff" strokeWidth={5} opacity={f < at(scene, 4, 0) + 20 ? 1 : 1 - ease(f, at(scene, 4, 0) + 20, 10)} />
      </Stage>
      <Label x={sx(g, 21) + 30} y={g.base - 62} start={tB + 14} end={at(scene, 2, 0)} size={56} weight={900} color={GRN} center={false}>
        21
      </Label>
      <Eq x={90} y={R2} end={at(scene, 2, 0)} parts={[[T`6 + 1 + 5 + 2 + 4 + 3 = 21`, tTops + 40]]} size={56} color={BLU} />
      {/* wall labels */}
      <Eq x={90} y={R1} end={at(scene, 4, 0)} parts={[[T`6\uparrow`, wallT[0]], [T`5\downarrow`, wallT[1]], [T`4\uparrow`, wallT[2]], [T`3\downarrow`, wallT[3]]]} color={VIO} gap={34} />
      <Eq x={90} y={R2} end={at(scene, 4, 0)} parts={[[T`2\uparrow`, wallT[4]], [T`1\downarrow`, wallT[5]], [T`3\downarrow`, wallT[6]]]} color={VIO} gap={34} />
      <Eq x={90} y={R3} end={at(scene, 4, 0)} parts={[[T`6 + 5 + 4 + 3 + 2 + 1 + 3 = 24`, wf(scene, 3, 'the walls add', 0)]]} color={VIO} />
      <Eq x={90} y={R1} end={at(scene, 5, 0)} parts={[[T`21 + 21 + 24`, wf(scene, 4, 'twenty-one plus', 0)], [T`= 66`, wf(scene, 4, 'sixty-six', 0)]]} />
      <CheckMark x={1000} y={R1 - 2} start={wf(scene, 4, 'sixty-six', 0) + 6} end={at(scene, 5, 0)} />
      <Chip x={1200} y={R2 + 20} start={wf(scene, 4, 'could', 0)} end={at(scene, 5, 0)} color={AMB} size={52}>
        taller walls?
      </Chip>
      {/* L5: heights along the walk, one bracket per wall */}
      {f >= tStrip && f < stripEnd && (
        <>
          <div style={{ opacity: ease(f, tStrip, 10) * (1 - ease(f, stripEnd - 8, 8)) }}>
            {heights.map((h, i) => (
              <div key={i} style={{ position: 'absolute', left: sxs(i) - 40, top: 160, width: 80, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.ink }}>
                {h}
              </div>
            ))}
          </div>
          <Stage>
            <g opacity={ease(f, tBr, 10) * (1 - ease(f, stripEnd - 8, 8))}>
              {Array.from({ length: 7 }, (_, i) => {
                const d = i % 2 ? 58 : 24;
                return <path key={i} d={`M${sxs(i)} 240 L${sxs(i)} ${240 + d} L${sxs(i + 1)} ${240 + d} L${sxs(i + 1)} 240`} fill="none" stroke={i % 2 ? BLU : VIO} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />;
              })}
            </g>
          </Stage>
          <Label x={1240} y={92} start={wf(scene, 5, 'a taller', 0)} end={stripEnd} size={46} color={VIO} center w={1000}>
            wall = taller end − shorter end
          </Label>
        </>
      )}
      <Eq x={90} y={R3 - 20} end={at(scene, 9, 0)} parts={[[T`\text{taller ends} \le 6 + 6 + 5 + 5 + 4 + 4 + 3 = 33`, wf(scene, 6, 'at most', 0)]]} color={C.green} size={50} />
      <Eq x={90} y={R3 + 50} end={at(scene, 9, 0)} parts={[[T`\text{shorter ends} \ge 0 + 0 + 1 + 1 + 2 + 2 + 3 = 9`, wf(scene, 7, 'at least', 0)]]} color={RED} size={50} />
      <Eq x={90} y={R1} end={at(scene, 9, 0)} parts={[[T`\text{walls} \le 33 - 9 = 24`, wf(scene, 8, 'at most', 0)]]} size={56} />
      <CheckMark x={1140} y={R1 - 2} start={wf(scene, 8, 'our row', 0)} end={at(scene, 9, 0)} />
      <Label x={1230} y={R1 + 4} start={wf(scene, 8, 'our row', 0)} end={at(scene, 9, 0)} size={46} color={C.green} center={false}>
        our row: 24
      </Label>
      <Card x={90} y={R1} w={1600} start={wf(scene, 9, 'pick', 0)} size={52} border={GRN}>
        Row of steps? bottom + tops + walls
      </Card>
      {near && f < 0 && tAbs < 0 && null}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tE = at(scene, 1, 0), tA = at(scene, 1, 0), tC = at(scene, 4, 0), tB = at(scene, 7, 0);
  const keys: Key[] = [
    { at: 0, order: Q, gap: 0.4 },
    { at: wf(scene, 1, 'line them up', 0), order: SMALL },
    { at: wf(scene, 4, 'with the two', 0), order: TRAPC },
    { at: wf(scene, 7, 'choice b', 0), order: BEST },
  ];
  const { xs, lift } = seqPos(f, keys, 50);
  const sides = [1, 2, 3, 4, 5, 6];
  const hi: Record<number, string> = {};
  if (f >= wf(scene, 5, 'an end square', 0) && f < tB) hi[2] = AMB;
  const tJA = wf(scene, 2, 'the shorter sides', 0);
  const tJC = wf(scene, 5, 'the shorter sides', 0);
  const tAnsB = wf(scene, 8, 'the walls drop', 0);
  return (
    <>
      <Fig g={G6} sides={sides} xs={xs} lift={lift} hi={hi} />
      {/* E */}
      <Chip x={90} y={R1 - 6} start={2} end={tA} color={RED} size={50}>
        Choice E
      </Chip>
      <Eq x={90} y={R2 + 4} end={tA} parts={[[T`4 \times 21`, 6], [T`= 84`, wf(scene, 0, 'adds every', 0)]]} color={RED} strike={wf(scene, 0, 'it forgets', 0)} />
      <Label x={800} y={R2 + 8} start={wf(scene, 0, 'what the joins', 0)} end={tA} size={50} center={false} color={RED}>
        joins hide sides
      </Label>
      {/* A */}
      <Chip x={90} y={R1 - 6} start={tA + 2} end={tC} color={RED} size={50}>
        Choice A
      </Chip>
      <Joins g={G6} order={SMALL} times={[0, 1, 2, 3, 4].map((i) => tJA + 6 + i * 14)} end={tC} />
      <Eq x={90} y={R2 + 4} end={tC} parts={[[T`1 + 2 + 3 + 4 + 5 = 15`, wf(scene, 2, 'fifteen', 0) - 24]]} color={RED} />
      <Eq x={90} y={R3 + 4} end={tC} parts={[[T`84 - 2 \times 15 = 54`, wf(scene, 2, 'eighty-four minus', 0)]]} color={RED} strike={wf(scene, 2, 'is fifty-four', 0)} />
      <Card x={800} y={R2 - 6} w={1060} start={wf(scene, 3, 'each small', 0)} end={tC} size={40} border={RED}>
        each small square: one bigger neighbor, so bigger sides hide
      </Card>
      {/* C */}
      <Chip x={90} y={R1 - 6} start={tC + 2} end={tB} color={RED} size={50}>
        Choice C
      </Chip>
      <Label x={1262} y={sy(G6, 2) - 40} start={wf(scene, 5, 'an end square', 0)} end={tB} size={44} color={AMB} center w={220}>
        end: 1 neighbor
      </Label>
      <Joins g={G6} order={TRAPC} times={[0, 1, 2, 3, 4].map((i) => tJC + 4 + i * 14)} end={tB} />
      <Eq x={90} y={R2 + 4} end={tB} parts={[[T`1 + 1 + 3 + 3 + 2 = 10`, wf(scene, 6, "that's ten", 0)]]} color={RED} />
      <Eq x={90} y={R3 + 4} end={tB} parts={[[T`84 - 2 \times 10 = 64`, wf(scene, 6, 'eighty-four minus', 0)]]} color={RED} strike={wf(scene, 6, 'is sixty-four', 0)} />
      {/* B */}
      <Chip x={90} y={R1 - 6} start={tB + 2} color={RED} size={50}>
        Choice B
      </Chip>
      <Seg g={G6} a={[0, 0]} b={[0, 6]} start={wf(scene, 7, 'skip', 0)} color="#b9bfcc" dash="14 12" width={12} />
      <Label x={sx(G6, 0) + 20} y={sy(G6, 6) + 14} start={wf(scene, 7, 'skip', 0) + 6} size={46} color={C.muted} center={false}>
        skipped
      </Label>
      <Eq x={90} y={R2 + 4} parts={[[T`24 - 6 = 18`, tAnsB + 2]]} color={RED} />
      <Eq x={700} y={R2 + 4} parts={[[T`21 + 21 = 42`, wf(scene, 8, 'bottom and tops', 0)]]} color={RED} />
      <Eq x={90} y={R3 + 4} parts={[[T`42 + 18 = 60`, wf(scene, 8, 'plus eighteen', 0)]]} color={RED} strike={wf(scene, 8, 'sixty', 0) + 10} />
      {f < 0 && tE < 0 && null}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G7} sides={VQ} xs={layoutXs(VQ)} />
    <Card x={90} y={R1 - 10} w={1740} start={wf(scene, 0, 'your turn', 0) - 2} size={44}>
      Squares with sides 1 to 7 in a row, bottoms on one line, each touching the next. Largest possible perimeter?
    </Card>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G7} sides={VQ} xs={layoutXs(VQ)} />
    <Label x={90} y={190} start={2} size={64} weight={900} center={false}>Largest possible perimeter?</Label>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSlide = wf(scene, 2, 'the order', 0);
  const { xs, lift } = seqPos(f, [{ at: 0, order: VQ }, { at: tSlide, order: VBEST }], 54);
  const jt = Array.from({ length: 6 }, (_, i) => Math.max(tSlide + 56, wf(scene, 2, 'gets exactly', 0) - 20) + i * 10);
  const tAns = wf(scene, 5, 'eighty-eight', 0);
  return (
    <>
      <Fig g={G7} sides={[1, 2, 3, 4, 5, 6, 7]} xs={xs} lift={lift} />
      <Joins g={G7} order={VBEST} times={jt} />
      <Outline g={G7} order={VBEST} p={interpolate(f, [tAns - 2, tAns + 64], [0, 1], clamp)} width={12} />
      <Eq x={90} y={R1} end={at(scene, 1, 0)} parts={[[T`1 + 2 + \dots + 7`, wf(scene, 0, 'the sides', 0)], [T`= 28`, wf(scene, 0, 'twenty-eight', 0)]]} />
      <Eq x={90} y={R2} end={at(scene, 1, 0)} parts={[[T`4 \times 28`, wf(scene, 0, 'four times', 0)], [T`= 112`, wf(scene, 0, 'one hundred', 0)]]} />
      <Chip x={90} y={R1 - 4} start={wf(scene, 1, 'six joins', 0)} end={at(scene, 3, 0)} color={VIO} size={50}>
        7 squares → 6 joins
      </Chip>
      <Chip x={90} y={R2 + 4} start={wf(scene, 1, 'seven is never', 0)} end={at(scene, 3, 0)} color={GRN} soft size={46}>
        7 is never shorter
      </Chip>
      <Chip x={800} y={R2 + 4} start={wf(scene, 1, 'each side', 0)} end={at(scene, 3, 0)} color={AMB} soft size={46}>
        each side shorter 2 times at most
      </Chip>
      <Eq x={90} y={R3 + 18} end={at(scene, 3, 0)} parts={[[T`1 + 1 + 2 + 2 + 3 + 3`, wf(scene, 1, 'one, one', 0)], [T`= 12`, wf(scene, 2, "that's twelve", 0)]]} />
      <Eq x={90} y={R1} parts={[[T`112 - 2 \times 12`, wf(scene, 3, 'one hundred twelve minus', 0)], [T`= 112 - 24`, wf(scene, 3, 'is one hundred', 0)]]} />
      <Eq x={90} y={R2} parts={[[T`= 88`, tAns]]} color={C.green} size={66} />
      <Confetti x={1560} y={560} start={tAns + 10} seed={19} />
      <Badge x={1560} y={560} value="88" start={tAns} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={190} w={1600} start={wf(scene, 0, 'every join', 0)} end={at(scene, 2, 0)} size={58} border={RED}>
      each join hides 2 × its shorter side
    </Card>
    <Card x={160} y={400} w={1600} start={wf(scene, 1, 'tuck', 0)} end={at(scene, 2, 0)} size={54} border={GRN}>
      small squares go between bigger ones
    </Card>
    <Fig g={{ ox: 700, base: 780, u: 24 }} sides={BEST} xs={layoutXs(BEST)} hideLab op={Math.min(ease(useCurrentFrame(), wf(scene, 1, 'tuck', 0), 10), 1 - ease(useCurrentFrame(), at(scene, 2, 0) - 8, 8))} />
    <SignOff start={at(scene, 2, 0.1)} text="Build the longest skyline!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-hide': SolHide,
  'sol1-best': SolBest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the question order 3, 1, 5, 6, 4, 2 true to scale with a swap arrow. No answer, no choices.
export const Thumb: React.FC = () => {
  const u = 31, ox = 24, base = 330;
  const st = starts(Q);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which Order', 'Wins?']}>
      <svg width={690} height={440} viewBox="0 0 690 440" style={{ overflow: 'visible' }}>
        {Q.map((s, i) => {
          const x = ox + st[i] * u, w = s * u, top = base - w;
          return (
            <g key={s}>
              <rect x={x} y={top} width={w} height={w} fill={FILL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <text x={x + w / 2} y={s === 1 ? top - 10 : top + w / 2 + 16} textAnchor="middle" fontSize={s === 1 ? 44 : 52} fontWeight={900} fill={INK}>
                {s}
              </text>
            </g>
          );
        })}
        <path d={`M${ox + 45} ${base - 3 * u - 16} C ${ox + 45} 90, ${ox + 4 * u + 75} 60, ${ox + 4 * u + 75} ${base - 5 * u - 16}`} fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" />
        <path d={`M${ox + 20} ${base - 3 * u - 38} L${ox + 45} ${base - 3 * u - 12} L${ox + 72} ${base - 3 * u - 40}`} fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${ox + 4 * u + 50} ${base - 5 * u - 38} L${ox + 4 * u + 75} ${base - 5 * u - 12} L${ox + 4 * u + 102} ${base - 5 * u - 40}`} fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <text x={ox + 2.4 * u + 60} y={110} textAnchor="middle" fontSize={96} fontWeight={900} fill={AMB}>
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
