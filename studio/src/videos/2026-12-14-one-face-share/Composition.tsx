import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-one-face-share';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const AMB = C.amber;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). Tokens keep hyphens ("twenty-four"). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small blocks ----------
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ at: number }> = ({ at: t }) => (
  <Sequence from={t} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A fraction with its own numerator / denominator reveal frames. Centered on x; top at y. */
const Frac: React.FC<{ x: number; y: number; num: string; den: string; sNum: number; sDen: number; size?: number; end?: number; color?: string }> = ({ x, y, num, den, sNum, sDen, size = 64, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < sNum || f >= end) return null;
  const h = size * 1.3;
  const o = 1 - ease(f, end - 7, 7);
  return (
    <div style={{ position: 'absolute', left: x - 200, top: y, width: 400, textAlign: 'center', opacity: o, color }}>
      <div style={{ height: h, opacity: ease(f, sNum, 8) }}><Tex tex={num} size={size} color={color} /></div>
      <div style={{ height: 6, width: size * 2.4, margin: '0 auto', background: color, borderRadius: 3, opacity: ease(f, sNum, 8) }} />
      <div style={{ height: h, opacity: ease(f, sDen, 8) }}><Tex tex={den} size={size} color={color} /></div>
    </div>
  );
};

// ---------- isometric cube ----------
const CS = 0.8660254;
type Pal = { top: string; l: string; r: string };
const PAL_GREEN: Pal = { top: '#5de3b3', l: '#0cc281', r: '#089d68' };
const PAL_VIO: Pal = { top: '#a898ff', l: '#7b61ff', r: '#5a41dc' };
const PAL_GREY: Pal = { top: '#f1f3f9', l: '#e1e4ee', r: '#cfd3e1' };
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, p: number) => {
  const A = hx(a), B = hx(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(',')})`;
};
const mixRgb = (a: string, b: string, p: number) => {
  const A = (a.match(/\d+/g) ?? []).map(Number), B = hx(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(',')})`;
};
type P3 = [number, number, number];

const IsoCube: React.FC<{ n: number; u: number; cx: number; cy: number; paint?: { top: number; r: number; l: number }; hl?: number; explode?: number; full?: boolean; opacity?: number }> = ({
  n, u, cx, cy, paint = { top: 1, r: 1, l: 1 }, hl = 0, explode = 0, full = false, opacity = 1,
}) => {
  const proj = ([x, y, z]: P3): string => `${(cx + (x - y) * CS * u).toFixed(1)},${(cy + (x + y) * 0.5 * u - z * u).toFixed(1)}`;
  const sw = Math.max(1.5, Math.min(4, u / 14));
  const mid = (n - 1) / 2;
  const els: React.ReactNode[] = [];
  const cell = (key: string, pts: P3[], face: 'top' | 'l' | 'r', pp: number, isHl: boolean) => {
    const painted = mix(PAL_GREY[face], PAL_GREEN[face], pp);
    const fill = isHl && hl > 0 ? mixRgb(painted, PAL_VIO[face], Math.min(1, hl)) : painted;
    els.push(<polygon key={key} points={pts.map(proj).join(' ')} fill={fill} stroke="#fff" strokeWidth={sw} strokeLinejoin="round" />);
  };
  if (full || explode > 0.001) {
    const gap = 0.75 * explode;
    const cubes: [number, number, number][] = [];
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) cubes.push([i, j, k]);
    cubes.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
    for (const [i, j, k] of cubes) {
      const ox = (i - mid) * gap, oy = (j - mid) * gap, oz = (k - mid) * gap;
      const x0 = i + ox, y0 = j + oy, z0 = k + oz;
      const k3 = `${i}${j}${k}`;
      const outerTop = k === n - 1, outerR = i === n - 1, outerL = j === n - 1;
      const cTop = outerTop && i === mid && j === mid;
      const cR = outerR && j === mid && k === mid;
      const cL = outerL && i === mid && k === mid;
      cell(`t${k3}`, [[x0, y0, z0 + 1], [x0 + 1, y0, z0 + 1], [x0 + 1, y0 + 1, z0 + 1], [x0, y0 + 1, z0 + 1]], 'top', outerTop ? paint.top : 0, cTop);
      cell(`r${k3}`, [[x0 + 1, y0, z0], [x0 + 1, y0 + 1, z0], [x0 + 1, y0 + 1, z0 + 1], [x0 + 1, y0, z0 + 1]], 'r', outerR ? paint.r : 0, cR);
      cell(`l${k3}`, [[x0, y0 + 1, z0], [x0 + 1, y0 + 1, z0], [x0 + 1, y0 + 1, z0 + 1], [x0, y0 + 1, z0 + 1]], 'l', outerL ? paint.l : 0, cL);
    }
  } else {
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) {
        cell(`t${a}-${b}`, [[a, b, n], [a + 1, b, n], [a + 1, b + 1, n], [a, b + 1, n]], 'top', paint.top, a === mid && b === mid);
        cell(`r${a}-${b}`, [[n, a, b], [n, a + 1, b], [n, a + 1, b + 1], [n, a, b + 1]], 'r', paint.r, a === mid && b === mid);
        cell(`l${a}-${b}`, [[a, n, b], [a + 1, n, b], [a + 1, n, b + 1], [a, n, b + 1]], 'l', paint.l, a === mid && b === mid);
      }
    }
  }
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity, pointerEvents: 'none' }}>
      {els}
    </svg>
  );
};

// ---------- flat face grid (front-on) ----------
const FaceGrid: React.FC<{ x: number; y: number; cell: number; n: number; mode: 'ring' | 'cols'; greyAt: number; peelAt?: number; tag2At?: number; tag3At?: number; showAt?: number; end?: number }> = ({
  x, y, cell, n, mode, greyAt, peelAt = INF, tag2At = INF, tag3At = INF, showAt = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < showAt || f >= end) return null;
  const g = ease(f, greyAt, 14);
  const pl = ease(f, peelAt, 24);
  const items: React.ReactNode[] = [];
  for (let b = 0; b < n; b++) {
    for (let a = 0; a < n; a++) {
      const edgeCol = a === 0 || a === n - 1;
      const edgeRow = b === 0 || b === n - 1;
      const edge = mode === 'ring' ? edgeCol || edgeRow : edgeCol;
      const corner = edgeCol && edgeRow;
      let fill: string = mix('#0cc281', '#7b61ff', g);
      let tx = 0, ty = 0, op = 1;
      let txt: string | null = null;
      if (edge) {
        fill = mix('#0cc281', '#c3c8d6', g);
        if (g > 0.5) {
          if (mode === 'ring' && corner && f >= tag3At) txt = '3';
          else if (mode === 'ring' && !corner && f >= tag2At) txt = '2';
          else if (mode === 'cols' && f >= tag2At) txt = '2';
        }
        const dx = a - (n - 1) / 2, dy = b - (n - 1) / 2;
        const len = Math.hypot(dx, dy) || 1;
        const dirx = mode === 'cols' ? Math.sign(dx) : dx / len, diry = mode === 'cols' ? 0 : dy / len;
        tx = dirx * 260 * pl; ty = diry * 260 * pl; op = 1 - pl;
      }
      if (op <= 0.01) continue;
      items.push(
        <div key={`${a}-${b}`} style={{ position: 'absolute', left: x + a * cell + tx, top: y + b * cell + ty, width: cell, height: cell, boxSizing: 'border-box', background: fill, border: '3px solid #fff', borderRadius: 6, opacity: op,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: '#444' }}>
          {txt}
        </div>,
      );
    }
  }
  return <div style={{ position: 'absolute', inset: 0 }}>{items}</div>;
};

const HBrace: React.FC<{ x0: number; x1: number; y: number; label: React.ReactNode; start: number; end?: number; color?: string }> = ({ x0, x1, y, label, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M${x0} ${y + 20} L${x0} ${y} L${x1} ${y} L${x1} ${y + 20} M${(x0 + x1) / 2} ${y} L${(x0 + x1) / 2} ${y - 14}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 200, width: 400, top: y - 84, textAlign: 'center', fontSize: 60, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};
const VBrace: React.FC<{ x: number; y0: number; y1: number; label: React.ReactNode; start: number; end?: number; color?: string }> = ({ x, y0, y1, label, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M${x + 20} ${y0} L${x} ${y0} L${x} ${y1} L${x + 20} ${y1} M${x} ${(y0 + y1) / 2} L${x - 14} ${(y0 + y1) / 2}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: x - 30 - 260, width: 260, top: (y0 + y1) / 2 - 38, textAlign: 'right', fontSize: 60, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};

/** Boxed fraction formula. `labelAt` shows "fraction =", `bodyAt` the maths. */
const FBox: React.FC<{ x: number; y: number; labelAt: number; bodyAt: number; size?: number; end?: number }> = ({ x, y, labelAt, bodyAt, size = 56, end = INF }) => {
  const f = useCurrentFrame();
  if (f < labelAt || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 26, padding: '10px 34px', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: ease(f, labelAt, 10) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ fontSize: size, fontWeight: 900, color: VIO }}>fraction =</span>
      <span style={{ opacity: ease(f, bodyAt, 10) }}><Tex tex={T`\dfrac{6(n-2)^2}{n^3}`} size={size} /></span>
    </div>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const M = (i: number) => (m[i] === undefined ? INF : m[i]);
  void f;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: sz, fontWeight: 600, lineHeight: 1.32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      A cube made of <Mark on={M(0)}>n × n × n unit cubes</Mark>, with <Mark on={M(1)}>n at least 3</Mark>, is <Mark on={M(2)}>painted on all six faces</Mark> and taken apart. For which n is the{' '}
      <Mark on={M(4)}>fraction</Mark> of unit cubes with paint on <Mark on={M(3)}>exactly one face</Mark> the largest?
    </div>
  );
};
const QCardVariant: React.FC<{ x: number; y: number; w: number; sz: number; m?: number }> = ({ x, y, w, sz, m = INF }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '24px 36px', fontSize: sz, fontWeight: 600, lineHeight: 1.32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Same cube, but only the four side faces are painted. The top and bottom stay bare. For which n, <Mark on={m}>at least 3</Mark>, is the fraction of one-face cubes the largest?
  </div>
);

const CH = [4, 5, 6, 7, 8];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; redIdx?: number; redAt?: number; redEnd?: number; strikeAt?: number }> = ({
  x, y, size, pulses = [], greenAt = INF, redIdx = -1, redAt = INF, redEnd = INF, strikeAt = INF,
}) => {
  const f = useCurrentFrame();
  const w = Math.round(size * 3.1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, 0, 10) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const red = i === redIdx && f >= redAt && f < redEnd;
        const rp = red ? 0.5 + 0.5 * Math.sin((f - redAt) / 4) : 0;
        const struck = i === redIdx && f >= strikeAt;
        const border = green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ position: 'relative', width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${border}`, borderRadius: 18, padding: '6px 0', fontSize: size, fontWeight: 800,
            boxShadow: red ? `0 0 ${10 + 14 * rp}px rgba(239,67,67,0.6)` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
            {struck && <div style={{ position: 'absolute', left: 6, top: '48%', width: w - 12, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const paintAt = wf(scene, 0, 'paints');
  const chopAt = wf(scene, 0, 'chops');
  return (
    <>
      <IsoCube n={3} u={72} cx={900} cy={440} full explode={ease(f, chopAt, 30)} paint={{ top: ease(f, paintAt, 12), r: ease(f, paintAt + 8, 12), l: ease(f, paintAt + 16, 12) }} />
      <Chip x={1500} y={250} center start={wf(scene, 0, 'can you')} color={VIO} size={60}>Can you?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hlAt = wf(scene, 2, 'exactly one');
  const glow = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hlAt) / 60)));
  const pulses = ['four', 'five', 'six', 'seven', 'eight'].map((w) => wf(scene, 4, w));
  return (
    <>
      <IsoCube n={3} u={62} cx={330} cy={330} hl={glow} />
      <Label x={330} y={540} start={0} size={56}>n × n × n</Label>
      <Chip x={330} y={640} center start={wf(scene, 2, 'six faces')} color={GRN} soft size={52}>6 faces</Chip>
      <QCard x={560} y={160} w={1320} sz={50} m={[wf(scene, 1, 'n by n by n'), wf(scene, 1, 'at least'), wf(scene, 2, 'six faces'), wf(scene, 2, 'exactly one'), wf(scene, 3, 'fraction')]} />
      <ChoiceRow x={560} y={560} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'fraction');
  const b = wf(scene, 0, 'one-face');
  return (
    <>
      <QCard x={60} y={140} w={1800} sz={48} />
      <ChoiceRow x={60} y={440} size={48} />
      <EqSplit x={960} y={580} center size={64} parts={[
        [T`\textcolor{#7b61ff}{\text{fraction}}`, a],
        ['=', b],
        [T`\dfrac{\text{one-face cubes}}{\text{all little cubes}}`, b],
      ]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} />
    <ChoiceRow x={60} y={500} size={48} />
    <IsoCube n={3} u={32} cx={1600} cy={232} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-formula ----------
const GX = 330, GY = 285, GC = 56, GN = 9;
const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const peel = wf(scene, 2, 'peel');
  const minus = wf(scene, 2, 'middle');
  const sixAt = wf(scene, 3, 'six faces');
  const minis = Array.from({ length: 6 }, (_, k) => sixAt + k * 9);
  const cnt = minis.filter((s) => f >= s).length;
  const cubeAt = L(5);
  return (
    <>
      <FaceGrid x={GX} y={GY} cell={GC} n={GN} mode="ring" showAt={wf(scene, 0, 'one')} end={cubeAt}
        greyAt={wf(scene, 1, 'border')} tag2At={wf(scene, 1, 'two')} tag3At={wf(scene, 1, 'three')} peelAt={peel} />
      <HBrace x0={GX} x1={GX + GN * GC} y={GY - 36} label="n" start={wf(scene, 0, 'n', 0)} end={peel + 20} />
      <VBrace x={GX - 30} y0={GY} y1={GY + GN * GC} label="n" start={wf(scene, 0, 'n', 1)} end={peel + 20} />
      <HBrace x0={GX + GC} x1={GX + (GN - 1) * GC} y={GY - 36} label="n − 2" start={minus} end={cubeAt} color={VIO} />
      <VBrace x={GX - 30} y0={GY + GC} y1={GY + (GN - 1) * GC} label="n − 2" start={wf(scene, 2, 'minus', 1)} end={cubeAt} color={VIO} />
      {/* right column */}
      <EqSplit x={1020} y={180} size={60} parts={[
        [T`\text{one-face}=`, wf(scene, 3, 'one-face')],
        ['6', wf(scene, 3, 'six times')],
        [T`(n-2)^2`, wf(scene, 3, 'minus')],
      ]} />
      {minis.map((s, k) => (
        <Win key={k} from={s} to={L(4)}>
          <div style={{ position: 'absolute', left: 1020 + k * 104, top: 300, width: 86, height: 86, background: VIO, borderRadius: 10, border: '3px solid #fff', boxShadow: '0 3px 10px rgba(30,40,80,0.15)' }} />
        </Win>
      ))}
      <Label x={1020 + 6 * 104 + 10} y={310} center={false} start={minis[0]} end={L(4)} size={64} weight={900} color={VIO}>×{cnt}</Label>
      <Eq x={1020} y={300} start={wf(scene, 4, 'n cubed')} tex={T`\text{all cubes}=n^3`} size={60} />
      <FBox x={1020} y={440} labelAt={wf(scene, 4, 'fraction')} bodyAt={wf(scene, 4, 'count')} />
      {/* back to the 3x3x3 cube */}
      <Win from={cubeAt} to={INF}>
        <IsoCube n={3} u={80} cx={400} cy={480} hl={ease(f, wf(scene, 5, 'center'), 16)} />
      </Win>
      <EqSplit x={1020} y={660} size={64} parts={[
        [T`n=3:`, wf(scene, 5, 'three')],
      ]} />
      <Frac x={1380} y={630} num="6" den="27" sNum={wf(scene, 5, 'six')} sDen={wf(scene, 5, 'twenty-seven')} />
    </>
  );
};

// ---------- sol1-table ----------
const TY = (k: number) => 372 + k * 88;
const PERK: Record<number, number> = { 4: 375, 5: 432, 6: 444, 7: 437, 8: 422 };
const BX = (k: number) => 1170 + k * 140;
const BASE = 765;
const bh = (v: number) => ((v - 350) / 100) * 400;
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const win = wf(scene, 9, 'six');
  const rows: { n: number; expr: Part[]; all: number; allAt: number; per: string; perAt: number }[] = [
    { n: 4, expr: [[T`6\cdot 2^2`, wf(scene, 0, 'six')], ['=24', wf(scene, 0, 'twenty-four')]], all: 64, allAt: wf(scene, 0, 'sixty-four'), per: '375', perAt: wf(scene, 6, 'three') },
    { n: 5, expr: [[T`6\cdot 3^2`, wf(scene, 1, 'six')], ['=54', wf(scene, 1, 'fifty-four')]], all: 125, allAt: wf(scene, 1, 'one hundred'), per: '432', perAt: wf(scene, 6, 'four', 1) },
    { n: 6, expr: [['96', wf(scene, 2, 'ninety-six')]], all: 216, allAt: wf(scene, 2, 'two hundred'), per: T`\approx 444`, perAt: wf(scene, 7, 'four hundred') },
    { n: 7, expr: [['150', wf(scene, 3, 'one hundred')]], all: 343, allAt: wf(scene, 3, 'three hundred'), per: T`\approx 437`, perAt: wf(scene, 7, 'four hundred', 1) },
    { n: 8, expr: [['216', wf(scene, 4, 'two hundred')]], all: 512, allAt: wf(scene, 4, 'five hundred'), per: T`\approx 422`, perAt: wf(scene, 8, 'four hundred') },
  ];
  const rowStart = [wf(scene, 0, 'four'), wf(scene, 1, 'five'), wf(scene, 2, 'six'), wf(scene, 3, 'seven'), wf(scene, 4, 'eight')];
  const barAt = rows.map((r) => r.perAt);
  const gp = f >= win ? ease(f, win, 12) : 0;
  return (
    <>
      <FBox x={60} y={125} labelAt={0} bodyAt={0} size={50} />
      <ChoiceRow x={1060} y={130} size={48} greenAt={win} />
      {/* header */}
      <Label x={80} y={290} start={rowStart[0] - 6} center={false} size={50} color={C.muted}>n</Label>
      <Label x={190} y={290} start={rowStart[0] - 6} center={false} size={50} color={C.muted}>one-face</Label>
      <Label x={640} y={290} start={rowStart[0] - 6} center={false} size={50} color={C.muted}>all</Label>
      <Label x={820} y={290} start={wf(scene, 5, 'thousand')} center={false} size={50} color={C.muted}>per 1000</Label>
      {gp > 0 && <div style={{ position: 'absolute', left: 50, top: TY(2) - 10, width: 1040, height: 84, borderRadius: 20, background: 'rgba(33,196,93,0.18)', border: `4px solid ${OK}`, opacity: gp }} />}
      {rows.map((r, k) => (
        <div key={r.n}>
          <EqSplit x={80} y={TY(k)} size={56} parts={[[`${r.n}`, rowStart[k]]]} />
          <EqSplit x={190} y={TY(k)} size={56} parts={r.expr} />
          <EqSplit x={640} y={TY(k)} size={56} parts={[[`${r.all}`, r.allAt]]} />
          <EqSplit x={820} y={TY(k)} size={56} parts={[[r.per, r.perAt]]} lastColor={k === 2 && f >= win ? OK : undefined} />
        </div>
      ))}
      {/* bars */}
      <Label x={1520} y={235} start={barAt[0]} size={48} color={C.muted}>zoomed in</Label>
      <div style={{ position: 'absolute', left: 1130, top: BASE, width: 740, height: 6, background: MET, borderRadius: 3, opacity: ease(f, barAt[0], 10) }} />
      {rows.map((r, k) => {
        const h = bh(PERK[r.n]) * ease(f, barAt[k], 22);
        const winBar = k === 2 && f >= win;
        return (
          <div key={r.n}>
            <div style={{ position: 'absolute', left: BX(k), top: BASE - h, width: 100, height: h, borderRadius: '12px 12px 0 0', background: winBar ? OK : '#b8bfd6' }} />
            <Label x={BX(k) + 50} y={BASE + 10} start={barAt[k]} size={52} color={winBar ? OK : C.ink}>{r.n}</Label>
          </div>
        );
      })}
      <Chime at={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- sol2 ----------
const Cross: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number }> = ({ x0, x1, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  const o = 1 - ease(f, end - 7, 7);
  const a = [x0, y + 40], b = [x1, y + 126], c = [x0, y + 126], d = [x1, y + 40];
  const seg = (s: number[], e: number[], key: string) => {
    const ex = s[0] + (e[0] - s[0]) * p, ey = s[1] + (e[1] - s[1]) * p;
    const ang = Math.atan2(e[1] - s[1], e[0] - s[0]);
    const h = (r: number) => `${ex - 24 * Math.cos(ang - r)},${ey - 24 * Math.sin(ang - r)}`;
    return (
      <g key={key}>
        <line x1={s[0]} y1={s[1]} x2={ex} y2={ey} stroke={VIO} strokeWidth={7} strokeLinecap="round" />
        <polygon points={`${ex},${ey} ${h(0.45)} ${h(-0.45)}`} fill={VIO} />
      </g>
    );
  };
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>{seg(a, b, 'a')}{seg(c, d, 'b')}</svg>;
};

const FR = (n: number) => 6 * (n - 2) ** 2 / n ** 3;
const CHX = (n: number) => 420 + (n - 3) * 130;
const CHY = (v: number) => 790 - ((v - 0.2) / 0.26) * 430;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const ns = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const pts = ns.map((n) => [CHX(n), CHY(FR(n))] as [number, number]);
  const riseAt = wf(scene, 9, 'rise');
  const fallAt = wf(scene, 10, 'only');
  const p1 = ease(f, riseAt, 40);
  const p2 = ease(f, fallAt, 50);
  const seg = (a: number, b: number) => `M${pts.slice(a, b + 1).map((p) => p.join(',')).join(' L')}`;
  const len = (a: number, b: number) => pts.slice(a, b).reduce((s, p, i) => s + Math.hypot(pts[a + i + 1][0] - p[0], pts[a + i + 1][1] - p[1]), 0);
  const l1 = len(0, 3), l2 = len(3, 9);
  const dotOn = (i: number) => (i <= 3 ? p1 >= i / 3 - 0.001 && f >= riseAt : p2 >= (i - 3) / 6 - 0.001 && f >= fallAt);
  const pulse = (s: number) => 1 + 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 28)));
  const p4 = wf(scene, 11, 'four'), p8 = wf(scene, 11, 'eight');
  return (
    <>
      <Chip x={960} y={180} center soft start={wf(scene, 0, 'no rounding')} end={L(2)} color={VIO} size={56}>no rounding</Chip>
      <EqSplit x={960} y={330} center size={72} end={L(3)} parts={[
        [T`\dfrac{96}{216}`, wf(scene, 1, 'ninety-six')],
        ['=', wf(scene, 1, 'is')],
        [T`\dfrac{4}{9}`, wf(scene, 1, 'four')],
      ]} />
      {/* 6 vs 5 */}
      <Chip x={960} y={170} center start={wf(scene, 2, 'six')} end={L(6)} color={VIO} size={56}>6 vs 5</Chip>
      <Frac x={680} y={240} num="4" den="9" sNum={wf(scene, 3, 'four')} sDen={wf(scene, 3, 'nine') } end={L(6)} />
      <Frac x={1240} y={240} num="54" den="125" sNum={wf(scene, 3, 'fifty-four')} sDen={wf(scene, 3, 'one hundred')} end={L(6)} />
      <Cross x0={790} x1={1130} y={240} start={wf(scene, 3, 'cross')} end={L(6)} />
      <EqSplit x={420} y={500} size={64} end={L(6)} parts={[[T`4\times 125`, wf(scene, 4, 'four')], ['=500', wf(scene, 4, 'five hundred')]]} />
      <EqSplit x={1010} y={500} size={64} end={L(6)} parts={[[T`9\times 54`, wf(scene, 5, 'nine')], ['=486', wf(scene, 5, 'eighty-six')]]} />
      <Eq x={960} y={610} center start={wf(scene, 5, 'six')} end={L(6)} tex={T`500>486`} size={64} />
      <Chip x={960} y={715} center start={wf(scene, 5, 'wins')} end={L(6)} color={OK} size={56}>6 beats 5</Chip>
      {/* 6 vs 7 */}
      <Chip x={960} y={170} center start={wf(scene, 6, 'six')} end={L(9)} color={VIO} size={56}>6 vs 7</Chip>
      <Frac x={680} y={240} num="4" den="9" sNum={wf(scene, 6, 'four')} sDen={wf(scene, 6, 'nine')} end={L(9)} />
      <Frac x={1240} y={240} num="150" den="343" sNum={wf(scene, 6, 'one hundred')} sDen={wf(scene, 6, 'three hundred')} end={L(9)} />
      <Cross x0={790} x1={1130} y={240} start={wf(scene, 6, 'against')} end={L(9)} />
      <EqSplit x={380} y={500} size={64} end={L(9)} parts={[[T`4\times 343`, wf(scene, 7, 'four')], ['=1372', wf(scene, 7, 'one thousand')]]} />
      <EqSplit x={990} y={500} size={64} end={L(9)} parts={[[T`9\times 150`, wf(scene, 8, 'nine')], ['=1350', wf(scene, 8, 'one thousand')]]} />
      <Eq x={960} y={610} center start={wf(scene, 8, 'six')} end={L(9)} tex={T`1372>1350`} size={64} />
      <Chip x={960} y={715} center start={wf(scene, 8, 'wins')} end={L(9)} color={OK} size={56}>6 beats 7</Chip>
      <Chip x={1390} y={715} start={wf(scene, 8, 'hair')} end={L(9)} color={AMB} size={50}>by a hair</Chip>
      {/* tug of war + chart */}
      <Win from={L(9)} to={INF}>
        <div style={{ position: 'absolute', left: 380, top: 250, width: 1160, height: 10, background: '#b88a52', borderRadius: 5 }} />
        <div style={{ position: 'absolute', left: 940, top: 232, width: 40, height: 46, background: RED, clipPath: 'polygon(0 0,100% 50%,0 100%)' }} />
      </Win>
      <EqSplit x={160} y={170} size={60} end={L(12)} parts={[
        [<span key="a" style={{ color: VIO, fontSize: 54, fontWeight: 900 }}>one-face</span>, wf(scene, 9, 'one-face')],
        [T`\sim n^2`, wf(scene, 9, 'squared')],
      ]} />
      <EqSplit x={1330} y={170} size={60} end={L(12)} parts={[
        [<span key="b" style={{ color: MET, fontSize: 54, fontWeight: 900 }}>whole cube</span>, wf(scene, 10, 'whole')],
        [T`\sim n^3`, wf(scene, 10, 'cubed')],
      ]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={seg(0, 3)} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={l1} strokeDashoffset={l1 * (1 - p1)} opacity={f >= riseAt ? 1 : 0} />
        <path d={seg(3, 9)} stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={l2} strokeDashoffset={l2 * (1 - p2)} opacity={f >= fallAt ? 1 : 0} />
        {pts.map((p, i) => dotOn(i) && (
          <circle key={i} cx={p[0]} cy={p[1]} r={(i === 3 ? 18 : 13) * ((ns[i] === 4 ? pulse(p4) : ns[i] === 8 ? pulse(p8) : 1))} fill={i === 3 ? VIO : '#fff'} stroke={i === 3 ? VIO : i < 3 ? VIO : MET} strokeWidth={6} />
        ))}
      </svg>
      <Label x={CHX(6)} y={CHY(FR(6)) - 90} start={wf(scene, 10, 'six')} end={INF} size={56} weight={900} color={VIO}>n = 6</Label>
      <Label x={CHX(4) - 70} y={CHY(FR(4)) + 4} start={p4} size={52} weight={900} color={VIO}>4</Label>
      <Label x={CHX(8)} y={CHY(FR(8)) + 24} start={p8} size={52} weight={900} color={MET}>8</Label>
      <Card x={300} y={170} w={1320} h={110} start={wf(scene, 12, 'too')} color={VIO} />
      <Label x={960} y={190} start={wf(scene, 12, 'too')} size={52} w={1240}>Too close to estimate? Compare exactly.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const pulseOf = (idx: number, a: number, b: number) => ({ redIdx: idx, redAt: a, redEnd: b });
  const rowProps =
    f < L(2) ? { ...pulseOf(4, 0, L(2)), strikeAt: wf(scene, 1, 'share') }
    : f < L(4) ? pulseOf(3, L(2), L(4))
    : f < L(6) ? pulseOf(1, L(4), L(6))
    : pulseOf(0, L(6), INF);
  const sOne = Math.sqrt(216) * 14, sAll = Math.sqrt(512) * 14;
  // any-paint chart
  const any = [4, 5, 6, 7, 8].map((n) => 1 - (n - 2) ** 3 / n ** 3);
  const ax = (i: number) => 960 + i * 190, ay = (v: number) => 750 - ((v - 0.55) / 0.35) * 330;
  const fall = ease(f, L(7), 60);
  const pb = ease(f, wf(scene, 4, 'four'), 22);
  return (
    <>
      <ChoiceRow x={60} y={130} size={48} {...rowProps} />
      <Card x={120} y={240} w={1680} h={600} start={0} end={INF} />
      {/* E */}
      <Win from={0} to={L(2)}>
        <div style={{ position: 'absolute', left: 340, top: 650 - sOne, width: sOne, height: sOne, background: VIO, borderRadius: 14 }} />
        <div style={{ position: 'absolute', left: 340, top: 650 - sOne, width: sOne, height: sOne, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: '#fff', opacity: ease(f, wf(scene, 0, 'two hundred'), 10) }}>216</div>
        <Label x={340 + sOne / 2} y={670} start={wf(scene, 0, 'one-face')} size={50}>one-face</Label>
      </Win>
      <Win from={wf(scene, 1, 'five hundred')} to={L(2)}>
        <div style={{ position: 'absolute', left: 870, top: 650 - sAll, width: sAll, height: sAll, background: '#b8bfd6', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: '#fff' }}>512</div>
        <Label x={870 + sAll / 2} y={670} start={wf(scene, 1, 'in all')} size={50}>all cubes</Label>
      </Win>
      <Label x={1560} y={470} start={wf(scene, 1, 'share')} end={L(2)} size={56} weight={900} color={RED} w={380}>count up, share down</Label>
      {/* D */}
      <EqSplit x={330} y={380} size={64} end={L(4)} parts={[[T`n=6`, wf(scene, 3, 'six')], [T`\to 44\%`, wf(scene, 3, 'forty-four')]]} />
      <EqSplit x={1130} y={380} size={64} end={L(4)} parts={[[T`n=7`, wf(scene, 2, 'seven')], [T`\to 44\%`, wf(scene, 3, 'forty-four')]]} />
      <Label x={960} y={365} start={wf(scene, 3, 'both')} end={L(4)} size={90} weight={900} color={RED}>= ?</Label>
      <Label x={960} y={560} start={wf(scene, 3, 'rounded')} end={L(4)} size={54} weight={800} color={C.muted}>rounding hides the gap</Label>
      {/* B */}
      <Win from={wf(scene, 4, 'five')} to={L(6)}>
        <div style={{ position: 'absolute', left: 640, top: 720 - 328 * pb, width: 170, height: 328 * pb, background: '#b8bfd6', borderRadius: '12px 12px 0 0' }} />
        <div style={{ position: 'absolute', left: 560, top: 344, width: 520, height: 0, borderTop: `6px dashed ${OK}` }} />
        <div style={{ position: 'absolute', left: 560, top: 720, width: 520, height: 6, background: MET, borderRadius: 3 }} />
      </Win>
      <EqSplit x={1130} y={500} size={64} end={L(6)} parts={[['432', wf(scene, 4, 'four hundred')], [T`\text{per }1000`, wf(scene, 4, 'per')]]} />
      <Label x={830} y={385} start={wf(scene, 5, 'short')} end={L(6)} center={false} size={52} weight={900} color={RED}>short</Label>
      {/* A */}
      <IsoCube n={4} u={62} cx={440} cy={540} opacity={ease(f, L(6), 10)} />
      <Label x={760} y={290} start={wf(scene, 6, 'four')} center={false} size={56} weight={900} color={RED}>n = 4: any paint</Label>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: f >= L(7) ? 1 : 0 }}>
        <path d={`M${any.map((v, i) => `${ax(i) - 180},${ay(v)}`).join(' L')}`} stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - fall)} />
        {any.map((v, i) => fall >= i / 4 - 0.001 && <circle key={i} cx={ax(i) - 180} cy={ay(v)} r={i === 0 ? 18 : 13} fill={i === 0 ? RED : '#fff'} stroke={i === 0 ? RED : MET} strokeWidth={6} />)}
      </svg>
      <Label x={ax(0) - 150} y={ay(any[0]) - 90} center={false} start={wf(scene, 7, 'smallest')} size={52} weight={900} color={RED}>smallest</Label>
    </>
  );
};

// ---------- variant ----------
const VCUBE = { top: 0, r: 1, l: 1 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <IsoCube n={9} u={38} cx={470} cy={480} paint={VCUBE} />
    <QCardVariant x={880} y={190} w={980} sz={52} m={wf(scene, 1, 'at least')} />
    <Chip x={880} y={640} start={wf(scene, 0, 'four')} color={GRN} size={56}>4 side faces</Chip>
    <Chip x={880} y={740} start={wf(scene, 0, 'bare')} color={MET} soft size={50}>top and bottom: bare</Chip>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCardVariant x={60} y={170} w={1240} sz={52} />
    <IsoCube n={9} u={12} cx={1600} cy={215} paint={VCUBE} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const win = wf(scene, 7, 'four');
  const rowsAt = [wf(scene, 4, 'three'), wf(scene, 5, 'four'), wf(scene, 5, 'five'), wf(scene, 6, 'six')];
  const TV = (k: number) => 250 + k * 110;
  const val: [string, string, number][] = [['3', T`\to\approx 444`, wf(scene, 4, 'four hundred')], ['4', T`\to 500`, wf(scene, 5, 'five hundred')], ['5', T`\to 480`, wf(scene, 5, 'four hundred')], ['6', T`\to\approx 444`, wf(scene, 6, 'four hundred')]];
  return (
    <>
      <FaceGrid x={GX} y={GY} cell={GC} n={GN} mode="cols" showAt={0} end={L(4)} greyAt={wf(scene, 0, 'peel')} tag2At={wf(scene, 0, 'two')} />
      <HBrace x0={GX + GC} x1={GX + (GN - 1) * GC} y={GY - 36} label="n − 2" start={wf(scene, 1, 'minus')} end={L(4)} color={VIO} />
      <VBrace x={GX - 30} y0={GY} y1={GY + GN * GC} label="n" start={wf(scene, 1, 'n', 1)} end={L(4)} />
      <Label x={950} y={300} center={false} start={wf(scene, 1, 'bare')} end={L(2)} size={50} color={C.muted}>bare above</Label>
      <Label x={950} y={700} center={false} start={wf(scene, 1, 'bare')} end={L(2)} size={50} color={C.muted}>bare below</Label>
      <Eq x={1020} y={170} start={wf(scene, 2, 'four times')} end={wf(scene, 3, 'over')} tex={T`4n(n-2)`} size={64} />
      <Eq x={1020} y={270} start={wf(scene, 3, 'over')} end={L(4)} tex={T`\dfrac{4n(n-2)}{n^3}`} size={64} />
      <Eq x={1020} y={470} start={wf(scene, 3, 'four')} end={L(4)} tex={T`=\dfrac{4(n-2)}{n^2}`} size={64} />
      <Eq x={1020} y={300} start={L(4)} tex={T`\text{share}=\dfrac{4(n-2)}{n^2}`} size={60} />
      <Label x={190} y={170} center={false} start={L(4)} end={INF} size={50} color={C.muted}>per 1000</Label>
      {val.map(([n, v, s], k) => {
        const green = k === 1 && f >= win;
        return (
          <div key={n}>
            <Win from={rowsAt[k]} to={INF}>
              {green && <div style={{ position: 'absolute', left: 160, top: TV(k) - 14, width: 640, height: 96, borderRadius: 20, background: 'rgba(33,196,93,0.18)', border: `4px solid ${OK}` }} />}
            </Win>
            <EqSplit x={190} y={TV(k)} size={64} parts={[[`n=${n}`, rowsAt[k]], [v, s]]} lastColor={green ? OK : undefined} />
            {green && <Label x={720} y={TV(k) + 8} start={win} size={60} weight={900} color={OK}>✓</Label>}
          </div>
        );
      })}
      <Chime at={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <FBox x={560} y={260} labelAt={wf(scene, 0, 'formula')} bodyAt={wf(scene, 0, 'formula')} end={L2} size={72} />
      <Chip x={960} y={520} center start={wf(scene, 0, 'test')} end={L2} color={VIO} size={62}>test each size</Chip>
      <Label x={960} y={270} start={wf(scene, 1, 'divide')} end={L3 + 400} size={78} weight={900} color={GRN}>Always divide by the whole</Label>
      <Label x={960} y={400} start={wf(scene, 1, 'count')} end={L3 + 400} size={60} weight={800}>a count can grow while its share shrinks</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy stacking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-formula': Formula,
  'sol1-table': Table,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the exploded painted cube with its face-centre cubes purple, three growing cubes under it. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Pick the', <span key="b" style={{ color: VIO }}>Best n</span>]}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720 }}>
      <IsoCube n={3} u={50} cx={950} cy={240} full explode={0.45} hl={1} />
      <IsoCube n={1} u={34} cx={780} cy={610} />
      <IsoCube n={1} u={50} cx={950} cy={600} />
      <IsoCube n={1} u={68} cx={1130} cy={585} />
      <div style={{ position: 'absolute', left: 950 - 80, top: 440, width: 160, textAlign: 'center', fontSize: 120, fontWeight: 900, color: RED }}>?</div>
    </div>
  </ThumbFrame>
);
