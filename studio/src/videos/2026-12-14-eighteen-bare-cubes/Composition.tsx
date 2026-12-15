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

export const SLUG = '2026-12-14-eighteen-bare-cubes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const NEU = '#eef0f3';
const GREY = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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

const W = (t: string) => <span>{t}</span>;

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(52, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; inAt?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({
  x = 60, y = 150, w, sz, inAt = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, inAt, 8) }}>
      {mk(m1, 'Some of the faces')} of a {mk(m2, '4 × 4 × 4')} cube are painted. Then it is cut into {mk(m3, '64 unit cubes')}. {mk(m4, 'Exactly 18 of the unit cubes have no paint')}. How many of the unit cubes have {mk(m5, 'exactly two painted faces')}?
    </div>
  );
};
const CHOICES = ['14', '16', '18', '20', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; cross?: Record<number, number>; start?: number; end?: number }> = ({
  x, y, size, pulses = [], greenAt = INF, cross = {}, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const cr = cross[i] === undefined ? 0 : ease(f, cross[i], 10);
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : cr > 0 ? C.muted : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
            {cr > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${cr * 100}% + 12px)`, height: 9, marginTop: -4, borderRadius: 5, background: RED, transform: 'rotate(-6deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the cube (oblique projection, equal edges) ----------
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

const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity }}>{children}</svg>
);

/** A box drawn with its three visible faces (front, top, right). */
const BoxSvg: React.FC<{ pose: Pose; box: Box; fill?: string; fillOp?: number; stroke?: string; sw?: number; dash?: string; grid?: boolean; gridColor?: string }> = ({
  pose, box, fill = NEU, fillOp = 1, stroke = '#aab2c4', sw = 4, dash, grid = true, gridColor = '#c9cfdc',
}) => {
  const q = quads(box);
  return (
    <g>
      {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, q[k])} fill={fill} fillOpacity={fillOp} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />)}
      {grid && gridLines(box).map(([a, b], i) => <line key={i} x1={pt(pose, a)[0]} y1={pt(pose, a)[1]} x2={pt(pose, b)[0]} y2={pt(pose, b)[1]} stroke={gridColor} strokeWidth={2} />)}
    </g>
  );
};

type Cell = { c: P3; color: string; start: number; end?: number; x?: boolean; ring?: number };
/** The cube: neutral faces, paint overlays (start frames), cells (unit cubes on the surface), optional "?" marks. */
const Cube: React.FC<{ n: number; pose: Pose; paint?: Partial<Record<'front' | 'top' | 'right', number>>; cells?: Cell[]; q?: boolean; baseOp?: number; start?: number; end?: number; sw?: number }> = ({
  n, pose, paint = {}, cells = [], q = false, baseOp = 1, start = 0, end = INF, sw = 5,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const box: Box = [0, n, 0, n, 0, n];
  const qd = quads(box);
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const ctr = (v: P3[]) => {
    const ps = v.map((u) => pt(pose, u));
    return [ps.reduce((s, u) => s + u[0], 0) / 4, ps.reduce((s, u) => s + u[1], 0) / 4];
  };
  return (
    <Svg opacity={o}>
      <BoxSvg pose={pose} box={box} fillOp={baseOp} stroke="#8d96ab" sw={sw} />
      {FACE_KEYS.map((k) => {
        const s = paint[k];
        if (s === undefined || f < s) return null;
        return <polygon key={k} points={pts(pose, qd[k])} fill={VIO} fillOpacity={0.55 * ease(f, s, 12)} />;
      })}
      {cells.map((cl, idx) => {
        if (f < cl.start || f >= (cl.end ?? INF)) return null;
        const [i, j, k] = cl.c;
        const cq = quads([i, i + 1, j, j + 1, k, k + 1]);
        const vis = FACE_KEYS.filter((fk) => (fk === 'front' ? k === 0 : fk === 'top' ? j === n - 1 : i === n - 1));
        const op = ease(f, cl.start, 8) * (1 - ease(f, (cl.end ?? INF) - 6, 6));
        const ring = cl.ring !== undefined && f >= cl.ring && f < cl.ring + 24 ? Math.sin((Math.PI * (f - cl.ring)) / 24) : 0;
        const c0 = ctr(cq[vis[0]]);
        const r = pose.a * 0.28;
        return (
          <g key={idx} opacity={op}>
            {vis.map((fk) => <polygon key={fk} points={pts(pose, cq[fk])} fill={cl.color} fillOpacity={0.92} stroke={ring > 0 ? '#fff' : '#ffffffaa'} strokeWidth={ring > 0 ? 4 + 5 * ring : 2} strokeLinejoin="round" />)}
            {cl.x && <g stroke="#fff" strokeWidth={Math.max(4, pose.a * 0.08)} strokeLinecap="round"><line x1={c0[0] - r} y1={c0[1] - r} x2={c0[0] + r} y2={c0[1] + r} /><line x1={c0[0] - r} y1={c0[1] + r} x2={c0[0] + r} y2={c0[1] - r} /></g>}
          </g>
        );
      })}
      {q && FACE_KEYS.map((k) => {
        if (paint[k] !== undefined) return null;
        const c0 = ctr(qd[k]);
        return <text key={k} x={c0[0]} y={c0[1] + pose.a * 0.5} textAnchor="middle" fontSize={pose.a * 1.4} fontWeight={900} fill="#aab2c4" fontFamily="Nunito, sans-serif">?</text>;
      })}
      {/* cube outline on top */}
      <g fill="none" stroke="#8d96ab" strokeWidth={sw} strokeLinejoin="round">
        {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, qd[k])} />)}
      </g>
    </Svg>
  );
};

type EdgeLine = { a: P3; b: P3; color: string; start: number; end?: number; dash?: string; w?: number };
const Edges: React.FC<{ pose: Pose; lines: EdgeLine[] }> = ({ pose, lines }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {lines.map((l, i) => {
        if (f < l.start || f >= (l.end ?? INF)) return null;
        const p = ease(f, l.start, 10);
        const [x1, y1] = pt(pose, l.a);
        const [x2, y2] = pt(pose, l.b);
        const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
        const o = 1 - ease(f, (l.end ?? INF) - 6, 6);
        return (
          <g key={i} opacity={o}>
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={l.color} strokeOpacity={0.35} strokeWidth={(l.w ?? 14) + 12} strokeLinecap="round" strokeDasharray={l.dash} />
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={l.color} strokeWidth={l.w ?? 14} strokeLinecap="round" strokeDasharray={l.dash} />
          </g>
        );
      })}
    </Svg>
  );
};

/** Dashed outline of a face (hidden faces). */
const Outline: React.FC<{ pose: Pose; face: P3[]; color: string; start: number; end?: number; fill?: string }> = ({ pose, face, color, start, end = INF, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
      <polygon points={pts(pose, face)} fill={fill ?? 'none'} fillOpacity={0.18} stroke={color} strokeWidth={7} strokeDasharray="18 12" strokeLinejoin="round" />
    </Svg>
  );
};
const faceOf = (n: number, which: 'left' | 'bottom' | 'back'): P3[] =>
  which === 'left' ? [[0, 0, 0], [0, 0, n], [0, n, n], [0, n, 0]] : which === 'bottom' ? [[0, 0, 0], [n, 0, 0], [n, 0, n], [0, 0, n]] : [[0, 0, n], [n, 0, n], [n, n, n], [0, n, n]];

// ---------- shared cube layouts ----------
const BIG: Pose = { a: 90, ox: 760, oy: 760 };
const lerpPose = (A: Pose, B: Pose, k: number): Pose => ({ a: A.a + (B.a - A.a) * k, ox: A.ox + (B.ox - A.ox) * k, oy: A.oy + (B.oy - A.oy) * k });
const QPOSE: Pose = { a: 54, ox: 298, oy: 673 };

// Cells of the painted layout (left, right, top, front painted; bottom, back bare). Cell = [i, j, k] with k = 0 at the front.
const FT_MID: P3[] = [[1, 3, 0], [2, 3, 0]];
const TR_MID: P3[] = [[3, 3, 1], [3, 3, 2], [3, 3, 3]];
const TL_MID: P3[] = [[0, 3, 1], [0, 3, 2], [0, 3, 3]];
const FL_MID: P3[] = [[0, 0, 0], [0, 1, 0], [0, 2, 0]];
const FR_MID: P3[] = [[3, 0, 0], [3, 1, 0], [3, 2, 0]];
const CORNERS: P3[] = [[0, 3, 0], [3, 3, 0]];
const AMBER14: P3[] = [...FT_MID, ...TR_MID, ...TL_MID, ...FL_MID, ...FR_MID];
const E_FT: [P3, P3] = [[0, 4, 0], [4, 4, 0]];
const E_TR: [P3, P3] = [[4, 4, 0], [4, 4, 4]];
const E_TL: [P3, P3] = [[0, 4, 0], [0, 4, 4]];
const E_FL: [P3, P3] = [[0, 0, 0], [0, 4, 0]];
const E_FR: [P3, P3] = [[4, 0, 0], [4, 4, 0]];
const PAINTED = { front: 0, top: 0, right: 0 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 190, 24);
  const pose = lerpPose(BIG, QPOSE, k);
  const eighteen = wf(scene, 0, 'eighteen');
  const gue = wf(scene, 0, 'guess');
  const two = wf(scene, 0, 'two', 0, 0, 0);
  return (
    <>
      <Cube n={4} pose={pose} q />
      <Label x={1030} y={160} start={0} end={200} size={56} color={VIO}>Vera&apos;s cube</Label>
      <Chip x={1570} y={330} center start={eighteen} end={200} color={AMB} size={56}>18 bare</Chip>
      <Chip x={380} y={330} center start={gue} end={200} color={VIO} size={56}>Guess first!</Chip>
      <Chip x={1570} y={470} center start={two} end={200} color={GRN} soft size={52}>2 painted faces?</Chip>
      <QCard x={700} y={160} w={1180} sz={52} inAt={200} />
      <ChoiceRow x={700} y={640} size={54} start={205} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 3, 'fourteen sixteen eighteen twenty twenty-four');
  return (
    <>
      <Cube n={4} pose={QPOSE} q />
      <QCard x={700} y={160} w={1180} sz={52} inAt={-50}
        m1={wf(scene, 1, 'some faces')} m2={wf(scene, 1, 'four units')} m3={wf(scene, 2, 'sixty-four unit cubes')}
        m4={wf(scene, 2, 'exactly eighteen')} m5={wf(scene, 3, 'exactly two')} />
      <ChoiceRow x={700} y={640} size={54} pulses={pulses} start={-50} />
    </>
  );
};

// ---------- asked ----------
const MiniCube: React.FC<{ x: number; y: number; faces: number; start: number; bad?: boolean; ring?: boolean }> = ({ x, y, faces, start, bad, ring }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pose: Pose = { a: 64, ox: x, oy: y };
  const q = quads([0, 1, 0, 1, 0, 1]);
  const o = ease(f, start, 8);
  const ks = FACE_KEYS.slice(0, faces);
  return (
    <Svg opacity={o}>
      {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, q[k])} fill={ks.includes(k) ? VIO : NEU} fillOpacity={ks.includes(k) ? 0.7 : 1} stroke="#8d96ab" strokeWidth={4} strokeLinejoin="round" />)}
      {ring && <ellipse cx={x + 48} cy={y - 40} rx={92} ry={78} fill="none" stroke={AMB} strokeWidth={9} />}
      {bad && <g stroke={RED} strokeWidth={10} strokeLinecap="round"><line x1={x - 20} y1={y - 90} x2={x + 110} y2={y + 10} /><line x1={x - 20} y1={y + 10} x2={x + 110} y2={y - 90} /></g>}
    </Svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const m = sq(scene, 1, 'not one three', 'then');
  return (
    <>
      <QCard w={1800} sz={48} y={150} inAt={-50} />
      <ChoiceRow x={60} y={405} size={48} start={-50} />
      <Label x={100} y={525} center={false} start={wf(scene, 0, 'which faces')} size={56} weight={900}>Which faces are painted?</Label>
      <Label x={950} y={500} center={false} start={wf(scene, 0, 'which faces', 0, 30)} size={110} weight={900} color={VIO}>?</Label>
      <Label x={100} y={625} center={false} start={wf(scene, 1, 'count')} size={52} weight={900} color={GRN}>Count: cubes with exactly 2 painted faces</Label>
      <MiniCube x={150} y={810} faces={1} start={m[1] - 5} bad />
      <MiniCube x={700} y={810} faces={2} start={wf(scene, 1, 'exactly')} ring />
      <MiniCube x={1250} y={810} faces={3} start={m[2] - 5} bad />
      <Label x={290} y={745} center={false} start={m[1] - 5} size={48} color={RED}>1 face</Label>
      <Label x={890} y={745} center={false} start={wf(scene, 1, 'exactly')} size={48} color={AMB}>2 faces</Label>
      <Label x={1390} y={745} center={false} start={m[2] - 5} size={48} color={RED}>3 faces</Label>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} inAt={-50} />
    <ChoiceRow x={60} y={500} size={48} start={-50} />
    <Cube n={4} pose={{ a: 46, ox: 920, oy: 800 }} q />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: find the painted faces ----------
const Faces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L6 = at(scene, 5);
  const small: Pose = { a: 62, ox: 120, oy: 640 };
  const big: Pose = BIG;
  const kS = ease(f, L3, 20);
  const kB = ease(f, L6 - 4, 24);
  const pose = lerpPose(lerpPose(big, small, kS), big, kB);
  // L2 demo: the left slab peels away, the bare box loses a column, then it is only a demo.
  const paintOn = wf(scene, 1, 'paint');
  const peel = wf(scene, 1, 'outer layer');
  const untint = at(scene, 2) - 14;
  const slabP = ease(f, peel, 24) * (1 - ease(f, untint, 12));
  const slabO = ease(f, paintOn, 10) * (1 - ease(f, untint, 12));
  const x0 = ease(f, peel + 6, 24) * (1 - ease(f, untint, 12));
  // L4: the bare box is 2 by 3 by 3
  const kBox = ease(f, wf(scene, 3, 'only'), 18);
  const bx: Box = [x0 + kBox, 4 - kBox, 0, 4 - kBox, kBox, 4];
  const boxOn = ease(f, wf(scene, 0, 'solid box'), 12) * (1 - ease(f, L6 - 6, 10));
  const dx = -150 * slabP;
  const paintO = ease(f, L6, 12);
  const parts = sq(scene, 2, 'four three two zero one two');
  const m4 = sq(scene, 3, 'multiply eighteen');
  const ons = sq(scene, 3, 'two three three', 'only');
  const m5 = sq(scene, 4, 'two both three one two plus one plus one four');
  const m5b = sq(scene, 4, 'three one', 'each');
  return (
    <>
      {/* L1-L5: translucent cube with the bare box inside */}
      <Svg opacity={1 - ease(f, L6 - 6, 10)}>
        <BoxSvg pose={pose} box={[0, 4, 0, 4, 0, 4]} fill="#ffffff" fillOp={0.25} stroke="#8d96ab" sw={5} />
        <g opacity={boxOn}>
          <BoxSvg pose={pose} box={bx} fill="#b9c8e6" fillOp={0.85} stroke="#5f73a3" sw={5} gridColor="#8fa1c9" />
        </g>
        <g opacity={slabO} transform={`translate(${dx}, 0)`}>
          <BoxSvg pose={pose} box={[0, 1, 0, 4, 0, 4]} fill={VIO} fillOp={0.6} stroke={VIO} sw={5} gridColor="#ffffff88" />
        </g>
      </Svg>
      <Label x={pose.ox + 2.9 * pose.a} y={pose.oy - 5.69 * pose.a - 66} start={wf(scene, 0, 'solid box')} end={L6 - 6} size={52} color="#5f73a3" weight={900}>bare box</Label>
      <Label x={pose.ox - 260} y={pose.oy - 2 * pose.a - 40} start={paintOn + 6} end={untint + 8} size={48} color={VIO} center>left</Label>
      {/* L3: lengths and painted ends */}
      <Win from={L3} to={L6 - 4}>
        <EqSplit x={780} y={160} parts={[[W('4 long'), parts[0]], [W('= 0 painted ends'), parts[3]]]} size={64} />
        <EqSplit x={780} y={245} parts={[[W('3 long'), parts[1]], [W('= 1 painted end'), parts[4]]]} size={64} />
        <EqSplit x={780} y={330} parts={[[W('2 long'), parts[2]], [W('= 2 painted ends'), parts[5]]]} size={64} />
        <EqSplit x={780} y={420} parts={[[T`? \times ? \times ? =`, m4[0]], [T`18`, m4[1]]]} />
        <EqSplit x={780} y={505} parts={[[T`2`, ons[0]], [T`\times 3`, ons[1]], [T`\times 3`, ons[2]], [T`= 18`, ons[2] + 12]]} />
        <EqSplit x={780} y={595} parts={[[W('2 = both ends'), m5[0]]]} size={52} color={VIO} />
        <EqSplit x={1180} y={595} parts={[[W('3 = one end'), m5b[0]]]} size={52} color={VIO} />
        <EqSplit x={1560} y={595} parts={[[W('3 = one end'), m5b[0] + 10]]} size={52} color={VIO} />
        <EqSplit x={780} y={690} parts={[[T`2 + 1 + 1 =`, m5[5]], [T`4 \text{ painted faces}`, m5[9]]]} lastColor={OK} />
      </Win>
      {/* L6: the paint appears */}
      <Cube n={4} pose={big} paint={{ front: L6, top: L6 + 6, right: L6 + 12 }} start={L6 - 4} sw={5} />
      <Outline pose={big} face={faceOf(4, 'left')} color={VIO} start={L6 + 20} fill={VIO} />
      <Outline pose={big} face={faceOf(4, 'bottom')} color={GREY} start={wf(scene, 5, 'bottom')} />
      <Outline pose={big} face={faceOf(4, 'back')} color={GREY} start={wf(scene, 5, 'back')} />
      <Label x={560} y={470} start={L6 + 26} size={52} color={VIO} weight={900}>left: painted</Label>
      <Label x={1010} y={772} start={wf(scene, 5, 'bottom')} size={52} color={GREY} weight={900}>bottom: bare</Label>
      <Label x={1560} y={300} start={wf(scene, 5, 'back')} size={52} color={GREY} weight={900}>back: bare</Label>
      <Edges pose={big} lines={[{ a: [0, 0, 4], b: [4, 0, 4], color: GREY, start: wf(scene, 5, 'share'), dash: '16 10' }]} />
      <Label x={1560} y={560} start={wf(scene, 5, 'share an edge')} size={52} color={C.ink} w={400} center>bare faces share an edge</Label>
    </>
  );
};

// ---------- solution 1: edges ----------
const EdgesScene: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const aEdge = wf(scene, 0, 'edge');
  const tl = wf(scene, 1, 'left'), tr = wf(scene, 1, 'right'), tf = wf(scene, 1, 'front');
  const fl = wf(scene, 2, 'left'), fr = wf(scene, 2, 'right');
  const cellsAll = wf(scene, 2, 'four unit');
  const cornerRed = wf(scene, 3, 'corners');
  const m5 = sq(scene, 4, 'four minus two leaves two');
  const m6 = sq(scene, 5, 'four one');
  const m7a = sq(scene, 6, 'three');
  const m7b = sq(scene, 6, 'two plus four times three', 'in all');
  const m2 = sq(scene, 2, 'five four');
  const end = lineEnd(scene, 7);
  const farStart = wf(scene, 5, 'their far end');
  const cells: Cell[] = [
    ...[...FT_MID, ...TR_MID, ...TL_MID, ...FL_MID, ...FR_MID].map((c): Cell => ({ c, color: AMB, start: cellsAll, ring: c === undefined ? 0 : end })),
    ...CORNERS.map((c): Cell => ({ c, color: AMB, start: cellsAll, end: cornerRed })),
    ...CORNERS.map((c): Cell => ({ c, color: RED, start: cornerRed, x: true })),
  ];
  const farEnds: P3[] = [[0, 3, 3], [3, 3, 3], [0, 0, 0], [3, 0, 0]];
  const cells2 = cells.map((cl) => (farEnds.some((q) => q.join() === cl.c.join()) ? { ...cl, ring: farStart } : cl));
  return (
    <>
      <Cube n={4} pose={BIG} paint={PAINTED} cells={cells2} />
      <Edges pose={BIG} lines={[
        { a: E_FT[0], b: E_FT[1], color: AMB, start: aEdge, end: cellsAll },
        { a: E_TL[0], b: E_TL[1], color: AMB, start: tl, end: cellsAll },
        { a: E_TR[0], b: E_TR[1], color: AMB, start: tr, end: cellsAll },
        { a: E_FL[0], b: E_FL[1], color: AMB, start: fl, end: cellsAll },
        { a: E_FR[0], b: E_FR[1], color: AMB, start: fr, end: cellsAll },
      ]} />
      {/* left column */}
      <Win from={0} to={L(3)}>
        <EqSplit x={60} y={170} parts={[[W('top – left'), tl]]} size={60} />
        <EqSplit x={60} y={245} parts={[[W('top – right'), tr]]} size={60} />
        <EqSplit x={60} y={320} parts={[[W('top – front'), tf]]} size={60} />
        <EqSplit x={60} y={395} parts={[[W('front – left'), fl]]} size={60} />
        <EqSplit x={60} y={470} parts={[[W('front – right'), fr]]} size={60} />
        <Label x={60} y={545} center={false} start={wf(scene, 2, 'never')} end={L(3)} size={52} color={GREY}>left – right: opposite</Label>
        <EqSplit x={60} y={620} parts={[[T`5 \text{ edges}`, m2[0]], [T`\times 4 \text{ cubes}`, m2[1]]]} size={60} />
      </Win>
      <Label x={560} y={300} start={wf(scene, 3, 'three')} end={L(4) + 400} size={52} color={RED} weight={900} center>3 faces</Label>
      <Label x={1440} y={300} start={wf(scene, 3, 'three', 0, 6)} end={L(4) + 400} size={52} color={RED} weight={900} center>3 faces</Label>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={60} y={200} parts={[[T`4`, m5[0]], [T`- 2`, m5[2]], [T`= 2`, m5[4]]]} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={60} y={200} parts={[[T`4 \text{ edges}`, m6[0]], [T`\text{lose } 1`, m6[1]]]} />
        <Label x={1500} y={430} start={farStart + 8} size={52} color={AMB} weight={900} w={380} center>touches bare face: still 2</Label>
      </Win>
      <Win from={L(6)} to={INF}>
        <EqSplit x={60} y={200} parts={[[T`4 - 1 =`, m7a[0] - 12], [T`3`, m7a[0]]]} />
        <EqSplit x={60} y={300} parts={[[T`2`, m7b[0]], [T`+ 4`, m7b[1]], [T`\times 3`, m7b[3]], [T`= 14`, L(7)]]} lastColor={OK} />
      </Win>
      <ChoiceRow x={30} y={745} size={48} greenAt={end} />
      <Confetti x={1560} y={460} start={end} seed={14} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count painted squares ----------
const DOTS = 44;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const pose: Pose = { a: 63, ox: 110, oy: 690 };
  const m1 = sq(scene, 0, 'four sixteen sixty-four');
  const m2 = sq(scene, 1, 'sixty-four eighteen forty-six');
  const m3 = sq(scene, 2, 'two three six forty-four fifty-eight');
  const m4 = sq(scene, 3, 'uses forty-four fourteen');
  const m5 = wf(scene, 4, 'fourteen');
  const lp = (c: P3): [number, number] => pt(pose, [c[0] + 0.5, c[1] + 0.5, c[2] + (c[0] === 3 && c[1] === 3 && c[2] === 0 ? 0 : 0)]);
  void lp;
  // leftover dots fly onto the amber cells
  const targets = AMBER14.map((c): [number, number] => {
    const front = c[2] === 0;
    const top = !front && c[1] === 3;
    const p3: P3 = front ? [c[0] + 0.5, c[1] + 0.5, 0] : top ? [c[0] + 0.5, c[1] + 1, c[2] + 0.5] : [4, c[1] + 0.5, c[2] + 0.5];
    return pt(pose, p3);
  });
  const fly = ease(f, m5, 36);
  const cornerDots = (c: P3) => {
    const [cx, cy] = pt(pose, [c[0] + 0.5, c[1] + 0.5, 0]);
    return [-16, 0, 16].map((d, i) => <circle key={i} cx={cx + d} cy={cy} r={6} fill="#fff" />);
  };
  const dotAt = (i: number): [number, number] => [1500 + (i % 4) * 34, 250 + Math.floor(i / 4) * 34];
  const dots44Start = L(3) + 4;
  const cells: Cell[] = [
    ...CORNERS.map((c): Cell => ({ c, color: RED, start: m3[0] })),
    ...AMBER14.map((c): Cell => ({ c, color: AMB, start: m5 + 34 })),
  ];
  return (
    <>
      <Cube n={4} pose={pose} paint={PAINTED} cells={cells} />
      <Outline pose={pose} face={faceOf(4, 'left')} color={VIO} start={0} fill={VIO} />
      {/* counts on the faces */}
      <Svg>
        {FACE_KEYS.map((k, i) => {
          const q = quads([0, 4, 0, 4, 0, 4])[k];
          const ps = q.map((p3) => pt(pose, p3));
          const cx = ps.reduce((s, p) => s + p[0], 0) / 4, cy = ps.reduce((s, p) => s + p[1], 0) / 4;
          const st = wf(scene, 0, 'sixteen') + i * 8;
          const o = ease(f, st, 8) * (1 - ease(f, L(1), 10));
          return <text key={k} x={cx} y={cy + 17} textAnchor="middle" fontSize={52} fontWeight={900} fill="#fff" stroke={VIO} strokeWidth={2} opacity={o} fontFamily="Nunito, sans-serif">16</text>;
        })}
        {f >= m3[0] && <g opacity={ease(f, m3[0], 8)}>{CORNERS.map((c, i) => <g key={i}>{cornerDots(c)}</g>)}</g>}
        {/* 44 dots, then 14 leftover dots */}
        {Array.from({ length: DOTS }, (_, i) => {
          const s = dots44Start + i * 1.4;
          if (f < s) return null;
          const [x, y] = dotAt(i);
          const done = ease(f, s + 12, 8);
          return <circle key={i} cx={x} cy={y} r={13} fill={done > 0.5 ? VIO : '#c9cfdc'} opacity={ease(f, s, 6) * (1 - ease(f, L(5) - 8, 8))} />;
        })}
        {Array.from({ length: 14 }, (_, i) => {
          if (f < m4[2]) return null;
          const [bx, by] = [1450 + (i % 7) * 34, 740 + Math.floor(i / 7) * 34];
          const [tx, ty] = targets[i];
          const k = f < m5 ? 0 : fly;
          const o = f >= L(5) ? 0 : 1;
          return <circle key={i} cx={bx + (tx - bx) * k} cy={by + (ty - by) * k + Math.sin(Math.PI * k) * 70} r={f < m5 ? 13 : 15} fill={f < m5 ? AMB : OK} stroke="#fff" strokeWidth={2} opacity={ease(f, m4[2], 6) * o} />;
        })}
      </Svg>
      <Win from={0} to={L(5)}>
        <EqSplit x={640} y={170} parts={[[T`4`, m1[0]], [T`\times 16`, m1[1]], [T`= 64 \text{ squares}`, m1[2]]]} size={60} />
        <EqSplit x={640} y={255} parts={[[T`64 - 18`, m2[0]], [T`= 46`, m2[2]], [W('cubes with paint'), m2[2] + 8]]} size={60} />
        <EqSplit x={640} y={340} parts={[[T`2 \times 3`, m3[0]], [T`= 6 \text{ squares}`, m3[2]]]} size={60} />
        <EqSplit x={640} y={425} parts={[[T`46 - 2`, wf(scene, 2, 'forty-four', 0, -26)], [T`= 44 \text{ cubes}`, m3[3]]]} size={60} />
        <EqSplit x={640} y={510} parts={[[T`64 - 6`, wf(scene, 2, 'fifty-eight', 0, -24)], [T`= 58 \text{ squares}`, m3[4]]]} size={60} />
        <EqSplit x={640} y={595} parts={[[T`58 - 44`, m4[1] - 10], [T`= 14`, m4[2]], [W('left over'), m4[2] + 10]]} size={60} lastColor={OK} />
      </Win>
      <Win from={L(5)} to={INF}>
        <Card x={560} y={220} w={1250} h={330} start={0} color={VIO} />
        <Label x={1185} y={260} start={L(5) + 6} size={64} weight={900} color={VIO} w={1150} center>Pick this when edges are hard to picture</Label>
        <Label x={1185} y={430} start={wf(scene, 5, 'squares just')} size={60} weight={800} w={1150} center>Squares just add up</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const thumb: Pose = { a: 48, ox: 150, oy: 560 };
  const RX = 640;
  const t1 = sq(scene, 1, 'twenty five four three');
  const t2 = sq(scene, 2, 'six twenty six fourteen', 'take');
  const t3 = sq(scene, 3, 'twenty-four six twelve two');
  const t4 = sq(scene, 4, 'two two two eight eighteen');
  const t5 = sq(scene, 5, 'sixteen two four four');
  const t6 = sq(scene, 6, 'two two four sixteen eighteen', 'but then');
  const mids: Cell[] = [];
  const edgeMid = (cs: P3[], start: number, color = AMB) => cs.forEach((c) => mids.push({ c, color, start }));
  // L2: five edges, corners included; ×3 badges
  edgeMid([...FT_MID, ...TR_MID, ...TL_MID, ...FL_MID, ...FR_MID], t1[1], AMB);
  const corners2 = CORNERS.map((c): Cell => ({ c, color: RED, start: t1[3] }));
  // L4: all six faces painted: the visible middles of each edge (2 per edge)
  const mids4: Cell[] = [[1, 3, 0], [2, 3, 0], [3, 3, 1], [3, 3, 2], [0, 3, 1], [0, 3, 2], [0, 1, 0], [0, 2, 0], [3, 1, 0], [3, 2, 0], [3, 1, 3], [3, 2, 3]].map((c) => ({ c: c as P3, color: AMB, start: t3[2] }));
  return (
    <>
      <Card x={90} y={150} w={1740} h={670} start={0} />
      {/* thumbnails */}
      <Cube n={4} pose={thumb} q end={L(1)} start={0} />
      <Cube n={4} pose={thumb} paint={PAINTED} cells={[...mids, ...corners2]} start={L(1)} end={L(3)} />
      <Cube n={4} pose={thumb} paint={PAINTED} cells={mids4} start={L(3)} end={L(5)} />
      <Cube n={4} pose={thumb} paint={{ front: L(5), right: L(5) }} start={L(5)} />
      <Edges pose={thumb} lines={[
        { a: [0, 0, 0], b: [0, 4, 0], color: AMB, start: t5[2], w: 8 },
        { a: [4, 0, 0], b: [4, 4, 0], color: AMB, start: t5[2] + 4, w: 8 },
        { a: [4, 0, 4], b: [4, 4, 4], color: AMB, start: t5[2] + 8, w: 8 },
        { a: [0, 0, 4], b: [0, 4, 4], color: AMB, start: t5[2] + 12, w: 8, dash: '12 8' },
      ]} />
      {[[0.5, 4, 0.5], [3.5, 4, 0.5]].map((c, i) => <Label key={i} x={pt(thumb, c as P3)[0]} y={pt(thumb, c as P3)[1] - 75} start={t1[3]} end={L(3)} size={52} color={RED} weight={900} center>×3</Label>)}
      <Label x={thumb.ox + 140} y={620} start={t4[0]} end={L(5)} size={52} color={C.muted} weight={900}>all 6 painted</Label>
      {/* L1 */}
      <Chip x={RX} y={190} start={0} end={L(1)} color={RED} size={60}>18</Chip>
      <Label x={RX} y={300} center={false} start={wf(scene, 0, 'number of')} end={L(1)} size={52} color={C.ink}>the bare cubes: given, not asked</Label>
      {/* L2 */}
      <Chip x={RX} y={190} start={t1[0] - 4} end={L(3)} color={RED} size={60}>20</Chip>
      <EqSplit x={RX} y={310} end={L(2)} parts={[[T`5`, t1[1]], [T`\times 4`, t1[2]], [T`= 20`, t1[2] + 14]]} />
      <Label x={RX} y={410} center={false} start={wf(scene, 1, 'counts each')} end={L(2)} size={52} color={RED} w={1100}>each corner cube counted 3 times, once per edge</Label>
      {/* L3 */}
      <EqSplit x={RX} y={310} end={L(3)} parts={[[T`20`, t2[1]], [T`- 6`, t2[2]], [T`= 14`, t2[3]]]} lastColor={OK} />
      <Label x={RX} y={410} center={false} start={wf(scene, 2, 'those corners')} end={L(3)} size={52} color={RED}>corners should not count at all</Label>
      {/* L4 */}
      <Chip x={RX} y={190} start={t3[0] - 4} end={L(5)} color={RED} size={60}>24</Chip>
      <Label x={RX} y={300} center={false} start={t3[0] + 40} end={L(4)} size={52}>if all 6 faces were painted</Label>
      <EqSplit x={RX} y={400} end={L(4)} parts={[[T`12`, t3[2]], [T`\times 2`, t3[3]], [T`= 24`, t3[3] + 14]]} />
      {/* L5 */}
      <EqSplit x={RX} y={310} end={L(5)} parts={[[T`2 \times 2 \times 2`, t4[0]], [T`= 8`, t4[3]]]} />
      <Label x={RX} y={410} center={false} start={t4[4]} end={L(5)} size={60} color={RED} weight={900}>bare cubes ≠ 18</Label>
      {/* L6 */}
      <Chip x={RX} y={190} start={t5[0] - 4} color={RED} size={60}>16</Chip>
      <Label x={RX} y={300} center={false} start={t5[1]} end={L(6)} size={52}>if the 2 bare faces were opposite</Label>
      <EqSplit x={RX} y={400} end={L(6)} parts={[[T`4`, t5[2]], [T`\times 4`, t5[3]], [T`= 16`, t5[3] + 14]]} />
      {/* L7 */}
      <EqSplit x={RX} y={310} parts={[[T`2 \times 2 \times 4`, t6[0]], [T`= 16`, t6[3]]]} />
      <Label x={RX} y={410} center={false} start={t6[4]} size={60} color={RED} weight={900}>bare cubes ≠ 18</Label>
      <ChoiceRow x={RX} y={720} size={48} cross={{ 2: wf(scene, 0, 'eighteen'), 3: t2[1], 4: t4[4], 1: t6[3] }} />
    </>
  );
};

// ---------- variant ----------
const V5: Pose = { a: 72, ox: 110, oy: 770 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Cube n={5} pose={V5} q />
    <Label x={800} y={160} start={0} center={false} size={56} color={GRN} weight={900}>Your turn!</Label>
    <div style={{ position: 'absolute', left: 800, top: 240, width: 1080, fontSize: 52, fontWeight: 700, lineHeight: 1.35, background: C.card, borderRadius: 28, padding: '14px 36px', boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <V1 scene={scene} />
    </div>
  </>
);
const V1: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'five by five', 0, -2);
  const b = wf(scene, 1, 'exactly');
  return (
    <>
      <div style={{ opacity: ease(f, wf(scene, 0, 'some') - 4, 10) }}>
        Some of the faces of a {mk(a, '5 × 5 × 5')} cube are painted. Then it is cut into unit cubes.
      </div>
      <div style={{ opacity: ease(f, b - 4, 10), marginTop: 10 }}>
        {mk(b, 'Exactly 36 have no paint')}. How many unit cubes have {mk(wf(scene, 1, 'exactly two'), 'exactly two painted faces')}?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 900, fontSize: 48, fontWeight: 700, lineHeight: 1.35, background: C.card, borderRadius: 28, padding: '14px 36px', boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Some of the faces of a 5 × 5 × 5 cube are painted. Then it is cut into unit cubes. Exactly 36 have no paint. How many unit cubes have exactly two painted faces?
    </div>
    <Cube n={5} pose={{ a: 48, ox: 1000, oy: 700 }} q />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const n = 5;
  const pose = V5;
  const end = lineEnd(scene, 6);
  const v1 = sq(scene, 0, 'five four three thirty-six three three four');
  const v2 = sq(scene, 1, 'two both one five');
  const v3 = sq(scene, 2, 'eight four four');
  const v4 = sq(scene, 3, 'five two three four three twelve');
  const v5 = sq(scene, 4, 'four four four sixteen', 'only');
  const tags = sq(scene, 1, 'both one', 'directions');
  const edgeAmb = (a: P3, b: P3, s: number): EdgeLine => ({ a, b, color: AMB, start: s, w: 12 });
  const topMid: P3[] = [];
  for (let i = 1; i <= 3; i++) topMid.push([i, 4, 0], [4, 4, i], [0, 4, i], [i, 4, 4]);
  const topCells: Cell[] = [[1, 4, 0], [2, 4, 0], [3, 4, 0]].map((c) => ({ c: c as P3, color: AMB, start: v4[3] }));
  const topCorners: Cell[] = [[0, 4, 0], [4, 4, 0]].map((c) => ({ c: c as P3, color: RED, start: v4[1], x: true }));
  const sideAll: Cell[] = [[4, 4, 1], [4, 4, 2], [4, 4, 3], [0, 4, 1], [0, 4, 2], [0, 4, 3], [1, 4, 4], [2, 4, 4], [3, 4, 4]].map((c) => ({ c: c as P3, color: AMB, start: v4[5] }));
  const vert: Cell[] = [0, 1, 2, 3].flatMap((j) => ([[0, j, 0], [4, j, 0], [4, j, 4]] as P3[]).map((c) => ({ c, color: AMB, start: v5[0] })));
  const vtop: Cell[] = ([[0, 4, 0], [4, 4, 0], [4, 4, 4]] as P3[]).map((c) => ({ c, color: RED, start: wf(scene, 4, 'only'), x: true }));
  void topMid;
  void n;
  return (
    <>
      <Cube n={5} pose={pose} paint={{ front: v2[3] - 20, top: v2[3] - 14, right: v2[3] - 8 }} cells={[...topCells, ...topCorners, ...sideAll, ...vert, ...vtop]} q={false} />
      <Outline pose={pose} face={faceOf(5, 'bottom')} color={GREY} start={v2[3] + 20} />
      <Label x={pose.ox + 270} y={775} start={v2[3] + 30} size={52} color={GREY} weight={900}>bottom: bare</Label>
      <Edges pose={pose} lines={[
        edgeAmb([0, 5, 0], [5, 5, 0], v3[1] + 4), edgeAmb([5, 5, 0], [5, 5, 5], v3[1] + 10), edgeAmb([0, 5, 0], [0, 5, 5], v3[1] + 16), edgeAmb([0, 5, 5], [5, 5, 5], v3[1] + 22),
        edgeAmb([0, 0, 0], [0, 5, 0], v3[2] + 4), edgeAmb([5, 0, 0], [5, 5, 0], v3[2] + 10), edgeAmb([5, 0, 5], [5, 5, 5], v3[2] + 16),
        { ...edgeAmb([0, 0, 5], [0, 5, 5], v3[2] + 22), dash: '14 10' },
      ].map((e) => ({ ...e, end: v4[0] }))} />
      {/* L1-L2 */}
      <Win from={0} to={L(2)}>
        <Chip x={830} y={175} start={v1[0]} color={VIO} soft size={56}>5</Chip>
        <Chip x={940} y={175} start={v1[1]} color={VIO} soft size={56}>4</Chip>
        <Chip x={1050} y={175} start={v1[2]} color={VIO} soft size={56}>3</Chip>
        <EqSplit x={830} y={290} parts={[[T`3`, v1[4]], [T`\times 3`, v1[5]], [T`\times 4`, v1[6]], [T`= 36`, v1[6] + 16]]} />
        <EqSplit x={830} y={400} parts={[[W('3  both ends'), tags[0]]]} size={52} color={VIO} />
        <EqSplit x={830} y={470} parts={[[W('3  both ends'), tags[0] + 12]]} size={52} color={VIO} />
        <EqSplit x={830} y={540} parts={[[W('4  one end'), tags[1]]]} size={52} color={VIO} />
        <EqSplit x={830} y={640} parts={[[T`5 \text{ painted faces}`, v2[3]]]} lastColor={OK} />
      </Win>
      {/* L3-L7 */}
      <Win from={L(2)} to={INF}>
        <EqSplit x={830} y={170} parts={[[T`4 + 4`, v3[1]], [T`= 8 \text{ edges}`, v3[2] + 24]]} />
        <EqSplit x={830} y={260} parts={[[T`5 - 2`, v4[0]], [T`= 3`, v4[2]]]} />
        <EqSplit x={830} y={345} parts={[[T`4`, v4[3]], [T`\times 3`, v4[4]], [T`= 12`, v4[5]]]} />
        <EqSplit x={830} y={450} parts={[[T`5 - 1`, wf(scene, 4, 'only')], [T`= 4`, v5[0]]]} />
        <EqSplit x={830} y={535} parts={[[T`4`, v5[1]], [T`\times 4`, v5[2]], [T`= 16`, v5[3]]]} />
        <EqSplit x={830} y={650} parts={[[T`12`, at(scene, 5)], [T`+ 16`, at(scene, 5, 0.12)], [T`= 28`, L(6)]]} lastColor={OK} size={72} />
      </Win>
      <Confetti x={1560} y={620} start={end} seed={28} />
      <Badge x={1620} y={620} value="28" start={end} />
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
        <Card x={160} y={190} w={1600} h={200} start={wf(scene, 0, 'the big')} color={GRN} />
        <Label x={220} y={230} center={false} start={wf(scene, 0, 'the big')} size={60} weight={900} color={GRN}>1</Label>
        <Label x={300} y={230} center={false} start={wf(scene, 0, 'the big')} size={56} weight={800} w={1400}>Bare box → which faces are painted</Label>
        <Card x={160} y={450} w={1600} h={290} start={L2} color={VIO} />
        <Label x={220} y={490} center={false} start={L2} size={60} weight={900} color={VIO}>2</Label>
        <Label x={300} y={490} center={false} start={wf(scene, 1, 'then count')} size={56} weight={800} w={1400}>Count the edges where 2 painted faces meet, minus the corners where 3 meet</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Next time you stack some blocks, imagine painting just a few sides. See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-faces': Faces,
  'sol1-edges': EdgesScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 4x4x4 cube, the top face half painted, other faces "?" marks. No answer, no choices.
export const Thumb: React.FC = () => {
  const pose: Pose = { a: 84, ox: 60, oy: 520 };
  const q = quads([0, 4, 0, 4, 0, 4]);
  const topHalf: P3[] = [[0, 4, 0], [2.2, 4, 0], [2.2, 4, 4], [0, 4, 4]];
  const ctr = (v: P3[]) => {
    const ps = v.map((u) => pt(pose, u));
    return [ps.reduce((s, u) => s + u[0], 0) / 4, ps.reduce((s, u) => s + u[1], 0) / 4];
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Not All', <span key="u" style={{ color: VIO }}>Six!</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} style={{ position: 'absolute', left: -30, top: 40 }}>
          <g transform="translate(0,-30)">
            <BoxSvg pose={pose} box={[0, 4, 0, 4, 0, 4]} stroke="#8d96ab" sw={6} />
            <polygon points={pts(pose, topHalf)} fill={VIO} fillOpacity={0.75} />
            <polygon points={pts(pose, q.top)} fill="none" stroke="#8d96ab" strokeWidth={6} strokeLinejoin="round" />
            {(['front', 'right'] as const).map((k) => {
              const c0 = ctr(q[k]);
              return <text key={k} x={c0[0]} y={c0[1] + 44} textAnchor="middle" fontSize={130} fontWeight={900} fill="#aab2c4" fontFamily="Nunito, sans-serif">?</text>;
            })}
          </g>
        </svg>
        <div style={{ position: 'absolute', right: 0, bottom: 10, background: AMB, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>? painted</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
