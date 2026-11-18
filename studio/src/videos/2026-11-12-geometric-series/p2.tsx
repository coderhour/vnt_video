import { useCurrentFrame } from 'remotion';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ARC, F, QFig, qPiece, qPx, qRem, type R4 } from './fig';
import { at, AMB, Chime, Eq, GRN, Mk, Tag, VIO, pulse, tA, tN, tR, tS, win } from './parts';

export const QO = { x: 150, y: 215, S: 600 };
const NS = (n: number) => `\\dfrac12 + \\dfrac14 + \\dfrac18 + \\dfrac1{16} + \\cdots`.slice(0, 0) + String(n);

/** Magnifier on the bottom-right corner of the square. */
const Mag: React.FC<{ cx: number; cy: number; r: number; k: number; upTo: number; gapN: number; o: number }> = ({ cx, cy, r, k, upTo, gapN, o }) => {
  if (o <= 0) return null;
  const { x: ox, y: oy, S } = QO;
  const cornerX = ox + S;
  const cornerY = oy + S;
  const gq = qPx(qRem(gapN), ox, oy, S);
  return (
    <g opacity={o}>
      <defs>
        <clipPath id="mag-clip">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={C.card} />
      <g clipPath="url(#mag-clip)">
        <g transform={`translate(${cx + r * 0.6} ${cy + r * 0.62}) scale(${k}) translate(${-cornerX} ${-cornerY})`}>
          {Array.from({ length: upTo }, (_, i) => {
            const q = qPx(qPiece(i) as R4, ox, oy, S);
            return <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fill={C.primary} fillOpacity={i % 2 === 0 ? 0.55 : 0.3} stroke={ARC} strokeWidth={2 / k} />;
          })}
          <rect x={gq.x + 1 / k} y={gq.y + 1 / k} width={gq.w - 2 / k} height={gq.h - 2 / k} fill={C.red} fillOpacity={0.1} stroke={C.red} strokeWidth={5 / k} strokeDasharray={`${12 / k} ${8 / k}`} />
          <rect x={ox} y={oy} width={S} height={S} fill="none" stroke={C.ink} strokeWidth={4 / k} />
        </g>
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.ink} strokeWidth={8} />
      <line x1={cx - r * 0.7} y1={cy + r * 0.7} x2={cx - r * 1.1} y2={cy + r * 1.1} stroke={C.ink} strokeWidth={0} />
    </g>
  );
};

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { x: ox, y: oy, S } = QO;
  const s4 = [0.28, 0.45, 0.63, 0.8].map((t) => at(scene, 0, t));
  const s10 = Array.from({ length: 6 }, (_, i) => at(scene, 3, 0.02 + i * 0.05));
  const s12 = [at(scene, 3, 0.8), at(scene, 3, 0.9)];
  const starts = [...s4, ...s10, ...s12];
  const hl = (k: number) => {
    if (k < 4) return pulse(f, starts[k], starts[k] + 18) + (k === 3 ? pulse(f, at(scene, 2, 0.8), at(scene, 2, 0.95)) : 0);
    return 0;
  };
  const sq = F(f, 0, 14);
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const gapO = F(f, at(scene, 2, 0.55), 10) * (1 - g(4, 0));
  const gapN = f >= s12[1] ? 12 : f >= s12[0] ? 11 : f >= starts[9] ? 10 : 4;
  const glowT = at(scene, 6, 0.76);
  const glow = F(f, glowT, 12) * (1 - F(f, glowT + 50, 25) * 0.5);
  const fly = F(f, at(scene, 5, 0.6), 22);
  const r1Out = 1 - g(2, 0.05);
  const topOut = 1 - g(5, 0);
  const lowOut = 1 - g(6, 0);
  const in6 = (t: number) => g(6, t);
  const barH = [120, 60, 30, 15, 7, 3];
  return (
    <>
      <Stage>
        <g opacity={sq}>
          <QFig ox={ox} oy={oy} S={S} starts={starts} hl={hl} glow={glow} gapN={gapN} gapO={gapO} labels={[s4[0] + 6, s4[1] + 6, s4[2] + 6]} labOut={at(scene, 2, 0.3)} />
        </g>
        {/* r hop from P1 to P2 */}
        <g opacity={g(1, 0.45) * (1 - g(2, 0.0))}>
          <path d={`M ${ox + 150} ${oy + 5} Q ${ox + 300} ${oy - 95} ${ox + 450} ${oy + 5}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${ox + 420} ${oy - 28} L ${ox + 452} ${oy + 5} L ${ox + 410} ${oy + 12}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Mag cx={1380} cy={640} r={190} k={9} upTo={f >= s12[1] ? 12 : f >= s12[0] ? 11 : 10} gapN={gapN} o={g(3, 0.6) * (1 - g(4, 0))} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 190, opacity: r1Out, whiteSpace: 'nowrap' }}>
        {[`\\dfrac12`, '+', `\\dfrac14`, '+', `\\dfrac18`, '+', `\\dfrac1{16}`, '+ \\cdots'].map((t, i) => (
          <span key={i} style={{ display: 'inline-block', marginRight: 12, opacity: i === 7 ? g(0, 0.82) : F(f, s4[Math.floor(i / 2)] + (i % 2 ? -4 : 0), 8) }}>
            <Tex tex={t} size={76} color={i === 0 && g(1, 0.1) > 0 ? VIO : C.ink} />
          </span>
        ))}
      </div>
      <Tag x={ox + 30} y={oy + 480} start={at(scene, 1, 0.25)} out={at(scene, 2, 0.0)} color={VIO} size={46}>a = ½</Tag>
      <Tag x={ox + 330} y={oy - 138} start={at(scene, 1, 0.55)} out={at(scene, 2, 0.0)} color={AMB} size={46}>r = ½</Tag>

      <Eq x={900} y={270} start={at(scene, 2, 0.12)} out={at(scene, 3, 0.0)} size={56} tex={`${tS()} = ${tA('\\dfrac12')} \\cdot \\dfrac{(${tR('1/2')})^{${tN()}} - 1}{${tR('1/2')} - 1}`} />
      <Eq x={900} y={470} start={at(scene, 2, 0.4)} out={at(scene, 3, 0.0)} size={64} tex={`= 1 - (1/2)^{${tN()}}`} />
      <div style={{ position: 'absolute', left: ox + S + 28, top: oy + S - 150, opacity: gapO * (1 - g(3, 0.3)) }}>
        <Tex tex={`\\color{#ef4343}\\text{gap} = (\\dfrac12)^{${tN()}}`} size={52} />
      </div>
      {/* r^n -> 0 */}
      <Eq x={900} y={170} start={at(scene, 4, 0.12)} out={at(scene, 5, 0)} size={60} tex={`-1 < ${tR('r')} < 1 \\quad\\Rightarrow\\quad ${tR('r')}^{${tN()}} \\to 0`} />
      <Stage>
        <g opacity={g(4, 0.4) * topOut}>
          {barH.map((h, i) => (
            <rect key={i} x={920 + i * 110} y={420 - h * F(f, at(scene, 4, 0.45 + i * 0.07), 8)} width={80} height={h * F(f, at(scene, 4, 0.45 + i * 0.07), 8)} rx={6} fill={AMB} fillOpacity={0.55} />
          ))}
          <line x1={900} x2={1620} y1={422} y2={422} stroke={C.ink} strokeWidth={4} />
        </g>
      </Stage>

      {/* S infinity */}
      <Eq x={900} y={150} start={at(scene, 5, 0.12)} out={at(scene, 6, 0)} size={56} tex={`${tS('S_\\infty')} = ${tA()} \\cdot \\dfrac{0 - 1}{${tR()} - 1}`} />
      <Eq x={900} y={300} start={at(scene, 5, 0.38)} out={at(scene, 6, 0)} size={56} tex={`= \\dfrac{{\\color{#ef4343}-}${tA()}}{${tR()} - 1}`} />
      <div style={{ position: 'absolute', left: 990 + 190 * fly, top: 300 + 125 * fly, fontSize: 70, fontWeight: 900, color: C.red, opacity: fly > 0 && fly < 1 ? 1 : 0 }}>−</div>
      <div style={{ position: 'absolute', left: 900, top: 460, opacity: g(5, 0.62), transform: `scale(${0.85 + 0.15 * g(5, 0.62)})`, transformOrigin: 'left center' }}>
        <div style={{ background: C.card, border: `7px solid ${GRN}`, borderRadius: 30, padding: '8px 40px', boxShadow: '0 12px 40px rgba(12,194,129,0.28)', display: 'inline-block' }}>
          <Tex tex={`${tS('S_\\infty')} = \\dfrac{${tA()}}{1 - ${tR()}}`} size={84} />
        </div>
      </div>

      <Eq x={900} y={140} start={at(scene, 6, 0.1)} size={52} tex={`\\dfrac{${tA('1/2')}}{1 - ${tR('1/2')}}`} />
      <Eq x={1250} y={140} start={at(scene, 6, 0.4)} size={52} tex={`= \\dfrac{1/2}{1/2}`} />
      <Eq x={1570} y={175} start={at(scene, 6, 0.7)} size={72} tex={`= ${tS('1')}`} />
      <Mk x={1780} y={190} ok start={at(scene, 6, 0.85)} />
      <div style={{ position: 'absolute', left: 900, top: 690, opacity: in6(0.88), }}>
        <div style={{ border: `7px solid ${AMB}`, borderRadius: 999, padding: '0 34px', background: C.card }}>
          <Tex tex={`-1 < ${tR('r')} < 1`} size={52} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 900, top: 765, opacity: in6(0.92), whiteSpace: 'nowrap' }}>
        <Tex tex={`\\color{#ef4343} r = 2:\\ 1,\\ 2,\\ 4,\\ 8,\\ \\ldots\\ \\nearrow`} size={52} />
      </div>
      <Chime at={at(scene, 6, 0.95)} />
    </>
  );
};
void [NS, win, GRN];
