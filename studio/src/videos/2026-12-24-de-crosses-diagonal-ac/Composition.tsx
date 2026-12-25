import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-de-crosses-diagonal-ac';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const PUR = C.violet;
const RED = C.red;
const PINK = '#e11d9a';
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const sh = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const poly = (ps: Pt[]) => ps.map((q) => q.join(',')).join(' ');
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

// ---------- geometry (px, y down): the square is 600 px wide, A top left ----------
const A: Pt = [240, 170];
const B: Pt = [840, 170];
const Cc: Pt = [840, 770];
const D: Pt = [240, 770];
const EX_OFF = 630; // off-scale picture (AE looks like 6.5)
const EX_TRUE = 440; // AE = 4 at 50 px per unit
const EX_VAR = 640; // AE = 10 at 40 px per unit
/** E on the top side at x = ex, F = DE meets AC (AC is y = x - 70). */
const geo = (ex: number) => {
  const s = 600 / (360 + ex);
  const E: Pt = [ex, 170];
  const F: Pt = [240 + (ex - 240) * s, 770 - 600 * s];
  return { E, F };
};
const CENTRE: Pt = [540, 470];

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

const Tri: React.FC<{ pts: Pt[]; color: string; o: number; fill?: number }> = ({ pts, color, o, fill = 0.25 }) =>
  o <= 0 ? null : <polygon points={poly(pts)} fill={color} fillOpacity={fill * o} stroke={color} strokeOpacity={o} strokeWidth={5} strokeLinejoin="round" />;

/** Angle arc at v between the rays to a and b. */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o: number }> = ({ v, a, b, r = 46, color, o }) => {
  if (o <= 0) return null;
  const u1 = unit(v, a);
  const u2 = unit(v, b);
  const p0: Pt = [v[0] + u1[0] * r, v[1] + u1[1] * r];
  const p1: Pt = [v[0] + u2[0] * r, v[1] + u2[1] * r];
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  return <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${sweep} ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" opacity={o} />;
};

/** Parallel chevron(s) on a horizontal segment. */
const Par: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : <path d={`M ${p[0] - 8} ${p[1] - 18} L ${p[0] + 10} ${p[1]} L ${p[0] - 8} ${p[1] + 18} M ${p[0] - 28} ${p[1] - 18} L ${p[0] - 10} ${p[1]} L ${p[0] - 28} ${p[1] + 18}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

type FigP = {
  ex?: number; aef?: number; cdf?: number; aed?: number; adf?: number; ae?: number; de?: number; e?: number; f?: number; l4?: number; l12?: number;
  l4t?: string; l12t?: string; q?: number; ab?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ ex = EX_TRUE, aef = 0, cdf = 0, aed = 0, adf = 0, ae = 1, de = 1, e = 1, f = 1, l4 = 1, l12 = 1, l4t = '4', l12t = '12', q = 0, ab = 0, children }) => {
  const { E, F } = geo(ex);
  const cen: Pt = [(A[0] + E[0] + F[0]) / 3, (A[1] + E[1] + F[1]) / 3 + 6];
  return (
    <g transform="translate(540 815) scale(0.94) translate(-540 -815)">
      <polygon points={poly([A, B, Cc, D])} fill={C.card} />
      <Tri pts={[A, E, D]} color="#f59f0a" o={aed} fill={0.22} />
      <Tri pts={[A, E, F]} color={GRN} o={aef} fill={0.3} />
      <Tri pts={[Cc, D, F]} color={PUR} o={cdf} fill={0.3} />
      <Tri pts={[A, D, F]} color={PUR} o={adf} fill={0.3} />
      <polygon points={poly([A, B, Cc, D])} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {ab > 0 && <Seg a={A} b={E} color={GRN} w={18} o={ab} />}
      <Seg a={A} b={Cc} color={C.ink} w={6} o={1} />
      <Seg a={D} b={E} color={C.ink} w={6} o={de} />
      <Dot p={E} color={C.ink} r={10} o={e} />
      <Dot p={F} color={C.ink} r={10} o={f} />
      <Lbl p={[196, 150]} text="A" />
      <Lbl p={[884, 150]} text="B" />
      <Lbl p={[884, 806]} text="C" />
      <Lbl p={[196, 806]} text="D" />
      <Lbl p={sh(E, 0, -42)} text="E" o={e} />
      <Lbl p={sh(F, 52, 6)} text="F" o={f} />
      <Lbl p={[mid(A, E)[0], 128]} text={l4t} color={GRN} o={l4} size={ex > 500 ? 52 : 52} />
      <Lbl p={[mid(D, Cc)[0], 815]} text={l12t} color={PUR} o={l12} />
      <Lbl p={cen} text="?" color={GRN} size={ex > 500 ? 90 : 60} o={q} />
      {children}
    </g>
  );
};

// ---------- right-panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; out?: number }> = ({ y, tex, start, x = 1020, size = 56, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Lead: React.FC<{ y: number; color?: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ y, color = PUR, start, out, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <Text x={1000} y={y} w={860} size={size} weight={900} color={color} style={{ ...s, opacity: o }}>{children}</Text>;
};

const Chip: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 42, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)), fontSize: size }}>
      {children}
    </Pill>
  );
};

const CH = ['4', '6', '8', '9', '12'];
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number }> = ({ x, y, start, hl = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => (
        <div key={c} style={{ position: 'absolute', left: x + i * 172, top: y, ...fadeUp(f, start(i), 10), background: i === 1 && hl > 0 ? C.green : C.card, color: i === 1 && hl > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: i === 1 && hl > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </>
  );
};

const QCard: React.FC<{ f: number; m: number[]; v?: boolean }> = ({ f, m, v }) => {
  const q = (s: string) => <Tex tex={s} size={40} />;
  const hi = (on: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' });
  return (
    <div style={{ position: 'absolute', left: 1000, top: 90, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 40, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
      <span style={hi(m[0])}>{v ? <>Now {q('ABCD')} has side {q('15')}, and {q('AE = 10')}.</> : <>Square {q('ABCD')} has side {q('12')}. {q('E')} is on {q('AB')}, {q('AE = 4')}.</>}</span>{' '}
      <span style={hi(m[1])}>{q('DE')} crosses diagonal {q('AC')} at {q('F')}.</span>{' '}
      <span style={hi(m[2])}>Area of triangle {q('AEF')}?</span>
    </div>
  );
};

/** Vertical strip of parts right of the square: top n1 cells green, the rest purple. */
const Strip: React.FC<{ n1: number; n2: number; cells: number[] }> = ({ n1, n2, cells }) => {
  const h = 600 / (n1 + n2);
  return (
    <>
      {Array.from({ length: n1 + n2 }, (_, i) => (
        <rect key={i} x={905} y={170 + i * h} width={64} height={h} fill={i < n1 ? GRN : PUR} fillOpacity={0.3 * cells[i]} stroke={i < n1 ? GRN : PUR} strokeWidth={5} opacity={cells[i]} />
      ))}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.7));
  return (
    <>
      <Stage>
        <Fig ex={EX_OFF} aef={0.55 + 0.45 * p} q={1} />
      </Stage>
      <Lead y={300} color={C.ink} size={72} start={at(scene, 0, 0.05)}>How big is the shaded corner?</Lead>
      <Chip x={1000} y={520} color={GRN} start={at(scene, 0, 0.5)} size={50}>triangle AEF</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, at(scene, 1, 0.55), 10);
  const l12 = ease(f, at(scene, 1, 0.15), 10);
  const l4 = ease(f, at(scene, 1, 0.75), 10);
  const de = ease(f, at(scene, 2, 0.1), 14);
  const ff = ease(f, at(scene, 2, 0.75), 10);
  const aef = 0.55 * ease(f, at(scene, 3, 0.3), 10) + 0.35 * pulse(f, at(scene, 3, 0.3), at(scene, 3, 0.8));
  const name = ease(f, at(scene, 0, 0.05), 12);
  return (
    <>
      <Stage>
        <Fig ex={EX_OFF} aef={aef} e={e} f={ff} ae={1} de={de} l4={l4} l12={l12} q={ease(f, at(scene, 3, 0.4), 10)} />
      </Stage>
      <QCard f={f} m={[at(scene, 1, 0.1), at(scene, 2, 0.1), at(scene, 3, 0.1)]} />
      <Chs x={1020} y={440} start={(i) => at(scene, 4, 0.12 + i * 0.15)} />
      <div style={{ position: 'absolute', left: 1000, top: 660, width: 880, textAlign: 'center', opacity: name }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 80, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: -4 }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { F } = geo(EX_OFF);
  const g = ease(f, at(scene, 0, 0.35), 12);
  const h = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <Stage>
        <Fig ex={EX_OFF} aef={0.5} ab={g} l12={1}>
          <Seg a={[F[0], 170]} b={[F[0], 170 + (F[1] - 170) * h]} color={GRN} w={7} o={h} dash="14 12" />
          <Lbl p={[F[0] - 36, mid([F[0], 170], F)[1]]} text="?" color={GRN} size={64} o={h} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.3)} tex={`\\text{base} = ${cl(GRN, '4')}`} size={64} />
      <Eq y={260} start={at(scene, 1, 0.1)} tex={`\\text{height} = ${cl(GRN, '?')}`} size={64} />
      <Chip x={1000} y={400} color={RED} start={at(scene, 1, 0.55)} size={44}>not drawn to scale</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig ex={EX_OFF} aef={0.5} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={340} tick={TICK} />
      <Text x={1440} y={600} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>Area of triangle AEF = ?</Text>
      <Chs x={1020} y={670} start={() => 0} />
    </>
  );
};

const SolBowtie: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, at(scene, 0, 0.0), 24);
  const ex = EX_OFF + (EX_TRUE - EX_OFF) * m;
  const { E, F } = geo(EX_TRUE);
  const a1 = ease(f, at(scene, 2, 0.05), 12);
  const a2 = ease(f, at(scene, 2, 0.4), 12);
  const a3 = ease(f, at(scene, 2, 0.7), 12);
  const par = ease(f, at(scene, 1, 0.45), 10);
  const t1 = ease(f, at(scene, 0, 0.35), 12);
  const t2 = ease(f, at(scene, 0, 0.6), 12);
  return (
    <>
      <Stage>
        <Fig ex={ex} aef={t1 * 0.9} cdf={t2 * 0.9} l4={1} l12={1}>
          <Par p={mid(A, E)} o={par} />
          <Par p={mid(D, Cc)} o={par} />
          <Ang v={E} a={A} b={F} r={44} color={C.blue} o={a1 * m} />
          <Ang v={D} a={Cc} b={F} r={44} color={C.blue} o={a1 * m} />
          <Ang v={A} a={E} b={F} r={44} color={C.amber} o={a2 * m} />
          <Ang v={Cc} a={D} b={F} r={44} color={C.amber} o={a2 * m} />
          <Ang v={F} a={A} b={E} r={44} color={PINK} o={a3 * m} />
          <Ang v={F} a={Cc} b={D} r={44} color={PINK} o={a3 * m} />
        </Fig>
      </Stage>
      <Chip x={1000} y={130} color={PUR} start={at(scene, 0, 0.1)} size={40}>now to scale</Chip>
      <Lead y={250} color={GRN} start={at(scene, 0, 0.45)} size={52}>shaded triangle AEF</Lead>
      <Lead y={330} start={at(scene, 0, 0.7)} size={52}>bottom triangle CDF</Lead>
      <Lead y={430} color={C.ink} start={at(scene, 2, 0.1)} size={50}>same angles, same shape</Lead>
      <Eq y={520} start={at(scene, 3, 0.2)} tex={`${cl(GRN, 'AE = 4')} \\qquad ${cl(PUR, 'CD = 12')}`} size={58} />
      <Chip x={1000} y={640} color={GRN} start={at(scene, 3, 0.55)} size={80}>× 3</Chip>
    </>
  );
};

const SolHeight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { F } = geo(EX_TRUE);
  const cells = [0, 1, 2, 3].map((i) => ease(f, at(scene, 0, 0.35 + i * 0.1), 12));
  const brk = ease(f, at(scene, 1, 0.1), 12);
  const drop = ease(f, at(scene, 3, 0.3), 16);
  return (
    <>
      <Stage>
        <Fig ex={EX_TRUE} aef={0.9} cdf={0.9} l12={1}>
          <Strip n1={1} n2={3} cells={cells} />
          <Lbl p={[937, 245]} text="1" color={GRN} o={cells[0]} />
          <Lbl p={[937, 545]} text="3" color={PUR} o={cells[1]} />
          <Seg a={[165, 170]} b={[165, 170 + 600 * brk]} color={C.ink} w={6} o={brk} />
          <Lbl p={[110, 470]} text="12" color={C.ink} size={44} o={brk} />
          <Seg a={[F[0], 170]} b={[F[0], 170 + 150 * drop]} color={GRN} w={7} o={drop} dash="14 12" />
          <Lbl p={[F[0] - 34, 245]} text="3" color={GRN} size={56} o={drop} />
        </Fig>
      </Stage>
      <Lead y={110} color={GRN} start={at(scene, 0, 0.1)} size={50}>top height: 1 part</Lead>
      <Lead y={190} color={PUR} start={at(scene, 0, 0.3)} size={50}>bottom height: 3 parts</Lead>
      <Eq y={290} start={at(scene, 2, 0.15)} tex={`1 + 3 = 4 \\text{ parts}`} size={60} />
      <Eq y={390} start={at(scene, 2, 0.5)} tex={`12 \\div 4 = ${cl(C.ink, '3')}`} size={64} />
      <Lead y={510} color={GRN} start={at(scene, 3, 0.1)} size={52}>F is 3 below the top</Lead>
    </>
  );
};

const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = ease(f, endOf(scene, 1) - 20, 10);
  return (
    <>
      <Stage>
        <Fig ex={EX_TRUE} aef={0.9} />
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.1)} tex={`\\dfrac{1}{2} \\times 4 \\times 3`} size={64} />
      <Eq y={310} start={at(scene, 0, 0.5)} tex={`= \\;?`} size={64} out={at(scene, 1, 0.05)} />
      <Eq y={310} start={at(scene, 1, 0.1)} tex={`= ${cl(GRN, '6')}`} size={64} />
      <Chs x={1020} y={700} start={() => 0} hl={hl} />
      <Answer x={1440} y={520} value="6" start={at(scene, 1, 0.8)} chime={CHIME} />
      <Confetti x={1440} y={520} start={at(scene, 1, 0.8)} seed={3} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { E, F } = geo(EX_TRUE);
  const d0 = ease(f, at(scene, 0, 0.4), 14);
  const aed = ease(f, at(scene, 1, 0.5), 14);
  const cut = ease(f, at(scene, 1, 0.7), 14);
  const g1 = pulse(f, at(scene, 2, 0.15), at(scene, 2, 0.6));
  const g2 = pulse(f, at(scene, 3, 0.15), at(scene, 3, 0.6));
  const o6 = at(scene, 6, 0);
  const lab = (n: number, y: number, tex: string, start: number) => <Eq y={y} start={start} tex={tex} size={52} out={n === 0 ? undefined : o6} />;
  return (
    <>
      <Stage>
        <Fig ex={EX_TRUE} aed={aed * 0.5} aef={cut * 0.9} adf={cut * 0.9} l4={1} l12={1}>
          <Seg a={F} b={[F[0], 170]} color={C.ink} w={6} dash="14 12" o={d0} />
          <Seg a={F} b={[240, F[1]]} color={C.ink} w={6} dash="14 12" o={d0} />
          <Seg a={[F[0] + 8, 245]} b={[F[0] + 62, 245]} color={C.ink} w={3} o={ease(f, at(scene, 1, 0.1), 10)} />
          <Lbl p={[F[0] + 90, 245]} text="h" color={C.ink} size={56} o={ease(f, at(scene, 1, 0.1), 10)} />
          <Lbl p={[185, 470]} text="12" color={PUR} size={52} o={ease(f, at(scene, 3, 0.15), 10)} />
          <Lbl p={[315, F[1] - 30]} text="h" color={C.ink} size={56} o={ease(f, at(scene, 1, 0.1), 10)} />
          <Seg a={A} b={F} color={C.amber} w={9} o={cut} />
          <Lbl p={[(A[0] + E[0] + F[0]) / 3, 205]} text="2h" color={GRN} size={44} o={ease(f, at(scene, 2, 0.6), 10)} />
          <Lbl p={[298, 430]} text="6h" color={PUR} size={56} o={ease(f, at(scene, 3, 0.6), 10)} />
          {g1 > 0 && <Seg a={A} b={E} color={GRN} w={16} o={g1} />}
          {g2 > 0 && <Seg a={A} b={D} color={PUR} w={16} o={g2} />}
        </Fig>
      </Stage>
      {lab(1, 90, `\\text{top} = \\text{left} = h`, at(scene, 1, 0.1))}
      {lab(1, 155, `\\triangle AEF = \\dfrac{1}{2} \\times 4 \\times h = ${cl(GRN, '2h')}`, at(scene, 2, 0.4))}
      {lab(1, 300, `\\triangle ADF = \\dfrac{1}{2} \\times 12 \\times h = ${cl(PUR, '6h')}`, at(scene, 3, 0.4))}
      {lab(1, 445, `2h + 6h = 8h`, at(scene, 4, 0.1))}
      {lab(1, 520, `\\triangle AED = \\dfrac{1}{2} \\times 4 \\times 12 = 24`, at(scene, 4, 0.55))}
      {lab(1, 665, `8h = 24, \\; h = 3`, at(scene, 5, 0.1))}
      {lab(1, 745, `2h = 2 \\times 3 = ${cl(GRN, '6')}`, at(scene, 5, 0.6))}
      <Lead y={300} color={GRN} start={at(scene, 6, 0.3)} size={56}>F is on the diagonal</Lead>
      <Lead y={390} color={C.ink} start={at(scene, 6, 0.5)} size={48}>so its two distances are equal</Lead>
    </>
  );
};

const TrapCard: React.FC<{ y: number; num: string; note: string; start: number; cross?: number }> = ({ y, num, note, start, cross = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 880, height: 128, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px', background: C.card, borderRadius: 26, border: `6px solid ${cross > 0 ? RED : C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 80, fontWeight: 900, color: RED, width: 130, position: 'relative' }}>
        {num}
        {cross > 0 && <div style={{ position: 'absolute', left: -6, right: 0, top: 46, height: 10, background: RED, borderRadius: 5, transform: `scaleX(${cross})`, transformOrigin: 'left' }} />}
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{note}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { F } = geo(EX_TRUE);
  const h4 = ease(f, at(scene, 0, 0.5), 12) * (1 - ease(f, at(scene, 2, 0.0), 10));
  const strip = ease(f, at(scene, 1, 0.1), 12) * (1 - ease(f, at(scene, 2, 0.0), 10));
  const ghost = ease(f, at(scene, 2, 0.45), 12) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const h9 = ease(f, at(scene, 3, 0.5), 14) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const h2 = ease(f, at(scene, 4, 0.5), 14);
  const cells = [strip, strip, strip, strip];
  return (
    <>
      <Stage>
        <Fig ex={EX_TRUE} aef={0.9}>
          <Strip n1={1} n2={3} cells={cells} />
          {h4 > 0 && <Seg a={[540, 170]} b={[540, 170 + 200 * h4]} color={RED} w={6} dash="14 12" o={h4} />}
          {h4 > 0 && <Lbl p={[590, 270]} text="4" color={RED} size={56} o={h4} />}
          {ghost > 0 && (
            <g opacity={ghost}>
              <circle cx={CENTRE[0]} cy={CENTRE[1]} r={20} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="8 7" />
              <Seg a={[CENTRE[0], 170]} b={CENTRE} color={RED} w={6} dash="14 12" />
              <Lbl p={[CENTRE[0] + 46, 320]} text="6" color={RED} size={56} />
            </g>
          )}
          {h9 > 0 && <Seg a={F} b={[F[0], F[1] + 450 * h9]} color={RED} w={6} dash="14 12" o={h9} />}
          {h9 > 0 && <Lbl p={[F[0] + 40, 560]} text="9" color={RED} size={56} o={h9} />}
          {h2 > 0 && <Seg a={[540, 170]} b={[540, 170 + 100 * h2]} color={RED} w={6} dash="14 12" o={h2} />}
          {h2 > 0 && <Lbl p={[590, 220]} text="2" color={RED} size={56} o={h2} />}
        </Fig>
      </Stage>
      <TrapCard y={110} num="8" note="height 4, not 3" start={at(scene, 0, 0.1)} cross={ease(f, at(scene, 0, 0.8), 10)} />
      <TrapCard y={260} num="12" note="F halfway: height 6" start={at(scene, 2, 0.1)} cross={ease(f, at(scene, 2, 0.8), 10)} />
      <TrapCard y={410} num="9" note="the bottom height" start={at(scene, 3, 0.1)} cross={ease(f, at(scene, 3, 0.8), 10)} />
      <TrapCard y={560} num="4" note="needs height 2" start={at(scene, 4, 0.1)} cross={ease(f, at(scene, 4, 0.8), 10)} />
      <Eq y={720} start={at(scene, 1, 0.1)} out={at(scene, 2, 0)} tex={`\\text{height: } 12 \\div 4 \\text{, not } ${cl(RED, '12 \\div 3')}`} size={52} />
    </>
  );
};

const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ae = ease(f, at(scene, 1, 0.1), 14);
  return (
    <>
      <Stage>
        <Fig ex={EX_VAR} aef={ease(f, at(scene, 1, 0.5), 12) * 0.8} de={ae} f={ae} l4t="10" l12t="15" />
      </Stage>
      <QCard f={f} m={[at(scene, 0, 0.1), at(scene, 1, 0.1), at(scene, 1, 0.6)]} v />
      <Chip x={1000} y={440} color={PUR} start={at(scene, 1, 0.7)} size={44}>Area of AEF = ?</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig ex={EX_VAR} aef={0.5} l4t="10" l12t="15" />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={340} tick={TICK} />
      <Text x={1440} y={600} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>Area of triangle AEF = ?</Text>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { F } = geo(EX_VAR);
  const cells = [0, 1, 2, 3, 4].map((i) => ease(f, at(scene, 0, 0.55 + i * 0.07), 12));
  const drop = ease(f, at(scene, 1, 0.5), 16);
  return (
    <>
      <Stage>
        <Fig ex={EX_VAR} aef={0.9} cdf={0.9} l4t="10" l12t="15">
          <Strip n1={2} n2={3} cells={cells} />
          <Seg a={[F[0], 170]} b={[F[0], 170 + (F[1] - 170) * drop]} color={GRN} w={7} o={drop} dash="14 12" />
          <Lbl p={[F[0] - 44, 290]} text="6" color={GRN} size={56} o={drop} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.15)} tex={`${cl(GRN, '10')} : ${cl(PUR, '15')} = 2 : 3`} size={62} />
      <Lead y={210} color={C.ink} start={at(scene, 0, 0.6)} size={46}>2 + 3 = 5 parts</Lead>
      <Eq y={310} start={at(scene, 1, 0.1)} tex={`15 \\div 5 = 3`} size={62} />
      <Eq y={400} start={at(scene, 1, 0.55)} tex={`\\text{height} = 2 \\times 3 = 6`} size={62} />
      <Eq y={520} start={at(scene, 2, 0.15)} tex={`\\dfrac{1}{2} \\times 10 \\times 6 = \\;?`} size={62} out={at(scene, 3, 0.05)} />
      <Eq y={520} start={at(scene, 3, 0.1)} tex={`\\dfrac{1}{2} \\times 10 \\times 6 = ${cl(GRN, '30')}`} size={62} />
      <Answer x={1440} y={800} value="30" start={at(scene, 3, 0.8)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = [0, 1, 2, 3].map((i) => ease(f, at(scene, 1, 0.3 + i * 0.1), 12));
  return (
    <>
      <Stage>
        <Fig ex={EX_TRUE} aef={ease(f, at(scene, 0, 0.3), 12) * 0.9} cdf={ease(f, at(scene, 0, 0.5), 12) * 0.9}>
          <Strip n1={1} n2={3} cells={cells} />
        </Fig>
      </Stage>
      <Lead y={150} color={GRN} start={at(scene, 0, 0.3)} size={56}>parallel sides + crossing lines</Lead>
      <Lead y={260} color={PUR} start={at(scene, 0, 0.6)} size={56}>= a bowtie</Lead>
      <Lead y={370} color={C.ink} start={at(scene, 1, 0.1)} size={52}>compare the parallel sides</Lead>
      <Lead y={460} color={C.ink} start={at(scene, 1, 0.5)} size={52}>and you know the two heights</Lead>
      <SignOff start={at(scene, 2, 0.62)} text="Happy hunting!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.7)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bowtie': SolBowtie,
  'sol1-height': SolHeight,
  'sol1-area': SolArea,
  sol2: Sol2,
  traps: Traps,
  variant: VQ,
  try2: Try2,
  'variant-answer': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): off-scale square, both lines, shaded AEF with "?", only 4 and 12.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Shaded</span>, <span key="b">corner,</span>, <span key="c" style={{ color: RED }}>how big?</span>]}>
    <svg viewBox="150 60 800 820" style={{ width: '100%', height: '100%' }}>
      <Fig ex={EX_OFF} aef={0.8} q={1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
