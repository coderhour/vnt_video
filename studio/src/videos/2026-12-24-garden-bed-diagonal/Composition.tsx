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

export const SLUG = '2026-12-24-garden-bed-diagonal';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#66718a';
const F_VIO = 'rgba(123, 97, 255, 0.15)';
const F_GRN = 'rgba(12, 194, 129, 0.22)';
const F_AMB = 'rgba(245, 159, 10, 0.24)';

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
const W = (s: Scene, i: number) => (phrase: string, nth = 0) => wf(s, i, phrase, 0, 0, nth);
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
/** Trapezoid shapes: base, then [corner offset, top, height] off-scale (m = 0) and true (m = 1). */
type Shape = { base: number; off: [number, number, number]; tru: [number, number, number] };
const BED: Shape = { base: 25, off: [6, 13, 14], tru: [9, 7, 12] };
const BED2: Shape = { base: 21, off: [4, 13, 14], tru: [6, 9, 8] };
const mkFig = (X0: number, Y0: number, s: number, m = 0, q: Shape = BED) => {
  const P = (u: number, v: number): P2 => [X0 + s * u, Y0 - s * v];
  const [x, t, h] = [0, 1, 2].map((i) => mix(q.off[i], q.tru[i], m));
  return { s, m, P, A: P(0, 0), B: P(q.base, 0), C: P(x + t, h), D: P(x, h), E: P(x + t, 0), F: P(x, 0) };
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
const Pg: React.FC<{ pts: P2[]; fill?: string; stroke?: string; w?: number; start?: number; end?: number; dash?: string; op?: number }> = ({ pts, fill = 'none', stroke = 'none', w = 6, start = -30, end = INF, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0.003) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={w} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />;
};
const Ln: React.FC<{ a: P2; b: P2; color?: string; w?: number; start?: number; end?: number; dash?: string; grow?: number; pulse?: number }> = ({ a, b, color = C.ink, w = 6, start = -30, end = INF, dash, grow = 14, pulse }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, grow);
  const o = pulse === undefined ? win(f, start, end, 6) : pl(f, pulse, 30);
  if (p <= 0 || o <= 0.003) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};
/** Right-angle mark at v between the directions towards a and b. */
const Rt: React.FC<{ v: P2; a: P2; b: P2; k?: number; color?: string; w?: number; start?: number; end?: number; flash?: number }> = ({ v, a, b, k = 34, color = C.ink, w = 5, start = -30, end = INF, flash }) => {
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
const Tx: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start = -30, end = INF, size = 52, color = C.ink, weight = 900, anchor = 'middle', children }) => {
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

const FLOWERS: [number, number, string][] = [[0.2, 0.6, '#ff7eb6'], [0.5, 0.84, AMB], [0.36, 0.1, AMB], [0.64, 0.16, '#ff7eb6'], [0.86, 0.45, '#ff7eb6']];
/** The bed: soft green with flowers while off-scale, plain white once it is the true shape. */
const Trap: React.FC<{ g: G }> = ({ g }) => (
  <>
    <Pg pts={[g.A, g.B, g.C, g.D]} fill="#fff" stroke={C.ink} w={7} />
    <g opacity={1 - g.m}>
      <Pg pts={[g.A, g.B, g.C, g.D]} fill={F_GRN} />
      {FLOWERS.map(([u, v, col], i) => {
        const x = mix(mix(g.A[0], g.B[0], u), mix(g.D[0], g.C[0], u), v), y = mix(g.A[1], g.D[1], v), r = g.s * 0.32;
        return (
          <g key={i}>
            {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={x + r * 1.15 * Math.sin(k * 1.2566)} cy={y - r * 1.15 * Math.cos(k * 1.2566)} r={r * 0.8} fill={col} />)}
            <circle cx={x} cy={y} r={r * 0.65} fill="#fff" />
          </g>
        );
      })}
    </g>
  </>
);
const botPos = (g: G): P2 => [mid(g.A, g.B)[0], g.A[1] + 52];
const legL = (g: G): P2 => { const m = mid(g.A, g.D); return [m[0] - 56, m[1]]; };
const legR = (g: G): P2 => { const m = mid(g.B, g.C); return [m[0] + 56, m[1]]; };
const topPos = (g: G): P2 => { const m = mid(g.D, g.C); return [m[0], m[1] - 46]; };
const acPos = (g: G): P2 => { const m = mid(g.A, g.C); return [m[0] + 34, m[1] + 46]; };
type Lab = { t: string; at: number };
const lab = (t: string, at = -30): Lab => ({ t, at });
/** Side labels: top, bottom (left out in the true-shape scenes, which use Dim), both legs. */
const Sides: React.FC<{ g: G; top: Lab; bot?: Lab; leg: Lab; size?: number }> = ({ g, top, bot, leg, size = 52 }) => (
  <>
    <Tx x={topPos(g)[0]} y={topPos(g)[1]} start={top.at} size={size}>{top.t}</Tx>
    {bot && <Tx x={botPos(g)[0]} y={botPos(g)[1]} start={bot.at} size={size}>{bot.t}</Tx>}
    <Tx x={legL(g)[0]} y={legL(g)[1]} start={leg.at} size={size}>{leg.t}</Tx>
    <Tx x={legR(g)[0]} y={legR(g)[1]} start={leg.at} size={size}>{leg.t}</Tx>
  </>
);
/** Measuring line under the ground from a to b with its length. */
const Dim: React.FC<{ a: P2; b: P2; t: string; start?: number; end?: number; color?: string }> = ({ a, b, t, start = -30, end = INF, color = C.ink }) => {
  const y = a[1] + 84;
  return (
    <>
      <Ln a={[a[0], y]} b={[b[0], y]} color={color} w={5} start={start} end={end} />
      <Ln a={[a[0], y - 12]} b={[a[0], y + 12]} color={color} w={5} start={start} end={end} />
      <Ln a={[b[0], y - 12]} b={[b[0], y + 12]} color={color} w={5} start={start} end={end} />
      <Tx x={mid(a, b)[0]} y={y + 42} start={start} end={end} size={56} color={color}>{t}</Tx>
    </>
  );
};
/** Length of a ground piece, just under the ground. */
const Gnd: React.FC<{ a: P2; b: P2; t: string; start?: number; end?: number; color?: string }> = ({ a, b, t, start = -30, end = INF, color = OK }) => (
  <Tx x={mid(a, b)[0]} y={a[1] + 44} start={start} end={end} size={56} color={color}>{t}</Tx>
);
/** The two dashed heights with their right-angle marks. */
const Heights: React.FC<{ g: G; start?: number; end?: number }> = ({ g, start = -60, end = INF }) => (
  <>
    <Ln a={g.D} b={g.F} color={GRN} w={7} dash="14 10" start={start} end={end} grow={26} />
    <Ln a={g.C} b={g.E} color={GRN} w={7} dash="14 10" start={start} end={end} grow={26} />
    <Rt v={g.F} a={g.D} b={g.A} k={28} start={start + 22} end={end} />
    <Rt v={g.E} a={g.C} b={g.B} k={28} start={start + 22} end={end} />
  </>
);
const Peg: React.FC<{ at: P2; start?: number; pulse?: number; r?: number }> = ({ at: p, start = -30, pulse = INF, r = 12 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * pop(f, start) * (1 + 0.8 * pl(f, pulse, 30))} fill={VIO} stroke="#fff" strokeWidth={4} />;
};
const NotScale: React.FC<{ x: number; y: number; pulse?: number }> = ({ x, y, pulse = INF }) => {
  const f = useCurrentFrame();
  const p = pl(f, pulse, 50);
  return <Fx><Tx x={x} y={y} size={48 + 6 * p} color={p > 0.05 ? RED : MET} weight={800}>Not drawn to scale</Tx></Fx>;
};
const beside = (p: P2): P2 => [p[0] + 76, p[1]];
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
const QCard: React.FC<{ x: number; y: number; w: number; a?: string; b?: string; leg?: string; mp?: number; ma?: number; mb?: number; ml?: number; md?: number; start?: number }> = ({ x, y, w, a = '7', b = '25', leg = '15', mp = INF, ma = INF, mb = INF, ml = INF, md = INF, start = -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      A garden bed is a trapezoid with {mk(mp, 'parallel sides')} of {mk(ma, a)} and {mk(mb, b)} feet. Its other two sides are {mk(ml, <>each {leg} feet</>)}. How long is {mk(md, 'a diagonal')} of the bed, in feet?
    </div>
  );
};
const CHOICES = ['12', '16', '20', '24', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; w?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 54, w, pulses = [], greenAt = INF, start = -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: w ? 'wrap' : 'nowrap', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pl(f, pulses[i], 26);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.06, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = mkFig(410, 780, 44);
  const w = W(scene, 0);
  const pull = w('stretches');
  return (
    <Fx>
      <Trap g={g} />
      <Ln a={g.A} b={g.C} color={VIO} w={8} start={pull} grow={64} />
      <Peg at={g.A} start={pull - 8} pulse={w('corner')} r={16} />
      <Peg at={g.C} start={pull + 52} pulse={w('corner', 1)} r={16} />
    </Fx>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = mkFig(mix(410, 100, k), mix(780, 570, k), mix(44, 26, k));
  const w2 = W(scene, 2), w3 = W(scene, 3);
  const par = w2('parallel'), a = w2('seven'), b = w2('twenty-five'), legs = w2('fifteen');
  return (
    <>
      <Fx>
        <Trap g={g} />
        <Ln a={g.A} b={g.C} color={VIO} w={7} />
        <Peg at={g.A} />
        <Peg at={g.C} />
        <Sides g={g} top={lab('7', 20)} bot={lab('25', 20)} leg={lab('15', 20)} />
        <Ln a={g.D} b={g.C} color={AMB} w={11} start={a} pulse={a} />
        <Ln a={g.A} b={g.B} color={AMB} w={11} start={b} pulse={b} />
        <Ln a={g.A} b={g.D} color={AMB} w={11} start={legs} pulse={legs} />
        <Ln a={g.B} b={g.C} color={AMB} w={11} start={legs} pulse={legs} />
        <Chev at={beside(mid(g.A, g.B))} start={par} />
        <Chev at={beside(mid(g.D, g.C))} start={par} />
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} start={w3('diagonal')} size={64} color={VIO}>?</Tx>
      </Fx>
      {f >= 26 && <NotScale x={mid(g.A, g.B)[0]} y={710} />}
      <QCard x={810} y={130} w={1070} start={8} mp={par} ma={a} mb={b} ml={legs} md={w3('diagonal')} />
      <ChoiceRow x={810} y={510} start={36} pulses={['twelve', 'sixteen', 'twenty', 'twenty-four', 'twenty-five'].map((p) => w3(p))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = mkFig(100, 570, 26);
  const w0 = W(scene, 0), w1 = W(scene, 1);
  const str = w0('that string'), four = w1('four');
  return (
    <>
      <Fx>
        <Trap g={g} />
        <Ln a={g.A} b={g.C} color={VIO} w={7} />
        <Ln a={g.A} b={g.C} color={AMB} w={13} start={str} pulse={str} />
        {([[g.A, g.B], [g.B, g.C], [g.C, g.D], [g.D, g.A]] as [P2, P2][]).map(([a, b], i) => <Ln key={i} a={a} b={b} color={AMB} w={11} start={four + 5 * i} pulse={four + 5 * i} />)}
        <Peg at={g.A} pulse={w0('one corner')} />
        <Peg at={g.C} pulse={w0('opposite corner')} />
        <Chev at={beside(mid(g.A, g.B))} start={-30} />
        <Chev at={beside(mid(g.D, g.C))} start={-30} />
        <Sides g={g} top={lab('7')} bot={lab('25')} leg={lab('15')} />
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} size={64} color={VIO}>?</Tx>
      </Fx>
      <NotScale x={mid(g.A, g.B)[0]} y={710} pulse={w1('careful')} />
      <QCard x={810} y={130} w={1070} />
      <ChoiceRow x={810} y={510} />
      <Chip x={810} y={670} start={w1('height')} color={GRN} soft size={52}>height = ?</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = mkFig(120, 728, 17);
  return (
    <>
      <QCard x={60} y={125} w={1290} start={0} />
      <ChoiceRow x={690} y={445} w={640} />
      <Fx>
        <Trap g={g} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Sides g={g} top={lab('7')} bot={lab('25')} leg={lab('15')} size={48} />
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} size={56} color={VIO}>?</Tx>
      </Fx>
      <NotScale x={950} y={725} />
      <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = mkFig(300, 750, 18, 0, BED2);
  return (
    <>
      <QCard x={60} y={125} w={1290} a="9" b="21" leg="10" start={0} />
      <Fx>
        <Trap g={g} />
        <Ln a={g.A} b={g.C} color={VIO} w={6} />
        <Sides g={g} top={lab('9')} bot={lab('21')} leg={lab('10')} size={48} />
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} size={56} color={VIO}>?</Tx>
      </Fx>
      <NotScale x={1030} y={650} />
      <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
    </>
  );
};

// ---------- solutions: the true shape ----------
const G1 = (m = 1) => mkFig(90, 650, 32, m);
const RX = 980; // right column x

// ---------- solution 1: the two ends ----------
const SolEnds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = W(scene, 0), w1 = W(scene, 1), w2 = W(scene, 2), w3 = W(scene, 3);
  const g = G1(ease(f, w0('true'), 34));
  const drop = w1('drop'), rect = w1('middle'), ends = w2('two ends');
  const long = w0('long'), sl = w3('slanted'), hs = w3('heights'), same = w3('match', 1);
  const flash = 0.45 * pl(f, same, 40);
  return (
    <>
      <Fx>
        <Trap g={g} />
        <Pg pts={[g.F, g.E, g.C, g.D]} fill={F_AMB} start={rect} />
        <Pg pts={[g.A, g.F, g.D]} fill={F_GRN} start={ends} />
        <Pg pts={[g.B, g.E, g.C]} fill={F_GRN} start={ends} />
        <Pg pts={[g.A, g.F, g.D]} fill={GRN} op={flash} />
        <Pg pts={[g.B, g.E, g.C]} fill={GRN} op={flash} />
        <Heights g={g} start={drop} />
        <Ln a={g.A} b={g.B} color={AMB} w={11} start={long} pulse={long} />
        <Ln a={g.A} b={g.D} color={AMB} w={12} start={sl} pulse={sl} />
        <Ln a={g.B} b={g.C} color={AMB} w={12} start={sl} pulse={sl} />
        <Ln a={g.D} b={g.F} color={AMB} w={12} start={hs} pulse={hs} />
        <Ln a={g.C} b={g.E} color={AMB} w={12} start={hs} pulse={hs} />
        <Sides g={g} top={lab('7')} leg={lab('15')} />
        <Dim a={g.A} b={g.B} t="25" />
        <Gnd a={g.F} b={g.E} t="7" start={w1('seven')} />
        <Gnd a={g.A} b={g.F} t="9" start={w3('nine')} />
        <Gnd a={g.E} b={g.B} t="9" start={w3('nine')} />
      </Fx>
      <Chip x={RX} y={170} start={ends} color={GRN} soft size={50}>left for the two ends</Chip>
      <Rev x={RX} y={270} size={68} starts={[w2('twenty-five'), w2('minus'), w2('seven'), w2('eighteen')]} tpl={(s) => `${s(0, '25')} ${s(1, '-')} ${s(2, '7')} ${s(3, '= 18')}`} />
      <Chip x={RX} y={430} start={same} color={GRN} soft size={50}>the two ends match</Chip>
      <Rev x={RX} y={530} size={68} starts={[w3('each'), w3('nine')]} tpl={(s) => `${s(0, T`18 \div 2 =`)} ${s(1, gc(9))}`} />
    </>
  );
};

// ---------- solution 1: the height ----------
const SolHeight: SceneComponent = ({ scene }) => {
  const g = G1();
  const w0 = W(scene, 0), w1 = W(scene, 1), w2 = W(scene, 2);
  const end1 = w0('one end'), hyp = w0('fifteen'), bot = w0('nine');
  const ht = w2('height'), twelve = w2('twelve');
  return (
    <>
      <Fx>
        <Trap g={g} />
        <Pg pts={[g.A, g.F, g.D]} fill={F_GRN} stroke={GRN} w={8} start={end1} />
        <Heights g={g} />
        <Ln a={g.A} b={g.D} color={AMB} w={12} start={hyp} pulse={hyp} />
        <Ln a={g.A} b={g.F} color={AMB} w={12} start={bot} pulse={bot} />
        <Ln a={g.D} b={g.F} color={AMB} w={12} start={ht} pulse={ht} />
        <Sides g={g} top={lab('7')} leg={lab('15')} />
        <Dim a={g.A} b={g.B} t="25" />
        <Gnd a={g.F} b={g.E} t="7" />
        <Gnd a={g.A} b={g.F} t="9" />
        <Gnd a={g.E} b={g.B} t="9" />
        <Tx x={g.F[0] + 40} y={mid(g.D, g.F)[1]} start={ht} end={twelve} size={60} color={GRN}>h</Tx>
        <Tx x={g.F[0] + 48} y={mid(g.D, g.F)[1]} start={twelve} size={60} color={OK}>12</Tx>
      </Fx>
      <Rev x={RX} y={160} size={64} starts={[w1('fifteen'), w1('two hundred')]} tpl={(s) => `${s(0, '15^2')} ${s(1, '= 225')}`} />
      <Rev x={RX} y={260} size={64} starts={[w1('nine'), w1('eighty-one')]} tpl={(s) => `${s(0, '9^2')} ${s(1, '= 81')}`} />
      <Rev x={RX} y={390} size={64} starts={[w2('take'), w2('one hundred')]} tpl={(s) => `${s(0, '225 - 81')} ${s(1, '= 144')}`} />
      <Rev x={RX} y={490} size={64} starts={[ht, w2('one hundred')]} tpl={(s) => `${s(0, T`h \times h`)} ${s(1, '= 144')}`} />
      <Rev x={RX} y={620} size={64} starts={[w2('height', 1), twelve]} tpl={(s) => `${s(0, 'h =')} ${s(1, gc(12))}`} />
    </>
  );
};

// ---------- solution 1: the diagonal ----------
const SolDiag: SceneComponent = ({ scene }) => {
  const g = G1();
  const w0 = W(scene, 0), w1 = W(scene, 1), w2 = W(scene, 2), w3 = W(scene, 3), w4 = W(scene, 4);
  const from = w0('from'), far = w1('how far'), nine = w1('nine'), seven = w1('seven'), across = w1('sixteen');
  const climb = w2('climbs'), ans = W(scene, 5)('twenty');
  return (
    <>
      <Confetti x={1740} y={270} start={ans} seed={5} />
      <Fx>
        <Trap g={g} />
        <Pg pts={[g.A, g.E, g.C]} fill={F_VIO} start={across} />
        <Heights g={g} />
        <Ln a={g.A} b={g.C} color={VIO} w={8} start={from} grow={74} />
        <Ln a={g.A} b={g.F} color={AMB} w={12} start={nine} />
        <Ln a={g.F} b={g.E} color={AMB} w={12} start={seven} />
        <Ln a={g.E} b={g.C} color={AMB} w={12} start={climb} pulse={climb} grow={24} />
        <Peg at={g.A} start={from} />
        <Peg at={g.C} start={from + 66} />
        <Sides g={g} top={lab('7')} leg={lab('15')} />
        <Dim a={g.A} b={g.B} t="25" end={far} />
        <Gnd a={g.A} b={g.F} t="9" />
        <Gnd a={g.F} b={g.E} t="7" />
        <Gnd a={g.E} b={g.B} t="9" end={far} />
        <Dim a={g.A} b={g.E} t="16" start={across} color={VIO} />
        <Tx x={g.E[0] - 46} y={g.P(0, 4)[1]} start={w2('twelve')} size={60} color={OK}>12</Tx>
        <Tx x={g.P(6.6, 0)[0]} y={g.P(0, 2.3)[1]} start={w4('which')} end={ans} size={68} color={VIO}>?</Tx>
        <Tx x={g.P(6.6, 0)[0]} y={g.P(0, 2.3)[1]} start={ans} size={68} color={OK}>20</Tx>
      </Fx>
      <Rev x={RX} y={140} size={64} starts={[nine, w1('plus'), seven, across]} tpl={(s) => `${s(0, '9')} ${s(1, '+')} ${s(2, '7')} ${s(3, '= 16')}`} />
      <Rev x={RX} y={250} size={64} starts={[w3('sixteen'), w3('two hundred')]} tpl={(s) => `${s(0, '16^2')} ${s(1, '= 256')}`} />
      <Rev x={RX} y={340} size={64} starts={[w3('one hundred')]} tpl={(s) => s(0, '12^2 = 144')} />
      <Rev x={RX} y={450} size={64} starts={[w3('add'), w3('one hundred'), w3('four hundred')]} tpl={(s) => `${s(0, '256 +')} ${s(1, '144')} ${s(2, '= 400')}`} />
      <Rev x={RX} y={560} size={64} starts={[w4('which'), w4('four hundred')]} tpl={(s) => `${s(0, T`? \times \,?`)} ${s(1, '= 400')}`} end={ans} />
      <Rev x={RX} y={560} size={64} starts={[ans]} tpl={() => T`${gc(20)} \times ${gc(20)} = 400`} />
      <Badge x={1740} y={270} value="20" start={ans} />
      <ChoiceRow x={RX - 40} y={700} size={48} start={ans} greenAt={W(scene, 5)('choice')} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkFig(90, 650, 28, 1);
  const w0 = W(scene, 0), w1 = W(scene, 1), w2 = W(scene, 2), w3 = W(scene, 3), w4 = W(scene, 4), w5 = W(scene, 5), w7 = W(scene, 7);
  const cmp = w0('compare'), small = w1('small'), big = w1('big');
  const slide = ease(f, big, 34) * 28 * 12.6;
  const sh = (p: P2): P2 => [p[0] + slide, p[1]];
  const [bA, bE, bC] = [g.A, g.E, g.C].map(sh);
  const same = w2('same'), diff = w2('bottoms'), ans = W(scene, 6)('twenty');
  return (
    <>
      <Fx>
        <g opacity={1 - ease(f, big, 14)}>
          <Trap g={g} />
          <Heights g={g} />
          <Tx x={topPos(g)[0]} y={topPos(g)[1]}>7</Tx>
          <Tx x={legR(g)[0]} y={legR(g)[1]}>15</Tx>
        </g>
        <Pg pts={[bA, bE, bC]} fill={F_VIO} stroke={VIO} w={7} start={cmp + 14} />
        <Pg pts={[g.A, g.F, g.D]} fill={F_GRN} stroke={GRN} w={7} start={cmp} />
        <Pg pts={[g.A, g.F, g.D]} fill={GRN} op={0.4 * pl(f, small, 34)} />
        <Rt v={g.F} a={g.D} b={g.A} k={28} start={big + 20} />
        <Rt v={bE} a={bC} b={bA} k={28} start={big + 34} />
        <Tx x={legL(g)[0]} y={legL(g)[1]}>15</Tx>
        <Ln a={g.D} b={g.F} color={AMB} w={13} start={same} pulse={same} />
        <Ln a={bC} b={bE} color={AMB} w={13} start={same} pulse={same} />
        <Tx x={g.F[0] + 16} y={mid(g.D, g.F)[1] - 90} start={same} size={48} color={AMB} anchor="start">same</Tx>
        <Tx x={bE[0] - 16} y={mid(g.D, g.F)[1] + 60} start={same} size={48} color={AMB} anchor="end">same</Tx>
        <Ln a={g.A} b={g.F} color={AMB} w={13} start={diff} pulse={diff} />
        <Ln a={bA} b={bE} color={AMB} w={13} start={diff} pulse={diff} />
        <Gnd a={g.A} b={g.F} t="9" start={w1('nine')} color={GRN} />
        <Gnd a={bA} b={bE} t="16" start={w1('sixteen')} color={VIO} />
        <Tx x={mid(bA, bC)[0] - 40} y={mid(bA, bC)[1] - 40} start={big + 34} end={ans} size={64} color={VIO}>?</Tx>
        <Tx x={mid(bA, bC)[0] - 46} y={mid(bA, bC)[1] - 40} start={ans} size={64} color={OK}>20</Tx>
      </Fx>
      <Words x={RX} y={130} start={w3('square')} size={50} color={VIO}>The long side’s square grows by</Words>
      <Rev x={RX} y={195} starts={[w3('sixteen'), w3('minus'), w3('nine')]} tpl={(s) => `${s(0, '16^2')} ${s(1, '-')} ${s(2, '9^2')}`} />
      <Rev x={RX} y={285} starts={[w4('two hundred'), w4('minus'), w4('eighty-one'), w4('one hundred')]} tpl={(s) => `${s(0, '256')} ${s(1, '-')} ${s(2, '81')} ${s(3, '= 175')}`} />
      <Rev x={RX} y={395} starts={[w5('fifteen'), w5('two hundred')]} tpl={(s) => `${s(0, '15^2')} ${s(1, '= 225')}`} />
      <Rev x={RX} y={485} starts={[w5('add'), w5('one hundred'), w5('four hundred')]} tpl={(s) => `${s(0, '225 +')} ${s(1, '175')} ${s(2, '= 400')}`} />
      <Rev x={RX} y={575} starts={[ans]} tpl={() => T`${gc(20)} \times ${gc(20)} = 400`} />
      <Chip x={RX} y={685} w={880} start={w7('when', 1)} color={VIO} soft size={48}>Use it when the height is a messy square root</Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end?: number; letter: string; letterAt: number; value: string; valueAt: number; no: string; noAt: number; children: React.ReactNode }> = ({ start, end = INF, letter, letterAt, value, valueAt, no, noAt, children }) => {
  const f = useCurrentFrame();
  return (
  <>
    <Box x={880} y={150} w={990} h={500} start={start} end={end} color={RED} />
    <Chip x={925} y={185} start={letterAt} end={end} color={RED} size={60}><span>{letter}</span>{f >= valueAt && <span>{value}</span>}</Chip>
    {children}
    <Chip x={925} y={530} start={noAt} end={end} color={RED} soft size={50}>✗ {no}</Chip>
  </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const g = mkFig(100, 620, 27, 1);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const a = W(scene, 0), b = W(scene, 1), e = W(scene, 2), d = W(scene, 3);
  return (
    <>
      <Fx>
        <Trap g={g} />
        <Ln a={g.C} b={g.E} color={GRN} w={6} dash="12 9" />
        <Rt v={g.E} a={g.C} b={g.B} k={26} />
        {/* A: only the height; B: only the part across; E: the bottom side */}
        <Ln a={g.E} b={g.C} color={RED} w={12} start={a('height')} end={L2} />
        <Ln a={g.A} b={g.E} color={AMB} w={12} start={a('across')} end={L2} grow={24} />
        <Ln a={g.A} b={g.E} color={RED} w={12} start={b('across')} end={L3} grow={24} />
        <Ln a={g.E} b={g.C} color={AMB} w={12} start={b('climb')} end={L3} grow={20} />
        <Ln a={g.A} b={g.B} color={RED} w={12} start={e('whole')} end={L4} grow={24} />
        <Ln a={g.A} b={g.C} color={VIO} w={8} />
        <Peg at={g.A} />
        <Peg at={g.C} pulse={e('top corner')} />
        <Sides g={g} top={lab('7')} leg={lab('15')} />
        <Dim a={g.A} b={g.B} t="25" end={b('sixteen')} />
        <Dim a={g.A} b={g.E} t="16" start={b('sixteen')} end={L3} color={RED} />
        <Dim a={g.A} b={g.B} t="25" start={L3} />
        <Tx x={g.E[0] - 42} y={g.P(0, 4)[1]} size={56} color={OK}>12</Tx>
        <Tx x={g.P(6.6, 0)[0]} y={g.P(0, 2.3)[1]} size={56} color={OK}>20</Tx>
      </Fx>
      <TrapCard start={0} end={L2} letter="A" letterAt={a('a')} value="12" valueAt={a('twelve')} no="forgets the part across" noAt={a('feet')}>
        <Words x={930} y={350} start={a('height')} end={L2} size={60}>12 = the height</Words>
      </TrapCard>
      <TrapCard start={L2} end={L3} letter="B" letterAt={b('b')} value="16" valueAt={b('sixteen')} no="forgets the climb" noAt={b('part')}>
        <Words x={930} y={350} start={b('across')} end={L3} size={60}>16 = the part across</Words>
      </TrapCard>
      <TrapCard start={L3} end={L4} letter="E" letterAt={e('e')} value="25" valueAt={e('twenty-five')} no="ends at the wrong corner" noAt={e('ends')}>
        <Words x={930} y={350} start={e('whole')} end={L4} size={60}>25 = the bottom side</Words>
      </TrapCard>
      <TrapCard start={L4} letter="D" letterAt={d('d')} value="24" valueAt={d('twenty-four')} no="much too big" noAt={d('way')}>
        <Rev x={930} y={300} size={64} starts={[d('twenty-four', 1), d('five hundred')]} tpl={(s) => `${s(0, '24^2')} ${s(1, '= 576')}`} />
        <Rev x={930} y={400} size={64} starts={[d('way'), d('four hundred')]} tpl={(s) => `${s(0, '576 >')} ${s(1, '400')}`} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = mkFig(130, 570, 26, 0, BED2);
  const w0 = W(scene, 0), w1 = W(scene, 1);
  const a = w0('nine'), b = w0('twenty-one'), leg = w1('ten'), d = w1('diagonal');
  return (
    <>
      <Fx>
        <Trap g={g} />
        <Ln a={g.D} b={g.C} color={AMB} w={11} start={a} pulse={a} />
        <Ln a={g.A} b={g.B} color={AMB} w={11} start={b} pulse={b} />
        <Ln a={g.A} b={g.D} color={AMB} w={11} start={leg} pulse={leg} />
        <Ln a={g.B} b={g.C} color={AMB} w={11} start={leg} pulse={leg} />
        <Sides g={g} top={lab('9', a)} bot={lab('21', b)} leg={lab('10', leg)} />
        <Ln a={g.A} b={g.C} color={VIO} w={7} start={w1('how')} grow={26} />
        <Tx x={acPos(g)[0]} y={acPos(g)[1]} start={d} size={64} color={VIO}>?</Tx>
      </Fx>
      <NotScale x={mid(g.A, g.B)[0]} y={710} />
      <QCard x={810} y={180} w={1070} a="9" b="21" leg="10" start={0} mp={w0('parallel')} ma={a} mb={b} ml={leg} md={d} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkFig(100, 650, 34, ease(f, 0, 34), BED2);
  const w0 = W(scene, 0), w1 = W(scene, 1), w2 = W(scene, 2), w3 = W(scene, 3);
  const six = w0('six'), eight = w1('eight'), str = w2('diagonal'), nine = w2('nine'), across = w2('fifteen'), up = w2('up');
  const ans = W(scene, 4)('seventeen');
  return (
    <>
      <Confetti x={1755} y={720} start={ans} seed={7} />
      <Fx>
        <Trap g={g} />
        <Pg pts={[g.A, g.F, g.D]} fill={F_GRN} start={w0('each')} end={str} />
        <Pg pts={[g.B, g.E, g.C]} fill={F_GRN} start={w0('each')} end={str} />
        <Pg pts={[g.A, g.E, g.C]} fill={F_VIO} start={across} />
        <Heights g={g} start={36} />
        <Ln a={g.A} b={g.C} color={VIO} w={8} start={str} grow={26} />
        <Ln a={g.A} b={g.F} color={AMB} w={12} start={w2('six')} />
        <Ln a={g.F} b={g.E} color={AMB} w={12} start={nine} />
        <Ln a={g.E} b={g.C} color={AMB} w={12} start={up} pulse={up} />
        <Sides g={g} top={lab('9')} leg={lab('10')} />
        <Dim a={g.A} b={g.B} t="21" end={str} />
        <Gnd a={g.A} b={g.F} t="6" start={six} />
        <Gnd a={g.E} b={g.B} t="6" start={six} end={str} />
        <Gnd a={g.F} b={g.E} t="9" start={nine} />
        <Dim a={g.A} b={g.E} t="15" start={across} color={VIO} />
        <Tx x={g.F[0] + 34} y={g.P(0, 5.6)[1]} start={eight} end={str} size={60} color={OK}>8</Tx>
        <Tx x={g.E[0] - 34} y={g.P(0, 2.6)[1]} start={eight} size={60} color={OK}>8</Tx>
        <Tx x={g.P(9.6, 0)[0]} y={g.P(0, 2.6)[1]} start={ans} size={64} color={OK}>17</Tx>
      </Fx>
      <Rev x={RX} y={130} starts={[w0('twenty-one'), w0('minus'), w0('nine'), w0('twelve')]} tpl={(s) => `${s(0, '21')} ${s(1, '-')} ${s(2, '9')} ${s(3, '= 12')}`} />
      <Rev x={RX} y={210} starts={[w0('each'), six]} tpl={(s) => `${s(0, T`12 \div 2 =`)} ${s(1, '6')}`} />
      <Rev x={RX} y={300} starts={[w1('ten'), w1('minus'), w1('six'), w1('sixty-four')]} tpl={(s) => `${s(0, '10^2')} ${s(1, '-')} ${s(2, '6^2')} ${s(3, '= 100 - 36 = 64')}`} />
      <Rev x={RX} y={380} starts={[w1('height'), eight]} tpl={(s) => `${s(0, T`\text{height} =`)} ${s(1, '8')}`} />
      <Rev x={RX} y={470} starts={[w2('six'), w2('plus'), nine, across]} tpl={(s) => `${s(0, '6')} ${s(1, '+')} ${s(2, '9')} ${s(3, '= 15')}`} />
      <Rev x={RX} y={560} starts={[w3('two hundred'), w3('sixty-four')]} tpl={(s) => `${s(0, '15^2 = 225')} ${s(1, T`\quad 8^2 = 64`)}`} />
      <Rev x={RX} y={645} starts={[w3('two hundred'), w3('plus'), w3('sixty-four'), w3('two hundred', 1)]} tpl={(s) => `${s(0, '225')} ${s(1, '+')} ${s(2, '64')} ${s(3, '= 289')}`} />
      <Rev x={RX} y={735} starts={[w3('square root'), ans]} tpl={(s) => `${s(0, T`\sqrt{289} =`)} ${s(1, gc(17))}`} />
      <Badge x={1755} y={720} value="17" start={ans} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkFig(140, 640, 30, 1);
  const w0 = W(scene, 0), w1 = W(scene, 1);
  const L2 = at(scene, 1);
  const drop = w0('drop'), open = w0('turns');
  const d = 50 * ease(f, open, 30) * (1 - ease(f, L2 - 24, 22));
  const across = w1('across'), up = w1('up');
  return (
    <>
      <Fx>
        <Pg pts={[g.F, g.E, g.C, g.D]} fill="#fff" stroke={C.ink} w={7} />
        <Pg pts={[g.F, g.E, g.C, g.D]} fill={F_AMB} start={drop} />
        {([[-d, [g.A, g.F, g.D]], [d, [g.B, g.E, g.C]]] as [number, P2[]][]).map(([dx, pts], i) => (
          <g key={i} transform={`translate(${dx} 0)`}>
            <Pg pts={pts} fill="#fff" stroke={C.ink} w={7} />
            <Pg pts={pts} fill={F_GRN} start={drop} />
          </g>
        ))}
        {/* before the heights drop it is one bed: hide the inner edges */}
        <Pg pts={[g.A, g.B, g.C, g.D]} fill="#fff" stroke={C.ink} w={7} end={drop + 14} />
        <Heights g={g} start={drop} end={open} />
        <Ln a={g.A} b={g.C} color={VIO} w={8} start={w1('diagonal')} grow={26} />
        <Ln a={g.A} b={g.E} color={AMB} w={13} start={across} grow={24} />
        <Ln a={g.E} b={g.C} color={GRN} w={13} start={up} grow={20} />
      </Fx>
      <Chip x={RX} y={250} start={drop} end={L2} color={GRN} soft size={56}>drop the heights</Chip>
      <Chip x={RX} y={380} start={w0('rectangle')} end={L2} w={860} color={VIO} soft size={56}>a rectangle and two right triangles</Chip>
      <Chip x={RX} y={280} start={w1('how far')} color={AMB} soft size={60}>how far across?</Chip>
      <Chip x={RX} y={420} start={w1('how far', 1)} color={GRN} soft size={60}>how far up?</Chip>
      <SignOff start={W(scene, 2)('find') + 8} text="Now go find a trapezoid around your house. Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ends': SolEnds,
  'sol1-height': SolHeight,
  'sol1-diagonal': SolDiag,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale bed with its string and "?". No heights, no answer.
export const Thumb: React.FC = () => {
  const g = mkFig(55, 440, 22);
  const t = (p: P2, s: string, color = C.ink, size = 70) => (
    <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{s}</text>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Corner', 'to', <span key="c" style={{ color: RED }}>Corner?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <Trap g={g} />
        <line x1={g.A[0]} y1={g.A[1]} x2={g.C[0]} y2={g.C[1]} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        <Peg at={g.A} r={15} />
        <Peg at={g.C} r={15} />
        {t([botPos(g)[0], 496], '25')}
        {t([topPos(g)[0], 82], '7')}
        {t([legL(g)[0] + 4, legL(g)[1] - 10], '15')}
        {t([legR(g)[0] - 2, legR(g)[1] - 10], '15')}
        {t([acPos(g)[0] + 26, acPos(g)[1] + 14], '?', VIO, 120)}
      </svg>
    </ThumbFrame>
  );
};
