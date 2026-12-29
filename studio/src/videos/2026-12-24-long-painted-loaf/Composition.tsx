import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-long-painted-loaf';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a623';
const RED = C.red;
const PAINT = '#3b82f6';
const WOOD = '#f3ead8';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase, `nth` = which occurrence. */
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
/** Frames of consecutive spoken words, each searched behind the previous hit; `after` = a scene frame to start behind. */
const sw = (s: Scene, i: number, words: string, after = -1) => {
  const ws = WS(s, i);
  const from = s.lines[i].from;
  let cur = 0;
  while (cur < ws.length && from + ws[cur][1] <= after) cur++;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEndFull = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const bump = (f: number, s: number, d = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- building blocks ----------
type Part = [string, number];
/** Tex parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

/** Plain-text parts, each appearing at its own frame (parts carry their own spacing). */
const Txt: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; color?: string; weight?: number; center?: boolean; end?: number }> = ({
  x, y, parts, size = 56, color = C.ink, weight = 800, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'pre', fontSize: size, fontWeight: weight, lineHeight: 1.2, color, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (f >= s ? <span key={i} style={{ color: c ?? color, opacity: ease(f, s, 8) }}>{t}</span> : null))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Pill; children may hold <Seg> parts that appear at their own frame (the pill grows). */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'pre', display: 'flex', alignItems: 'center',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Seg: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return f >= a ? <span style={{ opacity: ease(f, a, 6) }}>{children}</span> : null;
};

/** A card (white) with growing text parts. */
const Card: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '10px 30px', fontSize: 52, fontWeight: 800, lineHeight: 1.25, border: border ? `4px solid ${border}` : '4px solid transparent', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 16}px)` }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const PopAt: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: `${x}px ${y}px`, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- isometric cuboid of unit cubes ----------
type Dims = [number, number, number];
type Cell = [string, number] | null;
type Face = 'l' | 'r' | 't';
type FillFn = (x: number, y: number, z: number, face: Face) => Cell;

const projF = (fr: Dims, s: number, cx: number, cy: number) => {
  const c = s * 0.866;
  const d = s * 0.5;
  const [A, B, H] = fr;
  const ox = cx - ((A - B) * c) / 2;
  const oy = cy - ((A + B) * d - H * s) / 2;
  return (i: number, j: number, k: number): [number, number] => [ox + (i - j) * c, oy + (i + j) * d - k * s];
};
const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
const hproj = (d: Dims, s: number) => (d[0] + d[1]) * s * 0.5 + d[2] * s;
const pcount = (x: number, y: number, z: number, d: Dims) => Number(x === 0) + Number(x === d[0] - 1) + Number(y === 0) + Number(y === d[1] - 1) + Number(z === 0) + Number(z === d[2] - 1);
const SHADE = { l: 0.17, r: 0.08, t: 0 };
const paintFill: FillFn = () => [PAINT, 1];
const solid = (col: string): FillFn => () => [col, 1];

const Cuboid: React.FC<{ dims: Dims; s: number; cx: number; cy: number; fr?: Dims; org?: Dims; fill?: FillFn; grid?: boolean; solidCol?: string; opacity?: number; dx?: number; dy?: number }> = ({
  dims, s, cx, cy, fr, org = [0, 0, 0], fill = paintFill, grid = true, solidCol = GRN, opacity = 1, dx = 0, dy = 0,
}) => {
  if (opacity <= 0.001) return null;
  const [a, b, c] = dims;
  const [ox, oy, oz] = org;
  const P = projF(fr ?? dims, s, cx, cy);
  const sw = Math.max(1.5, s / 28);
  const out: React.ReactNode[] = [];
  const cell = (key: string, q: [number, number][], col: string, op: number, sh: number) => {
    out.push(<polygon key={key} points={pts(q)} fill={col} fillOpacity={op * opacity} stroke="#fff" strokeOpacity={0.75 * op * opacity} strokeWidth={sw} strokeLinejoin="round" />);
    if (sh > 0) out.push(<polygon key={key + 's'} points={pts(q)} fill="#101830" fillOpacity={sh * op * opacity} />);
  };
  if (!grid) {
    const faces: [string, [number, number][], number][] = [
      ['l', [P(ox, oy + b, oz), P(ox + a, oy + b, oz), P(ox + a, oy + b, oz + c), P(ox, oy + b, oz + c)], SHADE.l],
      ['r', [P(ox + a, oy, oz), P(ox + a, oy + b, oz), P(ox + a, oy + b, oz + c), P(ox + a, oy, oz + c)], SHADE.r],
      ['t', [P(ox, oy, oz + c), P(ox + a, oy, oz + c), P(ox + a, oy + b, oz + c), P(ox, oy + b, oz + c)], SHADE.t],
    ];
    faces.forEach(([k, q, sh]) => cell(k, q, solidCol, 1, sh));
  } else {
    for (let u = 0; u < a; u++) for (let v = 0; v < c; v++) {
      const fc = fill(u, b - 1, v, 'l');
      if (fc) cell(`l${u}-${v}`, [P(ox + u, oy + b, oz + v), P(ox + u + 1, oy + b, oz + v), P(ox + u + 1, oy + b, oz + v + 1), P(ox + u, oy + b, oz + v + 1)], fc[0], fc[1], SHADE.l);
    }
    for (let u = 0; u < b; u++) for (let v = 0; v < c; v++) {
      const fc = fill(a - 1, u, v, 'r');
      if (fc) cell(`r${u}-${v}`, [P(ox + a, oy + u, oz + v), P(ox + a, oy + u + 1, oz + v), P(ox + a, oy + u + 1, oz + v + 1), P(ox + a, oy + u, oz + v + 1)], fc[0], fc[1], SHADE.r);
    }
    for (let u = 0; u < a; u++) for (let v = 0; v < b; v++) {
      const fc = fill(u, v, c - 1, 't');
      if (fc) cell(`t${u}-${v}`, [P(ox + u, oy + v, oz + c), P(ox + u + 1, oy + v, oz + c), P(ox + u + 1, oy + v + 1, oz + c), P(ox + u, oy + v + 1, oz + c)], fc[0], fc[1], SHADE.t);
    }
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={1920} height={1080}>
      <g transform={`translate(${dx} ${dy})`}>{out}</g>
    </svg>
  );
};
/** A small pill at a pixel position. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = VIO, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '0 22px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{children}</div>
  );
};
const Mk: React.FC<{ on: number; col?: string; children: React.ReactNode }> = ({ on, col = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${col},${col})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>{children}</span>;
};

// ---------- building blocks of this video ----------
const LONG: Dims = [10, 2, 2]; // off-scale long box (length 5 x its width), only for the pictures before the pause
const SQ: Dims = [1, 2, 2]; // one 2 x 2 slice
const CH = ['36', '40', '44', '48', '52'];
const GAP = 5; // slices left out of the loaf's break

const blueBox = (s: number, cx: number, cy: number, dims: Dims = LONG, opacity = 1) => <Cuboid dims={dims} s={s} cx={cx} cy={cy} grid={false} solidCol={PAINT} opacity={opacity} />;

/** Tags "2" (width), "2" (height) and the length label around a plain long box. */
const EdgeTags: React.FC<{ dims: Dims; s: number; cx: number; cy: number; starts: [number, number, number]; len?: string; end?: number }> = ({ dims, s, cx, cy, starts, len = 'n', end = INF }) => {
  const P = projF(dims, s, cx, cy);
  const [a, b, c] = dims;
  const wP = P(a, b / 2, 0), hP = P(0, b, c / 2), lP = P(a / 2, b, 0);
  return (
    <>
      <Tag x={wP[0] + 60} y={wP[1] + 28} start={starts[0]} end={end}>2</Tag>
      <Tag x={hP[0] - 55} y={hP[1]} start={starts[1]} end={end}>2</Tag>
      <Tag x={lP[0] - 36} y={lP[1] + 52} start={starts[2]} end={end}>{len}</Tag>
    </>
  );
};

/** Double arrow along the long bottom edge, offset below it. */
const LenArrow: React.FC<{ dims: Dims; s: number; cx: number; cy: number; start: number }> = ({ dims, s, cx, cy, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const P = projF(dims, s, cx, cy);
  const p = P(0, dims[1], 0), q = P(dims[0], dims[1], 0);
  const o = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={1920} height={1080} opacity={o}>
      <line x1={p[0] - 22} y1={p[1] + 38} x2={q[0] - 22} y2={q[1] + 38} stroke={VIO} strokeWidth={6} strokeLinecap="round" />
      <circle cx={p[0] - 22} cy={p[1] + 38} r={9} fill={VIO} />
      <circle cx={q[0] - 22} cy={q[1] + 38} r={9} fill={VIO} />
    </svg>
  );
};

/** One slice (2 x 2 x 1), drawn with its grid. */
const SliceAt: React.FC<{ x: number; y: number; s: number; fill: FillFn; opacity?: number }> = ({ x, y, s, fill, opacity = 1 }) => <Cuboid dims={SQ} s={s} cx={x} cy={y} fill={fill} opacity={opacity} />;

/** A loaf: two stubs of 3 slices with a break between them, so the slices cannot be counted. */
const LOAF_N = 3;
const Loaf: React.FC<{ cx: number; cy: number; s: number; fillL: FillFn; fillR: FillFn }> = ({ cx, cy, s, fillL, fillR }) => {
  const dx = ((LOAF_N + GAP) * 0.866 * s) / 2;
  const dy = ((LOAF_N + GAP) * 0.5 * s) / 2;
  const d: Dims = [LOAF_N, 2, 2];
  return (
    <>
      <Cuboid dims={d} s={s} cx={cx - dx} cy={cy - dy} fill={fillL} />
      <Cuboid dims={d} s={s} cx={cx + dx} cy={cy + dy} fill={fillR} />
      {[-1, 0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: cx + i * 0.65 * s - 8, top: cy + i * 0.375 * s - 8, width: 16, height: 16, borderRadius: '50%', background: C.ink }} />
      ))}
    </>
  );
};
/** Loaf colours: bare wood on the break's cut face, middle slices green from frame g, the two end slices violet from frame v. */
const loafFill = (left: boolean, f: number, g: number, v: number): FillFn => (x, _y, _z, face) => {
  if (left && x === LOAF_N - 1 && face === 'r') return [WOOD, 1];
  if (x === (left ? 0 : LOAF_N - 1)) return [f >= v ? VIO : PAINT, 1];
  return [f >= g ? GRN : PAINT, 1];
};
/** Amber dots where the four long edges of the box meet a slice. */
const EdgeDots: React.FC<{ at: [number, number][]; start: number }> = ({ at: ps, start }) => {
  const f = useCurrentFrame();
  return <>{ps.map(([x, y], i) => <div key={i} style={{ position: 'absolute', left: x - 15, top: y - 15, width: 30, height: 30, boxSizing: 'border-box', borderRadius: '50%', background: AMB, border: '4px solid #fff', opacity: ease(f, start + i * 5, 8) }} />)}</>;
};

/** Chip row for A-E, with optional green choice, strike marks and pulses. */
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i], 26);
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; m?: Record<string, number> }> = ({ x, y, w, m = {} }) => {
  const f = useCurrentFrame();
  const o = (k: string) => m[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A 2 × 2 × <i>n</i> box is <Mk on={o('painted')}>painted on all six faces</Mk> and then <Mk on={o('cut')}>cut into unit cubes</Mk>. <Mk on={o('two')} col="rgba(59,130,246,0.22)">Exactly 40 of the unit cubes have exactly two painted faces</Mk>. How many unit cubes are there in all?
    </div>
  );
};

/** A cube with the given visible faces painted (the rest bare wood). */
const cubeFill = (top: boolean, left: boolean, right: boolean): FillFn => (x, y, z, face) => [face === 't' ? (top ? PAINT : WOOD) : face === 'l' ? (left ? PAINT : WOOD) : right ? PAINT : WOOD, 1];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = wf(scene, 0, 'cut');
  const how = wf(scene, 0, 'how');
  const [BX, BY, S] = [960, 400, 64];
  const P = projF(LONG, S, BX, BY);
  const flash = (t: number) => bump(f, t, 26);
  return (
    <>
      {blueBox(S, BX, BY)}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={1920} height={1080}>
        {[3, 5, 7].map((i, k) => {
          const t = cut + k * 6;
          const a = P(i, 2, 2), b = P(i, 2, 0), c2 = P(i, 0, 2);
          return (
            <g key={i} opacity={flash(t)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
              <line x1={a[0]} y1={a[1]} x2={c2[0]} y2={c2[1]} />
            </g>
          );
        })}
      </svg>
      <LenArrow dims={LONG} s={S} cx={BX} cy={BY} start={how} />
      <Tag x={P(5, 2, 0)[0] - 30} y={P(5, 2, 0)[1] + 120} start={how} size={64}>?</Tag>
      <Label x={BX} y={700} start={how + 10} size={48} color={C.muted}>not to scale</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [BX, BY, S] = [370, 300, 38];
  const tw = sw(scene, 1, 'two two n');
  const pulses = sw(scene, 4, 'thirty-six forty forty-four forty-eight fifty-two');
  const forty = wf(scene, 2, 'forty');
  const all = wf(scene, 3, 'in');
  return (
    <>
      {blueBox(S, BX, BY, LONG, 0.3 + 0.7 * ease(f, 0, 14))}
      <EdgeTags dims={LONG} s={S} cx={BX} cy={BY} starts={[tw[0], tw[1], tw[2]]} />
      <QCard x={660} y={110} w={1200} m={{ painted: wf(scene, 1, 'painted'), cut: wf(scene, 2, 'cut'), two: wf(scene, 2, 'exactly') }} />
      <ChoiceRow x={660} y={450} pulses={pulses} />
      <Label x={BX} y={490} start={tw[2]} size={48} color={C.muted}>not to scale</Label>
      <Win from={forty - 6}>
        <Cuboid dims={[1, 1, 1]} s={110} cx={220} cy={690} fill={cubeFill(true, true, false)} />
      </Win>
      <Chip x={380} y={620} start={forty} color={PAINT} size={52}>40 cubes like this</Chip>
      <Chip x={380} y={725} start={all} color={C.muted} soft size={52}>all cubes = ?</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [BX, BY, S] = [1590, 300, 36];
  const tw = sw(scene, 0, 'two two n');
  return (
    <>
      <QCard x={60} y={120} w={1240} m={{ painted: INF, cut: INF, two: INF }} />
      <ChoiceRow x={60} y={450} />
      {blueBox(S, BX, BY)}
      <EdgeTags dims={LONG} s={S} cx={BX} cy={BY} starts={[tw[0], tw[1], tw[2]]} />
      <Label x={BX} y={470} start={tw[0]} size={48} color={C.muted}>not to scale</Label>
      <Chip x={60} y={580} start={wf(scene, 1, 'count')} color={PAINT} size={48}>40 with exactly two painted faces</Chip>
      <Chip x={60} y={680} start={wf(scene, 1, 'all')} color={C.muted} soft size={48}>all cubes, whatever their paint: ?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1240} m={{ painted: INF, cut: INF, two: INF }} />
    <ChoiceRow x={60} y={450} />
    {blueBox(23, 1620, 220)}
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: slice it like bread ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const [LX, LY, LS] = [420, 470, 50];
  const [PX, PY, PS] = [1400, 340, 100];
  const each = wf(scene, 0, 'each');
  const w1 = sw(scene, 0, 'two two four');
  const long = wf(scene, 1, 'long');
  const two = wf(scene, 2, 'two');
  const four = wf(scene, 2, 'four');
  const all4 = wf(scene, 3, 'all');
  const endT = wf(scene, 4, 'end');
  const three = wf(scene, 4, 'three');
  const forty0 = wf(scene, 5, 'forty');
  const divd = wf(scene, 5, 'divided');
  const ten = wf(scene, 5, 'ten');
  const put = wf(scene, 6, 'put');
  const two7 = wf(scene, 6, 'two');
  const tw12 = wf(scene, 6, 'twelve');
  const t8 = sw(scene, 7, 'twelve four make');
  const t9 = wf(scene, 8, 'forty-eight');
  const ch = wf(scene, 8, 'choice');
  const end = lineEndFull(scene, 8);
  const k = ease(f, each, 26);
  const edge = (x: number, y: number, z: number) => y === 1 && z === 1 && f >= long && f < L(2);
  const slice = (mid: boolean, endc: boolean, glow: boolean): FillFn => (x, y, z, face) => {
    if (endc && face === 'r') return [VIO, 1];
    if (mid && f >= all4) return [GRN, 1];
    if (!endc && face === 'r') return [WOOD, 1];
    if (glow && y === 1 && z === 1) return [AMB, 1];
    return [PAINT, 1];
  };
  const fillL: FillFn = (x, y, z, face) => {
    if (x === 1 && f >= all4) return [GRN, 1];
    if (edge(x, y, z) && !(x === LOAF_N - 1 && face === 'r')) return [AMB, 1];
    return loafFill(true, f, forty0, put)(x, y, z, face);
  };
  const fillR: FillFn = (x, y, z, face) => {
    if (x === LOAF_N - 1 && f >= endT && f < L(5) && face === 'r') return [VIO, 1];
    if (edge(x, y, z)) return [AMB, 1];
    return loafFill(false, f, forty0, put)(x, y, z, face);
  };
  const rowX = (i: number) => 1010 + i * 64;
  const rowY = 345;
  return (
    <>
      <Win from={0} to={L(8)}>
        <Loaf cx={LX} cy={LY} s={LS} fillL={fillL} fillR={fillR} />
      </Win>
      <Win from={L(8) - 4}>
        <Cuboid dims={[12, 2, 2]} s={44} cx={400} cy={470} fill={(x) => [x === 0 || x === 11 ? VIO : GRN, 1]} />
      </Win>
      {/* L1, L2, L4, L5: one slice on the right */}
      <Win from={each} to={L(2)}>
        <SliceAt x={LX + k * (PX - LX)} y={LY + k * (PY - LY) - 160 * Math.sin(Math.PI * k)} s={LS + k * (PS - LS)} fill={slice(false, false, f >= long)} />
        <EqSplit x={1220} y={560} size={72} parts={[[T`2`, w1[0]], [T`{}\times 2`, w1[1]], [T`{}= 4`, w1[2]]]} />
      </Win>
      <Win from={long} to={L(2)}>
        <EdgeDots at={[[0, 2], [2, 2], [2, 0], [0, 0]].map(([y, z]) => projF(SQ, PS, PX, PY)(1, y, z))} start={long} />
        <Chip x={1010} y={690} start={long} color={AMB} size={52}>on a long edge</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Cuboid dims={[1, 1, 1]} s={150} cx={PX} cy={PY + 20} fill={cubeFill(true, true, false)} />
        <Chip x={1010} y={600} start={two} color={PAINT} size={52}>2 painted faces</Chip>
        <Chip x={1010} y={705} start={four} color={C.muted} soft size={52}>4 bare, touching other cubes</Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <SliceAt x={PX} y={PY} s={PS} fill={slice(true, false, false)} />
        <Chip x={1220} y={600} start={all4} color={GRN} size={72}>+4</Chip>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <SliceAt x={PX} y={PY} s={PS} fill={slice(false, true, false)} />
        <Chip x={1010} y={600} start={three} color={VIO} size={52}>end cubes: 3 painted faces</Chip>
      </Win>
      <Win from={L(5)}>
        <EqSplit x={960} y={150} size={72} parts={[[T`40`, forty0], [T`{}\div 4`, divd], [T`{}= 10`, ten]]} />
        {Array.from({ length: 10 }, (_, i) => (
          <PopAt key={i} x={rowX(i + 1)} y={rowY} start={ten + i * 2}>
            <Cuboid dims={SQ} s={22} cx={rowX(i + 1)} cy={rowY} fill={solid(GRN)} />
          </PopAt>
        ))}
        {[0, 11].map((i) => (
          <PopAt key={i} x={rowX(i)} y={rowY} start={put + (i ? 8 : 0)}>
            <Cuboid dims={SQ} s={22} cx={rowX(i)} cy={rowY} fill={solid(VIO)} />
          </PopAt>
        ))}
        <EqSplit x={960} y={440} size={72} parts={[[T`10`, put], [T`{}+ 2`, two7], [T`{}= 12`, tw12]]} />
        <EqSplit x={960} y={580} size={72} parts={[[T`12`, t8[0]], [T`{}\times 4`, t8[1]], [f >= t9 ? T`\textcolor{#21c45d}{{}= 48}` : T`{}= {?}`, t8[2]]]} />
        <ChoiceRow x={940} y={730} start={ch - 10} greenAt={ch} />
        <Confetti x={1400} y={640} start={end} seed={11} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort every cube ----------
const BIN = { g: 960, v: 1440, y: 150, w: 420, h: 350 };
const Sq: React.FC<{ from: [number, number]; to: [number, number]; start: number; color: string }> = ({ from, to, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = ease(f, start, 22);
  return <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * k, top: from[1] + (to[1] - from[1]) * k, width: 40, height: 40, borderRadius: 8, background: color, border: '3px solid #fff', boxSizing: 'border-box', opacity: ease(f, start, 6) }} />;
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const sort = wf(scene, 0, 'sort');
  const corners = wf(scene, 2, 'corners');
  const eight = wf(scene, 2, 'eight');
  const those = wf(scene, 3, 'those');
  const forty = wf(scene, 3, 'forty');
  const e5 = sw(scene, 4, 'forty plus eight forty-eight');
  const tip = wf(scene, 5, 'when');
  const end = lineEnd(scene, 4);
  const fill: FillFn = (x, y, z, face) => {
    const endCube = x === 0 || x === 11;
    if (endCube && f >= corners) return [VIO, 1];
    if (!endCube && f >= those) return [GRN, 1];
    return paintFill(x, y, z, face);
  };
  const hi = wf(scene, 1, 'wide');
  const every = wf(scene, 1, 'every');
  return (
    <>
      <Cuboid dims={[12, 2, 2]} s={44} cx={400} cy={380} fill={fill} />
      <Win from={sort}>
        {[[BIN.g, '2 faces', GRN, INF, those, forty, '40'], [BIN.v, '3 faces', VIO, INF, corners, eight, '8']].map(([x, lab, col, , t0, tn, n], i) => (
          <Fragment key={i}>
            <div style={{ position: 'absolute', left: x as number, top: BIN.y, width: BIN.w, height: BIN.h, boxSizing: 'border-box', border: `6px solid ${col}`, borderRadius: 28, background: C.card }} />
            <Txt x={(x as number) + 24} y={BIN.y + 10} size={52} color={col as string} parts={[[lab as string, sort], [`: ${n}`, tn as number]]} />
            <span style={{ display: 'none' }}>{t0 as number}</span>
          </Fragment>
        ))}
      </Win>
      {Array.from({ length: 8 }, (_, i) => (
        <Sq key={`v${i}`} from={[640, 330 + (i % 4) * 8]} to={[BIN.v + 36 + (i % 4) * 96, BIN.y + 100 + Math.floor(i / 4) * 96]} start={corners + i * 3} color={VIO} />
      ))}
      {Array.from({ length: 40 }, (_, i) => (
        <Sq key={`g${i}`} from={[420 + (i % 8) * 20, 320]} to={[BIN.g + 28 + (i % 8) * 48, BIN.y + 90 + Math.floor(i / 8) * 48]} start={those + Math.floor(i * 1.2)} color={GRN} />
      ))}
      <Win from={L(1)} to={L(2) + 12}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 120 + (i % 2) * 100, top: 640 + Math.floor(i / 2) * 100, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 12, background: PAINT, opacity: ease(f, hi, 10) }} />
        ))}
        <EdgeDots at={[[120, 640], [312, 640], [312, 832], [120, 832]]} start={every} />
        <Chip x={360} y={700} start={every} color={AMB} size={52}>every cube on a long edge</Chip>
      </Win>
      <EqSplit x={100} y={650} size={72} parts={[[T`40`, e5[0]], [T`{}+ 8`, e5[2]], [f >= e5[3] ? T`\textcolor{#21c45d}{{}= 48}` : T`{}= {?}`, e5[3]]]} />
      <Card x={960} y={580} start={tip} border={VIO} w={900}>
        <div style={{ fontSize: 48 }}>Pick this when the cubes fall into just a couple of groups</div>
      </Card>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TX = (i: number) => 120 + i * 350;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const flag = [L(2), L(0), L(1), INF, L(4)]; // A, B, C, D, E
  const strike = [wf(scene, 3, 'smaller'), wf(scene, 0, 'corner'), wf(scene, 1, 'two'), INF, wf(scene, 5, 'not')];
  const row = (n: number, ends: number, ghost: [number, number][] = [], gAt = 0) => (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Cuboid key={i} dims={SQ} s={30} cx={160 + (i + (ends ? 1 : 0)) * 84} cy={430} fill={solid(GRN)} opacity={ghost.some(([g]) => g === i) ? 1 - 0.8 * ease(f, gAt, 10) : 1} />
      ))}
      {Array.from({ length: ends }, (_, i) => (
        <Cuboid key={`e${i}`} dims={SQ} s={30} cx={160 + i * (n + 1) * 84} cy={430} fill={solid(VIO)} opacity={ghost.some(([g]) => g === 100 + i) ? 0.25 : 1} />
      ))}
    </>
  );
  const t = (i: number, w: string, nth = 0) => wf(scene, i, w, 0, 0, nth);
  const a3 = sw(scene, 2, 'took four away');
  const e5a = sw(scene, 4, 'fifty-two makes thirteen');
  const e5b = sw(scene, 4, 'two eleven', t(4, 'without'));
  const e6 = sw(scene, 5, 'eleven four forty-four');
  return (
    <>
      {CH.map((c, i) => {
        const fl = f >= flag[i];
        const st = f >= strike[i];
        const sh = st && i !== 3 ? Math.sin((f - strike[i]) * 1.4) * 8 * (1 - ease(f, strike[i], 24)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: TX(i) + sh, top: 140, width: 300, textAlign: 'center', whiteSpace: 'nowrap', background: st ? RED : C.card, color: st ? '#fff' : C.ink, border: `5px solid ${fl || st ? RED : 'transparent'}`, borderRadius: 22, padding: '6px 0', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', ...fadeUp(f, 0, 10) }}>
            <span style={{ color: st ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span style={{ textDecoration: st ? 'line-through' : 'none', textDecorationThickness: 5 }}>{c}</span>
          </div>
        );
      })}
      <Win from={L(0)} to={L(1)}>
        {row(10, 2, [[100, 0], [101, 0]])}
        <Chip x={140} y={540} start={t(0, 'only')} color={RED} soft size={48}>only the green cubes</Chip>
        <Txt x={140} y={640} size={56} color={VIO} parts={[['+ 8 corner cubes', t(0, 'eight')]]} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        {row(10, 2, [[101, 0]])}
        <Chip x={140} y={540} start={t(1, 'only')} color={RED} soft size={48}>only one end</Chip>
        <EqSplit x={140} y={630} size={72} parts={[[T`40`, t(1, 'put')], [T`{}+ 4`, t(1, 'one')], [T`{}= 44`, t(1, 'end')]]} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        {row(10, 0, [[9, 0]], a3[0])}
        <EqSplit x={140} y={560} size={72} parts={[[T`40`, a3[0]], [T`{}- 4`, a3[1]], [T`{}= 36`, a3[2]]]} />
        <Chip x={140} y={690} start={t(3, 'smaller')} color={RED} soft size={52}>smaller than 40?</Chip>
      </Win>
      <Win from={L(4)}>
        {row(11, 2)}
        <EqSplit x={140} y={540} size={64} parts={[[T`52`, e5a[0]], [T`{}\div 4`, e5a[1]], [T`{}= 13`, e5a[2]]]} />
        <EqSplit x={140} y={630} size={64} parts={[[T`13`, t(4, 'without')], [T`{}- 2`, e5b[0]], [T`{}= 11`, e5b[1]]]} />
        <EqSplit x={140} y={720} size={64} parts={[[T`11`, e6[0]], [T`{}\times 4`, e6[1]], [T`{}= 44`, e6[2]]]} />
        <Chip x={700} y={725} start={t(5, 'not')} color={RED} soft size={52}>not 40</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [BX, BY, S] = [520, 420, 54];
  return (
    <>
      {blueBox(S, BX, BY, [12, 2, 2], ease(f, 0, 10))}
      <Tag x={projF([12, 2, 2], S, BX, BY)(6, 2, 0)[0] - 36} y={projF([12, 2, 2], S, BX, BY)(6, 2, 0)[1] + 52} start={wf(scene, 0, 'n')} size={48}>n</Tag>
      <Label x={1380} y={150} start={wf(scene, 0, 'turn')} size={72} color={GRN}>Your turn!</Label>
      <Label x={BX - 180} y={690} start={wf(scene, 0, 'n')} size={48} color={C.muted}>not to scale</Label>
      <Txt x={990} y={270} size={52} parts={[['2 × 2 × n box, ', wf(scene, 0, 'two')], ['painted, ', wf(scene, 0, 'painted')], ['then cut', wf(scene, 0, 'cut')]]} />
      <Chip x={980} y={370} start={wf(scene, 1, 'sixty-four')} color={PAINT} size={48}>64 with exactly two painted faces</Chip>
      <Chip x={980} y={480} start={wf(scene, 1, 'how')} color={C.muted} soft size={56}>All cubes: ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    {blueBox(32, 1130, 560, [12, 2, 2])}
    <Txt x={70} y={150} size={52} parts={[['2 × 2 × n box, painted, then cut', -30]]} />
    <Chip x={60} y={240} start={-30} color={PAINT} size={52}>64 with exactly two painted faces</Chip>
    <Chip x={60} y={360} start={-30} color={C.muted} soft size={56}>All cubes: ?</Chip>
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const mid = wf(scene, 0, 'middle');
  const a = sw(scene, 0, 'sixty-four four sixteen', wf(scene, 0, 'gives'));
  const b = sw(scene, 1, 'two eighteen');
  const c = sw(scene, 2, 'eighteen four make');
  const d = wf(scene, 3, 'seventy-two');
  const e = sw(scene, 4, 'sixty-four eight seventy-two');
  const end = lineEndFull(scene, 3);
  return (
    <>
      <Loaf cx={420} cy={470} s={50} fillL={loafFill(true, f, mid, b[0])} fillR={loafFill(false, f, mid, b[0])} />
      <EqSplit x={960} y={150} size={72} parts={[[T`64`, a[0]], [T`{}\div 4`, a[1]], [T`{}= 16`, a[2]]]} />
      <EqSplit x={960} y={290} size={72} parts={[[T`16`, L(1)], [T`{}+ 2`, b[0]], [T`{}= 18`, b[1]]]} />
      <EqSplit x={960} y={430} size={72} parts={[[T`18`, c[0]], [T`{}\times 4`, c[1]], [T`{}= {?}`, c[2]]]} end={d} />
      <EqSplit x={960} y={430} size={72} parts={[[T`18\times 4`, d], [T`\textcolor{#21c45d}{{}= 72}`, d]]} />
      <Win from={L(4)}>
        <EqSplit x={960} y={600} size={64} parts={[[T`64`, e[0]], [T`{}+ 8`, e[1]], [T`{}= 72`, e[2]]]} lastColor={OK} />
      </Win>
      <Confetti x={1700} y={300} start={end} seed={13} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const endsAt = wf(scene, 0, 'end');
  const fill: FillFn = (x, y, z, face) => ((x === 0 || x === 11) && f >= endsAt ? [VIO, 1] : paintFill(x, y, z, face));
  return (
    <>
      <Cuboid dims={[12, 2, 2]} s={46} cx={420} cy={450} fill={fill} />
      <Card x={800} y={160} start={at(scene, 0)} border={VIO} w={1060}>
        <div style={{ fontSize: 52 }}>Only <span style={{ color: VIO }}>end cubes</span> have 3 painted faces</div>
      </Card>
      <Card x={800} y={400} start={wf(scene, 1, 'two-face')} border={GRN} w={1060}>
        <div style={{ fontSize: 52 }}>Two-face cubes → middle slices, then put both ends back</div>
      </Card>
      <SignOff start={wf(scene, 2, 'save')} text="Save the crusts for last. Bye!" />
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

// YouTube thumbnail (`<slug>-thumb`): the plain painted box with "?" on its length and one loose cube with two painted faces. No grid, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Guess', 'the', <span key="l" style={{ color: VIO }}>Length</span>]}>
    <div style={{ position: 'relative', width: 760, height: 640 }}>
      <Cuboid dims={LONG} s={62} cx={340} cy={250} grid={false} solidCol={PAINT} />
      <div style={{ position: 'absolute', left: 200, top: 500, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>?</div>
      <Cuboid dims={[1, 1, 1]} s={76} cx={470} cy={565} fill={cubeFill(true, true, false)} />
    </div>
  </ThumbFrame>
);

export type { Scene };
