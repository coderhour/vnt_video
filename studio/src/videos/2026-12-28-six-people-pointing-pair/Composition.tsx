import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-six-people-pointing-pair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';
const GREY = '#6e6e70';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken. */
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
/** Frame of the start of line i. */
const L = (s: Scene, i: number) => s.lines[i].from;
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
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

/** The coin: a spinning disc (never lands on a side). */
const Coin: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 42 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const sx = Math.max(0.18, Math.abs(Math.cos((f - start) / 7)));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g transform={`translate(${x} ${y}) scale(${sx * pop(f, start)} ${pop(f, start)})`}>
        <circle r={r} fill={AMB} stroke="#fff" strokeWidth={6} />
        <text y={4} textAnchor="middle" dominantBaseline="central" fontSize={58} fontWeight={900} fill="#fff">?</text>
      </g>
    </svg>
  );
};

// ---------- the people figure ----------
type Pt = { x: number; y: number };
const NAMES = ['Ann', 'Bo', 'Cal', 'Dee', 'Eve', 'Fay'];
const COL: Record<string, string> = { Ann: '#7b61ff', Bo: '#3b82f6', Cal: '#f59e0b', Dee: '#0ea5e9', Eve: '#ec4899', Fay: '#8b5cf6' };
const ring = (n: number, R: number, cx = 560, cy = 440): Record<string, Pt> =>
  Object.fromEntries(NAMES.slice(0, n).map((nm, i) => {
    const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
    return [nm, { x: Math.round(cx + R * Math.cos(a)), y: Math.round(cy + R * Math.sin(a)) }];
  }));
const P6 = ring(6, 250);
const P4: Record<string, Pt> = { Ann: { x: 560, y: 230 }, Bo: { x: 770, y: 440 }, Cal: { x: 560, y: 650 }, Dee: { x: 350, y: 440 } };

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
  const col = arr.col ?? (arr.two ? OK : GREY);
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

const R_NODE = 62;
const Fig: React.FC<{
  pos?: Record<string, Pt>; arrows?: Arr[]; keep?: string[]; dimFrom?: number; dimOp?: number; scale?: number; r?: number;
  under?: React.ReactNode; children?: React.ReactNode; nodeOp?: Record<string, number>; names?: boolean;
}> = ({ pos = P6, arrows = [], keep, dimFrom = 0, dimOp = 0.22, scale = 1, r = R_NODE, under, children, nodeOp = {}, names = true }) => {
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
              {names && <text x={q.x} y={q.y + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill="#fff">{id}</text>}
            </g>
          );
        })}
        {arrows.map((a, i) => <Arrow key={i} pos={pos} arr={a} sc={scale} cut={r + 6} />)}
        {children}
      </g>
    </svg>
  );
};

/** demo0 = no mutual pair. */
const DEMO0: [string, string][] = [['Ann', 'Dee'], ['Bo', 'Ann'], ['Cal', 'Fay'], ['Dee', 'Bo'], ['Eve', 'Cal'], ['Fay', 'Ann']];
/** demo1 = demo0 with Cal->Eve: exactly one mutual pair, Cal<->Eve (green). */
const demo1 = (start = -20, op = 1, end?: number): Arr[] => [
  { a: 'Ann', b: 'Dee', start, op, end }, { a: 'Bo', b: 'Ann', start, op, end }, { a: 'Dee', b: 'Bo', start, op, end }, { a: 'Fay', b: 'Ann', start, op, end },
  { a: 'Cal', b: 'Eve', start, two: true },
];
const pair = (a: string, b: string, start: number, extra: Partial<Arr> = {}): Arr => ({ a, b, start, two: true, ...extra });

// ---------- question card + choice chips ----------
const CH = [T`\dfrac{54}{125}`, T`\dfrac{1472}{3125}`, T`\dfrac{66}{125}`, T`\dfrac{1653}{3125}`, T`\dfrac{3}{5}`];
const ANS = 3;
const ChipRow: React.FC<{ x: number; y: number; start: number; okFrom?: number; active?: number; w?: number; center?: boolean }> = ({ x, y, start, okFrom = INF, active = -1, w, center = false }) => {
  const f = useCurrentFrame();
  const ok = f >= okFrom;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: w ? 'wrap' : 'nowrap', gap: 10, transform: center ? 'translateX(-50%)' : undefined }}>
      {CH.map((c, i) => {
        const good = ok && i === ANS;
        const bad = active === i;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 4, 10), position: 'relative', background: good ? 'rgba(33,196,93,0.14)' : C.card, border: `5px solid ${good ? OK : bad ? RED : 'transparent'}`, borderRadius: 18, padding: '16px 12px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} />
            {(good || bad) && (
              <div style={{ position: 'absolute', right: -22, top: -34, width: 52, height: 52, borderRadius: 26, background: good ? OK : RED, color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, good ? okFrom : start)})` }}>{good ? '✓' : '✗'}</div>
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
    <div style={{ ...fadeUp(f, start, 12), position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 30px', fontSize: 48, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {variant ? (
        <>Four people stand in a room. Each person points at {M(0, 'one of the other three people')}, chosen {M(1, 'at random')}, and all choices are {M(2, 'independent')}. What is the probability that {M(3, 'at least two people point at each other')}?</>
      ) : (
        <>Six people stand in a room. Each person points at {M(0, 'one of the other five people')}, chosen {M(1, 'at random')}, and all choices are {M(2, 'independent')}. What is the probability that {M(3, 'at least two people point at each other')}?</>
      )}
    </div>
  );
};

// ---------- small shared pieces ----------
const Ball: React.FC<{ id: string; from: Pt; to: Pt; start: number; dur?: number; r?: number }> = ({ id, from, to, start, dur = 24, r = R_NODE }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const x = from.x + (to.x - from.x) * p, y = from.y + (to.y - from.y) * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <circle cx={x} cy={y} r={r} fill={COL[id]} stroke="#fff" strokeWidth={4} />
      <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill="#fff">{id}</text>
    </svg>
  );
};

const MINI: [number, number][] = [[44, 44], [172, 44], [44, 146], [172, 146]];
const PAIRINGS: [number, number][][] = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const Mini: React.FC<{ x: number; y: number; k: number; start: number }> = ({ x, y, k, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }} width={240} height={190}>
      {PAIRINGS[k].map(([a, b], i) => <line key={i} x1={MINI[a][0]} y1={MINI[a][1]} x2={MINI[b][0]} y2={MINI[b][1]} stroke={OK} strokeWidth={9} strokeLinecap="round" />)}
      {MINI.map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={36} fill="#fff" stroke={INK} strokeWidth={4} />
          <text x={cx} y={cy + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={INK}>{'ABCD'[i]}</text>
        </g>
      ))}
    </svg>
  );
};

/** Two people, a two-way arrow, optionally struck out. */
const PairIcon: React.FC<{ x: number; y: number; start: number; end?: number; crossed?: boolean }> = ({ x, y, start, end = INF, crossed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }} width={260} height={110}>
      <circle cx={34} cy={55} r={30} fill="#fff" stroke={INK} strokeWidth={5} />
      <circle cx={226} cy={55} r={30} fill="#fff" stroke={INK} strokeWidth={5} />
      <line x1={82} y1={55} x2={178} y2={55} stroke={crossed ? RED : OK} strokeWidth={9} />
      <polygon points="64,55 88,41 88,69" fill={crossed ? RED : OK} />
      <polygon points="196,55 172,41 172,69" fill={crossed ? RED : OK} />
      {crossed && <path d="M 100 14 L 160 96 M 160 14 L 100 96" stroke={RED} strokeWidth={10} strokeLinecap="round" />}
    </svg>
  );
};

const chords = (): [string, string][] => {
  const o: [string, string][] = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) o.push([NAMES[i], NAMES[j]]);
  return o;
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = scene.lines[0].frames;
  const tA = wf(scene, 1, 'will two'), tB = wf(scene, 1, 'each other');
  const arrows: Arr[] = DEMO0.map(([a, b], i) => {
    const start = 10 + i * Math.round((l1 - 20) / 6);
    if (a === 'Cal') return { a, b, start, end: tA };
    if (a === 'Eve') return { a, b, start, end: tB };
    return { a, b, start };
  });
  arrows.push({ a: 'Cal', b: 'Eve', start: tA, end: tB });
  arrows.push(pair('Cal', 'Eve', tB));
  const tq = wf(scene, 1, 'coin'); // card + choices readable by frame 240
  return (
    <>
      <Fig scale={1 - 0.2 * ease(f, tq, 14)} arrows={arrows} />
      <Coin x={560} y={470} start={wf(scene, 1, 'better')} />
      <QCard x={880} y={115} w={1000} start={tq} marks={[INF, INF, INF, INF]} />
      <ChipRow x={880} y={540} start={tq} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <Fig scale={0.8} arrows={demo1()} />
      <QCard x={880} y={115} w={1000} start={-40} marks={[wf(scene, 1, 'one of the other five'), wf(scene, 1, 'at random'), wf(scene, 2, 'independent'), wf(scene, 2, 'at least two')]} />
      <ChipRow x={880} y={540} start={-40} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 1);
  const pulse = f < l2 ? 0.35 + 0.35 * Math.sin(f / 5) : 0;
  const rest = ['Bo', 'Cal', 'Dee', 'Eve', 'Fay'];
  const five = wf(scene, 1, 'five equal');
  const arrows: Arr[] = [
    ...demo1(-20, 0.4, l2).slice(0, 4),
    { a: 'Cal', b: 'Eve', start: -20, two: true, label: 'mutual pair', lo: 120, lcol: OK, ls: 56, lstart: wf(scene, 0, 'mutual pair'), lend: l2 },
    ...rest.map((b, i) => ({ a: 'Ann', b, start: five + i * 7, col: VIO, dash: true, w: 6, label: '1/5', lt: b === 'Bo' || b === 'Fay' ? 0.5 : 0.6, lo: b === 'Bo' ? -70 : b === 'Fay' ? 70 : 0, lcol: VIO, ls: 58, lstart: five + i * 7 + 8 })),
  ];
  return (
    <>
      <Fig scale={0.8} arrows={arrows}
        under={pulse > 0 && <rect x={261} y={483} width={598} height={164} rx={82} fill="none" stroke={OK} strokeWidth={8} opacity={pulse} />} />
      <Label x={1000} y={160} start={wf(scene, 0, 'two-way')} size={58} w={860}>Mutual pair = two-way arrow</Label>
      <Label x={1000} y={340} start={wf(scene, 1, 'each person')} size={58} w={860}>5 equal choices each</Label>
      <Chip x={1000} y={470} start={wf(scene, 1, 'we want')} color={OK} soft size={58}>Goal: at least 1 mutual pair</Chip>
      <Chip x={1000} y={620} start={wf(scene, 1, 'one', 0, 0, 1)} color={OK} soft size={52}>1 pair</Chip>
      <Chip x={1250} y={620} start={wf(scene, 1, 'two')} color={OK} soft size={52}>2 pairs</Chip>
      <Chip x={1530} y={620} start={wf(scene, 1, 'three')} color={OK} soft size={52}>3 pairs</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={900} start={0} marks={[INF, INF, INF, INF]} />
    <ChipRow x={60} y={600} start={0} />
    <div style={{ position: 'absolute', left: 675, top: 0 }}><Fig scale={0.56} names={false} arrows={demo1()} /></div>
    <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
  </>
);

const One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2), l3 = L(scene, 3), l5 = L(scene, 5);
  const arrows: Arr[] = [
    { a: 'Ann', b: 'Bo', start: wf(scene, 2, 'ann points'), end: l3 + 14, off: 14, col: VIO, label: '1/5', lo: 64, lcol: VIO },
    { a: 'Bo', b: 'Ann', start: wf(scene, 2, 'bo points'), end: l3 + 14, off: 14, col: VIO, label: '1/5', lo: 64, lcol: VIO },
    pair('Ann', 'Bo', wf(scene, 3, 'both happen')),
  ];
  const six = wf(scene, 4, 'six people');
  const ch = chords();
  return (
    <>
      <Fig keep={['Ann', 'Bo']} dimFrom={wf(scene, 1, 'ann')} arrows={arrows}
        under={
          <>
            {ch.map(([a, b], i) => {
              const s = six + i * 6;
              if (f < s || f >= l5) return null;
              const o = ease(f, s, 8) * (1 - ease(f, l5 - 8, 8));
              const A = P6[a], B = P6[b], k = (R_NODE + 6) / Math.hypot(B.x - A.x, B.y - A.y); // stop at the circles
              return <line key={i} x1={A.x + (B.x - A.x) * k} y1={A.y + (B.y - A.y) * k} x2={B.x - (B.x - A.x) * k} y2={B.y - (B.y - A.y) * k} stroke={INK} strokeWidth={4} opacity={0.28 * o} />;
            })}
          </>
        } />
      <Chip x={1000} y={220} start={wf(scene, 0, 'single pairs')} end={l2} color={VIO} soft size={56}>1. add single pairs</Chip>
      <Chip x={1000} y={360} start={wf(scene, 0, 'fix')} end={l2} color={VIO} soft size={56}>2. fix double counting</Chip>
      <EqSplit x={1000} y={120} parts={[[T`\dfrac{1}{5}\times\dfrac{1}{5}`, wf(scene, 3, 'both happen')], [T`=\dfrac{1}{25}`, wf(scene, 3, 'twenty-five')]]} size={56} />
      <EqSplit x={1000} y={300} parts={[[T`\dfrac{6\times5}{2}`, wf(scene, 4, 'six times')], [T`=15`, wf(scene, 4, 'fifteen')]]} size={56} />
      <Label x={1000} y={465} start={wf(scene, 4, 'over two')} size={48} color={C.muted}>÷ 2: Ann–Bo is also Bo–Ann</Label>
      <EqSplit x={1000} y={570} parts={[[T`15\times\dfrac{1}{25}`, wf(scene, 5, 'fifteen pairs')], [T`=\dfrac{15}{25}`, wf(scene, 5, 'fifteen over')]]} size={56} />
      <Label x={1000} y={745} start={wf(scene, 5, 'fifteen over')} size={48} color={RED}>first sum, not done yet</Label>
    </>
  );
};

const Overcount: SceneComponent = ({ scene }) => {
  const arrows: Arr[] = [
    pair('Ann', 'Bo', wf(scene, 0, 'mutual pairs')), pair('Cal', 'Dee', wf(scene, 0, 'pairs', 0, 8, 1)),
    { a: 'Eve', b: 'Ann', start: 34 }, { a: 'Fay', b: 'Cal', start: 46 },
  ];
  return (
    <>
      <Fig arrows={arrows} />
      <Label x={1000} y={200} start={wf(scene, 0, 'mutual pairs')} size={52}>+1 for Ann &amp; Bo</Label>
      <Label x={1000} y={300} start={wf(scene, 0, 'mutual pairs', 0, 24)} size={52}>+1 for Cal &amp; Dee</Label>
      <Chip x={1000} y={420} start={wf(scene, 0, 'counted twice')} color={RED} size={60}>counted twice!</Chip>
      <Label x={1000} y={580} start={wf(scene, 0, 'which')} size={54} w={800}>Which pairs fit together?</Label>
    </>
  );
};

const Share: SceneComponent = ({ scene }) => {
  const arrows: Arr[] = [
    pair('Ann', 'Bo', wf(scene, 0, 'ann and bo'), { col: RED }),
    pair('Ann', 'Cal', wf(scene, 0, 'ann and cal'), { col: RED }),
  ];
  const x2 = wf(scene, 1, 'one finger');
  return (
    <>
      <Fig keep={['Ann', 'Bo', 'Cal']} dimFrom={0} arrows={arrows} />
      <XMark x={668} y={378} start={x2} size={120} />
      <Label x={1000} y={200} start={x2} size={84} color={RED}>one finger only!</Label>
      <Label x={1000} y={360} start={wf(scene, 1, 'share a person')} size={56} w={860}>share a person → never together</Label>
      <EqSplit x={1000} y={540} parts={[[T`\text{chance} = 0`, wf(scene, 1, 'never')]]} size={72} />
    </>
  );
};

const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ts = [wf(scene, 0, 'ann'), wf(scene, 0, 'bo'), wf(scene, 0, 'cal'), wf(scene, 0, 'dee')];
  const one = (a: string, b: string, s: number): Arr => ({ a, b, start: s, end: wf(scene, 1, 'that\'s') + 8, off: 14, col: OK, w: 8 });
  const arrows: Arr[] = [
    one('Ann', 'Bo', ts[0]), one('Bo', 'Ann', ts[1]), one('Cal', 'Dee', ts[2]), one('Dee', 'Cal', ts[3]),
    pair('Ann', 'Bo', L(scene, 1) + 6), pair('Cal', 'Dee', L(scene, 1) + 6),
  ];
  const n = ts.filter((t) => f >= t + 8).length;
  const box: Pt = { x: 1105, y: 452 }, box2: Pt = { x: 1315, y: 452 };
  return (
    <>
      <Fig keep={['Ann', 'Bo', 'Cal', 'Dee']} dimFrom={wf(scene, 2, 'choose')} dimOp={0.2} arrows={arrows} />
      <Label x={1000} y={50} start={ts[0]} size={52} color={OK}>arrows: {n}</Label>
      <EqSplit x={1000} y={135} parts={[[T`\dfrac{1}{25}\times\dfrac{1}{25}`, wf(scene, 1, 'one over', 0, 0)], [T`=\dfrac{1}{625}`, wf(scene, 1, 'one over six')]]} size={56} />
      <Win from={wf(scene, 2, 'choose')} to={INF}>
        <Label x={1000} y={312} start={wf(scene, 2, 'left out')} size={50} color={VIO}>left out</Label>
        <div style={{ position: 'absolute', left: 1000, top: 378, width: 420, height: 148, border: `5px dashed ${VIO}`, borderRadius: 24, boxSizing: 'border-box' }} />
        <Label x={1450} y={420} start={wf(scene, 2, 'fifteen ways')} size={60} color={VIO}>15 ways</Label>
      </Win>
      <Ball id="Eve" from={P6.Eve} to={box} start={wf(scene, 2, 'choose')} />
      <Ball id="Fay" from={P6.Fay} to={box2} start={wf(scene, 2, 'choose')} />
      <Mini x={1000} y={535} k={0} start={wf(scene, 3, 'split')} />
      <Mini x={1290} y={535} k={1} start={wf(scene, 3, 'two pairs')} />
      <Mini x={1580} y={535} k={2} start={wf(scene, 3, 'three ways')} />
      <EqSplit x={1000} y={745} parts={[[T`15\times3`, wf(scene, 3, 'fifteen times')], [T`=45`, wf(scene, 3, 'forty-five')]]} size={62} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const arrows: Arr[] = [pair('Ann', 'Bo', wf(scene, 0, 'three separate')), pair('Cal', 'Dee', wf(scene, 0, 'three separate', 0, 16)), pair('Eve', 'Fay', wf(scene, 0, 'three separate', 0, 32))];
  const l1 = L(scene, 1);
  const dots = (x: number, y: number, n: number, hi: number) =>
    Array.from({ length: n }, (_, i) => <div key={i} style={{ position: 'absolute', left: x + i * 44, top: y, width: 28, height: 28, borderRadius: 14, background: i === hi ? OK : '#cfd4e0' }} />);
  const t1 = wf(scene, 1, 'ann\'s partner'), t2 = wf(scene, 1, 'next person\'s'), t3 = wf(scene, 1, 'fifteen');
  return (
    <>
      <Fig arrows={arrows} />
      <EqSplit x={1000} y={130} parts={[[T`\left(\dfrac{1}{25}\right)^{3}`, wf(scene, 0, 'three separate')], [T`=\dfrac{1}{15{,}625}`, wf(scene, 0, 'one over fifteen')]]} size={64} />
      <Win from={l1} to={INF}>
        <Chip x={1000} y={360} start={t1} color={VIO} size={48}>Ann: 5 ways</Chip>
        <Chip x={1000} y={470} start={t2} color={VIO} size={48}>next: 3 ways</Chip>
        <Chip x={1000} y={580} start={t3 - 20} color={VIO} size={48}>last: 1 way</Chip>
        <Win from={t1}>{dots(1400, 389, 5, 2)}</Win>
        <Win from={t2}>{dots(1400, 499, 3, 1)}</Win>
        <Win from={t3 - 20}>{dots(1400, 609, 1, 0)}</Win>
        <EqSplit x={1000} y={705} parts={[[T`5\times3\times1`, t2 + 20], [T`=15`, t3]]} size={66} />
      </Win>
    </>
  );
};

const IE: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1);
  const rows = [
    { word: 'singles', sign: '+', sc: OK, tex: T`15\times\dfrac{1}{25}=\dfrac{15}{25}`, t: wf(scene, 0, 'singles') },
    { word: 'doubles', sign: '−', sc: RED, tex: T`45\times\dfrac{1}{625}=\dfrac{45}{625}`, t: wf(scene, 0, 'doubles') },
    { word: 'triples', sign: '+', sc: OK, tex: T`15\times\dfrac{1}{15{,}625}=\dfrac{15}{15{,}625}`, t: wf(scene, 0, 'triples') },
  ];
  const pairs3: Arr[] = [pair('Ann', 'Bo', l1 + 4), pair('Cal', 'Dee', l1 + 10), pair('Eve', 'Fay', l1 + 16)];
  const t3 = wf(scene, 1, 'times', 0, 0, 1);
  const sw = wf(scene, 1, 'added three') - 4; // the sum stays up 2 s before the why
  return (
    <>
      <Fig arrows={pairs3} />
      <Win from={0} to={sw}>
        {rows.map((r, i) => {
          const y = 125 + i * 175;
          return (
            <React.Fragment key={i}>
              <Label x={920} y={y + 38} start={r.t} size={48} color={C.muted}>{r.word}</Label>
              <Label x={1130} y={y + 20} start={r.t} size={76} color={r.sc} weight={900}>{r.sign}</Label>
              <EqSplit x={1200} y={y} parts={[[r.tex, r.t + 6]]} size={56} />
            </React.Fragment>
          );
        })}
        <EqSplit x={920} y={675} parts={[[T`\dfrac{15}{25}-\dfrac{45}{625}+\dfrac{15}{15{,}625}`, wf(scene, 0, 'triples', 0, 12)]]} size={60} />
      </Win>
      <Win from={sw}>
        <Label x={1000} y={170} start={wf(scene, 1, 'added three')} size={56} color={OK}>added 3 times: +3</Label>
        <Label x={1000} y={300} start={wf(scene, 1, 'subtracted three')} size={56} color={RED}>subtracted 3 times: −3</Label>
        <EqSplit x={1000} y={430} parts={[[T`+3-3=0`, t3 + 4]]} size={80} />
        <Chip x={1000} y={600} start={wf(scene, 1, 'add it back')} color={OK} size={56}>add it back: +1</Chip>
      </Win>
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bp = wf(scene, 2, 'one thousand six');
  const fill = ease(f, wf(scene, 3, 'about'), 24) * 0.529;
  const row = (y: number, tex: string, s: number) => <EqSplit x={80} y={y} parts={[[tex, s]]} size={56} />;
  return (
    <>
      <ChipRow x={1000} y={128} start={0} okFrom={wf(scene, 2, 'choice')} w={880} />
      <Win from={0}>
        {row(142, T`\dfrac{15}{25}=\dfrac{15\times125}{25\times125}=\dfrac{1875}{3125}`, wf(scene, 0, 'pieces'))}
        {row(315, T`\dfrac{45}{625}=\dfrac{45\times5}{625\times5}=\dfrac{225}{3125}`, wf(scene, 0, 'over'))}
        {row(488, T`\dfrac{15}{15{,}625}=\dfrac{15\div5}{15{,}625\div5}=\dfrac{3}{3125}`, wf(scene, 0, 'three thousand'))}
        <EqSplit x={80} y={680} parts={[[T`1875-225`, wf(scene, 1, 'one thousand')], [T`{}+3`, wf(scene, 1, 'plus')], [T`=1653`, wf(scene, 1, 'one thousand six')]]} size={64} />
      </Win>
      {f >= bp && (
        <div style={{ position: 'absolute', left: 1000, top: 494, transform: `scale(${pop(f, bp)})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 36, padding: '20px 44px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`\dfrac{1653}{3125}`} size={72} color="#fff" />
        </div>
      )}
      <EqSplit x={1340} y={564} parts={[[T`\approx 0.529\ (53\%)`, wf(scene, 3, 'about')]]} size={60} />
      <Win from={wf(scene, 3, 'about')}>
        <div style={{ position: 'absolute', left: 1000, top: 738, width: 860, height: 56, borderRadius: 28, background: '#e3e6ee' }} />
        <div style={{ position: 'absolute', left: 1000, top: 738, width: 860 * fill, height: 56, borderRadius: 28, background: OK }} />
        <div style={{ position: 'absolute', left: 1000 + 430 - 3, top: 722, width: 6, height: 88, background: INK }} />
        <Label x={1000 + 430} y={803} center start={wf(scene, 3, 'a bit')} size={48} color={C.muted}>50%</Label>
      </Win>
      <Coin x={1800} y={475} start={wf(scene, 3, 'coin')} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

const BINS = [1, 2, 3];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fills: [number, string][] = [
    [wf(scene, 8, 'seven'), '7170'],
    [wf(scene, 4, 'one thousand'), '1080'],
    [wf(scene, 2, 'fifteen outcomes'), '15'],
  ];
  const win = (i: number, j: number | undefined, node: React.ReactNode) => <Win from={L(scene, i)} to={j === undefined ? INF : L(scene, j)}>{node}</Win>;
  return (
    <>
      <EqSplit x={960} y={70} center parts={[[T`5^{6}`, wf(scene, 1, 'five to')], [T`=15{,}625`, wf(scene, 1, 'fifteen thousand')]]} size={66} />
      {BINS.map((b, k) => {
        const fi = fills[k];
        const x = 130 + k * 590;
        const done = f >= fi[0];
        return (
          <Win key={b} from={wf(scene, 0, 'exactly') + k * 8}>
            <div style={{ position: 'absolute', left: x, top: 190, width: 520, height: 190, boxSizing: 'border-box', background: C.card, border: '6px solid #d9dde8', borderRadius: 26, boxShadow: '0 6px 20px rgba(30,40,80,0.07)' }}>
              <div style={{ textAlign: 'center', marginTop: 12, lineHeight: 1.2, fontSize: 48, fontWeight: 800, color: C.muted }}>exactly {b} {b === 1 ? 'pair' : 'pairs'}</div>
              <div style={{ textAlign: 'center', marginTop: 4, lineHeight: 1.1, fontSize: 84, fontWeight: 900, color: done ? OK : '#d0d4df', transform: done ? `scale(${0.9 + 0.1 * pop(f, fi[0])})` : undefined }}>{done ? fi[1] : '?'}</div>
            </div>
          </Win>
        );
      })}
      {win(3, 4, <>
        <EqSplit x={960} y={480} center parts={[[T`45\text{ ways}`, wf(scene, 3, 'forty-five')]]} size={68} />
        <EqSplit x={960} y={610} center parts={[[T`\text{other two: }5\times5`, wf(scene, 3, 'have')], [T`=25`, wf(scene, 3, 'twenty-five')]]} size={68} />
      </>)}
      {win(4, 5, <>
        <EqSplit x={960} y={450} center parts={[[T`25-1=24`, wf(scene, 4, 'twenty-four')]]} size={70} />
        <PairIcon x={1400} y={450} start={wf(scene, 4, 'take away')} crossed />
        <EqSplit x={960} y={600} center parts={[[T`45\times24`, wf(scene, 4, 'forty-five')], [T`=1080`, wf(scene, 4, 'one thousand')]]} size={70} />
      </>)}
      {win(5, 6, <>
        <EqSplit x={960} y={470} center parts={[[T`15\text{ ways}`, wf(scene, 5, 'fifteen ways')]]} size={68} />
        <EqSplit x={960} y={600} center parts={[[T`\text{other four: }5^{4}`, wf(scene, 5, 'other four')], [T`=625`, wf(scene, 5, 'six hundred')]]} size={64} />
        <Label x={960} y={740} center start={wf(scene, 5, 'combos')} size={48} color={C.muted}>they may point at the pair too</Label>
      </>)}
      {win(6, 7, <>
        <EqSplit x={960} y={470} center parts={[[T`6\times24`, wf(scene, 6, 'six times')], [T`=144`, wf(scene, 6, 'one pair')]]} size={72} />
        <Label x={1330} y={480} start={wf(scene, 6, 'one pair')} size={48} color={C.muted}>one pair</Label>
        <EqSplit x={960} y={600} center parts={[[T`3`, wf(scene, 6, 'three')]]} size={72} />
        <Label x={1330} y={610} start={wf(scene, 6, 'three')} size={48} color={C.muted}>two pairs</Label>
        <Label x={960} y={745} center start={wf(scene, 6, 'six times')} size={48} color={C.muted}>4 × 3 ÷ 2 = 6 pairs, and 25 − 1 = 24 for the other two</Label>
      </>)}
      {win(7, 8, <EqSplit x={960} y={520} center parts={[[T`625`, wf(scene, 7, 'six hundred')], [T`{}-144`, wf(scene, 7, 'minus')], [T`{}-3`, wf(scene, 7, 'minus', 0, 0, 1)], [T`=478`, wf(scene, 7, 'four hundred')]]} size={80} />)}
      {win(8, 9, <EqSplit x={960} y={520} center parts={[[T`15\times478`, wf(scene, 8, 'times')], [T`=7170`, wf(scene, 8, 'seven thousand')]]} size={80} />)}
      {win(9, 10, <EqSplit x={960} y={520} center parts={[[T`7170`, wf(scene, 9, 'seven thousand')], [T`{}+1080`, wf(scene, 9, 'plus')], [T`{}+15`, wf(scene, 9, 'plus', 0, 0, 1)], [T`=8265`, wf(scene, 9, 'eight thousand')]]} size={80} />)}
      {win(10, undefined, <>
        <EqSplit x={960} y={450} center parts={[[T`\dfrac{8265}{15{,}625}`, wf(scene, 10, 'put that')], [T`=\dfrac{8265\div5}{15{,}625\div5}`, wf(scene, 10, 'divide')], [T`=\dfrac{1653}{3125}`, wf(scene, 10, 'the same')]]} size={64} lastColor={OK} />
      </>)}
      <Chip x={960} y={690} center start={wf(scene, 11, 'double-check')} color={VIO} size={52} soft>good for double-checking</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const active = f < L(scene, 1) ? 4 : f < L(scene, 3) ? 2 : f < L(scene, 5) ? 0 : 1;
  const card = (i: number, j: number | undefined, h: number, node: React.ReactNode) => (
    <Win from={L(scene, i)} to={j === undefined ? INF : L(scene, j)}>
      <Card x={210} y={290} w={1500} h={h} start={L(scene, i)} />
      {node}
    </Win>
  );
  return (
    <>
      <ChipRow x={960} y={110} center start={0} okFrom={0} active={active} />
      {card(0, 1, 420, <>
        <EqSplit x={960} y={340} center parts={[[T`\dfrac{15}{25}`, wf(scene, 0, 'choice')], [T`=\dfrac{3}{5}`, wf(scene, 0, 'three over')]]} size={76} />
        <Label x={960} y={580} center start={wf(scene, 0, 'never')} size={54} color={RED}>the double counting stays</Label>
      </>)}
      {card(1, 2, 420, <>
        <EqSplit x={260} y={350} parts={[[T`\dfrac{3}{5}-\dfrac{9}{125}`, wf(scene, 1, 'choice')], [T`=\dfrac{66}{125}`, wf(scene, 1, 'sixty-six')]]} size={62} />
        <EqSplit x={1090} y={358} parts={[[T`\dfrac{45}{625}=\dfrac{9}{125}`, wf(scene, 1, 'subtracts')]]} size={56} color={C.muted} />
        <Label x={960} y={580} center start={wf(scene, 1, 'skips')} size={54} color={RED}>skips the triples</Label>
      </>)}
      {card(2, 3, 420, <>
        <EqSplit x={960} y={340} center parts={[[T`\dfrac{1653}{3125}-\dfrac{1650}{3125}`, wf(scene, 2, 'misses')], [T`=\dfrac{3}{3125}`, wf(scene, 2, 'three over')]]} size={64} />
        <Label x={960} y={560} center start={wf(scene, 2, 'tiny')} size={56} color={RED}>tiny, but still wrong</Label>
      </>)}
      {card(3, 5, 540, <>
        <EqSplit x={250} y={325} parts={[[T`\dfrac{15}{25}-\dfrac{105}{625}`, wf(scene, 3, 'choice')], [T`=\dfrac{54}{125}`, wf(scene, 3, 'fifty')]]} size={60} />
        <EqSplit x={250} y={520} parts={[[T`\dfrac{105}{625}=\dfrac{21}{125}`, wf(scene, 3, 'subtracted')]]} size={56} color={C.muted} />
        <EqSplit x={1060} y={325} parts={[[T`\dfrac{15\times14}{2}=105`, wf(scene, 3, 'one hundred five')]]} size={60} />
        <EqSplit x={1060} y={505} parts={[[T`105-45`, wf(scene, 4, 'sixty')], [T`=60`, wf(scene, 4, 'sixty')]]} size={60} lastColor={RED} />
        <Label x={1040} y={680} start={wf(scene, 4, 'share')} size={48} color={RED}>share a person</Label>
        <Win from={wf(scene, 4, 'sixty')}>
          <svg style={{ position: 'absolute', left: 1400, top: 598, overflow: 'visible' }} width={300} height={220}>
            {[[60, 110], [230, 40], [230, 180]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={40} fill="#fff" stroke={INK} strokeWidth={5} />)}
            {['Ann', 'Bo', 'Cal'].map((n, i) => { const [cx, cy] = [[60, 110], [230, 40], [230, 180]][i]; return <text key={n} x={cx} y={cy + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={INK}>{'ABC'[i]}</text>; })}
            <line x1={104} y1={96} x2={178} y2={58} stroke={RED} strokeWidth={8} /><polygon points="190,52 168,50 178,70" fill={RED} />
            <line x1={104} y1={124} x2={178} y2={162} stroke={RED} strokeWidth={8} /><polygon points="190,168 168,170 178,150" fill={RED} />
          </svg>
        </Win>
      </>)}
      {card(5, undefined, 300, <>
        <Fig scale={0.38} names={false} r={R_NODE} arrows={DEMO0.map(([a, b]) => ({ a, b, start: wf(scene, 5, 'the opposite') }))} />
        <EqSplit x={760} y={312} parts={[[T`\dfrac{1472}{3125}`, wf(scene, 5, 'one thousand four')], [T`{}+\dfrac{1653}{3125}=1`, wf(scene, 5, 'the opposite')]]} size={60} />
        <Label x={760} y={492} start={wf(scene, 5, 'no two')} size={56} color={RED}>no mutual pair</Label>
      </>)}
    </>
  );
};

const VAR_DEMO: [string, string][] = [['Ann', 'Bo'], ['Bo', 'Cal'], ['Cal', 'Dee'], ['Dee', 'Ann']];
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number) => wf(scene, 0, 'four people') + i * 10;
  return (
    <>
      <Fig pos={P4} arrows={VAR_DEMO.map(([a, b], i) => ({ a, b, start: s(i) }))} />
      <QCard x={1000} y={115} w={880} start={4} variant marks={[wf(scene, 0, 'one of the other three'), wf(scene, 0, 'at random'), INF, wf(scene, 1, 'at least')]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={880} start={0} variant marks={[INF, INF, INF, INF]} />
    <div style={{ position: 'absolute', left: 630, top: 0 }}><Fig pos={P4} scale={0.6} names={false} arrows={VAR_DEMO.map(([a, b]) => ({ a, b, start: -20 }))} /></div>
    <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  // the switches wait so every result stays up about 2 s
  const l1 = wf(scene, 1, 'split'), l2 = wf(scene, 2, 'people'), l3 = L(scene, 3);
  const slot = (x: number, k: number) => (
    <div style={{ position: 'absolute', left: x, top: 200, width: 260, height: 170, boxSizing: 'border-box', border: `6px ${k < 2 ? 'solid' : 'dashed'} ${k < 2 ? VIO : RED}`, borderRadius: 24, background: '#fff' }}>
      {k < 2 && (
        <svg width={248} height={158}>
          <line x1={64} y1={79} x2={184} y2={79} stroke={OK} strokeWidth={9} />
          <circle cx={64} cy={79} r={32} fill="#fff" stroke={INK} strokeWidth={5} />
          <circle cx={184} cy={79} r={32} fill="#fff" stroke={INK} strokeWidth={5} />
        </svg>
      )}
    </div>
  );
  return (
    <>
      <Fig pos={P4} arrows={[pair('Ann', 'Bo', wf(scene, 0, 'one pair'), { end: l3 }), pair('Cal', 'Dee', wf(scene, 1, 'two separate'), { end: l3 })]} />
      <Win from={0} to={l1}>
        <EqSplit x={1000} y={130} parts={[[T`\dfrac{1}{3}\times\dfrac{1}{3}`, wf(scene, 0, 'one over three')], [T`=\dfrac{1}{9}`, wf(scene, 0, 'one over nine')]]} size={66} />
        <EqSplit x={1000} y={360} parts={[[T`\dfrac{4\times3}{2}`, wf(scene, 0, 'there are')], [T`=6\text{ pairs}`, wf(scene, 0, 'six pairs')]]} size={66} />
      </Win>
      <Win from={l1} to={l2}>
        <Mini x={1000} y={115} k={0} start={wf(scene, 1, 'three ways')} />
        <Mini x={1290} y={115} k={1} start={wf(scene, 1, 'three ways', 0, 16)} />
        <Mini x={1580} y={115} k={2} start={wf(scene, 1, 'three ways', 0, 32)} />
        <EqSplit x={1000} y={355} parts={[[T`\dfrac{1}{9}\times\dfrac{1}{9}`, wf(scene, 1, 'each with')], [T`=\dfrac{1}{81}`, wf(scene, 1, 'eighty-one')]]} size={66} />
      </Win>
      <EqSplit x={1000} y={650} end={l3} parts={[[T`3\times\dfrac{1}{81}=\dfrac{3}{81}`, wf(scene, 1, 'eighty-one', 0, 16)]]} size={66} />
      <Win from={l2} to={l3}>
        {slot(1000, 0)}{slot(1300, 1)}{slot(1600, 2)}
        <XMark x={1730} y={285} start={wf(scene, 2, 'no triples')} size={120} />
        <Label x={1000} y={440} start={l2} size={52} w={860}>3 pairs need 6 people</Label>
        <Label x={1000} y={540} start={wf(scene, 2, 'no triples')} size={60} color={RED}>no triples</Label>
      </Win>
      <Win from={l3}>
        <EqSplit x={1000} y={130} parts={[[T`\dfrac{6}{9}`, wf(scene, 3, 'six over')], [T`=\dfrac{54}{81}`, wf(scene, 3, 'fifty-four')]]} size={56} />
        <EqSplit x={1000} y={320} parts={[[T`\dfrac{54}{81}-\dfrac{3}{81}`, wf(scene, 3, 'take away')], [T`=\dfrac{51}{81}`, wf(scene, 3, 'fifty-one')]]} size={56} />
        <EqSplit x={1000} y={510} parts={[[T`\dfrac{51\div3}{81\div3}`, wf(scene, 4, 'divide')], [T`=\dfrac{17}{27}`, wf(scene, 4, 'seventeen')]]} size={56} />
      </Win>
      <Badge at={wf(scene, 4, 'seventeen')} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};
const Badge: React.FC<{ at: number }> = ({ at: s }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <div style={{ position: 'absolute', left: 1580, top: 475, transform: `scale(${pop(f, s)})`, transformOrigin: '0 50%', background: OK, color: '#fff', borderRadius: 36, padding: '20px 44px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <Tex tex={T`\dfrac{17}{27}`} size={72} color="#fff" />
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={180} w={1600} h={230} start={4} color={VIO} />
    <Label x={960} y={225} center w={1500} start={8} size={62} weight={800}>At least one pair? Add the pairs, then fix what is counted twice.</Label>
    <Chip x={560} y={500} center start={wf(scene, 1, 'singles')} color={OK} size={62}>+ singles</Chip>
    <Chip x={960} y={500} center start={wf(scene, 1, 'doubles')} color={RED} size={62}>− doubles</Chip>
    <Chip x={1355} y={500} center start={wf(scene, 1, 'triples')} color={OK} size={62}>+ triples</Chip>
    <Chip x={960} y={640} center start={wf(scene, 1, 'combos')} color={C.muted} size={54} soft>share a person = 0</Chip>
    <SignOff start={L(scene, 2) + 3} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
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

// YouTube thumbnail (`<slug>-thumb`): the six people with demo1 arrows, one green two-way arrow and a big "?". No answer, no choices.
const TC = { x: 330, y: 280, R: 205, r: 52 };
const TP: Record<string, Pt> = Object.fromEntries(NAMES.map((n, i) => {
  const a = ((-90 + 60 * i) * Math.PI) / 180;
  return [n, { x: TC.x + TC.R * Math.cos(a), y: TC.y + TC.R * Math.sin(a) }];
}));
const TArrow: React.FC<{ a: string; b: string; two?: boolean }> = ({ a, b, two }) => {
  const A = TP[a], B = TP[b];
  const len = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / len, uy = (B.y - A.y) / len;
  const cut = TC.r + 8, hl = two ? 46 : 38, hw = two ? 26 : 21;
  const col = two ? OK : GREY;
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
  <ThumbFrame chip="AMC 10 Practice" lines={['Beat a Coin', <span key="u" style={{ color: RED }}>Flip?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      {[['Ann', 'Dee'], ['Bo', 'Ann'], ['Dee', 'Bo'], ['Fay', 'Ann']].map(([a, b]) => <TArrow key={a + b} a={a} b={b} />)}
      <TArrow a="Cal" b="Eve" two />
      {NAMES.map((n) => (
        <g key={n}>
          <circle cx={TP[n].x} cy={TP[n].y} r={TC.r} fill={COL[n]} stroke="#fff" strokeWidth={6} />
          <text x={TP[n].x} y={TP[n].y + 2} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={800} fill="#fff">{n}</text>
        </g>
      ))}
      <circle cx={TC.x} cy={TC.y + 10} r={50} fill={AMB} stroke="#fff" strokeWidth={7} />
      <text x={TC.x} y={TC.y + 14} textAnchor="middle" dominantBaseline="central" fontSize={82} fontWeight={900} fill="#fff">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
