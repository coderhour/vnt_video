import { staticFile, useCurrentFrame } from 'remotion';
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

export const SLUG = '2026-12-24-drop-onto-diagonal';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const PUR = C.violet;
const RED = C.red;
const AMB = '#d98a00';
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const sh = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const poly = (ps: Pt[]) => ps.map((q) => q.join(',')).join(' ');
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- geometry (px, y down): A at the bottom left, 80 px per unit (variant 32) ----------
const AX = 200;
const AY = 740;
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt };
/** Rectangle w by h (units), E = foot of the perpendicular from B onto AC. */
const geo = (w: number, h: number, s: number): Geo => {
  const t = (w * w) / (w * w + h * h);
  return { A: [AX, AY], B: [AX + w * s, AY], C: [AX + w * s, AY - h * s], D: [AX, AY - h * s], E: [AX + t * w * s, AY - t * h * s] };
};
const OFF = { w: 8, h: 4.6, s: 80 };
const TRUE = { w: 8, h: 6, s: 80 };
const VAR = { w: 20, h: 11.5, s: 32 };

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

/** Little square marking a right angle at v between the rays to a and b. */
const Sq: React.FC<{ v: Pt; a: Pt; b: Pt; k?: number; o: number; color?: string }> = ({ v, a, b, k = 30, o, color = C.ink }) => {
  if (o <= 0) return null;
  const u1 = unit(v, a);
  const u2 = unit(v, b);
  const p: Pt[] = [sh(v, u1[0] * k, u1[1] * k), sh(v, (u1[0] + u2[0]) * k, (u1[1] + u2[1]) * k), sh(v, u2[0] * k, u2[1] * k)];
  return <polyline points={poly(p)} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
};


type FigP = {
  w?: number; h?: number; s?: number;
  abc?: number; aeb?: number; ceb?: number; // tints
  ac?: number; be?: number; sq?: number; sqPulse?: number; e?: number; // drawing progress / opacity
  lw?: string; lh?: string; lwo?: number; lho?: number; // side labels
  q?: number; hlAE?: number; hlEC?: number; hlBE?: number; ecGrey?: number;
  sqB?: number; xl?: number; xr?: number; acl?: string; ael?: string; children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ w = 8, h = 4.6, s = 80, abc = 0, aeb = 0, ceb = 0, ac = 1, be = 1, sq = 1, sqPulse = 0, e = 1, lw = '8', lh = '6', lwo = 1, lho = 1, q = 0, hlAE = 0, hlEC = 0, hlBE = 0, ecGrey = 0, sqB = 0, xl = 0, xr = 0, acl, ael, children }) => {
  const { A, B, C: Cc, D, E } = geo(w, h, s);
  const bend = lerp(B, E, be);
  const nrm: Pt = [-0.6, -0.8];
  return (
    <g>
      <polygon points={poly([A, B, Cc, D])} fill={C.card} />
      <Tri pts={[A, B, Cc]} color={PUR} o={abc} fill={0.18} />
      <Tri pts={[A, E, B]} color={GRN} o={aeb} fill={0.3} />
      <Tri pts={[Cc, E, B]} color={AMB} o={ceb} fill={0.3} />
      <polygon points={poly([A, B, Cc, D])} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <Seg a={A} b={lerp(A, Cc, ac)} color={C.ink} w={6} o={ac} />
      {ecGrey > 0 && <Seg a={E} b={Cc} color="#b6bcc8" w={12} o={ecGrey} />}
      <Seg a={B} b={bend} color={C.ink} w={6} o={be} />
      {hlAE > 0 && <Seg a={A} b={E} color={GRN} w={18} o={hlAE} />}
      {hlEC > 0 && <Seg a={E} b={Cc} color={RED} w={18} o={hlEC} />}
      {hlBE > 0 && <Seg a={B} b={E} color={RED} w={18} o={hlBE} />}
      <Sq v={E} a={A} b={B} o={sq * be} />
      {sqPulse > 0 && <circle cx={E[0] + 8} cy={E[1] + 22} r={22 + 40 * (1 - sqPulse)} fill="none" stroke={RED} strokeWidth={8} opacity={sqPulse} />}
      <Sq v={B} a={A} b={Cc} o={sqB} color={PUR} />
      <Dot p={E} color={C.ink} r={10} o={e * be} />
      <Lbl p={sh(A, -40, 38)} text="A" />
      <Lbl p={sh(B, 44, 38)} text="B" />
      <Lbl p={sh(Cc, 44, -30)} text="C" />
      <Lbl p={sh(D, -44, -30)} text="D" />
      <Lbl p={sh(E, -26, -34)} text="E" o={e * be} />
      <Lbl p={[mid(A, B)[0], AY + 52]} text={lw} color={GRN} o={lwo} />
      <Lbl p={[B[0] + 52, mid(B, Cc)[1]]} text={lh} color={PUR} o={lho} />
      <Lbl p={sh(mid(A, E), nrm[0] * 62, nrm[1] * 62 - 24)} text="?" color={GRN} size={96} o={q} />
      <Lbl p={sh(mid(A, E), nrm[0] * 52, nrm[1] * 52)} text="x" color={GRN} size={72} o={xl} />
      <Lbl p={sh(mid(E, Cc), nrm[0] * 62 - 45, nrm[1] * 62)} text="10 − x" color={AMB} o={xr} />
      {acl && <Lbl p={sh(mid(A, Cc), nrm[0] * 56, nrm[1] * 56)} text={acl} color={PUR} o={1} />}
      {ael && <Lbl p={sh(mid(A, E), nrm[0] * 62, nrm[1] * 62)} text={ael} color={GRN} o={1} />}
      {children}
    </g>
  );
};

// ---------- the two paper copies on the right ----------
const A1: Pt = [990, 400];
const B1: Pt = [1310, 400];
const C1: Pt = [1310, 160];
const A2: Pt = [1530, 400];
const E2: Pt = [1786, 400];
const B2: Pt = [1786, 208];
const Copies: React.FC<{ slide: number; sqs?: number; ang?: number; hyp?: number; legs?: number; children?: React.ReactNode }> = ({ slide, sqs = 0, ang = 0, hyp = 0, legs = 0, children }) => (
  <g opacity={slide} transform={`translate(${-70 * (1 - slide)} 0)`}>
    <Tri pts={[A1, B1, C1]} color={PUR} o={1} fill={0.22} />
    <Tri pts={[A2, E2, B2]} color={GRN} o={1} fill={0.3} />
    <Sq v={B1} a={A1} b={C1} o={sqs} color={PUR} />
    <Sq v={E2} a={A2} b={B2} o={sqs} color={GRN} />
    <Ang v={A1} a={B1} b={C1} r={70} color={RED} o={ang} />
    <Ang v={A2} a={E2} b={B2} r={70} color={RED} o={ang} />
    {legs > 0 && <Seg a={A1} b={B1} color={GRN} w={16} o={legs} />}
    {legs > 0 && <Seg a={A2} b={E2} color={GRN} w={16} o={legs} />}
    <Lbl p={sh(A1, -34, 36)} text="A" />
    <Lbl p={sh(B1, 38, 36)} text="B" />
    <Lbl p={sh(C1, 40, -24)} text="C" />
    <Lbl p={sh(A2, -34, 36)} text="A" />
    <Lbl p={sh(E2, 38, 36)} text="E" />
    <Lbl p={sh(B2, 40, -24)} text="B" />
    <Lbl p={sh(mid(A1, C1), -34, -46)} text="10" color={PUR} o={hyp} />
    <Lbl p={sh(mid(A2, B2), -34, -46)} text="8" color={GRN} o={hyp} />
    <Lbl p={sh(mid(A1, B1), 0, 56)} text="AB" color={GRN} o={legs} />
    <Lbl p={sh(mid(A2, E2), 0, 56)} text="AE" color={GRN} o={legs} />
    {children}
  </g>
);

// ---------- right-panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; out?: number }> = ({ y, tex, start, x = 1000, size = 56, out }) => {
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

const Lead: React.FC<{ y: number; color?: string; start: number; out?: number; size?: number; x?: number; w?: number; children: React.ReactNode }> = ({ y, color = PUR, start, out, size = 52, x = 1000, w = 860, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <Text x={x} y={y} w={w} size={size} weight={900} color={color} style={{ ...s, opacity: o }}>{children}</Text>;
};

const Chip: React.FC<{ x?: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x = 1000, y, color, start, out, size = 42, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)), fontSize: size }}>
      {children}
    </Pill>
  );
};

const CH = ['3.6', '4.8', '5.4', '6.4', '7.2'];
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number }> = ({ x, y, start, hl = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => (
        <div key={c} style={{ position: 'absolute', left: x + i * 172, top: y, ...fadeUp(f, start(i), 10), background: i === 3 && hl > 0 ? C.green : C.card, color: i === 3 && hl > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 14px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: i === 3 && hl > 0 ? '#fff' : C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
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
      <span style={hi(m[0])}>{v ? <>Now {q('AB = 20')} and {q('BC = 15')}.</> : <>Rectangle {q('ABCD')} has {q('AB = 8')} and {q('BC = 6')}.</>}</span>{' '}
      <span style={hi(m[1])}>{q('E')} is on diagonal {q('AC')}, <span style={{ whiteSpace: 'nowrap', display: 'inline-block' }}>{q('BE \\perp AC')}.</span></span>{' '}
      <span style={hi(m[2])}>{q('AE')} = ?</span>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, at(scene, 0, 0.3), 24);
  return (
    <>
      <Stage>
        <Fig {...OFF} ac={ease(f, 2, 14)} be={drop} lwo={0} lho={0} sq={ease(f, at(scene, 0, 0.7), 8)} e={ease(f, at(scene, 0, 0.7), 8)}>
          <Lbl p={sh(geo(OFF.w, OFF.h, OFF.s).E, -50, 50)} text="?" color={RED} size={96} o={ease(f, at(scene, 0, 0.55), 10)} />
        </Fig>
      </Stage>
      <Lead y={290} color={C.ink} size={72} start={at(scene, 0, 0.05)}>Where does the line land?</Lead>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const name = ease(f, at(scene, 0, 0.05), 12);
  const ac = ease(f, at(scene, 2, 0.05), 14);
  const be = ease(f, at(scene, 2, 0.3), 16);
  const e = ease(f, at(scene, 2, 0.75), 10);
  return (
    <>
      <Stage>
        <Fig {...OFF} lwo={ease(f, at(scene, 1, 0.4), 10)} lho={ease(f, at(scene, 1, 0.75), 10)} ac={ac} be={be} e={e} sq={e} q={ease(f, at(scene, 3, 0.3), 10)} hlAE={0.7 * ease(f, at(scene, 3, 0.3), 10)} />
      </Stage>
      <QCard f={f} m={[at(scene, 1, 0.1), at(scene, 2, 0.1), at(scene, 3, 0.1)]} />
      <Chs x={1000} y={440} start={(i) => at(scene, 4, 0.12 + i * 0.15)} />
      <div style={{ position: 'absolute', left: 1000, top: 660, width: 880, textAlign: 'center', opacity: name }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 80, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: -4 }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.9));
  const l1 = ease(f, at(scene, 1, 0.05), 12);
  return (
    <>
      <Stage>
        <Fig {...OFF} sqPulse={p} hlAE={l1} ecGrey={l1} q={l1} />
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.2)} tex={`BE \\perp AC`} size={64} />
      <Eq y={260} start={at(scene, 1, 0.1)} tex={`${cl(GRN, 'AE')} = \\;?`} size={64} />
      <Chip y={400} color={RED} start={at(scene, 1, 0.75)} size={44}>not drawn to scale</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig {...OFF} q={1} hlAE={0.7} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={340} tick={TICK} />
      <Text x={1440} y={600} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>AE = ?</Text>
      <Chs x={1000} y={700} start={() => 0} />
    </>
  );
};

const SolDiag: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, at(scene, 0, 0.0), 24);
  const h = OFF.h + (TRUE.h - OFF.h) * m;
  const abc = ease(f, at(scene, 0, 0.3), 12);
  const rb = ease(f, at(scene, 0, 0.6), 10);
  return (
    <>
      <Stage>
        <Fig w={TRUE.w} h={h} s={TRUE.s} abc={abc} sqB={rb} lwo={1} lho={1} be={1} acl={ease(f, at(scene, 1, 0.8), 8) > 0 ? '10' : undefined} />
      </Stage>
      <Chip y={90} color={PUR} start={at(scene, 0, 0.1)} size={40}>now drawn to scale</Chip>
      <Lead y={190} color={PUR} start={at(scene, 0, 0.55)} size={52}>right angle at B</Lead>
      <Eq y={300} start={at(scene, 1, 0.15)} tex={`AC^2 = 8^2 + 6^2`} size={60} />
      <Eq y={410} start={at(scene, 1, 0.45)} tex={`= 64 + 36 = 100`} size={60} />
      <Eq y={520} start={at(scene, 1, 0.8)} tex={`AC = ${cl(PUR, '10')}`} size={64} />
    </>
  );
};

const SolShape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, at(scene, 0, 0.2), 18);
  const sqs = ease(f, at(scene, 1, 0.3), 10);
  const ang = ease(f, at(scene, 2, 0.2), 12);
  return (
    <>
      <Stage>
        <Fig {...TRUE} abc={1} aeb={slide} sqB={0} lwo={0} lho={0} />
        <Copies slide={slide} sqs={sqs} ang={ang} />
      </Stage>
      <Chip y={520} color={GRN} start={at(scene, 0, 0.55)} size={38}>AEB, flipped to match ABC</Chip>
      <Lead y={620} color={C.ink} start={at(scene, 2, 0.5)} size={46}>2 matching angles: same shape</Lead>
    </>
  );
};

const SolShrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hyp = ease(f, at(scene, 0, 0.3), 12);
  const arrow = ease(f, at(scene, 1, 0.3), 14);
  const legs = ease(f, at(scene, 2, 0.15), 12);
  const hl = ease(f, at(scene, 5, 0.0), 10);
  return (
    <>
      <Stage>
        <Fig {...TRUE} abc={1} aeb={1} lwo={0} lho={0} hlAE={legs * 0.8} />
        <Copies slide={1} sqs={1} ang={1} hyp={hyp} legs={legs} />
        <Seg a={[1350, 330]} b={[1350 + 150 * arrow, 330]} color={C.ink} w={8} o={arrow} />
        {arrow > 0.9 && <polyline points="1485,306 1512,330 1485,354" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      </Stage>
      <Eq x={1325} y={190} start={at(scene, 1, 0.2)} tex={`\\times \\dfrac{8}{10}`} size={46} />
      <Eq y={525} start={at(scene, 3, 0.15)} tex={`\\dfrac{8}{10} \\times 8 = \\dfrac{64}{10}`} size={54} />
      <Eq x={1375} y={540} start={at(scene, 4, 0.1)} tex={`= ${cl(GRN, '6.4')}`} size={64} />
      <Chs x={1000} y={745} start={() => 0} hl={hl} />
      <Answer x={1720} y={600} value="D" start={at(scene, 5, 0.1)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(TRUE.w, TRUE.h, TRUE.s);
  const tint = ease(f, at(scene, 1, 0.3), 12);
  const be = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.5)) * 0.9;
  const o5 = at(scene, 5, 0);
  const x2 = (t: string, col = '#c3c8d2') => `${cl(col, t)}`;
  return (
    <>
      <Stage>
        <Fig {...TRUE} aeb={tint} ceb={tint} hlBE={be} xl={ease(f, at(scene, 0, 0.3), 10)} xr={ease(f, at(scene, 0, 0.7), 10)} lwo={0} lho={0} />
        <Dot p={g.E} color={C.ink} r={10} />
      </Stage>
      <Eq y={100} start={at(scene, 0, 0.35)} tex={`${cl(GRN, 'AE = x')} \\quad ${cl(AMB, 'EC = 10 - x')}`} size={50} />
      <Eq y={210} start={at(scene, 2, 0.15)} out={o5} tex={`BE^2 = 8^2 - x^2 = 64 - x^2`} size={50} />
      <Eq y={210} start={o5} tex={`BE^2 = 8^2 - x^2 = 64 ${x2('- x^2')}`} size={50} />
      <Eq y={320} start={at(scene, 3, 0.2)} out={at(scene, 4, 0.5)} tex={`BE^2 = 36 - (10 - x)^2`} size={50} />
      <Eq y={320} start={at(scene, 4, 0.55)} out={o5} tex={`BE^2 = 20x - 64 - x^2`} size={50} />
      <Eq y={320} start={o5} tex={`BE^2 = 20x - 64 ${x2('- x^2')}`} size={50} />
      <Eq y={430} start={at(scene, 4, 0.1)} tex={`(10 - x)^2 = 100 - 20x + x^2`} size={50} />
      <Eq y={540} start={at(scene, 5, 0.4)} tex={`64 = 20x - 64`} size={56} />
      <Eq y={650} start={at(scene, 6, 0.15)} tex={`20x = 128`} size={56} />
      <Eq y={760} start={at(scene, 6, 0.55)} tex={`x = ${cl(GRN, '6.4')} \\; ${cl(C.green, '\\checkmark')}`} size={64} />
    </>
  );
};

const TrapCard: React.FC<{ y: number; num: string; note: string; start: number; cross?: number; good?: boolean }> = ({ y, num, note, start, cross = 0, good }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 880, height: 128, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px', background: C.card, borderRadius: 26, border: `6px solid ${cross > 0 ? RED : good ? GRN : C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 76, fontWeight: 900, color: good ? GRN : RED, width: 170, position: 'relative', whiteSpace: 'nowrap' }}>
        {num}
        {cross > 0 && <div style={{ position: 'absolute', left: -6, right: 0, top: 44, height: 10, background: RED, borderRadius: 5, transform: `scaleX(${cross})`, transformOrigin: 'left' }} />}
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{note}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ec = ease(f, at(scene, 0, 0.3), 12) * (1 - ease(f, at(scene, 1, 0.0), 10));
  const be = ease(f, at(scene, 1, 0.3), 12) * (1 - ease(f, at(scene, 2, 0.0), 10));
  const ae = ease(f, at(scene, 2, 0.3), 12);
  return (
    <>
      <Stage>
        <Fig {...TRUE} lwo={0} lho={0} hlEC={ec} hlBE={be} hlAE={ae * 0.8} />
      </Stage>
      <TrapCard y={100} num="3.6" note="6 × 6 ÷ 10 = EC" start={at(scene, 0, 0.1)} cross={ease(f, at(scene, 0, 0.8), 10)} />
      <TrapCard y={250} num="4.8" note="8 × 6 ÷ 10 = BE" start={at(scene, 1, 0.1)} cross={ease(f, at(scene, 1, 0.8), 10)} />
      <TrapCard y={400} num="6.4" note="10 × AE = 64" start={at(scene, 2, 0.1)} good />
      <TrapCard y={550} num="5.4" note="10 × 5.4 = 54" start={at(scene, 3, 0.1)} cross={ease(f, at(scene, 3, 0.45), 10)} />
      <TrapCard y={700} num="7.2" note="10 × 7.2 = 72" start={at(scene, 3, 0.5)} cross={ease(f, at(scene, 3, 0.85), 10)} />
    </>
  );
};

const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ae = ease(f, at(scene, 1, 0.5), 12);
  return (
    <>
      <Stage>
        <Fig {...VAR} lw="20" lh="15" q={ae} hlAE={ae * 0.7} />
      </Stage>
      <QCard f={f} m={[at(scene, 0, 0.1), at(scene, 1, 0.1), at(scene, 1, 0.6)]} v />
      <Chip y={420} color={PUR} start={at(scene, 1, 0.7)} size={44}>AE = ?</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig {...VAR} lw="20" lh="15" q={1} hlAE={0.7} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={340} tick={TICK} />
      <Text x={1440} y={600} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>AE = ?</Text>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = ease(f, at(scene, 2, 0.2), 12);
  const reveal = ease(f, at(scene, 4, 0.1), 12);
  return (
    <>
      <Stage>
        <Fig {...VAR} lw="20" lh="15" abc={tint} aeb={tint} q={1 - reveal} hlAE={0.7 * (1 - reveal)} ael={reveal > 0.5 ? '16' : undefined} />
      </Stage>
      <Eq y={100} start={at(scene, 0, 0.2)} tex={`20^2 + 15^2`} size={56} />
      <Eq y={190} start={at(scene, 0, 0.6)} tex={`= 400 + 225 = 625`} size={56} />
      <Eq y={270} start={at(scene, 1, 0.3)} tex={`AC = ${cl(PUR, '25')}`} size={60} />
      <Eq y={385} start={at(scene, 2, 0.3)} tex={`\\dfrac{20}{25} = \\dfrac{4}{5}`} size={56} />
      <Eq y={545} start={at(scene, 3, 0.35)} out={at(scene, 4, 0.05)} tex={`\\dfrac{4}{5} \\times 20 = \\;?`} size={56} />
      <Eq y={545} start={at(scene, 4, 0.1)} tex={`\\dfrac{4}{5} \\times 20 = ${cl(GRN, '16')}`} size={56} />
      <Answer x={1700} y={700} value="16" start={at(scene, 4, 0.5)} chime={CHIME} />
    </>
  );
};

/** Three similar right triangles (legs 8x6, 6.4x4.8, 4.8x3.6) that slide into a nested stack. */
const Stack: React.FC<{ p: number; o: number }> = ({ p, o }) => {
  const u = 36;
  const sets: { k: number; col: string; x0: number }[] = [
    { k: 1, col: PUR, x0: 1030 },
    { k: 0.8, col: GRN, x0: 1380 },
    { k: 0.6, col: AMB, x0: 1640 },
  ];
  const base = 650;
  return (
    <g opacity={o}>
      {sets.map(({ k, col, x0 }) => {
        const x = x0 + (1030 - x0) * p;
        const pts: Pt[] = [[x, base], [x + 8 * u * k, base], [x, base - 6 * u * k]];
        return <polygon key={col} points={poly(pts)} fill={col} fillOpacity={0.22} stroke={col} strokeWidth={6} strokeLinejoin="round" />;
      })}
    </g>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = ease(f, at(scene, 0, 0.2), 12);
  const stackIn = ease(f, at(scene, 2, 0.05), 12);
  const stackP = ease(f, at(scene, 2, 0.3), 40);
  return (
    <>
      <Stage>
        <Fig {...TRUE} aeb={tint} ceb={tint} lwo={0} lho={0} />
        <Stack p={stackP} o={stackIn} />
      </Stage>
      <Lead y={110} color={PUR} start={at(scene, 0, 0.3)} size={50}>two smaller copies of ABC</Lead>
      <Lead y={200} color={GRN} start={at(scene, 1, 0.1)} size={48}>longest sides give the shrink</Lead>
      <Lead y={290} color={C.ink} start={at(scene, 1, 0.55)} size={48}>then shrink the matching side</Lead>
      <Lead y={730} color={C.ink} start={at(scene, 2, 0.2)} out={at(scene, 2, 0.8)} size={46}>flip, then stack to check!</Lead>
      <SignOff start={at(scene, 2, 0.82)} text="See you soon!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.88)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-diagonal': SolDiag,
  'sol1-shape': SolShape,
  'sol1-shrink': SolShrink,
  sol2: Sol2,
  traps: Traps,
  variant: VQ,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: the off-scale rectangle with AC, BE and its square mark, "?" on AE, labels 8 and 6. No 10, no tints. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How far</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>from A?</span>]}>
    <svg viewBox="110 300 840 520" style={{ width: 640, height: 396 }}>
      <Fig {...OFF} q={1} />
    </svg>
  </ThumbFrame>
);
