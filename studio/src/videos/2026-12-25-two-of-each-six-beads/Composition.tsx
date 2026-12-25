import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';

export const SLUG = '2026-12-25-two-of-each-six-beads';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const COL: Record<string, string> = { R: '#ef4343', B: '#3b82f6', G: '#21c45d' };
const RINGS = { r1: 'RRBGBG', turns: ['RRBGBG', 'GRRBGB', 'BGRRBG', 'GBGRRB', 'BGBGRR', 'RBGBGR'] };

// ---------- timing helpers ----------
/** Scene-relative frame of a spoken phrase in line i (phrase position in the caption, spread over the line's speech). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, from: number, to = INF) => ease(f, from, 8) * (1 - ease(f, to - 8, 8));

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Svg: React.FC<{ children: React.ReactNode; z?: number }> = ({ children, z }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: z }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textAlign: center && w ? 'center' : undefined }}>{children}</div>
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are text. */
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number }> = ({ x, y, parts, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.85, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={INK} /> : t}
        </span>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A red cross (drawn inside an <svg>). */
const XG: React.FC<{ x: number; y: number; r?: number; start: number; end?: number }> = ({ x, y, r = 30, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} stroke={RED} strokeWidth={Math.max(6, r * 0.32)} strokeLinecap="round">
      <circle r={r * 1.1} fill="#fff" stroke={RED} strokeWidth={4} />
      <line x1={-r * 0.6} y1={-r * 0.6} x2={r * 0.6} y2={r * 0.6} />
      <line x1={r * 0.6} y1={-r * 0.6} x2={-r * 0.6} y2={r * 0.6} />
    </g>
  );
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number }> = ({ x, y, r = 40, start, end = INF }) => (
  <Svg z={6}><XG x={x} y={y} r={r} start={start} end={end} /></Svg>
);
/** A green check badge (drawn inside an <svg>). */
const CheckG: React.FC<{ x: number; y: number; r?: number; start: number }> = ({ x, y, r = 30, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={r * 1.1} fill={OK} />
      <path d={`M${-r * 0.5} ${r * 0.05} L${-r * 0.12} ${r * 0.45} L${r * 0.55} ${-r * 0.4}`} fill="none" stroke="#fff" strokeWidth={r * 0.28} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const Show: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <g opacity={ease(f, from, 8) * (1 - ease(f, to - 7, 7))}>{children}</g>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the ring: n spots, spot k at angle 360k/n clockwise from the top ----------
type Seg = [string, number][];
type Cell = string | Seg;
type Turn = { from: number; steps: number; dur?: number };
type Ringy = { i: number; from: number; to?: number; c?: string; dash?: boolean };
const rad = (d: number) => (d * Math.PI) / 180;
const spotRel = (k: number, R: number, n = 6): [number, number] => [R * Math.cos(rad(-90 + (360 * k) / n)), R * Math.sin(rad(-90 + (360 * k) / n))];
const turnStr = (s: string, k: number) => {
  const n = s.length;
  const o = Array(n).fill('');
  for (let i = 0; i < n; i++) o[(i + k) % n] = s[i];
  return o.join('');
};
const NEW = -40; // "already there" start frame for beads that are on screen from the first frame

const Bead: React.FC<{ x: number; y: number; r: number; l: string; s?: number; o?: number }> = ({ x, y, r, l, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={r} fill={COL[l] ?? '#999'} stroke="#fff" strokeWidth={Math.max(2.5, r * 0.09)} />
    {r >= 14 && <text fontSize={r * 0.95} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{l}</text>}
  </g>
);

type RProps = {
  cx?: number; cy?: number; R?: number; br?: number; cells: string | Cell[]; start?: number; stagger?: number; drop?: number;
  turns?: Turn[]; rings?: Ringy[]; faint?: number; dot?: boolean;
  swap?: { a: number; b: number; from: number; dur?: number }; pulse?: { l: string; t: number }[];
};
const Ring: React.FC<RProps> = ({ cx = 480, cy = 460, R = 230, br = 52, cells, start = NEW, stagger = 0, drop = 0, turns = [], rings = [], faint = 1, dot = false, swap, pulse = [] }) => {
  const f = useCurrentFrame();
  const cs: Cell[] = typeof cells === 'string' ? cells.split('') : cells;
  const n = cs.length;
  const stepDeg = 360 / n;
  const rot = turns.reduce((a, t) => a + stepDeg * t.steps * ease(f, t.from, t.dur ?? 20), 0);
  const posOf = (k: number): [number, number] => {
    const a = rad(-90 + stepDeg * k + rot);
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  return (
    <Svg z={2}>
      <g opacity={faint}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#cfd4e2" strokeWidth={Math.max(3, br * 0.1)} />
        {cs.map((_, k) => {
          const [x, y] = spotRel(k, R, n);
          return <circle key={`d${k}`} cx={cx + x} cy={cy + y} r={br} fill="#fff" stroke="#b9bfce" strokeWidth={Math.max(2.5, br * 0.07)} strokeDasharray={`${br * 0.3} ${br * 0.22}`} />;
        })}
        {rings.map((r, b) => {
          const to = r.to ?? INF;
          if (f < r.from || f >= to) return null;
          const [x, y] = spotRel(r.i, R, n);
          return <circle key={`r${b}`} cx={cx + x} cy={cy + y} r={br + 8} fill="none" stroke={r.c ?? AMB} strokeWidth={Math.max(4, br * 0.14)} strokeDasharray={r.dash ? `${br * 0.3} ${br * 0.22}` : undefined} opacity={vis(f, r.from, to)} />;
        })}
        {cs.map((c, k) => {
          const segs: Seg = typeof c === 'string' ? [[c, start + k * stagger]] : c;
          let cur = -1;
          segs.forEach(([, t], i) => { if (f >= t) cur = i; });
          if (cur < 0) return null;
          const [l, t] = segs[cur];
          let [x, y] = posOf(k);
          if (swap && (k === swap.a || k === swap.b)) {
            const q = ease(f, swap.from, swap.dur ?? 24);
            const o = posOf(k === swap.a ? swap.b : swap.a);
            x += (o[0] - x) * q;
            y += (o[1] - y) * q;
          }
          if (l === ' ') {
            const prev = segs[cur - 1];
            if (!prev || prev[0] === ' ' || f >= t + 12) return null;
            return <Bead key={k} x={x} y={y} r={br} l={prev[0]} o={1 - ease(f, t, 10)} />;
          }
          const pl = pulse.filter((p) => p.l === l).reduce((a, p) => Math.max(a, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p.t) / 26)))), 0);
          const s = Math.min(1.12, pop(f, t)) * (1 + 0.22 * pl);
          return <Bead key={k} x={x} y={y - (1 - ease(f, t, 12)) * drop} r={br} l={l} s={s} o={ease(f, t, 5)} />;
        })}
        {dot && (() => {
          const a = rad(-90 + rot);
          return <circle cx={cx + (R + br + 20) * Math.cos(a)} cy={cy + (R + br + 20) * Math.sin(a)} r={Math.max(8, br * 0.24)} fill={AMB} stroke="#fff" strokeWidth={3} />;
        })()}
      </g>
    </Svg>
  );
};
/** A small ring that fades in/out. */
const Mini: React.FC<{ x: number; y: number; s: string | Cell[]; start: number; end?: number; R?: number; br?: number; rings?: Ringy[]; turns?: Turn[]; dot?: boolean }> = ({ x, y, s, start, end = INF, R = 56, br, rings, turns, dot }) => (
  <Win from={start} to={end}>
    <Ring cx={x} cy={y} R={R} br={br ?? Math.round(R * 0.285)} cells={s} start={start + 2} rings={rings} turns={turns} dot={dot} />
  </Win>
);
const Nums: React.FC<{ cx?: number; cy?: number; R?: number; n?: number; start: number; end?: number }> = ({ cx = 480, cy = 460, R = 305, n = 6, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg z={3}>
      {Array.from({ length: n }, (_, k) => {
        const [x, y] = spotRel(k, R, n);
        return <text key={k} x={cx + x} y={cy + y} fontSize={52} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central" opacity={ease(f, start + k * 3, 8) * (1 - ease(f, end - 7, 7))}>{k + 1}</text>;
      })}
    </Svg>
  );
};
/** Arrows from spot to spot along `path` (spot indices, 0-based); `both` = a double arrow. */
const Chords: React.FC<{ cx?: number; cy?: number; R?: number; br?: number; n?: number; path: number[]; start: number; end?: number; c?: string; both?: boolean; gap?: number; w?: number }> = ({
  cx = 480, cy = 460, R = 230, br = 52, n = 6, path, start, end = INF, c = VIO, both = false, gap = 8, w = 9,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const head = (x: number, y: number, ux: number, uy: number) => {
    const L = 30;
    return `${x},${y} ${x - ux * L - uy * L * 0.55},${y - uy * L + ux * L * 0.55} ${x - ux * L + uy * L * 0.55},${y - uy * L - ux * L * 0.55}`;
  };
  return (
    <Svg z={4}>
      <g opacity={1 - ease(f, end - 7, 7)}>
        {path.slice(0, -1).map((k, i) => {
          const [ax, ay] = spotRel(k, R, n), [bx, by] = spotRel(path[i + 1], R, n);
          const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
          const s = br + gap;
          const x1 = cx + ax + ux * s, y1 = cy + ay + uy * s, x2 = cx + bx - ux * s, y2 = cy + by - uy * s;
          const p = ease(f, start + i * 9, 10);
          return (
            <g key={i} opacity={p}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" />
              <polygon points={head(x2, y2, ux, uy)} fill={c} />
              {both && <polygon points={head(x1, y1, -ux, -uy)} fill={c} />}
            </g>
          );
        })}
      </g>
    </Svg>
  );
};
/** Arc arrow outside the ring between two angles (degrees, 0 = top, clockwise). */
const ArcArrow: React.FC<{ cx?: number; cy?: number; r: number; a0: number; a1: number; start: number; end?: number; c?: string; head?: boolean; w?: number }> = ({ cx = 480, cy = 460, r, a0, a1, start, end = INF, c = AMB, head = true, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = (a: number): [number, number] => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
  const [x0, y0] = P(a0);
  const aEnd = a0 + (a1 - a0) * ease(f, start, 18);
  const [x1, y1] = P(aEnd);
  const tx = Math.cos(rad(a1)), ty = Math.sin(rad(a1)), nx = Math.sin(rad(a1)), ny = -Math.cos(rad(a1));
  const [hx, hy] = P(a1);
  return (
    <Svg z={4}>
      <g opacity={1 - ease(f, end - 7, 7)}>
        <path d={`M${x0} ${y0} A${r} ${r} 0 ${Math.abs(aEnd - a0) > 180 ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" />
        {head && ease(f, start, 18) > 0.95 && <polygon points={`${hx + tx * 38},${hy + ty * 38} ${hx + nx * 26},${hy + ny * 26} ${hx - nx * 26},${hy - ny * 26}`} fill={c} />}
      </g>
    </Svg>
  );
};
const Padlock: React.FC<{ x?: number; y?: number; s?: number; start: number; end?: number; open?: boolean; c?: string }> = ({ x = 480, y = 460, s = 120, start, end = INF, open = false, c = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sc = Math.min(1.1, pop(f, start));
  return (
    <Svg z={5}>
      <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={1 - ease(f, end - 7, 7)}>
        <path d={open ? `M${-s * 0.25} ${-s * 0.02} V${-s * 0.34} A${s * 0.25} ${s * 0.25} 0 0 1 ${s * 0.25} ${-s * 0.34}` : `M${-s * 0.25} ${-s * 0.02} V${-s * 0.22} A${s * 0.25} ${s * 0.25} 0 0 1 ${s * 0.25} ${-s * 0.22} V${-s * 0.02}`} fill="none" stroke={c} strokeWidth={s * 0.12} strokeLinecap="round" />
        <rect x={-s * 0.4} y={-s * 0.02} width={s * 0.8} height={s * 0.6} rx={s * 0.1} fill={c} />
        <circle cx={0} cy={s * 0.24} r={s * 0.07} fill="#fff" />
      </g>
    </Svg>
  );
};
const FlipIcon: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 34, c = VIO }) => (
  <>
    <line x1={x} y1={y - s * 1.1} x2={x} y2={y + s * 1.1} stroke={c} strokeWidth={s * 0.12} strokeDasharray={`${s * 0.28} ${s * 0.2}`} />
    <path d={`M${x - s * 0.2} ${y} L${x - s * 1.2} ${y}`} stroke={c} strokeWidth={s * 0.2} strokeLinecap="round" />
    <polygon points={`${x - s * 1.5},${y} ${x - s * 0.95},${y - s * 0.42} ${x - s * 0.95},${y + s * 0.42}`} fill={c} />
    <path d={`M${x + s * 0.2} ${y} L${x + s * 1.2} ${y}`} stroke={c} strokeWidth={s * 0.2} strokeLinecap="round" />
    <polygon points={`${x + s * 1.5},${y} ${x + s * 0.95},${y - s * 0.42} ${x + s * 0.95},${y + s * 0.42}`} fill={c} />
  </>
);
const Bracket: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; c?: string; down?: boolean }> = ({ x0, x1, y, start, end = INF, c = VIO, down = true }) => (
  <Svg>
    <Show from={start} to={end}>
      <path d={down ? `M${x0} ${y - 16} V${y} H${x1} V${y - 16}` : `M${x0} ${y + 16} V${y} H${x1} V${y + 16}`} fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </Show>
  </Svg>
);
const Dot: React.FC<{ l: string }> = ({ l }) => <span style={{ display: 'inline-block', width: 44, height: 44, borderRadius: 22, background: COL[l], verticalAlign: 'middle', marginRight: 12 }} />;
const BigRow: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; size?: number; color?: string; box?: boolean }> = ({ x, y, start, end = INF, children, size = 64, color = INK, box }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900}>
    <span style={box ? { border: `5px solid ${INK}`, borderRadius: 20, padding: '0 22px' } : undefined}>{children}</span>
  </Label>
);
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => (
  <Chip x={x} y={y} start={start} end={end} color={C.muted} size={40} soft center>{children}</Chip>
);

// ---------- shared cards ----------
const QCard: React.FC<{ m?: number[]; start?: number }> = ({ m = [INF, INF, INF, INF], start = NEW }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960, top: 112, width: 900, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '18px 28px', fontSize: 40, fontWeight: 600, lineHeight: 1.32, ...fadeUp(f, start, 10) }}>
      <Mark on={m[0]}>Six beads, two identical red, two identical blue and two identical green,</Mark> are placed around a circle. Two circles count as the same if one can be <Mark on={m[1]}>turned to match</Mark> the other (<Mark on={m[2]}>flipping is not allowed</Mark>). <Mark on={m[3]}>How many different circles are possible?</Mark>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; lit?: number; litFrom?: number }> = ({ x, y, size = 50, pulses, lit = -1, litFrom = 0 }) => {
  const f = useCurrentFrame();
  const items = ['11', '15', '16', '30', '90'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {items.map((c, i) => {
        const s = pulses ? pulses[i] : 4;
        const hot = pulses && f >= s && f < s + 36 && lit < 0;
        const win = i === lit && f >= litFrom;
        return (
          <div key={i} style={{ ...fadeUp(f, s, 10), background: win ? OK : '#fff', color: win ? '#fff' : INK, border: `4px solid ${win ? OK : hot ? VIO : 'transparent'}`, borderRadius: 20, padding: '4px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
            <span style={{ color: win ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}{win ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tR = wf(scene, 0, 'red'), tB = wf(scene, 0, 'blue'), tG = wf(scene, 0, 'green');
  const lx = [1000, 1130, 1330, 1460, 1660, 1790];
  const beads: { l: string; k: number; t: number }[] = [
    { l: 'R', k: 0, t: tR }, { l: 'R', k: 1, t: tR + 8 }, { l: 'B', k: 2, t: tB }, { l: 'B', k: 4, t: tB + 8 }, { l: 'G', k: 3, t: tG }, { l: 'G', k: 5, t: tG + 8 },
  ];
  return (
    <>
      <Ring cells="      " />
      <Svg z={3}>
        {beads.map((b, i) => {
          const [dx, dy] = spotRel(b.k, 230);
          const p = ease(f, b.t, 24);
          return <Bead key={i} x={lx[i] + (480 + dx - lx[i]) * p} y={250 + (460 + dy - 250) * p} r={52} l={b.l} />;
        })}
      </Svg>
      <QCard start={Math.max(at(scene, 1), tG + 32)} />
      <Chip x={1100} y={560} start={wf(scene, 1, '15')} color={VIO} size={120} soft center>15?</Chip>
      <Chip x={1520} y={560} start={wf(scene, 1, '16')} color={VIO} size={120} soft center>16?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const m = [wf(scene, 0, '6 beads'), wf(scene, 2, 'turned to match'), wf(scene, 2, 'flipping'), wf(scene, 3, 'how many')];
  const pul = [wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 4, 'choice c'), wf(scene, 4, 'choice d'), wf(scene, 4, 'choice e')];
  return (
    <>
      <Ring cells={RINGS.r1} turns={[{ from: wf(scene, 2, 'turned to match'), steps: 1, dur: 26 }]} swap={{ a: 0, b: 1, from: wf(scene, 1, 'identical', 10), dur: 24 }}
        pulse={[{ l: 'R', t: wf(scene, 0, '2 red') }, { l: 'B', t: wf(scene, 0, '2 blue') }, { l: 'G', t: wf(scene, 0, '2 green') }]} />
      <QCard m={m} />
      <Svg z={4}><Show from={wf(scene, 2, 'flipping')}><FlipIcon x={1110} y={575} s={50} c={VIO} /></Show><XG x={1185} y={620} r={24} start={wf(scene, 2, 'flipping', 6)} /></Svg>
      <Label x={1290} y={545} start={wf(scene, 2, 'flipping')} size={52} weight={900} color={VIO}>no flips</Label>
      <Win from={L4 - 4}><ChoiceRow x={960} y={690} size={50} pulses={pul} /></Win>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'pictures') - 10;
  return (
    <>
      {RINGS.turns.map((s, i) => (
        <Fragment key={i}>
          <Mini x={190 + i * 300} y={330} s={s} start={t0 + i * 14} R={95} br={26} />
          {i < 5 && <Label x={190 + i * 300 + 150} y={290} center start={t0 + i * 14 + 8} size={64} weight={900} color={VIO}>↻</Label>}
        </Fragment>
      ))}
      <Bracket x0={80} x1={1840} y={500} start={L1 + 2} />
      <Label x={960} y={520} center start={L1 + 4} size={64} weight={900} color={OK}>1 circle</Label>
      <div style={{ position: 'absolute', left: 560, top: 660, width: 800, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `6px solid ${TEAL}`, borderRadius: 999, padding: '14px 34px', fontSize: 52, fontWeight: 800, opacity: ease(f, L1 + 14, 10) }}>
        How many different circles?
      </div>
    </>
  );
};

const MiniCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: 960, top: 112, width: 900, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '16px 28px', fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>{children}</div>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Ring cells={RINGS.r1} />
    <MiniCard>6 beads: <span style={{ color: COL.R }}>2 red</span>, <span style={{ color: COL.B }}>2 blue</span>, <span style={{ color: COL.G }}>2 green</span>. Turns count as the same, no flips. How many different circles?</MiniCard>
    <Countdown scene={scene} seconds={5} x={1400} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SX = [350, 960, 1570];
const SP: [number, number][] = [[0, 1], [0, 2], [0, 3]];
const redsOnly = (p: [number, number]) => Array.from({ length: 6 }, (_, k) => (k === p[0] || k === p[1] ? 'R' : ' ')).join('');

const SolSplit: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const tR = wf(scene, 0, 'red');
  const cells: Cell[] = Array.from({ length: 6 }, (_, k) => (k === 0 ? ([['R', tR]] as Seg) : k === 2 ? ([['R', tR + 14]] as Seg) : ' '));
  const lab = [wf(scene, 2, '0 beads'), wf(scene, 2, '1 bead'), wf(scene, 2, '2 beads')];
  const glow: Ringy[][] = [[], [{ i: 1, from: lab[1], to: lab[1] + 50 }], [1, 2, 4, 5].map((i) => ({ i, from: lab[2], to: lab[2] + 50 }))];
  return (
    <>
      <Win to={L2 - 6}>
        <Ring cells={cells} drop={90} />
        <ArcArrow r={318} a0={4} a1={116} start={L1 + 6} end={L2 - 6} c={AMB} />
        <Label x={800} y={320} start={L1 + 14} end={L2 - 6} size={46} weight={900} color={AMB}>the short way</Label>
      </Win>
      {SP.map((p, i) => (
        <Fragment key={i}>
          <Mini x={SX[i]} y={390} s={redsOnly(p)} start={i ? lab[i] - 8 : L2 - 4} R={135} br={38} rings={glow[i]} />
          <Label x={SX[i]} y={600} center start={lab[i]} size={64} weight={900} color={VIO}>{i} {i === 1 ? 'bead' : 'beads'}</Label>
        </Fragment>
      ))}
    </>
  );
};

const row = (rows: string[], x0: number, y0: number, dx: number, dy: number, times: number[], R = 80) =>
  rows.map((s, i) => <Mini key={i} x={x0 + (i % 3) * dx} y={y0 + Math.floor(i / 3) * dy} s={s} start={times[i]} R={R} />);
const ROW1 = ['RRBBGG', 'RRBGBG', 'RRBGGB', 'RRGBBG', 'RRGBGB', 'RRGGBB'];
const ROW2 = ['RBRBGG', 'RBRGBG', 'RBRGGB', 'RGRBBG', 'RGRBGB', 'RGRGBB'];
const Counter: React.FC<{ x: number; y: number; times: number[]; label: string }> = ({ x, y, times, label }) => {
  const f = useCurrentFrame();
  const n = times.filter((t) => f >= t).length;
  if (n === 0) return null;
  return <Chip x={x} y={y} start={times[0]} color={OK} size={56} center>{label}: {n}</Chip>;
};

const SolZero: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const cells = '   RR ';
  const times = ROW1.map((_, i) => L3 + 6 + i * 9);
  const open = [2, 3, 4, 5];
  return (
    <>
      <Ring cells={cells} turns={[{ from: wf(scene, 0, 'turn the circle', 6), steps: 3, dur: 50 }]}
        rings={[{ i: 0, from: wf(scene, 0, 'these two', 20), c: AMB, dash: true }, { i: 1, from: wf(scene, 0, 'these two', 20), c: AMB, dash: true }, ...open.map((i) => ({ i, from: L2 + 4, to: L2 + 60, c: VIO, dash: true }))]} />
      <Padlock start={L1 + 4} end={L2 - 4} />
      <Label x={960} y={150} start={wf(scene, 0, 'turn the circle')} end={L2 - 4} size={48} w={900} weight={800} color={C.muted}>reds touch: 0 beads between</Label>
      <Label x={960} y={150} start={L2 + 4} end={L3 - 4} size={60} w={900} weight={900} color={VIO}>4 open spots, pick 2 for blue</Label>
      {row(ROW1, 1100, 330, 300, 250, times)}
      <Counter x={1400} y={740} times={times} label="circles" />
    </>
  );
};

const SolOne: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const cells: Cell[] = ['R', ' ', ' ', ' ', 'R', ' '];
  const times = ROW2.map((_, i) => L2 + 6 + i * 13);
  return (
    <>
      <Ring cells={cells} turns={[{ from: wf(scene, 0, 'turn the circle', 6), steps: 2, dur: 40 }]}
        rings={[{ i: 5, from: 4, to: wf(scene, 0, 'turn the circle', 6) + 10, c: AMB, dash: true }, { i: 1, from: wf(scene, 0, 'here', 0), c: AMB, dash: true }]} />
      <Win from={L1 - 2} to={L2 - 4}>
        <ArcArrow r={318} a0={4} a1={116} start={L1 + 4} c={AMB} />
        <ArcArrow r={318} a0={128} a1={348} start={L1 + 20} c={VIO} />
      </Win>
      <Label x={800} y={300} start={L1 + 14} end={L2 - 4} size={52} weight={900} color={AMB}>1 bead</Label>
      <Label x={110} y={760} start={L1 + 30} end={L2 - 4} size={52} weight={900} color={VIO}>3 beads</Label>
      <Padlock x={480} y={460} start={wf(scene, 1, 'locked')} end={L2 - 4} />
      <Label x={960} y={150} start={L2 + 2} size={56} w={900} weight={900} color={VIO}>4 open spots, 2 of them blue</Label>
      {row(ROW2, 1100, 330, 300, 250, times)}
      <Counter x={1400} y={740} times={times} label="circles" />
    </>
  );
};

// the six fills of case 3 in three pairs, then the two special rings
const PAIRS: [string, string][] = [['RBBRGG', 'RGGRBB'], ['RBGRGB', 'RGBRBG'], ['RBGRBG', 'RGBRGB']];
const PX = [1040, 1280], PY = [230, 430, 630];
const SolTwo: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const cells: Cell[] = ['R', ' ', ' ', 'R', ' ', ' '];
  const fillCells = 'RBBRGG';
  const tHalf = wf(scene, 2, 'half turn');
  const e1 = wf(scene, 3, 'these two match');
  const e2 = wf(scene, 3, 'these two match', 0, 1);
  const mid = L4 + Math.round(scene.lines[4].frames * 0.5);
  const sides = [1, 2, 4, 5].map((i) => ({ i, from: wf(scene, 0, '2 beads'), to: L1 - 2, c: AMB }));
  return (
    <>
      <Win to={L1 - 4}><Ring cells={cells} rings={sides} /></Win>
      <Label x={800} y={280} start={wf(scene, 0, 'with 2 beads')} end={L1 - 4} size={50} weight={900} color={AMB}>2 beads</Label>
      <Label x={110} y={640} start={wf(scene, 0, 'on each side')} end={L1 - 4} size={50} weight={900} color={AMB}>2 beads</Label>
      <Win from={L1 - 4} to={L2 - 4}>
        <Ring cells={fillCells} start={L1 + 6} stagger={3} drop={60} />
      </Win>
      <Win from={L2 - 4} to={L4 - 4}>
        <Ring cells={fillCells} turns={[{ from: tHalf + 10, steps: 3, dur: 40 }]} />
      </Win>
      <Win from={L4 - 4} to={mid}><Ring cells={PAIRS[2][0]} turns={[{ from: L4 + 14, steps: 3, dur: 40 }]} dot /></Win>
      <Win from={mid - 2} to={L5 - 4}><Ring cells={PAIRS[2][1]} turns={[{ from: mid + 10, steps: 3, dur: 40 }]} dot /></Win>
      <Win from={L5 - 4}><Ring cells={PAIRS[2][0]} faint={0.9} /></Win>
      <Padlock start={wf(scene, 1, 'isn') - 6} end={wf(scene, 1, 'isn') + 40} />
      <Padlock start={wf(scene, 1, 'isn') + 36} end={L2 - 4} open c={OK} />
      <Tag x={1540} y={200} start={L1 + 8} end={L2 - 4}>6 ways</Tag>
      <Label x={480} y={402} center w={320} start={L4 + 30} end={L5 - 4} size={48} weight={900} color={C.muted}>B, G on<br />both sides</Label>
      {/* six fills, three pairs */}
      {PAIRS.map((pr, r) => pr.map((s, c) => (
        <Mini key={`${r}${c}`} x={PX[c]} y={PY[r]} s={s} start={L1 + 10 + (r * 2 + c) * 8} R={62} />
      )))}
      <Label x={1160} y={PY[0] - 36} center start={L2 + 4} size={72} weight={900} color={VIO}>↻</Label>
      <Label x={1160} y={PY[1] - 36} center start={L2 + 4} size={72} weight={900} color={VIO}>↻</Label>
      <Chip x={1420} y={PY[0] - 30} start={e1} color={OK} size={52}>1 circle</Chip>
      <Chip x={1420} y={PY[1] - 30} start={e2} color={OK} size={52}>1 circle</Chip>
      <Bracket x0={950} x1={1370} y={PY[0] + 104} start={e1} />
      <Bracket x0={950} x1={1370} y={PY[1] + 104} start={e2} />
      <Svg z={4}><Show from={L4 + 6}><circle cx={PX[0]} cy={PY[2]} r={86} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="12 9" /></Show><Show from={mid}><circle cx={PX[1]} cy={PY[2]} r={86} fill="none" stroke={AMB} strokeWidth={7} strokeDasharray="12 9" /></Show></Svg>
      <Label x={1160} y={PY[2] - 56} center start={L5 + 4} size={96} weight={900} color={RED}>≠</Label>
      <Label x={1420} y={PY[2] - 30} start={L5 + 6} size={52} weight={900} color={OK}>1 + 1</Label>
      <Label x={950} y={770} start={L5 + 14} size={42} w={940} weight={800} color={C.muted}>clockwise after red: B in one, G in the other</Label>
      <Chip x={1420} y={690} start={wf(scene, 5, '4 circles')} color={VIO} size={46}>1 + 1 + 1 + 1 = 4</Chip>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const e = lineEnd(scene, 0);
  const t = [wf(scene, 0, '6 plus 6'), wf(scene, 0, 'plus 6'), wf(scene, 0, 'plus 4')];
  const X = [350, 960, 1570];
  const nums = ['6', '6', '4'];
  return (
    <>
      {SP.map((p, i) => (
        <Fragment key={i}>
          <Mini x={X[i]} y={250} s={redsOnly(p)} start={4 + i * 6} R={100} br={28} />
          <Label x={X[i]} y={395} center start={8 + i * 6} size={46} weight={800} color={C.muted}>{i} {i === 1 ? 'bead' : 'beads'} between</Label>
          <Label x={X[i]} y={450} center start={t[i]} size={110} weight={900} color={VIO}>{nums[i]}</Label>
        </Fragment>
      ))}
      <BigRow x={620} y={575} start={wf(scene, 0, 'makes 16')} size={100}>6 + 6 + 4 = <span style={{ color: OK }}>16</span></BigRow>
      <Chime start={e} />
      <Win from={wf(scene, 0, 'the answer')}><ChoiceRow x={560} y={725} size={50} lit={2} litFrom={e - 2} /></Win>
      <Confetti x={960} y={680} start={e} seed={7} />
    </>
  );
};

// ---------- solution 2 ----------
const SolCount: SceneComponent = ({ scene }) => {
  const tR = wf(scene, 1, '2 of the 6'), tB = wf(scene, 1, '2 of the 4');
  const tG = wf(scene, 2, 'green');
  const cells: Cell[] = RINGS.r1.split('').map((c, k) => {
    const t = c === 'R' ? tR : c === 'B' ? tB : tG;
    return [[c, t + (k % 2) * 8]] as Seg;
  });
  return (
    <>
      <Nums start={6} />
      <Ring cells={cells} drop={80} />
      <Svg z={5}><g opacity={ease(useCurrentFrame(), 4, 10)}><circle cx={480} cy={460} r={22} fill={VIO} stroke="#fff" strokeWidth={5} /><circle cx={480} cy={460} r={8} fill="#fff" /></g></Svg>
      <Label x={480} y={500} center start={wf(scene, 0, "can't turn")} size={44} weight={800} color={VIO}>pinned</Label>
      <EqRow x={960} y={120} parts={[[<span key="a"><Dot l="R" />red:</span>, tR], [T`\dfrac{6\cdot 5}{2}=15`, tR + 6]]} size={58} />
      <EqRow x={960} y={300} parts={[[<span key="a"><Dot l="B" />blue:</span>, tB], [T`\dfrac{4\cdot 3}{2}=6`, tB + 6]]} size={58} />
      <BigRow x={960} y={470} start={tG}><Dot l="G" />green: 1</BigRow>
      <BigRow x={960} y={570} start={wf(scene, 2, '15 ×')} size={92} box>15 × 6 = 90</BigRow>
      <Chip x={960} y={730} start={wf(scene, 2, 'arrangements')} color={VIO} size={54}>90 arrangements</Chip>
    </>
  );
};

const SolTurns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L1 = L(1), L2 = L(2), L3 = L(3), L4 = L(4);
  const tTwo = wf(scene, 2, '2 steps');
  const tOf = wf(scene, 2, 'we only');
  return (
    <>
      <Ring cells={RINGS.r1} turns={[{ from: L1 + 30, steps: 1, dur: 22 }]} />
      <Mini x={1385} y={670} s={RINGS.r1} start={L1 + 10} end={L2 - 4} R={80} />
      <Label x={1240} y={644} start={L1 + 10} end={L2 - 4} size={48} color={C.muted}><span style={{ position: 'absolute', right: 0 }}>before</span></Label>
      <Nums start={L2 - 2} />
      <Svg z={5}><g opacity={1 - ease(f, 6, 10)}><circle cx={480} cy={460} r={22} fill={VIO} stroke="#fff" strokeWidth={5} /><circle cx={480} cy={460} r={8} fill="#fff" /></g></Svg>
      {/* line 0: the six turns */}
      {RINGS.turns.map((s, i) => (
        <Mini key={i} x={985 + i * 160} y={250} s={s} start={wf(scene, 0, 'one for each turn') - 20 + i * 8} end={L2 - 4} R={56} />
      ))}
      <Bracket x0={900} x1={1870} y={345} start={L(0) + 30} end={L2 - 4} />
      <Label x={1385} y={365} center start={L(0) + 34} end={L2 - 4} size={52} weight={900} color={VIO}>1 circle = 6 arrangements</Label>
      <Label x={1385} y={480} center start={L1 + 4} end={L2 - 4} size={64} weight={900} color={VIO}>same after a turn?</Label>
      {/* line 2: step arrows */}
      <Chords path={[0, 1, 2, 3, 4, 5, 0]} start={L2 + 4} end={tTwo - 6} />
      <Chords path={[0, 2, 4, 0]} start={tTwo} end={L3 - 4} c={AMB} />
      <Chords path={[1, 3, 5, 1]} start={tTwo + 8} end={L3 - 4} c={AMB} />
      <Label x={960} y={190} start={L2 + 6} size={56} weight={900}>1 step: all 6 the same <span style={{ color: RED }}>✗</span></Label>
      <Label x={960} y={310} start={tTwo} size={56} weight={900}>2 steps: 3 the same <span style={{ color: RED }}>✗</span></Label>
      <Chip x={960} y={440} start={tOf} color={VIO} size={52}>2 of each color</Chip>
      <Label x={960} y={540} start={L3 + 6} size={56} weight={900}>4 steps ↻ = 2 steps ↺ <span style={{ color: RED }}>✗</span></Label>
      <Label x={960} y={630} start={L3 + 26} size={56} weight={900}>5 steps ↻ = 1 step ↺ <span style={{ color: RED }}>✗</span></Label>
      <Chords path={[0, 3]} start={L4 + 6} c={OK} both />
      <Chords path={[1, 4]} start={L4 + 14} c={OK} both />
      <Chords path={[2, 5]} start={L4 + 22} c={OK} both />
      <Label x={960} y={730} start={L4 + 8} size={56} weight={900} color={OK}>half turn = 3 steps ✓</Label>
    </>
  );
};

const GA = ['RBGRBG', 'GRBGRB', 'BGRBGR'];
const GB = ['RGBRGB', 'BRGBRG', 'GBRGBR'];
const GX = [1000, 1150, 1300, 1500, 1650, 1800];
const SolGroup: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L1 = L(1), L2 = L(2), L3 = L(3), L4 = L(4), L5 = L(5);
  const e = lineEnd(scene, 4);
  const tR = wf(scene, 0, 'pairs'), tB = wf(scene, 0, '3 colors');
  const cells: Cell[] = Array.from({ length: 6 }, (_, k) => [[['R', 'B', 'G'][k % 3], tB + (k % 3) * 10 + Math.floor(k / 3) * 4]] as Seg);
  const link = [[0, 3], [1, 4], [2, 5]];
  return (
    <>
      <Win to={L3 - 4}>
        <Ring cells={cells} drop={70} turns={[0, 1, 2].map((i) => ({ from: wf(scene, 1, 'back after') + 20 + i * 30, steps: 1, dur: 20 }))} />
        {link.map((p, i) => <Chords key={i} path={p} start={tR + i * 8} end={L1} c={VIO} both />)}
        {[...GA, ...GB].map((s, i) => <Mini key={i} x={GX[i]} y={250} s={s} start={tB + 20 + i * 8} R={56} />)}
        <Bracket x0={925} x1={1375} y={350} start={wf(scene, 1, 'back after') + 40} />
        <Label x={1150} y={366} center start={wf(scene, 1, '3 arrangements')} size={46} weight={900} color={VIO}>3 arrangements</Label>
        <Bracket x0={1425} x1={1875} y={350} start={L2 + 4} />
        <Label x={1650} y={366} center start={L2 + 8} size={46} weight={900} color={VIO}>3 arrangements</Label>
        <BigRow x={960} y={450} start={wf(scene, 0, '3 × 2 × 1')} size={76}>3 × 2 × 1 = 6</BigRow>
        <BigRow x={960} y={580} start={wf(scene, 2, '6 ÷ 3')} size={76}>6 ÷ 3 = <span style={{ color: OK }}>2</span> special circles</BigRow>
      </Win>
      <Win from={L3 - 4}>
        <Ring cells="RBGRBG" faint={0.35} />
      </Win>
      <BigRow x={960} y={170} start={wf(scene, 3, '84')} size={84}>90 − 6 = 84</BigRow>
      <BigRow x={960} y={300} start={wf(scene, 3, 'groups of')} size={84}>84 ÷ 6 = <span style={{ color: OK }}>14</span></BigRow>
      <BigRow x={960} y={450} start={wf(scene, 4, '14 plus')} size={96} box>14 + 2 = 16</BigRow>
      <Label x={960} y={592} start={wf(scene, 4, 'matches')} size={50} weight={800} color={C.muted}>same as Solution 1: 6 + 6 + 4 = 16</Label>
      <Chime start={e} />
      <Svg z={4}><CheckG x={1590} y={508} r={34} start={e} /></Svg>
      <Chip x={960} y={670} start={L5 + 6} color={VIO} size={50}>List too long? Count, then group.</Chip>
      <Label x={960} y={770} start={L5 + 24} size={42} weight={700} color={C.muted}>This idea is behind Burnside&apos;s lemma</Label>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ from: number; to?: number; title: string; children: React.ReactNode }> = ({ from, to = INF, title, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 640, top: 110, width: 1240, height: 720, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <div style={{ position: 'absolute', left: 690, top: 125, fontSize: 96, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{title}</div>
    {children}
  </Win>
);
const MIRR: [string, string][] = [['RRBBGG', 'RRGGBB'], ['RRBGBG', 'RRGBGB'], ['RBRBGG', 'RBRGGB'], ['RGRBBG', 'RGRGBB'], ['RBGRBG', 'RGBRGB']];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const tB = L(1), tD = L(2), tA = L(4);
  return (
    <>
      <Ring cx={330} cy={460} R={170} br={34} cells={RINGS.r1} />
      {/* E */}
      <TCard from={4} to={tB} title="E · 90 ✗">
        {RINGS.turns.map((s, i) => <Mini key={i} x={790 + i * 185} y={470} s={s} start={L(0) + 20 + i * 8} R={62} />)}
        <Bracket x0={700} x1={1800} y={580} start={L(0) + 70} c={RED} />
        <Label x={1250} y={605} center start={L(0) + 74} size={56} weight={900} color={RED}>1 circle, counted 6 times</Label>
        <Label x={690} y={260} start={L(0) + 8} size={52} weight={800} w={1130}>numbered spots, never ÷ for turns</Label>
      </TCard>
      {/* B */}
      <TCard from={tB} to={tD} title="B · 15 ✗">
        <BigRow x={690} y={260} start={wf(scene, 1, '90 ÷ 6')} size={84}>90 ÷ 6 = 15</BigRow>
        <Mini x={800} y={560} s="RBGRBG" start={wf(scene, 1, '2 of the')} R={80} />
        <Mini x={1040} y={560} s="RGBRGB" start={wf(scene, 1, '2 of the', 8)} R={80} />
        <Label x={690} y={690} start={wf(scene, 1, 'only 3')} size={50} weight={900} color={RED}>3 arrangements, not 6</Label>
        <Label x={1180} y={440} start={wf(scene, 1, 'only 3', 20)} size={46} weight={800} color={C.muted}>correct working</Label>
        <Label x={1180} y={510} start={wf(scene, 1, 'only 3', 28)} size={50} weight={900} color={OK} w={680}>84 ÷ 6 + 6 ÷ 3 = 16 ✓</Label>
      </TCard>
      {/* D */}
      <TCard from={tD} to={tA} title="D · 30 ✗">
        <BigRow x={690} y={250} start={L(2) + 14} size={64}>(5·4·3·2·1) ÷ (2·2) = 30</BigRow>
        <Win to={L(3) - 4}>
          <Ring cx={900} cy={560} R={85} br={24} cells="R     " rings={[{ i: 0, from: L(2) + 8, c: AMB }]} />
          <Label x={1060} y={500} start={L(2) + 10} size={46} weight={800} color={C.muted} w={700}>a red pinned on top, 5 spots open</Label>
        </Win>
        <Win from={L(3) - 4}>
          <Mini x={880} y={510} s="RRBGBG" start={L(3) + 4} R={80} rings={[{ i: 0, from: L(3) + 14, c: AMB }]} />
          <Label x={1075} y={470} center start={L(3) + 14} size={88} weight={900} color={OK}>=</Label>
          <Mini x={1270} y={510} s="RBGBGR" start={L(3) + 10} R={80} rings={[{ i: 0, from: L(3) + 14, c: AMB }]} />
          <Label x={1075} y={640} center start={wf(scene, 3, 'counted twice')} size={50} weight={900} color={RED}>same circle, counted twice</Label>
          <BigRow x={690} y={730} start={wf(scene, 3, '14 circles')} size={64}>14 × 2 + 2 × 1 = 30</BigRow>
        </Win>
      </TCard>
      {/* A */}
      <TCard from={tA} title="A · 11 ✗">
        {MIRR.map((pr, i) => (
          <Fragment key={i}>
            <Mini x={780 + i * 215} y={370} s={pr[0]} start={tA + 8 + i * 8} R={56} />
            <Mini x={780 + i * 215} y={590} s={pr[1]} start={tA + 12 + i * 8} R={56} />
            <Svg><Show from={tA + 20 + i * 8}><line x1={780 + i * 215} y1={440} x2={780 + i * 215} y2={520} stroke={VIO} strokeWidth={7} strokeDasharray="12 9" strokeLinecap="round" /></Show></Svg>
          </Fragment>
        ))}
        <Label x={1520} y={170} center start={wf(scene, 4, 'flips')} size={42} weight={800} color={C.muted}>flips are NOT allowed here</Label>
        <BigRow x={690} y={700} start={wf(scene, 4, '5 mirror')} size={80}>16 − 5 = 11</BigRow>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const V8 = 'RRBGRBRG';
const VCard: React.FC<{ y: number; m?: number[] }> = ({ y, m = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 900, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '18px 30px', fontSize: 42, fontWeight: 600, lineHeight: 1.34, ...fadeUp(f, 2, 10) }}>
      <Mark on={m[0]}>Eight beads, four red, two blue and two green,</Mark> go around a circle. <Mark on={m[1]}>Turns count as the same.</Mark> Flipping is not allowed. <Mark on={m[2]}>How many different circles?</Mark>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ring cells={V8} br={46} />
    <VCard y={112} m={[wf(scene, 0, '8 beads'), wf(scene, 1, 'turns'), wf(scene, 1, 'how many')]} />
    <Chip x={960} y={500} start={wf(scene, 0, '4 red')} color={COL.R} size={60}>4 red</Chip>
    <Chip x={1220} y={500} start={wf(scene, 0, '2 blue')} color={COL.B} size={60}>2 blue</Chip>
    <Chip x={1520} y={500} start={wf(scene, 0, '2 green')} color={COL.G} size={60}>2 green</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Ring cells={V8} br={46} />
    <MiniCard>8 beads: <span style={{ color: COL.R }}>4 red</span>, <span style={{ color: COL.B }}>2 blue</span>, <span style={{ color: COL.G }}>2 green</span>. Turns count as the same, no flips. How many different circles?</MiniCard>
    <Countdown scene={scene} seconds={5} x={1400} y={590} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const L1 = L(1), L2 = L(2), L3 = L(3), L4 = L(4), L5 = L(5), L6 = L(6);
  const e = lineEnd(scene, 6);
  const tPair = wf(scene, 3, 'blue'), tG = wf(scene, 3, 'green');
  const cells: Cell[] = 'RRBGRRBG'.split('').map((c, k) => {
    const p = k % 4;
    const t = p === 2 ? tPair + 6 : p === 3 ? tG + 6 : L3 + 40 + p * 8;
    return [[c, t]] as Seg;
  });
  const ch = (path: number[], s: number, e2: number, c: string, both = false) => <Chords n={8} br={46} path={path} start={s} end={e2} c={c} both={both} />;
  return (
    <>
      <Win to={L2 - 4}><Ring br={46} cells="        " /><Nums n={8} start={2} /></Win>
      <EqRow x={960} y={150} parts={[[<span key="a"><Dot l="R" />red:</span>, wf(scene, 0, '4 of 8')], [T`\dfrac{8\cdot7\cdot6\cdot5}{4\cdot3\cdot2\cdot1}=70`, wf(scene, 0, '4 of 8') + 6]]} size={60} end={L2 - 4} />
      <EqRow x={960} y={330} parts={[[<span key="a"><Dot l="B" />blue:</span>, wf(scene, 0, '2 of the 4')], [T`\dfrac{4\cdot3}{2}=6`, wf(scene, 0, '2 of the 4') + 6]]} size={60} end={L2 - 4} />
      <BigRow x={960} y={520} start={L1 + 6} end={L2 - 4} size={92} box>70 × 6 = 420</BigRow>
      {/* line 2: quarter turn */}
      <Win from={L2 - 4} to={L3 - 4}>
        <Ring br={46} cells="        " />
        <Nums n={8} start={L2} />
      </Win>
      {ch([0, 2, 4, 6, 0], L2 + 4, L3 - 4, VIO)}
      {ch([1, 3, 5, 7, 1], L2 + 14, L3 - 4, AMB)}
      <Label x={960} y={150} start={wf(scene, 2, 'at least 4')} end={L3 - 4} size={60} weight={900} color={VIO}>4 must match</Label>
      <Chip x={960} y={280} start={wf(scene, 2, 'we only have')} end={L3 - 4} color={RED} size={54}>only 2 blue ✗</Chip>
      <Label x={960} y={440} start={L2 + 30} end={L3 - 4} size={46} weight={800} color={C.muted} w={900}>1 or 3 steps: all 8 must match</Label>
      {/* line 3: half turn pairs */}
      <Win from={L3 - 4}><Ring br={46} cells={cells} drop={60} turns={[{ from: L4 + 30, steps: 1, dur: 18 }, { from: L4 + 62, steps: 1, dur: 18 }, { from: L4 + 94, steps: 1, dur: 18 }, { from: L4 + 126, steps: 1, dur: 18 }]} /></Win>
      {[[0, 4], [1, 5], [2, 6], [3, 7]].map((p, i) => <Fragment key={i}>{ch(p, L3 + 4 + i * 8, L4 - 2, VIO, true)}</Fragment>)}
      <Chip x={960} y={150} start={tPair} end={L5 - 4} color={COL.B} size={54}>1 pair blue: 4 choices</Chip>
      <Chip x={960} y={270} start={tG} end={L5 - 4} color={COL.G} size={54}>1 pair green: 3 choices</Chip>
      <BigRow x={960} y={400} start={wf(scene, 3, '4 times 3')} end={L5 - 4} size={90} box>4 × 3 = 12</BigRow>
      <Label x={960} y={560} start={L4 + 4} end={L5 - 4} size={52} weight={900} color={VIO}>back after 4 steps</Label>
      <Label x={960} y={650} start={wf(scene, 4, '12 over 4')} end={L5 - 4} size={84} weight={900}>12 ÷ 4 = <span style={{ color: OK }}>3</span></Label>
      {/* lines 5-6 */}
      <BigRow x={960} y={190} start={L5 + 6} size={84}>420 − 12 = 408</BigRow>
      <BigRow x={960} y={330} start={wf(scene, 5, 'groups of 8')} size={84}>408 ÷ 8 = <span style={{ color: OK }}>51</span></BigRow>
      <BigRow x={960} y={500} start={L6 + 6} size={100} box>51 + 3 = 54</BigRow>
      <Chime start={e} />
      <Svg z={4}><CheckG x={1560} y={560} r={36} start={e} /></Svg>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Win to={L1 - 4}><Ring cells="RBGRBG" turns={[{ from: wf(scene, 0, 'turn', 20), steps: 3, dur: 40 }]} dot /></Win>
      <Label x={960} y={190} start={4} end={L1 - 4} size={64} weight={900} color={VIO}>same after a turn?</Label>
      <Card x={90} y={150} w={1740} h={190} start={L1 + 2} color={OK} />
      <Label x={140} y={185} start={L1 + 6} size={60} weight={900} color={OK}>full groups of 6 &nbsp;·&nbsp; <Tex tex={T`84\div6=14`} size={64} color={INK} /></Label>
      <Card x={90} y={390} w={1740} h={190} start={wf(scene, 1, 'smaller') + 4} color={VIO} />
      <Label x={140} y={425} start={wf(scene, 1, 'smaller') + 8} size={60} weight={900} color={VIO}>smaller groups of 3 &nbsp;·&nbsp; <Tex tex={T`6\div3=2`} size={64} color={INK} /></Label>
      <BigRow x={760} y={640} start={wf(scene, 1, 'on their own')} size={110}>14 + 2 = <span style={{ color: OK }}>16</span></BigRow>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': SolSplit,
  'sol1-zero': SolZero,
  'sol1-one': SolOne,
  'sol1-two': SolTwo,
  'sol1-total': SolTotal,
  'sol2-count': SolCount,
  'sol2-turns': SolTurns,
  'sol2-group': SolGroup,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: a ring and its two-step turn with a thick arrow. No numbers, no choices, not the half turn.
export const Thumb: React.FC = () => {
  const ring = (cx: number, cy: number, s: string) => (
    <g>
      <circle cx={cx} cy={cy} r={150} fill="none" stroke="#cfd4e2" strokeWidth={10} />
      {s.split('').map((l, k) => {
        const [x, y] = spotRel(k, 150);
        return <Bead key={k} x={cx + x} y={cy + y} r={46} l={l} />;
      })}
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same Ring', <span key="n" style={{ color: RED }}>Twice?</span>]}>
      <svg width={700} height={690} viewBox="0 0 700 690">
        {ring(210, 215, 'RRBGBG')}
        {ring(490, 480, 'BGRRBG')}
        <path d="M440 90 Q610 70 616 218" fill="none" stroke={AMB} strokeWidth={28} strokeLinecap="round" />
        <polygon points="568,206 664,206 616,274" fill={AMB} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
