import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-half-circles-two-sides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const INF = 1e9;
const BLU = '#3c83f6'; // bottom half circle
const AMB = '#f59f0a'; // left half circle
const VIO = C.violet; // leaf
const GRN = C.primary; // shaded region, found
const RED = '#ef4343';
const GRAY = '#c6ccd9';
const SLA = '#5b6578'; // triangle
const GOOD = '#12843b';

// ---------- word timing (words.json, frames relative to the line start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w;
};
/** Scene-relative frame of the first word of a spoken phrase in line i (`nth` = which occurrence). Throws when it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const tk = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- geometry (maths coordinates, y up, side 8; the variant only changes the labels) ----------
const K = 80;
const m = (p: Pt): Pt => [180 + p[0] * K, 780 - p[1] * K];
const PI = Math.PI;
const arc = (c: Pt, a0: number, a1: number, n = 48): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [c[0] + 4 * Math.cos(a), c[1] + 4 * Math.sin(a)] as Pt;
  });
const O: Pt = [0, 0];
const MID: Pt = [4, 4];
const CB: Pt = [4, 0]; // centre of the bottom half circle
const CL: Pt = [0, 4]; // centre of the left half circle
const SQ: Pt[] = [O, [8, 0], [8, 8], [0, 8]];
const arcB = arc(CB, PI, 0); // from the shared corner
const arcL = arc(CL, -PI / 2, PI / 2); // from the shared corner
const LEAF: Pt[] = [...arc(CB, PI, PI / 2), ...arc(CL, 0, -PI / 2)];
const REG = {
  shaded: [[0, 8], [8, 8], ...arc(CB, 0, PI / 2), ...arc(CL, 0, PI / 2)] as Pt[],
  tr: [MID, [8, 4], [8, 8], [4, 8]] as Pt[],
  bl: [O, CB, MID, CL] as Pt[],
  br: [[8, 0], [8, 4], MID, ...arc(CB, PI / 2, 0)] as Pt[], // shaded part of the bottom right square
  tl: [[0, 8], [4, 8], MID, ...arc(CL, 0, PI / 2)] as Pt[],
  wedgeR: [CB, ...arc(CB, 0, PI / 2)] as Pt[],
  wedgeT: [CL, ...arc(CL, 0, PI / 2)] as Pt[],
  wedgeLeaf: [CB, ...arc(CB, PI / 2, PI)] as Pt[], // quarter circle that holds the upper piece
  triLow: [O, CB, MID] as Pt[],
  triUp: [O, CL, MID] as Pt[],
  piece: arc(CB, PI, PI / 2), // upper piece: arc closed by the cut
  gapUp: [CL, MID, ...arc(CB, PI / 2, PI)] as Pt[], // bottom left square, above the leaf
  gapLow: [CB, MID, ...arc(CL, 0, -PI / 2)] as Pt[], // below the leaf
};

// ---------- drawing helpers (inside <Stage>) ----------
type MM = (p: Pt) => Pt;
const s2 = (pts: Pt[], mm: MM = m) => pts.map((p) => mm(p).join(',')).join(' ');
const Shade: React.FC<{ pts: Pt[]; color: string; o?: number; mm?: MM; stroke?: string; w?: number }> = ({ pts, color, o = 1, mm, stroke, w = 6 }) =>
  o <= 0.01 ? null : <polygon points={s2(pts, mm)} fill={color} opacity={o} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" />;
const Line: React.FC<{ pts: Pt[]; color: string; w?: number; o?: number; prog?: number; mm?: MM }> = ({ pts, color, w = 8, o = 1, prog = 1, mm }) =>
  o <= 0.01 || prog <= 0 ? null : (
    <polyline points={s2(pts, mm)} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" strokeLinejoin="round" {...(prog < 1 ? { pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - prog } : {})} />
  );
const Dash: React.FC<{ a: Pt; b: Pt; color?: string; o: number }> = ({ a, b, color = C.ink, o }) =>
  o <= 0.01 ? null : <line x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={color} strokeWidth={6} strokeDasharray="16 14" strokeLinecap="round" opacity={o} />;
const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 14, o = 1 }) =>
  o <= 0.01 ? null : <circle cx={m(p)[0]} cy={m(p)[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; dx?: number; dy?: number; halo?: string }> = ({ p, text, color = C.ink, size = 54, o = 1, dx = 0, dy = 0, halo = '#fff' }) =>
  o <= 0.01 ? null : (
    <text x={m(p)[0] + dx} y={m(p)[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={halo} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

/** Figure H: gray square, white half discs, the two arcs, the outline. `grow` scales the half discs out of the shared corner. */
const Fig: React.FC<{ found?: number; growB?: number; growL?: number; cb?: string; cl?: string; children?: React.ReactNode }> = ({ found = 0, growB = 1, growL = 1, cb = BLU, cl = AMB, children }) => {
  const sc = (pts: Pt[], g: number): Pt[] => pts.map((p) => [p[0] * g, p[1] * g]);
  return (
    <>
      <Shade pts={SQ} color={GRAY} />
      <Shade pts={REG.shaded} color={GRN} o={0.75 * found} />
      {growB > 0 && <Shade pts={sc(arcB, growB)} color="#fff" />}
      {growL > 0 && <Shade pts={sc(arcL, growL)} color="#fff" />}
      {children}
      <polygon points={s2(SQ)} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {growB > 0 && <Line pts={sc(arcB, growB)} color={cb} />}
      {growL > 0 && <Line pts={sc(arcL, growL)} color={cl} />}
    </>
  );
};
/** Side labels: the whole side under and to the right, or two halves of each. */
const Sides: React.FC<{ t: string; o?: number; half?: boolean; size?: number }> = ({ t, o = 1, half = false, size = 54 }) => (
  <>
    {(half ? [2, 6] : [4]).map((v) => (
      <g key={v}>
        <Lbl p={[v, 0]} dy={(36 * size) / 54} text={t} o={o} halo={C.bg} size={size} />
        <Lbl p={[8, v]} dx={((t.length > 1 ? 46 : 36) * size) / 54} text={t} o={o} halo={C.bg} size={size} />
      </g>
    ))}
  </>
);
const Grid: React.FC<{ prog: number; glow?: number }> = ({ prog, glow = 0 }) => (
  <>
    <Line pts={[[4, 8], CB]} color={VIO} w={26} o={0.35 * glow} />
    <Line pts={[CL, [8, 4]]} color={VIO} w={26} o={0.35 * glow} />
    <Line pts={[[4, 8], CB]} color={C.ink} w={5} prog={prog} />
    <Line pts={[CL, [8, 4]]} color={C.ink} w={5} prog={prog} />
  </>
);

// ---------- panel helpers (HTML, right side) ----------
const PX = 970;
type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const Eq: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; center?: boolean }> = ({ x = PX, y, parts, size = 60, color = C.ink, end = INF, center }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: typeof t === 'string' && t.startsWith('{}') ? -14 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 54, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string, color?: string) => <span style={{ color }}>{t}</span>;
const Note: React.FC<{ from: number; to?: number; y: number; x?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to = INF, y, x = PX, size = 54, color = C.ink, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 1880 - x, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Box: React.FC<{ y: number; start: number; color: string; children: React.ReactNode }> = ({ y, start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 890, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 28px', textAlign: 'center', fontSize: 54, lineHeight: 1.25, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = [T`64-16\pi`, T`48-8\pi`, T`80-16\pi`, T`64-8\pi`, T`64-4\pi`];
/** The five choices, 2 columns. `ok` = frame of the tick on B, `bad` = index marked as a trap, `bump` = frame of a size pulse. */
const Choices: React.FC<{ x?: number; y: number; w?: number; pitch?: number; start?: number; ok?: number; bad?: number; bump?: number }> = ({ x = PX, y, w = 435, pitch = 94, start = -30, ok = INF, bad = -1, bump = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((t, i) => {
        const good = i === 1 && f >= ok;
        const wrong = i === bad;
        const col = good ? C.green : wrong ? RED : C.line;
        const b = f >= bump + i * 5 ? Math.sin(PI * Math.min(1, (f - bump - i * 5) / 24)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % 2) * (w + 20), top: y + Math.floor(i / 2) * pitch, opacity: ease(f, start, 10) }}>
            <div style={{ width: w, height: 80, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, background: good ? '#d9f7e4' : wrong ? '#fde4e4' : C.card, border: `5px solid ${col}`, borderRadius: 22, transform: `scale(${1 + 0.02 * b})` }}>
              <span style={{ fontSize: 50, fontWeight: 900, color: good ? GOOD : wrong ? RED : VIO }}>{'ABCDE'[i]}</span>
              <Tex tex={t} size={56} />
              {(good || wrong) && <span style={{ fontSize: 50, fontWeight: 900, color: good ? GOOD : RED }}>{good ? '✓' : '✗'}</span>}
            </div>
          </div>
        );
      })}
    </>
  );
};
const QText: React.FC<{ x?: number; w?: number; y?: number }> = ({ x = PX, w = 900, y = 112 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: 48, fontWeight: 800, lineHeight: 1.22 }}>
    A square has side 8. Half circles are drawn inside it on its bottom side and its left side, as shown. What is the area of the shaded region outside both half circles?
  </div>
);
const QC_Y = 420;

// ---------- the question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig growB={ease(f, wf(scene, 0, 'two') + 4, 26)} growL={ease(f, wf(scene, 0, 'circles'), 26)}>
          <Shade pts={REG.shaded} color="#8b94a8" o={0.6 * ease(f, wf(scene, 0, 'left'), 12)} />
        </Fig>
        <Dot p={O} o={ease(f, wf(scene, 0, 'corner'), 10)} color={VIO} r={16} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 360, width: 880, fontSize: 96, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, wf(scene, 0, "what's")) }}>
        What's left over<span style={{ color: VIO }}>?</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tB = wf(scene, 2, 'bottom');
  const tL = wf(scene, 2, 'left');
  const tS = wf(scene, 3, 'shaded');
  const trace = (t: number) => ease(f, t - 14, 30);
  const glow = (t: number) => trace(t) * (1 - ease(f, t + 40, 12));
  return (
    <>
      <Stage>
        <Fig>
          <Shade pts={REG.shaded} color="#8b94a8" o={0.75 * pulse(f, tS, tS + 60)} />
        </Fig>
        <Line pts={arcB} color={BLU} w={20} prog={trace(tB)} o={glow(tB)} />
        <Line pts={arcL} color={AMB} w={20} prog={trace(tL)} o={glow(tL)} />
        <Sides t="8" o={ease(f, wf(scene, 1, 'eight'), 8)} />
      </Stage>
      <QText />
      <Choices y={QC_Y} bump={wf(scene, 4, 'five')} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const tS = wf(scene, 0, 'shaded');
  const tD = wf(scene, 1, 'whole');
  const d = ease(f, tD, 12);
  return (
    <>
      <Stage>
        <Fig>
          <Shade pts={REG.shaded} color="#8b94a8" o={0.75 * pulse(f, tS, L2 - 12)} />
        </Fig>
        <Line pts={[O, [8, 0]]} color={BLU} w={20} o={d} />
        <Line pts={[O, [0, 8]]} color={AMB} w={20} o={d} />
        <Sides t="8" />
      </Stage>
      <QText />
      <Choices y={QC_Y} />
      <Eq y={694} size={58} end={tD} parts={[[W('square ='), wf(scene, 0, "square's")], [T`8\times 8`, wf(scene, 0, 'eight')], [T`=64`, wf(scene, 0, 'sixty-four')]]} />
      <Eq y={764} size={58} end={tD} parts={[[W('shaded = square'), tS], [W('− white'), wf(scene, 0, 'without')]]} />
      <Eq y={720} size={58} parts={[[W('diameter 8,'), wf(scene, 1, 'diameter')], [W('radius'), wf(scene, 1, 'radius')], [W('4'), wf(scene, 1, 'four')]]} />
    </>
  );
};

/** Pause card: smaller figure, the question (and choices), the countdown ring. */
const S_P = 0.65;
const PauseFig: React.FC<{ side: string }> = ({ side }) => (
  <Stage>
    <g transform={`translate(${70 - S_P * 180} ${230 - S_P * 140}) scale(${S_P})`}>
      <Fig />
      <Sides t={side} size={54 / S_P} />
    </g>
  </Stage>
);
const Try1: SceneComponent = ({ scene }) => (
  <>
    <PauseFig side="8" />
    <QText x={580} w={840} y={130} />
    <Choices x={580} w={405} y={510} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);
const VText: React.FC<{ x?: number; w?: number; y: number; t2?: number }> = ({ x = PX, w = 880, y, t2 = -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: 56, fontWeight: 800, lineHeight: 1.28 }}>
      Same picture, but now the square has side 12.
      <div style={{ marginTop: 26, opacity: ease(f, t2, 10) }}>What is the area of the shaded region outside both half circles?</div>
    </div>
  );
};
const Your: React.FC<{ x?: number; y: number }> = ({ x = PX, y }) => <div style={{ position: 'absolute', left: x, top: y, fontSize: 64, fontWeight: 900, color: VIO }}>Your turn!</div>;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 1, 'area');
  return (
    <>
      <Stage>
        <Fig>
          <Shade pts={REG.shaded} color="#8b94a8" o={0.75 * pulse(f, tA, tA + 50)} />
        </Fig>
        <Sides t="12" o={ease(f, wf(scene, 0, 'twelve'), 8)} />
      </Stage>
      <Your y={150} />
      <VText y={260} t2={at(scene, 1)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <PauseFig side="12" />
    <Your x={600} y={210} />
    <VText x={600} w={780} y={310} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Halves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t8 = wf(scene, 1, 'eight');
  const tO = wf(scene, 2, 'overlap');
  const tHalf = wf(scene, 1, 'half', 1);
  const tCirc = wf(scene, 0, 'full');
  const cx = 1700;
  const cy = 235;
  const R = 104;
  return (
    <>
      <Stage>
        <Fig>
          <Shade pts={LEAF} color={VIO} o={0.55 * ease(f, tO, 14)} />
        </Fig>
        <Line pts={arcB} color={BLU} w={20} o={pulse(f, wf(scene, 1, 'half'), at(scene, 2) - 10)} />
        <Line pts={arcL} color={AMB} w={20} o={pulse(f, wf(scene, 1, 'half'), at(scene, 2) - 10)} />
        <Lbl p={[5.7, 1.5]} text="8π" size={60} color={BLU} o={ease(f, t8, 8)} />
        <Lbl p={[1.5, 5.7]} text="8π" size={60} color="#b87000" o={ease(f, t8, 8)} />
        <Lbl p={[2, 2]} text="×2" size={68} color={VIO} o={ease(f, wf(scene, 2, 'twice'), 8)} />
        <Sides t="8" />
        <g opacity={ease(f, tCirc, 10)}>
          <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 0 ${cx + R} ${cy} Z`} fill="#dce8fe" stroke={BLU} strokeWidth={6} opacity={1 - 0.85 * ease(f, tHalf, 12)} />
          <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z`} fill="#dce8fe" stroke={BLU} strokeWidth={6} />
        </g>
        <g opacity={ease(f, wf(scene, 0, 'radius'), 10)}>
          <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={C.ink} strokeWidth={8} />
          <text x={cx + R / 2} y={cy - 32} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" fill={C.ink}>4</text>
        </g>
      </Stage>
      <Note from={tCirc} y={130}>full circle</Note>
      <Eq y={205} parts={[[T`\pi\times 4\times 4`, wf(scene, 0, 'pi')], [T`=16\pi`, wf(scene, 0, 'sixteen')]]} />
      <Eq y={390} parts={[[W('half circle ='), wf(scene, 1, 'half')], [T`8\pi`, t8]]} />
      <Eq y={490} parts={[[T`8\pi+8\pi`, wf(scene, 1, 'two')], [T`=16\pi`, wf(scene, 1, 'sixteen')]]} />
      <Box y={620} start={wf(scene, 2, 'counted')} color={VIO}>The leaf is counted twice</Box>
    </>
  );
};

/** Small picture of a region in the panel: 4 units = 160 px, lower left corner of the leaf at (x, 300). */
const icon = (x: number): MM => (p) => [x + p[0] * 40, 300 - p[1] * 40];
const Leaf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const tCorner = wf(scene, 0, 'corner');
  const tCenter = wf(scene, 0, 'center');
  const t4a = wf(scene, 1, 'four');
  const t4b = wf(scene, 1, 'four', 1);
  const tMid = wf(scene, 2, 'center');
  const tArcs = wf(scene, 2, 'so');
  const tTri = wf(scene, 4, 'triangle');
  const tQ = wf(scene, 3, 'quarter');
  const tT = wf(scene, 3, 'right');
  const tOff = wf(scene, 3, 'cut', 1);
  const before = 1 - ease(f, L4, 10);
  const q = ease(f, tQ, 12);
  const tr = ease(f, tT, 12);
  const off = ease(f, tOff, 14);
  const t2 = wf(scene, 5, 'whole');
  return (
    <>
      <Stage>
        <Fig>
          <Shade pts={LEAF} color={VIO} o={0.5} />
          <Shade pts={REG.wedgeLeaf} color={BLU} o={0.35 * q * (1 - off)} />
          <Shade pts={REG.triLow} color={SLA} o={0.45 * tr * (1 - off)} />
          <Shade pts={REG.piece} color={VIO} o={0.45 * off} />
          <Line pts={[O, CB, MID]} color={BLU} w={7} o={q} />
          <Line pts={[CB, MID]} color={C.ink} w={7} prog={ease(f, t4a, 24)} o={before} />
          <Line pts={[CL, MID]} color={C.ink} w={7} prog={ease(f, t4b, 24)} o={before} />
        </Fig>
        <Line pts={arcB} color={BLU} w={20} o={pulse(f, tArcs, L4 - 8)} />
        <Line pts={arcL} color={AMB} w={20} o={pulse(f, tArcs, L4 - 8)} />
        <Line pts={[O, MID]} color={C.ink} w={7} prog={ease(f, wf(scene, 3, 'tip'), 24)} />
        <Dot p={CB} o={ease(f, wf(scene, 1, 'middle'), 8) * before} />
        <Dot p={CL} o={ease(f, wf(scene, 1, 'middle', 1), 8) * before} />
        <Lbl p={[4, 2]} dx={36} text="4" o={ease(f, t4a, 8) * before} />
        <Lbl p={[2, 4]} dy={-40} text="4" o={ease(f, t4b, 8) * before} />
        <Lbl p={[4, 2]} dx={36} text="4" o={ease(f, tTri, 8)} />
        <Lbl p={[2, 0]} dy={36} text="4" halo={C.bg} o={ease(f, tTri, 8)} />
        <Dot p={O} color={VIO} r={17} o={ease(f, tCorner, 8)} />
        <Dot p={MID} color={VIO} r={17 + 12 * pulse(f, tMid, tMid + 16)} o={ease(f, tCenter, 8)} />
        <Lbl p={[4, 4]} dx={110} dy={-44} text="center" color={VIO} size={52} o={ease(f, tCenter, 8) * before} halo={GRAY} />
        <Sides t="8" o={1 - ease(f, at(scene, 1), 10)} />
        <Shade pts={REG.wedgeLeaf} color="#bcd4fc" stroke={BLU} o={q} mm={icon(980)} />
        <Shade pts={REG.triLow} color="#c3cad6" stroke={SLA} o={tr} mm={icon(1260)} />
        <Shade pts={REG.piece} color="#b9adff" stroke={VIO} o={off} mm={icon(1560)} />
      </Stage>
      <Note from={wf(scene, 0, 'one')} to={L4} y={150}>tip 1: the square's corner</Note>
      <Note from={wf(scene, 0, 'the other')} to={L4} y={235}>tip 2: the square's center</Note>
      <Eq y={400} end={L4} parts={[[W('both distances = 4 ='), wf(scene, 2, 'distances')], [W('radius', VIO), wf(scene, 2, 'radius')]]} />
      <Note from={tArcs} to={L4} y={500} color={VIO}>center is on both arcs ✓</Note>
      <Note from={wf(scene, 3, 'cut')} to={at(scene, 4)} y={420} color={VIO}>2 matching pieces</Note>
      <Eq x={1200} y={185} center parts={[[W('−'), tT]]} />
      <Eq x={1490} y={185} center parts={[[W('='), tOff]]} />
      <Eq x={1060} y={318} center parts={[[T`4\pi`, wf(scene, 4, 'four')]]} color={BLU} />
      <Eq x={1340} y={318} center parts={[[T`8`, wf(scene, 4, 'eight')]]} color={SLA} />
      <Eq x={1640} y={318} center parts={[[T`4\pi-8`, wf(scene, 5, 'four')]]} color={VIO} />
      <Eq y={412} parts={[[W('quarter circle:'), wf(scene, 4, 'quarter')], [T`\dfrac14\times 16\pi`, wf(scene, 4, 'one')], [T`=4\pi`, wf(scene, 4, 'four')]]} />
      <Eq y={568} parts={[[W('triangle:'), wf(scene, 4, 'triangle')], [T`\dfrac12\times 4\times 4`, wf(scene, 4, 'one', 1)], [T`=8`, wf(scene, 4, 'eight')]]} />
      <Eq y={735} size={56} color={VIO} parts={[[W('leaf ='), t2], [T`2\times(4\pi-8)`, t2], [T`=8\pi-16`, wf(scene, 5, 'eight', 1)]]} />
    </>
  );
};

const Bar: React.FC<{ x: number; w: number; color: string; start: number; label: string; y: number; text?: string }> = ({ x, w, color, start, label, y, text = '#fff' }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', border: '3px solid #fff', borderRadius: 12, background: color, opacity: ease(f, start, 10), display: 'flex', alignItems: 'center', justifyContent: 'center', color: text, fontSize: 52, fontWeight: 900 }}>{label}</div>;
};
const Ans: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const u = 880 / (16 * PI); // px per unit of area: the bar is to scale
  const x8 = PX + 8 * PI * u;
  const tLeaf = wf(scene, 0, 'leaf');
  const t16 = wf(scene, 1, 'sixteen', 1);
  const found = ease(f, L4, 14);
  const up = 1 - ease(f, L3 - 8, 8);
  return (
    <>
      <Stage>
        <Fig found={found}>
          <Shade pts={LEAF} color={VIO} o={0.5 * (1 - found)} />
        </Fig>
        <Sides t="8" />
      </Stage>
      {f < L3 && (
        <div style={{ opacity: up }}>
          <Eq y={125} parts={[[W('white ='), wf(scene, 0, 'white')], [T`16\pi`, wf(scene, 0, 'sixteen')], [W('− leaf', VIO), wf(scene, 0, 'take')]]} />
          <Bar x={PX} y={235} w={880} color="#7f8ba3" start={wf(scene, 0, 'sixteen')} label="" />
          <Bar x={PX} y={235} w={8 * PI * u} color={BLU} start={wf(scene, 1, 'eight')} label="8π" />
          <Bar x={x8 + 16 * u} y={235} w={(8 * PI - 16) * u} color={VIO} start={tLeaf} label="leaf" />
          <Bar x={x8} y={235} w={16 * u} color={AMB} start={wf(scene, 1, 'sixteen')} label="16" text={C.ink} />
          <Eq y={385} color={VIO} parts={[[W('leaf ='), wf(scene, 1, 'leaf')], [T`8\pi-16`, wf(scene, 1, 'eight')]]} />
          <Eq y={485} parts={[[W('white ='), t16], [T`16\pi-(8\pi-16)`, t16]]} />
          <Eq y={585} parts={[[W('white ='), wf(scene, 1, 'left')], [T`8\pi+16`, wf(scene, 1, 'eight', 2)]]} />
        </div>
      )}
      <Eq y={125} parts={[[W('white ='), L3], [T`8\pi+16`, L3]]} />
      <Eq y={225} parts={[[W('shaded ='), wf(scene, 2, 'shaded')], [T`64`, wf(scene, 2, 'sixty-four')], [T`{}-8\pi`, wf(scene, 2, 'minus')], [T`{}-16`, wf(scene, 2, 'minus', 1)]]} />
      <Eq y={325} size={68} color={GOOD} parts={[[W('shaded ='), L4], [T`48`, L4], [T`{}-8\pi`, wf(scene, 3, 'minus')]]} />
      {f >= L3 && <Choices y={470} start={L3} ok={wf(scene, 3, 'choice')} />}
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2 ----------
const swap = (p: Pt, t: number): Pt => [p[0] + (p[1] - p[0]) * t, p[1] + (p[0] - p[1]) * t];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const tCut = wf(scene, 0, 'cut');
  const tFour = wf(scene, 0, 'four', 1);
  const tUp = wf(scene, 1, 'four');
  const tAc = wf(scene, 1, 'four', 1);
  const tTR = wf(scene, 2, 'top');
  const lev = 1 - ease(f, tTR - 10, 10);
  const tBR = wf(scene, 3, 'bottom');
  const tQ = wf(scene, 3, 'quarter');
  const t16b = wf(scene, 3, 'sixteen');
  const tMir = wf(scene, 4, 'mirror');
  const flip = ease(f, tMir - 6, 34);
  const tBL = wf(scene, 5, 'bottom');
  const tC = wf(scene, 5, 'cut');
  const tEach = wf(scene, 5, 'each');
  const tHalf = wf(scene, 5, 'corner', 1);
  const halves = pulse(f, tHalf, L[6]);
  const t3 = wf(scene, 6, 'three');
  const p3 = 0.25 * pulse(f, t3, t3 + 40);
  const ends = ease(f, wf(scene, 7, 'start'), 10);
  const done = f >= tMir + 28;
  const ring = (pts: Pt[], a: number, b: number) => <Line pts={[...pts, pts[0]]} color={VIO} w={12} o={pulse(f, a, b)} />;
  return (
    <>
      <Stage>
        <Fig>
          <Shade pts={REG.tr} color={GRN} o={0.65 * ease(f, wf(scene, 2, 'all'), 12) + p3} />
          <Shade pts={REG.br} color={GRN} o={0.65 * ease(f, t16b, 12) + p3} />
          {f >= tMir - 6 && <Shade pts={done ? REG.tl : REG.br.map((p) => swap(p, flip))} color={GRN} o={0.65 + p3} />}
          <Shade pts={REG.wedgeR} color="#dce8fe" o={ease(f, tQ, 12)} />
          <Shade pts={REG.wedgeT} color="#fdebcb" o={ease(f, tMir + 28, 12)} />
          <Shade pts={REG.triLow} color={BLU} o={0.35 * halves} />
          <Shade pts={REG.triUp} color={AMB} o={0.4 * halves} />
          <Grid prog={ease(f, tCut, 24)} glow={ease(f, wf(scene, 7, 'grid'), 12)} />
          <Line pts={[CB, MID]} color={BLU} w={14} prog={ease(f, tUp - 10, 20)} o={lev} />
          <Line pts={[CL, MID]} color={AMB} w={14} prog={ease(f, tAc - 10, 20)} o={lev} />
          <Line pts={[O, MID]} color={C.ink} w={6} prog={ease(f, tC, 20)} o={1 - ease(f, L[6], 10)} />
          <Dash a={O} b={[5.2, 5.2]} o={pulse(f, wf(scene, 4, 'its'), L[5] - 8)} />
        </Fig>
        <Line pts={arcB} color={BLU} w={20} o={halves * ease(f, tEach, 10)} />
        <Line pts={arcL} color={AMB} w={20} o={halves * ease(f, tEach, 10)} />
        {ring(REG.tr, tTR, L[3] - 8)}
        {ring([CB, [8, 0], [8, 4], MID], tBR, L[4] - 8)}
        {ring([CL, MID, [4, 8], [0, 8]], wf(scene, 4, 'top'), L[5] - 8)}
        {ring(REG.bl, tBL, tHalf)}
        <Lbl p={[4, 2]} dx={76} text="4 up" color={BLU} size={52} o={ease(f, tUp, 8) * lev} />
        <Lbl p={[2, 4]} dy={-42} text="4 across" color="#b87000" size={52} o={ease(f, tAc, 8) * lev} />
        <Lbl p={[6, 6]} text="16" size={72} halo="none" o={ease(f, wf(scene, 2, 'sixteen'), 8)} />
        <Lbl p={[5.5, 1.4]} text="4π" size={60} color={BLU} halo="none" o={ease(f, wf(scene, 3, 'four'), 8)} />
        <Lbl p={[1.4, 5.5]} text="4π" size={60} color="#b87000" halo="none" o={ease(f, wf(scene, 4, 'four'), 8)} />
        {([O, [8, 0], MID, [0, 8]] as Pt[]).map((p, i) => <Dot key={i} p={p} color={VIO} r={18} o={ends} />)}
        <Sides t="8" o={1 - ease(f, tFour - 8, 8)} />
        <Sides t="4" half o={ease(f, tFour, 8)} />
      </Stage>
      <Eq y={125} end={tTR} parts={[[W('small square:'), wf(scene, 0, 'small')], [T`4\times 4`, tFour]]} />
      <Note from={tCut} to={wf(scene, 1, 'reaches')} y={225}>cut into 4 equal squares</Note>
      <Note from={wf(scene, 1, 'reaches')} to={tTR} y={225}>neither goes past the middle</Note>
      <Eq y={125} end={L[7]} parts={[[W('top right:'), tTR], [T`16`, wf(scene, 2, 'sixteen')]]} />
      <Eq y={210} end={L[7]} parts={[[W('bottom right:'), tBR], [T`16`, t16b], [T`{}-4\pi`, wf(scene, 3, 'minus')]]} />
      <Eq y={295} end={L[7]} parts={[[W('top left:'), wf(scene, 4, 'top')], [T`16`, wf(scene, 4, 'sixteen')], [T`{}-4\pi`, wf(scene, 4, 'minus')]]} />
      <Eq y={380} end={L[7]} parts={[[W('bottom left:'), tBL], [T`0`, wf(scene, 5, 'all')]]} />
      <Eq y={500} parts={[[T`3\times 16`, t3], [T`=48`, wf(scene, 6, 'forty-eight')]]} />
      <Eq y={590} parts={[[T`48`, wf(scene, 6, 'take')], [T`{}-4\pi`, wf(scene, 6, 'four')], [T`{}-4\pi`, wf(scene, 6, 'twice')]]} />
      <Eq y={680} size={68} color={GOOD} parts={[[T`=48`, wf(scene, 6, 'forty-eight', 1)], [T`{}-8\pi`, wf(scene, 6, 'minus')], [W('✓'), wf(scene, 6, 'again')]]} />
      <Box y={180} start={wf(scene, 7, 'arcs')} color={VIO}>
        <div style={{ fontSize: 50 }}>arcs start and stop on grid lines</div>
        <div style={{ color: VIO, opacity: ease(f, wf(scene, 7, 'cut'), 10) }}>→ cut along the grid</div>
      </Box>
    </>
  );
};

// ---------- traps ----------
const TRAP = [0, 3, 4, 2, 2]; // choice index per line
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  let k = 0;
  while (k < 4 && f >= L[k + 1]) k++;
  const tTw = wf(scene, 0, 'leaf');
  const tSq = wf(scene, 3, 'small');
  const tGap = wf(scene, 4, 'space');
  const n = (i: number, word: string) => ({ from: wf(scene, i, word), to: L[i + 1] });
  return (
    <>
      <Stage>
        <Fig>
          {k === 0 && (
            <>
              <Shade pts={arcB} color={RED} o={0.3 * ease(f, wf(scene, 0, 'takes'), 10)} />
              <Shade pts={arcL} color={RED} o={0.3 * ease(f, wf(scene, 0, 'takes'), 10)} />
              <Shade pts={LEAF} color={RED} o={0.45 * ease(f, tTw, 10)} />
            </>
          )}
          {k === 1 && <Shade pts={arcB} color={RED} o={0.4} />}
          {k === 2 && <Shade pts={REG.wedgeR} color={RED} o={0.4} />}
          {k >= 3 && (
            <>
              <Shade pts={LEAF} color={VIO} o={0.55} />
              <Shade pts={REG.gapUp} color={RED} o={k === 4 ? 0.2 + 0.4 * ease(f, tGap, 10) : 0.2 * ease(f, tSq, 10)} />
              <Shade pts={REG.gapLow} color={RED} o={k === 4 ? 0.2 + 0.4 * ease(f, tGap, 10) : 0.2 * ease(f, tSq, 10)} />
            </>
          )}
        </Fig>
        {k >= 3 && <Line pts={[...REG.bl, O]} color={RED} w={12} o={k === 4 ? 1 : ease(f, tSq, 10)} />}
        {k === 0 && (
          <>
            <Lbl p={[5.7, 1.5]} text="− 8π" size={60} color={RED} o={ease(f, wf(scene, 0, 'takes'), 8)} />
            <Lbl p={[1.6, 5.7]} text="− 8π" size={60} color={RED} o={ease(f, wf(scene, 0, 'takes'), 8)} />
            <Lbl p={[2, 2]} text="×2" size={68} color={RED} o={ease(f, tTw, 8)} />
          </>
        )}
        {k === 1 && <Lbl p={[4.6, 1.6]} text="− 8π" size={60} color={RED} o={ease(f, wf(scene, 1, 'eight'), 8)} />}
        {k === 2 && <Lbl p={[5.6, 1.5]} text="− 4π" size={60} color={RED} o={ease(f, wf(scene, 2, 'four'), 8)} />}
        <Sides t="8" />
      </Stage>
      <Choices y={140} bad={TRAP[k]} />
      <Note {...n(0, 'takes')} y={490}>takes away both half circles</Note>
      <Note from={wf(scene, 0, 'so')} to={L[1]} y={580} color={RED}>✗ leaf taken away twice</Note>
      <Note {...n(1, 'takes')} y={490} color={RED}>✗ only one half circle</Note>
      <Note {...n(2, 'took')} y={490} color={RED}>✗ just one quarter circle</Note>
      <Note from={wf(scene, 3, 'whole')} y={490} color={RED}>✗ a whole small square, <span style={{ opacity: ease(f, wf(scene, 3, 'sixteen', 1), 8) }}>16,</span><br /><span style={{ opacity: ease(f, wf(scene, 3, 'overlap'), 8) }}>as the overlap</span></Note>
      <Note from={wf(scene, 4, 'leaf')} y={660} color={VIO}>the leaf is smaller than that</Note>
    </>
  );
};

// ---------- variant ----------
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t6 = wf(scene, 0, 'six');
  const tR = wf(scene, 1, 'radius');
  const tAll = wf(scene, 2, 'all');
  const tWh = wf(scene, 2, 'all', 1);
  const tTwo = wf(scene, 2, 'two');
  const L5 = at(scene, 4);
  const found = ease(f, L5, 14);
  const t9 = wf(scene, 1, 'nine');
  const t2q = wf(scene, 3, 'two');
  const wq = 0.6 * ease(f, t9, 10);
  return (
    <>
      <Stage>
        <Fig found={found}>
          <Shade pts={REG.tr} color={GRN} o={0.65 * ease(f, tAll, 12) * (1 - found)} />
          <Shade pts={REG.br} color={GRN} o={0.65 * ease(f, tTwo, 12) * (1 - found)} />
          <Shade pts={REG.tl} color={GRN} o={0.65 * ease(f, tTwo, 12) * (1 - found)} />
          <Shade pts={REG.wedgeR} color="#bcd4fc" o={wq} />
          <Shade pts={REG.wedgeT} color="#fbd796" o={wq * ease(f, tTwo, 12)} />
          <Grid prog={ease(f, wf(scene, 0, 'cut'), 24)} />
          <Line pts={[CB, MID]} color={BLU} w={14} prog={ease(f, tR, 20)} o={1 - ease(f, at(scene, 2), 10)} />
        </Fig>
        <Line pts={[...REG.bl, O]} color={VIO} w={12} o={pulse(f, tWh, tTwo)} />
        <Lbl p={[4, 2]} dx={36} text="6" color={BLU} o={ease(f, wf(scene, 1, 'six'), 8) * (1 - ease(f, t9 - 8, 8))} />
        <Lbl p={[5.5, 1.4]} text="9π" size={60} color={BLU} halo="none" o={ease(f, t9, 8)} />
        <Lbl p={[1.4, 5.5]} text="9π" size={60} color="#b87000" halo="none" o={ease(f, tTwo, 8)} />
        <Lbl p={[6, 6]} text="36" size={72} halo="none" o={ease(f, tAll, 8)} />
        <Lbl p={[2, 2]} text="0" size={72} o={ease(f, tWh, 8)} />
        <Sides t="12" o={1 - ease(f, t6 - 8, 8)} />
        <Sides t="6" half o={ease(f, t6, 8)} />
      </Stage>
      <Eq y={118} parts={[[W('small square:'), wf(scene, 0, 'small')], [T`6\times 6`, t6], [T`=36`, wf(scene, 0, 'thirty-six')]]} />
      <Eq y={200} parts={[[W('full circle:'), wf(scene, 1, 'full')], [T`36\pi`, wf(scene, 1, 'thirty-six')]]} />
      <Eq y={282} parts={[[W('quarter circle:'), wf(scene, 1, 'quarter')], [T`9\pi`, t9]]} />
      <Eq y={392} parts={[[W('all shaded:'), tAll], [T`36`, tAll]]} />
      <Eq x={1440} y={392} parts={[[W('all white:'), tWh], [T`0`, tWh]]} />
      <Eq y={474} parts={[[W('other two:'), tTwo], [T`36-9\pi`, wf(scene, 2, 'thirty-six')], [W('each'), wf(scene, 2, 'each')]]} />
      <Eq y={580} parts={[[T`3\times 36`, wf(scene, 3, 'three')], [T`=108`, wf(scene, 3, 'one')]]} />
      <Eq x={1430} y={580} parts={[[T`2\times 9\pi`, t2q], [T`=18\pi`, wf(scene, 3, 'eighteen')]]} />
      <Eq y={690} size={76} color={GOOD} parts={[[W('shaded ='), L5], [T`108`, L5], [T`{}-18\pi`, wf(scene, 4, 'minus')]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tO = wf(scene, 0, 'overlap');
  const tLf = wf(scene, 2, 'leaf');
  return (
    <>
      <Stage>
        <Fig found={ease(f, wf(scene, 1, 'left'), 12)}>
          <Shade pts={LEAF} color={VIO} o={0.5 * ease(f, tO, 12) + 0.3 * pulse(f, tLf, tLf + 40)} />
        </Fig>
      </Stage>
      <Note from={wf(scene, 0, 'big')} y={100} size={60}>The big idea</Note>
      <Box y={190} start={wf(scene, 0, 'add')} color={VIO}>
        add the two areas
        <div style={{ color: VIO, opacity: ease(f, wf(scene, 0, 'take'), 10) }}>− overlap (once)</div>
      </Box>
      <Box y={440} start={wf(scene, 1, 'whole')} color={GRN}>
        whole square − white
        <div style={{ color: GOOD, opacity: ease(f, wf(scene, 1, "what's"), 10) }}>= what's left</div>
      </Box>
      <SignOff start={wf(scene, 2, 'see') - 4} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-halves': Halves,
  'sol1-leaf': Leaf,
  'sol1-answer': Ans,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// YouTube thumbnail (`<slug>-thumb`): the figure with one label. No leaf tint, no grid.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find', 'the', <span key="l" style={{ color: VIO }}>Leftover</span>]}>
    <svg viewBox="160 120 680 740" style={{ width: '100%', height: '100%' }}>
      <Fig />
      <Lbl p={[4, 0]} dy={44} text="8" size={80} halo="none" />
    </svg>
  </ThumbFrame>
);
