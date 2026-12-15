import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-dodecagon-diagonal-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = '#333333';
const MET = '#8d9ab3';
const RED = C.red;
const OK = C.green;
const VIO = C.violet;
const BLU = '#3b82f6';
const AMB = '#f59e0b';
const TEAL = '#0cc281';
const SIDE = '#9aa3b5';
/** Colour of each jump (steps between the two corners), kept for the whole video. */
const JC: Record<number, string> = { 1: SIDE, 2: BLU, 3: VIO, 4: AMB, 5: TEAL, 6: INK };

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
  const d = Math.abs(a - b) % 12;
  return Math.min(d, 12 - d);
};
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const MESH: [number, number][] = range(12).flatMap((a) => range(12).filter((b) => b > a && jumpOf(a, b) >= 2).map((b): [number, number] => [a, b]));

/** Scene-relative frame of a spoken phrase, estimated from its place in the line's text. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const l = s.lines[i];
  const t = l.text.toLowerCase();
  let idx = -1;
  let from = 0;
  for (let n = 0; n <= nth; n++) {
    idx = t.indexOf(phrase.toLowerCase(), from);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
    from = idx + 1;
  }
  return l.from + Math.round(l.frames * (0.03 + 0.9 * (idx / t.length))) + off;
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

const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = INK, anchor = 'middle', weight = 900, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} stroke="#fff" strokeWidth={10} paintOrder="stroke" style={{ fontFamily: 'inherit' }}>
      {children}
    </text>
  );
};

/** The regular polygon, its circle, an optional faint mesh of all 54 diagonals, and the corner dots. */
const Fig: React.FC<{ c?: Pt; R?: number; mesh?: number; n?: number; dots?: boolean; sideOp?: number }> = ({ c = OC, R = R12, mesh = 0, n = 12, dots = true, sideOp = 1 }) => {
  const P = range(n).map((k) => vk(k, c, R, n));
  return (
    <>
      <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke="#cdd3e0" strokeWidth={3} />
      {n === 12 && mesh > 0 && MESH.map(([a, b]) => <line key={`${a}-${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke="#8f98ab" strokeWidth={1.5} opacity={mesh} />)}
      <polygon points={P.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={sideOp} />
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

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 40, color = INK, w, center, weight = 800, style, children }) => {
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

const PillTag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; text?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 44, children }) => {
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

// ---------- the table (jump | how many | length² | total) ----------
const TX = [880, 1000, 1170, 1510];
const TW = [100, 150, 330, 360];
const TY0 = 130;
const rowY = (i: number) => TY0 + 70 + i * 80;
const JUMPS = [2, 3, 4, 5, 6];

type Cells = Record<number, [string, number] | undefined>;
const TCell: React.FC<{ col: number; row: number; start: number; end?: number; tex: string; size?: number; color?: string; strong?: boolean }> = ({ col, row, start, end = INF, tex, size = 52, color = INK, strong }) => {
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

const Table: React.FC<{ jumpAt?: number[]; perAt?: (number | null)[]; midAt?: (number | null)[]; cntAt?: (number | null)[]; len?: Cells; tot?: Cells; box?: [number, number]; start?: number }> = ({ jumpAt, perAt, midAt, cntAt, len = {}, tot = {}, box, start = -30 }) => {
  const f = useCurrentFrame();
  const hdr = ['jump', 'how many', 'length²', 'total'];
  const showTot = Object.keys(tot).length > 0;
  return (
    <>
      {hdr.map((h, c) => (c < 3 || showTot) && (
        <div key={h} style={{ position: 'absolute', left: TX[c] - 30, top: TY0, width: TW[c] + 60, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted, opacity: ease(f, start, 12) }}>{h}</div>
      ))}
      <div style={{ position: 'absolute', left: TX[0] - 10, top: TY0 + 52, width: TX[showTot ? 3 : 2] + TW[showTot ? 3 : 2] - TX[0] + 20, height: 4, background: C.line, opacity: ease(f, start, 12) }} />
      {JUMPS.map((j, i) => {
        const ja = jumpAt ? jumpAt[i] : -30;
        const pa = perAt ? perAt[i] : null;
        const ca = cntAt ? cntAt[i] : -30;
        const ma = midAt ? midAt[i] : null;
        const per = j === 6 ? 1 : 2;
        const L = len[j];
        const Tt = tot[j];
        return (
          <div key={j}>
            {ja !== null && (
              <div style={{ position: 'absolute', left: TX[0] + 10, top: rowY(i) + 8, width: 64, height: 64, borderRadius: '50%', background: JC[j], color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: vis(f, ja), transform: `scale(${0.7 + 0.3 * ease(f, ja, 10)})` }}>{j}</div>
            )}
            {pa !== null && <TCell col={1} row={i} start={pa} end={ma ?? ca ?? INF} tex={j === 6 ? T`\times 1` : T`\times 2`} color={C.muted} />}
            {ma !== null && (
              // where the count comes from: 12 corners × per corner, ÷ 2 (each diagonal has two ends); spills into the empty length² column
              <div style={{ position: 'absolute', left: TX[1] + 6, top: rowY(i), height: 80, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: vis(f, ma, ca ?? INF) }}>
                <Tex tex={T`12\times${per}\div2`} size={48} color={VIO} />
              </div>
            )}
            {ca !== null && <TCell col={1} row={i} start={ca} tex={j === 6 ? '6' : '12'} />}
            {L && <TCell col={2} row={i} start={L[1]} tex={L[0]} strong />}
            {Tt && <TCell col={3} row={i} start={Tt[1]} tex={Tt[0]} size={48} strong />}
          </div>
        );
      })}
      {box && (
        <div style={{ position: 'absolute', left: TX[1] - 10, top: rowY(0) - 4, width: TW[1] + 20, height: 5 * 80 + 8, border: `6px solid ${VIO}`, borderRadius: 22, opacity: vis(f, box[0], box[1]) }} />
      )}
    </>
  );
};

// ---------- prompt card ----------
const Prompt: React.FC<{ scene?: Scene; marks?: Record<string, number>; size?: number; y?: number; start?: number }> = ({ marks, size = 40, y = 130, start = 8 }) => {
  const M = (k: string, c: React.ReactNode) => (marks && marks[k] !== undefined ? <Mark on={marks[k]}>{c}</Mark> : <>{c}</>);
  return (
    <Card x={880} y={y} w={1000} start={start}>
      <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3 }}>
        A regular polygon with {M('n', '12 sides')} is inscribed in a circle of {M('r', 'radius 3')}. What is the {M('sum', 'sum of the squares of the lengths of all of its diagonals')}{' '}
        {M('sides', '(not including its sides)')}?
      </div>
    </Card>
  );
};

const CHOICES = [T`1080-108\sqrt3`, T`1080`, T`1080+108\sqrt3`, T`1296`, T`1512-108\sqrt3`];
const ChoiceChip: React.FC<{ i: number; start: number; pulse?: number; tick?: boolean; ring?: boolean }> = ({ i, start, pulse, ring }) => {
  const f = useCurrentFrame();
  const col = i % 2;
  const row = Math.floor(i / 2);
  const b = pulse !== undefined ? bump(f, pulse, 40) : 0;
  return (
    <div style={{ position: 'absolute', left: 880 + col * 510, top: 480 + row * 100, width: 490, height: 84, boxSizing: 'border-box', background: C.card, borderRadius: 20, display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `5px solid ${b > 0.05 ? VIO : ring ? OK : 'transparent'}`, ...fadeUp(f, start, 10), transform: `translateY(${(1 - ease(f, start, 10)) * 24}px) scale(${1 + 0.07 * b})` }}>
      <span style={{ color: C.muted, fontSize: 36, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={50} />
    </div>
  );
};

const Mesh = 0.2;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const c: Pt = [960, 440];
  const chipOn = wf(scene, 0, 'one thousand');
  const strike = wf(scene, 0, "it's wrong");
  const f = useCurrentFrame();
  const p = ease(f, strike, 10);
  return (
    <>
      <Svg>
        <Fig c={c} R={300} mesh={0.32} />
      </Svg>
      <PillTag x={1340} y={160} start={chipOn} color={RED} size={72}>1296?</PillTag>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {p > 0 && <line x1={1320} y1={228} x2={1320 + p * 330} y2={228 - p * 28} stroke={INK} strokeWidth={10} strokeLinecap="round" />}
      </svg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 6, 34);
  const c = lerp([960, 440], OC, p);
  const R = 300 + (R12 - 300) * p;
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const pulses = [at(scene, 3, 0.02), at(scene, 3, 0.55), at(scene, 4, 0.02), at(scene, 4, 0.55), at(scene, 5, 0.02)];
  return (
    <>
      <Svg>
        <Fig c={c} R={R} mesh={0.32 - 0.12 * p} />
        {f >= L2 && (
          <>
            <Seg a={OC} b={V(0)} start={wf(scene, 1, 'radius three')} color={INK} w={6} dash="2 0" />
            <Txt x={585} y={440} start={wf(scene, 1, 'radius three', 0, 8)} size={52}>3</Txt>
          </>
        )}
        <Sides start={L3 + 30} dur={60} color={SIDE} />
      </Svg>
      <Prompt marks={{ n: wf(scene, 1, 'regular'), r: wf(scene, 1, 'radius'), sum: wf(scene, 2, 'sum of the squares'), sides: wf(scene, 2, "sides don't") }} />
      {range(5).map((i) => <ChoiceChip key={i} i={i} start={14 + i * 3} pulse={pulses[i]} />)}
      {void L3}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = wf(scene, 0, 'a diagonal');
  const s = wf(scene, 0, "aren't next");
  const pr = bump(f, 4, 50);
  return (
    <>
      <Svg>
        <Fig mesh={0.12} dots={false} />
        {range(12).map((k) => <circle key={k} cx={V(k)[0]} cy={V(k)[1]} r={7 + 9 * pr} fill={pr > 0.05 ? VIO : INK} />)}
        <Seg a={V(0)} b={V(3)} start={d} color={MET} w={9} />
        <Seg a={V(0)} b={V(1)} start={s} color={SIDE} w={9} />
        <Txt x={736} y={398} start={s + 12} size={64} color={SIDE}>✗</Txt>
      </Svg>
      <Eq x={880} y={190} start={at(scene, 1, 0.1)} tex={T`\text{add }(\text{each diagonal})^2`} size={60} />
      <PillTag x={880} y={330} start={wf(scene, 1, 'the twelve sides')} color={SIDE} size={46}>sides: out</PillTag>
      <PillTag x={1200} y={330} start={wf(scene, 1, 'the twelve sides', 0, 6)} color={MET} size={46}>12 sides</PillTag>
    </>
  );
};

// ---------- pause scenes ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig mesh={Mesh} />
      <Seg a={OC} b={V(0)} start={-30} color={INK} w={6} />
      <Txt x={585} y={440} start={-30} size={52}>3</Txt>
    </Svg>
    <Prompt size={34} y={100} start={-30} />
    <Countdown scene={scene} seconds={5} x={1400} y={630} tick={TICK} />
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
  const cues: Record<number, number> = { 1: wf(scene, 1, 'one step'), 2: wf(scene, 1, 'two'), 3: wf(scene, 1, 'three'), 4: wf(scene, 1, 'four'), 5: wf(scene, 1, 'five'), 6: wf(scene, 1, 'six') };
  const mir: Record<number, number> = { 2: wf(scene, 2, 'two of each'), 3: wf(scene, 2, 'two of each', 0, 16), 4: wf(scene, 2, 'two of each', 0, 32), 5: wf(scene, 2, 'two of each', 0, 48) };
  const L5 = at(scene, 4);
  const jumpAt = JUMPS.map((j) => cues[j]);
  const perAt = JUMPS.map((j) => (j === 6 ? wf(scene, 2, 'just one') : mir[j]));
  const midAt = JUMPS.map((j, i) => (j === 6 ? wf(scene, 4, 'twelve over two') : wf(scene, 3, 'times two', 0, 5 * i)));
  const cntAt = JUMPS.map((j, i) => (j === 6 ? wf(scene, 4, 'six of them') : wf(scene, 3, 'twelve of each', 0, 5 * i)));
  const hp = hopPos();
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
        {JUMPS.concat([1]).map((j) => <Seg key={j} a={V(0)} b={V(j)} start={cues[j]} color={JC[j]} w={j === 1 ? 8 : 6} />)}
        {[2, 3, 4, 5].map((j) => <Seg key={`m${j}`} a={V(0)} b={V(12 - j)} start={mir[j]} color={JC[j]} w={6} />)}
        {JUMPS.concat([1]).map((j) => <Txt key={`t${j}`} x={tagPos(j)[0]} y={tagPos(j)[1]} start={cues[j] + 6} size={50} color={JC[j]}>{j}</Txt>)}
        {/* each diagonal has two ends: one jump-2 diagonal, lit from both of its corners */}
        <Seg a={V(0)} b={V(2)} start={wf(scene, 3, 'two ends')} end={wf(scene, 3, 'halve')} color={JC[2]} w={14} />
        <Dot p={V(0)} r={15} color={VIO} start={wf(scene, 3, 'two ends')} end={wf(scene, 3, 'halve')} />
        <Dot p={V(2)} r={15} color={VIO} start={wf(scene, 3, 'two ends', 0, 10)} end={wf(scene, 3, 'halve')} />
        <Seg a={V(0)} b={V(6)} start={L5 + 6} end={wf(scene, 4, 'fifty-four')} color={INK} w={14} />
        <Dot p={V(6)} r={15} color={VIO} start={L5 + 6} end={wf(scene, 4, 'fifty-four')} />
        <Dot p={V(0)} r={15} color={VIO} start={L5 + 6} end={wf(scene, 4, 'fifty-four')} />
      </Svg>
      <Note x={280} y={722} start={cues[1] + 10} size={40} color={C.muted}>grey 1 = a side</Note>
      <Table jumpAt={jumpAt} perAt={perAt} midAt={midAt} cntAt={cntAt} />
      <Eq x={880} y={630} start={wf(scene, 3, 'twenty-four')} end={L5} tex={T`12\times2=24`} size={60} />
      <Eq x={1340} y={630} start={wf(scene, 3, 'halve')} end={L5} tex={T`24\div2=12`} size={60} color={VIO} />
      <Note x={880} y={725} start={wf(scene, 3, 'two ends')} end={L5} size={40} color={C.muted}>each diagonal has 2 ends: counted twice</Note>
      <Eq x={880} y={630} start={wf(scene, 4, 'twelve over two')} tex={T`12\times1\div2=6`} size={60} color={VIO} />
      <Eq x={880} y={720} start={wf(scene, 4, 'fifty-four')} tex={T`12\cdot 4+6=54`} size={64} />
      <Note x={1410} y={746} start={wf(scene, 4, 'fifty-four', 0, 8)} size={40} color={C.muted}>diagonals in all</Note>
    </>
  );
};

// ---------- solution 1: easy jumps ----------
const SolEasy: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 0);
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const hex = [0, 2, 4, 6, 8, 10].map(V);
  const sq = [0, 3, 6, 9].map(V);
  const len: Cells = { 6: ['36', wf(scene, 0, 'thirty-six')], 2: ['9', wf(scene, 2, 'nine')], 3: ['18', wf(scene, 4, 'eighteen')] };
  return (
    <>
      <Svg>
        <Fig />
        <Seg a={V(0)} b={V(6)} start={L1 + 20} end={L2 + 20} color={INK} w={14} />
        <Txt x={480} y={430} start={L1 + 34} end={L2 + 20} size={60}>6</Txt>
        <Path pts={hex} start={L2 + 10} end={L4} color={BLU} w={10} />
        {hex.map((p, i) => <Seg key={i} a={OC} b={p} start={L3 + 20 + i * 5} end={L4} color={BLU} w={5} op={0.55} />)}
        <Txt x={480} y={218} start={wf(scene, 2, 'three')} end={L4} size={56} color={BLU}>3</Txt>
        <Txt x={585} y={440} start={wf(scene, 2, 'three', 0, 14)} end={L4} size={56} color={BLU}>3</Txt>
        <Path pts={sq} start={L4 + 8} color={VIO} w={10} />
        <Seg a={V(0)} b={V(6)} start={wf(scene, 3, 'diameter')} color={INK} w={8} dash="14 10" />
        <Txt x={480} y={432} start={wf(scene, 3, 'diameter', 0, 6)} size={60}>6</Txt>
        <Txt x={350} y={346} start={wf(scene, 4, 'side squared')} size={56} color={VIO} weight={900}>s</Txt>
      </Svg>
      <Table len={len} />
      <Eq x={880} y={650} start={wf(scene, 4, 'side squared')} tex={T`s^2+s^2=36`} size={64} />
      {void L5}
    </>
  );
};

// ---------- solution 1: right angles ----------
const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const tri = [0, 4, 8].map(V);
  const stepAt = (k: number) => wf(scene, 1, 'stands') + (k - 1) * 28;
  const len: Cells = { 6: ['36', -30], 2: ['9', -30], 3: ['18', -30], 4: ['27', wf(scene, 3, 'twenty-seven', 1)] };
  return (
    <>
      <Svg>
        <Fig />
        <Path pts={tri} start={at(scene, 0, 0.35)} end={L3} color={AMB} w={10} />
        <Seg a={V(0)} b={V(6)} start={wf(scene, 1, 'diameter')} end={L3} color={INK} w={7} dash="14 10" />
        {[1, 2, 3, 4, 5].map((k) => (
          <g key={k}>
            <Seg a={V(k)} b={V(0)} start={stepAt(k)} end={stepAt(k) + 28} dur={6} color={VIO} w={6} />
            <Seg a={V(k)} b={V(6)} start={stepAt(k)} end={stepAt(k) + 28} dur={6} color={VIO} w={6} />
            <Rt c={V(k)} p={V(0)} q={V(6)} start={stepAt(k) + 2} end={stepAt(k) + 28} />
            <Dot p={V(k)} r={14} color={VIO} start={stepAt(k)} end={stepAt(k) + 28} />
          </g>
        ))}
        <Seg a={V(0)} b={V(4)} start={L3 + 10} color={AMB} w={11} />
        <Seg a={V(4)} b={V(6)} start={L3 + 26} color={BLU} w={11} />
        <Rt c={V(4)} p={V(0)} q={V(6)} start={L3 + 44} />
        <Txt x={tagPos(4)[0]} y={tagPos(4)[1]} start={L3 + 20} size={50} color={AMB}>4</Txt>
        <Txt x={tagPos(5)[0] - 30} y={tagPos(5)[1] + 80} start={L3 + 34} size={50} color={BLU}>2</Txt>
      </Svg>
      <Card x={250} y={705} w={640} start={wf(scene, 1, 'an angle')} end={L3} style={{ padding: '14px 24px' }}>
        <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.25 }}>A corner on the circle sees a <span style={{ color: INK }}>diameter</span> at a <span style={{ color: RED }}>right angle</span></div>
      </Card>
      <Table len={len} />
      <Eq x={880} y={640} start={wf(scene, 2, 'their squares')} tex={T`(\text{jump }4)^2+9=36`} size={60} />
      <Eq x={880} y={725} start={at(scene, 3, 0.05)} tex={T`36-9=27`} size={64} />
      {void L2}
      {void f}
    </>
  );
};

// ---------- solution 1: jump five ----------
const SolFive: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // The figure grows (and the centre moves) at the scene start, so the 30-60-90 triangle has room for its labels,
  // and shrinks back over the last frames so the cut to the next scene's figure is seamless.
  const g = ease(f, 0, 20) * (1 - ease(f, scene.frames - 18, 16));
  const O = lerp(OC, [490, 430], g);
  const R = R12 + (260 - R12) * g;
  const P = (k: number) => vk(k, O, R);
  const V0 = P(0);
  const V5 = P(5);
  const F: Pt = [V5[0], O[1]];
  const L1 = at(scene, 0);
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const L6 = at(scene, 5);
  const arc = (() => {
    const r = 70;
    const a0 = Math.PI; // towards F (left)
    const a1 = Math.PI - Math.PI / 6; // towards V5 (up-left)
    const p0: Pt = [O[0] + r * Math.cos(a0), O[1] - r * Math.sin(a0)];
    const p1: Pt = [O[0] + r * Math.cos(a1), O[1] - r * Math.sin(a1)];
    return `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`;
  })();
  const polar = (deg: number, d: number): Pt => [O[0] + d * Math.cos((deg * Math.PI) / 180), O[1] - d * Math.sin((deg * Math.PI) / 180)];
  // the radius O→V5 (the triangle's slant side): its "3" sits inside the shaded triangle, off the chord
  const rl = lerp(O, V5, 0.75);
  const r3: Pt = [rl[0] - 0.5 * 42, rl[1] + 0.866 * 42];
  const deg30 = polar(168, 122);
  // the jump-5 chord is dimmed while the triangle is explained (lines 2-3)
  const chordOp = 1 - 0.72 * vis(f, L2, L4);
  const barY = O[1] + R + 25;
  const mx = (a: Pt, b: Pt) => (a[0] + b[0]) / 2;
  const lblEnd = scene.frames - 18; // figure labels fade before the figure shrinks back
  return (
    <>
      <Svg>
        <Fig c={O} R={R} />
        <Seg a={O} b={V0} start={wf(scene, 0, 'three from')} color={INK} w={6} />
        <Txt x={mx(O, V0)} y={O[1] + 40} start={wf(scene, 0, 'three from', 0, 6)} end={lblEnd} size={52}>3</Txt>
        <Seg a={V0} b={V5} start={L1 + 14} color={TEAL} w={11} op={chordOp} />
        <Dot p={V5} r={13} color={TEAL} start={L1 + 14} />
        {f >= L2 && <polygon points={[O, V5, F].map((p) => p.join(',')).join(' ')} fill={TEAL} fillOpacity={0.14 * ease(f, L2, 14)} />}
        <Seg a={O} b={V5} start={L2 + 4} color={VIO} w={11} />
        <Seg a={O} b={F} start={L2 + 10} color={INK} w={6} />
        <Seg a={F} b={V5} start={L2 + 16} color={INK} w={6} />
        <Rt c={F} p={O} q={V5} start={wf(scene, 1, 'ninety')} size={20} />
        <path d={arc} fill="none" stroke={AMB} strokeWidth={6} opacity={vis(f, wf(scene, 1, 'thirty'))} />
        <Txt x={deg30[0]} y={deg30[1]} start={wf(scene, 1, 'thirty')} end={lblEnd} size={40} color={AMB}>30°</Txt>
        <Txt x={r3[0]} y={r3[1]} start={wf(scene, 1, 'slant')} end={lblEnd} size={52} color={VIO}>3</Txt>
        {/* the whole across leg */}
        <g opacity={vis(f, L4 + 20, L5)}>
          <line x1={V0[0]} y1={barY} x2={F[0]} y2={barY} stroke={INK} strokeWidth={5} />
          {[V0[0], O[0], F[0]].map((x, i) => <line key={i} x1={x} y1={barY - 14} x2={x} y2={barY + 14} stroke={INK} strokeWidth={5} />)}
        </g>
        <Dot p={F} r={8} color={INK} start={L2 + 10} />
      </Svg>
      <Eq x={F[0] - 58} y={(F[1] + V5[1]) / 2} start={wf(scene, 2, 'three over two')} end={lblEnd} tex={T`\dfrac32`} size={56} center color={INK} />
      <Eq x={mx(O, F)} y={O[1] + 85} start={wf(scene, 2, 'three root three', 0, 4)} end={L4} tex={T`\dfrac{3\sqrt3}{2}`} size={56} center color={INK} />
      <Eq x={mx(O, F)} y={barY + 68} start={wf(scene, 3, 'three plus')} end={L5} tex={T`\dfrac{3\sqrt3}{2}`} size={56} center color={INK} />
      <Eq x={mx(O, V0)} y={barY + 52} start={wf(scene, 3, 'three plus')} end={L5} tex="3" size={56} center color={INK} />
      <Eq x={880} y={130} start={wf(scene, 1, 'thirty-sixty-ninety') + 4} end={L4} tex={T`30\text{-}60\text{-}90`} size={60} color={TEAL} />
      <Note x={1280} y={146} start={wf(scene, 1, 'thirty-sixty-ninety') + 8} end={L4} size={40} color={C.muted}>triangle</Note>
      <Note x={880} y={125} start={wf(scene, 3, 'across')} end={L5} size={40} color={C.muted}>across</Note>
      <Eq x={880} y={170} start={wf(scene, 3, 'across')} end={L5} tex={T`3+\dfrac{3\sqrt3}{2}`} size={64} color={TEAL} />
      <Note x={880} y={320} start={wf(scene, 3, 'three over two')} end={L5} size={40} color={C.muted}>up</Note>
      <Eq x={880} y={385} start={wf(scene, 3, 'three over two')} end={L5} tex={T`\dfrac32`} size={64} color={TEAL} />
      <Eq x={880} y={95} start={L5 + 6} tex={T`\left(3+\dfrac{3\sqrt3}{2}\right)^2`} size={56} />
      <Eq x={880} y={300} start={wf(scene, 4, 'nine') + 2} tex={T`=9+9\sqrt3+\dfrac{27}{4}`} size={56} />
      <Eq x={880} y={420} start={wf(scene, 4, 'up squared')} tex={T`\left(\dfrac32\right)^2=\dfrac94`} size={56} />
      <Eq x={880} y={600} start={L6 + 6} tex={T`\dfrac{27}{4}+\dfrac94=9`} size={56} />
      <Eq x={880} y={730} start={wf(scene, 5, 'jump five squares')} tex={T`(\text{jump }5)^2=18+9\sqrt3`} size={60} color={TEAL} />
      {void L3}
    </>
  );
};

// ---------- solution 1: add ----------
const SolAdd: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 0);
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const len: Cells = { 6: ['36', -30], 2: ['9', -30], 3: ['18', -30], 4: ['27', -30], 5: [T`18+9\sqrt3`, 4] };
  const tot: Cells = {
    2: [T`12\cdot9=108`, wf(scene, 1, 'one hundred eight')],
    3: [T`12\cdot18=216`, wf(scene, 1, 'two hundred sixteen')],
    4: [T`12\cdot27=324`, wf(scene, 1, 'three hundred twenty-four')],
    5: [T`216+108\sqrt3`, wf(scene, 2, 'two hundred sixteen plus')],
    6: [T`6\cdot36=216`, wf(scene, 2, 'six diameters')],
  };
  return (
    <>
      <Svg>
        <Fig />
        {[2, 3, 4, 5, 6].map((j) => <Seg key={j} a={V(0)} b={V(j)} start={-30} color={JC[j]} w={5} op={0.6} />)}
        {[2, 3, 4, 5].map((j) => <Seg key={`m${j}`} a={V(0)} b={V(12 - j)} start={-30} color={JC[j]} w={5} op={0.6} />)}
      </Svg>
      <Table len={len} tot={tot} box={[L1 + 20, L2]} />
      <Eq x={880} y={600} start={L4 + 4} tex={T`108+216+324+216+216=1080`} size={50} />
      <Eq x={880} y={672} start={L4 + 40} tex={T`+\,108\sqrt3\ \text{(set aside)}`} size={48} color={C.muted} />
      <Card x={870} y={752} w={640} start={end - 6} border={OK} style={{ padding: '6px 28px', textAlign: 'center' }}>
        <Tex tex={T`1080+108\sqrt3`} size={68} color={OK} />
      </Card>
      <ChipC start={end - 2} />
      <Chime start={end} />
      <Confetti x={1700} y={800} start={end} seed={7} />
      {void L3}
      {void L5}
    </>
  );
};

const ChipC: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1560, top: 758, height: 96, boxSizing: 'border-box', background: C.card, border: `5px solid ${OK}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px', fontSize: 56, fontWeight: 900, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <span style={{ color: C.muted }}>C</span>
      <span style={{ color: OK }}>✓</span>
    </div>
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
  const pairStart = (k: number) => L(3, 0.0) + 6 + (k - 1) * 28;
  const trapOn = L(6, 0.05);
  const triOn = L(7, 0.25);
  const fadeA = L(5, 0.0);
  return (
    <>
      <Svg>
        <Fig />
        {/* L2: the diameter */}
        <Seg a={V(0)} b={V(6)} start={L(1, 0.2)} end={L(2, 0)} color={INK} w={13} />
        <Txt x={480} y={432} start={L(1, 0.3)} end={L(2, 0)} size={60}>6</Txt>
        {/* L3: one pair */}
        <Seg a={V(2)} b={V(8)} start={L(2, 0.3)} end={L(3, 0)} color={MET} w={6} dash="12 9" />
        <Seg a={V(0)} b={V(2)} start={L(2, 0.35)} end={L(3, 0)} color={JC[2]} w={8} />
        <Seg a={V(0)} b={V(8)} start={L(2, 0.4)} end={L(3, 0)} color={JC[4]} w={8} />
        <Rt c={V(0)} p={V(2)} q={V(8)} start={L(2, 0.55)} end={L(3, 0)} size={24} />
        {/* L4: five pairs */}
        {[1, 2, 3, 4, 5].map((k) => <PairSeg key={k} k={k} start={pairStart(k)} end={pairStart(k) + 28} />)}
        {/* L6: counted twice */}
        <Seg a={V(0)} b={V(2)} start={wf(scene, 5, 'counts each') + 2} end={L(6, 0)} color={JC[2]} w={10} />
        <Dot p={V(0)} r={15} color={VIO} start={wf(scene, 5, 'counts each') + 2} end={L(6, 0)} />
        <Dot p={V(2)} r={15} color={VIO} start={wf(scene, 5, 'counts each') + 14} end={L(6, 0)} />
        {/* L7: sides flash red */}
        <Sides start={trapOn + 10} dur={70} color={RED} w={13} />
        {/* L8: the triangle */}
        <Seg a={V(0)} b={V(1)} start={triOn} end={L(9, 0)} color={RED} w={11} />
        <Seg a={V(1)} b={V(6)} start={triOn + 10} end={L(9, 0)} color={TEAL} w={11} />
        <Seg a={V(0)} b={V(6)} start={triOn + 20} end={L(9, 0)} color={INK} w={7} dash="14 10" />
        <Rt c={V(1)} p={V(0)} q={V(6)} start={triOn + 36} end={L(9, 0)} size={22} />
      </Svg>
      {/* L1 banner */}
      <Note x={880} y={125} start={L(0, 0.35)} end={L(7, 0)} size={44} color={VIO} style={{ background: C.violetSoft, borderRadius: 999, padding: '6px 28px' }}>every segment, sides included</Note>
      <Eq x={880} y={205} start={L(1, 0.35)} end={fadeA + 10} tex={T`6^2=36`} size={64} />
      {/* pair chips */}
      {[1, 2, 3, 4, 5].map((k) => {
        const s = pairStart(k) + 10;
        const o = vis(f, s, fadeA + 10);
        return o > 0 ? (
          <div key={k} style={{ position: 'absolute', left: 880 + (k - 1) * 135, top: 300, width: 120, height: 76, background: C.card, border: `4px solid ${MET}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: o, transform: `scale(${0.7 + 0.3 * ease(f, s, 10)})` }}>36</div>
        ) : null;
      })}
      <Note x={1560} y={318} start={pairStart(2)} end={fadeA + 10} size={34} color={C.muted}>10 other corners</Note>
      <Eq x={880} y={395} start={wf(scene, 3, 'one hundred eighty')} end={fadeA + 10} tex={T`5\times36=180`} size={60} />
      <Eq x={880} y={490} start={L(4, 0.1)} end={fadeA + 10} tex={T`180+36=216`} size={60} />
      <Note x={1380} y={506} start={wf(scene, 4, 'from every corner')} end={fadeA + 10} size={40} color={C.muted}>from every corner</Note>
      {/* L6 */}
      <Eq x={880} y={205} start={wf(scene, 5, 'twelve corners')} end={L(7, 0)} tex={T`\dfrac{12\times216}{2}=1296`} size={64} />
      <Note x={880} y={410} start={wf(scene, 5, 'counts each')} end={L(7, 0)} size={42} color={VIO} w={900}>each segment is counted twice: once from each end</Note>
      {/* L7 trap ring */}
      <div style={{ position: 'absolute', left: 858, top: 185, width: 640, height: 190, border: `7px solid ${RED}`, borderRadius: 30, boxSizing: 'border-box', opacity: vis(f, trapOn, L(7, 0)) }} />
      <PillTag x={1520} y={250} start={trapOn + 6} end={L(7, 0)} color={RED} size={50}>trap!</PillTag>
      {/* L8-L9 */}
      <Eq x={880} y={190} start={wf(scene, 7, 'thirty-six minus')} end={L(9, 0) + 6} tex={T`\text{side}^2=36-(\text{jump }5)^2`} size={58} />
      <Eq x={880} y={290} start={L(8, 0.05)} end={L(9, 0) + 6} tex={T`=36-(18+9\sqrt3)=18-9\sqrt3`} size={56} />
      <Eq x={880} y={400} start={wf(scene, 8, 'twelve sides')} end={L(9, 0) + 6} tex={T`12(18-9\sqrt3)=216-108\sqrt3`} size={58} />
      {/* L10 */}
      <Eq x={880} y={190} start={L(9, 0.04)} end={L(10, 0)} tex={T`1296-(216-108\sqrt3)`} size={64} />
      <Eq x={880} y={295} start={L(9, 0.3)} end={L(10, 0)} tex={T`=1296-216+108\sqrt3`} size={64} />
      <Eq x={880} y={410} start={wf(scene, 9, 'one thousand eighty plus')} end={L(10, 0)} tex={T`=1080+108\sqrt3`} size={76} color={OK} />
      <PillTag x={880} y={540} start={wf(scene, 9, 'same answer')} end={L(10, 0)} color={OK} size={52}>Same answer!</PillTag>
      {/* L11 */}
      <Card x={880} y={230} w={470} h={250} start={L(10, 0.0) + 6}>
        <div style={{ fontSize: 46, fontWeight: 900, textAlign: 'center', marginTop: 40 }}>Sort by length</div>
        <div style={{ fontSize: 38, fontWeight: 700, textAlign: 'center', marginTop: 14, color: C.muted }}>5 lengths to work out</div>
      </Card>
      <Card x={1400} y={230} w={470} h={250} start={wf(scene, 10, 'when the polygon')} border={VIO}>
        <div style={{ fontSize: 46, fontWeight: 900, textAlign: 'center', color: VIO }}>Pair up opposite corners</div>
        <div style={{ fontSize: 38, fontWeight: 700, textAlign: 'center', marginTop: 14, color: C.muted }}>many sides</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; h: number; letter: string; tex: string[]; note: string; start: number; end: number }> = ({ y, h, letter, tex, note, start, end }) => {
  const f = useCurrentFrame();
  return (
    <Card x={800} y={y} w={1080} h={h} start={start} end={end} border={RED} style={{ padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 20 }}>
      <div style={{ width: 62, height: 62, borderRadius: '50%', background: RED, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div style={{ flex: 1 }}>
        {tex.map((t, i) => <div key={i} style={{ whiteSpace: 'nowrap' }}><Tex tex={t} size={48} /></div>)}
        <div style={{ fontSize: 34, fontWeight: 800, color: RED, marginTop: 2 }}>{note}</div>
      </div>
      <div style={{ fontSize: 64, fontWeight: 900, color: RED, opacity: ease(f, start + 24, 8) }}>✗</div>
    </Card>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cEnd = L(4, 0) + 6;
  return (
    <>
      <Svg>
        <Fig />
        <Sides start={L(0, 0.0) + 40} dur={60} color={RED} w={11} />
        <Sides start={L(1, 0.0) + 20} dur={60} color={RED} w={11} />
        <Seg a={V(0)} b={V(1)} start={L(4, 0.1)} color={RED} w={13} />
        <Seg a={V(0)} b={V(5)} start={L(4, 0.1) + 10} color={TEAL} w={13} />
      </Svg>
      <TrapCard y={125} h={120} letter="D" tex={[T`1296=\text{diagonals}+\text{sides}`]} note="sides not removed" start={L(0, 0.35)} end={cEnd} />
      <TrapCard y={260} h={205} letter="E" tex={[T`1296+(216-108\sqrt3)`, T`=1512-108\sqrt3`]} note="sides added" start={L(1, 0.05)} end={cEnd} />
      <TrapCard y={480} h={120} letter="B" tex={[T`1296-12\times18=1080`]} note="√3 dropped" start={L(2, 0.05)} end={cEnd} />
      <TrapCard y={615} h={205} letter="A" tex={[T`1296-12(18+9\sqrt3)`, T`=1080-108\sqrt3`]} note="side and jump 5 mixed up" start={L(3, 0.05)} end={cEnd} />
      <Eq x={880} y={170} start={L(4, 0.1)} tex={T`18+9\sqrt3`} size={76} color={TEAL} />
      <Note x={1380} y={196} start={L(4, 0.1)} size={40} color={C.muted}>jump 5: long</Note>
      <Eq x={880} y={330} start={L(4, 0.45)} tex={T`18-9\sqrt3`} size={60} color={OK} />
      <Note x={1380} y={346} start={L(4, 0.45)} size={40} color={C.muted}>side: short</Note>
    </>
  );
};

// ---------- variant ----------
const HC: Pt = [480, 470];
const HR = 200;
const H = (k: number) => vk(k, HC, HR, 6);

const HexFig: React.FC = () => (
  <>
    <Fig c={HC} R={HR} n={6} />
    <Seg a={HC} b={H(0)} start={-30} color={INK} w={6} />
    <Txt x={580} y={440} start={-30} size={52}>2</Txt>
  </>
);
const VPrompt: React.FC<{ start?: number }> = ({ start = 6 }) => (
  <Card x={880} y={150} w={1000} start={start}>
    <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>A regular hexagon is drawn in a circle of radius 2. What is the sum of the squares of all its diagonals?</div>
  </Card>
);

const Variant: SceneComponent = () => (
  <>
    <Svg>
      <HexFig />
    </Svg>
    <VPrompt />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <HexFig />
    </Svg>
    <VPrompt start={-30} />
    <Countdown scene={scene} seconds={5} x={1400} y={630} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Svg>
        <HexFig />
        <Seg a={H(0)} b={H(3)} start={L(0, 0.25)} end={L(1, 0)} color={INK} w={12} />
        <Txt x={480} y={430} start={L(0, 0.35)} end={L(1, 0)} size={60}>4</Txt>
        {[1, 2].map((k) => (
          <g key={k}>
            <Seg a={H(0)} b={H(k)} start={L(1, 0.2) + (k - 1) * 40} end={L(2, 0)} dur={8} color={k === 1 ? SIDE : BLU} w={8} />
            <Seg a={H(0)} b={H(k + 3)} start={L(1, 0.2) + (k - 1) * 40} end={L(2, 0)} dur={8} color={k === 1 ? AMB : AMB} w={8} />
            <Seg a={H(k)} b={H(k + 3)} start={L(1, 0.2) + (k - 1) * 40} end={L(2, 0)} dur={8} color={MET} w={5} dash="12 9" />
            <Rt c={H(0)} p={H(k)} q={H(k + 3)} start={L(1, 0.2) + (k - 1) * 40 + 6} end={L(2, 0)} size={24} />
          </g>
        ))}
        <Seg a={H(0)} b={H(1)} start={wf(scene, 2, 'each side')} color={RED} w={12} />
        <Txt x={700} y={385} start={wf(scene, 2, 'each side') + 8} size={52} color={RED}>2</Txt>
      </Svg>
      <Eq x={880} y={130} start={L(0, 0.3)} tex={T`4^2=16`} size={60} />
      <Eq x={880} y={225} start={wf(scene, 1, 'two pairs')} tex={T`2\times16=32`} size={60} />
      <Eq x={880} y={320} start={wf(scene, 1, 'forty-eight')} tex={T`16+32=48`} size={60} />
      <Eq x={880} y={400} start={wf(scene, 2, 'six times')} tex={T`\dfrac{6\times48}{2}=144`} size={64} />
      <Eq x={880} y={565} start={wf(scene, 2, 'each side')} tex={T`6\times2^2=24`} size={60} color={RED} />
      <Eq x={880} y={672} start={L(3, 0.0)} tex={T`144-24`} size={72} />
      <Eq x={1230} y={668} start={end - 6} tex={T`=120`} size={80} color={OK} />
      <Chime start={end} />
      <Confetti x={1700} y={520} start={end} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const k4 = V(4);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const mb = mid(V(0), k4);
  const ma = mid(k4, V(6));
  return (
    <>
      <Svg>
        <Fig />
        <Seg a={V(0)} b={V(6)} start={wf(scene, 0, 'diameter')} color={INK} w={9} dash="14 10" />
        <Seg a={V(0)} b={k4} start={wf(scene, 0, 'right angle')} color={AMB} w={9} />
        <Seg a={k4} b={V(6)} start={wf(scene, 0, 'right angle', 0, 8)} color={BLU} w={9} />
        <Rt c={k4} p={V(0)} q={V(6)} start={wf(scene, 0, 'right angle', 0, 18)} size={22} />
        <Txt x={mb[0] + 38} y={mb[1] - 28} start={wf(scene, 0, 'two squares')} size={54} color={AMB}>b</Txt>
        <Txt x={ma[0] - 36} y={ma[1] - 24} start={wf(scene, 0, 'two squares')} size={54} color={BLU}>a</Txt>
        <Txt x={480} y={510} start={wf(scene, 0, 'diameter squared')} size={54}>d</Txt>
      </Svg>
      <Card x={880} y={180} w={1000} h={300} start={wf(scene, 0, 'two squares')}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, textAlign: 'center' }}>the big idea</div>
        <div style={{ textAlign: 'center', marginTop: 20 }}><Tex tex={T`a^2+b^2=d^2`} size={104} /></div>
      </Card>
      <Card x={880} y={520} w={1000} start={L(1, 0.02)} end={L(1, 0.5)} style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.5 }}>
        <div><span style={{ color: VIO }}>1.</span> add every segment</div>
        <div><span style={{ color: VIO }}>2.</span> take the sides away</div>
      </Card>
      <SignOff start={L(1, 0.55)} text="You've got this!" />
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
  'sol1-five': SolFive,
  'sol1-add': SolAdd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big 12-gon with ten coloured diagonals from one corner over a faint mesh. No answer, no choices.
export const Thumb: React.FC = () => {
  const c: Pt = [330, 300];
  const R = 262;
  const P = (k: number) => vk(k, c, R);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="n"><span style={{ color: RED }}>1296</span>?</span>]}>
      <svg width={660} height={640} viewBox="0 0 660 640">
        <Fig c={c} R={R} mesh={0.28} dots={false} />
        {range(9).map((i) => {
          const k = i + 2;
          return <line key={k} x1={P(0)[0]} y1={P(0)[1]} x2={P(k)[0]} y2={P(k)[1]} stroke={JC[jumpOf(0, k)]} strokeWidth={8} strokeLinecap="round" />;
        })}
        {range(12).map((k) => <circle key={k} cx={P(k)[0]} cy={P(k)[1]} r={9} fill={INK} />)}
        <circle cx={P(0)[0]} cy={P(0)[1]} r={16} fill={VIO} stroke="#fff" strokeWidth={4} />
        <text x={330} y={618} fontSize={50} fontWeight={900} fill={INK} textAnchor="middle" style={{ fontFamily: 'inherit' }}>Σ (diagonal)²</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
