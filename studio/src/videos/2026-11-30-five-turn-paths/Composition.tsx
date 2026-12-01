import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-five-turn-paths';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // #0cc281
const OK = C.green; // #21c45d
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const AMB = C.amber;
const DCOL = [GRN, BLU, AMB, VIO, '#e0559a']; // band colours by distance d = 1..5

type Pt = [number, number];
type G = { c: number; ox: number; oy: number; n: number };
const px = (g: G, p: Pt): Pt => [g.ox + g.c * p[0], g.oy - g.c * p[1]];

const G7: G = { c: 90, ox: 260, oy: 785, n: 7 };
const G7L: G = { c: 95, ox: 330, oy: 795, n: 7 };
const GQ: G = { c: 64, ox: 150, oy: 760, n: 7 };
const G6: G = { c: 90, ox: 330, oy: 770, n: 6 };

const P5: Pt[] = [[0, 0], [3, 0], [3, 2], [5, 2], [5, 4], [7, 4], [7, 7]];
const P9: Pt[] = [[0, 0], [2, 0], [2, 1], [3, 1], [3, 3], [4, 3], [4, 4], [6, 4], [6, 5], [7, 5], [7, 7]];
const FLIP: Pt[] = [[0, 0], [2, 0], [2, 3], [4, 3], [4, 5], [7, 5], [7, 7]];
const ONL: Pt[] = [[0, 0], [2, 0], [2, 2], [5, 2], [5, 5], [7, 5], [7, 7]];
const MIX: Pt[] = [[0, 0], [1, 0], [1, 3], [5, 3], [5, 4], [7, 4], [7, 7]];
const VAR: Pt[] = [[0, 0], [2, 0], [2, 1], [4, 1], [4, 3], [6, 3], [6, 6]];
const spots = (m: number): { p: number; q: number; d: number }[] => {
  const out: { p: number; q: number; d: number }[] = [];
  for (let q = 1; q < m; q++) for (let p = q + 1; p <= m; p++) out.push({ p, q, d: p - q });
  return out;
};

// ---------- timing ----------
/** Frame (scene-relative) where `phrase` is spoken in line i, estimated from its place in the text. */
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length))) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));
const cum = (pts: Pt[]) => {
  const l = [0];
  for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]));
  return l.map((v) => v / l[l.length - 1]);
};

// ---------- html building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>{children}</div>
  );
};
/** A white card with a coloured border; children are laid out inside. */
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * (value.length > 2 ? 0.85 : 1), fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------- svg building blocks ----------
const Board: React.FC<{ g: G; lineAt?: number; tintAt?: number; ticks?: boolean; lbl?: Pt; faintLine?: boolean; tickSize?: number; hi?: { x?: number[]; y?: number[]; at: number } }> = ({ g, lineAt = 0, tintAt = 0, ticks = true, lbl, faintLine = false, tickSize = 36, hi }) => {
  const f = useCurrentFrame();
  const lp = ease(f, lineAt, 22);
  const [x0, y0] = px(g, [0, 0]);
  const [x1, y1] = px(g, [g.n, g.n]);
  const [lx, ly] = [x0 + (x1 - x0) * lp, y0 + (y1 - y0) * lp];
  const tint = ease(f, tintAt, 20) * (faintLine ? 0.4 : 1);
  const tp = [px(g, [0, 0]), px(g, [0, g.n]), px(g, [g.n, g.n])].map((p) => p.join(',')).join(' ');
  const hiX = hi?.x ?? [];
  const hiY = hi?.y ?? [];
  const hp = hi ? ease(f, hi.at, 12) : 0;
  return (
    <g>
      <polygon points={tp} fill={RED} opacity={0.07 * tint} />
      {Array.from({ length: g.n + 1 }, (_, i) => {
        const a = px(g, [i, 0]);
        const b = px(g, [i, g.n]);
        const c = px(g, [0, i]);
        const d = px(g, [g.n, i]);
        return (
          <g key={i} stroke="#dfe3ec" strokeWidth={2}>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
            <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} />
          </g>
        );
      })}
      {Array.from({ length: (g.n + 1) * (g.n + 1) }, (_, k) => {
        const [cx, cy] = px(g, [k % (g.n + 1), Math.floor(k / (g.n + 1))]);
        return <circle key={k} cx={cx} cy={cy} r={5} fill="#aeb5c6" />;
      })}
      {ticks &&
        Array.from({ length: g.n + 1 }, (_, i) => {
          const [tx, ty] = px(g, [i, 0]);
          const [ux, uy] = px(g, [0, i]);
          const isHx = hiX.includes(i);
          const isHy = hiY.includes(i);
          return (
            <g key={i} fontWeight={i === 0 || i === g.n ? 900 : 700} fill={C.muted} fontSize={tickSize}>
              {isHx && <circle cx={tx} cy={ty + tickSize + 2} r={tickSize * 0.8} fill={VIO} opacity={0.25 * hp} />}
              <text x={tx} y={ty + tickSize + 14} textAnchor="middle" fill={isHx ? VIO : C.muted}>{i}</text>
              {i > 0 && (
                <>
                  {isHy && <circle cx={ux - 30} cy={uy} r={tickSize * 0.8} fill={VIO} opacity={0.25 * hp} />}
                  <text x={ux - 30} y={uy + tickSize * 0.35} textAnchor="middle" fill={isHy ? VIO : C.muted}>{i}</text>
                </>
              )}
            </g>
          );
        })}
      {lp > 0 && <line x1={x0} y1={y0} x2={lx} y2={ly} stroke={C.ink} strokeWidth={4} opacity={faintLine ? 0.3 : 1} strokeLinecap="round" strokeDasharray={faintLine ? '12 10' : undefined} />}
      {lbl && lp > 0.95 && <text x={lbl[0]} y={lbl[1]} fontSize={40} fontWeight={900} fill={C.ink}>y = x</text>}
    </g>
  );
};

/** A staircase path drawn segment by segment. */
const Route: React.FC<{ g: G; pts: Pt[]; color?: string; colors?: (i: number) => string; start: number; dur?: number; end?: number; w?: number; op?: number }> = ({ g, pts, color = OK, colors, start, dur = 40, end = INF, w = 7, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = Math.min(1, (f - start) / Math.max(1, dur));
  const cu = cum(pts);
  return (
    <g opacity={op * (1 - ease(f, end - 8, 8))} strokeLinecap="round">
      {pts.slice(0, -1).map((a, i) => {
        const p = Math.max(0, Math.min(1, (t - cu[i]) / (cu[i + 1] - cu[i])));
        if (p <= 0) return null;
        const [ax, ay] = px(g, a);
        const [bx, by] = px(g, pts[i + 1]);
        return <line key={i} x1={ax} y1={ay} x2={ax + (bx - ax) * p} y2={ay + (by - ay) * p} stroke={colors ? colors(i) : color} strokeWidth={w} />;
      })}
    </g>
  );
};
const Dot: React.FC<{ g: G; p: Pt; r?: number; color: string; start: number; end?: number; ring?: boolean; fill?: string; halo?: boolean; sw?: number }> = ({ g, p, r = 13, color, start, end = INF, ring = false, fill, halo = false, sw = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  const [cx, cy] = px(g, p);
  const o = vis(f, start, end);
  return (
    <g opacity={o}>
      {halo && <circle cx={cx} cy={cy} r={r + 12 + 7 * Math.sin((f - start) / 5)} fill={color} opacity={0.22} />}
      {ring ? <circle cx={cx} cy={cy} r={r * s} fill={fill ?? 'none'} stroke={color} strokeWidth={sw} /> : <circle cx={cx} cy={cy} r={r * s} fill={color} />}
    </g>
  );
};
const Num: React.FC<{ g: G; p: Pt; dx?: number; dy?: number; text: string; start: number; end?: number; size?: number; color?: string }> = ({ g, p, dx = 0, dy = 0, text, start, end = INF, size = 40, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [cx, cy] = px(g, p);
  return (
    <text x={cx + dx} y={cy + dy + size * 0.35} textAnchor="middle" fontSize={size} fontWeight={900} fill={color} opacity={vis(f, start, end)}>
      {text}
    </text>
  );
};
const Cross: React.FC<{ x: number; y: number; size: number; start: number; end?: number }> = ({ x, y, size, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ease(f, start, 8);
  const b = ease(f, start + 6, 8);
  const h = size / 2;
  return (
    <g opacity={1 - ease(f, end - 7, 7)} stroke={RED} strokeWidth={12} strokeLinecap="round">
      <line x1={x - h} y1={y - h} x2={x - h + size * a} y2={y - h + size * a} />
      <line x1={x + h} y1={y - h} x2={x + h - size * b} y2={y - h + size * b} />
    </g>
  );
};
const Seg: React.FC<{ g: G; a: Pt; b: Pt; color: string; start: number; end?: number; w?: number; dash?: string; head?: boolean }> = ({ g, a, b, color, start, end = INF, w = 6, dash, head = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const [ax, ay] = px(g, a);
  const [bx, by] = px(g, b);
  const ex = ax + (bx - ax) * p;
  const ey = ay + (by - ay) * p;
  const ang = Math.atan2(by - ay, bx - ax);
  return (
    <g opacity={1 - ease(f, end - 7, 7)} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <line x1={ax} y1={ay} x2={ex} y2={ey} strokeDasharray={dash} />
      {head && p > 0.8 && <path d={`M${ex - 20 * Math.cos(ang - 0.5)} ${ey - 20 * Math.sin(ang - 0.5)} L${ex} ${ey} L${ex - 20 * Math.cos(ang + 0.5)} ${ey - 20 * Math.sin(ang + 0.5)}`} />}
    </g>
  );
};
/** A small standalone mini board with one path (thumbnails inside bins and trap cards). */
const Mini: React.FC<{ x: number; y: number; cell: number; pts: Pt[]; color: string; corners?: Pt[]; start: number; end?: number; n?: number; w?: number }> = ({ x, y, cell, pts, color, corners = [], start, end = INF, n = 7, w = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g: G = { c: cell, ox: x, oy: y + cell * n, n };
  const tp = [px(g, [0, 0]), px(g, [0, n]), px(g, [n, n])].map((p) => p.join(',')).join(' ');
  return (
    <g opacity={vis(f, start, end)}>
      <rect x={x} y={y} width={cell * n} height={cell * n} fill="#fff" stroke="#dfe3ec" strokeWidth={2} rx={4} />
      <polygon points={tp} fill={RED} opacity={0.08} />
      <line x1={x} y1={y + cell * n} x2={x + cell * n} y2={y} stroke={C.ink} strokeWidth={3} />
      <Route g={g} pts={pts} color={color} start={start} dur={14} w={w} />
      {corners.map((c, i) => {
        const [cx, cy] = px(g, c);
        return <circle key={i} cx={cx} cy={cy} r={w * 1.5} fill={VIO} />;
      })}
    </g>
  );
};

// ---------- the prompt card ----------
const QCard: React.FC<{ x: number; y: number; w: number; start: number; marks?: number[] }> = ({ x, y, w, start, marks = [] }) => {
  const f = useCurrentFrame();
  const M = (i: number, children: React.ReactNode) => (marks[i] !== undefined ? <Mark on={marks[i]}>{children}</Mark> : <>{children}</>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '26px 38px', fontSize: 46, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      A path on the coordinate grid goes from {M(0, <>(0, 0) to (7, 7)</>)} in {M(1, <>14 steps</>)} of length 1, each step going right or up, and {M(2, <>never rises above the line y = x</>)}.{' '}
      {M(3, <>A turn is a point where a step right is followed by a step up, or a step up is followed by a step right.</>)} How many such paths have {M(4, <>exactly 5 turns</>)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number[]; good?: number; size?: number }> = ({ x, y, start, pulse = [], good, size = 48 }) => {
  const f = useCurrentFrame();
  const vals = ['84', '105', '120', '175', '225'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: ease(f, start, 12) }}>
      {vals.map((v, i) => {
        const pl = pulse[i] !== undefined ? Math.max(0, 1 - Math.abs(f - pulse[i] - 6) / 14) : 0;
        const isGood = good !== undefined && i === 1 && f >= good;
        return (
          <div key={v} style={{ transform: `scale(${1 + 0.16 * pl})`, background: isGood ? OK : '#fff', color: isGood ? '#fff' : C.ink, border: `4px solid ${isGood ? OK : pl > 0.2 ? GRN : 'transparent'}`, borderRadius: 18, padding: '8px 16px', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: isGood ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
            {isGood && ' ✓'}
          </div>
        );
      })}
    </div>
  );
};

const turnDots = (g: G, pts: Pt[], start: number, dur: number, color: string, topCorners: Pt[] = []) =>
  pts.slice(1, -1).map((p, i) => {
    const k = i + 1;
    const isTop = topCorners.some((t) => t[0] === p[0] && t[1] === p[1]);
    return <Dot key={`${k}`} g={g} p={p} r={isTop ? 16 : 11} color={isTop ? VIO : color} start={start + Math.round(dur * cum(pts)[k])} />;
  });

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a: G = { c: 52, ox: 200, oy: 760, n: 7 };
  const b: G = { c: 52, ox: 1100, oy: 760, n: 7 };
  const L2 = at(scene, 1);
  const eq = tf(scene, 0, 'tie exactly');
  return (
    <>
      <Svg>
        <Board g={a} ticks={false} lineAt={0} tintAt={0} />
        <g opacity={1 - ease(f, L2, 14)}>
          <Board g={b} ticks={false} lineAt={0} tintAt={0} />
        </g>
        <Route g={a} pts={P5} color={GRN} start={4} dur={46} w={8} />
        <Route g={b} pts={P9} color={VIO} start={4} dur={46} w={8} op={1} end={L2 + 8} />
        {turnDots(a, P5, 4, 46, GRN)}
        <g opacity={1 - ease(f, L2, 14)}>{turnDots(b, P9, 4, 46, VIO)}</g>
      </Svg>
      <Chip x={382} y={270} center start={30} color={GRN} size={58}>5 turns</Chip>
      <Chip x={1282} y={270} center start={30} end={L2 + 8} color={VIO} size={58}>9 turns</Chip>
      <Label x={832} y={455} start={eq} end={L2 + 4} size={150} weight={900} color={C.ink}>=</Label>
      <Chip x={600} y={270} start={L2 + 6} color={C.muted} soft size={58}>?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GQ;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const [tx, ty] = px(g, [3, 0]);
  const pulse = [tf(scene, 6, 'eighty-four'), tf(scene, 6, 'one hundred five'), tf(scene, 6, 'one hundred twenty'), tf(scene, 6, 'one hundred seventy-five'), tf(scene, 6, 'two hundred twenty-five')];
  const arrowOp = vis(f, L3, L4);
  return (
    <>
      <Svg>
        <Board g={g} ticks={false} lineAt={L4} tintAt={L4} lbl={[px(g, [2.55, 4.3])[0], px(g, [2.55, 4.3])[1]]} />
        <Route g={g} pts={P5} color={OK} start={4} dur={30} w={7} op={f >= L5 ? 1 : 0.3} />
        <Dot g={g} p={[0, 0]} r={14} color={C.ink} start={L2} />
        <Dot g={g} p={[7, 7]} r={14} color={C.ink} start={L2} />
        <Dot g={g} p={[3, 0]} r={32} color={GRN} ring start={L5} />
        {turnDots(g, P5, L6, 30, GRN, [[3, 2], [5, 4]])}
        <g opacity={arrowOp} fill="none" stroke={BLU} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M700 640 L780 640 M760 618 L782 640 L760 662" />
          <path d="M860 662 L860 590 M838 612 L860 588 L882 612" />
        </g>
      </Svg>
      <Label x={px(g, [0, 0])[0] + 30} y={px(g, [0, 0])[1] + 28} start={L2} size={48} center>(0, 0)</Label>
      <Label x={px(g, [7, 7])[0] - 30} y={px(g, [7, 7])[1] - 66} start={L2} size={48}>(7, 7)</Label>
      <Label x={780} y={680} start={L3} end={L4} size={44} color={BLU} w={300}>1 unit each</Label>
      <Label x={tx} y={ty + 34} start={L5} end={L6 + 40} size={44} color={GRN}>turn</Label>
      <QCard x={660} y={130} w={1220} start={2} marks={[L2 + 8, L3 + 8, L4 + 8, L5 + 8, L6 + 8]} />
      <ChoiceRow x={660} y={640} start={L6} pulse={pulse} />
      {void L7}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const g = G7;
  const L2 = at(scene, 1);
  const off: Pt[] = [[34, -30], [30, 44], [34, 34], [30, 44], [40, 8]];
  return (
    <>
      <Svg>
        <Board g={g} ticks={false} lineAt={0} tintAt={0} />
        <Route g={g} pts={P5} color={OK} start={at(scene, 0, 0.2)} dur={90} w={8} />
        {turnDots(g, P5, at(scene, 0, 0.2), 90, GRN, [[3, 2], [5, 4]])}
      </Svg>
      <Svg>
        {P5.slice(1, -1).map((p, i) => {
          const s = at(scene, 0, 0.2) + Math.round(90 * cum(P5)[i + 1]) + 4;
          return <Num key={i} g={g} p={p} dx={off[i][0]} dy={off[i][1]} text={`${i + 1}`} start={s} size={44} color={C.ink} />;
        })}
      </Svg>
      <Label x={980} y={250} start={at(scene, 0, 0.05)} size={52} center={false} color={C.ink}>7 right steps + 7 up steps</Label>
      <Chip x={980} y={350} start={at(scene, 0, 0.7)} color={GRN} soft size={52}>5 turns</Chip>
      <Chip x={980} y={680} start={L2 + 4} color={OK} size={56}>✓ stays under the line</Chip>
      <Label x={980} y={500} start={at(scene, 1, 0.45)} size={52} center={false} w={880}>Goal: count 5-turn paths that never go above y = x</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1180} start={0} />
    <ChoiceRow x={60} y={620} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const SolRuns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G7L;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const [gx, gy] = px(g, [0, 0.5]);
  const [hx, hy] = px(g, [6.5, 7]);
  const flash = Math.max(0, 1 - Math.abs(f - (at(scene, 0, 0.2) + 10)) / 14);
  const runCol = (i: number) => (i % 2 === 0 ? GRN : BLU);
  const labs: [Pt, number, number, string][] = [[[1.5, 0], 0, -34, 'R'], [[3, 1], -34, 0, 'U'], [[4, 2], 0, -34, 'R'], [[5, 3], -34, 0, 'U'], [[6, 4], 0, -34, 'R'], [[7, 5.5], -36, 0, 'U']];
  const cu = cum(P5);
  return (
    <>
      <Svg>
        <Board g={g} lineAt={0} tintAt={0} />
        {/* L1: an up step first goes above the line */}
        <rect x={g.ox - 20} y={g.oy - g.c} width={g.c * 0.6} height={g.c} fill={RED} opacity={0.25 * flash} />
        <Seg g={g} a={[0, 0]} b={[0, 1]} color={RED} start={at(scene, 0, 0.1)} end={at(scene, 0, 0.5)} w={9} />
        <Cross x={gx} y={gy} size={44} start={at(scene, 0, 0.3)} end={at(scene, 0, 0.5)} />
        <Seg g={g} a={[0, 0]} b={[1, 0]} color={OK} start={at(scene, 0, 0.55)} end={L2} w={10} head />
        {/* L2: arriving from (6,7) is above the line */}
        <Seg g={g} a={[6, 7]} b={[7, 7]} color={RED} start={at(scene, 1, 0.1)} end={at(scene, 1, 0.55)} w={9} />
        <Cross x={hx} y={hy} size={44} start={at(scene, 1, 0.3)} end={at(scene, 1, 0.55)} />
        <Seg g={g} a={[7, 6]} b={[7, 7]} color={OK} start={at(scene, 1, 0.6)} end={L3} w={10} head />
        {/* L3: coloured runs */}
        <Route g={g} pts={P5} colors={runCol} start={L3 + 4} dur={110} w={9} />
        {labs.map(([p, dx, dy, t], i) => <Num key={i} g={g} p={p} dx={dx} dy={dy} text={t} start={L3 + 4 + Math.round(110 * cu[i + 1]) - 8} size={46} color={runCol(i)} />)}
        {/* L4: top corners */}
        <Dot g={g} p={[3, 2]} r={17} color={VIO} start={L4 + 4} halo />
        <Dot g={g} p={[5, 4]} r={17} color={VIO} start={L4 + 12} halo />
        <Seg g={g} a={[3, 2]} b={[2, 2]} color={VIO} start={L4 + 24} w={5} dash="10 8" />
        <Seg g={g} a={[5, 4]} b={[4, 4]} color={VIO} start={L4 + 32} w={5} dash="10 8" />
      </Svg>
      <Chip x={1080} y={180} start={at(scene, 0, 0.6)} end={L2} color={OK} size={54}>first step: →</Chip>
      <Chip x={1080} y={180} start={at(scene, 1, 0.6)} end={L3} color={OK} size={54}>last step: ↑</Chip>
      <Chip x={1080} y={180} start={L3 + 40} color={GRN} soft size={54}>5 turns → 6 runs</Chip>
      <Chip x={1080} y={300} start={L3 + 90} color={BLU} soft size={50}>R U R U R U</Chip>
      <Chip x={1080} y={420} start={L4 + 8} color={VIO} size={54}>2 top corners</Chip>
      <Box x={1080} y={560} w={780} start={L5 + 6} color={GRN}>Both top corners on or below <span style={{ whiteSpace: 'nowrap' }}>y = x</span></Box>
    </>
  );
};

const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G7L;
  const L1 = at(scene, 0), L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const rowSp: Pt[] = [[2, 2], [3, 2], [4, 2]];
  const colSp: Pt[] = [[5, 3], [5, 4], [5, 5]];
  // L5: step through the 9 combinations
  const c0 = L5 + 14;
  const span = scene.lines[4].frames * 0.72;
  const step = span / 9;
  const k = f < c0 ? -1 : Math.min(8, Math.floor((f - c0) / step));
  const ri = k < 0 ? 0 : Math.floor(k / 3);
  const cj = k < 0 ? 0 : k % 3;
  const a = rowSp[ri][0];
  const b = colSp[cj][1];
  const combo: Pt[] = [[0, 0], [a, 0], [a, 2], [5, 2], [5, b], [7, b], [7, 7]];
  const done = c0 + span;
  const [bx0, by0] = px(g, [2, 2]);
  const [bx1] = px(g, [5, 2]);
  return (
    <>
      <Svg>
        <Board g={g} lineAt={0} tintAt={0} />
        <g opacity={f >= c0 && f < done + 20 ? 0.22 : 1}>
          <Route g={g} pts={P5} color={OK} start={0} dur={1} w={9} />
        </g>
        {turnDots(g, P5, 0, 1, GRN, [[3, 2], [5, 4]])}
        <Dot g={g} p={[5, 2]} r={24} color={GRN} ring start={L1 + 4} sw={9} />
        {/* L2: brace */}
        <g opacity={vis(f, L2 + 10)} stroke={BLU} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d={`M${bx0} ${by0 + 46} L${bx0} ${by0 + 62} L${bx1} ${by0 + 62} L${bx1} ${by0 + 46}`} />
        </g>
        <Dot g={g} p={[2, 2]} r={9} color={BLU} start={L2 + 8} />
        {/* L3, L4: spots */}
        {rowSp.map((p, i) => <Dot key={`r${i}`} g={g} p={p} r={18} color={VIO} ring start={L3 + 6 + i * 8} end={L6} sw={6} />)}
        {rowSp.map((p, i) => <Num key={`rn${i}`} g={g} p={p} dy={-40} text={`${i + 1}`} start={L3 + 10 + i * 8} end={L6} size={40} color={VIO} />)}
        {colSp.map((p, i) => <Dot key={`c${i}`} g={g} p={p} r={18} color={VIO} ring start={L4 + 6 + i * 8} end={L6} sw={6} />)}
        {colSp.map((p, i) => <Num key={`cn${i}`} g={g} p={p} dx={44} text={`${i + 1}`} start={L4 + 10 + i * 8} end={L6} size={40} color={VIO} />)}
        {/* L5: combos */}
        {k >= 0 && f < done + 20 && (
          <g opacity={1 - ease(f, done + 10, 10)}>
            <Route g={g} pts={combo} color={VIO} start={0} dur={1} w={9} op={0.95} />
            <Dot g={g} p={[a, 2]} r={16} color={VIO} start={0} />
            <Dot g={g} p={[5, b]} r={16} color={VIO} start={0} />
          </g>
        )}
      </Svg>
      <Label x={px(g, [5, 2])[0]} y={px(g, [5, 2])[1] + 70} start={L1 + 4} end={L2 + 6} size={46} color={GRN}>middle corner</Label>
      <Label x={px(g, [5, 2])[0] + 42} y={px(g, [5, 2])[1] - 30} start={L2 + 2} size={48} center={false}>(5, 2)</Label>
      <Label x={(px(g, [3, 0])[0] + bx1) / 2 + 24} y={by0 + 76} start={L2 + 12} size={48} color={BLU}>3 steps</Label>
      <Box x={1080} y={170} w={780} start={L3 + 10} color={VIO}>first top corner: <span style={{ color: VIO }}>3 spots</span></Box>
      <Box x={1080} y={290} w={780} start={L4 + 10} color={VIO}>second top corner: <span style={{ color: VIO }}>3 spots</span></Box>
      {k >= 0 && <Label x={1080} y={415} start={c0 - 4} end={done + 40} size={72} color={VIO} center={false}>×{k + 1}</Label>}
      <TexAt x={1080} y={490} start={done} tex={T`3 \times 3 = 9`} size={72} color={GRN} />
      <Box x={1080} y={620} w={790} start={L6 + 6} color={GRN}>
        <Tex tex={T`d \text{ steps} \to d \times d \text{ paths}`} size={54} />
        <div><Tex tex={T`d = 3:\ 3^2 = 9`} size={56} color={GRN} /></div>
      </Box>
    </>
  );
};

const SolSpots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G7L;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const sp = spots(6);
  const band = tf(scene, 2, 'group', -6);
  const [hx0, hy0] = px(g, [0, 0]);
  const [hx1, hy1] = px(g, [7, 7]);
  void hx0; void hy0; void hx1; void hy1;
  const hat = ease(f, L2 + 6, 14);
  const [ax, ay] = px(g, [0, 0]);
  const [cx, cy] = px(g, [7, 0]);
  const bandP = ease(f, band, 14);
  return (
    <>
      <Svg>
        <Board g={g} lineAt={0} tintAt={0} />
        {/* L1 ghost ring on the line, with a red cross */}
        <Dot g={g} p={[4, 4]} r={26} color={GRN} ring start={at(scene, 0, 0.1)} end={L2} sw={8} />
        <Seg g={g} a={[4, 4]} b={[2.6, 4]} color={RED} start={at(scene, 0, 0.3)} end={L2} w={6} dash="10 8" head />
        <Cross x={px(g, [4, 4])[0]} y={px(g, [4, 4])[1]} size={42} start={at(scene, 0, 0.4)} end={L2} />
        {/* L2: forbidden row and column */}
        <g opacity={hat * 0.5}>
          <rect x={ax - 6} y={ay - 22} width={g.c * 7 + 12} height={44} fill="#aeb5c6" rx={10} />
          <rect x={cx - 22} y={cy - g.c * 7 - 6} width={44} height={g.c * 7 + 12} fill="#aeb5c6" rx={10} />
        </g>
        {/* L3: the 15 spots, then bands by d */}
        {[1, 2, 3, 4, 5].map((d) => {
          const ss = sp.filter((s) => s.d === d);
          const a = px(g, [ss[0].p, ss[0].q]);
          const b = px(g, [ss[ss.length - 1].p, ss[ss.length - 1].q]);
          return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={DCOL[d - 1]} strokeWidth={14} strokeLinecap="round" opacity={0.35 * bandP * (f >= band ? 1 : 0)} />;
        })}
        {sp.map((s, i) => {
          const col = f >= band ? DCOL[s.d - 1] : GRN;
          return <Dot key={i} g={g} p={[s.p, s.q]} r={24} color={col} ring fill="#fff" start={L3 + 6 + i * 4} sw={8} />;
        })}
      </Svg>
      <Label x={1080} y={200} start={at(scene, 0, 0.35)} end={L2} size={50} center={false} color={RED} w={780}>on the line: no room for the first top corner</Label>
      <Chip x={1080} y={200} start={L2 + 12} color={C.muted} soft size={52}>row ≥ 1</Chip>
      <Chip x={1080} y={310} start={L2 + 30} color={C.muted} soft size={52}>column ≤ 6</Chip>
      <Label x={1080} y={430} start={L3 + 6 + 15 * 4} size={110} weight={900} color={GRN} center={false}>15</Label>
      <Label x={1230} y={462} start={L3 + 6 + 15 * 4} size={50} weight={800} color={C.muted} center={false}>spots</Label>
      <Chip x={1080} y={600} start={band + 10} color={DCOL[0]} size={46}>d = 1 … 5 steps from the line</Chip>
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const g = G7L;
  const sp = spots(6);
  const starts = [at(scene, 0, 0.18), at(scene, 1, 0.18), at(scene, 2, 0.18), tf(scene, 3, 'four steps'), tf(scene, 3, 'five steps')];
  const rows = [T`5 \times 1 = 5`, T`4 \times 4 = 16`, T`3 \times 9 = 27`, T`2 \times 16 = 32`, T`1 \times 25 = 25`];
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const win = tf(scene, 5, 'choice', 0);
  return (
    <>
      <Svg>
        <Board g={g} lineAt={0} tintAt={0} />
        {[1, 2, 3, 4, 5].map((d) => {
          const ss = sp.filter((s) => s.d === d);
          const a = px(g, [ss[0].p, ss[0].q]);
          const b = px(g, [ss[ss.length - 1].p, ss[ss.length - 1].q]);
          return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={DCOL[d - 1]} strokeWidth={14} strokeLinecap="round" opacity={0.35} />;
        })}
        {sp.map((s, i) => <circle key={i} cx={px(g, [s.p, s.q])[0]} cy={px(g, [s.p, s.q])[1]} r={34} fill="#fff" stroke={DCOL[s.d - 1]} strokeWidth={8} />)}
        {sp.map((s, i) => <Num key={`n${i}`} g={g} p={[s.p, s.q]} text={`${s.d * s.d}`} start={starts[s.d - 1]} size={s.d >= 4 ? 40 : 44} color={DCOL[s.d - 1] === AMB ? '#b87400' : C.ink} />)}
      </Svg>
      {rows.map((r, i) => <TexAt key={i} x={1080} y={230 + i * 82} start={starts[i] + 10} tex={r} size={56} />)}
      <TexAt x={1080} y={660} start={L5 + 6} tex={T`5 + 16 + 27 + 32 + 25`} size={54} />
      <Label x={1080} y={725} start={L6 + 4} size={96} weight={900} color={GRN} center={false}>= 105</Label>
      <ChoiceRow x={1020} y={105} start={win} good={lineEnd(scene, 5) - 24} size={48} />
      <Chime start={lineEnd(scene, 5) - 10} />
    </>
  );
};

const Sol2All: SceneComponent = ({ scene }) => {
  const g = G7;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const fade = at(scene, 0, 0.5);
  const top: Pt[] = [[3, 2], [5, 4]];
  return (
    <>
      <Svg>
        <Board g={g} lineAt={0} tintAt={0} faintLine hi={{ x: [3, 5], y: [2, 4], at: L2 + 10 }} />
        <Route g={g} pts={P5} color={OK} start={at(scene, 0, 0.18)} dur={46} w={8} end={fade + 12} />
        <Dot g={g} p={top[0]} r={16} color={VIO} start={at(scene, 0, 0.3)} />
        <Dot g={g} p={top[1]} r={16} color={VIO} start={at(scene, 0, 0.36)} />
        <Route g={g} pts={P5} color={VIO} start={fade + 20} dur={40} w={6} op={0.45} />
      </Svg>
      <Chip x={1000} y={160} start={at(scene, 0, 0.3)} color={C.muted} soft size={54}>ignore the line</Chip>
      <Chip x={1000} y={260} start={at(scene, 0, 0.55)} color={VIO} soft size={50}>2 top corners fix the path</Chip>
      <Chip x={1000} y={360} start={L2 + 6} color={VIO} size={52}>columns and rows: 1 to 6</Chip>
      <TexAt x={1000} y={470} start={L3 + 6} tex={T`\text{columns: }\binom{6}{2} = 15`} size={56} />
      <TexAt x={1000} y={590} start={at(scene, 2, 0.35)} tex={T`\text{rows: }\binom{6}{2} = 15`} size={56} />
      <TexAt x={1000} y={710} start={at(scene, 2, 0.65)} tex={T`15 \times 15 = 225`} size={64} color={GRN} />
    </>
  );
};

const BIN: { x: number; label: string; color: string }[] = [
  { x: 980, label: 'both on / below', color: OK },
  { x: 1290, label: 'both on / above', color: VIO },
  { x: 1600, label: 'mixed', color: RED },
];
const Sol2Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G7;
  const L = (i: number, t = 0) => at(scene, i, t);
  const L6 = L(5), L7 = L(6), L8 = L(7), L9 = L(8);
  const flipA = L(0, 0.32), flipB = L(0, 0.6);
  const m = ease(f, flipA, 24);
  const c1: Pt = [3 - m, 2 + m];
  const c2: Pt = [5 - m, 4 + m];
  const chain = [`1`, `<3`, `<4`, `<5`];
  const chainAt = [L(4, 0.12), L(4, 0.3), L(4, 0.5), L(4, 0.7)];
  return (
    <>
      <Svg>
        <Board g={g} lineAt={0} tintAt={0} hi={{ x: [1, 5], y: [3, 4], at: L(4, 0.1) }} />
        {/* L1: P5 flips to FLIP */}
        <Route g={g} pts={P5} color={OK} start={4} dur={30} w={8} end={flipB + 6} />
        {f >= flipA - 2 && f < flipB + 30 && (
          <>
            {[c1, c2].map((c, i) => (
              <circle key={i} cx={px(g, c)[0]} cy={px(g, c)[1]} r={16} fill={VIO} opacity={1 - ease(f, flipB + 20, 8)} />
            ))}
          </>
        )}
        {f < flipA - 2 && [[3, 2], [5, 4]].map((c, i) => <circle key={i} cx={px(g, c as Pt)[0]} cy={px(g, c as Pt)[1]} r={16} fill={VIO} />)}
        <Route g={g} pts={FLIP} color={VIO} start={flipB} dur={30} w={8} end={L(2, 0.05)} />
        {/* L3 on-the-line path, L4 mixed path */}
        <Route g={g} pts={ONL} color={AMB} start={L(2, 0.08)} dur={36} w={8} end={L(3)} />
        {[[2, 2], [5, 5]].map((c, i) => <Dot key={i} g={g} p={c as Pt} r={15} color={AMB} start={L(2, 0.3) + i * 6} end={L(3)} />)}
        <Route g={g} pts={MIX} color={RED} start={L(3, 0.08)} dur={36} w={8} end={L(5)} />
        {[[1, 3], [5, 4]].map((c, i) => <Dot key={i} g={g} p={c as Pt} r={15} color={VIO} start={L(3, 0.3) + i * 6} end={L(5)} />)}
        {/* the bins */}
        {BIN.map((b, i) => (
          <g key={i} opacity={ease(f, flipA, 14)}>
            <rect x={b.x} y={170} width={280} height={250} rx={26} fill="#fff" stroke={b.color} strokeWidth={6} />
            <text x={b.x + 140} y={218} textAnchor="middle" fontSize={30} fontWeight={900} fill={b.color}>{b.label}</text>
          </g>
        ))}
        <Mini x={992} y={270} cell={17} pts={P5} color={OK} corners={[[3, 2], [5, 4]]} start={L(0, 0.35)} />
        <Mini x={1302} y={270} cell={17} pts={FLIP} color={VIO} corners={[[2, 3], [4, 5]]} start={L(0, 0.95)} />
        <Mini x={1122} y={270} cell={17} pts={ONL} color={AMB} corners={[[2, 2], [5, 5]]} start={L(2, 0.5)} />
        <Mini x={1432} y={270} cell={17} pts={ONL} color={AMB} corners={[[2, 2], [5, 5]]} start={L(2, 0.58)} />
        <Mini x={1672} y={270} cell={17} pts={MIX} color={RED} corners={[[1, 3], [5, 4]]} start={L(3, 0.6)} />
        {/* L2 arrow between bins */}
        <g opacity={vis(f, L(1, 0.3))} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1130 470 L1430 470 M1152 450 L1128 470 L1152 490 M1408 450 L1432 470 L1408 490" />
        </g>
      </Svg>
      <Label x={1280} y={497} start={L(1, 0.32)} size={44} color={C.ink}>same size</Label>
      <TexAt x={1000} y={570} start={L(2, 0.4)} end={L(3)} tex={T`\binom{6}{2} = 15`} size={58} />
      <Label x={1000} y={690} start={L(2, 0.5)} end={L(3)} size={44} color={AMB} center={false}>pick 2 points on the line</Label>
      <Label x={1000} y={580} start={L(3, 0.5)} end={L(4)} size={46} color={RED} center={false}>one above, one below</Label>
      {chain.map((s, i) => (
        <TexAt key={i} x={1000 + [0, 70, 220, 370][i]} y={570} start={chainAt[i]} end={L6} tex={s} size={72} color={i === 0 ? VIO : C.ink} />
      ))}
      <TexAt x={1000} y={570} start={L6 + 4} end={L7} tex={T`\binom{6}{4} = 15`} size={58} />
      <TexAt x={1000} y={690} start={at(scene, 5, 0.5)} end={L7} tex={T`15 + 15 = 30`} size={64} color={RED} />
      <TexAt x={1000} y={570} start={L7 + 4} end={L9} tex={T`225 - 30 + 15 = 210`} size={62} />
      <TexAt x={1000} y={680} start={L8 + 4} end={L9} tex={T`210 \div 2 = 105`} size={72} color={GRN} />
      <Chip x={1540} y={690} start={L8 + 40} end={L9} color={OK} size={44}>same answer!</Chip>
      <Box x={980} y={570} w={900} start={L9 + 6} color={GRN}>
        <div style={{ fontSize: 46 }}>When flipping pairs up good and bad paths:</div>
        <div style={{ fontSize: 46, color: GRN }}>count all, fix the overlap, halve</div>
      </Box>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const act = (a: number, b: number) => 0.38 + 0.62 * (ease(f, a, 10) * (1 - ease(f, b - 6, 10)));
  const cards: { x: number; y: number; letter: string; val: string; a: number; b: number }[] = [
    { x: 60, y: 120, letter: 'E', val: '225', a: L(0), b: L(1) },
    { x: 980, y: 120, letter: 'C', val: '120', a: L(1), b: L(3) },
    { x: 60, y: 470, letter: 'D', val: '175', a: L(3), b: L(4) },
    { x: 980, y: 470, letter: 'A', val: '84', a: L(4), b: INF },
  ];
  return (
    <>
      <Svg>
        {cards.map((c, i) => (
          <g key={i} opacity={ease(f, c.a, 10) * act(c.a, c.b)}>
            <rect x={c.x} y={c.y} width={880} height={330} rx={30} fill="#fff" stroke={RED} strokeWidth={6} />
          </g>
        ))}
        <g opacity={ease(f, L(0), 10) * act(L(0), L(1))}><Mini x={90} y={218} cell={26} pts={MIX} color={RED} corners={[[1, 3], [5, 4]]} start={L(0, 0.1)} /></g>
        <g opacity={ease(f, L(1), 10) * act(L(1), L(3))}><Mini x={1010} y={218} cell={26} pts={MIX} color={RED} corners={[[1, 3], [5, 4]]} start={L(1, 0.1)} /></g>
        {/* D: the run strip */}
        {Array.from({ length: 8 }, (_, i) => {
          const s = L(3, 0.05) + i * 5;
          return (
            <g key={i} opacity={ease(f, s, 8) * act(L(3), L(4))}>
              <rect x={90 + i * 104} y={570} width={92} height={70} rx={14} fill={i % 2 === 0 ? GRN : BLU} />
              <text x={90 + i * 104 + 46} y={620} textAnchor="middle" fontSize={46} fontWeight={900} fill="#fff">{i % 2 === 0 ? 'R' : 'U'}</text>
              {i > 0 && f > L(3, 0.45) + i * 3 && <circle cx={90 + i * 104 - 6} cy={560} r={11} fill={VIO} />}
            </g>
          );
        })}
      </Svg>
      {cards.map((c, i) => (
        <Chip key={i} x={c.x + 30} y={c.y + 14} start={c.a} color={RED} size={46}>{c.letter}  {c.val}</Chip>
      ))}
      <Chip x={330} y={365} start={L(0, 0.15)} color={RED} soft size={44}>line ignored</Chip>
      <TexAt x={330} y={250} start={L(0, 0.3)} tex={T`15 \times 15 = 225`} size={60} />
      <Chip x={1330} y={216} start={L(1, 0.4)} color={RED} soft size={44}>forgot these 30</Chip>
      <TexAt x={1260} y={300} start={L(2, 0.1)} tex={T`(225 + 15) \div 2 = 120`} size={52} color={RED} />
      <TexAt x={90} y={665 - 10} start={L(3, 0.4)} tex={T`4 + 4 = 8 \text{ runs}`} size={52} />
      <Chip x={560} y={665} start={L(3, 0.7)} color={RED} size={46}>7 turns, not 5</Chip>
      <TexAt x={1040} y={600} start={L(4, 0.35)} tex={T`84 < 105`} size={76} color={RED} />
      <Chip x={1440} y={610} start={L(4, 0.6)} color={RED} soft size={46}>too few</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const g = G6;
  const L2 = at(scene, 1);
  return (
    <>
      <Svg>
        <Board g={g} lineAt={4} tintAt={4} />
        <Route g={g} pts={VAR} color={OK} start={6} dur={36} w={7} op={0.4} />
      </Svg>
      <Box x={960} y={190} w={900} start={6} color={VIO}>
        (0, 0) to (6, 6), never above y = x.
        <div style={{ marginTop: 8 }}><Mark on={L2 + 6}>Exactly 5 turns?</Mark></div>
      </Box>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = G6;
  return (
    <>
      <Svg>
        <Board g={g} lineAt={0} tintAt={0} />
        <Route g={g} pts={VAR} color={OK} start={0} dur={1} w={7} op={0.4} />
      </Svg>
      <Box x={960} y={110} w={900} start={0} color={VIO}>
        (0, 0) to (6, 6), never above y = x. <b>Exactly 5 turns?</b>
      </Box>
      <Countdown scene={scene} seconds={5} x={1420} y={620} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G6;
  const sp = spots(5);
  const L = (i: number, t = 0) => at(scene, i, t);
  const bs = [L(1, 0.04), L(1, 0.3), L(1, 0.52), L(1, 0.75)];
  const L4 = L(3), L5 = L(4);
  return (
    <>
      <Svg>
        <Board g={g} lineAt={0} tintAt={0} hi={{ x: [1, 2, 3, 4, 5], y: [1, 2, 3, 4, 5], at: L(0, 0.2) }} />
        {[1, 2, 3, 4].map((d) => {
          const ss = sp.filter((s) => s.d === d);
          const a = px(g, [ss[0].p, ss[0].q]);
          const b = px(g, [ss[ss.length - 1].p, ss[ss.length - 1].q]);
          return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={DCOL[d - 1]} strokeWidth={14} strokeLinecap="round" opacity={0.35 * ease(f, bs[d - 1], 10)} />;
        })}
        {sp.map((s, i) => <Dot key={i} g={g} p={[s.p, s.q]} r={30} color={GRN} ring fill="#fff" start={L(0, 0.25) + i * 4} sw={8} />)}
        {sp.map((s, i) => <Num key={`n${i}`} g={g} p={[s.p, s.q]} text={`${s.d * s.d}`} start={bs[s.d - 1] + 4} size={44} color={C.ink} />)}
      </Svg>
      <Label x={960} y={190} start={L(0, 0.6)} size={96} weight={900} color={GRN} center={false}>10</Label>
      <Label x={1090} y={218} start={L(0, 0.6)} size={48} weight={800} color={C.muted} center={false}>spots</Label>
      {[4, 3, 2, 1].map((n, i) => (
        <Chip key={i} x={960} y={330 + i * 62} start={bs[i] + 6} color={DCOL[i]} soft size={40}>{`${i + 1} step${i ? 's' : ''}: ${n} spot${n > 1 ? 's' : ''}`}</Chip>
      ))}
      <TexAt x={960} y={600} start={L(2, 0.12)} end={L5} tex={T`4 + 3 \times 4 + 2 \times 9 + 16 =`} size={56} />
      <Badge x={1660} y={330} value="50" start={L4 + 6} r={110} />
      <TexAt x={960} y={600} start={L5 + 4} tex={T`(100 - 10 + 10) \div 2 = 50`} size={58} color={GRN} />
      <Label x={960} y={690} start={L5 + 30} size={40} color={C.muted} center={false}>100 = 10 × 10</Label>
      <Label x={960} y={744} start={L5 + 50} size={40} color={RED} center={false}>−10: mixed</Label>
      <Label x={960} y={798} start={L5 + 70} size={40} color={AMB} center={false}>+10: on the line</Label>
      <Chime start={lineEnd(scene, 3) - 6} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const g: G = { c: 70, ox: 1230, oy: 780, n: 7 };
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Svg>
        <Board g={g} lineAt={0} tintAt={0} ticks={false} />
        <Route g={g} pts={P5} color={OK} start={4} dur={30} w={8} />
        <Dot g={g} p={[3, 2]} r={16} color={VIO} start={at(scene, 0, 0.5)} halo />
        <Dot g={g} p={[5, 4]} r={16} color={VIO} start={at(scene, 0, 0.56)} halo />
        <Dot g={g} p={[5, 2]} r={22} color={GRN} ring start={L2 + 6} sw={9} />
      </Svg>
      <Box x={280} y={170} w={850} start={4} color={VIO}>
        Cut a path into runs at its turns → only the top corners can poke above
      </Box>
      <Box x={280} y={440} w={850} start={L2 + 2} color={GRN}>
        Find the corner that controls the rest → count around it (d × d)
      </Box>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      {void L3}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-runs': SolRuns,
  'sol1-middle': SolMiddle,
  'sol1-spots': SolSpots,
  'sol1-sum': SolSum,
  'sol2-all': Sol2All,
  'sol2-flip': Sol2Flip,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): big grid, the diagonal, P5 with its turn dots. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { c: 78, ox: 56, oy: 580, n: 7 };
  const tp = [px(g, [0, 0]), px(g, [0, 7]), px(g, [7, 7])].map((p) => p.join(',')).join(' ');
  const tops: Pt[] = [[3, 2], [5, 4]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="n" style={{ color: RED }}>225?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} viewBox="0 0 660 640" style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={tp} fill={RED} opacity={0.1} />
          <rect x={g.ox} y={g.oy - g.c * 7} width={g.c * 7} height={g.c * 7} fill="none" stroke="#c9cfdc" strokeWidth={4} />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} stroke="#dfe3ec" strokeWidth={2}>
              <line x1={px(g, [i + 1, 0])[0]} y1={px(g, [i + 1, 0])[1]} x2={px(g, [i + 1, 7])[0]} y2={px(g, [i + 1, 7])[1]} />
              <line x1={px(g, [0, i + 1])[0]} y1={px(g, [0, i + 1])[1]} x2={px(g, [7, i + 1])[0]} y2={px(g, [7, i + 1])[1]} />
            </g>
          ))}
          <line x1={px(g, [0, 0])[0]} y1={px(g, [0, 0])[1]} x2={px(g, [7, 7])[0]} y2={px(g, [7, 7])[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <polyline points={P5.map((p) => px(g, p).join(',')).join(' ')} fill="none" stroke={OK} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
          {P5.slice(1, -1).map((p, i) => {
            const isTop = tops.some((t) => t[0] === p[0] && t[1] === p[1]);
            return <circle key={i} cx={px(g, p)[0]} cy={px(g, p)[1]} r={isTop ? 21 : 15} fill={isTop ? VIO : '#fff'} stroke={isTop ? '#fff' : OK} strokeWidth={isTop ? 5 : 7} />;
          })}
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
