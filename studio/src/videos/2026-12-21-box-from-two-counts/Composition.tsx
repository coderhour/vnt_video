import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-box-from-two-counts';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a623';
const RED = C.red;
const GREY = '#9aa3ad';
const PAINT = '#b5ecd5';
const ONE = '#3ccf99';
const G0 = '#f5a623';
const G1 = '#e8590c';
const G2 = '#8d5a1b';
const GCOL = [G0, G1, G2];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of consecutive spoken words, each searched behind the previous hit; `after` = a scene frame to start behind. */
const sw = (s: Scene, i: number, words: string, after = -1) => {
  const ws = WS(s, i);
  const from = s.lines[i].from;
  let cur = 0;
  while (cur < ws.length && from + ws[cur][1] <= after) cur++;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEndFull = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const bump = (f: number, s: number, d = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- building blocks ----------
type Part = [string, number];
/** Tex parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

/** Plain-text parts, each appearing at its own frame (parts carry their own spacing). */
const Txt: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; color?: string; weight?: number; center?: boolean; end?: number }> = ({
  x, y, parts, size = 56, color = C.ink, weight = 800, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'pre', fontSize: size, fontWeight: weight, lineHeight: 1.2, color, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (f >= s ? <span key={i} style={{ color: c ?? color, opacity: ease(f, s, 8) }}>{t}</span> : null))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Pill; children may hold <Seg> parts that appear at their own frame (the pill grows). */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'pre', display: 'flex', alignItems: 'center',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Seg: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return f >= a ? <span style={{ opacity: ease(f, a, 6) }}>{children}</span> : null;
};

/** A card (white) with growing text parts. */
const Card: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '10px 30px', fontSize: 52, fontWeight: 800, lineHeight: 1.25, border: border ? `4px solid ${border}` : '4px solid transparent', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 16}px)` }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const PopAt: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: `${x}px ${y}px`, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- isometric cuboid of unit cubes ----------
type Dims = [number, number, number];
type Cell = [string, number] | null;
type Face = 'l' | 'r' | 't';
type FillFn = (x: number, y: number, z: number, face: Face) => Cell;

const projF = (fr: Dims, s: number, cx: number, cy: number) => {
  const c = s * 0.866;
  const d = s * 0.5;
  const [A, B, H] = fr;
  const ox = cx - ((A - B) * c) / 2;
  const oy = cy - ((A + B) * d - H * s) / 2;
  return (i: number, j: number, k: number): [number, number] => [ox + (i - j) * c, oy + (i + j) * d - k * s];
};
const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');
const hproj = (d: Dims, s: number) => (d[0] + d[1]) * s * 0.5 + d[2] * s;
const pcount = (x: number, y: number, z: number, d: Dims) => Number(x === 0) + Number(x === d[0] - 1) + Number(y === 0) + Number(y === d[1] - 1) + Number(z === 0) + Number(z === d[2] - 1);
const SHADE = { l: 0.17, r: 0.08, t: 0 };
const paintFill: FillFn = () => [PAINT, 1];
const solid = (col: string): FillFn => () => [col, 1];

const Cuboid: React.FC<{ dims: Dims; s: number; cx: number; cy: number; fr?: Dims; org?: Dims; fill?: FillFn; grid?: boolean; solidCol?: string; opacity?: number; dx?: number; dy?: number }> = ({
  dims, s, cx, cy, fr, org = [0, 0, 0], fill = paintFill, grid = true, solidCol = GRN, opacity = 1, dx = 0, dy = 0,
}) => {
  if (opacity <= 0.001) return null;
  const [a, b, c] = dims;
  const [ox, oy, oz] = org;
  const P = projF(fr ?? dims, s, cx, cy);
  const sw = Math.max(1.5, s / 28);
  const out: React.ReactNode[] = [];
  const cell = (key: string, q: [number, number][], col: string, op: number, sh: number) => {
    out.push(<polygon key={key} points={pts(q)} fill={col} fillOpacity={op * opacity} stroke="#fff" strokeOpacity={0.75 * op * opacity} strokeWidth={sw} strokeLinejoin="round" />);
    if (sh > 0) out.push(<polygon key={key + 's'} points={pts(q)} fill="#101830" fillOpacity={sh * op * opacity} />);
  };
  if (!grid) {
    const faces: [string, [number, number][], number][] = [
      ['l', [P(ox, oy + b, oz), P(ox + a, oy + b, oz), P(ox + a, oy + b, oz + c), P(ox, oy + b, oz + c)], SHADE.l],
      ['r', [P(ox + a, oy, oz), P(ox + a, oy + b, oz), P(ox + a, oy + b, oz + c), P(ox + a, oy, oz + c)], SHADE.r],
      ['t', [P(ox, oy, oz + c), P(ox + a, oy, oz + c), P(ox + a, oy + b, oz + c), P(ox, oy + b, oz + c)], SHADE.t],
    ];
    faces.forEach(([k, q, sh]) => cell(k, q, solidCol, 1, sh));
  } else {
    for (let u = 0; u < a; u++) for (let v = 0; v < c; v++) {
      const fc = fill(u, b - 1, v, 'l');
      if (fc) cell(`l${u}-${v}`, [P(ox + u, oy + b, oz + v), P(ox + u + 1, oy + b, oz + v), P(ox + u + 1, oy + b, oz + v + 1), P(ox + u, oy + b, oz + v + 1)], fc[0], fc[1], SHADE.l);
    }
    for (let u = 0; u < b; u++) for (let v = 0; v < c; v++) {
      const fc = fill(a - 1, u, v, 'r');
      if (fc) cell(`r${u}-${v}`, [P(ox + a, oy + u, oz + v), P(ox + a, oy + u + 1, oz + v), P(ox + a, oy + u + 1, oz + v + 1), P(ox + a, oy + u, oz + v + 1)], fc[0], fc[1], SHADE.r);
    }
    for (let u = 0; u < a; u++) for (let v = 0; v < b; v++) {
      const fc = fill(u, v, c - 1, 't');
      if (fc) cell(`t${u}-${v}`, [P(ox + u, oy + v, oz + c), P(ox + u + 1, oy + v, oz + c), P(ox + u + 1, oy + v + 1, oz + c), P(ox + u, oy + v + 1, oz + c)], fc[0], fc[1], SHADE.t);
    }
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={1920} height={1080}>
      <g transform={`translate(${dx} ${dy})`}>{out}</g>
    </svg>
  );
};

/** Colour a box by cube class from given frames (one-face / edge / corner). */
type Hi = { one?: number; edge?: number; corner?: number };
const classFill = (d: Dims, f: number, hi: Hi, op = 1): FillFn => (x, y, z) => {
  const k = pcount(x, y, z, d);
  if (k === 1 && hi.one !== undefined && f >= hi.one) return [ONE, op];
  if (k === 2 && hi.edge !== undefined && f >= hi.edge) return [AMB, op];
  if (k >= 3 && hi.corner !== undefined && f >= hi.corner) return [GREY, op];
  return [PAINT, op];
};

/** The 12 edges of a box as thick rods (three directions = three groups). */
const Edges: React.FC<{ dims: Dims; s: number; cx: number; cy: number; base: number; at: [number, number, number] }> = ({ dims, s, cx, cy, base, at: gat }) => {
  const f = useCurrentFrame();
  if (f < base) return null;
  const [a, b, c] = dims;
  const P = projF(dims, s, cx, cy);
  const J = [0.5, b - 0.5], K = [0.5, c - 0.5], I = [0.5, a - 0.5];
  const segs: [number, [number, number], [number, number]][] = [];
  J.forEach((j) => K.forEach((k) => segs.push([0, P(0.5, j, k), P(a - 0.5, j, k)])));
  I.forEach((i) => K.forEach((k) => segs.push([1, P(i, 0.5, k), P(i, b - 0.5, k)])));
  I.forEach((i) => J.forEach((j) => segs.push([2, P(i, j, 0.5), P(i, j, c - 0.5)])));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }} width={1920} height={1080}>
      {segs.map(([g, p, q], i) => (
        <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={f >= gat[g] ? GCOL[g] : AMB} strokeWidth={s * 0.5} strokeLinecap="round" opacity={0.95 * ease(f, base, 10)} />
      ))}
    </svg>
  );
};

/** A small pill at a pixel position. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = VIO, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '0 22px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{children}</div>
  );
};

const PLAIN: Dims = [5, 4, 3]; // width : depth : height = 5 : 4 : 3, off-scale on purpose
const PlainBox: React.FC<{ s: number; cx: number; cy: number; opacity?: number; dx?: number }> = ({ s, cx, cy, opacity = 1, dx = 0 }) => (
  <Cuboid dims={PLAIN} s={s} cx={cx} cy={cy} grid={false} solidCol={GRN} opacity={opacity} dx={dx} />
);
const GEN: Dims = [5, 4, 6]; // generic box for solution 1 (not the answer's size)
const ANS: Dims = [3, 4, 8];

/** Count chip "label: ?" that fills with its value. */
const CountChip: React.FC<{ x: number; y: number; label: string; value: string; start: number; valAt: number; color: string }> = ({ x, y, label, value, start, valAt, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const has = f >= valAt;
  const sc = pop(f, start) * (1 + 0.12 * bump(f, valAt, 18));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${sc})`, whiteSpace: 'nowrap', background: has ? color : '#fff', color: has ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {label}: {has ? value : '?'}
    </div>
  );
};
const CHIP1 = { x: 600, y: 700 };
const CHIP2 = { x: 1290, y: 700 };

// ---------- question card and the five choice chips ----------
const Mk: React.FC<{ on: number; col?: string; children: React.ReactNode }> = ({ on, col = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${col},${col})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>{children}</span>;
};
type QM = { whole?: number; painted?: number; cut?: number; none?: number; two?: number };
const QCard: React.FC<{ x: number; y: number; w: number; m?: QM }> = ({ x, y, w, m = {} }) => {
  const f = useCurrentFrame();
  const o = (k: keyof QM) => m[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A box with <Mk on={o('whole')}>whole-number side lengths</Mk> is <Mk on={o('painted')}>painted on all six faces</Mk> and then <Mk on={o('cut')}>cut into unit cubes</Mk>. <Mk on={o('none')} col="rgba(123,97,255,0.16)">Exactly 12 of the unit cubes have no paint</Mk>, and <Mk on={o('two')} col="rgba(245,166,35,0.22)">exactly 36 have exactly two painted faces</Mk>. How many unit cubes are there in all?
    </div>
  );
};
const CH = ['60', '72', '84', '90', '96'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; struck?: number[] }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF, struck = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i], 26);
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const st = struck[i] !== undefined && f >= struck[i];
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : st ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <span style={{ textDecoration: st ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 5 }}>{c}</span>
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tp = wf(scene, 0, 'pieces');
  const two = wf(scene, 0, 'two');
  const cnt = wf(scene, 0, 'counts');
  const kn = ease(f, tp - 8, 22);
  const q = ease(f, tp + 16, 26);
  const ghost = 1 - 0.7 * ease(f, two, 14);
  const BX = 800, BY = 390, S = 64;
  const knifeO = ease(f, tp - 8, 6) * (1 - ease(f, tp + 24, 10));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(0px 0px, ${BX - q * 34}px 0px, ${BX - q * 34}px 1080px, 0px 1080px)` }}>
        <PlainBox s={S} cx={BX} cy={BY} dx={-q * 34} opacity={ghost} />
      </div>
      <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(${BX + q * 34}px 0px, 1920px 0px, 1920px 1080px, ${BX + q * 34}px 1080px)` }}>
        <PlainBox s={S} cx={BX} cy={BY} dx={q * 34} opacity={ghost} />
      </div>
      <div style={{ position: 'absolute', left: BX - 420 + kn * 420 - 3 + (q > 0 ? 0 : 0), top: 90, width: 6, height: 620, background: C.ink, borderRadius: 3, opacity: knifeO, boxShadow: '0 0 18px rgba(51,51,51,0.45)' }} />
      {[[1330, 290, 0], [1500, 420, 8], [1340, 560, 16]].map(([x, y, d], i) => (
        <PopAt key={i} x={x} y={y} start={tp + 24 + d}>
          <Cuboid dims={[1, 1, 1]} s={74} cx={x} cy={y} fill={solid('#e9fbf3')} />
        </PopAt>
      ))}
      <CountChip {...CHIP1} label="no paint" value="?" start={two} valAt={INF} color={VIO} />
      <CountChip {...CHIP2} label="two painted faces" value="?" start={cnt} valAt={INF} color={AMB} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 64 - 24 * k;
  const cx = 800 - 500 * k;
  const cy = 390 - 20 * k;
  const pulses = sw(scene, 4, 'sixty seventy-two eighty-four ninety ninety-six');
  const tw = wf(scene, 2, 'twelve');
  const t36 = wf(scene, 3, 'thirty-six');
  return (
    <>
      <PlainBox s={s} cx={cx} cy={cy} opacity={0.3 + 0.7 * ease(f, 0, 14)} />
      <QCard x={640} y={120} w={1220} m={{ whole: wf(scene, 1, 'whole-number'), painted: wf(scene, 1, 'painted'), cut: wf(scene, 2, 'cut'), none: wf(scene, 2, 'exactly'), two: wf(scene, 3, 'exactly') }} />
      <ChoiceRow x={640} y={535} pulses={pulses} />
      <CountChip {...CHIP1} label="no paint" value="12" start={-30} valAt={tw} color={VIO} />
      <CountChip {...CHIP2} label="two painted faces" value="36" start={-30} valAt={t36} color={AMB} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const tw = wf(scene, 0, 'twelve');
  const t36 = wf(scene, 0, 'thirty-six');
  const [aR, aT] = [wf(scene, 1, 'two'), wf(scene, 1, 'faces')];
  return (
    <>
      <PlainBox s={56} cx={400} cy={420} opacity={ease(f, 0, 8) * (1 - ease(f, L1 - 4, 10))} />
      <Label x={900} y={140} start={wf(scene, 0, 'two')} center={false} size={52} color={C.muted}>What we know</Label>
      <Chip x={900} y={225} start={tw} color={VIO} size={52}>
        <Seg at={tw}>12 cubes</Seg><Seg at={wf(scene, 0, 'no')}>: no paint</Seg>
      </Chip>
      <Chip x={900} y={340} start={t36} color={AMB} size={52}>
        <Seg at={t36}>36 cubes</Seg><Seg at={wf(scene, 0, 'exactly')}>: exactly </Seg><Seg at={wf(scene, 0, 'two', 0, 0, 1)}>2</Seg><Seg at={wf(scene, 0, 'faces')}> painted faces</Seg>
      </Chip>
      <Win from={L1 - 4}>
        <Cuboid dims={[1, 1, 1]} s={190} cx={420} cy={400} fill={(x, y, z, face) => (face === 'r' ? (f >= aR ? [OK, 1] : ['#e9ecf4', 1]) : face === 't' ? (f >= aT ? [OK, 1] : ['#e9ecf4', 1]) : ['#e9ecf4', 1])} />
        <Tag x={420} y={680} start={aR} color={OK} size={52}>where 2 painted faces meet</Tag>
      </Win>
      <Card x={900} y={480} start={wf(scene, 2, 'total')} border={OK} w={900}>
        <div>Total = every unit cube,</div>
        <div>painted or not <span style={{ color: OK }}>?</span></div>
      </Card>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={125} w={1240} />
    <ChoiceRow x={60} y={560} />
    <PlainBox s={26} cx={1620} cy={210} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the inside block ----------
const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const peel = wf(scene, 0, 'peel');
  const inside = wf(scene, 0, 'inside');
  const sh = 1 - 0.62 * ease(f, peel, 24);
  const lift = ease(f, inside, 26);
  const [bx, by, bs] = [430, 480, 50];
  const three = wf(scene, 1, 'three');
  const mn = sw(scene, 2, 'minus two');
  const trip = sw(scene, 2, 'three inside sides');
  const twl = wf(scene, 2, 'twelve');
  const sq = (i: number) => {
    const end = i === 0 || i === 4;
    const on = f >= mn[1];
    const col = on ? (end ? '#d5d9e2' : VIO) : PAINT;
    return (
      <div key={i} style={{ position: 'absolute', left: 980 + i * 96, top: 480, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 10, background: col, border: '4px solid #fff', boxShadow: '0 2px 8px rgba(30,40,80,0.15)' }}>
        {end && f >= mn[0] && <div style={{ position: 'absolute', left: 8, right: 8, top: 34, height: 8, background: RED, borderRadius: 4, transform: 'rotate(-35deg)', opacity: ease(f, i === 0 ? mn[0] : mn[1], 8) }} />}
      </div>
    );
  };
  return (
    <>
      <Cuboid dims={[3, 2, 4]} org={[1, 1, 1]} fr={GEN} s={bs} cx={bx} cy={by} fill={solid(VIO)} dx={lift * 380} />
      <Cuboid dims={GEN} s={bs} cx={bx} cy={by} fill={(x, y, z, fc) => [PAINT, sh]} />
      <Label x={810} y={672} start={wf(scene, 0, 'block')} size={52} color={VIO}>inside block</Label>
      <Card x={980} y={140} start={wf(scene, 1, 'bare')} border={VIO} w={880}>
        <div><Seg at={wf(scene, 1, 'bare')}>bare cubes exist</Seg></div>
        <div><Seg at={wf(scene, 1, 'every')}>→ every box side ≥ </Seg><Seg at={three}>3</Seg></div>
      </Card>
      <Win from={wf(scene, 2, 'box')}>
        {[0, 1, 2, 3, 4].map(sq)}
        <Label x={1220} y={410} start={wf(scene, 2, 'box')} size={48} color={C.muted}>one box side</Label>
        <Txt x={980} y={600} size={52} color={VIO} parts={[['inside side = box side −', mn[0]], [' 2', mn[1]]]} />
        <EqSplit x={980} y={720} size={64} color={VIO} parts={[[T`\square`, trip[0]], [T`{}\times\square`, trip[1]], [T`{}\times\square`, trip[2]], [T`{}= 12`, twl]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- solution 1: the edges ----------
const Edge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [bx, by, bs] = [430, 480, 50];
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const edgeT = wf(scene, 0, 'edge');
  const cornT = wf(scene, 0, 'corner');
  const dropT = wf(scene, 1, 'drop');
  const leftT = wf(scene, 1, 'left');
  const matchT = wf(scene, 1, 'matches');
  const twelve = wf(scene, 2, 'twelve');
  const gr = sw(scene, 2, 'four each way');
  const insideT = wf(scene, 2, 'inside');
  const dropK = ease(f, dropT, 22);
  const slide = ease(f, leftT + 4, 30);
  const edgesOn = f >= wf(scene, 2, 'edges');
  const rod = (x: number, y: number, z: number) => x === 4 && y === 3 && z >= 1 && z <= 4;
  const cor = (x: number, y: number, z: number) => x === 4 && y === 3 && (z === 0 || z === 5);
  const fill: FillFn = (x, y, z) => {
    if (edgesOn) return [PAINT, 0.3];
    if (cor(x, y, z)) return f >= dropT ? null : f >= cornT ? [GREY, 1] : f >= edgeT ? [AMB, 1] : [PAINT, 1];
    if (rod(x, y, z)) return f >= leftT + 4 ? [AMB, 0.35] : f >= edgeT ? [AMB, 1] : [PAINT, 1];
    return [PAINT, 1];
  };
  // inside block at the right
  const [qx, qy] = [1330, 520];
  const Q = projF([3, 2, 4], bs, qx, qy);
  const rodTargetX = Q(3, 2, 0)[0] + 112;
  const rodBottomY = Q(3, 2, 0)[1];
  const rodNowBottom = projF(GEN, bs, bx, by)(5, 4, 1)[1];
  const rodNowX = projF(GEN, bs, bx, by)(5, 4, 1)[0];
  const blockWin = { from: leftT - 4, to: L3 };
  const bar = (p: [number, number], q: [number, number], col: string) => <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={col} strokeWidth={14} strokeLinecap="round" />;
  const GP = projF(GEN, bs, bx, by);
  const tagPos = (g: number): [number, number] => {
    if (g === 0) { const p = GP(2.5, 3.5, 5.5); return [p[0] - 80, p[1] - 40]; }
    if (g === 1) { const p = GP(4.5, 2, 5.5); return [p[0] + 90, p[1] - 30]; }
    const p = GP(4.5, 3.5, 3); return [p[0] + 100, p[1] + 30];
  };
  const rows = sw(scene, 3, 'four three inside sides');
  return (
    <>
      <Cuboid dims={GEN} s={bs} cx={bx} cy={by} fill={fill} />
      {/* dropped corner cubes */}
      {[0, 5].map((z) => (
        <Cuboid key={z} dims={[1, 1, 1]} org={[4, 3, z]} fr={GEN} s={bs} cx={bx} cy={by} fill={solid(GREY)} dy={dropK * 150} opacity={f >= dropT ? 1 - dropK : 0} />
      ))}
      {/* the sliding rod */}
      <Cuboid dims={[1, 1, 4]} org={[4, 3, 1]} fr={GEN} s={bs} cx={bx} cy={by} fill={solid(AMB)} dx={slide * (rodTargetX - rodNowX)} dy={slide * (rodBottomY - rodNowBottom)} opacity={f >= leftT + 4 && f < L3 ? 1 : 0} />
      <Edges dims={GEN} s={bs} cx={bx} cy={by} base={wf(scene, 2, 'edges')} at={[gr[0], gr[1], gr[2]]} />
      <Chip x={720} y={500} start={wf(scene, 0, 'two-face')} end={L2} color={AMB} size={48}>two-face cubes</Chip>
      <Chip x={720} y={640} start={cornT} end={L2} color={GREY} size={48}>corner cubes</Chip>
      <Win {...blockWin}>
        <Cuboid dims={[3, 2, 4]} s={bs} cx={qx} cy={qy} fill={solid(VIO)} />
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
          {f >= matchT && <>
            <line x1={Q(3, 2, 0)[0]} y1={Q(3, 2, 0)[1]} x2={rodTargetX} y2={Q(3, 2, 0)[1]} stroke={AMB} strokeWidth={4} strokeDasharray="10 8" />
            <line x1={Q(3, 2, 4)[0]} y1={Q(3, 2, 4)[1]} x2={rodTargetX} y2={Q(3, 2, 4)[1]} stroke={AMB} strokeWidth={4} strokeDasharray="10 8" />
          </>}
          {f >= insideT && f >= L2 && <>
            {bar(Q(0, 2, 4), Q(3, 2, 4), G0)}
            {bar(Q(3, 0, 4), Q(3, 2, 4), G1)}
            {bar(Q(3, 2, 0), Q(3, 2, 4), G2)}
          </>}
        </svg>
        <Label x={qx} y={745} start={leftT} size={52} color={VIO}>inside block</Label>
        <Label x={rodTargetX + 20} y={260} start={matchT} end={L2} size={52} color={AMB}>same length</Label>
      </Win>
      <Chip x={800} y={260} start={twelve} end={L3} color={AMB} size={52}>12 edges</Chip>
      {[0, 1, 2].map((g) => (
        <Tag key={g} x={tagPos(g)[0]} y={tagPos(g)[1]} start={gr[g]} end={L3} color={GCOL[g]} size={52}>×4</Tag>
      ))}
      <EqSplit x={880} y={240} size={64} parts={[[T`4`, rows[0]], [T`{}\times(`, wf(scene, 3, 'times')], [T`\textcolor{#f5a623}{\square}`, rows[1]], [T`{}+\textcolor{#e8590c}{\square}`, rows[2]], [T`{}+\textcolor{#8d5a1b}{\square})`, rows[3]], [T`{}= 36`, wf(scene, 3, 'thirty-six')]]} />
      <EqSplit x={880} y={400} size={64} parts={[[T`\textcolor{#f5a623}{\square}+\textcolor{#e8590c}{\square}+\textcolor{#8d5a1b}{\square}`, wf(scene, 3, 'those')], [T`{}= 9`, wf(scene, 3, 'nine')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the list ----------
const TRIPLES = [[1, 1, 7], [1, 2, 6], [1, 3, 5], [1, 4, 4], [2, 2, 5], [2, 3, 4], [3, 3, 3]];
const PRODS = [7, 12, 15, 16, 20, 24, 27];
const RY = (r: number) => 245 + r * 80;
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nine = wf(scene, 0, 'nine');
  const w1 = [sw(scene, 1, 'one one seven')];
  w1.push(sw(scene, 1, 'one two six', w1[0][2]));
  w1.push(sw(scene, 1, 'one three five', w1[1][2]));
  w1.push(sw(scene, 1, 'one four four', w1[2][2]));
  const w2 = [sw(scene, 2, 'two two five')];
  w2.push(sw(scene, 2, 'two three four', w2[0][2]));
  w2.push(sw(scene, 2, 'three three three', w2[1][2]));
  const tw = [...w1, ...w2];
  const pw = sw(scene, 3, 'seven twelve fifteen sixteen twenty twenty-four twenty-seven');
  const twelve = wf(scene, 4, 'twelve');
  const glow = wf(scene, 4, 'one', 0, 0, 1);
  const dimP = (r: number) => (r === 1 ? 1 : 1 - 0.7 * ease(f, twelve, 10));
  return (
    <>
      <div style={{ position: 'absolute', left: 300, top: 140, width: 1080, height: 690, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 10) }} />
      <Txt x={380} y={150} size={56} color={C.muted} parts={[['add to ', wf(scene, 0, 'add')], ['9', nine, VIO]]} />
      <Label x={1210} y={150} start={at(scene, 3)} center size={56} color={C.muted}>multiply</Label>
      <Label x={700} y={158} start={wf(scene, 0, 'smallest')} end={at(scene, 1)} center={false} size={48} color={C.muted}>smallest first</Label>
      {f >= glow && <div style={{ position: 'absolute', left: 330, top: RY(1) - 8, width: 1020, height: 80, borderRadius: 20, background: 'rgba(33,196,93,0.18)', border: `4px solid ${OK}`, opacity: ease(f, glow, 10) }} />}
      {tw.map((t, r) => (
        <Txt key={r} x={380} y={RY(r)} size={56} color={r === 1 && f >= glow ? OK : f >= glow ? '#b9bec9' : C.ink} parts={[[`${TRIPLES[r][0]}`, t[0]], [`, ${TRIPLES[r][1]}`, t[1]], [`, ${TRIPLES[r][2]}`, t[2]]]} />
      ))}
      {pw.map((t, r) => (
        <div key={r} style={{ position: 'absolute', left: 1130, top: RY(r) - 4, width: 160, textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.2, opacity: ease(f, t, 8) * dimP(r) * (r === 1 && f >= glow ? 1 : 1), color: r === 1 && f >= twelve ? OK : C.ink, transform: `scale(${r === 1 ? 1 + 0.15 * bump(f, twelve, 20) : 1})` }}>
          {PRODS[r]}
          {r === 1 && f >= twelve && <div style={{ position: 'absolute', left: 14, top: 0, right: 14, bottom: 0, border: `5px solid ${OK}`, borderRadius: 999, opacity: ease(f, twelve, 8) }} />}
        </div>
      ))}
    </>
  );
};

// ---------- solution 1: the box ----------
const BoxScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const [bx, by, bs] = [400, 480, 52];
  const put = wf(scene, 0, 'put');
  const dm = sw(scene, 0, 'one two six');
  const add = sw(scene, 0, 'add two every side');
  const e1 = sw(scene, 1, 'three four eight');
  const r1 = sw(scene, 1, 'three four twelve', e1[2]);
  const r2 = sw(scene, 1, 'twelve eight is', r1[2]);
  const end = lineEndFull(scene, 2);
  const shell = 0.55 * ease(f, put, 22) + 0.4 * ease(f, L1, 14);
  const P = projF(ANS, bs, bx, by);
  const pos: [number, number][] = [
    [P(1.5, 4, 0)[0] - 50, P(1.5, 4, 0)[1] + 50],
    [P(3, 2, 0)[0] + 50, P(3, 2, 0)[1] + 50],
    [P(3, 0, 4)[0] + 60, P(3, 0, 4)[1]],
  ];
  const labels = ['3', '4', '8'];
  const ansAt = at(scene, 2);
  return (
    <>
      <Cuboid dims={[1, 2, 6]} org={[1, 1, 1]} fr={ANS} s={bs} cx={bx} cy={by} fill={solid(VIO)} />
      <Cuboid dims={ANS} s={bs} cx={bx} cy={by} fill={() => [PAINT, shell]} />
      <EqSplit x={800} y={150} size={72} color={VIO} parts={[[T`1`, dm[0]], [T`{}\times 2`, dm[1]], [T`{}\times 6`, dm[2]]]} end={L1} />
      {pos.map(([x, y], i) => (
        <Tag key={i} x={x} y={y} start={add[1 + i] ?? add[2]} color={i === 0 ? VIO : VIO}>{f >= e1[i] ? labels[i] : '+2'}</Tag>
      ))}
      <EqSplit x={800} y={250} size={72} parts={[[T`3`, r1[0]], [T`{}\times 4`, r1[1]], [T`{}= 12`, r1[2]]]} />
      <EqSplit x={800} y={370} size={72} parts={[[T`12`, r2[0]], [T`{}\times 8`, r2[1]], [f >= ansAt ? T`\textcolor{#21c45d}{{}= 96}` : T`{}= {?}`, r2[2]]]} />
      <ChoiceRow x={800} y={560} start={r2[2]} greenAt={ansAt} />
      <Confetti x={1200} y={460} start={end} seed={7} />
      <Chime start={end} />
      <span style={{ display: 'none' }}>{L2 + add[0]}</span>
    </>
  );
};

// ---------- solution 2 ----------
const BX2 = [330, 720, 1110, 1500];
const BLK: Dims[] = [[1, 1, 12], [1, 2, 6], [1, 3, 4], [2, 2, 3]];
const LAB = ['1 × 1 × 12', '1 × 2 × 6', '1 × 3 × 4', '2 × 2 × 3'];
const RES = ['56', '36', '32', '28'];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const twl = wf(scene, 0, 'twelve');
  const four = wf(scene, 0, 'four');
  const bl: number[][] = [sw(scene, 1, 'one one twelve')];
  bl.push(sw(scene, 1, 'one two six', bl[0][2]));
  bl.push(sw(scene, 1, 'one three four', bl[1][2]));
  bl.push(sw(scene, 1, 'two two three', bl[2][2]));
  const res = sw(scene, 2, 'fifty-six thirty-six thirty-two twenty-eight');
  const only = wf(scene, 2, 'only');
  // groups scene
  const mid = wf(scene, 3, 'middles');
  const pairs = [sw(scene, 3, 'one two'), sw(scene, 3, 'one six', wf(scene, 3, 'two')), sw(scene, 3, 'two six', wf(scene, 3, 'six'))];
  const twice = sw(scene, 3, 'each twice');
  const t1 = wf(scene, 4, 'forty'), t2 = wf(scene, 4, 'eight'), t3 = wf(scene, 4, 'thirty-six'), t4 = wf(scene, 4, 'twelve');
  const tot = wf(scene, 5, 'total');
  const ninety = wf(scene, 5, 'ninety-six');
  const end5 = lineEnd(scene, 5);
  const tip = wf(scene, 6, 'when', 0, 0, 1);
  const fill: FillFn = (x, y, z, face) => {
    const k = pcount(x, y, z, ANS);
    if (k === 1 && f >= mid) {
      const idx = face === 't' ? 0 : face === 'l' ? 1 : 2;
      const b = bump(f, pairs[idx][1], 26);
      return [f >= t1 ? ONE : b > 0.3 ? '#1fbf86' : '#79e3bf', 1];
    }
    return classFill(ANS, f, { edge: t3, corner: t2 })(x, y, z, face);
  };
  const [cx, cy, s] = [420, 490, 50];
  const yb = 640;
  const cyB = (d: Dims) => yb - hproj(d, 30) / 2;
  const cubesPos = Array.from({ length: 12 }, (_, i) => [250 + (i % 4) * 150, 330 + Math.floor(i / 4) * 140] as [number, number]);
  const ids = [0, 1, 2, 3];
  return (
    <>
      <Win from={0} to={L3}>
        {cubesPos.map(([x, y], i) => (
          <PopAt key={i} x={x} y={y} start={twl + i * 3} end={L1}>
            <Cuboid dims={[1, 1, 1]} s={64} cx={x} cy={y} fill={solid(VIO)} />
          </PopAt>
        ))}
        <Chip x={430} y={150} start={four} end={L3 - 4} color={VIO} soft size={52}>blocks of 12: only 4</Chip>
        <Chip x={1150} y={150} start={wf(scene, 2, 'edge')} end={L3 - 4} color={AMB} soft size={52}>edge test: 4 × sum</Chip>
        {ids.map((i) => (
          <PopAt key={i} x={BX2[i]} y={yb - 100} start={bl[i][0]} end={L3 - 4}>
            <Cuboid dims={BLK[i]} s={30} cx={BX2[i]} cy={cyB(BLK[i])} fill={solid(VIO)} />
          </PopAt>
        ))}
        {ids.map((i) => (
          <Txt key={i} x={BX2[i]} y={yb + 25} center size={52} color={VIO} parts={[[`${BLK[i][0]}`, bl[i][0]], [` × ${BLK[i][1]}`, bl[i][1]], [` × ${BLK[i][2]}`, bl[i][2]]]} end={L3 - 4} />
        ))}
        {ids.map((i) => (
          <Txt key={i} x={BX2[i]} y={yb + 100} center size={64} color={f >= only ? (i === 1 ? OK : RED) : C.ink} parts={[[RES[i] + (f >= only ? (i === 1 ? ' ✓' : ' ✗') : ''), res[i]]]} end={L3 - 4} />
        ))}
        {f >= only && <div style={{ position: 'absolute', left: BX2[1] - 150, top: 235, width: 300, height: 625, border: `6px solid ${OK}`, borderRadius: 28, opacity: ease(f, only, 10) }} />}
      </Win>
      <Win from={L3 - 4}>
        <Cuboid dims={ANS} s={s} cx={cx} cy={cy} fill={fill} />
        <Win from={t4}>
          <Cuboid dims={[1, 2, 6]} s={46} cx={800} cy={470} fill={solid(VIO)} />
        </Win>
        {[0, 1, 2].map((i) => (
          <Fragment key={i}>
            <Txt x={900} y={160 + i * 90} size={60} parts={[[['1', '1', '2'][i], pairs[i][0]], [` × ${['2', '6', '6'][i]}`, pairs[i][1]]]} />
            <Chip x={1130} y={160 + i * 90} start={twice[1] + i * 3} color={OK} size={48}>×2</Chip>
          </Fragment>
        ))}
        {[
          ['one face: ', '40', t1, '#1fa877'],
          ['corners: ', '8', t2, '#6b7480'],
          ['edges: ', '36', t3, AMB],
          ['inside: ', '12', t4, VIO],
        ].map(([lab, num, t, col], i) => (
          <Txt key={i} x={1360} y={160 + i * 90} size={56} color={col as string} parts={[[`${lab}${num}`, t as number]]} />
        ))}
        <EqSplit x={900} y={520} size={64} parts={[[T`\textcolor{#6b7480}{8} + \textcolor{#d98a0b}{36} + \textcolor{#1fa877}{40} + \textcolor{#7b61ff}{12}`, tot], [T`{}= 96`, ninety]]} lastColor={OK} />
        <Card x={900} y={660} start={tip} border={VIO} w={960}>
          <div style={{ fontSize: 48 }}>Pick this when the unpainted count has only a few blocks</div>
        </Card>
        <Chime start={end5} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TX = (i: number) => 120 + i * 350;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4);
  const flagD = wf(scene, 0, 'ninety');
  const strikeD = wf(scene, 1, 'not');
  const flagC = at(scene, 2);
  const strikeC = wf(scene, 3, 'every');
  const strikeA = wf(scene, 4, 'sixty');
  const strikeB = wf(scene, 4, 'seventy-two');
  const fade4 = wf(scene, 4, 'twelve');
  const flag = [INF, INF, flagC, flagD, INF];
  const strike = [strikeA, strikeB, strikeC, strikeD, INF];
  const b0 = sw(scene, 0, 'one three four', wf(scene, 0, 'picked'));
  const b1a = sw(scene, 1, 'three five six');
  const ninety = wf(scene, 1, 'ninety');
  const e1 = sw(scene, 1, 'four eight thirty-two', wf(scene, 1, 'edges'));
  const need = wf(scene, 1, 'thirty-six', 0, 0, 0);
  const l2 = sw(scene, 2, 'ninety-six minus twelve');
  const totals = [wf(scene, 4, 'twenty-six'), wf(scene, 4, 'ninety-six'), wf(scene, 4, 'ninety'), wf(scene, 4, 'eighty')];
  const yb = 640;
  const PX = [560, 900, 1240, 1580];
  const cyB = (d: Dims, s: number, y0: number) => y0 - hproj(d, s) / 2;
  return (
    <>
      {CH.map((c, i) => {
        const fl = f >= flag[i];
        const st = f >= strike[i];
        const sh = st && i < 2 ? Math.sin((f - strike[i]) * 1.4) * 8 * (1 - ease(f, strike[i], 24)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: TX(i) + sh, top: 140, width: 300, textAlign: 'center', whiteSpace: 'nowrap', background: st ? RED : C.card, color: st ? '#fff' : C.ink, border: `5px solid ${fl || st ? RED : 'transparent'}`, borderRadius: 22, padding: '6px 0', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', ...fadeUp(f, 0, 10) }}>
            <span style={{ color: st ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span style={{ textDecoration: st ? 'line-through' : 'none', textDecorationThickness: 5 }}>{c}</span>
          </div>
        );
      })}
      <Label x={295} y={240} start={wf(scene, 4, 'happen')} size={52} color={RED}>no box fits</Label>
      {/* trap 90 (left) and trap 84 (right) stay until the last line's blocks */}
      <Win from={0} to={fade4}>
        <Chip x={60} y={262} start={wf(scene, 0, 'bare')} color={RED} soft size={48}>bare cubes only</Chip>
        <PopAt x={200} y={400} start={b0[0]}>
          <Cuboid dims={[1, 3, 4]} s={36} cx={190} cy={cyB([1, 3, 4], 36, 560)} fill={solid(VIO)} />
        </PopAt>
        <Txt x={60} y={575} size={52} color={VIO} parts={[['1', b0[0]], [' × 3', b0[1]], [' × 4', b0[2]]]} />
        <PopAt x={700} y={400} start={b1a[0]}>
          <Cuboid dims={[3, 5, 6]} s={30} cx={700} cy={cyB([3, 5, 6], 30, 560)} />
        </PopAt>
        <EqSplit x={80} y={655} size={64} parts={[[T`3`, b1a[0]], [T`{}\times 5`, b1a[1]], [T`{}\times 6`, b1a[2]], [T`{}= 90`, ninety]]} />
        <EqSplit x={80} y={745} size={64} color={RED} parts={[[T`4`, e1[0]], [T`{}\times 8`, e1[1]], [T`{}= 32`, e1[2]]]} />
        <Chip x={560} y={750} start={need} color={RED} soft size={48}>need 36</Chip>
        <EqSplit x={1000} y={330} size={72} parts={[[T`96`, l2[0]], [T`\;-\;`, wf(scene, 2, 'minus')], [T`12`, l2[2]], [T`{}= 84`, l2[2] + 6]]} />
        <Label x={1000} y={260} start={wf(scene, 2, 'painted')} center={false} size={52} color={C.muted}>painted cubes only</Label>
        <PopAt x={1300} y={590} start={wf(scene, 3, 'cube')}>
          <Cuboid dims={[2, 2, 3]} s={44} cx={1300} cy={600} fill={solid(VIO)} />
        </PopAt>
        <Label x={1300} y={730} start={wf(scene, 3, 'bare')} size={52} color={VIO}>these count too</Label>
      </Win>
      <Win from={fade4} to={INF}>
        {BLK.map((d, i) => (
          <PopAt key={i} x={PX[i]} y={500} start={fade4 + 6 + i * 4}>
            <Cuboid dims={d} s={30} cx={PX[i]} cy={cyB(d, 30, yb)} fill={solid(VIO)} />
          </PopAt>
        ))}
        {BLK.map((d, i) => (
          <Txt key={i} x={PX[i]} y={yb + 30} center size={64} color={i === 1 ? OK : C.ink} parts={[[`→ ${['126', '96', '90', '80'][i]}`, totals[i]]]} />
        ))}
      </Win>
      <span style={{ display: 'none' }}>{L4}</span>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t16 = wf(scene, 1, 'sixteen');
  const t44 = wf(scene, 1, 'forty-four');
  return (
    <>
      <PlainBox s={64} cx={520} cy={450} opacity={ease(f, 0, 10)} />
      <Label x={1380} y={150} start={wf(scene, 0, 'turn')} size={72} color={GRN}>Your turn!</Label>
      <Chip x={1000} y={270} start={t16} color={VIO} size={56}>no paint: 16</Chip>
      <Chip x={1000} y={390} start={t44} color={AMB} size={56}>two painted faces: 44</Chip>
      <Chip x={1000} y={510} start={wf(scene, 1, 'how')} color={C.muted} soft size={56}>Total?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <PlainBox s={50} cx={1000} cy={400} />
    <Chip x={60} y={200} start={-30} color={VIO} size={56}>no paint: 16</Chip>
    <Chip x={60} y={330} start={-30} color={AMB} size={56}>two painted faces: 44</Chip>
    <Chip x={60} y={460} start={-30} color={C.muted} soft size={56}>Total?</Chip>
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VBLK: Dims[] = [[1, 1, 16], [1, 2, 8], [1, 4, 4], [2, 2, 4]];
const VSUM = ['18', '11', '9', '8'];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const w0 = sw(scene, 0, 'four times sum forty-four eleven');
  const bl: number[][] = [sw(scene, 1, 'one one sixteen', wf(scene, 1, 'of'))];
  bl.push(sw(scene, 1, 'one two eight', bl[0][2]));
  bl.push(sw(scene, 1, 'one four four', bl[1][2]));
  bl.push(sw(scene, 1, 'two two four', bl[2][2]));
  const sums = sw(scene, 2, 'eighteen eleven nine eight');
  const only = wf(scene, 2, 'only');
  const e = sw(scene, 3, 'three four ten', wf(scene, 3, 'side'));
  const tw = sw(scene, 3, 'two each side');
  const r1 = wf(scene, 3, 'twelve');
  const r2 = wf(scene, 3, 'ten', 0, 0, 1);
  const L4 = at(scene, 4);
  const end = lineEndFull(scene, 4);
  const [bx, by, bs] = [420, 480, 44];
  const P = projF(ANS, bs, bx, by);
  const P2 = projF([3, 4, 10], bs, bx, by);
  void P;
  const pos: [number, number][] = [
    [P2(1.5, 4, 0)[0] - 50, P2(1.5, 4, 0)[1] + 50],
    [P2(3, 2, 0)[0] + 50, P2(3, 2, 0)[1] + 50],
    [P2(3, 0, 5)[0] + 60, P2(3, 0, 5)[1]],
  ];
  const labels = ['3', '4', '10'];
  const yb = 655;
  const VX = [330, 720, 1110, 1500];
  const cyB = (d: Dims) => yb - hproj(d, 18) / 2;
  return (
    <>
      <Win from={0} to={L3 - 4}>
        <EqSplit x={80} y={140} size={64} parts={[[T`4`, w0[0]], [T`{}\times(\square+\square+\square)`, w0[1]], [T`{}= 44`, w0[3]]]} />
        <EqSplit x={80} y={250} size={64} parts={[[T`\square+\square+\square`, wf(scene, 0, 'inside')], [T`{}= 11`, w0[4]]]} lastColor={OK} />
        {VBLK.map((d, i) => (
          <PopAt key={i} x={VX[i]} y={600} start={bl[i][0]}>
            <Cuboid dims={d} s={18} cx={VX[i]} cy={cyB(d)} fill={solid(VIO)} />
          </PopAt>
        ))}
        {VBLK.map((d, i) => (
          <Txt key={i} x={VX[i]} y={yb + 10} center size={52} color={VIO} parts={[[`${d[0]}`, bl[i][0]], [` × ${d[1]}`, bl[i][1]], [` × ${d[2]}`, bl[i][2]]]} />
        ))}
        {VBLK.map((d, i) => (
          <Txt key={i} x={VX[i]} y={yb + 72} center size={52} color={f >= only ? (i === 1 ? OK : RED) : C.ink} parts={[[`sum ${VSUM[i]}${f >= only ? (i === 1 ? ' ✓' : ' ✗') : ''}`, sums[i]]]} />
        ))}
        {f >= only && <div style={{ position: 'absolute', left: VX[1] - 175, top: 340, width: 350, height: 485, border: `6px solid ${OK}`, borderRadius: 28, opacity: ease(f, only, 10) }} />}
      </Win>
      <Win from={L3 - 4}>
        <Cuboid dims={[3, 4, 10]} s={bs} cx={bx} cy={by} />
        {pos.map(([x, y], i) => (
          <Tag key={i} x={x} y={y} start={tw[i]} color={VIO}>{f >= e[i] ? labels[i] : '+2'}</Tag>
        ))}
        <EqSplit x={860} y={250} size={72} parts={[[T`3\times 4`, r1], [T`{}= 12`, r1 + 8]]} />
        <EqSplit x={860} y={380} size={72} parts={[[T`12\times 10`, r2], [f >= L4 ? T`\textcolor{#21c45d}{{}= 120}` : T`{}= {?}`, r2 + 8]]} />
        <Confetti x={1400} y={620} start={end} seed={9} />
        <Badge x={1400} y={620} value="120" start={L4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const peel = wf(scene, 0, 'peel');
  const so = wf(scene, 2, 'so');
  const sh = 1 - 0.75 * ease(f, peel, 24);
  return (
    <>
      <Cuboid dims={[1, 2, 6]} org={[1, 1, 1]} fr={ANS} s={46} cx={400} cy={470} fill={solid(VIO)} opacity={ease(f, peel + 6, 20)} />
      <Cuboid dims={ANS} s={46} cx={400} cy={470} fill={() => [PAINT, sh]} />
      <Card x={800} y={160} start={at(scene, 0)} border={VIO} w={1060}>
        <div style={{ fontSize: 56 }}>Peel off the paint: the inside block&apos;s sides <Mk on={wf(scene, 0, 'multiply')} col="rgba(123,97,255,0.2)">MULTIPLY</Mk> to the no-paint count.</div>
      </Card>
      <Card x={800} y={450} start={wf(scene, 1, 'four')} border={AMB} w={1060}>
        <div style={{ fontSize: 56 }}>4 × their <Mk on={wf(scene, 1, 'sum')} col="rgba(245,166,35,0.25)">SUM</Mk> = the two-face count</div>
      </Card>
      <SignOff start={so} text="Peel off a layer in your head. So long for now!" />
      <span style={{ display: 'none' }}>{L2}</span>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-inside': Inside,
  'sol1-edges': Edge,
  'sol1-list': List,
  'sol1-box': BoxScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the plain painted box (no grid), two count badges, loose cubes. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Big', <span key="w" style={{ color: VIO }}>Was It?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Cuboid dims={PLAIN} s={62} cx={330} cy={285} grid={false} solidCol={GRN} />
      <div style={{ position: 'absolute', left: 0, top: 6, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>12 no paint</div>
      <div style={{ position: 'absolute', left: 60, top: 510, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>36 two faces</div>
      <Cuboid dims={[1, 1, 1]} s={50} cx={590} cy={470} fill={solid('#e9fbf3')} />
      <Cuboid dims={[1, 1, 1]} s={50} cx={520} cy={540} fill={solid('#e9fbf3')} />
    </div>
  </ThumbFrame>
);

export type { Scene };
