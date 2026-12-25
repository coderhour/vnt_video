import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-laser-through-the-box';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the curves
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const AMB = '#f59e0b'; // crossing dots

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

type Stages = [number, string][];
/** One equation. `stages` swap the TeX in place at the given frames. */
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number; both?: boolean }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6, both = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = (px: number, py: number, a: number) => `${px - 22 * Math.cos(a + 0.5)},${py - 22 * Math.sin(a + 0.5)} ${px},${py} ${px - 22 * Math.cos(a - 0.5)},${py - 22 * Math.sin(a - 0.5)}`;
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={head(ex, ey, ang)} />}
        {both && p > 0.9 && <polyline points={head(x1, y1, ang + Math.PI)} />}
      </g>
    </Ov>
  );
};

/** ✓ / ✗ disc, centred on (x, y). */
const MarkDisc: React.FC<{ x: number; y: number; ok: boolean; start: number; r?: number }> = ({ x, y, ok, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, transform: `scale(${s})` }}>
      <svg width={2 * r} height={2 * r} viewBox="-30 -30 60 60">
        <circle r={29} fill={ok ? OK : RED} />
        {ok ? <path d="M-14 1 L-5 10 L14 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
      </svg>
    </div>
  );
};

/** A red strike through a block (drawn left to right). */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: color, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};
const popAt = (f: number, st: number) => (f >= st ? pop(f, st) : 0);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Chip that sits in a flex row (not absolutely placed). */
const Pc: React.FC<{ start: number; color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ start, color, soft = false, size = 48, children }) => {
  const f = useCurrentFrame();
  const p = popAt(f, start);
  return (
    <div style={{ transform: `scale(${p})`, opacity: p > 0 ? 1 : 0, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '2px 24px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const PcRow: React.FC<{ x: number; y: number; gap?: number; children: React.ReactNode }> = ({ x, y, gap = 16, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center' }}>{children}</div>
);

/** Big green answer badge with chime at `start` (the end of its line). */
const Badge: React.FC<{ x: number; y: number; r: number; start: number; size: number; children: React.ReactNode }> = ({ x, y, r, start, size, children }) => {
  const f = useCurrentFrame();
  const s = popAt(f, start);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

/** Chip centre y -> top, so chips of different sizes share a baseline. */
const cyTop = (cy: number, size: number) => cy - (0.68 * size + 10);


const BLU = '#3b82f6';
const PUR = '#7b61ff';
const ORG = AMB;
const tc = (col: string, s: string) => T`\textcolor{${col}}{${s}}`;
const O = (s: string) => tc(ORG, s);
const B = (s: string) => tc(BLU, s);
const P = (s: string) => tc(PUR, s);

// ---------- the box (one oblique projection for the whole video) ----------
type G = { s: number; x0: number; y0: number };
type Dm = { L: number; D: number; H: number };
const MG: G = { s: 44, x0: 180, y0: 640 };
const MD: Dm = { L: 15, D: 10, H: 6 };
const VG: G = { s: 62, x0: 180, y0: 700 };
const VD: Dm = { L: 9, D: 6, H: 4 };
const pj = (g: G, l: number, d: number, h: number): [number, number] => [g.x0 + g.s * (l + 0.5 * d), g.y0 - g.s * (h + 0.3 * d)];
const pp = (g: G, a: [number, number, number][]) => a.map(([l, d, h]) => pj(g, l, d, h).join(',')).join(' ');
const ln = (g: G, a: [number, number, number], b: [number, number, number]) => {
  const [x1, y1] = pj(g, ...a);
  const [x2, y2] = pj(g, ...b);
  return { x1, y1, x2, y2 };
};

const BoxG: React.FC<{ g: G; dm: Dm; grid?: number; sw?: number }> = ({ g, dm, grid = 1, sw = 3 }) => {
  const { L, D, H } = dm;
  const gl: React.ReactNode[] = [];
  for (let i = 0; i <= L; i++) {
    gl.push(<line key={`fa${i}`} {...ln(g, [i, 0, 0], [i, 0, H])} />, <line key={`ta${i}`} {...ln(g, [i, 0, H], [i, D, H])} />);
  }
  for (let h = 0; h <= H; h++) gl.push(<line key={`fb${h}`} {...ln(g, [0, 0, h], [L, 0, h])} />, <line key={`rb${h}`} {...ln(g, [L, 0, h], [L, D, h])} />);
  for (let d = 0; d <= D; d++) gl.push(<line key={`tb${d}`} {...ln(g, [0, d, H], [L, d, H])} />, <line key={`ra${d}`} {...ln(g, [L, d, 0], [L, d, H])} />);
  return (
    <g>
      <polygon points={pp(g, [[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]])} fill="rgba(123,97,255,0.06)" />
      <polygon points={pp(g, [[0, 0, H], [L, 0, H], [L, D, H], [0, D, H]])} fill="rgba(12,194,129,0.07)" />
      <polygon points={pp(g, [[L, 0, 0], [L, D, 0], [L, D, H], [L, 0, H]])} fill="rgba(59,130,246,0.07)" />
      <g stroke="#b9bfcc" strokeWidth={1.6} opacity={grid}>{gl}</g>
      <g stroke="#9aa2b4" strokeWidth={sw} strokeDasharray="10 9" fill="none">
        <line {...ln(g, [0, D, 0], [0, 0, 0])} />
        <line {...ln(g, [0, D, 0], [L, D, 0])} />
        <line {...ln(g, [0, D, 0], [0, D, H])} />
      </g>
      <g stroke="#6b7285" strokeWidth={sw} fill="none" strokeLinejoin="round">
        <polygon points={pp(g, [[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]])} />
        <polygon points={pp(g, [[0, 0, H], [L, 0, H], [L, D, H], [0, D, H]])} />
        <polygon points={pp(g, [[L, 0, 0], [L, D, 0], [L, D, H], [L, 0, H]])} />
      </g>
    </g>
  );
};

/** Beam position at fraction t of the trip. */
const bp = (g: G, dm: Dm, t: number) => pj(g, dm.L * t, dm.D * t, dm.H * t);

/** The laser from START to fraction p of the trip (`ext` = how far it sticks out past both ends). */
const Laser: React.FC<{ g: G; dm: Dm; p?: number; ext?: number; w?: number; op?: number }> = ({ g, dm, p = 1, ext = 0, w = 6, op = 1 }) => {
  if (p <= 0) return null;
  const t0 = -ext, t1 = -ext + (1 + 2 * ext) * p;
  const [x1, y1] = bp(g, dm, t0);
  const [x2, y2] = bp(g, dm, t1);
  const [sx, sy] = bp(g, dm, 0);
  const [fx, fy] = bp(g, dm, 1);
  return (
    <g opacity={op}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GRN} strokeWidth={w} strokeLinecap="round" />
      <circle cx={sx} cy={sy} r={9} fill={GRN} stroke="#fff" strokeWidth={3} />
      {p >= 0.999 && <circle cx={fx} cy={fy} r={9} fill={GRN} stroke="#fff" strokeWidth={3} />}
    </g>
  );
};

/** A light point riding the beam at fraction t. */
const Rider: React.FC<{ g: G; dm: Dm; t: number; r?: number }> = ({ g, dm, t, r = 15 }) => {
  const [x, y] = bp(g, dm, t);
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.1} fill="rgba(12,194,129,0.25)" />
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={GRN} strokeWidth={6} />
    </g>
  );
};

/** A flat sheet (one wall) across the box. axis l = across the 15 side. */
const Sheet: React.FC<{ g: G; dm: Dm; axis: 'l' | 'd' | 'h'; k: number; color: string; op?: number }> = ({ g, dm, axis, k, color, op = 1 }) => {
  const { L, D, H } = dm;
  const a: [number, number, number][] = axis === 'l' ? [[k, 0, 0], [k, D, 0], [k, D, H], [k, 0, H]] : axis === 'd' ? [[0, k, 0], [L, k, 0], [L, k, H], [0, k, H]] : [[0, 0, k], [L, 0, k], [L, D, k], [0, D, k]];
  return <polygon points={pp(g, a)} fill={color} fillOpacity={0.2 * op} stroke={color} strokeWidth={4} strokeOpacity={op} strokeLinejoin="round" />;
};

/** Sheets at k = 1..n-1 that land one after another from `start`, all gone at `end`. */
const Sheets: React.FC<{ g: G; dm: Dm; axis: 'l' | 'd' | 'h'; color: string; start: number; end: number; span: number }> = ({ g, dm, axis, color, start, end, span }) => {
  const f = useCurrentFrame();
  const n = axis === 'l' ? dm.L : axis === 'd' ? dm.D : dm.H;
  if (f < start || f >= end) return null;
  const out = 1 - ease(f, end - 10, 10);
  return (
    <>
      {Array.from({ length: n - 1 }, (_, i) => i + 1).map((k) => {
        const st = start + ((k - 1) / Math.max(1, n - 2)) * span;
        return <Sheet key={k} g={g} dm={dm} axis={axis} k={k} color={color} op={ease(f, st, 8) * out} />;
      })}
    </>
  );
};

/** Side labels: 15 under the front bottom edge, 6 left of the front left edge, 10 beside the slanted edge. */
const SideLabels: React.FC<{ g: G; dm: Dm; start: number; size?: number; bump?: [number, number, number] }> = ({ g, dm, start, size = 48, bump = [-999, -999, -999] }) => {
  const f = useCurrentFrame();
  const [lx, ly] = pj(g, dm.L / 2, 0, 0);
  const [hx, hy] = pj(g, 0, 0, dm.H / 2);
  const [dx, dy] = pj(g, dm.L, dm.D / 2, 0);
  const bs = (b: number) => 1 + 0.4 * interpolate(f, [b, b + 6, b + 22], [0, 1, 0], clamp);
  const lab = (x: number, y: number, txt: number, col: string, b: number, anchor: string) => (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${anchor}) scale(${bs(b)})`, fontSize: size, fontWeight: 900, color: col, opacity: ease(f, start, 12), whiteSpace: 'nowrap' }}>{txt}</div>
  );
  return (
    <>
      {lab(lx, ly + 12, dm.L, PUR, bump[0], '-50%, 0')}
      {lab(hx - 22, hy, dm.H, ORG, bump[2], '-100%, -50%')}
      {lab(dx + 24, dy - 4, dm.D, BLU, bump[1], '0, -10%')}
    </>
  );
};

const ChoiceCol: React.FC<{ x: number; y: number; show: (i: number) => number; size?: number; gap?: number }> = ({ x, y, show, size = 60, gap = 14 }) => {
  const f = useCurrentFrame();
  const CHS = ['16', '19', '22', '25', '31'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap }}>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: C.card, border: '4px solid #e3e6ee', borderRadius: 18, padding: '2px 28px', fontWeight: 900, fontSize: size, width: 260, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: MUT, fontSize: size * 0.62, marginRight: 18 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};
const Card: React.FC<{ w?: number }> = ({ w = 1800 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 60, top: 120, width: w, height: 720, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }} />;
};

const PROMPT = 'A 6 by 10 by 15 box is built from unit cubes. A straight segment joins one corner of the box to the opposite corner. ';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const lp = interpolate(f, [S(0, 0.5), S(0, 0.88)], [0, 1], clamp);
  const grid = 1 - 0.75 * ease(f, S(1, 0), 20);
  return (
    <>
      <Ov>
        <BoxG g={MG} dm={MD} grid={grid} />
        <Laser g={MG} dm={MD} p={lp} />
      </Ov>
      <E x={180} y={110} tex={T`6\times10\times15=900`} start={S(0, 0.04)} size={64} />
      <Chip x={1150} y={380} start={S(1, 0.15)} color={VIO} soft size={54}>misses more than 850</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g: G = { s: 34, x0: 170, y0: 700 };
  return (
    <>
      <Card />
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, fontSize: 52, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
        {PROMPT}Through the <Mark on={S(2, 0.3)}>inside</Mark> of how many unit cubes does it pass?
      </div>
      <Ov>
        <BoxG g={g} dm={MD} grid={0.7} sw={2.5} />
        <Laser g={g} dm={MD} p={interpolate(f, [S(1, 0.25), S(1, 0.8)], [0, 1], clamp)} w={5} />
      </Ov>
      <SideLabels g={g} dm={MD} start={4} bump={[S(0, 0.78), S(0, 0.52), S(0, 0.2)]} />
      <ChoiceCol x={1150} y={368} show={(i) => 10 + i * 3} size={50} gap={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const pt = interpolate(f, [S(1, 0.25), S(1, 0.85)], [0, 1], clamp);
  const showPt = f >= S(1, 0.25) && f < S(2, 0);
  return (
    <>
      <Ov>
        <BoxG g={MG} dm={MD} grid={0.4} />
        <Laser g={MG} dm={MD} />
        {showPt && <Rider g={MG} dm={MD} t={pt} />}
        {/* left close-up: the beam goes through the inside */}
        <g opacity={ease(f, S(2, 0.05), 10)}>
          <rect x={1180} y={330} width={240} height={240} fill="rgba(12,194,129,0.14)" stroke="#6b7285" strokeWidth={5} />
          <line x1={1150} y1={560} x2={1450} y2={360} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        </g>
        {/* right close-up: the beam only touches a corner point */}
        <g opacity={ease(f, S(3, 0.05), 10)}>
          <rect x={1560} y={330} width={240} height={240} fill="#fff" stroke="#6b7285" strokeWidth={5} />
          <line x1={1490} y1={400} x2={1630} y2={260} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
          <circle cx={1560} cy={330} r={9} fill={RED} />
        </g>
      </Ov>
      <Label x={1300} y={600} start={S(2, 0.5)} size={50} color={OK} center>counts</Label>
      <MarkDisc x={1300} y={690} ok start={S(2, 0.5)} />
      <Label x={1680} y={600} start={S(3, 0.5)} size={50} color={RED} center>{`doesn't count`}</Label>
      <MarkDisc x={1680} y={690} ok={false} start={S(3, 0.5)} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <Card w={1180} />
    {children}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => {
  const g: G = { s: 26, x0: 130, y0: 700 };
  return (
    <Pause scene={scene}>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1080, fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>{PROMPT}Through the inside of how many unit cubes does it pass?</div>
      <Ov>
        <BoxG g={g} dm={MD} grid={0.7} sw={2.5} />
        <Laser g={g} dm={MD} w={5} />
      </Ov>
      <SideLabels g={g} dm={MD} start={-30} size={48} />
      <ChoiceCol x={880} y={400} show={() => -30} size={48} gap={6} />
    </Pause>
  );
};

// ---------- solution 1: count the walls ----------
const Cube1: React.FC<{ g: G; op: number }> = ({ g, op }) => (
  <g opacity={op} fill="rgba(12,194,129,0.45)" stroke={GRN} strokeWidth={3} strokeLinejoin="round">
    <polygon points={pp(g, [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]])} />
    <polygon points={pp(g, [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]])} />
    <polygon points={pp(g, [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]])} />
  </g>
);
const Slab: React.FC<{ g: G; dm: Dm; k: number; op: number }> = ({ g, dm, k, op }) => (
  <g fill={ORG} fillOpacity={0.32 * op}>
    <polygon points={pp(g, [[0, 0, k], [dm.L, 0, k], [dm.L, 0, k + 1], [0, 0, k + 1]])} />
    <polygon points={pp(g, [[dm.L, 0, k], [dm.L, dm.D, k], [dm.L, dm.D, k + 1], [dm.L, 0, k + 1]])} />
    {k === dm.H - 1 && <polygon points={pp(g, [[0, 0, dm.H], [dm.L, 0, dm.H], [dm.L, dm.D, dm.H], [0, dm.D, dm.H]])} />}
  </g>
);

const Sol1Walls: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const slabOp = ease(f, S(2, 0.1), 10) * (1 - ease(f, S(2, 0.5), 10));
  const pt = interpolate(f, [S(4, 0.15), S(4, 0.85)], [0, 1], clamp);
  return (
    <>
      <Ov>
        <BoxG g={MG} dm={MD} grid={0.25} />
        <Laser g={MG} dm={MD} />
        <Cube1 g={MG} op={ease(f, S(0, 0.55), 10)} />
        {[0, 1, 2, 3, 4, 5].filter((k) => k % 2 === 0).map((k) => <Slab key={k} g={MG} dm={MD} k={k} op={slabOp} />)}
        <Sheet g={MG} dm={MD} axis="l" k={1} color={PUR} op={ease(f, S(1, 0.3), 8) * (1 - ease(f, S(1, 0.75), 10))} />
        <Sheets g={MG} dm={MD} axis="h" color={ORG} start={S(2, 0.5)} end={S(3, 0)} span={30} />
        <Sheets g={MG} dm={MD} axis="d" color={BLU} start={S(3, 0.02)} end={S(3, 0.46)} span={40} />
        <Sheets g={MG} dm={MD} axis="l" color={PUR} start={S(3, 0.5)} end={S(4, 0)} span={50} />
        {f >= S(4, 0.15) && f < S(5, 0) && <Rider g={MG} dm={MD} t={pt} />}
      </Ov>
      <SideLabels g={MG} dm={MD} start={0} />
      <Chip x={300} y={170} start={S(1, 0.3)} end={S(2, 0)} color={PUR} soft size={50} center>wall</Chip>
      <Chip x={1150} y={700} start={S(4, 0.2)} end={S(5, 0)} color={GRN} soft size={52}>every wall, once</Chip>
      <E x={1250} y={125} tex="1" start={S(0, 0.55)} size={76} color={OK} />
      <E x={1250} y={225} tex={T`+\,5`} start={S(2, 0.9)} size={76} color={ORG} />
      <E x={1250} y={325} tex={T`+\,9`} start={S(3, 0.42)} size={76} color={BLU} />
      <E x={1250} y={425} tex={T`+\,14`} start={S(3, 0.9)} size={76} color={PUR} />
      <E x={1150} y={590} tex={T`1+5+9+14=29`} start={S(5, 0.2)} size={58} />
      <Chip x={1760} y={596} start={S(5, 0.75)} color={VIO} size={56}>?</Chip>
    </>
  );
};

// ---------- the plus-sign close-up ----------
const Plus: React.FC<{ cx: number; cy: number; k?: number; beam: number; walls?: number; lit?: number; touched?: number; pulse?: number; op?: number }> = ({ cx, cy, k = 1, beam, walls = 1, lit = 0, touched = 0, pulse = 0, op = 1 }) => {
  const q = 220;
  const sq = (x: number, y: number, fill: string, key: string) => <rect key={key} x={x} y={y} width={q} height={q} fill={fill} stroke="#9aa2b4" strokeWidth={4} />;
  const bx0 = -240, by0 = 144;
  const fr = Math.min(beam, 2) / 2;
  const wb = 6 + 8 * pulse;
  return (
    <g transform={`translate(${cx},${cy}) scale(${k})`} opacity={op}>
      {sq(-q, 0, '#fff', 'll')}
      {sq(0, -q, `rgba(12,194,129,${0.28 * lit})`, 'ur')}
      {sq(-q, -q, `rgba(138,145,160,${0.18 * touched})`, 'ul')}
      {sq(0, 0, `rgba(138,145,160,${0.18 * touched})`, 'lr')}
      <line x1={-250 * walls} y1={0} x2={250 * walls} y2={0} stroke={ORG} strokeWidth={wb} strokeLinecap="round" />
      <line x1={0} y1={-250 * walls} x2={0} y2={250 * walls} stroke={BLU} strokeWidth={wb} strokeLinecap="round" />
      <line x1={bx0} y1={by0} x2={bx0 + 480 * fr} y2={by0 - 288 * fr} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
      {beam > 0 && <circle cx={0} cy={0} r={10 + 12 * pulse} fill="#fff" stroke={GRN} strokeWidth={6} />}
    </g>
  );
};

const Sol1Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const outAt = S(2, 0.08);
  const shrink = 1 - ease(f, outAt, 14);
  const centre = ease(f, S(0, 0.25), 24);
  const beamFull = centre >= 1 ? 1 + ease(f, S(0, 0.7), 20) : centre;
  const flash = interpolate(f, [S(0, 0.78), S(0, 0.86), S(0, 0.97)], [0, 1, 0], clamp);
  const wp = interpolate(f, [S(1, 0.08), S(1, 0.14), S(1, 0.28)], [0, 1, 0], clamp);
  const tp = ease(f, S(2, 0.45), 40);
  const tx = 330 + 1440 * tp;
  return (
    <>
      <Ov>
        <Plus cx={800} cy={430} k={shrink} beam={beamFull} lit={ease(f, S(1, 0.45), 10)} touched={ease(f, S(1, 0.7), 10)} pulse={Math.max(flash, wp)} op={shrink} />
        {f >= outAt && (
          <g opacity={ease(f, outAt + 8, 10)}>
            <line x1={330} y1={450} x2={330 + 1440 * tp} y2={450} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
            <circle cx={330} cy={450} r={12} fill={GRN} stroke="#fff" strokeWidth={4} />
            <circle cx={1770} cy={450} r={12} fill={GRN} stroke="#fff" strokeWidth={4} />
            {tp > 0 && tp < 1 && <circle cx={tx} cy={450} r={15} fill="#fff" stroke={GRN} strokeWidth={6} />}
          </g>
        )}
      </Ov>
      <Win from={S(1, 0.08)} to={outAt}>
        <Chip x={1100} y={220} start={S(1, 0.08)} color={VIO} soft size={54}>2 walls</Chip>
        <Chip x={1100} y={330} start={S(1, 0.45)} color={OK} size={54}>1 new cube</Chip>
        <Label x={690} y={285} start={S(1, 0.7)} size={48} color={MUT} center>only</Label>
        <Label x={690} y={337} start={S(1, 0.7)} size={48} color={MUT} center>touched</Label>
        <Label x={910} y={505} start={S(1, 0.7)} size={48} color={MUT} center>only</Label>
        <Label x={910} y={557} start={S(1, 0.7)} size={48} color={MUT} center>touched</Label>
      </Win>
      <Label x={330} y={500} start={S(2, 0.5)} size={50} color={MUT} center>START</Label>
      <Label x={1770} y={500} start={S(2, 0.5)} size={50} color={MUT} center>FINISH</Label>
    </>
  );
};

// ---------- the trip track (Figure 2) ----------
const TX = (t: number) => 330 + 1440 * t;
const ROWY = [320, 410, 500];
const ROWC = [ORG, BLU, PUR];
const Tick: React.FC<{ x: number; row: number; start: number; op?: number; h?: number }> = ({ x, row, start, op = 1, h = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return <rect x={x - 3} y={ROWY[row] - (h / 2) * p} width={6} height={h * p} rx={3} fill={ROWC[row]} opacity={op} />;
};
const Track: React.FC<{ y?: number; start?: number; end?: number }> = ({ y = 240, start = -20, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  return (
    <g opacity={fade(f, start, end)}>
      <line x1={330} y1={y} x2={330 + 1440 * p} y2={y} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
      <circle cx={330} cy={y} r={12} fill={GRN} stroke="#fff" strokeWidth={4} />
      {p >= 1 && <circle cx={1770} cy={y} r={12} fill={GRN} stroke="#fff" strokeWidth={4} />}
    </g>
  );
};
const RowLabels: React.FC<{ names: string[]; start: number }> = ({ names, start }) => (
  <>
    {names.map((n, i) => <Label key={n} x={40} y={ROWY[i] - 30} start={start} size={48} color={ROWC[i]} weight={900}>{n}</Label>)}
  </>
);
/** Ring around the ticks of rows r1 and r2 (a thin link when a row lies between them). */
const Ring: React.FC<{ x: number; r1: number; r2: number; start: number; beat?: number }> = ({ x, r1, r2, start, beat = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start) * (1 + 0.25 * beat);
  const one = (a: number, b: number, k: string) => (
    <rect key={k} x={x - 24} y={ROWY[a] - 38} width={48} height={ROWY[b] - ROWY[a] + 76} rx={22} fill="none" stroke="#333" strokeWidth={5 + 3 * beat} />
  );
  return (
    <g transform={`translate(${x},${(ROWY[r1] + ROWY[r2]) / 2}) scale(${s}) translate(${-x},${-(ROWY[r1] + ROWY[r2]) / 2})`}>
      {r2 - r1 === 1 ? one(r1, r2, 'a') : (
        <>
          {one(r1, r1, 'a')}
          {one(r2, r2, 'b')}
          <line x1={x} x2={x} y1={ROWY[r1] + 38} y2={ROWY[r2] - 38} stroke="#333" strokeWidth={3} strokeDasharray="6 6" />
        </>
      )}
    </g>
  );
};
const Guide: React.FC<{ x: number; row: number; start: number; end?: number; y2?: number }> = ({ x, row, start, end = INF, y2 = 570 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <line x1={x} x2={x} y1={ROWY[row] + 30} y2={y2} stroke={ROWC[row]} strokeWidth={3} strokeDasharray="3 8" opacity={0.7 * fade(f, start, end)} strokeLinecap="round" />;
};
const OT = [570, 810, 1050, 1290, 1530];
const BT = [474, 618, 762, 906, 1050, 1194, 1338, 1482, 1626];
const PT = [426, 522, 618, 714, 810, 906, 1002, 1098, 1194, 1290, 1386, 1482, 1578, 1674];

const Sol1Match: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const rings: [number, number, number, number][] = [ // x, r1, r2, line/frac
    [618, 1, 2, 2], [810, 0, 2, 3], [906, 1, 2, 2], [1050, 0, 1, 1], [1194, 1, 2, 2], [1290, 0, 2, 3], [1482, 1, 2, 2],
  ];
  const f = useCurrentFrame();
  const ringStart = (x: number) => (x === 1050 ? S(1, 0.55) : [618, 906, 1194, 1482].includes(x) ? S(2, 0.5) : S(3, 0.5));
  const beat = (k: number) => interpolate(f, [S(4, 0.1 + k * 0.1), S(4, 0.15 + k * 0.1), S(4, 0.25 + k * 0.1)], [0, 1, 0], clamp);
  const FR = (n: number, d: number) => T`\dfrac{${n}}{${d}}`;
  return (
    <>
      <Ov>
        <Track start={-20} />
        {OT.map((x, i) => <Tick key={`o${x}`} x={x} row={0} start={S(0, 0.05 + i * 0.07)} />)}
        {BT.map((x, i) => <Tick key={`b${x}`} x={x} row={1} start={S(0, 0.5 + i * 0.03)} />)}
        {PT.map((x, i) => <Tick key={`p${x}`} x={x} row={2} start={S(2, 0.04 + i * 0.025)} />)}
        <Guide x={570} row={0} start={S(0, 0.1)} end={S(1, 0)} />
        <Guide x={1530} row={0} start={S(0, 0.38)} end={S(1, 0)} />
        <Guide x={474} row={1} start={S(0, 0.55)} end={S(1, 0)} />
        <Guide x={1626} row={1} start={S(0, 0.74)} end={S(1, 0)} />
        {rings.map(([x, r1, r2], k) => <Ring key={x} x={x} r1={r1} r2={r2} start={ringStart(x)} beat={beat(k)} />)}
      </Ov>
      <RowLabels names={['6 side', '10 side', '15 side']} start={4} />
      <Label x={330} y={165} start={-20} size={48} color={MUT} center>START</Label>
      <Label x={1770} y={165} start={-20} size={48} color={MUT} center>FINISH</Label>
      <Win from={0} to={S(1, 0)}>
        <E x={570} y={570} tex={FR(1, 6)} start={S(0, 0.1)} size={56} center color={ORG} />
        <E x={1530} y={570} tex={FR(5, 6)} start={S(0, 0.38)} size={56} center color={ORG} />
        <E x={474} y={570} tex={T`\dfrac1{10}`} start={S(0, 0.55)} size={56} center color={BLU} />
        <E x={1626} y={570} tex={T`\dfrac9{10}`} start={S(0, 0.74)} size={56} center color={BLU} />
      </Win>
      <Win from={S(1, 0)} to={S(2, 0)}><Label x={1050} y={150} start={S(1, 0.05)} size={50} center>2 divides 6 and 10</Label></Win>
      <Win from={S(2, 0)} to={S(3, 0)}><Label x={1050} y={150} start={S(2, 0.05)} size={50} center>5 divides 10 and 15</Label></Win>
      <Win from={S(3, 0)} to={S(4, 0)}><Label x={1050} y={150} start={S(3, 0.05)} size={50} center>3 divides 6 and 15</Label></Win>
      <Win from={S(4, 0)} to={S(5, 0)}><Label x={1050} y={150} start={S(4, 0.05)} size={50} center>never all three</Label></Win>
      <Win from={S(1, 0.55)} to={S(2, 0)}><E x={1050} y={560} tex={T`\dfrac12=\dfrac36=\dfrac5{10}`} start={S(1, 0.55)} size={52} center /></Win>
      <E x={1050} y={560} tex={T`\dfrac12`} start={S(2, 0)} size={52} center />
      {[1, 2, 3, 4].map((n, i) => <E key={n} x={[618, 906, 1194, 1482][i]} y={705} tex={FR(n, 5)} start={S(2, 0.5 + i * 0.05)} size={52} center color={BLU} />)}
      {[1, 2].map((n, i) => <E key={n} x={[810, 1290][i]} y={560} tex={FR(n, 3)} start={S(3, 0.5 + i * 0.05)} size={52} center color={ORG} />)}
      <E x={60} y={600} stages={[[S(1, 0.55), '1'], [S(2, 0.5), T`1+4`], [S(3, 0.5), T`1+4+2`], [S(5, 0.2), T`1+4+2=7`]]} size={64} />
      <E x={60} y={700} stages={[[S(6, 0.1), T`29-7=`], [S(6, 0.8), T`29-7=22`]]} size={64} />
      <Badge x={1660} y={690} r={110} start={S(6, 0.92)} size={72}>C · 22</Badge>
    </>
  );
};

// ---------- solution 2: a clock ----------
const Stopwatch: React.FC<{ cx: number; cy: number; sec: number; start: number }> = ({ cx, cy, sec, start }) => {
  const f = useCurrentFrame();
  const R = 150, circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: cx - 190, top: cy - 190, width: 380, height: 380, opacity: ease(f, start, 10) }}>
      <svg width={380} height={380} viewBox="-190 -190 380 380">
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={22} />
        <circle r={R} fill="none" stroke={GRN} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - sec / 30)} transform="rotate(-90)" />
        <text y={-4} fontSize={120} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink} fontFamily="Nunito, sans-serif">{Math.floor(sec)}</text>
        <text y={84} fontSize={52} fontWeight={800} textAnchor="middle" fill={MUT} fontFamily="Nunito, sans-serif">seconds</text>
      </svg>
    </div>
  );
};

const Sol2Clock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g: G = { s: 30, x0: 100, y0: 570 };
  const t = interpolate(f, [S(0, 0.15), S(0, 0.9)], [0, 1], clamp);
  const t5 = interpolate(f, [S(4, 0.1), S(4, 0.8)], [0, 1], clamp);
  const tt = f < S(4, 0.1) ? t : t5;
  return (
    <>
      <Ov>
        <BoxG g={g} dm={MD} grid={0.3} sw={2.5} />
        <Laser g={g} dm={MD} w={5} />
        {tt > 0 && <Rider g={g} dm={MD} t={Math.min(1, tt)} r={11} />}
      </Ov>
      <SideLabels g={g} dm={MD} start={0} size={48} />
      <Stopwatch cx={1400} cy={250} sec={30 * Math.min(1, tt)} start={-5} />
      <E x={100} y={660} tex={T`30=${O('6')}\times5=${B('10')}\times3=${P('15')}\times2`} start={S(1, 0.45)} size={60} />
      <E x={1230} y={410} tex={T`30\div${O('6')}=5`} start={S(2, 0.45)} size={60} />
      <Label x={1230} y={486} start={S(2, 0.7)} size={48} color={ORG}>walls at 5, 10, 15, …</Label>
      <E x={1230} y={530} tex={T`30\div${B('10')}=3`} start={S(3, 0.1)} size={60} />
      <Label x={1230} y={606} start={S(3, 0.25)} size={48} color={BLU}>3, 6, 9, …</Label>
      <E x={1230} y={650} tex={T`30\div${P('15')}=2`} start={S(3, 0.6)} size={60} />
      <Label x={1230} y={726} start={S(3, 0.75)} size={48} color={PUR}>2, 4, 6, …</Label>
      <Chip x={100} y={750} start={S(4, 0.55)} color={VIO} soft size={48}>each cube ↔ the moment the beam leaves it</Chip>
    </>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const NO = [1, 7, 11, 13, 17, 19, 23, 29];
  const noT = [0.04, 0.14, 0.27, 0.38, 0.5, 0.6, 0.7, 0.8];
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const x = 310 + 130 * ((n - 1) % 10), y = 250 + 110 * Math.floor((n - 1) / 10);
        const bars = [[2, PUR], [3, BLU], [5, ORG]].filter(([m]) => n % (m as number) === 0) as [number, string][];
        const bst = S(0, 0.05 + 0.8 * (n / 30));
        const ni = NO.indexOf(n);
        const pale = ni >= 0 ? ease(f, S(1, 0.2), 14) : 0;
        const pk = ni >= 0 && f >= S(2, noT[ni]) ? 1 + 0.18 * interpolate(f, [S(2, noT[ni]), S(2, noT[ni]) + 8, S(2, noT[ni]) + 24], [0, 1, 0], clamp) : 1;
        const strong = ni >= 0 ? ease(f, S(2, noT[ni]), 8) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: 130, height: 110, boxSizing: 'border-box', border: `3px solid ${strong > 0.5 ? RED : '#d6dae4'}`, background: ni >= 0 ? `rgba(239,67,67,${0.1 * pale + 0.18 * strong})` : '#fff', borderRadius: 14, transform: `scale(${pk})`, opacity: ease(f, 2 + n, 8) }}>
            <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: '66px', color: strong > 0.5 ? RED : C.ink }}>{n}</div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, display: 'flex', justifyContent: 'center', gap: 6 }}>
              {bars.map(([m, col]) => <div key={m} style={{ width: 30, height: 12, borderRadius: 6, background: col, transform: `scaleX(${f >= bst ? pop(f, bst) : 0})` }} />)}
            </div>
          </div>
        );
      })}
      <Chip x={1480} y={600} start={S(0, 0.88)} color={GRN} soft size={46}>🏁 finish</Chip>
      <Chip x={310} y={640} start={S(2, 0.9)} color={RED} size={52}>8 numbers</Chip>
      <E x={820} y={635} stages={[[S(3, 0.1), T`30-8=`], [S(3, 0.75), T`30-8=22`]]} size={68} />
      <Chime start={S(3, 0.97)} />
      <Chip x={310} y={750} start={S(4, 0.3)} color={VIO} soft size={48}>30 = smallest number that 6, 10 and 15 all divide</Chip>
    </>
  );
};

// ---------- shortcut ----------
const Shortcut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const postOp = f < S(3, 0.25) ? 1 : 1 - ease(f, S(3, 0.55), 12);
  const post = (x: number) => ROWC.map((c, r) => <rect key={r} x={x - 11} y={ROWY[r] - 36} width={22} height={72} rx={8} fill={c} opacity={postOp * ease(f, S(0, 0.1), 10)} />);
  const tok = (k: number, txt: string, col: string, st: number, size = 66) => <Label key={k} x={330 + 100 * k} y={655} start={st} size={size} color={col} weight={900} center>{txt}</Label>;
  const sg = (r: number, ch: string, st: number, en: number, col: string) => <Label key={`${ch}${r}`} x={1838} y={ROWY[r] - 40} start={st} end={en} size={56} color={col} weight={900} center>{ch}</Label>;
  return (
    <>
      <Ov>
        <Track start={-20} />
        {OT.map((x) => <Tick key={`o${x}`} x={x} row={0} start={-20} op={0.5} />)}
        {BT.map((x) => <Tick key={`b${x}`} x={x} row={1} start={-20} op={0.5} />)}
        {PT.map((x) => <Tick key={`p${x}`} x={x} row={2} start={-20} op={0.5} />)}
        {post(1770)}
        <rect x={1759} y={284} width={22} height={252} rx={8} fill={GRN} opacity={ease(f, S(4, 0.1), 12)} />
      </Ov>
      <RowLabels names={['6 side', '10 side', '15 side']} start={-20} />
      <Label x={330} y={165} start={-20} size={48} color={MUT} center>START</Label>
      <Label x={1770} y={165} start={-20} size={48} color={MUT} center>FINISH</Label>
      <Chip x={1050} y={120} start={S(0, 0.4)} color={GRN} soft size={50} center>finish = an exit too</Chip>
      {sg(0, '+', S(3, 0.05), S(3, 0.45), OK)}{sg(1, '+', S(3, 0.1), S(3, 0.45), OK)}{sg(2, '+', S(3, 0.15), S(3, 0.45), OK)}
      {sg(0, '−', S(3, 0.5), S(3, 0.85), RED)}{sg(1, '−', S(3, 0.55), S(3, 0.85), RED)}{sg(2, '−', S(3, 0.6), S(3, 0.85), RED)}
      <E x={100} y={548} tex={T`${O('6')}+${B('10')}+${P('15')}=31`} start={S(1, 0.35)} size={64} />
      {tok(0, '31', C.ink, S(2, 0.1))}
      {tok(1, '−', C.ink, S(2, 0.15))}{tok(2, '2', MUT, S(2, 0.25))}{tok(3, '−', C.ink, S(2, 0.3))}{tok(4, '5', MUT, S(2, 0.5))}{tok(5, '−', C.ink, S(2, 0.55))}{tok(6, '3', MUT, S(2, 0.75))}
      {tok(7, '=', C.ink, S(2, 0.8))}{tok(8, '21', C.ink, S(2, 0.85))}
      <Label x={330 + 200} y={735} start={S(2, 0.3)} size={48} color={MUT} center>6 &amp; 10</Label>
      <Label x={330 + 400} y={735} start={S(2, 0.55)} size={48} color={MUT} center>10 &amp; 15</Label>
      <Label x={330 + 600} y={735} start={S(2, 0.78)} size={48} color={MUT} center>6 &amp; 15</Label>
      <Label x={1838} y={ROWY[1] - 40} start={S(4, 0.1)} size={56} color={GRN} weight={900} center>+1</Label>
      <E x={1300} y={645} tex={T`21+1=22`} start={S(4, 0.5)} size={68} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const head = (letter: string, n: string, st: number) => <Chip x={110} y={140} start={st} color={RED} size={62}>Choice {letter}: {n}</Chip>;
  const post = (x: number, y: number, op = 1) => <g opacity={op}>{ROWC.map((c, r) => <rect key={r} x={x - 10} y={y + r * 56} width={20} height={48} rx={7} fill={c} />)}</g>;
  return (
    <>
      <Chip x={1500} y={140} start={-20} color={OK} soft size={52}>C · 22</Chip>
      <Win from={0} to={S(1, 0)}>
        {head('E', '31', S(0, 0.05))}
        <E x={110} y={290} tex={T`${O('6')}+${B('10')}+${P('15')}=31`} start={S(0, 0.4)} size={84} color={RED} />
        <Label x={110} y={430} start={S(0, 0.7)} size={52} color={MUT}>matches never taken off</Label>
        <MarkDisc x={1700} y={330} ok={false} start={S(0, 0.5)} r={50} />
      </Win>
      <Win from={S(1, 0)} to={S(2, 0)}>
        {head('D', '25', S(1, 0.05))}
        <E x={110} y={290} tex={T`29-4=25`} start={S(1, 0.4)} size={84} color={RED} />
        <Label x={110} y={430} start={S(1, 0.6)} size={52} color={MUT}>the matches at 1/2 and the thirds are still in</Label>
        <MarkDisc x={1700} y={330} ok={false} start={S(1, 0.5)} r={50} />
      </Win>
      <Win from={S(2, 0)} to={S(4, 0)}>
        {head('B', '19', S(2, 0.05))}
        <E x={110} y={290} tex={T`29-2-5-3=19`} start={S(2, 0.4)} size={84} color={RED} />
        <MarkDisc x={1700} y={330} ok={false} start={S(2, 0.7)} r={50} />
      </Win>
      <Win from={S(3, 0)} to={S(4, 0)}>
        <Ov>{post(150, 470)}</Ov>
        <Label x={200} y={490} start={S(3, 0.25)} size={52} color={RED}>finish: not in the 29</Label>
      </Win>
      <Win from={S(4, 0)} to={INF}>
        {head('A', '16', S(4, 0.05))}
        <E x={110} y={290} tex={T`${O('6')}+${B('10')}`} start={S(4, 0.3)} size={84} color={RED} />
        <E x={430} y={290} tex={T`=16`} start={S(4, 0.4)} size={84} color={RED} />
        <E x={110} y={410} tex={P('15')} start={S(4, 0.5)} size={84} color={MUT} />
        <Strike x={100} y={470} w={130} start={S(4, 0.7)} color={MUT} />
        <Label x={280} y={430} start={S(4, 0.65)} size={52} color={MUT}>the longest side is left out</Label>
        <MarkDisc x={1700} y={330} ok={false} start={S(4, 0.5)} r={50} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Ov>
        <BoxG g={VG} dm={VD} grid={0.6} />
        <Laser g={VG} dm={VD} p={interpolate(f, [S(1, 0.15), S(1, 0.75)], [0, 1], clamp)} />
      </Ov>
      <SideLabels g={VG} dm={VD} start={S(0, 0.3)} />
      <Label x={1080} y={300} start={S(1, 0.1)} w={760} size={58} weight={800}>4 by 6 by 9 box. How many unit cubes does the beam pass through?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g: G = { s: 44, x0: 130, y0: 710 };
  return (
    <Pause scene={scene}>
      <Label x={100} y={170} start={-30} w={1050} size={52} weight={800}>4 by 6 by 9 box. How many unit cubes does the beam pass through?</Label>
      <Ov>
        <BoxG g={g} dm={VD} grid={0.6} sw={2.5} />
        <Laser g={g} dm={VD} w={5} />
      </Ov>
      <SideLabels g={g} dm={VD} start={-30} />
    </Pause>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const t4 = [690, 1050, 1410], t6 = [570, 810, 1050, 1290, 1530], t9 = [490, 650, 810, 970, 1130, 1290, 1450, 1610];
  const pulse = (r: number) => (f >= S(3, 0.1) && f < S(4, 0) ? 0.5 + 0.5 * Math.sin(((f - S(3, 0.1)) / 30) * Math.PI * 4) : 0) * (r === 1 ? 0 : 1);
  return (
    <>
      <E x={100} y={110} tex={T`1+3+5+8=17`} start={S(0, 0.5)} size={68} />
      <Ov>
        <Track start={S(0, 0.55)} />
        {t4.map((x, i) => <Tick key={`o${x}`} x={x} row={0} start={S(0, 0.6 + i * 0.05)} h={56 + 20 * pulse(0)} />)}
        {t6.map((x, i) => <Tick key={`b${x}`} x={x} row={1} start={S(0, 0.7 + i * 0.04)} />)}
        {t9.map((x, i) => <Tick key={`p${x}`} x={x} row={2} start={S(0, 0.8 + i * 0.03)} h={56 + 20 * pulse(2)} />)}
        <Ring x={1050} r1={0} r2={1} start={S(1, 0.55)} />
        <Ring x={810} r1={1} r2={2} start={S(2, 0.55)} />
        <Ring x={1290} r1={1} r2={2} start={S(2, 0.62)} />
      </Ov>
      <RowLabels names={['4 side', '6 side', '9 side']} start={S(0, 0.6)} />
      <Chip x={1050} y={585} start={S(1, 0.6)} end={S(2, 0)} color={VIO} soft size={50} center>quarters and sixths: one half</Chip>
      <Chip x={1050} y={585} start={S(2, 0.6)} end={S(3, 0)} color={VIO} soft size={50} center>sixths and ninths: thirds</Chip>
      <Chip x={1050} y={585} start={S(3, 0.2)} end={S(4, 0)} color={RED} soft size={50} center>4 &amp; 9: no match</Chip>
      <E x={60} y={600} stages={[[S(1, 0.6), T`17-1`], [S(2, 0.6), T`17-1-2`], [S(4, 0.1), T`17-3=`], [S(4, 0.78), T`17-3=14`]]} size={64} />
      <Badge x={1660} y={700} r={100} start={S(4, 0.92)} size={84}>14</Badge>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const small = 1 - ease(f, S(1, 0.02), 12);
  return (
    <>
      <Ov>
        <Plus cx={560} cy={440} k={small * 0.9} beam={2} lit={1} op={small} />
      </Ov>
      <Win from={0} to={S(1, 0)}>
        <Chip x={1010} y={290} start={S(0, 0.3)} color={OK} size={54}>1 wall → 1 new cube</Chip>
        <Chip x={1010} y={440} start={S(0, 0.65)} color={VIO} soft size={54}>2 walls together → still 1</Chip>
      </Win>
      <Label x={100} y={150} start={S(1, 0.1)} size={54}>add the sides − biggest number that divides each pair</Label>
      <E x={100} y={250} tex={T`31-2-5-3=21`} start={S(1, 0.6)} size={72} />
      <Label x={100} y={400} start={S(2, 0.1)} size={54} color={VIO}>+ biggest number that divides all three</Label>
      <E x={100} y={500} tex={T`21+1=22`} start={S(2, 0.6)} size={72} color={OK} />
      <SignOff start={S(3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-walls': Sol1Walls,
  'sol1-double': Sol1Double,
  'sol1-match': Sol1Match,
  'sol2-clock': Sol2Clock,
  'sol2-count': Sol2Count,
  shortcut: Shortcut,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the box with its unit grid and the laser sticking out past both corners. No numbers, ticks, walls or choices.
export const Thumb: React.FC = () => {
  const g: G = { s: 31, x0: 40, y0: 360 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Corner to', <span key="a" style={{ color: RED }}>Corner</span>]}>
      <svg width={680} height={400} viewBox="0 0 680 400" style={{ overflow: 'visible' }}>
        <BoxG g={g} dm={MD} grid={1} sw={4} />
        <Laser g={g} dm={MD} ext={0.07} w={9} />
      </svg>
    </ThumbFrame>
  );
};
void Sequence;
void Audio;
void Pc;
void PcRow;
void cyTop;
void Confetti;
void VIO;
void Arrow;
void popAt;
void clamp01;
