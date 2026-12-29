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

export const SLUG = '2026-12-24-mia-builds-larger-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // first cube
const OK = C.green;
const VIO = C.violet;
const AMB = '#f59e0b'; // added cubes
const RED = '#ef4343';
const WOOD = '#f3ead8'; // bare cube
const GREY = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). A phrase that is not found throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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

const W = (t: string) => <span style={{ marginLeft: 14 }}>{t}</span>;
const pulseK = (f: number, p: number) => (p >= INF ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26))));

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(56, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(60, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** "= ?" that turns into the answer at frame t. */
const Ans: React.FC<{ t: number; q: string; a: string; color?: string; size?: number }> = ({ t, q, a, color = OK, size = 60 }) => {
  const f = useCurrentFrame();
  return <Tex tex={f < t ? q : a} size={size} color={f < t ? C.ink : color} />;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pulse?: number; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, pulse = INF, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const sk = ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p * (1 + 0.12 * pulseK(f, pulse))})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ position: 'relative' }}>
        {children}
        {sk > 0 && <span style={{ position: 'absolute', left: -14, top: '50%', width: `calc(${sk * 100}% + 28px)`, height: 9, marginTop: -4, borderRadius: 5, background: RED, transform: 'rotate(-4deg)' }} />}
      </span>
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; pulse?: number; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, pulse = INF, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sk = ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) scale(${1 + 0.12 * pulseK(f, pulse)})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color: sk > 0.5 ? RED : color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ position: 'relative' }}>
        {children}
        {sk > 0 && <span style={{ position: 'absolute', left: -8, top: '52%', width: `calc(${sk * 100}% + 16px)`, height: 8, borderRadius: 4, background: RED }} />}
      </span>
    </div>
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

// ---------- question cards and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const cardBox = (x: number, y: number, w: number, sz: number, f: number, inAt: number): React.CSSProperties => ({
  position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, inAt, 8),
});
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; inAt?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({
  x = 60, y = 150, w, sz, inAt = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={cardBox(x, y, w, sz, f, inAt)}>
      Mia builds {mk(m1, 'a solid cube out of unit cubes')}. Then she builds a larger solid cube whose edges are {mk(m2, '1½ times as long')}, using {mk(m3, '152 more unit cubes')}. {mk(m4, 'How many unit cubes are in the larger cube?')}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; inAt?: number }> = ({ x = 60, y = 150, w, sz, inAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardBox(x, y, w, sz, f, inAt)}>
      Leo builds a solid cube, then a larger one whose edges are 1¼ times as long. It uses 488 more unit cubes. How many unit cubes are in the larger cube?
    </div>
  );
};
const CHOICES = ['152', '216', '228', '304', '343'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number; end?: number }> = ({
  x, y, size, pulses = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulseK(f, pulses[i]);
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: C.muted }}>{LETTERS[i]} </span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- cubes (oblique projection, equal edges) ----------
type Pose = { a: number; ox: number; oy: number };
type P3 = [number, number, number];
type Box = [number, number, number, number, number, number]; // x0 x1 y0 y1 z0 z1
const pt = (p: Pose, [x, y, z]: P3): [number, number] => [p.ox + p.a * x + p.a * 0.5 * z, p.oy - p.a * y - p.a * 0.4222 * z];
const pts = (p: Pose, q: P3[]) => q.map((v) => pt(p, v).join(',')).join(' ');
const quads = ([x0, x1, y0, y1, z0, z1]: Box): Record<'front' | 'top' | 'right', P3[]> => ({
  front: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]],
  top: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
  right: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]],
});
const gridLines = ([x0, x1, y0, y1, z0, z1]: Box): [P3, P3][] => {
  const out: [P3, P3][] = [];
  for (let x = Math.ceil(x0 + 0.01); x < x1 - 0.01; x++) { out.push([[x, y0, z0], [x, y1, z0]]); out.push([[x, y1, z0], [x, y1, z1]]); }
  for (let y = Math.ceil(y0 + 0.01); y < y1 - 0.01; y++) { out.push([[x0, y, z0], [x1, y, z0]]); out.push([[x1, y, z0], [x1, y, z1]]); }
  for (let z = Math.ceil(z0 + 0.01); z < z1 - 0.01; z++) { out.push([[x0, y1, z], [x1, y1, z]]); out.push([[x1, y0, z], [x1, y1, z]]); }
  return out;
};
const FACE_KEYS = ['front', 'top', 'right'] as const;
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
const shadeOf = (c: string) => ({ front: c, top: mix(c, '#ffffff', 0.4), right: mix(c, '#000000', 0.14) });

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity }}>{children}</svg>
);

/** Colour a rectangle (u × v, in cube units) of one visible face: front u = x, v = y; top u = x, v = z; right u = z, v = y. */
type Patch = { face: 'front' | 'top' | 'right'; u: [number, number]; v: [number, number]; color: string; start?: number };
const patchPts = (n: number, p: Patch): P3[] => {
  const [u0, u1] = p.u, [v0, v1] = p.v;
  return p.face === 'front' ? [[u0, v0, 0], [u1, v0, 0], [u1, v1, 0], [u0, v1, 0]]
    : p.face === 'top' ? [[u0, n, v0], [u1, n, v0], [u1, n, v1], [u0, n, v1]]
      : [[n, v0, u0], [n, v0, u1], [n, v1, u1], [n, v1, u0]];
};

/** A solid cube of n × n × n blocks; grid = colour of the block lines (none = a plain cube). */
const Solid: React.FC<{ n?: number; pose: Pose; fill?: string; grid?: string; gw?: number; sw?: number; patches?: Patch[]; start?: number; end?: number }> = ({
  n = 1, pose, fill = WOOD, grid, gw = 5, sw = 5, patches = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const box: Box = [0, n, 0, n, 0, n];
  const q = quads(box);
  const sh = shadeOf(fill);
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <Svg opacity={o}>
      {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, q[k])} fill={sh[k]} />)}
      {patches.map((p, i) => {
        const s = p.start ?? 0;
        if (f < s) return null;
        return <polygon key={i} points={pts(pose, patchPts(n, p))} fill={shadeOf(p.color)[p.face]} fillOpacity={ease(f, s, 10)} />;
      })}
      {grid && gridLines(box).map(([a, b], i) => <line key={i} x1={pt(pose, a)[0]} y1={pt(pose, a)[1]} x2={pt(pose, b)[0]} y2={pt(pose, b)[1]} stroke={grid} strokeWidth={gw} strokeLinecap="round" />)}
      <g fill="none" stroke="#8d96ab" strokeWidth={sw} strokeLinejoin="round">
        {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, q[k])} />)}
      </g>
    </Svg>
  );
};

/** A dashed hole on the front face (blocks that are missing). */
const Hole: React.FC<{ n: number; pose: Pose; u: [number, number]; v: [number, number]; start: number }> = ({ n, pose, u, v, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <Svg opacity={ease(f, start, 10)}>
      <polygon points={pts(pose, patchPts(n, { face: 'front', u, v, color: '#fff' }))} fill="#fff" fillOpacity={0.96} stroke={GRN} strokeWidth={7} strokeDasharray="18 12" strokeLinejoin="round" />
    </Svg>
  );
};

const Ring: React.FC<{ cx: number; cy: number; rx: number; ry: number; start: number; color?: string }> = ({ cx, cy, rx, ry, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = ease(f, start, 12);
  return <Svg opacity={k}><ellipse cx={cx} cy={cy} rx={rx * (1.15 - 0.15 * k)} ry={ry * (1.15 - 0.15 * k)} fill="none" stroke={color} strokeWidth={9} /></Svg>;
};

/** A flat bar of segments (an edge cut into equal parts). */
type Seg = { c: string; s: number; w: number };
const Bar: React.FC<{ x: number; y: number; h?: number; segs: Seg[]; end?: number }> = ({ x, y, h = 90, segs, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let cx = x;
  return (
    <Svg opacity={1 - ease(f, end - 7, 7)}>
      {segs.map((s, i) => {
        const x0 = cx;
        cx += s.w;
        if (f < s.s) return null;
        return <rect key={i} x={x0} y={y} width={s.w * ease(f, s.s, 10)} height={h} rx={10} fill={s.c} stroke="#fff" strokeWidth={5} />;
      })}
    </Svg>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; start: number; color?: string }> = ({ x1, y1, x2, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = ease(f, start, 20);
  const xe = x1 + (x2 - x1) * k;
  return (
    <Svg>
      <line x1={x1} y1={y1} x2={xe} y2={y1} stroke={color} strokeWidth={12} strokeLinecap="round" />
      <polygon points={`${xe + 30},${y1} ${xe - 8},${y1 - 26} ${xe - 8},${y1 + 26}`} fill={color} opacity={k} />
    </Svg>
  );
};

// ---------- shared layouts ----------
// Pre-pause figures are off-scale on purpose: the larger edge is drawn 4/3 as long, not 3/2.
const QS: Pose = { a: 150, ox: 60, oy: 740 };
const QL: Pose = { a: 200, ox: 330, oy: 740 };
/** Centre of the front face. */
const mid = (p: Pose): [number, number] => [p.ox + p.a * 0.5, p.oy - p.a * 0.5];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wf(scene, 0, 'bigger');
  const k = ease(f, t, 26);
  const big: Pose = { a: 400, ox: 1920 - (1920 - 900) * k, oy: 760 };
  return (
    <>
      <Solid pose={{ a: 300, ox: 330, oy: 760 }} />
      <Label x={555} y={785} start={wf(scene, 0, 'first')}>first cube</Label>
      <Solid pose={big} start={t - 2} />
      <Label x={1200} y={785} start={t + 12}>bigger cube</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 4, 'fifty-two sixteen twenty-eight four forty-three');
  const t1 = wf(scene, 1, 'solid cube');
  const t2 = wf(scene, 2, 'one and a half');
  const t3 = wf(scene, 3, 'fifty-two');
  const t4 = wf(scene, 3, 'how many');
  return (
    <>
      <Solid pose={QS} />
      <Solid pose={QL} />
      <Label x={QS.ox + 112} y={765} start={t1}>edge</Label>
      <Label x={QL.ox + 150} y={765} start={t2}>1½ × edge</Label>
      <Chip x={440} y={350} center start={t3} color={AMB} size={52}>+152 unit cubes</Chip>
      <Label x={mid(QL)[0]} y={mid(QL)[1] - 70} start={t4} size={120} weight={900} color={VIO}>?</Label>
      <QCard x={700} y={160} w={1180} sz={52} inAt={-50} m1={t1} m2={t2} m3={t3} m4={t4} />
      <ChoiceRow x={700} y={640} size={54} pulses={pulses} start={-50} />
    </>
  );
};

// ---------- asked ----------
const AS: Pose = { a: 112.5, ox: 960, oy: 747 };
const AL: Pose = { a: 150, ox: 1247, oy: 747 };
const Asked: SceneComponent = ({ scene }) => {
  const tEdge = wf(scene, 0, 'how much longer');
  const tChip = wf(scene, 0, 'how many');
  const tJob = wf(scene, 1, 'count');
  return (
    <>
      <QCard w={1800} sz={48} y={150} inAt={-50} />
      <ChoiceRow x={60} y={405} size={48} start={-50} />
      <Solid pose={AS} />
      <Solid pose={AL} />
      <Label x={AS.ox + 84} y={787} start={-50} size={48} pulse={tEdge}>edge</Label>
      <Label x={AL.ox + 112} y={787} start={-50} size={48} pulse={tEdge}>1½ × edge</Label>
      <Chip x={AL.ox + 112} y={400} center start={-50} color={AMB} size={48} pulse={tChip}>+152 unit cubes</Chip>
      <Ring cx={AL.ox + 112} cy={640} rx={170} ry={146} start={tJob} />
      <Label x={mid(AL)[0]} y={mid(AL)[1] - 60} start={tJob} size={110} weight={900} color={VIO}>?</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} inAt={-50} />
    <ChoiceRow x={60} y={520} size={48} start={-50} />
    <Solid pose={{ a: 90, ox: 80, oy: 815 }} />
    <Solid pose={{ a: 120, ox: 270, oy: 815 }} />
    <Chip x={600} y={640} start={-50} color={VIO} soft size={52}>1½ × edge</Chip>
    <Chip x={600} y={740} start={-50} color={AMB} size={52}>+152 unit cubes</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={150} inAt={-50} />
    <Solid pose={{ a: 140, ox: 80, oy: 820 }} />
    <Solid pose={{ a: 175, ox: 370, oy: 820 }} />
    <Chip x={700} y={640} start={-50} color={VIO} soft size={52}>1¼ × edge</Chip>
    <Chip x={700} y={740} start={-50} color={AMB} size={52}>+488 unit cubes</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: try sizes ----------
const TC = [1080, 1420, 1730]; // table column centres
const Sol1: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const hdr = wf(scene, 0, 'sizes');
  const tTwo = wf(scene, 2, 'two');
  const tThree = wf(scene, 2, 'three');
  const tFour = wf(scene, 4, 'four');
  const tSix = wf(scene, 4, 'six');
  const eq3 = sq(scene, 3, 'twenty-seven eight nineteen');
  const tCube3 = wf(scene, 3, 'three');
  const tCube2 = wf(scene, 3, 'two');
  const e5 = sq(scene, 5, 'four four four sixty-four');
  const m = wf(scene, 6, 'match');
  const t152 = wf(scene, 6, 'fifty-two');
  const s6 = sq(scene, 6, 'six six six', 'work');
  const t216 = wf(scene, 7, 'sixteen');
  const end8 = lineEnd(scene, 7);
  const row = (y: number) => y;
  return (
    <>
      {/* table */}
      <Card x={930} y={165} w={950} h={300} start={hdr} color="#d6dbe6" />
      <Label x={TC[0]} y={row(185)} start={hdr} size={48} color={VIO} weight={900}>first edge</Label>
      <Label x={TC[1]} y={row(185)} start={hdr + 8} size={48} color={VIO} weight={900}>larger edge</Label>
      <Label x={TC[2]} y={row(185)} start={hdr + 16} size={48} color={VIO} weight={900}>added</Label>
      <Label x={TC[0]} y={row(275)} start={tTwo} size={60} weight={900}>2</Label>
      <Label x={TC[1]} y={row(275)} start={tThree} size={60} weight={900}>3</Label>
      <Label x={TC[2]} y={row(275)} start={eq3[2]} size={60} weight={900} color={RED}>19</Label>
      <Label x={TC[0]} y={row(365)} start={tFour} size={60} weight={900}>4</Label>
      <Label x={TC[1]} y={row(365)} start={tSix} size={60} weight={900}>6</Label>
      <Label x={TC[2]} y={row(365)} start={t152} size={60} weight={900} color={OK}>152</Label>
      <Label x={TC[2] + 105} y={row(365)} start={m} size={60} weight={900} color={OK}>✓</Label>
      {/* L1: the two cubes, now to scale (2 : 3) */}
      <Win to={L(1)}>
        <Solid pose={{ a: 160, ox: 80, oy: 680 }} />
        <Solid pose={{ a: 240, ox: 400, oy: 680 }} />
      </Win>
      <Chip x={1640} y={485} center start={wf(scene, 3, 'too')} end={L(5)} color={RED} size={52}>edge 2: too few</Chip>
      {/* L2: an edge, plus half of it */}
      <Win from={L(1)} to={L(2)}>
        <Bar x={100} y={330} segs={[{ c: GRN, s: wf(scene, 1, 'edge plus'), w: 360 }, { c: AMB, s: wf(scene, 1, 'half of it'), w: 180 }]} />
        <Label x={280} y={250} start={wf(scene, 1, 'edge plus')} size={52} color={GRN}>edge</Label>
        <Label x={550} y={250} start={wf(scene, 1, 'half of it')} size={52} color={AMB}>half</Label>
        <Label x={100} y={450} center={false} start={wf(scene, 1, 'one')} size={56}>1½ × edge</Label>
        <Chip x={100} y={560} start={wf(scene, 1, 'even')} color={VIO} soft size={52}>even edges</Chip>
      </Win>
      {/* L3: edge 2 -> 3 */}
      <Win from={L(2)} to={L(3)}>
        <Bar x={100} y={330} segs={[{ c: GRN, s: tTwo, w: 240 }, { c: AMB, s: wf(scene, 2, 'is one', 1), w: 120 }]} />
        <Label x={220} y={250} start={tTwo} size={52} color={GRN}>edge 2</Label>
        <Label x={400} y={250} start={wf(scene, 2, 'is one', 1)} size={52} color={AMB}>half 1</Label>
      </Win>
      {/* L4: 27 - 8 = 19, too few */}
      <Win from={L(3)} to={L(4)}>
        <Solid n={3} pose={{ a: 70, ox: 80, oy: 560 }} grid="#b8a98c" gw={3} start={tCube3} />
        <Solid n={2} pose={{ a: 70, ox: 440, oy: 560 }} fill={GRN} grid="#ffffff" gw={3} start={tCube2} />
        <EqSplit x={80} y={620} parts={[[T`27`, eq3[0]], [T`{}- 8`, eq3[1]], [T`{}= 19`, eq3[2]]]} lastColor={RED} />
      </Win>
      {/* L5: edge 4 -> 6 */}
      <Win from={L(4)} to={L(5)}>
        <Bar x={100} y={330} segs={[{ c: GRN, s: tFour, w: 360 }, { c: AMB, s: wf(scene, 4, 'is two'), w: 180 }]} />
        <Label x={280} y={250} start={tFour} size={52} color={GRN}>edge 4</Label>
        <Label x={550} y={250} start={wf(scene, 4, 'is two')} size={52} color={AMB}>half 2</Label>
      </Win>
      {/* L6: 4 x 4 x 4 = 64 */}
      <Win from={L(5)} to={L(6)}>
        <Solid n={4} pose={{ a: 75, ox: 120, oy: 620 }} fill={GRN} grid="#ffffff" gw={3} start={e5[0]} />
        <EqSplit x={120} y={670} parts={[[T`4`, e5[0]], [T`{}\times 4`, e5[1]], [T`{}\times 4`, e5[2]], [T`{}= 64`, e5[3]]]} />
      </Win>
      {/* L7-L9: both sums */}
      <Win from={L(6)} to={INF}>
        <EqSplit x={100} y={300} parts={[[T`64`, L(6)], [T`{}+ 152`, t152], [<Ans key="a" t={t216} q={T`{}=\ ?`} a={T`{}= 216`} />, t152 + 10]]} />
        <EqSplit x={100} y={520} parts={[[T`6`, s6[0]], [T`{}\times 6`, s6[1]], [T`{}\times 6`, s6[2]], [<Ans key="b" t={t216} q={T`{}=\ ?`} a={T`{}= 216`} />, s6[2] + 10]]} />
        <Label x={190} y={375} start={m} size={110} weight={900} color={OK}>=</Label>
      </Win>
      <Badge x={720} y={715} value="B" start={end8} />
      <Confetti x={720} y={715} start={end8} seed={14} />
      <Chime start={end8} />
      {/* L9: longer edge, more added */}
      <Arrow x1={960} y1={555} x2={1830} start={wf(scene, 8, 'longer')} />
      <Label x={1400} y={585} start={wf(scene, 8, 'longer')} size={52} color={VIO}>longer edge, more added</Label>
    </>
  );
};

// ---------- solution 2: equal blocks ----------
const B1: Pose = { a: 120, ox: 80, oy: 715 };
const B2: Pose = { a: 120, ox: 520, oy: 715 };
const BLK_GRID = VIO;
/** Block patches of an n-cube: the (n - 1)-cube inside it teal from tIn, the added layer amber from tAdd. */
const grow = (n: number, tIn: number, tAdd: number): Patch[] => [
  { face: 'front', u: [n - 1, n], v: [0, n], color: AMB, start: tAdd },
  { face: 'front', u: [0, n - 1], v: [n - 1, n], color: AMB, start: tAdd },
  { face: 'top', u: [0, n], v: [0, n], color: AMB, start: tAdd },
  { face: 'right', u: [0, n], v: [0, n], color: AMB, start: tAdd },
  { face: 'front', u: [0, n - 1], v: [0, n - 1], color: GRN, start: tIn },
];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t2 = wf(scene, 0, 'two');
  const t3 = wf(scene, 1, 'three');
  const e3 = sq(scene, 2, 'two two two eight');
  const e4 = sq(scene, 3, 'three three three twenty-seven nineteen');
  const e5 = sq(scene, 4, 'fifty-two divide eight');
  const e6 = sq(scene, 5, 'twenty-seven eight sixteen');
  const end6 = lineEnd(scene, 5);
  return (
    <>
      {/* L1-L2: the edge in equal parts */}
      <Win from={0} to={L(2)}>
        <Solid pose={{ a: 160, ox: 1000, oy: 700 }} />
        <Solid pose={{ a: 240, ox: 1320, oy: 700 }} />
        <Label x={120} y={250} center={false} start={wf(scene, 0, 'first')} size={52} color={GRN}>first edge</Label>
        <Bar x={120} y={330} segs={[{ c: GRN, s: t2, w: 160 }, { c: GRN, s: t2 + 8, w: 160 }]} />
        <Label x={500} y={345} center={false} start={t2} size={52}>2 parts</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={120} y={440} center={false} start={L(1)} size={52} color={AMB}>larger edge</Label>
        <Bar x={120} y={520} segs={[{ c: GRN, s: L(1), w: 160 }, { c: GRN, s: L(1), w: 160 }, { c: AMB, s: t3, w: 160 }]} />
        <Label x={640} y={535} center={false} start={t3} size={52}>3 parts</Label>
      </Win>
      {/* L3-L7: blocks */}
      <Solid n={2} pose={B1} fill={GRN} grid={BLK_GRID} gw={6} start={L(2) - 6} />
      <Solid n={3} pose={B2} grid={BLK_GRID} gw={6} patches={grow(3, e4[0], e4[4] - 10)} start={L(3) - 6} />
      <Chip x={B1.ox + 180} y={733} center start={e3[3]} color={GRN} size={52}>8 blocks</Chip>
      <Chip x={B2.ox + 270} y={733} center start={e4[3]} color={VIO} size={52}>27 blocks</Chip>
      <Win from={L(2)} to={INF}>
        <EqSplit x={1130} y={190} parts={[[T`2`, e3[0]], [T`{}\times 2`, e3[1]], [T`{}\times 2`, e3[2]], [T`{}= 8`, e3[3]]]} />
      </Win>
      <Win from={L(3)} to={INF}>
        <EqSplit x={1130} y={285} parts={[[T`3`, e4[0]], [T`{}\times 3`, e4[1]], [T`{}\times 3`, e4[2]], [T`{}= 27`, e4[3]]]} />
        <EqSplit x={1130} y={380} parts={[[T`27 - 8`, e4[3] + 6], [T`{}= 19`, e4[4]]]} lastColor={AMB} />
      </Win>
      <Win from={L(4)} to={INF}>
        <EqSplit x={1130} y={480} parts={[[T`152`, e5[0]], [T`{}\div 19`, e5[1]], [T`{}= 8`, e5[2]]]} />
        <Solid n={2} pose={{ a: 70, ox: 1650, oy: 560 }} fill={VIO} grid="#ffffff" gw={3} start={e5[2] - 6} />
        <Label x={1755} y={575} start={e5[2]} size={48} color={VIO}>8 cubes</Label>
      </Win>
      <Win from={L(5)} to={INF}>
        <EqSplit x={1130} y={580} parts={[[T`27`, e6[0]], [T`{}\times 8`, e6[1]], [T`{}= 216`, e6[2]]]} lastColor={OK} />
      </Win>
      <Chime start={end6} />
      <Win from={L(6)} to={INF}>
        <Card x={1130} y={682} w={740} h={150} start={wf(scene, 6, 'too big')} color={GRN} />
        <Label x={1500} y={692} start={wf(scene, 6, 'too big')} size={52} weight={900} color={GRN}>Big numbers?</Label>
        <Label x={1500} y={756} start={wf(scene, 6, 'too big')} size={52} weight={900} color={GRN}>Cut into blocks!</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ i: number; start: number; end: number; strike: number }> = ({ i, start, end, strike }) => (
  <Chip x={960} y={185} start={start} end={end} color={RED} soft size={64} strike={strike}>{LETTERS[i]}  {CHOICES[i]}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  // A
  const aOnly = wf(scene, 0, 'only');
  const aMiss = wf(scene, 0, 'missing');
  // C
  const c1 = sq(scene, 1, 'one and a half times');
  const cEdges = wf(scene, 2, 'edges');
  const cCubes = wf(scene, 2, 'cubes');
  // D
  const dDbl = wf(scene, 3, 'doubled');
  const d152 = wf(scene, 4, 'fifty-two');
  const dOnly = wf(scene, 4, 'only');
  const d64 = wf(scene, 4, 'sixty-four');
  // E
  const e1 = sq(scene, 5, 'seven seven seven');
  const eAway = wf(scene, 5, 'take');
  const eExtra = wf(scene, 5, 'extra');
  const e191 = wf(scene, 6, 'ninety-one');
  const e5 = wf(scene, 6, 'five');
  const e6 = wf(scene, 6, 'six');
  const eFits = wf(scene, 6, 'fits');
  const NL = { x0: 160, x1: 800, y: 620 };
  const xp = (k: number) => NL.x0 + (NL.x1 - NL.x0) * k;
  return (
    <>
      {/* A: only the extra cubes */}
      <Win from={0} to={L(1)}>
        <Solid n={6} pose={{ a: 62, ox: 100, oy: 740 }} fill={AMB} start={0} />
        <Hole n={6} pose={{ a: 62, ox: 100, oy: 740 }} u={[0, 4]} v={[0, 4]} start={aMiss - 20} />
        <Label x={224} y={578} start={aMiss - 10} size={64} weight={900} color={GRN}>64</Label>
        <TrapChip i={0} start={4} end={L(1)} strike={aMiss - 8} />
        <Label x={960} y={320} center={false} start={aOnly} size={56} color={AMB} weight={900}>only the extra cubes</Label>
        <Label x={960} y={410} center={false} start={aMiss - 20} size={56} color={RED} weight={900}>the first cube is missing</Label>
      </Win>
      {/* C: 1½ x the extra cubes */}
      <Win from={L(1)} to={L(3)}>
        <TrapChip i={2} start={L(1)} end={L(3)} strike={wf(scene, 2, 'not')} />
        <EqSplit x={960} y={320} parts={[[T`152`, c1[0]], [W('× 1½'), c1[3]], [T`{}= 228`, c1[3] + 14]]} />
        <Label x={960} y={440} center={false} start={cEdges - 6} size={56} color={OK} weight={900}>✓ 1½ × edges</Label>
        <Label x={960} y={530} center={false} start={cCubes - 6} size={56} color={C.ink} weight={900} strike={wf(scene, 2, 'not')}>1½ × cubes</Label>
        <Solid pose={{ a: 120, ox: 100, oy: 700 }} start={L(1)} />
        <Solid pose={{ a: 180, ox: 330, oy: 700 }} start={L(1)} />
        <Label x={190} y={720} start={L(2)} size={48}>edge</Label>
        <Label x={465} y={720} start={cEdges} size={48} color={OK}>1½ × edge</Label>
      </Win>
      {/* D: doubled */}
      <Win from={L(3)} to={L(5)}>
        <TrapChip i={3} start={L(3)} end={L(5)} strike={dOnly} />
        <EqSplit x={960} y={320} parts={[[T`152 \times 2`, dDbl], [T`{}= 304`, dDbl + 16]]} />
        <Solid pose={{ a: 170, ox: 160, oy: 700 }} start={L(3)} />
        <Label x={160 + 128} y={730} start={L(3)} size={48}>first cube</Label>
        <Label x={288} y={340} start={d152} size={90} weight={900} strike={dOnly} color={AMB}>152?</Label>
        <Label x={245} y={560} start={d64} size={90} weight={900} color={GRN}>64</Label>
        <Label x={960} y={430} center={false} start={d64} size={56} weight={900} color={GRN}>the first cube has just 64</Label>
      </Win>
      {/* E: 7 x 7 x 7 */}
      <Win from={L(5)} to={INF}>
        <Solid n={7} pose={{ a: 45, ox: 160, oy: 740 }} grid="#b8a98c" gw={3} start={L(5)} end={L(6)} />
        <TrapChip i={4} start={L(5)} end={INF} strike={eFits} />
        <EqSplit x={960} y={320} parts={[[T`7`, e1[0]], [T`{}\times 7`, e1[1]], [T`{}\times 7`, e1[2]], [T`{}= 343`, e1[2] + 14]]} />
        <EqSplit x={960} y={420} parts={[[T`343`, eAway], [T`{}- 152`, eExtra], [T`{}= 191`, e191]]} lastColor={RED} />
        <Svg opacity={ease(f, e191 - 6, 10)}>
          <line x1={NL.x0 - 40} y1={NL.y} x2={NL.x1 + 40} y2={NL.y} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
        </Svg>
        <Label x={xp(0)} y={NL.y + 30} start={e5} size={56} weight={900} color={VIO}><Tex tex="5^3" size={64} /></Label>
        <Label x={xp(1)} y={NL.y + 30} start={e6} size={56} weight={900} color={VIO}><Tex tex="6^3" size={64} /></Label>
        <Svg opacity={ease(f, e5 - 6, 10)}><line x1={xp(0)} y1={NL.y - 24} x2={xp(0)} y2={NL.y + 24} stroke={VIO} strokeWidth={9} strokeLinecap="round" /></Svg>
        <Svg opacity={ease(f, e6 - 6, 10)}><line x1={xp(1)} y1={NL.y - 24} x2={xp(1)} y2={NL.y + 24} stroke={VIO} strokeWidth={9} strokeLinecap="round" /></Svg>
        <Svg opacity={ease(f, e191, 10)}><circle cx={xp((191 - 125) / (216 - 125))} cy={NL.y} r={20} fill={RED} /></Svg>
        <Label x={xp((191 - 125) / (216 - 125))} y={NL.y - 110} start={e191} size={60} weight={900} color={RED}>191</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VS: Pose = { a: 160, ox: 60, oy: 740 };
const VL: Pose = { a: 200, ox: 330, oy: 740 };
const Variant: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'solid cube');
  const t2 = wf(scene, 0, 'one and a quarter');
  const t3 = wf(scene, 1, 'eighty-eight');
  return (
    <>
      <VCard x={700} y={160} w={1180} sz={52} inAt={-50} />
      <Solid pose={VS} start={t1} />
      <Solid pose={VL} start={t1 + 10} />
      <Label x={VS.ox + 120} y={765} start={t1} size={48}>edge</Label>
      <Label x={VL.ox + 150} y={765} start={t2} size={48}>1¼ × edge</Label>
      <Chip x={440} y={350} center start={t3} color={AMB} size={52}>+488 unit cubes</Chip>
      <Label x={mid(VL)[0]} y={mid(VL)[1] - 70} start={wf(scene, 1, 'how many')} size={120} weight={900} color={VIO}>?</Label>
    </>
  );
};

// ---------- variant answer ----------
const V1: Pose = { a: 60, ox: 70, oy: 720 };
const V2: Pose = { a: 60, ox: 540, oy: 720 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const p1 = sq(scene, 0, 'four five');
  const e2 = sq(scene, 1, 'sixty-four five five five twenty-five');
  const e3 = sq(scene, 2, 'sixty-one four sixty-one eight');
  const e4 = sq(scene, 3, 'twenty-five eight make');
  const tThou = wf(scene, 4, 'thousand');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Label x={100} y={262} center={false} start={wf(scene, 0, 'first')} size={52} color={GRN}>first edge</Label>
        <Label x={100} y={432} center={false} start={wf(scene, 0, 'larger')} size={52} color={AMB}>larger edge</Label>
        <Bar x={100} y={330} segs={[0, 1, 2, 3].map((k) => ({ c: GRN, s: p1[0] + k * 4, w: 110 }))} />
        <Label x={570} y={345} center={false} start={p1[0]} size={52}>4 parts</Label>
        <Bar x={100} y={500} segs={[...[0, 1, 2, 3].map((k) => ({ c: GRN, s: wf(scene, 0, 'larger'), w: 110 })), { c: AMB, s: p1[1], w: 110 }]} />
        <Label x={680} y={515} center={false} start={p1[1]} size={52}>5 parts</Label>
      </Win>
      <Solid n={4} pose={V1} fill={GRN} grid={BLK_GRID} gw={4} start={e2[0] - 6} />
      <Solid n={5} pose={V2} grid={BLK_GRID} gw={4} start={e2[1] - 6} patches={grow(5, e2[1], e3[0] - 10)} />
      <Win from={L(1)} to={INF}>
        <EqSplit x={1130} y={190} parts={[[T`4 \times 4 \times 4`, e2[0] - 6], [T`{}= 64`, e2[0]]]} />
        <EqSplit x={1130} y={290} parts={[[T`5`, e2[1]], [T`{}\times 5`, e2[2]], [T`{}\times 5`, e2[3]], [T`{}= 125`, e2[4]]]} />
      </Win>
      <Win from={L(2)} to={INF}>
        <EqSplit x={1130} y={390} parts={[[T`125 - 64`, L(2)], [T`{}= 61`, e3[0]]]} />
        <EqSplit x={1130} y={490} parts={[[T`488`, e3[1]], [T`{}\div 61`, e3[2]], [T`{}= 8`, e3[3]]]} />
      </Win>
      <Win from={L(3)} to={INF}>
        <EqSplit x={1130} y={610} parts={[[T`125`, e4[0]], [T`{}\times 8`, e4[1]], [<Ans key="v" t={tThou} q={T`{}=\ ?`} a={T`{}= 1000`} />, e4[2]]]} />
      </Win>
      <Confetti x={1700} y={680} start={end} seed={21} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L3 + 400}>
        <Solid n={2} pose={B1} fill={GRN} grid={BLK_GRID} gw={6} start={wf(scene, 0, 'both')} />
        <Solid n={3} pose={B2} grid={BLK_GRID} gw={6} start={wf(scene, 0, 'both', 0, 6)} patches={grow(3, 0, 0)} />
        <Card x={1130} y={230} w={750} h={150} start={L2} color={GRN} />
        <Label x={1505} y={268} start={wf(scene, 1, 'fast')} size={60} weight={900} color={GRN}>edge × 1½</Label>
        <Card x={1130} y={430} w={750} h={150} start={wf(scene, 1, 'more')} color={AMB} />
        <Label x={1505} y={468} start={wf(scene, 1, 'more than', 0, 4)} size={56} weight={900} color={AMB}>cubes × more than 3</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two plain cubes, no grid, no counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fill It', <span key="u" style={{ color: VIO }}>Up?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[{ a: 150, ox: 10, oy: 470, q: false }, { a: 200, ox: 290, oy: 470, q: true }].map((c) => {
          const pose: Pose = { a: c.a, ox: c.ox, oy: c.oy };
          const q = quads([0, 1, 0, 1, 0, 1]);
          const sh = shadeOf(WOOD);
          return (
            <g key={c.a}>
              {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, q[k])} fill={sh[k]} stroke="#8d96ab" strokeWidth={7} strokeLinejoin="round" />)}
              {c.q && <text x={mid(pose)[0]} y={mid(pose)[1] + 50} textAnchor="middle" fontSize={150} fontWeight={900} fill={VIO} fontFamily="Nunito, sans-serif">?</text>}
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', right: 0, bottom: 10, background: AMB, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>+ more</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
