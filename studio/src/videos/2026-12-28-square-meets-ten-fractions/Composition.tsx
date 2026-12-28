import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { AnsChip, EqC, F, Ring, TagC, TxtC } from './bits';
import { MAIN, NEG, RedX, SawFig, SolDot, VAR, Zoom, gx, gy, sqOff } from './Fig';
import { NumLine, Walk, XDot, type NLView } from './NL';
import { AMB, BLU, GRN, RED, SLUG, TICK, VIO, lineEnd, sq, wf } from './parts';

export { SLUG };

const T = String.raw;
const R = 1530; // centre of the text panel right of the figure
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const cN = (s = 'n') => col(VIO, s);
const cF = (s: string) => col(AMB, s);
const cP = (s: string) => col(GRN, s);
const FR = T`\{x\}`;
const FL = T`\lfloor x \rfloor`;
const pls = (f: number, a: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / d)));

// ---------- the real solutions (Figure S) and Figure V ----------
const CROSS: [number, number][] = [
  [-3.062, 9.377], [-2.416, 5.838], [-1.708, 2.918], [-0.916, 0.839], [0, 0], [1.127, 1.27], [2.764, 7.639],
];
const CROSS_V: [number, number][] = [[-2.196, 4.823], [-1.583, 2.505], [-0.873, 0.762], [0, 0], [1.268, 1.608]];
const mx = (x: number) => gx(MAIN, x);
const my = (y: number) => gy(MAIN, y);
const vx = (x: number) => gx(VAR, x);
const vy = (y: number) => gy(VAR, y);

// ---------- question card, choices ----------
const QCard: React.FC<{ x: number; y: number; sz: number; w?: number; six?: boolean }> = ({ x, y, sz, w, six }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many real numbers <Tex tex="x" size={sz} /> satisfy <Tex tex={six ? T`x^2 = 6\{x\}` : T`x^2 = 10\{x\}`} size={sz} />?
    </div>
  );
};
const VAL = ['5', '6', '7', '8', '9'];
const Choices: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : pls(f, pulses[i]);
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Figure N: the stepped number line with x = -2.7 ----------
const NView: NLView = { ox: 960, oy: 700, k: 200, bh: 70, ts: 52 };

// ===================================== intro =====================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = NView;
  const tZero = wf(scene, 0, 'zero point seven');
  const s = ease(f, tZero, 10);
  return (
    <>
      <Stage>
        <NumLine v={v} lo={-4} hi={4} />
        <XDot v={v} x={-2.7} label={NEG + '2.7'} r={16} o={F(f, 6, 10)} />
      </Stage>
      <EqC cx={960} y={180} start={3} tex={T`\{-2.7\} = {\color{#ef4343}?}`} size={120} />
      {f >= tZero && (
        <div style={{ position: 'absolute', left: 960 - 160, top: 360, width: 320, textAlign: 'center', fontSize: 120, fontWeight: 900, color: '#8a91a0', opacity: s, transform: `translateY(${(1 - s) * -50}px)` }}>
          0.7
          <div style={{ position: 'absolute', left: 0, top: '52%', height: 12, width: `${ease(f, tZero + 14, 8) * 100}%`, background: RED, borderRadius: 6 }} />
        </div>
      )}
    </>
  );
};

// ===================================== question =====================================
const Question: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const pulses = ['five', 'six', 'seven', 'eight', 'nine'].map((w) => wf(scene, 5, w));
  return (
    <>
      <QCard x={60} y={140} sz={56} />
      <EqC cx={960} y={280} start={wf(scene, 1, 'fractional part')} out={t(2)} tex={cF(FR)} size={130} />
      <EqC cx={960} y={280} start={wf(scene, 2, 'x minus')} out={t(4)} tex={`${cF(FR)} = x - ${cN(FL)}`} size={84} />
      <EqC cx={960} y={400} start={wf(scene, 2, 'the floor is')} out={t(4)} tex={`${cN(FL)} = \\text{greatest integer} \\le x`} size={60} />
      <EqC cx={500} y={520} start={wf(scene, 3, 'zero point seven')} out={t(4)} tex={T`\{2.7\} = 0.7`} size={72} />
      <EqC cx={1420} y={520} start={wf(scene, 3, 'zero point three')} out={t(4)} tex={T`\{-2.7\} = 0.3`} size={72} />
      <EqC cx={960} y={330} start={wf(scene, 4, 'x squared')} tex={`${cP('x^2')} = 10${cF(FR)}`} size={130} />
      <Choices x={60} y={700} size={60} pulses={pulses} />
    </>
  );
};

// ===================================== asked =====================================
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const v: NLView = { ...NView, oy: 690 };
  const tDot = wf(scene, 0, 'negative two point seven');
  const t3 = wf(scene, 0, 'negative three');
  const t2 = wf(scene, 0, 'negative two', 0, 0, 1);
  const lit3 = F(f, wf(scene, 1, 'negative three'), 8);
  const tWalk = wf(scene, 1, 'walk');
  const tZ = wf(scene, 1, 'zero point three');
  const w = F(f, tWalk, 26);
  const box = (c: string, tex: string) => (
    <div style={{ border: `6px solid ${c}`, borderRadius: 24, padding: '4px 30px', background: C.card }}>
      <Tex tex={tex} size={84} />
    </div>
  );
  const tBoth = wf(scene, 3, 'both sides');
  return (
    <>
      <QCard x={60} y={122} sz={50} />
      <Choices x={60} y={246} size={50} />
      <Stage>
        <NumLine v={v} lo={-4} hi={4} lit={(n) => (n === -3 ? lit3 : 0)} tick={(x) => (x === -3 ? Math.max(lit3, pls(f, t3)) : x === -2 ? pls(f, t2) : 0)} />
        <XDot v={v} x={-2.7} label={NEG + '2.7'} r={16} o={F(f, tDot, 10)} />
        <Walk v={v} a={-3} b={-3 + 0.3 * w} o={w > 0 ? 1 : 0} label={f >= tZ ? '0.3' : undefined} />
      </Stage>
      <EqC cx={960} y={365} start={wf(scene, 2, 'at least')} out={t(3)} tex={`0 \\le ${cF(FR)} < 1`} size={84} />
      {f >= tBoth && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 360, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, opacity: ease(f, tBoth, 10) }}>
          {box(GRN, cP('x^2'))}
          <Tex tex="=" size={84} />
          {box(AMB, `10${cF(FR)}`)}
        </div>
      )}
    </>
  );
};

// ===================================== pauses =====================================
const Pause1: SceneComponent = ({ scene }) => {
  const v: NLView = { ox: 700, oy: 730, k: 130, bh: 60, ts: 48 };
  return (
    <>
      <QCard x={60} y={150} w={1240} sz={50} />
      <EqC cx={680} y={312} start={0} tex={`${cF(FR)} = x - ${cN(FL)}`} size={64} />
      <Choices x={60} y={440} size={50} />
      <Stage>
        <NumLine v={v} lo={-4} hi={4} lit={(n) => (n === -3 ? 1 : 0)} tick={(x) => (x === -3 ? 1 : 0)} />
        <XDot v={v} x={-2.7} label={NEG + '2.7'} r={14} ls={52} />
        <Walk v={v} a={-3} b={-2.7} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <TagC cx={300} y={160} start={0} color={GRN} size={56}>Your turn!</TagC>
    <QCard x={60} y={290} w={1240} sz={50} six />
    <EqC cx={680} y={560} start={4} tex={`${cP('x^2')} = 6${cF(FR)}`} size={120} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ===================================== solution 1 =====================================
const Sol1Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const tSaw = wf(scene, 0, 'ten times');
  const par = F(f, wf(scene, 0, 'x squared'), 50);
  const g1 = wf(scene, 1, 'between one');
  const grow = F(f, g1 + 8, 50);
  const hl = F(f, g1, 8) * (1 - F(f, t(3), 8));
  const g2 = wf(scene, 2, 'climbs');
  const climb = F(f, g2, 50);
  const y10 = F(f, wf(scene, 3, 'below ten'), 10);
  const vert = F(f, wf(scene, 3, 'three point one six'), 10);
  const tBr = wf(scene, 4, 'negative four');
  const tEight = wf(scene, 4, "that's eight");
  const br = F(f, tBr, 10);
  const X = mx;
  const Y = my;
  return (
    <>
      <Stage>
        <SawFig g={MAIN} par={par} tooth={(n) => F(f, tSaw + (n + 4) * 8, 12)} wd={(n) => (n === 1 ? 6 + 7 * hl : 6)} yl={y10} lab1={par} lab2={F(f, tSaw + 30, 10)} />
        {[-3.162, 3.162].map((x) => (
          <line key={x} x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(16.8)} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" opacity={vert} />
        ))}
        <g opacity={hl * (1 - F(f, t(2), 8))}>
          <line x1={X(1)} x2={X(1 + grow)} y1={Y(0)} y2={Y(0)} stroke={AMB} strokeWidth={11} strokeLinecap="round" />
        </g>
        <g opacity={F(f, t(2), 8) * hl}>
          <circle cx={X(1 + climb)} cy={Y(10 * climb)} r={13} fill={AMB} stroke="#fff" strokeWidth={3} />
        </g>
        <g opacity={br}>
          <path d={`M ${X(-4)} 170 L ${X(-4)} 148 L ${X(4)} 148 L ${X(4)} 170`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </Stage>
      <EqC cx={R} y={240} start={wf(scene, 3, 'x squared')} tex={`${cP('x^2')} < 10`} size={76} />
      <EqC cx={R} y={370} start={wf(scene, 3, 'between negative')} tex={T`-\sqrt{10} < x < \sqrt{10}`} size={60} />
      <EqC cx={R} y={480} start={wf(scene, 3, 'three point one six')} tex={T`\sqrt{10} \approx 3.16`} size={64} />
      <TagC cx={R} y={620} start={tEight} color={VIO} size={60}>8 steps</TagC>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const z1 = F(f, t(1, 0.05), 14) * (1 - F(f, t(2), 14));
  const z5 = F(f, t(5, 0.05), 14);
  const zOn = Math.max(z1, z5);
  const zc = { ox: 675, oy: 810 };
  const tH = wf(scene, 2, 'height zero');
  const tZ0 = wf(scene, 2, 'x equals zero');
  const tW = wf(scene, 3, 'whole number');
  const tSq = wf(scene, 4, 'those squares');
  const tAll = wf(scene, 4, 'all end above');
  const tOne = wf(scene, 1, 'exactly once');
  const tStay = wf(scene, 5, 'stays above');
  const lit = (n: number) => (n >= -4 && n <= 2 ? F(f, tAll + (n + 4) * 6, 8) : 0);
  const sqs = [-3, -2, -1, 0, 1, 2, 3];
  const OUT = (a: number, b: number) => F(f, a, 10) * (1 - F(f, b, 10));
  // mini picture: a line meets a parabola twice
  const mp = (u: number): [number, number] => [1520 + 150 * u, 600 - 200 * u * u];
  const mini = Array.from({ length: 41 }, (_, i) => mp(-1.2 + i * 0.06).join(',')).join(' ');
  const m1 = mp(-0.9);
  const m2 = mp(0.6);
  return (
    <>
      <Stage>
        <Zoom s={1 + 0.4 * zOn} ox={zc.ox} oy={zc.oy}>
          <SawFig g={MAIN} yl={1} wd={(n) => 6 + 5 * lit(n) + (n === 1 ? 7 * z1 : 0) + (n === 0 ? 5 * z5 : 0)} lab1={1 - zOn} lab2={1 - zOn} />
          {/* L2: the filled start dots glow, ring at x = 0 */}
          {[-4, -3, -2, -1, 0, 1, 2, 3].map((n) => (
            <circle key={n} cx={mx(n)} cy={my(0)} r={20} fill={AMB} opacity={0.35 * F(f, tH + (n + 4) * 4, 8) * (1 - F(f, t(3), 10))} />
          ))}
          <Ring cx={mx(0)} cy={my(0)} start={tZ0} end={t(3)} color={BLU} r={20} />
          {/* L1: zoom picture of [1, 2) */}
          <g opacity={z1}>
            <circle cx={mx(1)} cy={my(1)} r={9} fill={GRN} />
            <circle cx={mx(2)} cy={my(4)} r={9} fill={GRN} />
            <circle cx={mx(1)} cy={my(0)} r={9} fill={AMB} />
          </g>
          <SolDot x={mx(1.127)} y={my(1.27)} o={F(f, tOne, 8) * z1} color={BLU} />
          {/* L3 / L4: the whole numbers on the parabola and their squares */}
          {sqs.map((n, i) => {
            const o = F(f, tW + i * 5, 8);
            const lo = F(f, tSq + i * 6, 8) * (1 - z5);
            const [dx, dy] = sqOff(MAIN, n);
            return (
              <g key={n}>
                <circle cx={mx(n)} cy={my(n * n)} r={8} fill={VIO} opacity={o} />
                <text x={mx(n) + dx} y={my(n * n) + dy} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={VIO} stroke={C.bg} strokeWidth={8} paintOrder="stroke" opacity={lo}>
                  {n * n}
                </text>
              </g>
            );
          })}
          {/* L5: x = 0 */}
          <SolDot x={mx(0)} y={my(0)} o={F(f, tStay - 20, 8) * z5} color={BLU} />
        </Zoom>
      </Stage>
      {/* panel */}
      <Stage>
        <g opacity={OUT(0, t(1))}>
          <rect x={1170} y={200} width={700} height={430} rx={28} fill={C.card} />
          <polyline points={mini} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" />
          <line x1={mp(-1.25)[0]} y1={492 + 60 * -1.25} x2={mp(1.1)[0]} y2={492 + 60 * 1.1} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
          <circle cx={m1[0]} cy={m1[1]} r={14} fill={BLU} stroke="#fff" strokeWidth={4} opacity={F(f, wf(scene, 0, 'twice'), 8)} />
          <circle cx={m2[0]} cy={m2[1]} r={14} fill={BLU} stroke="#fff" strokeWidth={4} opacity={F(f, wf(scene, 0, 'twice'), 8)} />
        </g>
      </Stage>
      <TxtC cx={R} y={660} start={wf(scene, 0, 'at most twice')} out={t(1)} w={700}>a line meets a parabola at most 2 times</TxtC>
      <TxtC cx={R} y={230} start={wf(scene, 1, 'starts under')} out={t(3)} w={700}>starts under, ends over</TxtC>
      <TagC cx={R} y={340} start={tOne} out={t(3)} color={BLU} size={52}>exactly 1 crossing</TagC>
      <TxtC cx={R} y={450} start={tOne + 24} out={t(3)} w={700} color={C.muted}>a second crossing would put it back under</TxtC>
      <TxtC cx={R} y={640} start={wf(scene, 2, 'under the parabola')} out={t(3)} w={700}>height 0 is under the parabola, except at x = 0</TxtC>
      <TxtC cx={R} y={250} start={wf(scene, 3, 'the parabola')} out={t(4)} w={680}>a tooth ending at 2: the parabola is at 2² = 4</TxtC>
      <EqC cx={R} y={380} start={wf(scene, 4, 'nine or less')} out={t(5)} tex={T`9 \text{ or less} < 10`} size={64} />
      <EqC cx={R} y={260} start={wf(scene, 5, 'stays above')} tex={T`10x > x^2`} size={72} />
      <EqC cx={R} y={380} start={wf(scene, 5, 'stays above')} tex={T`\text{for } 0 < x < 1`} size={60} />
    </>
  );
};

const Sol1Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const redT = F(f, t(0, 0.05), 10);
  const tCnt = wf(scene, 4, 'count');
  const dotT = (k: number) => (k < 6 ? tCnt + 6 + k * 11 : wf(scene, 5, "it's"));
  const cnt = CROSS.filter((_, k) => f >= dotT(k)).length;
  const tSeven = wf(scene, 5, 'seven');
  const tImp = wf(scene, 3, 'impossible');
  // inset: magnified view of the first crossing, 23 px from the open circle at (-3, 10)
  const IC = { x: R, y: 716, r: 130, z: 4 };
  const P = { x: 266, y: my(9.67) };
  const par: string[] = [];
  for (let x = -3.3; x <= -2.8; x += 0.01) par.push(`${mx(x).toFixed(1)},${my(x * x).toFixed(1)}`);
  const insO = F(f, dotT(0), 10);
  return (
    <>
      <Stage>
        <SawFig g={MAIN} yl={1} col={(n) => (n === 3 && redT > 0.5 ? RED : AMB)} wd={(n) => (n === 3 ? 6 + 5 * redT : 6)} lab1={1} lab2={1} />
        {[-3, -2, -1, 0, 1, 2, 3].map((n) => (
          <circle key={n} cx={mx(n)} cy={my(n * n)} r={8} fill={VIO} opacity={0.6} />
        ))}
        <g opacity={redT}>
          <circle cx={mx(4)} cy={my(16)} r={9} fill={RED} />
          <line x1={mx(4)} x2={mx(4)} y1={my(10) - 14} y2={my(16) + 12} stroke={RED} strokeWidth={5} strokeDasharray="8 8" />
          <text x={mx(4) + 62} y={my(16)} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={RED} stroke={C.bg} strokeWidth={8} paintOrder="stroke">
            16
          </text>
        </g>
        {CROSS.map(([x, y], k) => {
          const o = F(f, dotT(k), 6);
          const dt = f - tSeven - k * 4;
          const pulse = dt > 0 && dt < 20 ? 1 + 0.45 * Math.sin((dt / 20) * Math.PI) : 1;
          return <SolDot key={k} x={mx(x)} y={my(y)} o={o} r={8 * pulse} color={BLU} />;
        })}
        <defs>
          <clipPath id="inset">
            <circle cx={IC.x} cy={IC.y} r={IC.r - 4} />
          </clipPath>
        </defs>
        <g opacity={insO}>
          <circle cx={P.x} cy={P.y} r={IC.r / IC.z} fill="none" stroke={VIO} strokeWidth={5} />
          <circle cx={IC.x} cy={IC.y} r={IC.r} fill={C.card} stroke={VIO} strokeWidth={6} />
          <g clipPath="url(#inset)">
            <g transform={`translate(${IC.x} ${IC.y}) scale(${IC.z}) translate(${-P.x} ${-P.y})`}>
              <polyline points={par.join(' ')} fill="none" stroke={GRN} strokeWidth={1.6} />
              <line x1={mx(-4)} y1={my(0)} x2={mx(-3)} y2={my(10)} stroke={AMB} strokeWidth={1.6} />
              <circle cx={mx(-3)} cy={my(10)} r={2.4} fill={C.card} stroke={AMB} strokeWidth={1.2} />
              <circle cx={mx(CROSS[0][0])} cy={my(CROSS[0][1])} r={2.4} fill={BLU} />
            </g>
          </g>
        </g>
        <RedX x={1195} y={502} o={F(f, tImp, 8) * (1 - F(f, t(4), 8))} size={44} />
      </Stage>
      <EqC cx={R} y={250} start={wf(scene, 1, 'the floor is')} out={t(2)} tex={`${cN(FL)} = 3`} size={68} />
      <EqC cx={R} y={370} start={wf(scene, 1, 'ten times')} out={t(2)} tex={T`10(x - 3)`} size={68} />
      <EqC cx={R} y={480} start={wf(scene, 1, 'ten x')} out={t(2)} tex={T`= 10x - 30`} size={68} />
      <EqC cx={R} y={215} start={wf(scene, 2, 'set that')} out={t(4)} tex={T`x^2 = 10x - 30`} size={64} />
      <EqC cx={R} y={335} start={wf(scene, 2, 'x squared')} out={t(4)} tex={T`x^2 - 10x + 30 = 0`} size={64} />
      <EqC cx={R} y={455} start={wf(scene, 2, 'the square of')} out={t(4)} tex={T`(x - 5)^2 + 5 = 0`} size={68} />
      <EqC cx={R} y={580} start={wf(scene, 3, 'never negative')} out={t(4)} tex={T`(x - 5)^2 \ge 0`} size={64} />
      <EqC cx={R} y={690} start={tImp} out={t(4)} tex={T`(x - 5)^2 + 5 \ge 5`} size={64} />
      <TagC cx={R} y={240} start={tCnt + 6} color={BLU} size={60}>crossings: {Math.max(1, cnt)}</TagC>
      <AnsChip x={R} y={390} start={tSeven} chime={lineEnd(scene, 5)} size={96}>C · 7 ✓</AnsChip>
      <Confetti x={R} y={470} start={tSeven + 4} seed={7} />
    </>
  );
};

// ===================================== solution 2 =====================================
const Sol2Solve: SceneComponent = ({ scene }) => {
  const tSq = wf(scene, 2, 'the square');
  return (
    <>
      <EqC cx={520} y={200} start={wf(scene, 0, 'call the floor')} tex={`${cN(FL)} = ${cN('n')}`} size={76} />
      <EqC cx={520} y={330} start={wf(scene, 0, 'x minus n')} tex={`${cF(FR)} = x - ${cN('n')}`} size={76} />
      <EqC cx={520} y={470} start={wf(scene, 1, 'so x squared')} tex={`x^2 = 10(x - ${cN('n')}) = 10x - 10${cN('n')}`} size={60} />
      <EqC cx={1440} y={200} start={wf(scene, 2, 'complete')} tex={`x^2 - 10x = -10${cN('n')}`} size={60} />
      <EqC cx={1440} y={330} start={tSq + 22} tex={`x^2 - 10x + 25 = 25 - 10${cN('n')}`} size={60} />
      <EqC cx={1440} y={460} start={wf(scene, 2, 'the square of')} tex={`(x - 5)^2 = 25 - 10${cN('n')}`} size={64} />
      <EqC cx={960} y={650} start={wf(scene, 3, 'x is five')} out={wf(scene, 4, 'with plus')} tex={`x = 5 \\pm \\sqrt{25 - 10${cN('n')}}`} size={84} />
      <EqC cx={560} y={640} start={wf(scene, 4, 'with plus')} strike={wf(scene, 4, 'but')} tex={`x = 5 + \\sqrt{25 - 10${cN('n')}}`} size={64} />
      <TxtC cx={560} y={750} start={wf(scene, 4, 'at least')} color={RED} w={800}>x ≥ 5, but x &lt; √10</TxtC>
      <EqC cx={1360} y={640} start={wf(scene, 4, 'only minus')} color={C.green} tex={`x = 5 - \\sqrt{25 - 10${cN('n')}}`} size={64} />
    </>
  );
};

const ROWS: { n: number; x: string; b: string }[] = [
  { n: -4, x: T`5 - \sqrt{65}`, b: T`-4 < x < -3` },
  { n: -3, x: T`5 - \sqrt{55}`, b: T`-3 < x < -2` },
  { n: -2, x: T`5 - \sqrt{45}`, b: T`-2 < x < -1` },
  { n: -1, x: T`5 - \sqrt{35}`, b: T`-1 < x < 0` },
  { n: 0, x: T`5 - \sqrt{25} = 0`, b: T`x = 0` },
  { n: 1, x: T`5 - \sqrt{15}`, b: T`1 < x < 2` },
  { n: 2, x: T`5 - \sqrt{5}`, b: T`2 < x < 3` },
  { n: 3, x: T`5 - \sqrt{-5}`, b: '' },
];
const rowY = (i: number) => 190 + 76 * i;
const Chk: React.FC<{ x: number; y: number; start: number; pulse?: number }> = ({ x, y, start, pulse = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.1, pop(f, start)) * (1 + 0.3 * pls(f, pulse));
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - 27, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Sol2Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const tN = wf(scene, 0, 'negative four');
  const o3 = sq(scene, 3, 'negative three negative two negative one zero one two', 'same way');
  const xT = [wf(scene, 1, 'five minus root'), o3[1], o3[3], o3[5], o3[6], o3[7], o3[8], wf(scene, 4, 'needs')];
  const bT = [wf(scene, 2, 'negative four'), ...xT.slice(1, 7).map((a) => a + 14)];
  const kT = [wf(scene, 2, 'fits'), ...xT.slice(1, 7).map((a) => a + 30)];
  const tFive = wf(scene, 5, 'each n');
  return (
    <>
      <EqC cx={420} y={190} start={0} tex={`x = 5 - \\sqrt{25 - 10${cN('n')}}`} size={56} color={C.green} />
      <EqC cx={420} y={320} start={wf(scene, 0, 'still between')} out={t(2)} tex={T`-\sqrt{10} < x < \sqrt{10}`} size={60} />
      <EqC cx={420} y={320} start={wf(scene, 2, 'between eight')} tex={T`8 < \sqrt{65} < 9`} size={60} />
      <AnsChip x={420} y={420} start={wf(scene, 5, "that's seven")} chime={lineEnd(scene, 5)} size={110}>7</AnsChip>
      <TagC cx={420} y={615} start={wf(scene, 6, 'picture')} color={GRN} light size={50}>graph: quick count</TagC>
      <TagC cx={420} y={722} start={wf(scene, 6, 'algebra', 0, 0, 0)} color={VIO} light size={50}>algebra: each exact x</TagC>
      <TxtC cx={870} y={125} start={tN} size={50} color={C.muted} w={200}>n</TxtC>
      <TxtC cx={1180} y={125} start={tN} size={50} color={C.muted} w={300}>x</TxtC>
      <TxtC cx={1580} y={125} start={tN} size={50} color={C.muted} w={300}>between</TxtC>
      {ROWS.map((r, i) => (
        <div key={r.n}>
          <TxtC cx={870} y={rowY(i)} start={tN + i * 6} size={60} color={VIO} weight={900} w={200}>{r.n < 0 ? NEG + -r.n : r.n}</TxtC>
          <EqC cx={1180} y={rowY(i)} start={xT[i]} tex={r.x} size={56} color={r.n === 3 ? RED : C.ink} />
          {r.b && <EqC cx={1580} y={rowY(i)} start={bT[i]} tex={r.b} size={56} />}
          {r.b && <Chk x={1820} y={rowY(i) + 4} start={kT[i]} pulse={tFive + i * 4} />}
        </div>
      ))}
      <Stage>
        <RedX x={1820} y={rowY(7) + 34} o={F(f, wf(scene, 4, 'no real number'), 8)} size={46} />
      </Stage>
    </>
  );
};

// ===================================== traps =====================================
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const mir = F(f, t(1, 0.1), 10) * (1 - F(f, t(2), 10));
  const tL = wf(scene, 1, 'two solutions');
  const tRt = wf(scene, 1, 'two on the right');
  const tZ = wf(scene, 1, 'plus zero');
  const c2L = wf(scene, 2, 'four solutions');
  const c2R = wf(scene, 2, 'two on the right');
  const tZ3 = wf(scene, 3, 'x equals zero');
  const tD = wf(scene, 4, 'the last tooth');
  const dRed = F(f, tD, 10);
  const tE = wf(scene, 5, 'whole numbers');
  const tT = wf(scene, 5, 'the teeth between');
  const realO = (k: number) => {
    const x = CROSS[k][0];
    const a = x < 0 ? c2L : x > 0 ? c2R : tZ3;
    return F(f, a + (x < 0 ? -k * 0 : 0), 8);
  };
  return (
    <>
      <Stage>
        <SawFig g={MAIN} yl={1} dimT={(n) => (n < 0 ? 1 - 0.75 * mir : 1)} col={(n) => (n === 3 && dRed > 0.5 ? RED : AMB)} wd={(n) => (n === 3 ? 6 + 5 * dRed : 6)} lab1={1} lab2={1} />
        {/* L1: the mirrored sawtooth, for x < 0 */}
        <g opacity={mir}>
          {[0, 1, 2, 3].map((k) => (
            <g key={k}>
              <line x1={mx(-k - 1)} y1={my(10)} x2={mx(-k)} y2={my(0)} stroke={RED} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
              <circle cx={mx(-k - 1)} cy={my(10)} r={8} fill={C.bg} stroke={RED} strokeWidth={4} />
              <circle cx={mx(-k)} cy={my(0)} r={8} fill={RED} />
            </g>
          ))}
        </g>
        <SolDot x={mx(-1.127)} y={my(1.27)} o={F(f, tL, 8) * (1 - F(f, t(2), 10))} color={RED} />
        <SolDot x={mx(-2.764)} y={my(7.639)} o={F(f, tL + 12, 8) * (1 - F(f, t(2), 10))} color={RED} />
        <SolDot x={mx(1.127)} y={my(1.27)} o={F(f, tRt, 8) * (1 - F(f, t(2), 10))} color={RED} />
        <SolDot x={mx(2.764)} y={my(7.639)} o={F(f, tRt + 12, 8) * (1 - F(f, t(2), 10))} color={RED} />
        <SolDot x={mx(0)} y={my(0)} o={F(f, tZ, 8) * (1 - F(f, t(2), 10))} color={RED} />
        {/* L2: the real solutions */}
        {CROSS.map(([x, y], k) => (
          <SolDot key={k} x={mx(x)} y={my(y)} o={realO(k)} color={BLU} />
        ))}
        <Ring cx={mx(0)} cy={my(0)} start={tZ3} end={tZ3 + 50} color={RED} r={22} />
        {/* L5: nine whole numbers, then the eight steps between them */}
        {Array.from({ length: 9 }, (_, i) => i - 4).map((n) => {
          const o = ease(f, tE + 4 + (n + 4) * 3, 4) * (1 - ease(f, tE + 70, 10));
          return o > 0 ? <circle key={n} cx={mx(n)} cy={my(0)} r={17} fill="none" stroke={RED} strokeWidth={6} opacity={o} /> : null;
        })}
        {Array.from({ length: 8 }, (_, i) => i - 4).map((n) => (
          <rect key={n} x={mx(n) + 4} y={my(0) - 34} width={110 - 8} height={30} rx={8} fill={AMB} opacity={0.4 * F(f, tT + (n + 4) * 5, 8)} />
        ))}
      </Stage>
      <TagC cx={R} y={240} start={wf(scene, 0, 'five')} out={t(3)} color={RED} size={72}>A · 5</TagC>
      <EqC cx={R} y={370} start={wf(scene, 0, 'zero point seven')} out={t(3)} strike={wf(scene, 0, 'zero point seven') + 26} tex={T`\{-2.7\} = 0.7`} size={64} />
      <EqC cx={R} y={480} start={wf(scene, 0, 'zero point seven') + 50} out={t(3)} color={C.green} tex={T`\{-2.7\} = 0.3`} size={64} />
      <TagC cx={1360} y={600} start={tL} out={t(2)} color={RED} size={52}>2 left</TagC>
      <TagC cx={1700} y={600} start={tRt} out={t(2)} color={RED} size={52}>2 right</TagC>
      <TagC cx={R} y={700} start={tZ} out={t(2)} color={RED} size={52}>+ x = 0</TagC>
      <TagC cx={mx(-2.1)} y={308} start={c2L} out={t(3)} color={BLU} size={52}>4 left</TagC>
      <TagC cx={mx(2.1)} y={308} start={c2R} out={t(3)} color={BLU} size={52}>2 right</TagC>
      <TagC cx={R} y={240} start={wf(scene, 3, 'six')} out={t(4)} color={RED} size={72}>B · 6</TagC>
      <EqC cx={R} y={380} start={wf(scene, 3, 'both sides')} out={t(4)} tex={T`0^2 = 10 \times 0`} size={72} />
      <TagC cx={R} y={240} start={wf(scene, 4, 'eight')} out={t(5)} color={RED} size={72}>D · 8</TagC>
      <TxtC cx={R} y={380} start={wf(scene, 4, 'never meets')} out={t(5)} color={RED} w={700}>never meets the parabola</TxtC>
      <TagC cx={R} y={240} start={wf(scene, 5, 'nine')} color={RED} size={72}>E · 9</TagC>
      <TxtC cx={R} y={380} start={tE} w={700}>9 whole numbers</TxtC>
      <TxtC cx={R} y={480} start={tT} w={700} color={AMB}>8 teeth between them</TxtC>
    </>
  );
};

// ===================================== variant =====================================
const Variant: SceneComponent = ({ scene }) => (
  <>
    <TagC cx={300} y={160} start={0} color={GRN} size={56}>Your turn!</TagC>
    <QCard x={60} y={290} w={1800} sz={62} six />
    <EqC cx={960} y={540} start={wf(scene, 0, 'six')} tex={`${cP('x^2')} = 6${cF(FR)}`} size={140} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const par = F(f, 3, 40);
  const y6 = F(f, wf(scene, 0, 'below six'), 10);
  const vert = F(f, wf(scene, 0, 'two point four five'), 10);
  const br = F(f, wf(scene, 1, 'negative three'), 10);
  const tSq = wf(scene, 2, 'squares');
  const tTeeth = wf(scene, 2, 'beats');
  const tFive = wf(scene, 5, 'five solutions');
  const dotT = (k: number) => wf(scene, 5, 'five teeth') + k * 10;
  const lit = (n: number) => (n >= -3 && n <= 1 ? F(f, tTeeth + (n + 3) * 5, 8) : 0);
  const redT = F(f, t(3), 10);
  const hs = [-2, -1, 0, 1, 2];
  return (
    <>
      <Stage>
        <SawFig g={VAR} par={par} tooth={(n) => F(f, 8 + (n + 3) * 7, 12)} yl={y6} col={(n) => (n === 2 && redT > 0.5 ? RED : AMB)} wd={(n) => 6 + 5 * lit(n) + (n === 2 ? 5 * redT : 0)} />
        {[-2.449, 2.449].map((x) => (
          <line key={x} x1={vx(x)} x2={vx(x)} y1={vy(0)} y2={vy(9.6)} stroke={VIO} strokeWidth={5} strokeDasharray="14 10" opacity={vert} />
        ))}
        <g opacity={br}>
          <path d={`M ${vx(-3)} 170 L ${vx(-3)} 148 L ${vx(3)} 148 L ${vx(3)} 170`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        </g>
        {hs.map((n, i) => {
          const o = F(f, tSq + i * 6, 8);
          const [dx, dy] = sqOff(VAR, n);
          return (
            <g key={n} opacity={o}>
              <circle cx={vx(n)} cy={vy(n * n)} r={8} fill={VIO} />
              <text x={vx(n) + dx} y={vy(n * n) + dy} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={VIO} stroke={C.bg} strokeWidth={8} paintOrder="stroke">
                {n * n}
              </text>
            </g>
          );
        })}
        <g opacity={redT}>
          <circle cx={vx(3)} cy={vy(9)} r={9} fill={RED} />
          <line x1={vx(3)} x2={vx(3)} y1={vy(6) - 14} y2={vy(9) + 12} stroke={RED} strokeWidth={5} strokeDasharray="8 8" />
        </g>
        {CROSS_V.map(([x, y], k) => {
          const dt = f - tFive - k * 4;
          const pulse = dt > 0 && dt < 20 ? 1 + 0.45 * Math.sin((dt / 20) * Math.PI) : 1;
          return <SolDot key={k} x={vx(x)} y={vy(y)} o={F(f, dotT(k), 6)} r={9 * pulse} color={BLU} />;
        })}
        <RedX x={1195} y={545} o={F(f, wf(scene, 4, 'impossible'), 8) * (1 - F(f, t(5), 8))} size={44} />
      </Stage>
      <EqC cx={R} y={240} start={wf(scene, 0, 'x is between')} out={t(3)} tex={T`-\sqrt{6} < x < \sqrt{6}`} size={60} />
      <EqC cx={R} y={350} start={wf(scene, 0, 'two point four five')} out={t(3)} tex={T`\sqrt{6} \approx 2.45`} size={64} />
      <EqC cx={R} y={470} start={wf(scene, 2, 'four or less')} out={t(3)} tex={T`4 \text{ or less} < 6`} size={64} />
      <EqC cx={1505} y={250} start={wf(scene, 3, 'x squared')} out={t(5)} tex={T`x^2 = 6(x - 2) = 6x - 12`} size={56} />
      <EqC cx={R} y={380} start={wf(scene, 4, 'makes')} out={t(5)} tex={T`x^2 - 6x + 12 = 0`} size={60} />
      <EqC cx={R} y={500} start={wf(scene, 4, 'the square')} out={t(5)} tex={T`(x - 3)^2 + 3 = 0`} size={64} />
      <AnsChip x={R} y={400} start={tFive} chime={lineEnd(scene, 5)} size={140}>5</AnsChip>
      <Confetti x={R} y={470} start={tFive + 4} seed={9} />
    </>
  );
};

// ===================================== recap =====================================
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const v: NLView = { ...NView, oy: 620 };
  const st = (n: number) => t(1, 0.2 + (n + 4) * 0.07);
  return (
    <>
      <EqC cx={960} y={170} start={wf(scene, 0, 'fractional part')} tex={`0 \\le ${cF(FR)} < 1`} size={120} />
      <Stage>
        <g opacity={F(f, t(1), 10)}>
          <NumLine v={v} lo={-4} hi={4} lit={(n) => F(f, st(n), 8)} />
          {CROSS.map(([x], k) => (
            <XDot key={k} v={v} x={x} r={14} o={F(f, st(k - 4) + 6, 8)} />
          ))}
        </g>
      </Stage>
      <SignOff start={t(2, 0.05)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-graph': Sol1Graph,
  'sol1-count': Sol1Count,
  'sol1-last': Sol1Last,
  'sol2-solve': Sol2Solve,
  'sol2-test': Sol2Test,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// Thumbnail: Figure N cropped to -4 ... 0, the blue dot at -2.7. No answer, no walk arrow, no 0.3, no sawtooth.
export const Thumb: React.FC = () => {
  const v: NLView = { ox: 380, oy: 340, k: 140, c: -2, bh: 130, ts: 58 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 84 }}>{'{−2.7} = '}<span style={{ color: C.red }}>?</span></span>]}>
      <svg viewBox="0 0 760 640" style={{ width: '100%', height: '100%' }}>
        <NumLine v={v} lo={-4} hi={0} ext={0.35} />
        <XDot v={v} x={-2.7} r={20} label={NEG + '2.7'} ls={64} />
      </svg>
    </ThumbFrame>
  );
};
