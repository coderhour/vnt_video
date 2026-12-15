import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-trapezoid-diagonal-corner';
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
const F_AMB = 'rgba(245, 159, 10, 0.24)';
const F_RED = 'rgba(239, 67, 67, 0.22)';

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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const pl = (f: number, t: number, d = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

// ---------- geometry (units -> px: x = X0 + s*u, y = Y0 - s*v) ----------
type P2 = [number, number];
const mix = (a: number, b: number, m: number) => a + (b - a) * m;
/** Trapezoid: m = 0 is the off-scale drawing (top 13, corner offset 6), m = 1 the true shape (top 7, offset 9). */
const mkFig = (X0: number, Y0: number, s: number, m = 0) => {
  const P = (u: number, v: number): P2 => [X0 + s * u, Y0 - s * v];
  const cu = mix(19, 16, m);
  const du = mix(6, 9, m);
  return { s, P, A: P(0, 0), B: P(25, 0), C: P(cu, 12), D: P(du, 12), E: P(cu, 0), F: P(du, 0) };
};
type G = ReturnType<typeof mkFig>;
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

/** Outline + vertex letters. */
const Trap: React.FC<{ g: G; letters?: number; lettersEnd?: number; w?: number; fill?: string }> = ({ g, letters = 0, lettersEnd = INF, w = 7, fill = '#fff' }) => (
  <>
    <Pg pts={[g.A, g.B, g.C, g.D]} fill={fill} stroke={C.ink} w={w} />
    <Tx x={g.A[0] - 38} y={g.A[1] + 36} start={letters} end={lettersEnd} color={VIO}>A</Tx>
    <Tx x={g.B[0] + 38} y={g.B[1] + 36} start={letters} end={lettersEnd} color={VIO}>B</Tx>
    <Tx x={g.C[0] + 36} y={g.C[1] - 34} start={letters} end={lettersEnd} color={VIO}>C</Tx>
    <Tx x={g.D[0] - 36} y={g.D[1] - 34} start={letters} end={lettersEnd} color={VIO}>D</Tx>
  </>
);
const botPos = (g: G): P2 => [mid(g.A, g.B)[0], g.A[1] + 78];
const legL = (g: G): P2 => { const m = mid(g.A, g.D); return [m[0] - 56, m[1]]; };
const legR = (g: G): P2 => { const m = mid(g.B, g.C); return [m[0] + 56, m[1]]; };
const topPos = (g: G): P2 => { const m = mid(g.D, g.C); return [m[0], m[1] - 52]; };
const acPos = (g: G): P2 => { const m = mid(g.A, g.C); return [m[0] + 34, m[1] + 46]; };
/** The three side labels (long base, both legs). */
const Sides: React.FC<{ g: G; bot: string; leg: string; bs?: number; ls?: number; end?: number; size?: number; botColor?: string; legColor?: string }> = ({ g, bot, leg, bs = 0, ls = 0, end = INF, size = 52, botColor = C.ink, legColor = C.ink }) => (
  <>
    <Tx x={botPos(g)[0]} y={botPos(g)[1]} start={bs} end={end} size={size} color={botColor}>{bot}</Tx>
    <Tx x={legL(g)[0]} y={legL(g)[1]} start={ls} end={end} size={size} color={legColor}>{leg}</Tx>
    <Tx x={legR(g)[0]} y={legR(g)[1]} start={ls} end={end} size={size} color={legColor}>{leg}</Tx>
  </>
);
const NotScale: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => (
  <Fx><Tx x={x} y={y} start={start} end={end} size={48} color={MET} weight={800}>Not drawn to scale</Tx></Fx>
);
/** Parallel chevrons on AB and DC. */
const Chev: React.FC<{ at: P2; start: number; end?: number }> = ({ at: p, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.003) return null;
  return <polyline points={`${p[0] - 14},${p[1] - 20} ${p[0] + 10},${p[1]} ${p[0] - 14},${p[1] + 20}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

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
const Words: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 56, color = C.ink, weight = 900, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: win(f, start, end) }}>{children}</div>;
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

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => {
  const MarkI: React.FC = () => {
    const f = useCurrentFrame();
    const p = on >= INF ? 0 : ease(f, on, 18);
    return (
      <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
    );
  };
  return <MarkI />;
};
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; ab?: string; leg?: string; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz, ab = '25', leg = '15', m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const M = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      Isosceles trapezoid {M('ABCD')} has {mk(m1, <>{M('AB')} parallel to {M('DC')}</>)}, {mk(m2, <>{M('AB')} = {ab}</>)} and {mk(m3, <>{M('AD')} = {M('BC')} = {leg}</>)}. {mk(m4, <>Diagonal {M('AC')} is perpendicular to {M('BC')}</>)}. What is the area of the trapezoid?
    </div>
  );
};
const CHOICES = ['96', '150', '192', '240', '300'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = mkFig(460, 700, 40, 0);
  return (
    <>
      <Fx>
        <Trap g={g} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Rt v={g.C} a={g.A} b={g.B} k={44} w={6} flash={wf(scene, 0, 'right angle')} />
        <Sides g={g} bot="25" leg="15" />
      </Fx>
      <Chip x={960} y={96} center start={wf(scene, 0, 'area')} color={VIO} size={60}>Area = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = mkFig(mix(460, 90, k), mix(700, 560, k), mix(40, 26, k), 0);
  const pulses = [wf(scene, 3, 'ninety-six'), wf(scene, 3, 'one hundred fifty'), wf(scene, 3, 'one hundred ninety-two'), wf(scene, 3, 'two hundred forty'), wf(scene, 3, 'three hundred', 0, 0, 0)];
  const par = wf(scene, 1, 'parallel');
  const legs = wf(scene, 2, 'fifteen');
  const perp = wf(scene, 2, 'perpendicular');
  return (
    <>
      <Fx>
        <Trap g={g} letters={at(scene, 1)} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Rt v={g.C} a={g.A} b={g.B} k={mix(44, 30, k)} w={6} flash={perp} />
        <Sides g={g} bot="25" leg="15" size={48} />
        <Chev at={mid(g.A, g.B)} start={par} />
        <Chev at={mid(g.D, g.C)} start={par} />
        <Ln a={g.A} b={g.D} color={AMB} w={11} start={legs} pulse={legs} />
        <Ln a={g.B} b={g.C} color={AMB} w={11} start={legs} pulse={legs} />
      </Fx>
      <QCard x={800} y={130} w={1080} sz={48} m1={par} m2={wf(scene, 1, 'twenty-five')} m3={legs} m4={perp} />
      <ChoiceRow x={110} y={690} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = mkFig(90, 560, 26, 0);
  const need = wf(scene, 1, 'height');
  const cut = wf(scene, 1, 'careful');
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Rt v={g.C} a={g.A} b={g.B} k={30} w={6} start={0} flash={wf(scene, 0, 'right angle')} />
        <Sides g={g} bot="25" leg="15" size={48} />
        <Tx x={topPos(g)[0]} y={topPos(g)[1] + 2} start={wf(scene, 1, 'short top')} size={64} color={VIO}>?</Tx>
      </Fx>
      <NotScale x={mid(g.A, g.B)[0]} y={720} start={cut} />
      <Words x={850} y={140} start={0} size={56} color={GRN}>What we know</Words>
      <Chip x={850} y={225} start={wf(scene, 0, 'long base')} color={GRN} soft size={50}>long base 25</Chip>
      <Chip x={850} y={320} start={wf(scene, 0, 'slanted sides')} color={GRN} soft size={50}>slanted sides 15</Chip>
      <Chip x={850} y={415} start={wf(scene, 0, 'right angle')} color={GRN} soft size={50}>right angle at C</Chip>
      <Words x={850} y={540} start={need - 6} size={56} color={VIO}>What we need</Words>
      <Chip x={850} y={625} start={need} color={VIO} soft size={50}>height ?</Chip>
      <Chip x={850} y={720} start={wf(scene, 1, 'short top')} color={VIO} soft size={50}>top DC ?</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = mkFig(360, 742, 16, 0);
  return (
    <>
      <QCard x={60} y={125} w={1290} sz={48} />
      <ChoiceRow x={60} y={455} size={48} />
      <Fx>
        <Trap g={g} letters={INF} />
        <Ln a={g.A} b={g.C} color={VIO} w={5} />
        <Rt v={g.C} a={g.A} b={g.B} k={24} w={5} />
        <Sides g={g} bot="25" leg="15" size={48} />
      </Fx>
      <NotScale x={1100} y={790} start={0} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = mkFig(360, 740, 24, 0);
  return (
    <>
      <QCard x={60} y={125} w={1290} sz={48} ab="50" leg="30" />
      <Fx>
        <Trap g={g} letters={INF} />
        <Ln a={g.A} b={g.C} color={VIO} w={5} />
        <Rt v={g.C} a={g.A} b={g.B} k={28} w={5} />
        <Sides g={g} bot="50" leg="30" size={48} />
      </Fx>
      <NotScale x={1190} y={690} start={0} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- shared true-shape pieces ----------
const G1 = () => mkFig(80, 620, 34, 1);
const RX = 1010; // right column x

// ---------- solution 1: diagonal ----------
const SolDiag: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, wf(scene, 0, 'true'), 40);
  const g = mkFig(80, 620, 34, m);
  const tri = wf(scene, 0, 'right triangle');
  const w2 = (p: string, sk = 0) => wf(scene, 1, p, sk);
  const w3 = (p: string, sk = 0) => wf(scene, 2, p, sk);
  const w4 = (p: string, sk = 0) => wf(scene, 3, p, sk);
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Pg pts={[g.A, g.B, g.C]} fill={F_VIO} start={tri} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Rt v={g.C} a={g.A} b={g.B} k={36} w={6} start={0} flash={tri} />
        <Sides g={g} bot="25" leg="15" />
        <Ln a={g.B} b={g.C} color={AMB} w={11} start={w2('legs')} pulse={w2('legs')} />
        <Tx x={botPos(g)[0]} y={botPos(g)[1]} start={w2('longest')} size={60} color={VIO}>25</Tx>
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} start={w2('unknown')} end={w4('twenty')} size={60} color={VIO}>?</Tx>
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} start={w4('twenty')} size={60} color={OK}>20</Tx>
      </Fx>
      <Rev x={RX} y={190} starts={[w3('fifteen'), w3('plus'), w3('equals')]} tpl={(s) => `${s(0, '15^2')} ${s(1, '+ AC^2')} ${s(2, '= 25^2')}`} />
      <Rev x={RX} y={300} starts={[w3('two hundred twenty-five'), w3('plus'), w3('six hundred twenty-five')]} tpl={(s) => `${s(0, '225')} ${s(1, '+ AC^2')} ${s(2, '= 625')}`} />
      <Rev x={RX} y={440} starts={[w4('a c squared'), w4('four hundred')]} tpl={(s) => `${s(0, 'AC^2 =')} ${s(1, '400')}`} />
      <Rev x={RX} y={550} starts={[w4('diagonal'), w4('twenty')]} tpl={(s) => `${s(0, 'AC =')} ${s(1, gc('20'))}`} />
    </>
  );
};

// ---------- solution 1: height ----------
const SolHeight: SceneComponent = ({ scene }) => {
  const g = G1();
  const w1 = (p: string, sk = 0, nth = 0) => wf(scene, 0, p, sk, 0, nth);
  const L5 = at(scene, 4);
  const w3 = (p: string, sk = 0) => wf(scene, 2, p, sk);
  const w4 = (p: string, sk = 0) => wf(scene, 3, p, sk);
  const w5 = (p: string, sk = 0, nth = 0) => wf(scene, 4, p, sk, 0, nth);
  const drop = w1('drop');
  const legs = w3('legs');
  const bas = wf(scene, 3, 'as the base');
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Pg pts={[g.A, g.B, g.C]} fill={F_VIO} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Rt v={g.C} a={g.A} b={g.B} k={36} w={6} />
        <Sides g={g} bot="25" leg="15" />
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} size={60} color={OK}>20</Tx>
        <Ln a={g.C} b={g.E} color={GRN} w={7} dash="14 10" start={drop} grow={26} />
        <Rt v={g.E} a={g.C} b={g.B} k={30} w={5} start={drop + 22} />
        <Tx x={g.E[0]} y={g.E[1] + 38} start={w1('e')} color={VIO}>E</Tx>
        <Tx x={g.C[0] - 36} y={mid(g.C, g.E)[1]} start={drop + 14} end={w5('twelve')} size={60} color={GRN}>h</Tx>
        <Tx x={g.C[0] - 40} y={mid(g.C, g.E)[1]} start={w5('twelve')} size={60} color={OK}>12</Tx>
        <Ln a={g.B} b={g.C} color={AMB} w={11} start={legs} pulse={legs} />
        <Ln a={g.A} b={g.C} color={AMB} w={11} start={legs} pulse={legs} />
        <Ln a={g.A} b={g.B} color={AMB} w={11} start={bas} pulse={bas} />
        <Ln a={g.C} b={g.E} color={AMB} w={11} start={bas + 6} pulse={bas + 6} />
      </Fx>
      <Chip x={RX} y={170} start={wf(scene, 1, 'find')} color={VIO} soft size={50}>Area of triangle ABC, two ways</Chip>
      <Rev x={RX} y={270} starts={[w3('fifteen'), w3('twenty'), w3('over'), w3('one hundred fifty')]} tpl={(s) => T`\dfrac{${s(0, '15 \\times')} ${s(1, '20')}}{${s(2, '2')}} ${s(3, '= 150')}`} />
      <Rev x={RX} y={470} starts={[w4('twenty-five'), w4('height'), w4('two', 0), w4('one hundred fifty')]} tpl={(s) => T`\dfrac{${s(0, '25 \\times')} ${s(1, 'h')}}{${s(2, '2')}} ${s(3, '= 150')}`} />
      <Rev x={RX} y={655} starts={[w5('twenty-five'), w5('three hundred')]} tpl={(s) => `${s(0, T`25 \times h =`)} ${s(1, '300')}`} />
      <Rev x={RX} y={755} starts={[w5('height', 0, 1), w5('twelve')]} tpl={(s) => `${s(0, 'h =')} ${s(1, gc('12'))}`} end={L5 + 9999} />
    </>
  );
};

// ---------- solution 1: top ----------
const SolTop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1();
  const w1 = (p: string, sk = 0) => wf(scene, 0, p, sk);
  const w2 = (p: string, sk = 0) => wf(scene, 1, p, sk);
  const w3 = (p: string, sk = 0, nth = 0) => wf(scene, 2, p, sk, 0, nth);
  const w4 = (p: string, sk = 0, nth = 0) => wf(scene, 3, p, sk, 0, nth);
  const flip = w3('another');
  const sx = 1 - 2 * ease(f, flip, 36);
  const ax = mid(g.A, g.B)[0];
  const tri = wf(scene, 0, 'small triangle');
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Ln a={g.A} b={g.C} color={MET} w={4} dash="10 10" />
        <Pg pts={[g.C, g.E, g.B]} fill={F_GRN} stroke={GRN} w={5} start={tri} />
        <Ln a={g.C} b={g.E} color={GRN} w={7} dash="14 10" />
        <Rt v={g.E} a={g.C} b={g.B} k={30} w={5} />
        <Tx x={g.E[0]} y={g.E[1] + 38} color={VIO}>E</Tx>
        <Tx x={g.C[0] - 40} y={mid(g.C, g.E)[1]} size={60} color={OK}>12</Tx>
        <Tx x={botPos(g)[0]} y={botPos(g)[1]} size={52}>25</Tx>
        <Tx x={legR(g)[0]} y={legR(g)[1]} size={52}>15</Tx>
        <Ln a={g.B} b={g.C} color={GRN} w={12} start={w1('hypotenuse')} pulse={w1('hypotenuse')} />
        <Tx x={mid(g.E, g.B)[0]} y={g.E[1] + 90} start={w2('nine')} size={56} color={OK}>9</Tx>
        <g transform={`translate(${ax} 0) scale(${sx} 1) translate(${-ax} 0)`}>
          <Pg pts={[g.C, g.E, g.B]} fill={F_GRN} stroke={GRN} w={5} start={flip} />
        </g>
        <Tx x={mid(g.A, g.F)[0]} y={g.A[1] + 90} start={w3('nine')} size={56} color={OK}>9</Tx>
        <Tx x={topPos(g)[0]} y={topPos(g)[1]} start={w4('seven')} size={60} color={OK}>7</Tx>
      </Fx>
      <Rev x={RX} y={170} starts={[w2('pythagoras'), w2('fifteen'), w2('minus')]} tpl={(s) => `${s(0, 'EB^2 =')} ${s(1, '15^2')} ${s(2, '- 12^2')}`} />
      <Rev x={RX} y={270} starts={[w2('is eighty-one'), w2('eighty-one')]} tpl={(s) => `${s(0, 'EB^2 =')} ${s(1, '81')}`} />
      <Rev x={RX} y={370} starts={[w2('so'), w2('nine', 0)]} tpl={(s) => `${s(0, 'EB =')} ${s(1, gc('9'))}`} />
      <Rev x={RX} y={530} starts={[w4('the top'), w4('twenty-five'), w4('nine'), w4('minus', 0, 1)]} tpl={(s) => `${s(0, 'DC =')} ${s(1, '25')} ${s(2, '- 9')} ${s(3, '- 9')}`} />
      <Rev x={RX} y={640} starts={[w4('that\'s'), w4('seven')]} tpl={(s) => `${s(0, 'DC =')} ${s(1, gc('7'))}`} />
    </>
  );
};

// ---------- solution 1: area ----------
const SolArea: SceneComponent = ({ scene }) => {
  const g = G1();
  const w1 = (p: string, sk = 0) => wf(scene, 0, p, sk);
  const w2 = (p: string, sk = 0, nth = 0) => wf(scene, 1, p, sk, 0, nth);
  const L3 = at(scene, 2);
  const ans = L3 + 20;
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Ln a={g.C} b={g.E} color={GRN} w={7} dash="14 10" />
        <Rt v={g.E} a={g.C} b={g.B} k={30} w={5} />
        <Tx x={g.C[0] - 40} y={mid(g.C, g.E)[1]} size={60} color={OK}>12</Tx>
        <Tx x={botPos(g)[0]} y={botPos(g)[1]} size={52}>25</Tx>
        <Tx x={topPos(g)[0]} y={topPos(g)[1]} size={60} color={OK}>7</Tx>
        <Pg pts={[g.A, g.B, g.C, g.D]} fill={F_GRN} start={ans} />
      </Fx>
      <Rev x={RX} y={160} starts={[w1('area'), w1('two'), w1('half'), w1('multiply')]} tpl={(s) => T`${s(0, '\\text{Area} =')} \dfrac{${s(1, '\\text{top} + \\text{bottom}')}}{${s(2, '2')}} ${s(3, '\\times h')}`} size={60} />
      <Rev x={RX} y={350} starts={[w2('seven'), w2('thirty-two')]} tpl={(s) => `${s(0, '7 + 25 =')} ${s(1, '32')}`} />
      <Rev x={RX} y={450} starts={[w2('half'), w2('sixteen')]} tpl={(s) => `${s(0, T`32 \div 2 =`)} ${s(1, '16')}`} />
      <Rev x={RX} y={550} starts={[w2('sixteen', 0, 1), w2('twelve'), ans]} tpl={(s) => `${s(0, T`16 \times 12 =`)} ${s(1, T`\;?`)}`} end={ans} />
      <Rev x={RX} y={550} starts={[ans]} tpl={(s) => s(0, T`16 \times 12 = ${gc('192')}`)} />
      <Confetti x={1620} y={440} start={ans} seed={5} />
      <Badge x={1640} y={470} value="192" start={ans} />
      <ChoiceRow x={300} y={745} size={48} start={L3} greenAt={ans + 8} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = G1();
  const w1 = (p: string, sk = 0, nth = 0) => wf(scene, 0, p, sk, 0, nth);
  const w2 = (p: string, sk = 0) => wf(scene, 1, p, sk);
  const w3 = (p: string, sk = 0) => wf(scene, 2, p, sk);
  const w4 = (p: string, sk = 0) => wf(scene, 3, p, sk);
  const w5 = (p: string, sk = 0) => wf(scene, 4, p, sk);
  const w6 = (p: string, sk = 0, nth = 0) => wf(scene, 5, p, sk, 0, nth);
  const w7 = (p: string, sk = 0, nth = 0) => wf(scene, 6, p, sk, 0, nth);
  const w8 = (p: string, sk = 0) => wf(scene, 7, p, sk);
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const pieces = w2('two smaller');
  const same = w2('same shape');
  // big copy of the small triangle (right side)
  const E2: P2 = [1470, 710], C2: P2 = [1470, 310], B2: P2 = [1770, 710];
  const f = useCurrentFrame();
  const sp = 1 + 0.03 * pl(f, same, 30);
  void sp;
  const dF: P2 = g.F;
  const dTop: P2 = g.D;
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Pg pts={[g.A, g.B, g.C]} fill={F_VIO} start={w1('fifteen')} end={pieces} />
        <Pg pts={[g.A, g.E, g.C]} fill={F_VIO} start={pieces} end={L5} />
        <Pg pts={[g.C, g.E, g.B]} fill={F_GRN} start={pieces} end={L5} />
        <Pg pts={[g.A, g.E, g.C]} fill={AMB} op={0.35 * pl(f, same, 30)} start={pieces} end={L5} />
        <Pg pts={[g.C, g.E, g.B]} fill={AMB} op={0.35 * pl(f, same, 30)} start={pieces} end={L5} />
        <Pg pts={[g.A, g.B, g.C]} fill={F_VIO} start={L5} />
        <Pg pts={[g.A, g.C, g.D]} fill={F_AMB} start={w6('triangle')} />
        <Rt v={g.C} a={g.A} b={g.B} k={34} w={6} />
        <Tx x={botPos(g)[0]} y={botPos(g)[1]} size={52}>25</Tx>
        <Tx x={legR(g)[0]} y={legR(g)[1]} size={52}>15</Tx>
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} start={w1('twenty')} end={L5} size={56}>20</Tx>
        <Ln a={g.C} b={g.E} color={GRN} w={7} dash="14 10" start={w2('height')} end={L5} grow={24} />
        <Rt v={g.E} a={g.C} b={g.B} k={30} w={5} start={w2('height') + 20} end={L5} />
        <Tx x={g.E[0]} y={g.E[1] + 38} start={w2('height') + 20} end={L5} color={VIO}>E</Tx>
        <Tx x={g.C[0] - 40} y={mid(g.C, g.E)[1]} start={w4('twelve')} end={L5} size={56} color={OK}>12</Tx>
        <Tx x={mid(g.E, g.B)[0]} y={g.E[1] + 90} start={w4('nine', 0)} end={L5} size={56} color={OK}>9</Tx>
        <Tx x={g.P(14, 3.6)[0]} y={g.P(14, 3.6)[1]} start={w5('one hundred fifty')} size={64} color={VIO}>150</Tx>
        <Tx x={topPos(g)[0]} y={topPos(g)[1]} start={w6('base')} size={56} color={OK}>7</Tx>
        <Ln a={g.D} b={g.F} color={GRN} w={7} dash="14 10" start={w6('height')} grow={24} />
        <Tx x={g.D[0] + 42} y={g.P(9, 10.6)[1]} start={w6('twelve')} size={56} color={OK}>12</Tx>
        {/* big copy of triangle CEB */}
        <Pg pts={[C2, E2, B2]} fill={F_GRN} stroke={GRN} w={7} start={L3} end={L5} />
        <Rt v={E2} a={C2} b={B2} k={36} w={6} start={L3} end={L5} />
        <Tx x={1640} y={480} start={w3('fifteen')} end={L5} size={56}>15</Tx>
        <Tx x={1420} y={510} start={w4('twelve')} end={L5} size={56} color={OK}>12</Tx>
        <Tx x={1620} y={775} start={w4('nine', 0)} end={L5} size={56} color={OK}>9</Tx>
      </Fx>
      {/* card with the 3-4-5 pattern */}
      <Box x={RX} y={150} w={820} h={130} start={w1('three')} end={L3 - 4} color={GRN} />
      <Rev x={RX + 40} y={175} starts={[w1('three'), w1('four'), w1('five', 0, 2)]} tpl={(s) => `${s(0, '3')} \\cdot ${s(1, '4')} \\cdot ${s(2, '5 \\;\\times 5')}`} end={L3 - 4} />
      <Box x={RX} y={150} w={820} h={130} start={w3('three')} end={L5} color={GRN} />
      <Rev x={RX + 40} y={175} starts={[w3('three'), w3('four'), w3('five'), w3('times', 0)]} tpl={(s) => `${s(0, '3')} \\cdot ${s(1, '4')} \\cdot ${s(2, '5')} ${s(3, T`\;\times 3`)}`} end={L5} />
      <Chip x={RX} y={330} start={same} end={L3} color={GRN} soft size={52}>same shape</Chip>
      <Chip x={RX} y={420} start={same + 10} end={L3} color={GRN} soft size={48}>same angle B, both right</Chip>
      <Rev x={RX} y={440} starts={[w4('height'), w4('twelve')]} tpl={(s) => `${s(0, T`4 \times 3 =`)} ${s(1, '12')}`} end={L5} />
      <Rev x={RX} y={540} starts={[w4('e b'), w4('nine', 0)]} tpl={(s) => `${s(0, T`3 \times 3 =`)} ${s(1, '9')}`} end={L5} />
      <Rev x={RX} y={300} starts={[w6('seven'), w6('twelve', 0, 0), w6('over'), w6('forty-two')]} tpl={(s) => T`\dfrac{${s(0, '7 \\times')} ${s(1, '12')}}{${s(2, '2')}} ${s(3, '= 42')}`} />
      <Rev x={RX} y={480} starts={[w7('one hundred fifty'), w7('plus'), w7('ninety-two', 0, 0)]} tpl={(s) => `${s(0, '150')} ${s(1, '+ 42 =')} ${s(2, gc('192'))}`} />
      <Box x={RX} y={600} w={840} h={230} start={w8('a right')} color={VIO} />
      <Words x={RX + 36} y={620} start={w8('when')} size={52} color={VIO} w={780}>Use it when:</Words>
      <Words x={RX + 36} y={686} start={w8('a right')} size={52} color={C.ink} w={780}>a right triangle's sides are a multiple of 3 · 4 · 5</Words>
      <div style={{ display: 'none' }}>{String(dF) + String(dTop) + L2 + L6}</div>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const g = mkFig(80, 580, 26, 1);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, 0, nth);
  const f = useCurrentFrame();
  void f;
  const CX = 820, CW = 1060;
  const rectA: P2 = g.A, rectB: P2 = g.B, rectC: P2 = g.P(25, 12), rectD: P2 = g.P(0, 12);
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Ln a={g.C} b={g.E} color={GRN} w={6} dash="12 9" />
        <Tx x={botPos(g)[0]} y={botPos(g)[1]} size={48}>25</Tx>
        <Tx x={topPos(g)[0]} y={topPos(g)[1]} size={48} color={OK}>7</Tx>
        <Tx x={g.C[0] - 36} y={mid(g.C, g.E)[1]} size={48} color={OK}>12</Tx>
        {/* D: slanted side glows red */}
        <Ln a={g.B} b={g.C} color={RED} w={12} start={w(0, 'one slanted')} end={L3} />
        {/* E: the 25 x 12 rectangle, corners outside shaded */}
        <Pg pts={[rectA, g.D, rectD]} fill={F_RED} start={w(2, 'twenty-five')} end={L4} />
        <Pg pts={[rectB, g.C, rectC]} fill={F_RED} start={w(2, 'twenty-five')} end={L4} />
        <Pg pts={[rectA, rectB, rectC, rectD]} stroke={RED} w={6} start={w(2, 'twenty-five')} end={L4} dash="14 10" />
        {/* B: only triangle ABC shaded, ACD dashed red */}
        <Pg pts={[g.A, g.B, g.C]} fill={F_VIO} start={w(3, 'one hundred fifty')} end={L5} />
        <Pg pts={[g.A, g.C, g.D]} stroke={RED} w={7} dash="12 9" start={w(3, 'stopped')} end={L5} />
        <Tx x={g.P(12.5, 0)[0]} y={g.P(0, 10.3)[1]} start={w(3, 'stopped')} end={L5} size={48} color={RED}>missing</Tx>
      </Fx>
      {/* D, 240 */}
      <Box x={CX} y={130} w={CW} h={660} start={0} end={L3} color={RED} />
      <Chip x={CX + 40} y={150} start={w(0, 'two hundred forty')} end={L3} color={RED} size={56}>D  240</Chip>
      <Rev x={CX + 40} y={265} starts={[w(0, 'twenty-five'), w(0, 'fifteen'), w(1, 'average'), w(1, 'is twenty', 1)]} tpl={(s) => T`\dfrac{${s(0, '25 +')} ${s(1, '15')}}{${s(2, '2')}} ${s(3, '= 20')}`} end={L3} />
      <Rev x={CX + 40} y={430} starts={[w(1, 'twenty', 0, 1), w(1, 'twelve'), w(1, 'two hundred forty')]} tpl={(s) => `${s(0, T`20 \times`)} ${s(1, '12')} ${s(2, '= 240')}`} end={L3} />
      <Chip x={CX + 40} y={580} start={w(1, 'isn\'t')} end={L3} color={RED} soft size={50}>✗ a slanted side isn't a base</Chip>
      {/* E, 300 */}
      <Box x={CX} y={130} w={CW} h={660} start={L3} end={L4} color={RED} />
      <Chip x={CX + 40} y={150} start={w(2, 'three hundred')} end={L4} color={RED} size={56}>E  300</Chip>
      <Rev x={CX + 40} y={300} starts={[w(2, 'three hundred'), w(2, 'twenty-five'), w(2, 'twelve')]} tpl={(s) => `${s(0, '300 =')} ${s(1, '25')} ${s(2, T`\times 12`)}`} end={L4} />
      <Chip x={CX + 40} y={480} start={w(2, 'skips')} end={L4} color={RED} soft size={50}>✗ no averaging of the bases</Chip>
      {/* B, 150 */}
      <Box x={CX} y={130} w={CW} h={660} start={L4} end={L5} color={RED} />
      <Chip x={CX + 40} y={150} start={w(3, 'one hundred fifty')} end={L5} color={RED} size={56}>B  150</Chip>
      <Rev x={CX + 40} y={300} starts={[w(3, 'one hundred fifty')]} tpl={(s) => s(0, T`\text{Area of } ABC = 150`)} end={L5} />
      <Chip x={CX + 40} y={480} start={w(3, 'stopped')} end={L5} color={RED} soft size={50}>✗ stopped at triangle ABC</Chip>
      {/* A, 96 */}
      <Box x={CX} y={130} w={CW} h={660} start={L5} color={RED} />
      <Chip x={CX + 40} y={150} start={w(4, 'ninety-six')} color={RED} size={56}>A  96</Chip>
      <Rev x={CX + 40} y={265} starts={[w(4, 'sixteen'), w(4, 'twelve'), w(4, 'over'), w(4, 'two', 0, 0)]} tpl={(s) => T`\dfrac{${s(0, '16 \\times')} ${s(1, '12')}}{${s(2, rc('2'))}} ${s(3, '= 96')}`} />
      <Chip x={CX + 40} y={480} start={w(4, 'halved')} color={RED} soft size={50}>✗ the extra ÷ 2</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = mkFig(90, 560, 26, 0);
  const w1 = (p: string) => wf(scene, 0, p);
  const w2 = (p: string) => wf(scene, 1, p);
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Rt v={g.C} a={g.A} b={g.B} k={30} w={6} flash={w2('perpendicular')} />
        <Sides g={g} bot="50" leg="30" size={48} bs={w1('fifty')} ls={w1('thirty')} />
      </Fx>
      <NotScale x={mid(g.A, g.B)[0]} y={720} start={0} />
      <QCard x={800} y={130} w={1080} sz={48} ab="50" leg="30" m2={w1('fifty')} m3={w1('thirty')} m4={w2('perpendicular')} />
      <Chip x={1340} y={640} center start={w2('area')} color={VIO} size={60}>Area = ?</Chip>
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 6, 40);
  const g = mkFig(80, 620, 34, m);
  const w1 = (p: string, sk = 0) => wf(scene, 0, p, sk);
  const w2 = (p: string, sk = 0, nth = 0) => wf(scene, 1, p, sk, 0, nth);
  const w3 = (p: string, sk = 0, nth = 0) => wf(scene, 2, p, sk, 0, nth);
  const w4 = (p: string, sk = 0, nth = 0) => wf(scene, 3, p, sk, 0, nth);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const ans = L5 + 24;
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Rt v={g.C} a={g.A} b={g.B} k={36} w={6} />
        <Sides g={g} bot="50" leg="30" />
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} start={w1('diagonal', 0)} size={60} color={OK}>40</Tx>
        <Ln a={g.C} b={g.E} color={GRN} w={7} dash="14 10" start={w2('height')} grow={24} />
        <Rt v={g.E} a={g.C} b={g.B} k={30} w={5} start={w2('height') + 20} />
        <Tx x={g.E[0]} y={g.E[1] + 38} start={w2('height') + 20} color={VIO}>E</Tx>
        <Tx x={g.C[0] - 44} y={mid(g.C, g.E)[1]} start={w2('twenty-four')} size={60} color={OK}>24</Tx>
        <Tx x={mid(g.E, g.B)[0]} y={g.E[1] + 90} start={w2('eighteen')} size={56} color={OK}>18</Tx>
        <Tx x={mid(g.A, g.F)[0]} y={g.A[1] + 90} start={w3('eighteen', 0, 1)} size={56} color={OK}>18</Tx>
        <Tx x={topPos(g)[0]} y={topPos(g)[1]} start={w3('fourteen')} size={60} color={OK}>14</Tx>
      </Fx>
      <Box x={RX} y={150} w={860} h={120} start={w1('thirty')} color={GRN} />
      <Rev x={RX + 36} y={170} starts={[w1('thirty'), w1('forty'), w1('fifty'), w1('three'), w1('ten')]} tpl={(s) => `${s(0, '30')} \\cdot ${s(1, '40')} \\cdot ${s(2, '50')} ${s(3, '= 3 \\cdot 4 \\cdot 5')} ${s(4, T`\times 10`)}`} />
      <Box x={RX} y={290} w={860} h={120} start={w2('three')} color={GRN} />
      <Rev x={RX + 36} y={310} starts={[w2('three'), w2('times', 0)]} tpl={(s) => `${s(0, '3 \\cdot 4 \\cdot 5')} ${s(1, T`\;\times 6`)}`} />
      <Rev x={RX} y={450} starts={[w3('the top'), w3('fifty'), w3('eighteen'), w3('eighteen', 0, 1)]} tpl={(s) => `${s(0, 'DC =')} ${s(1, '50')} ${s(2, '- 18')} ${s(3, '- 18')}`} end={L4} />
      <Rev x={RX} y={550} starts={[w3('which'), w3('fourteen')]} tpl={(s) => `${s(0, 'DC =')} ${s(1, gc('14'))}`} end={L4} />
      <Rev x={RX} y={450} starts={[w4('fourteen'), w4('sixty-four')]} tpl={(s) => `${s(0, '14 + 50 =')} ${s(1, '64')}`} />
      <Rev x={RX} y={550} starts={[w4('half'), w4('thirty-two')]} tpl={(s) => `${s(0, T`64 \div 2 =`)} ${s(1, '32')}`} />
      <Rev x={RX} y={650} starts={[w4('thirty-two', 0, 1), w4('twenty-four'), ans]} tpl={(s) => `${s(0, T`32 \times`)} ${s(1, '24')} ${s(0, '=')} ${s(1, T`\;?`)}`} end={ans} />
      <Rev x={RX} y={650} starts={[ans]} tpl={(s) => s(0, T`32 \times 24 = ${gc('768')}`)} />
      <Confetti x={1700} y={640} start={ans} seed={7} />
      <Badge x={1700} y={640} value="768" start={ans} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w1 = (p: string) => wf(scene, 0, p);
  const w2 = (p: string) => wf(scene, 1, p);
  const ax = mid(g.A, g.B)[0];
  const rt = pl(f, w1('right triangle'), 50);
  const cp = pl(f, w1('corner pieces'), 50);
  const bas = pl(f, w2('bases'), 50);
  return (
    <>
      <Fx>
        <Trap g={g} letters={0} />
        <Ln a={g.C} b={g.E} color={GRN} w={7} dash="14 10" />
        <Pg pts={[g.C, g.E, g.B]} fill={GRN} op={0.7 * rt + 0.7 * cp} stroke={GRN} w={5} />
        <g transform={`translate(${ax} 0) scale(-1 1) translate(${-ax} 0)`}>
          <Pg pts={[g.C, g.E, g.B]} fill={AMB} op={0.7 * cp} />
        </g>
        <Rt v={g.E} a={g.C} b={g.B} k={30} w={5} />
        <Ln a={g.A} b={g.B} color={GRN} w={12} start={w2('bases')} pulse={w2('bases')} />
        <Ln a={g.D} b={g.C} color={GRN} w={12} start={w2('bases')} pulse={w2('bases')} />
        <Ln a={g.B} b={g.C} color={RED} w={12} start={w2('slanted')} pulse={w2('slanted')} />
        <Tx x={g.C[0] - 40} y={mid(g.C, g.E)[1]} size={56} color={OK} start={w1('height')} end={L2}>height</Tx>
        <Tx x={topPos(g)[0]} y={topPos(g)[1]} size={48} color={AMB} start={w1('short')} end={L2}>short top</Tx>
      </Fx>
      <Chip x={RX} y={180} start={w1('right triangle')} end={L2} color={GRN} soft size={52} w={840}>the right triangle gives the height</Chip>
      <Chip x={RX} y={340} start={w1('corner pieces')} end={L2} color={AMB} soft size={52} w={840}>the two corner pieces give the short top</Chip>
      <Chip x={RX} y={180} start={w2('find')} color={GRN} soft size={52} w={840}>one triangle, area two ways: the height</Chip>
      <Chip x={RX} y={340} start={w2('average')} color={RED} soft size={52} w={840}>average the BASES, not a slanted side</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Spot a right angle hiding in a shape, and go hunting for its height. See you soon!" />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-diag': SolDiag,
  'sol1-height': SolHeight,
  'sol1-top': SolTop,
  'sol1-area': SolArea,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale trapezoid with the right angle and a dashed "?" height. No answer, no choices.
export const Thumb: React.FC = () => {
  const P = (u: number, v: number): P2 => [55 + 22 * u, 420 - 22 * v];
  const A = P(0, 0), B = P(25, 0), Cc = P(19, 12), D = P(6, 12), Fh = P(19, 0);
  const ua = unit(Cc, A), ub = unit(Cc, B), k = 44;
  const p1: P2 = [Cc[0] + ua[0] * k, Cc[1] + ua[1] * k];
  const p2: P2 = [p1[0] + ub[0] * k, p1[1] + ub[1] * k];
  const p3: P2 = [Cc[0] + ub[0] * k, Cc[1] + ub[1] * k];
  const t = (x: number, y: number, s: string, color = C.ink, size = 70) => (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{s}</text>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where\'s', 'the', <span key="u" style={{ color: RED }}>Height?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <polygon points={[A, B, Cc, D].map((p) => p.join(',')).join(' ')} fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <line x1={A[0]} y1={A[1]} x2={Cc[0]} y2={Cc[1]} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        <polyline points={`${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <line x1={Cc[0]} y1={Cc[1]} x2={Fh[0]} y2={Fh[1]} stroke={GRN} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
        {t((A[0] + B[0]) / 2, 495, '25')}
        {t(A[0] + 36, 285, '15')}
        {t(B[0] - 4, 285, '15')}
        {t(Fh[0] - 62, 330, '?', RED, 110)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
