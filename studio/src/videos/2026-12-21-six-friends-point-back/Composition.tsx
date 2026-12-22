import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-six-friends-point-back';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';
const GREY = 'rgba(51,51,51,0.7)';

/** Frame (scene-relative) of line i, t of the way through it. */
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Just before the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
/** Hard cut: shown only from `from` to `to` (pictures that cycle). */
const Cut: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Big red cross / green tick marks. */
const XMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string }> = ({ x, y, start, end = INF, size = 72, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, fontSize: size, fontWeight: 900, color, lineHeight: 1 }}>{color === RED ? '✗' : '✓'}</div>;
};


// ---------- the friends figure ----------
type Pt = { x: number; y: number };
const NAMES = ['Ann', 'Bo', 'Cal', 'Dee', 'Eve', 'Fay'];
const COL: Record<string, string> = { Ann: '#7b61ff', Bo: '#3b82f6', Cal: '#f59e0b', Dee: '#0ea5e9', Eve: '#ec4899', Fay: '#8b5cf6' };
const ring = (n: number, R: number, cx = 560, cy = 440): Record<string, Pt> =>
  Object.fromEntries(NAMES.slice(0, n).map((nm, i) => {
    const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
    return [nm, { x: Math.round(cx + R * Math.cos(a)), y: Math.round(cy + R * Math.sin(a)) }];
  }));
const P6 = ring(6, 250);
const P5 = ring(5, 230);

type Arr = {
  a: string; b: string; start: number; end?: number; col?: string; two?: boolean; dash?: boolean; op?: number; off?: number; w?: number;
  label?: string; lt?: number; lo?: number; lcol?: string; ls?: number; lstart?: number; lend?: number;
};

const Arrow: React.FC<{ pos: Record<string, Pt>; arr: Arr; sc: number; cut: number }> = ({ pos, arr, sc, cut }) => {
  const f = useCurrentFrame();
  if (f < arr.start) return null;
  const A = pos[arr.a], B = pos[arr.b];
  const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const off = arr.off ?? 0;
  const sx = A.x + ux * cut + nx * off, sy = A.y + uy * cut + ny * off;
  const ex = B.x - ux * cut + nx * off, ey = B.y - uy * cut + ny * off;
  const col = arr.col ?? (arr.two ? RED : GREY);
  const w = arr.w ?? (arr.two ? 9 : 6);
  const p = ease(f, arr.start, 10);
  const o = (arr.op ?? 1) * (arr.end !== undefined ? 1 - ease(f, arr.end - 6, 6) : 1);
  if (o <= 0.01) return null;
  const tx = sx + (ex - sx) * p, ty = sy + (ey - sy) * p;
  const hl = arr.two ? 34 : 28, hw = arr.two ? 19 : 15;
  const head = (px: number, py: number, vx: number, vy: number) => (
    <polygon points={`${px},${py} ${px - vx * hl - vy * hw},${py - vy * hl + vx * hw} ${px - vx * hl + vy * hw},${py - vy * hl - vx * hw}`} fill={col} />
  );
  const ls = arr.lstart ?? arr.start + 8;
  const lt = arr.lt ?? 0.5, lo = arr.lo ?? 0;
  const lx = sx + (ex - sx) * lt + nx * lo, ly = sy + (ey - sy) * lt + ny * lo;
  const lo2 = arr.label && f >= ls && (arr.lend === undefined || f < arr.lend) ? ease(f, ls, 8) * (arr.lend !== undefined ? 1 - ease(f, arr.lend - 6, 6) : 1) : 0;
  return (
    <g opacity={o}>
      <line x1={arr.two ? sx + ux * hl * 0.5 : sx} y1={arr.two ? sy + uy * hl * 0.5 : sy} x2={tx - ux * hl * 0.5} y2={ty - uy * hl * 0.5} stroke={col} strokeWidth={w} strokeLinecap="butt" strokeDasharray={arr.dash ? '14 12' : undefined} />
      {head(tx, ty, ux, uy)}
      {arr.two && p > 0.4 && head(sx, sy, -ux, -uy)}
      {arr.label && lo2 > 0 && (
        <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fontSize={(arr.ls ?? 56) / sc} fontWeight={900} fill={arr.lcol ?? INK} stroke="#f6f7fb" strokeWidth={12 / sc} paintOrder="stroke" opacity={lo2}>
          {arr.label}
        </text>
      )}
    </g>
  );
};

const Fig: React.FC<{
  pos?: Record<string, Pt>; arrows?: Arr[]; keep?: string[]; dimFrom?: number; dimOp?: number; scale?: number; r?: number;
  under?: React.ReactNode; children?: React.ReactNode; nodeOp?: Record<string, number>;
}> = ({ pos = P6, arrows = [], keep, dimFrom = 0, dimOp = 0.22, scale = 1, r = 46, under, children, nodeOp = {} }) => {
  const f = useCurrentFrame();
  const d = ease(f, dimFrom, 10);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(560 440) scale(${scale}) translate(-560 -440)`}>
        {under}
        {Object.entries(pos).map(([id, q]) => {
          const op = (keep && !keep.includes(id) ? 1 - d * (1 - dimOp) : 1) * (nodeOp[id] ?? 1);
          return (
            <g key={id} opacity={op}>
              <circle cx={q.x} cy={q.y} r={r} fill={COL[id]} stroke="#fff" strokeWidth={5} />
              <text x={q.x} y={q.y + 2} textAnchor="middle" dominantBaseline="central" fontSize={30} fontWeight={800} fill="#fff">{id}</text>
            </g>
          );
        })}
        {arrows.map((a, i) => <Arrow key={i} pos={pos} arr={a} sc={scale} cut={r + 6} />)}
        {children}
      </g>
    </svg>
  );
};

const DEMO0: [string, string][] = [['Ann', 'Dee'], ['Bo', 'Ann'], ['Cal', 'Fay'], ['Dee', 'Bo'], ['Eve', 'Cal'], ['Fay', 'Ann']];
/** demo1 = demo0 with Cal->Eve: exactly one mutual pair, Cal<->Eve (red). */
const demo1 = (start = -20, op = 1, end?: number): Arr[] => [
  { a: 'Ann', b: 'Dee', start, op, end }, { a: 'Bo', b: 'Ann', start, op, end }, { a: 'Dee', b: 'Bo', start, op, end }, { a: 'Fay', b: 'Ann', start, op, end },
  { a: 'Cal', b: 'Eve', start, two: true },
];
const pair = (a: string, b: string, start: number, extra: Partial<Arr> = {}): Arr => ({ a, b, start, two: true, ...extra });

// ---------- question card + choice chips ----------
const CH = [T`\dfrac{2}{5}`, T`\dfrac{1472}{3125}`, T`\dfrac{59}{125}`, T`\dfrac{3}{5}`, T`\dfrac{24}{25}`];
const ChipRow: React.FC<{ x: number; y: number; start: number; okFrom?: number; active?: number; vertical?: boolean }> = ({ x, y, start, okFrom = INF, active = -1, vertical = false }) => {
  const f = useCurrentFrame();
  const ok = f >= okFrom;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: vertical ? 16 : 12 }}>
      {CH.map((c, i) => {
        const good = ok && i === 1;
        const bad = active === i;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 4, 10), position: 'relative', background: good ? 'rgba(33,196,93,0.14)' : C.card, border: `5px solid ${good ? OK : bad ? RED : 'transparent'}`, borderRadius: 18, padding: '8px 18px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
            {good && (
              <div style={{ position: 'absolute', right: -16, top: -18, width: 48, height: 48, borderRadius: 24, background: OK, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, okFrom)})` }}>✓</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; start: number; marks: number[]; variant?: boolean }> = ({ x, y, w, start, marks, variant }) => {
  const f = useCurrentFrame();
  const M = (i: number, t: string) => <Mark on={marks[i]}>{t}</Mark>;
  return (
    <div style={{ ...fadeUp(f, start, 12), position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 32px', fontSize: 42, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {variant ? (
        <>Five friends stand in a circle. Each points at {M(0, 'one of the other four')}, chosen {M(1, 'at random')}, all choices {M(2, 'independent')}. What is the probability that {M(3, 'no two point at each other')}?</>
      ) : (
        <>Six friends stand in a circle. Each one points at {M(0, 'one of the other five')}, chosen {M(1, 'at random')}, all choices {M(2, 'independent')}. What is the probability that {M(3, 'no two friends point at each other')}?</>
      )}
    </div>
  );
};

// ---------- small shared pieces ----------
const Ball: React.FC<{ id: string; from: Pt; to: Pt; start: number; dur?: number; r?: number }> = ({ id, from, to, start, dur = 24, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const x = from.x + (to.x - from.x) * p, y = from.y + (to.y - from.y) * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <circle cx={x} cy={y} r={r} fill={COL[id]} stroke="#fff" strokeWidth={4} />
      <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={28} fontWeight={800} fill="#fff">{id}</text>
    </svg>
  );
};

const MINI: [number, number][] = [[30, 28], [150, 28], [30, 118], [150, 118]];
const PAIRINGS: [number, number][][] = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const Mini: React.FC<{ x: number; y: number; k: number; start: number }> = ({ x, y, k, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }} width={180} height={146}>
      {PAIRINGS[k].map(([a, b], i) => <line key={i} x1={MINI[a][0]} y1={MINI[a][1]} x2={MINI[b][0]} y2={MINI[b][1]} stroke={RED} strokeWidth={9} strokeLinecap="round" />)}
      {MINI.map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={22} fill="#fff" stroke={INK} strokeWidth={4} />
          <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="central" fontSize={26} fontWeight={800} fill={INK}>{'ABCD'[i]}</text>
        </g>
      ))}
    </svg>
  );
};

const ArrowIcon: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }} width={260} height={110}>
      <circle cx={34} cy={55} r={30} fill="#fff" stroke={INK} strokeWidth={5} />
      <circle cx={226} cy={55} r={30} fill="#fff" stroke={INK} strokeWidth={5} />
      <line x1={82} y1={55} x2={178} y2={55} stroke={RED} strokeWidth={9} />
      <polygon points="64,55 88,41 88,69" fill={RED} />
      <polygon points="196,55 172,41 172,69" fill={RED} />
      <path d="M 100 14 L 160 96 M 160 14 L 100 96" stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

const frac = (a: string, b: string) => T`\dfrac{${a}}{${b}}`;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const l1 = scene.lines[0].frames;
  const tA = L(scene, 1, 0.14), tB = L(scene, 1, 0.55);
  const arrows: Arr[] = DEMO0.map(([a, b], i) => {
    const start = 10 + i * Math.round((l1 - 20) / 6);
    if (a === 'Cal') return { a, b, start, end: tA };
    if (a === 'Eve') return { a, b, start, end: tB };
    return { a, b, start };
  });
  arrows.push({ a: 'Cal', b: 'Eve', start: tA, end: tB });
  arrows.push(pair('Cal', 'Eve', tB));
  const f = useCurrentFrame();
  return (
    <Fig arrows={arrows}>
      {f >= tB + 6 && (
        <g transform={`translate(560 565) scale(${pop(f, tB + 6)})`}>
          <circle r={40} fill={AMB} stroke="#fff" strokeWidth={6} />
          <text y={4} textAnchor="middle" dominantBaseline="central" fontSize={58} fontWeight={900} fill="#fff">?</text>
        </g>
      )}
    </Fig>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig scale={1 - 0.2 * ease(f, 0, 14)} arrows={demo1()} />
      <QCard x={1000} y={110} w={880} start={4} marks={[L(scene, 1, 0.4), L(scene, 1, 0.7), L(scene, 2, 0.1), L(scene, 2, 0.5)]} />
      <ChipRow x={1000} y={500} start={14} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1);
  const pulse = f < l2 ? 0.35 + 0.35 * Math.sin(f / 5) : 0;
  const rest = ['Bo', 'Cal', 'Dee', 'Eve', 'Fay'];
  const arrows: Arr[] = [
    ...demo1(-20, 0.4, l2).slice(0, 4),
    { a: 'Cal', b: 'Eve', start: -20, two: true, label: 'mutual pair', lo: 110, lcol: RED, ls: 56, lstart: L(scene, 0, 0.35), lend: l2 },
    ...rest.map((b, i) => ({ a: 'Ann', b, start: l2 + i * 7, col: VIO, dash: true, w: 6, label: '1/5', lt: 0.6, lcol: VIO, ls: 58, lstart: l2 + i * 7 + 8 })),
  ];
  return (
    <>
      <Fig scale={0.8} arrows={arrows}>
        {pulse > 0 && <rect x={330} y={520} width={460} height={90} rx={45} fill="none" stroke={RED} strokeWidth={6} opacity={pulse} />}
      </Fig>
      <Label x={1000} y={220} start={L(scene, 0, 0.55)} size={58} w={860}>Mutual pair = a two-way arrow</Label>
      <Label x={1000} y={400} start={L(scene, 1, 0.1)} size={58} w={860}>5 equal choices each</Label>
      <Chip x={1000} y={560} start={L(scene, 1, 0.55)} color={OK} soft size={58}>Goal: 0 mutual pairs</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={880} start={0} marks={[INF, INF, INF, INF]} />
    <ChipRow x={60} y={500} start={0} />
    <Countdown scene={scene} seconds={5} x={1480} y={540} tick={TICK} />
  </>
);

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.4);
  const p = ease(f, a, 18);
  return (
    <>
      <Eq x={960} y={150} center start={4} tex={T`P(\text{no pair})`} size={96} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M 640 270 Q 960 450 1280 270" fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" strokeDasharray={800} strokeDashoffset={800 * (1 - p)} />
        {p > 0.95 && <polygon points="1280,270 1236,272 1262,308" fill={VIO} />}
      </svg>
      <Chip x={960} y={400} center start={a + 10} color={VIO} size={60}>↻ flip it</Chip>
      <Eq x={960} y={580} center start={L(scene, 1, 0.3)} tex={T`P(\text{no pair}) = 1 - P(\text{at least one pair})`} size={66} />
    </>
  );
};

const chords = (): [string, string][] => {
  const o: [string, string][] = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) o.push([NAMES[i], NAMES[j]]);
  return o;
};

const One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1), l3 = L(scene, 2), l4 = L(scene, 3), l5 = L(scene, 4);
  const arrows: Arr[] = [
    { a: 'Ann', b: 'Bo', start: L(scene, 1, 0.15), end: l3 + 14, off: 14, col: VIO, label: '1/5', lo: 64, lcol: VIO },
    { a: 'Bo', b: 'Ann', start: L(scene, 1, 0.6), end: l3 + 14, off: 14, col: VIO, label: '1/5', lo: 64, lcol: VIO },
    pair('Ann', 'Bo', l3 + 12),
  ];
  const ch = chords();
  return (
    <>
      <Fig keep={['Ann', 'Bo']} dimFrom={2} arrows={arrows}
        under={
          <>
            {ch.map(([a, b], i) => {
              const s = l4 + 30 + i * 6;
              if (f < s || f >= l5) return null;
              const o = ease(f, s, 8) * (1 - ease(f, l5 - 8, 8));
              return <line key={i} x1={P6[a].x} y1={P6[a].y} x2={P6[b].x} y2={P6[b].y} stroke={INK} strokeWidth={4} opacity={0.28 * o} />;
            })}
          </>
        } />
      <Chip x={1000} y={90} start={L(scene, 0, 0.35)} color={VIO} soft size={54}>Ann &amp; Bo</Chip>
      <EqSplit x={1000} y={215} parts={[[T`\dfrac{1}{5}\times\dfrac{1}{5}`, l3 + 6], [T`=\dfrac{1}{25}`, L(scene, 2, 0.6)]]} size={64} />
      <EqSplit x={1000} y={395} parts={[[T`\dfrac{6\times5}{2}`, L(scene, 3, 0.4)], [T`=15`, L(scene, 3, 0.85)]]} size={64} />
      <Label x={1000} y={575} start={L(scene, 3, 0.72)} size={46} color={C.muted}>each pair counted twice</Label>
      <EqSplit x={1000} y={650} parts={[[T`15\times\dfrac{1}{25}`, l5 + 6], [T`=\dfrac{15}{25}`, L(scene, 4, 0.55)]]} size={64} />
      <Chip x={1620} y={680} start={L(scene, 4, 0.8)} color={RED} soft size={64}>?</Chip>
    </>
  );
};

const Overcount: SceneComponent = ({ scene }) => {
  const arrows: Arr[] = [
    pair('Ann', 'Bo', 6), pair('Cal', 'Dee', 20),
    { a: 'Eve', b: 'Ann', start: 34 }, { a: 'Fay', b: 'Cal', start: 46 },
  ];
  return (
    <>
      <Fig arrows={arrows} />
      <Label x={1000} y={200} start={L(scene, 0, 0.3)} size={52}>✓ counted for Ann &amp; Bo</Label>
      <Label x={1000} y={300} start={L(scene, 0, 0.42)} size={52}>✓ counted for Cal &amp; Dee</Label>
      <Chip x={1000} y={420} start={L(scene, 0, 0.55)} color={RED} size={60}>counted twice!</Chip>
      <Label x={1000} y={580} start={L(scene, 0, 0.78)} size={54} w={800}>Which pairs can happen together?</Label>
    </>
  );
};

const Share: SceneComponent = ({ scene }) => {
  const arrows: Arr[] = [pair('Ann', 'Bo', L(scene, 0, 0.3)), pair('Ann', 'Cal', L(scene, 0, 0.65))];
  const x2 = L(scene, 1, 0.1);
  return (
    <>
      <Fig keep={['Ann', 'Bo', 'Cal']} dimFrom={0} arrows={arrows} />
      <XMark x={668} y={378} start={x2} size={120} />
      <Label x={1000} y={200} start={x2} size={84} color={RED}>one finger!</Label>
      <Label x={1000} y={360} start={L(scene, 1, 0.5)} size={56} w={860}>share a friend → never together</Label>
      <Eq x={1000} y={540} start={L(scene, 1, 0.8)} tex={T`\text{chance} = 0`} size={72} />
    </>
  );
};

const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1), l3 = L(scene, 2), l4 = L(scene, 3);
  const ts = [L(scene, 0, 0.15), L(scene, 0, 0.35), L(scene, 0, 0.55), L(scene, 0, 0.75)];
  const one = (a: string, b: string, s: number): Arr => ({ a, b, start: s, end: l2 + 8, off: 14, col: RED, w: 8 });
  const arrows: Arr[] = [
    one('Ann', 'Bo', ts[0]), one('Bo', 'Ann', ts[1]), one('Cal', 'Dee', ts[2]), one('Dee', 'Cal', ts[3]),
    pair('Ann', 'Bo', l2 + 6), pair('Cal', 'Dee', l2 + 6),
  ];
  const n = ts.filter((t) => f >= t + 8).length;
  const box: Pt = { x: 1090, y: 450 }, box2: Pt = { x: 1250, y: 450 };
  return (
    <>
      <Fig keep={['Ann', 'Bo', 'Cal', 'Dee']} dimFrom={l3} dimOp={0.2} arrows={arrows} />
      <Label x={1000} y={100} start={ts[0]} size={52} color={RED}>arrows: {n}</Label>
      <EqSplit x={1000} y={180} parts={[[T`\dfrac{1}{25}\times\dfrac{1}{25}`, L(scene, 1, 0.3)], [T`=\dfrac{1}{625}`, L(scene, 1, 0.7)]]} size={54} />
      <Win from={l3} to={INF}>
        <Label x={1000} y={318} start={l3 + 6} size={44} color={VIO}>left out</Label>
        <div style={{ position: 'absolute', left: 1000, top: 380, width: 340, height: 140, border: `5px dashed ${VIO}`, borderRadius: 24, boxSizing: 'border-box' }} />
        <Label x={1400} y={420} start={L(scene, 2, 0.75)} size={60} color={VIO}>15 ways</Label>
      </Win>
      <Ball id="Eve" from={P6.Eve} to={box} start={l3 + 4} />
      <Ball id="Fay" from={P6.Fay} to={box2} start={l3 + 4} />
      <Mini x={1000} y={535} k={0} start={L(scene, 3, 0.25)} />
      <Mini x={1210} y={535} k={1} start={L(scene, 3, 0.4)} />
      <Mini x={1420} y={535} k={2} start={L(scene, 3, 0.55)} />
      <EqSplit x={1000} y={705} parts={[[T`15\times3`, L(scene, 3, 0.55)], [T`=45`, L(scene, 3, 0.85)]]} size={62} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const arrows: Arr[] = [pair('Ann', 'Bo', 6), pair('Cal', 'Dee', 22), pair('Eve', 'Fay', 38)];
  const l2 = L(scene, 1);
  const dots = (x: number, n: number, hi: number) =>
    Array.from({ length: n }, (_, i) => <div key={i} style={{ position: 'absolute', left: x + i * 44, top: 540, width: 28, height: 28, borderRadius: 14, background: i === hi ? OK : '#cfd4e0' }} />);
  return (
    <>
      <Fig arrows={arrows} />
      <EqSplit x={1000} y={170} parts={[[T`\left(\dfrac{1}{25}\right)^{3}`, L(scene, 0, 0.25)], [T`=\dfrac{1}{15{,}625}`, L(scene, 0, 0.7)]]} size={64} />
      <Win from={l2} to={INF}>
        <Chip x={1000} y={400} start={l2 + 6} color={VIO} size={36}>Ann: 5 ways</Chip>
        <Chip x={1300} y={400} start={L(scene, 1, 0.4)} color={VIO} size={36}>next: 3 ways</Chip>
        <Chip x={1600} y={400} start={L(scene, 1, 0.65)} color={VIO} size={36}>last: 1 way</Chip>
        <Win from={l2 + 6}>{dots(1010, 5, 2)}</Win>
        <Win from={L(scene, 1, 0.4)}>{dots(1310, 3, 1)}</Win>
        <Win from={L(scene, 1, 0.65)}>{dots(1610, 1, 0)}</Win>
        <EqSplit x={1000} y={640} parts={[[T`5\times3\times1`, L(scene, 1, 0.7)], [T`=15`, L(scene, 1, 0.9)]]} size={66} />
      </Win>
    </>
  );
};

const TCOL = [1000, 1070, 1270, 1420, 1650];
const IE: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 1), l3 = L(scene, 2);
  const rows = [
    { sign: '−', sc: RED, sets: '1 pair', n: '15', each: T`\dfrac{1}{25}`, tot: T`\dfrac{15}{25}`, simp: T`\dfrac{3}{5}`, t: L(scene, 0, 0.3), t2: L(scene, 2, 0.15) },
    { sign: '+', sc: OK, sets: '2 pairs', n: '45', each: T`\dfrac{1}{625}`, tot: T`\dfrac{45}{625}`, simp: T`\dfrac{9}{125}`, t: L(scene, 0, 0.55), t2: L(scene, 2, 0.45) },
    { sign: '−', sc: RED, sets: '3 pairs', n: '15', each: T`\dfrac{1}{15625}`, tot: T`\dfrac{15}{15625}`, simp: T`\dfrac{3}{3125}`, t: L(scene, 0, 0.75), t2: L(scene, 2, 0.75) },
  ];
  const pairs3: Arr[] = [pair('Ann', 'Bo', l2 + 4), pair('Cal', 'Dee', l2 + 10), pair('Eve', 'Fay', l2 + 16)];
  const cell = (x: number, y: number, w: number, node: React.ReactNode, s: number, e = INF) => (
    <Win from={s} to={e}><div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{node}</div></Win>
  );
  const table = (
    <>
      {['pairs', 'count', 'each', 'total'].map((h, i) => <Label key={h} x={TCOL[i + 1]} y={105} start={4} size={34} color={C.muted}>{h}</Label>)}
      {rows.map((r, i) => {
        const y = 195 + i * 160;
        return (
          <React.Fragment key={i}>
            {cell(TCOL[0], y, 60, <span style={{ fontSize: 70, fontWeight: 900, color: r.sc }}>{r.sign}</span>, r.t)}
            {cell(TCOL[1], y, 190, <span style={{ fontSize: 42, fontWeight: 800 }}>{r.sets}</span>, r.t)}
            {cell(TCOL[2], y, 120, <Tex tex={r.n} size={54} />, r.t + 4)}
            {cell(TCOL[3], y, 210, <Tex tex={r.each} size={54} />, r.t + 8)}
            {cell(TCOL[4], y, 240, <Tex tex={r.tot} size={54} />, r.t + 12, r.t2)}
            {cell(TCOL[4], y, 240, <Tex tex={r.simp} size={54} color={OK} />, r.t2)}
          </React.Fragment>
        );
      })}
      <EqSplit x={1000} y={680} parts={[[T`P=1-\dfrac{15}{25}+\dfrac{45}{625}-\dfrac{15}{15625}`, L(scene, 0, 0.92)]]} size={52} end={L(scene, 2, 0.85)} />
      <EqSplit x={1000} y={680} parts={[[T`P=1-\dfrac{3}{5}+\dfrac{9}{125}-\dfrac{3}{3125}`, L(scene, 2, 0.85)]]} size={52} />
    </>
  );
  return (
    <>
      <Fig arrows={pairs3} />
      <Win from={0} to={l2}>{table}</Win>
      <Win from={l2} to={l3}>
        <Label x={1000} y={170} start={l2 + 10} size={56} color={RED}>3 single pairs: −3</Label>
        <Label x={1000} y={300} start={L(scene, 1, 0.45)} size={56} color={OK}>3 double picks: +3</Label>
        <Eq x={1000} y={430} start={L(scene, 1, 0.7)} tex={T`-3+3=0`} size={80} />
        <Chip x={1000} y={600} start={L(scene, 1, 0.85)} color={RED} size={52}>so subtract once more</Chip>
      </Win>
      <Win from={l3} to={INF}>{table}</Win>
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = L(scene, 4), l4 = L(scene, 3);
  const bp = L(scene, 3, 0.8);
  const fill = ease(f, l5 + 20, 24) * 0.471;
  return (
    <>
      <ChipRow x={1000} y={110} start={0} okFrom={L(scene, 3, 0.9)} />
      <Win from={0} to={l5}>
        <EqSplit x={80} y={150} parts={[[T`1-\dfrac{3}{5}+\dfrac{9}{125}-\dfrac{3}{3125}`, 6]]} size={54} />
        <EqSplit x={80} y={310} parts={[[T`=\dfrac{3125-1875+225-3}{3125}`, L(scene, 0, 0.45)]]} size={54} />
        <EqSplit x={80} y={480} parts={[[T`\underline{3125-1875}=1250`, L(scene, 1, 0.55)]]} size={58} />
        <EqSplit x={80} y={580} parts={[[T`1250+225-3`, L(scene, 2, 0.1)], [T`=1472`, L(scene, 2, 0.8)]]} size={58} />
      </Win>
      {f >= bp && (
        <div style={{ position: 'absolute', left: 1000, top: 290, transform: `scale(${pop(f, bp)})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 36, padding: '8px 44px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`\dfrac{1472}{3125}`} size={84} color="#fff" />
        </div>
      )}
      <Eq x={1000} y={520} start={L(scene, 4, 0.2)} tex={T`\approx 0.471\ (47\%)`} size={72} />
      <Win from={l5 + 8}>
        <div style={{ position: 'absolute', left: 1000, top: 660, width: 860, height: 56, borderRadius: 28, background: '#e3e6ee' }} />
        <div style={{ position: 'absolute', left: 1000, top: 660, width: 860 * fill, height: 56, borderRadius: 28, background: OK }} />
        <div style={{ position: 'absolute', left: 1000 + 430 - 3, top: 638, width: 6, height: 100, background: INK }} />
        <Label x={1000 + 430} y={745} center start={l5 + 30} size={46} color={C.muted}>50%</Label>
      </Win>
    </>
  );
};

const BINS = [0, 1, 2, 3];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fills: [number, string, string][] = [
    [L(scene, 10, 0.45), '7360', OK],
    [L(scene, 8, 0.75), '7170', RED],
    [L(scene, 4, 0.85), '1080', RED],
    [L(scene, 2, 0.7), '15', RED],
  ] as [number, string, string][];
  const win = (i: number, j: number | undefined, node: React.ReactNode) => <Win from={L(scene, i)} to={j === undefined ? INF : L(scene, j)}>{node}</Win>;
  return (
    <>
      <Eq x={960} y={110} center start={L(scene, 1, 0.55)} tex={T`5^{6}=15{,}625`} size={66} />
      {BINS.map((b) => {
        const fi = fills[b];
        const x = 140 + b * 430;
        const done = f >= fi[0];
        return (
          <Win key={b} from={L(scene, 0, 0.5) + b * 5}>
            <div style={{ position: 'absolute', left: x, top: 220, width: 400, height: 200, boxSizing: 'border-box', background: C.card, border: `6px solid ${b === 0 ? OK : '#d9dde8'}`, borderRadius: 26, boxShadow: '0 6px 20px rgba(30,40,80,0.07)' }}>
              <div style={{ textAlign: 'center', marginTop: 16, fontSize: 40, fontWeight: 800, color: C.muted }}>exactly {b} {b === 1 ? 'pair' : 'pairs'}</div>
              <div style={{ textAlign: 'center', marginTop: 12, fontSize: 84, fontWeight: 900, color: done ? fi[2] : '#d0d4df', transform: done ? `scale(${0.9 + 0.1 * pop(f, fi[0])})` : undefined }}>{done ? fi[1] : '?'}</div>
            </div>
          </Win>
        );
      })}
      {win(3, 4, <>
        <EqSplit x={960} y={500} center parts={[[T`45\text{ ways}`, L(scene, 3, 0.35)], [T`\times\ 25\text{ combos}`, L(scene, 3, 0.75)]]} size={68} />
      </>)}
      {win(4, 5, <>
        <EqSplit x={960} y={470} center parts={[[T`25-1=24`, L(scene, 4, 0.2)]]} size={70} />
        <ArrowIcon x={1400} y={470} start={L(scene, 4, 0.1)} />
        <EqSplit x={960} y={620} center parts={[[T`45\times24`, L(scene, 4, 0.62)], [T`=1080`, L(scene, 4, 0.85)]]} size={70} />
      </>)}
      {win(5, 6, <>
        <EqSplit x={960} y={480} center parts={[[T`15\text{ ways}`, L(scene, 5, 0.3)], [T`\times\ 625\text{ combos}`, L(scene, 5, 0.7)]]} size={68} />
        <EqSplit x={960} y={620} center parts={[[T`5^{4}=625`, L(scene, 5, 0.75)]]} size={64} />
      </>)}
      {win(6, 7, <>
        <EqSplit x={960} y={480} center parts={[[T`6\times24`, L(scene, 6, 0.3)]]} size={72} />
        <Label x={1280} y={490} start={L(scene, 6, 0.3)} size={46} color={C.muted}>one pair</Label>
        <EqSplit x={960} y={610} center parts={[[T`3`, L(scene, 6, 0.8)]]} size={72} />
        <Label x={1280} y={620} start={L(scene, 6, 0.8)} size={46} color={C.muted}>two pairs</Label>
      </>)}
      {win(7, 8, <EqSplit x={960} y={520} center parts={[[T`625-144-3`, L(scene, 7, 0.3)], [T`=478`, L(scene, 7, 0.8)]]} size={80} />)}
      {win(8, 9, <EqSplit x={960} y={520} center parts={[[T`15\times478`, L(scene, 8, 0.2)], [T`=7170`, L(scene, 8, 0.7)]]} size={80} />)}
      {win(9, 10, <>
        <Label x={960} y={440} center start={L(scene, 9, 0.1)} size={48} color={RED}>bad outcomes</Label>
        <EqSplit x={960} y={520} center parts={[[T`7170+1080+15`, L(scene, 9, 0.2)], [T`=8265`, L(scene, 9, 0.85)]]} size={80} />
      </>)}
      {win(10, undefined, <>
        <EqSplit x={960} y={440} center parts={[[T`15{,}625-8265`, L(scene, 10, 0.1)], [T`=7360`, L(scene, 10, 0.4)]]} size={68} lastColor={OK} />
        <EqSplit x={960} y={550} center parts={[[T`\dfrac{7360\div5}{15{,}625\div5}`, L(scene, 10, 0.65)], [T`=\dfrac{1472}{3125}`, L(scene, 10, 0.85)]]} size={62} />
      </>)}
      <Chip x={960} y={745} center start={L(scene, 11, 0.3)} color={VIO} size={52} soft>use it to double-check</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const active = f < L(scene, 2) ? 3 : f < L(scene, 3) ? 0 : f < L(scene, 5) ? 2 : 4;
  const card = (i: number, j: number | undefined, h: number, node: React.ReactNode) => (
    <Win from={L(scene, i)} to={j === undefined ? INF : L(scene, j)}>
      <Card x={210} y={300} w={1500} h={h} start={L(scene, i)} />
      {node}
    </Win>
  );
  return (
    <>
      <ChipRow x={570} y={120} start={0} okFrom={0} active={active} />
      {card(0, 2, 420, <>
        <EqSplit x={960} y={325} center parts={[[T`15\times\dfrac{1}{25}=\dfrac{15}{25}`, L(scene, 0, 0.3)], [T`=\dfrac{3}{5}`, L(scene, 0, 0.7)]]} size={72} />
        <Label x={960} y={535} center start={L(scene, 0, 0.8)} size={54} color={RED}>P(at least one pair), overcounted</Label>
        <Chip x={960} y={625} center start={L(scene, 1, 0.3)} color={RED} size={46} soft>counted twice</Chip>
      </>)}
      {card(2, 3, 420, <>
        <EqSplit x={960} y={350} center parts={[[T`1-\dfrac{3}{5}`, L(scene, 2, 0.35)], [T`=\dfrac{2}{5}`, L(scene, 2, 0.7)]]} size={76} />
        <Label x={960} y={570} center start={L(scene, 2, 0.8)} size={56} color={RED}>forgot to add back</Label>
      </>)}
      {card(3, 5, 480, <>
        <EqSplit x={960} y={320} center parts={[[T`1-\dfrac{3}{5}+\dfrac{9}{125}`, L(scene, 3, 0.3)], [T`=\dfrac{59}{125}`, L(scene, 3, 0.7)]]} size={70} />
        <Label x={960} y={495} center start={L(scene, 3, 0.8)} size={54} color={RED}>forgot the triples</Label>
        <EqSplit x={960} y={590} center parts={[[T`\dfrac{59}{125}-\dfrac{1472}{3125}`, L(scene, 4, 0.2)], [T`=\dfrac{3}{3125}`, L(scene, 4, 0.7)]]} size={64} />
      </>)}
      {card(5, undefined, 420, <>
        <EqSplit x={960} y={340} center parts={[[T`1-\dfrac{1}{25}`, L(scene, 5, 0.3)], [T`=\dfrac{24}{25}`, L(scene, 5, 0.55)]]} size={70} />
        <Label x={960} y={535} center start={L(scene, 5, 0.65)} size={56} color={RED}>only ONE pair</Label>
        <Label x={960} y={630} center start={L(scene, 5, 0.85)} size={48}>we need all 15 pairs</Label>
      </>)}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig pos={P5} />
    <QCard x={1000} y={130} w={880} start={4} variant marks={[L(scene, 0, 0.6), L(scene, 0, 0.85), INF, L(scene, 1, 0.45)]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={880} start={0} variant marks={[INF, INF, INF, INF]} />
    <Countdown scene={scene} seconds={5} x={1480} y={540} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 1), l3 = L(scene, 2), l4 = L(scene, 3);
  const bp = L(scene, 3, 0.82);
  const f = useCurrentFrame();
  const slot = (x: number, k: number) => (
    <div style={{ position: 'absolute', left: x, top: 200, width: 260, height: 170, boxSizing: 'border-box', border: `6px ${k < 2 ? 'solid' : 'dashed'} ${k < 2 ? VIO : RED}`, borderRadius: 24, background: '#fff' }}>
      {k < 2 && (
        <svg width={248} height={158}>
          <line x1={64} y1={79} x2={184} y2={79} stroke={RED} strokeWidth={9} />
          <circle cx={64} cy={79} r={32} fill="#fff" stroke={INK} strokeWidth={5} />
          <circle cx={184} cy={79} r={32} fill="#fff" stroke={INK} strokeWidth={5} />
        </svg>
      )}
    </div>
  );
  return (
    <>
      <Fig pos={P5} nodeOp={{ Eve: 1 - 0.78 * ease(f, l2 + 4, 10) }} arrows={[pair('Ann', 'Bo', L(scene, 0, 0.2), { end: l2 })]} />
      <Win from={0} to={l2}>
        <EqSplit x={1000} y={130} parts={[[T`\dfrac{1}{4}\times\dfrac{1}{4}`, L(scene, 0, 0.25)], [T`=\dfrac{1}{16}`, L(scene, 0, 0.5)]]} size={66} />
        <EqSplit x={1000} y={360} parts={[[T`\dfrac{5\times4}{2}`, L(scene, 0, 0.62)], [T`=10\text{ pairs}`, L(scene, 0, 0.88)]]} size={66} />
      </Win>
      <Win from={l2} to={l3}>
        <Ball id="Eve" from={P5.Eve} to={{ x: 1060, y: 190 }} start={l2 + 4} />
        <Label x={1130} y={150} start={L(scene, 1, 0.3)} size={52} color={VIO} w={760}>left out: 5 ways</Label>
        <Mini x={1000} y={300} k={0} start={L(scene, 1, 0.5)} />
        <Mini x={1210} y={300} k={1} start={L(scene, 1, 0.6)} />
        <Mini x={1420} y={300} k={2} start={L(scene, 1, 0.7)} />
        <EqSplit x={1000} y={500} parts={[[T`5\times3`, L(scene, 1, 0.75)], [T`=15`, L(scene, 1, 0.92)]]} size={72} />
      </Win>
      <Win from={l3} to={l4}>
        {slot(1000, 0)}{slot(1300, 1)}{slot(1600, 2)}
        <XMark x={1730} y={285} start={L(scene, 2, 0.6)} size={120} />
        <Label x={1000} y={440} start={L(scene, 2, 0.2)} size={52} w={860}>3 pairs need 6 friends</Label>
        <Label x={1000} y={540} start={L(scene, 2, 0.6)} size={60} color={RED}>no triples</Label>
      </Win>
      <Win from={l4}>
        <EqSplit x={1000} y={110} parts={[[T`1-\dfrac{10}{16}+\dfrac{15}{256}`, L(scene, 3, 0.1)]]} size={62} />
        <EqSplit x={1000} y={290} parts={[[T`=\dfrac{256-160+15}{256}`, L(scene, 3, 0.45)]]} size={62} />
      </Win>
      {f >= bp && (
        <div style={{ position: 'absolute', left: 1000, top: 500, transform: `scale(${pop(f, bp)})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 36, padding: '8px 44px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`\dfrac{111}{256}`} size={84} color="#fff" />
        </div>
      )}
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={180} w={1600} h={230} start={4} color={VIO} />
    <Label x={960} y={225} center w={1500} start={8} size={62} weight={800}>Zero bad pairs? Flip it: count the bad pairs that can happen together.</Label>
    <Chip x={560} y={500} center start={L(scene, 1, 0.15)} color={RED} size={62}>− singles</Chip>
    <Chip x={960} y={500} center start={L(scene, 1, 0.32)} color={OK} size={62}>+ doubles</Chip>
    <Chip x={1380} y={500} center start={L(scene, 1, 0.5)} color={RED} size={62}>− triples</Chip>
    <Chip x={960} y={640} center start={L(scene, 1, 0.75)} color={C.muted} size={54} soft>clash = 0</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': Flip,
  'sol1-one': One,
  'sol1-overcount': Overcount,
  'sol1-share': Share,
  'sol1-two': Two,
  'sol1-three': Three,
  'sol1-ie': IE,
  'sol1-end': End,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the six friends with demo1 arrows, one red two-way arrow and a big "?". No answer, no choices.
const TC = { x: 330, y: 280, R: 205, r: 52 };
const TP: Record<string, Pt> = Object.fromEntries(NAMES.map((n, i) => {
  const a = ((-90 + 60 * i) * Math.PI) / 180;
  return [n, { x: TC.x + TC.R * Math.cos(a), y: TC.y + TC.R * Math.sin(a) }];
}));
const TArrow: React.FC<{ a: string; b: string; two?: boolean }> = ({ a, b, two }) => {
  const A = TP[a], B = TP[b];
  const len = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / len, uy = (B.y - A.y) / len;
  const cut = TC.r + 8, hl = two ? 46 : 38, hw = two ? 26 : 21;
  const col = two ? RED : GREY;
  const sx = A.x + ux * cut, sy = A.y + uy * cut, ex = B.x - ux * cut, ey = B.y - uy * cut;
  const head = (px: number, py: number, vx: number, vy: number) => (
    <polygon points={`${px},${py} ${px - vx * hl - vy * hw},${py - vy * hl + vx * hw} ${px - vx * hl + vy * hw},${py - vy * hl - vx * hw}`} fill={col} />
  );
  return (
    <>
      <line x1={sx + (two ? ux * hl * 0.5 : 0)} y1={sy + (two ? uy * hl * 0.5 : 0)} x2={ex - ux * hl * 0.5} y2={ey - uy * hl * 0.5} stroke={col} strokeWidth={two ? 20 : 12} />
      {head(ex, ey, ux, uy)}
      {two && head(sx, sy, -ux, -uy)}
    </>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="u" style={{ color: RED }}>2/5?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      {[['Ann', 'Dee'], ['Bo', 'Ann'], ['Dee', 'Bo'], ['Fay', 'Ann']].map(([a, b]) => <TArrow key={a + b} a={a} b={b} />)}
      <TArrow a="Cal" b="Eve" two />
      {NAMES.map((n) => (
        <g key={n}>
          <circle cx={TP[n].x} cy={TP[n].y} r={TC.r} fill={COL[n]} stroke="#fff" strokeWidth={6} />
          <text x={TP[n].x} y={TP[n].y + 2} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={800} fill="#fff">{n}</text>
        </g>
      ))}
      <circle cx={TC.x} cy={TC.y} r={50} fill={AMB} stroke="#fff" strokeWidth={7} />
      <text x={TC.x} y={TC.y + 4} textAnchor="middle" dominantBaseline="central" fontSize={82} fontWeight={900} fill="#fff">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
