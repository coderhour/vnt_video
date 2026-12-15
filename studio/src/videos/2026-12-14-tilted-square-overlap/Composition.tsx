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

export const SLUG = '2026-12-14-tilted-square-overlap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` in line i (words.json, whisper-aligned). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let c = 0;
  for (const [t, f] of ws) {
    if (t === word && c++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type P = [number, number];
type M = (x: number, y: number) => P;
const mp = (ox: number, oy: number, s: number): M => (x, y) => [ox + s * x, oy - s * y];
const MAIN = mp(160, 820, 90); // main figure, 0..8 grid
const VAR = mp(140, 840, 64); // variant figure, 0..9 x 0..11 (shifted 40 px down from the brief so y=11 clears the chapter pill)
const BIG: P[] = [[0, 0], [6, 0], [6, 6], [0, 6]];
const TILT: P[] = [[3, 3], [7, 4], [6, 8], [2, 7]];
const SHADE: P[] = [[3, 3], [6, 3.75], [6, 6], [2.25, 6]];
const VBIG: P[] = [[0, 0], [8, 0], [8, 8], [0, 8]];
const VTILT: P[] = [[4, 4], [9, 6], [7, 11], [2, 9]];
const VSHADE: P[] = [[4, 4], [8, 5.6], [8, 8], [2.4, 8]];
const CELLS: [number, number][] = [[2, 3], [2, 4], [2, 5], [3, 3], [3, 4], [3, 5], [4, 3], [4, 4], [4, 5], [5, 3], [5, 4], [5, 5]];

const clampf = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const bump = (f: number, at0: number, d = 28) => Math.sin(Math.PI * clampf((f - at0) / d, 0, 1));
const vis = (f: number, s: number, e: number, d = 10) => ease(f, s, d) * (1 - ease(f, e - 8, 8));

// ---------- svg primitives (everything in one full-frame svg per scene) ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

const Poly: React.FC<{ m: M; pts: P[]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: string; start?: number; end?: number; op?: number; clip?: string }> = ({
  m, pts, fill, fo = 0.35, stroke, sw = 4, dash, start = 0, end = INF, op = 1, clip,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pts.map((p) => m(p[0], p[1]).join(',')).join(' ');
  return <polygon points={s} fill={fill ?? 'none'} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={vis(f, start, end) * op} clipPath={clip} />;
};

const Ln: React.FC<{ m: M; a: P; b: P; color?: string; sw?: number; dash?: string; start: number; end?: number; dur?: number; arrow?: boolean; op?: number }> = ({
  m, a, b, color = INK, sw = 6, dash, start, end = INF, dur = 14, arrow = false, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const [x1, y1] = m(a[0], a[1]);
  const [x2, y2] = m(b[0], b[1]);
  const x = x1 + (x2 - x1) * p;
  const y = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hd = 22;
  return (
    <g opacity={(1 - ease(f, end - 8, 8)) * op}>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" />
      {arrow && p > 0.98 && (
        <polygon points={`${x2},${y2} ${x2 - hd * Math.cos(ang - 0.45)},${y2 - hd * Math.sin(ang - 0.45)} ${x2 - hd * Math.cos(ang + 0.45)},${y2 - hd * Math.sin(ang + 0.45)}`} fill={color} />
      )}
    </g>
  );
};

const Dot: React.FC<{ m: M; p: P; color?: string; r?: number; start: number; end?: number }> = ({ m, p, color = INK, r = 13, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = m(p[0], p[1]);
  return <circle cx={x} cy={y} r={r * Math.min(1.15, pop(f, start))} fill={color} stroke="#fff" strokeWidth={4} opacity={vis(f, start, end, 6)} />;
};

const Ring: React.FC<{ m: M; p: P; color?: string; r?: number; start: number; end?: number }> = ({ m, p, color = AMB, r = 30, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = m(p[0], p[1]);
  const k = 1 + 0.25 * Math.sin((f - start) / 5) * ease(f, start, 6);
  return <circle cx={x} cy={y} r={r * k * Math.min(1.1, pop(f, start))} fill="none" stroke={color} strokeWidth={8} opacity={vis(f, start, end, 6)} />;
};

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, anchor = 'start', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={800} fill={color} textAnchor={anchor} opacity={vis(f, start, end)} stroke={C.bg} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">
      {children}
    </text>
  );
};
/** Text anchored at a world point plus a pixel offset. */
const Tw: React.FC<{ m: M; p: P; dx?: number; dy?: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  m, p, dx = 0, dy = 0, ...rest
}) => {
  const [x, y] = m(p[0], p[1]);
  return <Tx x={x + dx} y={y + dy} {...rest} />;
};

/** A bracket along a→b, drawn `off` pixels away, with end ticks. */
const Br: React.FC<{ m: M; a: P; b: P; off: P; color?: string; start: number; end?: number }> = ({ m, a, b, off, color = INK, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = m(a[0], a[1]);
  const [x2, y2] = m(b[0], b[1]);
  const L = Math.hypot(off[0], off[1]);
  const d: P = [off[0] / L, off[1] / L];
  const A: P = [x1 + off[0], y1 + off[1]];
  const B: P = [x2 + off[0], y2 + off[1]];
  const p = ease(f, start, 14);
  return (
    <g opacity={vis(f, start, end, 6)} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
      <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} />
      <line x1={A[0]} y1={A[1]} x2={A[0] - d[0] * 16} y2={A[1] - d[1] * 16} />
      <line x1={B[0]} y1={B[1]} x2={B[0] - d[0] * 16} y2={B[1] - d[1] * 16} opacity={p} />
    </g>
  );
};

/** Right-angle mark at world point c between unit directions u and v (world coordinates), `len` in world units. */
const RA: React.FC<{ m: M; c: P; u: P; v: P; len: number; color?: string; start: number; end?: number }> = ({ m, c, u, v, len, color = INK, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = (a: number, b: number): P => m(c[0] + len * (a * u[0] + b * v[0]), c[1] + len * (a * u[1] + b * v[1]));
  const p1 = q(1, 0), p2 = q(1, 1), p3 = q(0, 1);
  return <polyline points={`${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={vis(f, start, end, 8)} />;
};

// ---------- the figure ----------
const Fig: React.FC<{
  m: M; gx: number; gy: number; big: P[]; tilt: P[]; shade: P[];
  bigAt?: number; tiltAt?: number; shadeAt?: number; tiltFade?: number; pulses?: number[]; okAt?: number; th?: number; tiltHL?: number;
}> = ({ m, gx, gy, big, tilt, shade, bigAt = 0, tiltAt = 0, shadeAt = 0, tiltFade = 0, pulses = [], okAt = INF, th = 1, tiltHL = INF }) => {
  const f = useCurrentFrame();
  const [x0, y0] = m(0, 0);
  const [x1, y1] = m(gx, gy);
  const pu = Math.max(0, ...pulses.map((p) => bump(f, p)));
  const ok = f >= okAt;
  const tiltOp = tiltFade ? 0.6 + 0.4 * ease(f, tiltAt, tiltFade) : f >= tiltAt ? ease(f, tiltAt, 12) : 0;
  const shOp = f >= shadeAt ? ease(f, shadeAt, 12) : 0;
  const bigOp = f >= bigAt ? ease(f, bigAt, 12) : 0;
  const hl = ease(f, tiltHL, 10);
  const lines: React.ReactNode[] = [];
  for (let i = 0; i <= gx; i++) lines.push(<line key={`v${i}`} x1={m(i, 0)[0]} y1={y0} x2={m(i, 0)[0]} y2={m(0, gy)[1]} />);
  for (let j = 0; j <= gy; j++) lines.push(<line key={`h${j}`} x1={x0} y1={m(0, j)[1]} x2={x1} y2={m(0, j)[1]} />);
  const pts = (a: P[]) => a.map((p) => m(p[0], p[1]).join(',')).join(' ');
  return (
    <g>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#fff" />
      <g stroke="#dfe3ec" strokeWidth={2 * th}>{lines}</g>
      <g opacity={tiltOp}>
        <polygon points={pts(tilt)} fill={VIO} fillOpacity={0.07 + 0.2 * hl} />
      </g>
      <g opacity={bigOp}>
        <polygon points={pts(big)} fill="none" stroke={INK} strokeWidth={3.5 * th} strokeLinejoin="round" />
      </g>
      <polygon points={pts(shade)} fill={ok ? OK : GRN} fillOpacity={(ok ? 0.55 : 0.35) * shOp + (ok ? 0.25 : 0.3) * pu * shOp} opacity={1} />
      <g opacity={tiltOp}>
        <polygon points={pts(tilt)} fill="none" stroke={VIO} strokeWidth={(4 + 5 * hl) * th} strokeLinejoin="round" />
      </g>
    </g>
  );
};

// ---------- corner labels ----------
type Lab = { t: string; p: P; dx: number; dy: number; a: 'start' | 'end' | 'middle'; lead?: P };
const LAB_MAIN: Record<string, Lab> = {
  o: { t: '(0, 0)', p: [0, 0], dx: 14, dy: -14, a: 'start' },
  f: { t: '(6, 6)', p: [6.9, 6], dx: 0, dy: 16, a: 'start', lead: [6, 6] },
  c: { t: '(3, 3)', p: [3, 3], dx: -16, dy: 46, a: 'end' },
  r: { t: '(7, 4)', p: [7, 4], dx: 18, dy: -14, a: 'start' },
  t: { t: '(6, 8)', p: [6, 8], dx: 18, dy: -8, a: 'start' },
  l: { t: '(2, 7)', p: [2, 7], dx: -18, dy: 14, a: 'end' },
};
const LAB_VAR: Record<string, Lab> = {
  o: { t: '(0, 0)', p: [0, 0], dx: 14, dy: -14, a: 'start' },
  f: { t: '(8, 8)', p: [8.5, 8], dx: 0, dy: 16, a: 'start', lead: [8, 8] },
  c: { t: '(4, 4)', p: [4, 4], dx: -16, dy: 46, a: 'end' },
  r: { t: '(9, 6)', p: [9, 6], dx: 18, dy: -4, a: 'start' },
  t: { t: '(7, 11)', p: [7, 11], dx: 18, dy: 26, a: 'start' },
  l: { t: '(2, 9)', p: [2, 9], dx: -18, dy: 14, a: 'end' },
};
const Labels: React.FC<{ m: M; labs: Record<string, Lab>; at: Record<string, number>; end?: number }> = ({ m, labs, at: ats, end = INF }) => (
  <>
    {Object.entries(ats).map(([k, s]) => {
      const L = labs[k];
      return (
        <g key={k}>
          {L.lead && <Ln m={m} a={L.lead} b={[L.p[0] - 0.07, L.p[1]]} color={INK} sw={3} start={s} end={end} dur={8} />}
          <Tw m={m} p={L.p} dx={L.dx} dy={L.dy} anchor={L.a} start={s} end={end}>{L.t}</Tw>
        </g>
      );
    })}
  </>
);
const ALL_MAIN = { o: 0, f: 0, c: 0, r: 0, t: 0, l: 0 };

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and choices ----------
const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const [a = INF, b = INF, c = INF, d = INF] = m;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      On a grid of unit squares, a {mk(a, '6 by 6 square')} has corners {mk(b, <><NB>(0, 0)</NB> and <NB>(6, 6)</NB></>)}. A tilted square has corners {mk(c, <><NB>(3, 3)</NB>, <NB>(7, 4)</NB>, <NB>(6, 8)</NB> and <NB>(2, 7)</NB></>)}. What is the area of the {mk(d, 'shaded region inside both squares')}?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; start?: number }> = ({ x, y, w, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 10) }}>
      An 8 by 8 square has corners <NB>(0, 0)</NB> and <NB>(8, 8)</NB>. A tilted square has corners <NB>(4, 4)</NB>, <NB>(9, 6)</NB>, <NB>(7, 11)</NB> and <NB>(2, 9)</NB>. What is the area of the region inside both squares?
    </div>
  );
};
const CH = ['9', '10', '12', '15', '17'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; okAt?: number; start?: number }> = ({ x, y, pulses = [], okAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i], 26);
        const green = i === 0 && f >= okAt;
        const gp = green ? Math.min(1.12, pop(f, okAt)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const share = wd(scene, 0, 'share');
  return (
    <>
      <Svg>
        <Fig m={MAIN} gx={8} gy={8} big={BIG} tilt={TILT} shade={SHADE} tiltFade={24} pulses={[wd(scene, 0, 'share', 0, -6)]} />
      </Svg>
      <Chip x={960} y={260} start={wd(scene, 0, 'beto', 0, 4)} color={VIO} soft size={56}>Beto's grid paper</Chip>
      <Chip x={960} y={420} start={wd(scene, 0, 'what')} color={GRN} size={56}>Inside both = ?</Chip>
      <Chip x={960} y={580} start={share} color={VIO} soft size={56}>One square is tilted</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 1 - 0.15 * ease(f, 0, 26);
  const m = mp(160, 820, 90 * k);
  const dots: [P, number][] = [[[3, 3], wd(scene, 2, 'three')], [[7, 4], wd(scene, 2, 'seven')], [[6, 8], wd(scene, 2, 'six')], [[2, 7], wd(scene, 2, 'two')]];
  const l2 = wd(scene, 1, 'six');
  const pulses = [wd(scene, 3, 'nine'), wd(scene, 3, 'ten'), wd(scene, 3, 'twelve'), wd(scene, 3, 'fifteen'), wd(scene, 3, 'seventeen')];
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} big={BIG} tilt={TILT} shade={SHADE} pulses={[wd(scene, 3, 'shaded')]} />
        <Poly m={m} pts={BIG} stroke={AMB} sw={9} start={l2} end={l2 + 40} />
        <Labels m={m} labs={LAB_MAIN} at={{ o: wd(scene, 1, 'zero'), f: wd(scene, 1, 'six', 2) }} />
        <Labels m={m} labs={LAB_MAIN} at={{ c: dots[0][1], r: dots[1][1], t: dots[2][1], l: dots[3][1] }} />
        {dots.map(([p, s], i) => <Dot key={i} m={m} p={p} color={VIO} r={15} start={s} />)}
      </Svg>
      <QCard x={900} y={130} w={980} m={[l2, wd(scene, 1, 'zero'), wd(scene, 2, 'three'), wd(scene, 3, 'shaded')]} />
      <ChoiceRow x={900} y={620} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const r1: P = [6, 3.75];
  const r2: P = [2.25, 6];
  const rs = wd(scene, 1, 'cross');
  const ins = wd(scene, 0, 'inside');
  return (
    <>
      <Svg>
        <Fig m={MAIN} gx={8} gy={8} big={BIG} tilt={TILT} shade={SHADE} pulses={[wd(scene, 0, 'overlap'), ins]} />
        <Labels m={MAIN} labs={LAB_MAIN} at={ALL_MAIN} />
        <Ring m={MAIN} p={r1} start={rs} />
        <Ring m={MAIN} p={r2} start={rs + 8} />
      </Svg>
      <Chip x={574} y={375} center start={ins} color={GRN} size={52}>inside both</Chip>
      <Chip x={960} y={470} start={wd(scene, 1, 'between')} color={AMB} soft size={56}>between grid lines!</Chip>
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <Svg>
      {variant ? (
        <Fig m={mp(90, 830, 36)} gx={9} gy={11} big={VBIG} tilt={VTILT} shade={VSHADE} th={0.7} />
      ) : (
        <Fig m={mp(90, 830, 50)} gx={8} gy={8} big={BIG} tilt={TILT} shade={SHADE} th={0.8} />
      )}
    </Svg>
    {variant ? <VCard x={60} y={125} w={1800} /> : <QCard x={60} y={125} w={1800} />}
    {variant ? <Chip x={600} y={440} start={4} color={GRN} size={56}>Your turn!</Chip> : <ChoiceRow x={600} y={440} />}
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: crossings ----------
const CrossS: SceneComponent = ({ scene }) => {
  const m = MAIN;
  const L = (i: number) => at(scene, i);
  const hl = wd(scene, 0, 'tilted');
  const e1 = L(3);
  const a1 = wd(scene, 1, 'four', 1);
  const up1 = wd(scene, 1, 'one');
  const a2 = wd(scene, 4, 'one');
  const up2 = wd(scene, 4, 'four');
  const dot1 = wd(scene, 3, 'six');
  const dot2 = wd(scene, 5, 'two');
  const s2 = L(4), e2 = L(5);
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} big={BIG} tilt={TILT} shade={SHADE} />
        <Labels m={m} labs={LAB_MAIN} at={ALL_MAIN} />
        {/* L1: the two sides from (3,3) */}
        <Ln m={m} a={[3, 3]} b={[7, 4]} color={AMB} sw={10} start={hl} end={e1} />
        <Ln m={m} a={[3, 3]} b={[2, 7]} color={AMB} sw={10} start={hl + 6} end={L(1)} />
        <Ln m={m} a={[3, 3]} b={[2, 7]} color={AMB} sw={10} start={s2} />
        {/* L2: 4 across, 1 up */}
        <Ln m={m} a={[3, 3]} b={[7, 3]} color={INK} sw={6} start={a1} end={e1} arrow />
        <Ln m={m} a={[7, 3]} b={[7, 4]} color={INK} sw={6} start={up1} end={e1} arrow />
        <Tw m={m} p={[5, 3]} dy={52} anchor="middle" start={a1 + 6} end={e1}>4</Tw>
        <Tw m={m} p={[7, 3.5]} dx={24} dy={16} start={up1 + 6} end={e1}>1</Tw>
        {/* L3: the right edge, 3 of the 4 */}
        <Ln m={m} a={[6, 0]} b={[6, 6]} color={AMB} sw={8} dash="14 10" start={wd(scene, 2, 'right')} end={e1} />
        <Br m={m} a={[3, 3]} b={[6, 3]} off={[0, 80]} color={AMB} start={wd(scene, 2, 'three')} end={e1} />
        <Tw m={m} p={[4.5, 3]} dy={132} anchor="middle" start={wd(scene, 2, 'three') + 6} end={e1}>3</Tw>
        <Br m={m} a={[6, 3]} b={[6, 3.75]} off={[26, 0]} color={VIO} start={wd(scene, 2, 'three', 2)} end={e1} />
        <Tw m={m} p={[6, 3.375]} dx={44} dy={16} size={64} color={VIO} start={wd(scene, 2, 'three', 2) + 6} end={e1}>¾</Tw>
        {/* L4: the first crossing */}
        <Dot m={m} p={[6, 3.75]} color={RED} r={14} start={dot1} />
        <Tw m={m} p={[6, 3.75]} dx={24} dy={64} start={dot1 + 4}>(6, 3¾)</Tw>
        {/* L5: the other side, 1 left, 4 up */}
        <Ln m={m} a={[3, 3]} b={[2, 3]} color={INK} sw={6} start={a2} end={e2} arrow />
        <Ln m={m} a={[2, 3]} b={[2, 7]} color={INK} sw={6} start={up2} end={e2} arrow />
        <Tw m={m} p={[2.5, 3]} dy={-14} anchor="middle" start={a2 + 6} end={e2}>1</Tw>
        <Tw m={m} p={[2, 6.5]} dx={-22} dy={16} anchor="end" start={up2 + 6} end={e2}>4</Tw>
        <Ln m={m} a={[0, 6]} b={[6, 6]} color={AMB} sw={8} dash="14 10" start={wd(scene, 4, 'top')} end={e2} />
        <Br m={m} a={[2, 3]} b={[2, 6]} off={[-36, 0]} color={AMB} start={wd(scene, 4, 'three')} end={e2} />
        <Tw m={m} p={[2, 4.5]} dx={-60} dy={16} anchor="end" start={wd(scene, 4, 'three') + 6} end={e2}>3</Tw>
        {/* L6: the second crossing */}
        <Dot m={m} p={[2.25, 6]} color={RED} r={14} start={dot2} />
        <Tw m={m} p={[2.25, 6]} dx={-24} dy={-16} anchor="end" start={dot2 + 4}>(2¼, 6)</Tw>
      </Svg>
      <Label x={960} y={130} start={wd(scene, 0, 'cross')} size={56} color={GRN}>Find the crossings</Label>
      <Label x={960} y={215} start={a1} size={56}>4 across, 1 up</Label>
      <EqSplit x={960} y={300} parts={[[T`3 \text{ of } 4`, wd(scene, 2, 'three')], [T`\to \dfrac{3}{4} \text{ of the way}`, wd(scene, 2, 'three', 1)]]} end={L(4)} />
      <Label x={960} y={425} start={dot1 + 4} size={64} color={RED}>(6, 3¾)</Label>
      <Label x={960} y={520} start={a2} size={56}>1 left, 4 up</Label>
      <EqSplit x={960} y={595} parts={[[T`3 \text{ of } 4`, wd(scene, 4, 'three')], [T`\to \dfrac{3}{4}`, wd(scene, 4, 'three', 1)]]} />
      <Label x={960} y={735} start={dot2 + 4} size={64} color={RED}>(2¼, 6)</Label>
    </>
  );
};

// ---------- solution 1: box minus triangles ----------
const BOX: P[] = [[2.25, 3], [6, 3], [6, 6], [2.25, 6]];
const T_BOT: P[] = [[3, 3], [6, 3], [6, 3.75]];
const T_LEFT: P[] = [[2.25, 3], [3, 3], [2.25, 6]];
const AreaS: SceneComponent = ({ scene }) => {
  const m = MAIN;
  const L = (i: number) => at(scene, i);
  const tri = wd(scene, 2, 'corner');
  const done = L(5);
  const end = lineEnd(scene, 5);
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} big={BIG} tilt={TILT} shade={SHADE} okAt={done} pulses={[done]} />
        <Dot m={m} p={[6, 3.75]} color={RED} r={11} start={0} />
        <Dot m={m} p={[2.25, 6]} color={RED} r={11} start={0} />
        {/* L1: the box */}
        <Ln m={m} a={[2.25, 3]} b={[6, 3]} color="#8d9ab3" sw={6} dash="14 10" start={wd(scene, 0, 'box')} dur={10} />
        <Ln m={m} a={[6, 3]} b={[6, 6]} color="#8d9ab3" sw={6} dash="14 10" start={wd(scene, 0, 'box') + 10} dur={10} />
        <Ln m={m} a={[6, 6]} b={[2.25, 6]} color="#8d9ab3" sw={6} dash="14 10" start={wd(scene, 0, 'box') + 20} dur={10} />
        <Ln m={m} a={[2.25, 6]} b={[2.25, 3]} color="#8d9ab3" sw={6} dash="14 10" start={wd(scene, 0, 'box') + 30} dur={10} />
        <Tw m={m} p={[4.125, 3]} dy={56} anchor="middle" start={wd(scene, 0, 'three')} end={L(2)}>3¾</Tw>
        <Tw m={m} p={[6, 4.5]} dx={28} dy={16} start={wd(scene, 0, 'three', 2)} end={L(2)}>3</Tw>
        {/* L3: the two corner triangles */}
        <Poly m={m} pts={T_BOT} fill={RED} fo={0.4} start={tri} end={L(4)} />
        <Poly m={m} pts={T_LEFT} fill={RED} fo={0.4} start={tri + 8} end={L(4)} />
        <Tw m={m} p={[4.5, 3]} dy={56} anchor="middle" start={wd(scene, 2, 'three')} end={L(4)}>3</Tw>
        <Tw m={m} p={[6, 3.375]} dx={26} dy={16} size={64} start={wd(scene, 2, 'quarters')} end={L(4)}>¾</Tw>
        <Tw m={m} p={[2.625, 3]} dy={56} size={64} anchor="middle" start={wd(scene, 2, 'quarters')} end={L(4)}>¾</Tw>
        <Tw m={m} p={[2.25, 4.5]} dx={-24} dy={16} anchor="end" start={wd(scene, 2, 'three')} end={L(4)}>3</Tw>
      </Svg>
      <EqSplit x={960} y={110} parts={[[T`3\dfrac{3}{4} \times 3 =`, wd(scene, 1, 'three')], [T`11\dfrac{1}{4}`, wd(scene, 1, 'eleven')]]} />
      <EqSplit x={960} y={260} parts={[[T`\dfrac{1}{2} \times 3 \times \dfrac{3}{4} =`, wd(scene, 3, 'half')], [T`1\dfrac{1}{8}`, wd(scene, 3, 'one')]]} />
      <EqSplit x={960} y={410} parts={[[T`1\dfrac{1}{8} + 1\dfrac{1}{8} =`, wd(scene, 3, 'together')], [T`2\dfrac{1}{4}`, wd(scene, 3, 'two')]]} />
      <Eq x={960} y={565} start={wd(scene, 4, 'eleven')} end={done} tex={T`11\dfrac{1}{4} - 2\dfrac{1}{4} = ?`} size={64} />
      <EqSplit x={960} y={565} parts={[[T`11\dfrac{1}{4} - 2\dfrac{1}{4} =`, done], [T`9`, done + 2]]} size={72} lastColor={OK} />
      <ChoiceRow x={960} y={775} okAt={done} start={wd(scene, 0, 'now')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: swap a triangle ----------
const QUARTER: P[] = [[3, 3], [6, 3], [6, 6], [3, 6]];
const T_LOST: P[] = [[3, 3], [6, 3], [6, 3.75]];
const T_GAIN: P[] = [[3, 3], [3, 6], [2.25, 6]];
const rot = (p: P, a: number): P => {
  const x = p[0] - 3, y = p[1] - 3;
  const c = Math.cos(a), s = Math.sin(a); // clockwise by a (y up): (x, y) -> (x c + y s, -x s + y c)
  return [3 + x * c + y * s, 3 - x * s + y * c];
};
const Sol2: SceneComponent = ({ scene }) => {
  const m = MAIN;
  const f = useCurrentFrame();
  const cen = wd(scene, 0, 'center');
  const spin = wd(scene, 4, 'turn');
  const p = ease(f, spin, 52);
  const gainRot = T_GAIN.map((q) => rot(q, (Math.PI / 2) * p)) as P[];
  const u: P = [4 / Math.sqrt(17), 1 / Math.sqrt(17)];
  const v: P = [-1 / Math.sqrt(17), 4 / Math.sqrt(17)];
  const land = spin + 56;
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} big={BIG} tilt={TILT} shade={SHADE} />
        {/* L1: the center, 3 from each side */}
        <Ln m={m} a={[3, 3]} b={[0, 3]} color="#8d9ab3" sw={4} dash="10 8" start={wd(scene, 0, 'exact')} />
        <Ln m={m} a={[3, 3]} b={[3, 0]} color="#8d9ab3" sw={4} dash="10 8" start={wd(scene, 0, 'exact')} />
        <Ln m={m} a={[3, 3]} b={[6, 3]} color="#8d9ab3" sw={4} dash="10 8" start={wd(scene, 0, 'exact')} end={wd(scene, 1, 'line')} />
        <Ln m={m} a={[3, 3]} b={[3, 6]} color="#8d9ab3" sw={4} dash="10 8" start={wd(scene, 0, 'exact')} end={wd(scene, 1, 'straight')} />
        <Tw m={m} p={[1.5, 3]} dy={-18} anchor="middle" start={wd(scene, 0, 'exact') + 6}>3</Tw>
        <Tw m={m} p={[3, 1.5]} dx={26} dy={16} start={wd(scene, 0, 'exact') + 6}>3</Tw>
        <Tw m={m} p={[4.5, 3]} dy={58} anchor="middle" start={wd(scene, 0, 'exact') + 6}>3</Tw>
        <Tw m={m} p={[3, 4.5]} dx={26} dy={16} start={wd(scene, 0, 'exact') + 6}>3</Tw>
        {/* L2: the two helper lines */}
        <Ln m={m} a={[3, 3]} b={[6, 3]} color={INK} sw={7} start={wd(scene, 1, 'line')} dur={16} />
        <Ln m={m} a={[3, 3]} b={[3, 6]} color={INK} sw={7} start={wd(scene, 1, 'straight')} dur={16} />
        {/* L3: the quarter */}
        <Poly m={m} pts={QUARTER} fill={AMB} fo={0.22} start={wd(scene, 2, 'quarter')} />
        {/* L4: lose / gain */}
        <Poly m={m} pts={T_LOST} fill={RED} fo={0.5} start={wd(scene, 3, 'loses')} />
        <Poly m={m} pts={T_GAIN} fill={VIO} fo={0.5} start={wd(scene, 3, 'gains')} />
        <Tw m={m} p={[6, 3.4]} dx={22} dy={20} color={RED} start={wd(scene, 3, 'loses', 0, 6)} end={spin}>lose</Tw>
        <Tw m={m} p={[2.45, 5.2]} dx={-20} dy={16} anchor="end" color={VIO} start={wd(scene, 3, 'gains', 0, 6)} end={spin}>gain</Tw>
        {/* L5: the quarter turn of a copy */}
        {f >= spin && <Poly m={m} pts={gainRot} fill={VIO} fo={0.55} stroke={VIO} sw={4} start={spin} />}
        {/* L6: right angles */}
        <RA m={m} c={[3, 3]} u={[1, 0]} v={[0, 1]} len={0.45} color={INK} start={wd(scene, 5, 'works')} />
        <RA m={m} c={[3, 3]} u={u} v={v} len={0.6} color={VIO} start={wd(scene, 5, 'tilted')} />
        {/* L7: the far corner */}
        <Ring m={m} p={[6, 6]} color={AMB} r={34} start={wd(scene, 6, 'far')} />
        <Dot m={m} p={[3, 3]} color={INK} r={15} start={wd(scene, 0, 'corner')} />
        <Tw m={m} p={[3, 3]} dx={-18} dy={48} anchor="end" color={INK} start={cen}>center</Tw>
      </Svg>
      {/* inset: the big square in four quarters */}
      <svg style={{ position: 'absolute', left: 1000, top: 130 }} width={260} height={260}>
        {(() => {
          const s = 28;
          return <InsetQuarters f={f} start={wd(scene, 2, 'quarter')} s={s} />;
        })()}
      </svg>
      <EqSplit x={960} y={420} parts={[[T`3 \times 3 =`, wd(scene, 2, 'three')], [T`9`, wd(scene, 2, 'nine')]]} lastColor={GRN} size={64} />
      <EqSplit x={960} y={530} parts={[[T`\text{gain} = \text{loss}`, wd(scene, 5, 'gain')], [T`\to 9`, wd(scene, 5, 'nine')]]} lastColor={GRN} size={64} />
      <Chip x={960} y={640} start={wd(scene, 6, 'square')} color={VIO} soft size={48}>Square corner on the center</Chip>
      <Chip x={960} y={735} start={wd(scene, 6, 'covers')} color={AMB} soft size={48}>+ covers the far corner</Chip>
      <Chime start={land + 4} />
    </>
  );
};
const InsetQuarters: React.FC<{ f: number; start: number; s: number }> = ({ f, start, s }) => {
  void s;
  const o = ease(f, start, 10);
  return (
    <g opacity={o}>
      <rect x={20} y={20} width={220} height={220} fill="#fff" stroke={INK} strokeWidth={4} />
      <rect x={130} y={20} width={110} height={110} fill={AMB} fillOpacity={0.35} />
      <line x1={130} y1={20} x2={130} y2={240} stroke={INK} strokeWidth={3} />
      <line x1={20} y1={130} x2={240} y2={130} stroke={INK} strokeWidth={3} />
    </g>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const m = MAIN;
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const outside: P[] = [[3, 3], [7, 4], [6, 8], [2, 7]];
  const sweep = wd(scene, 2, 'counted');
  const cnt = clampf(Math.floor((f - sweep) / 5) + 1, 0, 12);
  const cx = (i: number, j: number): P[] => [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
  const hdr = (txt: string, s: number, e: number) => (
    <Chip x={1000} y={170} start={s} end={e} color={RED} soft size={56}>{txt}</Chip>
  );
  const sliver = wd(scene, 3, 'slivers');
  return (
    <>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <clipPath id="outside-big" clipRule="evenodd">
            <path d={`M0,0 H1920 V1080 H0 Z M${m(0, 6).join(',')} L${m(6, 6).join(',')} L${m(6, 0).join(',')} L${m(0, 0).join(',')} Z`} clipRule="evenodd" />
          </clipPath>
        </defs>
      </svg>
      <Svg>
        <Fig m={m} gx={8} gy={8} big={BIG} tilt={TILT} shade={SHADE} tiltHL={wd(scene, 0, 'tilted')} />
        {/* E: the whole tilted square, then what hangs outside */}
        <Poly m={m} pts={outside} fill={RED} fo={0.45} start={wd(scene, 1, 'part')} end={L(2)} clip="url(#outside-big)" />
        {/* C: every grid square the shading touches */}
        {CELLS.map(([i, j], k) => <Poly key={k} m={m} pts={cx(i, j)} stroke={RED} sw={5} start={sweep + k * 5} end={L(4)} />)}
        <Poly m={m} pts={cx(2, 3)} fill={AMB} fo={0.3} stroke={AMB} sw={9} start={sliver} end={L(4)} />
        <Tw m={m} p={[2, 3.5]} dx={-18} dy={16} anchor="end" color={AMB} start={sliver + 6} end={L(4)}>sliver</Tw>
        {/* B: box minus only the bottom triangle */}
        <Poly m={m} pts={BOX} stroke="#8d9ab3" sw={6} dash="14 10" start={wd(scene, 4, 'cut')} end={L(6)} />
        <Poly m={m} pts={T_BOT} fill={RED} fo={0.5} start={wd(scene, 4, 'only')} end={L(6)} />
        <Poly m={m} pts={T_LEFT} fill={RED} fo={0.5} start={wd(scene, 5, 'but')} end={L(6)} />
        <Tw m={m} p={[2.25, 4.5]} dx={-20} dy={16} anchor="end" color={RED} start={wd(scene, 5, 'one', 3)} end={L(6)}>still there</Tw>
        {/* D: width 2..7 and height 3..6 */}
        <Ln m={m} a={[3, 3]} b={[7, 3]} color={INK} sw={6} start={wd(scene, 1, 'four')} end={L(2)} arrow />
        <Ln m={m} a={[7, 3]} b={[7, 4]} color={INK} sw={6} start={wd(scene, 1, 'four', 0, 8)} end={L(2)} arrow />
        <Tw m={m} p={[5, 3]} dy={52} anchor="middle" start={wd(scene, 1, 'four', 0, 6)} end={L(2)}>4</Tw>
        <Tw m={m} p={[7, 3.5]} dx={24} dy={16} start={wd(scene, 1, 'four', 0, 14)} end={L(2)}>1</Tw>
        <Ln m={m} a={[2, 7]} b={[2, 1.4]} color="#8d9ab3" sw={4} dash="8 8" start={wd(scene, 6, 'tilted')} />
        <Ln m={m} a={[7, 4]} b={[7, 1.4]} color="#8d9ab3" sw={4} dash="8 8" start={wd(scene, 6, 'tilted')} />
        <Br m={m} a={[2, 1.4]} b={[7, 1.4]} off={[0, 1]} color={INK} start={wd(scene, 6, 'width')} />
        <Tw m={m} p={[4.5, 1.4]} dy={58} anchor="middle" start={wd(scene, 6, 'five')}>5</Tw>
        <Ln m={m} a={[7, 3]} b={[7.7, 3]} color="#8d9ab3" sw={4} dash="8 8" start={wd(scene, 6, 'three')} />
        <Ln m={m} a={[6, 6]} b={[7.7, 6]} color="#8d9ab3" sw={4} dash="8 8" start={wd(scene, 6, 'three')} />
        <Br m={m} a={[7.7, 3]} b={[7.7, 6]} off={[1, 0]} color={INK} start={wd(scene, 6, 'three')} />
        <Tw m={m} p={[7.7, 4.5]} dx={26} dy={16} start={wd(scene, 6, 'three', 0, 6)}>3</Tw>
        <Poly m={m} pts={[[6, 3.75], [7, 4], [6, 8]]} fill={RED} fo={0.5} start={wd(scene, 7, 'pokes')} />
      </Svg>
      <Card x={960} y={140} w={900} h={680} />
      {hdr('E · 17', wd(scene, 0, 'e'), L(2))}
      {hdr('C · 12', wd(scene, 2, 'twelve'), L(4))}
      {hdr('B · 10', wd(scene, 4, 'ten'), L(6))}
      {hdr('D · 15', wd(scene, 6, 'fifteen'), INF)}
      <Strike x={1000} y={207} w={225} start={wd(scene, 1, 'outside')} end={L(2)} />
      <Strike x={1000} y={207} w={225} start={wd(scene, 3, 'much')} end={L(4)} />
      <Strike x={1000} y={207} w={225} start={wd(scene, 5, 'short')} end={L(6)} />
      <Strike x={1000} y={207} w={225} start={wd(scene, 7, 'wide')} />
      {/* E */}
      <EqSplit x={1000} y={320} end={L(2)} parts={[[T`4^2 + 1^2 =`, wd(scene, 1, 'four')], [T`17`, wd(scene, 1, 'seventeen')]]} size={64} />
      <Label x={1000} y={460} start={wd(scene, 1, 'hangs')} end={L(2)} color={RED}>hangs outside</Label>
      {/* C */}
      <Label x={1000} y={320} start={sweep} end={L(4)} size={60}>squares touched: {cnt}</Label>
      <Label x={1000} y={460} start={sliver} end={L(4)} color={AMB}>some are slivers</Label>
      {/* B */}
      <Label x={1000} y={320} start={wd(scene, 4, 'cut')} end={L(5)} size={56}>cut only one triangle</Label>
      <EqSplit x={1000} y={320} end={L(6)} parts={[[T`11\dfrac{1}{4} - 1\dfrac{1}{8} =`, wd(scene, 5, 'eleven')], [T`10\dfrac{1}{8}`, wd(scene, 5, 'ten')]]} size={60} />
      <Eq x={1000} y={450} start={wd(scene, 5, 'closest')} end={L(6)} tex={T`\approx 10`} size={64} color={RED} />
      <Label x={1000} y={580} start={wd(scene, 5, 'one', 3)} end={L(6)} color={RED}>one triangle short</Label>
      {/* D */}
      <EqSplit x={1000} y={320} parts={[[T`5 \times 3 =`, wd(scene, 6, 'five')], [T`15`, wd(scene, 6, 'tall', 0, -6)]]} size={64} />
      <Label x={1000} y={460} start={wd(scene, 7, 'past')} color={RED}>past the edge</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const m = VAR;
  const f = useCurrentFrame();
  void f;
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Svg>
        <Fig m={m} gx={9} gy={11} big={VBIG} tilt={VTILT} shade={VSHADE} bigAt={wd(scene, 0, 'square')} tiltAt={wd(scene, 1, 'tilted')} shadeAt={L(2)} pulses={[L(2) + 8]} />
        <Labels m={m} labs={LAB_VAR} at={{ o: wd(scene, 0, 'zero'), f: wd(scene, 0, 'eight', 2) }} />
        <Labels m={m} labs={LAB_VAR} at={{ c: wd(scene, 1, 'four'), r: wd(scene, 1, 'nine'), t: wd(scene, 1, 'seven'), l: wd(scene, 1, 'two') }} />
      </Svg>
      <Chip x={960} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={920} y={250} w={960} start={L(2)} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const m = VAR;
  const done = at(scene, 3);
  const end = lineEnd(scene, 3);
  const u: P = [5 / Math.sqrt(29), 2 / Math.sqrt(29)];
  const v: P = [-2 / Math.sqrt(29), 5 / Math.sqrt(29)];
  const VQ: P[] = [[4, 4], [8, 4], [8, 8], [4, 8]];
  return (
    <>
      <Svg>
        <Fig m={m} gx={9} gy={11} big={VBIG} tilt={VTILT} shade={VSHADE} okAt={done} pulses={[done]} />
        <Labels m={m} labs={LAB_VAR} at={{ o: 0, f: 0, r: 0, t: 0, l: 0 }} />
        <Poly m={m} pts={VQ} fill={AMB} fo={0.22} start={wd(scene, 1, 'quarter')} />
        <Ln m={m} a={[4, 4]} b={[8, 4]} color={INK} sw={7} start={wd(scene, 1, 'inside', 0, -20)} dur={16} />
        <Ln m={m} a={[4, 4]} b={[4, 8]} color={INK} sw={7} start={wd(scene, 1, 'inside', 0, -10)} dur={16} />
        <RA m={m} c={[4, 4]} u={u} v={v} len={0.8} color={VIO} start={wd(scene, 0, 'right')} />
        <Dot m={m} p={[4, 4]} color={INK} r={15} start={wd(scene, 0, 'corner')} />
        <Tw m={m} p={[4, 4]} dx={-18} dy={48} anchor="end" start={wd(scene, 0, 'center')}>(4, 4) center</Tw>
        <Ring m={m} p={[8, 8]} color={AMB} r={34} start={wd(scene, 1, 'eight')} />
      </Svg>
      <Eq x={960} y={300} start={wd(scene, 2, 'one')} end={done} tex={T`\dfrac{1}{4} \times 64 = ?`} size={88} />
      <EqSplit x={960} y={300} parts={[[T`\dfrac{1}{4} \times 64 =`, done], [T`16`, done + 2]]} size={88} lastColor={OK} />
      <Confetti x={1560} y={520} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const m = mp(130, 800, 60);
  const L = (i: number) => at(scene, i);
  const done = wd(scene, 2, 'nine');
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} big={BIG} tilt={TILT} shade={SHADE} okAt={done} pulses={[done]} />
        {/* L1: crossings, box, two triangles */}
        <Dot m={m} p={[6, 3.75]} color={RED} r={11} start={wd(scene, 0, 'cross')} end={L(2)} />
        <Dot m={m} p={[2.25, 6]} color={RED} r={11} start={wd(scene, 0, 'cross')} end={L(2)} />
        <Poly m={m} pts={BOX} stroke="#8d9ab3" sw={5} dash="12 8" start={wd(scene, 0, 'box')} end={L(1)} />
        <Poly m={m} pts={T_BOT} fill={RED} fo={0.45} start={wd(scene, 0, 'cut')} end={L(1)} />
        <Poly m={m} pts={T_LEFT} fill={RED} fo={0.45} start={wd(scene, 0, 'cut', 0, 8)} end={L(1)} />
        {/* L2: the quarter swap */}
        <Poly m={m} pts={QUARTER} fill={AMB} fo={0.25} start={wd(scene, 1, 'center')} end={L(2)} />
        <Poly m={m} pts={T_LOST} fill={RED} fo={0.5} start={wd(scene, 1, 'covers')} end={L(2)} />
        <Poly m={m} pts={T_GAIN} fill={VIO} fo={0.5} start={wd(scene, 1, 'covers')} end={L(2)} />
        <Dot m={m} p={[3, 3]} color={INK} r={12} start={wd(scene, 1, 'square')} end={L(2)} />
      </Svg>
      <Label x={960} y={190} start={wd(scene, 0, 'find')} end={L(1)} size={60} color={GRN}>1. find the crossings</Label>
      <EqSplit x={960} y={320} end={L(1)} parts={[[T`\text{box} \;-\;`, wd(scene, 0, 'box')], [T`\text{triangles}`, wd(scene, 0, 'cut')]]} size={72} />
      <EqSplit x={960} y={260} end={L(2)} parts={[[T`\text{corner on center}`, wd(scene, 1, 'center')], [T`\to \dfrac{1}{4}`, wd(scene, 1, 'quarter', 0, -6)]]} size={64} />
      {/* only lines 2 and 3 use the right panel for rows */}
      <Badge x={1500} y={430} value="9 ✓" start={done} />
      <Confetti x={1500} y={430} start={done} seed={11} />
      <SignOff start={at(scene, 3, 0.1)} text="Pin a corner to the center. Happy tilting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-cross': CrossS,
  'sol1-area': AreaS,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the figure, no numbers, no answer.
export const Thumb: React.FC = () => {
  const m = mp(24, 640, 78);
  const pts = (a: P[]) => a.map((p) => m(p[0], p[1]).join(',')).join(' ');
  const lines: React.ReactNode[] = [];
  for (let i = 0; i <= 8; i++) lines.push(<line key={`v${i}`} x1={m(i, 0)[0]} y1={m(0, 0)[1]} x2={m(i, 0)[0]} y2={m(0, 8)[1]} />);
  for (let j = 0; j <= 8; j++) lines.push(<line key={`h${j}`} x1={m(0, 0)[0]} y1={m(0, j)[1]} x2={m(8, 0)[0]} y2={m(0, j)[1]} />);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Much', <span key="u" style={{ color: GRN }}>Shaded?</span>]}>
      <svg width={660} height={660}>
        <rect x={m(0, 8)[0]} y={m(0, 8)[1]} width={78 * 8} height={78 * 8} fill="#fff" />
        <g stroke="#d5dae6" strokeWidth={2}>{lines}</g>
        <polygon points={pts(TILT)} fill={VIO} fillOpacity={0.12} />
        <polygon points={pts(BIG)} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <polygon points={pts(SHADE)} fill={GRN} fillOpacity={0.6} />
        <polygon points={pts(TILT)} fill="none" stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
