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

export const SLUG = '2026-12-24-nine-slashed-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const BLU = C.blue;
const AMB = '#f5a524';
const PNK = '#e0457b';
const HL = '#ff7a1a';
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;
const LN = '#454d63'; // plain dark figure lines
const UP = 'rgba(12, 194, 129, 0.40)'; // triangle above a slant
const LO = 'rgba(245, 165, 36, 0.50)'; // triangle below a slant
const GH = 'rgba(123, 97, 255, 0.13)'; // faint ghost of a visited spot

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken. */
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

const W = (t: string) => <span>{t}</span>;
const R9 = Array.from({ length: 9 }, (_, i) => i);
const R8 = Array.from({ length: 8 }, (_, i) => i);
const vis = (f: number, a: number, e = INF) => ease(f, a, 8) * (1 - ease(f, e - 7, 7));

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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the grid figure (y up in grid units, 1 unit = m.u px) ----------
type M = { x0: number; y0: number; u: number; rows: number; cols: number };
const MB: M = { x0: 200, y0: 200, u: 200, rows: 3, cols: 3 }; // the question's grid (brief: x 200–800, y 200–800)
const MS: M = { x0: 60, y0: 210, u: 150, rows: 3, cols: 3 }; // compact, beside the question card
const MV: M = { x0: 160, y0: 330, u: 170, rows: 2, cols: 4 }; // the 2 by 4 variant
const MV2: M = { x0: 60, y0: 330, u: 140, rows: 2, cols: 4 }; // the variant on the pause card
const px = (m: M, gx: number, gy: number): [number, number] => [m.x0 + gx * m.u, m.y0 + (m.rows - gy) * m.u];
const pts = (m: M, p: [number, number][]) => p.map(([x, y]) => px(m, x, y).join(',')).join(' ');
const SLANTS: [number, number, number, number][] = [[0, 0, 3, 3], [0, 1, 2, 3], [1, 0, 3, 2], [0, 2, 1, 3], [2, 0, 3, 1]]; // the five slanted lines

const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{children}</svg>
);

/** Grid of unit squares, each with its bottom-left to top-right slash. `draw[i]` = frame the slash of cell i (row-major from the bottom) draws in. `children` are svg, same coordinates. */
const Fig: React.FC<{ m: M; slash?: string; draw?: number[]; pulse?: number; gpulse?: number; dim?: number; sw?: number; children?: React.ReactNode }> = ({
  m, slash = LN, draw, pulse, gpulse, dim, sw = 6, children,
}) => {
  const f = useCurrentFrame();
  const pl = (s?: number) => (s === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 26))));
  const gp = pl(gpulse), sp = pl(pulse);
  const gd = dim === undefined ? 0 : ease(f, dim, 14);
  const lines: React.ReactNode[] = [];
  for (let r = 0; r <= m.rows; r++) lines.push(<line key={`h${r}`} x1={px(m, 0, r)[0]} y1={px(m, 0, r)[1]} x2={px(m, m.cols, r)[0]} y2={px(m, m.cols, r)[1]} />);
  for (let c = 0; c <= m.cols; c++) lines.push(<line key={`v${c}`} x1={px(m, c, 0)[0]} y1={px(m, c, 0)[1]} x2={px(m, c, m.rows)[0]} y2={px(m, c, m.rows)[1]} />);
  const slashes: React.ReactNode[] = [];
  for (let r = 0; r < m.rows; r++) {
    for (let c = 0; c < m.cols; c++) {
      const i = r * m.cols + c;
      const p = draw ? ease(f, draw[i], 10) : 1;
      if (p <= 0) continue;
      const [x1, y1] = px(m, c, r), [x2, y2] = px(m, c + 1, r + 1);
      slashes.push(<line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} />);
    }
  }
  return (
    <Svg o={ease(f, 0, 10)}>
      <g stroke={gp > 0.05 ? GRN : LN} strokeWidth={sw + 5 * gp} strokeLinecap="round" opacity={1 - 0.75 * gd}>{lines}</g>
      <g stroke={sp > 0.05 ? GRN : slash} strokeWidth={sw + 2 + 7 * sp} strokeLinecap="round">{slashes}</g>
      {children}
    </Svg>
  );
};

/** A line in grid coordinates that fades in at `a` (and out at `e`). */
const gl = (f: number, m: M, x1: number, y1: number, x2: number, y2: number, color: string, w: number, a: number, e = INF, key?: string, dash?: string) => {
  const [ax, ay] = px(m, x1, y1), [bx, by] = px(m, x2, y2);
  return <line key={key} x1={ax} y1={ay} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vis(f, a, e)} />;
};
/** A grid point as a dot. */
const gd = (f: number, m: M, x: number, y: number, r: number, color: string, a: number, e = INF, key?: string) => {
  const [cx, cy] = px(m, x, y);
  return <circle key={key} cx={cx} cy={cy} r={r * Math.min(1.15, pop(f, a))} fill={color} opacity={f < a || f >= e ? 0 : 1 - ease(f, e - 7, 7)} />;
};
/** Outline of a k by k square whose bottom-left is grid point (c, r). */
const sqo = (f: number, m: M, c: number, r: number, k: number, color: string, w: number, a: number, e = INF, key?: string, dash?: string) => {
  const [x, y] = px(m, c, r + k);
  return <rect key={key} x={x} y={y} width={k * m.u} height={k * m.u} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={vis(f, a, e)} />;
};
/** Ghost fill of a visited square spot (no outline, so spots never pile up into a mesh). */
const ghost = (f: number, m: M, c: number, r: number, k: number, a: number, e = INF, key?: string) => {
  const [x, y] = px(m, c, r + k);
  return <rect key={key} x={x} y={y} width={k * m.u} height={k * m.u} fill={GH} opacity={vis(f, a, e)} />;
};
/** The triangle above (green) and below (amber) the slash of the k by k square at (c, r). */
const halves = (f: number, m: M, c: number, r: number, k: number, aUp: number, aLo: number, e = INF, key = '', dashLo = false) => (
  <g key={key}>
    <polygon points={pts(m, [[c, r], [c, r + k], [c + k, r + k]])} fill={UP} opacity={vis(f, aUp, e)} />
    <polygon points={pts(m, [[c, r], [c + k, r], [c + k, r + k]])} fill={dashLo ? 'none' : LO} stroke={dashLo ? MET : 'none'} strokeWidth={8} strokeDasharray="16 12" strokeLinejoin="round" opacity={vis(f, aLo, e)} />
  </g>
);

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 300, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In the {mk(m1, <><Tex tex={T`3 \times 3`} size={sz} /> grid</>)} shown, every unit square has a diagonal from {mk(m2, 'its bottom left to its top right corner')}. {mk(m3, 'How many triangles are in the figure?')}
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['18', '20', '24', '28', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; pulses?: number[] }> = ({ x, y, w, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tSl = wf(scene, 0, 'slashes');
  return (
    <>
      <Fig m={MB} draw={R9.map((i) => tSl - 4 + i * 5)} />
      <Chip x={1360} y={440} center start={wf(scene, 0, 'how many')} color={VIO} size={64}>How many triangles?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = ['eighteen', 'twenty', 'twenty four', 'twenty eight', 'thirty six'].map((w) => wf(scene, 4, w));
  const t3 = wf(scene, 1, 'three by three');
  const tb = wf(scene, 2, 'bottom left'), tr = wf(scene, 2, 'top right', 1);
  const tEnd = wf(scene, 2, 'corner', 0, 0, 1);
  const p = ease(f, tb, tr - tb + 6);
  const [ax, ay] = px(MB, 0, 0), [bx, by] = px(MB, 1, 1);
  return (
    <>
      <Fig m={MB} gpulse={t3} pulse={tEnd}>
        {f >= tb && <line x1={ax} y1={ay} x2={ax + (bx - ax) * p} y2={ay + (by - ay) * p} stroke={GRN} strokeWidth={20} strokeLinecap="round" opacity={1 - ease(f, tEnd + 18, 8)} />}
        {f >= tb && <circle cx={ax} cy={ay} r={16} fill={GRN} opacity={1 - ease(f, tEnd + 18, 8)} />}
      </Fig>
      <Label x={500} y={128} start={t3} size={56} color={VIO}>3 × 3</Label>
      <QCard x={900} y={190} w={960} sz={48} m1={t3} m2={tb} m3={wf(scene, 3, 'how')} />
      <ChoiceRow x={900} y={610} w={780} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const tj = wf(scene, 1, 'join'), tl = wf(scene, 1, 'lines');
  const p = ease(f, tj, tl - tj + 10);
  const [ax, ay] = px(MS, 0, 0), [bx, by] = px(MS, 3, 3);
  return (
    <>
      <Fig m={MS} sw={5}>
        {f >= tj && <line x1={ax} y1={ay} x2={ax + (bx - ax) * p} y2={ay + (by - ay) * p} stroke={MET} strokeWidth={16} strokeLinecap="round" opacity={0.9} />}
      </Fig>
      <QCard x={560} y={160} w={1300} sz={48} />
      <ChoiceRow x={560} y={420} w={1300} size={48} />
      <Card x={560} y={560} w={1300} h={240} start={wf(scene, 0, 'every size') - 4} color="#cfd4e2" />
      <Label x={600} y={590} center={false} start={wf(scene, 0, 'every size')} end={L2} size={56} weight={900}>Every size counts</Label>
      <Label x={600} y={680} center={false} start={wf(scene, 0, 'all three')} end={L2} size={52}>if all 3 sides lie on drawn lines</Label>
      <Label x={600} y={620} center={false} start={L2 + 4} size={56} weight={900} color={MET}>Diagonals join into</Label>
      <Label x={600} y={700} center={false} start={L2 + 4} size={56} weight={900} color={MET}>longer slanted lines</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig m={MS} sw={5} />
    <QCard x={560} y={160} w={780} sz={48} />
    <ChoiceRow x={560} y={620} w={780} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the shape of a triangle ----------
const BS: M = { x0: 1050, y0: 320, u: 400, rows: 1, cols: 1 }; // one big square on the right
const Arrow: React.FC<{ x: number; y: number; dx: number; dy: number; both?: boolean; color: string; start: number; end: number }> = ({ x, y, dx, dy, both, color, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const head = (hx: number, hy: number, sx: number, sy: number) => {
    const l = Math.hypot(sx, sy), ux = sx / l, uy = sy / l, nx = -uy, ny = ux;
    return <polygon points={`${hx},${hy} ${hx - ux * 30 + nx * 18},${hy - uy * 30 + ny * 18} ${hx - ux * 30 - nx * 18},${hy - uy * 30 - ny * 18}`} fill={color} />;
  };
  return (
    <Svg o={vis(f, start, end)}>
      <line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke={color} strokeWidth={12} strokeLinecap="round" />
      {head(x + dx, y + dy, dx, dy)}
      {both && head(x, y, -dx, -dy)}
    </Svg>
  );
};

const Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const tA = wf(scene, 0, 'across'), tU = wf(scene, 0, 'up'), tS = wf(scene, 0, 'slanted');
  const tSo = wf(scene, 1, 'so'); // the three directions stay up through "never cross"
  const tOne = wf(scene, 1, 'one', 0, 0, 0);
  const tHalf = wf(scene, 3, 'half'), tSq = wf(scene, 3, 'square'), tCut = wf(scene, 3, 'cut');
  const [bl, br, tr, tl] = [px(BS, 0, 0), px(BS, 1, 0), px(BS, 1, 1), px(BS, 0, 1)];
  return (
    <>
      <Fig m={MB} slash={VIO} sw={6}>
        {[0, 1, 2, 3].map((r) => gl(f, MB, 0, r, 3, r, BLU, 14, tA, tSo, `h${r}`))}
        {[0, 1, 2, 3].map((c) => gl(f, MB, c, 0, c, 3, PNK, 14, tU, tSo, `v${c}`))}
        {SLANTS.map(([a, b, c, d], i) => gl(f, MB, a, b, c, d, VIO, 16, tS, tSo, `s${i}`))}
        {/* L2: one triangle with a side in each direction */}
        {gl(f, MB, 1, 1, 2, 1, BLU, 16, tOne, L4, 'e1')}
        {gl(f, MB, 2, 1, 2, 2, PNK, 16, tOne, L4, 'e2')}
        {gl(f, MB, 1, 1, 2, 2, VIO, 16, tOne, L4, 'e3')}
        {halves(f, MB, 1, 1, 1, tCut, tHalf, INF, 'cell')}
      </Fig>
      {/* L1: the three directions */}
      <Arrow x={980} y={290} dx={170} dy={0} both color={BLU} start={tA} end={tSo} />
      <Label x={1200} y={255} center={false} start={tA} end={tSo} size={60} color={BLU}>across</Label>
      <Arrow x={1000} y={470} dx={0} dy={-130} both color={PNK} start={tU} end={tSo} />
      <Label x={1200} y={395} center={false} start={tU} end={tSo} size={60} color={PNK}>up and down</Label>
      <Arrow x={980} y={640} dx={130} dy={-130} color={VIO} start={tS} end={tSo} />
      <Label x={1200} y={535} center={false} start={tS} end={tSo} size={60} color={VIO}>slanted</Label>
      {/* L2-L4: the triangle on the right */}
      <Svg o={vis(f, wf(scene, 1, 'triangle'), INF)}>
        {f >= tOne && (
          <>
            <polygon points={`${bl} ${br} ${tr}`} fill="rgba(123,97,255,0.08)" />
            <line x1={bl[0]} y1={bl[1]} x2={br[0]} y2={br[1]} stroke={BLU} strokeWidth={16} strokeLinecap="round" />
            <line x1={br[0]} y1={br[1]} x2={tr[0]} y2={tr[1]} stroke={PNK} strokeWidth={16} strokeLinecap="round" />
            <line x1={bl[0]} y1={bl[1]} x2={tr[0]} y2={tr[1]} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
          </>
        )}
        {f >= tHalf - 4 && <polygon points={`${bl} ${br} ${tr}`} fill={LO} opacity={ease(f, tHalf - 4, 10)} />}
        {f >= tSq && <polyline points={`${bl} ${tl} ${tr}`} fill="none" stroke={MET} strokeWidth={8} strokeDasharray="16 12" strokeLinejoin="round" opacity={ease(f, tSq, 10)} />}
        {f >= tCut && <polygon points={`${bl} ${tl} ${tr}`} fill={UP} opacity={ease(f, tCut, 10)} />}
        {/* equal ticks on the two straight sides */}
        {f >= wf(scene, 2, 'straight') && (
          <g stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={vis(f, wf(scene, 2, 'straight'), L4)}>
            <line x1={(bl[0] + br[0]) / 2} y1={bl[1] - 22} x2={(bl[0] + br[0]) / 2} y2={bl[1] + 22} />
            <line x1={br[0] - 22} y1={(br[1] + tr[1]) / 2} x2={br[0] + 22} y2={(br[1] + tr[1]) / 2} />
          </g>
        )}
      </Svg>
      <Label x={1250} y={748} start={tOne} end={L3} size={56}>one side in each direction</Label>
      <Label x={1500} y={490} center={false} start={wf(scene, 2, 'one')} end={L4} size={56} color={PNK}>1 up</Label>
      <Label x={1250} y={748} start={wf(scene, 2, 'one', 0, 0, 1)} end={L4} size={56} color={BLU}>1 across</Label>
      <Label x={1250} y={748} start={tHalf} size={56}>half of a square</Label>
      <Chip x={1250} y={215} center start={wf(scene, 3, 'sort')} color={VIO} size={52}>Sort by square size!</Chip>
    </>
  );
};

// ---------- solution 1: count by size ----------
const Rw: React.FC<{ y: number; chip: string; chipAt: number; parts: Part[]; end?: number; color?: string }> = ({ y, chip, chipAt, parts, end, color }) => (
  <>
    <Chip x={960} y={y} start={chipAt} color={VIO} soft size={50}>{chip}</Chip>
    <EqSplit x={1250} y={y - 6} parts={parts} size={72} end={end} color={color} />
  </>
);
const cell = (k: number): [number, number] => [k % 3, Math.floor(k / 3)];

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  // L1: unit squares
  const tAbove = wf(scene, 0, 'above'), tBelow = wf(scene, 0, 'below'), tNine = wf(scene, 0, 'nine');
  const step1 = (k: number) => tNine + k * 5;
  const k1 = Math.min(8, Math.max(0, Math.floor((f - tNine) / 5)));
  // L2: 2 by 2 spots
  const spots: [number, number, number][] = [[0, 0, wf(scene, 1, 'squares')], [1, 0, wf(scene, 1, 'across')], [0, 1, wf(scene, 1, 'up')], [1, 1, wf(scene, 1, 'so')]];
  const cur2 = spots.filter((s) => f >= s[2]).length - 1;
  // L3: the slants inside each 2 by 2
  const t3 = [wf(scene, 2, 'four'), wf(scene, 2, 'four', 0, 9), wf(scene, 2, 'four', 0, 18), wf(scene, 2, 'four', 0, 27)];
  const cur3 = t3.filter((s) => f >= s).length - 1;
  const tShort = wf(scene, 2, 'short'), tDiags = wf(scene, 2, 'diagonals'), tJoin = wf(scene, 2, 'join'), tHalf3 = wf(scene, 2, 'half');
  // L4: the whole square
  const tWhole = wf(scene, 3, 'whole'), tLong = wf(scene, 3, 'long'), tHalf4 = wf(scene, 3, 'half');
  return (
    <>
      <Fig m={MB} slash={VIO} sw={6}>
        {/* L1 */}
        {R9.map((k) => halves(f, MB, cell(k)[0], cell(k)[1], 1, k === 0 ? tAbove : step1(k), k === 0 ? tBelow : step1(k), L[1], `t${k}`))}
        {f >= 10 && f < L[1] && <rect x={px(MB, cell(k1)[0], cell(k1)[1] + 1)[0]} y={px(MB, cell(k1)[0], cell(k1)[1] + 1)[1]} width={MB.u} height={MB.u} fill="none" stroke={VIO} strokeWidth={14} strokeLinejoin="round" opacity={ease(f, 10, 6) * (1 - ease(f, L[1] - 7, 7))} />}
        {/* L2 */}
        {spots.map(([c, r, a], i) => (i < cur2 ? ghost(f, MB, c, r, 2, a, L[2], `g${i}`) : null))}
        {cur2 >= 0 && f < L[2] && sqo(f, MB, spots[cur2][0], spots[cur2][1], 2, VIO, 14, spots[cur2][2], L[2], `o${cur2}`)}
        {/* L3 */}
        {sqo(f, MB, 0, 0, 2, MET, 8, L[2] + 2, t3[0], 'in', '16 12')}
        {gl(f, MB, 0, 0, 1, 1, GRN, 22, tShort, L[3], 's1')}
        {gl(f, MB, 1, 1, 2, 2, BLU, 22, tDiags, L[3], 's2')}
        {gl(f, MB, 0, 0, 2, 2, HL, 22, tJoin, t3[0], 'sj')}
        {halves(f, MB, 0, 0, 2, tHalf3 - 6, tHalf3, t3[0], 'h2')}
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([c, r], i) => gl(f, MB, c, r, c + 2, r + 2, HL, 22, t3[i] + 4, L[3], `q${i}`))}
        {cur3 >= 0 && f < L[3] && sqo(f, MB, [0, 1, 0, 1][cur3], [0, 0, 1, 1][cur3], 2, VIO, 14, t3[cur3], L[3], `c3${cur3}`)}
        {/* L4 */}
        {sqo(f, MB, 0, 0, 3, VIO, 16, tWhole, L[4], 'w')}
        {gl(f, MB, 0, 0, 3, 3, HL, 24, tLong, L[4], 'lg')}
        {halves(f, MB, 0, 0, 3, tHalf4 - 4, tHalf4, L[4], 'h3')}
      </Fig>
      <Rw y={200} chip="1 × 1" chipAt={wf(scene, 0, 'unit')} parts={[[T`9`, tNine], [T`\times 2`, wf(scene, 0, 'two')], [T`= 18`, wf(scene, 0, 'eighteen')]]} />
      <Rw y={330} chip="2 × 2" chipAt={wf(scene, 1, 'two')} end={t3[0]} parts={[[T`2`, wf(scene, 1, 'two', 0, 0, 2)], [T`\times 2`, wf(scene, 1, 'two', 0, 0, 3)], [T`= 4`, wf(scene, 1, 'four')]]} />
      <EqSplit x={1250} y={324} size={72} parts={[[T`4`, t3[0]], [T`\times 2`, wf(scene, 2, 'two', 0, 0, 1)], [T`= 8`, wf(scene, 2, 'eight')]]} />
      <Rw y={460} chip="3 × 3" chipAt={wf(scene, 3, 'whole')} parts={[[T`2`, wf(scene, 3, 'two')]]} />
      <EqSplit x={960} y={600} size={80} parts={[[T`18`, L[4]], [T`+ 8`, wf(scene, 4, 'plus')], [T`+ 2`, wf(scene, 4, 'plus', 0, 0, 1)], [T`= 28`, wf(scene, 5, 'twenty eight')]]} lastColor={OK} />
      <Chip x={960} y={730} start={wf(scene, 5, 'choice')} color={OK} size={64}>D  28 ✓</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: slanted sides ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const tDim = wf(scene, 0, 'slanted', 0, 0, 1);
  const tGrid = wf(scene, 1, 'grid point');
  const tLong4 = wf(scene, 1, 'four');
  const pair: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const tp = (k: number) => wf(scene, 2, 'slanted') + 4 + k * 14;
  const kp = pair.filter((_, k) => f >= tp(k)).length - 1;
  const tMid = wf(scene, 3, 'next two lines'), tShort = wf(scene, 4, 'shortest');
  const fig = L[6];
  const ptsAll: [number, number][] = [];
  for (let y = 0; y <= 3; y++) for (let x = 0; x <= 3; x++) ptsAll.push([x, y]);
  const midPts: [number, number][] = [[0, 1], [1, 2], [2, 3], [1, 0], [2, 1], [3, 2]];
  const shortPts: [number, number][] = [[0, 2], [1, 3], [2, 0], [3, 1]];
  return (
    <>
      <Fig m={MB} slash={VIO} sw={8} dim={tDim}>
        {ptsAll.map(([x, y], i) => gd(f, MB, x, y, 9, LN, tGrid + (i % 4) * 2, INF, `p${i}`))}
        {gl(f, MB, 0, 0, 3, 3, VIO, 16, tLong4 - 20, fig, 'l1')}
        {[0, 1, 2, 3].map((i) => gd(f, MB, i, i, 17, VIO, tLong4 + i * 8, fig, `d${i}`))}
        {kp >= 0 && f < L[3] && gl(f, MB, pair[kp][0], pair[kp][0], pair[kp][1], pair[kp][1], HL, 26, tp(kp), L[3], `pr${kp}`)}
        {gl(f, MB, 0, 1, 2, 3, BLU, 16, tMid, fig, 'm1')}
        {gl(f, MB, 1, 0, 3, 2, BLU, 16, tMid, fig, 'm2')}
        {midPts.map(([x, y], i) => gd(f, MB, x, y, 17, BLU, wf(scene, 3, 'three points') + (i % 3) * 6, fig, `m${i}`))}
        {gl(f, MB, 0, 2, 1, 3, PNK, 16, tShort, fig, 's1')}
        {gl(f, MB, 2, 0, 3, 1, PNK, 16, tShort, fig, 's2')}
        {shortPts.map(([x, y], i) => gd(f, MB, x, y, 17, PNK, wf(scene, 4, 'two points') + (i % 2) * 6, fig, `s${i}`))}
        {gl(f, MB, 1, 1, 2, 2, HL, 26, wf(scene, 6, 'one', 0, 0, 0), INF, 'one')}
        {halves(f, MB, 1, 1, 1, wf(scene, 6, 'above'), wf(scene, 6, 'below'), INF, 'hh')}
      </Fig>
      <Label x={960} y={200} center={false} start={wf(scene, 0, 'one slanted')} end={L[7]} size={56}>1 slanted side each</Label>
      <Label x={960} y={275} center={false} start={wf(scene, 1, 'five')} end={L[7]} size={56} color={VIO}>5 slanted lines</Label>
      <EqSplit x={960} y={350} size={64} parts={[[W('4 points'), tLong4], [T`\to 6\text{ pairs}`, wf(scene, 2, 'six')]]} color={VIO} />
      <Chip x={1600} y={355} start={tp(0)} end={L[3]} color={HL} size={52}>{`pair ${Math.max(1, kp + 1)}`}</Chip>
      <EqSplit x={960} y={435} size={64} parts={[[W('3 points each'), wf(scene, 3, 'three points')], [T`3 + 3 =`, wf(scene, 3, 'three', 0, 0, 1)], [T`6\text{ pairs}`, wf(scene, 3, 'six')]]} color={BLU} />
      <EqSplit x={960} y={520} size={64} parts={[[W('2 points each'), wf(scene, 4, 'two points')], [T`1 + 1 =`, wf(scene, 4, 'single')], [T`2\text{ pairs}`, wf(scene, 4, 'two', 0, 0, 2)]]} color={PNK} />
      <EqSplit x={960} y={605} size={72} parts={[[T`6`, wf(scene, 5, 'six')], [T`+ 6`, wf(scene, 5, 'plus')], [T`+ 2`, wf(scene, 5, 'plus', 0, 0, 1)], [T`= 14`, wf(scene, 5, 'fourteen')]]} />
      <EqSplit x={960} y={710} size={72} parts={[[T`14 \times 2`, wf(scene, 6, 'fourteen')], [T`= 28`, wf(scene, 6, 'twenty eight')]]} lastColor={OK} />
      <Chip x={960} y={195} start={L[7]} color={VIO} size={52}>When to use it</Chip>
      <Label x={1640} y={205} start={wf(scene, 7, 'few')} size={52} color={VIO}>few long lines</Label>
      <Label x={1640} y={290} start={wf(scene, 7, 'lots')} size={52} color={MET}>lots of squares</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, e: number) => <Chip x={960} y={215} start={a} end={e} color={RED} size={56}>{l}  {v}</Chip>;
  const tSmall = wf(scene, 0, 'smallest');
  const tAdded = wf(scene, 1, 'added'), tBig = wf(scene, 1, 'biggest'), tSkip = wf(scene, 1, 'skipped');
  const tFound = wf(scene, 2, 'found'), tTri = wf(scene, 2, 'triangle'), tEach = wf(scene, 2, 'each'), tHalves = wf(scene, 3, 'two halves');
  const tFour = wf(scene, 4, 'four'), tHere = wf(scene, 5, 'here');
  const mini = (x: number, y: number, u: number, both: boolean, a: number, b: number) => {
    const o = vis(f, a);
    return (
      <Svg o={o}>
        <rect x={x} y={y} width={u} height={u} fill="none" stroke={LN} strokeWidth={6} strokeLinejoin="round" />
        {f >= b && (both ? (
          <>
            {[[`${x},${y} ${x + u},${y}`, 'rgba(12,194,129,0.40)'], [`${x + u},${y} ${x + u},${y + u}`, 'rgba(245,165,36,0.50)'], [`${x + u},${y + u} ${x},${y + u}`, 'rgba(60,131,246,0.40)'], [`${x},${y + u} ${x},${y}`, 'rgba(224,69,123,0.38)']].map(([p, c], i) => (
              <polygon key={i} points={`${p} ${x + u / 2},${y + u / 2}`} fill={c} opacity={ease(f, b + i * 5, 10)} />
            ))}
            {[[0.5, 0.2], [0.81, 0.5], [0.5, 0.82], [0.19, 0.5]].map(([dx, dy], i) => (
              <text key={`n${i}`} x={x + u * dx} y={y + u * dy + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={INK} opacity={ease(f, b + i * 5, 10)}>{i + 1}</text>
            ))}
          </>
        ) : (
          <>
            <polygon points={`${x},${y + u} ${x},${y} ${x + u},${y}`} fill={UP} opacity={ease(f, b, 10)} />
            <polygon points={`${x},${y + u} ${x + u},${y + u} ${x + u},${y}`} fill={LO} opacity={ease(f, b, 10)} />
          </>
        ))}
        <line x1={x} y1={y + u} x2={x + u} y2={y} stroke={LN} strokeWidth={8} strokeLinecap="round" />
        {both && <line x1={x} y1={y} x2={x + u} y2={y + u} stroke={LN} strokeWidth={8} strokeLinecap="round" />}
      </Svg>
    );
  };
  return (
    <>
      <Fig m={MB} slash={VIO} sw={6}>
        {R9.map((k) => halves(f, MB, cell(k)[0], cell(k)[1], 1, tSmall + k * 3, tSmall + k * 3, L[1], `a${k}`))}
        {sqo(f, MB, 0, 0, 2, MET, 12, tSkip, L[2], 'b', '16 12')}
        {sqo(f, MB, 0, 0, 2, VIO, 12, tFound, L[4], 'c')}
        {halves(f, MB, 0, 0, 2, tTri, tEach, L[4], 'c1', true)}
        <polygon points={pts(MB, [[0, 0], [2, 0], [2, 2]])} fill={LO} opacity={vis(f, tHalves, L[4])} />
        {sqo(f, MB, 1, 1, 1, VIO, 12, tHere, INF, 'e')}
        {halves(f, MB, 1, 1, 1, wf(scene, 5, 'splits'), wf(scene, 5, 'splits'), INF, 'e1')}
      </Fig>
      <Card x={920} y={190} w={940} h={610} start={0} />
      {hdr('A', '18', wf(scene, 0, 'choice'), L[1])}
      {hdr('B', '20', wf(scene, 1, 'choice'), L[2])}
      {hdr('C', '24', wf(scene, 2, 'choice'), L[4])}
      {hdr('E', '36', wf(scene, 4, 'choice'), INF)}
      {/* A */}
      <EqSplit x={1000} y={340} end={L[1]} parts={[[T`9 \times 2 = 18`, wf(scene, 0, 'eighteen')]]} size={76} />
      <Label x={1390} y={500} start={wf(scene, 0, 'only')} end={L[1]} size={56} color={RED}>smallest triangles only</Label>
      {/* B */}
      <Chip x={960} y={322} start={tAdded} end={L[2]} color={VIO} soft size={52}>1 × 1 → 18</Chip>
      <Chip x={960} y={428} start={tBig} end={L[2]} color={VIO} soft size={52}>3 × 3 → 2</Chip>
      <Chip x={960} y={534} start={tSkip} end={L[2]} color={MET} soft size={52}>2 × 2 → 8</Chip>
      <Label x={1480} y={546} center={false} start={tSkip + 4} end={L[2]} size={56} color={RED}>skipped</Label>
      <EqSplit x={1000} y={650} end={L[2]} parts={[[T`18 + 2 = 20`, wf(scene, 1, 'ones')]]} size={76} />
      {/* C */}
      <Label x={1390} y={350} start={tTri} end={L[3]} size={56} color={RED}>just 1 half per square</Label>
      <EqSplit x={1000} y={340} end={L[4]} parts={[[T`18`, wf(scene, 3, 'eighteen')], [T`+ 4`, wf(scene, 3, 'four')], [T`+ 2`, wf(scene, 3, 'two')], [T`= 24`, wf(scene, 3, 'two', 0, 12)]]} size={76} />
      <Label x={1390} y={500} start={tHalves} end={L[4]} size={52} color={RED}>4 squares, 2 halves each</Label>
      {/* E */}
      {mini(1080, 330, 200, true, tFour - 14, tFour + 10)}
      <Label x={1180} y={545} start={wf(scene, 4, 'small')} end={L[5]} size={48} color={RED}>4 small triangles</Label>
      <Label x={1180} y={545} start={wf(scene, 5, 'both')} size={48} color={RED}>both diagonals ✗</Label>
      <EqSplit x={1000} y={650} parts={[[T`9 \times 4 = 36`, wf(scene, 4, 'each', 0, 0, 0) + 14]]} size={76} />
      {mini(1520, 330, 200, false, tHere, wf(scene, 5, 'splits'))}
      <Label x={1620} y={545} start={wf(scene, 5, 'just')} size={48} color={OK}>just 1 diagonal ✓</Label>
      <Label x={1620} y={620} start={wf(scene, 5, 'two')} size={56} color={OK}>2 triangles</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Fig m={MV} />
    <Card x={960} y={250} w={860} h={470} start={0} color="#cfd4e2" />
    <Label x={1010} y={290} center={false} start={wf(scene, 0, 'two rows')} size={64} weight={900}>2 rows</Label>
    <Label x={1010} y={390} center={false} start={wf(scene, 0, 'four')} size={64} weight={900}>4 columns</Label>
    <Label x={1010} y={520} center={false} start={at(scene, 1) + 2} size={60} weight={900} color={VIO} w={760}>How many triangles are in this figure?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Fig m={MV2} sw={5} />
    <Card x={680} y={250} w={660} h={420} start={0} color="#cfd4e2" />
    <Label x={720} y={285} center={false} start={0} size={56} weight={900}>2 rows, 4 columns</Label>
    <Label x={720} y={380} center={false} start={0} size={56} weight={900} color={VIO} w={580}>How many triangles are in this figure?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const spots: [number, number][] = [[0, 0], [1, 0], [2, 0]];
  const sa = [wf(scene, 1, 'square'), wf(scene, 1, 'spots'), wf(scene, 1, 'across')];
  const cur = sa.filter((s) => f >= s).length - 1;
  const cellV = (k: number): [number, number] => [k % 4, Math.floor(k / 4)];
  return (
    <>
      <Fig m={MV} slash={VIO} sw={6}>
        {R8.map((k) => halves(f, MV, cellV(k)[0], cellV(k)[1], 1, 6 + k * 4, 6 + k * 4, L[1], `u${k}`))}
        {spots.map(([c, r], i) => (i < cur ? ghost(f, MV, c, r, 2, sa[i], L[2], `g${i}`) : null))}
        {cur >= 0 && f < L[2] && sqo(f, MV, spots[cur][0], spots[cur][1], 2, VIO, 14, sa[cur], L[2], `o${cur}`)}
        {sqo(f, MV, 0, 0, 3, RED, 12, wf(scene, 2, 'three'), L[3], 'big', '16 12')}
      </Fig>
      <Chip x={960} y={200} start={0} color={VIO} soft size={50}>2 rows, 4 columns</Chip>
      <Rw y={320} chip="1 × 1" chipAt={wf(scene, 0, 'unit')} parts={[[T`8`, wf(scene, 0, 'eight')], [T`\times 2`, wf(scene, 0, 'two')], [T`= 16`, wf(scene, 0, 'sixteen')]]} />
      <Rw y={440} chip="2 × 2" chipAt={wf(scene, 1, 'two')} parts={[[T`3`, wf(scene, 1, 'three')], [T`\times 2`, wf(scene, 1, 'two', 0, 0, 2)], [T`= 6`, wf(scene, 1, 'six')]]} />
      <Label x={1390} y={560} start={wf(scene, 2, "doesn't")} end={L[3]} size={56} color={RED}>3 × 3 doesn't fit</Label>
      <Label x={1390} y={650} start={wf(scene, 2, 'only')} end={L[3]} size={56} color={RED}>only 2 rows</Label>
      <EqSplit x={960} y={700} size={76} parts={[[T`16`, L[3]], [T`+ 6`, wf(scene, 3, 'plus')], [T`= 22`, L[4] + 2]]} lastColor={OK} />
      <Badge x={1660} y={640} value="22" start={L[4]} size={190} />
      <Confetti x={1660} y={640} start={L[4]} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const tHalf = wf(scene, 0, 'half');
  const sq0: [number, number] = [810, 350];
  const u = 300;
  return (
    <>
      <EqSplit x={960} y={200} center size={84} end={L2 + 400} parts={[[W('Every triangle = half of a square'), wf(scene, 0, 'every')]]} />
      <Svg o={vis(f, tHalf - 10, L2 + 400)}>
        <polygon points={`${sq0[0]},${sq0[1] + u} ${sq0[0]},${sq0[1]} ${sq0[0] + u},${sq0[1]}`} fill={UP} opacity={ease(f, tHalf, 10)} />
        <polygon points={`${sq0[0]},${sq0[1] + u} ${sq0[0] + u},${sq0[1] + u} ${sq0[0] + u},${sq0[1]}`} fill={LO} opacity={ease(f, tHalf, 10)} />
        <rect x={sq0[0]} y={sq0[1]} width={u} height={u} fill="none" stroke={LN} strokeWidth={8} strokeLinejoin="round" />
        <line x1={sq0[0]} y1={sq0[1] + u} x2={sq0[0] + u} y2={sq0[1]} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
      </Svg>
      <EqSplit x={960} y={700} center size={76} end={L2 + 400} parts={[[W('Count squares by size,'), wf(scene, 0, 'count')], [W('then double'), wf(scene, 0, 'then')]]} />
      <SignOff start={wf(scene, 1, 'add')} text="Add your own slashes to grid paper. Happy doodling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-shape': Shape,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the slashed 3 by 3 grid in plain dark lines. No answer, no choices.
export const Thumb: React.FC = () => {
  const u = 190, o = 20;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Can You', 'Spot', <span key="u" style={{ color: RED }}>All?</span>]}>
      <svg width={3 * u + 2 * o} height={3 * u + 2 * o} viewBox={`${-o} ${-o} ${3 * u + 2 * o} ${3 * u + 2 * o}`}>
        <g stroke={LN} strokeWidth={11} strokeLinecap="round">
          {[0, 1, 2, 3].map((i) => <line key={`h${i}`} x1={0} y1={i * u} x2={3 * u} y2={i * u} />)}
          {[0, 1, 2, 3].map((i) => <line key={`v${i}`} x1={i * u} y1={0} x2={i * u} y2={3 * u} />)}
          {R9.map((k) => <line key={k} x1={(k % 3) * u} y1={(3 - Math.floor(k / 3)) * u} x2={((k % 3) + 1) * u} y2={(2 - Math.floor(k / 3)) * u} />)}
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
