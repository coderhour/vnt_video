import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Confetti, Text } from '../../lib/ui';

export const SLUG = '2026-12-15-tic-tac-toe-cube-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- colours ----------
const G = C.primary; // straight lines
const PU = C.violet; // flat diagonals
const OR = '#f59e0b'; // space diagonals
const RED = C.red;
const SHELL = '#b8c0cc';
const DOT = '#3b4357';
const EDGE = '#cfd4e0';

// ---------- the dot cube ----------
type P3 = [number, number, number];
const grid = (lo: number, hi: number): P3[] => range(hi - lo + 1).flatMap((i) => range(hi - lo + 1).flatMap((j) => range(hi - lo + 1).map((k): P3 => [lo + i, lo + j, lo + k])));
const GRID4 = grid(0, 3);
const inBox = (p: P3, n: number) => p.every((v) => v >= 0 && v < n);

/** Oblique projection (one projection for the whole video). */
const S = (p: P3): Pt => [300 + 120 * p[0] + 55 * p[1], 760 - 38 * p[1] - 120 * p[2]];
const lineOf = (a: P3, d: P3, n: number): P3[] => range(n).map((k): P3 => [a[0] + k * d[0], a[1] + k * d[1], a[2] + k * d[2]]);
const last = <T,>(a: T[]) => a[a.length - 1];

/** The 12 edges of the 0..n-1 box; `back` ones (y = n-1 side or the far edges) are dashed. */
const edgesOf = (n: number): [P3, P3, boolean][] => {
  const m = n - 1;
  const e: [P3, P3, boolean][] = [];
  const cs: [number, number][] = [[0, 0], [m, 0], [0, m], [m, m]];
  for (const [a, b] of cs) {
    e.push([[0, a, b], [m, a, b], a === m]); // along x
    e.push([[a, 0, b], [a, m, b], b === 0 ? false : false]); // along y
    e.push([[a, b, 0], [a, b, m], b === m]); // along z
  }
  return e;
};

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; progress?: number }> = ({ a, b, color, w = 8, o = 1, dash, progress = 1 }) =>
  o <= 0 || progress <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
  );

const DASH = '16 14';
/** A line of dots in 3D: from dot a to dot b, solid (four dots) or dashed (three dots). */
const L3: React.FC<{ a: P3; b: P3; color: string; dashed?: boolean; progress?: number; o?: number; w?: number }> = ({ a, b, color, dashed, progress = 1, o = 1, w = 8 }) => (
  <Seg a={S(a)} b={S(b)} color={color} w={w} o={o} progress={progress} dash={dashed ? DASH : undefined} />
);

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number): string => [b[0] - 24 * Math.cos(ang + s), b[1] - 24 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${h(0.45)} L ${b[0]} ${b[1]} L ${h(-0.45)}`} />
    </g>
  );
};

const Ring: React.FC<{ p: Pt; color: string; o?: number; r?: number }> = ({ p, color, o = 1, r = 24 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={o} />;

const Poly: React.FC<{ pts: Pt[]; color: string; o?: number }> = ({ pts, color, o = 1 }) =>
  o <= 0 ? null : <polygon points={pts.map((q) => q.join(',')).join(' ')} fill={color} fillOpacity={0.16 * o} stroke={color} strokeOpacity={o} strokeWidth={4} strokeLinejoin="round" />;

/** A slab of the 0..3 block: axis k (0 x, 1 y, 2 z) fixed at v. */
const slab = (k: number, v: number): Pt[] => {
  const m = 3;
  const f = (a: number, b: number): P3 => {
    const p: P3 = [0, 0, 0];
    p[k] = v;
    p[(k + 1) % 3] = a;
    p[(k + 2) % 3] = b;
    return p;
  };
  return [S(f(0, 0)), S(f(m, 0)), S(f(m, m)), S(f(0, m))];
};

/** The dot cube. `hl` recolours (and enlarges) chosen dots; `under` / `over` draw below / above the dots. */
const Cube: React.FC<{
  n?: number;
  hl?: (p: P3) => string | undefined;
  hlR?: number;
  dots?: P3[];
  dim?: number;
  axes?: boolean;
  under?: React.ReactNode;
  over?: React.ReactNode;
  r?: number;
}> = ({ n = 4, hl, hlR = 12, dots, dim = 1, axes = true, under, over, r = 8 }) => {
  const pts = dots ?? grid(0, n - 1);
  const m = n - 1;
  return (
    <g>
      {edgesOf(n).map(([a, b, back], i) => (
        <Seg key={i} a={S(a)} b={S(b)} color={EDGE} w={3} dash={back ? '8 8' : undefined} o={dim} />
      ))}
      {under}
      {pts.map((p, i) => {
        const c = hl?.(p);
        const op = (1 - (0.45 * p[1]) / 3) * dim;
        return <circle key={i} cx={S(p)[0]} cy={S(p)[1]} r={c ? hlR : r} fill={c ?? DOT} opacity={c ? Math.max(op, 0.9 * dim) : op} />;
      })}
      {axes && (
        <>
          <Lbl p={[S([m, 0, 0])[0] + 52, S([m, 0, 0])[1] + 8]} text="x" color={C.muted} o={dim} />
          <Lbl p={[S([m, m, 0])[0] + 40, S([m, m, 0])[1] + 6]} text="y" color={C.muted} o={dim} />
          <Lbl p={[S([0, 0, m])[0] - 44, S([0, 0, m])[1]]} text="z" color={C.muted} o={dim} />
        </>
      )}
      {over}
    </g>
  );
};

/** Wraps the stage in the zoomed-out frame the 6x6x6 / 5x5x5 shells need (keeps them clear of the captions and logo). */
const Shrunk: React.FC<{ children: React.ReactNode }> = ({ children }) => <g transform="translate(190 130) scale(0.85) translate(-125 -128)">{children}</g>;

const Chime: React.FC<{ at: number }> = ({ at: t }) => (
  <Sequence from={t} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- text helpers ----------
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; out?: number; w?: number }> = ({ x, y, tex, size = 56, color, start, out, w }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 12);
  const fu = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, textAlign: w ? 'center' : undefined, whiteSpace: 'nowrap', ...fu, opacity: (fu.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextAt: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; out?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, w = 860, size = 48, color, start, out, align, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 12);
  const fu = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} color={color} weight={weight} align={align} style={{ ...fu, opacity: (fu.opacity as number) * o }}>
      {children}
    </Text>
  );
};

const Chip: React.FC<{ x: number; y: number; color: string; dashed?: boolean; start: number; size?: number; children: React.ReactNode }> = ({ x, y, color, dashed, start, size = 72, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, padding: '14px 40px', borderRadius: 30, background: C.card, border: `7px ${dashed ? 'dashed' : 'solid'} ${color}`, color, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: p, transform: `scale(${0.88 + 0.12 * p})`, boxShadow: '0 8px 26px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

const Counter: React.FC<{ x: number; y: number; n: number; color: string; size?: number; label?: string; show?: boolean }> = ({ x, y, n, color, size = 96, label, show = true }) =>
  !show ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 22, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: size, fontWeight: 900, color }}>×{n}</span>
      {label && <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>{label}</span>}
    </div>
  );

const PX = 1000; // right-hand panel
const CHOICES = ['72', '76', '140', '148', '296'];
const win = (f: number, a: number, b: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d));
/** index of the item being shown at frame f (items start at t0, one every `per` frames), or -1 before. */
const cur = (f: number, t0: number, per: number, count: number) => (f < t0 ? -1 : Math.min(count - 1, Math.floor((f - t0) / per)));

// reference lines
const LG: [P3, P3] = [[0, 1, 2], [3, 1, 2]]; // straight, four dots
const LP3: [P3, P3] = [[1, 0, 0], [3, 2, 0]]; // flat diagonal, three dots
const LPF: [P3, P3] = [[0, 0, 0], [3, 3, 0]]; // flat diagonal, four dots
const LO: [P3, P3] = [[0, 0, 0], [3, 3, 3]]; // main diagonal, four dots
const LO3: [P3, P3] = [[1, 0, 0], [3, 2, 2]]; // space diagonal, three dots (slid one step along +x)

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.3);
  return (
    <>
      <Stage>
        <Cube
          hl={(p) => (p[1] === 1 && p[2] === 2 && ease(f, t0, 18) > 0.3 ? G : [[1, 0, 0], [2, 1, 0], [3, 2, 0]].some((q) => q.join() === p.join()) && ease(f, t0 + 36, 18) > 0.3 ? PU : undefined)}
          under={
            <>
              <L3 a={LG[0]} b={LG[1]} color={G} progress={ease(f, t0, 18)} />
              <L3 a={LP3[0]} b={LP3[1]} color={PU} dashed progress={ease(f, t0 + 36, 18)} />
            </>
          }
        />
      </Stage>
      <Chip x={1050} y={290} color={G} start={t0 + 8}>4 dots: ?</Chip>
      <Chip x={1050} y={470} color={PU} dashed start={t0 + 44}>exactly 3: ?</Chip>
      <TextAt x={1050} y={650} w={800} size={72} color={C.blue} weight={900} start={at(scene, 1, 0.1)}>Guess!</TextAt>
    </>
  );
};

// ---------- question ----------
const QuestionPanel: React.FC<{ s: number[]; choices: (i: number) => number }> = ({ s, choices }) => (
  <>
    <TextAt x={PX} y={110} start={s[0]} w={500}>
      <span style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 40, fontWeight: 900 }}>AMC 10-style</span>
    </TextAt>
    <TexAt x={PX} y={225} tex={'(x,\\ y,\\ z),\\quad x,\\ y,\\ z \\in \\{0,\\ 1,\\ 2,\\ 3\\}'} size={50} start={s[1]} />
    <TextAt x={PX} y={350} w={880} size={48} start={s[2]}>
      <span style={{ color: G, fontWeight: 900 }}>64 points.</span> How many lines pass through at least three of them?
    </TextAt>
    <Choices x={PX - 70} y={640} start={choices} items={CHOICES} />
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Cube />
    </Stage>
    <QuestionPanel
      s={[at(scene, 0, 0.1), at(scene, 0, 0.25), at(scene, 0, 0.4)]}
      choices={(i) => at(scene, 0, 0.5 + 0.1 * i)}
    />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e0 = ease(f, at(scene, 0, 0.3), 12);
  const o1 = ease(f, at(scene, 1, 0.25), 14);
  const sl = LO3;
  return (
    <>
      <Stage>
        <Cube
          under={
            <>
              <Seg a={S([0, 0, 0])} b={S([3, 0, 0])} color={C.blue} w={9} o={e0} />
              <Seg a={S([0, 0, 0])} b={S([0, 3, 0])} color={C.blue} w={9} o={e0} />
              <Seg a={S([0, 0, 0])} b={S([0, 0, 3])} color={C.blue} w={9} o={e0} />
              <L3 a={sl[0]} b={sl[1]} color={C.ink} w={9} progress={o1} />
            </>
          }
          over={
            <>
              <Lbl p={[S([1.5, 0, 0])[0], S([1.5, 0, 0])[1] + 48]} text="4" color={C.blue} o={ease(f, at(scene, 0, 0.3), 10)} />
              <Lbl p={[S([0, 1.5, 0])[0] - 36, S([0, 1.5, 0])[1] + 14]} text="4" color={C.blue} o={ease(f, at(scene, 0, 0.45), 10)} />
              <Lbl p={[S([0, 0, 1.5])[0] - 40, S([0, 0, 1.5])[1]]} text="4" color={C.blue} o={ease(f, at(scene, 0, 0.6), 10)} />
              <Lbl p={[S(sl[1])[0] + 34, S(sl[1])[1] - 6]} text="3+ dots" color={C.ink} size={44} anchor="start" o={o1} />
            </>
          }
          hl={(p) => (o1 > 0.5 && [[1, 0, 0], [2, 1, 1], [3, 2, 2]].some((q) => q.join() === p.join()) ? C.ink : undefined)}
        />
      </Stage>
      <TexAt x={PX} y={200} tex={'4 \\times 4 \\times 4 = 64 \\text{ dots}'} size={56} start={at(scene, 0, 0.1)} />
      <TextAt x={PX} y={380} size={48} start={at(scene, 1, 0.05)}>Count every straight line, slanted ones too.</TextAt>
      <TextAt x={PX} y={540} size={48} start={at(scene, 1, 0.5)} color={PU}>It must hit 3 or more dots.</TextAt>
    </>
  );
};

// ---------- pause cards ----------
const makePause = (text: React.ReactNode, items: string[] | null, n: number): SceneComponent => ({ scene }) => (
  <>
    <Stage>
      <Cube n={n} />
    </Stage>
    <TextAt x={PX} y={118} size={46} start={4}>{text}</TextAt>
    {items && <Choices x={PX - 70} y={340} start={() => 4} items={items} />}
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.8)', transformOrigin: '1430px 650px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={650} tick={TICK} />
    </div>
  </>
);
const Try1 = makePause(<><span style={{ color: G }}>64 dots.</span> How many lines pass through at least three of them?</>, CHOICES, 4);
const Try2 = makePause(<>A <span style={{ color: PU }}>3 × 3 × 3</span> cube: 27 dots. How many lines pass through at least three?</>, null, 3);

// ---------- sol1-hops ----------
const Hops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row = lineOf([0, 1, 2], [1, 0, 0], 4);
  const o0 = ease(f, at(scene, 0, 0.3), 16);
  const l1 = at(scene, 1, 0.1);
  const gone = 1 - ease(f, at(scene, 2, 0), 10);
  const o1 = ease(f, l1, 14) * gone;
  const o1b = ease(f, l1 + 70, 14) * gone;
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const fadeLine = 1 - 0.55 * ease(f, l1, 12) * gone;
  const up = (p: P3, dy: number): Pt => [S(p)[0], S(p)[1] + dy];
  const icons: { v: P3; c: string; t: string; n: string }[] = [
    { v: [1, 0, 0], c: G, t: '(1, 0, 0)', n: 'straight' },
    { v: [1, 1, 0], c: PU, t: '(1, 1, 0)', n: 'flat diagonal' },
    { v: [1, 1, 1], c: OR, t: '(1, 1, 1)', n: 'space diagonal' },
  ];
  return (
    <>
      <Stage>
        <Cube
          hl={(p) => (row.some((q) => q.join() === p.join()) && o0 > 0.3 ? G : undefined)}
          under={<L3 a={row[0]} b={row[3]} color={G} progress={o0} o={fadeLine} />}
          over={
            <>
              <Arrow a={up(row[0], -44)} b={up(row[1], -44)} color={C.blue} o={ease(f, at(scene, 0, 0.55), 10) * (1 - ease(f, l1, 8))} />
              <Lbl p={up([0.5, 1, 2], -80)} text="1 hop" size={42} color={C.blue} o={ease(f, at(scene, 0, 0.55), 10) * (1 - ease(f, l1, 8))} />
              {/* hop of 2: 0 -> 2 -> 4 */}
              <Arrow a={up(row[0], -44)} b={up(row[2], -44)} color={C.blue} o={o1} />
              <Arrow a={up(row[2], -44)} b={up([4, 1, 2], -44)} color={RED} o={o1b} />
              <circle cx={S([4, 1, 2])[0]} cy={S([4, 1, 2])[1]} r={14} fill={RED} opacity={o1b} />
              <Lbl p={up([4, 1, 2], -80)} text="4 ✗" color={RED} o={o1b} />
              <Lbl p={up([1, 1, 2], -80)} text="hop 2" color={C.blue} o={o1} size={44} />
            </>
          }
        />
      </Stage>
      <TextAt x={PX} y={200} size={52} start={at(scene, 0, 0.1)} out={l1}>Evenly spaced dots.</TextAt>
      <TextAt x={PX} y={290} size={52} start={at(scene, 0, 0.5)} out={l1} color={C.blue}>The gap is one hop.</TextAt>
      <TexAt x={PX} y={200} tex={'0 \\to 2 \\to 4'} size={80} start={l1 + 20} out={l2} color={RED} />
      <TextAt x={PX} y={330} size={48} start={l1 + 60} out={l2}>The block only goes from 0 to 3.</TextAt>
      <TexAt x={PX} y={250} tex={'\\text{hop} = (a,\\ b,\\ c)'} size={64} start={l2 + 10} out={l3} />
      <TexAt x={PX} y={360} tex={'a,\\ b,\\ c \\in \\{-1,\\ 0,\\ 1\\}'} size={64} start={l2 + 40} out={l3} color={C.blue} />
      {icons.map((ic, i) => {
        const st = l3 + 12 + i * 34;
        const p = ease(f, st, 14);
        const o: Pt = [1060, 400 + i * 170];
        const tip: Pt = [o[0] + 110 * ic.v[0] + 55 * ic.v[1], o[1] - 38 * ic.v[1] - 120 * ic.v[2]];
        return (
          <div key={i}>
            <Stage>
              <g opacity={p}>
                <circle cx={o[0]} cy={o[1]} r={9} fill={DOT} />
                <Arrow a={o} b={[o[0] + (tip[0] - o[0]) * p, o[1] + (tip[1] - o[1]) * p]} color={ic.c} w={9} />
              </g>
            </Stage>
            <TextAt x={1250} y={o[1] - 78} w={640} size={44} color={ic.c} start={st + 8} weight={900}>{ic.n}</TextAt>
            <TexAt x={1250} y={o[1] - 18} tex={`\\text{hop } ${ic.t}`} size={44} start={st + 14} color={C.ink} />
          </div>
        );
      })}
    </>
  );
};


// ---------- sol1-straight ----------
const Straight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o0 = ease(f, at(scene, 0, 0.3), 16);
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const face = ease(f, at(scene, 1, 0.25), 14);
  const faceOut = 1 - ease(f, l2 + 4, 12);
  const t0 = at(scene, 2, 0.04);
  const per = 7;
  const k = cur(f, t0, per, 16);
  const spots = range(16).map((i): [number, number] => [i % 4, Math.floor(i / 4)]);
  const mainO = (1 - ease(f, l2, 10)) * o0;
  const faceOn = (p: P3) => p[0] === 0 && face * faceOut > 0.5;
  const sliding = k >= 0;
  return (
    <>
      <Stage>
        <Cube
          hl={(p) => (sliding ? (k >= 0 && spots.slice(0, k + 1).some(([y, z]) => p[1] === y && p[2] === z) ? G : undefined) : faceOn(p) ? G : o0 > 0.3 && p[1] === 1 && p[2] === 2 ? G : undefined)}
          under={
            <>
              <Poly pts={[S([0, 0, 0]), S([0, 3, 0]), S([0, 3, 3]), S([0, 0, 3])]} color={G} o={face * faceOut} />
              <L3 a={LG[0]} b={LG[1]} color={G} progress={o0} o={mainO} />
              {spots.map(([y, z], i) => (i > k ? null : <L3 key={i} a={[0, y, z]} b={[3, y, z]} color={G} progress={ease(f, t0 + per * i, 8)} o={i === k ? 1 : 0.3} w={i === k ? 9 : 6} />))}
            </>
          }
          over={
            <>
              <Ring p={S([0, 1, 2])} color={C.ink} o={face * faceOut} />
              <Lbl p={[268, 640]} text="16 spots" color={G} anchor="end" o={face * faceOut} />
            </>
          }
        />
      </Stage>
      <TextAt x={PX} y={190} size={54} color={G} start={at(scene, 0, 0.35)} out={l1} weight={900}>Along an edge: all 4 dots.</TextAt>
      <TextAt x={PX} y={190} size={54} start={at(scene, 1, 0.05)} out={l2}>3 directions: x, y or z.</TextAt>
      <TextAt x={PX} y={300} size={48} start={at(scene, 1, 0.45)} out={l2} color={C.muted}>Each line is fixed by its spot on a face.</TextAt>
      <Counter x={PX} y={170} n={Math.max(1, k + 1)} color={G} label="lines, one per spot" show={f >= t0} />
      <TexAt x={PX} y={420} tex={'3 \\text{ directions} \\times 16 = 48'} size={64} start={at(scene, 2, 0.72)} color={G} />
    </>
  );
};

// ---------- sol1-flat ----------
const GL = (i: number, j: number): Pt => [1100 + 110 * i, 700 - 110 * j];
type GLine = { a: [number, number]; b: [number, number]; n: number };
const FAM1: GLine[] = [
  { a: [0, 0], b: [3, 3], n: 4 },
  { a: [1, 0], b: [3, 2], n: 3 },
  { a: [0, 1], b: [2, 3], n: 3 },
  { a: [2, 0], b: [3, 1], n: 2 },
  { a: [0, 2], b: [1, 3], n: 2 },
];
const FAM2: GLine[] = [
  { a: [0, 3], b: [3, 0], n: 4 },
  { a: [0, 2], b: [2, 0], n: 3 },
  { a: [1, 3], b: [3, 1], n: 3 },
];
const GridLine: React.FC<{ l: GLine; progress: number; o?: number }> = ({ l, progress, o = 1 }) => (
  <Seg a={GL(...l.a)} b={GL(...l.b)} color={l.n === 2 ? '#a3abbb' : PU} w={l.n === 2 ? 7 : 10} dash={l.n === 4 ? undefined : DASH} progress={progress} o={o} />
);

const Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xf = at(scene, 0, 0.62);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const cubeO = Math.min(1, Math.max(0, 1 - ease(f, xf, 16) + ease(f, l4, 14)));
  const gridO = ease(f, xf + 6, 16) * (1 - ease(f, l4, 12));
  const floorO = ease(f, at(scene, 0, 0.12), 12) * (1 - ease(f, xf, 16));
  const t4 = at(scene, 4, 0.04);
  const per = 11;
  const k = cur(f, t4, per, 12);
  const order: [number, number][] = [2, 1, 0].flatMap((ax) => range(4).map((v): [number, number] => [ax, v]));
  const lab = (p: Pt, text: string, color: string, o: number, size = 52) => <Lbl p={p} text={text} color={color} o={o} size={size} />;
  const t1 = ease(f, at(scene, 1, 0.25), 14);
  const f1 = 1 - 0.7 * ease(f, l3, 12);
  return (
    <>
      <Stage>
        <g opacity={cubeO}>
          <Cube
            axes={false}
            hl={(p) => (f < xf + 16 && p[2] === 0 && floorO > 0.4 ? PU : k >= 0 && p[order[k][0]] === order[k][1] ? PU : undefined)}
            under={
              <>
                <Poly pts={[S([0, 0, 0]), S([3, 0, 0]), S([3, 3, 0]), S([0, 3, 0])]} color={PU} o={floorO} />
                {k >= 0 && <Poly pts={slab(order[k][0], order[k][1])} color={PU} o={1} />}
              </>
            }
          />
        </g>
        <g opacity={gridO}>
          {range(16).map((i) => (
            <circle key={i} cx={GL(i % 4, Math.floor(i / 4))[0]} cy={GL(i % 4, Math.floor(i / 4))[1]} r={15} fill={DOT} />
          ))}
          <g opacity={f1}>
            <GridLine l={FAM1[0]} progress={ease(f, at(scene, 1, 0.25), 16)} />
            <GridLine l={FAM1[1]} progress={ease(f, at(scene, 2, 0.05), 14)} />
            <GridLine l={FAM1[2]} progress={ease(f, at(scene, 2, 0.25), 14)} />
            <GridLine l={FAM1[3]} progress={ease(f, at(scene, 2, 0.55), 12)} />
            <GridLine l={FAM1[4]} progress={ease(f, at(scene, 2, 0.7), 12)} />
            {lab([1485, 370], '4', PU, t1, 56)}
            {lab([1485, 480], '3', PU, ease(f, at(scene, 2, 0.15), 10), 56)}
            {lab([1320, 318], '3', PU, ease(f, at(scene, 2, 0.35), 10), 56)}
            {lab([1520, 590], '2 ✗', '#8a91a0', ease(f, at(scene, 2, 0.62), 10), 50)}
            {lab([1210, 318], '2 ✗', '#8a91a0', ease(f, at(scene, 2, 0.78), 10), 50)}
          </g>
          <GridLine l={FAM2[0]} progress={ease(f, at(scene, 3, 0.05), 16)} />
          <GridLine l={FAM2[1]} progress={ease(f, at(scene, 3, 0.22), 14)} />
          <GridLine l={FAM2[2]} progress={ease(f, at(scene, 3, 0.38), 14)} />
        </g>
      </Stage>
      <TextAt x={170} y={290} w={760} size={54} start={at(scene, 0, 0.7)} out={l4} color={PU}>One flat layer: 4 × 4 dots</TextAt>
      <TexAt x={170} y={430} tex={'2 \\times 3 = 6'} size={90} start={at(scene, 3, 0.6)} out={l4} color={PU} />
      <TextAt x={170} y={560} w={760} size={46} start={at(scene, 3, 0.66)} out={l4} color={C.muted}>2 directions × 3 lines = 6 per layer</TextAt>
      <Counter x={PX} y={170} n={Math.max(1, k + 1)} color={PU} label="layers" show={f >= t4} />
      <TextAt x={PX} y={310} size={46} start={at(scene, 4, 0.3)} color={C.muted}>3 ways to slice × 4 layers each</TextAt>
      <TexAt x={PX} y={420} tex={'12 \\times 6 = 72'} size={80} start={at(scene, 4, 0.62)} color={PU} />
    </>
  );
};

// ---------- sol1-space ----------
const MAIN4: [P3, P3][] = [LO, [[3, 0, 0], [0, 3, 3]], [[0, 3, 0], [3, 0, 3]], [[0, 0, 3], [3, 3, 0]]];
const NB: P3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const nbLine = (d: P3): [P3, P3] => {
  const pts = lineOf([0, 0, 0], [1, 1, 1], 4).map((p): P3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]]).filter((p) => inBox(p, 4));
  return [pts[0], last(pts)];
};

const Space: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const o0 = ease(f, at(scene, 0, 0.35), 22);
  const t2 = at(scene, 2, 0.12);
  const per = 26;
  const k = cur(f, t2, per, 6);
  const others = 1 - ease(f, l2, 12);
  const nbs = NB.map(nbLine);
  const mainDots = lineOf([0, 0, 0], [1, 1, 1], 4);
  const nDir = f < l1 ? 1 : 1 + [0.1, 0.35, 0.6].filter((t) => f >= at(scene, 1, t)).length;
  return (
    <>
      <Stage>
        <Cube
          hl={(p) => {
            if (k >= 0) {
              const [a, b] = nbs[k];
              const dots = lineOf(a, [1, 1, 1], 3);
              void b;
              return dots.some((q) => q.join() === p.join()) || mainDots.some((q) => q.join() === p.join()) ? OR : undefined;
            }
            return MAIN4.slice(0, nDir).some(([a, b]) => lineOf(a, [(b[0] - a[0]) / 3, (b[1] - a[1]) / 3, (b[2] - a[2]) / 3], 4).some((q) => q.join() === p.join())) && o0 > 0.3 ? OR : undefined;
          }}
          under={
            <>
              <L3 a={LO[0]} b={LO[1]} color={OR} progress={o0} o={k >= 0 ? 0.6 : 1} />
              {MAIN4.slice(1).map(([a, b], i) => (
                <L3 key={i} a={a} b={b} color={OR} progress={ease(f, at(scene, 1, 0.1 + 0.25 * i), 16)} o={others} />
              ))}
              {nbs.map(([a, b], i) => (i > k ? null : <L3 key={i} a={a} b={b} color={OR} dashed progress={ease(f, t2 + per * i, 16)} o={i === k ? 1 : 0.35} w={i === k ? 9 : 6} />))}
            </>
          }
        />
      </Stage>
      <TextAt x={PX} y={170} size={52} start={at(scene, 0, 0.1)} out={l1} color={OR}>All 3 coordinates change.</TextAt>
      <TexAt x={PX} y={300} tex={'(0,0,0),\\ (1,1,1),\\ (2,2,2),\\ (3,3,3)'} size={48} start={at(scene, 0, 0.5)} out={l1} />
      <Counter x={PX} y={150} n={nDir} color={OR} label="long diagonals" show={f >= l1 && f < l2} />
      <TextAt x={PX} y={290} size={48} start={at(scene, 1, 0.65)} out={l2} color={C.muted}>4 directions</TextAt>
      <Counter x={PX} y={150} n={Math.max(1, k + 1)} color={OR} label="neighbors" show={f >= t2} />
      <TextAt x={PX} y={290} size={46} start={t2 + 6} color={C.muted}>Slide along x, y or z, either way: 3 dots.</TextAt>
      <TexAt x={PX} y={480} tex={'4 \\times (1 + 6) = 28'} size={80} start={at(scene, 3, 0.35)} color={OR} />
      <TextAt x={PX} y={600} size={46} start={at(scene, 3, 0.55)} color={C.muted}>1 long diagonal + 6 neighbors</TextAt>
    </>
  );
};

// ---------- sol1-total ----------
const LegendRow: React.FC<{ y: number; start: number; dashed?: boolean; label: string; tex: string }> = ({ y, start, dashed, label, tex }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={90} height={20}>
        <line x1={6} y1={10} x2={84} y2={10} stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} />
      </svg>
      <div style={{ width: 200, fontSize: 40, fontWeight: 800 }}>{label}</div>
      <Tex tex={tex} size={56} />
    </div>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 0, 0.93);
  const tc = (c: string, v: string) => `\\textcolor{${c}}{${v}}`;
  return (
    <>
      <Stage>
        <Cube />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 120, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.08)) }}>
        <Tex tex={`${tc(G, '48')} + ${tc(PU, '72')} + ${tc(OR, '28')} =`} size={66} />
        <div style={{ opacity: ease(f, end, 10) }}>
          <Tex tex="148" size={80} color={C.green} />
        </div>
      </div>
      <Answer x={1700} y={360} value="D" start={end} chime={CHIME} />
      <Confetti x={1700} y={360} start={end} seed={7} />
      <LegendRow y={520} start={at(scene, 1, 0.25)} label="4 dots" tex={`${tc(G, '48')} + ${tc(PU, '24')} + ${tc(OR, '4')} = 76`} />
      <LegendRow y={630} start={at(scene, 2, 0.1)} dashed label="exactly 3" tex={`${tc(PU, '48')} + ${tc(OR, '24')} = 72`} />
      <TextAt x={PX} y={745} size={54} color={G} weight={900} start={at(scene, 2, 0.6)}>76 &gt; 72: four dots win by 4!</TextAt>
    </>
  );
};

// ---------- sol2-shell ----------
const SHELL6 = grid(-1, 4).filter((p) => !inBox(p, 4));
const ShellDots: React.FC<{ pts: P3[]; start: number; r?: number; color?: string }> = ({ pts, start, r = 5, color = SHELL }) => {
  const f = useCurrentFrame();
  return (
    <>
      {pts.map((p, i) => {
        const o = ease(f, start + (i % 40) * 1.5, 14) * (1 - (0.4 * Math.max(0, p[1])) / 4);
        return o <= 0 ? null : <circle key={i} cx={S(p)[0]} cy={S(p)[1]} r={r} fill={color} opacity={o} />;
      })}
    </>
  );
};

const Pulse: React.FC<{ p: P3; start: number; color: string; r?: number }> = ({ p, start, color, r = 11 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  const k = 1 + 0.18 * Math.sin((f - start) / 4);
  return (
    <>
      <circle cx={S(p)[0]} cy={S(p)[1]} r={r} fill={color} opacity={o} />
      <Ring p={S(p)} color={color} o={o} r={24 * k} />
    </>
  );
};

const Shell: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.12);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const keep = 1 - 0.55 * ease(f, l3, 12);
  const t0 = at(scene, 0, 0.25);
  const big = ease(f, at(scene, 4, 0.15), 14);
  return (
    <>
      <Stage>
        <Shrunk>
          <Cube
            under={
              <>
                <ShellDots pts={SHELL6} start={l1} r={5 + 3 * big} color={big > 0.5 ? '#8f9aae' : SHELL} />
                <L3 a={LG[0]} b={LG[1]} color={G} progress={ease(f, t0, 16)} o={keep} />
                <L3 a={LPF[0]} b={LPF[1]} color={PU} progress={ease(f, t0 + 24, 16)} o={keep} />
                <L3 a={LO[0]} b={LO[1]} color={OR} progress={ease(f, t0 + 48, 16)} o={keep} />
                {/* extend one hop past each end */}
                <L3 a={[-1, 1, 2]} b={[0, 1, 2]} color={G} progress={ease(f, l2 + 14, 12)} o={keep} />
                <L3 a={[3, 1, 2]} b={[4, 1, 2]} color={G} progress={ease(f, l2 + 14, 12)} o={keep} />
                <L3 a={[-1, -1, -1]} b={[0, 0, 0]} color={OR} progress={ease(f, l2 + 70, 12)} o={keep} />
                <L3 a={[3, 3, 3]} b={[4, 4, 4]} color={OR} progress={ease(f, l2 + 70, 12)} o={keep} />
                {/* the shell dot (-1,4,2) and its one line */}
                <L3 a={[-1, 4, 2]} b={[4, -1, 2]} color={PU} progress={ease(f, l3 + 60, 30)} />
              </>
            }
            over={
              <>
                {f < l3 + 10 && (
                  <>
                    <Pulse p={[-1, 1, 2]} start={l2 + 24} color={G} />
                    <Pulse p={[4, 1, 2]} start={l2 + 24} color={G} />
                    <Pulse p={[-1, -1, -1]} start={l2 + 80} color={OR} />
                    <Pulse p={[4, 4, 4]} start={l2 + 80} color={OR} />
                  </>
                )}
                <Pulse p={[-1, 4, 2]} start={l3 + 8} color={PU} />
                <Pulse p={[4, -1, 2]} start={l3 + 100} color={PU} />
              </>
            }
          />
        </Shrunk>
      </Stage>
      <TextAt x={PX} y={170} size={52} start={at(scene, 0, 0.1)} color={G} out={l1} weight={900}>Only the four-dot lines.</TextAt>
      <TextAt x={PX} y={170} size={52} start={l1} out={l2}>One more layer of dots: 6 × 6 × 6.</TextAt>
      <TextAt x={PX} y={170} size={50} start={l2 + 6} out={l3}>One hop past each end lands on the new layer.</TextAt>
      <TexAt x={PX} y={200} tex={'-1 \\to \\text{steps up}'} size={60} start={l3 + 14} />
      <TexAt x={PX} y={300} tex={'\\phantom{-}4 \\to \\text{steps down}'} size={60} start={l3 + 40} />
      <TexAt x={PX} y={400} tex={'\\phantom{-}2 \\to \\text{stays}'} size={60} start={l3 + 66} />
      <TexAt x={PX} y={540} tex={'6^3 - 4^3 = 216 - 64 = 152'} size={60} start={l4 + 10} />
      <TexAt x={PX} y={680} tex={'152 \\div 2 = 76'} size={72} start={at(scene, 5, 0.1)} color={G} />
    </>
  );
};

// ---------- sol2-middles ----------
const Bracket: React.FC<{ a: Pt; b: Pt; dy: number; color: string; o: number }> = ({ a, b, dy, color, o }) =>
  o <= 0 ? null : <path d={`M ${a[0]} ${a[1] + dy} L ${a[0]} ${a[1] + dy + 12} L ${b[0]} ${a[1] + dy + 12} L ${b[0]} ${a[1] + dy}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const TRow: React.FC<{ y: number; start: number; label: string; color: string; tex: string }> = ({ y, start, label, color, tex }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 175, fontSize: 40, fontWeight: 900, color }}>{label}</div>
      <Tex tex={tex} size={46} />
    </div>
  );
};

const Middles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i, 0);
  const inner = (v: number) => v === 1 || v === 2;
  const w3 = f >= l(3) && f < l(4);
  const w4 = f >= l(4) && f < l(5);
  const w5 = f >= l(5) && f < l(6);
  const triple = lineOf([0, 1, 2], [1, 0, 0], 3);
  const o0 = ease(f, at(scene, 0, 0.2), 14);
  const o1 = ease(f, at(scene, 1, 0.1), 14);
  const lineFade = 1 - ease(f, l(2), 12);
  const slabs = ease(f, at(scene, 2, 0.2), 14) * (1 - ease(f, l(3), 12));
  const ringP = S([1, 1, 2]);
  const l1 = l(1);
  const end7 = at(scene, 7, 0.93);
  return (
    <>
      <Stage>
        <Cube
          hl={(p) => {
            if (w3 && inner(p[0])) return G;
            if (w4 && inner(p[0]) && inner(p[1])) return PU;
            if (w5 && inner(p[0]) && inner(p[1]) && inner(p[2])) return OR;
            if (f < l(2) && p[1] === 1 && p[2] === 2 && p[0] <= (f >= l1 ? 3 : 2) && o0 > 0.3) return G;
            if (f >= l1 && f < l(2) && [[1, 0, 0], [2, 1, 0], [3, 2, 0]].some((q) => q.join() === p.join()) && o1 > 0.3) return PU;
            return undefined;
          }}
          under={
            <>
              <L3 a={[0, 1, 2]} b={f >= l1 ? [3, 1, 2] : [2, 1, 2]} color={G} progress={o0} o={lineFade} />
              <L3 a={LP3[0]} b={LP3[1]} color={PU} dashed progress={o1} o={lineFade} />
              <Poly pts={slab(0, 1)} color={G} o={slabs} />
              <Poly pts={slab(0, 2)} color={G} o={slabs} />
            </>
          }
          over={
            <>
              <Ring p={ringP} color={C.blue} o={o0 * (f < l1 ? 1 : lineFade)} r={26} />
              <Bracket a={S(triple[0])} b={S(triple[2])} dy={34} color={C.blue} o={o1 * lineFade} />
              <Bracket a={S([1, 1, 2])} b={S([3, 1, 2])} dy={62} color={C.blue} o={ease(f, at(scene, 1, 0.3), 14) * lineFade} />
              <Ring p={S([2, 1, 0])} color={PU} o={ease(f, at(scene, 1, 0.55), 14) * lineFade} r={26} />
            </>
          }
        />
      </Stage>
      <TextAt x={PX} y={170} size={52} start={at(scene, 0, 0.2)} out={l(2)} color={C.blue}>Middle = center of 3 dots in a row.</TextAt>
      <TextAt x={PX} y={300} size={50} start={at(scene, 1, 0.3)} out={l(2)}>4-dot line: 2 triples</TextAt>
      <TextAt x={PX} y={400} size={50} start={at(scene, 1, 0.6)} out={l(2)} color={PU}>3-dot line: 1 triple</TextAt>
      <TextAt x={PX} y={200} size={52} start={at(scene, 2, 0.1)} out={l(3)}>Moving along x, the middle sits at</TextAt>
      <TexAt x={PX} y={300} tex={'x = 1 \\text{ or } x = 2'} size={70} start={at(scene, 2, 0.4)} out={l(3)} color={G} />
      <TRow y={170} start={l(3) + 20} label="Straight" color={G} tex={'2 \\times 16 = 32,\\ \\times 3 = 96'} />
      <TRow y={285} start={l(4) + 20} label="Flat" color={PU} tex={'2 \\times 2 \\times 4 = 16,\\ \\times 6 = 96'} />
      <TRow y={400} start={l(5) + 20} label="Space" color={OR} tex={'2 \\times 2 \\times 2 = 8,\\ \\times 4 = 32'} />
      <TexAt x={PX} y={500} tex={'96 + 96 + 32 = 224'} size={66} start={l(6) + 14} />
      <TextAt x={PX} y={585} size={42} start={at(scene, 6, 0.55)} color={C.muted}>every 4-dot line counted twice</TextAt>
      <div style={{ position: 'absolute', left: PX, top: 650, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, l(7) + 10) }}>
        <Tex tex={'224 - 76 ='} size={66} />
        <div style={{ opacity: ease(f, end7, 10) }}>
          <Tex tex="148" size={78} color={C.green} />
        </div>
      </div>
      <Chime at={end7} />
      <TextAt x={PX} y={745} size={42} start={l(8) + 6} color={C.muted}>Multiply instead of drawing every line.</TextAt>
    </>
  );
};

// ---------- traps ----------
const Card: React.FC<{ y: number; start: number; letter: string; label: string; tex: string }> = ({ y, start, letter, label, tex }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 930, height: 128, borderRadius: 26, background: C.card, border: `5px solid ${RED}`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      {letter && <div style={{ width: 76, height: 76, borderRadius: '50%', background: RED, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>}
      <div style={{ whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>{label}</div>
        <Tex tex={tex} size={46} />
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i, 0);
  const vA = win(f, l(0), l(1));
  const vB = win(f, l(1), l(2));
  const vC = win(f, l(2), l(4));
  const vE = ease(f, l(4), 12);
  const nbs = NB.map(nbLine);
  const cs = [0.1, 0.3, 0.5, 0.7];
  return (
    <>
      <Stage>
        <Cube
          under={
            <>
              <g opacity={vA}>
                <L3 a={LP3[0]} b={LP3[1]} color={PU} dashed w={9} />
                <L3 a={LO3[0]} b={LO3[1]} color={OR} dashed w={9} />
              </g>
              <g opacity={vB}>
                <L3 a={LG[0]} b={LG[1]} color={G} w={9} />
                <L3 a={LPF[0]} b={LPF[1]} color={PU} w={9} />
                <L3 a={LO[0]} b={LO[1]} color={OR} w={9} />
              </g>
              <g opacity={vC}>
                <L3 a={LO[0]} b={LO[1]} color={OR} w={9} />
                {nbs.slice(0, 4).map(([a, b], i) => (
                  <L3 key={i} a={a} b={b} color={OR} dashed progress={ease(f, at(scene, 2, cs[i]), 14)} w={8} />
                ))}
                {nbs.slice(4).map(([a, b], i) => (
                  <g key={i}>
                    <L3 a={a} b={b} color={RED} dashed progress={ease(f, at(scene, 3, 0.1 + 0.2 * i), 14)} w={8} />
                    <Lbl p={[(S(a)[0] + S(b)[0]) / 2 + 40, (S(a)[1] + S(b)[1]) / 2]} text="✗" color={RED} size={72} o={ease(f, at(scene, 3, 0.25 + 0.2 * i), 10)} />
                  </g>
                ))}
              </g>
              <g opacity={vE}>
                <L3 a={LG[0]} b={LG[1]} color={G} w={9} />
                <Arrow a={[S(LG[0])[0], S(LG[0])[1] - 52]} b={[S(LG[1])[0], S(LG[1])[1] - 52]} color={RED} o={ease(f, at(scene, 4, 0.3), 14)} />
                <Arrow a={[S(LG[1])[0], S(LG[1])[1] + 52]} b={[S(LG[0])[0], S(LG[0])[1] + 52]} color={RED} o={ease(f, at(scene, 4, 0.55), 14)} />
              </g>
            </>
          }
        />
      </Stage>
      <Card y={100} start={l(0) + 10} letter="A" label="only the three-dot lines" tex={'48 + 24 = 72'} />
      <Card y={242} start={l(1) + 10} letter="B" label="only four-dot lines (tic-tac-toe wins)" tex={'48 + 24 + 4 = 76'} />
      <Card y={384} start={l(2) + 10} letter="C" label="slide along x and y only: 4 neighbors" tex={'48 + 72 + 4 \\times (1 + 4) = 140'} />
      <Card y={526} start={l(3) + 10} letter="" label="8 lines short of 148" tex={'148 - 8 = 140'} />
      <Card y={668} start={l(4) + 10} letter="E" label="every line counted from both ends" tex={'148 \\times 2 = 296'} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Cube n={3} />
    </Stage>
    <TexAt x={PX} y={190} tex={'3 \\times 3 \\times 3 = 27 \\text{ dots}'} size={66} start={at(scene, 0, 0.35)} color={G} />
    <TextAt x={PX} y={380} size={52} start={at(scene, 1, 0.1)}>How many lines pass through at least three of the dots?</TextAt>
  </>
);

// ---------- variant-answer ----------
const SHELL5 = grid(-1, 3).filter((p) => !inBox(p, 3));
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const end2 = at(scene, 2, 0.88);
  const tc = (c: string, v: string) => `\\textcolor{${c}}{${v}}`;
  return (
    <>
      <Stage>
        <Shrunk>
          <Cube n={3} under={<ShellDots pts={SHELL5} start={at(scene, 0, 0.15)} r={f >= l1 ? 8 : 5} color={f >= l1 ? '#8f9aae' : SHELL} />} />
        </Shrunk>
      </Stage>
      <TextAt x={PX} y={150} size={52} start={at(scene, 0, 0.2)}>One more layer: 5 × 5 × 5.</TextAt>
      <TexAt x={PX} y={270} tex={'5^3 - 3^3 = 125 - 27 = 98'} size={64} start={l1 + 10} />
      <div style={{ position: 'absolute', left: PX, top: 400, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.1)) }}>
        <Tex tex={'98 \\div 2 ='} size={70} />
        <div style={{ opacity: ease(f, end2, 10) }}>
          <Tex tex="49" size={84} color={C.green} />
        </div>
      </div>
      <Chime at={end2} />
      <TexAt x={PX} y={570} tex={`${tc(G, '27')} + ${tc(PU, '18')} + ${tc(OR, '4')} = 49`} size={70} start={at(scene, 3, 0.35)} />
      <TextAt x={PX} y={680} size={44} start={at(scene, 3, 0.5)} color={C.muted}>straight + flat + space</TextAt>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <TextAt x={960} y={220} w={1500} size={62} start={at(scene, 0, 0.1)} align="center">
      Every hop is <span style={{ color: C.blue }}>0 or ±1</span>, so sort lines by <span style={{ color: G }}>direction</span>.
    </TextAt>
    <TextAt x={960} y={450} w={1500} size={62} start={at(scene, 1, 0.1)} align="center">
      Count full lines: wrap in <span style={{ color: PU }}>one more layer</span>, then count the ends <span style={{ color: OR }}>÷ 2</span>.
    </TextAt>
    <SignOff start={at(scene, 2, 0.1)} text="You've got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-hops': Hops,
  'sol1-straight': Straight,
  'sol1-flat': Flat,
  'sol1-space': Space,
  'sol1-total': Total,
  'sol2-shell': Shell,
  'sol2-middles': Middles,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the dot cube with one solid four-dot line and one dashed three-dot line. No numbers.
export const Thumb: React.FC = () => {
  const k = 1.3;
  const T = (p: P3): Pt => [20 + k * (S(p)[0] - 300), 20 + k * (S(p)[1] - 286)];
  const line = (a: P3, b: P3, c: string, dashed: boolean) => (
    <>
      <line x1={T(a)[0]} y1={T(a)[1]} x2={T(b)[0]} y2={T(b)[1]} stroke={c} strokeWidth={22} strokeLinecap="round" opacity={0.25} />
      <line x1={T(a)[0]} y1={T(a)[1]} x2={T(b)[0]} y2={T(b)[1]} stroke={c} strokeWidth={12} strokeLinecap="round" strokeDasharray={dashed ? '22 18' : undefined} />
    </>
  );
  const on = (p: P3): string | undefined =>
    p[1] === 1 && p[2] === 2 ? G : [[1, 0, 0], [2, 1, 0], [3, 2, 0]].some((q) => q.join() === p.join()) ? PU : undefined;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span style={{ color: G }}>4 Dots</span>, <>or <span style={{ color: PU }}>3?</span></>]}>
      <svg viewBox="0 0 730 660" style={{ width: '100%', height: '100%' }}>
        {edgesOf(4).map(([a, b, back], i) => (
          <line key={i} x1={T(a)[0]} y1={T(a)[1]} x2={T(b)[0]} y2={T(b)[1]} stroke={EDGE} strokeWidth={5} strokeDasharray={back ? '12 10' : undefined} />
        ))}
        {line(LG[0], LG[1], G, false)}
        {line(LP3[0], LP3[1], PU, true)}
        {GRID4.map((p, i) => (
          <circle key={i} cx={T(p)[0]} cy={T(p)[1]} r={on(p) ? 17 : 13} fill={on(p) ?? DOT} opacity={on(p) ? 1 : 1 - (0.45 * p[1]) / 3} />
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
void pop;
