import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-tangent-circles-tile';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = '#0cc281'; // circle AB
const VIO = '#7b61ff'; // circle BC
const AMB = '#f5a524'; // circle CD
const SKY = '#3b9eff'; // circle DA
const RED = '#ef4343';
const OK = '#21c45d';
const INK = '#333333';
const MUTE = '#8a91a0';
const DOT = '#333';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[\s,.]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (from words.json); nth = which occurrence, off = frames added. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;
const pulse = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- views: screen = origin + k * (X, -Y) ----------
type View = { ox: number; oy: number; k: number };
const BASE: View = { ox: 320, oy: 720, k: 40 };
const IV: View = { ox: 480, oy: 700, k: 40 }; // intro tile
const QV: View = { ox: 140, oy: 740, k: 22 }; // question / asked / try1 (small, left)
const VV: View = { ox: 300, oy: 720, k: 20 }; // variant (side 24)
const V2: View = { ox: 240, oy: 720, k: 20 }; // variant answer (four circles, side 24)
const P = (v: View, X: number, Y: number): [number, number] => [v.ox + v.k * X, v.oy - v.k * Y];
const lerpV = (a: View, b: View, t: number): View => ({ ox: lerp(a.ox, b.ox, t), oy: lerp(a.oy, b.oy, t), k: lerp(a.k, b.k, t) });

// circles for side s: AB, BC, CD, DA
const circles = (s: number) => {
  const k = (3 * s) / 8, r = s - k;
  return [
    { c: [s / 2, k] as [number, number], r, color: TEAL, deg: 143.13 },
    { c: [s - k, s / 2] as [number, number], r, color: VIO, deg: 143.13 - 90 },
    { c: [s / 2, s - k] as [number, number], r, color: AMB, deg: 143.13 - 180 },
    { c: [k, s / 2] as [number, number], r, color: SKY, deg: 143.13 - 270 },
  ];
};

// ---------- svg building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);
const vis = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Tile: React.FC<{ v: View; s: number; start?: number }> = ({ v, s, start = 0 }) => {
  const f = useCurrentFrame();
  const [x, y] = P(v, 0, s);
  const z = s * v.k;
  return (
    <g opacity={ease(f, start, 10)}>
      <defs>
        <pattern id="tilehatch" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="24" stroke="rgba(123,97,255,0.16)" strokeWidth="3" />
        </pattern>
      </defs>
      <rect x={x} y={y} width={z} height={z} fill="#fff" />
      <rect x={x} y={y} width={z} height={z} fill="url(#tilehatch)" />
    </g>
  );
};
const SquareLine: React.FC<{ v: View; s: number; start?: number; w?: number }> = ({ v, s, start = 0, w = 5 }) => {
  const f = useCurrentFrame();
  const [x, y] = P(v, 0, s);
  return <rect x={x} y={y} width={s * v.k} height={s * v.k} fill="none" stroke={INK} strokeWidth={w} strokeLinejoin="round" opacity={ease(f, start, 10)} />;
};

const Circ: React.FC<{ v: View; c: [number, number]; r: number; color: string; start?: number; end?: number; drawDur?: number; deg?: number; fillOp?: number; dash?: string; sw?: number; op?: number }> = ({
  v, c, r, color, start = 0, end = INF, drawDur = 0, deg = 0, fillOp = 0.06, dash, sw = 5, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [cx, cy] = P(v, c[0], c[1]);
  const p = drawDur ? ease(f, start, drawDur) : 1;
  const o = op * ease(f, start, 6) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r * v.k} fill={color} fillOpacity={fillOp * p} />
      <circle cx={cx} cy={cy} r={r * v.k} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1}
        strokeDasharray={dash ?? `${p} 2`} transform={`rotate(${deg} ${cx} ${cy})`} />
    </g>
  );
};

const Seg: React.FC<{ a: [number, number]; b: [number, number]; color: string; start?: number; end?: number; dur?: number; w?: number; dash?: string; op?: number }> = ({
  a, b, color, start = 0, end = INF, dur = 14, w = 6, dash, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

const Dot: React.FC<{ at: [number, number]; start: number; end?: number; r?: number; color?: string; ring?: number }> = ({ at: a, start, end = INF, r = 10, color = DOT, ring }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = Math.min(1.15, pop(f, start));
  const pl = ring === undefined ? 0 : pulse(f, ring);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      {pl > 0.02 && <circle cx={a[0]} cy={a[1]} r={r + 26 * pl} fill="none" stroke={color} strokeWidth={5} opacity={0.5 * (1 - pl * 0.4)} />}
      <circle cx={a[0]} cy={a[1]} r={r * s} fill={color} />
    </g>
  );
};

const St: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; italic?: boolean; grow?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, anchor = 'middle', weight = 800, italic = false, grow = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size * (1 + grow)} fontWeight={weight} fill={color} stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" textAnchor={anchor} fontStyle={italic ? 'italic' : 'normal'} opacity={vis(f, start, end)} style={{ fontFamily: 'inherit' }}>{children}</text>
  );
};

/** Corner letters outside the square: A, B on the outward diagonal, C, D above. */
const Corners: React.FC<{ v: View; s?: number; start?: number; end?: number; texts?: string[]; skip?: number[] }> = ({ v, s = 12, start = 0, end = INF, texts = ['A', 'B', 'C', 'D'], skip = [] }) => {
  const pos: [number, number, 'start' | 'end'][] = [
    [P(v, 0, 0)[0] - 14, P(v, 0, 0)[1] + 52, 'end'],
    [P(v, s, 0)[0] + 14, P(v, s, 0)[1] + 52, 'start'],
    [P(v, s, s)[0] + 14, P(v, s, s)[1] - 14, 'start'],
    [P(v, 0, s)[0] - 14, P(v, 0, s)[1] - 14, 'end'],
  ];
  return (
    <>
      {pos.map(([x, y, a], i) => (skip.includes(i) ? null : <St key={i} x={x} y={y} anchor={a} start={start} end={end}>{texts[i]}</St>))}
    </>
  );
};

/** A bracket (two end ticks + a line) between screen points a and b, perpendicular ticks of length 16. */
const Brk: React.FC<{ a: [number, number]; b: [number, number]; start: number; end?: number; color?: string; w?: number }> = ({ a, b, start, end = INF, color = AMB, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * 12, ny = (dx / L) * 12;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" opacity={vis(f, start, end)}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <line x1={a[0] - nx} y1={a[1] - ny} x2={a[0] + nx} y2={a[1] + ny} />
      <line x1={b[0] - nx} y1={b[1] - ny} x2={b[0] + nx} y2={b[1] + ny} />
    </g>
  );
};

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: C.ink }}>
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
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; op?: number }> = ({ x, y, w, h, start, end = INF, color = RED, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * op }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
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
const CHOICES: [string, string][] = [['A', '36'], ['B', '64'], ['C', '72'], ['D', '81'], ['E', '100']];
const QCard: React.FC<{ x: number; y: number; w: number; fade?: boolean; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, fade = true, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      Square <Tex tex={T`ABCD`} size={48} /> has {mk(m1, <>side length <Tex tex="12" size={48} /></>)}. For each side of the square, draw the circle that {mk(m2, 'passes through the two endpoints of that side and is tangent to the opposite side')}. The circles for two neighboring sides {mk(m3, 'meet at their shared corner and at one other point')}. What is the {mk(m4, 'area of the quadrilateral')} whose four vertices are these other points?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; lit?: number[]; start?: number; dim?: boolean }> = ({ x, y, lit, start = 0, dim = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const on = lit ? f >= lit[i] : !dim;
        const p = lit ? pulse(f, lit[i]) : 0;
        return (
          <div key={l} style={{ whiteSpace: 'nowrap', background: C.card, border: `4px solid ${on ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 52, fontWeight: 800, opacity: on ? 1 : 0.5, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{l}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

/** The partial pre-pause figure: the tile (square) and circle AB only, accurate. No centre, no radius, no crossings. */
const Partial: React.FC<{ v: View; s?: number; start?: number; drawDur?: number; fillSquare?: boolean }> = ({ v, s = 12, start = 0, drawDur = 0, fillSquare = false }) => {
  const c = circles(s)[0];
  return (
    <Svg>
      {fillSquare && <Tile v={v} s={s} start={start} />}
      <Circ v={v} c={c.c} r={c.r} color={TEAL} start={start} drawDur={drawDur} deg={c.deg} fillOp={0.08} />
      <SquareLine v={v} s={s} start={start} />
    </Svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const nb = wf(scene, 0, 'four');
  const q = wf(scene, 0, 'hides');
  return (
    <>
      <Partial v={IV} drawDur={30} fillSquare />
      <Chip x={720} y={122} center start={0} color={VIO} soft size={48}>Xenia&apos;s tile</Chip>
      <Label x={720} y={340} start={q} size={240} weight={900} color={VIO}>?</Label>
      <Label x={1440} y={300} start={nb} size={200} weight={900} color={TEAL}>× 4</Label>
      <Label x={1440} y={540} start={nb + 6} size={60} weight={800}>one circle per side</Label>
    </>
  );
};

// ---------- question ----------
const CARD = { x: 520, y: 130, w: 1360 };
const CHY = 640;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 26);
  const v = lerpV(IV, QV, t);
  const [ax, ay] = P(v, 0, 0), [bx, by] = P(v, 12, 0);
  const lit = [wf(scene, 5, 'thirty-six'), wf(scene, 5, 'sixty-four'), wf(scene, 5, 'seventy-two'), wf(scene, 5, 'eighty-one'), wf(scene, 5, 'hundred')];
  const l12 = wf(scene, 1, 'twelve');
  const l3 = wf(scene, 2, 'endpoints');
  const top = wf(scene, 2, 'touches');
  const area = wf(scene, 4, 'area');
  const [tx0, ty] = P(v, 0, 12), [tx1] = P(v, 12, 12);
  return (
    <>
      <Partial v={v} fillSquare />
      <Svg>
        <Seg a={[tx0, ty]} b={[tx1, ty]} color={AMB} w={14} start={top} end={top + 50} dur={10} op={0.55} />
        {[[ax, ay], [bx, by]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={14 + 22 * pulse(f, l3, 34)} fill="none" stroke={TEAL} strokeWidth={6} opacity={pulse(f, l3, 34)} />
        ))}
        <Corners v={v} start={0} />
        <St x={P(v, 6, 0)[0]} y={P(v, 6, 0)[1] + 54} start={0} grow={0.25 * pulse(f, l12, 30)} color={INK}>12</St>
      </Svg>
      <Label x={P(v, 6, 6)[0]} y={P(v, 6, 6)[1] - 40} start={area} size={110} weight={900} color={VIO}>?</Label>
      <Label x={720} y={122} start={0} end={22} size={48} color={VIO}>Xenia&apos;s tile</Label>
      <Label x={1440} y={300} start={0} end={22} size={200} weight={900} color={TEAL}>× 4</Label>
      <QCard x={CARD.x} y={CARD.y} w={CARD.w} m1={wf(scene, 1, 'side length')} m2={wf(scene, 2, 'through')} m3={wf(scene, 3, 'meet')} m4={area} />
      <ChoiceRow x={CARD.x} y={CHY} lit={lit} dim />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const g = wf(scene, 0, 'touches');
  const v = QV;
  const [mx, my] = P(v, 6, 12);
  const cx = mx, cy = 300, R = 125;
  const [tx0, ty] = P(v, 0, 12), [tx1] = P(v, 12, 12);
  return (
    <>
      <Partial v={v} fillSquare />
      <Svg>
        <Corners v={v} />
        <St x={P(v, 6, 0)[0]} y={P(v, 6, 0)[1] + 54} start={0}>12</St>
        <Seg a={[tx0, ty]} b={[tx1, ty]} color={AMB} w={14} start={g} end={L2} dur={10} op={0.55} />
        {/* zoom bubble on the top side */}
        <g opacity={ease(f, g, 10) * (1 - ease(f, L2 - 7, 7))}>
          <line x1={cx} y1={cy + R} x2={mx} y2={my - 6} stroke={MUTE} strokeWidth={4} strokeDasharray="8 8" />
          <clipPath id="zb"><circle cx={cx} cy={cy} r={R - 4} /></clipPath>
          <circle cx={cx} cy={cy} r={R} fill="#fff" stroke={INK} strokeWidth={6} />
          <g clipPath="url(#zb)">
            <line x1={cx - R} y1={cy + 40} x2={cx + R} y2={cy + 40} stroke={INK} strokeWidth={8} />
            <circle cx={cx} cy={cy + 40 + 260} r={260} fill="none" stroke={TEAL} strokeWidth={8} />
          </g>
        </g>
      </Svg>
      <QCard x={CARD.x} y={CARD.y} w={CARD.w} fade={false} />
      <ChoiceRow x={CARD.x} y={CHY} start={-20} />
      <Chip x={CARD.x} y={735} start={g} end={L2} color={TEAL} soft size={50}>tangent = touches, never crosses</Chip>
      <Chip x={CARD.x} y={735} start={wf(scene, 1, 'four')} color={VIO} soft size={50}>Goal: 4 new crossing points → area of their shape</Chip>
    </>
  );
};

// ---------- pause (try1) ----------
const Pause: SceneComponent = ({ scene }) => {
  const v: View = { ox: 1520, oy: 310, k: 14 };
  return (
    <>
      <QCard x={60} y={130} w={1220} fade={false} />
      <ChoiceRow x={60} y={690} start={-20} />
      <Partial v={v} fillSquare />
      <Svg><Corners v={v} /></Svg>
      <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
    </>
  );
};

// ---------- solution 1: coordinates ----------
const AXC = '#b7bdcc';
const Axes: React.FC<{ v: View; start: number }> = ({ v, start }) => {
  const f = useCurrentFrame();
  const [x0, y0] = P(v, 0, 0);
  const [xl] = P(v, -2.6, 0), [xr] = P(v, 13.6, 0);
  const [, yb] = P(v, 0, -3.6), [, yt] = P(v, 0, 13.4);
  const p = ease(f, start, 16);
  return (
    <g opacity={p} stroke={AXC} strokeWidth={4} fill={AXC}>
      <line x1={xl} y1={y0} x2={xr} y2={y0} />
      <line x1={x0} y1={yb} x2={x0} y2={yt} />
      <polygon points={`${xr},${y0 - 9} ${xr + 20},${y0} ${xr},${y0 + 9}`} stroke="none" />
      <polygon points={`${x0 - 9},${yt} ${x0},${yt - 20} ${x0 + 9},${yt}`} stroke="none" />
    </g>
  );
};

const Circle1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const RX = 1080;
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const c = circles(12)[0];
  const O = P(v, 6, 4.5), F6 = P(v, 6, 0), M = P(v, 6, 12), A = P(v, 0, 0);
  const k4 = w(5, 'four');
  const r7 = w(5, 'seven');
  const l4 = L[3];
  return (
    <>
      <Svg>
        <Tile v={v} s={12} />
        <Circ v={v} c={c.c} r={c.r} color={TEAL} deg={c.deg} fillOp={0.06} />
        <SquareLine v={v} s={12} />
        <Axes v={v} start={w(0, 'put')} />
        {/* L1 labels */}
        <St x={A[0] - 16} y={A[1] + 52} anchor="end" start={w(0, 'zero', 0, -4)}>A (0, 0)</St>
        <St x={P(v, 12, 0)[0] + 14} y={A[1] + 52} anchor="start" start={w(0, 'twelve')}>B (12, 0)</St>
        <St x={A[0] - 16} y={P(v, 0, 12)[1] - 12} anchor="end" start={w(0, 'twelve', 1)}>D (0, 12)</St>
        {/* L2: centre above the middle */}
        <Seg a={[F6[0], P(v, 6, -3.4)[1]]} b={[F6[0], P(v, 6, 13.2)[1]]} color={MUTE} w={4} dash="14 12" start={w(1, 'middle', 0, -20)} dur={22} />
        <Dot at={O} start={w(1, 'above')} r={12} color={VIO} />
        <St x={O[0] + 22} y={O[1] + 6} anchor="start" start={w(1, 'above')} color={VIO}>O</St>
        <Seg a={O} b={A} color={VIO} w={5} start={w(1, 'equally')} dur={16} end={l4} />
        <Seg a={O} b={P(v, 12, 0)} color={VIO} w={5} start={w(1, 'equally')} dur={16} end={l4} />
        <Brk a={[A[0], A[1] - 28]} b={[F6[0], A[1] - 28]} start={w(1, 'six')} color={AMB} />
        <St x={(A[0] + F6[0]) / 2} y={A[1] - 42} start={w(1, 'six')} color={AMB}>6</St>
        {/* L3: height k and radius */}
        <Seg a={F6} b={O} color={VIO} w={9} start={w(2, 'height')} dur={14} />
        <St x={F6[0] - 20} y={(F6[1] + O[1]) / 2 + 16} anchor="end" start={w(2, 'height')} color={VIO} italic end={k4}>k</St>
        <St x={F6[0] - 20} y={(F6[1] + O[1]) / 2 + 16} anchor="end" start={k4} color={VIO}>4.5</St>
        <Seg a={O} b={M} color={TEAL} w={9} start={w(2, 'radius')} dur={14} />
        <Dot at={M} start={w(2, 'top')} r={9} color={TEAL} />
        <St x={O[0] + 22} y={(O[1] + M[1]) / 2 + 16} anchor="start" start={w(2, 'twelve')} color={TEAL} end={r7}>12 − k</St>
        <St x={O[0] + 22} y={(O[1] + M[1]) / 2 + 16} anchor="start" start={r7} color={TEAL}>7.5</St>
        {/* L4: the right triangle */}
        <polygon points={`${A[0]},${A[1]} ${F6[0]},${F6[1]} ${O[0]},${O[1]}`} fill={VIO} fillOpacity={0.18 * ease(f, w(3, 'center'), 14)} stroke="none" />
        <St x={(A[0] + O[0]) / 2 - 18} y={(A[1] + O[1]) / 2 - 8} anchor="end" start={w(3, 'so')} color={TEAL}>12 − k</St>
      </Svg>
      {/* right panel */}
      <Label x={RX} y={150} center={false} start={w(1, 'above')} size={52} weight={800} color={VIO}>center: above the middle</Label>
      <Eq x={RX} y={232} start={w(2, 'radius')} tex={T`r = 12 - k`} />
      <EqSplit x={RX} y={322} parts={[[T`6^2`, w(3, 'six', 1)], [T`{}+ k^2`, w(3, 'plus')], [T`= (12-k)^2`, w(3, 'is')]]} />
      <Eq x={RX} y={412} start={w(4, 'multiply')} end={w(4, 'cancels')} tex={T`36 + k^2 = 144 - 24k + k^2`} />
      <Eq x={RX} y={412} start={w(4, 'cancels')} tex={T`36 + \cancel{k^2} = 144 - 24k + \cancel{k^2}`} />
      <EqSplit x={RX} y={502} parts={[[T`36`, w(4, 'thirty-six')], [T`= 144`, w(4, 'one')], [T`{}- 24k`, w(4, 'minus')]]} />
      <Eq x={RX} y={592} start={k4} tex={T`k = 4.5`} />
      <Eq x={RX} y={672} start={r7 - 14} tex={T`r = 12 - 4.5`} />
      <Eq x={RX} y={752} start={r7 + 8} tex={T`r = 7.5`} color={C.ink} />
    </>
  );
};

// ---------- solution 1: the fold ----------
const refl = (p: [number, number]): [number, number] => [12 - p[1], 12 - p[0]];
const flipPt = (p: [number, number], t: number): [number, number] => {
  const q: [number, number] = [(p[0] - p[1] + 12) / 2, (p[1] - p[0] + 12) / 2];
  const c = Math.cos(Math.PI * t);
  return [q[0] + (p[0] - q[0]) * c, q[1] + (p[1] - q[1]) * c];
};

const Fold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const [bx, by] = P(v, 12, 0), [dx, dy] = P(v, 0, 12);
  const c = circles(12);
  // triangle flip (line 1)
  const f0 = w(1, 'corner');
  const t1 = ease(f, f0, 40);
  const Aflip = flipPt([0, 0], t1);
  const Apx = P(v, Aflip[0], Aflip[1]);
  const triOp = ease(f, f0, 6) * (1 - ease(f, f0 + 62, 12));
  // circle flip (line 2)
  const g0 = w(2, 'circle');
  const t2 = ease(f, g0, 56);
  const cc = flipPt(c[0].c, t2);
  const gOp = ease(f, g0, 6) * (1 - ease(f, g0 + 60, 8));
  const bc = w(2, 'lands');
  return (
    <>
      <Svg>
        <Tile v={v} s={12} />
        <Circ v={v} c={c[0].c} r={c[0].r} color={TEAL} deg={c[0].deg} fillOp={0.05} />
        <Circ v={v} c={c[1].c} r={c[1].r} color={VIO} deg={c[1].deg} start={bc + 4} drawDur={14} fillOp={0.06} />
        <SquareLine v={v} s={12} />
        <Corners v={v} />
        <Seg a={[bx, by]} b={[dx, dy]} color={INK} w={5} dash="16 12" start={w(0, 'fold')} dur={24} />
        {/* triangle ABD flips over BD */}
        <polygon points={`${Apx[0]},${Apx[1]} ${bx},${by} ${dx},${dy}`} fill={VIO} fillOpacity={0.22 * triOp} stroke={VIO} strokeOpacity={triOp} strokeWidth={5} />
        <St x={Apx[0]} y={Apx[1] + 18} start={f0} end={f0 + 76} color={VIO} size={56}>A</St>
        {/* sides flash */}
        <Seg a={P(v, 0, 12)} b={P(v, 12, 12)} color={AMB} w={14} start={w(1, 'top')} end={w(1, 'top') + 36} dur={8} op={0.7} />
        <Seg a={P(v, 0, 12)} b={P(v, 0, 0)} color={SKY} w={14} start={w(1, 'left')} end={w(1, 'left') + 36} dur={8} op={0.7} />
        {/* circle mirror ghost */}
        <g opacity={gOp}>
          <circle cx={P(v, cc[0], cc[1])[0]} cy={P(v, cc[0], cc[1])[1]} r={c[0].r * v.k} fill="none" stroke={TEAL} strokeWidth={5} strokeDasharray="14 10" />
        </g>
        {/* crossings */}
        <Dot at={[bx, by]} start={w(3, 'stays')} />
        <Dot at={P(v, 1.5, 10.5)} start={w(3, 'other')} ring={w(3, 'fold', 0, 6)} />
        <St x={P(v, 1.5, 10.5)[0] - 16} y={P(v, 1.5, 10.5)[1] + 66} anchor="start" start={w(3, 'must')}>P</St>
      </Svg>
      <Label x={420} y={520} start={w(0, 'fold')} end={w(1, 'corner')} size={48} color={INK}>fold line</Label>
      <Chip x={600} y={176} center start={w(1, 'top')} end={w(1, 'b')} color={AMB} soft size={48}>top ↔ left</Chip>
      <Chip x={bx + 50} y={by - 100} start={w(1, 'stay')} end={at(scene, 2)} color={TEAL} soft size={48}>stays</Chip>
      <Chip x={dx - 250} y={dy + 50} start={w(1, 'stay')} end={at(scene, 2)} color={TEAL} soft size={48}>stays</Chip>
    </>
  );
};

// ---------- solution 1: a point on BD ----------
const PointScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const c = circles(12)[0];
  const O = P(v, 6, 4.5);
  const RX = 1000;
  // stepping point
  const steps = [11, 9.5, 8, 6.5, 5, 4];
  const s0 = w(0, 'point');
  const idx = Math.max(0, Math.min(steps.length - 1, Math.floor((f - s0) / 7)));
  const tt = f < s0 ? 12 : steps[idx];
  const snap = ease(f, w(3, 'one', 0, -4), 16);
  const tNow = lerp(tt, 1.5, snap);
  const pt = P(v, tNow, 12 - tNow);
  const showPt = f >= s0;
  const L4 = at(scene, 3);
  const isFinal = f >= w(3, 'one', 0, 12);
  return (
    <>
      <Svg>
        <Tile v={v} s={12} />
        <Circ v={v} c={c.c} r={c.r} color={TEAL} deg={c.deg} fillOp={0.06} />
        <SquareLine v={v} s={12} />
        <Corners v={v} />
        <Seg a={P(v, 12, 0)} b={P(v, 0, 12)} color={INK} w={5} dash="16 12" />
        <Dot at={O} start={0} r={12} color={VIO} />
        <St x={O[0] + 22} y={O[1] + 40} anchor="start" start={0} color={VIO}>O</St>
        {showPt && (
          <>
            <Seg a={pt} b={O} color={MUTE} w={5} dash="10 10" start={w(0, 'distance')} dur={14} end={w(1, 'tidy') } />
            <circle cx={pt[0]} cy={pt[1]} r={13} fill={isFinal ? OK : AMB} />
          </>
        )}
        <Seg a={P(v, 1.5, 10.5)} b={[P(v, 1.5, 10.5)[0] + 92, P(v, 1.5, 10.5)[1] + 14]} color={MUTE} w={3} dash="6 8" start={w(3, 'one', 0, 14)} dur={8} />
        {/* final brackets to the sides */}
        <Brk a={[P(v, 0, 10.5)[0], P(v, 0, 10.5)[1]]} b={P(v, 1.5, 10.5)} start={w(3, 'in')} color={AMB} />
        <Brk a={P(v, 1.5, 12)} b={P(v, 1.5, 10.5)} start={w(3, 'in')} color={AMB} />
        <St x={P(v, 0, 10.5)[0] - 12} y={P(v, 0, 10.5)[1] + 16} anchor="end" start={w(3, 'in')} color={AMB}>1.5</St>
        <St x={P(v, 0, 12)[0] + 70} y={P(v, 0, 12)[1] - 24} start={w(3, 'in')} color={AMB}>1.5</St>
      </Svg>
      <Label x={pt[0] + 26} y={pt[1] - 90} center={false} start={w(0, 'twelve')} end={w(3, 'one', 0, -4)} size={48}>
        <Tex tex={T`(t,\ 12 - t)`} size={52} />
      </Label>
      <Label x={P(v, 1.5, 10.5)[0] + 100} y={P(v, 1.5, 10.5)[1] - 14} center={false} start={w(3, 'one', 0, 14)} size={48}>
        <Tex tex={T`(1.5,\ 10.5)`} size={52} />
      </Label>
      
      <Chip x={1000} y={300} start={w(0, 'seven')} end={at(scene, 1)} color={VIO} soft size={48}>must be 7.5</Chip>
      {/* right panel */}
      <Eq x={RX} y={170} start={w(1, 'square')} tex={T`(t-6)^2 + (7.5-t)^2 = 7.5^2`} />
      <Eq x={RX} y={252} start={w(1, 'square', 0, 8)} tex={T`(12 - t) - 4.5 = 7.5 - t`} size={48} color={MUTE} />
      <Eq x={RX} y={322} start={w(1, 'tidy')} tex={T`2t^2 - 27t + 92.25 = 56.25`} size={48} color={MUTE} />
      <EqSplit x={RX} y={412} parts={[[T`2t^2`, w(1, 'two')], [T`{}- 27t`, w(1, 'minus')], [T`{}+ 36`, w(1, 'plus')], [T`= 0`, w(1, 'zero')]]} />
      <Chip x={P(v, 12, 0)[0] + 44} y={P(v, 12, 0)[1] - 110} start={w(2, 'be')} end={L4} color={VIO} soft size={48}>t = 12</Chip>
      <Eq x={RX} y={522} start={w(2, 'factors')} tex={T`(t - 12)(2t - 3) = 0`} />
      <Eq x={RX} y={632} start={w(3, 'one')} tex={T`t = 1.5`} color={OK} />
    </>
  );
};

// ---------- solution 1: quarter turns, the square ----------
const SquareScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const cs = circles(12);
  const cen = P(v, 6, 6);
  const P1 = P(v, 1.5, 10.5);
  const pts: [number, number][] = [P(v, 1.5, 10.5), P(v, 1.5, 1.5), P(v, 10.5, 1.5), P(v, 10.5, 10.5)];
  const st = [w(0, 'quarter', 0, 2), w(0, 'each', 0, -4), w(0, 'and', 0, -22)];
  const D = 30;
  const th = st.map((s) => ease(f, s, D));
  const ang = 90 * (th[0] + th[1] + th[2]);
  const ghostOp = f >= st[0] ? ease(f, st[0], 6) * (1 - ease(f, st[2] + D + 6, 10)) : 0;
  const l2 = at(scene, 1);
  const g0 = w(1, 'one');
  const l3 = at(scene, 2);
  const L4 = at(scene, 3);
  const e = lineEnd(scene, 3);
  const fill = ease(f, L4, 10);
  const [i0x, i0y] = P(v, 1.5, 10.5);
  const [i1x, i1y] = P(v, 10.5, 1.5);
  const brk: [number, number][][] = [
    [P(v, 0, 10.5), P(v, 1.5, 10.5)], [P(v, 1.5, 12), P(v, 1.5, 10.5)],
    [P(v, 0, 1.5), P(v, 1.5, 1.5)], [P(v, 1.5, 0), P(v, 1.5, 1.5)],
    [P(v, 12, 1.5), P(v, 10.5, 1.5)], [P(v, 10.5, 0), P(v, 10.5, 1.5)],
    [P(v, 12, 10.5), P(v, 10.5, 10.5)], [P(v, 10.5, 12), P(v, 10.5, 10.5)],
  ];
  const nine = w(2, 'nine');
  const RX = 1000;
  return (
    <>
      <Svg>
        <Tile v={v} s={12} />
        <Circ v={v} c={cs[0].c} r={cs[0].r} color={TEAL} deg={cs[0].deg} fillOp={0.05} />
        {[1, 2, 3].map((k) => (
          <Circ key={k} v={v} c={cs[k].c} r={cs[k].r} color={cs[k].color} deg={cs[k].deg} start={st[k - 1] + D - 4} drawDur={10} fillOp={0.05} />
        ))}
        <SquareLine v={v} s={12} />
        <Corners v={v} />
        <Dot at={P1} start={0} />
        {[1, 2, 3].map((k) => <Dot key={k} at={pts[k]} start={st[k - 1] + D} />)}
        {/* ghost copy being turned */}
        <g opacity={ghostOp} transform={`rotate(${-ang} ${cen[0]} ${cen[1]})`}>
          <circle cx={P(v, 6, 4.5)[0]} cy={P(v, 6, 4.5)[1]} r={300} fill="none" stroke={TEAL} strokeWidth={5} strokeDasharray="14 10" />
          <circle cx={P1[0]} cy={P1[1]} r={13} fill={AMB} />
        </g>
        {/* gaps */}
        {brk.map(([a, b], i) => <Brk key={i} a={a} b={b} start={w(1, 'one') + (i >> 1) * 6} end={l3 + 2000} color={AMB} />)}
        <St x={P(v, 0, 10.5)[0] - 12} y={P(v, 0, 10.5)[1] + 16} anchor="end" start={g0} end={l3 + 2000} color={AMB}>1.5</St>
        <St x={P(v, 0, 12)[0] + 70} y={P(v, 0, 12)[1] - 24} start={g0} end={l3 + 2000} color={AMB}>1.5</St>
        {/* inner square */}
        <rect x={i0x} y={i0y} width={i1x - i0x} height={i1y - i0y} fill={OK} fillOpacity={0.4 * fill} stroke={fill > 0.5 ? OK : INK} strokeWidth={6} strokeDasharray={fill > 0.5 ? undefined : '16 12'} opacity={ease(f, w(1, 'form'), 14)} />
        {/* top bracket 12 */}
        <Brk a={P(v, 0, 12.0).map((x, i) => (i ? x - 56 : x)) as [number, number]} b={P(v, 12, 12.0).map((x, i) => (i ? x - 56 : x)) as [number, number]} start={w(2, 'twelve')} color={INK} end={l3 + 2000} />
        <St x={cen[0]} y={P(v, 0, 12)[1] - 74} start={w(2, 'twelve')} end={l3 + 2000}>12</St>
        <St x={(i0x + i1x) / 2} y={i0y + 64} start={nine} color={OK}>9</St>
      </Svg>
      <EqSplit x={RX} y={250} parts={[[T`12`, w(2, 'twelve')], [T`{}- 3`, w(2, 'minus')], [T`= 9`, nine]]} />
      <EqSplit x={RX} y={360} parts={[[T`9 \times 9`, w(2, 'times')], [T`= 81`, L4 + 2]]} lastColor={OK} />
      <ChoiceRowK x={RX - 20} y={620} start={L4 + 4} />
      <Confetti x={1500} y={450} start={e} seed={5} />
      <Badge x={1500} y={450} value="81" start={e} />
      <Chime start={e} />
    </>
  );
};

/** The choice row in the solution panel: D turns green with a check once 81 is said. */
const ChoiceRowK: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, val]) => {
        const d = l === 'D';
        const s = d ? Math.min(1.12, pop(f, start + 2)) : 1;
        return (
          <div key={l} style={{ whiteSpace: 'nowrap', background: d ? OK : C.card, color: d ? '#fff' : C.ink, borderRadius: 16, padding: '6px 14px', fontSize: 48, fontWeight: 800, opacity: d ? 1 : 0.6, transform: `scale(${s})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            {l} {val}{d ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- solution 2: tangent secant ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const c = circles(12)[0];
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const D = P(v, 0, 12), B = P(v, 12, 0), Pp = P(v, 1.5, 10.5), M = P(v, 6, 12);
  const off: [number, number] = [11, -11];
  const RX = 1000;
  const green = f >= L4;
  const x15 = w(5, 'one', 0, 0);
  return (
    <>
      <Svg>
        <Tile v={v} s={12} />
        <Circ v={v} c={c.c} r={c.r} color={TEAL} deg={c.deg} fillOp={0.06} />
        <SquareLine v={v} s={12} />
        <Corners v={v} />
        {/* mirror line + M */}
        <Seg a={[M[0], P(v, 6, -3.4)[1]]} b={[M[0], P(v, 6, 13.3)[1]]} color={MUTE} w={4} dash="14 12" start={w(1, 'symmetric')} dur={22} />
        <Seg a={D} b={M} color={green ? OK : AMB} w={11} start={w(1, 'd', 0, 0)} dur={14} />
        <Dot at={M} start={w(1, 'touches')} color={OK} />
        <St x={M[0]} y={M[1] - 22} start={w(1, 'm', 1)} color={OK} anchor="middle" end={INF}>M</St>
        <St x={(D[0] + M[0]) / 2} y={D[1] - 70} start={w(1, 'six')} color={OK}>6</St>
        {/* the secant D B */}
        <Seg a={D} b={B} color={INK} w={4} start={w(2, 'line')} dur={20} />
        <Dot at={Pp} start={w(2, 'point')} />
        <Dot at={B} start={w(2, 'b', 1)} />
        <St x={Pp[0] - 16} y={Pp[1] + 66} anchor="start" start={w(2, 'p')}>P</St>
        {/* L4: DP thick, DB thin beside, DM green */}
        <Seg a={D} b={Pp} color={AMB} w={14} start={w(3, 'd')} dur={12} />
        <Seg a={[D[0] + off[0], D[1] + off[1]]} b={[B[0] + off[0], B[1] + off[1]]} color={VIO} w={5} start={w(3, 'd', 1)} dur={18} />
        {/* L5: gaps x and the 45 degree triangle */}
        <polygon points={`${D[0]},${D[1]} ${Pp[0]},${D[1]} ${Pp[0]},${Pp[1]}`} fill={AMB} fillOpacity={0.3 * ease(f, w(4, 'then'), 12)} />
        <Brk a={P(v, 0, 10.5)} b={Pp} start={w(4, 'x')} color={C.ink} />
        <Brk a={P(v, 1.5, 12)} b={Pp} start={w(4, 'x')} color={C.ink} />
        <St x={P(v, 0, 10.5)[0] - 12} y={Pp[1] + 16} anchor="end" start={w(4, 'x')}>x</St>
        <St x={Pp[0]} y={D[1] - 24} start={w(4, 'x')}>x</St>
      </Svg>
      <Chip x={RX} y={170} start={w(0, 'no')} end={w(1, 'circle')} color={VIO} soft size={52}>no center, no radius</Chip>
      <Chip x={RX} y={170} start={w(1, 'symmetric')} end={L3} color={TEAL} soft size={52}>symmetric: left ↔ right</Chip>
      <Eq x={RX} y={170} start={w(3, 'd')} end={L7} tex={T`${col(AMB, 'DP')} \times ${col(VIO, 'DB')} = ${col(OK, 'DM')}^2`} />
      <Eq x={RX} y={255} start={w(3, 'thirty-six', 0, -30)} end={L7} tex={T`${col(OK, 'DM')}^2 = 36`} />
      <Eq x={RX} y={355} start={w(4, 'x', 1)} end={L7} tex={T`DP = x\sqrt{2}`} />
      <Eq x={RX} y={440} start={w(4, 'twelve')} end={L7} tex={T`DB = 12\sqrt{2}`} />
      <Eq x={RX} y={540} start={L6 + 2} end={L7} tex={T`x\sqrt{2} \times 12\sqrt{2} = 24x`} />
      <Eq x={RX} y={625} start={w(5, 'so')} end={L7} tex={T`24x = 36`} />
      <Eq x={RX} y={710} start={x15} end={L7} tex={T`x = 1.5`} color={OK} />
      <Chip x={RX + 330} y={718} start={w(5, 'again')} end={L7} color={OK} size={48}>same point!</Chip>
      <Card x={RX - 40} y={170} w={880} h={560} start={L7} color={VIO} />
      <Label x={RX} y={200} center={false} start={L7 + 4} size={56} weight={900} color={VIO}>When to use it</Label>
      <Label x={RX} y={290} center={false} w={780} start={w(6, 'a', 0, 0)} size={50}>A circle touches a side,</Label>
      <Label x={RX} y={365} center={false} w={780} start={w(6, 'and')} size={50}>and a line from that corner cuts the circle.</Label>
      <Label x={RX} y={520} center={false} w={780} start={w(6, 'cuts')} size={50} weight={900} color={OK}>tangent × tangent = whole × outside part</Label>
    </>
  );
};

// ---------- traps ----------
type MiniKind = 'quarter' | 'mid' | 'gap2' | 'gap1';
const Mini: React.FC<{ x: number; y: number; kind: MiniKind; start: number; bracket?: number }> = ({ x, y, kind, start, bracket = INF }) => {
  const f = useCurrentFrame();
  const z = 190, k = z / 12;
  const g = kind === 'quarter' ? 3 : kind === 'gap2' ? 2 : 1;
  const pts: [number, number][] = kind === 'mid'
    ? [[6, 0], [12, 6], [6, 12], [0, 6]].map(([X, Y]) => [x + X * k, y + z - Y * k] as [number, number])
    : [[g, g], [12 - g, g], [12 - g, 12 - g], [g, 12 - g]].map(([X, Y]) => [x + X * k, y + z - Y * k] as [number, number]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ') + 'Z';
  const p = ease(f, start, 12);
  return (
    <g opacity={p}>
      <rect x={x} y={y} width={z} height={z} fill="#fff" stroke={INK} strokeWidth={5} />
      <path d={d} fill={RED} fillOpacity={0.12} stroke={RED} strokeWidth={5} strokeDasharray="12 8" />
      {pts.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={8} fill={DOT} />)}
      {kind !== 'mid' && f >= bracket && (
        <g opacity={ease(f, bracket, 8)}>
          <Brk a={[x, y - 14]} b={[x + g * k, y - 14]} start={0} color={AMB} w={5} />
          <text x={x + g * k / 2} y={y - 28} fontSize={48} fontWeight={800} fill={AMB} textAnchor="middle">{g}</text>
        </g>
      )}
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const cards: { x: number; y: number; s: number; e: number; head: string; kind: MiniKind }[] = [
    { x: 20, y: 130, s: L[0], e: L[1], head: 'A · 36', kind: 'quarter' },
    { x: 960, y: 130, s: L[1], e: L[2], head: 'C · 72', kind: 'mid' },
    { x: 20, y: 440, s: L[2], e: INF, head: 'B · 64', kind: 'gap2' },
    { x: 960, y: 440, s: L[2], e: INF, head: 'E · 100', kind: 'gap1' },
  ];
  const op = (i: number) => {
    const c = cards[i];
    const lit = (f >= c.s && f < c.e) || (i >= 2 && f >= L[3]);
    return lit ? 1 : 0.5;
  };
  const brk = w(3, 'two');
  return (
    <>
      {cards.map((c, i) => (
        <div key={i}>
          <Card x={c.x} y={c.y} w={920} h={290} start={c.s} op={op(i)} />
          <div style={{ opacity: op(i) }}>
            <Label x={c.x + 330} y={c.y + 18} center={false} start={c.s + 2} size={56} weight={900} color={RED}>{c.head} ✗</Label>
          </div>
        </div>
      ))}
      <Svg>
        {cards.map((c, i) => <g key={i} opacity={op(i)}><Mini x={c.x + 60} y={c.y + 84} kind={c.kind} start={c.s + 4} bracket={i === 0 ? w(0, 'three') : i === 2 ? brk : i === 3 ? w(3, 'one', 0) : INF} /></g>)}
      </Svg>
      <div style={{ opacity: op(0) }}>
        <EqSplit x={cards[0].x + 330} y={cards[0].y + 90} parts={[[T`6 \times 6`, w(0, 'six')], [T`= 36`, w(0, 'six') + 6]]} />
        <Label x={cards[0].x + 330} y={cards[0].y + 168} center={false} start={w(0, 'quarter')} size={48} color={MUTE}>3 is ¼ of 12</Label>
        <Label x={cards[0].x + 330} y={cards[0].y + 222} center={false} start={w(0, 'puts')} size={48} color={RED}>points too far in</Label>
      </div>
      <div style={{ opacity: op(1) }}>
        <EqSplit x={cards[1].x + 330} y={cards[1].y + 90} parts={[[T`144 \div 2`, w(1, 'half')], [T`= 72`, w(1, 'half', 0, 10)]]} />
        <Label x={cards[1].x + 330} y={cards[1].y + 190} center={false} start={w(1, 'joined')} size={48} color={RED}>midpoints, not ours</Label>
      </div>
      <div style={{ opacity: op(2) }}>
        <EqSplit x={cards[2].x + 330} y={cards[2].y + 100} parts={[[T`8 \times 8`, w(2, 'eight')], [T`= 64`, w(2, 'eight', 0, 8)]]} />
      </div>
      <div style={{ opacity: op(3) }}>
        <EqSplit x={cards[3].x + 330} y={cards[3].y + 100} parts={[[T`10 \times 10`, w(2, 'ten')], [T`= 100`, w(2, 'ten', 0, 8)]]} />
      </div>
      <Chip x={960} y={760} center start={w(3, 'ours')} color={OK} size={52}>ours: 1.5</Chip>
    </>
  );
};

// ---------- variant ----------
const VariantFig: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const v = VV;
  const f = useCurrentFrame();
  const [lx, ly] = P(v, 12, 0);
  return (
    <>
      <Partial v={v} s={24} fillSquare start={start} />
      <Svg>
        <Corners v={v} s={24} start={start} />
        <St x={lx} y={ly + 56} start={start}>24</St>
      </Svg>
      <div style={{ opacity: ease(f, start, 10) }} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const nb = wf(scene, 0, 'four');
  return (
    <>
      <VariantFig />
      <Label x={1440} y={250} start={nb} size={200} weight={900} color={TEAL}>× 4</Label>
      <Label x={1440} y={490} start={nb + 4} size={60} weight={800}>one circle per side</Label>
      <Chip x={880} y={640} start={wf(scene, 1, 'area')} color={VIO} soft size={52}>Area of the middle quadrilateral?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantFig />
    <Label x={900} y={250} center={false} w={460} start={0} size={60} weight={900} color={VIO}>Area of the middle quadrilateral?</Label>
    <Label x={900} y={560} center={false} start={0} size={60} weight={800} color={TEAL}>× 4 circles</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = V2;
  const s = 24;
  const cs = circles(s);
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const e = lineEnd(scene, 3);
  const D = P(v, 0, s), B = P(v, s, 0), Pp = P(v, 3, 21), M = P(v, 12, 24);
  const RX = 1000;
  const fill = ease(f, L3, 10);
  const [i0x, i0y] = P(v, 3, 21), [i1x, i1y] = P(v, 21, 3);
  const fin = f >= L2;
  return (
    <>
      <Svg>
        <Tile v={v} s={s} />
        <Circ v={v} c={cs[0].c} r={cs[0].r} color={TEAL} deg={cs[0].deg} fillOp={0.05} />
        {[1, 2, 3].map((k) => <Circ key={k} v={v} c={cs[k].c} r={cs[k].r} color={cs[k].color} deg={cs[k].deg} start={w(2, "square's")} drawDur={20} fillOp={0.04} />)}
        <SquareLine v={v} s={s} />
        <Corners v={v} s={s} />
        <Seg a={D} b={B} color={INK} w={4} start={0} dur={10} />
        <Dot at={Pp} start={0} />
        <Dot at={B} start={0} />
        <Dot at={M} start={0} color={OK} />
        <Seg a={D} b={M} color={OK} w={11} start={w(0, 'd')} dur={12} />
        <St x={(D[0] + M[0]) / 2} y={D[1] - 56} start={w(0, 'twelve')} color={OK}>12</St>
        {[[3, 3], [21, 3], [21, 21]].map(([X, Y], i) => <Dot key={i} at={P(v, X, Y)} start={L2 + 4 + i * 4} />)}
        <rect x={i0x} y={i0y} width={i1x - i0x} height={i1y - i0y} fill={OK} fillOpacity={0.4 * fill} stroke={fill > 0.5 ? OK : INK} strokeWidth={6} strokeDasharray={fill > 0.5 ? undefined : '16 12'} opacity={ease(f, L2 + 14, 12)} />
        <Brk a={P(v, 0, 21)} b={P(v, 3, 21)} start={w(1, 'x')} end={INF} color={AMB} />
        <Brk a={P(v, 3, 24)} b={P(v, 3, 21)} start={w(1, 'x')} end={INF} color={AMB} />
        <St x={P(v, 0, 21)[0] - 12} y={P(v, 0, 21)[1] + 16} anchor="end" start={w(1, 'three')} color={AMB}>3</St>
        <St x={P(v, 0, 24)[0] + 70} y={P(v, 0, 24)[1] - 24} start={w(1, 'three')} color={AMB}>3</St>
        {fin && <St x={(i0x + i1x) / 2} y={i0y + 70} start={w(2, 'eighteen')} color={OK}>18</St>}
      </Svg>
      <Eq x={RX} y={170} start={w(0, 'd', 1)} tex={T`${col(AMB, 'DP')} \times ${col(VIO, 'DB')} = ${col(OK, 'DM')}^2`} />
      <Eq x={RX} y={255} start={w(0, 'one')} tex={T`${col(OK, 'DM')}^2 = 144`} />
      <Eq x={RX} y={355} start={w(1, 'x')} tex={T`x\sqrt{2} \times 24\sqrt{2} = 48x`} />
      <Eq x={RX} y={440} start={w(1, 'so')} tex={T`48x = 144`} />
      <Eq x={RX} y={525} start={w(1, 'three')} tex={T`x = 3`} color={OK} />
      <EqSplit x={RX} y={640} parts={[[T`24`, w(2, 'twenty-four')], [T`{}- 6`, w(2, 'minus')], [T`= 18`, w(2, 'eighteen')]]} />
      <Confetti x={1640} y={720} start={e} seed={9} />
      <Badge x={1640} y={720} value="324" start={e} />
      <Chime start={e} />
    </>
  );
};

// ---------- recap ----------
const FoldIcon: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={200} height={200} viewBox="0 0 200 200" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 12) }}>
      <rect x="20" y="20" width="160" height="160" fill="#fff" stroke={INK} strokeWidth="6" />
      <circle cx="100" cy="132" r="64" fill="none" stroke={TEAL} strokeWidth="6" />
      <circle cx="132" cy="100" r="64" fill="none" stroke={VIO} strokeWidth="6" />
      <line x1="180" y1="20" x2="20" y2="180" stroke={INK} strokeWidth="5" strokeDasharray="12 9" transform="scale(1,1) translate(0,0)" />
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <FoldIcon x={140} y={290} start={wf(scene, 0, 'when')} />
      <Label x={400} y={190} center={false} w={1360} start={wf(scene, 0, 'when')} end={L2} size={64} weight={900}>
        A fold or a turn that swaps two circles keeps their crossings.
      </Label>
      <Label x={400} y={420} center={false} w={1360} start={wf(scene, 0, 'look')} end={L2} size={64} weight={900} color={TEAL}>
        Look for the symmetry first!
      </Label>
      <SignOff start={at(scene, 1, 0.1)} text="Compass time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-circle': Circle1,
  'sol1-fold': Fold,
  'sol1-point': PointScene,
  'sol1-square': SquareScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): four circles drawn OFF-scale (radius 0.55 x side) in their colours, a "?" in the middle. No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 330, ox = 165, oy = 445, r = 0.55 * s, h = Math.sqrt(r * r - (s / 2) ** 2);
  const defs: [number, number, string][] = [[s / 2, h, TEAL], [s - h, s / 2, VIO], [s / 2, s - h, AMB], [h, s / 2, SKY]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where Do', 'They', <span key="u" style={{ color: RED }}>Cross?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <rect x={ox} y={oy - s} width={s} height={s} fill="#fff" />
        {defs.map(([X, Y, c], i) => (
          <circle key={i} cx={ox + X} cy={oy - Y} r={r} fill={c} fillOpacity={0.1} stroke={c} strokeWidth={9} />
        ))}
        <rect x={ox} y={oy - s} width={s} height={s} fill="none" stroke={INK} strokeWidth={8} />
        <text x={ox + s / 2} y={oy - s / 2 + 52} fontSize={170} fontWeight={900} fill={VIO} textAnchor="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
