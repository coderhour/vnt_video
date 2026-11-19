import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { AMB, AMB_D, Badge, Cl, GRN, GRN_D, KeyFact, MiniFig, Pie, PolyFig, VIO } from './figs';
import { Chime, Eq, Lbl, Mk, Say, Tag } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FP: Pt = [470, 590];

// =====================================================================================
export const Share: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = at(scene, 2, 0.0);
  const arcs = F(f, at(scene, 0, 0.05), 14) * (1 - F(f, at(scene, 2, 0), 10));
  const pie = F(f, at(scene, 2, 0.05), 12) * (1 - F(f, at(scene, 3, 0.0), 10));
  const slice = F(f, at(scene, 2, 0.12), 26);
  const X = 900;
  return (
    <>
      <Stage>
        <PolyFig first={3} b={7} c={42} P={FP} s={150} uid="share" clip={[0, 0, 860, 860]} labelSize={52} ld={0.7} arcs={arcs} />
        <Pie c={[1300, 330]} r={140} deg={60} p={slice} color={VIO} o={pie} />
      </Stage>
      <Eq x={X} y={170} start={at(scene, 0, 0.05)} out={out} size={46} tex={`\\text{corner}_3+\\text{corner}_b+\\text{corner}_c=360^\\circ`} />
      <Eq x={X} y={270} start={at(scene, 0, 0.35)} out={out} size={50} tex={`${Cl(VIO, '60^\\circ')}+\\text{corner}_b+\\text{corner}_c=360^\\circ`} />
      <Eq x={X} y={370} start={at(scene, 0, 0.7)} out={out} size={56} tex={`\\text{corner}_b+\\text{corner}_c=300^\\circ`} />
      <Eq x={X} y={480} start={at(scene, 1, 0.05)} out={out} size={50} tex={`\\text{each corner}=180^\\circ-\\text{its turn}`} />
      <Eq x={X} y={580} start={at(scene, 1, 0.4)} out={out} size={50} tex={`360^\\circ-(\\text{turn}_b+\\text{turn}_c)=300^\\circ`} />
      <Eq x={X} y={690} start={at(scene, 1, 0.72)} out={out} size={60} tex={`\\text{turn}_b+\\text{turn}_c=60^\\circ`} />
      <div style={{ position: 'absolute', left: 1000, top: 505, opacity: pie }}>
        <Eq x={0} y={0} start={at(scene, 2, 0.2)} size={56} tex={`60^\\circ=\\dfrac16\\text{ of a full turn}`} />
      </div>
      <Eq x={1000} y={650} start={at(scene, 2, 0.62)} out={at(scene, 3, 0)} size={56} tex={`b\\text{-gon turns }\\dfrac1b\\text{ of a full turn}`} />
      <KeyFact start={at(scene, 3, 0.55)} y={150} x={900} />
      <Say x={900} y={400} start={at(scene, 3, 0.7)} size={48} w={900} color={C.muted}>
        the key fact: the b-gon and c-gon turns share 1/6
      </Say>
    </>
  );
};

// =====================================================================================
export const Range: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 160;
  const W = 1000;
  const y0 = 400;
  const h = 150;
  const shrink = F(f, at(scene, 0, 0.12), 30);
  const wb = W * (1 - 0.28 * shrink);
  const mid = F(f, at(scene, 1, 0.45), 12);
  const midLab = F(f, at(scene, 2, 0.1), 12);
  return (
    <>
      <Stage>
        <rect x={x0} y={y0} width={wb} height={h} fill={GRN} fillOpacity={0.5} stroke={GRN} strokeWidth={5} />
        <rect x={x0 + wb} y={y0} width={W - wb} height={h} fill={AMB} fillOpacity={0.5} stroke={AMB} strokeWidth={5} opacity={shrink} />
        <rect x={x0} y={y0} width={W} height={h} fill="none" stroke={C.ink} strokeWidth={7} rx={6} />
        <line x1={x0 + W / 2} y1={y0 - 24} x2={x0 + W / 2} y2={y0 + h + 24} stroke={C.ink} strokeWidth={6} strokeDasharray="12 10" opacity={mid} />
        <path d={`M ${x0 + 12} ${y0 - 30} L ${x0 + W / 2 - 6} ${y0 - 30}`} stroke={C.muted} strokeWidth={5} opacity={mid} />
      </Stage>
      <KeyFact start={0} y={112} x={900} />
      <Eq x={x0} y={215} start={4} size={50} tex={`\\text{the share: }\\dfrac16\\text{ of a full turn}`} />
      <div style={{ position: 'absolute', left: x0 + wb / 2 - 50, top: y0 + 8, opacity: 1 }}>
        <Tex tex={`\\dfrac1b`} size={56} />
      </div>
      <div style={{ position: 'absolute', left: x0 + wb + (W - wb) / 2 - 24, top: y0 + 8, opacity: shrink }}>
        <Tex tex={`\\dfrac1c`} size={56} />
      </div>
      <Tag x={x0 + 600} y={y0 + h + 40} start={at(scene, 1, 0.4)} color={GRN_D} size={40}>
        more than half
      </Tag>
      <div style={{ position: 'absolute', left: x0 + W / 2 - 40, top: y0 + h + 28, opacity: midLab }}>
        <Tex tex={`\\dfrac1{12}`} size={52} />
      </div>
      <Eq x={1230} y={390} start={at(scene, 0, 0.55)} size={60} tex={`\\dfrac1b<\\dfrac16\\ \\Rightarrow\\ b>6`} />
      <Eq x={1230} y={575} start={at(scene, 2, 0.35)} size={60} tex={`\\dfrac1b>\\dfrac1{12}\\ \\Rightarrow\\ b<12`} />
      <Tag x={1230} y={745} start={at(scene, 2, 0.7)} color={VIO} size={46}>
        test b = 7, 8, 9, 10, 11
      </Tag>
    </>
  );
};

// =====================================================================================
const ROWS: { b: number; c: number; tex: string; tex2?: string }[] = [
  { b: 7, c: 42, tex: '\\dfrac16-\\dfrac17=\\dfrac1{42}', },
  { b: 8, c: 24, tex: '\\dfrac16-\\dfrac18=\\dfrac1{24}' },
  { b: 9, c: 18, tex: '\\dfrac16-\\dfrac19=\\dfrac1{18}' },
  { b: 10, c: 15, tex: '\\dfrac16-\\dfrac1{10}=\\dfrac1{15}' },
  { b: 11, c: 0, tex: '\\dfrac16-\\dfrac1{11}=\\dfrac5{66}' },
];

export const Test: SceneComponent = ({ scene }) => {
  const LL = (i: number, t = 0) => i === 0 ? at(scene, 0, 0.5 * t) : i === 1 ? at(scene, 0, 0.5 + 0.5 * t) : at(scene, i - 1, t);
  const f = useCurrentFrame();
  const y = (i: number) => 165 + i * 135;
  const t = [LL(0, 0.3), LL(2, 0.05), LL(3, 0.05), LL(3, 0.52), LL(4, 0.05)];
  const cOn = [LL(1, 0.3), LL(2, 0.6), LL(3, 0.2), LL(3, 0.7)];
  const figs: [number, number, number][] = [
    [7, 42, LL(1, 0.25)],
    [8, 24, LL(2, 0.65)],
    [9, 18, LL(3, 0.22)],
    [10, 15, LL(3, 0.72)],
  ];
  let cur = -1;
  figs.forEach((g, i) => {
    if (f >= g[2]) cur = i;
  });
  const fadeFig = 1 - F(f, LL(4, 0.0), 10);
  const rev = LL(5, 0.82);
  const glow = F(f, LL(5, 0.1), 14);
  return (
    <>
      <KeyFact start={0} y={112} x={900} />
      <div style={{ position: 'absolute', left: 80, top: 140, width: 818, height: 4 * 135 + 150, borderRadius: 30, background: `rgba(33,196,93,${0.16 * glow})`, border: `5px solid rgba(33,196,93,${0.7 * glow})` }} />
      {ROWS.map((r, i) => (
        <div key={i}>
          <Eq x={100} y={y(i)} start={t[i]} size={50} tex={`b=${r.b}`} color={C.ink} />
          {r.tex2 && <Eq x={305} y={y(i)} start={t[i] + 24} out={LL(1, 0.1)} size={48} tex={r.tex2} />}
          <Eq x={305} y={y(i)} start={r.tex2 ? LL(1, 0.1) : t[i] + 24} size={46} tex={r.tex} />
          {i < 4 && <Eq x={655} y={y(i)} start={cOn[i]} size={52} color={C.green} tex={`c=${r.c}`} />}
          {i < 4 && <Mk x={845} y={y(i) + 24} ok start={cOn[i] + 8} />}
          {i === 4 && <Mk x={845} y={y(i) + 24} ok={false} start={LL(4, 0.55)} />}
        </div>
      ))}
      <Say x={1020} y={440} start={LL(4, 0.55)} out={LL(5, 0)} size={52} w={820} color={C.red}>
        5/66 is not 1 over a whole number: no polygon fits
      </Say>
      <Stage>
        {cur >= 0 && (
          <MiniFig
            key={cur}
            first={3}
            b={figs[cur][0]}
            c={figs[cur][1]}
            x={1020}
            y={340}
            w={820}
            h={450}
            s={105}
            title={`(b, c) = (${figs[cur][0]}, ${figs[cur][1]})`}
            uid={`tf${cur}`}
            grow={F(f, figs[cur][2], 14)}
            o={fadeFig}
          />
        )}
      </Stage>
      <Say x={1060} y={340} start={LL(5, 0.15)} size={80} weight={900} w={780} color={C.green}>
        4 pairs
      </Say>
      <Badge x={1070} y={500} start={rev} text="C) 4" size={110} />
      <Chime at={LL(5, 0.95)} />
      {f >= rev && <Confetti x={1350} y={560} start={rev} seed={11} />}
    </>
  );
};

// =====================================================================================
export const Factor: SceneComponent = ({ scene }) => {
  const LL = (i: number, t = 0) => i <= 1 ? at(scene, i, t) : i === 2 ? at(scene, 2, 0.4 * t) : i === 3 ? at(scene, 2, 0.4 + 0.6 * t) : at(scene, i - 1, t);
  const f = useCurrentFrame();
  const X = 900;
  const rx = 230;
  const ry = 280;
  const rw = 520;
  const rh = 400;
  const st = 100; // the 6-wide strips
  const rectIn = F(f, LL(3, 0.62), 14);
  const vIn = F(f, LL(4, 0.45), 12);
  const hIn = F(f, LL(4, 0.78), 12);
  const flash = F(f, LL(5, 0.08), 8) * (1 - F(f, LL(5, 0.45), 8));
  const drop = F(f, LL(5, 0.55), 14);
  const rem = F(f, LL(6, 0.1), 14);
  const bl = (o: number) => (o <= 0 ? null : o);
  void bl;
  return (
    <>
      <Stage>
        <g opacity={rectIn}>
          <rect x={rx} y={ry} width={rw} height={rh} fill="#fff" stroke={C.ink} strokeWidth={7} />
          {/* vertical strip (6 wide) and horizontal strip (6 tall) */}
          <rect x={rx + rw - st} y={ry} width={st} height={rh} fill={C.red} fillOpacity={0.22 * vIn} />
          <rect x={rx} y={ry + rh - st} width={rw} height={st} fill={C.red} fillOpacity={0.22 * hIn} />
          <rect x={rx + rw - st} y={ry + rh - st} width={st} height={st} fill={C.red} fillOpacity={0.45 * flash} />
          <rect x={rx} y={ry} width={rw - st} height={rh - st} fill={C.primary} fillOpacity={0.28 * rem} stroke={C.primary} strokeWidth={8 * rem} />
          <line x1={rx + rw - st} y1={ry} x2={rx + rw - st} y2={ry + rh} stroke={C.red} strokeWidth={5} strokeDasharray="12 10" opacity={vIn} />
          <line x1={rx} y1={ry + rh - st} x2={rx + rw} y2={ry + rh - st} stroke={C.red} strokeWidth={5} strokeDasharray="12 10" opacity={hIn} />
        </g>
        {drop > 0 && (
          <g transform={`translate(0 ${(1 - drop) * -90})`} opacity={drop}>
            <rect x={rx + rw - st} y={ry + rh - st} width={st} height={st} fill={C.primary} fillOpacity={0.55} stroke={C.primary} strokeWidth={6} />
            <text x={rx + rw - st / 2} y={ry + rh - st / 2} fontSize={40} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">
              +36
            </text>
          </g>
        )}
        <Lbl p={[rx + (rw - st) / 2 + (rw - (rw - st)) * 0.5 * (1 - rem), ry - 40]} text="b" color={VIO} size={56} o={rectIn * (1 - rem)} />
        <Lbl p={[rx - 44, ry + rh / 2]} text="c" color={AMB_D} size={56} o={rectIn * (1 - rem)} />
        <Lbl p={[rx + (rw - st) / 2, ry - 40]} text="b − 6" color={GRN_D} size={52} o={rem} />
        <Lbl p={[rx - 76, ry + (rh - st) / 2]} text="c − 6" color={GRN_D} size={52} o={rem} />
        <Lbl p={[rx + rw - st / 2, ry + rh / 2 - 60]} text="6c" color={C.red} size={48} o={vIn * (1 - rem * 0.5)} />
        <Lbl p={[rx + rw / 2 - 50, ry + rh - st / 2]} text="6b" color={C.red} size={48} o={hIn * (1 - rem * 0.5)} />
        <Lbl p={[rx + rw - st / 2, ry + rh - st / 2]} text="6×6" color={C.red} size={34} o={flash * (1 - drop)} />
      </Stage>
      <Eq x={X} y={125} start={LL(0, 0.1)} size={64} tex={`\\dfrac1b+\\dfrac1c=\\dfrac16`} />
      <Tag x={1330} y={150} start={LL(1, 0.1)} out={LL(2, 0)} color={VIO} size={42}>
        × 6bc
      </Tag>
      <Eq x={X} y={320} start={LL(1, 0.55)} size={64} tex={`6c+6b=bc`} />
      <Eq x={X} y={430} start={LL(2, 0.35)} size={64} tex={`bc-6b-6c=0`} />
      <Eq x={X} y={540} start={LL(3, 0.2)} size={64} tex={`bc-6b-6c+${Cl(GRN_D, '36')}=${Cl(GRN_D, '36')}`} />
      <Tag x={900} y={625} start={LL(3, 0.25)} out={LL(6, 0.4)} color={GRN_D} size={34}>
        +36 both sides
      </Tag>
      <Eq x={X} y={670} start={LL(6, 0.55)} size={72} bg tex={`(b-6)(c-6)=36`} color={C.green} />
    </>
  );
};
