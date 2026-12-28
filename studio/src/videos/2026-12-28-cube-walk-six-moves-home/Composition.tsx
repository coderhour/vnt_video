import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-cube-walk-six-moves-home';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if the phrase is not said. */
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
              {digits && col && <text x={x} y={y + 1} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{dist(c)}</text>}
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

/** Several KaTeX parts on one line, each fading in at its own frame (a result shows only when said). */
const Eqp: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string }> = ({ x, y, parts, size = 60, center = false, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', fontWeight: 800 }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, display: 'inline-block' }}>
          <Tex tex={t} size={size} color={lastColor && i === parts.length - 1 && /^(=|\\approx)/.test(t) ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

/** The hook bar: share of the 729 walks that end home, with a mark at one half (and one quarter). */
const HookBar: React.FC<{ x: number; y: number; w: number; start: number; fillAt?: number; frac?: number; halfAt: number; quarterAt?: number }> = ({ x, y, w, start, fillAt = INF, frac = 0, halfAt, quarterAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const h = 70;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, border: `6px solid ${VIO}`, boxSizing: 'border-box', background: '#fff', overflow: 'hidden' }}>
        <div style={{ width: `${frac * ease(f, fillAt, 26) * 100}%`, height: '100%', background: GRN }} />
      </div>
      {f >= halfAt && <div style={{ position: 'absolute', left: x + w / 2 - 3, top: y - 18, width: 6, height: h + 36, background: RED, opacity: ease(f, halfAt, 8) }} />}
      {f >= halfAt && <div style={{ position: 'absolute', left: x + w / 2, top: y - 80, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, halfAt, 8) }}>half</div>}
      {f >= quarterAt && <div style={{ position: 'absolute', left: x + w / 4 - 3, top: y - 18, width: 6, height: h + 36, background: BLU, opacity: ease(f, quarterAt, 8) }} />}
      {f >= quarterAt && <div style={{ position: 'absolute', left: x + w / 4, top: y + h + 24, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: BLU, opacity: ease(f, quarterAt, 8) }}>quarter</div>}
    </div>
  );
};

// ---------- tables ----------
type Cell = { v: number; t: number };
type Mark2 = { r: number; c: number; color: string; t: number; fill?: boolean };
const Table: React.FC<{ x: number; y: number; cw: number[]; rh: number; heads: string[]; colors: string[]; labels: (number | string)[]; rowT: number[]; data: Cell[][]; marks?: Mark2[]; fs?: number; headT?: number }> = ({
  x, y, cw, rh, heads, colors, labels, rowT, data, marks = [], fs = 54, headT = 0,
}) => {
  const f = useCurrentFrame();
  const xs = cw.reduce<number[]>((a, w, i) => [...a, i === 0 ? x : a[i - 1] + cw[i - 1]], []);
  const total = cw.reduce((a, b) => a + b, 0);
  return (
    <>
      {f >= headT && heads.map((hd, i) => (
        <div key={i} style={{ position: 'absolute', left: xs[i], top: y, width: cw[i], height: 66, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: i === 0 ? C.muted : colors[i], opacity: ease(f, headT, 8) }}>{hd}</div>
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

const CW5 = [170, 180, 215, 215, 140];
const TX = 940;
const TY = 160;
const RH = 76;
const colX = (c: number) => TX + CW5.slice(0, c).reduce((a, b) => a + b, 0) + CW5[c] / 2;
const rowY = (r: number) => TY + 78 + r * RH + (RH - 8) / 2;
const HEAD5 = ['move', 'home', '1 away', '2 away', 'far'];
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
const CHOICES: [string, string][] = [['A', '93'], ['B', '138'], ['C', '180'], ['D', '183'], ['E', '729']];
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

const QTEXT = 'A bug starts at a corner of a cube and walks along the edges. Each move takes it along one edge to a neighboring corner. How many different walks of exactly 6 moves end at the corner where the bug started?';

// ---------- intro ----------
const HOOK_ROUTE = ['000', '100', '110', '111', '011', '001', '000'];
const CARD_AT = 232; // the card and choices are up by frame 240, still inside the intro
const off = (t: string) => <Mark on={INF}>{t}</Mark>;
const PLAIN = <>A bug starts at {off('a corner of a cube')} and walks along the edges. Each move takes it along {off('one edge')} to a neighboring corner. How many different walks of {off('exactly 6 moves')} end at {off('the corner where the bug started')}?</>;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bug = walk(f, HOOK_ROUTE, evenly(at(scene, 0, 0.2), 16, 6), 12);
  return (
    <>
      <Graph bug={bug} />
      <Win to={CARD_AT}>
      <Chip x={1380} y={165} start={wf(scene, 0, 'six moves')} color={VIO} size={56}>6 moves</Chip>
      <Label x={1380} y={270} start={wf(scene, 1, 'end back')} size={60} color={GRN} weight={900}>ends home?</Label>
      <HookBar x={940} y={440} w={880} start={wf(scene, 1, 'do more')} halfAt={wf(scene, 1, 'half')} />
      <Label x={1380} y={535} start={wf(scene, 1, 'home')} size={150} color={VIO} weight={900}>?</Label>
      <Chip x={1380} y={725} start={wf(scene, 1, 'guess')} color={RED} size={60}>Guess!</Chip>
      </Win>
      <QCard x={900} y={170} w={960} sz={48} start={CARD_AT}>{PLAIN}</QCard>
      <ChoiceRow cx={1380} y={680} size={52} start={CARD_AT} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hop = wf(scene, 2, 'along one');
  const bug = walk(f, ['000', '100'], [hop], 16);
  const pulses = [wf(scene, 4, 'ninety three'), wf(scene, 4, 'b'), wf(scene, 4, 'c'), wf(scene, 5, 'd'), wf(scene, 5, 'e')];
  return (
    <>
      <Graph bug={bug} />
      <QCard x={900} y={170} w={960} sz={48} start={-20}>
        A bug starts at <Mark on={wf(scene, 1, 'corner of')}>a corner of a cube</Mark> and walks along the edges. Each move takes it along <Mark on={wf(scene, 2, 'one edge')}>one edge</Mark> to a neighboring corner. How many different walks of <Mark on={wf(scene, 3, 'exactly')}>exactly 6 moves</Mark> end at <Mark on={wf(scene, 3, 'corner where')}>the corner where the bug started</Mark>?
      </QCard>
      <ChoiceRow cx={1380} y={680} size={52} start={-20} pulses={pulses} />
      <Chip x={135} y={655} start={wf(scene, 1, 'corner of', 1)} color={GRN} size={52} soft>start</Chip>
    </>
  );
};

// ---------- asked ----------
const ROUTE_STRIP: [string, string][] = [['1', 'across'], ['2', 'back'], ['3', 'up'], ['4', 'across'], ['5', 'down'], ['6', 'back']];
const ROUTE_CODES = ['000', '100', '000', '010', '110', '100', '000'];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bug = walk(f, ROUTE_CODES, evenly(at(scene, 0, 0.1), 20, 6), 14);
  const A = wf(scene, 0, 'list of'), B = wf(scene, 0, 'back and forth'), D = wf(scene, 0, 'must finish');
  return (
    <>
      <Graph bug={bug} />
      <Chip x={1380} y={190} start={wf(scene, 0, 'six moves')} color={VIO} size={60}>6 moves</Chip>
      {ROUTE_STRIP.map(([n, w], i) => (
        <Chip key={i} x={1090 + (i % 3) * 290} y={310 + Math.floor(i / 3) * 100} start={A + i * 5} color={VIO} soft size={48}>{`${n} ${w}`}</Chip>
      ))}
      <Chip x={1380} y={540} start={B} color={BLU} size={56}>back and forth is allowed</Chip>
      <Chip x={1380} y={650} start={D} color={GRN} size={56}>last move: home</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1200} sz={48}>{QTEXT}</QCard>
    <ChoiceRow cx={660} y={600} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: groups ----------
const SolGroups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const m = ease(f, L3, 36);
  const colored = f >= wf(scene, 2, 'many');
  const heads: [string, number][] = [['home', 0], ['1 away', 1], ['2 away', 2], ['far', 3]];
  const counts = [1, 3, 3, 1];
  const ct = [L3 + 2, wf(scene, 3, 'three'), wf(scene, 3, 'three', 0, 0, 1), wf(scene, 3, 'one far')];
  return (
    <>
      <Graph m={m} colorOf={colored ? groupColor : undefined} digits={colored} bug={null} />
      <Win from={0} to={L2}>
        <Eq x={1380} y={250} tex={T`3\times3\times3\times3\times3\times3`} start={wf(scene, 0, 'each move')} size={72} />
        <Eq x={1380} y={400} tex={T`= 3^6`} start={wf(scene, 0, 'sixth')} size={96} />
        <Eq x={1380} y={540} tex={T`= 729`} start={wf(scene, 1, 'seven hundred')} size={110} color={VIO} />
      </Win>
      <Win from={L2} to={L3}><Chip x={1380} y={250} start={wf(scene, 2, 'many edges')} color={VIO} size={52}>edges from home</Chip></Win>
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
  const fwd: [number, string, number, number][] = [[0, '×3', 0, wf(scene, 0, 'all three')], [1, '×2', 1, wf(scene, 1, 'two go')], [2, '×1', 2, wf(scene, 2, 'one goes')]];
  const bwd: [number, string, number, number][] = [[0, '×1', 1, wf(scene, 1, 'one edge')], [1, '×2', 2, wf(scene, 2, 'two edges')], [2, '×3', 3, wf(scene, 3, 'all three')]];
  return (
    <>
      <Graph m={1} colorOf={groupColor} edges={edges} startRing={false} />
      {heads.map(([t, kk]) => (
        <Label key={t} x={LAYER.x0 + kk * LAYER.dx} y={140} start={0} size={50} color={GC[kk]} weight={900}>{t}</Label>
      ))}
      {fwd.map(([g, t, c, s]) => <Chip key={`f${g}`} x={GAPX[g]} y={160} start={s} color={GC[c]} size={52} soft>{`→ ${t}`}</Chip>)}
      {bwd.map(([g, t, c, s]) => <Chip key={`b${g}`} x={GAPX[g]} y={635} start={s} color={GC[c]} size={52} soft>{`← ${t}`}</Chip>)}
      <Chip x={960} y={745} start={wf(scene, 4, 'so we')} color={GRN} size={52}>same edges in a group → count by group</Chip>
    </>
  );
};

// ---------- solution 1: table ----------
const mkData = (times: (number | null)[][], rowTs: number[], rows = ROWS5): Cell[][] =>
  rows.map((row, r) => row.map((v, c) => ({ v, t: times[r][c] ?? rowTs[r] })));

const SolTable: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const rowTs = [W(0, 'at the start'), W(0, 'after move'), L(1, 0.02), L(2, 0.02), L(5, 0.02), L(7, 0.02)];
  // nonzero cell reveal times (rows 0-5); zero cells appear with the row
  const nz: (number | null)[][] = [
    [W(0, 'one walk'), null, null, null],
    [null, W(0, 'three walks'), null, null],
    [W(1, 'three at'), null, W(1, 'six at'), null],
    [null, W(3, 'twenty one'), null, W(4, 'six at')],
    [W(5, 'twenty one at'), null, W(6, 'sixty'), null],
    [null, W(7, 'one hundred', 0, 10), null, W(8, 'sixty there')],
  ];
  const data = mkData(nz, rowTs, ROWS5.slice(0, 6));
  const rules: [string, number, string][] = [
    ['home', 0, '= 1·(1 away)'],
    ['1 away', 1, '= 3·home + 2·(2 away)'],
    ['2 away', 2, '= 2·(1 away) + 3·far'],
    ['far', 3, '= 1·(2 away)'],
  ];
  // [line, rows of [tex, frame] parts]
  const notes: [number, [string, number][][]][] = [
    [2, [[[T`3\times3`, W(2, 'out three', 1)], [T`=9`, W(2, 'nine')]]]],
    [3, [[[T`6\times2`, W(3, 'have two', 1)], [T`=12`, W(3, 'twelve')]], [[T`9+12`, W(3, 'more')], [T`=21`, W(3, 'twenty one')]]]],
    [4, [[[T`6\times1`, W(4, 'one edge')], [T`=6`, W(4, 'six at')]]]],
    [5, [[[T`21\times1`, W(5, 'one edge')], [T`=21`, W(5, 'twenty one at')]]]],
    [6, [[[T`21\times2`, W(6, 'twenty one times')], [T`+\,6\times3`, W(6, 'plus')]], [[T`=42+18`, W(6, "that's")], [T`=60`, W(6, 'sixty')]]]],
    [7, [[[T`21\times3`, W(7, 'twenty one times')], [T`+\,60\times2`, W(7, 'plus')]], [[T`=63+120`, W(7, 'one hundred')], [T`=183`, W(7, 'one hundred', 0, 10)]]]],
    [8, [[[T`60\times1`, W(8, 'one edge')], [T`=60`, W(8, 'sixty there')]]]],
  ];
  return (
    <>
      <Card x={40} y={160} w={860} h={330} start={4} color={VIO} />
      <Label x={80} y={172} start={6} size={48} color={VIO} weight={900} center={false}>after the next move:</Label>
      {rules.map(([nm, k, t], i) => (
        <Label key={nm} x={80} y={240 + i * 60} start={10 + i * 4} size={48} color={GC[k]} weight={900} center={false}>{`${nm} ${t}`}</Label>
      ))}
      {notes.map(([a, rows]) => (
        <Win key={a} from={L(a)} to={a + 1 >= scene.lines.length ? INF : L(a + 1)}>
          {rows.map((parts, r) => <Eqp key={r} x={80} y={520 + r * 100} parts={parts} size={60} lastColor={VIO} />)}
        </Win>
      ))}
      <Table x={TX} y={TY} cw={CW5} rh={RH} heads={HEAD5} colors={COL5} labels={['start', 1, 2, 3, 4, 5]} rowT={rowTs} data={data} headT={4} />
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const done = -100;
  const nz: (number | null)[][] = [
    [done, null, null, null], [null, done, null, null], [done, null, done, null],
    [null, done, null, done], [done, null, done, null], [null, done, null, done],
    [W(1, 'one hundred'), null, W(3, 'five hundred'), null],
  ];
  const rowTs = [done, done, done, done, done, done, L(0, 0.35)];
  const data = mkData(nz, rowTs).map((row, r) => (r === 6 ? row.map((c, ci) => (ci === 1 || ci === 3 ? { ...c, t: L(0, 0.6) } : c)) : row));
  const T2 = lineEnd(scene, 1) + 68, T3 = L(3);
  const arrowT = L(0, 0.5);
  const x5 = colX(2), x6 = colX(1);
  const y5 = rowY(5), y6 = rowY(6);
  const marks: Mark2[] = [{ r: 6, c: 1, color: OK, t: lineEnd(scene, 1), fill: true }];
  return (
    <>
      <Table x={TX} y={TY} cw={CW5} rh={RH} heads={HEAD5} colors={COL5} labels={['start', 1, 2, 3, 4, 5, 6]} rowT={rowTs} data={data} marks={marks} headT={-100} />
      <Win from={0} to={T2}>
        {f >= arrowT && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, arrowT, 10) }}>
            <path d={`M ${x5 - 52} ${y5 + 18} L ${x6 + 76} ${y6 - 24} m 14 -22 l -14 22 l 26 6`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <Win from={0} to={L(1, 0.1)}><Label x={460} y={300} start={W(0, 'each of those')} size={56} color={C.muted} weight={900} w={800}>move 6: each walk has one edge home</Label></Win>
        <Win from={L(1, 0.1)} to={INF}>
          <Chip x={460} y={500} start={W(1, 'answer is')} color={OK} size={60} soft>D · 183</Chip>
        </Win>
        <Answer x={460} y={330} value="D" start={lineEnd(scene, 1)} chime={CHIME} />
        <Confetti x={460} y={330} start={lineEnd(scene, 1)} seed={11} />
      </Win>
      <Win from={T2} to={T3}>
        <HookBar x={70} y={330} w={800} start={W(2, 'guess')} fillAt={W(2, 'that')} frac={183 / 729} halfAt={W(2, 'half')} quarterAt={W(2, 'one in four')} />
        <Eqp x={470} y={520} center parts={[[T`\dfrac{183}{729}`, W(2, 'seven hundred')], [T`\approx \dfrac{1}{4}`, W(2, 'one in four')]]} size={64} lastColor={GRN} />
      </Win>
      <Win from={T3}>
        <Eqp x={470} y={260} center parts={[[T`183+546`, W(3, 'five hundred')], [T`=729`, W(3, 'away')]]} size={64} lastColor={VIO} />
        <Label x={470} y={450} start={W(3, 'one hundred eighty')} size={52} color={AMB} weight={900}>each amber corner</Label>
        {[0, 1, 2].map((i) => <Chip key={i} x={180 + i * 280} y={540} start={W(3, 'one hundred eighty', 0, i * 6)} color={AMB} size={56} soft>182</Chip>)}
        <Eq x={470} y={680} tex={T`3\times182=546`} start={W(3, 'each corner')} size={64} />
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
  const bug: Bug = f >= L2 ? walk(f, route2, t2, 12) : walk(f, route1, t1, 12);
  const edges = { [ek('000', '100')]: { color: BLU, w: 14 }, [ek('000', '010')]: { color: OK, w: 14 }, [ek('000', '001')]: { color: PNK, w: 14 } };
  const evenT = wf(scene, 3, 'even');
  const tA = wf(scene, 0, 'across'), tU = wf(scene, 0, 'up'), tN = wf(scene, 0, 'and in', 1);
  return (
    <>
      <Graph edges={edges} bug={bug} />
      <Label x={450} y={730} start={tA} size={50} color={BLU} weight={900}>across</Label>
      <Label x={190} y={520} start={tU} size={50} color={OK} weight={900}>up</Label>
      <Label x={505} y={622} start={tN} size={50} color={PNK} weight={900}>in</Label>
      <Switch x={950} y={200} label="across" color={BLU} on={swState(f, a)} start={tA} />
      <Switch x={950} y={360} label="up" color={OK} on={swState(f, u)} start={tU} />
      <Switch x={950} y={520} label="in" color={PNK} on={swState(f, n)} start={tN} />
      <Win from={wf(scene, 1, 'home is')} to={L2}>
        <Chip x={1380} y={690} start={wf(scene, 1, 'all three')} color={GRN} size={56}>home = all off</Chip>
      </Win>
      <Win from={wf(scene, 2, 'back home')} to={L3}>
        <Chip x={1380} y={690} start={wf(scene, 2, 'every switch')} color={GRN} size={56}>back home = all off</Chip>
      </Win>
      <Win from={L3}>
        {[200, 360, 520].map((y, i) => <Chip key={i} x={1750} y={y + 6} start={evenT + i * 5} color={[BLU, OK, PNK][i]} size={50} soft>even</Chip>)}
        <Eq x={1380} y={690} tex={T`\text{even}+\text{even}+\text{even}=6`} start={wf(scene, 3, 'to six', 1)} size={60} />
      </Win>
    </>
  );
};

// ---------- solution 2: cases ----------
const CX = [50, 665, 1280];
const CWD = 590;
const SolCases: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const cardY = 160, cardH = 570;
  const titles = [T`6+0+0`, T`4+2+0`, T`2+2+2`];
  const ts = [L(0, 0.02), L(1, 0.02), L(3, 0.02)];
  const mid = (i: number) => CX[i] + CWD / 2;
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <Card x={CX[i]} y={cardY} w={CWD} h={cardH} start={ts[i]} color={[GRN, VIO, AMB][i]} />
          <Eq x={mid(i)} y={cardY + 14} tex={titles[i]} start={ts[i] + 4} size={72} color={[GRN, VIO, AMB][i]} />
        </div>
      ))}
      {/* case 1 */}
      <Label x={mid(0)} y={cardY + 140} start={W(0, 'one switch')} size={50} w={520}>one switch, 6 flips</Label>
      <Eq x={mid(0)} y={cardY + 230} tex={T`3 \text{ switches}`} start={W(0, 'each switch')} size={60} />
      <Chip x={mid(0)} y={cardY + 370} start={W(0, 'three ways')} color={GRN} size={68}>3 ways</Chip>
      {/* case 2 */}
      <Label x={mid(1)} y={cardY + 100} start={W(1, 'pick them')} size={48} w={560}>pick the switches</Label>
      <Eqp x={mid(1)} center y={cardY + 148} parts={[[T`3 \times 2`, W(1, 'three times')], [T`= 6`, W(1, 'six ways')]]} size={58} />
      <Label x={mid(1)} y={cardY + 230} start={W(2, 'place')} size={48} w={560}>place the 2 flips</Label>
      <Eqp x={mid(1)} center y={cardY + 310} parts={[[T`\dfrac{6\cdot5}{2}`, W(2, 'six times five')], [T`= 15`, W(2, 'fifteen')]]} size={56} />
      <Eqp x={mid(1)} center y={cardY + 474} parts={[[T`6 \times 15`, W(2, 'six times', 0, 0, 1)], [T`= 90`, W(2, 'ninety')]]} size={58} lastColor={VIO} />
      {/* case 3 */}
      <Label x={CX[2] + 40} y={cardY + 160} center={false} start={W(3, 'pick two')} size={50} color={BLU}>across</Label>
      <Eqp x={CX[2] + 235} y={cardY + 118} parts={[[T`\dfrac{6\cdot5}{2}`, W(3, 'six moves')], [T`= 15`, W(3, 'fifteen')]]} size={56} />
      <Label x={CX[2] + 40} y={cardY + 334} center={false} start={W(4, 'pick two')} size={50} color={OK}>up</Label>
      <Eqp x={CX[2] + 235} y={cardY + 292} parts={[[T`\dfrac{4\cdot3}{2}`, W(4, 'other four')], [T`= 6`, W(4, 'six ways')]]} size={56} />
      <Eqp x={mid(2)} center y={cardY + 474} parts={[[T`15 \times 6`, W(4, 'fifteen times')], [T`= 90`, W(4, 'ninety')]]} size={58} lastColor={AMB} />
      <Win from={L(5)} to={L(6)}>
        <Eqp x={960} y={745} center parts={[[T`3 + 90 + 90`, W(5, 'three plus')], [T`= 183`, W(5, 'one hundred')]]} size={68} lastColor={OK} />
        <Tick x={1520} y={760} start={W(5, 'matches')} color={OK}>matches</Tick>
      </Win>
      <Win from={L(6)}>
        <Chip x={960} y={746} start={W(6, 'when getting')} color={VIO} size={52}>Use it when home means every flip cancels out</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Slots: React.FC<{ x: number; y: number; cols: string[]; start: number }> = ({ x, y, cols, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: ease(f, start, 8) }}>
      {cols.map((c, i) => <div key={i} style={{ width: 100, height: 100, borderRadius: 20, background: c, transform: `scale(${pop(f, start + i * 3)})` }} />)}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const t1 = at(scene, 1), t2 = at(scene, 2), t3 = at(scene, 3), t4 = at(scene, 4);
  const head = (start: number, txt: string) => <Chip x={960} y={185} start={start} color={RED} size={60}>{txt}</Chip>;
  const card = <Card x={170} y={150} w={1580} h={640} start={0} />;
  return (
    <>
      <Win from={0} to={t1}>
        {card}
        {head(W(0, 'seven hundred'), 'Choice E · 729')}
        <Eqp x={960} y={300} center parts={[[T`729`, W(0, 'seven hundred')], [T`= 3^6`, W(0, 'counts')]]} size={96} lastColor={RED} />
        <Label x={960} y={470} start={W(0, 'every walk')} size={56} color={RED} weight={900}>all walks, wherever they end</Label>
      </Win>
      <Win from={t1} to={t2}>
        {card}
        {head(t1 + 2, 'Choice C · 180')}
        <Eqp x={960} y={300} center parts={[[T`180`, W(1, 'one hundred')], [T`= 90 + 90`, W(1, 'ninety plus')]]} size={96} lastColor={RED} />
        <Label x={960} y={470} start={W(1, 'forgets')} size={56} color={RED} weight={900}>forgets the one-switch walks</Label>
        <Chip x={960} y={600} start={W(1, 'three walks')} color={RED} size={64}>+ 3</Chip>
      </Win>
      <Win from={t2} to={t3}>
        {card}
        {head(t2 + 2, 'Choice A · 93')}
        <Eqp x={960} y={300} center parts={[[T`93`, t2 + 4], [T`= 3 + 90`, W(2, 'just three')]]} size={96} lastColor={RED} />
        <Label x={760} y={480} start={W(2, 'left out')} size={60} color={MET} weight={900}>
          <span style={{ textDecoration: 'line-through' }}>4 + 2 + 0</span>
        </Label>
        <Cross x={1180} y={510} start={W(2, 'case two')} size={90} />
        <Label x={960} y={620} start={W(2, 'left out')} size={52} color={RED} weight={900}>case two left out</Label>
      </Win>
      <Win from={t3} to={t4}>
        {card}
        {head(t3 + 2, 'Choice B · 138')}
        <Eqp x={960} y={300} center parts={[[T`138`, t3 + 4], [T`= 3 + 45 + 90`, W(3, 'only three')]]} size={96} lastColor={RED} />
        <Label x={960} y={480} start={W(3, 'three choices')} size={56} color={RED} weight={900}>3 choices of switches, not 6</Label>
        <Eq x={960} y={600} tex={T`3\times15 = 45`} start={W(3, 'switches')} size={72} />
      </Win>
      <Win from={t4}>
        {card}
        {head(t4 + 2, 'Choice B · 138')}
        <Slots x={360} y={300} cols={[BLU, BLU, BLU, BLU, OK, OK]} start={W(4, 'across four')} />
        <Label x={1130} y={320} start={W(4, 'across four')} size={52} color={BLU} weight={900} center={false}>across 4, up 2</Label>
        <Slots x={360} y={412} cols={[OK, OK, OK, OK, BLU, BLU]} start={W(4, 'up four')} />
        <Label x={1130} y={432} start={W(4, 'up four')} size={52} color={OK} weight={900} center={false}>up 4, across 2</Label>
        <Chip x={960} y={534} start={W(4, 'up four', 0, 20)} color={RED} size={60}>different walks!</Chip>
        <Eqp x={960} y={650} center parts={[[T`3\times2`, W(4, 'across twice')], [T`= 6`, W(4, 'so')]]} size={72} lastColor={VIO} />
      </Win>
    </>
  );
};

// ---------- variant: four lamps ----------
const LX = [400, 700, 1000, 1300];
const LampRow: React.FC<{ y: number; swY: number; start: number }> = ({ y, swY, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 10) }}>
      {LX.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x - 56, top: y - 56, width: 112, height: 112, borderRadius: '50%', background: '#e4e7ef', border: '6px solid #b3bbcd', boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', left: x - 75, top: swY, width: 150, height: 76, borderRadius: 38, background: '#cfd4e1', boxShadow: 'inset 0 3px 8px rgba(0,0,0,0.12)' }}>
            <div style={{ position: 'absolute', top: 7, left: 7, width: 62, height: 62, borderRadius: '50%', background: '#fff', boxShadow: '0 3px 10px rgba(0,0,0,0.25)' }} />
          </div>
          <div style={{ position: 'absolute', left: x - 75, top: y + 62, width: 150, textAlign: 'center', fontSize: 48, fontWeight: 900, color: MET }}>off</div>
        </div>
      ))}
    </div>
  );
};
const LampsScene: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause = false }) => {
  const q = (i: number, p: string) => (pause ? INF : wf(scene, i, p));
  return (
    <>
      <Chip x={60} y={145} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
      <QCard x={60} y={250} w={pause ? 1340 : 1800} sz={48}>
        Four lamps, all off. Each move flips <Mark on={q(0, 'switch')}>one lamp’s switch</Mark>. How many lists of <Mark on={q(1, 'exactly four')}>exactly 4 moves</Mark> leave <Mark on={q(1, 'every lamp')}>every lamp off</Mark> at the end?
      </QCard>
      <LampRow y={pause ? 570 : 485} swY={pause ? 705 : 612} start={pause ? 0 : wf(scene, 0, 'four lamps')} />
      {!pause && (
        <>
          <Slots x={720} y={722} cols={['#e4e7ef', '#e4e7ef', '#e4e7ef', '#e4e7ef']} start={wf(scene, 1, 'exactly four')} />
          <Label x={1250} y={750} start={wf(scene, 1, 'every lamp')} size={52} color={GRN} weight={900} center={false}>all off at the end</Label>
          <Label x={620} y={745} start={wf(scene, 1, 'leave')} size={72} color={VIO} weight={900}>?</Label>
        </>
      )}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <LampsScene scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <LampsScene scene={scene} pause />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const W = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <Label x={460} y={145} start={W(0, 'even')} size={60} color={GRN} weight={900}>each lamp: even</Label>
      <Chip x={1380} y={138} start={W(0, 'four')} color={VIO} size={56}>flips add up to 4</Chip>
      <Card x={60} y={245} w={800} h={360} start={L(1)} color={GRN} />
      <Eq x={460} y={252} tex={T`4+0+0+0`} start={L(1) + 4} size={72} color={GRN} />
      <Label x={460} y={385} start={W(1, 'one lamp')} size={52} w={700}>one lamp, 4 flips</Label>
      <Chip x={460} y={470} start={W(1, 'four ways', 1)} color={GRN} size={68}>4 ways</Chip>
      <Card x={900} y={245} w={960} h={505} start={L(2)} color={VIO} />
      <Eq x={1380} y={252} tex={T`2+2+0+0`} start={L(2) + 4} size={72} color={VIO} />
      <Eqp x={1380} y={375} center parts={[[T`\dfrac{4\cdot3}{2}`, W(2, 'four times')], [T`= 6 \text{ pairs}`, W(2, 'six pairs')]]} size={56} />
      <Win from={L(2)} to={L(3)}>
        <Label x={1380} y={540} start={W(2, 'both')} size={48} color={C.ink} weight={800} w={860}>both flip twice, so swapping them gives the same pair</Label>
      </Win>
      <Win from={L(3)}>
        <Slots x={1000} y={545} cols={[BLU, BLU, OK, OK]} start={W(3, 'pick two')} />
        <Chip x={1700} y={550} start={W(3, 'six ways')} color={VIO} size={52}>6 ways</Chip>
        <Eqp x={1380} y={652} center parts={[[T`6\times6`, W(3, 'six times')], [T`= 36`, W(3, 'thirty six')]]} size={56} lastColor={VIO} />
      </Win>
      <Eqp x={960} y={765} center parts={[[T`4+36`, W(4, 'four plus')], [T`= 40`, W(4, 'forty')]]} size={80} lastColor={OK} />
      <Answer x={190} y={745} value="40" start={lineEnd(scene, 4)} chime={CHIME} />
      <Confetti x={190} y={745} start={lineEnd(scene, 4)} seed={5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Win from={0} to={at(scene, 1)}>
      <Label x={960} y={200} start={wf(scene, 0, 'the big idea')} size={80} weight={900} w={1500}>Back home =</Label>
      <Label x={960} y={320} start={wf(scene, 0, 'every switch')} size={80} weight={900} color={GRN} w={1500}>every switch flipped an even number of times</Label>
      <Chip x={460} y={640} start={wf(scene, 0, 'every switch')} color={BLU} size={52} soft>across: even</Chip>
      <Chip x={960} y={640} start={wf(scene, 0, 'every switch', 0, 6)} color={OK} size={52} soft>up: even</Chip>
      <Chip x={1460} y={640} start={wf(scene, 0, 'every switch', 0, 12)} color={PNK} size={52} soft>in: even</Chip>
    </Win>
    <SignOff start={wf(scene, 1, 'you have')} text="You have got this!" />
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

// YouTube thumbnail (`<slug>-thumb`): the cube big, START (green, with the bug), a dotted trail along three edges. No numbers, no groups.
const THUMB = { tx: -285, ty: -282, sc: 1.15 };
const tp = (c: string): [number, number] => [THUMB.tx + POS[c][0] * THUMB.sc, THUMB.ty + POS[c][1] * THUMB.sc];
export const Thumb: React.FC = () => {
  const trail = ['000', '100', '110', '111'];
  const paths = trail.slice(0, -1).map((c, i) => {
    const A = tp(c), B = tp(trail[i + 1]);
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const len = Math.hypot(dx, dy);
    const k = 46;
    return `M ${A[0]} ${A[1]} Q ${mx - (dy / len) * k} ${my + (dx / len) * k} ${B[0]} ${B[1]}`;
  });
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Round', <span key="u" style={{ color: RED }}>Trip?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          {paths.map((d, i) => <path key={i} d={d} stroke={VIO} strokeWidth={12} strokeLinecap="round" strokeDasharray="1 24" fill="none" />)}
        </svg>
        <Graph w={660} h={660} tx={THUMB.tx} ty={THUMB.ty} sc={THUMB.sc} r={36} bugSize={96}
          colorOf={(c) => (c === '000' ? GRN : null)} bug={{ a: '000', b: '000', p: 0 }} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
