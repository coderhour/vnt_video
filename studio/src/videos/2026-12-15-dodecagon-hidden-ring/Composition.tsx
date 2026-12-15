import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-dodecagon-hidden-ring';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const tx = String.raw;

// ---------- geometry (screen px, y down). O = centre, A1 on top, corners clockwise ----------
const O: Pt = [560, 480];
const RAD = 330; // radius 8 (variant: radius 6) = 330 px
const rad = (d: number) => (d * Math.PI) / 180;
/** Compass angle (degrees clockwise from straight up) and distance r from c. */
const polar = (deg: number, r: number, c: Pt = O): Pt => [c[0] + r * Math.sin(rad(deg)), c[1] - r * Math.cos(rad(deg))];
const A = (k: number): Pt => polar((((k - 1) % 12) + 12) % 12 * 30, RAD);
const inter = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const d1: Pt = [p2[0] - p1[0], p2[1] - p1[1]];
  const d2: Pt = [p4[0] - p3[0], p4[1] - p3[1]];
  const t = ((p3[0] - p1[0]) * d2[1] - (p3[1] - p1[1]) * d2[0]) / (d1[0] * d2[1] - d1[1] * d2[0]);
  return [p1[0] + t * d1[0], p1[1] + t * d1[1]];
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const P = (i: number): Pt => inter(A(i), A(i + 4), A(i + 2), A(i + 6));
const Qp = (i: number): Pt => inter(A(i), A(i + 3), A(i + 2), A(i + 5));
const M1 = mid(A(1), A(5)); // OM = 4 -> 165 px
const N1 = mid(A(3), A(7));
const MV = mid(A(1), A(4)); // variant: OM = 3 sqrt 2
const NV = mid(A(3), A(6));
const P1 = P(1);
const Q1 = Qp(1);

const GREEN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const BLUE = C.blue;
const RED = C.red;
const GREY = '#c9ccd3';
const DGREY = '#9aa1b0';
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const bump = (f: number, a: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / d)));

// ---------- svg helpers (pixel space, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; prog?: number }> = ({ a, b, color, w = 6, o = 1, dash, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e = lerp(a, b, prog);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;

/** Label; "A_1" puts the 1 as a subscript. Halo in the background colour keeps it readable over lines. */
const Lbl: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number }> = ({ p, t, color = C.ink, size = 48, o = 1 }) => {
  if (o <= 0) return null;
  const [main, sub] = t.split('_');
  return (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {main}
      {sub && (
        <tspan fontSize={size * 0.62} dy={size * 0.2}>
          {sub}
        </tspan>
      )}
    </text>
  );
};

const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; o?: number }> = ({ v, a, b, s = 26, o = 1 }) => {
  if (o <= 0) return null;
  const d1 = unit(v, a);
  const d2 = unit(v, b);
  const p1: Pt = [v[0] + d1[0] * s, v[1] + d1[1] * s];
  const p2: Pt = [p1[0] + d2[0] * s, p1[1] + d2[1] * s];
  const p3: Pt = [v[0] + d2[0] * s, v[1] + d2[1] * s];
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Arc of the circle round c from compass angle `from` to `to` (clockwise), optional arrow head. */
const Arc: React.FC<{ c?: Pt; from: number; to: number; r: number; color: string; w?: number; o?: number; arrow?: boolean; prog?: number }> = ({ c = O, from, to, r, color, w = 6, o = 1, arrow, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const t = from + (to - from) * prog;
  const s = polar(from, r, c);
  const e = polar(t, r, c);
  const head = arrow && prog > 0.95 ? (
    <polygon
      points={[
        polar(t, r, c),
        [polar(t, r, c)[0] - 26 * Math.cos(rad(t)) + 12 * Math.sin(rad(t)), polar(t, r, c)[1] - 26 * Math.sin(rad(t)) - 12 * Math.cos(rad(t))],
        [polar(t, r, c)[0] - 26 * Math.cos(rad(t)) - 12 * Math.sin(rad(t)), polar(t, r, c)[1] - 26 * Math.sin(rad(t)) + 12 * Math.cos(rad(t))],
      ].map((p) => p.join(',')).join(' ')}
      fill={color}
    />
  ) : null;
  return (
    <g opacity={o}>
      <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 ${t - from > 180 ? 1 : 0} 1 ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {head}
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; color?: string; w?: number; fill?: string; fo?: number; o?: number; dash?: string }> = ({ pts, color, w = 6, fill, fo = 1, o = 1, dash }) =>
  o <= 0 ? null : (
    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill ?? 'none'} fillOpacity={fill ? fo : 0} stroke={color ?? 'none'} strokeWidth={color ? w : 0} strokeLinejoin="round" opacity={o} strokeDasharray={dash} />
  );

/** Circle + dodecagon + corner letters. */
const Base: React.FC<{ lab?: number; fill?: string; names?: number[] }> = ({ lab = 1, fill = C.card, names }) => (
  <>
    <circle cx={O[0]} cy={O[1]} r={RAD} fill="none" stroke="#d5d9e3" strokeWidth={5} />
    <Poly pts={range(12).map((k) => A(k + 1))} color={C.ink} w={6} fill={fill} />
    {range(12).map((k) => (names ? names.includes(k + 1) : true) && <Lbl key={k} p={polar(k * 30, 352)} t={`A_${k + 1}`} size={46} o={lab} />)}
  </>
);

/** All 12 diagonals A_i A_{i+step}: light grey and thin. */
const Diags: React.FC<{ step: number; o?: number; color?: string; w?: number }> = ({ step, o = 1, color = GREY, w = 2 }) => (
  <>
    {o > 0 && range(12).map((i) => <Seg key={i} a={A(i + 1)} b={A(i + 1 + step)} color={color} w={w} o={o} />)}
  </>
);

const pRing = (n: number, step = 4) => range(n).map((i) => (step === 4 ? P(i + 1) : Qp(i + 1)));
const PDots: React.FC<{ n?: number; o?: number; r?: number; step?: number }> = ({ n = 12, o = 1, r = 9, step = 4 }) => (
  <>
    {pRing(n, step).map((p, i) => <Dot key={i} p={p} color={VIO} r={r} o={o} />)}
  </>
);
const PPoly: React.FC<{ n?: number; o?: number; scale?: number; step?: number; fo?: number; w?: number }> = ({ n = 12, o = 1, scale = 1, step = 4, fo = 0.15, w = 6 }) => {
  const pts = pRing(n, step).map((p): Pt => [O[0] + (p[0] - O[0]) * scale, O[1] + (p[1] - O[1]) * scale]);
  return <Poly pts={pts} color={VIO} w={w} fill={n === 12 ? VIO : undefined} fo={fo} o={o} />;
};
const OLbl: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>
    <Dot p={O} color={C.ink} r={8} o={o} />
    <Lbl p={[O[0] - 34, O[1] - 30]} t="O" o={o} />
  </>
);

// ---------- panel helpers (HTML, right side x >= 1000) ----------
const Rw: React.FC<{ y: number; start: number; out?: number; x?: number; children: React.ReactNode }> = ({ y, start, out, x = 1000, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, fontSize: 48, fontWeight: 800, ...s, opacity: o }}>
      {children}
    </div>
  );
};
const T: React.FC<{ color?: string; size?: number; children: React.ReactNode }> = ({ color = C.ink, size = 46, children }) => <span style={{ color, fontSize: size, fontWeight: 800 }}>{children}</span>;
const X: React.FC<{ t: string; color?: string; size?: number }> = ({ t, color, size = 50 }) => <Tex tex={t} size={size} color={color} />;
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};
const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start), background: C.card, border: `5px solid ${color}`, borderRadius: 22, padding: '10px 28px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};
const CH = ['32', '36', '48', '60', '64'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlFrom?: number }> = ({ x, y, start, hl = -1, hlFrom = 0 }) => {
  const f = useCurrentFrame();
  const on = f >= hlFrom;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on && i === hl ? C.green : C.card, color: on && i === hl ? '#fff' : C.ink, borderRadius: 18, padding: '12px 24px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: on && i === hl ? '#fff' : C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pb = bump(f, at(scene, 1, 0.2), 26);
  const stamp = ease(f, at(scene, 0, 0.45), 8);
  return (
    <>
      <Stage>
        <Base />
        <Diags step={4} />
        <PPoly scale={1 + 0.09 * pb} w={6 + 6 * pb} fo={0.15 + 0.2 * pb} />
        <PDots r={9 + 3 * pb} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 200, width: 800, textAlign: 'center', fontSize: 300, fontWeight: 900, color: RED, lineHeight: 1, ...fadeUp(f, at(scene, 0, 0.3)) }}>48</div>
      {stamp > 0 && (
        <svg style={{ position: 'absolute', left: 1180, top: 160, width: 440, height: 440, opacity: stamp, transform: `scale(${1.6 - 0.6 * stamp}) rotate(-8deg)` }} viewBox="0 0 440 440">
          <path d="M70 70 L370 370 M370 70 L70 370" stroke={RED} strokeWidth={34} strokeLinecap="round" opacity={0.85} />
        </svg>
      )}
      <div style={{ position: 'absolute', left: 1000, top: 560, width: 860, textAlign: 'center', fontSize: 46, fontWeight: 900, color: VIO, ...fadeUp(f, at(scene, 1, 0.2)) }}>The hidden dodecagon: area = ?</div>
    </>
  );
};

const QUESTION_Q = (
  <>
    Regular dodecagon <Tex tex="A_1 A_2 \dots A_{12}" size={40} /> is inscribed in a circle of <Tex tex="\text{radius } 8" size={40} />. For each <Tex tex="i" size={40} /> from <Tex tex="1" size={40} /> to <Tex tex="12" size={40} /> (with indices read modulo <Tex tex="12" size={40} />), let <Tex tex="P_i" size={40} /> be the intersection of diagonals{' '}
    <Tex tex="\overline{A_i A_{i+4}}" size={40} /> and <Tex tex="\overline{A_{i+2} A_{i+6}}" size={40} />. What is the area of the twelve-sided polygon <Tex tex="P_1 P_2 \dots P_{12}" size={40} />?
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s3 = at(scene, 2, 0.05);
  const draw = ease(f, s3, 20);
  const dropP1 = ease(f, at(scene, 2, 0.75), 8);
  const t0 = at(scene, 3, 0.05);
  const t1 = at(scene, 3, 0.92);
  const stepT = Math.max(0, Math.min(1, (f - t0) / (t1 - t0))) * 11; // 0..11 -> pairs 2..12
  const cur = f < t0 ? 1 : Math.min(12, 2 + Math.floor(stepT));
  const walking = f >= t0 && f < t1;
  const polyO = ease(f, at(scene, 4, 0.0), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 1000, top: 150, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 36px', fontSize: 38, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {QUESTION_Q}
      </div>
      <ChoiceRow x={1000} y={760} start={(i) => at(scene, 4, 0.55 + i * 0.07)} />
      <Stage>
        <Base />
        <OLbl o={1 - ease(f, s3, 10)} />
        <Seg a={O} b={A(10)} color={DGREY} w={5} dash="12 9" o={ease(f, at(scene, 1, 0.5), 12) * (1 - ease(f, s3, 10))} />
        <Lbl p={[395, 445]} t="8" color={BLUE} o={ease(f, at(scene, 1, 0.55), 10) * (1 - ease(f, s3, 10))} />
        {f >= s3 && f < t0 && (
          <>
            <Seg a={A(1)} b={A(5)} color={GREEN} w={7} prog={draw} />
            <Seg a={A(3)} b={A(7)} color={VIO} w={7} prog={ease(f, s3 + 10, 20)} />
          </>
        )}
        {f >= t0 && range(12).map((k) => {
          const i = k + 1;
          if (i > cur) return null;
          const active = walking && i === cur;
          return (
            <g key={i}>
              <Seg a={A(i)} b={A(i + 4)} color={active ? GREEN : GREY} w={active ? 7 : 2} />
              <Seg a={A(i + 2)} b={A(i + 6)} color={active ? VIO : GREY} w={active ? 7 : 2} />
            </g>
          );
        })}
        <PPoly o={polyO} fo={0.12} />
        {range(12).map((k) => {
          const i = k + 1;
          const show = f < t0 ? (i === 1 ? dropP1 : 0) : i <= cur ? ease(f, i === 1 ? 0 : t0 + (i - 2) * ((t1 - t0) / 11) + 2, 6) : 0;
          return <Dot key={i} p={P(i)} color={VIO} o={i === 1 && f >= t0 ? 1 : show} />;
        })}
        <Lbl p={[792, 512]} t="P_1" color={VIO} o={dropP1} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0.05);
  const step = (k: number) => at(scene, 0, 0.15 + 0.2 * k); // k = 0..3
  const l2 = at(scene, 1, 0);
  const l3 = at(scene, 2, 0);
  const count = [0, 1, 2, 3].map((k) => ease(f, step(k), 8));
  const stage2 = ease(f, l2, 12);
  return (
    <>
      <Stage>
        <Base />
        <Seg a={A(1)} b={A(5)} color={GREEN} w={7} prog={ease(f, l1, 20)} />
        {range(4).map((k) => (
          <g key={k}>
            <Arc from={k * 30} to={(k + 1) * 30} r={RAD} color={AMB} w={14} prog={count[k]} />
            <Lbl p={polar(k * 30 + 15, 292)} t={String(k + 1)} color={AMB} o={count[k] * (1 - stage2 * 0.0)} />
          </g>
        ))}
        <Seg a={A(3)} b={A(7)} color={VIO} w={7} prog={stage2} />
        <Arc from={0} to={60} r={250} color={AMB} w={8} arrow prog={ease(f, l2 + 4, 18)} o={stage2} />
        <Lbl p={polar(30, 205)} t="+2" color={AMB} o={ease(f, l2 + 14, 8)} />
        <Dot p={A(1)} color={GREEN} r={12} o={ease(f, l1, 6)} />
        <Dot p={A(5)} color={GREEN} r={12} o={ease(f, l1 + 12, 6)} />
        <Dot p={A(3)} color={VIO} r={12} o={stage2} />
        <Dot p={A(7)} color={VIO} r={12} o={stage2} />
      </Stage>
      <Rw y={190} start={l1}>
        <X t="A_1 \to A_5" color={GREEN} />
        <T>: 4 corners</T>
      </Rw>
      <Rw y={290} start={l2}>
        <X t="A_3 A_7" color={VIO} />
        <T>starts 2 corners later</T>
      </Rw>
      <Chip x={1000} y={480} start={l3} color={BLUE}>
        <Tex tex="\text{radius} = 8" size={48} />
      </Chip>
      <Chip x={1000} y={600} start={at(scene, 2, 0.4)} color={VIO}>
        <Tex tex="\text{Area of } P_1P_2\dots P_{12} = \,?" size={48} />
      </Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Base />
        <Diags step={4} />
        <PPoly fo={0.12} />
        <PDots />
      </Stage>
      <Chip x={1000} y={130} start={4} color={VIO}>
        <Tex tex="\text{Area of } P_1P_2\dots P_{12} = \,?" size={48} />
      </Chip>
      <Countdown scene={scene} seconds={5} x={1430} y={540} tick={TICK} />
      <ChoiceRow x={1000} y={760} start={() => 10} />
      <div style={{ position: 'absolute', left: 1000, top: 250, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, 14) }}>Radius 8</div>
    </>
  );
};

// ---------- Solution 1 ----------
const Chord: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const star = 0.2;
  const sweep = (k: number) => ease(f, L(5, 0.08 + k * 0.065), 8);
  const fadeDiag = 1 - ease(f, L(5, 0.0), 8);
  const clean = 1 - ease(f, L(5, 0.0), 8);
  return (
    <>
      <Stage>
        <Base lab={0.9} />
        <Diags step={4} o={star * fadeDiag} />
        {f >= L(5, 0.0) && <Diags step={4} o={ease(f, L(5, 0.0), 10) * 0.9} />}
        {/* L4: shaded triangle OMA1 */}
        <Poly pts={[O, M1, A(1)]} fill={GREEN} fo={0.18 * ease(f, L(3, 0.1), 12) * clean} />
        <Seg a={A(1)} b={A(5)} color={GREEN} w={7} prog={ease(f, L(0, 0.05), 18)} />
        <OLbl />
        <Seg a={O} b={A(1)} color={C.ink} w={5} o={ease(f, L(1, 0.05), 10)} />
        <Seg a={O} b={A(5)} color={C.ink} w={5} o={ease(f, L(1, 0.05), 10)} />
        <Arc from={0} to={120} r={70} color={AMB} w={7} prog={ease(f, L(1, 0.4), 16)} />
        <Lbl p={polar(60, 118)} t="120°" color={AMB} o={ease(f, L(1, 0.6), 8) * (1 - ease(f, L(2, 0.35), 8))} />
        {/* L3: perpendicular OM */}
        <Seg a={O} b={M1} color={AMB} w={8} prog={ease(f, L(2, 0.05), 14)} />
        <RightMark v={M1} a={O} b={A(1)} o={ease(f, L(2, 0.3), 8)} />
        <Lbl p={[M1[0] + 40, M1[1] - 36]} t="M" o={ease(f, L(2, 0.2), 8)} />
        <Arc from={0} to={60} r={70} color={GREEN} w={7} o={ease(f, L(2, 0.5), 10) * clean} />
        <Arc from={60} to={120} r={70} color={VIO} w={7} o={ease(f, L(2, 0.5), 10) * clean} />
        <Lbl p={polar(30, 172)} t="60°" color={GREEN} o={ease(f, L(2, 0.6), 8) * clean} />
        <Lbl p={polar(90, 128)} t="60°" color={VIO} o={ease(f, L(2, 0.7), 8) * clean} />
        {/* L4 labels */}
        <Lbl p={[A(1)[0] + 62, A(1)[1] + 100]} t="30°" color={BLUE} o={ease(f, L(3, 0.45), 8) * clean} />
        <Lbl p={[M1[0] + 66, M1[1] + 20]} t="90°" color={C.ink} o={ease(f, L(3, 0.65), 8) * clean} />
        <Lbl p={[508, 300]} t="8" color={BLUE} o={ease(f, L(3, 0.8), 8) * clean} />
        {/* L5 */}
        <Lbl p={[628, 396]} t="4" color={AMB} size={56} o={ease(f, L(4, 0.55), 8) * clean} />
        {/* L6: twelve perpendiculars */}
        {range(12).map((k) => {
          const m = polar(k * 30 + 60, 165);
          const o = k === 0 ? 0 : sweep(k - 1);
          return <Seg key={k} a={O} b={m} color={AMB} w={5} o={o * 0.9} />;
        })}
      </Stage>
      <Rw y={160} start={L(1, 0.5)}>
        <X t={tx`\angle A_1OA_5 = 4 \times 30^\circ = 120^\circ`} />
      </Rw>
      <Rw y={250} start={L(2, 0.5)}>
        <X t={tx`120^\circ \div 2 = 60^\circ`} />
      </Rw>
      <Rw y={340} start={L(3, 0.2)}>
        <X t={tx`\triangle OMA_1:\ 30^\circ,\ 60^\circ,\ 90^\circ`} />
      </Rw>
      <Rw y={430} start={L(3, 0.6)}>
        <T>hypotenuse</T>
        <X t="OA_1 = 8" color={BLUE} />
      </Rw>
      <Rw y={540} start={L(4, 0.5)}>
        <X t={tx`OM = 8 \div 2 = 4`} color={AMB} size={56} />
      </Rw>
      <Rw y={640} start={L(4, 0.6)}>
        <T color={C.muted} size={42}>across from 30° = half the hypotenuse</T>
      </Rw>
      <Rw y={740} start={L(5, 0.25)}>
        <T color={C.ink} size={50}>12 diagonals, each 4 from O</T>
      </Rw>
    </>
  );
};

const Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rot = ease(f, L(0, 0.3), 36) * 60;
  const rotDone = f >= L(0, 0.3) + 36;
  const flip = ease(f, L(2, 0.25), 30); // 0..1
  const sy = Math.cos(Math.PI * flip); // 1 -> -1
  const flipping = flip > 0 && flip < 1;
  const hide1 = ease(f, L(4, 0), 8);
  return (
    <>
      <Stage>
        <Base lab={0.9} />
        <Diags step={4} o={0.18} />
        <OLbl />
        {/* mirror line */}
        <Seg a={[200, O[1]]} b={[920, O[1]]} color={DGREY} w={4} dash="14 10" o={ease(f, L(2, 0.05), 10)} />
        {/* L1: A1A5 turns into A3A7 */}
        {f < L(0, 0.3) && <Seg a={A(1)} b={A(5)} color={GREEN} w={7} />}
        {f >= L(0, 0.3) && !rotDone && (
          <g transform={`rotate(${rot} ${O[0]} ${O[1]})`}>
            <Seg a={A(1)} b={A(5)} color={GREEN} w={7} />
          </g>
        )}
        {rotDone && !flipping && (
          <>
            <Seg a={A(1)} b={A(5)} color={GREEN} w={7} />
            <Seg a={A(3)} b={A(7)} color={VIO} w={7} />
          </>
        )}
        {f >= L(0, 0.3) && f < L(0, 0.3) + 36 && <Seg a={A(1)} b={A(5)} color={GREEN} w={4} o={0.25} />}
        <Arc from={0} to={60} r={250} color={AMB} w={7} arrow prog={ease(f, L(0, 0.3), 36)} o={ease(f, L(0, 0.25), 6)} />
        {flipping && (
          <>
            <g transform={`translate(0 ${O[1]}) scale(1 ${sy}) translate(0 ${-O[1]})`}>
              <Seg a={A(1)} b={A(5)} color={GREEN} w={7} />
              <Seg a={A(3)} b={A(7)} color={VIO} w={7} />
            </g>
          </>
        )}
        {/* L2: ON and angle MON */}
        <Seg a={O} b={M1} color={AMB} w={8} o={ease(f, L(1, 0), 6)} />
        <Seg a={O} b={N1} color={AMB} w={8} prog={ease(f, L(1, 0.05), 14)} />
        <Lbl p={[M1[0] + 40, M1[1] - 36]} t="M" o={ease(f, L(1, 0), 6)} />
        <Lbl p={[N1[0] + 40, N1[1] + 36]} t="N" o={ease(f, L(1, 0.2), 8)} />
        <Lbl p={[600, 540]} t="4" color={AMB} size={56} o={ease(f, L(1, 0.2), 8)} />
        <Arc from={60} to={120} r={80} color={AMB} w={7} prog={ease(f, L(1, 0.55), 12)} />
        <Lbl p={polar(90, 128)} t="60°" color={AMB} o={ease(f, L(1, 0.7), 8) * (1 - ease(f, L(3, 0.4), 8))} />
        {/* L4: P1 and 30° */}
        <Dot p={P1} color={VIO} r={11} o={ease(f, L(3, 0.1), 8)} />
        <Lbl p={[800, 515]} t="P_1" color={VIO} o={ease(f, L(3, 0.15), 8)} />
        <Arc from={60} to={90} r={100} color={BLUE} w={8} prog={ease(f, L(3, 0.35), 10)} />
        <Lbl p={polar(42, 125)} t="30°" color={BLUE} o={ease(f, L(3, 0.5), 8)} />
        {/* L5: triangle OMP1 */}
        <Poly pts={[O, M1, P1]} fill={BLUE} fo={0.18 * ease(f, L(4, 0.1), 12)} />
        <Seg a={M1} b={P1} color={BLUE} w={8} o={ease(f, L(4, 0.1), 8) * (1 - ease(f, L(6, 0), 8) * 0)} />
        <RightMark v={M1} a={O} b={P1} o={ease(f, L(4, 0.2), 8)} />
        <Seg a={O} b={P1} color={VIO} w={hide1 > 0 ? 5 : 0} o={ease(f, L(4, 0.15), 8)} />
        {/* L6 / L7 */}
        <Seg a={O} b={P1} color={VIO} w={10} o={ease(f, L(6, 0.2), 10)} />
      </Stage>
      <Rw y={160} start={L(0, 0.55)} out={L(4, 0)}>
        <X t="A_3A_7" color={VIO} />
        <T>= </T>
        <X t={tx`A_1A_5 \text{ turned } 60^\circ`} />
      </Rw>
      <Rw y={240} start={L(1, 0.35)} out={L(4, 0)}>
        <X t="ON = 4" color={AMB} />
        <T>,</T>
        <X t={tx`\angle MON = 60^\circ`} />
      </Rw>
      <Rw y={320} start={L(2, 0.5)} out={L(4, 0)}>
        <T>mirror line</T>
        <X t="OA_4" />
      </Rw>
      <Rw y={400} start={L(3, 0.4)} out={L(4, 0)}>
        <X t={tx`\angle MOP_1 = 60^\circ \div 2 = 30^\circ`} color={BLUE} />
      </Rw>
      <Rw y={160} start={L(4, 0.3)}>
        <T color={AMB}>long leg</T>
        <X t="OM = 4" color={AMB} />
      </Rw>
      <Rw y={250} start={L(5, 0.15)}>
        <X t={tx`OM = \sqrt{3} \times MP_1`} />
      </Rw>
      <Rw y={340} start={L(5, 0.5)}>
        <X t={tx`MP_1 = \dfrac{4}{\sqrt{3}}`} color={BLUE} size={54} />
      </Rw>
      <Rw y={462} start={L(6, 0.2)}>
        <X t={tx`OP_1 = 2 \times \dfrac{4}{\sqrt{3}} = \dfrac{8}{\sqrt{3}}`} color={VIO} size={54} />
      </Rw>
      <Rw y={678} start={L(6, 0.6)}>
        <X t={tx`OP_1^2 = \dfrac{64}{3}`} size={60} />
      </Rw>
      <Box x={976} y={655} w={400} h={175} start={L(6, 0.7)} />
    </>
  );
};

const SliceFill = ['rgba(123,97,255,0.10)', 'rgba(123,97,255,0.22)'];
const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const zoom = ease(f, L(1, 0.0), 16);
  const z = 1 + 0.75 * zoom;
  const zz = (p: Pt): Pt => [O[0] + (p[0] - O[0]) * z, O[1] + (p[1] - O[1]) * z];
  const baseO = 1 - zoom;
  const hi = ease(f, L(1, 0.05), 10);
  const Pz = (i: number) => zz(P(i));
  const H: Pt = [Pz(2)[0], O[1]];
  return (
    <>
      <Stage>
        <g opacity={baseO}>
          <Base lab={0.9} fill="#fff" />
          <Diags step={4} o={0.2} />
        </g>
        {range(12).map((i) => (
          <Poly key={i} pts={[O, Pz(i + 1), Pz(i + 2)]} fill={VIO} fo={(i % 2 ? 0.22 : 0.1) * ease(f, L(0, 0.15 + i * 0.03), 8) * (1 - hi) + (i === 0 ? 0.4 * hi : 0.05 * hi)} />
        ))}
        {range(12).map((i) => <Seg key={i} a={O} b={Pz(i + 1)} color={VIO} w={i === 0 ? 5 : 3} o={ease(f, L(0, 0.15 + i * 0.03), 8)} />)}
        <Poly pts={range(12).map((i) => Pz(i + 1))} color={VIO} w={6} />
        {range(12).map((i) => <Dot key={i} p={Pz(i + 1)} color={VIO} r={9} />)}
        <OLbl />
        <Lbl p={[Pz(1)[0] + 48, Pz(1)[1] - 36]} t="P_1" color={VIO} o={ease(f, L(1, 0.1), 8)} />
        <Lbl p={[Pz(2)[0] + 58, Pz(2)[1] + 26]} t="P_2" color={VIO} o={ease(f, L(1, 0.1), 8)} />
        <Arc from={90} to={120} r={190} color={AMB} w={8} prog={ease(f, L(1, 0.3), 12)} />
        <Lbl p={polar(108, 235)} t="30°" color={AMB} o={ease(f, L(1, 0.5), 8)} />
        <Seg a={Pz(2)} b={H} color={AMB} w={6} dash="12 9" prog={ease(f, L(2, 0.1), 14)} />
        <RightMark v={H} a={Pz(1)} b={Pz(2)} s={28} o={ease(f, L(2, 0.3), 8)} />
        <Lbl p={[H[0] + 76, (H[1] + Pz(2)[1]) / 2]} t="OP/2" color={AMB} size={44} o={ease(f, L(2, 0.5), 8)} />
        <Lbl p={[(O[0] + Pz(1)[0]) / 2 - 20, O[1] - 30]} t="OP" color={VIO} size={44} o={ease(f, L(1, 0.4), 8)} />
      </Stage>
      <Rw y={160} start={L(0, 0.55)} out={L(3, 0)}>
        <T>12 equal slices</T>
      </Rw>
      <Rw y={240} start={L(1, 0.5)} out={L(3, 0)}>
        <T>two sides</T>
        <X t="OP" color={VIO} />
        <T>, 30° tip</T>
      </Rw>
      <Rw y={320} start={L(2, 0.55)} out={L(3, 0)}>
        <T>height =</T>
        <X t={tx`\dfrac{OP}{2}`} color={AMB} />
      </Rw>
      <Rw y={140} start={L(3, 0.5)}>
        <X t={tx`\tfrac{1}{2} \times OP \times \dfrac{OP}{2} = \dfrac{OP^2}{4}`} size={52} />
      </Rw>
      <Rw y={285} start={L(4, 0.3)}>
        <X t={tx`12 \times \dfrac{OP^2}{4} = 3 \times OP^2`} size={52} />
      </Rw>
      <Rw y={445} start={L(4, 0.75)}>
        <X t={tx`= 3 \times \dfrac{64}{3}`} size={56} />
      </Rw>
      <Rw y={590} start={L(5, 0.15)}>
        <X t={tx`= \dfrac{\cancel{3} \times 64}{\cancel{3}} = 64`} size={60} color={C.green} />
      </Rw>
      <ChoiceRow x={1000} y={748} start={() => L(5, 0.3)} hl={4} hlFrom={L(5, 0.5)} />
      <Answer x={1750} y={330} value="64" start={L(5, 0.85)} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const small = 1 - ease(f, L(4, 0), 10);
  const grow = ease(f, L(5, 0.1), 40);
  const k = 1 - grow * (1 - 1 / Math.sqrt(3));
  const ghost = ease(f, L(4, 0.1), 10) * (1 - ease(f, L(7, 0), 10));
  const big = range(12).map((i) => A(i + 1));
  const tip = ease(f, L(7, 0.35), 12);
  return (
    <>
      <Stage>
        <Base lab={f >= L(4, 0) ? 0.5 : 0.9} />
        <Diags step={4} o={0.15 * small + 0.1} />
        <OLbl />
        <Seg a={A(1)} b={A(5)} color={GREEN} w={7} o={ease(f, L(0, 0.05), 8) * small + 0 * ease(f, L(2, 0), 8)} />
        <Seg a={A(3)} b={A(7)} color={VIO} w={7} o={ease(f, L(0, 0.1), 8) * small} />
        <Seg a={O} b={A(4)} color={AMB} w={8} prog={ease(f, L(0, 0.05), 14)} o={small} />
        <Dot p={P1} color={VIO} r={11 + 5 * bump(f, L(0, 0.4), 16)} o={small} />
        {bump(f, L(0, 0.4), 16) > 0 && <circle cx={P1[0]} cy={P1[1]} r={22 + 22 * bump(f, L(0, 0.4), 16)} fill="none" stroke={VIO} strokeWidth={6} opacity={bump(f, L(0, 0.4), 16)} />}
        <Lbl p={[P1[0] + 20, P1[1] + 42]} t="P_1" color={VIO} o={ease(f, L(0, 0.5), 8) * small} />
        {/* L2: right angle at O between OA1 and OA4 */}
        <Seg a={O} b={A(1)} color={C.ink} w={5} o={ease(f, L(1, 0.05), 8) * small} />
        <RightMark v={O} a={A(1)} b={A(4)} s={34} o={ease(f, L(1, 0.4), 8) * small} />
        <Lbl p={[620, 425]} t="90°" color={C.ink} o={ease(f, L(1, 0.55), 8) * (1 - ease(f, L(2, 0), 8))} />
        {/* L3: triangle OA1A5 */}
        <Seg a={O} b={A(5)} color={C.ink} w={5} o={ease(f, L(2, 0.05), 8) * small} />
        <Arc from={0} to={120} r={64} color={AMB} w={6} prog={ease(f, L(2, 0.2), 10)} o={small} />
        <Lbl p={polar(60, 108)} t="120°" color={AMB} size={44} o={ease(f, L(2, 0.35), 8) * (1 - ease(f, L(3, 0), 8))} />
        <Lbl p={[A(1)[0] + 98, A(1)[1] + 60]} t="30°" color={BLUE} o={ease(f, L(2, 0.55), 8) * (1 - ease(f, L(3, 0), 8))} />
        <Lbl p={[770, 668]} t="30°" color={BLUE} o={ease(f, L(2, 0.7), 8) * (1 - ease(f, L(3, 0), 8))} />
        {/* L4: triangle OA1P1 */}
        <Poly pts={[O, A(1), P1]} fill={GREEN} fo={0.2 * ease(f, L(3, 0.1), 10) * small} />
        <RightMark v={O} a={A(1)} b={P1} s={30} o={ease(f, L(3, 0.1), 8) * small} />
        <Lbl p={[512, 300]} t="8" color={BLUE} o={ease(f, L(3, 0.3), 8) * small} />
        <Lbl p={[655, 508]} t="8/√3" color={VIO} size={44} o={ease(f, L(3, 0.5), 8) * small} />
        {/* L5: big dodecagon highlighted */}
        <Poly pts={big} color={GREEN} w={12} o={ease(f, L(4, 0.1), 12) * (1 - ease(f, L(5, 0.05), 6) * 1)} />
        {/* L6: ghost scales by 1/sqrt3 onto the P dodecagon */}
        <PPoly o={ease(f, L(5, 0.0), 10)} fo={0.15} />
        {f >= L(5, 0.05) && (
          <g opacity={ghost} transform={`translate(${O[0]} ${O[1]}) scale(${k}) translate(${-O[0]} ${-O[1]})`}>
            <Poly pts={big} color={GREEN} w={12 / k} fill={GREEN} fo={0.1} />
          </g>
        )}
        <PDots o={ease(f, L(5, 0.0), 10)} />
      </Stage>
      <Rw y={160} start={L(0, 0.5)} out={L(4, 0)}>
        <X t="P_1" color={VIO} />
        <T>is on the radius</T>
        <X t="OA_4" color={AMB} />
      </Rw>
      <Rw y={240} start={L(1, 0.5)} out={L(4, 0)}>
        <X t={tx`A_1 \to A_4:\ 3 \times 30^\circ = 90^\circ`} />
      </Rw>
      <Rw y={320} start={L(2, 0.5)} out={L(4, 0)}>
        <X t={tx`120^\circ + 30^\circ + 30^\circ = 180^\circ`} size={48} />
      </Rw>
      <Rw y={400} start={L(3, 0.5)} out={L(4, 0)}>
        <X t={tx`8 = \sqrt{3} \times OP_1`} />
      </Rw>
      <Rw y={500} start={L(3, 0.7)} out={L(4, 0)}>
        <X t={tx`OP_1 = \dfrac{8}{\sqrt{3}}`} color={VIO} size={54} />
        <span style={{ color: C.green, fontSize: 48, fontWeight: 900 }}>✓ Same!</span>
      </Rw>
      <Rw y={160} start={L(4, 0.45)} out={L(7, 0)}>
        <T color={GREEN}>Big:</T>
        <X t={tx`3 \times 8^2 = 192`} color={GREEN} />
      </Rw>
      <Rw y={260} start={L(5, 0.3)} out={L(7, 0)}>
        <T>radius</T>
        <X t={tx`\div \sqrt{3}`} color={VIO} />
      </Rw>
      <Rw y={360} start={L(6, 0.2)} out={L(7, 0)}>
        <T>area</T>
        <X t={tx`\div (\sqrt{3})^2 = \div 3`} color={VIO} />
      </Rw>
      <Rw y={470} start={L(6, 0.65)} out={L(7, 0)}>
        <X t={tx`192 \div 3 = 64`} color={C.green} size={60} />
      </Rw>
      <div style={{ position: 'absolute', left: 1000, top: 250, width: 820, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.primary}`, borderRadius: 30, padding: '30px 40px', fontSize: 54, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, L(7, 0.4)), opacity: tip }}>
        <span style={{ color: C.primary }}>Tip: </span>Crossing on a radius? Look for a right angle at O.
      </div>
    </>
  );
};

// ---------- Traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const seg = f < L(3, 0) ? 0 : f < L(5, 0) ? 1 : f < L(6, 0) ? 2 : 3; // C, B, A, D
  const headStyle = (col: string): React.CSSProperties => ({ position: 'absolute', left: 1000, top: 150, fontSize: 64, fontWeight: 900, color: col });
  const reveal = (i: number, t: number) => ease(f, L(i, t), 8);
  return (
    <>
      <Stage>
        <Base lab={0.6} />
        <Diags step={4} o={seg === 3 ? 0.2 : 0.3} />
        {seg === 0 && (
          <>
            <circle cx={O[0]} cy={O[1]} r={165} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 12" opacity={reveal(1, 0.1)} />
            {range(12).map((k) => <Dot key={k} p={polar(k * 30 + 60, 165)} color={AMB} r={9} o={reveal(1, 0.2)} />)}
            <Seg a={O} b={M1} color={AMB} w={7} o={reveal(1, 0.1)} />
            <Lbl p={[600, 428]} t="4" color={AMB} size={56} o={reveal(1, 0.1)} />
            <PPoly fo={0.1} o={reveal(1, 0.5)} />
            <PDots o={reveal(1, 0.5)} />
          </>
        )}
        {seg === 1 && (
          <>
            <Poly pts={[O, M1, P1]} fill={BLUE} fo={0.16} />
            <Seg a={O} b={M1} color={AMB} w={7} />
            <Seg a={M1} b={P1} color={BLUE} w={6} />
            <Seg a={O} b={P1} color={VIO} w={8} o={reveal(3, 0.3)} />
            <RightMark v={M1} a={O} b={P1} />
            <Dot p={P1} color={VIO} r={11} />
            <Lbl p={[600, 428]} t="4" color={AMB} size={56} />
            <Seg a={O} b={polar(90, 143)} color={RED} w={12} o={reveal(3, 0.5)} />
            <Lbl p={[640, 530]} t="2√3" color={RED} size={48} o={reveal(3, 0.6)} />
          </>
        )}
        {seg === 2 && (
          <>
            {range(12).map((i) => (
              <Poly key={i} pts={[O, P(i + 1), P(i + 2)]} fill={i < 6 ? VIO : '#8a91a0'} fo={i < 6 ? 0.3 : 0.08} color={VIO} w={2} o={reveal(5, 0.05 + i * 0.02)} />
            ))}
            <PDots o={reveal(5, 0.05)} />
          </>
        )}
        {seg === 3 && (
          <>
            <PPoly fo={0.18} />
            <PDots />
            <Dot p={P1} color={VIO} r={12} />
          </>
        )}
      </Stage>
      {seg === 0 && (
        <>
          <div style={{ ...headStyle(RED), ...fadeUp(f, L(0, 0.1)) }}>Choice C: 48 ✗</div>
          <Rw y={260} start={L(0, 0.6)}>
            <T>uses</T>
            <X t="OM = 4" color={AMB} />
            <T>as the radius</T>
          </Rw>
          <Rw y={350} start={L(1, 0.35)}>
            <T>the 12 points sit farther out</T>
          </Rw>
          <Rw y={460} start={L(2, 0.25)}>
            <X t={tx`3 \times 4^2 = 48`} color={RED} size={60} />
            <span style={{ color: RED, fontSize: 64, fontWeight: 900 }}>✗</span>
          </Rw>
        </>
      )}
      {seg === 1 && (
        <>
          <div style={{ ...headStyle(RED), ...fadeUp(f, L(3, 0.0)) }}>Choice B: 36 ✗</div>
          <Rw y={260} start={L(3, 0.4)}>
            <X t={tx`OP = 4 \times \dfrac{\sqrt{3}}{2} = 2\sqrt{3}`} size={50} />
          </Rw>
          <Rw y={400} start={L(3, 0.7)}>
            <T color={RED}>2√3 &lt; 4: a hypotenuse can't be shorter</T>
          </Rw>
          <Rw y={480} start={L(4, 0.1)}>
            <X t={tx`(2\sqrt{3})^2 = 12`} />
          </Rw>
          <Rw y={570} start={L(4, 0.35)}>
            <X t={tx`3 \times 12 = 36`} color={RED} size={60} />
            <span style={{ color: RED, fontSize: 64, fontWeight: 900 }}>✗</span>
          </Rw>
        </>
      )}
      {seg === 2 && (
        <>
          <div style={{ ...headStyle(RED), ...fadeUp(f, L(5, 0.0)) }}>Choice A: 32 ✗</div>
          <Rw y={260} start={L(5, 0.15)}>
            <T>only 6 of the 12 slices</T>
          </Rw>
          <Rw y={370} start={L(5, 0.4)}>
            <X t={tx`6 \times \dfrac{64}{12} = 32`} color={RED} size={56} />
            <span style={{ color: RED, fontSize: 64, fontWeight: 900 }}>✗</span>
          </Rw>
          <Rw y={520} start={L(5, 0.65)}>
            <T color={C.muted}>that is half the area</T>
          </Rw>
        </>
      )}
      {seg === 3 && (
        <>
          <div style={{ ...headStyle(RED), ...fadeUp(f, L(6, 0.0)) }}>Choice D: 60 ✗</div>
          <Rw y={260} start={L(6, 0.25)}>
            <X t={tx`\dfrac{64}{3} \approx 20 \;\to\; 3 \times 20 = 60`} color={RED} size={52} />
          </Rw>
          <Rw y={410} start={L(6, 0.65)}>
            <T color={C.green}>keep the fraction:</T>
          </Rw>
          <Rw y={490} start={L(6, 0.7)}>
            <X t={tx`3 \times \dfrac{64}{3} = 64`} color={C.green} size={56} />
          </Rw>
        </>
      )}
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const s2 = L(1, 0.05);
  const s3 = L(2, 0.05);
  const t0 = L(2, 0.35);
  const t1 = L(2, 0.95);
  const cur = f < t0 ? 1 : Math.min(12, 2 + Math.floor(Math.max(0, Math.min(1, (f - t0) / (t1 - t0))) * 11));
  const walking = f >= t0 && f < t1;
  const count = (k: number) => ease(f, L(1, 0.25 + 0.17 * k), 8);
  return (
    <>
      <Stage>
        <Base />
        <OLbl o={1 - ease(f, s2, 8)} />
        <Seg a={O} b={A(10)} color={DGREY} w={5} dash="12 9" o={ease(f, L(0, 0.5), 12) * (1 - ease(f, s2, 8))} />
        <Lbl p={[395, 445]} t="6" color={BLUE} o={ease(f, L(0, 0.55), 10) * (1 - ease(f, s2, 8))} />
        <Seg a={A(1)} b={A(4)} color={GREEN} w={7} prog={ease(f, s2, 18)} o={f < t0 ? 1 : 0} />
        {range(3).map((k) => (
          <g key={k}>
            <Arc from={k * 30} to={(k + 1) * 30} r={RAD} color={AMB} w={14} prog={count(k)} o={1 - ease(f, s3, 10)} />
            <Lbl p={polar(k * 30 + 15, 292)} t={String(k + 1)} color={AMB} o={count(k) * (1 - ease(f, s3, 10))} />
          </g>
        ))}
        {f >= s3 && f < t0 && <Seg a={A(3)} b={A(6)} color={VIO} w={7} prog={ease(f, s3, 16)} />}
        {f >= t0 && range(12).map((k) => {
          const i = k + 1;
          if (i > cur) return null;
          const active = walking && i === cur;
          return (
            <g key={i}>
              <Seg a={A(i)} b={A(i + 3)} color={active ? GREEN : GREY} w={active ? 7 : 2} />
              <Seg a={A(i + 2)} b={A(i + 5)} color={active ? VIO : GREY} w={active ? 7 : 2} />
            </g>
          );
        })}
        <PPoly step={3} o={ease(f, t1, 12)} fo={0.12} />
        {range(12).map((k) => {
          const i = k + 1;
          const o = f < t0 ? (i === 1 ? ease(f, s3 + 18, 8) : 0) : i <= cur ? 1 : 0;
          return <Dot key={i} p={Qp(i)} color={VIO} o={o} />;
        })}
        <Lbl p={[Q1[0] + 40, Q1[1] - 34]} t="Q_1" color={VIO} o={ease(f, s3 + 22, 8)} />
      </Stage>
      <Chip x={1000} y={150} start={L(0, 0.4)} color={BLUE}>
        <Tex tex="\text{radius } 6" size={48} />
      </Chip>
      <Rw y={290} start={L(1, 0.3)}>
        <X t="A_1A_4" color={GREEN} />
        <T>jumps 3 corners</T>
      </Rw>
      <Rw y={390} start={L(2, 0.3)}>
        <X t="Q_1 = A_1A_4 \cap A_3A_6" size={46} />
      </Rw>
      <Chip x={1000} y={560} start={L(3, 0.3)} color={VIO}>
        <Tex tex="\text{Area of } Q_1Q_2\dots Q_{12} = \,?" size={48} />
      </Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Base />
        <Diags step={3} />
        <PPoly step={3} fo={0.12} />
        <PDots step={3} />
      </Stage>
      <Chip x={1000} y={130} start={4} color={VIO}>
        <Tex tex="\text{Area of } Q_1Q_2\dots Q_{12} = \,?" size={48} />
      </Chip>
      <div style={{ position: 'absolute', left: 1000, top: 250, fontSize: 44, fontWeight: 800, color: C.muted, ...fadeUp(f, 14) }}>Radius 6, jumps of 3 corners</div>
      <Countdown scene={scene} seconds={5} x={1430} y={560} tick={TICK} />
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const bis = 1 - ease(f, L(1, 0.0), 8); // OA4 and its 90° label go once L2 starts
  const tri = 1 - ease(f, L(2, 0.0), 10); // the 45-45-90 triangle's labels go when L3 starts
  return (
    <>
      <Stage>
        <Base lab={0.9} />
        <Diags step={3} o={0.18} />
        <OLbl />
        <Seg a={A(1)} b={A(4)} color={GREEN} w={7} />
        <Seg a={A(3)} b={A(6)} color={VIO} w={7} o={ease(f, L(2, 0.0), 8)} />
        {/* L1 */}
        <Seg a={O} b={A(1)} color={C.ink} w={5} o={ease(f, L(0, 0.05), 8)} />
        <Seg a={O} b={A(4)} color={DGREY} w={5} dash="12 9" o={ease(f, L(0, 0.05), 8) * bis} />
        <RightMark v={O} a={A(1)} b={A(4)} s={34} o={ease(f, L(0, 0.2), 8) * bis} />
        <Lbl p={[632, 446]} t="90°" size={44} o={ease(f, L(0, 0.3), 8) * bis} />
        <Seg a={O} b={MV} color={AMB} w={8} prog={ease(f, L(0, 0.35), 12)} />
        <RightMark v={MV} a={O} b={A(1)} o={ease(f, L(0, 0.55), 8)} />
        <Lbl p={[MV[0] + 40, MV[1] - 36]} t="M" o={ease(f, L(0, 0.5), 8)} />
        <Poly pts={[O, MV, A(1)]} fill={GREEN} fo={0.16 * ease(f, L(0, 0.6), 10) * tri} />
        <Lbl p={[A(1)[0] + 56, A(1)[1] + 62]} t="45°" color={BLUE} size={44} o={ease(f, L(0, 0.75), 8) * tri} />
        <Lbl p={polar(20, 165)} t="45°" color={BLUE} size={44} o={ease(f, L(0, 0.8), 8) * tri} />
        {/* L2 */}
        <Lbl p={[676, 432]} t="3√2" color={AMB} size={48} o={ease(f, L(1, 0.5), 8) * tri} />
        {/* L3 */}
        <Seg a={O} b={NV} color={AMB} w={8} prog={ease(f, L(2, 0.05), 12)} />
        <Lbl p={[NV[0] + 44, NV[1] + 30]} t="N" o={ease(f, L(2, 0.2), 8)} />
        <Arc from={45} to={105} r={86} color={AMB} w={7} prog={ease(f, L(2, 0.3), 12)} />
        <Lbl p={polar(92, 128)} t="60°" color={AMB} o={ease(f, L(2, 0.4), 8) * (1 - ease(f, L(3, 0.0), 8))} size={44} />
        <Seg a={O} b={Q1} color={VIO} w={9} prog={ease(f, L(2, 0.55), 12)} />
        <Dot p={Q1} color={VIO} r={11} o={ease(f, L(2, 0.55), 8)} />
        <Lbl p={[Q1[0] + 44, Q1[1] + 36]} t="Q_1" color={VIO} o={ease(f, L(2, 0.6), 8)} />
        <Arc from={45} to={75} r={130} color={BLUE} w={7} prog={ease(f, L(2, 0.7), 10)} />
        <Lbl p={polar(60, 200)} t="30°" color={BLUE} size={44} o={ease(f, L(2, 0.8), 8)} />
      </Stage>
      <Rw y={160} start={L(0, 0.3)} out={L(2, 0)}>
        <X t={tx`A_1 \to A_4:\ 90^\circ`} />
      </Rw>
      <Rw y={250} start={L(0, 0.6)} out={L(2, 0)}>
        <X t={tx`\triangle OMA_1:\ 45^\circ,\ 45^\circ,\ 90^\circ`} size={48} />
      </Rw>
      <Rw y={340} start={L(1, 0.3)} out={L(2, 0)}>
        <X t={tx`OM = \dfrac{6}{\sqrt{2}} = 3\sqrt{2}`} color={AMB} size={54} />
      </Rw>
      <Rw y={160} start={L(2, 0.35)}>
        <X t={tx`\angle MON = 60^\circ,\ \angle MOQ_1 = 30^\circ`} size={46} />
      </Rw>
      <Rw y={290} start={L(3, 0.2)}>
        <X t={tx`OQ_1 = 3\sqrt{2} \times \dfrac{2}{\sqrt{3}}`} color={VIO} size={52} />
      </Rw>
      <Rw y={425} start={L(3, 0.35)}>
        <T color={C.muted}>÷√3, then ×2 (like before)</T>
      </Rw>
      <Rw y={480} start={L(3, 0.5)}>
        <X t={tx`OQ_1^2 = 18 \times \dfrac{4}{3} = 24`} size={52} />
      </Rw>
      <Rw y={600} start={L(4, 0.3)}>
        <X t={tx`3 \times 24 = 72`} color={C.green} size={64} />
      </Rw>
      <Answer x={1730} y={680} value="72" start={L(4, 0.85)} chime={CHIME} />
      <Confetti x={1730} y={680} start={L(4, 0.88)} seed={5} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards: { y: number; i: number; col: string; body: React.ReactNode }[] = [
    { y: 150, i: 0, col: AMB, body: <>1  Distance from O to each diagonal</> },
    { y: 330, i: 1, col: BLUE, body: <>2  Symmetry gives a 30-60-90 triangle</> },
    { y: 510, i: 2, col: VIO, body: <>3  Dodecagon area = <Tex tex="3 \times R^2" size={52} /></> },
  ];
  const active = f < L(1, 0) ? 0 : f < L(2, 0) ? 1 : 2;
  return (
    <>
      <Stage>
        <Base lab={0.8} />
        <Diags step={4} o={0.25} />
        {active === 0 && (
          <>
            <Seg a={A(1)} b={A(5)} color={GREEN} w={7} />
            <Seg a={O} b={M1} color={AMB} w={8} />
            <RightMark v={M1} a={O} b={A(1)} />
            <Lbl p={[600, 428]} t="4" color={AMB} size={56} />
            <Lbl p={[M1[0] + 40, M1[1] - 36]} t="M" />
          </>
        )}
        {active === 1 && (
          <>
            <Seg a={A(1)} b={A(5)} color={GREEN} w={6} />
            <Seg a={A(3)} b={A(7)} color={VIO} w={6} />
            <Poly pts={[O, M1, P1]} fill={BLUE} fo={0.2} color={BLUE} w={5} />
            <RightMark v={M1} a={O} b={P1} />
            <Dot p={P1} color={VIO} r={11} />
          </>
        )}
        {active === 2 && (
          <>
            <PPoly fo={0.18} />
            {range(12).map((i) => <Seg key={i} a={O} b={P(i + 1)} color={VIO} w={3} />)}
            <PDots />
            <Seg a={O} b={P1} color={VIO} w={9} />
            <Lbl p={[650, 450]} t="R" color={VIO} />
          </>
        )}
        <OLbl />
      </Stage>
      {cards.map((c) => {
        const on = active === c.i;
        return (
          <div key={c.i} style={{ position: 'absolute', left: 1000, top: c.y, width: 860, boxSizing: 'border-box', background: C.card, border: `6px solid ${on ? c.col : C.line}`, borderRadius: 26, padding: '22px 34px', fontSize: 46, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, L(c.i, 0.05)) }}>
            {c.body}
          </div>
        );
      })}
      <SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-chord': Chord,
  'sol1-cross': Cross,
  'sol1-area': Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the star with its hidden dodecagon, no answer, no choice row.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span>It&apos;s <span style={{ color: C.red }}>48</span>?</span>]}>
    <svg viewBox="190 130 740 740" style={{ width: '100%', height: '100%' }}>
      <circle cx={O[0]} cy={O[1]} r={RAD} fill="none" stroke="#d5d9e3" strokeWidth={7} />
      <Poly pts={range(12).map((k) => A(k + 1))} color={C.ink} w={9} fill="#fff" />
      <Diags step={4} color={DGREY} w={3.5} />
      <PPoly fo={0.22} w={9} />
      <PDots r={13} />
      <text x={O[0]} y={O[1] + 6} fill={VIO} fontFamily={NUNITO} fontWeight={900} fontSize={150} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#fff" strokeWidth={14}>
        ?
      </text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void Choices;
void Mark;
