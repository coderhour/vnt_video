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

export const SLUG = '2026-12-24-ae-meets-diagonal-bd';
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

// ---------- geometry (px, y down): the square is 600 px wide ----------
const A: Pt = [240, 770];
const B: Pt = [840, 770];
const Cc: Pt = [840, 170];
const D: Pt = [240, 170];
const EX_OFF = 600; // off-scale picture
const EX_TRUE = 440; // DE = 4 at 50 px per unit
const EX_VAR = 390; // DE = 5 at 30 px per unit
/** E on the top side at x = ex, and F = AE meets BD (BD is the line y = x - 70). */
const geo = (ex: number) => {
  const t = 600 / (360 + ex);
  const E: Pt = [ex, 170];
  const F: Pt = [240 + (ex - 240) * t, 770 - 600 * t];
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
  ex?: number; abf?: number; fde?: number; abd?: number; adf?: number; ae?: number; bd?: number; e?: number; f?: number; l4?: number; l12?: number;
  l4t?: string; l12t?: string; q?: number; ab?: number; k?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ ex = EX_TRUE, abf = 0, fde = 0, abd = 0, adf = 0, ae = 1, bd = 1, e = 1, f = 1, l4 = 1, l12 = 1, l4t = '4', l12t = '12', q = 0, ab = 0, children }) => {
  const { E, F } = geo(ex);
  return (
    <g transform="translate(540 815) scale(0.94) translate(-540 -815)">
      <polygon points={poly([A, B, Cc, D])} fill={C.card} />
      <Tri pts={[A, B, D]} color="#f59f0a" o={abd} fill={0.22} />
      <Tri pts={[A, B, F]} color={GRN} o={abf} fill={0.3} />
      <Tri pts={[A, D, F]} color={PUR} o={adf} fill={0.3} />
      <Tri pts={[F, D, E]} color={PUR} o={fde} fill={0.3} />
      <polygon points={poly([A, B, Cc, D])} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      {ab > 0 && <Seg a={A} b={B} color={GRN} w={18} o={ab} />}
      <Seg a={B} b={D} color={C.ink} w={6} o={bd} />
      <Seg a={A} b={E} color={C.ink} w={6} o={ae} />
      <Dot p={E} color={C.ink} r={10} o={e} />
      <Dot p={F} color={C.ink} r={10} o={f} />
      <Lbl p={[196, 806]} text="A" />
      <Lbl p={[884, 806]} text="B" />
      <Lbl p={[884, 150]} text="C" />
      <Lbl p={[196, 150]} text="D" />
      <Lbl p={sh(E, 0, -42)} text="E" o={e} />
      <Lbl p={sh(F, 52, 4)} text="F" o={f} />
      <Lbl p={[mid(D, E)[0], 128]} text={l4t} color={PUR} o={l4} />
      <Lbl p={[mid(A, B)[0], 815]} text={l12t} color={GRN} o={l12} />
      <Lbl p={mid(mid(A, B), F)} text="?" color={GRN} size={110} o={q} />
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

const CH = ['36', '48', '54', '60', '72'];
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number }> = ({ x, y, start, hl = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => (
        <div key={c} style={{ position: 'absolute', left: x + i * 172, top: y, ...fadeUp(f, start(i), 10), background: i === 2 && hl > 0 ? C.green : C.card, color: i === 2 && hl > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: i === 2 && hl > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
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
      <span style={hi(m[0])}>{v ? <>Now {q('ABCD')} has side {q('20')}, and {q('DE = 5')}.</> : <>Square {q('ABCD')} has side {q('12')}. {q('E')} is on {q('DC')}, {q('DE = 4')}.</>}</span>{' '}
      <span style={hi(m[1])}>{q('AE')} meets diagonal {q('BD')} at {q('F')}.</span>{' '}
      <span style={hi(m[2])}>Area of triangle {q('ABF')}?</span>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.7));
  return (
    <>
      <Stage>
        <Fig ex={EX_OFF} abf={0.55 + 0.45 * p} q={1} l4={0} l12={0} />
      </Stage>
      <Lead y={300} color={C.ink} size={72} start={at(scene, 0, 0.05)}>How much of the square is shaded?</Lead>
      <Chip x={1000} y={520} color={GRN} start={at(scene, 0, 0.5)} size={50}>triangle ABF</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, at(scene, 1, 0.55), 10);
  const l12 = ease(f, at(scene, 1, 0.15), 10);
  const l4 = ease(f, at(scene, 1, 0.75), 10);
  const ae = ease(f, at(scene, 2, 0.35), 14);
  const bd = ease(f, at(scene, 2, 0.1), 14);
  const ff = ease(f, at(scene, 2, 0.75), 10);
  const abf = 0.55 * ease(f, at(scene, 3, 0.3), 10) + 0.35 * pulse(f, at(scene, 3, 0.3), at(scene, 3, 0.8));
  const name = ease(f, at(scene, 0, 0.05), 12);
  return (
    <>
      <Stage>
        <Fig ex={EX_OFF} abf={abf} e={e} f={ff} ae={ae} bd={bd} l4={l4} l12={l12} q={ease(f, at(scene, 3, 0.4), 10)} />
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
        <Fig ex={EX_OFF} abf={0.5} ab={g} l12={1}>
          <Seg a={F} b={[F[0], F[1] + (770 - F[1]) * h]} color={GRN} w={7} o={h} dash="14 12" />
          <Lbl p={[F[0] - 36, mid(F, [F[0], 770])[1]]} text="?" color={GRN} size={64} o={h} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.3)} tex={`\\text{base} = ${cl(GRN, '12')}`} size={64} />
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
        <Fig ex={EX_OFF} abf={0.5} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={340} tick={TICK} />
      <Text x={1440} y={600} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>Area of triangle ABF = ?</Text>
      <Chs x={1020} y={670} start={() => 0} />
    </>
  );
};

const SolMatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, at(scene, 0, 0.0), 24);
  const ex = EX_OFF + (EX_TRUE - EX_OFF) * m;
  const { E, F } = geo(EX_TRUE);
  const a1 = ease(f, at(scene, 1, 0.05), 12);
  const a2 = ease(f, at(scene, 1, 0.45), 12);
  const a3 = ease(f, at(scene, 1, 0.75), 12);
  const par = ease(f, at(scene, 1, 0.02), 10);
  const tri1 = ease(f, at(scene, 0, 0.35), 12);
  const tri2 = ease(f, at(scene, 0, 0.6), 12);
  const hl = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.9));
  return (
    <>
      <Stage>
        <Fig ex={ex} fde={tri1} abf={tri2 * 0.9} l4={1 + hl * 0} l12={1}>
          <Par p={mid(D, E)} o={par} />
          <Par p={mid(A, B)} o={par} />
          <Ang v={D} a={E} b={F} r={44} color={C.blue} o={a1 * m} />
          <Ang v={B} a={A} b={F} r={44} color={C.blue} o={a1 * m} />
          <Ang v={E} a={D} b={F} r={44} color={C.amber} o={a2 * m} />
          <Ang v={A} a={B} b={F} r={44} color={C.amber} o={a2 * m} />
          <Ang v={F} a={D} b={E} r={44} color={PINK} o={a3 * m} />
          <Ang v={F} a={B} b={A} r={44} color={PINK} o={a3 * m} />
        </Fig>
      </Stage>
      <Chip x={1000} y={130} color={PUR} start={at(scene, 0, 0.1)} size={40}>now to scale</Chip>
      <Lead y={250} start={at(scene, 0, 0.5)} size={52}>small triangle FDE</Lead>
      <Lead y={330} color={GRN} start={at(scene, 0, 0.7)} size={52}>shaded triangle FBA</Lead>
      <Lead y={430} color={C.ink} start={at(scene, 1, 0.1)} size={50}>same angles, same shape</Lead>
      <Eq y={520} start={at(scene, 2, 0.35)} tex={`${cl(PUR, 'DE = 4')} \\qquad ${cl(GRN, 'AB = 12')}`} size={58} />
      <Chip x={1000} y={640} color={GRN} start={at(scene, 3, 0.3)} size={80}>× 3</Chip>
    </>
  );
};

const SolHeight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { F } = geo(EX_TRUE);
  const cells = [0, 1, 2, 3].map((i) => ease(f, at(scene, 0, 0.35 + i * 0.1), 12));
  const brk = ease(f, at(scene, 1, 0.1), 12);
  const drop = ease(f, at(scene, 2, 0.25), 16);
  return (
    <>
      <Stage>
        <Fig ex={EX_TRUE} fde={1} abf={0.9}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={70} y={170 + i * 150} width={64} height={150} fill={i === 0 ? PUR : GRN} fillOpacity={0.3 * cells[i]} stroke={i === 0 ? PUR : GRN} strokeWidth={5} opacity={cells[i]} />
          ))}
          <Lbl p={[102, 245]} text="1" color={PUR} o={cells[0]} />
          <Lbl p={[102, 545]} text="3" color={GRN} o={cells[1]} />
          <Seg a={[905, 170]} b={[905, 170 + 600 * brk]} color={C.ink} w={6} o={brk} />
          <Lbl p={[948, 470]} text="12" color={C.ink} size={44} o={brk} />
          <Seg a={F} b={[F[0], F[1] + 450 * drop]} color={GRN} w={7} o={drop} dash="14 12" />
          <Lbl p={[F[0] + 34, 545]} text="9" color={GRN} size={56} o={drop} />
        </Fig>
      </Stage>
      <Lead y={110} color={PUR} start={at(scene, 0, 0.1)} size={50}>small: 1 part</Lead>
      <Lead y={190} color={GRN} start={at(scene, 0, 0.3)} size={50}>shaded: 3 parts</Lead>
      <Eq y={320} start={at(scene, 1, 0.45)} tex={`12 \\div 4 = ${cl(C.ink, '3')}`} size={64} />
      <Lead y={450} color={GRN} start={at(scene, 2, 0.1)} size={52}>F is 9 above AB</Lead>
      <Eq y={540} start={at(scene, 2, 0.4)} tex={`3 \\times 3 = ${cl(GRN, '9')}`} size={64} />
    </>
  );
};

const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = ease(f, endOf(scene, 1) - 20, 10);
  return (
    <>
      <Stage>
        <Fig ex={EX_TRUE} abf={0.9} />
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.1)} tex={`\\dfrac{1}{2} \\times 12 \\times 9`} size={64} />
      <Eq y={310} start={at(scene, 0, 0.5)} tex={`= 6 \\times 9 = \\;?`} size={64} out={at(scene, 1, 0.05)} />
      <Eq y={310} start={at(scene, 1, 0.1)} tex={`= 6 \\times 9 = ${cl(GRN, '54')}`} size={64} />
      <Chs x={1020} y={700} start={() => 0} hl={hl} />
      <Answer x={1440} y={520} value="54" start={at(scene, 1, 0.8)} chime={CHIME} />
      <Confetti x={1440} y={520} start={at(scene, 1, 0.8)} seed={3} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { F } = geo(EX_TRUE);
  const abd = ease(f, at(scene, 1, 0.3), 14);
  const split = ease(f, at(scene, 2, 0.3), 14);
  const g = pulse(f, at(scene, 3, 0.15), at(scene, 3, 0.5));
  const a = pulse(f, at(scene, 3, 0.45), at(scene, 3, 0.7));
  const hh = ease(f, at(scene, 3, 0.6), 14);
  const o5 = at(scene, 5, 0);
  return (
    <>
      <Stage>
        <Fig ex={EX_TRUE} abd={abd * (1 - split)} abf={split * 0.9} adf={split * 0.9} l4={0} l12={0}>
          {g > 0 && <Seg a={B} b={F} color={GRN} w={16} o={g} />}
          {g > 0 && <Seg a={F} b={D} color={PUR} w={16} o={g} />}
          <Dot p={A} color={C.amber} r={14 + 10 * a} o={a} />
          <Seg a={A} b={CENTRE} color={C.ink} w={6} o={hh} dash="14 12" />
          <Lbl p={[mid(A, F)[0] + 40, mid(A, F)[1] + 20]} text="" o={0} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.45)} tex={`12 \\times 12 = 144`} size={60} />
      <Eq y={200} start={at(scene, 1, 0.5)} tex={`\\triangle ABD = ${cl('#b87400', '72')}`} size={60} />
      <Lead y={280} color={C.ink} start={at(scene, 2, 0.4)} out={o5} size={46}>AF cuts it in two</Lead>
      <Lead y={345} color={GRN} start={at(scene, 2, 0.55)} out={o5} size={46}>ABF</Lead>
      <Lead y={345} color={PUR} start={at(scene, 2, 0.7)} out={o5} size={46}><span style={{ marginLeft: 150 }}>ADF</span></Lead>
      <Lead y={415} color={C.ink} start={at(scene, 3, 0.55)} out={o5} size={46}>same height from A</Lead>
      <Eq y={485 - 195 * ease(f, o5, 14)} start={at(scene, 4, 0.4)} tex={`${cl(GRN, 'BF')} : ${cl(PUR, 'FD')} = 3 : 1`} size={60} />
      <Eq y={390} start={at(scene, 5, 0.1)} tex={`\\dfrac{3}{4} \\text{ of } 72`} size={56} />
      <Eq y={540} start={at(scene, 5, 0.4)} tex={`72 \\div 4 = 18`} size={56} />
      <Eq y={630} start={at(scene, 5, 0.65)} tex={`3 \\times 18 = ${cl(GRN, '54')}`} size={60} />
      <Chip x={1000} y={760} color={PUR} start={at(scene, 6, 0.4)} size={36}>part of a shape you can measure</Chip>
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
  const abd = ease(f, at(scene, 0, 0.5), 12) * (1 - ease(f, at(scene, 1, 0.0), 10));
  const ghost = ease(f, at(scene, 1, 0.45), 12) * (1 - ease(f, at(scene, 2, 0.0), 10));
  const h8 = ease(f, at(scene, 2, 0.4), 12) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const pu4 = pulse(f, at(scene, 3, 0.3), at(scene, 3, 0.8));
  const h10 = ease(f, at(scene, 4, 0.5), 14);
  const gy = CENTRE[1];
  return (
    <>
      <Stage>
        <Fig ex={EX_TRUE} abf={0.9} abd={abd} l4={1 + pu4 * 0} l12={1}>
          {ghost > 0 && (
            <g opacity={ghost}>
              <circle cx={CENTRE[0]} cy={gy} r={20} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="8 7" />
              <Seg a={CENTRE} b={[CENTRE[0], 770]} color={RED} w={6} dash="14 12" />
              <Lbl p={[CENTRE[0] + 46, 620]} text="6" color={RED} size={56} />
            </g>
          )}
          {pu4 > 0 && <Dot p={mid(D, geo(EX_TRUE).E)} color={PUR} r={12 + 12 * pu4} o={pu4} />}
          {h10 > 0 && <Seg a={[F[0] + 90, 770]} b={[F[0] + 90, 770 - 500 * h10]} color={RED} w={6} dash="14 12" o={h10} />}
          {h10 > 0 && <Lbl p={[F[0] + 144, 560]} text="10" color={RED} size={56} o={h10} />}
          {h8 > 0 && <Seg a={[F[0] - 90, 770]} b={[F[0] - 90, 770 - 400 * h8]} color={RED} w={6} dash="14 12" o={h8} />}
          {h8 > 0 && <Lbl p={[F[0] - 46, 600]} text="8" color={RED} size={56} o={h8} />}
        </Fig>
      </Stage>
      <TrapCard y={110} num="72" note="all of triangle ABD" start={at(scene, 0, 0.1)} cross={ease(f, at(scene, 0, 0.8), 10)} />
      <TrapCard y={260} num="36" note="F in the middle: height 6" start={at(scene, 1, 0.1)} cross={ease(f, at(scene, 1, 0.8), 10)} />
      <TrapCard y={410} num="48" note="12 − 4 = 8 as the height" start={at(scene, 2, 0.1)} cross={ease(f, at(scene, 3, 0.8), 10)} />
      <TrapCard y={560} num="60" note="needs height 10" start={at(scene, 4, 0.1)} cross={ease(f, at(scene, 4, 0.8), 10)} />
    </>
  );
};

const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { E, F } = geo(EX_VAR);
  const ae = ease(f, at(scene, 1, 0.1), 14);
  return (
    <>
      <Stage>
        <Fig ex={EX_VAR} abf={ease(f, at(scene, 1, 0.5), 12) * 0.8} ae={ae} f={ae} l4={1} l4t="5" l12t="20" />
        <Dot p={E} color={C.ink} r={0} />
        <Dot p={F} color={C.ink} r={0} />
      </Stage>
      <QCard f={f} m={[at(scene, 0, 0.1), at(scene, 1, 0.1), at(scene, 1, 0.6)]} v />
      <Chip x={1000} y={440} color={PUR} start={at(scene, 1, 0.7)} size={44}>Area of ABF = ?</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig ex={EX_VAR} abf={0.5} l4t="5" l12t="20" />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={340} tick={TICK} />
      <Text x={1440} y={600} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>Area of triangle ABF = ?</Text>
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
        <Fig ex={EX_VAR} fde={1} abf={0.9} l4t="5" l12t="20">
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={70} y={170 + i * 120} width={64} height={120} fill={i === 0 ? PUR : GRN} fillOpacity={0.3 * cells[i]} stroke={i === 0 ? PUR : GRN} strokeWidth={5} opacity={cells[i]} />
          ))}
          <Seg a={F} b={[F[0], F[1] + 480 * drop]} color={GRN} w={7} o={drop} dash="14 12" />
          <Lbl p={[F[0] + 44, 530]} text="16" color={GRN} size={56} o={drop} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.15)} tex={`${cl(PUR, '5')} : ${cl(GRN, '20')} = 1 : 4`} size={62} />
      <Lead y={210} color={C.ink} start={at(scene, 0, 0.6)} size={46}>1 + 4 = 5 parts</Lead>
      <Eq y={310} start={at(scene, 1, 0.1)} tex={`20 \\div 5 = 4`} size={62} />
      <Eq y={400} start={at(scene, 1, 0.55)} tex={`\\text{height} = 4 \\times 4 = 16`} size={62} />
      <Eq y={520} start={at(scene, 2, 0.15)} tex={`\\dfrac{1}{2} \\times 20 \\times 16 = \\;?`} size={62} out={at(scene, 3, 0.05)} />
      <Eq y={520} start={at(scene, 3, 0.1)} tex={`\\dfrac{1}{2} \\times 20 \\times 16 = ${cl(GRN, '160')}`} size={62} />
      <Answer x={1440} y={740} value="160" start={at(scene, 3, 0.8)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // last line: E slides along the top, F follows on BD (no area readout)
  const s = ease(f, at(scene, 2, 0.05), 90);
  const ex = EX_TRUE + 160 * Math.sin(s * Math.PI);
  const slide = at(scene, 2, 0) <= f;
  const cells = [0, 1, 2, 3].map((i) => ease(f, at(scene, 1, 0.3 + i * 0.1), 12));
  const { E, F } = geo(slide ? ex : EX_TRUE);
  return (
    <>
      <Stage>
        <Fig ex={slide ? ex : EX_TRUE} fde={ease(f, at(scene, 0, 0.3), 12)} abf={ease(f, at(scene, 0, 0.5), 12) * 0.9} l4={slide ? 0 : 1} l12={slide ? 0 : 1}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={70} y={170 + i * 150} width={64} height={150} fill={i === 0 ? PUR : GRN} fillOpacity={0.3 * cells[i]} stroke={i === 0 ? PUR : GRN} strokeWidth={5} opacity={cells[i] * (slide ? 0 : 1)} />
          ))}
          {slide && <Dot p={E} color={PUR} r={14} />}
          {slide && <Dot p={F} color={GRN} r={14} />}
        </Fig>
      </Stage>
      <Lead y={150} color={PUR} start={at(scene, 0, 0.3)} size={56}>two triangles, same shape</Lead>
      <Lead y={260} color={GRN} start={at(scene, 1, 0.1)} size={52}>compare the parallel sides</Lead>
      <Lead y={350} color={C.ink} start={at(scene, 1, 0.5)} size={52}>and you know how high F is</Lead>
      <Chip x={1000} y={480} color={PUR} start={at(scene, 2, 0.1)} out={at(scene, 2, 0.55)} size={44}>move E along the top!</Chip>
      <SignOff start={at(scene, 2, 0.62)} text="Now go try it on your own square!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.7)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-match': SolMatch,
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

// YouTube thumbnail (`<slug>-thumb`): off-scale square, both lines, shaded ABF with "?", only 4 and 12.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Where</span>, <span key="b">does F</span>, <span key="c" style={{ color: RED }}>land?</span>]}>
    <svg viewBox="150 60 800 820" style={{ width: '100%', height: '100%' }}>
      <Fig ex={EX_OFF} abf={0.8} q={1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
