import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at as z } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Confetti, Text } from '../../lib/ui';

export const SLUG = '2026-12-24-equilateral-tucked-inside';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const GRN = C.primary, VIO = C.violet, RED = C.red, INK = '#333333', AMB = '#f59e0b';
const PX = 1000; // right panel
type Pt = [number, number];
type Geo = { A: Pt; B: Pt; C: Pt; P: Pt };
const G1: Geo = { A: [560, 238], B: [310, 800], C: [810, 800], P: [560, 480] };
const G2: Geo = { A: [560, 295], B: [280, 800], C: [840, 800], P: [560, 611] };
const CHOICES = [120, 130, 140, 150, 160];
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const rowIn = (f: number, t: number) => fadeUp(f, t, 12);

// ---------------------------------------------------------------- figure
type HL = Partial<Record<'AB' | 'AC' | 'BC' | 'PA' | 'PB' | 'PC', { c: string; a: number }>>;
const mix = (p: Pt, q: Pt, k: number): Pt => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const pts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

export const Lab: React.FC<{ x: number; y: number; t: string; c?: string; a?: number; size?: number; to?: Pt }> = ({ x, y, t, c = INK, a = 1, size = 52, to }) =>
  a <= 0.01 ? null : (
    <g opacity={a}>
      {to && <line x1={x} y1={y} x2={to[0]} y2={to[1]} stroke={c} strokeWidth={4} strokeLinecap="round" />}
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={c} stroke="#fff" strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{t}</text>
    </g>
  );
export const Tint: React.FC<{ ps: Pt[]; c: string; a: number; op?: number }> = ({ ps, c, a, op = 0.26 }) => (a <= 0 ? null : <polygon points={pts(ps)} fill={c} fillOpacity={op * a} stroke={c} strokeOpacity={a} strokeWidth={5} strokeLinejoin="round" />);

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; a: number; c?: string }> = ({ p, q, n, a, c = INK }) => {
  if (a <= 0) return null;
  const m = mix(p, q, 0.5), L = Math.hypot(q[0] - p[0], q[1] - p[1]), u: Pt = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], v: Pt = [-u[1], u[0]];
  return (
    <g opacity={a} stroke={c} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 16, cx = m[0] + u[0] * o, cy = m[1] + u[1] * o;
        return <line key={i} x1={cx - v[0] * 16} y1={cy - v[1] * 16} x2={cx + v[0] * 16} y2={cy + v[1] * 16} />;
      })}
    </g>
  );
};

type FigP = {
  g?: Geo; ay?: number; outer?: number; inner?: number; pa?: number; ang?: number; fillIn?: number; tkA?: number; tkP?: number; vt?: boolean; letters?: number;
  hl?: HL; lw?: number; w?: number; h?: number; vb?: string; children?: React.ReactNode;
};
export const Fig: React.FC<FigP> = ({ g = G1, ay, outer = 1, inner = 1, pa = 1, ang = 0, fillIn = 0, tkA = 0, tkP = 0, vt = false, letters = 1, hl = {}, lw = 6, w = 1920, h = 1080, vb, children }) => {
  const A: Pt = ay === undefined ? g.A : [g.A[0], ay], { B, C: Cc, P } = g;
  const seg = (p: Pt, q: Pt, k = 1) => { const e = mix(p, q, k); return { x1: p[0], y1: p[1], x2: e[0], y2: e[1] }; };
  const S: Record<string, [Pt, Pt]> = { AB: [A, B], AC: [A, Cc], BC: [B, Cc], PA: [P, A], PB: [P, B], PC: [P, Cc] };
  const k: Record<string, number> = { AB: outer, AC: outer, BC: outer, PA: pa, PB: inner, PC: inner };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h} viewBox={vb} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {fillIn > 0 && <polygon points={pts([P, B, Cc])} fill={GRN} fillOpacity={0.22 * fillIn} />}
      <g stroke={INK} strokeWidth={lw}>
        {Object.entries(S).map(([n, [p, q]]) => k[n] > 0 && <line key={n} {...seg(p, q, k[n])} strokeOpacity={n === 'PB' || n === 'PC' ? 1 : 1} stroke={(n === 'PB' || n === 'PC') && fillIn > 0 ? GRN : INK} />)}
      </g>
      {(Object.entries(hl) as [string, { c: string; a: number }][]).map(([n, v]) => v.a > 0 && <line key={n} {...seg(S[n][0], S[n][1])} stroke={v.c} strokeWidth={lw + 6} opacity={v.a} />)}
      <Ticks p={A} q={B} n={1} a={tkA} />
      <Ticks p={A} q={Cc} n={1} a={tkA} />
      <Ticks p={P} q={B} n={2} a={tkP} />
      <Ticks p={P} q={Cc} n={2} a={tkP} />
      {!vt && <Ticks p={B} q={Cc} n={2} a={tkP} />}
      {ang > 0 && <path d={`M${P[0] + 84 * Math.cos(2.234)},${P[1] + 84 * Math.sin(2.234)} A84,84 0 0 1 ${P[0]},${P[1] - 84}`} stroke={RED} strokeWidth={5} opacity={ang} />}
      {children}
      {letters > 0 && (
        <g opacity={letters}>
          <Lab x={A[0] + 44} y={A[1] - 4} t="A" size={48} c={C.muted} />
          <Lab x={B[0] - 42} y={B[1] + 6} t="B" size={48} c={C.muted} />
          <Lab x={Cc[0] + 42} y={Cc[1] + 6} t="C" size={48} c={C.muted} />
          {inner > 0.5 && <Lab x={P[0] + 40} y={P[1] - 6} t="P" size={48} c={C.muted} a={inner} />}
        </g>
      )}
    </svg>
  );
};

/** The three sectors of the full turn around P. Order: APB (purple), BPC (green), CPA (amber). */
const sectorAngles = (g: Geo) => {
  const d = (q: Pt) => (Math.atan2(q[1] - g.P[1], q[0] - g.P[0]) * 180) / Math.PI;
  const b = (d(g.B) + 360) % 360, c = (d(g.C) + 360) % 360; // screen angles, y down: C ~ 52, B ~ 128
  return { b, c, a: 270 };
};
const arc = (P: Pt, r: number, a0: number, a1: number) => {
  const q = (a: number): Pt => [P[0] + r * Math.cos((a * Math.PI) / 180), P[1] + r * Math.sin((a * Math.PI) / 180)];
  const [s, e] = [q(a0), q(a1)];
  return `M${P[0]},${P[1]} L${s[0]},${s[1]} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${e[0]},${e[1]} Z`;
};
const Sectors: React.FC<{ g?: Geo; r?: number; circle?: number; apb?: number; bpc?: number; cpa?: number; spokes?: number; spokeC?: string }> = ({ g = G1, r = 110, circle = 0, apb = 0, bpc = 0, cpa = 0, spokes = 0, spokeC = RED }) => {
  const { b, c, a } = sectorAngles(g), P = g.P;
  const sp = (deg: number) => <line key={deg} x1={P[0]} y1={P[1]} x2={P[0] + (r + 30) * Math.cos((deg * Math.PI) / 180)} y2={P[1] + (r + 30) * Math.sin((deg * Math.PI) / 180)} stroke={spokeC} strokeWidth={7} strokeDasharray="14 10" />;
  return (
    <g>
      {circle > 0 && <circle cx={P[0]} cy={P[1]} r={r} stroke={VIO} strokeWidth={7} opacity={circle} pathLength={1} strokeDasharray={`${circle} 2`} fill="none" />}
      {apb > 0 && <path d={arc(P, r, b, a)} fill={VIO} fillOpacity={0.3 * apb} stroke={VIO} strokeWidth={4} strokeOpacity={apb} />}
      {bpc > 0 && <path d={arc(P, r, c, b)} fill={GRN} fillOpacity={0.35 * bpc} stroke={GRN} strokeWidth={4} strokeOpacity={bpc} />}
      {cpa > 0 && <path d={arc(P, r, a, c + 360)} fill={AMB} fillOpacity={0.3 * cpa} stroke={AMB} strokeWidth={4} strokeOpacity={cpa} />}
      {spokes > 0 && <g opacity={spokes}>{[270, 30, 150].map(sp)}</g>}
    </g>
  );
};

// ---------------------------------------------------------------- panel pieces
const Card: React.FC<{ x: number; y: number; w: number; size: number; o?: number; v?: boolean }> = ({ x, y, w, size, o = 1, v }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    {v
      ? 'Again AB = AC, but now ∠A = 50°. Point P is inside, with PB = PC and ∠BPC = 90°. What is ∠APB?'
      : 'In triangle ABC, AB = AC and ∠A = 40°. Point P is inside so that triangle PBC is equilateral. What is the value of x?'}
  </div>
);
const Chips: React.FC<{ x: number; y: number; hi?: number; good?: number; goodAt?: number; o?: number; size?: number }> = ({ x, y, hi = -1, good = -1, goodAt = 1e9, o = 1, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, display: 'flex', flexWrap: 'wrap', gap: 16, opacity: o }}>
      {CHOICES.map((c, i) => {
        const g = i === good ? ease(f, goodAt, 10) > 0.5 : false;
        return (
          <div key={c} style={{ background: g ? C.green : C.card, color: g ? '#fff' : INK, border: `5px solid ${g ? C.green : i === hi ? VIO : C.line}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
const TexRow: React.FC<{ y: number; tex: string; start: number; c?: string; size?: number; out?: number }> = ({ y, tex, start, c = INK, size = 88, out }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: PX, top: y, whiteSpace: 'nowrap', ...rowIn(f, start), ...(out !== undefined && { opacity: rowIn(f, start).opacity as number * (1 - ease(f, out, 8)) }) }}><Tex tex={tex} size={size} color={c} /></div>;
};
/** Equation with an empty box that fills in green at `rev`. */
const BoxEq: React.FC<{ y: number; lhs: string; val: string; start: number; rev: number; size?: number }> = ({ y, lhs, val, start, rev, size = 88 }) => {
  const f = useCurrentFrame(), r = ease(f, rev, 10);
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...rowIn(f, start) }}>
      <Tex tex={lhs} size={size} color={INK} />
      {r < 0.5 ? <div style={{ width: size * 1.7, height: size * 0.9, border: `6px dashed ${C.muted}`, borderRadius: 16 }} /> : <div style={{ opacity: r }}><Tex tex={val} size={size} color={C.green} /></div>}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; c?: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, c = VIO, size = 50, end, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * o, background: C.card, color: INK, border: `5px solid ${c}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 800 }}>{children}</div>;
};
const NoteScale: React.FC<{ a: number; pulse?: number }> = ({ a, pulse = 0 }) => (
  <div style={{ position: 'absolute', left: 60, top: 130, opacity: a, fontSize: 44 + 8 * pulse, fontWeight: 800, color: pulse > 0.2 ? RED : C.muted, whiteSpace: 'nowrap' }}>Not to scale</div>
);
const Reveal: React.FC<{ start: number; x: number; y: number; seed: number }> = ({ start, x, y, seed }) => (
  <>
    <Confetti x={x} y={y} start={start} seed={seed} />
    <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
  </>
);

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = z(scene, 0, 0.3);
  return (
    <>
      <Fig outer={ease(f, 4, 40)} inner={ease(f, t, 28)} pa={ease(f, t + 14, 20)} ang={ease(f, z(scene, 0, 0.62), 10)} fillIn={ease(f, t + 14, 20)} letters={ease(f, t + 20, 12)}>
        <Lab x={505} y={462} t="?" size={84} c={RED} a={ease(f, z(scene, 0, 0.62), 10)} />
      </Fig>
      <Text x={PX} y={340} w={860} size={72} weight={900} style={rowIn(f, z(scene, 0, 0.15))}>One triangle tucked inside another.</Text>
      <Text x={PX} y={560} w={860} size={60} weight={800} color={VIO} style={rowIn(f, z(scene, 0, 0.6))}>How wide is the angle at P?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = z(scene, 1, 0.3), l3 = z(scene, 2, 0.2), l4 = z(scene, 3, 0.5);
  const hi = [0, 1, 2, 3, 4].map((i) => z(scene, 4, 0.08 + 0.18 * i));
  const cur = f < z(scene, 4, 0.02) || f >= z(scene, 4, 1) ? -1 : hi.filter((t) => f >= t).length - 1;
  const lit = (a: number, b: number) => win(f, z(scene, 1, a), z(scene, 1, b));
  return (
    <>
      <Fig outer={1} inner={ease(f, l3, 24)} pa={ease(f, l3 + 14, 16)} ang={ease(f, l4, 10)} fillIn={ease(f, l3 + 14, 16)} tkA={ease(f, l2 + 30, 10)} tkP={ease(f, l3 + 20, 10)} letters={ease(f, z(scene, 0, 0.5), 12)} hl={{ AB: { c: VIO, a: lit(0.1, 0.4) }, AC: { c: VIO, a: lit(0.4, 0.75) } }}>
        <Lab x={560} y={190} t="40°" c={VIO} a={ease(f, l2, 10)} />
        <Lab x={505} y={462} t="x" size={64} c={RED} a={ease(f, l4, 10)} />
      </Fig>
      <Card x={PX} y={110} w={860} size={42} o={ease(f, z(scene, 0, 0.35), 14)} />
      <Chips x={PX} y={500} hi={cur} o={ease(f, z(scene, 0, 0.35), 14)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, z(scene, 0, 0.55), 10), pulse = win(f, z(scene, 1, 0.55), z(scene, 1, 0.95));
  const pulseX = win(f, z(scene, 1, 0.1), z(scene, 1, 0.45));
  return (
    <>
      <Fig tkA={1} tkP={1} fillIn={1} letters={1} ang={1} hl={{ PA: { c: RED, a: pulseX }, PB: { c: RED, a: pulseX } }}>
        <Lab x={560} y={190} t="40°" c={VIO} />
        <Lab x={560} y={562} t="60°" c={C.green} a={a} />
        <Lab x={445} y={766} t="60°" c={C.green} a={ease(f, z(scene, 0, 0.7), 10)} />
        <Lab x={675} y={766} t="60°" c={C.green} a={ease(f, z(scene, 0, 0.85), 10)} />
        <Lab x={505} y={462} t="x" size={64 + 24 * pulseX} c={RED} />
      </Fig>
      <NoteScale a={ease(f, z(scene, 1, 0.5), 10)} pulse={pulse} />
      <Text x={PX} y={250} w={860} size={54} style={rowIn(f, z(scene, 0, 0.05))}>Equilateral: three equal sides, three 60° angles.</Text>
      <Text x={PX} y={470} w={860} size={54} color={RED} style={rowIn(f, z(scene, 1, 0.05))}>We want x, the angle APB.</Text>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig tkA={1} tkP={1} fillIn={1} ang={1}>
      <Lab x={560} y={190} t="40°" c={VIO} />
      <Lab x={505} y={462} t="x" size={64} c={RED} />
    </Fig>
    <NoteScale a={1} />
    <Card x={PX} y={105} w={860} size={36} />
    <Chips x={PX} y={315} size={44} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1430px 480px' }}><Countdown scene={scene} seconds={5} x={1430} y={745} tick={TICK} /></div>
  </>
);

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q1 = z(scene, 0, 0.5), q2 = z(scene, 1, 0.3), v70 = z(scene, 2, 0.55), l4 = z(scene, 3, 0.35);
  const apb = win(f, z(scene, 0, 0.3));
  const baseHl = win(f, z(scene, 1, 0.1), z(scene, 1, 0.8));
  return (
    <>
      <Fig tkA={1} tkP={1} fillIn={1} hl={{ AB: { c: VIO, a: baseHl }, AC: { c: VIO, a: baseHl } }}>
        <Tint ps={[G1.A, G1.B, G1.P]} c={GRN} a={apb} />
        <Lab x={560} y={190} t="40°" c={VIO} />
        <Lab x={400} y={752} t="?" c={VIO} a={win(f, q1, q2)} />
        <Lab x={537} y={352} t="?" c={VIO} a={win(f, q1 + 8, q2)} />
        <Lab x={400} y={752} t="?" c={VIO} a={win(f, q2, v70)} />
        <Lab x={720} y={752} t="?" c={VIO} a={win(f, q2 + 6, v70)} />
        <Lab x={400} y={752} t="70°" c={VIO} a={win(f, v70, l4)} />
        <Lab x={720} y={752} t="70°" c={VIO} a={win(f, v70 + 6)} />
        <Lab x={440} y={755} t="60°" c={C.green} a={win(f, l4)} />
        <Lab x={215} y={690} t="10°" c={RED} a={win(f, l4 + 14)} to={[370, 700]} />
      </Fig>
      <Text x={PX} y={200} w={860} size={50} style={rowIn(f, z(scene, 0, 0.1))}>Triangle APB: find its angles at B and at A.</Text>
      <TexRow y={330} tex="180 - 40 = 140" start={z(scene, 2, 0.15)} />
      <TexRow y={440} tex="140 \div 2 = 70" start={z(scene, 2, 0.55)} c={VIO} />
      <TexRow y={570} tex="70 - 60 = 10" start={l4} c={RED} />
    </>
  );
};

const FOLD = (f: number, a: number, b: number) => 1 - 2 * ease(f, a, b - a);
const Fold: React.FC<{ s: number; o: number }> = ({ s, o }) => (
  <g opacity={o} transform={`translate(560 0) scale(${s} 1) translate(-560 0)`}>
    <Tint ps={[G1.A, G1.P, G1.C]} c={VIO} a={1} op={0.3} />
  </g>
);
const Sol1a: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = z(scene, 1, 0.15), t2 = z(scene, 1, 0.42), t3 = z(scene, 1, 0.7), e = z(scene, 2, 0);
  const fa = z(scene, 2, 0.1), fb = z(scene, 2, 0.5);
  const s = FOLD(f, fa, fb);
  const pair = (a: number, b: number) => win(f, a, b);
  return (
    <>
      <Fig tkA={1} tkP={1} fillIn={1} hl={{ AB: { c: AMB, a: pair(t1, t2) }, AC: { c: AMB, a: pair(t1, t2) }, PB: { c: AMB, a: pair(t2, t3) }, PC: { c: AMB, a: pair(t2, t3) }, PA: { c: AMB, a: pair(t3, e) } }}>
        <Tint ps={[G1.A, G1.B, G1.P]} c={GRN} a={win(f, z(scene, 0, 0.4))} />
        {f < fa ? <Tint ps={[G1.A, G1.P, G1.C]} c={VIO} a={win(f, z(scene, 0, 0.6))} op={0.3} /> : <Fold s={s} o={1 - 0 * s} />}
        <Lab x={560} y={190} t="40°" c={VIO} />
        <Lab x={505} y={352} t="20°" c={GRN} a={win(f, fb + 4)} />
        <Lab x={617} y={352} t="20°" c={VIO} a={win(f, fb + 10)} />
      </Fig>
      <Text x={PX} y={200} w={860} size={50} style={rowIn(f, z(scene, 0, 0.1))}>Compare triangle APB with triangle APC.</Text>
      <Tag x={PX} y={340} start={t1} end={z(scene, 2, 0.02)} c={AMB}>AB = AC</Tag>
      <Tag x={PX} y={440} start={t2} end={z(scene, 2, 0.02)} c={AMB}>PB = PC</Tag>
      <Tag x={PX} y={540} start={t3} end={z(scene, 2, 0.02)} c={AMB}>AP = AP</Tag>
      <Tag x={PX} y={340} start={z(scene, 2, 0.05)} c={VIO} size={54}>mirror twins</Tag>
      <TexRow y={470} tex="40 \div 2 = 20" start={z(scene, 2, 0.7)} c={VIO} />
    </>
  );
};

const Sol1Close: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rev = z(scene, 1, 0.82);
  return (
    <>
      <Fig tkA={1} tkP={1} fillIn={1}>
        <Tint ps={[G1.A, G1.B, G1.P]} c={GRN} a={1} />
        <Lab x={560} y={190} t="40°" c={VIO} a={0.35} />
        <Lab x={215} y={690} t="10°" c={RED} a={ease(f, z(scene, 0, 0.1), 10)} to={[370, 700]} />
        <Lab x={505} y={352} t="20°" c={GRN} a={ease(f, z(scene, 0, 0.25), 10)} />
        <Lab x={505} y={462} t={f >= rev ? '150°' : 'x'} size={f >= rev ? 56 : 64} c={f >= rev ? C.green : RED} a={ease(f, z(scene, 0, 0.4), 10)} />
      </Fig>
      <TexRow y={230} tex="x = 180 - 10 - 20" start={z(scene, 0, 0.5)} size={76} />
      <BoxEq y={350} lhs="x =" val="150^\circ" start={z(scene, 0, 0.7)} rev={rev} />
      <Chips x={PX} y={520} good={3} goodAt={rev} o={ease(f, z(scene, 0, 0.1), 12)} />
      <Reveal start={rev} x={1400} y={420} seed={3} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => z(scene, i, t);
  const slide = ease(f, L(5, 0.1), 40) - ease(f, L(5, 0.55), 40);
  const ay = 238 - 120 * slide;
  const sec = (i: number) => ease(f, L(1, 0.15 + 0.22 * i), 12);
  return (
    <>
      <Fig ay={ay} tkA={1} tkP={1} fillIn={0.4} letters={1}>
        <Lab x={560} y={190 + (ay - 238)} t="40°" c={VIO} a={1 - ease(f, L(4, 0.1), 10)} />
        <Sectors circle={ease(f, L(0, 0.35), 30)} apb={sec(0)} bpc={sec(1)} cpa={sec(2)} />
        <Lab x={560} y={560} t="60°" c={C.green} a={ease(f, L(2, 0.35), 10)} size={48} />
        <Lab x={485} y={455} t="150°" c={VIO} a={ease(f, L(3, 0.45), 10)} size={48} />
        <Lab x={760} y={430} t="150°" c={AMB} a={ease(f, L(3, 0.55), 10)} size={48} to={[625, 440]} />
      </Fig>
      <div style={{ position: 'absolute', left: PX, top: 200, whiteSpace: 'nowrap', ...rowIn(f, L(0, 0.55)) }}><Tex tex="360^\circ" size={110} color={VIO} /></div>
      <TexRow y={350} tex="360 - 60 = 300" start={L(2, 0.5)} />
      <TexRow y={460} tex="300 \div 2 = 150" start={L(3, 0.45)} c={C.green} />
      <Text x={PX} y={600} w={860} size={50} color={VIO} style={rowIn(f, L(4, 0.15))}>The 40° was never used!</Text>
      <Tag x={PX} y={720} start={L(6, 0.35)} c={GRN} size={46}>Many angles meet at one point</Tag>
    </>
  );
};

const TCard: React.FC<{ a: number; b?: number; letter: string; n: string; tex: string; note: string }> = ({ a, b, letter, n, tex, note }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: PX, top: 190, opacity: o }}>
      <div style={{ fontSize: 100, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}><span style={{ color: C.muted, fontSize: 64, marginRight: 20 }}>{letter}</span>{n}</div>
      <div style={{ marginTop: 6, whiteSpace: 'nowrap' }}><Tex tex={tex} size={82} color={INK} /></div>
      <div style={{ fontSize: 48, fontWeight: 700, width: 860, marginTop: 14, color: RED }}>{note}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => z(scene, i, 0), n = (i: number) => z(scene, i + 1, 0);
  const w = (i: number, k = 0.25) => win(f, t(i) + Math.round(k * 20), n(i));
  const twins = win(f, t(3), t(4));
  return (
    <>
      <Fig tkA={1} tkP={1} fillIn={1}>
        <Tint ps={[G1.A, G1.B, G1.P]} c={GRN} a={0.4 * twins} />
        <Lab x={560} y={190} t="40°" c={VIO} a={1 - twins} />
        <Lab x={215} y={690} t="10°" c={RED} a={w(0)} to={[370, 700]} size={56} />
        <Lab x={560} y={190} t="40°" c={RED} a={w(1)} size={64} />
        <Lab x={505} y={352} t="20°" c={GRN} a={twins} />
        <Lab x={617} y={352} t="20°" c={RED} a={twins} />
        <Sectors circle={win(f, t(4) + 10)} spokes={win(f, t(4) + 20, n(4))} />
        <Sectors circle={win(f, t(5))} apb={win(f, t(5) + 10)} bpc={win(f, t(5) + 10)} cpa={win(f, t(5) + 10)} />
        <Lab x={560} y={560} t="60°" c={C.green} a={win(f, t(5) + 14)} size={48} />
        <Lab x={485} y={455} t="wide" c={VIO} a={win(f, t(5) + 24)} size={44} />
        <Lab x={760} y={430} t="wide" c={AMB} a={win(f, t(5) + 24)} size={44} to={[625, 440]} />
      </Fig>
      <TCard a={t(0)} b={n(0)} letter="E" n="160" tex="180 - 20" note="It forgets the 10° at B." />
      <TCard a={t(1)} b={n(1)} letter="C" n="140" tex="180 - 40" note="That is the whole top angle, nothing more." />
      <TCard a={t(2)} b={n(2)} letter="B" n="130" tex="180 - 10 - 40" note="The whole 40° is too much." />
      <Text x={PX} y={250} w={860} size={52} style={{ ...rowIn(f, t(3) + 10), opacity: win(f, t(3) + 10, t(4)) }}>Only half of angle A is in triangle APB.</Text>
      <TCard a={t(4)} letter="A" n="120" tex="360 \div 3" note="The three angles at P are not equal." />
      <Text x={PX} y={540} w={860} size={52} style={rowIn(f, t(5) + 10)}>BPC is only 60°, so the other two are wider.</Text>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VFig o={1} />
      <Card v x={PX} y={130} w={860} size={44} o={ease(f, z(scene, 0, 0.2), 14)} />
    </>
  );
};
const VFig: React.FC<{ o?: number; children?: React.ReactNode; fill?: number; label?: boolean }> = ({ children, fill = 0, label = true }) => {
  const g = G2, [P, B, C2] = [g.P, g.B, g.C];
  const u = (q: Pt): Pt => { const L = Math.hypot(q[0] - P[0], q[1] - P[1]); return [(q[0] - P[0]) / L, (q[1] - P[1]) / L]; };
  const ub = u(B), uc = u(C2), k = 34;
  const m1: Pt = [P[0] + ub[0] * k, P[1] + ub[1] * k], m2: Pt = [m1[0] + uc[0] * k, m1[1] + uc[1] * k], m3: Pt = [P[0] + uc[0] * k, P[1] + uc[1] * k];
  return (
    <Fig g={G2} pa={1} tkP={1} vt fillIn={fill}>
      {label && <Lab x={560} y={245} t="50°" c={VIO} />}
      <polyline points={pts([m1, m2, m3])} stroke={RED} strokeWidth={6} />
      {children}
    </Fig>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig>
      <Lab x={505} y={560} t="?" size={80} c={RED} />
    </VFig>
    <Card v x={PX} y={130} w={860} size={44} />
    <Countdown scene={scene} seconds={5} x={1430} y={640} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => z(scene, i, t);
  const rev = L(2, 0.82), G = G2;
  const xx = (t: string, x: number, y: number, c: string, a: number, to?: Pt) => <Lab x={x} y={y} t={t} c={c} a={a} to={to} />;
  const l4 = L(3, 0.1);
  return (
    <>
      <VFig fill={ease(f, l4, 16)} label={false}>
        <Lab x={560} y={245} t="50°" c={VIO} a={1 - ease(f, L(5, 0.1), 8)} />
        <Sectors g={G} r={100} circle={win(f, L(0, 0.3), l4)} apb={win(f, L(0, 0.5), l4)} bpc={win(f, L(0, 0.5), l4)} cpa={win(f, L(0, 0.5), l4)} />
        {xx('90°', 560, 668, C.green, win(f, L(0, 0.55)))}
        {xx('135°', 480, 585, VIO, win(f, rev - 6, L(5, 0.1) + 400))}
        {xx('135°', 800, 540, AMB, win(f, rev - 6, l4), [620, 570])}
        {xx('45°', 480, 765, C.green, win(f, L(3, 0.3)))}
        {xx('45°', 640, 765, C.green, win(f, L(3, 0.45)))}
        {xx('65°', 180, 720, VIO, win(f, L(4, 0.1)), [316, 770])}
        {xx('20°', 235, 560, RED, win(f, L(4, 0.6)), [392, 650])}
        {xx('25°', 505, 395, GRN, win(f, L(5, 0.3)))}
      </VFig>
      <TexRow y={200} tex="360 - 90 = 270" start={L(0, 0.2)} />
      <BoxEq y={310} lhs="270 \div 2 =" val="135^\circ" start={L(1, 0.3)} rev={rev} />
      <TexRow y={430} tex="(180 - 50) \div 2 = 65" start={L(4, 0.1)} c={VIO} size={76} />
      <TexRow y={540} tex="65 - 45 = 20" start={L(4, 0.45)} c={RED} />
      <TexRow y={650} tex="20 + 25 + 135 = 180" start={L(5, 0.35)} c={C.green} size={72} />
      <Reveal start={rev} x={1500} y={340} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, z(scene, 2, 0), 10);
  const fa = z(scene, 0, 0.3), fb = z(scene, 0, 0.7);
  const c2 = z(scene, 1, 0.1);
  return (
    <>
      <div style={{ opacity: out }}>
        <Fig tkA={1} tkP={1} fillIn={1}>
          <Tint ps={[G1.A, G1.B, G1.P]} c={GRN} a={1} />
          {f < fa ? <Tint ps={[G1.A, G1.P, G1.C]} c={VIO} a={1} op={0.3} /> : <Fold s={FOLD(f, fa, fb)} o={1 - ease(f, c2, 8)} />}
          <Sectors circle={ease(f, c2, 24)} apb={ease(f, c2 + 12, 10)} bpc={ease(f, c2 + 18, 10)} cpa={ease(f, c2 + 24, 10)} />
        </Fig>
        <Tag x={PX} y={260} start={z(scene, 0, 0.1)} c={VIO} size={54}>mirror twins</Tag>
        <Text x={PX} y={380} w={860} size={50} style={rowIn(f, z(scene, 0, 0.5))}>Matching angles are equal.</Text>
        <Tag x={PX} y={540} start={c2} c={GRN} size={54}>around a point: 360°</Tag>
      </div>
      <SignOff start={z(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-b': Sol1b, 'sol1-a': Sol1a, 'sol1-close': Sol1Close,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the off-scale figure, 40° at A, bold x at P. No 60, no circle around P, no 150. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Wide', <span key="s" style={{ color: C.red }}>Is It?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Fig ang={1} vb="250 140 620 700" w={660} h={620} lw={9} letters={0} fillIn={0.9}>
        <Lab x={560} y={176} t="40°" c={VIO} size={84} />
        <Lab x={498} y={470} t="x" c={RED} size={140} />
      </Fig>
    </div>
  </ThumbFrame>
);
