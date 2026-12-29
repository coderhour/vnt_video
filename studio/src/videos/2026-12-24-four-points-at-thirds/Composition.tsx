import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-points-at-thirds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GREY = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the figure ----------
type M = (u: number, v: number) => Pt; // u along AB, v along AD, both 0..1, to pixels
const mk = (ox: number, bot: number, base: number, h: number, shift: number): M => (u, v) => [ox + u * base + v * shift, bot - v * h];
const MA = mk(170, 745, 640, 490, 205); // main figure, panel on the right
const MV = mk(180, 745, 690, 490, 130); // the variant's parallelogram
const OFF = 1 / 5; // drawn point position before the pause (off-scale; see verify.py)
const OFFV = 2 / 5;
const PA = 1100;

const UV = (k: string, r: number): Pt => (({ A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1], E: [r, 0], F: [1, r], G: [1 - r, 1], H: [0, 1 - r] }) as Record<string, Pt>)[k];
const P = (m: M, k: string, r: number) => m(...UV(k, r));
const LO: Record<string, Pt> = { A: [-36, 38], B: [38, 38], C: [40, -30], D: [-38, -30], E: [0, 50], F: [50, 10], G: [0, -44], H: [-50, -6] };
const SHORT = ['AE', 'BF', 'CG', 'DH'];
const LONG = ['EB', 'FC', 'GD', 'HA'];
const pts2s = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');
const pulse = (f: number, s: number, d = 40) => (f <= s || f >= s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));
const cl = (v: number) => Math.max(0, Math.min(1, v));

/** Areas in piece units of an n by n grid: the corner boxes, the corner triangles and the shaded half of each box (order A, B, C, D). */
const boxes = (n: number): [number, number, number, number][] => [[0, 0, 1, n - 1], [1, 0, n, 1], [n - 1, 1, n, n], [0, n - 1, n - 1, n]];
const outer = (n: number): Pt[][] => [[[0, 0], [1, 0], [0, n - 1]], [[n, 0], [n, 1], [1, 0]], [[n, n], [n - 1, n], [n, 1]], [[0, n], [0, n - 1], [n - 1, n]]];
const inner = (n: number): Pt[][] => [[[1, 0], [1, n - 1], [0, n - 1]], [[1, 0], [n, 1], [1, 1]], [[n, 1], [n - 1, n], [n - 1, 1]], [[n - 1, n], [0, n - 1], [n - 1, n - 1]]];
const cen = (p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];

const Area: React.FC<{ m: M; n: number; p: Pt[]; color: string; o?: number; stroke?: number; dash?: boolean }> = ({ m, n, p, color, o = 0, stroke = 0, dash }) =>
  o <= 0 && stroke <= 0 ? null : (
    <polygon points={pts2s(p.map(([u, v]) => m(u / n, v / n)))} fill={color} fillOpacity={o} stroke={color} strokeWidth={9} strokeOpacity={stroke} strokeLinejoin="round" strokeDasharray={dash ? '18 13' : undefined} />
  );
const rect = ([a, b, c, d]: [number, number, number, number]): Pt[] => [[a, b], [c, b], [c, d], [a, d]];

const Num: React.FC<{ p: Pt; t: string; o?: number; size?: number; color?: string }> = ({ p, t, o = 1, size = 56, color = INK }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} opacity={o} paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">{t}</text>
  );

/** Part of a side, e.g. "AE", with an optional label outside the shape. */
const Side: React.FC<{ m: M; s: string; r: number; color: string; o: number; t?: string; to?: number; off?: Pt }> = ({ m, s, r, color, o, t, to = 1, off }) => {
  if (o <= 0) return null;
  const a = P(m, s[0], r), b = P(m, s[1], r);
  const d = off ?? ({ A: [0, 50], E: [0, 50], B: [50, 10], F: [50, 10], C: [0, -44], G: [0, -44], D: [-50, -6], H: [-50, -6] } as Record<string, Pt>)[s[0]];
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={17} strokeLinecap="round" />
      {t && <Num p={[(a[0] + b[0]) / 2 + d[0], (a[1] + b[1]) / 2 + d[1]]} t={t} color={color} o={to} />}
    </g>
  );
};

type FigProps = { m?: M; r: number; n?: number; grid?: number; ticks?: number; shade?: number; segs?: number; corners?: number; dots?: (i: number) => number; lab?: (i: number) => number; under?: React.ReactNode; children?: React.ReactNode };
/** The parallelogram, the four points a fraction r along the sides, the joined shape and the n by n grid. Draw inside <Stage>. */
const Fig: React.FC<FigProps> = ({ m = MA, r, n = 3, grid = 0, ticks = 0, shade = 1, segs = 1, corners = 1, dots = () => 1, lab = () => 1, under, children }) => {
  const out = 'ABCD'.split('').map((k) => P(m, k, r));
  const efgh = 'EFGH'.split('').map((k) => P(m, k, r));
  const line = (a: Pt, b: Pt, k: string) => grid > 0 && <line key={k} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * grid} y2={a[1] + (b[1] - a[1]) * grid} stroke={GREY} strokeWidth={5} />;
  return (
    <g>
      <polygon points={pts2s(out)} fill="#fff" />
      <polygon points={pts2s(efgh)} fill={GRN} fillOpacity={0.32 * shade} />
      {under}
      {range(n - 1).map((i) => (i + 1) / n).flatMap((t) => [line(m(t, 0), m(t, 1), `u${t}`), line(m(0, t), m(1, t), `v${t}`)])}
      <polygon points={pts2s(out)} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {ticks > 0 && range(n - 1).map((i) => (i + 1) / n).flatMap((t) => ([[t, 0, 0, 1], [t, 1, 0, 1], [0, t, 1, 0], [1, t, 1, 0]] as const).map(([u, v, du, dv]) => {
        const c = m(u, v), e = m(u + du, v + dv), l = Math.hypot(e[0] - c[0], e[1] - c[1]), k = (22 * ticks) / l;
        const x = (e[0] - c[0]) * k, y = (e[1] - c[1]) * k;
        return <line key={`${u}-${v}`} x1={c[0] - x} y1={c[1] - y} x2={c[0] + x} y2={c[1] + y} stroke={VIO} strokeWidth={9} strokeLinecap="round" />;
      }))}
      {efgh.map((a, i) => {
        const b = efgh[(i + 1) % 4], p = cl(segs * 4 - i);
        return p > 0 && <line key={i} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={GRN} strokeWidth={8} strokeLinecap="round" />;
      })}
      {children}
      {efgh.map((a, i) => <circle key={i} cx={a[0]} cy={a[1]} r={14 * dots(i)} fill={INK} />)}
      {out.map((a, i) => <Num key={i} p={[a[0] + LO['ABCD'[i]][0], a[1] + LO['ABCD'[i]][1]]} t={'ABCD'[i]} o={corners} size={52} />)}
      {efgh.map((a, i) => <Num key={i} p={[a[0] + LO['EFGH'[i]][0], a[1] + LO['EFGH'[i]][1]]} t={'EFGH'[i]} o={corners * lab(i)} size={52} color={GRN} />)}
    </g>
  );
};

const Note: React.FC<{ x?: number; y?: number; o?: number }> = ({ x = 60, y = 128, o = 1 }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap', opacity: o }}>not to scale</div>;

// ---------- cards ----------
const VALUES = ['15', '20', '25', '30', '35'];
/** Choice values only: the letters A to E would clash with the points. */
const Chips: React.FC<{ y: number; pulses?: number[]; right?: number; start?: number }> = ({ y, pulses, right = INF, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PA, top: y, width: 780, display: 'flex', justifyContent: 'space-between', opacity: ease(f, start, 10) }}>
      {VALUES.map((v, i) => {
        const b = pulses ? pulse(f, pulses[i] - 4, 22) : 0;
        const ok = i === 2 && f >= right;
        return (
          <div key={v} style={{ width: 138, boxSizing: 'border-box', textAlign: 'center', background: ok ? OK : C.card, color: ok ? '#fff' : INK, border: `5px solid ${ok ? OK : b > 0.01 ? GRN : C.line}`, borderRadius: 20, padding: '8px 0', fontSize: 54, lineHeight: '68px', fontWeight: 900, whiteSpace: 'nowrap', opacity: f >= right && !ok ? 0.45 : 1, transform: `scale(${1 + 0.12 * b})` }}>
            {v}{ok && ' ✓'}
          </div>
        );
      })}
    </div>
  );
};

const Panel: React.FC<{ y: number; h?: number; children: React.ReactNode }> = ({ y, h, children }) => (
  <div style={{ position: 'absolute', left: PA, top: y, width: 780, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '16px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.24, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
);

/** The full question; `on` = highlight frames [area, AE, BF, CG, DH, goal]. */
const QCard: React.FC<{ on?: number[] }> = ({ on = [INF, INF, INF, INF, INF, INF] }) => {
  const row = (a: string, b: string, i: number) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 6px' }}>
      <Mark on={on[i]}><span style={{ display: 'inline-block', padding: '2px 0 9px' }}><Tex tex={T`${a} = \dfrac{1}{3}\,${i === 1 ? 'AB' : 'CD'}`} size={48} /></span></Mark>
      <Mark on={on[i + 1]}><span style={{ display: 'inline-block', padding: '2px 0 9px' }}><Tex tex={T`${b} = \dfrac{1}{3}\,${i === 1 ? 'BC' : 'DA'}`} size={48} /></span></Mark>
    </div>
  );
  return (
    <Panel y={106}>
      Parallelogram ABCD has <Mark on={on[0]}>area&nbsp;45</Mark>. Points E, F, G, H are on its sides, with
      {row('AE', 'BF', 1)}
      {row('CG', 'DH', 3)}
      What is the area of the shaded shape <Mark on={on[5]}>EFGH</Mark>?
    </Panel>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(445, 800, 780, 560, 250);
  const t0 = wf(scene, 0, 'four'), tq = wf(scene, 0, 'how much');
  return (
    <>
      <Stage>
        <Fig m={m} r={OFF} corners={0} dots={(i) => Math.min(1.5, 1.35 * pop(f, t0 + i * 6))} segs={ease(f, t0 + 24, 34)} shade={ease(f, tq - 10, 12) * (1 + 0.6 * pulse(f, tq, 30))}>
          <Num p={m(0.5, 0.5)} t="?" size={150} o={ease(f, tq, 8)} />
        </Fig>
      </Stage>
      <Note x={90} y={170} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = sq(scene, 2, 'e f g h');
  const parts = [wf(scene, 3, 'a e'), wf(scene, 3, 'b f'), wf(scene, 4, 'c g'), wf(scene, 4, 'd h')];
  const goal = wf(scene, 5, 'shaded shape');
  const ends = [parts[1] - 2, at(scene, 4), parts[3] - 2, at(scene, 5)];
  return (
    <>
      <Stage>
        <Fig r={OFF} shade={1 + pulse(f, goal, 60)} dots={(i) => 1 + pulse(f, dots[i], 26)} lab={(i) => ease(f, dots[i] - 2, 8)}>
          {SHORT.map((s, i) => <Side key={s} m={MA} s={s} r={OFF} color={AMB} o={ease(f, parts[i], 8) * (1 - ease(f, ends[i], 8))} />)}
        </Fig>
      </Stage>
      <Note />
      <QCard on={[wf(scene, 1, 'area'), ...parts, goal]} />
      <Chips y={736} pulses={sq(scene, 6, 'fifteen twenty twenty thirty thirty')} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'one third'), t2 = wf(scene, 0, 'same way around');
  const g = wf(scene, 1, 'how much');
  const w = wf(scene, 1, 'whole');
  const out = 1 - ease(f, at(scene, 1), 10);
  return (
    <>
      <Stage>
        <Fig r={OFF} shade={1 + 0.9 * ease(f, g, 14)}
          under={outer(1 / OFF).map((p, i) => <Area key={i} m={MA} n={1 / OFF} p={p} color={GREY} o={0.4 * ease(f, g, 14)} />)}>
          {SHORT.map((s, i) => {
            const a = P(MA, s[0], OFF), b = P(MA, s[1], OFF), p = ease(f, t1 + i * 12, 14);
            const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l;
            const q: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
            return p > 0 && (
              <g key={s} opacity={out}>
                <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={AMB} strokeWidth={15 + 8 * pulse(f, t2 + i * 8, 22)} strokeLinecap="round" />
                <polygon points={pts2s([[q[0] + x * 12, q[1] + y * 12], [q[0] - x * 32 - y * 25, q[1] - y * 32 + x * 25], [q[0] - x * 32 + y * 25, q[1] - y * 32 - x * 25]])} fill={AMB} />
              </g>
            );
          })}
        </Fig>
      </Stage>
      <Note />
      <QCard on={[w, INF, INF, INF, INF, g]} />
      <Chips y={736} />
    </>
  );
};

const SmallCountdown: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.76)', transformOrigin: `${PA + 390}px 560px` }}>
    <Countdown scene={scene} seconds={5} x={PA + 390} y={560} tick={TICK} />
  </div>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage><Fig r={OFF} /></Stage>
    <Note />
    <Panel y={106}>ABCD has area 45. Each point is <b>1/3 of the way</b> along its side, going around. Area of EFGH?</Panel>
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'translateY(-38px)' }}><SmallCountdown scene={scene} /></div>
    <Chips y={736} />
  </>
);

// ----- Solution 1 -----
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cor = wf(scene, 3, 'corner at a', 1); // the 5s stay up >= 2 s, until the voice turns to the corner
  const slide = ease(f, 8, 26);
  const tt = wf(scene, 0, 'three equal');
  const tg = wf(scene, 1, 'straight across');
  const five = wf(scene, 2, "that's five", 1);
  const ae = wf(scene, 3, 'a e'), dh = wf(scene, 4, 'd h'), ah = wf(scene, 4, 'a h');
  const p1 = wf(scene, 3, 'one part'), p2 = wf(scene, 4, 'one part'), p3 = wf(scene, 4, 'two parts');
  const dim = 1 - 0.75 * ease(f, wf(scene, 2, 'nine'), 10) * (1 - ease(f, cor, 10));
  const fives = ease(f, five, 8) * (1 - ease(f, cor, 10));
  return (
    <>
      <Stage>
        <Fig r={OFF + (1 / 3 - OFF) * slide} ticks={ease(f, tt, 14)} grid={ease(f, tg, 34)} shade={dim}
          under={<>
            {range(9).map((i) => <Area key={i} m={MA} n={3} p={rect([i % 3, Math.floor(i / 3), (i % 3) + 1, Math.floor(i / 3) + 1])} color={VIO} o={0.35 * pulse(f, wf(scene, 2, 'nine') + i * 5, 28)} />)}
            <Area m={MA} n={3} p={outer(3)[0]} color={RED} o={0.2 * ease(f, cor, 10)} />
          </>}>
          {range(9).map((i) => <Num key={i} p={MA((i % 3 + 0.5) / 3, (Math.floor(i / 3) + 0.5) / 3)} t="5" o={fives} size={64} />)}
          <Side m={MA} s="AE" r={1 / 3} color={AMB} o={ease(f, ae, 8)} t="1 part" to={ease(f, p1, 8)} off={[-10, 50]} />
          <Side m={MA} s="DH" r={1 / 3} color={AMB} o={ease(f, dh, 8)} t="1 part" to={ease(f, p2, 8)} off={[-116, -16]} />
          <Side m={MA} s="HA" r={1 / 3} color={VIO} o={ease(f, ah, 8)} t="2 parts" to={ease(f, p3, 8)} off={[-98, -56]} />
        </Fig>
      </Stage>
      <Note o={1 - ease(f, 4, 8)} />
      <Label x={PA} y={112} center={false} start={tt} end={cor} size={54}>3 equal parts on every side</Label>
      <Chip x={PA} y={262} start={wf(scene, 1, 'three by three')} end={cor} color={VIO} size={58}>3 × 3 grid</Chip>
      <Label x={PA} y={410} center={false} start={wf(scene, 2, 'nine')} end={cor} size={56}>9 matching pieces</Label>
      <EqSplit x={PA} y={510} end={cor} size={72} lastColor={VIO} parts={[[T`45`, wf(scene, 2, 'forty five')], [T`\div\, 9`, wf(scene, 2, 'divided by nine')], [T`= 5`, five]]} />
      <Chip x={PA} y={150} start={cor + 4} color={VIO} soft size={54}>each piece = 5</Chip>
      <Label x={PA} y={290} center={false} start={cor + 4} size={60} color={RED}>The corner at A</Label>
      <EqSplit x={PA} y={410} size={60} parts={[[T`AE:`, ae], [<span key="a" style={{ color: AMB }}>1 part</span>, p1]]} />
      <EqSplit x={PA} y={510} size={60} parts={[[T`DH:`, dh], [<span key="a" style={{ color: AMB }}>1 part</span>, p2]]} />
      <EqSplit x={PA} y={610} size={60} parts={[[T`AH:`, ah], [<span key="a" style={{ color: VIO }}>2 parts</span>, p3]]} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const box = wf(scene, 0, 'slanted box'), w1 = wf(scene, 0, 'one piece'), w2 = wf(scene, 0, 'two pieces');
  const eh = wf(scene, 1, 'e h'), cut = wf(scene, 1, 'in half');
  const five = wf(scene, 1, 'five');
  const every = wf(scene, 2, 'every corner'), s1 = wf(scene, 2, 'one part'), s2 = wf(scene, 2, 'two parts');
  const each5 = wf(scene, 3, 'five'), four = wf(scene, 3, 'all four'), tw = wf(scene, 3, 'twenty');
  const s45 = wf(scene, 4, 'forty five'), m20 = wf(scene, 4, 'minus twenty'), ans = wf(scene, 5, 'twenty five');
  const o1 = ease(f, w1, 8) * (1 - ease(f, L[3], 8)), o2 = ease(f, w2, 8) * (1 - ease(f, L[3], 8));
  return (
    <>
      <Stage>
        <Fig r={1 / 3} grid={1} shade={1 + ease(f, wf(scene, 4, 'shaded'), 10) + 0.8 * pulse(f, ans, 36)}
          under={outer(3).map((p, i) => <Area key={i} m={MA} n={3} p={p} color={RED} o={(i === 0 ? 0.2 + 0.2 * ease(f, cut, 10) : 0.4 * ease(f, every + 8 + i * 8, 10)) + 0.3 * pulse(f, four + i * 5, 24)} />)}>
          {boxes(3).map((b, i) => {
            const t = i === 0 ? box : every + 4 + i * 8;
            return <Area key={i} m={MA} n={3} p={rect(b)} color={VIO} stroke={ease(f, t, 10) * (1 - ease(f, L[3], 10))} />;
          })}
          {f >= eh && <line x1={P(MA, 'E', 1 / 3)[0]} y1={P(MA, 'E', 1 / 3)[1]} x2={P(MA, 'E', 1 / 3)[0] + (P(MA, 'H', 1 / 3)[0] - P(MA, 'E', 1 / 3)[0]) * ease(f, eh, 18)} y2={P(MA, 'E', 1 / 3)[1] + (P(MA, 'H', 1 / 3)[1] - P(MA, 'E', 1 / 3)[1]) * ease(f, eh, 18)} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={1 - ease(f, L[2], 10)} />}
          {SHORT.map((s, i) => <Side key={s} m={MA} s={s} r={1 / 3} color={AMB} o={i === 0 ? o1 : ease(f, s1 + i * 3, 8) * (1 - ease(f, L[3], 8))} t="1" />)}
          {LONG.map((s, i) => <Side key={s} m={MA} s={s} r={1 / 3} color={VIO} o={i === 3 ? o2 : ease(f, s2 + i * 3, 8) * (1 - ease(f, L[3], 8))} t="2" />)}
          {outer(3).map((p, i) => { const c = cen(p); return <Num key={i} p={MA(c[0] / 3, c[1] / 3)} t="5" color={RED} size={60} o={i === 0 ? ease(f, five, 8) : ease(f, each5 + i * 4, 8)} />; })}
          <Num p={MA(0.5, 0.5)} t="25" size={130 * Math.min(1.12, pop(f, ans))} o={ease(f, ans, 5)} />
        </Fig>
      </Stage>
      <Chip x={PA} y={130} start={-99} color={VIO} soft size={54}>each piece = 5</Chip>
      <EqSplit x={PA} y={258} size={64} parts={[[<span key="h">half of 2 pieces</span>, wf(scene, 1, 'half of two')], [<span key="p" style={{ color: RED }}>= 1 piece</span>, wf(scene, 1, 'is one piece')]]} />
      <Label x={PA} y={356} center={false} start={five} size={54} color={RED}>one corner: 5</Label>
      <EqSplit x={PA} y={450} size={72} lastColor={RED} parts={[[W('4 corners:'), four], [T`4 \times 5`, wf(scene, 3, 'together')], [T`= 20`, tw]]} />
      <EqSplit x={PA} y={576} size={76} lastColor={OK} parts={[[W('green:'), wf(scene, 4, 'shaded shape')], [T`45`, s45], [T`-\, 20`, m20], [T`= 25`, ans]]} />
      <Chips y={730} start={L[4]} right={ans + 8} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ----- Solution 2 -----
const TINT = [VIO, '#ec5f9a', AMB, C.blue];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const b0 = wf(scene, 1, 'draw'), two = wf(scene, 1, 'two pieces'), eight = wf(scene, 1, 'eight');
  const mid = wf(scene, 2, 'middle');
  const cor = wf(scene, 3, 'corner triangle'), oth = wf(scene, 3, 'other half');
  const c1 = wf(scene, 4, 'one shaded'), c4 = wf(scene, 4, 'four boxes'), g4 = wf(scene, 4, 'give four', 1), c5 = wf(scene, 4, 'makes five', 1);
  const cnt = [c1, c4, c4 + 14, g4, c5];
  const ans = wf(scene, 5, 'twenty five');
  const wash = ease(f, L[1], 10); // the green is taken off while the boxes are drawn, then comes back piece by piece
  return (
    <>
      <Stage>
        <Fig r={1 / 3} grid={1} shade={1 - wash + 0.6 * pulse(f, wf(scene, 0, 'shaded'), 40)}
          under={<>
            {boxes(3).map((b, i) => <Area key={i} m={MA} n={3} p={rect(b)} color={TINT[i]} o={0.34 * ease(f, b0 + 6 + i * 9, 10) * (1 - ease(f, cor, 10))} />)}
            <Area m={MA} n={3} p={rect([1, 1, 2, 2])} color={GRN} o={0.6 * ease(f, mid - 6, 10)} />
            {outer(3).map((p, i) => <Area key={i} m={MA} n={3} p={p} color={GREY} o={0.45 * ease(f, cor + i * 4, 10)} />)}
            {inner(3).map((p, i) => <Area key={i} m={MA} n={3} p={p} color={GRN} o={0.6 * ease(f, oth + i * 4, 10)} />)}
          </>}>
          {boxes(3).map((b, i) => <Area key={i} m={MA} n={3} p={rect(b)} color={TINT[i]} stroke={ease(f, b0 + 6 + i * 9, 10)} />)}
          {boxes(3).map((b, i) => <Num key={i} p={MA((b[0] + b[2]) / 6, (b[1] + b[3]) / 6)} t="2" size={64} o={ease(f, two + i * 4, 8) * (1 - ease(f, L[3], 8))} />)}
          {inner(3).map((p, i) => { const c = cen(p); return <Num key={i} p={MA(c[0] / 3, c[1] / 3)} t={String(i + 1)} size={60 * Math.min(1.15, pop(f, cnt[i]))} o={ease(f, cnt[i], 5)} />; })}
          <Num p={MA(0.5, 0.5)} t="5" size={72 * Math.min(1.15, pop(f, c5))} o={ease(f, c5, 5)} />
        </Fig>
      </Stage>
      <Chip x={PA} y={140} start={wf(scene, 0, 'count')} end={L[4]} color={GRN} size={56}>count the green pieces</Chip>
      <EqSplit x={PA} y={280} end={L[4]} size={60} parts={[[W('4 boxes'), b0 + 20], [<span key="o" style={{ color: VIO }}>with no overlap</span>, wf(scene, 1, "don't overlap")]]} />
      <EqSplit x={PA} y={380} end={L[4]} size={66} parts={[[W('2 pieces each:'), two], [<span key="8">8 of the 9</span>, eight]]} lastColor={VIO} />
      <EqSplit x={PA} y={480} end={L[4]} size={60} parts={[[W('1 left:'), wf(scene, 2, 'one piece')], [<span key="m">the middle, all green</span>, mid]]} lastColor={GRN} />
      <EqSplit x={PA} y={600} end={L[4]} size={60} parts={[[W('each box:'), wf(scene, 3, 'each box')], [<span key="m">half is green</span>, oth]]} lastColor={GRN} />

      <EqSplit x={PA} y={112} size={64} parts={[[W('each box:'), wf(scene, 4, 'each box')], [<span key="1">1 green piece</span>, c1]]} lastColor={GRN} />
      <EqSplit x={PA} y={262} size={64} parts={[[W('4 boxes:'), c4], [<span key="4">4 green pieces</span>, g4]]} lastColor={GRN} />
      <EqSplit x={PA} y={362} size={64} parts={[[W('+ the middle:'), wf(scene, 4, 'middle')], [<span key="5">5 pieces</span>, c5]]} lastColor={GRN} />
      <EqSplit x={PA} y={490} size={84} parts={[[T`5`, wf(scene, 5, 'five shaded')], [T`\times\, 5`, wf(scene, 5, 'area five', 1)], [T`= 25`, ans]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 5)} />
      <div style={{ position: 'absolute', left: PA, top: 640, width: 780, boxSizing: 'border-box', background: VIO, color: '#fff', borderRadius: 28, padding: '20px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, wf(scene, 6, 'check')) }}>
        Use it to check: it never adds up the corner triangles.
      </div>
    </>
  );
};

// ----- traps -----
const Strike: React.FC<{ v: string; start: number; end: number }> = ({ v, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: PA + 40, top: 180, width: 210, height: 130, borderRadius: 28, background: '#fff', border: `6px solid ${RED}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, color: RED, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {v}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={198} height={118}><line x1={24} y1={96} x2={24 + 150 * ease(f, start + 24, 12)} y2={96 - 74 * ease(f, start + 24, 12)} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, start + 24, 3)} /></svg>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const sit = wf(scene, 0, 'where the points');
  const c20 = wf(scene, 1, 'four corner'), c3 = wf(scene, 2, 'only three'), all4 = wf(scene, 2, 'there are four');
  const hp = wf(scene, 3, 'half of one'), ten = wf(scene, 4, 'ten'), tb = wf(scene, 4, 'half of two');
  const on = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 8, 8));
  const red = [0, 1, 2, 3].map((i) => 0.42 * Math.max(on(c20 + i * 5, L[2]), i < 3 ? on(c3 + i * 6, L[3]) : 0, i === 0 ? on(tb, INF) : 0));
  const one: Pt[][] = [rect([0, 0, 1, 1]), rect([2, 0, 3, 1]), rect([2, 2, 3, 3]), rect([0, 2, 1, 3])];
  const small = on(hp, tb + 10); // cross-fades into the true box
  return (
    <>
      <Card x={PA} y={140} w={780} h={600} start={0} />
      <Stage>
        <Fig r={1 / 3} grid={1} shade={1 + 0.8 * pulse(f, wf(scene, 1, 'outside'), 50)} under={outer(3).map((p, i) => <Area key={i} m={MA} n={3} p={p} color={RED} o={red[i]} />)}>
          {SHORT.map((s, i) => <Side key={s} m={MA} s={s} r={1 / 3} color={AMB} o={on(sit + i * 5, L[1])} />)}
          {one.map((p, i) => <Area key={i} m={MA} n={3} p={p} color={RED} o={0.12 * small} stroke={small} dash />)}
          <Area m={MA} n={3} p={outer(3)[3]} color={RED} stroke={on(all4, L[3])} dash />
          <Area m={MA} n={3} p={rect(boxes(3)[0])} color={VIO} stroke={on(tb, INF)} />
        </Fig>
      </Stage>
      <Strike v="15" start={0} end={L[1]} />
      <Win to={L[1]}>
        <EqSplit x={PA + 40} y={350} size={76} parts={[[T`45 \div 3 = 15`, wf(scene, 0, 'one third')]]} />
        <Label x={PA + 40} y={480} w={700} center={false} start={sit} size={54}><span style={{ color: AMB }}>1/3 = where the points sit.</span><br />It is not how much is green.</Label>
      </Win>
      <Strike v="20" start={L[1]} end={L[2]} />
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={PA + 40} y={350} size={76} parts={[[T`4 \times 5 = 20`, c20]]} />
        <Label x={PA + 40} y={480} w={700} center={false} start={wf(scene, 1, 'outside')} size={54}>That is the red part, <span style={{ color: RED }}>outside</span> the green shape.</Label>
      </Win>
      <Strike v="30" start={L[2]} end={L[3]} />
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={PA + 40} y={350} size={76} parts={[[T`45 - 3 \times 5 = 30`, c3]]} />
        <Label x={PA + 40} y={480} w={700} center={false} start={c3} size={54}>Only 3 corners taken away.</Label>
        <Label x={PA + 40} y={550} center={false} start={all4} size={54} color={RED}>There are 4.</Label>
      </Win>
      <Strike v="35" start={L[3]} end={INF} />
      <Win from={L[3]}>
        <Label x={PA + 40} y={345} center={false} start={hp} size={54} end={L[4]}>corner = half of <span style={{ color: RED }}>1</span> piece?</Label>
        <EqSplit x={PA + 40} y={345} size={68} parts={[[W('4 halves = 2 pieces:'), wf(scene, 4, 'all four')], [<span key="10">10</span>, ten]]} lastColor={RED} />
        <EqSplit x={PA + 40} y={425} size={76} parts={[[T`45 - 10 = 35`, ten + 12]]} />
        <Label x={PA + 40} y={555} w={700} center={false} start={wf(scene, 4, 'each corner')} size={54}>But each corner is<br /><span style={{ color: VIO }}>half of 2 pieces.</span></Label>
      </Win>
    </>
  );
};

// ----- variant -----
const VCard: React.FC<{ a?: number; b?: number }> = ({ a = -99, b = -99 }) => {
  const f = useCurrentFrame();
  return (
    <Panel y={106} h={352}>
      <div style={{ opacity: ease(f, a, 10), marginBottom: 14 }}>Each point is <b style={{ color: VIO }}>1/4 of the way</b> along its side.</div>
      <div style={{ opacity: ease(f, b, 10) }}>ABCD has <b>area 64</b>.<br />What is the area of the shaded shape EFGH?</div>
    </Panel>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'one fourth');
  return (
    <>
      <Stage>
        <Fig m={MV} r={OFFV} shade={1 + 0.8 * pulse(f, wf(scene, 1, 'shaded'), 50)}>
          {SHORT.map((s, i) => <Side key={s} m={MV} s={s} r={OFFV} color={AMB} o={ease(f, q + i * 6, 8) * (1 - ease(f, at(scene, 1), 10))} />)}
        </Fig>
      </Stage>
      <Note />
      <VCard a={wf(scene, 0, 'each point')} b={at(scene, 1)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage><Fig m={MV} r={OFFV} /></Stage>
    <Note />
    <VCard />
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'translateY(100px)' }}><SmallCountdown scene={scene} /></div>
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const g = wf(scene, 0, 'grid');
  const box = wf(scene, 1, 'slanted box'), w1 = wf(scene, 1, 'one piece'), w3 = wf(scene, 1, 'three pieces');
  const h4 = wf(scene, 2, 'four half'), full = wf(scene, 2, 'make two'), six = wf(scene, 2, 'six');
  const s6 = wf(scene, 3, 'minus six'), ten = wf(scene, 3, 'ten'), a4 = wf(scene, 3, 'area four'), ans = wf(scene, 4, 'forty');
  const go = ease(f, full - 6, 26) * (1 - ease(f, L[3], 22)); // corners C and D slide in to fill the boxes at A and B
  const mv = (p: Pt[], d: Pt): Pt[] => p.map(([u, v]) => [u + d[0] * go, v + d[1] * go]);
  const tri = [outer(4)[0], outer(4)[1], mv(outer(4)[2], [-3, -1]), mv(outer(4)[3], [1, -3])];
  const lbl = 1 - ease(f, L[2], 8);
  return (
    <>
      <Stage>
        <Fig m={MV} n={4} r={OFFV + (0.25 - OFFV) * ease(f, 4, 24)} grid={ease(f, g, 34)} shade={1 - go + ease(f, ten, 10) + 0.8 * pulse(f, ans, 36)}
          under={tri.map((p, i) => <Area key={i} m={MV} n={4} p={p} color={RED} o={0.42 * ease(f, i === 0 ? wf(scene, 1, 'half') : h4 + i * 5, 10)} />)}>
          {boxes(4).slice(0, 2).map((b, i) => <Area key={i} m={MV} n={4} p={rect(b)} color={VIO} stroke={ease(f, i === 0 ? box : full, 10) * (1 - ease(f, L[3], 10))} />)}
          <Side m={MV} s="AE" r={0.25} color={AMB} o={ease(f, w1, 8) * lbl} t="1" />
          <Side m={MV} s="HA" r={0.25} color={VIO} o={ease(f, w3, 8) * lbl} t="3" />
          <Num p={MV(0.5, 0.5)} t="40" size={130 * Math.min(1.12, pop(f, ans))} o={ease(f, ans, 5)} />
        </Fig>
      </Stage>
      <Note o={1 - ease(f, 2, 8)} />
      <EqSplit x={PA} y={130} size={66} parts={[[T`4 \times 4`, wf(scene, 0, 'four by four')], [T`= 16 \text{ pieces}`, wf(scene, 0, 'sixteen')]]} />
      <EqSplit x={PA} y={235} size={66} parts={[[W('each:'), wf(scene, 0, 'each one')], [T`64`, wf(scene, 0, 'sixty four')], [T`\div\, 16`, wf(scene, 0, 'divided by sixteen')], [T`= 4`, wf(scene, 0, 'sixteen four', 1)]]} lastColor={VIO} />
      <EqSplit x={PA} y={350} size={62} parts={[[W('corner:'), wf(scene, 1, 'each corner')], [<span key="h">half of 3 pieces</span>, w3]]} lastColor={RED} />
      <EqSplit x={PA} y={450} size={62} parts={[[W('4 halves:'), h4], [<span key="b" style={{ color: VIO }}>2 full boxes</span>, wf(scene, 2, 'two full')]]} />
      <EqSplit x={PA} y={536} size={62} parts={[[W('red:'), wf(scene, 2, "that's six")], [<span key="p">6 pieces</span>, six]]} lastColor={RED} />
      <EqSplit x={PA} y={632} size={68} parts={[[W('green:'), wf(scene, 3, 'sixteen')], [T`16 - 6`, s6], [T`= 10`, ten]]} lastColor={GRN} />
      <EqSplit x={PA} y={738} size={78} parts={[[T`10 \times 4`, a4], [T`= 40`, ans]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = mk(150, 700, 560, 420, 180), r = mk(1050, 700, 560, 420, 180);
  const t3 = wf(scene, 0, 'thirds'), t4 = wf(scene, 0, 'fourths'), g = wf(scene, 0, 'draw the grid');
  const half = wf(scene, 1, 'half of'), cnt = wf(scene, 1, 'count');
  return (
    <>
      <Stage>
        {([[l, 3, t3], [r, 4, t4]] as [M, number, number][]).map(([m, n]) => (
          <Fig key={n} m={m} r={1 / n} n={n} corners={0} grid={ease(f, g, 28)} shade={1 + 0.8 * pulse(f, cnt, 40)}
            under={<Area m={m} n={n} p={outer(n)[0]} color={RED} o={0.42 * ease(f, half, 10)} />}>
            <Area m={m} n={n} p={rect(boxes(n)[0])} color={VIO} stroke={ease(f, half, 10)} />
          </Fig>
        ))}
      </Stage>
      <Chip x={520} y={150} center start={t3} color={VIO} size={56}>thirds: 3 × 3 grid</Chip>
      <Chip x={1420} y={150} center start={t4} color={VIO} size={56}>fourths: 4 × 4 grid</Chip>
      <Label x={960} y={745} start={half} size={58}>each corner = half of a box</Label>
      <SignOff start={wf(scene, 1, 'see you')} text="See you on the next grid!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, sol1: Sol1, sol1b: Sol1b, sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the off-scale figure from before the pause. No grid, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Much', <span key="g">Is <span style={{ color: GRN }}>Green?</span></span>]}>
    <svg width={650} height={560} viewBox="0 0 650 560">
      <Fig m={mk(14, 440, 470, 420, 150)} r={OFF} corners={0} shade={1.7} dots={() => 1.3} />
      <text x={325} y={515} textAnchor="middle" fontSize={72} fontWeight={900} fill={INK}>whole area: 45</text>
    </svg>
  </ThumbFrame>
);
