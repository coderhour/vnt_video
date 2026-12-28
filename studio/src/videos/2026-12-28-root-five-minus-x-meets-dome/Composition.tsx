import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-root-five-minus-x-meets-dome';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // dome / right side: y = 5 - x^2
const VIO = C.violet; // root curve / mirror curve / left side
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const BLU = C.blue;
const AMB = C.amber;

const EQ = T`\sqrt{5-x}=5-x^2`;
const VARQ = T`\sqrt{1-x}=1-x^2`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase, `nth` = which occurrence. Throws if absent. */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, center = false, children }) => {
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

/** check / cross disc, centred on (x, y). */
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

/** "sqrt is never negative" note, pinned top right (under the badge) from `appear`; `move` > appear animates it from the middle spot. */
const PIN = { x: 780, y: 24 };
const PinNote: React.FC<{ appear: number; move?: number; midX?: number; midY?: number; tex?: string }> = ({ appear, move = appear, midX = 960, midY = 500, tex = T`\sqrt{\;\;}\ \ge 0` }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  const m = ease(f, move, 18);
  const x = midX + (PIN.x - midX) * m;
  const y = midY + (PIN.y - midY) * m;
  const sc = 1.25 - 0.25 * m;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${m < 1 ? '-50%' : '0'}) scale(${sc * pop(f, appear)})`, transformOrigin: m < 1 ? '50% 50%' : '0 0', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 999, padding: '4px 30px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={56} color={VIO} />
    </div>
  );
};
const YPIN = T`y\ge0`;

// ---------- choices (counts) ----------
const NUMS = ['0', '1', '2', '3', '4'];
const Choices: React.FC<{ x: number; y: number; w: number; show: (i: number) => number; hl?: (i: number) => number; size?: number; gap?: number }> = ({ x, y, w, show, hl = () => INF, size = 72, gap = 30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap }}>
      {NUMS.map((c, i) => {
        const h = ease(f, hl(i), 14);
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: h > 0 ? `rgba(123,97,255,${0.1 * h})` : C.card, border: `4px solid rgba(123,97,255,${h})`, borderRadius: 18, padding: '8px 26px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: MUT, fontSize: 48, marginRight: 16 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the plane ----------
type Cfg = { ox: number; oy: number; sc: number; x0: number; x1: number; y0: number; y1: number; id: string };
const PX = (c: Cfg, x: number) => c.ox + x * c.sc;
const PY = (c: Cfg, y: number) => c.oy - y * c.sc;
const samp = (n: number, a: number, b: number, g: (t: number) => [number, number]) => Array.from({ length: n + 1 }, (_, i) => g(a + ((b - a) * i) / n));
const domeAt = (t: number) => 5 - t * t;
const rootAt = (t: number) => Math.sqrt(5 - t);

const Axes: React.FC<{ c: Cfg; nums?: number[]; labels?: boolean }> = ({ c, nums = [], labels = true }) => {
  const xs: number[] = [];
  for (let t = Math.ceil(c.x0); t <= c.x1; t++) xs.push(t);
  const ys: number[] = [];
  for (let t = Math.ceil(c.y0); t <= c.y1; t++) ys.push(t);
  return (
    <g>
      <defs>
        <clipPath id={c.id}><rect x={PX(c, c.x0)} y={PY(c, c.y1)} width={(c.x1 - c.x0) * c.sc} height={(c.y1 - c.y0) * c.sc} /></clipPath>
      </defs>
      <rect x={PX(c, c.x0)} y={PY(c, c.y1)} width={(c.x1 - c.x0) * c.sc} height={(c.y1 - c.y0) * c.sc} fill="#fff" />
      {xs.map((t) => <line key={`x${t}`} x1={PX(c, t)} y1={PY(c, c.y0)} x2={PX(c, t)} y2={PY(c, c.y1)} stroke={C.line} strokeWidth={2} />)}
      {ys.map((t) => <line key={`y${t}`} x1={PX(c, c.x0)} y1={PY(c, t)} x2={PX(c, c.x1)} y2={PY(c, t)} stroke={C.line} strokeWidth={2} />)}
      <g stroke="#9aa0ad" strokeWidth={3.5}>
        <line x1={PX(c, c.x0)} y1={PY(c, 0)} x2={PX(c, c.x1)} y2={PY(c, 0)} />
        <line x1={PX(c, 0)} y1={PY(c, c.y0)} x2={PX(c, 0)} y2={PY(c, c.y1)} />
      </g>
      {labels && (
        <g fontSize={48} fontWeight={800} fill={MUT} fontFamily="Nunito, sans-serif" fontStyle="italic">
          <text x={PX(c, c.x1) - 8} y={PY(c, 0) + 50} textAnchor="end">x</text>
          <text x={PX(c, 0) - 14} y={PY(c, 5) + 72} textAnchor="end">y</text>
        </g>
      )}
      {nums.map((t) => (
        <text key={t} x={PX(c, t) + (t === -2 ? 12 : 0)} y={PY(c, 0) + 66} fontSize={48} fontWeight={800} fill={MUT} fontFamily="Nunito, sans-serif" textAnchor="middle">{t < 0 ? `\u2212${-t}` : t}</text>
      ))}
    </g>
  );
};

const Curve: React.FC<{ c: Cfg; pts: [number, number][]; p?: number; color: string; w?: number; dash?: string; op?: number }> = ({ c, pts, p = 1, color, w = 8, dash, op = 1 }) => {
  const n = Math.max(0, Math.round((pts.length - 1) * p));
  if (p <= 0) return null;
  const d = pts.slice(0, n + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${PX(c, x).toFixed(1)},${PY(c, y).toFixed(1)}`).join(' ');
  return <path d={d} clipPath={`url(#${c.id})`} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;
};

const Strip: React.FC<{ c: Cfg; xa: number; xb: number; start: number; end?: number; color?: string }> = ({ c, xa, xb, start, end = INF, color = BLU }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = Math.max(xa, c.x0), b = Math.min(xb, c.x1);
  return <rect x={PX(c, a)} y={PY(c, c.y1)} width={(b - a) * c.sc} height={(c.y1 - c.y0) * c.sc} fill={color} opacity={0.2 * fade(f, start, end)} />;
};

const Band: React.FC<{ c: Cfg; xa: number; xb: number; ya: number; yb: number; start: number; end?: number; color: string }> = ({ c, xa, xb, ya, yb, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <rect x={PX(c, xa)} y={PY(c, yb)} width={(xb - xa) * c.sc} height={(yb - ya) * c.sc} fill={color} opacity={0.55 * fade(f, start, end)} />;
};

/** Arrow in plane coordinates. */
const PArrow: React.FC<{ c: Cfg; a: [number, number]; b: [number, number]; start: number; end?: number; color: string }> = ({ c, a, b, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1, x2, y2] = [PX(c, a[0]), PY(c, a[1]), PX(c, b[0]), PY(c, b[1])];
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hd = (a2: number) => `${x2 - 26 * Math.cos(ang + a2)},${y2 - 26 * Math.sin(ang + a2)}`;
  return (
    <g opacity={fade(f, start, end) * ease(f, start, 10)} stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polyline points={`${hd(0.5)} ${x2},${y2} ${hd(-0.5)}`} />
    </g>
  );
};

type DotMode = 'n' | 'ok' | 'bad';
const PDot: React.FC<{ c: Cfg; at: [number, number]; start: number; mode?: DotMode; q?: boolean; r?: number; color?: string }> = ({ c, at: [x, y], start, mode = 'n', q = false, r = 16, color = '#333' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <g transform={`translate(${PX(c, x)},${PY(c, y)}) scale(${s})`}>
      {mode === 'n' ? (
        <>
          <circle r={q ? 24 : r} fill={q ? '#9aa0ad' : color} stroke="#fff" strokeWidth={4} />
          {q && <text y={11} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>}
        </>
      ) : (
        <>
          <circle r={27} fill={mode === 'ok' ? OK : RED} stroke="#fff" strokeWidth={4} />
          {mode === 'ok' ? <path d="M-12 1 L-4 9 L12 -9" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
        </>
      )}
    </g>
  );
};

// solution 1 plane: x -3.4..5.4, y -4.5..5.6, 72 px per unit
const C1: Cfg = { ox: 305, oy: 523, sc: 72, x0: -3.4, x1: 5.4, y0: -4.5, y1: 5.6, id: 'c1' };
const DOME1 = samp(120, C1.x0, C1.x1, (t) => [t, domeAt(t)]);
const ROOT1 = samp(120, C1.x0, 5, (t) => [t, rootAt(t)]);
// the two crossings, from the formulas of Solution 2
const R21 = (-1 + Math.sqrt(21)) / 2; // y = x
const R17 = (1 - Math.sqrt(17)) / 2; // y = 1 - x
const CROSS_R: [number, number] = [R21, R21];
const CROSS_L: [number, number] = [R17, 1 - R17];
const R21M = (-1 - Math.sqrt(21)) / 2;
const R17P = (1 + Math.sqrt(17)) / 2;
const LOW_A: [number, number] = [R21M, R21M];
const LOW_B: [number, number] = [R17P, 1 - R17P];

// ---------- question card (the intro ends on it, the question scene lights it up) ----------
const QCard: React.FC<{ hq?: number; hs?: number; hl?: (i: number) => number }> = ({ hq = 0, hs = 0, hl }) => {
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 960, top: 160, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <div style={{ borderRadius: 24, padding: '4px 36px', background: `rgba(123,97,255,${0.12 * hs})`, border: `5px solid rgba(123,97,255,${hs})` }}>
          <Tex tex={EQ} size={104} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 370, width: 1800, textAlign: 'center', fontSize: 58, fontWeight: 700, whiteSpace: 'nowrap' }}>
        <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${hq * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px', fontWeight: hq > 0 ? 900 : 700 }}>How many real numbers <Tex tex="x" size={62} /></span>{' '}
        make it true?
      </div>
      <Choices x={60} y={560} w={1800} show={() => -30} hl={hl} size={76} gap={36} />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t4 = w(0, 'four');
  const tCard = at(scene, 1, 0) + 97; // the voice has ended: card and choices are up by frame 240
  return (
    <>
      <Win from={-10} to={tCard}>
      <E x={960} y={150} tex={EQ} start={-10} size={104} center />
      <Arrow x1={960} y1={330} x2={960} y2={430} start={w(0, 'square')} color={MUT} />
      <Label x={1020} y={350} start={w(0, 'square')} size={52} color={MUT}>square both sides</Label>
      {[0, 1, 2, 3].map((i) => {
        const wig = f >= w(1, 'guess') ? Math.sin(f / 3 + i * 1.7) * 5 : 0;
        return (
          <Chip key={i} x={960 + (i - 1.5) * 250} y={460} start={t4 + i * 3} color={MUT} soft center size={84}>
            <span style={{ display: 'inline-block', transform: `rotate(${wig}deg)` }}>?</span>
          </Chip>
        );
      })}
      <Chip x={960} y={680} start={w(1, 'how')} color={VIO} size={58} center>How many really work?</Chip>
      </Win>
      <Win from={tCard}><QCard /></Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ch = ['zero', 'one', 'two', 'three', 'four'].map((n) => w(3, n));
  return <QCard hq={ease(f, w(1, 'how'), 16)} hs={ease(f, w(2, 'the'), 16)} hl={(i) => ch[i]} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <E x={700} y={140} tex={EQ} start={4} size={96} center />
      <Chip x={500} y={390} start={w(0, 'list')} color={MUT} soft size={58} center>which <Tex tex="x" size={62} color={MUT} />?</Chip>
      <Arrow x1={720} y1={446} x2={1000} y2={446} start={w(0, 'count')} />
      <Chip x={1330} y={390} start={w(0, 'count')} color={VIO} size={58} center>how many <Tex tex="x" size={62} color="#fff" />?</Chip>
      <PinNote appear={w(1, 'never')} move={INF} midX={960} midY={620} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1180, height: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    {children}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <E x={650} y={150} tex={EQ} start={-30} size={88} center />
    <Label x={110} y={320} start={-30} size={52} w={1100}>How many real numbers <Tex tex="x" size={56} /> work?</Label>
    <Choices x={60} y={470} w={1180} show={() => -30} size={60} gap={14} />
  </Pause>
);

// ---------- solution 1: sketch and count ----------
const Sol1Curves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tDome = w(2, 'dome');
  const tRoot = w(3, 'slides');
  const dome = ease(f, tDome, 40);
  const root = ease(f, tRoot, 44);
  const tTop = w(2, 'at five', 1);
  return (
    <>
      <Ov>
        <Axes c={C1} />
        <Curve c={C1} pts={DOME1} p={dome} color={GRN} />
        <Curve c={C1} pts={ROOT1} p={root} color={VIO} />
        <PDot c={C1} at={[0, 5]} start={tTop} color={GRN} />
        <PDot c={C1} at={[5, 0]} start={w(3, 'grows')} color={VIO} />
      </Ov>
      <Label x={PX(C1, 0) + 70} y={PY(C1, 5) - 34} start={tTop} size={48} color={GRN}>(0, 5)</Label>
      <Label x={PX(C1, 5) - 150} y={PY(C1, 0) + 24} start={w(3, 'grows')} size={48} color={VIO}>(5, 0)</Label>
      <Box x={790} y={125} w={310} h={120} start={w(0, 'draw')} color={VIO} width={7} />
      <E x={945} y={132} tex={T`\sqrt{5-x}`} start={w(0, 'draw')} size={72} center color={VIO} />
      <Label x={1130} y={150} start={w(0, 'draw')} size={72} color={MUT}>=</Label>
      <Box x={1215} y={125} w={310} h={120} start={w(0, 'side')} color={GRN} width={7} />
      <E x={1370} y={145} tex={T`5-x^2`} start={w(0, 'side')} size={72} center color={GRN} />
      <Chip x={790} y={310} start={w(1, 'wherever')} color={VIO} soft size={50}>curves meet = both sides equal</Chip>
      <div style={{ position: 'absolute', left: 790, top: 450, whiteSpace: 'nowrap', ...(f >= tDome ? fadeUp(f, tDome, 12) : { opacity: 0 }) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}><div style={{ width: 70, height: 10, borderRadius: 5, background: GRN }} /><Tex tex={T`y=5-x^2`} size={64} color={GRN} /></div>
      </div>
      <div style={{ position: 'absolute', left: 790, top: 570, whiteSpace: 'nowrap', ...(f >= tRoot ? fadeUp(f, tRoot, 12) : { opacity: 0 }) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}><div style={{ width: 70, height: 10, borderRadius: 5, background: VIO }} /><Tex tex={T`y=\sqrt{5-x}`} size={64} color={VIO} /></div>
      </div>
    </>
  );
};

// ---------- solution 1: table ----------
const CX = [760, 900, 1150, 1570]; // table columns: x | dome | root curve | higher
const RY = [235, 340, 445, 550, 655];
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // [line, xValue, x tex, dome tex, root tex, higher]
  const rows: { i: number; x: number; xt: string; d: string; r: string; hi: 'dome' | 'root curve'; tx: number; td: number; tr: number; th: number; end: number }[] = [
    { i: 0, x: 0, xt: '0', d: '5', r: T`\sqrt5\approx2.2`, hi: 'dome', tx: w(0, 'equals zero', 1), td: w(0, 'dome is at five', 3), tr: w(0, 'root five'), th: w(0, 'root five', 0, 12), end: at(scene, 1, 0) },
    { i: 1, x: 1, xt: '1', d: '4', r: T`\sqrt4=2`, hi: 'dome', tx: w(1, 'equals one', 1), td: w(1, 'at four', 1), tr: w(1, 'at two', 1), th: w(1, 'still higher'), end: at(scene, 2, 0) },
    { i: 2, x: 2, xt: '2', d: '1', r: T`\sqrt3\approx1.7`, hi: 'root curve', tx: w(2, 'equals two', 1), td: w(2, 'at one', 1), tr: w(2, 'root three'), th: w(2, 'now'), end: at(scene, 3, 0) },
    { i: 4, x: -1, xt: '-1', d: '4', r: T`\sqrt6\approx2.4`, hi: 'dome', tx: w(4, 'negative one'), td: w(4, 'at four', 1), tr: w(4, 'root six'), th: w(4, 'dome on top'), end: at(scene, 5, 0) },
    { i: 5, x: -2, xt: '-2', d: '1', r: T`\sqrt7\approx2.6`, hi: 'root curve', tx: w(5, 'negative two'), td: w(5, 'at one', 1), tr: w(5, 'root seven'), th: w(5, 'root curve on top'), end: at(scene, 6, 0) },
  ];
  const tRight = w(3, 'between');
  const tLeft = w(6, 'between');
  return (
    <>
      <Ov>
        <Axes c={C1} />
        <Curve c={C1} pts={DOME1} color={GRN} />
        <Curve c={C1} pts={ROOT1} color={VIO} />
        <Strip c={C1} xa={1} xb={2} start={w(3, 'somewhere')} />
        <Strip c={C1} xa={-2} xb={-1} start={w(6, 'crossing')} />
        {rows.map((r, k) => {
          if (f < r.tx || f >= r.end) return null;
          const a = fade(f, r.tx, r.end);
          return (
            <g key={k} opacity={a}>
              <line x1={PX(C1, r.x)} y1={PY(C1, C1.y1)} x2={PX(C1, r.x)} y2={PY(C1, C1.y0)} stroke="#333" strokeWidth={4} strokeDasharray="10 10" />
            </g>
          );
        })}
        {rows.map((r, k) => (
          <g key={k} opacity={f < r.end ? 1 : 0}>
            <PDot c={C1} at={[r.x, domeAt(r.x)]} start={r.td} color={GRN} r={18} />
            <PDot c={C1} at={[r.x, rootAt(r.x)]} start={r.tr} color={VIO} r={18} />
          </g>
        ))}
        <PDot c={C1} at={CROSS_R} start={tRight} r={20} />
        <PDot c={C1} at={CROSS_L} start={tLeft} r={20} />
      </Ov>
      {/* header */}
      <E x={CX[0]} y={125} tex="x" start={-5} size={60} />
      <E x={CX[1]} y={125} tex={T`5-x^2`} start={-5} size={60} color={GRN} />
      <E x={CX[2]} y={125} tex={T`\sqrt{5-x}`} start={-5} size={60} color={VIO} />
      <Label x={CX[3]} y={135} start={-5} size={52} color={MUT}>higher</Label>
      <div style={{ position: 'absolute', left: 750, top: 215, width: 1110, height: 5, background: C.line }} />
      {rows.map((r, k) => (
        <div key={k}>
          <E x={CX[0]} y={RY[k]} tex={r.xt} start={r.tx} size={60} />
          <E x={CX[1]} y={RY[k]} tex={r.d} start={r.td} size={60} color={GRN} />
          <E x={CX[2]} y={RY[k]} tex={r.r} start={r.tr} size={60} color={VIO} />
          <Label x={CX[3]} y={RY[k] + 12} start={r.th} size={52} color={r.hi === 'dome' ? GRN : VIO}>{r.hi}</Label>
        </div>
      ))}
      <Chip x={760} y={748} start={tRight + 4} end={tLeft} color={OK} soft size={52}>at least 1 crossing</Chip>
      <Chip x={760} y={748} start={tLeft + 4} color={OK} soft size={52}>at least 2 crossings</Chip>
    </>
  );
};

// ---------- solution 1: count ----------
const PANEL = 780;
const Sol1Count: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i, 0);
  const panel = (i: number, region: string, a: string, ac: string, b: string, bc: string, res: string, rc: string, tr: number) => (
    <Win from={L(i)} to={L(i + 1) - 2}>
      <E x={PANEL} y={125} tex={region} start={L(i) + 4} size={80} />
      <Chip x={PANEL} y={280} start={L(i) + 14} color={ac} size={50}><Tex tex={a} size={56} color="#fff" /></Chip>
      <Chip x={PANEL} y={400} start={L(i) + 24} color={bc} size={50}><Tex tex={b} size={56} color="#fff" /></Chip>
      <Label x={PANEL} y={560} start={tr} size={76} color={rc} weight={900}>{res}</Label>
    </Win>
  );
  const t4 = w(4, 'two');
  return (
    <>
      <Ov>
        <Axes c={C1} />
        <Curve c={C1} pts={DOME1} color={GRN} />
        <Curve c={C1} pts={ROOT1} color={VIO} />
        <PDot c={C1} at={CROSS_R} start={-30} r={20} />
        <PDot c={C1} at={CROSS_L} start={-30} r={20} />
        <Strip c={C1} xa={C1.x0} xb={0} start={w(0, 'moving')} end={L(1)} />
        <PArrow c={C1} a={[-2.4, domeAt(-2.4)]} b={[-1.9, domeAt(-1.9)]} start={w(0, 'dome')} end={L(1)} color={GRN} />
        <PArrow c={C1} a={[-3.3, rootAt(-3.3)]} b={[-2.1, rootAt(-2.1)]} start={w(0, 'falls')} end={L(1)} color={VIO} />
        <Strip c={C1} xa={0} xb={1} start={w(1, 'from')} end={L(2)} />
        <Band c={C1} xa={0} xb={1} ya={4} yb={5} start={w(1, 'at least')} end={L(2)} color={GRN} />
        <Band c={C1} xa={0} xb={1} ya={2} yb={Math.sqrt(5)} start={w(1, 'at most')} end={L(2)} color={VIO} />
        <Strip c={C1} xa={1} xb={3} start={w(2, 'from')} end={L(3)} />
        <PArrow c={C1} a={[2, domeAt(2)]} b={[2.5, domeAt(2.5)]} start={w(2, 'drops')} end={L(3)} color={GRN} />
        <PArrow c={C1} a={[2.15, rootAt(2.15)]} b={[2.95, rootAt(2.95)]} start={w(2, 'faster')} end={L(3)} color={VIO} />
        <Strip c={C1} xa={3} xb={C1.x1} start={w(3, 'past')} end={L(4)} />
      </Ov>
      {panel(0, T`x\le0`, T`\text{dome}\ \uparrow`, GRN, T`\text{root curve}\ \downarrow`, VIO, '1 crossing', OK, w(0, 'one crossing'))}
      {panel(1, T`0\le x\le1`, T`\text{dome}\ge4`, GRN, T`\text{root curve}\le\sqrt5`, VIO, '0 crossings', RED, w(1, 'no crossing'))}
      {panel(2, T`1\le x\le3`, T`\text{dome: steep}\ \downarrow`, GRN, T`\text{root curve: gentle}\ \downarrow`, VIO, '1 crossing', OK, w(2, 'just once'))}
      {panel(3, T`x>3`, T`\text{dome}<0`, GRN, T`\sqrt{\;\;}\ \ge0`, VIO, '0 crossings', RED, w(3, 'for good'))}
      <Label x={PANEL} y={715} start={w(0, 'one crossing')} end={L(4)} size={52} color={MUT}>so far:</Label>
      <E x={PANEL + 210} y={705} end={L(4)} stages={[[w(0, 'one crossing'), T`1`], [w(1, 'no crossing'), T`1+0`], [w(2, 'just once'), T`1+0+1`], [w(3, 'for good'), T`1+0+1+0`]]} size={64} />
      <E x={855} y={200} stages={[[t4, T`1+0+1+0`], [w(4, 'two', 0, 0, 1) - 2, T`1+0+1+0=2`]]} size={104} />
      <Chip x={1320} y={430} start={w(4, 'choice')} color={OK} size={64} center>Choice C: 2</Chip>
      <Chime start={lineEnd(scene, 4) - 8} />
    </>
  );
};

// ---------- solution 2: mirror ----------
const Sol2Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const u1 = ease(f, w(6, 'those'), 14);
  const u2 = ease(f, w(6, 'zero'), 14);
  return (
    <>
      <PinNote appear={w(0, 'zero or more')} move={w(0, 'zero or more')} midX={PIN.x} midY={PIN.y} tex={YPIN} />
      <E x={110} y={130} tex={T`y=\sqrt{5-x}`} start={w(0, 'call')} size={64} />
      <E x={110} y={215} stages={[[w(1, 'then'), T`y^2=5-x`], [w(1, 'so x'), T`y^2=5-x\;\Rightarrow\;x=5-y^2`]]} size={64} />
      <E x={540} y={305} tex={T`y=5-x^2`} start={w(2, 'equation')} size={64} center color={GRN} />
      <E x={1380} y={305} tex={T`x=5-y^2`} start={w(2, 'swap')} size={64} center color={VIO} />
      <Arrow x1={800} y1={378} x2={1120} y2={378} start={w(2, 'swap')} both color={MUT} />
      <Label x={960} y={280} start={w(2, 'swap')} size={54} color={MUT} center><Tex tex={T`x\leftrightarrow y`} size={56} color={MUT} /></Label>
      <E x={110} y={410} stages={[[w(3, 'subtract'), T`y-x=(5-x^2)-(5-y^2)`], [w(3, 'cancel'), T`y-x=(\textcolor{#ef4343}{\cancel{5}}-x^2)-(\textcolor{#ef4343}{\cancel{5}}-y^2)`]]} size={60} />
      <E x={110} y={510} stages={[[w(3, 'and'), T`y-x=y^2-x^2`], [w(4, 'right side'), T`y-x=y^2-x^2=(y-x)(y+x)`]]} size={60} />
      <E x={960} y={610} tex={T`(y-x)(y+x-1)=0`} start={w(5, 'minus one')} size={80} center />
      <div style={{ position: 'absolute', left: 500, top: 722, width: 290, height: 10, borderRadius: 5, background: BLU, transform: `scaleX(${u1})`, transformOrigin: '0 50%', display: u1 > 0 ? 'block' : 'none' }} />
      <div style={{ position: 'absolute', left: 800, top: 722, width: 450, height: 10, borderRadius: 5, background: AMB, transform: `scaleX(${u2})`, transformOrigin: '0 50%', display: u2 > 0 ? 'block' : 'none' }} />
      <Label x={645} y={745} start={w(6, 'those')} size={50} color={BLU} center>case 1</Label>
      <Label x={1025} y={745} start={w(6, 'zero')} size={50} color={AMB} center>case 2</Label>
    </>
  );
};

// ---------- solution 2: cases ----------
const Sol2Cases: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const root = (cx: number, y: number, tex: string, start: number) => (
    <>
      <Box x={cx - 190} y={y} w={380} h={180} start={start} color={MUT} width={5} />
      <E x={cx} y={y + 8} tex={tex} start={start} size={56} center />
    </>
  );
  const BY = 490;
  const c1 = [290, 700];
  const c2 = [1235, 1645];
  return (
    <>
      <PinNote appear={-5} move={-5} midX={PIN.x} midY={PIN.y} tex={YPIN} />
      <div style={{ position: 'absolute', left: 958, top: 140, width: 4, height: 600, background: C.line }} />
      {/* case 1 */}
      <Chip x={480} y={122} start={4} color={BLU} size={52} center>Case 1: <Tex tex={T`y=x`} size={56} color="#fff" /></Chip>
      <E x={480} y={220} tex={T`x=5-x^2`} start={w(0, 'then')} size={60} center />
      <E x={480} y={298} tex={T`x^2+x-5=0`} start={w(0, 'so')} size={60} center />
      <E x={480} y={376} tex={T`x=(-1\pm\sqrt{21})/2`} start={w(1, 'negative')} size={60} center />
      {root(c1[0], BY, T`\dfrac{-1+\sqrt{21}}{2}`, w(2, 'but'))}
      {root(c1[1], BY, T`\dfrac{-1-\sqrt{21}}{2}`, w(2, 'but'))}
      <Strike x={c1[1] - 170} y={BY + 70} w={340} start={w(2, 'y equals x', 2)} />
      <MarkDisc x={c1[1] + 176} y={BY} ok={false} start={w(2, 'y equals x', 2)} r={30} />
      <E x={c1[1]} y={BY + 180} tex={T`y=x<0`} start={w(2, 'y equals x', 2)} size={56} center color={RED} />
      <MarkDisc x={c1[0] + 176} y={BY} ok start={w(2, 'positive')} r={30} />
      <E x={c1[0]} y={BY + 180} tex={T`\approx1.79`} start={w(6, 'positive')} size={56} center color={MUT} />
      {/* case 2 */}
      <Chip x={1440} y={122} start={w(3, 'case')} color={AMB} size={52} center>Case 2: <Tex tex={T`y=1-x`} size={56} color="#fff" /></Chip>
      <E x={1440} y={220} tex={T`1-x=5-x^2`} start={w(3, 'then')} size={60} center />
      <E x={1440} y={298} tex={T`x^2-x-4=0`} start={w(3, 'four', 0, -4)} size={60} center />
      <E x={1440} y={376} tex={T`x=(1\pm\sqrt{17})/2`} start={w(4, 'one')} size={60} center />
      {root(c2[0], BY, T`\dfrac{1+\sqrt{17}}{2}`, w(5, 'zero'))}
      {root(c2[1], BY, T`\dfrac{1-\sqrt{17}}{2}`, w(5, 'zero'))}
      <E x={1440} y={BY + 180} tex={T`1-x\ge0\;\Rightarrow\;x\le1`} start={w(5, 'at most')} size={56} center color={AMB} />
      <Strike x={c2[0] - 170} y={BY + 70} w={340} start={w(5, 'only')} />
      <MarkDisc x={c2[0] + 176} y={BY} ok={false} start={w(5, 'only')} r={30} />
      <MarkDisc x={c2[1] + 176} y={BY} ok start={w(5, 'survives')} r={30} />
      <E x={c2[1]} y={BY + 246} tex={T`\approx-1.56`} start={w(6, 'negative')} size={56} center color={MUT} />
      <Chip x={960} y={752} start={w(6, 'two')} color={OK} size={52} center>Choice C: 2 numbers</Chip>
      <Chime start={lineEnd(scene, 6) - 8} />
    </>
  );
};

// ---------- solution 2: graph ----------
const C2: Cfg = { ox: 356, oy: 534, sc: 74, x0: -4, x1: 5.6, y0: -4, y1: 5.6, id: 'c2' };
const DOME2 = samp(160, C2.x0, C2.x1, (t) => [t, domeAt(t)]);
const MIR = samp(192, C2.y0, C2.y1, (t) => [5 - t * t, t]); // x = 5 - y^2 ordered by y; index 80 is y = 0
const Sol2Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const n0 = scene.lines[0].frames;
  const par = ease(f, w(0, 'dome'), Math.round(n0 * 0.25));
  const diag = ease(f, w(0, 'mirror'), Math.round(n0 * 0.15));
  const mir = ease(f, w(0, 'across'), Math.round(n0 * 0.3));
  const tSplit = w(2, 'only');
  const split = ease(f, tSplit, 16);
  const t1 = w(1, 'cross');
  const starts = [t1, t1 + 9, t1 + 18, t1 + 27];
  const pts: [number, number][] = [CROSS_R, CROSS_L, LOW_A, LOW_B];
  const tBad = w(2, 'half');
  const tOk = w(2, 'just');
  const verdict = [tOk, tOk, tBad, tBad];
  const okSet = [true, true, false, false];
  const crossings = starts.filter((st) => f >= st).length;
  const rowStyle = (st: number): React.CSSProperties => ({ ...(f >= st ? fadeUp(f, st, 12) : { opacity: 0 }), display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' });
  return (
    <>
      <Ov>
        <Axes c={C2} />
        <Curve c={C2} pts={DOME2} p={par} color={GRN} />
        {diag > 0 && <line x1={PX(C2, -4)} y1={PY(C2, -4)} x2={PX(C2, -4 + 9.6 * diag)} y2={PY(C2, -4 + 9.6 * diag)} stroke={MUT} strokeWidth={5} strokeDasharray="16 13" clipPath={`url(#${C2.id})`} />}
        {split < 0.01 ? <Curve c={C2} pts={MIR} p={mir} color={VIO} /> : (
          <>
            <Curve c={C2} pts={MIR.slice(0, 81)} color={VIO} w={6} dash="12 14" op={1 - 0.45 * split} />
            <Curve c={C2} pts={MIR.slice(80)} color={VIO} w={8 + 4 * split} />
          </>
        )}
        {pts.map((p, i) => (
          <PDot key={i} c={C2} at={p} start={starts[i]} mode={f >= verdict[i] ? (okSet[i] ? 'ok' : 'bad') : 'n'} r={17} />
        ))}
      </Ov>
      <div style={{ position: 'absolute', left: 900, top: 120, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={rowStyle(w(0, 'dome'))}><div style={{ width: 70, height: 10, borderRadius: 5, background: GRN }} /><Tex tex={T`y=5-x^2`} size={60} color={GRN} /></div>
        <div style={rowStyle(w(0, 'mirror'))}><div style={{ width: 70, height: 0, borderTop: `8px dashed ${MUT}` }} /><Tex tex={T`y=x`} size={60} color={MUT} /></div>
        <div style={rowStyle(w(0, 'across'))}><div style={{ width: 70, height: 10, borderRadius: 5, background: VIO }} /><Tex tex={T`x=5-y^2`} size={60} color={VIO} /></div>
      </div>
      {crossings > 0 && (
        <div style={{ position: 'absolute', left: 900, top: 440, fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, starts[0], 10) }}>
          <span style={{ color: crossings === 4 ? OK : C.ink }}>{crossings}</span> crossing{crossings > 1 ? 's' : ''}
        </div>
      )}
      <Label x={900} y={575} start={w(2, 'top')} size={52} color={VIO}><Tex tex={T`y=\sqrt{5-x}`} size={56} color={VIO} /></Label>
      <Label x={PX(C2, 3.15)} y={PY(C2, -2.3)} start={tBad} size={52} color={MUT}>not <Tex tex={T`\sqrt{\;}`} size={56} color={MUT} /></Label>
      <Chip x={1330} y={570} start={w(2, 'two crossings')} color={OK} size={54}>2 of 4 survive</Chip>
      <Label x={900} y={700} start={w(3, 'undoes')} size={52} color={C.ink} w={960}>The root side undoes the other side.</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; eq: string; note: React.ReactNode; start: number }> = ({ x, y, letter, eq, note, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 240, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '32px 30px', ...fadeUp(f, start, 12) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
        <div style={{ width: 80, height: 80, flexShrink: 0, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <Tex tex={eq} size={56} />
      </div>
      <div style={{ marginTop: 18, fontSize: 50, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>{note}</div>
    </div>
  );
};

const C3: Cfg = { ox: 440, oy: 664, sc: 100, x0: -3.2, x1: 3.2, y0: -1.2, y1: 5.4, id: 'c3' };
const DOME3 = samp(120, C3.x0, C3.x1, (t) => [t, domeAt(t)]);
const ROOT3 = samp(120, C3.x0, C3.x1, (t) => [t, rootAt(t)]);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cut = at(scene, 4, 0) - 2;
  const tF = w(4, 'curves');
  return (
    <>
      <Win from={0} to={cut}>
        <TrapCard x={60} y={150} letter="E" eq={T`x^4-10x^2+x+20=0`} note={<>kept all 4 numbers, no check</>} start={w(0, 'choice')} />
        <TrapCard x={980} y={150} letter="B" eq={T`\text{only the case }y=x`} note={<>stopped after case 1: 1 number</>} start={w(1, 'choice')} />
        <TrapCard x={60} y={450} letter="D" eq={T`\text{checked in one case only}`} note={<>1 checked + 2 unchecked = 3</>} start={w(2, 'choice')} />
        <TrapCard x={980} y={450} letter="A" eq={T`x=0,\pm1,\pm2,\dots`} note={<>whole numbers only: no match</>} start={w(3, 'choice')} />
      </Win>
      <Win from={cut} to={INF}>
        <Ov>
          <Axes c={C3} nums={[-2, -1, 1, 2]} />
          <Curve c={C3} pts={DOME3} color={GRN} />
          <Curve c={C3} pts={ROOT3} color={VIO} />
          <line x1={PX(C3, CROSS_R[0])} y1={PY(C3, CROSS_R[1])} x2={PX(C3, CROSS_R[0])} y2={PY(C3, 0)} stroke={C.ink} strokeWidth={4} strokeDasharray="8 8" />
          <line x1={PX(C3, CROSS_L[0])} y1={PY(C3, CROSS_L[1])} x2={PX(C3, CROSS_L[0])} y2={PY(C3, 0)} stroke={C.ink} strokeWidth={4} strokeDasharray="8 8" />
          <PDot c={C3} at={CROSS_R} start={tF} r={20} />
          <PDot c={C3} at={CROSS_L} start={tF} r={20} />
        </Ov>
        <Label x={900} y={250} start={w(4, 'no whole')} size={60} color={RED} weight={900} w={880}>No whole number works</Label>
        <Label x={900} y={380} start={tF} size={58} color={VIO} weight={900} w={880}>but the curves still meet</Label>
        <Label x={900} y={510} start={w(4, 'in between')} size={58} color={C.ink} w={880}>in between the whole numbers</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Box x={110} y={120} w={1700} h={720} start={0} color={VIO} width={7} />
      <Label x={960} y={145} start={4} size={64} color={VIO} center weight={900}>Your turn</Label>
      <E x={960} y={290} tex={VARQ} start={w(0, 'make')} size={110} center />
      <Label x={960} y={500} start={w(0, 'many')} size={80} center weight={800}>how many real <Tex tex="x" size={86} /> ?</Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Label x={110} y={150} start={-30} size={52} w={1100}>How many real <Tex tex="x" size={56} /> with</Label>
    <E x={650} y={290} tex={VARQ} start={-30} size={92} center />
    <Label x={110} y={470} start={-30} size={52} color={VIO} w={1100}>Name the root y, factor, then check!</Label>
  </Pause>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const VL = [280, 700];
  const root = (cx: number, y: number, tex: string, start: number) => (
    <>
      <Box x={cx - 150} y={y} w={300} h={180} start={start} color={MUT} width={5} />
      <E x={cx} y={y + 8} tex={tex} start={start} size={56} center />
    </>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 958, top: 230, width: 4, height: 600, background: C.line }} />
      <E x={110} y={115} tex={T`y=\sqrt{1-x}\ge0`} start={w(0, 'call')} size={64} />
      <E x={900} y={115} tex={T`(y-x)(y+x-1)=0`} start={w(0, 'subtracting')} size={68} />
      {/* case 1 */}
      <Chip x={480} y={217} start={w(0, 'y equals x')} color={BLU} size={52} center>Case 1: <Tex tex={T`y=x`} size={56} color="#fff" /></Chip>
      <E x={480} y={320} tex={T`x^2+x-1=0`} start={w(1, 'one equals', 0, -20)} size={60} center />
      <E x={480} y={405} tex={T`x=(-1\pm\sqrt5)/2`} start={w(1, 'again', 0, -10)} size={60} center />
      {root(VL[0], 520, T`\dfrac{-1+\sqrt5}{2}`, w(1, 'again'))}
      {root(VL[1], 520, T`\dfrac{-1-\sqrt5}{2}`, w(1, 'again'))}
      <Strike x={VL[1] - 140} y={590} w={280} start={w(1, 'positive', 0, -8)} />
      <MarkDisc x={VL[1] + 150} y={520} ok={false} start={w(1, 'positive', 0, -8)} r={30} />
      <MarkDisc x={VL[0] + 150} y={520} ok start={w(1, 'survives')} r={30} />
      {/* case 2 */}
      <Chip x={1440} y={217} start={w(2, 'case')} color={AMB} size={52} center>Case 2: <Tex tex={T`y=1-x`} size={56} color="#fff" /></Chip>
      <E x={1440} y={320} tex={T`1-x=1-x^2`} start={w(2, 'one minus x equals')} size={60} center />
      <E x={1440} y={405} tex={T`x=x^2`} start={w(2, 'so')} size={60} center />
      <Chip x={1260} y={510} start={w(2, 'zero')} color={VIO} soft size={56} center><Tex tex="x=0" size={60} color={C.ink} /></Chip>
      <Chip x={1620} y={510} start={w(2, 'one', 0, 0, 2)} color={VIO} soft size={56} center><Tex tex="x=1" size={60} color={C.ink} /></Chip>
      <E x={1380} y={625} tex={T`x=0:\ \sqrt1=1=1-0`} start={w(3, 'zero')} size={58} center />
      <MarkDisc x={1815} y={655} ok start={w(3, 'one equals one')} r={30} />
      <E x={1380} y={725} tex={T`x=1:\ \sqrt0=0=1-1`} start={w(3, 'for x equals one', 3)} size={58} center />
      <MarkDisc x={1815} y={755} ok start={w(3, 'zero equals zero')} r={30} />
      <E x={90} y={716} stages={[[w(4, 'one from'), T`1`], [w(4, 'plus'), T`1+2`], [w(4, 'three') - 2, T`1+2=3`]]} size={84} />
      <Chip x={700} y={730} start={w(4, 'three')} color={OK} size={52} center>3 numbers</Chip>
      <Chime start={lineEnd(scene, 4) - 8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const S = (i: number, t = 0) => at(scene, i, t);
  const stamp = f >= w(1, 'fake') ? pop(f, w(1, 'fake')) : 0;
  return (
    <>
      <Chip x={215} y={170} start={w(0, 'name')} color={GRN} size={56} center>Name it y</Chip>
      <Arrow x1={400} y1={216} x2={480} y2={216} start={w(0, 'subtract')} />
      <Chip x={680} y={170} start={w(0, 'subtract')} color={VIO} size={56} center>Subtract</Chip>
      <Arrow x1={860} y1={216} x2={940} y2={216} start={w(0, 'factor')} />
      <Chip x={1100} y={170} start={w(0, 'factor')} color={BLU} size={56} center>Factor</Chip>
      <Arrow x1={1260} y1={216} x2={1340} y2={216} start={w(0, 'then')} />
      <Chip x={1610} y={170} start={w(0, 'then')} color={AMB} size={56} center>Check each case</Chip>
      <Chip x={960} y={400} start={w(1, 'square')} color={VIO} soft size={64} center>A square root is never negative</Chip>
      <div style={{ position: 'absolute', left: 960, top: 600, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 110, opacity: f >= w(1, 'fake') - 6 ? 1 : 0 }}>
        <div style={{ position: 'relative', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 26, padding: '6px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`x=(-1-\sqrt{21})/2`} size={72} />
          <div style={{ position: 'absolute', right: -78, top: -50, transform: `scale(${stamp}) rotate(-12deg)` }}>
            <svg width={100} height={100} viewBox="-30 -30 60 60"><circle r={29} fill={RED} /><path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></svg>
          </div>
        </div>
        <div style={{ fontSize: 56, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>a fake root</div>
      </div>
      <SignOff start={S(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-curves': Sol1Curves,
  'sol1-table': Sol1Table,
  'sol1-count': Sol1Count,
  'sol2-mirror': Sol2Mirror,
  'sol2-cases': Sol2Cases,
  'sol2-graph': Sol2Graph,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation and its two sides as separate small panels, a "?" between. No answer, no marks.
const TP1: Cfg = { ox: 123, oy: 246, sc: 44, x0: -2.8, x1: 2.8, y0: -2, y1: 5.6, id: 'tp1' };
const TP2: Cfg = { ox: 95, oy: 157, sc: 28, x0: -3.4, x1: 5.4, y0: -2, y1: 5.6, id: 'tp2' };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Where Do', 'They', <span key="m" style={{ color: RED }}>Meet?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <Tex tex={EQ} size={64} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <svg width={246} height={334} viewBox="0 0 246 334" style={{ borderRadius: 18, border: `5px solid ${GRN}`, background: '#fff' }}>
          <Axes c={TP1} labels={false} />
          <Curve c={TP1} pts={samp(80, TP1.x0, TP1.x1, (t) => [t, domeAt(t)])} color={GRN} w={9} />
        </svg>
        <div style={{ fontSize: 96, fontWeight: 900, color: C.ink }}>?</div>
        <svg width={246} height={213} viewBox="0 0 246 213" style={{ borderRadius: 18, border: `5px solid ${VIO}`, background: '#fff' }}>
          <Axes c={TP2} labels={false} />
          <Curve c={TP2} pts={samp(80, TP2.x0, 5, (t) => [t, rootAt(t)])} color={VIO} w={9} />
        </svg>
      </div>
    </div>
  </ThumbFrame>
);
