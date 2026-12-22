import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-two-cubes-match';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red; // error red: trap cards and X marks only
const INK = C.ink;
const PR = '#e5484d'; // paint red (distinct from the error red)
const PB = '#3b82f6'; // paint blue
const PUR = '#7b61ff';
const TEAL = '#0cc281';
const ORA = '#f59e0b';
const PAIRC = [PUR, TEAL, ORA]; // top/bottom, front/back, left/right
const MUTE = C.muted;

/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = cap.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + 6 + Math.round((idx / cap.length) * (l.frames - 26)) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
type Part = [string | React.ReactNode, number];
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; beat?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF, beat,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', fill = '#fff', dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number }> = ({ x, y, r = 40, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
        <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
      </g>
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** A curved purple turn arrow centred at (x, y), width w. */
const TurnArrow: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; flip?: boolean; sw?: number }> = ({ x, y, w = 150, start, end = INF, flip = false, sw = 12 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = w * 0.42;
  const d = flip ? -1 : 1;
  const x1 = x - (d * w) / 2, x2 = x + (d * w) / 2;
  const ex = x2, ey = y + 6;
  const a = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={a}>
      <path d={`M${x1} ${y + 6} Q${x} ${y - h * 2} ${x2} ${y + 6}`} fill="none" stroke={VIO} strokeWidth={sw} strokeLinecap="round" />
      <polygon points={`${ex + d * 4},${ey + 22} ${ex - d * 22},${ey - 10} ${ex + d * 24},${ey - 14}`} fill={VIO} />
    </g>
  );
};

// ---------- the oblique cube ----------
type F6 = 'top' | 'bottom' | 'front' | 'back' | 'left' | 'right';
const ALL6: F6[] = ['top', 'bottom', 'front', 'back', 'left', 'right'];
type Paint = Partial<Record<F6, string | null>>;
const reds = (...r: F6[]): Record<F6, string> => Object.fromEntries(ALL6.map((k) => [k, r.includes(k) ? PR : PB])) as Record<F6, string>;
const TURN: Record<'x' | 'y' | 'z', Record<F6, F6>> = {
  y: { front: 'right', right: 'back', back: 'left', left: 'front', top: 'top', bottom: 'bottom' },
  z: { top: 'right', right: 'bottom', bottom: 'left', left: 'top', front: 'front', back: 'back' },
  x: { front: 'top', bottom: 'front', back: 'bottom', top: 'back', left: 'left', right: 'right' },
};
type Turn = { ax: 'x' | 'y' | 'z'; at: number };
const turned = (p: Paint, turns: Turn[], f: number): Paint => {
  let cur = p;
  for (const t of turns) {
    if (f < t.at) break;
    const m = TURN[t.ax];
    cur = Object.fromEntries(ALL6.map((k) => [k, cur[m[k]]])) as Paint;
  }
  return cur;
};
const OFX = 0.45, OFY = -0.35;
type Cn = [number, number, number]; // a: 0 left 1 right, b: 0 bottom 1 top, c: 0 front 1 back
const CORNERS: Cn[] = [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0], [0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1]];
const EDGES: [Cn, Cn][] = [
  [[0, 1, 0], [1, 1, 0]], [[1, 1, 0], [1, 0, 0]], [[1, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 1, 0]],
  [[0, 1, 1], [1, 1, 1]], [[1, 1, 1], [1, 0, 1]], [[1, 0, 1], [0, 0, 1]], [[0, 0, 1], [0, 1, 1]],
  [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 0, 1]], [[0, 0, 0], [0, 0, 1]],
];
const cpt = (x: number, y: number, s: number, c: Cn): [number, number] => [x + s * c[0] + OFX * s * c[2], y + s * (1 - c[1]) + OFY * s * c[2]];
const FACEPOLY: Record<'top' | 'front' | 'right', Cn[]> = {
  top: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]],
  front: [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]],
  right: [[1, 1, 0], [1, 1, 1], [1, 0, 1], [1, 0, 0]],
};
type Ring = { c: string; from: number; to?: number };
/** Oblique cube; (x, y) = top-left of the front face. Hidden faces are never drawn (use a Net for them). */
const CubeG: React.FC<{
  x: number; y: number; s?: number; start?: number; end?: number; paint?: Paint; turns?: Turn[]; sw?: number;
  ring?: Partial<Record<'top' | 'front' | 'right', Ring>>; wire?: boolean; hiEdge?: number; hiCorner?: number; cornerFrom?: number; edgeColor?: string;
  arrows?: boolean;
}> = ({ x, y, s = 150, start = 0, end = INF, paint = {}, turns = [], sw = 5, ring = {}, wire = false, hiEdge, hiCorner, cornerFrom = 0, edgeColor = ORA, arrows = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const p = turned(paint, turns, f);
  const P2 = (c: Cn) => cpt(x, y, s, c);
  const pts = (cs: Cn[]) => cs.map((c) => P2(c).join(',')).join(' ');
  return (
    <g opacity={o}>
      {(['top', 'front', 'right'] as const).map((k) => {
        const col = p[k];
        const rg = ring[k];
        return (
          <g key={k}>
            <polygon points={pts(FACEPOLY[k])} fill={col ?? '#fff'} fillOpacity={wire ? 0.3 : 1} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
            {rg && f >= rg.from && f < (rg.to ?? INF) && <polygon points={pts(FACEPOLY[k])} fill="none" stroke={rg.c} strokeWidth={sw + 9} strokeLinejoin="round" opacity={ease(f, rg.from, 8) * (1 - ease(f, (rg.to ?? INF) - 7, 7))} />}
          </g>
        );
      })}
      {wire && EDGES.map((e, i) => {
        if (!e.some((c) => c[0] === 0 && c[1] === 0 && c[2] === 1)) return null;
        const a = P2(e[0]), b = P2(e[1]);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#7d8699" strokeWidth={4} strokeDasharray="12 9" />;
      })}
      {hiEdge !== undefined && (() => {
        const e = EDGES[hiEdge];
        const a = P2(e[0]), b = P2(e[1]);
        return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={edgeColor} strokeWidth={sw + 10} strokeLinecap="round" />;
      })()}
      {hiCorner !== undefined && f >= cornerFrom && (() => {
        const c = P2(CORNERS[hiCorner]);
        return <circle cx={c[0]} cy={c[1]} r={21} fill={INK} stroke="#fff" strokeWidth={5} />;
      })()}
      {arrows && turns.filter((t) => f >= t.at - 14 && f < t.at + 16).map((t, i) => <TurnArrow key={i} x={x + s * 0.72} y={y - s * 0.38} w={s * 0.9} start={t.at - 14} end={t.at + 16} />)}
    </g>
  );
};
const Cube: React.FC<React.ComponentProps<typeof CubeG>> = (p) => (
  <Svg>
    <CubeG {...p} />
  </Svg>
);

// ---------- the cross net ----------
const NETPOS: Record<F6, [number, number]> = { top: [1, 0], left: [0, 1], front: [1, 1], right: [2, 1], back: [3, 1], bottom: [1, 2] };
const NetG: React.FC<{ x: number; y: number; c?: number; start?: number; end?: number; fills?: Paint; rings?: Partial<Record<F6, Ring | Ring[]>>; sw?: number }> = ({ x, y, c = 100, start = 0, end = INF, fills = {}, rings = {}, sw = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o}>
      {ALL6.map((k) => {
        const [col, row] = NETPOS[k];
        const rg = ([] as Ring[]).concat(rings[k] ?? []);
        return (
          <g key={k}>
            <rect x={x + col * c} y={y + row * c} width={c} height={c} fill={fills[k] ?? '#fff'} stroke={INK} strokeWidth={sw} />
            {rg.map((r, i) => f >= r.from && f < (r.to ?? INF) && <rect key={i} x={x + col * c + 5} y={y + row * c + 5} width={c - 10} height={c - 10} fill="none" stroke={r.c} strokeWidth={10} opacity={ease(f, r.from, 8) * (1 - ease(f, (r.to ?? INF) - 7, 7))} />)}
          </g>
        );
      })}
    </g>
  );
};
const Net: React.FC<React.ComponentProps<typeof NetG>> = (p) => (
  <Svg>
    <NetG {...p} />
  </Svg>
);

// ---------- tally table (right panel) ----------
type KindRow = { red: string; kind: string; n: number; mix: ('RR' | 'BB' | 'mix')[] };
const KINDS: KindRow[] = [
  { red: '0', kind: 'all blue', n: 1, mix: ['BB', 'BB', 'BB'] },
  { red: '1', kind: 'one red', n: 6, mix: ['mix', 'BB', 'BB'] },
  { red: '2', kind: 'touching', n: 12, mix: ['mix', 'mix', 'BB'] },
  { red: '2', kind: 'opposite', n: 3, mix: ['RR', 'BB', 'BB'] },
  { red: '3', kind: 'corner', n: 8, mix: ['mix', 'mix', 'mix'] },
  { red: '3', kind: 'arch', n: 12, mix: ['RR', 'mix', 'BB'] },
  { red: '4', kind: 'blues touch', n: 12, mix: ['RR', 'mix', 'mix'] },
  { red: '4', kind: 'blues opposite', n: 3, mix: ['RR', 'RR', 'BB'] },
  { red: '5', kind: 'one blue', n: 6, mix: ['RR', 'RR', 'mix'] },
  { red: '6', kind: 'all red', n: 1, mix: ['RR', 'RR', 'RR'] },
];
const NONE = INF;
const DONE = -100;
type RowStart = { k?: number; n?: number; q?: number; m?: number };
/** Row starts: everything before index `kUp` (kind), `nUp` (size), `qUp` (square), `mUp` (mix) is already on screen. */
const baseRows = (kUp: number, nUp: number, qUp = 0, mUp = 0): RowStart[] =>
  KINDS.map((_, i) => ({ k: i < kUp ? DONE : NONE, n: i < nUp ? DONE : NONE, q: i < qUp ? DONE : NONE, m: i < mUp ? DONE : NONE }));
const MIXC = { RR: PR, BB: PB, mix: VIO };
const TX = 990, TY = 138, RH = 61;
const Tally: React.FC<{ start: number; end?: number; rows: RowStart[]; headQ?: number; headM?: number; pulse?: Record<number, number>; hl?: Record<number, [number, number]> }> = ({ start, end = INF, rows, headQ = NONE, headM = NONE, pulse = {}, hl = {} }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const colX = { red: 0, kind: 100, n: 380, q: 480, m: 610 };
  const cell = (x: number, y: number, w: number, s: number, content: React.ReactNode, color = INK, weight = 800, align: 'left' | 'center' = 'center') => (
    <div style={{ position: 'absolute', left: TX + x, top: y, width: w, height: RH, display: 'flex', alignItems: 'center', justifyContent: align === 'center' ? 'center' : 'flex-start', fontSize: 40, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>{content}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: TX - 12, top: TY - 6, width: 910, height: RH * 11 + 12, background: '#fff', border: '5px solid #cfd4e2', borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box' }} />
      {cell(colX.red, TY, 80, start, 'red', MUTE, 800)}
      {cell(colX.kind, TY, 280, start, 'kind', MUTE, 800, 'left')}
      {cell(colX.n, TY, 100, start, 'size', MUTE, 800)}
      {cell(colX.q, TY, 120, headQ, 'size²', VIO, 900)}
      {cell(colX.m, TY, 280, headM, 'pair mix', VIO, 900)}
      {KINDS.map((r, i) => {
        const y = TY + RH * (i + 1);
        const rs = rows[i];
        const p = pulse[i] !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 34))) : 0;
        const h = hl[i];
        const on = h !== undefined && f >= h[0] && f < h[1];
        return (
          <div key={i}>
            {(rs.k ?? NONE) < INF && (p > 0.02 || on) && (
              <div style={{ position: 'absolute', left: TX, top: y + 3, width: 886, height: RH - 6, borderRadius: 14, background: `rgba(123,97,255,${on ? 0.16 : 0.2 * p})`, border: `3px solid rgba(123,97,255,${on ? 0.9 : p})` }} />
            )}
            {cell(colX.red, y, 80, rs.k ?? NONE, r.red, INK, 900)}
            {cell(colX.kind, y, 300, rs.k ?? NONE, r.kind, INK, 700, 'left')}
            {cell(colX.n, y, 100, rs.n ?? NONE, r.n, GRN, 900)}
            {cell(colX.q, y, 120, rs.q ?? NONE, r.n * r.n, VIO, 900)}
            {cell(colX.m, y, 280, rs.m ?? NONE, (
              <span style={{ display: 'flex', gap: 14, fontSize: 36 }}>
                {r.mix.map((m, j) => <span key={j} style={{ color: MIXC[m], fontWeight: 900 }}>{m}</span>)}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
};

// ---------- choices ----------
const CH: string[] = [T`\dfrac{1}{64}`, T`\dfrac{1}{10}`, T`\dfrac{147}{1024}`, T`\dfrac{5}{32}`, T`\dfrac{3}{16}`];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; greenAt?: number; start?: number; reds?: [number, number, number][]; end?: number; gap?: number }> = ({
  x, y, w, size = 54, greenAt = INF, start = 0, reds = [], end = INF, gap = 18,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        const red = reds.some(([k, a, b]) => k === i && f >= a && f < b);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green || red ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green || red ? '#fff' : INK} />
            {green ? <span style={{ marginLeft: 10 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const HALF = <Tex tex={T`\dfrac{1}{2}`} size={50} />;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 140, w, sz = 48, m = [INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Two cubes get every face painted {mk(m[0], <>red or blue, each with probability {HALF}</>)}, independently. What is the probability that one cube can be {mk(m[1], 'rotated to look exactly like the other')}?
    </div>
  );
};

// ---------- 64 mini cubes ----------
const CLS = [9, 8, 8, 7, 8, 6, 6, 5, 8, 6, 6, 5, 7, 5, 5, 3, 8, 6, 6, 5, 6, 4, 4, 2, 6, 4, 4, 2, 5, 2, 2, 1, 8, 6, 6, 5, 6, 4, 4, 2, 6, 4, 4, 2, 5, 2, 2, 1, 7, 5, 5, 3, 5, 2, 2, 1, 5, 2, 2, 1, 3, 1, 1, 0];
const SZ = [1, 6, 12, 3, 8, 12, 12, 3, 6, 1];
const faceCol = (i: number, k: number) => (((i >> (5 - k)) & 1) ? PB : PR); // face order U D F B L R, 'R' first as in verify.py
const MiniCube: React.FC<{ x: number; y: number; s: number; i: number; o?: number }> = ({ x, y, s, i, o = 1 }) => {
  const P2 = (c: Cn) => cpt(x, y, s, c).join(',');
  const polys: ['top' | 'front' | 'right', number][] = [['top', 0], ['front', 2], ['right', 5]];
  return (
    <g opacity={o}>
      {polys.map(([k, fi]) => <polygon key={k} points={FACEPOLY[k].map(P2).join(' ')} fill={faceCol(i, fi)} stroke={INK} strokeWidth={2} strokeLinejoin="round" />)}
    </g>
  );
};
/** Grid of the 64 paintings at (gx, gy) with `cell` spacing; optional glide into 10 clusters. */
const Grid64: React.FC<{ gx: number; gy: number; cell: number; s: number; appear?: number; glide?: number; fade?: number; fadeEnd?: number }> = ({ gx, gy, cell, s, appear = 0, glide = INF, fade = INF }) => {
  const f = useCurrentFrame();
  const cnt: number[] = Array(10).fill(0);
  return (
    <g opacity={1 - ease(f, fade, 10)}>
      {CLS.map((cl, i) => {
        const m = cnt[cl]++;
        const x0 = gx + (i % 8) * cell, y0 = gy + Math.floor(i / 8) * cell;
        const n = SZ[cl];
        const tx = 250 + (cl % 5) * 350 + (m % 4 - (Math.min(4, n) - 1) / 2) * 62 - 20;
        const ty = 380 + Math.floor(cl / 5) * 280 + (Math.floor(m / 4) - (Math.ceil(n / 4) - 1) / 2) * 58 - 22;
        const p = ease(f, glide + (i % 8) * 1.5, 38);
        const o = ease(f, appear + i * 0.6, 6);
        return <MiniCube key={i} x={x0 + (tx - x0) * p} y={y0 + (ty - y0) * p} s={s} i={i} o={o} />;
      })}
    </g>
  );
};

// ---------- square card with 4 corner dots (variant) ----------
const DotCard: React.FC<{ cx: number; cy: number; size?: number; dots: [string, string, string, string]; start?: number; end?: number; rot?: number }> = ({ cx, cy, size = 200, dots, start = 0, end = INF, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = size / 2;
  const r = size * 0.15, pad = r * 0.9;
  const pos: [number, number][] = [[-h, -h], [h, -h], [h, h], [-h, h]]; // TL TR BR BL
  return (
    <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <rect x={-h - r - pad} y={-h - r - pad} width={size + 2 * (r + pad)} height={size + 2 * (r + pad)} rx={r} fill="#fff" stroke={INK} strokeWidth={5} />
      {pos.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={r} fill={dots[i]} stroke={INK} strokeWidth={Math.max(2, r / 7)} />)}
    </g>
  );
};

// ================= scenes =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const ten = wf(scene, 0, 'only ten', -4);
  const shown = Math.min(64, Math.max(0, Math.floor(f / 0.6)));
  return (
    <>
      <Svg>
        <g opacity={1 - ease(f, L2 - 8, 8)}>
          <Grid64 gx={696} gy={250} cell={66} s={30} glide={ten} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => (
            <rect key={k} x={250 + (k % 5) * 350 - 150} y={380 + Math.floor(k / 5) * 280 - 125} width={300} height={220} rx={26} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, ten + 44 + k * 2, 10)} />
          ))}
        </g>
        <CubeG x={400} y={400} s={230} start={L2} paint={reds('top', 'right')} sw={7} />
        <CubeG x={1160} y={400} s={230} start={L2 + 8} paint={reds('front', 'right', 'back')} sw={7} />
      </Svg>
      <Label x={960} y={84} center start={0} end={ten + 10} size={100} weight={900} color={INK}>{shown}</Label>
      <Chip x={960} y={74} center start={ten + 24} end={L2 - 8} color={GRN} size={100}>10</Chip>
      <Label x={560} y={300} center start={L2 + 4} size={96} weight={900} color={PR}>A</Label>
      <Label x={1320} y={300} center start={L2 + 12} size={96} weight={900} color={PB}>B</Label>
      <Label x={960} y={420} center start={L2 + 20} size={220} weight={900} color={VIO}>?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const m = [wf(scene, 1, 'each color'), L3 + 20];
  return (
    <>
      <QCard w={1800} sz={46} m={m} />
      <Svg>
        <CubeG x={300} y={490} s={125} paint={reds('top', 'right')} start={4} />
        <CubeG x={1100} y={490} s={125} paint={reds('front', 'right', 'back')} start={10} />
      </Svg>
      <Label x={230} y={510} center start={6} size={64} weight={900} color={PR}>A</Label>
      <Label x={1030} y={510} center start={12} size={64} weight={900} color={PB}>B</Label>
      <Label x={700} y={440} center start={14} size={130} weight={900} color={VIO}>?</Label>
      <Chip x={1380} y={500} start={L2 + 14} end={L3 - 6} color={VIO} soft size={52}><Tex tex={T`P(\text{red})=\dfrac{1}{2}`} size={52} color={VIO} /></Chip>
      <ChoiceRow x={60} y={660} w={1800} size={52} start={wf(scene, 0, 'two cubes', 30)} gap={16} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const flip = Math.floor(Math.max(0, f - 14) / 13) % 2 === 0 ? PR : PB;
  const turns: Turn[] = [0, 1, 2, 3].map((k): Turn => ({ ax: 'y', at: L2 + 32 + k * 26 })).concat([{ ax: 'z' as const, at: L2 + 32 + 4 * 26 }]);
  const matchAt = turns[4].at + 6;
  return (
    <>
      <Win to={L2 - 4}>
        <Cube x={780} y={300} s={290} paint={{ front: flip }} sw={8} start={4} />
        <Label x={420} y={360} center start={10} size={64} weight={900}>one face</Label>
        <Label x={420} y={450} center start={10} size={64} weight={900} color={MUTE}>red or blue</Label>
        <Label x={1500} y={430} center start={20} size={160} weight={900} color={flip}>{flip === PR ? 'R' : 'B'}</Label>
      </Win>
      <Win from={L2}>
        <Cube x={300} y={400} s={230} paint={reds('top', 'front')} sw={7} start={L2 + 4} />
        <Cube x={1100} y={400} s={230} paint={reds('front', 'right')} turns={turns} sw={7} start={L2 + 10} arrows />
        <Label x={560} y={300} center start={L2 + 6} size={80} weight={900} color={PR}>A</Label>
        <Label x={1360} y={300} center start={L2 + 12} size={80} weight={900} color={PB}>B</Label>
        <Label x={880} y={440} center start={L2 + 14} size={120} weight={900} color={VIO}>?</Label>
        <Chip x={1360} y={730} center start={matchAt} color={TEAL} size={52}>same look</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1100} sz={44} />
    <Svg>
      <CubeG x={230} y={500} s={110} paint={reds('top', 'right')} />
      <CubeG x={620} y={500} s={110} paint={reds('front', 'right', 'back')} />
    </Svg>
    <ChoiceRow x={60} y={660} w={1100} size={44} gap={10} />
    <Countdown scene={scene} seconds={5} x={1550} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Count: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const sy = wf(scene, 2, 'same kind');
  return (
    <>
      <EqRow x={60} y={150} size={50} parts={[[T`2\times2\times2\times2\times2\times2`, wf(scene, 0, 'six faces')], [T`=2^6`, wf(scene, 0, 'two to the sixth')], [T`=64`, wf(scene, 0, 'sixty-four')]]} lastColor={GRN} />
      <Win from={L2} to={L3 - 4}>
        <Svg><Grid64 gx={250} gy={260} cell={56} s={26} appear={L2 + 4} /></Svg>
        <Label x={500} y={745} center start={L2 + 30} size={44} color={MUTE}>64 paintings, all equally likely</Label>
      </Win>
      <Win from={L3}>
        <Svg>
          <CubeG x={110} y={380} s={150} paint={reds('top')} start={L3 + 4} />
          <CubeG x={570} y={380} s={150} paint={reds('front')} start={L3 + 10} />
          <TurnArrow x={420} y={430} w={150} start={L3 + 22} />
        </Svg>
        <Label x={420} y={640} center start={sy} size={64} weight={900} color={VIO}>same kind</Label>
      </Win>
      <Tally start={L3 + 40} rows={baseRows(0, 0)} />
    </>
  );
};

const Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const stepStart = wf(scene, 1, 'any of six', -4), stepEnd = wf(scene, 1, 'a turn brings');
  const dw = Math.max(8, Math.floor((stepEnd - stepStart) / 6));
  const idx = Math.min(5, Math.max(0, Math.floor((f - stepStart) / dw)));
  const order: F6[] = ['top', 'front', 'right', 'bottom', 'back', 'left'];
  const stepping = f >= stepStart && f < stepEnd;
  const allB: Paint = Object.fromEntries(ALL6.map((k) => [k, PB]));
  const net: Paint = stepping ? { ...allB, [order[idx]]: PR } : f >= stepEnd ? { ...allB, top: PR } : allB;
  const rows = baseRows(0, 0);
  rows[0] = { k: 6, n: wf(scene, 0, 'one painting') };
  rows[1] = { k: L2 + 4, n: wf(scene, 1, 'six paintings') };
  const turnAt = wf(scene, 1, 'a turn brings');
  return (
    <>
      <NetG_ fills={net} x={70} y={230} c={110} />
      <Svg>
        <CubeG x={640} y={310} s={170} paint={f < turnAt ? reds() : reds('top')} start={4} />
        <TurnArrow x={760} y={260} w={150} start={turnAt} end={turnAt + 70} />
      </Svg>
      {f >= stepStart && f < INF && (
        <Label x={560} y={600} center start={stepStart} size={96} weight={900} color={VIO}>×{idx + 1}</Label>
      )}
      <Label x={250} y={640} center start={6} end={L2} size={52} color={MUTE}>0 red faces</Label>
      <Label x={250} y={640} center start={L2 + 4} size={52} color={MUTE}>1 red face</Label>
      <Tally start={0} rows={rows} pulse={{ 0: rows[0].n!, 1: rows[1].n! }} />
    </>
  );
};
const NetG_: React.FC<React.ComponentProps<typeof NetG>> = (p) => (
  <Svg>
    <NetG {...p} />
  </Svg>
);

const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const s0 = wf(scene, 1, 'one for each');
  const dw = Math.max(7, Math.floor((lineEnd(scene, 1) - 24 - s0) / 12));
  const edge = f < s0 ? 0 : Math.min(11, Math.floor((f - s0) / dw));
  const rows = baseRows(2, 2);
  rows[2] = { k: wf(scene, 0, 'share an edge'), n: wf(scene, 1, 'twelve paintings') };
  rows[3] = { k: wf(scene, 0, 'sit opposite'), n: wf(scene, 2, 'three paintings') };
  const pr = [wf(scene, 2, 'top and bottom'), wf(scene, 2, 'front and back'), wf(scene, 2, 'left and right')];
  const pi = f < pr[1] ? 0 : f < pr[2] ? 1 : 2;
  const pairFill: Paint = f < pr[0] ? {} : pi === 0 ? { top: PR, bottom: PR } : pi === 1 ? { front: PR, back: PR } : { left: PR, right: PR };
  return (
    <>
      <Win to={L2}>
        <Svg><CubeG x={100} y={300} s={150} paint={reds('top', 'front')} start={4} /></Svg>
        <Label x={210} y={600} center start={6} size={52} weight={900} color={PUR}>touching</Label>
        <NetG_ x={520} y={230} c={90} fills={{ top: PR, bottom: PR, left: PB, front: PB, right: PB, back: PB }} start={wf(scene, 0, 'opposite')} />
        <Label x={700} y={600} center start={wf(scene, 0, 'opposite')} size={52} weight={900} color={ORA}>opposite</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Svg><CubeG x={120} y={290} s={240} paint={reds('top', 'front')} wire hiEdge={edge} start={L2 + 4} sw={6} /></Svg>
        <Label x={720} y={330} start={L2 + 8} end={s0} size={52} color={ORA} weight={900}>shared edge</Label>
        <Label x={720} y={380} start={s0} size={110} weight={900} color={ORA}>×{edge + 1}</Label>
      </Win>
      <Win from={L3}>
        <NetG_ x={80} y={270} c={115} fills={{ left: '#fff', ...pairFill }} rings={{ top: { c: PUR, from: pr[0], to: pr[1] }, bottom: { c: PUR, from: pr[0], to: pr[1] }, front: { c: TEAL, from: pr[1], to: pr[2] }, back: { c: TEAL, from: pr[1], to: pr[2] }, left: { c: ORA, from: pr[2] }, right: { c: ORA, from: pr[2] } }} start={L3 + 2} />
        <Label x={300} y={680} center start={pr[0]} size={96} weight={900} color={VIO}>×{pi + 1}</Label>
      </Win>
      <Tally start={0} rows={rows} pulse={{ 2: rows[2].n!, 3: rows[3].n! }} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const s0 = wf(scene, 1, 'one for each');
  const dw = Math.max(6, Math.floor((lineEnd(scene, 1) - 30 - s0) / 8));
  const ci = f < s0 ? 0 : Math.min(7, Math.floor((f - s0) / dw));
  const rows = baseRows(4, 4);
  rows[4] = { k: wf(scene, 0, 'one corner'), n: wf(scene, 1, 'eight paintings') };
  rows[5] = { k: wf(scene, 0, 'an arch'), n: wf(scene, 3, 'twelve paintings') };
  const arch = { top: PR, front: PR, bottom: PR, left: PB, right: PB, back: PB };
  return (
    <>
      <Svg>
        <CubeG x={90} y={290} s={170} paint={reds('top', 'front', 'right')} hiCorner={ci} cornerFrom={s0} start={4} />
      </Svg>
      <Label x={250} y={560} center start={wf(scene, 0, 'one corner')} size={52} weight={900} color={PUR}>corner</Label>
      <NetG_ x={540} y={250} c={100} fills={arch} start={wf(scene, 0, 'an arch')} rings={{ top: { c: PUR, from: L3, to: L4 }, bottom: { c: PUR, from: L3, to: L4 }, front: { c: TEAL, from: wf(scene, 2, 'third face'), to: L4 } }} />
      <Label x={690} y={560} center start={wf(scene, 0, 'an arch')} size={52} weight={900} color={ORA}>arch</Label>
      <Label x={250} y={640} center start={s0} end={L3} size={100} weight={900} color={VIO}>×{ci + 1}</Label>
      <EqRow x={60} y={700} size={60} parts={[[T`3\times4=12`, wf(scene, 3, 'three ways')]]} lastColor={GRN} />
      <Label x={60} y={780} start={wf(scene, 3, 'three ways')} size={40} color={MUTE}>3 pairs · 4 middle faces</Label>
      <Tally start={0} rows={rows} pulse={{ 4: rows[4].n!, 5: rows[5].n! }} />
      {void L2}
    </>
  );
};

const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const sw = wf(scene, 0, 'swapped', -20);
  const flipped = f >= sw;
  const net: Paint = flipped ? { top: PB, front: PB, left: PR, right: PR, back: PR, bottom: PR } : { top: PR, front: PR, left: PB, right: PB, back: PB, bottom: PB };
  const rows = baseRows(6, 6);
  rows[6] = { k: wf(scene, 0, 'mirror'), n: wf(scene, 1, 'twelve') };
  rows[7] = { k: wf(scene, 0, 'mirror', 8), n: wf(scene, 1, 'three') };
  rows[8] = { k: wf(scene, 0, 'mirror', 16), n: wf(scene, 1, 'six') };
  rows[9] = { k: wf(scene, 0, 'mirror', 24), n: wf(scene, 1, 'then one') };
  const sp = 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - sw) / 18)));
  return (
    <>
      <g />
      <Svg><g transform={`translate(${310 * (1 - sp)} ${372 * (1 - sp)}) scale(${sp})`}><NetG x={80} y={200} c={115} fills={net} /></g></Svg>
      <Label x={310} y={565} center start={6} end={sw} size={42} w={600} color={MUTE} weight={900}>2 red faces, touching</Label>
      <Label x={310} y={565} center start={sw} size={42} w={600} color={VIO} weight={900}>swapped: blues touch</Label>
      <EqRow x={60} y={650} size={50} parts={[[T`1+6+12+3+8`, wf(scene, 1, 'adding to', -30)]]} />
      <EqRow x={60} y={725} size={50} parts={[[T`+12+12+3+6+1=64`, wf(scene, 1, 'adding to')]]} lastColor={GRN} />
      <Chip x={620} y={180} start={wf(scene, 1, 'ten kinds')} color={GRN} size={56}>10 kinds</Chip>
      <Tally start={0} rows={rows} pulse={{ 6: rows[6].n!, 7: rows[7].n!, 8: rows[8].n!, 9: rows[9].n! }} />
      {void L2}
    </>
  );
};

const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const rows = baseRows(10, 10);
  const hl: Record<number, [number, number]> = { 2: [8, L3] };
  const dropA = wf(scene, 0, 'twelve over');
  const dropB = wf(scene, 1, 'again');
  return (
    <>
      <Svg>
        <CubeG x={100} y={310} s={150} paint={reds('top', 'front')} start={6} />
        <CubeG x={560} y={310} s={150} paint={reds('top', 'front')} start={L2 + 4} />
        <g opacity={ease(f, dropA - 10, 10)}><path d="M200 250 Q500 100 970 335" fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" /><polygon points="985,342 950,350 962,318" fill={VIO} /></g>
        <g opacity={ease(f, dropB - 10, 10)}><path d="M680 250 Q830 170 970 340" fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" /><polygon points="985,348 952,352 960,322" fill={VIO} /></g>
      </Svg>
      <Label x={175} y={520} center start={6} size={56} weight={900} color={PR}>A</Label>
      <Label x={635} y={520} center start={L2 + 4} size={56} weight={900} color={PB}>B</Label>
      <EqRow x={170} y={610} center size={64} end={L3} parts={[[T`P=\dfrac{12}{64}`, dropA + 8]]} />
      <EqRow x={640} y={610} center size={64} end={L3} parts={[[T`\dfrac{12}{64}`, dropB + 8]]} />
      <EqRow x={60} y={610} size={60} parts={[[T`\dfrac{12}{64}\times\dfrac{12}{64}=\dfrac{144}{4096}`, wf(scene, 2, 'multiply')]]} lastColor={GRN} />
      <Label x={60} y={770} start={L4} size={44} color={MUTE} w={900}>square each size, then add</Label>
      <Tally start={0} rows={rows} headQ={L4 + 30} hl={hl} />
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const q = [
    wf(scene, 0, 'one'), wf(scene, 0, 'thirty-six'), wf(scene, 0, 'one hundred forty-four'), wf(scene, 0, 'nine'),
    wf(scene, 1, 'sixty-four'), wf(scene, 1, 'one hundred forty-four'), wf(scene, 1, 'one hundred forty-four', 0, 1),
    wf(scene, 2, 'nine'), wf(scene, 2, 'thirty-six'), wf(scene, 2, 'plus one'),
  ];
  const rows = baseRows(10, 10);
  rows.forEach((r, i) => (r.q = q[i]));
  const t588 = wf(scene, 2, 'five hundred');
  const fr = wf(scene, 4, 'one hundred forty-seven');
  const w = (a: number, b: number) => (f >= a && f < b ? 1 : 0);
  void w;
  return (
    <>
      <EqRow x={60} y={150} size={56} end={L4} parts={[[T`1`, q[0]], [T`+36`, q[1]], [T`+144`, q[2]], [T`+9`, q[3]], [T`+64`, q[4]]]} />
      <EqRow x={60} y={250} size={56} end={L4} parts={[[T`+144`, q[5]], [T`+144`, q[6]], [T`+9`, q[7]], [T`+36`, q[8]], [T`+1`, q[9]], [T`=588`, t588]]} lastColor={GRN} />
      <EqRow x={100} y={300} size={84} start={L4} parts={[[T`\dfrac{588}{4096}`, L4 + 2]]} />
      <Svg>
        {[315, 375].map((yy, i) => (
          <g key={i} opacity={ease(f, wf(scene, 3, 'divide both') + i * 12, 10)}>
            <line x1={380} y1={yy + 20} x2={500} y2={yy + 20} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
            <polygon points={`${520},${yy + 20} ${492},${yy + 4} ${492},${yy + 36}`} fill={VIO} />
          </g>
        ))}
      </Svg>
      <Label x={390} y={262} start={wf(scene, 3, 'divide both')} size={48} color={VIO} weight={900}>÷ 4</Label>
      <Label x={390} y={400} start={wf(scene, 3, 'divide both', 12)} size={48} color={VIO} weight={900}>÷ 4</Label>
      <EqRow x={570} y={300} size={84} start={L5} lastColor={f >= end ? OK : INK} beat={end} parts={[[T`\dfrac{147}{1024}`, fr]]} />
      <ChoiceRow x={60} y={560} w={920} size={38} gap={8} greenAt={end} start={L5 - 30} end={INF} />
      <Confetti x={500} y={560} start={end} seed={7} />
      <Chime start={end} />
      <Tally start={0} rows={rows} headQ={DONE} />
    </>
  );
};

// ---------- solution 2 ----------
const PairTile: React.FC<{ x: number; y: number; c: string; name: string; start: number; a?: string; b?: string }> = ({ x, y, c, name, start, a = '#fff', b = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${c}`, borderRadius: 26, padding: '6px 0 14px', textAlign: 'center', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ fontSize: 42, fontWeight: 800, color: c }}>{name}</div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
        <div style={{ width: 80, height: 80, boxSizing: 'border-box', background: a, border: `5px solid ${INK}`, borderRadius: 10 }} />
        <div style={{ width: 80, height: 80, boxSizing: 'border-box', background: b, border: `5px solid ${INK}`, borderRadius: 10 }} />
      </div>
    </div>
  );
};
const MiniPair: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <span style={{ display: 'inline-flex', gap: 8 }}>
    {[a, b].map((c, i) => <span key={i} style={{ width: 52, height: 52, boxSizing: 'border-box', background: c, border: `4px solid ${INK}`, borderRadius: 8, display: 'inline-block' }} />)}
  </span>
);
const TILEX = [700, 1060, 1420];
const Pairs: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const ringAll = {
    top: { c: PUR, from: 14 }, bottom: { c: PUR, from: 14 }, front: { c: TEAL, from: 26 }, back: { c: TEAL, from: 26 }, left: { c: ORA, from: 38 }, right: { c: ORA, from: 38 },
  };
  const colx = (i: number) => TILEX[i] + 170;
  return (
    <>
      <NetG_ x={70} y={250} c={120} start={4} rings={ringAll} />
      <PairTile x={TILEX[0]} y={190} c={PUR} name="top | bottom" start={L2 + 6} />
      <PairTile x={TILEX[1]} y={190} c={TEAL} name="front | back" start={L2 + 18} />
      <PairTile x={TILEX[2]} y={190} c={ORA} name="left | right" start={L2 + 30} />
      {[['RR', PR, PR], ['BB', PB, PB], ['mixed', PR, PB]].map(([n, a, b], i) => (
        <Chip key={i} x={colx(i)} y={400} center start={wf(scene, 2, n === 'RR' ? 'both red' : n === 'BB' ? 'both blue' : 'mixed')} color={VIO} soft size={46}>
          <MiniPair a={a as string} b={b as string} /> {n === 'mixed' ? 'mixed' : n}
        </Chip>
      ))}
      <EqRow x={colx(0)} y={520} center size={52} parts={[[T`\dfrac12\times\dfrac12=\dfrac14`, wf(scene, 3, 'one over two, squared')]]} />
      <EqRow x={colx(1)} y={520} center size={52} parts={[[T`\dfrac14`, wf(scene, 3, 'both blue')]]} />
      <EqRow x={colx(2)} y={520} center size={52} parts={[[T`\dfrac12`, wf(scene, 3, 'mixed: one over two')]]} />
      <EqRow x={1000} y={680} size={52} parts={[[T`\text{what's left: }1-\dfrac14-\dfrac14=\dfrac12`, wf(scene, 3, 'mixed: one over two', 12)]]} lastColor={GRN} />
      {void L3}
      {void L4}
    </>
  );
};

const Kinds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const rows = baseRows(10, 10, 0, 0);
  const m0 = wf(scene, 1, 'each of the ten');
  rows.forEach((r, i) => (r.m = m0 + 10 + i * 12));
  const sumAt = wf(scene, 6, 'again');
  return (
    <>
      <Win from={L(2)} to={L(4)}>
        <Svg>
          <CubeG x={110} y={260} s={170} paint={reds('top', 'front', 'right')} ring={{ top: { c: PUR, from: L(2) + 20 }, front: { c: TEAL, from: L(2) + 30 }, right: { c: ORA, from: L(2) + 40 } }} start={L(2)} />
        </Svg>
        <Label x={560} y={300} start={L(2) + 24} size={52} w={380} weight={900} color={VIO}>one red from each pair</Label>
      </Win>
      <EqRow x={60} y={600} size={58} end={L(4)} parts={[[T`\left(\dfrac12\right)^3=\dfrac18=\dfrac{8}{64}`, wf(scene, 3, 'one over two, cubed')]]} lastColor={GRN} />
      <Win from={L(4)} to={L(6)}>
        <NetG_ x={70} y={200} c={95} fills={{ top: PR, bottom: PR, front: PR, right: PR, left: PB, back: PB }} rings={{ top: { c: PUR, from: L(4) + 10 }, bottom: { c: PUR, from: L(4) + 10 }, front: { c: TEAL, from: L(4) + 30 }, right: { c: ORA, from: L(4) + 30 } }} start={L(4)} />
        <Label x={480} y={290} start={wf(scene, 5, 'two blues', -30)} size={46} w={460} color={MUTE} weight={800}>the two blues touch</Label>
      </Win>
      <EqRow x={60} y={490} size={52} start={L(4)} end={L(6)} parts={[[T`3\times\left(\dfrac14\times\dfrac12\times\dfrac12\right)=3\times\dfrac1{16}`, wf(scene, 4, 'three places')]]} />
      <EqRow x={60} y={665} size={60} end={L(6)} parts={[[T`=\dfrac{12}{64}`, wf(scene, 5, 'twelve over')]]} lastColor={GRN} />
      <Win from={L(6)} to={L(7)}>
        <EqRow x={60} y={300} size={56} parts={[[T`\sum(\text{chance})^2`, L(6) + 10], [T`=\dfrac{147}{1024}`, sumAt]]} lastColor={GRN} />
      </Win>
      <Card x={60} y={230} w={880} h={340} start={L(7) + 2} color={VIO} />
      <Label x={100} y={260} start={L(7) + 8} size={50} w={800} weight={900} color={VIO}>hard to picture turns?</Label>
      <Label x={100} y={400} start={wf(scene, 7, 'slippery', -20)} size={56} w={800} weight={900} color={GRN}>count pairs instead</Label>
      <Chip x={500} y={150} center start={wf(scene, 1, 'exactly ten')} end={L(2)} color={GRN} size={50}>10 kinds = 10 mixes</Chip>
      <Tally start={0} rows={rows} headQ={NONE} headM={L(0) + 6}
        pulse={{ 4: wf(scene, 3, 'eight over'), 6: wf(scene, 5, 'twelve over') }} />
      {void f}
    </>
  );
};

// ---------- traps ----------
const Padlock: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }} width={100} height={120} viewBox="0 0 90 110">
      <path d="M22 50 V32 a23 23 0 0 1 46 0 V50" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <rect x={8} y={48} width={74} height={56} rx={12} fill={ORA} stroke={INK} strokeWidth={6} />
      <circle cx={45} cy={74} r={8} fill={INK} />
    </svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const dash = (s: number, e: number) => f >= s && f < e;
  void dash;
  return (
    <>
      <ChoiceRow x={60} y={140} w={1800} size={50} gap={14} reds={[[0, 8, L(2)], [1, L(2), L(4)], [3, L(4), L(5)], [4, L(5), INF]]} />
      {/* A */}
      <Card x={60} y={290} w={1800} h={480} start={6} end={L(2)} color={RED} />
      <Chip x={110} y={320} start={10} end={L(2)} color={RED} size={80}>A</Chip>
      <EqRow x={330} y={330} size={80} end={L(2)} parts={[[T`\dfrac{64}{4096}=\dfrac{1}{64}`, wf(scene, 0, 'one over sixty-four')]]} />
      <Label x={110} y={540} start={wf(scene, 0, 'face for face')} end={L(2)} size={54} color={RED} weight={900}>match face for face</Label>
      <Padlock x={830} y={520} start={wf(scene, 0, 'with no turning')} end={L(1)} />
      <Label x={950} y={545} start={wf(scene, 0, 'with no turning')} end={L(1)} size={54} color={MUTE} weight={900}>no turning</Label>
      <Svg><TurnArrow x={1150} y={560} w={200} start={L(1) + 6} end={L(2) - 4} /></Svg>
      <Label x={110} y={670} start={L(1) + 14} end={L(2)} size={56} weight={900}>turns allowed → more matches</Label>
      {/* B */}
      <Card x={60} y={290} w={1800} h={480} start={L(2) + 4} end={L(4)} color={RED} />
      <Chip x={110} y={320} start={L(2) + 8} end={L(4)} color={RED} size={80}>B</Chip>
      <EqRow x={330} y={330} size={80} end={L(4)} parts={[[T`\dfrac{1}{10}`, wf(scene, 2, 'one over ten')]]} />
      <Label x={560} y={350} start={wf(scene, 2, 'equally likely')} end={L(4)} size={54} color={RED} weight={900}>every kind equally likely?</Label>
      <Svg>
        <rect x={500} y={570} width={40} height={50} rx={8} fill={PB} opacity={ease(f, wf(scene, 3, 'all blue'), 10) * (f < L(4) ? 1 : 0)} />
        <rect x={500} y={660} width={40 * 12} height={50} rx={8} fill={PUR} opacity={ease(f, wf(scene, 3, 'arch'), 10) * (f < L(4) ? 1 : 0)} />
      </Svg>
      <Label x={110} y={563} start={wf(scene, 3, 'all blue')} end={L(4)} size={48} weight={900}>all blue: 1</Label>
      <Label x={110} y={653} start={wf(scene, 3, 'arch')} end={L(4)} size={48} weight={900}>arch: 12</Label>
      {/* D */}
      <Card x={60} y={290} w={1800} h={480} start={L(4) + 4} end={L(5)} color={RED} />
      <Chip x={110} y={320} start={L(4) + 8} end={L(5)} color={RED} size={80}>D</Chip>
      <EqRow x={330} y={330} size={72} end={L(5)} parts={[[T`\dfrac{10}{64}=\dfrac{5}{32}`, wf(scene, 4, 'five over')]]} />
      <Label x={110} y={540} start={wf(scene, 4, 'ten kinds')} end={L(5)} size={54} weight={900}><span style={{ color: PUR }}>10 kinds</span> over <span style={{ color: PB }}>64 paintings</span></Label>
      <Label x={110} y={660} start={wf(scene, 4, 'sixty-four paintings', -6)} end={L(5)} size={60} weight={900} color={RED}>kinds ≠ paintings</Label>
      {/* E */}
      <Card x={60} y={290} w={1800} h={480} start={L(5) + 4} color={RED} />
      <Chip x={110} y={320} start={L(5) + 8} color={RED} size={80}>E</Chip>
      <EqRow x={330} y={330} size={80} parts={[[T`\dfrac{12}{64}=\dfrac{3}{16}`, wf(scene, 5, 'twelve over')]]} />
      <Svg>
        <CubeG x={340} y={600} s={125} paint={reds('top', 'front')} start={wf(scene, 5, 'cube a')} />
        <rect x={760} y={570} width={190} height={190} rx={18} fill="none" stroke={MUTE} strokeWidth={6} strokeDasharray="16 12" opacity={ease(f, wf(scene, 5, 'no cube b'), 10)} />
      </Svg>
      <Label x={280} y={620} center start={wf(scene, 5, 'cube a')} size={52} weight={900} color={PR}>A</Label>
      <Label x={855} y={505} center start={wf(scene, 5, 'no cube b')} size={52} weight={900} color={MUTE}>B?</Label>
      <Label x={1020} y={620} start={wf(scene, 5, 'no cube b')} size={52} w={780} weight={900} color={RED}>only A's kind, nothing for B</Label>
    </>
  );
};

// ---------- variant ----------
const DOTS_A: [string, string, string, string] = [PR, PB, PB, PB];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const t1 = L2 + 40, t2 = L2 + 100;
  const rot = -90 * (ease(f, t1, 30) + ease(f, t2, 30));
  // B starts with red at bottom-right; two quarter turns (counter-clockwise) bring it to the top-left
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Card x={60} y={240} w={1800} h={190} start={4} color="#cfd4e2" />
      <Label x={100} y={262} start={8} size={50} w={1720} weight={700}>A square card has a dot at each corner, red or blue at random. Turn the card on the table: what is the chance two cards match?</Label>
      <Svg>
        <DotCard cx={560} cy={650} size={170} dots={DOTS_A} start={10} />
        <DotCard cx={1360} cy={650} size={170} dots={[PB, PB, PR, PB]} start={14} rot={rot} />
        <TurnArrow x={1360} y={510} w={170} start={t1 - 6} end={t1 + 50} />
        <TurnArrow x={1360} y={510} w={170} start={t2 - 6} end={t2 + 50} />
      </Svg>
      <Label x={370} y={620} center start={10} size={64} weight={900} color={PR}>A</Label>
      <Label x={1170} y={620} center start={14} size={64} weight={900} color={PB}>B</Label>
      <Label x={960} y={610} center start={14} size={130} weight={900} color={VIO}>?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Card x={60} y={240} w={1100} h={330} start={0} color="#cfd4e2" />
    <Label x={100} y={270} start={4} size={50} w={1000} weight={700}>A square card has a dot at each corner, red or blue at random. Turn the card on the table: what is the chance two cards match?</Label>
    <Svg>
      <DotCard cx={340} cy={750} size={110} dots={DOTS_A} start={0} />
      <DotCard cx={760} cy={750} size={110} dots={[PB, PB, PR, PB]} start={0} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1550} y={560} tick={TICK} />
  </>
);

const VROWS: { label: string; n: number; dots: [string, string, string, string] }[] = [
  { label: '0 red', n: 1, dots: [PB, PB, PB, PB] },
  { label: '1 red', n: 4, dots: [PR, PB, PB, PB] },
  { label: '2 red, touching', n: 4, dots: [PR, PR, PB, PB] },
  { label: '2 red, opposite', n: 2, dots: [PR, PB, PR, PB] },
  { label: '3 red', n: 4, dots: [PR, PR, PR, PB] },
  { label: '4 red', n: 1, dots: [PR, PR, PR, PR] },
];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const ns = [wf(scene, 0, 'zero red'), wf(scene, 0, 'one red'), wf(scene, 1, 'two red touching'), wf(scene, 1, 'two red opposite'), wf(scene, 1, 'three red'), wf(scene, 1, 'four red')];
  const nv = [wf(scene, 0, 'one', 20), wf(scene, 0, 'red: four', 12), wf(scene, 1, 'touching: four', 12), wf(scene, 1, 'opposite: two', 12), wf(scene, 1, 'three red: four', 12), wf(scene, 1, 'four red: one', 12)];
  const qv = [wf(scene, 2, 'one,'), wf(scene, 2, 'sixteen,'), wf(scene, 2, 'sixteen,', 0, 1), wf(scene, 2, 'four,'), wf(scene, 2, 'sixteen,', 0, 2), wf(scene, 2, 'one.', -8)];
  const RX = 980, RY = 190, RHH = 104;
  return (
    <>
      <EqRow x={60} y={170} size={70} parts={[[T`2^4=16`, wf(scene, 0, 'two to the fourth')]]} lastColor={GRN} />
      <Svg>
        {VROWS.map((r, i) => <DotCard key={i} cx={RX + 60} cy={RY + 55 + i * RHH} size={56} dots={r.dots} start={ns[i]} />)}
      </Svg>
      {VROWS.map((r, i) => (
        <div key={i}>
          <Label x={RX + 150} y={RY + 22 + i * RHH} start={ns[i]} size={46} weight={800}>{r.label}</Label>
          <Label x={RX + 640} y={RY + 22 + i * RHH} start={nv[i]} size={50} weight={900} color={GRN}>{r.n}</Label>
          <Label x={RX + 800} y={RY + 22 + i * RHH} start={qv[i]} size={50} weight={900} color={VIO}>{r.n * r.n}</Label>
        </div>
      ))}
      <Label x={RX + 640} y={RY - 62} start={ns[0]} size={40} color={MUTE} weight={900}>size</Label>
      <Label x={RX + 800} y={RY - 62} start={L3} size={40} color={VIO} weight={900}>size²</Label>
      <EqRow x={60} y={640} size={50} end={L4} parts={[[T`1+16+16+4+16+1=54`, wf(scene, 2, 'fifty-four', -20)]]} lastColor={GRN} />
      <EqRow x={60} y={500} size={72} start={L4} lastColor={OK} beat={end} parts={[[T`\dfrac{54}{256}=\dfrac{27}{128}`, L4 + 6]]} />
      <Label x={60} y={700} start={wf(scene, 3, 'twenty-seven', -10)} size={44} color={MUTE}>divide both by 2</Label>
      <Confetti x={400} y={560} start={end} seed={9} />
      <Chime start={end} />
      {void f}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={60} y={150} w={1800} h={260} start={6} color={TEAL} />
      <Label x={110} y={170} start={wf(scene, 0, 'sort')} end={L3 + 40} size={40} weight={900} color={TEAL}>1</Label>
      <Label x={180} y={170} start={wf(scene, 0, 'sort')} end={L3 + 40} size={56} w={1620} weight={900}>Sort the equally likely paintings into kinds that a turn connects</Label>
      <Card x={60} y={450} w={1800} h={260} start={L2 + 2} color={PUR} />
      <Label x={110} y={470} start={L2 + 8} end={L3 + 40} size={40} weight={900} color={PUR}>2</Label>
      <Label x={180} y={470} start={L2 + 8} end={L3 + 40} size={56} w={1620} weight={900}>Square each kind's size, add, and divide by the total squared</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count,
  'sol1-low': Low,
  'sol1-two': Two,
  'sol1-three': Three,
  'sol1-mirror': Mirror,
  'sol1-match': Match,
  'sol1-sum': Sum,
  'sol2-pairs': Pairs,
  'sol2-kinds': Kinds,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: two cubes, a turn arrow and "?" between. No answer, no fractions, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Twins', 'After a', <span key="t" style={{ color: VIO }}>Turn?</span>]}>
    <svg width={700} height={640} viewBox="0 0 700 640">
      <CubeG x={10} y={340} s={160} start={-100} paint={reds('top', 'front')} sw={8} />
      <CubeG x={456} y={340} s={160} start={-100} paint={reds('front', 'right')} sw={8} />
      <path d="M120 215 Q350 40 580 215" fill="none" stroke={VIO} strokeWidth={18} strokeLinecap="round" />
      <polygon points="604,236 548,226 586,176" fill={VIO} />
      <text x={350} y={500} fontSize={190} fontWeight={900} fill={VIO} textAnchor="middle">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
