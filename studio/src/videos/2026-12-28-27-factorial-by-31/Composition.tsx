import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-27-factorial-by-31';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G = C.green; // "leaves 1" pairs and the answer
const V = C.violet; // 31 is always purple
const RED = C.red; // traps only
const GREY = '#9aa3b5';
const BLUE = C.blue;
const AMB = C.amber;
const tV = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const tG = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const R_BOX = T`\colorbox{#fde68a}{$\,r\,$}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word of the phrase, `nth` = which occurrence). Throws if absent. */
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

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), ...style }}>
      {children}
    </div>
  );
};

type Part = [string, number];
/** KaTeX parts on one baseline, each appearing at its own frame. Centered on x unless `left`. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; left?: boolean; end?: number }> = ({ x, y, parts, size = 64, left = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${left ? '0' : '-50%'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} />
        </span>
      ))}
    </div>
  );
};

/** A rounded box centred on (x, y). */
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; fill?: string; border?: string; color?: string; size?: number; dim?: number; dashed?: boolean; children?: React.ReactNode }> = ({
  x, y, w = 120, h = 100, start, end = INF, fill = '#fff', border = C.ink, color = C.ink, size = 56, dim = 1, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: dashed ? 'transparent' : fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${border}`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * dim * (1 - ease(f, end - 7, 7)), boxShadow: dashed ? 'none' : '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Curved arrow (quadratic) between two points on a row; `up` bends it above, else below. */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; up?: boolean; color: string; start: number; end?: number; dur?: number; arrow?: boolean; width?: number; dim?: number }> = ({
  x1, x2, y, h, up = true, color, start, end = INF, dur = 16, arrow = false, width = 8, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = up ? -1 : 1;
  const len = Math.abs(x2 - x1) * 1.3 + h * 2;
  const p = ease(f, start, dur);
  // arrowhead along the curve's end tangent
  const tx = (x2 - x1) / 2, ty = -s * 2 * h, tl = Math.hypot(tx, ty);
  const ux = tx / tl, uy = ty / tl;
  const bx = x2 - ux * 30, by = y - uy * 30;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: (1 - ease(f, end - 7, 7)) * dim }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + s * 2 * h} ${x2} ${y}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      {arrow && p > 0.9 && <polygon points={`${x2},${y} ${bx - uy * 15},${by + ux * 15} ${bx + uy * 15},${by - ux * 15}`} fill={color} />}
    </svg>
  );
};

/** A polyline that draws itself, ending in an arrowhead pointing right at its last point. */
const Route: React.FC<{ pts: [number, number][]; color: string; start: number; dur?: number }> = ({ pts, color, start, dur = 26 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const [ex, ey] = pts[pts.length - 1];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 6) }}>
      <path d={`M ${pts.map((q) => q.join(' ')).join(' L ')}`} pathLength={1} stroke={color} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {p > 0.96 && <polygon points={`${ex + 26},${ey} ${ex - 6},${ey - 20} ${ex - 6},${ey + 20}`} fill={color} />}
    </svg>
  );
};

const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** "acts like -1" pill near the bottom of the stage. */
const ActsPill: React.FC<{ start?: number; end?: number }> = ({ start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = start <= 0 ? 1 : pop(f, start);
  return (
    <div style={{ position: 'absolute', left: 300, top: 752, transform: `scale(${s})`, transformOrigin: 'left center', background: BLUE, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }}>
      <Tex tex={T`\text{acts like } {-}1`} size={52} color="#fff" />
      <span style={{ fontWeight: 800, fontSize: 48 }}>= same remainder as −1</span>
    </div>
  );
};

// ---------- choice chips ----------
const CH = ['1', '5', '15', '26', '30'];
const Chips: React.FC<{ x: number; y: number; starts: number[]; vertical?: boolean; green?: number; lit?: number[]; size?: number }> = ({ x, y, starts, vertical = false, green = INF, lit = [], size = 54 }) => {
  const f = useCurrentFrame();
  const W = 250, H = 84, GAP = 24;
  return (
    <>
      {CH.map((c, i) => {
        const s = starts[i];
        if (f < s) return null;
        const isD = i === 3 && f >= green;
        const isLit = (lit[i] ?? INF) <= f && !isD;
        const px = vertical ? x : x + (i - 2) * (W + GAP);
        const py = vertical ? y + i * (H + 16) : y;
        const sc = isD ? 1 + 0.18 * Math.max(0, Math.sin(Math.min(1, (f - green) / 16) * Math.PI)) : isLit ? 1 + 0.1 * Math.max(0, Math.sin(Math.min(1, (f - lit[i]) / 14) * Math.PI)) : pop(f, s);
        return (
          <div key={c} style={{ position: 'absolute', left: vertical ? px : px - W / 2, top: py, width: W, height: H, boxSizing: 'border-box', borderRadius: 20, background: isD ? G : isLit ? '#fff3d6' : '#fff', color: isD ? '#fff' : C.ink, border: `4px solid ${isD ? G : isLit ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: size, fontWeight: 900, transform: `scale(${sc})`, opacity: ease(f, s, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
            <span style={{ fontSize: 48, color: isD ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </>
  );
};
const PRESENT = [-30, -30, -30, -30, -30];
const PROMPT = T`\text{What is the remainder when } 27! \text{ is divided by } ${tV('31')}?`;

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dig = at(scene, 0, 0.4);
  const strike = wf(scene, 1, 'multiplying');
  const card = at(scene, 1); // question and choices are up before frame 240
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', transform: `scale(${0.96 + 0.04 * ease(f, 0, 14)})`, opacity: ease(f, 0, 8) }}>
        <Tex tex={T`27!\div ${tV('31')}`} size={200} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 420, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, dig, 10) }}>
        <div style={{ position: 'relative' }}>
          <Tex tex={T`10888869450418352160768000000`} size={60} />
          <div style={{ position: 'absolute', left: 0, top: '52%', height: 9, width: `${ease(f, strike, 20) * 100}%`, background: RED, borderRadius: 5, opacity: 0.85 }} />
        </div>
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, wf(scene, 0, 'twenty-nine'), 10) * (1 - ease(f, card - 7, 7)) }}>
        <path d="M 440 512 Q 440 540 480 540 L 920 540 Q 960 540 960 565 Q 960 540 1000 540 L 1440 540 Q 1480 540 1480 512" stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" />
      </svg>
      <Label x={960} y={590} start={wf(scene, 0, 'twenty-nine')} end={card} size={56} color={C.muted}>29 digits</Label>
      <Eq x={960} y={585} parts={[[PROMPT, card + 2]]} size={56} />
      <Chips x={960} y={725} starts={[0, 1, 2, 3, 4].map((i) => card + 10 + i * 4)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l1 = (i: number) => wf(scene, 1, ['one', 'two', 'three'][i]);
  return (
    <>
      <Eq x={960} y={200} parts={[[PROMPT, -30]]} size={56} />
      <Eq x={960} y={320} parts={[
        [T`27! =`, wf(scene, 1, 'twenty-seven')],
        [T`1`, l1(0)], [T`\times 2`, l1(1)], [T`\times 3`, l1(2)],
        [T`\times\cdots`, wf(scene, 1, 'all the way')],
        [T`\times 27`, wf(scene, 1, 'to twenty-seven', 1)],
      ]} size={62} />
      <Chips x={960} y={520} starts={PRESENT} lit={[wf(scene, 2, 'one'), wf(scene, 2, 'five'), wf(scene, 2, 'fifteen'), wf(scene, 2, 'twenty-six'), wf(scene, 2, 'thirty')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <Eq x={960} y={150} parts={[[PROMPT, -30]]} size={56} />
      <Eq x={960} y={270} parts={[
        [T`27! =`, 4],
        [T`${tV('31')}\times(\text{something}) +`, wf(scene, 0, 'removing')],
        [R_BOX, wf(scene, 0, 'possible')],
      ]} size={64} />
      <Label x={960} y={385} start={wf(scene, 1, 'thirty-one')} size={52} color={V}>31 is prime</Label>
      <Eq x={960} y={470} parts={[[T`1\times2\times\cdots\times27`, wf(scene, 1, 'factors')]]} size={62} />
      <Label x={960} y={560} start={wf(scene, 1, 'multiple')} size={52} color={C.muted}>no multiple of 31</Label>
      <Eq x={960} y={630} parts={[[T`r \ne 0`, wf(scene, 1, 'something')]]} size={64} />
      <Chips x={960} y={745} starts={PRESENT} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Eq x={100} y={215} left parts={[[T`\text{Remainder of } 27!\div ${tV('31')} ?`, -30]]} size={66} />
    <Chips x={110} y={330} starts={PRESENT} vertical />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- wilson ----------
const TILEX = (i: number) => 610 + (i - 1) * 140; // tiles 1..6
const Wilson: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const p11 = (i: number) => 375 + (i - 1) * 130;
  const e11 = (a: number, b: number) => [p11(a), p11(b)] as const;
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const g6 = w(6, 'so it');
  const dimPair = f >= g6 ? 0.3 : 1;
  const m = (i: number) => w(7, ['same', 'pairing', 'trick', 'works', 'every', 'prime'][i]);
  return (
    <>
      <ActsPill start={w(2, 'acts like')} />
      {/* L0: the giant product */}
      <Eq x={960} y={330} end={w(1, 'multiply')} parts={[[T`1\times2\times3\times\cdots`, w(0, 'prime')]]} size={96} />
      {/* L1-L2: the statement */}
      <Eq x={960} y={230} end={A(3)} parts={[[T`(p-1)! =`, w(1, 'multiply')], [T`1\times2\times3\times\cdots\times(p-1)`, w(1, 'one up')]]} size={64} />
      <Eq x={960} y={350} end={A(3)} parts={[[T`\text{one below a multiple of } p`, w(2, 'one below')]]} size={60} />
      <Label x={960} y={470} start={w(2, 'we say')} end={A(3)} size={52} color={BLUE}>we say it acts like −1</Label>
      {/* L3-L4: p = 7 */}
      <Win from={A(3)} to={A(5)}>
        <Eq x={960} y={215} parts={[[T`p = 7:\quad 6! =`, w(3, 'six factorial')], [T`720`, w(3, 'seven hundred twenty')]]} size={76} />
        <Eq x={960} y={330} parts={[[T`721 =`, w(4, 'seven hundred twenty one')], [T`7\times103`, w(4, 'seven times')]]} size={70} />
        {[714, 715, 716, 717, 718, 719, 720, 721].map((n, i) => (
          <Box key={n} x={330 + i * 180} y={520} w={160} h={100} start={n === 720 ? w(3, 'seven hundred twenty') : n === 721 ? w(4, 'seven hundred twenty one') : A(3) + 12 + i * 3} size={50} fill={n === 720 ? '#fff3d6' : n === 721 ? '#ece8ff' : '#fff'} border={n === 720 ? AMB : n === 721 ? V : C.line} color={n === 721 ? V : C.ink}>
            {n}
          </Box>
        ))}
        <Label x={330 + 6 * 180} y={585} start={w(3, 'seven hundred twenty') + 6} size={50} color={AMB}>6!</Label>
        <Label x={330 + 7 * 180} y={585} start={w(4, 'seven times')} size={50} color={V}>7 × 103</Label>
        <Arc x1={330 + 7 * 180} x2={330 + 6 * 180} y={470} h={50} color={BLUE} start={w(4, 'seven hundred twenty one') + 12} arrow />
        <Label x={960} y={650} start={w(4, 'which')} size={52} color={BLUE}>720 is one step left of 721</Label>
      </Win>
      {/* L5-L6: the pairing */}
      <Win from={A(5)} to={A(7)}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Box key={n} x={TILEX(n)} y={430} w={110} h={110} start={A(5) + 4 + n * 2} size={62} dim={n >= 2 && n <= 5 ? dimPair : 1} fill={n === 1 || n === 6 ? '#fff3d6' : '#fff'} border={f >= w(6, 'one times six') && (n === 1 || n === 6) ? AMB : C.ink}>
            {n}
          </Box>
        ))}
        <Arc x1={TILEX(2)} x2={TILEX(4)} y={375} h={45} color={G} start={w(5, 'two times four')} dim={dimPair === 1 ? 1 : 0.25} />
        <Arc x1={TILEX(3)} x2={TILEX(5)} y={485} h={45} up={false} color={V} start={w(5, 'three times five')} dim={dimPair === 1 ? 1 : 0.25} />
        <Label x={(TILEX(2) + TILEX(4)) / 2} y={205} start={w(5, 'eight')} end={g6} size={50} color={G}>
          <Tex tex={T`2\times4=8=7+1`} size={52} color={G} />
        </Label>
        <Label x={(TILEX(3) + TILEX(5)) / 2} y={590} start={w(5, 'fifteen')} end={g6} size={50} color={V}>
          <Tex tex={T`3\times5=15=14+1`} size={52} color={V} />
        </Label>
        <Label x={960} y={130} start={w(5, 'partners')} size={52} color={C.muted}>partners: product leaves 1</Label>
        <Eq x={960} y={600} parts={[[T`1\times6 =`, w(6, 'one times six')], [T`6 = 7 - 1`, w(6, 'one below')]]} size={66} />
      </Win>
      {/* L7: the same trick for p = 11 */}
      <Win from={A(7)} to={INF}>
        <Label x={110} y={364} start={A(7) + 4} size={60} center={false}>p = 11</Label>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
          <Box key={n} x={p11(n)} y={400} w={96} h={96} start={A(7) + 6 + n} size={52} fill={n === 1 || n === 10 ? '#fff3d6' : '#fff'} border={n === 1 || n === 10 ? AMB : C.ink}>
            {n}
          </Box>
        ))}
        <Arc x1={e11(2, 6)[0]} x2={e11(2, 6)[1]} y={345} h={90} color={G} start={m(0)} />
        <Arc x1={e11(7, 8)[0]} x2={e11(7, 8)[1]} y={345} h={40} color={BLUE} start={m(1)} />
        <Arc x1={e11(3, 4)[0]} x2={e11(3, 4)[1]} y={455} h={40} up={false} color={V} start={m(2)} />
        <Arc x1={e11(5, 9)[0]} x2={e11(5, 9)[1]} y={455} h={90} up={false} color={AMB} start={m(3)} />
        <Eq x={960} y={575} parts={[[T`2\cdot6=12,\;\; 3\cdot4=12,\;\; 5\cdot9=45,\;\; 7\cdot8=56`, m(4)]]} size={56} />
        <Label x={960} y={670} start={m(5)} size={50} color={C.muted}>each pair leaves 1 by 11</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: back up from 30! ----------
const SX = [300, 470, 640, 810, 980]; // 27 28 29 30 [31]
const Sol1Back: SceneComponent = ({ scene }) => {
  const A = (i: number) => at(scene, i);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const tiles = [27, 28, 29, 30, 31];
  return (
    <>
      <ActsPill />
      <Eq x={960} y={165} parts={[[T`30! \text{ acts like } {-}1 \text{ (by } ${tV('31')}\text{)}`, w(0, 'wilson says')]]} size={64} />
      <Eq x={420} y={290} left parts={[[T`30! = 27! \times`, w(1, 'twenty-seven')]]} size={64} />
      {[28, 29, 30].map((n, i) => (
        <Box key={n} x={870 + i * 130} y={336} w={110} h={86} start={[w(1, 'twenty-eight'), w(1, 'twenty-nine'), w(1, 'nine and thirty', 2)][i]} size={52} fill="#fff" border={C.ink}>
          {n}
        </Box>
      ))}
      <Win from={A(2)} to={A(5)}>
        {tiles.map((n, i) => (
          <Box key={n} x={SX[i]} y={520} w={140} h={100} start={A(2) + 4 + i * 3} size={56} fill={n === 31 ? '#ece8ff' : '#fff'} border={n === 31 ? V : C.ink} color={n === 31 ? V : C.ink}>
            {n}
          </Box>
        ))}
        <Arc x1={SX[4]} x2={SX[1]} y={580} h={80} up={false} color={V} start={w(2, 'three below')} arrow />
        <Arc x1={SX[4]} x2={SX[2]} y={580} h={52} up={false} color={V} start={w(3, 'twenty-nine')} arrow />
        <Arc x1={SX[4]} x2={SX[3]} y={580} h={28} up={false} color={V} start={w(3, 'thirty')} arrow />
        <Label x={SX[1]} y={392} start={w(2, 'negative three')} size={56} color={V} weight={900}>−3</Label>
        <Label x={SX[2]} y={392} start={w(3, 'negative two')} size={56} color={V} weight={900}>−2</Label>
        <Label x={SX[3]} y={392} start={w(3, 'negative one')} size={56} color={V} weight={900}>−1</Label>
        <Label x={SX[1] + 255} y={672} start={w(2, 'three below')} size={50} color={C.muted}>3 steps left of 31</Label>
        <Eq x={1440} y={475} parts={[[T`(-3)(-2)(-1) =`, w(4, 'three negatives')], [T`-6`, w(4, 'negative six', 1)]]} size={62} />
      </Win>
      <Eq x={960} y={430} parts={[[T`-6\times27! \text{ acts like } {-}1`, w(5, 'negative six')]]} size={64} />
      <Eq x={960} y={540} end={A(6) + 4} parts={[[T`6\times27! \text{ acts like } 1`, w(5, 'flip')]]} size={64} />
      <Label x={1620} y={485} start={w(5, 'flip')} size={50} color={AMB}>↓ flip both signs</Label>
      <Eq x={960} y={540} parts={[[T`6\times27!`, A(6) + 4], [T`\text{leaves remainder } 1`, w(6, 'leaves')]]} size={66} />
    </>
  );
};

const LV = (v: number) => 200 + v * 8.6; // 0..190 on the ladder line
const Sol1Undo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const hops = [1, 32, 63, 94, 125, 156];
  const hs = [w(2, 'one'), w(2, 'thirty-two'), w(2, 'sixty-three'), w(2, 'ninety-four'), w(2, 'one hundred twenty-five'), w(2, 'one hundred fifty-six')];
  const g3 = w(3, 'only');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Eq x={700} y={185} parts={[[T`6r \text{ leaves remainder } 1`, w(0, 'six times')]]} size={62} />
      <Label x={1500} y={190} start={w(0, 'call')} size={50} color={C.muted}>r = our remainder</Label>
      <Eq x={960} y={290} parts={[[T`r \le 30,\quad`, w(1, 'at most')], [T`6r \le 6\times30 =`, w(1, 'so')], [T`180`, w(1, 'one hundred eighty')]]} size={60} />
      {/* ladder 0..190 */}
      <Win from={A(2)} to={INF}>
        <div style={{ position: 'absolute', left: LV(0), top: 645, width: LV(190) - LV(0), height: 10, borderRadius: 5, background: C.ink }} />
        <Label x={LV(0)} y={665} start={A(2)} size={48} color={C.muted}>0</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <line x1={LV(180)} y1={430} x2={LV(180)} y2={650} stroke={RED} strokeWidth={8} strokeDasharray="14 10" />
        </svg>
        <Label x={LV(180)} y={665} start={A(2)} size={50} color={RED} weight={900}>180</Label>
        {hops.map((v, i) => (
          <Box key={v} x={LV(v)} y={540} w={130} h={92} start={hs[i]} size={50} dim={f >= g3 && v !== 156 ? 0.3 : 1} fill={f >= g3 && v === 156 ? '#fff3d6' : '#fff'} border={f >= g3 && v === 156 ? AMB : C.ink}>
            {v}
          </Box>
        ))}
        {hops.slice(1).map((v, i) => (
          <div key={v}>
            <Arc x1={LV(hops[i])} x2={LV(v)} y={488} h={36} color={V} start={hs[i + 1] - 8} dim={f >= g3 ? 0.3 : 1} />
            <Label x={(LV(hops[i]) + LV(v)) / 2} y={380} start={hs[i + 1] - 4} size={50} color={V} weight={900} style={{ opacity: f >= g3 ? 0.3 : 1 }}>+31</Label>
          </div>
        ))}
        <Box x={LV(187)} y={540} w={100} h={92} start={g3} size={48} dashed border={GREY} color={GREY}>187</Box>
      </Win>
      <Eq x={760} y={740} end={A(4)} parts={[[T`156 = 6\times\,?`, w(3, 'one hundred fifty-six')]]} size={72} />
      <Eq x={760} y={740} parts={[[T`156 = 6\times`, A(4) + 4], [tG('26'), w(4, 'twenty-six')]]} size={72} />
      {f >= w(4, 'choice') && (
        <div style={{ position: 'absolute', left: 1230, top: 740, transform: `scale(${pop(f, w(4, 'choice'))})`, transformOrigin: 'left center', background: G, color: '#fff', borderRadius: 26, padding: '8px 40px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 10px 28px ${G}55` }}>
          D&nbsp; 26
        </div>
      )}
      <Chime at={end} />
    </>
  );
};

// ---------- solution 2: who lost a partner ----------
const POS = (n: number) => ({ x: 390 + 116 * ((n - 1) % 10), y: 230 + 120 * Math.floor((n - 1) / 10) });
const OUTP = (n: number) => ({ x: 1740, y: 230 + 120 * (n - 28) });
type TileCfg = { start: number; fill?: string; border?: string; color?: string; dim?: number; to?: { x: number; y: number; at: number } };
const Strip: React.FC<{ cfg: (n: number) => TileCfg }> = ({ cfg }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 30 }, (_, k) => k + 1).map((n) => {
        const c = cfg(n);
        const p = POS(n);
        const e = c.to ? ease(f, c.to.at, 26) : 0;
        const x = c.to ? p.x + (c.to.x - p.x) * e : p.x;
        const y = c.to ? p.y + (c.to.y - p.y) * e : p.y;
        return (
          <Box key={n} x={x} y={y} w={100} h={100} start={c.start} size={52} fill={c.fill} border={c.border} color={c.color} dim={c.dim}>
            {n}
          </Box>
        );
      })}
    </>
  );
};
const AMBF = '#fff3d6';

const Sol2Missing: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const lift = w(2, 'stops');
  const ring = w(1, 'except one');
  const a10 = w(4, 'now ten');
  const a15 = w(5, 'so fifteen');
  const cfg = (n: number): TileCfg => {
    const c: TileCfg = { start: A(0) + 4 + n * 2 };
    if ((n === 1 || n === 30) && f >= ring) { c.border = GREY; c.fill = '#eef0f5'; }
    if (n === 10 && f >= a10) { c.fill = AMBF; c.border = AMB; }
    if (n === 15 && f >= a15) { c.fill = AMBF; c.border = AMB; }
    if (n >= 28) c.to = { ...OUTP(n), at: lift };
    return c;
  };
  return (
    <>
      <Strip cfg={cfg} />
      {[28, 29, 30].map((n) => (
        <Box key={n} x={POS(n).x} y={POS(n).y} w={100} h={100} start={lift} dashed border={GREY} />
      ))}
      <Label x={1740} y={540} start={lift + 10} size={48} color={C.muted}>not in 27!</Label>
      <Label x={960} y={545} start={w(0, 'partners')} size={52} color={C.muted}>partners: product leaves 1 by <span style={{ color: V }}>31</span></Label>
      <Label x={390} y={116} start={ring} size={48} color={C.muted}>own partner</Label>
      <Eq x={960} y={640} end={A(3)} parts={[[T`1\times1 = 1,\quad 30\times30 = 900 = 29\times${tV('31')}+1`, w(1, 'one and thirty')]]} size={56} />
      <Eq x={960} y={640} end={A(5)} parts={[[T`-3\times10 =`, w(3, 'times')], [T`-30,\quad`, w(3, 'negative thirty')], [T`-30+${tV('31')} = 1`, w(3, 'which')]]} size={58} />
      <Eq x={960} y={725} end={A(5)} parts={[[T`28\times10 = 280 = 9\times${tV('31')}+1`, w(4, 'twenty-eight')]]} size={56} />
      <Route pts={[[1488, 230], [1656, 230]]} color={AMB} start={w(4, 'partner')} />
      <Label x={POS(10).x} y={112} start={w(4, 'alone')} size={52} color={AMB} weight={900}>10 is alone</Label>
      <Eq x={960} y={640} parts={[[T`-2\times15 =`, w(5, 'times')], [T`-30,\quad`, w(5, 'negative thirty')], [T`-30+${tV('31')} = 1`, w(5, 'again')]]} size={58} />
      <Eq x={960} y={725} parts={[[T`29\times15 = 435 = 14\times${tV('31')}+1`, w(5, 'so')]]} size={56} />
      <Route pts={[[854, 298], [854, 290], [1590, 290], [1590, 350], [1656, 350]]} color={BLUE} start={w(5, 'times')} />
      <Label x={60} y={325} start={w(5, 'alone')} size={48} color={AMB} weight={900} center={false}>15 is alone</Label>
    </>
  );
};

const PAIRS: [number, number][] = [[2, 16], [3, 21], [4, 8], [5, 25], [6, 26], [7, 9], [11, 17], [12, 13], [14, 20], [18, 19], [22, 24], [23, 27]];
const KEEP = [1, 10, 15];
const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const g0 = w(0, 'cross');
  const slide = w(0, 'we keep');
  const fade = 1 - ease(f, A(3), 12);
  const d26 = w(2, 'twenty-six');
  const SL = [560, 760, 960];
  const cfg = (n: number): TileCfg => {
    const pi = PAIRS.findIndex((p) => p.includes(n));
    const kept = KEEP.indexOf(n);
    const c: TileCfg = { start: -30 };
    if (pi >= 0) {
      const t = g0 + Math.floor(pi / 2) * 9;
      c.dim = (1 - 0.7 * ease(f, t, 10)) * fade;
    } else if (kept >= 0) {
      c.to = { x: SL[kept], y: 585, at: slide };
      if (n === 1) { c.border = GREY; c.fill = '#eef0f5'; }
      else { c.fill = AMBF; c.border = AMB; }
    } else {
      c.dim = fade;
    }
    if (n === 30) { c.border = GREY; c.fill = '#eef0f5'; }
    if (n >= 28) c.to = { ...OUTP(n), at: -100 };
    return c;
  };
  return (
    <>
      <Strip cfg={cfg} />
      {[28, 29, 30].map((n) => (
        <Box key={n} x={POS(n).x} y={POS(n).y} w={100} h={100} start={-30} end={A(3) + 12} dashed border={GREY} />
      ))}
      <Label x={1740} y={540} start={-30} end={A(3) + 12} size={48} color={C.muted}>not in 27!</Label>
      <Label x={660} y={543} start={slide + 14} size={64} weight={900}>×</Label>
      <Label x={860} y={543} start={slide + 20} size={64} weight={900}>×</Label>
      <Eq x={960} y={655} parts={[[T`10\times15 = 150,\quad`, w(1, 'one hundred fifty')], [T`4\times${tV('31')} =`, w(1, 'four')], [T`124`, w(1, 'twenty-four')]]} size={58} />
      <Eq x={960} y={735} end={A(2) + 6} parts={[[T`150 - 124 =\;?`, wf(scene, 1, 'twenty-four', 0, 14)]]} size={66} />
      <Eq x={960} y={735} parts={[[T`150 - 124 =`, A(2) + 2], [tG('26'), d26]]} size={66} />
      {f >= d26 && (
        <div style={{ position: 'absolute', left: 1500, top: 700, transform: `scale(${1 + 0.18 * Math.max(0, Math.sin(Math.min(1, (f - d26) / 16) * Math.PI))})`, width: 250, height: 84, boxSizing: 'border-box', borderRadius: 20, background: G, color: '#fff', border: `4px solid ${G}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 54, fontWeight: 900 }}>
          <span style={{ fontSize: 48 }}>D</span>26
        </div>
      )}
      <Chime at={d26} volume={0.2} />
      <Label x={960} y={320} start={w(3, 'only a few')} size={60} color={V} weight={900} style={{ background: '#ece8ff', border: `5px solid ${V}`, borderRadius: 999, padding: '8px 40px' }}>
        only a few numbers missing below the prime?
      </Label>
    </>
  );
};

// ---------- traps ----------
const STEPS: { n: string; res: string; ch: string }[] = [
  { n: '30!', res: '30', ch: 'E' },
  { n: '29!', res: '1', ch: 'A' },
  { n: '28!', res: '15', ch: 'C' },
  { n: '27!', res: '26', ch: 'D' },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const sx = (i: number) => 70 + i * 330;
  const sy = (i: number) => 205 + i * 92;
  const rs = [w(1, 'choice'), w(2, 'choice'), w(3, 'choice'), w(4, 'the answer')];
  const cB = w(4, 'choice');
  const ans = rs[3];
  return (
    <>
      {STEPS.map((s, i) => (
        <div key={s.n}>
          <div style={{ position: 'absolute', left: sx(i), top: sy(i) + 100, width: 300, height: 790 - sy(i) - 100, boxSizing: 'border-box', background: '#eef0f7', border: `5px solid ${C.line}`, borderTop: 'none', borderRadius: '0 0 22px 22px', opacity: ease(f, w(0, 'traps') + i * 8, 10) }} />
          <Box x={sx(i) + 150} y={sy(i) + 50} w={280} h={100} start={w(0, 'traps') + i * 8} size={64} fill={i === 3 && f >= ans ? '#dcf7ee' : '#fff'} border={i === 3 && f >= ans ? G : C.ink}>
            {s.n}
          </Box>
          {i > 0 && <Label x={sx(i) + 150} y={sy(i) - 62} start={w(0, 'wrong factorials') + i * 6} size={50} color={C.muted}>remove {31 - i}</Label>}
          <Eq x={sx(i) + 150} y={sy(i) + 130} parts={[[T`\to ${i === 3 ? tG(s.res) : T`\textcolor{#ef4343}{${s.res}}`}`, rs[i]]]} size={68} />
          <Label x={sx(i) + 150} y={sy(i) + 215} start={rs[i] + 6} size={50} color={i === 3 ? G : RED} weight={900}>choice {s.ch}</Label>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1390, top: 215, width: 480, height: 570, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `6px solid ${RED}`, opacity: ease(f, cB, 10), boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }} />
      <Label x={1630} y={235} start={cB} size={60} color={RED} weight={900} style={{ textDecoration: f >= w(4, 'sign slip') ? 'line-through' : 'none' }}>B&nbsp; 5</Label>
      <Eq x={1630} y={335} parts={[[T`-5+31 =`, w(4, 'negative five')], [tG('26'), w(4, 'not five')]]} size={56} />
      <Eq x={1630} y={445} parts={[[T`6\times5 = 30`, w(5, 'six times five')]]} size={60} />
      <Eq x={1630} y={535} parts={[[T`30 = 31-1`, w(5, 'that')]]} size={60} />
      <Label x={1630} y={620} start={w(5, 'acts like')} size={50} color={RED} weight={900}>acts like −1</Label>
      <Label x={1630} y={690} start={w(5, 'we need')} size={50} color={G} weight={900}>we need 1</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  return (
    <>
      <Label x={960} y={170} start={4} size={56} color={BLUE}>Your turn!</Label>
      <Eq x={960} y={270} parts={[[T`20!\div ${tV('23')},\quad \text{remainder} = \,?`, w(0, 'find the remainder')]]} size={96} />
      <Eq x={560} y={500} parts={[[T`1\times2\times\cdots\times20`, w(1, 'hint')]]} size={64} />
      {[0, 1].map((i) => (
        <Box key={i} x={1000 + i * 130} y={540} w={110} h={100} start={w(1, 'which factors')} dashed border={GREY} />
      ))}
      <Box x={1260} y={540} w={110} h={100} start={w(1, 'twenty-three')} size={56} fill="#ece8ff" border={V} color={V}>23</Box>
      <Label x={1065} y={620} start={w(1, 'which factors')} size={52} color={C.muted}>missing?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Eq x={100} y={230} left parts={[[T`20!\div ${tV('23')},\quad \text{remainder} = \,?`, -30]]} size={84} />
    <Eq x={100} y={420} left parts={[[T`\text{Hint: } ${tV('23')} \text{ is prime}`, -30]]} size={66} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const A = (i: number) => at(scene, i);
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  const VX = [700, 870, 1040]; // 21 22 [23]
  const end = lineEnd(scene, 5);
  return (
    <>
      <ActsPill />
      <Eq x={960} y={185} parts={[[T`22! \text{ acts like } {-}1 \text{ (by } ${tV('23')}\text{)}`, w(0, 'twenty-two factorial')]]} size={64} />
      <Win from={A(1)} to={A(3)}>
        <Eq x={960} y={290} parts={[[T`22! = 20!\times 21\times 22`, w(1, 'extra factors')]]} size={64} />
        {[21, 22, 23].map((n, i) => (
          <Box key={n} x={VX[i]} y={520} w={130} h={100} start={A(1) + 6 + i * 3} size={56} fill={n === 23 ? '#ece8ff' : '#fff'} border={n === 23 ? V : C.ink} color={n === 23 ? V : C.ink}>
            {n}
          </Box>
        ))}
        <Arc x1={VX[2]} x2={VX[0]} y={580} h={70} up={false} color={V} start={w(1, 'negative two')} arrow />
        <Arc x1={VX[2]} x2={VX[1]} y={580} h={40} up={false} color={V} start={w(1, 'negative one')} arrow />
        <Label x={VX[0]} y={395} start={w(1, 'negative two')} size={56} color={V} weight={900}>−2</Label>
        <Label x={VX[1]} y={395} start={w(1, 'negative one')} size={56} color={V} weight={900}>−1</Label>
        <Eq x={1480} y={475} parts={[[T`(-2)(-1) =`, w(2, 'two negatives')], [T`2`, w(2, 'like two', 1)]]} size={64} />
      </Win>
      <Win from={A(3)} to={A(4)}>
        <Eq x={960} y={400} parts={[[T`2\times20! \text{ acts like } {-}1`, w(3, 'two times')]]} size={64} />
        <Eq x={960} y={510} parts={[[T`-1 + ${tV('23')} = 22`, w(3, 'that means')]]} size={64} />
        <Eq x={960} y={620} parts={[[T`2\times20! \text{ leaves } 22`, w(3, 'leaves')]]} size={64} />
      </Win>
      <Win from={A(4)} to={A(5)}>
        <Eq x={960} y={300} parts={[[T`2r \le 2\times22 = 44`, w(4, 'at most')]]} size={64} />
        <Label x={1580} y={308} start={w(4, 'our remainder')} size={50} color={C.muted}>r = our remainder</Label>
        <Box x={620} y={470} w={150} h={100} start={w(4, 'so')} size={56} fill="#fff" border={C.ink}>22</Box>
        <Box x={1180} y={470} w={420} h={100} start={w(4, 'so')} size={56} fill="#fff" border={RED} color={RED}>22+23 = 45</Box>
        <div style={{ position: 'absolute', left: 990, top: 466, width: 380, height: 9, background: RED, borderRadius: 5, opacity: ease(useCurrentFrame(), w(4, 'must'), 10) }} />
        <Label x={1180} y={540} start={w(4, 'must')} size={50} color={RED}>past 44</Label>
        <Eq x={960} y={630} parts={[[T`2r = 22`, w(4, 'exactly')]]} size={72} />
      </Win>
      <Win from={A(5)} to={INF}>
        <Eq x={760} y={350} parts={[[T`r = \dfrac{22}{2} =`, w(5, 'half')], [T`11`, w(5, 'eleven')]]} size={78} />
      </Win>
      <Answer x={1520} y={420} value="11" start={end} chime={CHIME} />
      <Confetti x={1520} y={420} start={end} seed={7} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0) => wf(scene, i, p, k);
  return (
    <>
      <Label x={960} y={190} start={4} size={60} color={C.muted}>Big idea</Label>
      <Eq x={960} y={280} parts={[[T`(p-1)! \text{ acts like } {-}1`, w(0, 'the product')]]} size={84} />
      <Label x={960} y={410} start={w(0, 'prime')} size={56} color={V} weight={900}>p prime</Label>
      <Label x={960} y={600} start={w(1, 'undo')} size={60} color={AMB} weight={900}>undo them</Label>
      {[
        [T`28 \to {-}3`, w(1, 'extra'), 400],
        [T`29 \to {-}2`, w(1, 'using'), 960],
        [T`30 \to {-}1`, w(1, 'small'), 1520],
      ].map(([t, s, x]) => (
        <Eq key={t as string} x={x as number} y={500} parts={[[t as string, s as number]]} size={72} />
      ))}
      <SignOff start={at(scene, 2)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  wilson: Wilson,
  'sol1-back': Sol1Back,
  'sol1-undo': Sol1Undo,
  'sol2-missing': Sol2Missing,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big 27! block cut into bars of 31 with one small amber leftover piece. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What’s', 'Left', <span key="u" style={{ color: RED }}>Over?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Tex tex={T`27!`} size={150} />
      <svg width={640} height={260} viewBox="0 0 640 260" style={{ marginTop: 24 }}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={20 + i * 140} y={60} width={130} height={140} rx={18} fill="#ece8ff" stroke={V} strokeWidth={7} />
            <text x={85 + i * 140} y={150} fontSize={64} fontWeight={900} textAnchor="middle" fill={V}>31</text>
          </g>
        ))}
        <rect x={580} y={90} width={50} height={80} rx={14} fill="#fff3d6" stroke={AMB} strokeWidth={7} />
        <text x={605} y={148} fontSize={56} fontWeight={900} textAnchor="middle" fill={AMB}>?</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
