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

export const SLUG = '2026-12-24-parallelogram-21-13-20';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const F_VIO = 'rgba(123, 97, 255, 0.15)';
const F_GRN = 'rgba(12, 194, 129, 0.22)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the aligned WAV, words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const pl = (f: number, t: number, d = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

// ---------- geometry (units -> px: x = X0 + s*u, y = Y0 - s*v) ----------
type P2 = [number, number];
const mix = (a: number, b: number, m: number) => a + (b - a) * m;
const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const unit = (a: P2, b: P2): P2 => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};
const win = (f: number, start: number, end = INF, fade = 10) => ease(f, start, fade) * (1 - ease(f, end - 7, 7));

// ---------- SVG primitives ----------
const Fx: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Pg: React.FC<{ pts: P2[]; fill?: string; stroke?: string; w?: number; start?: number; end?: number; dash?: string; op?: number }> = ({ pts, fill = 'none', stroke = 'none', w = 6, start = 0, end = INF, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0.003) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />;
};
const Ln: React.FC<{ a: P2; b: P2; color?: string; w?: number; start?: number; end?: number; dash?: string; grow?: number; pulse?: number }> = ({ a, b, color = C.ink, w = 6, start = 0, end = INF, dash, grow = 14, pulse }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, grow);
  const o = pulse === undefined ? win(f, start, end, 6) : pl(f, pulse, 30);
  if (p <= 0 || o <= 0.003) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};
/** Right-angle mark at v between the directions towards a and b. */
const Rt: React.FC<{ v: P2; a: P2; b: P2; k?: number; color?: string; w?: number; start?: number; end?: number; flash?: number }> = ({ v, a, b, k = 34, color = C.ink, w = 5, start = 0, end = INF, flash }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.003) return null;
  const ua = unit(v, a), ub = unit(v, b);
  const p1: P2 = [v[0] + ua[0] * k, v[1] + ua[1] * k];
  const p2: P2 = [p1[0] + ub[0] * k, p1[1] + ub[1] * k];
  const p3: P2 = [v[0] + ub[0] * k, v[1] + ub[1] * k];
  const gl = flash === undefined ? 0 : pl(f, flash, 30);
  return <polyline points={`${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="none" stroke={gl > 0.05 ? AMB : color} strokeWidth={w + 8 * gl} strokeLinejoin="round" opacity={o} />;
};
const Tx: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start = 0, end = INF, size = 52, color = C.ink, weight = 900, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.003) return null;
  const p = 0.85 + 0.15 * pop(f, start);
  return (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={size} fontWeight={weight} fill={color} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" opacity={o}
      transform={`translate(${x} ${y}) scale(${p}) translate(${-x} ${-y})`}>
      {children}
    </text>
  );
};

const NotScale: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => (
  <Fx><Tx x={x} y={y} start={start} end={end} size={48} color={MET} weight={800}>Not drawn to scale</Tx></Fx>
);
// ---------- HTML building blocks ----------
const Rev: React.FC<{ x: number; y: number; starts: number[]; tpl: (s: (i: number, t: string) => string) => string; size?: number; color?: string; end?: number; center?: boolean }> = ({ x, y, starts, tpl, size = 60, color = C.ink, end = INF, center = false }) => {
  const f = useCurrentFrame();
  const first = Math.min(...starts);
  if (f < first - 2 || f >= end) return null;
  const tex = tpl((i, t) => (f >= starts[i] ? t : T`\phantom{${t}}`));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, first, 12)) * 14}px)`, opacity: ease(f, first, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: w ? 36 : 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = C.line }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- geometry: base space (A 140,700 · B 770,700), off-scale D(360,435) C(990,435) -> true D(290,340) C(920,340) ----------
const mk4 = (ox: number, oy: number, k: number, m = 0) => {
  const T = (x: number, y: number): P2 => [ox + k * (x - 140), oy + k * (y - 700)];
  const A = T(140, 700), B = T(770, 700), D = T(mix(360, 290, m), mix(435, 340, m)), C = T(mix(990, 920, m), mix(435, 340, m));
  return { A, B, C, D, H: [D[0], A[1]] as P2 };
};
/** The variant: AB 17, AD 25, BD 26, s px per unit. m = 0: off-scale, D at (9, 12); m = 1: true shape, D at (7, 24). */
const mkV = (ox: number, oy: number, s: number, m = 0) => {
  const dx = s * mix(9, 7, m), dy = s * mix(12, 24, m);
  const A: P2 = [ox, oy], B: P2 = [ox + 17 * s, oy], D: P2 = [ox + dx, oy - dy], C: P2 = [ox + 17 * s + dx, oy - dy];
  return { A, B, C, D, H: [D[0], oy] as P2 };
};
type G = ReturnType<typeof mk4>;
const lAB = (g: G): P2 => [mid(g.A, g.B)[0], g.A[1] + 78];
const lAD = (g: G): P2 => { const m = mid(g.A, g.D); return [m[0] - 58, m[1]]; };
/** Label of the diagonal BD, 50 px off the line: sg = 1 up-right, -1 down-left. */
const lBD = (g: G, sg = 1): P2 => { const m = mid(g.B, g.D), u = unit(g.B, g.D); return [m[0] - sg * u[1] * 50, m[1] + sg * u[0] * 50]; };
const RX = 1010;

const Para: React.FC<{ g: G; letters?: number; fill?: string }> = ({ g, letters = 0, fill = '#fff' }) => (
  <>
    <Pg pts={[g.A, g.B, g.C, g.D]} fill={fill} stroke={C.ink} w={7} />
    <Pg pts={[g.B, g.D]} stroke={C.ink} w={5} />
    <Tx x={g.A[0] - 38} y={g.A[1] + 36} start={letters} color={VIO}>A</Tx>
    <Tx x={g.B[0] + 38} y={g.B[1] + 36} start={letters} color={VIO}>B</Tx>
    <Tx x={g.C[0] + 36} y={g.C[1] - 34} start={letters} color={VIO}>C</Tx>
    <Tx x={g.D[0] - 36} y={g.D[1] - 34} start={letters} color={VIO}>D</Tx>
  </>
);
/** 21 / 13 / 20 labels (start times per label). */
const Lens: React.FC<{ g: G; ab?: string; ad?: string; bd?: string; s?: [number, number, number]; sg?: number; abEnd?: number; size?: number }> = ({ g, ab = '21', ad = '13', bd = '20', s = [0, 0, 0], sg = 1, abEnd = INF, size = 52 }) => (
  <>
    <Tx x={lAB(g)[0]} y={lAB(g)[1]} start={s[0]} end={abEnd} size={size}>{ab}</Tx>
    <Tx x={lAD(g)[0]} y={lAD(g)[1]} start={s[1]} size={size}>{ad}</Tx>
    <Tx x={lBD(g, sg)[0]} y={lBD(g, sg)[1]} start={s[2]} size={size}>{bd}</Tx>
  </>
);
const Dh: React.FC<{ g: G; start: number; grow?: number; label?: string; labelStart?: number; labelEnd?: number; letter?: number }> = ({ g, start, grow = 26, label, labelStart = start, labelEnd = INF, letter = start + 20 }) => (
  <>
    <Ln a={g.D} b={g.H} color={GRN} w={7} dash="14 10" start={start} grow={grow} />
    <Rt v={g.H} a={g.D} b={g.B} k={30} w={5} start={start + 20} />
    <Tx x={g.H[0]} y={g.H[1] + 38} start={letter} color={VIO}>H</Tx>
    {label && <Tx x={g.H[0] + (label.length > 2 ? 22 : 40)} y={mid(g.D, g.H)[1]} start={labelStart} end={labelEnd} size={56} color={GRN} anchor={label.length > 2 ? 'start' : 'middle'}>{label}</Tx>}
  </>
);

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => {
  const MarkI: React.FC = () => {
    const f = useCurrentFrame();
    const p = on >= INF ? 0 : ease(f, on, 18);
    return (
      <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', whiteSpace: 'nowrap' }}>{children}</span>
    );
  };
  return <MarkI />;
};
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; ab?: string; ad?: string; bd?: string; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, ab = '21', ad = '13', bd = '20', m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const M = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      In parallelogram {M('ABCD')}, {mk(m1, <>{M('AB')} = {ab}</>)}, {mk(m2, <>{M('AD')} = {ad}</>)} and diagonal {mk(m3, <>{M('BD')} = {bd}</>)}. What is the area of {M('ABCD')}?
    </div>
  );
};
const CHOICES = ['126', '210', '252', '273', '420'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pl(f, pulses[i], 26);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
/** Above the top side, not inside: a "?" in one half would ask for one triangle (trap 126). */
const qMark = (g: G, start = 0) => <Tx x={mid(g.D, g.C)[0]} y={g.D[1] - 38} start={start} size={52} color={VIO}>area = ?</Tx>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = mk4(530, 620, 1, 0);
  const len = wf(scene, 0, 'lengths');
  return (
    <>
      <Fx>
        <Para g={g} fill={F_VIO} />
        <Lens g={g} s={[len, len, len]} sg={-1} />
        {qMark(g, wf(scene, 0, 'area'))}
      </Fx>
      <NotScale x={mid(g.A, g.B)[0]} y={775} start={0} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const g = mk4(90, 560, 0.7, 0);
  const pulses = [wf(scene, 3, 'one hundred twenty-six'), wf(scene, 3, 'two hundred ten'), wf(scene, 3, 'two hundred fifty-two'), wf(scene, 3, 'two hundred seventy-three'), wf(scene, 3, 'four hundred twenty')];
  const c21 = wf(scene, 1, 'twenty-one'), c13 = wf(scene, 1, 'thirteen'), c20 = wf(scene, 2, 'twenty');
  return (
    <>
      <Fx>
        <Para g={g} letters={0} fill={F_VIO} />
        <Lens g={g} sg={-1} />
        {qMark(g)}
        <Ln a={g.A} b={g.B} color={AMB} w={11} start={c21} pulse={c21} />
        <Ln a={g.A} b={g.D} color={AMB} w={11} start={c13} pulse={c13} />
        <Ln a={g.B} b={g.D} color={AMB} w={11} start={c20} pulse={c20} />
      </Fx>
      <NotScale x={mid(g.A, g.B)[0]} y={g.D[1] - 108} start={0} />
      <QCard x={760} y={130} w={1120} sz={48} m1={c21} m2={c13} m3={c20} />
      <ChoiceRow x={110} y={690} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = mk4(90, 560, 0.7, 0);
  const asBase = wf(scene, 0, 'as the base');
  return (
    <>
      <Fx>
        <Para g={g} letters={0} fill={F_VIO} />
        <Lens g={g} sg={-1} />
        {qMark(g)}
        <Ln a={g.A} b={g.B} color={AMB} w={12} start={asBase} pulse={asBase} />
      </Fx>
      <NotScale x={mid(g.A, g.B)[0]} y={g.D[1] - 108} start={0} />
      <QCard x={760} y={130} w={1120} sz={48} />
      <Rev x={760} y={410} starts={[wf(scene, 0, 'area'), wf(scene, 0, 'base'), wf(scene, 0, 'times'), wf(scene, 0, 'height')]} tpl={(s) => T`${s(0, '\\text{area} =')} ${s(1, '\\text{base}')} ${s(2, '\\times')} ${s(3, '\\text{height}')}`} />
      <Chip x={760} y={540} start={wf(scene, 0, 'twenty-one')} color={GRN} soft size={50}>base AB = 21</Chip>
      <Chip x={1200} y={540} start={wf(scene, 1, 'height')} color={VIO} soft size={50}>height = ?</Chip>
      <ChoiceRow x={110} y={690} size={54} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = mk4(220, 730, 0.65, 0);
  return (
    <>
      <QCard x={60} y={140} w={1290} sz={48} />
      <ChoiceRow x={60} y={345} size={48} />
      <Fx>
        <Para g={g} letters={0} fill={F_VIO} />
        <Lens g={g} sg={-1} />
        {qMark(g)}
      </Fx>
      <NotScale x={1100} y={640} start={0} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = mkV(240, 710, 20);
  return (
    <>
      <QCard x={60} y={140} w={1290} sz={48} ab="17" ad="25" bd="26" />
      <Fx>
        <Para g={g} letters={0} fill={F_VIO} />
        <Lens g={g} ab="17" ad="25" bd="26" />
      </Fx>
      <NotScale x={1100} y={640} start={0} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: drop a height ----------
const T0 = (f: number) => ease(f, 0, 36); // off-scale -> true
const SolDrop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk4(100, 650, 1, T0(f));
  const drop = wf(scene, 0, 'drop');
  const ax = wf(scene, 2, 'a h x', 2), hb = wf(scene, 2, 'twenty-one minus x');
  return (
    <>
      <Fx>
        <Para g={g} letters={0} />
        <Pg pts={[g.A, g.H, g.D]} fill={F_GRN} start={wf(scene, 1, 'a h d')} />
        <Pg pts={[g.B, g.H, g.D]} fill={F_VIO} start={wf(scene, 1, 'b h d')} />
        <Lens g={g} abEnd={ax} />
        <Dh g={g} start={drop} label="h" labelStart={wf(scene, 0, 'our height')} letter={wf(scene, 0, 'landing')} />
        <Tx x={mid(g.A, g.H)[0]} y={g.A[1] + 78} start={ax} size={56} color={GRN}>x</Tx>
        <Tx x={mid(g.H, g.B)[0]} y={g.A[1] + 78} start={hb} size={56} color={VIO}>21 − x</Tx>
      </Fx>
      <Chip x={RX} y={150} start={0} color={GRN} soft size={52}>now drawn to scale</Chip>
      <Rev x={RX} y={300} starts={[wf(scene, 2, 'a h x'), ax]} tpl={(s) => `${s(0, 'AH =')} ${s(1, 'x')}`} />
      <Rev x={RX} y={400} starts={[wf(scene, 2, 'h b'), hb, wf(scene, 2, 'minus')]} tpl={(s) => `${s(0, 'HB =')} ${s(1, '21')} ${s(2, '- x')}`} />
    </>
  );
};

// ---------- solution 1: solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const g = mk4(100, 650, 1, 1);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const c169 = w(2, 'one hundred sixty-nine'), c400 = w(2, 'four hundred');
  const cancel = w(5, 'cancel');
  const SZ = 56;
  return (
    <>
      <Fx>
        <Para g={g} letters={0} />
        <Pg pts={[g.A, g.H, g.D]} fill={F_GRN} start={0} end={at(scene, 1)} />
        <Pg pts={[g.B, g.H, g.D]} fill={F_VIO} start={at(scene, 1)} end={at(scene, 2)} />
        <Lens g={g} abEnd={0} />
        <Dh g={g} start={0} label="h" letter={0} />
        <Tx x={mid(g.A, g.H)[0]} y={g.A[1] + 78} size={56} color={GRN}>x</Tx>
        <Tx x={mid(g.H, g.B)[0]} y={g.A[1] + 78} size={56} color={VIO}>21 − x</Tx>
      </Fx>
      <Rev x={RX} y={130} size={SZ} end={c169} starts={[w(0, 'height'), w(0, 'thirteen'), w(0, 'minus')]} tpl={(s) => `${s(0, 'h^2 =')} ${s(1, '13^2')} ${s(2, '- x^2')}`} />
      <Rev x={RX} y={130} size={SZ} starts={[c169]} tpl={(s) => s(0, 'h^2 = 169 - x^2')} />
      <Rev x={RX} y={205} size={SZ} end={c400} starts={[w(1, 'twenty'), w(1, 'twenty'), w(1, 'minus')]} tpl={(s) => `${s(0, 'h^2 =')} ${s(1, '20^2')} ${s(2, '- (21 - x)^2')}`} />
      <Rev x={RX} y={205} size={SZ} starts={[c400]} tpl={(s) => s(0, 'h^2 = 400 - (21 - x)^2')} />
      <Rev x={RX} y={300} size={SZ} starts={[w(3, 'twenty-one'), w(3, 'four hundred forty-one'), w(3, 'forty-two'), w(3, 'plus')]} tpl={(s) => `${s(0, '(21 - x)^2 =')} ${s(1, '441')} ${s(2, '- 42x')} ${s(3, '+ x^2')}`} />
      <Rev x={RX} y={375} size={SZ} starts={[w(4, 'four hundred'), w(4, 'all of that')]} tpl={(s) => `${s(0, '400 -')} ${s(1, '(441 - 42x + x^2)')}`} />
      <Rev x={RX} y={450} size={SZ} starts={[w(4, 'minus forty-one'), w(4, 'plus'), w(4, 'minus', 0, 2)]} tpl={(s) => `${s(0, '= -41')} ${s(1, '+ 42x')} ${s(2, '- x^2')}`} />
      <Rev x={RX} y={545} size={SZ} end={cancel} starts={[w(5, 'set')]} tpl={(s) => s(0, '169 - x^2 = -41 + 42x - x^2')} />
      <Rev x={RX} y={545} size={SZ} starts={[cancel]} tpl={(s) => s(0, T`169\;\cancel{-\,x^2} = -41 + 42x\;\cancel{-\,x^2}`)} />
      <Rev x={RX} y={625} size={SZ} starts={[w(5, 'one hundred sixty-nine'), w(5, 'equals'), w(5, 'forty-two'), w(5, 'minus')]} tpl={(s) => `${s(0, '169')} ${s(1, '=')} ${s(2, '42x')} ${s(3, '- 41')}`} />
      <Rev x={RX} y={715} size={SZ} starts={[w(6, 'forty-two'), w(6, 'two hundred ten'), w(6, 'and'), w(6, 'five')]} tpl={(s) => `${s(0, '42x =')} ${s(1, '210')} ${s(2, T`\quad x =`)} ${s(3, gc('5'))}`} />
    </>
  );
};

// ---------- solution 1: area ----------
const SolArea: SceneComponent = ({ scene }) => {
  const g = mk4(100, 650, 1, 1);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const L3 = at(scene, 2);
  const ans = w(2, 'two hundred fifty-two');
  const tw = w(0, 'twelve');
  return (
    <>
      <Fx>
        <Para g={g} letters={0} />
        <Pg pts={[g.A, g.B, g.C, g.D]} fill={F_GRN} start={ans} />
        <Lens g={g} />
        <Dh g={g} start={0} label="h" labelEnd={tw} letter={0} />
        <Tx x={g.H[0] + 44} y={mid(g.D, g.H)[1]} start={tw} size={56} color={OK}>12</Tx>
      </Fx>
      <Rev x={RX} y={130} starts={[w(0, 'height')]} tpl={(s) => s(0, 'h^2 = 13^2 - 5^2')} />
      <Rev x={RX} y={215} starts={[w(0, 'one hundred sixty-nine'), w(0, 'minus'), w(0, 'one hundred forty-four')]} tpl={(s) => `${s(0, T`\phantom{h^2} = 169`)} ${s(1, '- 25')} ${s(2, '= 144')}`} />
      <Rev x={RX} y={300} starts={[w(0, 'so'), tw]} tpl={(s) => `${s(0, 'h =')} ${s(1, gc('12'))}`} />
      <Rev x={RX} y={395} end={ans} starts={[w(1, 'twenty-one'), w(1, 'times'), w(1, 'twelve'), w(1, 'that\'s')]} tpl={(s) => `${s(0, '21')} ${s(1, T`\times`)} ${s(2, '12')} ${s(3, T`= \;?`)}`} />
      <Rev x={RX} y={395} starts={[ans]} tpl={(s) => s(0, T`21 \times 12 = ${gc('252')}`)} />
      <Confetti x={1700} y={590} start={ans} seed={5} />
      <Badge x={1700} y={590} value="252" start={ans} />
      <ChoiceRow x={110} y={770} size={48} start={L3} greenAt={ans + 8} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: two famous triangles ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mk4(100, 650, 1, 1);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const Y = 640, S = 26, GAP = 190;
  const hh = 12 * S;
  const slide = ease(f, w(2, 'stand'), 40);
  const A1: P2 = [1010, Y], H1: P2 = [1010 + 5 * S, Y], D1: P2 = [H1[0], Y - hh];
  const H2: P2 = [H1[0] + GAP, Y], B2: P2 = [H2[0] + 16 * S, Y], D2: P2 = [H2[0], Y - hh];
  const L5 = at(scene, 5);
  const t1 = w(1, 'five'), t2 = w(1, 'the other');
  const twl = w(2, 'twelve');
  const abd = w(4, 'a b d');
  return (
    <>
      <Fx>
        <Para g={g} letters={0} />
        <Lens g={g} />
        <Ln a={g.A} b={g.D} color={AMB} w={12} start={w(0, 'thirteen')} pulse={w(0, 'thirteen')} />
        <Ln a={g.B} b={g.D} color={AMB} w={12} start={w(0, 'twenty')} pulse={w(0, 'twenty')} />
        <Ln a={g.A} b={g.B} color={AMB} w={12} start={w(3, 'side')} pulse={w(3, 'side')} />
        <Pg pts={[g.A, g.B, g.D]} fill={F_VIO} start={abd} />
        {/* triangle 5-12-13 */}
        <Pg pts={[A1, H1, D1]} fill={F_GRN} stroke={GRN} w={6} start={t1} />
        <Tx x={mid(A1, H1)[0]} y={Y + 52} start={t1} size={56} color={GRN}>5</Tx>
        {/* triangle 12-16-20 slides left to share the 12 */}
        <g transform={`translate(${-GAP * slide} 0)`}>
          <Pg pts={[H2, B2, D2]} fill={F_VIO} stroke={VIO} w={6} start={t2} />
          <Tx x={mid(H2, B2)[0]} y={Y + 52} start={w(1, 'sixteen')} size={56} color={VIO}>16</Tx>
          <Tx x={mid(H2, B2)[0] + 34} y={mid(D2, B2)[1] - 45} start={w(1, 'twenty')} size={56} color={VIO}>20</Tx>
          <Tx x={H2[0] - 42} y={mid(H2, D2)[1]} start={w(1, 'twelve', 0, 1)} end={w(2, 'stand') + 30} size={56} color={VIO}>12</Tx>
        </g>
        <Tx x={H1[0] + 42} y={mid(H1, D1)[1]} start={w(1, 'twelve')} size={56} color={GRN}>12</Tx>
        <Tx x={mid(A1, D1)[0] - 62} y={mid(A1, D1)[1]} start={w(1, 'thirteen')} size={56} color={GRN}>13</Tx>
        <Ln a={D1} b={H1} color={AMB} w={12} start={twl} pulse={twl} />
        <Ln a={D2} b={H2} color={AMB} w={12} start={twl} pulse={twl} />
        <Tx x={A1[0] - 38} y={Y + 36} start={abd} color={VIO}>A</Tx>
        <Tx x={B2[0] - GAP + 38} y={Y + 36} start={abd} color={VIO}>B</Tx>
        <Tx x={D1[0]} y={D1[1] - 38} start={abd} color={VIO}>D</Tx>
      </Fx>
      <Chip x={RX} y={130} start={t1} end={L5} color={GRN} soft size={48}>5-12-13</Chip>
      <Chip x={1330} y={130} start={w(1, 'times')} end={L5} color={VIO} soft size={48}>3-4-5 × 4</Chip>
      <Rev x={RX} y={745} starts={[w(3, 'five'), w(3, 'plus'), w(3, 'sixteen'), w(3, 'twenty-one')]} tpl={(s) => `${s(0, '5')} ${s(1, '+')} ${s(2, '16')} ${s(3, '= 21')}`} />
      <Rev x={1430} y={250} size={56} starts={[w(4, 'twenty-one'), w(4, 'times'), w(4, 'again')]} tpl={(s) => `${s(0, '21 \\times 12')} ${s(1, '=')} ${s(2, gc('252'))}`} />
      <Chip x={RX} y={130} start={w(5, 'right triangles')} color={GRN} soft size={48}>spot right triangles you know</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end?: number; tag: string; tagAt: number; why: string; whyAt: number; children?: React.ReactNode }> = ({ start, end = INF, tag, tagAt, why, whyAt, children }) => (
  <>
    <Box x={RX} y={130} w={860} h={580} start={start} end={end} color={RED} />
    <Chip x={RX + 40} y={165} start={tagAt} end={end} color={RED} size={56}>{tag}</Chip>
    {children}
    <Chip x={RX + 40} y={520} start={whyAt} end={end} color={RED} soft size={50} w={780}>{why}</Chip>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const g = mk4(100, 650, 1, 1);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  return (
    <>
      <Fx>
        <Para g={g} letters={0} />
        <Lens g={g} />
        <Ln a={g.A} b={g.D} color={RED} w={13} start={w(0, 'leans')} end={L2} />
        <Ln a={g.B} b={g.D} color={RED} w={13} start={w(1, 'diagonal')} end={L4} />
        <Pg pts={[g.A, g.B, g.D]} fill={F_VIO} start={w(3, 'triangle')} />
        <Pg pts={[g.B, g.C, g.D]} stroke={RED} w={10} start={w(3, 'two of those')} />
      </Fx>
      <TrapCard start={0} end={L2} tag="D  273" tagAt={w(0, 'two hundred seventy-three')} why="✗ side AD leans" whyAt={w(0, 'leans')}>
        <Rev x={RX + 40} y={290} end={L2} starts={[w(0, 'two hundred seventy-three'), w(0, 'is'), w(0, 'twenty-one'), w(0, 'times'), w(0, 'thirteen')]} tpl={(s) => `${s(0, '273')} ${s(1, '=')} ${s(2, '21')} ${s(3, T`\times`)} ${s(4, '13')}`} />
      </TrapCard>
      <TrapCard start={L2} end={L3} tag="E  420" tagAt={w(1, 'four hundred twenty')} why="✗ the diagonal leans too" whyAt={w(1, 'diagonal')}>
        <Rev x={RX + 40} y={290} end={L3} starts={[w(1, 'four hundred twenty'), w(1, 'is'), w(1, 'twenty-one'), w(1, 'times'), w(1, 'twenty', 0, 1)]} tpl={(s) => `${s(0, '420')} ${s(1, '=')} ${s(2, '21')} ${s(3, T`\times`)} ${s(4, '20')}`} />
      </TrapCard>
      <TrapCard start={L3} end={L4} tag="B  210" tagAt={w(2, 'two hundred ten')} why="✗ still the leaning diagonal" whyAt={w(2, 'still')}>
        <Rev x={RX + 40} y={270} end={L4} starts={[w(2, 'two hundred ten'), w(2, 'half')]} tpl={(s) => `${s(0, '210 =')} ${s(1, T`\dfrac{21 \times 20}{2}`)}`} />
      </TrapCard>
      <TrapCard start={L4} tag="A  126" tagAt={w(3, 'one hundred twenty-six')} why="✗ only half the shape" whyAt={w(3, 'only')}>
        <Rev x={RX + 40} y={270} starts={[w(3, 'one hundred twenty-six'), w(3, 'triangle')]} tpl={(s) => `${s(0, '126 =')} ${s(1, T`\text{triangle } ABD`)}`} />
        <Rev x={RX + 40} y={380} starts={[w(3, 'two of those'), w(3, 'two of those')]} tpl={(s) => `${s(0, T`2 \times 126 =`)} ${s(1, '252')}`} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = mkV(80, 680, 20);
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Fx>
        <Para g={g} letters={0} fill={F_VIO} />
        <Lens g={g} ab="17" ad="25" bd="26" s={[w(0, 'seventeen'), w(0, 'twenty-five'), w(1, 'twenty-six')]} />
      </Fx>
      <NotScale x={300} y={345} start={0} />
      <QCard x={800} y={130} w={1080} sz={48} ab="17" ad="25" bd="26" m1={w(0, 'seventeen')} m2={w(0, 'twenty-five')} m3={w(1, 'twenty-six')} />
      <Chip x={1340} y={640} center start={w(1, 'area')} color={VIO} size={60}>Area = ?</Chip>
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = mkV(80, 680, 20, T0(useCurrentFrame()));
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const ans = w(7, 'four hundred eight');
  const RV = 680, SZ = 56;
  const ax = w(0, 'a h x', 2), L7 = at(scene, 6);
  const tf = w(5, 'twenty-four');
  return (
    <>
      <Fx>
        <Para g={g} letters={0} fill={F_VIO} />
        <Pg pts={[g.A, g.B, g.C, g.D]} fill={F_GRN} start={ans} />
        <Lens g={g} ab="17" ad="25" bd="26" abEnd={0} />
        <Tx x={lAB(g)[0]} y={g.A[1] + 92} end={ax}>17</Tx>
        <Tx x={lAB(g)[0]} y={g.A[1] + 92} start={L7}>17</Tx>
        <Dh g={g} start={w(0, 'drop')} label="h" labelStart={w(0, 'drop') + 20} labelEnd={tf} letter={w(0, 'drop') + 20} />
        <Tx x={g.H[0] + 48} y={mid(g.D, g.H)[1]} start={tf} size={56} color={OK}>24</Tx>
        <Tx x={mid(g.A, g.H)[0]} y={g.A[1] + 92} start={ax} end={L7} size={56} color={GRN}>x</Tx>
        <Tx x={mid(g.H, g.B)[0]} y={g.A[1] + 92} start={ax} end={L7} size={56} color={VIO}>17 − x</Tx>
      </Fx>
      <Chip x={RV} y={150} start={0} end={at(scene, 1)} color={GRN} soft size={52}>now drawn to scale</Chip>
      <Rev x={RV} y={130} size={SZ} starts={[w(1, 'twenty-five'), w(1, 'six hundred twenty-five'), w(1, 'twenty-six'), w(1, 'six hundred seventy-six')]} tpl={(s) => `${s(0, '25^2')} ${s(1, '= 625')} ${s(2, T`\quad 26^2`)} ${s(3, '= 676')}`} />
      <Rev x={RV} y={205} size={SZ} starts={[w(2, 'six hundred twenty-five'), w(2, 'minus'), w(2, 'equals'), w(2, 'six hundred seventy-six'), w(2, 'minus', 0, 1)]} tpl={(s) => `${s(0, '625')} ${s(1, '- x^2')} ${s(2, '=')} ${s(3, '676')} ${s(4, '- (17 - x)^2')}`} />
      <Rev x={RV} y={280} size={SZ} starts={[w(3, 'square'), w(3, 'two hundred eighty-nine'), w(3, 'minus'), w(3, 'plus')]} tpl={(s) => `${s(0, '(17 - x)^2 =')} ${s(1, '289')} ${s(2, '- 34x')} ${s(3, '+ x^2')}`} />
      <Rev x={RV} y={355} size={SZ} starts={[w(4, 'that leaves')]} tpl={(s) => s(0, '676 - 289 = 387')} />
      <Rev x={RV} y={430} size={SZ} starts={[w(4, 'six hundred twenty-five'), w(4, 'equals'), w(4, 'three hundred eighty-seven'), w(4, 'plus')]} tpl={(s) => `${s(0, '625')} ${s(1, '=')} ${s(2, '387')} ${s(3, '+ 34x')}`} />
      <Rev x={RV} y={505} size={SZ} starts={[w(4, 'two hundred thirty-eight'), w(4, 'and'), w(4, 'seven')]} tpl={(s) => `${s(0, '34x = 238')} ${s(1, T`\quad x =`)} ${s(2, gc('7'))}`} />
      <Rev x={RV} y={580} size={SZ} starts={[w(5, 'height'), w(5, 'six hundred twenty-five'), w(5, 'forty-nine'), w(5, 'five hundred seventy-six')]} tpl={(s) => `${s(0, 'h^2 = 25^2 - 7^2 =')} ${s(1, '625')} ${s(2, '- 49')} ${s(3, '= 576')}`} />
      <Rev x={RV} y={655} size={SZ} starts={[w(5, 'so'), tf]} tpl={(s) => `${s(0, 'h =')} ${s(1, gc('24'))}`} />
      <Rev x={RV} y={730} size={SZ} end={ans} starts={[w(6, 'seventeen'), w(6, 'times'), w(6, 'twenty-four'), w(6, 'that\'s')]} tpl={(s) => `${s(0, '17')} ${s(1, T`\times`)} ${s(2, '24')} ${s(3, T`= \;?`)}`} />
      <Rev x={RV} y={730} size={SZ} starts={[ans]} tpl={(s) => s(0, T`17 \times 24 = ${gc('408')}`)} />
      <Confetti x={1700} y={420} start={ans} seed={7} />
      <Badge x={1700} y={420} value="408" start={ans} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = mk4(100, 650, 1, 1);
  const L2 = at(scene, 1);
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Fx>
        <Para g={g} letters={0} />
        <Ln a={g.A} b={g.D} color={RED} w={13} start={w(0, 'leaning')} end={L2} />
        <Ln a={g.B} b={g.D} color={RED} w={13} start={w(0, 'leaning')} end={L2} />
        <Pg pts={[g.A, g.H, g.D]} fill={F_GRN} start={w(1, 'two')} />
        <Pg pts={[g.B, g.H, g.D]} fill={F_VIO} start={w(1, 'two')} />
        <Dh g={g} start={w(1, 'drop')} label="height" letter={w(1, 'drop') + 20} />
        <Lens g={g} />
      </Fx>
      <Chip x={RX} y={180} start={w(0, 'leaning')} end={L2} color={RED} soft size={52} w={860}>✗ height: not a leaning side</Chip>
      <Chip x={RX} y={180} start={w(1, 'drop')} color={GRN} soft size={52} w={860}>drop a height yourself</Chip>
      <Chip x={RX} y={340} start={w(1, 'two')} color={VIO} soft size={52} w={860}>use the two right triangles</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Found a leaning shape? Drop a height! See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-drop': SolDrop,
  'sol1-solve': SolSolve,
  'sol1-area': SolArea,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale parallelogram with 21, 13, 20 and a "?" inside. No height line, no answer, no choices.
export const Thumb: React.FC = () => {
  const g = mk4(64, 420, 0.68, 0);
  const t = (p: P2, s: string, color = C.ink, size = 70) => (
    <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{s}</text>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['It Leans.', 'Now', <span key="u" style={{ color: RED }}>What?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <polygon points={[g.A, g.B, g.C, g.D].map((p) => p.join(',')).join(' ')} fill={F_VIO} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <line x1={g.B[0]} y1={g.B[1]} x2={g.D[0]} y2={g.D[1]} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        {t(lAB(g), '21')}
        {t([lAD(g)[0] - 20, lAD(g)[1]], '13')}
        {t([lBD(g, -1)[0] - 14, lBD(g, -1)[1] + 6], '20')}
        {t([mid(g.D, g.C)[0], g.D[1] - 80], 'area = ?', RED, 84)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
