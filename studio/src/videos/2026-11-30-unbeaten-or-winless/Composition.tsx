import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-11-30-unbeaten-or-winless';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // perfect
const PUR = '#7b61ff'; // winless
const AMB = '#f59f0a'; // both / overlap
const RED = '#ef4343'; // traps only
const OK = '#21c45d'; // correct answers
const GREY = '#b8bfcc';
const BASE = '#cfd4df';
const INK = C.ink;
const DK = '#6b7280';

type Pt = [number, number];

// ---------- timing helpers ----------
const clean = (t: string) => t.replace(/<[^>]*>/g, '').toLowerCase();
/** Scene-relative frame where `phrase` is (about) spoken in line i: character position inside the voiced part of the line. */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const t = clean(l.text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}: ${t}`);
  return l.from + 4 + Math.round((k / t.length) * (l.frames - 18)) + off;
};
/** Frame near the end of line i (chimes go here, never over the number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- the tournament graph ----------
const hex = (cx: number, cy: number, r: number): Pt[] =>
  Array.from({ length: 6 }, (_, k): Pt => {
    const a = ((-90 + 60 * k) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const pent = (cx: number, cy: number, r: number): Pt[] =>
  Array.from({ length: 5 }, (_, k): Pt => {
    const a = ((-90 + 72 * k) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const NAMES = 'ABCDEF';
const TAG6: Pt[] = [[100, -48], [92, -58], [102, 36], [100, 56], [-102, 52], [-102, -52]];
const TAG5: Pt[] = [[100, -48], [0, -88], [100, 40], [-100, 40], [-96, -50]];
const others = (k: number, n = 6) => Array.from({ length: n }, (_, j) => j).filter((j) => j !== k);

/** A game result: an edge a-b; `win` = the winner (arrow from winner to loser); no `win` = a plain highlight. */
type Ov = { a: number; b: number; win?: number; color: string; start: number; end?: number; w?: number; dur?: number; both?: boolean; dash?: boolean };
type Ring = { i: number; color: string; start: number; end?: number; tag?: string };
type Mk = { a: number; b: number; color: string; start: number; end?: number };
type Badge = { i: number; text: string; start: number; end?: number; color?: string };
type Move = { i: number; to: Pt; start: number; dur: number };

/** `k` beats each of `to`, starting at `start`, one every `step` frames. */
const wins = (k: number, to: number[], start: number, step: number, color: string, end?: number, dur = 12): Ov[] =>
  to.map((j, n) => ({ a: k, b: j, win: k, color, start: start + n * step, end, dur }));
/** Each of `from` beats `k` (arrows into k). */
const loses = (k: number, from: number[], start: number, step: number, color: string, end?: number, dur = 12): Ov[] =>
  from.map((j, n) => ({ a: j, b: k, win: j, color, start: start + n * step, end, dur }));

const Graph: React.FC<{
  pts: Pt[];
  center: Pt;
  ov?: Ov[];
  rings?: Ring[];
  marks?: Mk[];
  badges?: Badge[];
  moves?: Move[];
  ghosts?: { i: number; start: number; dur: number }[]; // nodes that fade out (and their games)
  tagOff?: Pt[];
  opacity?: number;
  w?: number;
  h?: number;
  nodeR?: number;
  edgeW?: number;
  arrow?: number;
  tagSize?: number;
  hideEdgeBase?: boolean;
  hideNodes?: number[];
  baseColor?: string;
  baseW?: number;
}> = ({ pts, center, ov = [], rings = [], marks = [], badges = [], moves = [], ghosts = [], tagOff, opacity = 1, w = 1920, h = 1080, nodeR = 44, edgeW = 8, arrow = 1, tagSize = 48, hideEdgeBase, hideNodes = [], baseColor = BASE, baseW = 4.5 }) => {
  const f = useCurrentFrame();
  const n = pts.length;
  const off = tagOff ?? (n === 6 ? TAG6 : TAG5);
  const P = (i: number): Pt => {
    const m = moves.find((x) => x.i === i);
    if (!m) return pts[i];
    const p = ease(f, m.start, m.dur);
    return [pts[i][0] + (m.to[0] - pts[i][0]) * p, pts[i][1] + (m.to[1] - pts[i][1]) * p];
  };
  const gh = (i: number) => {
    const g = ghosts.find((x) => x.i === i);
    return g ? ease(f, g.start, g.dur) : 0;
  };
  const gap = nodeR + 8;
  const pairs: [number, number][] = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) pairs.push([a, b]);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={w} height={h}>
      {!hideEdgeBase &&
        pairs.map(([a, b]) => {
          const A = P(a), B = P(b);
          const o = (1 - gh(a)) * (1 - gh(b));
          if (o <= 0.01) return null;
          return <line key={`${a}-${b}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={baseColor} strokeWidth={baseW} opacity={o} />;
        })}
      {ov.map((e, idx) => {
        if (f < e.start || f >= (e.end ?? INF)) return null;
        const A = P(e.a), B = P(e.b);
        const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy);
        const ux = dx / d, uy = dy / d;
        const winner = e.win ?? e.a;
        const fromA = winner === e.a;
        const S: Pt = fromA ? A : B;
        const E: Pt = fromA ? B : A;
        const sx = (E[0] - S[0]) / d, sy = (E[1] - S[1]) / d;
        const p = ease(f, e.start, e.dur ?? 12);
        const x1 = S[0] + sx * gap, y1 = S[1] + sy * gap;
        const len = d - 2 * gap;
        const x2 = x1 + sx * len * p, y2 = y1 + sy * len * p;
        const o = (1 - ease(f, (e.end ?? INF) - 6, 6)) * (1 - gh(e.a)) * (1 - gh(e.b));
        const mx = x1 + sx * len * 0.5, my = y1 + sy * len * 0.5;
        const sz = 24 * arrow;
        const shake = e.both ? Math.sin(f * 1.6) * 5 : 0;
        const tx = -uy * shake, ty = ux * shake;
        const head = (cx: number, cy: number, dxu: number, dyu: number, key: string) => (
          <polygon key={key} points={`${cx + dxu * sz * 0.9},${cy + dyu * sz * 0.9} ${cx - dxu * sz * 0.6 - dyu * sz * 0.8},${cy - dyu * sz * 0.6 + dxu * sz * 0.8} ${cx - dxu * sz * 0.6 + dyu * sz * 0.8},${cy - dyu * sz * 0.6 - dxu * sz * 0.8}`} fill={e.color} />
        );
        return (
          <g key={idx} opacity={o} transform={`translate(${tx} ${ty})`}>
            {e.both ? (
              <>
                <line x1={A[0] + ux * gap} y1={A[1] + uy * gap} x2={B[0] - ux * gap} y2={B[1] - uy * gap} stroke={e.color} strokeWidth={e.w ?? edgeW} strokeLinecap="round" opacity={ease(f, e.start, 8)} />
                {p > 0.3 && head(mx - ux * sz * 1.5, my - uy * sz * 1.5, ux, uy, 'h1')}
                {p > 0.3 && head(mx + ux * sz * 1.5, my + uy * sz * 1.5, -ux, -uy, 'h2')}
              </>
            ) : (
              <>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={e.color} strokeWidth={e.w ?? edgeW} strokeLinecap="round" strokeDasharray={e.dash ? '2 14' : undefined} />
                {e.win !== undefined && p > 0.55 && head(mx, my, sx, sy, 'h')}
              </>
            )}
          </g>
        );
      })}
      {marks.map((m, i) => {
        if (f < m.start || f >= (m.end ?? INF)) return null;
        const A = P(m.a), B = P(m.b);
        const pp = pop(f, m.start);
        return <circle key={i} cx={(A[0] + B[0]) / 2} cy={(A[1] + B[1]) / 2} r={44 * Math.min(1.1, pp)} fill="none" stroke={m.color} strokeWidth={9} opacity={1 - ease(f, (m.end ?? INF) - 6, 6)} />;
      })}
      {pts.map((_, i) => {
        if (hideNodes.includes(i)) return null;
        const p = P(i);
        const g = gh(i);
        return (
          <g key={i} opacity={1 - 0.8 * g}>
            <circle cx={p[0]} cy={p[1]} r={nodeR} fill="#fff" stroke={GREY} strokeWidth={4} />
            <text x={p[0]} y={p[1] + 2} fontSize={nodeR * 1.1} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={INK}>
              {NAMES[i]}
            </text>
          </g>
        );
      })}
      {rings.map((r, k) => {
        if (f < r.start || f >= (r.end ?? INF)) return null;
        const p = P(r.i);
        const o = ease(f, r.start, 8) * (1 - ease(f, (r.end ?? INF) - 6, 6)) * (1 - gh(r.i));
        const tp: Pt = [p[0] + off[r.i][0], p[1] + off[r.i][1]];
        return (
          <g key={k} opacity={o}>
            <circle cx={p[0]} cy={p[1]} r={nodeR + 12} fill="none" stroke={r.color} strokeWidth={9} />
            {r.tag && (
              <g transform={`translate(${tp[0]} ${tp[1]}) scale(${Math.min(1.08, pop(f, r.start))})`}>
                <rect x={-66} y={-tagSize * 0.7} width={132} height={tagSize * 1.4} rx={tagSize * 0.7} fill={r.color} />
                <text x={0} y={2} fontSize={tagSize} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill="#fff">
                  {r.tag}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {badges.map((b, k) => {
        if (f < b.start || f >= (b.end ?? INF)) return null;
        const p = P(b.i);
        const dx = p[0] - center[0], dy = p[1] - center[1], d = Math.hypot(dx, dy) || 1;
        const bx = p[0] + (dx / d) * 76, by = p[1] + (dy / d) * 76;
        const col = b.color ?? DK;
        return (
          <g key={k} transform={`translate(${bx} ${by}) scale(${Math.min(1.1, pop(f, b.start))})`} opacity={(1 - ease(f, (b.end ?? INF) - 6, 6)) * (1 - gh(b.i))}>
            <circle r={32} fill={col} />
            <text y={2} fontSize={48} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill="#fff">
              {b.text}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------- panel building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = INK, center = false,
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
/** Parts of one row, each fading in at its own frame (a total shows only when it is said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A piece of a row with a red strike through it from `start`. */
const Struck: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${p * 100}% + 12px)`, height: 10, marginTop: -5, borderRadius: 5, background: RED, transform: 'rotate(-6deg)' }} />
    </span>
  );
};

const Boxed: React.FC<{ start: number; color: string; label: string; below?: boolean; children: React.ReactNode }> = ({ start, color, label, below = false, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '8px 18px', border: `6px solid ${color}`, borderColor: p > 0 ? color : 'transparent', borderRadius: 20, background: `${color}${p > 0.5 ? '18' : '00'}` }}>
      {children}
      <span style={{ position: 'absolute', left: below ? -6 : '50%', top: below ? 'calc(100% + 40px)' : -62, transform: below ? 'none' : 'translateX(-50%)', opacity: p, fontSize: 48, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</span>
    </span>
  );
};

const Badge81: React.FC<{ x: number; y: number; start: number; tex: string }> = ({ x, y, start, tex }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 140, top: y - 140, width: 280, height: 280, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <Tex tex={tex} size={92} color="#fff" />
    </div>
  );
};

// ---------- Venn ----------
const VR = 200;
const VD = 260;
/** Two circles centred on (cx, cy) at scale s; the lens (overlap) is shaded amber from `lensAt`. */
const Venn: React.FC<{ cx: number; cy: number; s: number; leftAt?: number; rightAt?: number; lensAt?: number; lensEnd?: number; rightDash?: boolean; end?: number }> = ({
  cx, cy, s, leftAt = INF, rightAt = INF, lensAt = INF, lensEnd = INF, rightDash = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const r = VR * s, d = VD * s;
  const lx = cx - d / 2, rx = cx + d / 2;
  const lp = ease(f, leftAt, 14), rp = ease(f, rightAt, 14);
  const lens = ease(f, lensAt, 14) * (1 - ease(f, lensEnd - 8, 8));
  const id = `lc-${Math.round(cx)}-${Math.round(cy)}-${Math.round(s * 100)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <defs>
        <clipPath id={id}>
          <circle cx={lx} cy={cy} r={r} />
        </clipPath>
      </defs>
      {lp > 0 && <circle cx={lx} cy={cy} r={r * (0.8 + 0.2 * lp)} fill={`${GRN}2e`} stroke={GRN} strokeWidth={7} opacity={lp} />}
      {rp > 0 && (
        <circle cx={rx} cy={cy} r={r * (0.8 + 0.2 * rp)} fill={rightDash ? 'none' : `${PUR}2a`} stroke={PUR} strokeWidth={7} strokeDasharray={rightDash ? '18 14' : undefined} opacity={rp} />
      )}
      {lens > 0 && rp > 0.9 && lp > 0.9 && <circle cx={rx} cy={cy} r={r} fill={AMB} opacity={0.62 * lens} clipPath={`url(#${id})`} />}
    </svg>
  );
};
/** Venn region label (HTML so it stays 48 px+ whatever the Venn scale). */
const VennText: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => (
  <Label x={x} y={y} start={start} end={end} center size={48} weight={900}>
    {children}
  </Label>
);

// ---------- question card and the choice row ----------
const HI: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}38, ${color}38)`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>
      {children}
    </span>
  );
};
const HALF = <span>½</span>;
type QM = { teams?: number; once?: number; half?: number; ties?: number; goal?: number };
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; five?: boolean; m?: QM; start?: number; end?: number }> = ({ x, y, w, sz, five = false, m = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, start, 8), opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <HI on={m.teams ?? INF} color={GRN}>{five ? 'Five' : 'Six'} teams</HI> play a tournament in which <HI on={m.once ?? INF} color={GRN}>every two teams play each other once</HI>. Each game is won by either team with <HI on={m.half ?? INF} color={AMB}>probability {HALF}, independently</HI>, and there are <HI on={m.ties ?? INF} color={AMB}>no ties</HI>. What is the probability that <HI on={m.goal ?? INF} color={PUR}>some team wins all its games or some team loses all its games</HI>?
    </div>
  );
};
const CH_TEX = [T`\dfrac{3}{32}`, T`\dfrac{3}{16}`, T`\dfrac{33}{128}`, T`\dfrac{81}{256}`, T`\dfrac{87}{256}`];
type Red = { i: number; start: number; end: number };
const ChipRow: React.FC<{ x: number; y: number; start?: number; end?: number; pulses?: (number | undefined)[]; okAt?: number; reds?: Red[]; muteAt?: number; gap?: number; scale?: number }> = ({
  x, y, start = 0, end = INF, pulses = [], okAt = INF, reds = [], muteAt = INF, gap = 10, scale = 1,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, transformOrigin: '0 0', ...fadeUp(f, start, 8), opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${scale})` }}>
      {CH_TEX.map((c, i) => {
        const pl = pulses[i] === undefined ? 0 : Math.sin(Math.PI * clamp01((f - (pulses[i] as number)) / 28));
        const green = i === 3 && f >= okAt;
        const red = reds.some((r) => r.i === i && f >= r.start && f < r.end);
        const mute = f >= muteAt;
        const gp = green ? pop(f, okAt) : 1;
        const border = green ? OK : red ? RED : pl > 0.05 ? PUR : 'transparent';
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : red ? '#fde8e8' : C.card, color: green ? '#fff' : INK, border: `4px solid ${border}`, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, opacity: mute ? 0.45 : 1, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * pl) * Math.min(1.12, 0.7 + 0.42 * gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontWeight: 900, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} color={green ? '#fff' : INK} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- shared geometry ----------
const G_ALONE = { c: [960, 450] as Pt, r: 270 };
const G_LEFT = { c: [520, 450] as Pt, r: 250 };
const LEFT = hex(520, 450, 250);
const K5 = pent(520, 450, 250);
const ALL = [0, 1, 2, 3, 4, 5];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pts = hex(G_ALONE.c[0], G_ALONE.c[1], G_ALONE.r);
  const hopT = (k: number) => wf(scene, 1, 'some team') + 4 + k * 12;
  const ov: Ov[] = [...wins(0, others(0), 18, 13, GRN, hopT(0), 10)];
  const rings: Ring[] = [{ i: 0, color: GRN, start: 86, end: hopT(0), tag: '5–0' }];
  for (let k = 1; k < 6; k++) {
    ov.push(...wins(k, others(k), hopT(k), 2, GRN, k < 5 ? hopT(k + 1) : undefined, 8));
    rings.push({ i: k, color: GRN, start: hopT(k) + 8, end: k < 5 ? hopT(k + 1) : undefined, tag: '5–0' });
  }
  // the count of teams the highlight has visited so far
  let count = 0;
  for (let k = 0; k < 6; k++) if (f >= hopT(k)) count = k + 1;
  const sixAt = hopT(5);
  return (
    <>
      <Graph pts={pts} center={G_ALONE.c} ov={ov} rings={rings} />
      <Eq x={1560} y={100} start={wf(scene, 0, 'one in')} tex={T`\dfrac{1}{32}`} size={112} color={GRN} center />
      <Label x={1560} y={372} start={wf(scene, 0, 'one in')} center size={52} color={DK}>one team</Label>
      {count > 0 && (
        <div style={{ position: 'absolute', left: 1560, top: 450, transform: 'translateX(-50%)', fontSize: 110, fontWeight: 900, color: count === 6 ? AMB : GRN, whiteSpace: 'nowrap', opacity: ease(f, hopT(0), 8) }}>
          × {count}
        </div>
      )}
      <Label x={1560} y={600} start={sixAt} center size={52} color={DK}>some team: 6× as likely</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 36);
  const pts = hex(G_ALONE.c[0] + (G_LEFT.c[0] - G_ALONE.c[0]) * p, 450, G_ALONE.r + (G_LEFT.r - G_ALONE.r) * p);
  const c: Pt = [G_ALONE.c[0] + (G_LEFT.c[0] - G_ALONE.c[0]) * p, 450];
  const wfq = (i: number, ph: string) => wf(scene, i, ph);
  const pulses: (number | undefined)[] = [
    wf(scene, 3, 'three over thirty-two'), wf(scene, 3, 'three over sixteen'), wf(scene, 3, 'thirty-three'),
    wf(scene, 4, 'eighty-one'), wf(scene, 4, 'eighty-seven'),
  ];
  // the 15 grey games pulse once on "every two teams play each other once"
  const pulse = Math.sin(Math.PI * clamp01((f - wfq(0, 'every two')) / 36));
  return (
    <>
      <Graph pts={pts} center={c} edgeW={8} baseColor={pulse > 0.05 ? `rgb(${207 - 100 * pulse},${212 - 100 * pulse},${223 - 60 * pulse})` : BASE} />
      <QCard x={900} y={116} w={960} sz={42} m={{ teams: wfq(0, 'six teams'), once: wfq(0, 'every two'), half: wfq(1, 'each game'), ties: wfq(1, 'no ties'), goal: wfq(2, 'some team wins') }} />
      <ChipRow x={900} y={640} start={4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = wf(scene, 1, 'each team');
  return (
    <>
      <Graph pts={LEFT} center={G_LEFT.c} ov={others(0).map((j, n) => ({ a: 0, b: j, color: AMB, start: L1 + 10 + n * 10, w: 9 }))} />
      <Label x={900} y={130} start={4} size={56} color={DK}>What we know</Label>
      <EqSplit x={900} y={230} size={70} parts={[
        [T`\dfrac{6 \times 5}{2}`, wf(scene, 1, 'six times five')],
        [T`= 15`, wf(scene, 1, 'fifteen')],
        [<span key="g" style={{ fontSize: 52, color: DK }}>games</span>, wf(scene, 1, 'in all')],
      ]} />
      <Chip x={900} y={460} start={wf(scene, 2, 'a team that wins')} color={GRN}>perfect = wins every game</Chip>
      <Chip x={900} y={560} start={wf(scene, 2, 'a team that loses')} color={PUR}>winless = loses every game</Chip>
      <Label x={900} y={700} start={wf(scene, 3, 'we want')} size={56} w={960}>
        <span style={{ color: GRN }}>perfect</span> OR <span style={{ color: PUR }}>winless</span> <span style={{ color: DK }}>(or both)</span>
      </Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Graph pts={LEFT} center={G_LEFT.c} opacity={0.06} />
    <QCard x={900} y={116} w={960} sz={42} m={{ teams: 0, once: 0, half: 0, ties: 0, goal: 0 }} />
    <ChipRow x={900} y={640} />
    <Countdown scene={scene} seconds={5} x={520} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Graph pts={K5} center={G_LEFT.c} opacity={0.06} />
    <QCard x={900} y={150} w={960} sz={42} five />
    <Countdown scene={scene} seconds={5} x={520} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: perfect ----------
const SolPerfect: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const start1 = wf(scene, 0, 'it plays five');
  const aWin = wins(0, others(0), start1 + 6, 22, GRN, L(5, 0.0));
  const clash = wf(scene, 2, 'those two teams');
  const reset = wf(scene, 2, 'one of them loses');
  // L3: A and B both perfect: the A-B game is the clash; B also beats C..F
  const clashOv: Ov[] = [
    { a: 0, b: 1, color: RED, start: clash, end: L(3, 0), both: true, w: 9 },
    ...wins(1, [2, 3, 4, 5], clash, 3, GRN, L(3, 0)),
  ];
  // L6: B's 5 games purple into B
  const b6 = wf(scene, 5, 'winless works');
  const bLose = loses(1, others(1), b6 + 6, 12, PUR);
  // A's five games: green until L6 starts; the A-B game is replaced by the clash during L3
  const aOvs = aWin.map((e) => (e.b === 1 ? { ...e, end: clash } : e)).concat(
    [{ a: 0, b: 1, win: 0, color: GRN, start: L(3, 0), end: L(5, 0), dur: 4 } as Ov],
  );
  const boxes = ALL.map((i) => wf(scene, 3, 'six', 0) + 8 + i * 12);
  void f;
  return (
    <>
      <Graph
        pts={LEFT}
        center={G_LEFT.c}
        ov={[...aOvs, ...clashOv, ...bLose]}
        rings={[
          { i: 0, color: GRN, start: start1 + 100, end: L(5, 0), tag: '5–0' },
          { i: 1, color: GRN, start: clash + 4, end: L(3, 0), tag: '5–0' },
          { i: 1, color: PUR, start: b6 + 40, tag: '0–5' },
        ]}
      />
      <Chip x={900} y={130} start={start1} end={L(2, 0)} color={GRN}>Team A wins all 5 games</Chip>
      {/* L2: five 1/2 tiles */}
      <EqSplit x={900} y={260} size={56} end={L(2, 0)} gap={12} parts={[
        ...[0, 1, 2, 3, 4].flatMap((k): Part[] => {
          const t = wf(scene, 1, 'one over two, five') + 14 + k * 22;
          const tile: Part = [<span key={`t${k}`} style={{ display: 'inline-flex', width: 84, height: 84, border: `5px solid ${GRN}`, borderRadius: 16, alignItems: 'center', justifyContent: 'center', background: '#fff' }}><Tex tex={T`\dfrac{1}{2}`} size={52} /></span>, t];
          return k < 4 ? [tile, [<span key={`x${k}`} style={{ fontSize: 48, color: DK }}>×</span>, t + 6]] : [tile];
        }),
        [T`= \dfrac{1}{32}`, wf(scene, 1, 'is one over thirty-two')],
      ]} />
      {/* L3 */}
      <Label x={900} y={130} start={L(2, 0) + 4} end={L(3, 0)} size={56}>Two perfect teams?</Label>
      <Chip x={900} y={300} start={reset} end={L(3, 0)} color={RED} size={50}>✗ one of them loses</Chip>
      {/* L4 */}
      <Label x={900} y={130} start={L(3, 0) + 4} size={52} end={L(5, 0)}>never two perfect at once → <span style={{ color: GRN }}>just add</span></Label>
      <Label x={900} y={225} start={boxes[0]} end={L(5, 0)} size={48} color={DK}>perfect team:</Label>
      {ALL.map((i) => (
        <Chip key={i} x={900 + i * 150} y={300} start={boxes[i]} end={L(5, 0)} color={GRN} soft size={56}>
          {NAMES[i]}
        </Chip>
      ))}
      {/* L5 */}
      <EqSplit x={900} y={470} size={64} end={L(5, 0)} parts={[
        [T`6 \times \dfrac{1}{32}`, wf(scene, 4, 'six times')],
        [T`= \dfrac{6}{32}`, wf(scene, 4, 'six over thirty-two')],
        [T`= \dfrac{3}{16}`, wf(scene, 4, 'three over sixteen')],
      ]} lastColor={GRN} />
      {/* L6 */}
      <EqSplit x={900} y={300} size={64} parts={[
        [<span key="w" style={{ color: PUR, fontSize: 52 }}>winless: also</span>, wf(scene, 5, 'that\'s also')],
        [T`\dfrac{3}{16}`, wf(scene, 5, 'three over sixteen')],
      ]} lastColor={PUR} />
    </>
  );
};

// ---------- solution 1: the overlap ----------
const VC: Pt = [1400, 310];
const VS = 1.0;
const SolOverlap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lensIn = wf(scene, 0, 'perfect team and');
  const twice = wf(scene, 1, 'counted twice');
  const hopStart = wf(scene, 6, 'six choices');
  const hop2 = wf(scene, 6, 'then five');
  const dt1 = Math.floor((hop2 - hopStart - 6) / 6);
  const dt2 = Math.floor((L(7, 0) - 6 - hop2) / 5);
  const order1 = [1, 2, 3, 4, 5, 0];
  const order2 = [2, 3, 4, 5, 1];
  const rings: Ring[] = [
    { i: 0, color: GRN, start: wf(scene, 2, 'team a is perfect'), end: L(6, 0), tag: '5–0' },
    { i: 1, color: PUR, start: wf(scene, 2, 'team b is winless'), end: L(6, 0), tag: '0–5' },
    ...order1.map((i, k): Ring => ({ i, color: GRN, start: hopStart + k * dt1, end: k < 5 ? hopStart + (k + 1) * dt1 : L(8, 0) })),
    ...order2.map((i, k): Ring => ({ i, color: PUR, start: hop2 + k * dt2, end: k < 4 ? hop2 + (k + 1) * dt2 : L(8, 0) })),
  ];
  const a4 = wf(scene, 3, 'all five');
  const b5 = wf(scene, 4, 'four other');
  const ov: Ov[] = [...wins(0, others(0), a4, 10, GRN, L(6, 0)), ...loses(1, [2, 3, 4, 5], b5, 9, PUR, L(6, 0))];
  const both30 = wf(scene, 8, 'thirty over');
  return (
    <>
      <Graph pts={LEFT} center={G_LEFT.c} ov={ov} rings={rings} marks={[{ a: 0, b: 1, color: AMB, start: wf(scene, 3, 'that includes'), end: L(6, 0) }]} />
      <Venn cx={VC[0]} cy={VC[1]} s={VS} leftAt={L(0, 0) + 4} rightAt={L(0, 0) + 10} lensAt={lensIn} />
      <VennText x={1200} y={215} start={L(0, 0) + 14}><span style={{ color: GRN }}>perfect</span></VennText>
      <Eq x={1200} y={270} start={L(0, 0) + 16} tex={T`\dfrac{3}{16}`} size={52} color={GRN} center />
      <VennText x={1600} y={215} start={L(0, 0) + 14}><span style={{ color: PUR }}>winless</span></VennText>
      <Eq x={1600} y={270} start={L(0, 0) + 16} tex={T`\dfrac{3}{16}`} size={52} color={PUR} center />
      {/* lens texts */}
      <VennText x={VC[0]} y={282} start={lensIn + 6} end={twice}>both</VennText>
      <VennText x={VC[0]} y={282} start={twice} end={L(2, 0)}>×2</VennText>
      <VennText x={VC[0]} y={282} start={L(2, 0) + 4} end={both30}>both</VennText>
      <Eq x={VC[0]} y={252} start={both30} tex={T`\dfrac{30}{512}`} size={52} color={INK} center />
      {/* L1 sum */}
      <EqSplit x={900} y={605} size={58} end={L(2, 0)} parts={[
        [T`\dfrac{3}{16} + \dfrac{3}{16}`, wf(scene, 0, 'adding both')],
        [T`= \dfrac{6}{16}`, wf(scene, 0, 'six over sixteen')],
      ]} />
      <Chip x={VC[0]} y={522} start={wf(scene, 1, 'subtract')} end={L(2, 0)} color={AMB} center>− once</Chip>
      {/* L3 */}
      <Chip x={900} y={560} start={rings[0].start} end={L(3, 0)} color={GRN}>A perfect</Chip>
      <Chip x={1230} y={560} start={rings[1].start} end={L(3, 0)} color={PUR}>B winless</Chip>
      {/* L4-L6 counter */}
      <EqSplit x={900} y={545} size={56} end={L(6, 0)} gap={18} parts={[
        [<span key="l" style={{ fontSize: 52, color: DK }}>decided games:</span>, L(3, 0) + 6],
        [<span key="5" style={{ fontSize: 60, color: GRN }}>5</span>, a4 + 6],
        [<span key="4" style={{ fontSize: 60, color: PUR }}>+ 4</span>, b5 + 4],
        [<span key="9" style={{ fontSize: 60, color: INK }}>= 9</span>, wf(scene, 5, 'makes nine')],
      ]} />
      <EqSplit x={900} y={625} size={56} end={L(6, 0)} parts={[
        [T`\left(\dfrac{1}{2}\right)^{9}`, wf(scene, 5, 'one over two, nine')],
        [T`= \dfrac{1}{512}`, wf(scene, 5, 'one over five hundred')],
      ]} />
      {/* L7 */}
      <EqSplit x={900} y={560} size={56} end={L(7, 0)} gap={18} parts={[
        [<span key="a" style={{ fontSize: 56, color: GRN }}>6 choices</span>, hopStart],
        [<span key="x" style={{ fontSize: 56, color: DK }}>×</span>, hop2],
        [<span key="b" style={{ fontSize: 56, color: PUR }}>5 choices</span>, hop2],
      ]} />
      {/* L8 */}
      <EqSplit x={900} y={555} size={64} end={L(8, 0)} parts={[
        [T`6 \times 5`, L(7, 0) + 6],
        [T`= 30`, wf(scene, 7, 'thirty pairs')],
        [<span key="p" style={{ fontSize: 52, color: DK }}>pairs</span>, wf(scene, 7, 'thirty pairs', 10)],
      ]} />
      <Label x={900} y={650} start={wf(scene, 7, 'no two pairs')} end={L(8, 0)} size={50}>no two pairs together</Label>
      <Label x={900} y={708} start={wf(scene, 7, 'at most')} end={L(8, 0)} size={48} color={DK}>at most 1 perfect, at most 1 winless</Label>
      {/* L9 */}
      <EqSplit x={900} y={575} size={64} gap={18} parts={[
        [<span key="b" style={{ fontSize: 56, color: AMB }}>both:</span>, wf(scene, 8, 'so the chance')],
        [T`\dfrac{30}{512}`, both30],
      ]} />
    </>
  );
};

// ---------- solution 1: the answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const show = wf(scene, 3, 'eighty-one', -2);
  return (
    <>
      <ChipRow x={900} y={130} okAt={show} />
      <Venn cx={520} cy={440} s={1.0} leftAt={-100} rightAt={-100} lensAt={-100} />
      <VennText x={320} y={350} start={-100}><span style={{ color: GRN }}>perfect</span></VennText>
      <Eq x={320} y={405} start={-100} tex={T`\dfrac{3}{16}`} size={52} color={GRN} center />
      <VennText x={720} y={350} start={-100}><span style={{ color: PUR }}>winless</span></VennText>
      <Eq x={720} y={405} start={-100} tex={T`\dfrac{3}{16}`} size={52} color={PUR} center />
      <Eq x={520} y={392} start={-100} tex={T`\dfrac{30}{512}`} size={52} center />
      <EqSplit x={900} y={320} size={56} parts={[
        [T`\dfrac{3}{16}`, wf(scene, 0, 'three over sixteen')],
        [T`= \dfrac{96}{512}`, wf(scene, 0, 'ninety-six')],
      ]} />
      <EqSplit x={900} y={485} size={56} parts={[
        [T`\dfrac{96}{512}`, wf(scene, 1, 'ninety-six')],
        [T`+ \dfrac{96}{512}`, wf(scene, 1, 'plus')],
        [T`- \dfrac{30}{512}`, wf(scene, 1, 'minus')],
        [T`= \dfrac{162}{512}`, wf(scene, 1, 'gives')],
      ]} />
      <EqSplit x={900} y={648} size={56} parts={[
        [T`\dfrac{162 \div 2}{512 \div 2}`, wf(scene, 2, 'divide')],
      ]} />
      <Badge81 x={1750} y={725} start={show} tex={T`\dfrac{81}{256}`} />
      <Confetti x={1750} y={725} start={show} seed={4} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: shrink the tournament ----------
const MiniIcon: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const a = hex(x + 60, y + 70, 48);
  const b = pent(x + 235, y + 70, 46);
  const edges = (pts: Pt[]) => pts.flatMap((p, i) => pts.slice(i + 1).map((q, j) => <line key={`${i}-${j}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={BASE} strokeWidth={3} />));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080}>
      {edges(a)}
      {a.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={10} fill={i === 0 ? GRN : '#fff'} stroke={i === 0 ? GRN : GREY} strokeWidth={3} />)}
      <path d={`M ${x + 120} ${y + 70} L ${x + 160} ${y + 70}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <polygon points={`${x + 172},${y + 70} ${x + 154},${y + 58} ${x + 154},${y + 82}`} fill={INK} />
      {edges(b)}
      {b.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={10} fill="#fff" stroke={GREY} strokeWidth={3} />)}
    </svg>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const a2 = wf(scene, 1, 'first');
  const gStart = wf(scene, 2, 'set the perfect', 4);
  const b4 = wf(scene, 3, 'losing its four');
  const lStart = wf(scene, 3, 'already lost');
  const ov: Ov[] = [
    ...wins(0, others(0), a2 + 4, 10, GRN),
    ...loses(1, [2, 3, 4, 5], b4, 9, PUR),
  ];
  return (
    <>
      <Graph
        pts={LEFT}
        center={G_LEFT.c}
        ov={ov}
        rings={[
          { i: 0, color: GRN, start: a2 + 40, tag: '5–0' },
          { i: 1, color: PUR, start: b4 + 30 },
        ]}
        moves={[{ i: 0, to: [150, 240], start: gStart, dur: 44 }]}
        ghosts={[{ i: 0, start: gStart, dur: 44 }]}
        badges={[1, 2, 3, 4, 5].map((i, k) => ({ i, text: 'L', start: lStart + k * 9 }))}
      />
      <Chip x={900} y={120} start={L(0, 0) + 8} color={PUR}>Shrink the tournament</Chip>
      <EqSplit x={900} y={210} size={52} end={L(4, 0)} parts={[
        [<span key="s" style={{ fontSize: 50, color: GRN }}>some team perfect:</span>, wf(scene, 1, 'some team')],
        [T`\dfrac{3}{16}`, wf(scene, 1, 'three over sixteen')],
      ]} lastColor={GRN} />
      <Label x={900} y={360} start={wf(scene, 2, 'ten games')} end={L(3, 0)} size={50}>10 games: still a fair toss-up</Label>
      <Label x={900} y={360} start={wf(scene, 3, 'four games here')} end={L(4, 0)} size={50} color={PUR}>B must lose all 4 games here</Label>
      <EqSplit x={900} y={215} size={52} end={L(6, 0)} parts={[
        [T`\left(\dfrac{1}{2}\right)^{4} = \dfrac{1}{16}`, wf(scene, 4, 'one over sixteen')],
      ]} />
      <Label x={900} y={405} start={wf(scene, 4, 'two can')} end={L(6, 0)} size={48} color={DK}>two can't both: they play each other</Label>
      <EqSplit x={900} y={470} size={52} end={L(6, 0)} parts={[
        [T`5 \times \dfrac{1}{16}`, wf(scene, 4, 'so five teams')],
        [T`= \dfrac{5}{16}`, wf(scene, 4, 'five over sixteen')],
      ]} lastColor={PUR} />
      <EqSplit x={900} y={625} size={52} end={L(6, 0)} parts={[
        [T`\textcolor{#0cc281}{\dfrac{3}{16}}`, wf(scene, 5, 'three over sixteen')],
        [T`\times \textcolor{#7b61ff}{\dfrac{5}{16}}`, wf(scene, 5, 'times five')],
        [T`= \dfrac{15}{256}`, wf(scene, 5, 'fifteen')],
      ]} />
      <EqSplit x={900} y={215} size={56} parts={[
        [T`\dfrac{6}{16} = \dfrac{96}{256}`, wf(scene, 6, 'six over sixteen')],
      ]} />
      <EqSplit x={900} y={400} size={56} parts={[
        [T`\dfrac{96}{256}`, wf(scene, 6, 'take away')],
        [T`- \dfrac{15}{256}`, wf(scene, 6, 'fifteen')],
        [T`= \dfrac{81}{256}`, wf(scene, 6, 'eighty-one')],
      ]} lastColor={OK} />
      <Chip x={1400} y={240} start={wf(scene, 6, 'again')} color={AMB}>again!</Chip>
      <Card x={900} y={560} w={960} h={250} start={L(7, 0) + 4} color={GRN} />
      <MiniIcon x={925} y={615} start={L(7, 0) + 8} />
      <Label x={1255} y={590} w={580} start={L(7, 0) + 8} size={48}>
        <span style={{ color: GRN }}>Use it when:</span> one event leaves a smaller copy of the puzzle
      </Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const reds: Red[] = [
    { i: 1, start: 0, end: L(1, 0) },
    { i: 0, start: L(1, 0), end: L(3, 0) },
    { i: 2, start: L(3, 0), end: L(5, 0) },
    { i: 4, start: L(5, 0), end: L(8, 0) },
  ];
  const a2 = wf(scene, 1, 'choice a');
  const aOv = wins(0, others(0), a2, 8, AMB, L(3, 0));
  const aOv2 = wins(0, others(0), L(6, 0) + 6, 10, GRN, L(8, 0));
  const lStart = wf(scene, 6, 'already has');
  const loopOn = f >= L(2, 0) && f < L(3, 0);
  const lp = ease(f, L(2, 0) + 4, 12);
  const forgot = wf(scene, 0, 'forgets');
  return (
    <>
      <Graph
        pts={LEFT}
        center={G_LEFT.c}
        ov={[...aOv, ...aOv2]}
        rings={[{ i: 0, color: GRN, start: L(6, 0) + 50, end: L(8, 0), tag: '5–0' }]}
        badges={[1, 2, 3, 4, 5].map((i, k) => ({ i, text: 'L', start: lStart + k * 8, end: L(8, 0) }))}
      />
      {loopOn && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: lp }} width={1920} height={1080}>
          <ellipse cx={520} cy={106} rx={44} ry={50} fill="none" stroke={DK} strokeWidth={6} strokeDasharray="14 10" />
          <path d="M 470 62 L 570 150 M 570 62 L 470 150" stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
      <ChipRow x={900} y={130} okAt={-100} reds={reds} muteAt={L(8, 0)} />
      {/* L1: B, perfect only */}
      <Card x={900} y={290} w={960} h={335} start={4} end={L(1, 0)} />
      <Eq x={950} y={320} start={6} end={L(1, 0)} tex={T`\dfrac{3}{16}`} size={96} color={RED} />
      <Label x={1130} y={410} start={10} end={L(1, 0)} size={52} color={DK}>perfect only</Label>
      <Venn cx={1640} cy={455} s={0.45} leftAt={10} rightAt={forgot} rightDash end={L(1, 0)} />
      <Label x={1700} y={555} start={forgot} end={L(1, 0)} center size={48} color={PUR}>forgot!</Label>
      {/* L2-L3: A */}
      <Card x={900} y={290} w={960} h={365} start={L(1, 0) + 4} end={L(3, 0)} />
      <EqSplit x={940} y={310} size={54} end={L(3, 0)} parts={[[T`\left(\dfrac{1}{2}\right)^{6} \times 6 = \dfrac{6}{64} = \dfrac{3}{32}`, wf(scene, 1, 'three over thirty-two')]]} color={RED} />
      <Chip x={940} y={500} start={wf(scene, 1, 'six games')} end={L(3, 0)} color={RED}>6 games ✗</Chip>
      <Chip x={1330} y={500} start={wf(scene, 2, 'only five')} end={L(3, 0)} color={OK}>5 games ✓</Chip>
      <Label x={940} y={582} start={L(2, 0) + 6} end={L(3, 0)} size={50} color={DK}>a team can't play itself</Label>
      {/* L4-L5: C */}
      <Card x={900} y={290} w={960} h={400} start={L(3, 0) + 4} end={L(5, 0)} />
      <EqSplit x={930} y={312} size={54} end={L(5, 0)} gap={10} parts={[
        [T`\dfrac{6}{16} -`, wf(scene, 3, 'thirty-three')],
        [<Boxed key="b" start={wf(scene, 3, 'twice')} color={RED} label="subtracted twice ✗" below><Tex tex={T`2 \times`} size={54} /></Boxed>, wf(scene, 3, 'thirty-three')],
        [T`\dfrac{30}{512} = \dfrac{33}{128}`, wf(scene, 3, 'thirty-three')],
      ]} color={RED} />
      <EqSplit x={930} y={548} size={54} end={L(5, 0)} gap={10} parts={[
        [T`\dfrac{6}{16} - 1 \times \dfrac{30}{512} = \dfrac{81}{256}`, wf(scene, 4, 'subtract')],
        [<span key="ok" style={{ fontSize: 56, color: OK }}>✓</span>, wf(scene, 4, 'subtract', 6)],
      ]} color={OK} />
      <Venn cx={1715} cy={400} s={0.4} leftAt={L(4, 0)} rightAt={L(4, 0) + 4} lensAt={L(4, 0) + 10} end={L(5, 0)} />
      <Label x={1715} y={490} start={wf(scene, 4, 'counted twice')} end={wf(scene, 4, 'subtract')} center size={48} color={AMB}>counted 2×</Label>
      <Label x={1715} y={490} start={wf(scene, 4, 'subtract')} end={wf(scene, 4, 'exactly')} center size={48} color={AMB}>− 1×</Label>
      <Label x={1715} y={490} start={wf(scene, 4, 'exactly')} end={L(5, 0)} center size={48} color={OK}>once ✓</Label>
      {/* L6: E */}
      <Card x={900} y={290} w={960} h={290} start={L(5, 0) + 4} end={L(6, 0)} />
      <EqSplit x={925} y={400} size={54} end={L(6, 0)} gap={10} parts={[
        [T`\dfrac{6}{16} -`, wf(scene, 5, 'eighty-seven')],
        [<Boxed key="b" start={wf(scene, 5, 'multiplies')} color={AMB} label="overlap?"><Tex tex={T`\dfrac{3}{16} \times \dfrac{3}{16}`} size={54} /></Boxed>, wf(scene, 5, 'eighty-seven')],
        [T`= \dfrac{87}{256}`, wf(scene, 5, 'eighty-seven')],
      ]} color={RED} />
      {/* L7 */}
      <Label x={900} y={300} start={L(6, 0) + 6} end={L(7, 0)} size={52} color={GRN}>one team is perfect</Label>
      <Label x={900} y={390} w={940} start={wf(scene, 6, 'with a perfect')} end={L(7, 0)} size={52}>every other team already has a loss</Label>
      {/* L8 */}
      <Label x={900} y={390} w={940} start={L(7, 0) + 4} end={L(8, 0)} size={52} color={GRN}>winless, given a perfect team:</Label>
      <EqSplit x={900} y={460} size={100} end={L(8, 0)} gap={40} parts={[
        [T`\textcolor{#21c45d}{\dfrac{5}{16}}`, wf(scene, 7, 'five over sixteen')],
        [<Struck key="s" start={wf(scene, 7, 'not three')}><span style={{ color: RED }}><Tex tex={T`\dfrac{3}{16}`} size={100} /></span></Struck>, wf(scene, 7, 'not three')],
      ]} lastColor={OK} />
      <Label x={900} y={730} start={wf(scene, 7, 'more likely')} end={L(8, 0)} size={52} color={PUR}>a winless team is MORE likely</Label>
      {/* L9 */}
      <Card x={900} y={290} w={960} h={200} start={L(8, 0) + 4} color="#9ca3af" fill="#f3f4f6" />
      <EqSplit x={940} y={320} size={56} parts={[[T`\dfrac{3}{16} + \dfrac{3}{16}`, wf(scene, 8, 'forgetting')], [T`= \dfrac{3}{8}`, wf(scene, 8, 'three over eight')]]} color={DK} />
      <Chip x={900} y={520} start={wf(scene, 8, 'three over eight') + 6} color="#6b7280">not a choice</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Graph pts={K5} center={G_LEFT.c} />
    <QCard x={900} y={150} w={960} sz={42} five m={{ teams: wf(scene, 0, 'five teams'), once: wf(scene, 0, 'every two'), half: wf(scene, 0, 'each game'), ties: INF, goal: wf(scene, 1, 'some team wins') }} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const a1 = wf(scene, 0, 'each team');
  const gStart = wf(scene, 2, 'set the perfect', 4);
  const b3 = wf(scene, 2, 'losing its three');
  const ov: Ov[] = [...wins(0, [1, 2, 3, 4], a1 + 6, 14, GRN), ...loses(1, [2, 3, 4], b3, 10, PUR)];
  const show = wf(scene, 5, 'fifteen', 2);
  return (
    <>
      <Graph
        pts={K5}
        center={G_LEFT.c}
        ov={ov}
        rings={[
          { i: 0, color: GRN, start: a1 + 50, tag: '4–0' },
          { i: 1, color: PUR, start: b3 + 24 },
        ]}
        moves={[{ i: 0, to: [190, 170], start: gStart, dur: 44 }]}
        ghosts={[{ i: 0, start: gStart, dur: 44 }]}
      />
      <EqSplit x={900} y={200} size={52} end={L(1, 0)} parts={[[T`\left(\dfrac{1}{2}\right)^{4} = \dfrac{1}{16}`, wf(scene, 0, 'one over sixteen')]]} />
      <EqSplit x={900} y={200} size={52} end={L(3, 0)} gap={16} parts={[
        [<span key="p" style={{ fontSize: 48, color: GRN }}>perfect:</span>, wf(scene, 1, 'five teams')],
        [T`5 \times \dfrac{1}{16}`, wf(scene, 1, 'five teams')],
        [T`= \dfrac{5}{16}`, wf(scene, 1, 'five over sixteen for a perfect')],
      ]} />
      <EqSplit x={900} y={345} size={52} end={L(3, 0)} gap={16} parts={[
        [<span key="w" style={{ fontSize: 48, color: PUR }}>winless:</span>, wf(scene, 1, 'and five over')],
        [T`\dfrac{5}{16}`, wf(scene, 1, 'and five over', 8)],
      ]} lastColor={PUR} />
      <EqSplit x={900} y={500} size={52} end={L(3, 0)} parts={[[T`\left(\dfrac{1}{2}\right)^{3} = \dfrac{1}{8}`, wf(scene, 2, 'one over eight')]]} />
      <EqSplit x={900} y={200} size={56} end={L(4, 0)} parts={[
        [T`4 \times \dfrac{1}{8}`, wf(scene, 3, 'four times')],
        [T`= \dfrac{4}{8}`, wf(scene, 3, 'four over eight')],
      ]} />
      <EqSplit x={900} y={370} size={56} end={L(4, 0)} gap={12} parts={[
        [T`\dfrac{5}{16} \times \dfrac{4}{8}`, wf(scene, 3, 'times five over')],
        [T`= \dfrac{20}{128}`, wf(scene, 3, 'twenty over')],
        [T`= \dfrac{5}{32}`, wf(scene, 3, 'or five over')],
      ]} lastColor={DK} />
      <EqSplit x={900} y={220} size={58} parts={[
        [T`\dfrac{10}{16}`, wf(scene, 4, 'ten over sixteen')],
        [T`= \dfrac{20}{32}`, wf(scene, 4, 'twenty over')],
      ]} />
      <EqSplit x={900} y={410} size={58} parts={[
        [T`\dfrac{20}{32} - \dfrac{5}{32}`, wf(scene, 4, 'minus')],
      ]} />
      <Badge81 x={1580} y={660} start={show} tex={T`\dfrac{15}{32}`} />
      <Confetti x={1580} y={660} start={show} seed={7} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const small = hex(430, 335, 120);
  return (
    <>
      <Card x={200} y={130} w={1520} h={420} start={4} end={L(1, 0)} color={GRN} />
      <Win to={L(1, 0)}><Graph pts={small} center={[430, 335]} nodeR={26} edgeW={6} tagSize={48} w={1920} h={1080} rings={[{ i: 0, color: GRN, start: 20 }]} tagOff={[[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]} /></Win>
      <Label x={780} y={200} start={wf(scene, 0, 'at most one')} end={L(1, 0)} size={62} weight={900} w={900}>at most one team can do it</Label>
      <Label x={780} y={330} start={wf(scene, 0, 'the chance')} end={L(1, 0)} size={62} weight={900} color={GRN} w={900}>→ the chance is a plain sum</Label>
      <Venn cx={960} cy={330} s={0.8} leftAt={L(1, 0) + 2} rightAt={L(1, 0) + 8} lensAt={wf(scene, 1, 'subtract')} />
      <VennText x={800} y={300} start={L(1, 0) + 10}><span style={{ color: GRN }}>perfect</span></VennText>
      <VennText x={1120} y={300} start={L(1, 0) + 10}><span style={{ color: PUR }}>winless</span></VennText>
      <EqSplit x={960} y={620} size={62} center gap={14} parts={[
        [T`P(\text{perfect}) + P(\text{winless})`, wf(scene, 1, 'add both')],
        [T`- P(\text{both})`, wf(scene, 1, 'subtract')],
      ]} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-perfect': SolPerfect,
  'sol1-overlap': SolOverlap,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): team A 5-0 (green), team B 0-5 (purple), the A-B game amber. No fractions, no answer.
export const Thumb: React.FC = () => {
  const pts = hex(300, 305, 215);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Counted', <span key="t" style={{ color: RED }}>Twice?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 620 }}>
        <Graph
          pts={pts}
          center={[300, 305]}
          w={640}
          h={620}
          nodeR={46}
          edgeW={13}
          arrow={1.7}
          baseW={7}
          baseColor="#d3d8e2"
          tagOff={[[-150, -50], [0, -92], [100, 0], [0, 0], [0, 0], [0, 0]]}
          ov={[
            ...wins(0, [2, 3, 4, 5], -100, 0, GRN),
            { a: 0, b: 1, win: 0, color: AMB, start: -100, w: 17 },
            ...loses(1, [2, 3, 4, 5], -100, 0, PUR),
          ]}
          rings={[
            { i: 0, color: GRN, start: -100, tag: '5–0' },
            { i: 1, color: PUR, start: -100, tag: '0–5' },
          ]}
        />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
