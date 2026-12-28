import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-twelve-corners-squares-total';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = '#333333';
const MET = '#8d9ab3';
const RED = C.red;
const OK = C.green;
const VIO = C.violet;
const PINK = '#e0529c';
const BLU = '#3b82f6';
const AMB = '#f59e0b';
const TEAL = '#0cc281';
/** Colour of each jump (steps between the two corners), kept for the whole video. */
const JC: Record<number, string> = { 1: PINK, 2: BLU, 3: VIO, 4: AMB, 5: TEAL, 6: INK };

type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const OC: Pt = [480, 470];
const R12 = 210;
/** Corner k of a regular polygon with `n` corners (k = 0 on the right, counter-clockwise on screen). */
const vk = (k: number, c: Pt = OC, R = R12, n = 12): Pt => {
  const a = (k * 2 * Math.PI) / n;
  return [c[0] + R * Math.cos(a), c[1] - R * Math.sin(a)];
};
const V = (k: number) => vk(k);
const jumpOf = (a: number, b: number) => {
  const d = (((a - b) % 12) + 12) % 12;
  return Math.min(d, 12 - d);
};
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** The 54 diagonals; with the 12 sides of the polygon they make all 66 segments. */
const MESH: [number, number][] = range(12).flatMap((a) => range(12).filter((b) => b > a && jumpOf(a, b) >= 2).map((b): [number, number] => [a, b]));

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not there. */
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
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;
const bump = (f: number, start: number, dur = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const vis = (f: number, a: number, b = INF) => ease(f, a, 10) * (1 - ease(f, b - 8, 8));

// ---------- svg primitives ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

const Seg: React.FC<{ a: Pt; b: Pt; start: number; end?: number; dur?: number; color: string; w?: number; dash?: string; op?: number }> = ({ a, b, start, end = INF, dur = 14, color, w = 8, dash, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

/** A closed or open run of edges drawn one after another. */
const Path: React.FC<{ pts: Pt[]; closed?: boolean; start: number; each?: number; end?: number; color: string; w?: number; op?: number }> = ({ pts, closed = true, start, each = 12, end = INF, color, w = 9, op = 1 }) => {
  const n = closed ? pts.length : pts.length - 1;
  return (
    <>
      {range(n).map((i) => (
        <Seg key={i} a={pts[i]} b={pts[(i + 1) % pts.length]} start={start + i * each} dur={each + 4} end={end} color={color} w={w} op={op} />
      ))}
    </>
  );
};

const Dot: React.FC<{ p: Pt; r?: number; color?: string; start?: number; end?: number }> = ({ p, r = 9, color = INK, start = -30, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return o > 0 ? <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} /> : null;
};

/** Right-angle mark at corner c between the directions to p and q. */
const Rt: React.FC<{ c: Pt; p: Pt; q: Pt; start: number; end?: number; size?: number; color?: string }> = ({ c, p, q, start, end = INF, size = 22, color = RED }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const u = unit(c, p);
  const v = unit(c, q);
  const A: Pt = [c[0] + u[0] * size, c[1] + u[1] * size];
  const B: Pt = [A[0] + v[0] * size, A[1] + v[1] * size];
  const D: Pt = [c[0] + v[0] * size, c[1] + v[1] * size];
  return <path d={`M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${D[0]} ${D[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} strokeLinejoin="round" />;
};

const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, anchor = 'middle', weight = 900, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} stroke="#fff" strokeWidth={10} paintOrder="stroke" style={{ fontFamily: 'inherit' }}>
      {children}
    </text>
  );
};

/** The regular polygon, its circle, an optional faint mesh of all the diagonals (12-gon only), and the corner dots. */
const Fig: React.FC<{ c?: Pt; R?: number; mesh?: number; n?: number; dots?: boolean }> = ({ c = OC, R = R12, mesh = 0, n = 12, dots = true }) => {
  const P = range(n).map((k) => vk(k, c, R, n));
  return (
    <>
      <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke="#cdd3e0" strokeWidth={3} />
      {n === 12 && mesh > 0 && MESH.map(([a, b]) => <line key={`${a}-${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke="#8f98ab" strokeWidth={1.5} opacity={mesh} />)}
      <polygon points={P.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {dots && P.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={n === 12 ? 6 : 8} fill={INK} />)}
    </>
  );
};

/** The 12 sides drawn thick (a flash). */
const Sides: React.FC<{ start: number; dur?: number; color: string; w?: number }> = ({ start, dur = 50, color, w = 12 }) => {
  const f = useCurrentFrame();
  const o = bump(f, start, dur);
  if (o <= 0) return null;
  return <>{range(12).map((k) => <line key={k} x1={V(k)[0]} y1={V(k)[1]} x2={V((k + 1) % 12)[0]} y2={V((k + 1) % 12)[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />)}</>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- html helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; dur?: number }> = ({ x, y, start, end = INF, tex, size = 56, color = INK, center, dur = 14 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, dur);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap', transform: `${center ? 'translate(-50%, -50%) ' : ''}translateY(${(1 - p) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = INK, w, center, weight = 800, style, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, whiteSpace: w ? 'normal' : 'nowrap', transform: `${center ? 'translate(-50%, -50%) ' : ''}translateY(${(1 - p) * 20}px)`, ...style }}>
      {children}
    </div>
  );
};

const PillTag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, opacity: o, whiteSpace: 'nowrap', transform: `scale(${0.8 + 0.2 * ease(f, start, 10)})`, transformOrigin: 'left center' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start, end = INF, border, children, style }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: border ? `5px solid ${border}` : undefined, opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

// ---------- the table (jump | how many | length²), rows = jumps 1 to 6 ----------
const TX = [880, 1030, 1280];
const TW = [110, 230, 300];
const TY0 = 130;
const rowY = (i: number) => TY0 + 70 + i * 80;
const JUMPS = [1, 2, 3, 4, 5, 6];
const TEND = TX[2] + TW[2];

type Cells = Record<number, [string, number] | undefined>;
const TCell: React.FC<{ col: number; row: number; start: number; end?: number; tex: string; size?: number; color?: string; strong?: boolean }> = ({ col, row, start, end = INF, tex, size = 56, color = INK, strong }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const pop = strong ? 1 + 0.12 * bump(f, start, 24) : 1;
  return (
    <div style={{ position: 'absolute', left: TX[col], top: rowY(row), width: TW[col], height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px) scale(${pop})` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A rounded outline around rows r0..r1 of the table, columns c0..c1 (a pulse or a highlight). */
const RowBox: React.FC<{ r0: number; r1: number; c0?: number; c1?: number; start: number; end?: number; color?: string }> = ({ r0, r1, c0 = 0, c1 = 2, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: TX[c0] - 12, top: rowY(r0) - 4, width: TX[c1] + TW[c1] - TX[c0] + 24, height: (r1 - r0 + 1) * 80 + 8, border: `6px solid ${color}`, borderRadius: 22, boxSizing: 'border-box', opacity: o }} />;
};

const Table: React.FC<{ jumpAt?: number[]; perAt?: (number | null)[]; cntAt?: (number | null)[]; len?: Cells; start?: number }> = ({ jumpAt, perAt, cntAt, len = {}, start = -30 }) => {
  const f = useCurrentFrame();
  const hdr = ['jump', 'how many', 'length²'];
  return (
    <>
      {hdr.map((h, c) => (
        <div key={h} style={{ position: 'absolute', left: TX[c] - 30, top: TY0, width: TW[c] + 60, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, start, 12) }}>{h}</div>
      ))}
      <div style={{ position: 'absolute', left: TX[0] - 10, top: TY0 + 62, width: TEND - TX[0] + 20, height: 4, background: C.line, opacity: ease(f, start, 12) }} />
      {JUMPS.map((j, i) => {
        const ja = jumpAt ? jumpAt[i] : -30;
        const pa = perAt ? perAt[i] : null;
        const ca = cntAt ? cntAt[i] : -30;
        const L = len[j];
        return (
          <div key={j}>
            {ja !== null && (
              <div style={{ position: 'absolute', left: TX[0] + 18, top: rowY(i) + 4, width: 72, height: 72, borderRadius: '50%', background: JC[j], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: vis(f, ja), transform: `scale(${0.7 + 0.3 * ease(f, ja, 10)})` }}>{j}</div>
            )}
            {pa !== null && <TCell col={1} row={i} start={pa} end={ca ?? INF} tex={j === 6 ? T`\times 1` : T`\times 2`} color={C.muted} />}
            {ca !== null && <TCell col={1} row={i} start={ca} tex={j === 6 ? '6' : '12'} />}
            {L && <TCell col={2} row={i} start={L[1]} tex={L[0]} strong />}
          </div>
        );
      })}
    </>
  );
};

// ---------- prompt card and choices ----------
const Prompt: React.FC<{ marks?: Record<string, number>; size?: number; y?: number; start?: number }> = ({ marks, size = 48, y = 100, start = 4 }) => {
  const M = (k: string, c: React.ReactNode) => (marks && marks[k] !== undefined ? <Mark on={marks[k]}>{c}</Mark> : <>{c}</>);
  return (
    <Card x={880} y={y} w={1000} start={start}>
      <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
        A regular {M('n', '12-gon')} has all its vertices on a circle of {M('r', 'radius 1')}. What is the {M('sum', 'sum of the squares')} of the lengths of {M('all', 'all its sides and diagonals')}?
      </div>
    </Card>
  );
};

const CHOICES = ['66', '72', '132', '144', '288'];
/** A choice chip: two columns on the right, or (row) one row under the figure (the pause scene, where the countdown needs the right side). */
const ChoiceChip: React.FC<{ i: number; start: number; pulse?: number; row?: boolean }> = ({ i, start, pulse, row }) => {
  const f = useCurrentFrame();
  const b = pulse !== undefined ? bump(f, pulse, 40) : 0;
  const left = row ? 60 + i * 208 : 880 + (i % 2) * 510;
  const top = row ? 740 : 508 + Math.floor(i / 2) * 100;
  return (
    <div style={{ position: 'absolute', left, top, width: row ? 198 : 490, height: 84, boxSizing: 'border-box', background: C.card, borderRadius: 20, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `5px solid ${b > 0.05 ? VIO : 'transparent'}`, ...fadeUp(f, start, 10), transform: `translateY(${(1 - ease(f, start, 10)) * 24}px) scale(${1 + 0.07 * b})` }}>
      <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={56} />
    </div>
  );
};

const Mesh = 0.2;
const radiusOne = (start: number) => (
  <>
    <Seg a={OC} b={V(0)} start={start} color={INK} w={6} />
    <Txt x={585} y={440} start={start} size={52}>1</Txt>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig c={[960, 440]} R={300} mesh={0.32} />
    </Svg>
    <PillTag x={1290} y={400} start={wf(scene, 0, 'whole number')} color={VIO} size={48}>sum = a whole number</PillTag>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 6, 34);
  const c = lerp([960, 440], OC, p);
  const R = 300 + (R12 - 300) * p;
  const pulses = [wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 4, 'choice c'), wf(scene, 5, 'choice d'), wf(scene, 5, 'choice e')];
  const rad = wf(scene, 2, 'radius one');
  return (
    <>
      <Svg>
        <Fig c={c} R={R} mesh={0.32 - 0.12 * p} />
        {f >= rad && radiusOne(rad)}
      </Svg>
      <Prompt marks={{ n: wf(scene, 2, 'twelve sided'), r: rad, sum: wf(scene, 3, 'sum of the squares'), all: wf(scene, 3, 'all its sides') }} />
      {range(5).map((i) => <ChoiceChip key={i} i={i} start={6 + i * 2} pulse={pulses[i]} />)}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = wf(scene, 0, 'a side');
  const d = wf(scene, 0, 'a diagonal');
  const pm = bump(f, wf(scene, 1, 'add up'), 60);
  return (
    <>
      <Svg>
        <Fig mesh={0.12 + 0.35 * pm} />
        <Seg a={V(0)} b={V(1)} start={s} color={PINK} w={10} />
        <Txt x={745} y={403} start={s + 10} size={52} color={PINK}>side</Txt>
        <Seg a={V(0)} b={V(3)} start={d} color={MET} w={9} />
        <Txt x={465} y={410} start={d + 10} size={52} color={MET}>diagonal</Txt>
        <Sides start={wf(scene, 1, 'every single')} dur={60} color={VIO} w={12} />
      </Svg>
      <Prompt />
      {range(5).map((i) => <ChoiceChip key={i} i={i} start={-30} />)}
      <Eq x={880} y={403} start={wf(scene, 1, 'square the')} tex={T`\text{add }(\text{each length})^2`} size={60} color={VIO} />
    </>
  );
};

// ---------- pause scenes ----------
/** The countdown, shrunk to fit between the 4-line question card and a 2-line caption. */
const PauseRing: React.FC<{ scene: Scene; x: number }> = ({ scene, x }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.87)', transformOrigin: `${x}px 632px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={632} tick={TICK} />
  </div>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig mesh={Mesh} />
      {radiusOne(-30)}
    </Svg>
    <Prompt start={-30} />
    {range(5).map((i) => <ChoiceChip key={i} i={i} start={-30} row />)}
    <PauseRing scene={scene} x={1500} />
  </>
);

// ---------- solution 1: sort ----------
const tagPos = (k: number, R = R12): Pt => {
  const a = (k * Math.PI) / 6;
  return [OC[0] + (R + 46) * Math.cos(a), OC[1] - (R + 46) * Math.sin(a)];
};

const SolSort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h1 = wf(scene, 0, 'how many steps');
  const h2 = h1 + 34;
  const hopPos = (): Pt => {
    const t1 = ease(f, h1, 10);
    const t2 = ease(f, h2, 10);
    return f < h2 ? lerp(V(0), V(1), t1) : lerp(V(1), V(2), t2);
  };
  const hopOn = f >= h1 - 10 && f < at(scene, 1);
  const cues: Record<number, number> = { 1: wf(scene, 1, 'one step'), 2: wf(scene, 1, 'jump two'), 3: wf(scene, 1, 'three'), 4: wf(scene, 1, 'four'), 5: wf(scene, 1, 'five'), 6: wf(scene, 1, 'six') };
  const mirBase = wf(scene, 2, 'one each way');
  const mir = (j: number) => mirBase + (j - 1) * 12;
  const L5 = at(scene, 4);
  const jumpAt = JUMPS.map((j) => cues[j]);
  const perAt = JUMPS.map((j) => (j === 6 ? wf(scene, 2, 'just one') : mir(j)));
  const cntAt = JUMPS.map((j) => (j === 6 ? wf(scene, 4, 'six of them') : wf(scene, 3, 'twelve of each', 0, 5 * (j - 1))));
  const hp = hopPos();
  const bothEnds = wf(scene, 3, 'two ends');
  const halve = wf(scene, 3, 'halve');
  const sixtySix = wf(scene, 4, 'sixty six');
  return (
    <>
      <Svg>
        <Fig />
        {hopOn && (
          <>
            {[0, 1].map((i) => {
              const m = vk(i + 0.5, OC, R12);
              const u = unit(OC, m);
              return <line key={i} x1={m[0] + u[0] * 14} y1={m[1] + u[1] * 14} x2={m[0] - u[0] * 14} y2={m[1] - u[1] * 14} stroke={VIO} strokeWidth={6} opacity={ease(f, h1 + 24 + i * 34, 8)} />;
            })}
            <circle cx={hp[0]} cy={hp[1]} r={16} fill={VIO} stroke="#fff" strokeWidth={4} />
          </>
        )}
        {JUMPS.map((j) => <Seg key={j} a={V(0)} b={V(j)} start={cues[j]} color={JC[j]} w={j === 1 ? 10 : 6} />)}
        {[1, 2, 3, 4, 5].map((j) => <Seg key={`m${j}`} a={V(0)} b={V(12 - j)} start={mir(j)} color={JC[j]} w={j === 1 ? 10 : 6} />)}
        {JUMPS.map((j) => <Txt key={`t${j}`} x={tagPos(j)[0]} y={tagPos(j)[1]} start={cues[j] + 6} size={52} color={JC[j]}>{j}</Txt>)}
        {/* each segment has two ends: one jump-2 segment, lit from both of its corners */}
        <Seg a={V(0)} b={V(2)} start={bothEnds} end={halve} color={JC[2]} w={14} />
        <Dot p={V(0)} r={15} color={VIO} start={bothEnds} end={halve} />
        <Dot p={V(2)} r={15} color={VIO} start={bothEnds + 10} end={halve} />
        <Seg a={V(0)} b={V(6)} start={L5 + 6} end={sixtySix} color={INK} w={14} />
        <Dot p={V(6)} r={15} color={VIO} start={L5 + 6} end={sixtySix} />
        <Dot p={V(0)} r={15} color={VIO} start={L5 + 6} end={sixtySix} />
      </Svg>
      <Note x={120} y={745} start={cues[1] + 10} color={PINK}>pink 1 = a side</Note>
      <Table jumpAt={jumpAt} perAt={perAt} cntAt={cntAt} />
      <Eq x={880} y={695} start={wf(scene, 3, 'twenty four')} end={L5} tex={T`12\times2=24`} size={60} />
      <Eq x={1340} y={695} start={halve} end={L5} tex={T`24\div2=12`} size={60} color={VIO} />
      <Note x={880} y={775} start={bothEnds} end={L5}>each segment has 2 ends</Note>
      <Eq x={880} y={685} start={wf(scene, 4, 'twelve over two')} tex={T`12\times1\div2=6`} size={56} color={VIO} />
      <Eq x={880} y={757} start={sixtySix} tex={T`5\times12+6=66`} size={60} />
      <Note x={1440} y={772} start={sixtySix + 8}>segments in all</Note>
    </>
  );
};

// ---------- solution 1: easy jumps ----------
const SolEasy: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const L4 = at(scene, 3);
  const hex = [0, 2, 4, 6, 8, 10].map(V);
  const sq = [0, 3, 6, 9].map(V);
  const len: Cells = { 6: ['4', wf(scene, 0, 'square is four', 2)], 2: ['1', wf(scene, 2, 'squares to one', 2)], 3: ['2', wf(scene, 4, 'squares to two', 2)] };
  return (
    <>
      <Svg>
        <Fig />
        <Seg a={V(0)} b={V(6)} start={wf(scene, 0, 'diameter')} end={L2} color={INK} w={14} />
        <Txt x={480} y={430} start={wf(scene, 0, 'two long')} end={L2} size={60}>2</Txt>
        <Path pts={hex} start={wf(scene, 1, 'links')} end={L4} color={BLU} w={10} />
        {hex.map((p, i) => <Seg key={i} a={OC} b={p} start={wf(scene, 2, 'the radius') + i * 5} end={L4} color={BLU} w={5} op={0.55} />)}
        <Txt x={585} y={440} start={wf(scene, 2, 'radius one', 1)} end={L4} size={56} color={INK}>1</Txt>
        <Txt x={tagPos(1)[0]} y={tagPos(1)[1]} start={wf(scene, 2, 'radius one', 1, 8)} end={L4} size={56} color={BLU}>1</Txt>
        <Path pts={sq} start={wf(scene, 3, 'links')} color={VIO} w={10} />
        <Seg a={V(0)} b={V(6)} start={wf(scene, 3, 'diagonal')} color={INK} w={8} dash="14 10" />
        <Txt x={480} y={432} start={wf(scene, 3, 'diameter two', 1)} size={60}>2</Txt>
        <Txt x={350} y={346} start={wf(scene, 4, 'side squared')} size={56} color={VIO}>s</Txt>
      </Svg>
      <Table len={len} />
      <Eq x={880} y={720} start={wf(scene, 4, 'side squared')} tex={T`s^2+s^2=4`} size={64} />
    </>
  );
};

// ---------- solution 1: right angles ----------
const SolRight: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const tri = [0, 4, 8].map(V);
  const stepAt = (k: number) => wf(scene, 1, 'its corner') + (k - 1) * 22;
  const len: Cells = { 6: ['4', -30], 2: ['1', -30], 3: ['2', -30], 4: ['3', wf(scene, 3, 'squares to three', 2)] };
  return (
    <>
      <Svg>
        <Fig />
        <Path pts={tri} start={wf(scene, 0, 'equilateral')} end={L3} color={AMB} w={10} />
        <Seg a={V(0)} b={V(6)} start={wf(scene, 1, 'diameter')} color={INK} w={7} dash="14 10" />
        {[1, 2, 3, 4, 5].map((k) => (
          <g key={k}>
            <Seg a={V(k)} b={V(0)} start={stepAt(k)} end={stepAt(k) + 22} dur={6} color={VIO} w={6} />
            <Seg a={V(k)} b={V(6)} start={stepAt(k)} end={stepAt(k) + 22} dur={6} color={VIO} w={6} />
            <Rt c={V(k)} p={V(0)} q={V(6)} start={stepAt(k) + 2} end={stepAt(k) + 22} />
            <Dot p={V(k)} r={14} color={VIO} start={stepAt(k)} end={stepAt(k) + 22} />
          </g>
        ))}
        <Seg a={V(0)} b={V(4)} start={L3 + 10} color={AMB} w={11} />
        <Seg a={V(4)} b={V(6)} start={wf(scene, 2, 'jump two')} color={BLU} w={11} />
        <Rt c={V(4)} p={V(0)} q={V(6)} start={wf(scene, 2, 'opposite corner')} />
        <Txt x={557} y={340} start={L3 + 20} size={52} color={AMB}>4</Txt>
        <Txt x={tagPos(5)[0]} y={tagPos(5)[1]} start={wf(scene, 2, 'jump two')} size={52} color={BLU}>2</Txt>
      </Svg>
      <Card x={60} y={696} w={780} start={wf(scene, 1, 'an angle')} end={L3} style={{ padding: '12px 24px' }}>
        <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.15 }}>A corner on the circle sees a <span style={{ color: INK }}>diameter</span> at a <span style={{ color: RED }}>right angle</span></div>
      </Card>
      <Table len={len} />
      <Eq x={880} y={695} start={wf(scene, 2, 'their squares')} tex={T`(\text{jump }4)^2+(\text{jump }2)^2=4`} size={56} />
      <Eq x={880} y={770} start={at(scene, 3, 0.05)} tex={T`4-1=3`} size={64} />
    </>
  );
};

// ---------- solution 1: jump one and jump five ----------
const SolMessy: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const together = wf(scene, 2, 'add to four');
  const len: Cells = { 6: ['4', -30], 2: ['1', -30], 3: ['2', -30], 4: ['3', -30], 1: ['?', wf(scene, 0, 'messy ones')], 5: ['?', wf(scene, 0, 'messy ones')] };
  return (
    <>
      <Svg>
        <Fig />
        <Seg a={V(0)} b={V(1)} start={wf(scene, 1, 'jump one')} color={PINK} w={11} />
        <Seg a={V(1)} b={V(6)} start={wf(scene, 1, 'jump five')} color={TEAL} w={11} />
        <Seg a={V(0)} b={V(6)} start={wf(scene, 1, 'opposite corner')} color={INK} w={7} dash="14 10" />
        <Rt c={V(1)} p={V(0)} q={V(6)} start={wf(scene, 1, 'right angle')} end={L2} />
        <Txt x={tagPos(1)[0]} y={tagPos(1)[1]} start={wf(scene, 1, 'jump one')} size={52} color={PINK}>1</Txt>
        <Txt x={440} y={375} start={wf(scene, 1, 'jump five')} size={52} color={TEAL}>5</Txt>
        {/* the bracket joining rows 1 and 5 */}
        <path d={`M ${TEND + 14} ${rowY(0) + 40} L ${TEND + 40} ${rowY(0) + 40} L ${TEND + 40} ${rowY(4) + 40} L ${TEND + 14} ${rowY(4) + 40}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={vis(useCurrentFrame(), together)} />
      </Svg>
      <Table len={len} />
      <RowBox r0={0} r1={0} start={wf(scene, 0, 'jump one')} end={L1} />
      <RowBox r0={4} r1={4} start={wf(scene, 0, 'jump five')} end={L1} />
      <Eq x={880} y={720} start={wf(scene, 2, 'squares of')} tex={T`(\text{jump }1)^2+(\text{jump }5)^2=4`} size={56} />
      <Note x={TEND + 50} y={rowY(2) + 14} start={together} color={VIO} w={250}>together 4</Note>
    </>
  );
};

// ---------- solution 1: add ----------
const ChipD: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1690, top: 640, height: 96, boxSizing: 'border-box', background: C.card, border: `5px solid ${OK}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px', fontSize: 56, fontWeight: 900, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <span style={{ color: C.muted }}>D</span>
      <span style={{ color: OK }}>✓</span>
    </div>
  );
};

const SolAdd: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const len: Cells = { 6: ['4', -30], 2: ['1', -30], 3: ['2', -30], 4: ['3', -30], 1: ['?', -30], 5: ['?', -30] };
  return (
    <>
      <Svg>
        <Fig />
        {JUMPS.map((j) => <Seg key={j} a={V(0)} b={V(j)} start={-30} color={JC[j]} w={5} op={0.6} />)}
        {[1, 2, 3, 4, 5].map((j) => <Seg key={`m${j}`} a={V(0)} b={V(12 - j)} start={-30} color={JC[j]} w={5} op={0.6} />)}
        <path d={`M ${TEND + 14} ${rowY(0) + 40} L ${TEND + 40} ${rowY(0) + 40} L ${TEND + 40} ${rowY(4) + 40} L ${TEND + 14} ${rowY(4) + 40}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      <Table len={len} cntAt={[-30, -30, -30, -30, -30, -30]} />
      <Note x={TEND + 50} y={rowY(2) + 14} start={-30} color={VIO} w={250}>together 4</Note>
      <RowBox r0={0} r1={4} c0={1} c1={1} start={wf(scene, 0, 'twelve of each')} end={wf(scene, 0, 'jump six')} />
      <RowBox r0={5} r1={5} c0={1} c1={1} start={wf(scene, 0, 'jump six')} end={at(scene, 1)} />
      <Eq x={880} y={690} start={wf(scene, 1, 'give twelve', 1)} end={L3} tex={T`12\times1=12`} size={56} color={JC[2]} />
      <Eq x={1260} y={690} start={wf(scene, 1, 'twenty four')} end={L3} tex={T`12\times2=24`} size={56} color={JC[3]} />
      <Eq x={880} y={770} start={wf(scene, 1, 'thirty six')} end={L3} tex={T`12\times3=36`} size={56} color={JC[4]} />
      <Eq x={1260} y={770} start={wf(scene, 2, 'forty eight')} end={L3} tex={T`12\times4=48`} size={56} color={VIO} />
      <Eq x={880} y={690} start={wf(scene, 3, 'four each')} tex={T`6\times4=24`} size={56} color={INK} />
      <Eq x={880} y={770} start={wf(scene, 3, 'the total')} end={L4} tex={T`12+24+36+48+24=\ ?`} size={56} />
      <Eq x={880} y={770} start={L4} tex={T`12+24+36+48+24=144`} size={56} color={OK} />
      <ChipD start={wf(scene, 4, 'choice d')} />
      <Chime start={end} />
      <Confetti x={1700} y={600} start={end} seed={7} />
    </>
  );
};

// ---------- solution 2 ----------
const PairSeg: React.FC<{ k: number; start: number; end: number }> = ({ k, start, end }) => (
  <>
    <Seg a={V(0)} b={V(k)} start={start} end={end} dur={8} color={JC[jumpOf(0, k)]} w={7} />
    <Seg a={V(0)} b={V(k + 6)} start={start} end={end} dur={8} color={JC[jumpOf(0, k + 6)]} w={7} />
    <Seg a={V(k)} b={V(k + 6)} start={start} end={end} dur={8} color={MET} w={5} dash="12 9" />
    <Rt c={V(0)} p={V(k)} q={V(k + 6)} start={start + 6} end={end} size={24} />
    <Dot p={V(k)} r={11} color={JC[jumpOf(0, k)]} start={start} end={end} />
    <Dot p={V(k + 6)} r={11} color={JC[jumpOf(0, k + 6)]} start={start} end={end} />
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pairStart = (k: number) => wf(scene, 3, 'the other') + (k - 1) * 20;
  const fadeA = L(5, 0);
  const look = wf(scene, 0, 'look at');
  const pr = bump(f, look, 50);
  return (
    <>
      <Svg>
        <Fig dots={false} />
        {range(12).map((k) => <circle key={k} cx={V(k)[0]} cy={V(k)[1]} r={k === 0 ? 6 : 6 + 9 * pr} fill={k > 0 && pr > 0.05 ? VIO : INK} />)}
        <Dot p={V(0)} r={15} color={RED} start={wf(scene, 0, 'stand at')} />
        {/* L1: the diameter */}
        <Seg a={V(0)} b={V(6)} start={wf(scene, 1, 'diameter')} end={L(2, 0)} color={INK} w={13} />
        <Txt x={480} y={432} start={wf(scene, 1, 'diameter')} end={L(2, 0)} size={60}>2</Txt>
        {/* L2: one pair */}
        <Seg a={V(2)} b={V(8)} start={wf(scene, 2, 'its opposite')} end={L(3, 0)} color={MET} w={6} dash="12 9" />
        <Seg a={V(0)} b={V(2)} start={wf(scene, 2, 'any other')} end={L(3, 0)} color={JC[2]} w={8} />
        <Seg a={V(0)} b={V(8)} start={wf(scene, 2, 'any other', 0, 8)} end={L(3, 0)} color={JC[4]} w={8} />
        <Rt c={V(0)} p={V(2)} q={V(8)} start={wf(scene, 2, 'right angle')} end={L(3, 0)} size={24} />
        {/* L3: five pairs */}
        {[1, 2, 3, 4, 5].map((k) => <PairSeg key={k} k={k} start={pairStart(k)} end={pairStart(k) + 20} />)}
        {/* L5: counted twice */}
        <Seg a={V(0)} b={V(2)} start={wf(scene, 5, 'each segment')} end={L(6, 0)} color={JC[2]} w={10} />
        <Dot p={V(0)} r={15} color={VIO} start={wf(scene, 5, 'each segment')} end={L(6, 0)} />
        <Dot p={V(2)} r={15} color={VIO} start={wf(scene, 5, 'both ends')} end={L(6, 0)} />
      </Svg>
      <Eq x={880} y={150} start={wf(scene, 1, 'that square')} end={fadeA + 10} tex={T`2^2=4`} size={64} />
      <Note x={1180} y={165} start={wf(scene, 1, 'that square')} end={fadeA + 10} color={C.muted}>opposite corner</Note>
      <Note x={1570} y={263} start={pairStart(1) + 10} end={fadeA + 10} color={C.muted}>each pair</Note>
      {[1, 2, 3, 4, 5].map((k) => {
        const s = pairStart(k) + 10;
        const o = vis(f, s, fadeA + 10);
        return o > 0 ? (
          <div key={k} style={{ position: 'absolute', left: 880 + (k - 1) * 135, top: 255, width: 120, height: 76, background: C.card, border: `4px solid ${MET}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: o, transform: `scale(${0.7 + 0.3 * ease(f, s, 10)})` }}>4</div>
        ) : null;
      })}
      <Note x={880} y={345} start={wf(scene, 3, 'five pairs')} end={fadeA + 10}>10 other corners = 5 pairs</Note>
      <Eq x={880} y={425} start={wf(scene, 3, 'twenty')} end={fadeA + 10} tex={T`5\times4=20`} size={60} />
      <Eq x={880} y={525} start={L(4, 0.1)} end={fadeA + 10} tex={T`20+4=24`} size={60} />
      <Note x={1300} y={540} start={wf(scene, 4, 'from every corner')} end={fadeA + 10}>from every corner</Note>
      <Eq x={880} y={190} start={wf(scene, 5, 'two hundred')} end={L(6, 0)} tex={T`12\times24=288`} size={64} />
      <Note x={880} y={330} start={wf(scene, 5, 'each segment')} end={L(6, 0)} color={VIO} w={900}>each segment is counted twice: once from each end</Note>
      <Eq x={880} y={190} start={wf(scene, 6, 'one hundred')} tex={T`288\div2=144`} size={76} color={OK} />
      <PillTag x={880} y={320} start={wf(scene, 6, 'same answer')} color={OK} size={56}>Same answer!</PillTag>
      <Card x={880} y={440} w={480} h={350} start={L(7, 0.0) + 6}>
        <div style={{ fontSize: 48, fontWeight: 900, textAlign: 'center' }}>Sort by length</div>
        <div style={{ fontSize: 48, fontWeight: 700, textAlign: 'center', marginTop: 14, color: C.muted }}>6 lengths to work out</div>
      </Card>
      <Card x={1400} y={440} w={480} h={350} start={wf(scene, 7, 'every corner')} border={VIO}>
        <div style={{ fontSize: 48, fontWeight: 900, textAlign: 'center', color: VIO }}>Pair up opposite corners</div>
        <div style={{ fontSize: 48, fontWeight: 700, textAlign: 'center', marginTop: 14, color: C.muted }}>all corners have an opposite</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; letter: string; tex: string; note: string; start: number; end: number }> = ({ y, letter, tex, note, start, end }) => {
  const f = useCurrentFrame();
  return (
    <Card x={800} y={y} w={1080} h={172} start={start} end={end} border={RED} style={{ padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 20 }}>
      <div style={{ width: 66, height: 66, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div style={{ flex: 1 }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={56} /></div>
        <div style={{ fontSize: 48, fontWeight: 800, color: RED, marginTop: 2 }}>{note} <span style={{ opacity: ease(f, start + 24, 8) }}>✗</span></div>
      </div>
    </Card>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cEnd = L(4, 0) + 6;
  const six = wf(scene, 2, 'sixty six');
  const dia = wf(scene, 4, "diameter's square");
  return (
    <>
      <Svg>
        <Fig mesh={0.15 + 0.35 * bump(f, six, 70)} />
        <Seg a={V(0)} b={V(6)} start={dia} color={INK} w={13} />
        <Txt x={480} y={432} start={dia + 6} end={wf(scene, 5, 'six diameters')} size={60}>2</Txt>
        {range(6).map((k) => <Seg key={k} a={V(k)} b={V(k + 6)} start={wf(scene, 5, 'six diameters')} dur={10} color={INK} w={8} op={0.75} />)}
      </Svg>
      <TrapCard y={100} letter="E" tex={T`12\times24=288`} note="never halved" start={L(0, 0.35)} end={cEnd} />
      <TrapCard y={284} letter="B" tex={T`288\div2\div2=72`} note="halved twice" start={L(1, 0.05)} end={cEnd} />
      <TrapCard y={468} letter="A" tex={T`5\times12+6=66`} note="a count, not squares" start={L(2, 0.05)} end={cEnd} />
      <TrapCard y={652} letter="C" tex={T`66\times2=132`} note="2 for every square" start={L(3, 0.05)} end={cEnd} />
      <Card x={880} y={130} w={480} start={wf(scene, 4, 'two is')}>
        <div style={{ textAlign: 'center' }}><Tex tex={T`4\div2=2`} size={64} /></div>
        <div style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', color: C.muted }}>in a pair</div>
      </Card>
      <Card x={1400} y={130} w={480} start={dia} border={OK}>
        <div style={{ textAlign: 'center' }}><Tex tex={T`2^2=4`} size={64} /></div>
        <div style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', color: C.muted }}>the diameter</div>
      </Card>
      <Eq x={880} y={400} start={wf(scene, 5, 'two extra')} tex={T`6\times2=12`} size={64} />
      <Eq x={880} y={510} start={wf(scene, 5, 'missing twelve')} tex={T`132+12=144`} size={72} color={OK} />
    </>
  );
};

// ---------- variant: an octagon of radius 2 ----------
const HC: Pt = [480, 470];
const HR = 200;
const W = (k: number) => vk(k, HC, HR, 8);

const OctFig: React.FC<{ end?: number }> = ({ end = INF }) => (
  <>
    <Fig c={HC} R={HR} n={8} />
    <Seg a={HC} b={W(0)} start={-30} end={end} color={INK} w={6} />
    <Txt x={580} y={440} start={-30} end={end} size={52}>2</Txt>
  </>
);
const VPrompt: React.FC<{ start?: number }> = ({ start = 6 }) => (
  <Card x={880} y={100} w={1000} start={start}>
    <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>A regular octagon has all its corners on a circle of radius 2. What is the sum of the squares of the lengths of all its sides and diagonals?</div>
  </Card>
);

const Variant: SceneComponent = () => (
  <>
    <Svg>
      <OctFig />
    </Svg>
    <VPrompt />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <OctFig />
    </Svg>
    <VPrompt start={-30} />
    <PauseRing scene={scene} x={1400} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 3);
  const pk = (k: number) => wf(scene, 1, 'make three') + (k - 1) * 28;
  return (
    <>
      <Svg>
        <OctFig end={wf(scene, 0, 'the opposite')} />
        <Seg a={W(0)} b={W(4)} start={wf(scene, 0, 'the opposite')} end={L(1, 0)} color={INK} w={12} />
        <Txt x={480} y={430} start={wf(scene, 0, 'four squared')} end={L(1, 0)} size={60}>4</Txt>
        {[1, 2, 3].map((k) => (
          <g key={k}>
            <Seg a={W(0)} b={W(k)} start={pk(k)} end={L(2, 0)} dur={8} color={BLU} w={8} />
            <Seg a={W(0)} b={W(k + 4)} start={pk(k)} end={L(2, 0)} dur={8} color={AMB} w={8} />
            <Seg a={W(k)} b={W(k + 4)} start={pk(k)} end={L(2, 0)} dur={8} color={MET} w={5} dash="12 9" />
            <Rt c={W(0)} p={W(k)} q={W(k + 4)} start={pk(k) + 6} end={k < 3 ? pk(k + 1) + 6 : L(2, 0)} size={24} />
          </g>
        ))}
      </Svg>
      <Eq x={880} y={130} start={wf(scene, 0, 'sixteen')} tex={T`4^2=16`} size={64} />
      <Eq x={880} y={235} start={wf(scene, 1, 'sixteen each')} tex={T`3\times16=48`} size={64} />
      <Eq x={880} y={340} start={wf(scene, 1, 'sixty four')} tex={T`16+48=64`} size={64} />
      <Eq x={880} y={460} start={wf(scene, 2, 'five hundred')} tex={T`8\times64=512`} size={64} />
      <Eq x={880} y={565} start={wf(scene, 2, 'each segment')} end={L(3, 0)} tex={T`512\div2=\ ?`} size={64} />
      <Eq x={880} y={565} start={L(3, 0)} tex={T`512\div2=256`} size={72} color={OK} />
      <Chime start={end} />
      <Confetti x={1600} y={760} start={end} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k4 = V(4);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const mb = mid(V(0), k4);
  const see = wf(scene, 1, 'see you');
  const step = (s: number) => ease(f, s, 10);
  return (
    <>
      <Svg>
        <Fig />
        <Seg a={V(0)} b={V(6)} start={wf(scene, 0, 'diameter')} color={INK} w={9} dash="14 10" />
        <Seg a={V(0)} b={k4} start={wf(scene, 0, 'right angle')} color={AMB} w={9} />
        <Seg a={k4} b={V(6)} start={wf(scene, 0, 'right angle', 0, 8)} color={BLU} w={9} />
        <Rt c={k4} p={V(0)} q={V(6)} start={wf(scene, 0, 'right angle', 0, 18)} size={22} />
        <Txt x={mb[0] + 38} y={mb[1] - 28} start={wf(scene, 0, 'two squares')} size={54} color={AMB}>b</Txt>
        <Txt x={tagPos(5)[0]} y={tagPos(5)[1]} start={wf(scene, 0, 'two squares')} size={54} color={BLU}>a</Txt>
        <Txt x={480} y={510} start={wf(scene, 0, 'diameter squared')} size={54}>d</Txt>
      </Svg>
      <Card x={880} y={160} w={1000} h={300} start={wf(scene, 0, 'two squares')}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, textAlign: 'center' }}>the big idea</div>
        <div style={{ textAlign: 'center', marginTop: 20 }}><Tex tex={T`a^2+b^2=d^2`} size={104} /></div>
      </Card>
      <Card x={880} y={500} w={1000} start={wf(scene, 1, 'pair up')} end={see - 6} style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.5 }}>
        <div style={{ opacity: step(wf(scene, 1, 'pair up')) }}><span style={{ color: VIO }}>1.</span> pair up opposite corners</div>
        <div style={{ opacity: step(wf(scene, 1, 'add')) }}><span style={{ color: VIO }}>2.</span> add</div>
        <div style={{ opacity: step(wf(scene, 1, 'take half')) }}><span style={{ color: VIO }}>3.</span> take half</div>
      </Card>
      <SignOff start={see} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sort': SolSort,
  'sol1-easy': SolEasy,
  'sol1-right': SolRight,
  'sol1-messy': SolMessy,
  'sol1-add': SolAdd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big 12-gon with the 11 segments from one corner in jump colours over a faint mesh. No answer, no choices.
export const Thumb: React.FC = () => {
  const c: Pt = [330, 320];
  const R = 262;
  const P = (k: number) => vk(k, c, R);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Add Them', <span key="a" style={{ color: RED }}>ALL</span>]}>
      <svg width={660} height={640} viewBox="0 0 660 640">
        <Fig c={c} R={R} mesh={0.28} dots={false} />
        {range(11).map((i) => {
          const k = i + 1;
          return <line key={k} x1={P(0)[0]} y1={P(0)[1]} x2={P(k)[0]} y2={P(k)[1]} stroke={JC[jumpOf(0, k)]} strokeWidth={8} strokeLinecap="round" />;
        })}
        {range(12).map((k) => <circle key={k} cx={P(k)[0]} cy={P(k)[1]} r={9} fill={INK} />)}
        <circle cx={P(0)[0]} cy={P(0)[1]} r={16} fill={VIO} stroke="#fff" strokeWidth={4} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
