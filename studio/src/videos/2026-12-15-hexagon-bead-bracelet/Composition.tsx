import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-hexagon-bead-bracelet';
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
const COL: Record<string, string> = { R: '#e5484d', B: '#3a7bf2', G: '#19a974', '?': '#d5d9e6', '1': '#7b61ff', '2': '#7b61ff', '3': '#7b61ff' };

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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px) rotate(${rot}deg)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are 52 px text. */
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; beat?: number }> = ({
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; glow?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: glow ? `0 0 28px ${color}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A red cross (drawn inside an <svg>). */
const XG: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; bg?: boolean }> = ({ x, y, r = 30, start, end = INF, bg = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} stroke={RED} strokeWidth={Math.max(6, r * 0.32)} strokeLinecap="round">
      {bg && <circle r={r * 1.1} fill="#fff" stroke={RED} strokeWidth={4} />}
      <line x1={-r * 0.6} y1={-r * 0.6} x2={r * 0.6} y2={r * 0.6} />
      <line x1={r * 0.6} y1={-r * 0.6} x2={-r * 0.6} y2={r * 0.6} />
    </g>
  );
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number }> = ({ x, y, r = 40, start, end = INF }) => (
  <Svg><XG x={x} y={y} r={r} start={start} end={end} /></Svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the hexagon (or pentagon) of beads ----------
type Seg = [string, number][];
type Cell = string | Seg;
type Move = { k: 'turn'; deg: number; from: number; dur?: number } | { k: 'flip'; axis: number; from: number; dur?: number; max?: number };
const rad = (d: number) => (d * Math.PI) / 180;
const cornerRel = (n: number, R: number, k: number): [number, number] => {
  const a = rad(-90 + (360 * k) / n);
  return [R * Math.cos(a), R * Math.sin(a)];
};
/** Absolute position of corner k of the figure at (cx,cy). */
const Pt = (k: number, n = 6, cx = 560, cy = 470, R = 260, k2 = 1): [number, number] => {
  const [x, y] = cornerRel(n, R * k2, k);
  return [cx + x, cy + y];
};
/** Rigid motions: turns rotate about the centre; flips fold about the axis (angle in degrees, screen). Beads stay upright. */
const movePt = (p: [number, number], moves: Move[], f: number): [number, number] => {
  let [x, y] = p;
  for (const m of moves) {
    const pr = ease(f, m.from, m.dur ?? 32) * (m.k === 'flip' ? m.max ?? 1 : 1);
    if (m.k === 'turn') {
      const a = rad(m.deg * pr);
      [x, y] = [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    } else {
      const a = rad(m.axis);
      const ux = Math.cos(a), uy = Math.sin(a);
      const d = x * ux + y * uy;
      const vx = x - d * ux, vy = y - d * uy;
      const c = Math.cos(Math.PI * pr);
      x = d * ux + vx * c;
      y = d * uy + vy * c;
    }
  }
  return [x, y];
};
const cellAt = (c: Cell, f: number, t0: number): [string, number] => {
  if (typeof c === 'string') return f >= t0 ? [c, t0] : [' ', -INF];
  let cur: [string, number] = [' ', -INF];
  for (const [l, t] of c) if (f >= t) cur = [l, t];
  return cur;
};
type Ring = { i: number; from: number; to?: number; c?: string; dash?: boolean };
type Bad = [number, number, number, number?];
type HexProps = {
  cx?: number; cy?: number; R?: number; br?: number; fs?: number; n?: number; sw?: number;
  cells: string | Cell[]; hidePoly?: number; moves?: Move[]; start?: number; stagger?: number; bad?: Bad[]; rings?: Ring[]; wire?: boolean; fill?: string;
};
const Hex: React.FC<HexProps> = ({ cx = 560, cy = 470, R = 260, br = 44, fs = 40, n = 6, sw = 6, cells, hidePoly = INF, moves = [], start = 0, stagger = 0, bad = [], rings = [], wire = false, fill = 'rgba(255,255,255,0.75)' }) => {
  const f = useCurrentFrame();
  const cs: Cell[] = typeof cells === 'string' ? cells.split('') : cells;
  const base = Array.from({ length: n }, (_, k) => cornerRel(n, R, k));
  const poly = base.map(([x, y]) => `${cx + x},${cy + y}`).join(' ');
  return (
    <Svg z={2}>
      <polygon points={poly} fill={wire ? 'none' : fill} stroke={wire ? '#9aa1b5' : '#333'} strokeWidth={wire ? 5 : sw} strokeLinejoin="round" opacity={1 - ease(f, hidePoly, 10)} />
      {bad.map(([i, j, from, to = INF], b) => {
        if (f < from || f >= to) return null;
        const [x1, y1] = base[i], [x2, y2] = base[j];
        const o = 0.65 + 0.35 * Math.sin((f - from) / 3);
        return (
          <g key={b}>
            <line x1={cx + x1} y1={cy + y1} x2={cx + x2} y2={cy + y2} stroke={RED} strokeWidth={sw + 8} strokeLinecap="round" opacity={o * ease(f, from, 6)} />
            <XG x={cx + (x1 + x2) / 2 * 1.0} y={cy + (y1 + y2) / 2} r={Math.max(14, R * 0.1)} start={from} end={to} />
          </g>
        );
      })}
      {rings.map((r, b) => {
        const to = r.to ?? INF;
        if (f < r.from || f >= to) return null;
        const [x, y] = movePt(base[r.i], moves, f);
        return <circle key={`r${b}`} cx={cx + x} cy={cy + y} r={br + 13} fill="none" stroke={r.c ?? AMB} strokeWidth={Math.max(5, br * 0.16)} strokeDasharray={r.dash ? '10 8' : undefined} opacity={vis(f, r.from, to)} />;
      })}
      {cs.map((c, k) => {
        const [l, t] = cellAt(c, f, start + k * stagger);
        const [x, y] = movePt(base[k], moves, f);
        const px = cx + x, py = cy + y;
        if (l === ' ') return <circle key={k} cx={px} cy={py} r={Math.max(6, br * 0.26)} fill="#c3c9d8" />;
        const s = Math.min(1.12, pop(f, t < -1e8 ? 0 : t));
        return (
          <g key={k} transform={`translate(${px} ${py}) scale(${s})`}>
            <circle r={br} fill={COL[l] ?? '#999'} stroke="#fff" strokeWidth={Math.max(3, br * 0.09)} />
            <text fontSize={fs} fontWeight={900} fill={l === '?' ? '#8a91a0' : '#fff'} textAnchor="middle" dominantBaseline="central">{l}</text>
          </g>
        );
      })}
    </Svg>
  );
};
/** A small painting for galleries and cards. */
const Mini: React.FC<{ x: number; y: number; s: string; start: number; end?: number; R?: number; n?: number; bad?: Bad[] }> = ({ x, y, s, start, end = INF, R = 80, n = 6, bad }) => (
  <Win from={start} to={end}>
    <Hex cx={x} cy={y} R={R} br={R * 0.25} fs={R * 0.32} sw={4} n={n} cells={s} start={start} bad={bad} />
  </Win>
);

const DLine: React.FC<{ a: [number, number]; b: [number, number]; from: number; to?: number; c?: string; w?: number; dash?: boolean; z?: number }> = ({ a, b, from, to = INF, c = VIO, w = 6, dash = true, z = 1 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, 12);
  return (
    <Svg z={z}>
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={c} strokeWidth={w} strokeDasharray={dash ? '14 10' : undefined} strokeLinecap="round" opacity={1 - ease(f, to - 8, 8)} />
    </Svg>
  );
};
/** Dashed mirror line through (cx,cy) at angle `ang` degrees. */
const Axis: React.FC<{ cx?: number; cy?: number; ang: number; len?: number; from: number; to?: number; c?: string }> = ({ cx = 560, cy = 470, ang, len = 330, from, to = INF, c = VIO }) => {
  const a = rad(ang);
  return <DLine a={[cx - len * Math.cos(a), cy - len * Math.sin(a)]} b={[cx + len * Math.cos(a), cy + len * Math.sin(a)]} from={from} to={to} c={c} />;
};

const TurnIcon: React.FC<{ x: number; y: number; r?: number; c?: string; deg?: number }> = ({ x, y, r = 34, c = VIO, deg = 270 }) => {
  const a0 = rad(-90), a1 = rad(-90 + deg);
  const p0 = [x + r * Math.cos(a0), y + r * Math.sin(a0)], p1 = [x + r * Math.cos(a1), y + r * Math.sin(a1)];
  const hx = Math.cos(a1 + Math.PI / 2), hy = Math.sin(a1 + Math.PI / 2);
  const hd = r * 0.5;
  const tip = [p1[0] + hx * hd * 0.6, p1[1] + hy * hd * 0.6];
  const nx = Math.cos(a1), ny = Math.sin(a1);
  return (
    <>
      <path d={`M${p0[0]} ${p0[1]} A${r} ${r} 0 ${deg > 180 ? 1 : 0} 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={c} strokeWidth={r * 0.2} strokeLinecap="round" />
      <polygon points={`${tip[0]},${tip[1]} ${p1[0] + nx * hd * 0.5},${p1[1] + ny * hd * 0.5} ${p1[0] - nx * hd * 0.5},${p1[1] - ny * hd * 0.5}`} fill={c} />
    </>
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

// ---------- strings helpers ----------
const turnStr = (s: string, k: number) => {
  const n = s.length;
  const o = Array(n).fill('');
  for (let i = 0; i < n; i++) o[(i + k) % n] = s[i];
  return o.join('');
};
const flipV = (s: string) => {
  const n = s.length;
  const o = Array(n).fill('');
  for (let i = 0; i < n; i++) o[(n - i) % n] = s[i];
  return o.join('');
};

// ---------- the 12 moves ----------
const MOVE_LABEL = ['0°', '60°', '120°', '180°', '240°', '300°', 'corner', 'corner', 'corner', 'side', 'side', 'side'];
const AXES = [-90, -30, 30, -60, 0, 60];
type Count = { idx: number[]; v: string; from: number; c?: string; stag?: number };
type Lit = { idx: number[]; from: number; to?: number };
const MoveGrid: React.FC<{ x0: number; y0: number; dx: number; dy: number; R: number; start: number; counts?: Count[]; lit?: Lit[]; labels?: boolean; rowLabels?: boolean; fs?: number }> = ({
  x0, y0, dx, dy, R, start, counts = [], lit = [], labels = true, rowLabels = true, fs = 52,
}) => {
  const f = useCurrentFrame();
  const cnt: Record<number, [string, number, string]> = {};
  counts.forEach((c) => c.idx.forEach((i, j) => (cnt[i] = [c.v, c.from + j * (c.stag ?? 0), c.c ?? (c.v === '0' ? RED : INK)])));
  return (
    <>
      {rowLabels && <Label x={x0 - R} y={y0 - R - 66} start={start} size={42} color={C.muted}>6 turns (0° = do nothing)</Label>}
      {rowLabels && <Label x={x0 - R} y={y0 + dy - R - 66} start={start + 6} size={42} color={C.muted}>6 flips (fold along a line)</Label>}
      <Svg>
        {Array.from({ length: 12 }, (_, i) => {
          const col = i % 6, row = Math.floor(i / 6);
          const x = x0 + col * dx, y = y0 + row * dy;
          const o = ease(f, start + i * 3, 10);
          const l = lit.find((q) => q.idx.includes(i) && f >= q.from && f < (q.to ?? INF));
          const c = cnt[i];
          const shown = c && f >= c[1] ? ease(f, c[1], 8) : 0;
          const base = Array.from({ length: 6 }, (_, k) => cornerRel(6, R, k));
          const pts = base.map(([px, py]) => `${x + px},${y + py}`).join(' ');
          const turnDeg = [0, 60, 120, 180, 240, 300][i];
          const ax = i >= 6 ? AXES[i - 6] : 0;
          return (
            <g key={i} opacity={o}>
              {l && <rect x={x - R - 10} y={y - R - 8} width={2 * R + 20} height={2 * R + 16} rx={22} fill={`${OK}33`} stroke={OK} strokeWidth={6} opacity={ease(f, l.from, 8) * (l.to ? 1 - ease(f, l.to - 8, 8) : 1)} />}
              <polygon points={pts} fill="#fff" stroke="#333" strokeWidth={4} strokeLinejoin="round" />
              <g opacity={1 - shown}>
                {i < 6 ? (i === 0 ? <circle cx={x} cy={y} r={R * 0.14} fill={VIO} /> : <TurnIcon x={x} y={y} r={R * 0.42} deg={turnDeg} />) : (
                  <line x1={x - R * 1.0 * Math.cos(rad(ax))} y1={y - R * 1.0 * Math.sin(rad(ax))} x2={x + R * 1.0 * Math.cos(rad(ax))} y2={y + R * 1.0 * Math.sin(rad(ax))} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
                )}
              </g>
              {c && (
                <text x={x} y={y + 2} fontSize={fs} fontWeight={900} fill={c[2]} textAnchor="middle" dominantBaseline="central" opacity={shown} transform={`translate(0 0)`}>{c[0]}</text>
              )}
            </g>
          );
        })}
      </Svg>
      {labels && MOVE_LABEL.map((t, i) => {
        const col = i % 6, row = Math.floor(i / 6);
        return <Label key={i} x={x0 + col * dx} y={y0 + row * dy + R + 8} center start={start + i * 3} size={38} weight={700} color={C.muted}>{t}</Label>;
      })}
    </>
  );
};

// ---------- question card ----------
const QTextCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[] }> = ({ x, y, w, sz = 40, m = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '22px 30px', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 2, 10) }}>
      Each corner of a regular hexagon is painted <Mark on={m[0]}>red, blue or green</Mark>. Corners next to each other must get <Mark on={m[1]}>different colors</Mark>. Two paintings count as the same if one can be <Mark on={m[2]}>turned or flipped over</Mark> to match the other. How many different paintings are there?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[] }> = ({ x, y, size = 52, pulses }) => {
  const f = useCurrentFrame();
  const items = ['11', '13', '14', '18', '66'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {items.map((c, i) => {
        const s = pulses ? pulses[i] : 4;
        return (
          <div key={i} style={{ ...fadeUp(f, s, 10), background: '#fff', borderRadius: 20, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const HX = 560, HY = 470, HR = 260;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const moves: Move[] = [{ k: 'turn', deg: 60, from: L2 + 8, dur: 32 }, { k: 'flip', axis: -90, from: L2 + 70, dur: 44 }];
  return (
    <>
      <Hex cells="RBRBRG" wire stagger={6} moves={moves} />
      <Svg>
        <g opacity={vis(f0(scene), L2 + 8)}><TurnIcon x={1100} y={330} r={46} c={TEAL} /></g>
        <g opacity={vis(f0(scene), L2 + 70)}><FlipIcon x={1100} y={500} s={44} c={VIO} /></g>
      </Svg>
      <Chip x={1190} y={290} start={L2 + 8} color={TEAL} size={64}>turn</Chip>
      <Chip x={1190} y={460} start={L2 + 70} color={VIO} size={64}>flip</Chip>
      <Axis ang={-90} from={L2 + 60} to={L2 + 124} len={300} />
    </>
  );
};
// helper: current frame inside plain function components used above (Intro icons need the live frame)
const f0 = (_s: Scene) => useCurrentFrame();

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const paint = 'RBRGBG';
  const t0 = wf(scene, 0, 'painted');
  const cells: Cell[] = paint.split('').map((c, k) => [[' ', 0], [c, t0 + k * 8]] as Seg);
  const m = [wf(scene, 0, 'red, blue'), wf(scene, 1, 'different'), wf(scene, 2, 'turned')];
  const pul = ['eleven', 'thirteen', 'fourteen', 'eighteen', 'sixty-six'].map((w) => wf(scene, 3, w));
  const moves: Move[] = [{ k: 'turn', deg: 60, from: wf(scene, 2, 'turned', 4), dur: 30 }, { k: 'flip', axis: -90, from: wf(scene, 2, 'flipped', 10), dur: 40 }];
  const e0 = Pt(0), e1 = Pt(1);
  const tE = wf(scene, 1, 'next to');
  return (
    <>
      <Hex cells={cells} moves={moves} rings={[{ i: 0, from: tE, to: L2 - 6, c: AMB }, { i: 1, from: tE, to: L2 - 6, c: AMB }]} />
      <DLine a={e0} b={e1} from={tE} to={L2 - 6} c={AMB} w={14} dash={false} z={1} />
      <Label x={60} y={200} start={tE + 6} end={L2 - 6} size={48} color={AMB}>neighbors differ</Label>
      <QTextCard x={1000} y={118} w={880} sz={40} m={m} />
      <Win from={L3 - 4}><ChoiceRow x={1000} y={600} size={54} pulses={pul} /></Win>
      {['R', 'B', 'G'].map((c, i) => (
        <Chip key={c} x={1000 + i * 290} y={740} start={t0 + i * 10} color={COL[c]} size={48}>{c} · {['red', 'blue', 'green'][i]}</Chip>
      ))}
      <Svg>
        <g opacity={vis(f0(scene), L2 + 8)}><TurnIcon x={110} y={400} r={34} c={TEAL} /></g>
        <g opacity={vis(f0(scene), L2 + 40)}><FlipIcon x={110} y={520} s={32} c={VIO} /></g>
      </Svg>
      <Label x={170} y={370} start={L2 + 8} size={44} color={TEAL} weight={900}>turn</Label>
      <Label x={175} y={490} start={L2 + 40} size={44} color={VIO} weight={900}>flip</Label>
      <Axis ang={-90} from={wf(scene, 2, 'flipped', 4)} to={L3} len={300} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = 'RBRGBG';
  const L1 = at(scene, 1);
  const tT = wf(scene, 1, 'turned'), tF = wf(scene, 1, 'flipped'), tC = wf(scene, 1, 'just once', -10);
  const col = (t: number, a: number, b: number) => a + (b - a) * ease(f, t, 26);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 140, width: 1800, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '14px 36px', fontSize: 54, fontWeight: 800, ...fadeUp(f, 4, 10) }}>
        <Mark on={wf(scene, 0, 'neighbors never')}>neighbors never match</Mark> · <Mark on={wf(scene, 0, 'three colors')}>only 3 colors</Mark>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 270, width: 1800, boxSizing: 'border-box', background: '#fff', border: `6px solid ${TEAL}`, borderRadius: 28, padding: '14px 36px', fontSize: 54, fontWeight: 800, ...fadeUp(f, L1 + 2, 10) }}>
        A painting and its turned or flipped copies count <Mark on={wf(scene, 1, 'just once')}>just once</Mark>
      </div>
      <Mini x={col(tC, 300, 600)} y={640} s={P} start={L1 + 14} R={120} end={tC + 34} />
      <Mini x={600} y={640} s={turnStr(P, 1)} start={tT} R={120} />
      <Mini x={col(tC, 900, 600)} y={640} s={flipV(P)} start={tF} R={120} end={tC + 34} />
      <Label x={600} y={790} center start={tT + 4} end={tC} size={44} color={TEAL}>turned</Label>
      <Label x={900} y={790} center start={tF + 4} end={tC} size={44} color={VIO}>flipped</Label>
      <Chip x={780} y={600} start={tC + 24} color={OK} size={64}>= 1 group</Chip>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QTextCard x={60} y={130} w={1060} sz={42} />
    <ChoiceRow x={60} y={640} size={54} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolPlan: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const bins = ['3 + 3', '3 + 2 + 1', '2 + 2 + 2'];
  const tb = (i: number) => wf(scene, 0, 'sort', 14 + i * 20);
  const f = useCurrentFrame();
  void f;
  const t4 = wf(scene, 1, 'four corners');
  return (
    <>
      <Label x={1000} y={112} start={tb(0) - 4} size={44} color={C.muted}>corners each color gets</Label>
      {bins.map((b, i) => (
        <div key={b} style={{ position: 'absolute', left: 1000, top: 170 + i * 150, width: 860, height: 125, boxSizing: 'border-box', background: '#fff', border: `6px solid ${[TEAL, VIO, AMB][i]}`, borderRadius: 26, display: 'flex', alignItems: 'center', padding: '0 40px', fontSize: 78, fontWeight: 900, color: INK, ...fadeUp(0, 0), opacity: ease(useCurrentFrame(), tb(i), 10) }}>{b}</div>
      ))}
      <Hex cells="      " />
      <Win from={L1}>
        <Hex cells={['R', 'R', 'R', ' ', 'R', ' '].map((c, k) => (c === 'R' ? ([[' ', 0], ['R', t4 + k * 7]] as Seg) : ([[' ', 0]] as Seg)))}
          bad={[[0, 1, t4 + 40], [1, 2, t4 + 40]]} />
      </Win>
      <Label x={1000} y={650} start={wf(scene, 1, 'three is the most')} w={860} size={56} color={RED} weight={900}>4 of one color ✗ · at most 3</Label>
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tW = wf(scene, 1, 'three ways'), tT = wf(scene, 1, 'one-step turn'), tG = wf(scene, 1, 'three groups');
  const pairs = ['RBRBRB', 'RGRGRG', 'BGBGBG'];
  const xs = [1130, 1390, 1650];
  return (
    <>
      <Hex cells="RBRBRB" stagger={5} moves={[{ k: 'turn', deg: 60, from: tT, dur: 34 }]} />
      <Chip x={1000} y={130} start={wf(scene, 0, 'alternate')} color={VIO} size={54}>alternate</Chip>
      {pairs.map((p, i) => <Mini key={p} x={xs[i]} y={340} s={p} start={tW - 10 + i * 12} R={80} />)}
      {['R + B', 'R + G', 'B + G'].map((t, i) => <Label key={t} x={xs[i]} y={430} center start={tW + i * 12} size={50} weight={900}>{t}</Label>)}
      <Chip x={1000} y={730} start={tT + 38} color={TEAL} size={50}>a turn: same group</Chip>
      <Label x={1000} y={560} start={tG} size={72} weight={900} color={OK}>Case 1: 3 groups</Label>
      <Label x={1000} y={650} start={tW + 30} size={44} color={C.muted}>3 pairs of colors</Label>
    </>
  );
};

const Sol321: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L4 = at(scene, 4);
  const tEvery = wf(scene, 1, 'every other'), tPick = wf(scene, 1, 'pick that'), tW = wf(scene, 1, 'three ways');
  const t2 = wf(scene, 2, 'pick the one'), tO = wf(scene, 2, 'other three');
  const tTurn = wf(scene, 3, 'turn', 6);
  const tSix = wf(scene, 4, 'six groups');
  const m1: Move[] = [{ k: 'turn', deg: 60, from: tPick, dur: 30 }, { k: 'turn', deg: 60, from: tPick + 60, dur: 30 }];
  const lst: Seg = [[' ', 0]];
  void lst;
  const g2: Cell[] = 'RBRBRG'.split('').map((c, k) => (k % 2 === 0 ? c : ([[' ', 0], ['?', L2], [c, tO + 4]] as Seg)));
  const m2: Move[] = [{ k: 'turn', deg: 120, from: tTurn, dur: 34 }, { k: 'turn', deg: 120, from: tTurn + 44, dur: 34 }];
  const xs = [1130, 1400, 1670];
  const gal = ['RBRBRG', 'RGRGRB', 'BRBRBG', 'BGBGBR', 'GRGRGB', 'GBGBGR'];
  return (
    <>
      <Win to={L2 + 12}>
        <Hex cells="R?R?R?" moves={m1} rings={[0, 2, 4].map((i) => ({ i, from: tEvery, to: tPick - 4, c: AMB }))} />
      </Win>
      <Win from={L2}>
        <Hex cells={g2} moves={m2} />
      </Win>
      <Label x={1000} y={112} start={6} size={52} weight={900} color={C.muted}>3 + 2 + 1</Label>
      <Label x={1000} y={200} start={tEvery} end={tPick - 4} size={50} color={AMB} weight={900}>every other corner</Label>
      <Label x={1000} y={200} start={tPick + 70} end={L2} w={860} size={46} color={TEAL} weight={800}>the other set: same after a one-step turn</Label>
      <EqRow x={1000} y={270} size={72} parts={[[T`3`, tW], [T`\times 2`, t2 + 20], [T`= 6`, wf(scene, 4, 'three times')]]} lastColor={OK} />
      <Label x={1000} y={360} start={tW} end={L4} size={42} color={C.muted}>3 colors for the triple</Label>
      <Label x={1000} y={420} start={t2 + 20} end={L4} size={42} color={C.muted}>2 choices for the single</Label>
      <Label x={1000} y={496} start={tO + 6} end={L4} size={46} weight={800} color={COL.B}>B B: used twice</Label>
      <Label x={1000} y={560} start={tO + 6} end={L4} size={46} weight={800} color={COL.G}>G: used once</Label>
      {gal.map((s, i) => <Mini key={s} x={xs[i % 3]} y={i < 3 ? 480 : 665} s={s} start={L4 + 8 + i * 8} R={72} />)}
      <Label x={1000} y={775} start={tSix} size={72} weight={900} color={OK}>Case 2: 6 groups</Label>
    </>
  );
};

const Sol222: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  // lines 0-1
  const tN = wf(scene, 1, 'neighbors'), tOpp = wf(scene, 1, 'opposite'), tAp = wf(scene, 1, 'two apart');
  const c1: Cell[] = [
    [[' ', 0], ['R', tN]],
    ' ',
    [[' ', 0], ['R', tAp]],
    [[' ', 0], ['R', tOpp], [' ', tAp]],
    ' ',
    ' ',
  ];
  const mid = Pt(1, 6, HX, HY, HR, 1.42);
  const mid2 = Pt(0), mid3 = Pt(2);
  // lines 2-3
  const dg = [wf(scene, 2, 'red'), wf(scene, 2, 'blue'), wf(scene, 2, 'green')];
  const tFlip = wf(scene, 3, 'flip');
  // line 5
  const tTw = wf(scene, 5, 'two ways'), tMir = wf(scene, 5, 'mirror images'), tOne = wf(scene, 5, 'one group per');
  const combos = [[1, 4], [1, 5], [2, 4], [2, 5]];
  const cm = combos.map(([a, b]) => 'RRRRRR'.split('').map((_, k) => (k === 0 || k === 3 ? 'R' : k === a || k === b ? 'B' : ' ')).join(''));
  const cx4 = [1110, 1320, 1530, 1740];
  const h5: Cell[] = [
    'R',
    [[' ', 0], ['B', tTw]],
    [[' ', 0], ['G', tTw + 10]],
    'R',
    [[' ', 0], ['G', tTw + 10]],
    [[' ', 0], ['B', tTw]],
  ];
  // lines 6-7
  const tA = wf(scene, 7, 'other blue'), tB = wf(scene, 7, 'both leave', -6), tImp = wf(scene, 7, 'impossible');
  const c7: Cell[] = ['R', 'B', 'R', [[' ', 0], ['B', tA], ['G', tB]], [[' ', 0], ['G', tA + 18]], [[' ', 0], ['G', tA + 18], ['B', tB]]];
  const tL = wf(scene, 8, 'one plus three');
  const fin = ['RBGRBG', 'RBGRGB', 'BRGBGR', 'GRBGBR'];
  const fx = [310, 790, 1080, 1370];
  return (
    <>
      <Chip x={1000} y={112} start={4} color={VIO} size={48}>Case 3 · 2 + 2 + 2</Chip>
      {/* lines 0-1 */}
      <Win to={L(2)}>
        <Hex cells={c1} />
        <XMark x={Pt(1)[0]} y={Pt(1)[1]} r={32} start={tN + 8} end={tOpp} />
        <XMark x={Pt(5)[0]} y={Pt(5)[1]} r={32} start={tN + 8} end={tOpp} />
        <DLine a={Pt(0)} b={Pt(3)} from={tOpp + 4} to={tAp} c={COL.R} w={8} />
        <Svg>
          <path d={`M${mid2[0]} ${mid2[1]} Q${mid[0] + 40} ${mid[1] - 40} ${mid3[0]} ${mid3[1]}`} fill="none" stroke={COL.R} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" opacity={vis(f, tAp + 6, L(2))} />
        </Svg>
      </Win>
      <Label x={1000} y={210} start={tN} end={tOpp} w={860} size={52} color={RED} weight={900}>neighbors ✗</Label>
      <Label x={1000} y={210} start={tOpp} end={tAp} size={64} color={COL.R} weight={900}>opposite</Label>
      <Label x={1000} y={210} start={tAp} end={L(2)} size={64} color={COL.R} weight={900}>two apart</Label>
      {/* lines 2-3 */}
      <Win from={L(2) - 4} to={L(4)}>
        <Hex cells="RBGRBG" stagger={4} start={L(2)} moves={[{ k: 'flip', axis: -90, from: tFlip, dur: 44 }]} />
        {[0, 1, 2].map((i) => <DLine key={i} a={Pt(i)} b={Pt(i + 3)} from={dg[i]} to={tFlip - 4} c={[COL.R, COL.B, COL.G][i]} w={10} dash={false} />)}
        <Axis ang={-90} from={tFlip - 24} to={L(4)} len={300} />
      </Win>
      <Label x={1000} y={210} start={wf(scene, 2, 'last one')} end={L(4)} w={860} size={50} weight={800}>each color opposite itself</Label>
      <Chip x={1000} y={440} start={wf(scene, 3, 'one group')} end={L(4)} color={OK} size={64}>= 1 group</Chip>
      <Mini x={1130} y={640} s="RBGRBG" start={wf(scene, 3, 'a flip')} end={L(4)} R={80} />
      <Mini x={1390} y={640} s="RGBRGB" start={wf(scene, 3, 'green, blue')} end={L(4)} R={80} />
      {/* line 4 */}
      <Win from={L(4) - 4} to={L(5)}>
        <Hex cells="R  R  " />
        <DLine a={Pt(0)} b={Pt(3)} from={L(4) + 6} to={L(5)} c={COL.R} w={8} />
        <Svg>
          {[1, 2].map((k) => <circle key={k} cx={Pt(k)[0]} cy={Pt(k)[1]} r={57} fill="none" stroke={AMB} strokeWidth={7} opacity={vis(f, wf(scene, 4, 'each get'), L(5))} />)}
          {[4, 5].map((k) => <circle key={k} cx={Pt(k)[0]} cy={Pt(k)[1]} r={57} fill="none" stroke={VIO} strokeWidth={7} opacity={vis(f, wf(scene, 4, 'each get'), L(5))} />)}
        </Svg>
      </Win>
      <Label x={860} y={430} start={wf(scene, 4, 'each get')} end={L(5)} size={44} color={AMB} weight={900}>right side</Label>
      <Label x={40} y={430} start={wf(scene, 4, 'each get')} end={L(5)} size={44} color={VIO} weight={900}>left side</Label>
      <Label x={1000} y={210} start={wf(scene, 4, 'only red')} end={L(5)} w={860} size={50} weight={800}>one blue on each side, one green on each side</Label>
      {/* line 5 */}
      <Win from={L(5) - 4} to={tOne + 6}>
        <Hex cells={h5} moves={[{ k: 'flip', axis: 0, from: tMir, dur: 44 }]} />
        <Axis ang={0} from={tMir - 22} to={tOne} len={330} />
      </Win>
      <Win from={wf(scene, 5, "can't")} to={tOne + 4}>
        {cm.map((s, i) => <Hex key={i} cx={cx4[i]} cy={300} R={70} br={17} fs={22} sw={4} cells={s} />)}
        <XMark x={cx4[0]} y={300} r={50} start={tTw} />
        <XMark x={cx4[3]} y={300} r={50} start={tTw} />
        {[0, 3].map((i) => <Label key={i} x={cx4[i]} y={390} center start={tTw} size={40} color={RED} weight={900}>opposite</Label>)}
        {[1, 2].map((i) => <Label key={i} x={cx4[i]} y={390} center start={tTw + 8} size={40} color={OK} weight={900}>ok</Label>)}
      </Win>
      <Label x={1000} y={490} start={tMir} end={tOne + 6} w={860} size={50} weight={800}>mirror images: fold one onto the other</Label>
      {[0, 1, 2].map((i) => <Mini key={i} x={[1130, 1400, 1670][i]} y={350} s={['RBGRGB', 'BRGBGR', 'GRBGBR'][i]} start={tOne + 4 + i * 10} end={L(6)} R={80} />)}
      {['R opposite', 'B opposite', 'G opposite'].map((t, i) => <Label key={t} x={[1130, 1400, 1670][i]} y={450} center start={tOne + 8 + i * 10} end={L(6)} size={40} color={[COL.R, COL.B, COL.G][i]} weight={900}>{t}</Label>)}
      <Label x={1000} y={560} start={tOne + 40} end={L(6)} size={72} color={OK} weight={900}>= 3 groups</Label>
      {/* line 6 */}
      <Win from={L(6) - 4} to={L(7)}>
        <Hex cells={[[[' ', 0], ['R', wf(scene, 6, 'two reds')]], [[' ', 0], ['B', wf(scene, 6, 'blue between')]], [[' ', 0], ['R', wf(scene, 6, 'two reds') + 8]], ' ', ' ', ' '] as Cell[]} />
      </Win>
      <Label x={1000} y={210} start={L(6)} end={L(7)} w={860} size={56} weight={900}>no color opposite?</Label>
      {/* line 7 */}
      <Win from={L(7) - 4} to={L(8)}>
        <Hex cells={c7} bad={[[4, 5, tA + 26, tB - 4], [3, 4, tB + 26]]} rings={[{ i: 4, from: L(7) + 6, c: '#9aa1b5', dash: true }]} />
      </Win>
      <Label x={1000} y={210} start={L(7) + 8} end={L(8)} w={860} size={46} color={C.muted} weight={800}>opposite the first blue: not allowed</Label>
      <Label x={1000} y={300} start={tA} end={tB - 4} w={860} size={52} color={RED} weight={900}>greens side by side ✗</Label>
      <Label x={1000} y={300} start={tB} end={L(8)} w={860} size={52} color={RED} weight={900}>greens side by side ✗</Label>
      <Label x={1090} y={440} start={tImp} end={L(8)} size={96} color={RED} weight={900} rot={-8}>Impossible</Label>
      {/* line 8 */}
      {fin.map((s, i) => <Mini key={i} x={fx[i] + 90} y={380} s={s} start={L(8) + 6 + i * 8} R={90} />)}
      <Label x={fx[0] + 90} y={500} center start={L(8) + 20} size={44} color={C.muted}>1 group</Label>
      <Label x={fx[2] + 90} y={500} center start={L(8) + 40} size={44} color={C.muted}>3 groups</Label>
      <EqRow x={900} y={580} center size={84} parts={[[T`1 + 3 =`, tL - 10], [T`4`, tL + 10]]} lastColor={OK} />
      <Label x={900} y={700} center start={tL + 24} size={72} weight={900} color={OK}>Case 3: 4 groups</Label>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const e = lineEnd(scene, 0);
  const rows = [
    ['RBRBRB', 'RGRGRG', 'BGBGBG'],
    ['RBRBRG', 'RGRGRB', 'BRBRBG', 'BGBGBR', 'GRGRGB', 'GBGBGR'],
    ['RBGRBG', 'RBGRGB', 'BRGBGR', 'GRBGBR'],
  ];
  const ys = [225, 435, 645];
  let n = 0;
  const f = useCurrentFrame();
  const bp = Math.min(1.1, pop(f, e));
  return (
    <>
      {rows.map((row, r) => (
        <div key={r}>
          <Label x={50} y={ys[r] - 30} start={6 + r * 20} size={50} weight={900} color={[TEAL, VIO, AMB][r]}>Case {r + 1}</Label>
          {row.map((s, i) => {
            const k = n++;
            return <Mini key={s} x={420 + i * 220} y={ys[r]} s={s} start={12 + k * 7} R={86} />;
          })}
          <Label x={420 + row.length * 220 - 40} y={ys[r] - 38} start={12 + (n - 1) * 7} size={72} weight={900} color={[TEAL, VIO, AMB][r]}>{row.length}</Label>
        </div>
      ))}
      <EqRow x={1220} y={760} size={76} parts={[[T`3 + 6 + 4 =`, e - 40], [T`13`, e - 14]]} lastColor={OK} end={INF} />
      {bp > 0 && (
        <div style={{ position: 'absolute', left: 1500, top: 105, transform: `scale(${bp})`, background: OK, color: '#fff', borderRadius: 40, padding: '10px 44px', fontSize: 120, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', display: 'flex', gap: 24, alignItems: 'center' }}>
          <span style={{ opacity: 0.8 }}>B</span>13
        </div>
      )}
      <Confetti x={1700} y={300} start={e} seed={13} />
      <Chime start={e} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2Count: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t0 = wf(scene, 0, 'odd');
  const t1 = L(1) + 8, t2 = L(2) + 8, t3 = L(3) + 8;
  const odd = (k: number, a: string, b?: [string, number], c?: [string, number]): Cell => {
    const s: Seg = [[' ', 0], [a, t1]];
    if (b) s.push([b[0], b[1]]);
    if (c) s.push([c[0], c[1]]);
    return s;
  };
  const cells: Cell[] = [
    odd(0, 'R'),
    [[' ', 0], ['2', t1 + 14], ['2', t2 + 4], ['1', t3 + 14]],
    odd(2, 'R', ['R', t2], ['B', t3]),
    [[' ', 0], ['2', t1 + 14], ['1', t2 + 14]],
    odd(4, 'R', ['B', t2], ['G', t3]),
    [[' ', 0], ['2', t1 + 14], ['1', t2 + 14]],
  ];
  const labs = [0, 1, 2, 3, 4, 5].map((k) => Pt(k, 6, HX, HY, HR, 1.3));
  return (
    <>
      <Hex cells={cells} rings={[0, 2, 4].map((i) => ({ i, from: t0, to: t1 + 30, c: AMB }))} />
      <DLine a={Pt(0)} b={Pt(2)} from={t0} to={t1 + 30} c={AMB} w={6} />
      <DLine a={Pt(2)} b={Pt(4)} from={t0 + 6} to={t1 + 30} c={AMB} w={6} />
      <DLine a={Pt(4)} b={Pt(0)} from={t0 + 12} to={t1 + 30} c={AMB} w={6} />
      {labs.map(([x, y], k) => <Label key={k} x={x} y={y - 30} center start={8 + k * 4} size={50} color={C.muted} weight={900}>{k + 1}</Label>)}
      <Label x={1000} y={112} start={t0} size={44} color={C.muted}>purple number = choices for that corner</Label>
      <EqRow x={1000} y={170} size={52} parts={[[T`8 = 2 \times 2 \times 2`, wf(scene, 1, 'two choices')]]} />
      <EqRow x={1000} y={235} size={64} parts={[[T`3 \times 8 = 24`, wf(scene, 1, 'three times')]]} lastColor={VIO} />
      <EqRow x={1000} y={345} size={56} parts={[[T`3 \times 2 \times 3 = 18`, wf(scene, 2, 'three times')], [T`\to`, wf(scene, 2, 'two paintings')], [T`18 \times 2 = 36`, wf(scene, 2, 'two paintings') + 6]]} lastColor={VIO} />
      <Label x={1000} y={412} start={wf(scene, 2, 'three times')} w={860} size={34} color={C.muted}>3 colors for the pair · 2 for the odd one · 3 spots for it</Label>
      <EqRow x={1000} y={490} size={64} parts={[[T`3 \times 2 \times 1 = 6`, wf(scene, 3, 'six ways')]]} lastColor={VIO} />
      <EqRow x={1000} y={660} size={80} parts={[[T`24 + 36 + 6 =`, wf(scene, 3, 'total')], [T`66`, wf(scene, 3, 'sixty-six paintings')]]} lastColor={OK} />
    </>
  );
};

const Sol2Score: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const tK6 = wf(scene, 3, 'six moves'), tL = wf(scene, 3, 'two looks');
  const tK2 = wf(scene, 4, 'two moves');
  return (
    <>
      <MoveGrid x0={1075} y0={235} dx={146} dy={235} R={58} start={4}
        lit={[{ idx: [0, 2, 4, 6, 7, 8], from: tK6, to: L(4) }, { idx: [0, 8], from: tK2, to: L(5) }]} />
      {/* line 0 */}
      <Win to={L(1)}>
        <Hex cells="RBRBRG" moves={[{ k: 'turn', deg: 60, from: wf(scene, 0, 'six turns'), dur: 30 }, { k: 'flip', axis: -90, from: wf(scene, 0, 'six flips'), dur: 40 }]} />
      </Win>
      {/* line 1-2 */}
      <Win from={L(1) - 4} to={L(3)}>
        <Hex cells="RBRBRG" />
      </Win>
      <EqRow x={1000} y={640} size={84} parts={[[T`66 \div 12 = `, wf(scene, 1, 'sixty-six')], [T`5.5`, wf(scene, 1, 'five and a half')]]} lastColor={RED} end={L(2)} />
      <Chip x={1000} y={760} start={wf(scene, 1, 'whole')} end={L(2)} color={RED} size={50}>not whole</Chip>
      <div style={{ position: 'absolute', left: 1000, top: 620, width: 860, boxSizing: 'border-box', background: '#fff', border: `6px solid ${TEAL}`, borderRadius: 26, padding: '16px 30px', fontSize: 52, fontWeight: 800, opacity: vis(useCurrentFrame(), L(2) + 4, L(3)) }}>
        <b style={{ color: TEAL }}>score</b> = moves that leave the painting looking the same
      </div>
      {/* line 3 */}
      <Win from={L(3) - 4} to={L(4)}>
        <Hex cells="RBRBRB" moves={[{ k: 'turn', deg: 60, from: tL + 20, dur: 30 }]} />
      </Win>
      <Label x={1000} y={640} start={tL} end={L(4)} size={52} weight={900}>2 looks · each kept by 6 moves</Label>
      <EqRow x={1000} y={730} size={80} parts={[[T`2 \times 6 =`, wf(scene, 3, 'score')], [T`12`, wf(scene, 3, 'twelve')]]} lastColor={VIO} end={L(4)} />
      {/* line 4 */}
      <Win from={L(4) - 4} to={L(5)}>
        <Hex cells="RBRBRG" moves={[{ k: 'flip', axis: 30, from: tK2 + 10, dur: 40 }]} />
        <Axis ang={30} from={tK2} to={L(5)} len={330} />
      </Win>
      <Label x={1000} y={640} start={wf(scene, 4, 'six looks')} end={L(5)} size={52} weight={900}>6 looks · each kept by 2 moves</Label>
      <EqRow x={1000} y={730} size={80} parts={[[T`6 \times 2 =`, wf(scene, 4, 'also')], [T`12`, wf(scene, 4, 'twelve')]]} lastColor={VIO} end={L(5)} />
      {/* line 5 */}
      <Win from={L(5) - 4}>
        <Hex cells="RBRBRG" />
      </Win>
      <Label x={1000} y={640} start={wf(scene, 5, 'every group')} size={60} weight={900} color={OK}>every group scores 12</Label>
      <Label x={1000} y={730} start={wf(scene, 5, 'every group', 30)} size={60} weight={900} color={VIO}>groups = total score ÷ 12</Label>
    </>
  );
};

const Sol2Moves: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const tF = wf(scene, 4, 'path of four');
  const tFold = wf(scene, 4, 'flip', 0);
  const tTw = wf(scene, 4, 'three times');
  const counts: Count[] = [
    { idx: [0], v: '66', from: wf(scene, 0, 'sixty-six'), c: TEAL },
    { idx: [1, 5], v: '0', from: wf(scene, 1, 'zero'), stag: 5 },
    { idx: [2, 4], v: '6', from: wf(scene, 2, 'six paintings'), stag: 6 },
    { idx: [3], v: '6', from: wf(scene, 3, 'six paintings') },
    { idx: [6, 7, 8], v: '24', from: wf(scene, 4, 'twenty-four'), stag: 7, c: VIO },
    { idx: [9, 10, 11], v: '0', from: wf(scene, 5, 'zero'), stag: 5 },
  ];
  const lit: Lit[] = [
    { idx: [0], from: 4, to: L(1) },
    { idx: [1, 5], from: L(1), to: L(2) },
    { idx: [2, 4], from: L(2), to: L(3) },
    { idx: [3], from: L(3), to: L(4) },
    { idx: [6, 7, 8], from: L(4), to: L(5) },
    { idx: [9, 10, 11], from: L(5) },
  ];
  const pos = [210, 340, 600, 730];
  return (
    <>
      <MoveGrid x0={1075} y0={235} dx={146} dy={235} R={58} start={4} counts={counts} lit={lit} />
      <Win to={L(1)}><Hex cells="RBRBRG" /></Win>
      <Win from={L(1) - 4} to={L(2)}>
        <Hex cells="RRRRRR" bad={[0, 1, 2, 3, 4, 5].map((i) => [i, (i + 1) % 6, wf(scene, 1, 'matches') + i * 4] as Bad)} />
      </Win>
      <Win from={L(2) - 4} to={L(3)}>
        <Hex cells="RBRBRB" moves={[{ k: 'turn', deg: 120, from: wf(scene, 2, 'two-step'), dur: 40 }]} />
      </Win>
      <Win from={L(3) - 4} to={L(4)}>
        <Hex cells="RBGRBG" moves={[{ k: 'turn', deg: 180, from: wf(scene, 3, 'half turn'), dur: 44 }]} />
      </Win>
      <Win from={L(4) - 4} to={L(5)}>
        <Hex cells="RBGRGB" hidePoly={tFold} moves={[{ k: 'flip', axis: -90, from: tFold, dur: 40, max: 0.5 }]} />
        <Axis ang={-90} from={L(4)} to={L(5)} len={300} />
        {[3, 2, 2, 2].map((v, i) => <Label key={i} x={640} y={pos[i] - 34} start={tTw + i * 14} end={L(5)} size={64} weight={900} color={VIO}>×{v}</Label>)}
      </Win>
      <Win from={L(5) - 4}>
        <Axis ang={-60} from={L(5) + 4} len={330} />
        <Hex cells="RRBGGB" bad={[[0, 1, L(5) + 40], [3, 4, L(5) + 40]]} />
      </Win>
      <Label x={1000} y={640} start={wf(scene, 1, 'every corner')} end={L(2)} w={860} size={50} weight={800}>every corner = its neighbor ✗</Label>
      <EqRow x={1000} y={650} size={80} parts={[[T`3 \times 2 = 6`, wf(scene, 2, 'six paintings')]]} lastColor={OK} end={L(3)} />
      <Label x={1000} y={650} start={wf(scene, 3, 'three different')} end={L(4)} size={50} weight={800}>3 colors in a row, repeated</Label>
      <EqRow x={1000} y={730} size={80} parts={[[T`3 \times 2 \times 1 = 6`, wf(scene, 3, 'six paintings')]]} lastColor={OK} end={L(4)} />
      <EqRow x={1000} y={650} size={64} parts={[[T`3 \times 2 \times 2 \times 2 = 24`, wf(scene, 4, 'three times')]]} lastColor={VIO} end={L(5)} />
      <Label x={1000} y={650} start={wf(scene, 5, 'swaps')} w={860} size={50} weight={800}>two neighbors swap, so they'd match ✗</Label>
    </>
  );
};

const Sol2Total: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const counts: Count[] = [
    { idx: [0], v: '66', from: 4, c: TEAL },
    { idx: [1, 5], v: '0', from: 4 },
    { idx: [2, 3, 4], v: '6', from: 4 },
    { idx: [6, 7, 8], v: '24', from: 4, c: VIO },
    { idx: [9, 10, 11], v: '0', from: 4 },
  ];
  const t = (i: number) => 8 + i * 10;
  const e = lineEnd(scene, 1);
  const parts: [string, number][] = [[T`66`, t(0)], [T`+ 0`, t(1)], [T`+ 6`, t(2)], [T`+ 6`, t(3)], [T`+ 6`, t(4)], [T`+ 0`, t(5)], [T`+ 3 \times 24`, t(6)], [T`+ 3 \times 0`, t(7)]];
  return (
    <>
      <MoveGrid x0={330} y0={190} dx={250} dy={190} R={62} start={0} counts={counts} labels={false} rowLabels={false} />
      <EqRow x={420} y={480} size={62} parts={parts} />
      <EqRow x={420} y={580} size={74} parts={[[T`=`, wf(scene, 0, 'one hundred')], [T`156`, wf(scene, 0, 'one hundred') + 6]]} lastColor={VIO} end={L(1)} />
      <EqRow x={420} y={580} size={80} parts={[[T`156 \div 12 =`, L(1) + 4], [T`13`, e - 30]]} lastColor={OK} beat={e - 30} />
      <Chip x={1330} y={595} start={e - 6} color={OK} size={56}>Same answer!</Chip>
      <Chime start={e} />
      <Chip x={60} y={730} start={L(2) + 4} color={TEAL} size={46} soft>Sort cases: small shapes</Chip>
      <Chip x={960} y={730} start={L(2) + 50} color={VIO} size={46} soft>Score moves: when listing gets messy</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
        <div style={{ position: 'absolute', left: 30, top: 16, fontSize: 60, fontWeight: 900, color: RED }}>{head}</div>
        {children}
      </div>
      <XMark x={x + 820} y={y + 55} r={34} start={start + 12} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const X = [50, 990], Y = [128, 480];
  const txt = (s: React.ReactNode, y: number, size = 40, c: string = INK, w = 800) => <div style={{ position: 'absolute', left: 30, top: y, width: w, fontSize: size, fontWeight: 700, color: c, lineHeight: 1.25 }}>{s}</div>;
  const eq = (tex: string, size: number, t: number) => <div style={{ position: 'absolute', left: 30, top: 86, opacity: ease(f, t, 8) }}><Tex tex={tex} size={size} color={INK} /></div>;
  return (
    <>
      <TrapCard x={X[0]} y={Y[0]} start={L(0)} head="A · 11">
        {eq(T`66 \div 6 = 11`, 58, wf(scene, 0, 'sixty'))}
        {txt('as if every painting had 6 different copies', 160, 38, INK, 560)}
        {txt('but this one has only 2 looks', 268, 36, RED, 560)}
      </TrapCard>
      <Mini x={X[0] + 715} y={Y[0] + 200} s="RBRBRB" start={wf(scene, 0, 'as if')} R={66} />
      <TrapCard x={X[1]} y={Y[0]} start={L(1)} head="C · 14">
        {eq(T`(66 + 6 + 6 + 6) \div 6 = 14`, 46, wf(scene, 1, 'sixty'))}
        {txt('turns only: a flip would merge these two', 175, 40, INK, 520)}
      </TrapCard>
      <Mini x={X[1] + 640} y={Y[0] + 235} s="RBGRBG" start={wf(scene, 1, 'turns only')} R={54} />
      <Mini x={X[1] + 800} y={Y[0] + 235} s="RGBRGB" start={wf(scene, 1, 'mirror')} R={54} />
      <Svg><g opacity={vis(f, wf(scene, 1, 'mirror'))}><FlipIcon x={X[1] + 720} y={Y[0] + 235} s={20} c={VIO} /></g></Svg>
      <TrapCard x={X[0]} y={Y[1]} start={L(2)} head="D · 18">
        {eq(T`3 \times 2 + 10 \times 6 = 66`, 54, wf(scene, 2, 'three'))}
        {txt('too many: 3 groups of 2 looks and 10 groups of 6 looks make all 66', 175, 38)}
      </TrapCard>
      <TrapCard x={X[1]} y={Y[1]} start={L(3)} head="E · 66">
        <div style={{ position: 'absolute', left: 30, top: 90, fontSize: 64, fontWeight: 900 }}>66 paintings</div>
        {txt('counts every painting, not every group', 185, 44)}
        {txt('it forgets turns and flips', 250, 38, RED)}
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const PQ: React.FC<{ x: number; y: number; w: number; sz?: number }> = ({ x, y, w, sz = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '24px 30px', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 4, 10) }}>
      Pentagon · 3 colors · neighbors differ · turns and flips count as the same · how many different paintings?
    </div>
  );
};
const PR = 250;
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Hex n={5} R={PR} cells="RBRBG" stagger={6} moves={[{ k: 'turn', deg: 72, from: wf(scene, 1, 'turns', 6), dur: 30 }, { k: 'flip', axis: -90, from: wf(scene, 1, 'flips', 10), dur: 40 }]} />
      <PQ x={1000} y={200} w={870} />
      <Chip x={1000} y={620} start={wf(scene, 0, 'five corners')} color={VIO} size={52} soft>5 corners</Chip>
      <Chip x={1330} y={620} start={wf(scene, 0, 'three colors')} color={TEAL} size={52} soft>3 colors</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Hex n={5} R={PR} cells="RBRBG" />
    <PQ x={1000} y={130} w={870} />
    <Countdown scene={scene} seconds={5} x={1440} y={680} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tThree = wf(scene, 0, 'three corners'), tAlt = wf(scene, 0, 'alternate'), tTwo = wf(scene, 0, 'two, two');
  const tFlip = wf(scene, 1, 'flip swaps');
  const e = lineEnd(scene, 2);
  const s1 = wf(scene, 2, 'only'), s2 = wf(scene, 2, 'three choices'), s3 = wf(scene, 2, 'three different');
  const p0 = L(2) - 5;
  const top: Cell[] = [
    [['G', p0], ['R', s1], ['B', s2], ['G', s3]],
    [['R', p0], ['B', s1], ['R', s2], ['R', s3]],
    [['B', p0], ['G', s1], ['G', s2], ['B', s3]],
    [['R', p0], ['B', s1], ['R', s2], ['R', s3]],
    [['B', p0], ['G', s1], ['G', s2], ['B', s3]],
  ];
  return (
    <>
      <Win to={tAlt - 4}>
        <Hex n={5} R={PR} cells={[[[' ', 0], ['R', tThree]], [[' ', 0], ['R', tThree + 8]], ' ', [[' ', 0], ['R', tThree + 16]], ' '] as Cell[]} bad={[[0, 1, tThree + 30]]} />
      </Win>
      <Win from={tAlt - 4} to={tTwo - 4}>
        <Hex n={5} R={PR} cells="RBRBR" stagger={5} start={tAlt} bad={[[4, 0, tAlt + 30]]} />
      </Win>
      <Win from={tTwo - 4} to={L(2)}>
        <Hex n={5} R={PR} cells="GRBRB" moves={[{ k: 'flip', axis: -90, from: tFlip, dur: 40 }]} />
        <Axis ang={-90} from={tFlip - 20} to={L(2)} len={290} />
      </Win>
      <Win from={L(2) - 4}>
        <Hex n={5} R={PR} cells={top} />
      </Win>
      <Label x={1000} y={130} start={tThree} end={tAlt - 4} size={54} color={RED} weight={900} w={860}>3 reds: two touch ✗</Label>
      <Label x={1000} y={130} start={tAlt} end={tTwo - 4} size={54} color={RED} weight={900} w={860}>2 colors alternating: last edge ✗</Label>
      <Chip x={1000} y={130} start={tTwo} end={L(2)} color={VIO} size={72}>2 + 2 + 1</Chip>
      <Label x={1000} y={300} start={L(1) + 6} end={L(2)} w={860} size={50} weight={800}>the other four: R B R B or B R B R</Label>
      <Chip x={1000} y={440} start={tFlip + 30} end={L(2)} color={OK} size={56}>flip swaps them: same</Chip>
      {([['RBGBG', 0], ['BRGRG', 1], ['GRBRB', 2]] as [string, number][]).map(([s, i]) => (
        <Mini key={s} x={[1130, 1400, 1670][i]} y={330} s={s} n={5} R={80} start={[s1, s2, s3][i]} />
      ))}
      <Label x={1000} y={450} start={s1} size={44} color={C.muted}>top = the once-used color</Label>
      {f >= e && (
        <div style={{ position: 'absolute', left: 1400, top: 640, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, e))})`, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>3</div>
      )}
      <Confetti x={1400} y={640} start={e} seed={3} />
      <Chime start={e} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={60} y={150} w={1800} h={310} start={6} color={TEAL} />
      <Label x={110} y={176} start={wf(scene, 0, 'total')} end={L3 + 60} size={58} w={1700} weight={900} color={TEAL}>groups = (total kept by each move, do-nothing included) ÷ number of moves</Label>
      <Label x={110} y={330} start={wf(scene, 0, 'do-nothing')} end={L3 + 60} size={46} w={1700} weight={700} color={C.muted}>12 moves for the hexagon: 6 turns + 6 flips</Label>
      <Card x={60} y={500} w={1800} h={200} start={L2 + 2} color={VIO} />
      <Label x={110} y={545} start={wf(scene, 1, 'or sort')} end={L3 + 60} size={56} w={1700} weight={900} color={VIO}>or: sort by color counts, then list the groups</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-plan': SolPlan,
  'sol1-two': SolTwo,
  'sol1-321': Sol321,
  'sol1-222': Sol222,
  'sol1-total': Sol1Total,
  'sol2-count': Sol2Count,
  'sol2-score': Sol2Score,
  'sol2-moves': Sol2Moves,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: a hexagon and its mirror image, a "flip" arrow between. No answer, no choices.
const TH: React.FC<{ cx: number; cy: number; s: string }> = ({ cx, cy, s }) => {
  const R = 132;
  const pts = Array.from({ length: 6 }, (_, k) => cornerRel(6, R, k));
  return (
    <>
      <polygon points={pts.map(([x, y]) => `${cx + x},${cy + y}`).join(' ')} fill="#fff" stroke="#333" strokeWidth={9} strokeLinejoin="round" />
      <line x1={cx} y1={cy - R - 36} x2={cx} y2={cy + R + 36} stroke={VIO} strokeWidth={7} strokeDasharray="14 11" strokeLinecap="round" />
      {pts.map(([x, y], k) => (
        <g key={k}>
          <circle cx={cx + x} cy={cy + y} r={40} fill={COL[s[k]]} stroke="#fff" strokeWidth={5} />
          <text x={cx + x} y={cy + y} fontSize={46} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{s[k]}</text>
        </g>
      ))}
    </>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Flipped =', <span key="n" style={{ color: RED }}>Same?</span>]}>
    <svg width={700} height={640} viewBox="0 0 700 640">
      <TH cx={175} cy={360} s="RBGRBG" />
      <TH cx={525} cy={360} s="RGBRGB" />
      <path d="M200 110 Q350 10 500 110" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
      <polygon points="520,128 466,122 496,76" fill={VIO} />
      <polygon points="180,128 234,122 204,76" fill={VIO} />
      <text x={350} y={150} fontSize={62} fontWeight={900} fill={VIO} textAnchor="middle">flip</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
