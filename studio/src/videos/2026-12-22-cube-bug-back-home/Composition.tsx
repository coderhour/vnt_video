import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-cube-bug-back-home';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const PNK = '#e0569f';
const MET = '#8d9ab3';
const FAR = '#5b6b8c';
const NEU = '#d5d9e4';
const EDGE = '#b3bbcd';

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const GC = [GRN, VIO, AMB, FAR];

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; glow?: number; scale?: number }> = ({ x, y, w, h, start, color = RED, glow = 0, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: glow > 0 ? `0 0 ${40 * glow}px ${10 * glow}px ${color}55` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8), transform: `scale(${scale})` }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string; size?: number }> = ({ x, y, start, children, color = OK, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

// ---------- the cube graph (cube view, layer view, and the morph between) ----------
const POS: Record<string, [number, number]> = {
  '000': [300, 700], '100': [600, 700], '010': [300, 400], '001': [470, 580],
  '110': [600, 400], '101': [770, 580], '011': [470, 280], '111': [770, 280],
};
const CODES = Object.keys(POS);
const dist = (c: string) => c.split('').filter((b) => b === '1').length;
const ek = (a: string, b: string) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const EDGES: [string, string][] = [];
CODES.forEach((a) => CODES.forEach((b) => { if (a < b && dist(a) + dist(b) >= 0 && [0, 1, 2].filter((i) => a[i] !== b[i]).length === 1) EDGES.push([a, b]); }));
const HIDDEN = new Set(['000-001', '001-101', '001-011']);
const LROW: Record<string, number> = { '000': 0, '100': -1, '010': 0, '001': 1, '110': -1, '101': 0, '011': 1, '111': 0 };

type Layer = { x0: number; dx: number; cy: number; dy: number };
const LAYER: Layer = { x0: 330, dx: 420, cy: 440, dy: 150 };
const layerPos = (c: string, L: Layer): [number, number] => [L.x0 + dist(c) * L.dx, L.cy + LROW[c] * L.dy];

type Bug = { a: string; b: string; p: number };
const Bugicon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <g stroke="#2b2f3a" strokeWidth={4} strokeLinecap="round">
      <path d="M18 26 L6 18 M16 36 L4 36 M18 46 L6 56 M46 26 L58 18 M48 36 L60 36 M46 46 L58 56 M26 12 L22 4 M38 12 L42 4" />
    </g>
    <ellipse cx={32} cy={38} rx={17} ry={21} fill="#2b2f3a" />
    <circle cx={32} cy={16} r={10} fill="#2b2f3a" />
    <circle cx={28} cy={14} r={3.4} fill="#fff" />
    <circle cx={36} cy={14} r={3.4} fill="#fff" />
    <path d="M32 24 V58" stroke="#fff" strokeWidth={2.5} opacity={0.5} />
  </svg>
);

/** Hop along `route`; hop i starts at times[i] and lasts `hop` frames. */
const walk = (f: number, route: string[], times: number[], hop = 16): Bug => {
  if (f < times[0]) return { a: route[0], b: route[0], p: 0 };
  let i = 0;
  times.forEach((t, k) => { if (f >= t && k < route.length - 1) i = k; });
  return { a: route[i], b: route[i + 1], p: ease(f, times[i], hop) };
};
const evenly = (t0: number, dt: number, n: number) => Array.from({ length: n }, (_, i) => t0 + i * dt);

const Graph: React.FC<{
  tx?: number; ty?: number; sc?: number; m?: number; layer?: Layer; w?: number; h?: number;
  colorOf?: (c: string) => string | null; digits?: boolean; r?: number;
  edges?: Record<string, { color: string; w: number }>; bug?: Bug | null; startRing?: boolean; op?: number; bugSize?: number;
}> = ({ tx = 0, ty = 0, sc = 1, m = 0, layer = LAYER, w = 1920, h = 1080, colorOf, digits = false, r = 34, edges = {}, bug = null, startRing = true, op = 1, bugSize = 84 }) => {
  const pos = (c: string): [number, number] => {
    const [cx, cy] = POS[c];
    const [lx, ly] = layerPos(c, layer);
    return [(tx + cx * sc) * (1 - m) + lx * m, (ty + cy * sc) * (1 - m) + ly * m];
  };
  const dash = m < 0.02;
  const bp = bug ? (() => {
    const A = pos(bug.a), B = pos(bug.b);
    return [A[0] + (B[0] - A[0]) * bug.p, A[1] + (B[1] - A[1]) * bug.p - 26 * Math.sin(Math.PI * bug.p)];
  })() : null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: op }}>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        {EDGES.map(([a, b]) => {
          const A = pos(a), B = pos(b);
          return <line key={`${a}${b}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={EDGE} strokeWidth={7 * sc} strokeLinecap="round" strokeDasharray={dash && HIDDEN.has(ek(a, b)) ? `${14 * sc} ${14 * sc}` : undefined} />;
        })}
        {EDGES.map(([a, b]) => {
          const e = edges[ek(a, b)];
          if (!e) return null;
          const A = pos(a), B = pos(b);
          return <line key={`h${a}${b}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={e.color} strokeWidth={e.w} strokeLinecap="round" strokeDasharray={dash && HIDDEN.has(ek(a, b)) ? `${14 * sc} ${14 * sc}` : undefined} />;
        })}
        {CODES.map((c) => {
          const [x, y] = pos(c);
          const col = colorOf?.(c) ?? null;
          return (
            <g key={c}>
              {startRing && c === '000' && <circle cx={x} cy={y} r={r + 12 * sc} fill="none" stroke={GRN} strokeWidth={8 * sc} />}
              <circle cx={x} cy={y} r={r} fill={col ?? NEU} stroke="#fff" strokeWidth={4 * sc} />
              {digits && col && <text x={x} y={y + 1} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{dist(c)}</text>}
            </g>
          );
        })}
      </svg>
      {bp && (
        <div style={{ position: 'absolute', left: bp[0] - bugSize / 2, top: bp[1] - bugSize / 2 - 6, width: bugSize, height: bugSize }}>
          <Bugicon size={bugSize} />
        </div>
      )}
    </div>
  );
};

const groupColor = (c: string) => GC[dist(c)];
const byDistEdges = (cs: [string, string][], color: string, wd = 14) => Object.fromEntries(cs.map(([a, b]) => [ek(a, b), { color, w: wd }]));

// ---------- tables ----------
type Cell = { v: number; t: number };
type Mark2 = { r: number; c: number; color: string; t: number; fill?: boolean };
const Table: React.FC<{ x: number; y: number; cw: number[]; rh: number; heads: string[]; colors: string[]; labels: number[]; rowT: number[]; data: Cell[][]; marks?: Mark2[]; fs?: number; headT?: number }> = ({
  x, y, cw, rh, heads, colors, labels, rowT, data, marks = [], fs = 54, headT = 0,
}) => {
  const f = useCurrentFrame();
  const xs = cw.reduce<number[]>((a, w, i) => [...a, i === 0 ? x : a[i - 1] + cw[i - 1]], []);
  const total = cw.reduce((a, b) => a + b, 0);
  return (
    <>
      {f >= headT && heads.map((hd, i) => (
        <div key={i} style={{ position: 'absolute', left: xs[i], top: y, width: cw[i], height: 66, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: i === 0 ? C.muted : colors[i], opacity: ease(f, headT, 8) }}>{hd}</div>
      ))}
      {f >= headT && <div style={{ position: 'absolute', left: x, top: y + 66, width: total, height: 5, background: C.line, opacity: ease(f, headT, 8) }} />}
      {labels.map((lab, r) => {
        if (f < rowT[r]) return null;
        const ry = y + 78 + r * rh;
        return (
          <div key={r} style={{ opacity: ease(f, rowT[r], 8) }}>
            <div style={{ position: 'absolute', left: x, top: ry, width: total, height: rh - 8, borderRadius: 16, background: r % 2 ? 'transparent' : 'rgba(30,40,80,0.04)' }} />
            <div style={{ position: 'absolute', left: xs[0], top: ry, width: cw[0], height: rh - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.muted }}>{lab}</div>
            {data[r].map((cell, ci) => {
              const c = ci + 1;
              const shown = f >= cell.t;
              const mk = marks.find((q) => q.r === r && q.c === c && f >= q.t);
              const fill = mk?.fill;
              return (
                <div key={c} style={{ position: 'absolute', left: xs[c] + 10, top: ry + 4, width: cw[c] - 20, height: rh - 16, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
                  border: mk ? `6px solid ${mk.color}` : shown ? 'none' : '3px dashed #cfd4e1', background: fill ? mk!.color : 'transparent',
                  color: fill ? '#fff' : cell.v === 0 ? '#c3c8d6' : colors[c] }}>
                  {shown ? <span style={{ transform: `scale(${Math.min(1.15, 0.7 + 0.3 * pop(f, cell.t))})` }}>{cell.v}</span> : ''}
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

const CW5 = [150, 180, 180, 180, 180];
const TX = 960;
const TY = 160;
const RH = 76;
const colX = (c: number) => TX + CW5.slice(0, c).reduce((a, b) => a + b, 0) + CW5[c] / 2;
const rowY = (r: number) => TY + 78 + r * RH + (RH - 8) / 2;
const HEAD5 = ['minute', 'home', '1 away', '2 away', 'far'];
const COL5 = [C.muted, GRN, VIO, AMB, FAR];
const ROWS5 = [[1, 0, 0, 0], [0, 3, 0, 0], [3, 0, 6, 0], [0, 21, 0, 6], [21, 0, 60, 0], [0, 183, 0, 60], [183, 0, 546, 0]];

// ---------- question card ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '24'], ['B', '84'], ['C', '183'], ['D', '243'], ['E', '546']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ cx, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        return (
          <div key={l} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO, marginRight: 10 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = 'A bug starts at one corner of a cube. Each minute it crawls along one edge to a neighboring corner (it may go back the way it came). How many different 6-minute routes end at the starting corner?';

// ---------- intro ----------
const HOOK_ROUTE = ['000', '100', '110', '111', '011', '001', '000'];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const bug = walk(f, HOOK_ROUTE, evenly(at(scene, 0, 0.2), 16, 6), 12);
  return (
    <>
      <Graph bug={bug} />
      <Chip x={1380} y={165} start={at(scene, 0, 0.35)} color={VIO} size={56}>6 min · 1 edge a minute</Chip>
      <Card x={920} y={310} w={440} h={360} start={L1} color={GRN} />
      <Card x={1400} y={310} w={440} h={360} start={L1 + 6} color={AMB} />
      <Label x={1140} y={335} start={L1 + 4} size={54} color={GRN} weight={900} w={400}>ends back home</Label>
      <Label x={1620} y={335} start={L1 + 10} size={54} color={AMB} weight={900} w={400}>ends 2 edges away</Label>
      <Label x={1140} y={500} start={at(scene, 1, 0.55)} size={150} color={GRN} weight={900}>?</Label>
      <Label x={1620} y={500} start={at(scene, 1, 0.7)} size={150} color={AMB} weight={900}>?</Label>
      <Chip x={1380} y={705} start={at(scene, 1, 0.8)} color={RED} size={60}>Guess!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bug = walk(f, ['000', '100', '000'], [at(scene, 2, 0.55), at(scene, 2, 0.8)], 14);
  const pulses = [at(scene, 4, 0.2), at(scene, 4, 0.45), at(scene, 4, 0.7), at(scene, 5, 0.15), at(scene, 5, 0.5)];
  return (
    <>
      <Graph bug={bug} />
      <QCard x={900} y={170} w={960} sz={46} start={0}>
        A bug starts at <Mark on={at(scene, 1, 0.3)}>one corner of a cube</Mark>. Each minute it crawls along <Mark on={at(scene, 2, 0.2)}>one edge</Mark> to a neighboring corner (<Mark on={at(scene, 2, 0.6)}>it may go back</Mark> the way it came). How many different <Mark on={at(scene, 3, 0.25)}>6-minute routes</Mark> end at the <Mark on={at(scene, 3, 0.7)}>starting corner</Mark>?
      </QCard>
      <ChoiceRow cx={1380} y={650} size={52} start={at(scene, 4, 0.05)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const ROUTE_STRIP: [string, string][] = [['1', 'across'], ['2', 'up'], ['3', 'across'], ['4', 'in'], ['5', 'up'], ['6', 'in']];
const ROUTE_CODES = ['000', '100', '110', '010', '011', '001', '000'];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bug = walk(f, ROUTE_CODES, evenly(at(scene, 0, 0.1), 20, 6), 14);
  const A = at(scene, 0, 0.12), B = at(scene, 0, 0.45), D = at(scene, 0, 0.75);
  return (
    <>
      <Graph bug={bug} />
      <Chip x={1380} y={190} start={A} color={VIO} size={60}>6 moves</Chip>
      {ROUTE_STRIP.map(([n, w], i) => (
        <Chip key={i} x={1130 + (i % 3) * 250} y={310 + Math.floor(i / 3) * 100} start={A + 6 + i * 5} color={VIO} soft size={44}>{`${n} ${w}`}</Chip>
      ))}
      <Chip x={1380} y={540} start={B} color={BLU} size={56}>back and forth is allowed</Chip>
      <Chip x={1380} y={650} start={D} color={GRN} size={56}>must end at the start</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1200} sz={48}>{QTEXT}</QCard>
    <ChoiceRow cx={660} y={560} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: groups ----------
const SolGroups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const m = ease(f, L3, 36);
  const colored = f >= at(scene, 2, 0.35);
  const heads: [string, number][] = [['home', 0], ['1 away', 1], ['2 away', 2], ['far', 3]];
  const counts = [1, 3, 3, 1];
  const ct = [at(scene, 3, 0.1), at(scene, 3, 0.3), at(scene, 3, 0.58), at(scene, 3, 0.85)];
  return (
    <>
      <Graph m={m} colorOf={colored ? groupColor : undefined} digits={colored} bug={null} />
      <Win from={0} to={L2}>
        <Eq x={1380} y={250} tex={T`3\times3\times3\times3\times3\times3`} start={at(scene, 0, 0.4)} size={72} />
        <Eq x={1380} y={400} tex={T`= 3^6`} start={at(scene, 0, 0.72)} size={96} />
        <Eq x={1380} y={540} tex={T`= 729`} start={at(scene, 1, 0.1)} size={110} color={VIO} />
      </Win>
      <Win from={L2} to={L3}><Chip x={1380} y={250} start={at(scene, 2, 0.1)} color={VIO} size={52}>edges from home</Chip></Win>
      {heads.map(([t, k]) => (
        <Label key={t} x={LAYER.x0 + k * LAYER.dx} y={140} start={at(scene, 3, 0.18 + 0.1 * k)} size={50} color={GC[k]} weight={900}>{t}</Label>
      ))}
      {counts.map((n, k) => (
        <Chip key={k} x={LAYER.x0 + k * LAYER.dx} y={650} start={ct[k]} color={GC[k]} size={60}>{n}</Chip>
      ))}
    </>
  );
};

// ---------- solution 1: moves ----------
const GAPX = [0, 1, 2].map((g) => LAYER.x0 + g * LAYER.dx + LAYER.dx / 2);
const SolMoves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hl: [string, string][][] = [
    [['000', '100'], ['000', '010'], ['000', '001']],
    [['000', '100'], ['100', '110'], ['100', '101']],
    [['100', '110'], ['010', '110'], ['110', '111']],
    [['110', '111'], ['101', '111'], ['011', '111']],
  ];
  const hc = [GRN, VIO, AMB, FAR];
  let k = -1;
  [0, 1, 2, 3].forEach((i) => { if (f >= L[i] && f < L[i + 1]) k = i; });
  const edges = k >= 0 ? byDistEdges(hl[k], hc[k], 16) : {};
  const heads: [string, number][] = [['home', 0], ['1 away', 1], ['2 away', 2], ['far', 3]];
  const fwd: [number, string, number, number][] = [[0, '×3', 0, at(scene, 0, 0.45)], [1, '×2', 1, at(scene, 1, 0.55)], [2, '×1', 2, at(scene, 2, 0.55)]];
  const bwd: [number, string, number, number][] = [[0, '×1', 1, at(scene, 1, 0.2)], [1, '×2', 2, at(scene, 2, 0.15)], [2, '×3', 3, at(scene, 3, 0.2)]];
  return (
    <>
      <Graph m={1} colorOf={groupColor} edges={edges} startRing={false} />
      {heads.map(([t, kk]) => (
        <Label key={t} x={LAYER.x0 + kk * LAYER.dx} y={140} start={0} size={50} color={GC[kk]} weight={900}>{t}</Label>
      ))}
      {fwd.map(([g, t, c, s]) => <Chip key={`f${g}`} x={GAPX[g]} y={160} start={s} color={GC[c]} size={52} soft>{`→ ${t}`}</Chip>)}
      {bwd.map(([g, t, c, s]) => <Chip key={`b${g}`} x={GAPX[g]} y={635} start={s} color={GC[c]} size={52} soft>{`← ${t}`}</Chip>)}
      <Chip x={960} y={745} start={at(scene, 4, 0.1)} color={GRN} size={52}>same edges in a group → count by group</Chip>
    </>
  );
};

// ---------- solution 1: table ----------
const mkData = (times: (number | null)[][], rowTs: number[], rows = ROWS5): Cell[][] =>
  rows.map((row, r) => row.map((v, c) => ({ v, t: times[r][c] ?? rowTs[r] })));

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowT = [L(0, 0.2), L(0, 0.62), L(1, 0.28), L(2, 0.1), L(5, 0.0)];
  // nonzero cell reveal times (rows 0-5); zero cells appear with the row
  const nz: (number | null)[][] = [
    [L(0, 0.35), null, null, null],
    [null, L(0, 0.9), null, null],
    [L(1, 0.6), null, L(1, 0.9), null],
    [null, L(3, 0.92), null, L(4, 0.85)],
    [L(5, 0.9), null, L(6, 0.95), null],
    [null, L(7, 0.92), null, L(8, 0.82)],
  ];
  const rowTs = [rowT[0], rowT[1], rowT[2], L(2, 0.1), L(5, 0.0), L(7, 0.0)];
  const data = mkData(nz, rowTs, ROWS5.slice(0, 6));
  const rules: [string, number, string][] = [
    ['home', 0, '= 1 × 1 away'],
    ['1 away', 1, '= 3 × home + 2 × 2 away'],
    ['2 away', 2, '= 2 × 1 away + 3 × far'],
    ['far', 3, '= 1 × 2 away'],
  ];
  // side notes
  const notes: [number, number, string, number, string, number][] = [
    // [from line, to line, tex1, t1, tex2 or '', t2]
    [2, 3, T`3\times3 = 9`, 0.55, '', 0],
    [3, 4, T`6\times2 = 12`, 0.3, T`9 + 12 = 21`, 0.8],
    [4, 5, T`6\times1 = 6`, 0.35, '', 0],
    [5, 6, T`21\times1 = 21`, 0.4, '', 0],
    [6, 7, T`21\times2+6\times3`, 0.25, T`= 42 + 18 = 60`, 0.7],
    [7, 8, T`21\times3+60\times2`, 0.25, T`= 63 + 120 = 183`, 0.7],
    [8, 9, T`60\times1 = 60`, 0.35, '', 0],
  ];
  return (
    <>
      <Card x={50} y={160} w={850} h={330} start={4} color={VIO} />
      <Label x={90} y={172} start={6} size={46} color={VIO} weight={900} center={false}>next minute’s total =</Label>
      {rules.map(([nm, k, t], i) => (
        <Label key={nm} x={90} y={240 + i * 60} start={10 + i * 4} size={46} color={GC[k]} weight={900} center={false}>{`${nm} ${t}`}</Label>
      ))}
      {notes.map(([a, b, t1, s1, t2, s2], i) => (
        <Win key={i} from={L(a)} to={b >= scene.lines.length ? INF : L(b)}>
          <Eq x={470} y={540} tex={t1} start={L(a, s1)} size={66} />
          {t2 && <Eq x={470} y={650} tex={t2} start={L(a, s2)} size={66} color={VIO} />}
        </Win>
      ))}
      <Table x={TX} y={TY} cw={CW5} rh={RH} heads={HEAD5} colors={COL5} labels={[0, 1, 2, 3, 4, 5]} rowT={rowTs} data={data} headT={4} />
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = -100;
  const nz: (number | null)[][] = [
    [done, null, null, null], [null, done, null, null], [done, null, done, null],
    [null, done, null, done], [done, null, done, null], [null, done, null, done],
    [L(1, 0.3), null, L(2, 0.15), null],
  ];
  const rowTs = [done, done, done, done, done, done, L(0, 0.35)];
  const data = mkData(nz, rowTs).map((row, r) => (r === 6 ? row.map((c, ci) => (ci === 1 || ci === 3 ? { ...c, t: L(0, 0.6) } : c)) : row));
  const T3 = L(3), T4 = L(4);
  const arrowT = L(0, 0.5);
  const x5 = colX(2), x6 = colX(1);
  const y5 = rowY(5), y6 = rowY(6);
  const marks: Mark2[] = [{ r: 6, c: 1, color: OK, t: lineEnd(scene, 1), fill: true }];
  const glow = f >= T4 + 60 ? 0.5 + 0.5 * Math.sin(f / 6) : 0;
  const hl = ease(f, T3 + 30, 15);
  return (
    <>
      <Win from={0} to={T3}>
        <Table x={TX} y={TY} cw={CW5} rh={RH} heads={HEAD5} colors={COL5} labels={[0, 1, 2, 3, 4, 5, 6]} rowT={rowTs} data={data} marks={marks} headT={-100} />
        {f >= arrowT && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, arrowT, 10) }}>
            <path d={`M ${x5 - 70} ${y5 + 30} C ${x5 - 150} ${y5 + 55} ${x6 + 120} ${y6 - 50} ${x6 + 60} ${y6 - 36}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d={`M ${x6 + 60} ${y6 - 36} l 8 -22 M ${x6 + 60} ${y6 - 36} l 26 -4`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" />
          </svg>
        )}
        <Win from={0} to={L(1, 0.1)}><Label x={460} y={300} start={L(0, 0.3)} size={56} color={C.muted} weight={900} w={800}>minute 6: each route has one edge home</Label></Win>
        <Win from={L(1, 0.2)} to={INF}>
          <Chip x={460} y={470} start={L(1, 0.3)} color={OK} size={60} soft>C · 183</Chip>
        </Win>
        <Eq x={460} y={590} tex={T`183 + 546`} start={L(2, 0.35)} size={64} />
        <Eq x={460} y={690} tex={T`= 729 = 3^6`} start={L(2, 0.7)} size={64} color={VIO} />
        <Answer x={460} y={330} value="C" start={lineEnd(scene, 1)} chime={CHIME} />
        <Confetti x={460} y={330} start={lineEnd(scene, 1)} seed={11} />
      </Win>
      <Win from={T3}>
        <Card x={140} y={230} w={520} h={340} start={T3} color={GRN} glow={glow} scale={f >= T4 + 40 ? 1 + 0.04 * glow : 1} />
        <Label x={400} y={260} start={T3 + 4} size={52} color={GRN} weight={900}>ends home</Label>
        <Label x={400} y={370} start={T3 + 6} size={150} color={GRN} weight={900}>183</Label>
        <Win from={T3} to={T4}>
          <Card x={780} y={230} w={1000} h={340} start={T3 + 6} color={AMB} scale={1 + 0.05 * hl} />
          <Label x={1280} y={260} start={T3 + 10} size={52} color={AMB} weight={900}>ends 2 edges away</Label>
          <Label x={1280} y={370} start={T3 + 14} size={150} color={AMB} weight={900}>546</Label>
          <Label x={1280} y={600} start={T3 + 30} size={56} color={AMB} weight={900}>bigger overall</Label>
        </Win>
        <Win from={T4}>
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <Card x={780 + i * 340} y={230} w={310} h={340} start={T4 + 4 + i * 6} color={AMB} />
              <Label x={935 + i * 340} y={260} start={T4 + 8 + i * 6} size={48} color={AMB} weight={900}>one corner</Label>
              <Label x={935 + i * 340} y={370} start={T4 + 10 + i * 6} size={120} color={AMB} weight={900}>182</Label>
            </div>
          ))}
          <Eq x={1280} y={600} tex={T`546 \div 3 = 182`} start={at(scene, 4, 0.12)} size={64} />
          <Eq x={960} y={690} tex={T`183 > 182`} start={at(scene, 4, 0.62)} size={96} color={OK} />
        </Win>
      </Win>
    </>
  );
};

// ---------- solution 2: switches ----------
const swState = (f: number, times: number[]) => {
  let on = 0;
  let last = -1000;
  times.forEach((t) => { if (f >= t) { on = 1 - on; last = t; } });
  const prev = 1 - on;
  return times.some((t) => f >= t) ? prev + (on - prev) * ease(f, last, 8) : 0;
};
const Switch: React.FC<{ x: number; y: number; label: string; color: string; on: number; start: number }> = ({ x, y, label, color, on, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 36, opacity: ease(f, start, 8) }}>
      <div style={{ width: 230, fontSize: 60, fontWeight: 900, color }}>{label}</div>
      <div style={{ position: 'relative', width: 190, height: 96, borderRadius: 48, background: on > 0.5 ? color : '#cfd4e1', boxShadow: 'inset 0 3px 8px rgba(0,0,0,0.12)' }}>
        <div style={{ position: 'absolute', top: 8, left: 8 + on * 94, width: 80, height: 80, borderRadius: '50%', background: '#fff', boxShadow: '0 3px 10px rgba(0,0,0,0.25)' }} />
      </div>
      <div style={{ width: 90, fontSize: 48, fontWeight: 900, color: on > 0.5 ? color : MET }}>{on > 0.5 ? 'ON' : 'off'}</div>
    </div>
  );
};

const SolSwitches: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  // flips: across (a), up (u), in (n); times are absolute scene frames
  const a = [at(scene, 1, 0.1), at(scene, 1, 0.78), at(scene, 2, 0.12), at(scene, 2, 0.46)];
  const u = [at(scene, 2, 0.3), at(scene, 2, 0.78)];
  const n = [at(scene, 1, 0.3), at(scene, 1, 0.58)];
  // bug path: L1: 000>100>101>100>000 ; L2: 000>100>110>010>000
  const route1 = ['000', '100', '101', '100', '000'];
  const t1 = [a[0], n[0], n[1], a[1]];
  const route2 = ['000', '100', '110', '010', '000'];
  const t2 = [a[2], u[0], a[3], u[1]];
  let bug: Bug | null = null;
  if (f >= L2) bug = walk(f, route2, t2, 12);
  else bug = walk(f, route1, t1, 12);
  const edges = { [ek('000', '100')]: { color: BLU, w: 14 }, [ek('000', '010')]: { color: OK, w: 14 }, [ek('000', '001')]: { color: PNK, w: 14 } };
  const evenT = at(scene, 3, 0.3);
  return (
    <>
      <Graph edges={edges} bug={bug} />
      <Label x={450} y={730} start={at(scene, 0, 0.55)} size={50} color={BLU} weight={900}>across</Label>
      <Label x={190} y={520} start={at(scene, 0, 0.7)} size={50} color={OK} weight={900}>up</Label>
      <Label x={505} y={622} start={at(scene, 0, 0.85)} size={46} color={PNK} weight={900}>in</Label>
      <Switch x={950} y={200} label="across" color={BLU} on={swState(f, a)} start={at(scene, 0, 0.5)} />
      <Switch x={950} y={360} label="up" color={OK} on={swState(f, u)} start={at(scene, 0, 0.65)} />
      <Switch x={950} y={520} label="in" color={PNK} on={swState(f, n)} start={at(scene, 0, 0.8)} />
      <Win from={L1 + Math.round(scene.lines[1].frames * 0.8)} to={L2}>
        <Chip x={1380} y={690} start={at(scene, 1, 0.8)} color={GRN} size={56}>home = all off</Chip>
      </Win>
      <Win from={L2 + Math.round(scene.lines[2].frames * 0.55)} to={L3}>
        <Chip x={1380} y={690} start={at(scene, 2, 0.6)} color={GRN} size={56}>back home = all off</Chip>
      </Win>
      <Win from={L3}>
        {[200, 360, 520].map((y, i) => <Chip key={i} x={1750} y={y + 6} start={evenT + i * 5} color={[BLU, OK, PNK][i]} size={50} soft>even</Chip>)}
        <Eq x={1380} y={690} tex={T`\text{even}+\text{even}+\text{even}=6`} start={at(scene, 3, 0.65)} size={60} />
      </Win>
    </>
  );
};

// ---------- solution 2: cases ----------
const CX = [50, 665, 1280];
const CWD = 590;
const SolCases: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cardY = 160, cardH = 550;
  const titles = [T`6+0+0`, T`4+2+0`, T`2+2+2`];
  const ts = [L(0, 0.05), L(1, 0.05), L(3, 0.05)];
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <Card x={CX[i]} y={cardY} w={CWD} h={cardH} start={ts[i]} color={[GRN, VIO, AMB][i]} />
          <Eq x={CX[i] + CWD / 2} y={cardY + 14} tex={titles[i]} start={ts[i] + 4} size={72} color={[GRN, VIO, AMB][i]} />
        </div>
      ))}
      {/* case 1 */}
      <Label x={CX[0] + CWD / 2} y={cardY + 140} start={L(0, 0.35)} size={50} w={520}>one switch, 6 flips</Label>
      <Eq x={CX[0] + CWD / 2} y={cardY + 230} tex={T`3 \text{ switches}`} start={L(0, 0.6)} size={60} />
      <Chip x={CX[0] + CWD / 2} y={cardY + 370} start={L(0, 0.8)} color={GRN} size={68}>3 ways</Chip>
      {/* case 2 */}
      <Label x={CX[1] + CWD / 2} y={cardY + 100} start={L(1, 0.3)} size={50} w={520}>pick the switches</Label>
      <Eq x={CX[1] + CWD / 2} y={cardY + 155} tex={T`3 \times 2 = 6`} start={L(1, 0.65)} size={58} />
      <Eq x={CX[1] + CWD / 2} y={cardY + 235} tex={T`\dfrac{6\cdot5}{2} = 15`} start={L(2, 0.25)} size={54} />
      <Eq x={CX[1] + CWD / 2} y={cardY + 465} tex={T`6 \times 15 = 90`} start={L(2, 0.7)} size={58} color={VIO} />
      {/* case 3 */}
      <Label x={CX[2] + CWD / 2} y={cardY + 100} start={L(3, 0.3)} size={50} w={520}>across: 2 of 6 minutes</Label>
      <Eq x={CX[2] + CWD / 2} y={cardY + 158} tex={T`\dfrac{6\cdot5}{2} = 15`} start={L(3, 0.65)} size={54} />
      <Eq x={CX[2] + CWD / 2} y={cardY + 308} tex={T`\dfrac{4\cdot3}{2} = 6`} start={L(4, 0.3)} size={54} />
      <Eq x={CX[2] + CWD / 2} y={cardY + 465} tex={T`15 \times 6 = 90`} start={L(4, 0.7)} size={58} color={AMB} />
      <Win from={L(5)} to={L(6)}>
        <Eq x={960} y={715} tex={T`3 + 90 + 90 = 183`} start={L(5, 0.15)} size={80} color={OK} />
        <Tick x={1520} y={735} start={L(5, 0.7)} color={OK}>matches</Tick>
      </Win>
      <Win from={L(6)}>
        <Chip x={960} y={725} start={L(6, 0.15)} color={VIO} size={52}>Use it when home means every flip cancels out</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const CYCLE = ['000', '100', '110', '111', '011', '001', '000'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1), t2 = at(scene, 2), t3 = at(scene, 3), t4 = at(scene, 4), t5 = at(scene, 5);
  const head = (start: number, txt: string) => <Chip x={960} y={185} start={start} color={RED} size={60}>{txt}</Chip>;
  const done = -100;
  const row5 = mkData([[null, done, null, done]], [done], [[0, 183, 0, 60]]);
  const row6 = mkData([[done, null, done, null]], [done], [[183, 0, 546, 0]]);
  const cycleEdges = byDistEdges(CYCLE.slice(0, -1).map((c, i) => [c, CYCLE[i + 1]] as [string, string]), RED, 16);
  return (
    <>
      <Win from={0} to={t1}>
        <Card x={170} y={150} w={1580} h={640} start={0} />
        {head(at(scene, 0, 0.05), 'Choice D · 243')}
        <Eq x={960} y={300} tex={T`243 = 3^5`} start={at(scene, 0, 0.4)} size={96} />
        <Label x={960} y={440} start={at(scene, 0, 0.75)} size={56} color={RED} weight={900}>“the last move is forced”</Label>
      </Win>
      <Win from={t1} to={t3}>
          <Card x={170} y={150} w={1580} h={640} start={t1} />
          {head(t1 + 2, 'Choice D · 243')}
          <Label x={960} y={275} start={t1 + 6} size={48} color={C.muted} weight={900}>after minute 5</Label>
          <Table x={480} y={345} cw={[150, 180, 180, 180, 180]} rh={90} heads={HEAD5} colors={COL5} labels={[5]} rowT={[done]} data={row5} marks={[{ r: 0, c: 4, color: RED, t: at(scene, 1, 0.35), fill: true }]} headT={t1 + 4} />
          <Label x={1050} y={555} start={at(scene, 1, 0.45)} size={56} color={RED} weight={900}>far corner: no edge home</Label>
          <Eq x={960} y={650} tex={T`243 - 60 = 183`} start={t2 + 8} size={92} color={C.ink} />
      </Win>
      <Win from={t3} to={t4}>
        <Card x={170} y={150} w={1580} h={640} start={t3} />
        {head(t3 + 4, 'Choice E · 546')}
        <Label x={960} y={275} start={t3 + 8} size={48} color={C.muted} weight={900}>minute 6</Label>
        <Table x={480} y={345} cw={[150, 180, 180, 180, 180]} rh={90} heads={HEAD5} colors={COL5} labels={[6]} rowT={[done]} data={row6} marks={[{ r: 0, c: 3, color: RED, t: at(scene, 3, 0.4) }]} headT={t3 + 6} />
        <Label x={1050} y={555} start={at(scene, 3, 0.55)} size={56} color={RED} weight={900}>wrong column</Label>
        <Label x={960} y={660} start={at(scene, 3, 0.7)} size={52} color={C.ink} weight={800}>the question asks about home</Label>
      </Win>
      <Win from={t4} to={t5}>
        <Card x={170} y={150} w={1580} h={640} start={t4} />
        {head(t4 + 4, 'Choice B · 84')}
        <Label x={960} y={320} start={at(scene, 4, 0.3)} size={60} color={C.ink} weight={900} w={1300}>what you’d get if you skip every route that visits home before minute 6</Label>
        <Eq x={960} y={540} tex={T`\text{first home at minute } 6`} start={at(scene, 4, 0.65)} size={68} color={RED} />
        <Tick x={960} y={650} start={at(scene, 4, 0.9)}>passing home early is allowed</Tick>
      </Win>
      <Win from={t5}>
        <Card x={170} y={150} w={1580} h={640} start={t5} />
        {head(t5 + 4, 'Choice A · 24')}
        <Graph tx={60} ty={20} sc={0.78} edges={f >= at(scene, 5, 0.2) ? cycleEdges : {}} r={26} startRing={false} />
        <Label x={1250} y={290} start={at(scene, 5, 0.3)} size={56} color={RED} weight={900} w={640}>never repeats a corner: only 6-cycles</Label>
        <Win from={at(scene, 5, 0.6)}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <circle cx={1050} cy={600} r={30} fill={GRN} stroke="#fff" strokeWidth={4} />
            <circle cx={1450} cy={600} r={30} fill={VIO} stroke="#fff" strokeWidth={4} />
            <path d="M1090 585 L1410 585" stroke={OK} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M1410 615 L1090 615" stroke={OK} strokeWidth={8} fill="none" strokeLinecap="round" />
          </svg>
          <Tick x={1250} y={670} start={at(scene, 5, 0.65)}>back and forth also counts</Tick>
        </Win>
      </Win>
    </>
  );
};

// ---------- variant: tetrahedron ----------
const TP: Record<string, [number, number]> = { A: [1000, 700], B: [1500, 700], K: [1300, 590], P: [1250, 330] };
const TE: [string, string][] = [['A', 'B'], ['A', 'K'], ['B', 'K'], ['A', 'P'], ['B', 'P'], ['K', 'P']];
const Tetra: React.FC<{ tx?: number; ty?: number; sc?: number; colors?: boolean; bug?: boolean; r?: number }> = ({ tx = 0, ty = 0, sc = 1, colors = false, bug = true, r = 34 }) => {
  const P = (k: string): [number, number] => [tx + TP[k][0] * sc, ty + TP[k][1] * sc];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {TE.map(([a, b]) => (
          <line key={a + b} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} stroke={EDGE} strokeWidth={7 * sc} strokeLinecap="round" strokeDasharray={a === 'K' || b === 'K' ? `${14 * sc} ${14 * sc}` : undefined} />
        ))}
        {Object.keys(TP).map((k) => (
          <g key={k}>
            {k === 'A' && <circle cx={P(k)[0]} cy={P(k)[1]} r={r + 12 * sc} fill="none" stroke={GRN} strokeWidth={8 * sc} />}
            <circle cx={P(k)[0]} cy={P(k)[1]} r={r} fill={colors ? (k === 'A' ? GRN : VIO) : NEU} stroke="#fff" strokeWidth={4} />
          </g>
        ))}
      </svg>
      {bug && <div style={{ position: 'absolute', left: P('A')[0] - 36, top: P('A')[1] - 42, width: 72, height: 72 }}><Bugicon size={72} /></div>}
    </div>
  );
};

const VTEXT = 'Now the bug is on a triangle pyramid: 4 corners, each joined to the other 3. How many 5-minute routes end back at the starting corner?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={290} w={880} sz={52}>
      A bug crawls on a <Mark on={at(scene, 0, 0.5)}>triangle pyramid</Mark>: <Mark on={at(scene, 0, 0.7)}>4 corners</Mark>, each joined to the other 3. How many <Mark on={at(scene, 1, 0.3)}>5-minute routes</Mark> end at the start?
    </QCard>
    <Tetra />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={290} w={820} sz={50}>{VTEXT}</QCard>
    <Tetra tx={170} ty={20} sc={0.8} />
    <Countdown scene={scene} seconds={5} x={1660} y={590} tick={TICK} />
  </>
);

const CW3 = [160, 330, 330];
const TV = 1040;
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = -100;
  const pairs: [number, number][] = [[1, 0], [0, 3], [3, 6], [6, 21], [21, 60]];
  const pt = [0.12, 0.32, 0.5, 0.7, 0.9];
  const data: Cell[][] = pairs.map((p, r) => p.map((v) => ({ v, t: L(3, pt[r]) })));
  data.push([{ v: 60, t: L(4, 0.55) }, { v: 0, t: INF }]);
  const rowTs = pairs.map((_, r) => L(3, pt[r] - 0.05)).concat([L(4, 0.05)]);
  return (
    <>
      <Tetra tx={-700} ty={-90} sc={0.8} colors bug={false} r={30} />
      <Label x={80} y={525} start={L(0, 0.35)} size={52} color={GRN} weight={900} center={false}>home</Label>
      <Label x={300} y={525} start={L(0, 0.6)} size={52} color={VIO} weight={900} center={false}>away</Label>
      <Win from={L(1)} to={L(3)}>
        <Label x={600} y={190} start={L(1, 0.15)} size={56} color={GRN} weight={900} center={false}>{'home → away  ×3'}</Label>
        <Label x={600} y={280} start={L(1, 0.5)} size={56} color={VIO} weight={900} center={false}>{'away → home  ×1'}</Label>
        <Label x={600} y={370} start={L(1, 0.8)} size={56} color={VIO} weight={900} center={false}>{'away → away  ×2'}</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Card x={600} y={450} w={1150} h={230} start={L(2)} color={VIO} />
        <Eq x={640} y={480} tex={T`\text{home}' = \text{away}`} start={L(2, 0.25)} size={56} center={false} />
        <Eq x={640} y={575} tex={T`\text{away}' = 3\cdot\text{home} + 2\cdot\text{away}`} start={L(2, 0.6)} size={56} center={false} />
      </Win>
      <Win from={L(3)}>
        <Eq x={60} y={620} tex={T`\text{home}' = \text{away}`} start={L(3)} size={46} center={false} />
        <Eq x={60} y={700} tex={T`\text{away}' = 3\cdot\text{home} + 2\cdot\text{away}`} start={L(3)} size={46} center={false} />
        <Table x={TV} y={TY} cw={CW3} rh={RH} heads={['minute', 'home', 'away']} colors={[C.muted, GRN, VIO]} labels={[0, 1, 2, 3, 4, 5]} rowT={rowTs} data={data} headT={L(3)} marks={[{ r: 5, c: 1, color: OK, t: lineEnd(scene, 4), fill: true }]} />
        <Answer x={760} y={400} value="60" start={lineEnd(scene, 4)} chime={CHIME} />
        <Confetti x={760} y={400} start={lineEnd(scene, 4)} seed={5} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Win from={0} to={at(scene, 1)}>
      <Label x={960} y={220} start={at(scene, 0, 0.15)} size={80} weight={900} w={1500}>Group corners that look alike.</Label>
      <Label x={960} y={400} start={at(scene, 0, 0.55)} size={80} weight={900} color={GRN} w={1500}>Count routes one minute at a time.</Label>
      <Chip x={420} y={640} start={at(scene, 0, 0.8)} color={GRN} size={52}>home</Chip>
      <Chip x={720} y={640} start={at(scene, 0, 0.84)} color={VIO} size={52}>1 away</Chip>
      <Chip x={1060} y={640} start={at(scene, 0, 0.88)} color={AMB} size={52}>2 away</Chip>
      <Chip x={1360} y={640} start={at(scene, 0, 0.92)} color={FAR} size={52}>far</Chip>
    </Win>
    <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-groups': SolGroups,
  'sol1-moves': SolMoves,
  'sol1-table': SolTable,
  'sol1-answer': SolAnswer,
  'sol2-switches': SolSwitches,
  'sol2-cases': SolCases,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube, START (green, with the bug), the three 2-away corners amber, a dotted hop trail. No numbers, no choices.
const THUMB = { tx: -285, ty: -282, sc: 1.15 };
const tp = (c: string): [number, number] => [THUMB.tx + POS[c][0] * THUMB.sc, THUMB.ty + POS[c][1] * THUMB.sc];
export const Thumb: React.FC = () => {
  const trail = ['000', '100', '110', '010'];
  const paths = trail.slice(0, -1).map((c, i) => {
    const A = tp(c), B = tp(trail[i + 1]);
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const len = Math.hypot(dx, dy);
    const k = 46;
    return `M ${A[0]} ${A[1]} Q ${mx - (dy / len) * k} ${my + (dx / len) * k} ${B[0]} ${B[1]}`;
  });
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Home or', <span key="u" style={{ color: RED }}>Away?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          {paths.map((d, i) => <path key={i} d={d} stroke={VIO} strokeWidth={12} strokeLinecap="round" strokeDasharray="1 24" fill="none" />)}
        </svg>
        <Graph w={660} h={660} tx={THUMB.tx} ty={THUMB.ty} sc={THUMB.sc} r={36} bugSize={96}
          colorOf={(c) => (c === '000' ? GRN : dist(c) === 2 ? AMB : null)} bug={{ a: '000', b: '000', p: 0 }} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
