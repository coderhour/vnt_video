import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-pyramid-7-5-3-1';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const INK = C.ink;

// ---------- word cues (words.json) ----------
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (0-based); throws when the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (same as verify.py): column (a, b), layer z; every layer is centered on the one below ----------
type Cu = [number, number, number];
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);
const pyr = (sizes: number[]): Cu[] => sizes.flatMap((n, z) => rng(n).flatMap((a) => rng(n).map((b): Cu => [a + z, b + z, z])));
const S7 = [7, 5, 3, 1];
const S8 = [8, 6, 4, 2];
const PYR = pyr(S7);
const PYR8 = pyr(S8);
const key = (c: Cu) => c.join(',');
const onEdge = (c: Cu, n = 7) => c[0] === c[2] || c[1] === c[2] || c[0] === n - 1 - c[2] || c[1] === n - 1 - c[2];
const CLEAN = PYR.filter((c) => c[2] < 3 && !onEdge(c));

const KX = 17.3;
const KY = 10;
/** Projection of the bank SVG: lattice point (a, b, h) -> pixels; (ox, oy) = image of the lattice origin. */
const P = (a: number, b: number, h: number, k: number, ox: number, oy: number): Pt => [ox + KX * (a - b) * k, oy + KY * (a + b - 2 * h) * k];
/** Same, for a pyramid on an n x n floor whose PICTURE is centred at (ox, oy) (it runs from -20k to 20nk). */
const isoPt = (a: number, b: number, h: number, k: number, ox: number, oy: number, n = 7): Pt => P(a, b, h, k, ox, oy - KY * (n - 1) * k);
const pts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
const GREY = { top: '#f2f2f2', front: '#d9d9d9', right: '#bfbfbf' };
type Face = 'top' | 'front' | 'right';
const FACES: Face[] = ['top', 'front', 'right'];
const faceOf = ([a, b, z]: Cu, k: number, ox: number, oy: number): Record<Face, Pt[]> => {
  const p = (x: number, y: number, h: number) => P(x, y, h, k, ox, oy);
  return {
    top: [p(a, b, z + 1), p(a + 1, b, z + 1), p(a + 1, b + 1, z + 1), p(a, b + 1, z + 1)],
    front: [p(a, b + 1, z + 1), p(a + 1, b + 1, z + 1), p(a + 1, b + 1, z), p(a, b + 1, z)],
    right: [p(a + 1, b, z + 1), p(a + 1, b + 1, z + 1), p(a + 1, b + 1, z), p(a + 1, b, z)],
  };
};

/** A pile of cubes on an n x n floor. paint(c, face) 0..1 = wash in color(c). */
const Iso: React.FC<{ cubes: Cu[]; k: number; ox: number; oy: number; n?: number; paint?: (c: Cu, face: Face) => number; color?: (c: Cu) => string; floor?: number }> = ({
  cubes, k, ox, oy, n = 7, paint, color, floor = 0,
}) => {
  const set = new Set(cubes.map(key));
  const sorted = [...cubes].sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]) || p[2] - q[2]);
  const oy0 = oy - KY * (n - 1) * k;
  const sw = Math.max(0.8, k * 0.45);
  return (
    <g>
      {floor > 0 && <polygon points={pts([P(-0.6, -0.6, 0, k, ox, oy0), P(n + 0.6, -0.6, 0, k, ox, oy0), P(n + 0.6, n + 0.6, 0, k, ox, oy0), P(-0.6, n + 0.6, 0, k, ox, oy0)])} fill="#fbe3b8" opacity={floor} stroke={AMB} strokeWidth={4} />}
      {sorted.map((c) => {
        const [a, b, z] = c;
        const fs = faceOf(c, k, ox, oy0);
        const vis: Record<Face, boolean> = { top: !set.has(key([a, b, z + 1])), front: !set.has(key([a, b + 1, z])), right: !set.has(key([a + 1, b, z])) };
        return (
          <g key={key(c)}>
            {FACES.filter((fc) => vis[fc]).map((fc) => {
              const p = paint ? paint(c, fc) : 0;
              return (
                <g key={fc}>
                  <polygon points={pts(fs[fc])} fill={GREY[fc]} stroke="#9aa0ad" strokeWidth={sw} strokeLinejoin="round" />
                  {p > 0 && <polygon points={pts(fs[fc])} fill={color ? color(c) : VIO} fillOpacity={0.62 * p} stroke="#4b4f6b" strokeOpacity={p} strokeWidth={sw} strokeLinejoin="round" />}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** The pyramid cut above layer z, the upper layers lifted straight up by `lift` px. `green` 0..1 colours the clean cubes of the cut layer. */
const Cut: React.FC<{ z: number; lift: number; green: number; k: number; ox: number; oy: number; hot?: string }> = ({ z, lift, green, k, ox, oy, hot = OK }) => (
  <g>
    <Iso cubes={PYR.filter((c) => c[2] <= z)} k={k} ox={ox} oy={oy} paint={(c) => (c[2] < z || onEdge(c) ? 1 : green)} color={(c) => (c[2] < z || onEdge(c) ? VIO : hot)} />
    <g transform={`translate(0 ${-lift})`}>
      <Iso cubes={PYR.filter((c) => c[2] > z)} k={k} ox={ox} oy={oy} paint={() => 1} />
    </g>
  </g>
);

/** One cube on its own, centred at (ox, oy). */
const OneCube: React.FC<{ k: number; ox: number; oy: number; fill?: string; fillOpacity?: number; stroke?: string; sw?: number; dash?: string; faces?: Face[] }> = ({
  k, ox, oy, fill, fillOpacity = 1, stroke = '#9aa0ad', sw = 3, dash, faces = FACES,
}) => {
  const fs = faceOf([0, 0, 0], k, ox, oy);
  return (
    <g>
      {faces.map((fc) => (
        <polygon key={fc} points={pts(fs[fc])} fill={fill ?? GREY[fc]} fillOpacity={fill ? fillOpacity : 1} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
      ))}
    </g>
  );
};

// ---------- small helpers ----------
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * c01((f - t) / d));

const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 12);
  const o = p * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - p) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
/** KaTeX parts on one baseline, each fading in at its own frame (a number shows only when it is said). */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; out?: number }> = ({ x, y, parts, size = 72, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.26, alignItems: 'center', whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={col ?? INK} /></span>
      ))}
    </div>
  );
};
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; stroke?: boolean }> = ({ p, text, color = INK, size = 48, anchor = 'middle', stroke = true }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={stroke ? C.bg : 'none'} strokeWidth={stroke ? 8 : 0} strokeLinejoin="round">
    {text}
  </text>
);
const Line: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; dash?: string; head?: boolean }> = ({ a, b, color = C.muted, w = 5, dash, head }) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 22;
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      {head && <path d={`M ${b[0] - hl * Math.cos(ang - 0.5)} ${b[1] - hl * Math.sin(ang - 0.5)} L ${b[0]} ${b[1]} L ${b[0] - hl * Math.cos(ang + 0.5)} ${b[1] - hl * Math.sin(ang + 0.5)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};
const CheckMark: React.FC<{ p: Pt; r?: number }> = ({ p, r = 24 }) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={r} fill={OK} />
    <path d={`M ${p[0] - r * 0.5} ${p[1] + r * 0.02} L ${p[0] - r * 0.12} ${p[1] + r * 0.4} L ${p[0] + r * 0.5} ${p[1] - r * 0.36}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; weight?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 50, weight = 800, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '20px 32px', fontSize: size, fontWeight: weight, lineHeight: 1.26, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const BIG = { fontSize: 50, whiteSpace: 'nowrap' as const };

/** Answer choices: `beat(i)` pulses chip i when it is read; from `ok` on, D is the green one. */
const Chips: React.FC<{ x: number; y: number; t?: number; beat?: number[]; ok?: number }> = ({ x, y, t = 4, beat, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {['10', '25', '34', '35', '49'].map((c, i) => {
        const win = ok !== undefined && f >= ok && i === 3;
        const p = beat ? pulse(f, beat[i]) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, t + 3 * i, 10), ...(p > 0 && { transform: `scale(${1 + 0.12 * p})` }), background: win ? OK : C.card, color: win ? '#fff' : INK, borderRadius: 18, padding: '8px 18px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: `0 0 0 ${4 * p}px ${VIO}, 0 4px 14px rgba(30,40,80,0.07)` }}>
            <span style={{ color: win ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- plan views (straight down; back at the top) ----------
type Fill = { c: string; o: number } | undefined;
const Plan: React.FC<{ x: number; y: number; n: number; cell: number; fill?: (a: number, b: number) => Fill; op?: (a: number, b: number) => number }> = ({ x, y, n, cell, fill, op }) => (
  <g>
    {rng(n).flatMap((b) =>
      rng(n).map((a) => {
        const fl = fill?.(a, b);
        const r = { x: x + a * cell, y: y + b * cell, width: cell, height: cell, stroke: '#7b8190', strokeWidth: 3.5 };
        return (
          <g key={`${a}-${b}`} opacity={op ? op(a, b) : 1}>
            <rect {...r} fill="#fff" />
            {fl && fl.o > 0 && <rect {...r} fill={fl.c} fillOpacity={fl.o} />}
          </g>
        );
      }),
    )}
  </g>
);
const isRing = (a: number, b: number, n: number) => a === 0 || b === 0 || a === n - 1 || b === n - 1;
/** Dashed outline of the next layer (n - 2 wide), one cell in on all four sides of an n x n plan. `drop` 0..1 slides it in from above. */
const Roof: React.FC<{ x: number; y: number; n: number; cell: number; drop?: number }> = ({ x, y, n, cell, drop = 1 }) =>
  drop <= 0 ? null : (
    <rect x={x + cell} y={y + cell - (1 - drop) * 90} width={(n - 2) * cell} height={(n - 2) * cell} rx={6} fill={BLU} fillOpacity={0.1 * drop} stroke={BLU} strokeWidth={9} strokeDasharray="26 16" opacity={drop} />
  );
const ringTicks = (x: number, y: number, n: number, cell: number) =>
  rng(n).map((i) => {
    const cx = x + (i + 0.5) * cell;
    const cy = y + (i + 0.5) * cell;
    const e = n * cell;
    return (
      <g key={i}>
        <Line a={[cx, y - 10]} b={[cx, y - 32]} color={VIO} w={9} />
        <Line a={[cx, y + e + 10]} b={[cx, y + e + 32]} color={VIO} w={9} />
        <Line a={[x - 10, cy]} b={[x - 32, cy]} color={VIO} w={9} />
        <Line a={[x + e + 10, cy]} b={[x + e + 32, cy]} color={VIO} w={9} />
      </g>
    );
  });

// ---------- the question ----------
const Q = { k: 2.55, ox: 410, oy: 420 };
/** Size labels in a column right of the picture, leaders from each layer's right corner. */
const SizeLabels: React.FC<{ sizes: number[]; k: number; ox: number; oy: number; times: number[] }> = ({ sizes, k, ox, oy, times }) => {
  const n = sizes[0];
  const col = ox + KX * n * k + 16;
  return (
    <>
      {sizes.map((m, z) => {
        const from = isoPt(n - z, z, z + 1, k, ox, oy, n);
        return (
          <G key={z} t={times[z]}>
            {z > 0 && <Line a={from} b={[col - 8, from[1]]} color={BLU} w={4} dash="2 10" />}
            <Lbl p={[col, from[1]]} text={`${m} × ${m}`} anchor="start" size={50} />
          </G>
        );
      })}
    </>
  );
};
const QCard: React.FC<{ centered?: number; paint?: number; ask?: number; t?: number }> = ({ centered = 1e6, paint = 1e6, ask = 1e6, t = 4 }) => (
  <Card x={945} y={125} w={925} size={48} weight={600} t={t}>
    A stepped pyramid of unit cubes sits on the floor. Its layers, from the bottom up, are {'7 by 7, 5 by 5, 3 by 3 and 1 by 1'.replace(/ by /g, '\u00a0by\u00a0')}, <Mark on={centered}>each centered on the one below</Mark>, as shown.{' '}
    <Mark on={paint}>The whole outside of the pyramid is painted, except the bottom</Mark> that rests on the floor. <Mark on={ask}>How many unit cubes have no paint?</Mark>
  </Card>
);

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sweep = ease(f, wf(scene, 0, 'can of paint'), 40);
  return (
    <>
      <Stage>
        <Iso cubes={PYR} k={3.6} ox={940} oy={500} paint={(c) => c01(sweep * 1.7 - 0.7 * ((c[0] - c[1] + 6) / 12))} />
        <G t={wf(scene, 0, 'how many')}>
          <g transform={`translate(0 ${Math.sin(f / 9) * 9})`}>
            <circle cx={1440} cy={290} r={96} fill={C.card} stroke={VIO} strokeWidth={8} />
            <Lbl p={[1440, 296]} text="?" color={VIO} size={150} stroke={false} />
          </g>
        </G>
      </Stage>
      <Pill x={330} y={220} color={VIO} style={{ fontSize: 64 }}>84 cubes</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { k, ox, oy } = Q;
  const cen = wf(scene, 3, 'centered');
  const bot = wf(scene, 3, 'except the bottom');
  const p = (a: number, b: number, h: number) => isoPt(a, b, h, k, ox, oy);
  return (
    <>
      <Stage>
        <Iso cubes={PYR} k={k} ox={ox} oy={oy} floor={ease(f, bot, 10)} />
        <SizeLabels sizes={S7} k={k} ox={ox} oy={oy} times={['seven by seven', 'five by five', 'three by three', 'one cube'].map((w) => wf(scene, 2, w))} />
        <G t={cen} out={bot}>
          <Line a={p(3.5, 9.4, 1)} b={p(3.5, 6.15, 1)} color={AMB} w={9} head />
          <Line a={p(9.4, 3.5, 1)} b={p(6.15, 3.5, 1)} color={AMB} w={9} head />
          <Lbl p={[60, p(3.5, 9.4, 1)[1] + 50]} text="1 cube in" color={AMB} size={50} anchor="start" />
          <Lbl p={[590, p(3.5, 9.4, 1)[1] + 50]} text="1 cube in" color={AMB} size={50} anchor="start" />
        </G>
        <G t={bot}>
          <Lbl p={[ox, 705]} text="no paint below" color={AMB} size={52} />
        </G>
      </Stage>
      <H t={wf(scene, 1, 'four layers')}>
        <Pill x={60} y={160} color={BLU} style={BIG}>4 layers</Pill>
      </H>
      <QCard centered={cen} paint={wf(scene, 3, 'the whole')} ask={wf(scene, 4, 'how many')} />
      <Chips x={945} y={705} t={8} beat={['ten', 'twenty five', 'thirty four', 'thirty five', 'forty nine'].map((w) => wf(scene, 4, w))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { k, ox, oy } = Q;
  const wash = ease(f, wf(scene, 1, 'paint lands'), 40);
  const fl = wf(scene, 1, 'except');
  const w = (x: string) => wf(scene, 0, x);
  const hid = wf(scene, 2, 'completely hidden');
  return (
    <>
      <Stage>
        <Iso cubes={PYR} k={k} ox={ox} oy={oy} floor={ease(f, fl, 12)} paint={() => wash} />
        <SizeLabels sizes={S7} k={k} ox={ox} oy={oy} times={[0, 0, 0, 0]} />
        <G t={fl}>
          <Lbl p={[ox, 700]} text="no paint below" color={AMB} size={52} />
        </G>
        <G t={hid}>
          <OneCube k={3.4} ox={150} oy={230} />
          <Lbl p={[150, 226]} text="?" color={VIO} size={90} />
        </G>
      </Stage>
      <Eq x={90} y={742} size={64} parts={[['49', w('forty nine')], ['+\\;25', w('twenty five')], ['+\\;9', w('nine')], ['+\\;1', w('one')], ['=84', w('eighty four')]]} />
      <QCard t={-20} paint={wf(scene, 1, 'paint lands')} ask={hid} />
      <Chips x={945} y={705} t={-40} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Iso cubes={PYR} k={Q.k} ox={Q.ox} oy={Q.oy + 40} floor={1} paint={() => 1} />
      <SizeLabels sizes={S7} k={Q.k} ox={Q.ox} oy={Q.oy + 40} times={[-20, -20, -20, -20]} />
      <Lbl p={[Q.ox, 745]} text="no paint below" color={AMB} size={52} />
    </Stage>
    <Text x={1000} y={105} w={870} size={48} weight={800}>All painted, except the bottom.<br />How many cubes have no paint?</Text>
    <Chips x={1000} y={242} t={-40} />
    <Countdown scene={scene} seconds={5} x={1420} y={604} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------
const NB: { name: string; d: Cu; lab: Pt }[] = [
  { name: 'left', d: [-1, 0, 0], lab: [-1.7, -1.7] },
  { name: 'right', d: [1, 0, 0], lab: [1.7, 1.7] },
  { name: 'front', d: [0, 1, 0], lab: [-1.7, 1.7] },
  { name: 'back', d: [0, -1, 0], lab: [1.7, -1.7] },
  { name: 'top', d: [0, 0, 1], lab: [0, -3.5] },
];
const nbLab = (q: Pt, k: number, ox: number, oy: number): Pt => [ox + q[0] * KX * k + Math.sign(q[0]) * 30, oy + q[1] * KY * k];

/** The five neighbours of a cube, each sliding in at its own frame (order of NB); the right one leaves at `lose`. */
const Neighbors: React.FC<{ times: number[]; k: number; ox: number; oy: number; lose?: number }> = ({ times, k, ox, oy, lose }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {NB.map((nb, i) => {
        const p = ease(f, times[i], 14) * (nb.name === 'right' && lose !== undefined ? fadeTo(f, lose, 0, 12) : 1);
        if (p <= 0) return null;
        const [cx, cy] = P(...nb.d, k, ox, oy);
        return (
          <g key={nb.name} opacity={p}>
            <g transform={`translate(${nb.lab[0] * (1 - p) * 30} ${nb.lab[1] * (1 - p) * 20})`}>
              <OneCube k={k} ox={cx} oy={cy} fill={C.violetSoft} stroke={VIO} sw={4} dash="14 10" />
            </g>
            <Lbl p={nbLab(nb.lab, k, ox, oy)} text={nb.name} color={VIO} size={52} />
          </g>
        );
      })}
    </g>
  );
};

const S1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 7.4;
  const ox = 560;
  const oy = 490;
  const names: [string, Pt][] = [...NB.map((nb): [string, Pt] => [nb.name, nb.lab]), ['bottom', [0, 3.5]]];
  const six = wf(scene, 0, 'six faces');
  const other = wf(scene, 2, 'the other five');
  const lose = wf(scene, 3, 'one neighbor');
  const hit = wf(scene, 3, 'that face');
  return (
    <>
      <Stage>
        {names.map(([name, q], i) => (
          <G key={name} t={six + 4 * i} out={name === 'bottom' ? undefined : wf(scene, 2, 'a cube')}>
            <Lbl p={nbLab(q, k, ox, oy)} text={name} color={name === 'bottom' && f >= wf(scene, 1, 'safe') ? OK : C.muted} size={52} />
          </G>
        ))}
        <Neighbors times={['left', 'right', 'front', 'back', 'top'].map((w) => wf(scene, 2, w))} k={k} ox={ox} oy={oy} lose={lose} />
        <OneCube k={k} ox={ox} oy={oy} />
        <g opacity={ease(f, hit, 8)}>
          <OneCube k={k} ox={ox} oy={oy} fill={VIO} fillOpacity={0.7} faces={['right']} stroke={VIO} sw={5} />
        </g>
        <G t={wf(scene, 1, 'safe')}>
          <CheckMark p={[ox + 125, oy + KY * k * 3.5]} r={30} />
        </G>
      </Stage>
      <Card x={1040} y={180} w={800} border={OK} t={wf(scene, 1, 'the bottom')}>
        <span style={{ color: OK }}>Bottom:</span> on the floor or on the cube below, so it is safe.
      </Card>
      <Card x={1040} y={430} w={800} t={other}>
        The other 5 faces each need a cover.
      </Card>
      <Card x={1040} y={620} w={800} border={VIO} t={wf(scene, 3, 'miss')}>
        Miss one neighbor: <span style={{ color: VIO }}>that face is painted.</span>
      </Card>
    </>
  );
};

/** One layer: plan on the left (ring off, roof lands, the rest turns green), the cut pyramid and the running count on the right. */
const Layer: React.FC<{ z: number; name: string; ring: number; mid: number; roof: number; green: number; count: [string, number, string?][]; down?: number; out?: number; children?: React.ReactNode }> = ({
  z, name, ring, mid, roof, green, count, down, out, children,
}) => {
  const f = useCurrentFrame();
  const n = S7[z];
  const cell = [78, 104, 150][z];
  const W = n * cell;
  const x = 420 - W / 2;
  const y = 475 - W / 2;
  const g = ease(f, green, 12);
  const fill = (a: number, b: number): Fill => {
    if (isRing(a, b, n)) return { c: VIO, o: 0.55 * ease(f, ring + (a + b) * 1.5, 10) };
    return g > 0 ? { c: OK, o: 0.7 * g } : { c: BLU, o: 0.18 * ease(f, mid, 10) };
  };
  const lift = 95 * (ease(f, mid, 20) - ease(f, roof, 18) + ease(f, green - 4, 18) - (down === undefined ? 0 : ease(f, down, 18)));
  return (
    <>
      <Stage>
        <G out={out}>
          <Plan x={x} y={y} n={n} cell={cell} fill={fill} />
          <G t={ring + 14}>{ringTicks(x, y, n, cell)}</G>
          <G t={mid}>
            <rect x={x + cell} y={y + cell} width={W - 2 * cell} height={W - 2 * cell} fill="none" stroke={f >= green ? OK : BLU} strokeWidth={9} rx={6} />
          </G>
          <Roof x={x} y={y} n={n} cell={cell} drop={ease(f, roof, 18)} />
          <Cut z={z} lift={lift} green={g} k={2.2} ox={1560} oy={480} />
          <Lbl p={[800, 200]} text={name} anchor="start" size={54} />
          <G t={roof}>
            <Lbl p={[800, 420]} text="next layer:" color={BLU} anchor="start" size={50} />
            <Lbl p={[800, 482]} text="a perfect roof" color={BLU} anchor="start" size={50} />
          </G>
        </G>
      </Stage>
      <H t={count[0][1]} out={out}>
        <Text x={800} y={655} w={400} size={52} weight={800} color={C.muted}>no paint:</Text>
        <Eq x={1060} y={640} size={84} parts={count} />
      </H>
      {children}
    </>
  );
};

const S1Layer1: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  return (
    <Layer z={0} name="bottom layer: 7 × 7" ring={w(1, 'outer ring')} mid={w(2, 'a five by five')} roof={w(3, 'sits right on')} green={w(4, "they're all covered")} count={[['5 \\times 5', w(4, 'five times five')], ['=25', w(4, 'twenty five'), OK]]}>
      <Eq x={800} y={270} size={72} parts={[['7', w(2, 'each side')], ['-\\;2', w(2, 'two cubes')], ['=5', w(2, 'five by five')]]} />
    </Layer>
  );
};
const S1Layer2: SceneComponent = ({ scene }) => (
  <Layer z={1} name="layer two: 5 × 5" ring={wf(scene, 0, 'outer ring')} mid={wf(scene, 0, 'three by three')} roof={wf(scene, 1, 'sits right on')} green={wf(scene, 1, 'nine more')} count={[['25', -20, OK], ['+\\;9', wf(scene, 1, 'nine more'), OK]]} />
);

const S1Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const top = w(1, 'so its top');
  const sw = w(2, 'now add');
  const end = lineEnd(scene, 3);
  const k = 2.9;
  return (
    <Layer z={2} name="layer three: 3 × 3" ring={w(0, 'in the three')} mid={w(0, 'center cube')} roof={w(0, 'the top cube')} green={w(0, 'one more')} count={[['25 + 9', -20, OK], ['+\\;1', w(0, 'one more'), OK]]} down={w(1, 'single top cube')} out={sw}>
      <Stage>
        <G t={top} out={sw}>
          <Line a={[1420, 322]} b={[1522, 336]} color={VIO} w={8} head />
          <Lbl p={[1400, 318]} text="top painted" color={VIO} size={52} anchor="end" />
        </G>
        <G t={sw + 10}>
          <g opacity={0.35}><Iso cubes={PYR} k={k} ox={480} oy={480} paint={() => 1} /></g>
          <Iso cubes={CLEAN} k={k} ox={480} oy={480} paint={() => 1} color={() => OK} />
          <Lbl p={[480, 775]} text="the clean cubes inside" color={OK} size={52} />
        </G>
      </Stage>
      <Eq x={980} y={250} size={100} parts={[['25', w(2, 'twenty five')], ['+\\;9', w(2, 'nine')], ['+\\;1', w(2, 'one')], ['=35', w(3, 'thirty five'), OK]]} />
      {f >= sw + 10 && <Chips x={980} y={440} t={sw + 10} ok={end} />}
      <Confetti x={1390} y={700} start={end} seed={7} />
      <Answer x={1390} y={700} value="35" start={end} chime={CHIME} />
    </Layer>
  );
};

// ---------- Solution 2 ----------
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const paintT = w(2, 'painted top');
  const flash = ease(f, paintT, 14);
  const l3 = w(3, 'what about') + 6;
  const l4 = w(4, 'so a cube') + 6;
  const eqT = w(5, 'eighty four');
  const when = w(6, 'when would');
  const isTop = (c: Cu) => !PYR.some((q) => q[0] === c[0] && q[1] === c[1] && q[2] === c[2] + 1);
  // side view: row z holds 7 - 2z squares
  const cell = 92;
  const sx = 120;
  const sy = 690;
  const cellAt = (i: number, z: number): Pt => [sx + (i + z) * cell, sy - (z + 1) * cell];
  const outT = w(3, 'sticks out');
  const roofed = ease(f, w(3, 'cubes with'), 12);
  const [nx, ny, nk] = [1480, 545, 5.6];
  const safe = w(4, 'no paint');
  return (
    <>
      <Stage>
        <G t={w(1, 'look straight')} out={l3 - 6}>
          <Plan x={150} y={175} n={7} cell={80} fill={() => ({ c: VIO, o: 0.45 * flash })} />
          <G t={w(1, 'one stack')}>
            {rng(7).flatMap((b) => rng(7).map((a) => <Lbl key={`${a}${b}`} p={[190 + a * 80, 218 + b * 80]} text={`${1 + Math.min(a, b, 6 - a, 6 - b)}`} size={50} stroke={false} />))}
            <Lbl p={[430, 785]} text="cubes in each stack" color={C.muted} size={52} />
          </G>
        </G>
        <G t={6} out={l4 - 6}>
          <Iso cubes={PYR} k={2.5} ox={960 + 480 * ease(f, w(1, 'look straight') - 10, 24)} oy={500} paint={(c, fc) => (fc === 'top' && isTop(c) ? flash : 0)} />
        </G>
        <G t={l3}>
          {S7.flatMap((n, z) =>
            rng(n).map((i) => {
              const [x, y] = cellAt(i, z);
              const ledge = z < 3 && (i === 0 || i === n - 1);
              const has = z < 3 && !ledge;
              return (
                <g key={`${z}-${i}`}>
                  <rect x={x} y={y} width={cell} height={cell} fill="#fff" stroke="#7b8190" strokeWidth={4} />
                  <rect x={x} y={y} width={cell} height={cell} fill={ledge ? AMB : BLU} fillOpacity={ledge ? 0.5 * ease(f, outT, 12) : has ? 0.22 * roofed : 0} />
                </g>
              );
            }),
          )}
          <G t={outT}>
            {[0, 1, 2].flatMap((z) => [
              <Line key={`l${z}`} a={[cellAt(1, z)[0] - 6, cellAt(0, z)[1] + cell / 2]} b={[cellAt(0, z)[0] + 14, cellAt(0, z)[1] + cell / 2]} color={INK} w={7} head />,
              <Line key={`r${z}`} a={[cellAt(5 - 2 * z, z)[0] + cell + 6, cellAt(0, z)[1] + cell / 2]} b={[cellAt(6 - 2 * z, z)[0] + cell - 14, cellAt(0, z)[1] + cell / 2]} color={INK} w={7} head />,
            ])}
            <Lbl p={[sx + 3.5 * cell, 740]} text="1 cube out on every side" color="#c47a00" size={52} />
          </G>
          <Lbl p={[250, 250]} text="side view" color={C.muted} size={50} />
          <G t={l4}>
            <rect x={cellAt(2, 0)[0]} y={cellAt(2, 0)[1]} width={cell} height={cell} fill={f >= safe ? OK : VIO} fillOpacity={0.4} stroke={f >= safe ? OK : VIO} strokeWidth={9} />
          </G>
        </G>
        <G t={l4} out={when}>
          <Neighbors times={[w(4, 'left'), w(4, 'right'), w(4, 'front'), w(4, 'back'), w(4, 'a roof')]} k={nk} ox={nx} oy={ny} />
          <OneCube k={nk} ox={nx} oy={ny} />
          <g opacity={ease(f, safe, 10)}>
            <OneCube k={nk} ox={nx} oy={ny} fill={OK} fillOpacity={0.6} stroke={OK} sw={5} />
            <Lbl p={[nx, 765]} text="no paint gets in" color={OK} size={52} />
          </g>
        </G>
        <G t={lineEnd(scene, 5)}>
          <CheckMark p={[1620, 212]} r={40} />
        </G>
      </Stage>
      <Eq x={880} y={155} size={76} out={w(5, 'so just')} parts={[['84', w(0, 'eighty four')], ['- \\text{ painted} = \\;?', w(0, 'eighty four') + 6]]} />
      <H t={w(2, 'forty nine')} out={l3 - 6}>
        <Pill x={1240} y={725} color={VIO} style={{ fontSize: 54, whiteSpace: 'nowrap' }}>49 painted tops</Pill>
      </H>
      <H t={w(5, 'forty nine')} out={eqT - 10}>
        <Pill x={880} y={150} color={VIO} style={{ fontSize: 64, whiteSpace: 'nowrap' }}>49 painted</Pill>
      </H>
      <Eq x={880} y={150} size={96} parts={[['84', eqT], ['-\\;49', w(5, 'forty nine', 1)], ['=35', w(5, 'thirty five'), OK]]} />
      <Sequence from={lineEnd(scene, 5)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Card x={900} y={390} w={920} size={58} border={BLU} t={w(6, 'when every')}>
        <span style={{ color: BLU }}>Pick this one</span> when every layer steps in on all 4 sides.
      </Card>
    </>
  );
};

// ---------- traps ----------
const CardFrame: React.FC<{ t: number; out?: number; letter: string; value: string; children: React.ReactNode }> = ({ t, out, letter, value, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 190, top: 150, width: 1540, height: 680, boxSizing: 'border-box', background: C.card, border: `7px solid ${RED}`, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
    <div style={{ position: 'absolute', left: 235, top: 175, display: 'flex', alignItems: 'center', gap: 22, fontSize: 90, lineHeight: 1.2, fontWeight: 900, color: RED }}>
      <svg width={80} height={80} viewBox="0 0 80 80"><circle cx={40} cy={40} r={40} fill={RED} /><path d="M24 24 L56 56 M56 24 L24 56" stroke="#fff" strokeWidth={9} strokeLinecap="round" /></svg>
      <span>{letter}</span>
      <span style={{ color: INK }}>{value}</span>
    </div>
    {children}
  </H>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const [cT, aT, eT] = [1, 3, 5].map((i) => scene.lines[i].from + 8);
  const ten = w(0, 'ten more');
  const sides = w(2, 'all four sides');
  const roof = w(2, 'a roof');
  const clean = w(2, "it's clean");
  const none = w(3, 'no cube');
  const nobody = w(4, 'nobody painted');
  const back = w(4, 'twenty five');
  const cell = 56;
  const green = (n: number, o: number) => (a: number, b: number): Fill => (isRing(a, b, n) ? undefined : { c: OK, o: 0.65 * o });
  const L = (p: Pt, text: string, color = INK) => <Lbl p={p} text={text} color={color} size={50} stroke={false} />;
  return (
    <>
      <CardFrame t={2} out={cT - 3} letter="B" value="25">
        <Stage>
          <Plan x={300} y={405} n={7} cell={cell} fill={green(7, ease(f, w(0, 'the bottom layer'), 12))} />
          {L([496, 365], 'bottom layer')}
          <G t={w(0, 'stopped')}>
            <Plan x={860} y={517} n={5} cell={cell} fill={green(5, ease(f, ten, 10))} />
            <Plan x={1330} y={629} n={3} cell={cell} fill={green(3, ease(f, ten, 10))} />
            {L([1000, 477], 'layer two')}
            {L([1414, 589], 'layer three')}
          </G>
        </Stage>
        <Eq x={860} y={215} size={84} parts={[['9 + 1 = 10', ten, OK]]} />
        <H t={ten}><Text x={860} y={325} w={700} size={54} weight={900} color={OK}>more up here</Text></H>
      </CardFrame>
      <CardFrame t={cT} out={aT - 3} letter="C" value="34">
        <Stage>
          <Plan x={300} y={415} n={3} cell={120} fill={(a, b) => (isRing(a, b, 3) ? { c: VIO, o: 0.45 } : f >= clean ? { c: OK, o: 0.7 } : { c: AMB, o: 0.5 + 0.35 * Math.sin(f / 5) })} />
          {L([480, 370], 'layer three')}
          <G t={sides}>
            {[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy], i) => (
              <Line key={i} a={[480 + dx * 38, 595 + dy * 38]} b={[480 + dx * 120, 595 + dy * 120]} color={INK} w={9} head />
            ))}
          </G>
          <Roof x={300} y={415} n={3} cell={120} drop={ease(f, roof, 14)} />
          <Cut z={2} lift={85 * (1 - ease(f, roof, 16) + ease(f, clean, 16))} green={1} hot={f >= clean ? OK : AMB} k={1.75} ox={1490} oy={610} />
          <G t={w(1, 'missed')} out={clean}>{L([900, 560], 'missed!', RED)}</G>
        </Stage>
        <Eq x={730} y={215} size={84} parts={[['25 + 9 = 34', w(1, 'thirty four')]]} />
        <Eq x={730} y={515} size={84} parts={[['34 + 1 = 35', clean, OK]]} />
      </CardFrame>
      <CardFrame t={aT} out={eT - 3} letter="A" value="10">
        <Stage>
          <Plan
            x={300} y={405} n={7} cell={cell}
            fill={(a, b) => (isRing(a, b, 7) ? { c: VIO, o: 0.5 } : f >= back ? { c: OK, o: 0.65 * ease(f, back, 12) } : { c: VIO, o: 0.5 * ease(f, w(3, 'the bottom'), 12) * fadeTo(f, nobody, 0, 14) })}
          />
          {L([496, 365], 'bottom layer')}
          <G t={none} out={nobody}>
            {rng(25).map((i) => {
              const cx = 300 + (1.5 + (i % 5)) * cell;
              const cy = 405 + (1.5 + Math.floor(i / 5)) * cell;
              return <path key={i} d={`M ${cx - 15} ${cy - 15} l 30 30 M ${cx + 15} ${cy - 15} l -30 30`} stroke={RED} strokeWidth={7} strokeLinecap="round" />;
            })}
          </G>
          <G t={w(3, 'the bottom')}>
            <Lbl p={[860, 465]} text="paint under the pyramid" size={56} anchor="start" stroke={false} />
          </G>
          {f >= nobody && <Line a={[850, 469]} b={[850 + 672 * ease(f, nobody, 14), 469]} color={RED} w={10} />}
        </Stage>
        <Eq x={860} y={215} size={84} parts={[['9 + 1 = 10', w(3, 'ten')]]} />
        <H t={w(3, 'ten')}><Text x={860} y={325} w={800} size={50} weight={800} color={C.muted}>from layers two and three</Text></H>
        <H t={back}><Pill x={860} y={560} color={OK} style={{ fontSize: 58, whiteSpace: 'nowrap' }}>these 25 count too</Pill></H>
      </CardFrame>
      <CardFrame t={eT} letter="E" value="49">
        <Stage>
          <Iso cubes={PYR} k={2.5} ox={620} oy={580} paint={() => 1} />
        </Stage>
        <H t={w(5, 'have paint')}><Text x={1080} y={390} w={620} size={76} weight={900} color={VIO}>49 WITH paint</Text></H>
        <H t={w(5, 'opposite')}><Pill x={1080} y={540} color={RED} style={{ fontSize: 54, whiteSpace: 'nowrap' }}>opposite question</Pill></H>
      </CardFrame>
    </>
  );
};

// ---------- variant ----------
const V = { k: 2.45, ox: 410, oy: 450 };
const VFig: React.FC<{ times: number[] }> = ({ times }) => (
  <Stage>
    <Iso cubes={PYR8} k={V.k} ox={V.ox} oy={V.oy} n={8} paint={() => 1} />
    <SizeLabels sizes={S8} k={V.k} ox={V.ox} oy={V.oy} times={times} />
  </Stage>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <VFig times={['eight by eight', 'six by six', 'four by four', 'two by two'].map((p) => w(0, p))} />
      <Card x={1000} y={190} w={860} size={54} weight={600} t={w(0, 'a new pyramid')}>
        A new stepped pyramid: 8 × 8, 6 × 6, 4 × 4, 2 × 2, <Mark on={w(1, 'centered')}>each centered on the one below</Mark>. <Mark on={w(1, 'painted the same')}>Painted all over, except the bottom.</Mark>
      </Card>
      <Card x={1000} y={600} w={860} size={50} border={VIO} t={w(1, 'how many')}>
        How many cubes have no paint?
      </Card>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VFig times={[-20, -20, -20, -20]} />
    <Text x={1000} y={125} w={870} size={50} weight={800}>Painted all over, except the bottom. How many cubes have no paint?</Text>
    <Countdown scene={scene} seconds={5} x={1420} y={600} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const cell = 62;
  const Y = 215;
  const end = lineEnd(scene, 4);
  const plans: { n: number; x: number; t: number; ring: number; roof: number; green: number; val: string }[] = [
    { n: 8, x: 90, t: -20, ring: w(0, 'ring'), roof: w(0, 'right under'), green: w(0, 'thirty six'), val: '36' },
    { n: 6, x: 690, t: w(1, 'the six'), ring: w(1, 'keeps'), roof: w(1, 'four by four'), green: w(1, 'sixteen'), val: '16' },
    { n: 4, x: 1170, t: w(1, 'the four'), ring: w(1, 'keeps', 1), roof: w(1, 'two by two'), green: w(1, 'four cubes'), val: '4' },
  ];
  const top = w(2, 'the top layer');
  return (
    <>
      <Stage>
        {plans.map((p) => (
          <G key={p.n} t={p.t}>
            <Plan
              x={p.x} y={Y} n={p.n} cell={cell}
              fill={(a, b) => (isRing(a, b, p.n) ? { c: VIO, o: 0.55 * ease(f, p.ring + a + b, 10) } : { c: OK, o: 0.7 * ease(f, p.green, 12) })}
              op={(a, b) => (isRing(a, b, p.n) ? fadeTo(f, p.roof, 0.45, 12) : 1)}
            />
            <Lbl p={[p.x + (p.n * cell) / 2, 172]} text={`${p.n} × ${p.n}`} size={54} />
            <Roof x={p.x} y={Y} n={p.n} cell={cell} drop={ease(f, p.roof, 16)} />
            <G t={p.green}><Lbl p={[p.x + (p.n * cell) / 2, Y + p.n * cell + 46]} text={p.val} color={OK} size={68} /></G>
          </G>
        ))}
        <G t={top}>
          <Plan x={1560} y={Y} n={2} cell={cell} fill={() => ({ c: VIO, o: 0.55 * ease(f, w(2, 'get paint'), 10) })} />
          <Lbl p={[1622, 172]} text="2 × 2" size={54} />
          <G t={w(2, 'no roof')}><Lbl p={[1622, 380]} text="no roof" color={BLU} size={52} /></G>
          <G t={w(2, 'get paint')}><Lbl p={[1622, 445]} text="all painted" color={VIO} size={52} /></G>
        </G>
      </Stage>
      <Eq x={690} y={710} size={96} parts={[['36', w(3, 'thirty six')], ['+\\;16', w(3, 'sixteen')], ['+\\;4', w(3, 'four')], ['=56', w(4, 'fifty six'), OK]]} />
      <Confetti x={1760} y={640} start={end} seed={11} />
      <Answer x={1760} y={640} value="56" start={end} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const next = w(1, 'when each');
  const peel = w(1, 'peel off');
  const roof = w(1, 'the rest');
  const [k, ox, oy] = [6.4, 500, 490];
  const cell = 76;
  return (
    <>
      <Stage>
        <G out={next}>
          <Neighbors times={NB.map(() => -20)} k={k} ox={ox} oy={oy} />
          <OneCube k={k} ox={ox} oy={oy} />
          <g opacity={ease(f, w(0, 'stays clean'), 12)}><OneCube k={k} ox={ox} oy={oy} fill={OK} fillOpacity={0.6} stroke={OK} sw={4} /></g>
        </G>
        <G t={next + 6}>
          <Plan
            x={234} y={200} n={7} cell={cell}
            fill={(a, b) => (isRing(a, b, 7) ? { c: VIO, o: 0.55 } : { c: OK, o: 0.7 * ease(f, roof, 12) })}
            op={(a, b) => (isRing(a, b, 7) ? fadeTo(f, peel, 0.25, 14) : 1)}
          />
          <Roof x={234} y={200} n={7} cell={cell} drop={ease(f, roof, 16)} />
        </G>
      </Stage>
      <Card x={1000} y={330} w={840} size={56} border={OK} t={w(0, 'stays clean')} out={next}>
        <span style={{ color: OK }}>Clean</span> here = cubes on its left, right, front, back and top.
      </Card>
      <Card x={1000} y={270} w={840} size={56} t={peel}>
        <span style={{ color: VIO }}>1.</span> Peel off each layer's outer ring.
      </Card>
      <Card x={1000} y={500} w={840} size={56} t={roof}>
        <span style={{ color: VIO }}>2.</span> The rest is under a roof: count it.
      </Card>
      <SignOff start={w(2, 'some blocks')} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  's1-rule': S1Rule,
  's1-layer1': S1Layer1,
  's1-layer2': S1Layer2,
  's1-top': S1Top,
  s2: S2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the painted pyramid, still dripping, with a big "?". No numbers, no answer.
export const Thumb: React.FC = () => {
  const [k, ox, oy] = [2.5, 320, 350];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Any', 'Left', <span key="c" style={{ color: RED }}>Clean?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Iso cubes={PYR} k={k} ox={ox} oy={oy} paint={() => 1} />
        {([[1.4, 7, 60, 18], [2, 7, 92, 24], [2.6, 7, 48, 16], [7, 4.6, 54, 18], [7, 4, 100, 24], [7, 3.4, 66, 16]] as const).map(([a, b, len, w], i) => {
          const [x, y] = isoPt(a, b, 1, k, ox, oy);
          return <line key={i} x1={x} y1={y + w / 2} x2={x} y2={y + len} stroke="#5a3df0" strokeWidth={w} strokeLinecap="round" />;
        })}
        <circle cx={530} cy={130} r={84} fill="#fff" stroke={VIO} strokeWidth={9} />
        <Lbl p={[530, 135]} text="?" color={VIO} size={132} stroke={false} />
      </svg>
    </ThumbFrame>
  );
};
