import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-random-lengths-close-up';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not there. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the unit cube (oblique projection, maths axes, z up) ----------
type V3 = [number, number, number];
type Map = (v: V3) => Pt;
/** P(x,y,z) = (ox + 380x + 190y, oy - 380z - 140y), all times s. */
const mk = (ox: number, oy: number, s = 1): Map => (v) => [ox + (380 * v[0] + 190 * v[1]) * s, oy - (380 * v[2] + 140 * v[1]) * s];
const M1 = mk(560, 780);

const FZ: V3[] = [[0, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]];
const FX: V3[] = [[1, 0, 0], [0, 0, 0], [1, 1, 0], [1, 0, 1]];
const FY: V3[] = [[0, 1, 0], [0, 0, 0], [1, 1, 0], [0, 1, 1]];
const FOURTH: V3[] = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
const GOOD: V3[] = [[0, 0, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1]];
const RED = C.red;
const VIO = C.violet;
const GRN = C.primary;
const DGRN = '#08966a';

const CORNERS: V3[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
const EDGES: [V3, V3][] = [];
CORNERS.forEach((a, i) =>
  CORNERS.forEach((b, j) => {
    if (j > i && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) === 1) EDGES.push([a, b]);
  }),
);
const isHidden = (a: V3, b: V3) => (a[0] === 0 && a[1] === 1 && a[2] === 0) || (b[0] === 0 && b[1] === 1 && b[2] === 0);

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const path = (pts: Pt[]) => `M ${pts.map((q) => q.join(' ')).join(' L ')} Z`;

const CubeWire: React.FC<{ m: Map; o?: number; color?: string; w?: number }> = ({ m, o = 1, color = C.ink, w = 6 }) => (
  <g opacity={o}>
    {EDGES.map(([a, b], i) => (
      <Seg key={i} a={m(a)} b={m(b)} color={color} w={w} dash={isHidden(a, b) ? '14 11' : undefined} o={isHidden(a, b) ? 0.55 : 1} />
    ))}
  </g>
);

const Axes: React.FC<{ m: Map; o?: number }> = ({ m, o = 1 }) => {
  const x = m([1, 0, 0]);
  const y = m([1, 1, 0]);
  const z = m([0, 0, 1]);
  const k = (m([1, 0, 0])[0] - m([0, 0, 0])[0]) / 380;
  return (
    <>
      <Lbl p={[x[0] + 46 * k + 6, x[1] + 28]} text="x" color={C.blue} o={o} />
      <Lbl p={[y[0] + 44, y[1] - 8]} text="y" color={VIO} o={o} />
      <Lbl p={[z[0] - 42, z[1] + 4]} text="z" color={C.amber} o={o} />
    </>
  );
};

const FACES = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
/** A translucent tetrahedron: 4 faces + 6 edges. */
const Tet: React.FC<{ m: Map; v: V3[]; color: string; fill?: number; edge?: number; draw?: number; w?: number }> = ({ m, v, color, fill = 0.2, edge = 1, draw = 1, w = 6 }) => {
  if (draw <= 0) return null;
  const p = v.map(m);
  return (
    <g>
      {FACES.map((f, i) => (
        <path key={i} d={`M ${f.map((j) => p[j].join(' ')).join(' L ')} Z`} fill={color} opacity={fill * Math.min(1, draw * 1.4)} />
      ))}
      {[[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([a, b], i) => (
        <line key={i} x1={p[a][0]} y1={p[a][1]} x2={p[b][0]} y2={p[b][1]} stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} opacity={edge} />
      ))}
    </g>
  );
};

const centroid = (m: Map, v: V3[]): Pt => {
  const p = v.map(m);
  return [p.reduce((a, q) => a + q[0], 0) / v.length, p.reduce((a, q) => a + q[1], 0) / v.length];
};

const Tag: React.FC<{ p: Pt; text?: string; color: string; o: number }> = ({ p, text = '1/6', color, o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0] - 80, top: p[1] - 40, width: 160, height: 80, borderRadius: 24, background: C.card, border: `5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', fontSize: 54, fontWeight: 900, color }}>
      {text}
    </div>
  );

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1240, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; out?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Note: React.FC<{ y: number; start: number; color?: string; out?: number; x?: number; w?: number; size?: number; children: React.ReactNode }> = ({ y, start, color = C.muted, out, x = 1240, w = 640, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: (fadeUp(f, start).opacity as number) * o }}>
      {children}
    </Text>
  );
};

const BigCheck: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={46} fill={C.primary} />
      <path d={`M ${p[0] - 22} ${p[1] + 2} L ${p[0] - 6} ${p[1] + 18} L ${p[0] + 24} ${p[1] - 16}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** A wrong-choice card; from `strike` a dark line crosses out the wrong idea (the note), not the true equation. */
const Card: React.FC<{ y: number; letter: string; tex: string; note: string; start: number; out?: number; strike?: number }> = ({ y, letter, tex, note, start, out, strike }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1240, top: y, width: 620, height: 250, borderRadius: 26, background: C.card, border: `6px solid ${RED}`, display: 'flex', alignItems: 'center', gap: 26, padding: '0 26px', boxSizing: 'border-box', transform: s.transform, opacity: o, boxShadow: '0 8px 26px rgba(239,67,67,0.14)' }}>
      <div style={{ width: 68, height: 68, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={56} color={RED} />
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 4, position: 'relative', width: 'fit-content' }}>
          {note}
          {strike !== undefined && <div style={{ position: 'absolute', left: -6, top: 32, height: 8, borderRadius: 4, background: C.ink, width: `calc(${ease(f, strike, 12) * 100}% + 12px)`, opacity: 0.85 * ease(f, strike, 3) }} />}
        </div>
      </div>
    </div>
  );
};

// ---------- the three bars ----------
const BARS: V3 = [0.62, 0.45, 0.72]; // x, y, z as fractions of the unit
const BCOL = [C.blue, VIO, C.amber];
const BN = ['x', 'y', 'z'];
const triSegs = (ax: number, ay: number, u: number): [Pt, Pt][] => {
  const [a, b, c] = BARS.map((t) => t * u);
  const A: Pt = [ax, ay];
  const B: Pt = [ax + c, ay];
  const cx = (b * b + c * c - a * a) / (2 * c);
  const Cc: Pt = [ax + cx, ay - Math.sqrt(b * b - cx * cx)];
  return [[B, Cc], [A, Cc], [A, B]];
};

// ---------- the question card (shared by question, asked and the pause) ----------
const MarkIf: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; m1?: number; m2?: number }> = ({ x = 100, y = 150, w = 1020, m1, m2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Three real numbers are chosen at random between <Tex tex="0" size={52} /> and <Tex tex="1" size={52} />, <MarkIf on={m1}>independently</MarkIf>. What is the probability that they are the <MarkIf on={m2}>side lengths of a triangle</MarkIf>?
    </div>
  );
};
const CHOICE_TEX = ['\\dfrac14', '\\dfrac13', '\\dfrac12', '\\dfrac23', '\\dfrac56'];
const QChoices: React.FC<{ y: number; start?: (i: number) => number }> = ({ y, start = () => 0 }) => (
  <Choices x={100} y={y} start={start} items={CHOICE_TEX.map((t) => <Tex key={t} tex={t} size={64} />)} />
);

// ---------- scenes ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const th = ((85 - 35 * ease(f, 0, 150)) * Math.PI) / 180;
  const A: Pt = [400, 720];
  const B: Pt = [1200, 720];
  const tx: Pt = [A[0] + 500 * Math.cos(th), A[1] - 500 * Math.sin(th)];
  const ty: Pt = [B[0] - 450 * Math.cos(th), B[1] - 450 * Math.sin(th)];
  return (
    <Stage>
      <Seg a={A} b={B} color={C.amber} w={28} />
      <Seg a={A} b={tx} color={C.blue} w={28} />
      <Seg a={B} b={ty} color={VIO} w={28} />
      <Dot p={A} color={C.ink} r={14} />
      <Dot p={B} color={C.ink} r={14} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} m1={wf(scene, 2, 'independently')} m2={wf(scene, 3, 'side lengths')} />
    <QChoices y={620} start={(i) => 20 + 4 * i} />
  </>
);

const MA = mk(1250, 785, 0.85);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 1, 'point');
  const fly = ease(f, t0, 34);
  const P = MA(BARS);
  const from: Pt = [1470, 235];
  const pos: Pt = [from[0] + (P[0] - from[0]) * fly, from[1] + (P[1] - from[1]) * fly];
  const drop = ease(f, t0 + 36, 16);
  const fl = MA([BARS[0], BARS[1], 0]);
  const xa = MA([BARS[0], 0, 0]);
  const ya = MA([0, BARS[1], 0]);
  const bu = 440;
  const bx = 1290;
  const by = [170, 235, 300];
  const cube = ease(f, wf(scene, 1, 'one point'), 12);
  return (
    <>
      <QCard y={130} />
      <QChoices y={490} />
      <Stage>
        {BARS.map((t, i) => (
          <g key={i} opacity={ease(f, wf(scene, 0, 'call'), 10)}>
            <Seg a={[bx, by[i]]} b={[bx + t * bu, by[i]]} color={BCOL[i]} w={22} />
            <Lbl p={[bx - 36, by[i]]} text={BN[i]} color={BCOL[i]} o={ease(f, wf(scene, 0, BN[i]), 8)} />
          </g>
        ))}
        <CubeWire m={MA} o={cube} />
        <Axes m={MA} o={cube} />
        <Seg a={P} b={fl} color={C.muted} w={5} dash="10 8" o={drop} />
        <Seg a={fl} b={xa} color={C.blue} w={5} dash="10 8" o={drop} />
        <Seg a={fl} b={ya} color={VIO} w={5} dash="10 8" o={drop} />
        <Dot p={xa} color={C.blue} r={9} o={drop} />
        <Dot p={ya} color={VIO} r={9} o={drop} />
        <Dot p={pos} color={C.red} r={16} o={fly > 0 ? 1 : 0} />
        <Lbl p={[P[0] - 112, P[1] + 4]} text="(x, y, z)" color={C.ink} o={ease(f, t0 + 60, 10)} />
      </Stage>
      <Eq x={100} y={688} size={50} start={wf(scene, 2, 'volume')} tex={'\\text{probability} = \\text{volume of the good part}'} />
      <Eq x={100} y={762} size={50} start={wf(scene, 2, 'whole')} tex={'\\text{whole cube} = 1'} />
    </>
  );
};

const MP = mk(985, 740, 0.4);
const Pause = (seconds: number, fig: 'cube' | 'variant'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {fig === 'cube' ? (
        <>
          <QCard y={130} />
          <QChoices y={530} />
          <Stage>
            <CubeWire m={MP} />
            <Axes m={MP} />
          </Stage>
        </>
      ) : (
        <>
          <VCard y={130} />
          <Stage>
            <VBars x0={200} y0={600} u={500} f={f} />
          </Stage>
        </>
      )}
      <Countdown scene={scene} seconds={seconds} x={1500} y={600} tick={TICK} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = ease(f, 6, 30);
  const failIn = ease(f, wf(scene, 2, 'fails'), 16);
  const fade = 1 - failIn;
  const zl = 440;
  const xl = 170;
  const yl = 170;
  const by = 560;
  const fin = triSegs(110, 600, 560);
  const bars = fin.map(([f0, f1], i) => {
    const len = BARS[i] * 560;
    const s0: Pt = [110, 330 + i * 70];
    const s1: Pt = [110 + len, 330 + i * 70];
    return [[s0[0] + (f0[0] - s0[0]) * snap, s0[1] + (f0[1] - s0[1]) * snap], [s1[0] + (f1[0] - s1[0]) * snap, s1[1] + (f1[1] - s1[1]) * snap]] as [Pt, Pt];
  });
  const labs: Pt[] = bars.map(([a, b], i) => {
    const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return i === 0 ? [mid[0] + 36, mid[1] - 40] : i === 1 ? [mid[0] - 42, mid[1] - 28] : [mid[0], mid[1] + 44];
  });
  return (
    <>
      <Stage>
        <g opacity={fade}>
          {bars.map(([a, b], i) => (
            <g key={i}>
              <Seg a={a} b={b} color={BCOL[i]} w={18} />
              <Lbl p={snap < 0.05 ? [a[0] - 36, a[1]] : labs[i]} text={BN[i]} color={BCOL[i]} />
            </g>
          ))}
        </g>
        <g opacity={failIn}>
          <Seg a={[110, by]} b={[110 + zl, by]} color={C.amber} w={22} />
          <Seg a={[110, by + 80]} b={[110 + xl, by + 80]} color={C.blue} w={22} />
          <Seg a={[110 + xl, by + 80]} b={[110 + xl + yl, by + 80]} color={VIO} w={22} />
          <Seg a={[110 + xl + yl, by + 80]} b={[110 + zl, by + 80]} color={RED} w={8} dash="12 10" o={ease(f, wf(scene, 2, 'other two'), 10)} />
          <Lbl p={[110 + zl / 2, by - 40]} text="z" color={C.amber} />
          <Lbl p={[110 + xl / 2, by + 135]} text="x" color={C.blue} />
          <Lbl p={[110 + xl + yl / 2, by + 135]} text="y" color={VIO} />
        </g>
      </Stage>
      <Text x={110} y={190} w={600} size={50} weight={900} color={C.violet} style={fadeUp(f, wf(scene, 0, 'when'))}>
        When is it a triangle?
      </Text>
      <Eq x={780} y={190} start={wf(scene, 1, 'shorter')} tex="x + y > z" size={60} />
      <Eq x={780} y={300} start={wf(scene, 1, 'other two')} tex="x + z > y" size={60} />
      <Eq x={780} y={410} start={wf(scene, 1, 'added')} tex="y + z > x" size={60} />
      <Eq x={780} y={560} start={wf(scene, 2, 'at least')} tex="z \ge x + y" size={64} color={RED} />
      <Note x={780} y={660} w={1000} color={RED} start={wf(scene, 2, 'fails')}>
        a side too long: it fails
      </Note>
      <Pill x={1240} y={190} color={C.violet} style={{ ...fadeUp(f, wf(scene, 3, 'opposite')), fontSize: 48 }}>
        Work with the opposite
      </Pill>
      <Note x={1240} y={310} w={600} start={wf(scene, 3, 'take')} color={C.ink}>
        find when it fails, then take that away
      </Note>
    </>
  );
};

// the three pieces' tags sit apart so they never overlap
const TZ: Pt = [700, 440];
const TY: Pt = [745, 570];
const TX: Pt = [980, 700];

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dz = ease(f, wf(scene, 0, 'corner'), 32);
  const dx = ease(f, wf(scene, 4, 'x at least'), 28);
  const dy = ease(f, wf(scene, 4, 'y at least'), 28);
  const top = [M1([0, 0, 1]), M1([1, 0, 1]), M1([0, 1, 1])];
  const tIn = wf(scene, 1, 'top');
  const topShow = ease(f, tIn, 14) * (1 - ease(f, at(scene, 2, 0.05), 14));
  const legs = ease(f, wf(scene, 1, 'legs'), 10) * (1 - ease(f, at(scene, 2, 0.05), 14));
  const hIn = wf(scene, 2, 'pyramid');
  const hgt = ease(f, hIn, 16) * (1 - ease(f, at(scene, 4, 0), 10));
  const p1 = at(scene, 4, 0);
  const sixZ = ease(f, wf(scene, 3, 'one over six'), 10);
  const sixXY = ease(f, wf(scene, 4, 'one over six'), 10);
  return (
    <>
      <Stage>
        <CubeWire m={M1} />
        <Axes m={M1} />
        <Tet m={M1} v={FZ} color={RED} draw={dz} fill={0.2 * (1 - 0.45 * dx)} edge={1 - 0.55 * dx} />
        <Tet m={M1} v={FX} color={RED} draw={dx} fill={0.2 * (1 - 0.45 * dy)} edge={1 - 0.55 * dy} />
        <Tet m={M1} v={FY} color={RED} draw={dy} fill={0.2} />
        <path d={path(top)} fill={C.amber} opacity={0.4 * topShow} />
        <path d={path(top)} fill="none" stroke={C.amber} strokeWidth={10} strokeLinejoin="round" opacity={topShow} />
        <Lbl p={[(top[0][0] + top[1][0]) / 2, top[0][1] - 36]} text="1" color="#b97500" o={legs} />
        <Lbl p={[(top[0][0] + top[2][0]) / 2 - 36, (top[0][1] + top[2][1]) / 2 - 18]} text="1" color="#b97500" o={legs} />
        <Seg a={M1([0, 0, 1])} b={M1([0, 0, 0])} color={C.amber} w={12} o={hgt} />
        <Lbl p={[M1([0, 0, 0.5])[0] + 40, M1([0, 0, 0.5])[1]]} text="1" color="#b97500" o={hgt} />
      </Stage>
      <Eq y={190} start={wf(scene, 0, 'z')} tex="z \ge x + y" color={RED} out={p1} />
      <Eq y={290} start={wf(scene, 1, 'area')} tex={'\\text{area} = \\dfrac12 \\cdot 1 \\cdot 1 = \\dfrac12'} out={p1} />
      <Eq y={455} start={wf(scene, 2, 'height')} tex={'\\text{height} = 1'} out={p1} />
      <EqSplit
        x={1240}
        y={560}
        out={p1}
        parts={[['\\dfrac13', wf(scene, 3, 'one over three')], ['{}\\cdot \\dfrac12', wf(scene, 3, 'base')], ['{}\\cdot 1', wf(scene, 3, 'height')], ['= \\dfrac16', wf(scene, 3, 'one over six')]]}
      />
      <Tag p={TZ} color={RED} o={sixZ} />
      <Eq y={190} start={wf(scene, 4, 'same')} tex={'z \\ge x + y \\;\\Rightarrow\\; 1/6'} color={RED} />
      <Eq y={280} start={wf(scene, 4, 'x at least')} tex={'x \\ge y + z \\;\\Rightarrow\\; 1/6'} color={RED} />
      <Eq y={370} start={wf(scene, 4, 'y at least')} tex={'y \\ge x + z \\;\\Rightarrow\\; 1/6'} color={RED} />
      <Tag p={TX} color={RED} o={sixXY} />
      <Tag p={TY} color={RED} o={sixXY} />
    </>
  );
};

const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const line = ease(f, wf(scene, 2, 'touch'), 12);
  const o2 = pulse(f, wf(scene, 3, 'other'), wf(scene, 3, 'same'));
  const o3 = ease(f, wf(scene, 3, 'same'), 12);
  const lines: [V3, V3][] = [[[0, 0, 0], [0, 1, 1]], [[0, 0, 0], [1, 1, 0]]];
  return (
    <>
      <Stage>
        <CubeWire m={M1} />
        <Axes m={M1} />
        <Tet m={M1} v={FZ} color={RED} fill={0.12} edge={0.9} draw={ease(f, wf(scene, 0, 'z is'), 24)} />
        <Tet m={M1} v={FX} color={RED} fill={0.12} edge={0.9} draw={ease(f, wf(scene, 0, 'x is'), 24)} />
        <Tet m={M1} v={FY} color={RED} fill={0.12} edge={0.9} draw={ease(f, wf(scene, 3, 'other'), 16)} />
        <Seg a={M1([0, 0, 0])} b={M1([1, 0, 1])} color={C.amber} w={18} o={line} />
        {lines.map(([a, b], i) => (
          <Seg key={i} a={M1(a)} b={M1(b)} color={C.amber} w={18} o={Math.max(o2, o3)} />
        ))}
      </Stage>
      <Eq y={190} start={wf(scene, 0, 'z is')} tex="z \ge x + y" color={RED} />
      <Eq y={290} start={wf(scene, 0, 'x is')} tex="x \ge y + z" color={RED} />
      <Eq y={400} start={wf(scene, 1, 'swap')} tex="z \ge (y + z) + y" />
      <Eq y={500} start={wf(scene, 1, 'now')} tex="z \ge z + 2y" />
      <Eq y={610} start={wf(scene, 2, 'zero')} tex="y = 0" color={C.ink} />
      <Pill x={1240} y={720} color={C.muted} style={{ ...fadeUp(f, wf(scene, 2, 'volume')), fontSize: 48 }}>
        shared volume: 0
      </Pill>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ghost = ease(f, wf(scene, 1, 'take'), 20);
  const good = ease(f, wf(scene, 2, 'one over two'), 24);
  const k = 1 - ghost * 0.7;
  const bIn = wf(scene, 2, 'one over two');
  return (
    <>
      <Stage>
        <CubeWire m={M1} />
        <Axes m={M1} />
        {[FZ, FX, FY].map((v, i) => (
          <Tet key={i} m={M1} v={v} color={RED} fill={0.2 * k * (i === 0 ? 1 : 0.7)} edge={k} w={i === 0 ? 6 : 5} />
        ))}
        <Tet m={M1} v={GOOD} color={GRN} draw={good} fill={0.5} edge={0.9} w={8} />
        <Tet m={M1} v={FOURTH} color={GRN} draw={good} fill={0.5} edge={0.9} w={8} />
      </Stage>
      <EqSplit
        x={1240}
        y={200}
        parts={[['3 \\cdot \\dfrac16', wf(scene, 0, 'fails')], ['= \\dfrac36', wf(scene, 0, 'three over six', 2)], ['= \\dfrac12', wf(scene, 0, 'one over two')]]}
        color={RED}
      />
      <Note y={370} start={wf(scene, 0, 'fails')} color={RED}>
        these fail
      </Note>
      <Eq y={480} start={wf(scene, 1, 'one minus')} tex={'1 - \\dfrac12 = {?}'} out={bIn - 4} />
      <Eq y={480} start={bIn} tex={'1 - \\dfrac12 = \\dfrac12'} color={GRN} />
      <Answer x={1720} y={560} value="C" start={lineEnd(scene, 2)} chime={CHIME} />
    </>
  );
};

// ---------- solution 2: the biggest number, a flat square ----------
const SO: Pt = [360, 760];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flat = ease(f, wf(scene, 0, 'flat'), 24);
  const t6 = f - wf(scene, 6, 'every');
  const k = t6 < 0 ? 1 : 1 - 0.3 * Math.abs(Math.sin(t6 / 42)) * (1 - ease(f, at(scene, 7, 0), 20));
  const S = 440 * k;
  const pt = (x: number, y: number): Pt => [SO[0] + S * x, SO[1] - S * y];
  const sq: Pt[] = [pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)];
  const up: Pt[] = [pt(1, 0), pt(1, 1), pt(0, 1)];
  const lo: Pt[] = [pt(0, 0), pt(1, 0), pt(0, 1)];
  const bu = 440;
  const bx = 1300;
  const by = [190, 260, 330];
  const barsOut = 1 - ease(f, wf(scene, 4, 'need'), 10);
  const big = ease(f, wf(scene, 1, 'biggest'), 12);
  const strips = ease(f, wf(scene, 2, 'zero'), 24);
  const diag = ease(f, wf(scene, 4, 'diagonal'), 16);
  const diagLbl = ease(f, wf(scene, 4, 'line'), 10);
  const gr = ease(f, wf(scene, 5, 'above'), 18);
  const rd = ease(f, wf(scene, 5, 'below'), 18);
  const dot = ease(f, wf(scene, 3, 'point'), 12);
  const dp = pt(BARS[0] / BARS[2], BARS[1] / BARS[2]);
  const inFig = 1 - ease(f, wf(scene, 6, 'every'), 6);
  return (
    <>
      <Stage>
        <g opacity={1 - flat}>
          <CubeWire m={M1} o={0.9} />
          <Axes m={M1} />
        </g>
        <g opacity={flat}>
          <path d={path(sq)} fill={C.card} stroke={C.ink} strokeWidth={7} />
          <path d={path(up)} fill={GRN} opacity={0.3 * gr} />
          <path d={path(lo)} fill={RED} opacity={0.22 * rd} />
          <Seg a={pt(0, 0)} b={pt(1, 0)} color={C.blue} w={16} o={strips} />
          <Seg a={pt(0, 0)} b={pt(0, 1)} color={VIO} w={16} o={strips} />
          <Seg a={pt(1, 0)} b={pt(0, 1)} color={DGRN} w={9} o={diag} />
          <Lbl p={[SO[0] + S / 2, SO[1] + 52]} text="z" color={C.amber} />
          <Lbl p={[SO[0] - 50, SO[1] - S / 2]} text="z" color={C.amber} />
          <Lbl p={[SO[0] + S + 46, SO[1]]} text="x" color={C.blue} />
          <Lbl p={[SO[0], SO[1] - S - 40]} text="y" color={VIO} />
          <g transform={`rotate(45 ${SO[0] + S / 2} ${SO[1] - S / 2})`}>
            <Lbl p={[SO[0] + S / 2, SO[1] - S / 2 + 38]} text="x + y = z" color={DGRN} o={diagLbl * inFig} />
          </g>
          <Lbl p={[SO[0] + S * 0.7, SO[1] - S * 0.72]} text="works" color={DGRN} o={gr * inFig} />
          <Lbl p={[SO[0] + S * 0.23, SO[1] - S * 0.2]} text="fails" color={RED} o={rd * inFig} />
          <Dot p={dp} color={C.red} r={16} o={dot * (1 - gr)} />
        </g>
        <g opacity={flat * barsOut}>
          {BARS.map((t, i) => (
            <g key={i}>
              <Seg a={[bx, by[i]]} b={[bx + t * bu, by[i]]} color={BCOL[i]} w={22} o={i === 2 ? 1 : 1 - 0.55 * ease(f, wf(scene, 1, 'other two'), 10)} />
              <Lbl p={[bx - 36, by[i]]} text={BN[i]} color={BCOL[i]} />
            </g>
          ))}
          <rect x={bx - 6} y={by[2] - 24} width={BARS[2] * bu + 12} height={48} rx={24} fill="none" stroke={C.amber} strokeWidth={6} opacity={big} />
        </g>
      </Stage>
      <div style={{ opacity: barsOut }}>
        <Note x={bx + BARS[2] * bu + 30} y={by[2] - 32} w={330} start={wf(scene, 1, 'biggest')} color="#b97500">
          biggest
        </Note>
      </div>
      <Eq y={145} start={wf(scene, 4, 'bigger')} tex="x + y > z" size={64} />
      <Eq y={250} start={wf(scene, 5, 'one over two')} tex={'\\text{chance} = \\dfrac12'} color={GRN} />
      <Pill x={1240} y={412} color={C.blue} style={{ ...fadeUp(f, wf(scene, 6, 'when')), fontSize: 48 }}>
        x biggest
      </Pill>
      <Pill x={1540} y={412} color={VIO} style={{ ...fadeUp(f, wf(scene, 6, 'y is')), fontSize: 48 }}>
        y biggest
      </Pill>
      <Eq y={512} start={wf(scene, 6, 'one over two')} tex={'\\dfrac12 \\text{ again}'} color={GRN} />
      <div style={{ position: 'absolute', left: 1240, top: 666, width: 620, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 26, padding: '16px 24px', background: C.card, fontSize: 48, fontWeight: 800, lineHeight: 1.25, ...fadeUp(f, wf(scene, 7, 'pick')) }}>
        Only the biggest can break the rule
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cubeOut = 1 - ease(f, wf(scene, 6, 'choice'), 14);
  const stick = ease(f, wf(scene, 6, 'broken stick'), 16);
  const cut = ease(f, wf(scene, 7, 'cut'), 18);
  const sep = ease(f, wf(scene, 8, 'each'), 18);
  const cardsOut = wf(scene, 3, 'choice');
  const allIn = wf(scene, 2, 'all three');
  const throb = Math.max(0, Math.sin((f - wf(scene, 2, 'any')) * 0.3)) * pulse(f, wf(scene, 2, 'any'), allIn + 40);
  const four = ease(f, wf(scene, 3, 'fourth'), 22);
  const sx = 340;
  const sl = 620;
  const c1 = 0.27;
  const c2 = 0.62;
  const segs: [number, number, string, string][] = [[0, c1, BCOL[0], 'a'], [c1, c2, VIO, 'b'], [c2, 1, C.amber, 'c']];
  return (
    <>
      <div style={{ opacity: cubeOut }}>
        <Stage>
          <CubeWire m={M1} />
          <Axes m={M1} />
          <Tet m={M1} v={FZ} color={RED} draw={ease(f, wf(scene, 0, 'cut'), 24)} fill={0.2 + 0.2 * throb} />
          <Tet m={M1} v={FX} color={RED} draw={ease(f, wf(scene, 1, 'only two'), 24)} fill={0.2 + 0.2 * throb} />
          <Tet m={M1} v={FY} color={RED} draw={ease(f, allIn, 24)} fill={0.2 + 0.2 * throb} />
          <Tet m={M1} v={FOURTH} color={GRN} draw={four} fill={0.35} />
          <Lbl p={[1130, 205]} text="(1, 1, 1)" color={DGRN} o={ease(f, wf(scene, 3, 'one one one'), 10)} />
          <BigCheck p={centroid(M1, FOURTH)} o={ease(f, wf(scene, 5, 'triangles'), 12)} />
        </Stage>
      </div>
      <Card y={160} letter="E" tex={'1 - \\dfrac16 = \\dfrac56'} note="one corner cut" start={wf(scene, 0, 'five')} out={cardsOut} strike={allIn} />
      <Card y={435} letter="D" tex={'1 - \\dfrac26 = \\dfrac23'} note="two corners cut" start={wf(scene, 1, 'two over three')} out={cardsOut} strike={allIn} />
      <Card y={160} letter="B" tex={'1 - \\dfrac46 = \\dfrac13'} note="a fourth corner cut" start={wf(scene, 3, 'one over three')} out={wf(scene, 6, 'choice')} strike={wf(scene, 5, 'those')} />
      <Eq y={440} start={wf(scene, 4, 'sum')} tex={'x + y + z > 2'} out={wf(scene, 6, 'choice')} />
      <Eq y={528} start={wf(scene, 4, 'no side')} tex={'\\text{each side} \\le 1'} out={wf(scene, 6, 'choice')} />
      <Eq y={616} start={wf(scene, 5, 'any')} tex={'\\text{any two sides} > 1'} out={wf(scene, 6, 'choice')} />
      <div style={{ opacity: ease(f, wf(scene, 5, 'those'), 8) * cubeOut }}>
        <Check x={1240} y={720} start={wf(scene, 5, 'those')}>
          all triangles
        </Check>
      </div>
      {/* A: the broken stick */}
      <Pill x={100} y={170} color={RED} style={{ fontSize: 48, opacity: ease(f, wf(scene, 6, 'one over four'), 10) }}>
        A: <span style={{ fontSize: 52 }}>1/4</span>
      </Pill>
      <div style={{ opacity: stick }}>
        <Text x={340} y={250} w={800} size={52} weight={900} color={C.ink}>
          broken stick
        </Text>
        <Text x={340} y={520} w={1100} size={52} weight={900} color={C.ink} style={{ opacity: sep }}>
          this problem: picked on their own
        </Text>
      </div>
      <Stage>
        <g opacity={stick}>
          <Seg a={[sx, 360]} b={[sx + sl, 360]} color={C.line} w={26} />
          {segs.map(([a, b, col, n], i) => {
            const gap = cut * 14 * (i - 1);
            return (
              <g key={n}>
                <Seg a={[sx + a * sl + 6 + gap, 360]} b={[sx + b * sl - 6 + gap, 360]} color={col} w={26} o={cut > 0 ? 1 : 0} />
                <Lbl p={[sx + ((a + b) / 2) * sl + gap, 425]} text={n} color={col} o={cut} />
              </g>
            );
          })}
          {[c1, c2].map((c, i) => (
            <g key={i} opacity={cut}>
              <Seg a={[sx + c * sl, 325]} b={[sx + c * sl, 395]} color={C.ink} w={6} />
            </g>
          ))}
        </g>
        <g opacity={sep}>
          {BARS.map((t, i) => (
            <g key={i}>
              <Seg a={[sx, 610 + i * 70]} b={[sx + t * sl, 610 + i * 70]} color={BCOL[i]} w={26} />
              <Lbl p={[sx - 44, 610 + i * 70]} text={BN[i]} color={BCOL[i]} />
            </g>
          ))}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1050, top: 300, whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 7, 'add'), 12) }}>
        <Tex tex={'a + b + c = 1'} size={60} color={C.ink} />
      </div>
      <Note x={1050} y={400} w={800} start={wf(scene, 7, 'always')} color={C.muted}>
        tied together: always add to one
      </Note>
      <Note x={1050} y={640} w={560} start={wf(scene, 8, 'different')} color={C.muted}>
        three separate bars: a different shape
      </Note>
    </>
  );
};

// ---------- the variant: sides 1/2, x, y ----------
const VCard: React.FC<{ y?: number; m?: [number, number, number] }> = ({ y = 200, m }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      <MarkIf on={m?.[0]}>
        One side is <Tex tex={'\\dfrac12'} size={56} />.
      </MarkIf>{' '}
      <MarkIf on={m?.[1]}>
        The other two sides, <Tex tex="x" size={52} /> and <Tex tex="y" size={52} />,
      </MarkIf>{' '}
      are picked at random from <Tex tex="0" size={52} /> to <Tex tex="1" size={52} />. <MarkIf on={m?.[2]}>What is the probability that the three sides make a triangle?</MarkIf>
    </div>
  );
};
/** A fixed bar 1/2 and two bars sliding anywhere between 0 and 1 (deterministic). */
const VBars: React.FC<{ x0: number; y0: number; u: number; f: number }> = ({ x0, y0, u, f }) => {
  const lens = [0.5, 0.55 + 0.4 * Math.sin(f / 28), 0.5 + 0.45 * Math.sin(f / 21 + 1)];
  const cols = [C.amber, C.blue, VIO];
  const names = ['1/2', 'x', 'y'];
  return (
    <g>
      {lens.map((l, i) => (
        <g key={i}>
          <Seg a={[x0, y0 + i * 100]} b={[x0 + u, y0 + i * 100]} color={C.line} w={8} o={i === 0 ? 0 : 1} />
          <Seg a={[x0, y0 + i * 100]} b={[x0 + l * u, y0 + i * 100]} color={cols[i]} w={26} />
          <Lbl p={[x0 - 70, y0 + i * 100]} text={names[i]} color={cols[i]} />
        </g>
      ))}
    </g>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VCard m={[wf(scene, 0, 'fixed'), wf(scene, 1, 'x and y'), wf(scene, 2, 'probability')]} />
      <Stage>
        <g opacity={ease(f, 8, 14)}>
          <VBars x0={1360} y0={300} u={440} f={f} />
        </g>
      </Stage>
    </>
  );
};

const MV = (x: number, y: number): Pt => [360 + 440 * x, 760 - 440 * y];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq: Pt[] = [MV(0, 0), MV(1, 0), MV(1, 1), MV(0, 1)];
  const c1: Pt[] = [MV(0, 0), MV(0.5, 0), MV(0, 0.5)];
  const c2: Pt[] = [MV(0.5, 0), MV(1, 0), MV(1, 0.5)];
  const c3: Pt[] = [MV(0, 0.5), MV(0, 1), MV(0.5, 1)];
  const rest: Pt[] = [MV(0.5, 0), MV(1, 0.5), MV(1, 1), MV(0.5, 1), MV(0, 0.5)];
  const a1 = ease(f, wf(scene, 1, 'corner'), 20);
  const a2 = ease(f, wf(scene, 3, 'fails'), 20);
  const a3 = ease(f, wf(scene, 4, 'when'), 20);
  const g = ease(f, wf(scene, 5, 'five'), 20);
  const touch = ease(f, wf(scene, 4, 'touch'), 12);
  const dot = ease(f, wf(scene, 0, 'point'), 12);
  return (
    <>
      <Stage>
        <path d={path(sq)} fill={C.card} stroke={C.ink} strokeWidth={7} />
        <path d={path(rest)} fill={GRN} opacity={0.35 * g} />
        <path d={path(c1)} fill={RED} opacity={0.45 * a1} />
        <path d={path(c2)} fill={RED} opacity={0.45 * a2} />
        <path d={path(c3)} fill={RED} opacity={0.45 * a3} />
        <path d={path(sq)} fill="none" stroke={C.ink} strokeWidth={7} />
        <Dot p={MV(0.66, 0.58)} color={C.red} r={16} o={dot * (1 - a1)} />
        <Dot p={MV(0.5, 0)} color={C.ink} r={14} o={touch} />
        <Dot p={MV(0, 0.5)} color={C.ink} r={14} o={touch} />
        <Lbl p={[MV(1, 0)[0], 812]} text="1" color={C.blue} o={ease(f, wf(scene, 0, 'side'), 10)} />
        <Lbl p={[MV(1, 0)[0] + 50, 760]} text="x" color={C.blue} />
        <Lbl p={[310, MV(0, 1)[1]]} text="1" color={VIO} o={ease(f, wf(scene, 0, 'side'), 10)} />
        <Lbl p={[360, MV(0, 1)[1] - 44]} text="y" color={VIO} />
        <Lbl p={[MV(0.25, 0)[0], 812]} text="1/2" color={RED} o={ease(f, wf(scene, 1, 'legs'), 10)} />
        <Lbl p={[300, MV(0, 0.25)[1]]} text="1/2" color={RED} o={ease(f, wf(scene, 1, 'legs'), 10)} />
      </Stage>
      <Tag p={MV(0.22, 0.2)} text="1/8" color={RED} o={ease(f, wf(scene, 2, 'eight'), 10)} />
      <Tag p={MV(0.78, 0.2)} text="1/8" color={RED} o={ease(f, wf(scene, 3, 'same'), 10)} />
      <Tag p={MV(0.22, 0.8)} text="1/8" color={RED} o={ease(f, wf(scene, 4, 'three corners'), 10)} />
      <Eq y={150} start={wf(scene, 1, 'fails')} tex={'x + y \\le \\dfrac12'} color={RED} out={wf(scene, 3, 'also')} />
      <EqSplit
        x={1240}
        y={320}
        color={RED}
        out={wf(scene, 3, 'also')}
        parts={[['\\dfrac12', wf(scene, 2, 'one over two')], ['{}\\cdot \\dfrac12', wf(scene, 2, 'one over two', 0, 0, 1)], ['{}\\cdot \\dfrac12', wf(scene, 2, 'one over two', 0, 0, 2)], ['= \\dfrac18', wf(scene, 2, 'eight')]]}
      />
      <Eq y={150} start={wf(scene, 3, 'x is')} tex={'x \\ge y + \\dfrac12'} color={RED} />
      <Eq y={315} start={wf(scene, 4, 'y is')} tex={'y \\ge x + \\dfrac12'} color={RED} />
      <Eq y={480} start={wf(scene, 5, 'three over eight')} tex={'\\dfrac38 \\text{ fails}'} color={RED} />
      <EqSplit x={1240} y={645} lastColor={GRN} parts={[['1 - \\dfrac38', wf(scene, 5, 'one minus')], ['= \\dfrac58', wf(scene, 5, 'five over eight')]]} />
      <Answer x={1720} y={480} value="5/8" start={lineEnd(scene, 5)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(5);
  const pts = range(14).map(() => [rnd(), rnd(), rnd()] as V3);
  const MR = mk(620, 690, 0.8);
  const lift = ease(f, wf(scene, 1, 'corners'), 30);
  const dots = ease(f, wf(scene, 0, 'point'), 20);
  const off = (dx: number, dy: number): Pt => [dx * lift, dy * lift];
  const T = (v: V3[], o: Pt, color: string) => {
    const mm: Map = (q) => {
      const p = MR(q);
      return [p[0] + o[0], p[1] + o[1]];
    };
    return <Tet m={mm} v={v} color={color} draw={ease(f, wf(scene, 1, 'corners'), 16)} fill={0.3} />;
  };
  return (
    <>
      <Stage>
        <rect x={110} y={430} width={320} height={320} fill={C.card} stroke={C.ink} strokeWidth={7} />
        {pts.map((q, i) => (
          <Dot key={i} p={[126 + q[0] * 288, 734 - q[1] * 288]} color={i % 2 ? C.blue : VIO} r={10} o={dots} />
        ))}
        <Lbl p={[270, 795]} text="square" color={C.muted} o={ease(f, wf(scene, 0, 'square'), 10)} />
        <CubeWire m={MR} />
        {pts.map((q, i) => (
          <Dot key={i} p={MR(q)} color={i % 2 ? C.blue : VIO} r={10} o={dots} />
        ))}
        {T(FZ, off(-90, -10), RED)}
        {T(FX, off(50, 45), RED)}
        {T(FY, off(30, -25), RED)}
        <Lbl p={[MR([0.5, 0, 0])[0], 795]} text="cube" color={C.muted} o={ease(f, wf(scene, 0, 'cube'), 10)} />
      </Stage>
      <Text x={960} y={150} w={1500} size={58} weight={900} color={C.violet} align="center" style={fadeUp(f, wf(scene, 0, 'point'))}>
        random numbers are points
      </Text>
      <Text x={1290} y={400} w={560} size={50} weight={900} color={C.ink} style={fadeUp(f, wf(scene, 1, 'take'))}>
        cut the corners,
        <br />
        check for overlap,
        <br />
        take them away
      </Text>
      <SignOff start={wf(scene, 2, 'see')} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(5, 'cube'),
  'sol1-rule': Rule,
  'sol1-corner': Corner,
  'sol1-overlap': Overlap,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause(5, 'variant'),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a long bar and two hinged bars, ends apart, a "?" in the gap. No answer.
export const Thumb: React.FC = () => {
  const A: Pt = [60, 540];
  const B: Pt = [580, 540];
  const th = (62 * Math.PI) / 180;
  const tx: Pt = [A[0] + 330 * Math.cos(th), A[1] - 330 * Math.sin(th)];
  const ty: Pt = [B[0] - 290 * Math.cos(th), B[1] - 290 * Math.sin(th)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Will It', <span key="u" style={{ color: RED }}>Close?</span>]}>
      <svg viewBox="0 0 640 660" style={{ width: '100%', height: '100%' }}>
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={C.amber} strokeWidth={26} strokeLinecap="round" />
        <line x1={A[0]} y1={A[1]} x2={tx[0]} y2={tx[1]} stroke={C.blue} strokeWidth={26} strokeLinecap="round" />
        <line x1={B[0]} y1={B[1]} x2={ty[0]} y2={ty[1]} stroke={VIO} strokeWidth={26} strokeLinecap="round" />
        <text x={(tx[0] + ty[0]) / 2} y={tx[1] + 20} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={150} textAnchor="middle" dominantBaseline="central">
          ?
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
