import { AbsoluteFill } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { A, AMB, B, C, Chime, Circ, Dot, Eq, FPill, GREEN, GREY, Lbl, M, O, P, PA, PURP, QB, R, RA, S, Seg, Stage, T1, T2, TB, TICK, Ticks, Tri, Twins, U, Wedge, Z, lerp, mid, mk, off, onAB, Poly, pulse, win } from './parts';
import { useT } from './scenes1';

const AP = S(A);
const BP = S(B);
const DIR_AB: P = [-0.8, -0.6];
const BIG = S(O);

export const Sol2Slide: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const s = ease(f, a(1, 0.35), a(2, 0.85) - a(1, 0.35));
  const xs = 1.6 * R * s;
  const q: P = [QB[0] + 1.6 * R * s, QB[1] - 1.2 * R * s];
  const topY = 6 - 0.75 * xs;
  const t1 = S(T1);
  const t2 = S(T2);
  const a2 = e(2, 10, 0.2);
  const sm: P[] = [S(A), S(T2), S([T2[0], 0])];
  const L3 = e(3, 10);
  const d: P = [0.8, 0.6];
  const tip = off(t1, 110);
  const base = off(t2, 110);
  const nv: P = [-d[1], d[0]];
  return (
    <AbsoluteFill>
      <Stage>
        <Tri verts={1} raC={1} op10={1 - a2} />
        <Seg a={S(Z)} b={S(B)} color={PURP} w={6} dash op={e(1, 8, 0.1) * 0.5} />
        <Circ c={S(QB)} r={R * U} color={PURP} op={0.35 * e(1, 8, 0.1)} fill={0} dash w={5} />
        <Circ c={S(PA)} r={R * U} color={GREEN} fill={0.3} />
        <Circ c={S(q)} r={R * U} color={PURP} fill={0.3} />
        <Seg a={S([xs, 0])} b={S([xs, topY])} color={PURP} w={10} op={e(1, 8, 0.1)} />
        <Seg a={base} b={tip} color={AMB} w={8} op={a2} />
        <polygon points={`${tip[0] + d[0] * 26},${tip[1] + d[1] * 26} ${tip[0] + nv[0] * 16},${tip[1] + nv[1] * 16} ${tip[0] - nv[0] * 16},${tip[1] - nv[1] * 16}`} fill={AMB} opacity={a2} />
        <Lbl p={off(mid(base, tip), 62)} t="2r" color={AMB} op={a2} />
        <Poly pts={sm} color={AMB} fill={0.1} w={10} op={L3} />
        <Dot p={t1} color={C.red} r={10 + 10 * pulse(f, a(3, 0.3), 24)} op={L3} />
        <Dot p={S([PA[0], 0])} color={C.red} r={10 + 10 * pulse(f, a(3, 0.45), 24)} op={L3} />
        <Dot p={S([T2[0], PA[1]])} color={C.red} r={10 + 10 * pulse(f, a(3, 0.6), 24)} op={L3} />
      </Stage>
      <FPill x={980} y={250} start={a(0, 0.3)} color={C.violet} size={52}>Slide one twin onto the other</FPill>
      <FPill x={980} y={380} start={a(3, 0.2)} color={AMB} size={52}>ONE circle, a smaller triangle</FPill>
    </AbsoluteFill>
  );
};

const VX = S([T2[0], 0]);
const VT = S(T2);

export const Sol2Solve: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const ins = mk(1600, 330, 28);
  const small: P[] = [S(A), VT, VX];
  const w0 = e(0, 12);
  const l2 = e(2, 10);
  return (
    <AbsoluteFill>
      <Stage>
        <Tri verts={1} raC={1} op10={1 - l2} />
        <Circ c={S(PA)} r={R * U} color={GREEN} fill={0.3} />
        <Poly pts={small} color={AMB} fill={0.1} w={10} />
        <RA c={VX} u={[1, 0]} v={[0, -1]} s={26} op={w0} />
        <Wedge v={AP} d1={[-1, 0]} d2={DIR_AB} color={GREEN} sweep={1} r={80} op={w0} />
        <Wedge v={BP} d1={[0, 1]} d2={[0.8, 0.6]} color={PURP} sweep={0} r={80} op={w0} />
        <Wedge v={VT} d1={[0, 1]} d2={[0.8, 0.6]} color={PURP} sweep={0} r={80} op={w0} />
        <Lbl p={off(mid(AP, VT), 74)} t="10 − 2r" color={AMB} op={l2} />
        {/* inset: the big triangle with its big circle */}
        <g opacity={e(1, 12)}>
          <Poly pts={[ins(Z), ins(A), ins(B)]} color={C.ink} fill={0.04} w={4} />
          <Circ c={ins(O)} r={56} color={GREY} fill={0.2} w={4} />
        </g>
      </Stage>
      <Eq x={980} y={130} start={a(1, 0.3)} tex="\text{big: } 10 = 5 \times 2" size={52} />
      <Eq x={980} y={235} start={a(2, 0.3)} tex="5r=10-2r" />
      <Eq x={980} y={340} start={a(3, 0.05)} tex="5r+2r=10-2r+2r" />
      <Eq x={980} y={435} start={a(3, 0.5)} tex="7r=10" />
      <Eq x={980} y={520} start={a(3, 0.8)} tex="r=\dfrac{10}{7}" size={72} color={C.green} />
      <Chime from={a(3, 0.9)} />
      <FPill x={980} y={745} start={a(4, 0.2)} color={C.violet} size={46}>Equal circles in a row? Slide!</FPill>
    </AbsoluteFill>
  );
};

export const Payoff: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const ur = 110;
  const r1 = R * ur;
  const y = 620;
  const tk = e(2, 10, 0.8);
  return (
    <AbsoluteFill>
      <Stage>
        <Circ c={[300, y]} r={r1} color={GREEN} fill={0.3} />
        <Circ c={[300 + 2 * r1, y]} r={r1} color={PURP} fill={0.3} />
        <Circ c={[1020, y]} r={2 * ur} color={GREY} fill={0.22} />
        <g opacity={tk} fill="none" stroke={C.green} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round">
          <path d={`M ${300 + r1 - 40} ${y - r1 - 40} L ${300 + r1 - 10} ${y - r1 - 6} L ${300 + r1 + 44} ${y - r1 - 76}`} />
        </g>
      </Stage>
      <Eq x={150} y={130} start={a(0, 0.4)} tex="\text{area}={\color{#c4c9d6}\pi}\times\text{radius}^2" size={52} />
      <Eq x={150} y={240} start={a(1, 0.2)} tex="2\times\left(\dfrac{10}{7}\right)^2=2\times\dfrac{100}{49}=\dfrac{200}{49}" size={48} />
      <Eq x={1290} y={420} start={a(2, 0.1)} tex="2^2=4=\dfrac{196}{49}" size={50} />
      <Eq x={1290} y={560} start={a(2, 0.6)} tex="\dfrac{200}{49}>\dfrac{196}{49}" size={50} color={C.green} />
    </AbsoluteFill>
  );
};

type Piece = { len: number; color: string; label: string };
const Bar: React.FC<{ x: number; y: number; unit?: number; pieces: Piece[]; op: number; empty?: number }> = ({ x, y, unit = 90, pieces, op, empty = 0 }) => {
  let at0 = 0;
  const total = pieces.reduce((s, p) => s + p.len, 0);
  return (
    <g opacity={op}>
      <Seg a={[x, y]} b={[x + 10 * unit, y]} color="#d8dce8" w={44} cap="butt" />
      {pieces.map((p, i) => {
        const x0 = x + at0 * unit;
        at0 += p.len;
        return (
          <g key={i}>
            <Seg a={[x0 + 2, y]} b={[x0 + p.len * unit - 2, y]} color={p.color} w={36} cap="butt" />
            <Lbl p={[x0 + (p.len * unit) / 2, y - 62]} t={p.label} color={p.color} size={46} />
          </g>
        );
      })}
      {empty > 0 && <Seg a={[x + total * unit, y]} b={[x + 10 * unit, y]} color={C.red} w={36} cap="butt" dash />}
      <Lbl p={[x, y + 60]} t="A" color={GREEN} size={40} />
      <Lbl p={[x + 10 * unit, y + 60]} t="B" color={PURP} size={40} />
    </g>
  );
};

const CARDS = [
  { l: 'A', tex: '1 = 2 \\div 2' },
  { l: 'B', tex: '3r+2r+4r=9r=10 \\to \\dfrac{10}{9}' },
  { l: 'D', tex: '3r+2r+r=6r=10 \\to \\dfrac{10}{6}=\\dfrac{5}{3}' },
  { l: 'E', tex: '3r+2r=5r=10 \\to 2' },
];

export const Traps: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const card = [0, 2, 4, 5].map((i) => f >= a(i, 0));
  const ci = card.lastIndexOf(true);
  const c = CARDS[Math.max(0, ci)];
  const cardOp = ci < 0 ? 0 : ease(f, a([0, 2, 4, 5][ci], 0), 10);
  const r9 = 10 / 9;
  const li = (i: number) => f >= a(i, 0);
  const x0 = 480, y0 = 520;
  const sm = mk(900, 780, 40);
  const l6 = e(6, 12);
  const barOp = li(6) ? 0 : 1;
  return (
    <AbsoluteFill>
      <Stage>
        {li(1) && !li(2) && <Bar x={x0} y={y0} op={e(1, 10) * barOp} empty={3} pieces={[{ len: 3, color: GREEN, label: '3' }, { len: 2, color: AMB, label: '2' }, { len: 2, color: PURP, label: '2' }]} />}
        {li(2) && !li(4) && <Bar x={x0} y={y0} op={e(2, 10)} pieces={[{ len: 3 * r9, color: GREEN, label: '3r' }, { len: 4 * r9, color: AMB, label: '4r' }, { len: 2 * r9, color: PURP, label: '2r' }]} />}
        {li(4) && !li(5) && <Bar x={x0} y={y0} op={e(4, 10)} pieces={[{ len: 5, color: GREEN, label: '3r' }, { len: 10 / 6, color: AMB, label: 'r' }, { len: 10 / 3, color: PURP, label: '2r' }]} />}
        {li(5) && !li(6) && <Bar x={x0} y={y0} op={e(5, 10)} pieces={[{ len: 6, color: GREEN, label: '3r' }, { len: 4, color: PURP, label: '2r' }]} />}
        {/* B, line 3: the gap done right */}
        <g opacity={li(2) && !li(4) ? e(3, 10) : 0}>
          <Seg a={[x0 + 3 * r9 * 90, y0 + 120]} b={[x0 + 3 * r9 * 90 + r9 * 90, y0 + 120]} color={AMB} w={16} cap="butt" />
          <Seg a={[x0 + 4 * r9 * 90, y0 + 120]} b={[x0 + 4 * r9 * 90 + r9 * 90, y0 + 120]} color={AMB} w={16} cap="butt" op={0.6} />
          <Lbl p={[x0 + 3 * r9 * 90 + r9 * 45, y0 + 170]} t="r" color={AMB} size={46} />
          <Lbl p={[x0 + 4 * r9 * 90 + r9 * 45, y0 + 170]} t="r" color={AMB} size={46} />
        </g>
        {/* E, line 6: both twins at radius 2 are the big circle */}
        <g opacity={l6}>
          <Poly pts={[sm(Z), sm(A), sm(B)]} color={C.ink} fill={0.04} w={6} />
          <Circ c={sm(O)} r={80} color={GREY} fill={0.25} />
          <Lbl p={[1135, 660]} t="× 2" color={C.red} size={60} />
        </g>
      </Stage>
      {ci >= 0 && (
        <div style={{ position: 'absolute', left: 150, top: 150, display: 'flex', alignItems: 'center', gap: 28, background: C.card, border: `5px solid ${C.red}`, borderRadius: 24, padding: '16px 32px', opacity: cardOp, whiteSpace: 'nowrap' }}>
          <div style={{ background: C.red, color: '#fff', borderRadius: 16, width: 78, height: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{c.l}</div>
          <Tex2 tex={c.tex} />
        </div>
      )}
      {li(1) && !li(2) && <Eq x={x0} y={y0 + 130} start={a(1, 0.3)} tex="3+2+2=7 \neq 10" size={52} color={C.red} />}
      {li(3) && !li(4) && <Eq x={x0} y={y0 + 250} start={a(3, 0.3)} tex="\cancel{2r+2r}\to r+r" size={46} color={C.red} />}
    </AbsoluteFill>
  );
};

import { Tex } from '../../lib/Tex';
const Tex2: React.FC<{ tex: string }> = ({ tex }) => <Tex tex={tex} size={52} color={C.ink} />;

const VB = mk(150, 760, 20);
const VA: P = [36, 0];
const VBp: P = [0, 27];
const VCIRC: P[] = [[21, 5], [13, 11], [5, 17]];
const VCOL = [GREEN, C.blue, PURP];
const vAB = (d: number): P => [36 - 0.8 * d, 0.6 * d];

const VFig: React.FC<{ vo: number; circ?: (i: number) => number; glow?: number; r?: boolean }> = ({ vo, circ = () => 1, glow = 0 }) => (
  <g>
    <Poly pts={[VB(Z), VB(VA), VB(VBp)]} color={C.ink} fill={0.04} w={8} />
    <RA c={VB(Z)} u={[1, 0]} v={[0, -1]} />
    <Lbl p={[(VB(Z)[0] + VB(VA)[0]) / 2, VB(Z)[1] + 62]} t="36" op={vo} />
    <Lbl p={[VB(Z)[0] - 66, (VB(Z)[1] + VB(VBp)[1]) / 2]} t="27" op={vo} />
    <Lbl p={off(mid(VB(VA), VB(VBp)), 66)} t="45" op={vo} />
    {VCIRC.map((c, i) => <Circ key={i} c={VB(c)} r={100} color={VCOL[i]} fill={0.3} op={circ(i)} />)}
    <Seg a={VB(Z)} b={VB(VA)} color={AMB} w={16} op={glow * 0.8} />
    <Seg a={VB(Z)} b={VB(VBp)} color={AMB} w={16} op={glow * 0.8} />
    <Dot p={VB([21, 0])} color={GREEN} op={glow} />
    <Dot p={VB([0, 17])} color={PURP} op={glow} />
  </g>
);

const VCard: React.FC<{ x: number; y: number; w?: number; size?: number }> = ({ x, y, w = 880, size = 38 }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 24, padding: '22px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', }}>
      A right triangle has legs 36 and 27 and hypotenuse 45. Three equal circles sit in a row along the hypotenuse, each touching the next. Each circle at an end also touches one leg. <b>What is the radius?</b>
    </div>
);

export const Variant: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  return (
    <AbsoluteFill>
      <Stage>
        <VFig vo={e(0, 12)} circ={(i) => e(1, 10, i * 0.25)} glow={win(f, a(2, 0.05), a(2, 0.95))} />
      </Stage>
      <VCard x={960} y={150} />
      <FPill x={1060} y={520} start={a(2, 0.4)} color={C.violet} size={60}>radius = ?</FPill>
    </AbsoluteFill>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Stage>
      <VFig vo={1} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1420} y={400} tick={TICK} />
    <VCard x={960} y={640} w={900} size={28} />
  </AbsoluteFill>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const gone = ease(f, a(2, 0), 10);
  const bigO = e(0, 14, 0.1) * (1 - gone);
  const row = 1 - gone;
  const l2 = f >= a(2, 0);
  const pcs = [
    { s: 0, e: 15, c: GREEN, t: '3r' },
    { s: 15, e: 25, c: AMB, t: '2r' },
    { s: 25, e: 35, c: AMB, t: '2r' },
    { s: 35, e: 45, c: PURP, t: '2r' },
  ];
  return (
    <AbsoluteFill>
      <Stage>
        <Poly pts={[VB(Z), VB(VA), VB(VBp)]} color={C.ink} fill={0.04} w={8} />
        <RA c={VB(Z)} u={[1, 0]} v={[0, -1]} />
        <Lbl p={[(VB(Z)[0] + VB(VA)[0]) / 2, VB(Z)[1] + 62]} t="36" />
        <Lbl p={[VB(Z)[0] - 66, (VB(Z)[1] + VB(VBp)[1]) / 2]} t="27" />
        <Lbl p={off(mid(VB(VA), VB(VBp)), 66)} t="45" op={1 - e(2, 8)} />
        {VCIRC.map((c, i) => <Circ key={i} c={VB(c)} r={100} color={VCOL[i]} fill={0.3} op={f < a(2, 0) ? 1 - e(0, 12) : e(2, 14)} />)}
        <Circ c={VB([9, 9])} r={180} color={GREY} fill={0.2} op={bigO} />
        <Dot p={VB(vAB(27))} color={AMB} op={e(1, 10) * (l2 ? 0 : 1)} />
        <Lbl p={off(VB(vAB(13.5)), 70)} t="27" color={GREEN} op={e(1, 10) * (1 - gone)} />
        <Lbl p={off(VB(vAB(36)), 70)} t="18" color={PURP} op={e(1, 10, 0.4) * (1 - gone)} />
        {l2 && pcs.map((p, i) => (
          <g key={i}>
            <Seg a={off(VB(vAB(p.s)), 20)} b={off(VB(vAB(p.e)), 20)} color={p.c} w={14} cap="butt" op={e(2, 10, 0.1 + i * 0.2)} />
            <Lbl p={off(VB(vAB((p.s + p.e) / 2)), 66)} t={p.t} color={p.c} op={e(2, 10, 0.1 + i * 0.2)} />
          </g>
        ))}
      </Stage>
      <Eq x={980} y={140} start={a(0, 0.05)} tex="(36-x)+(27-x)=45" op={row} />
      <Eq x={980} y={240} start={a(0, 0.35)} tex="63-2x=45" op={row} />
      <Eq x={980} y={340} start={a(0, 0.6)} tex="2x=18" op={row} />
      <Eq x={980} y={440} start={a(0, 0.85)} tex="x=9" color={C.green} size={64} op={row} />
      <Eq x={980} y={570} start={a(1, 0.15)} tex="27=3\times 9" size={52} op={row} />
      <Eq x={980} y={670} start={a(1, 0.6)} tex="18=2\times 9" size={52} op={row} />
      <Eq x={980} y={170} start={a(3, 0.05)} tex="3r+2r+2r+2r=45" />
      <Eq x={980} y={290} start={a(3, 0.5)} tex="9r=45" />
      <Eq x={980} y={410} start={a(3, 0.8)} tex="r=5" size={76} color={C.green} />
      <Chime from={a(3, 1)} />
    </AbsoluteFill>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const { f, a, e } = useT(scene);
  const k = 1 - (2 / 7) * ease(f, a(0, 0.3), 60);
  const done = k <= 5 / 7 + 0.001;
  return (
    <AbsoluteFill>
      <Stage>
        <Tri verts={1} raC={1} op10={1 - e(2, 8)} />
        <Circ c={S([8 - 6 * k, 2 * k])} r={2 * k * U} color={done ? GREEN : GREY} fill={0.28} />
        <Circ c={S(QB)} r={R * U} color={PURP} fill={0.28} op={e(2, 12)} />
        <Seg a={off(S(A), 20)} b={off(S(T1), 20)} color={GREEN} w={14} op={e(2, 10, 0.1)} />
        <Seg a={off(S(T1), 20)} b={off(S(T2), 20)} color={AMB} w={14} op={e(2, 10, 0.4)} />
        <Seg a={off(S(T2), 20)} b={off(S(B), 20)} color={PURP} w={14} op={e(2, 10, 0.7)} />
        <Lbl p={off(mid(S(A), S(T1)), 74)} t="3r" color={GREEN} op={e(2, 10, 0.1)} />
        <Lbl p={off(mid(S(T1), S(T2)), 74)} t="2r" color={AMB} op={e(2, 10, 0.4)} />
        <Lbl p={off(mid(S(T2), S(B)), 74)} t="2r" color={PURP} op={e(2, 10, 0.7)} />
      </Stage>
      <Eq x={980} y={200} start={a(1, 0.2)} tex="6:2=3r:r" size={72} />
      <Eq x={980} y={340} start={a(2, 0.3)} tex="3r+2r+2r=10" size={64} />
      <SignOff start={a(3, 0.1)} text="Happy solving!" />
    </AbsoluteFill>
  );
};
