import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { BTable, Card, CHIME, Chip, Coin, Dip, GRN, Lbl, Mk, NEVER, PUR, QC, Svg, TexAt, TICK, TRow, win, XC, AX } from './parts';
import { Choices } from '../../lib/ui';

const L = at;

const SPLIT = ['0 × 1', '1 × 1', '1 × 2', '2 × 2', '2 × 3', '3 × 3', '3 × 4', '4 × 4', '4 × 5', '5 × 5'];
const BEST = [0, 1, 2, 4, 6, 9, 12, 16, 20, 25];

// ============================================================ sol1-table
export const SolTable: SceneComponent = ({ scene }) => {
  const st = [L(scene, 0, 0.1), L(scene, 1, 0.1), L(scene, 2, 0.1), L(scene, 3, 0.1), L(scene, 4, 0.1), L(scene, 5, 0.1), ...[0, 1, 2, 3].map((k) => L(scene, 6, 0.1 + 0.12 * k))];
  const rows: TRow[] = range(10).map((i) => ({ a: i + 1, split: SPLIT[i], best: BEST[i], start: st[i], pairsAt: i === 0 ? L(scene, 1, 0.1) : st[i] + 12 }));
  return (
    <>
      <BTable rows={rows} B={10} />
      <Lbl x={1450} y={140} w={470} size={48} color={C.muted} start={L(scene, 1, 0.5)} end={L(scene, 7, 0)}>
        <span style={{ display: 'inline-block', width: 40, height: 40, boxSizing: 'border-box', border: `5px solid ${C.red}`, borderRadius: 8, marginRight: 14, verticalAlign: 'middle' }} />= tie: not less
      </Lbl>
      <TexAt x={1660} y={230} w={560} size={48} start={L(scene, 7, 0.05)} tex={`1+3+5+8\\textcolor{transparent}{=17}`} />
      <TexAt x={1660} y={230} w={560} size={48} start={L(scene, 7, 0.5)} tex="1+3+5+8=17" />
      <TexAt x={1660} y={350} w={480} size={48} start={L(scene, 7, 0.72)} tex={`4\\times 10=40`} />
      <TexAt x={1660} y={460} w={480} size={50} start={L(scene, 8, 0.1)} tex="17+40=57" color={C.green} />
      <Answer x={1660} y={715} value="B" start={L(scene, 8, 1)} chime={CHIME} />
      <Confetti x={1660} y={715} start={L(scene, 8, 1)} seed={7} />
    </>
  );
};

// ============================================================ sol2-square
const gx = (x: number) => 190 + 150 * x;
const gy = (y: number) => 520 - 90 * y;
export const SolSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, L(scene, 0, 0.45), 40);
  const pts = Array.from({ length: 47 }, (_, i) => -0.1 + (4.2 * i) / 46).map((x) => `${gx(x)},${gy(x * x - 4 * x + 3)}`).join(' ');
  const pulse = ease(f, L(scene, 1, 0.5), 8) * (1 + 0.35 * Math.sin((f - L(scene, 1, 0.5)) / 4));
  const ax = ease(f, L(scene, 3, 0.4), 14);
  return (
    <>
      <Svg>
        <rect x={100} y={125} width={780} height={575} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
        <rect x={100} y={520} width={780} height={180} fill={C.primarySoft} opacity={ease(f, L(scene, 1, 0.1), 14)} />
        <line x1={100} y1={520} x2={880} y2={520} stroke={C.muted} strokeWidth={3} />
        <line x1={gx(2)} y1={125} x2={gx(2)} y2={700} stroke={C.violet} strokeWidth={5} strokeDasharray="10 12" opacity={ax} />
        <polyline points={pts} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} fill="none" stroke={C.primary} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        {[[0, 3], [1, 0], [2, -1], [3, 0], [4, 3]].map(([x, y]) => (
          <circle key={x} cx={gx(x)} cy={gy(y)} r={x === 2 ? 13 + 8 * pulse : 11} fill={x === 2 ? C.red : C.violet} stroke="#fff" strokeWidth={3} opacity={ease(f, L(scene, 0, 0.9), 10)} />
        ))}
        {[0, 1, 2, 3, 4].map((x) => <text key={x} x={gx(x)} y={578} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted} stroke="#fff" strokeWidth={8} paintOrder="stroke">{x}</text>)}
      </Svg>
      <Lbl x={120} y={135} w={360} size={48} color={C.muted} start={0}>a = 4, b = 3</Lbl>
      <Lbl x={510} y={135} w={360} size={48} color={PUR} start={L(scene, 3, 0.4)}>x = a/2 = 2</Lbl>
      <TexAt x={1400} y={150} w={900} size={58} start={L(scene, 0, 0.1)} tex="y=x^2-ax+b" />
      <TexAt x={1400} y={290} w={900} size={48} start={L(scene, 2, 0.15)} tex={`x^2-ax+\\dfrac{a^2}{4}+b-\\dfrac{a^2}{4}`} />
      <TexAt x={1400} y={430} w={900} size={52} start={L(scene, 2, 0.5)} tex={`y=\\left(x-\\dfrac{a}{2}\\right)^2+b-\\dfrac{a^2}{4}`} />
      <TexAt x={1400} y={610} w={900} size={56} start={L(scene, 3, 0.15)} color={C.green} tex={`\\left(x-\\dfrac{a}{2}\\right)^2\\ge 0`} />
    </>
  );
};

// ============================================================ sol2-parity
export const SolParity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e4 = L(scene, 4, 0);
  const gOp = 1 - ease(f, e4, 10);
  const PX = (x: number, xc: number, c: number) => c + 180 * (x - xc);
  const PY = (y: number) => 330 - 180 * y;
  const curve = (xc: number, c: number, x0: number, x1: number, b: number) =>
    Array.from({ length: 40 }, (_, i) => x0 + ((x1 - x0) * i) / 39).map((x) => `${PX(x, xc, c)},${PY((x - xc) * (x - xc) + b)}`).join(' ');
  const lo = ease(f, L(scene, 0, 0.1), 14);
  const ro = ease(f, L(scene, 1, 0.05), 14);
  const lx = (x: number) => PX(x, 2, 370);
  const rx = (x: number) => PX(x, 2.5, 970);
  const tiles = ease(f, L(scene, 4, 0.1), 12);
  return (
    <>
      <Svg>
        <clipPath id="pl"><rect x={100} y={130} width={540} height={524} rx={20} /></clipPath>
        <clipPath id="pr"><rect x={700} y={130} width={540} height={524} rx={20} /></clipPath>
        <g opacity={gOp}>
          <g opacity={lo}>
            <rect x={100} y={130} width={540} height={524} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
            <g clipPath="url(#pl)">
              <line x1={100} y1={330} x2={640} y2={330} stroke={C.muted} strokeWidth={3} />
              <polyline points={curve(2, 370, 0.5, 3.5, -1)} fill="none" stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
            </g>
            {[1, 2, 3].map((x) => <circle key={x} cx={lx(x)} cy={PY(x === 2 ? -1 : 0)} r={x === 2 ? 17 : 11} fill={x === 2 ? C.red : C.violet} stroke="#fff" strokeWidth={3} />)}
            {[1, 2, 3].map((x) => <text key={x} x={lx(x)} y={690} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{x}</text>)}
          </g>
          <g opacity={ro}>
            <rect x={700} y={130} width={540} height={524} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
            <g clipPath="url(#pr)">
              <line x1={700} y1={330} x2={1240} y2={330} stroke={C.muted} strokeWidth={3} />
              <polyline points={curve(2.5, 970, 1, 4, -1.25)} fill="none" stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
            </g>
            {[1, 2, 3, 4].map((x) => <circle key={x} cx={rx(x)} cy={PY(x === 2 || x === 3 ? -1 : 1)} r={x === 2 || x === 3 ? 15 : 11} fill={x === 2 || x === 3 ? C.red : C.violet} stroke="#fff" strokeWidth={3} />)}
            {[1, 2, 3, 4].map((x) => <text key={x} x={rx(x)} y={690} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{x}</text>)}
            <rect x={rx(2.5) - 13} y={PY(-1.25) - 13} width={26} height={26} transform={`rotate(45 ${rx(2.5)} ${PY(-1.25)})`} fill="#fff" stroke={C.red} strokeWidth={6} />
            <g opacity={ease(f, L(scene, 1, 0.55), 12)}>
              <line x1={rx(2)} y1={PY(-1.35)} x2={rx(3)} y2={PY(-1.35)} stroke={C.violet} strokeWidth={6} />
              <line x1={rx(2)} y1={PY(-1.35) - 10} x2={rx(2)} y2={PY(-1.35) + 10} stroke={C.violet} strokeWidth={6} />
              <line x1={rx(2.5)} y1={PY(-1.35) - 10} x2={rx(2.5)} y2={PY(-1.35) + 10} stroke={C.violet} strokeWidth={6} />
              <line x1={rx(3)} y1={PY(-1.35) - 10} x2={rx(3)} y2={PY(-1.35) + 10} stroke={C.violet} strokeWidth={6} />
            </g>
            <g opacity={ease(f, L(scene, 2, 0.5), 12)}>
              <path d={`M ${rx(3.3)} ${PY(-1)} L ${rx(3.4)} ${PY(-1)} L ${rx(3.4)} ${PY(-1.25)} L ${rx(3.3)} ${PY(-1.25)}`} fill="none" stroke={C.red} strokeWidth={6} strokeLinecap="round" />
            </g>
          </g>
        </g>
      </Svg>
      <Lbl x={370} y={722} w={540} align="center" size={48} color={C.muted} start={L(scene, 0, 0.1)} end={e4}>a even: a = 4, b = 3</Lbl>
      <Lbl x={970} y={722} w={540} align="center" size={48} color={C.muted} start={L(scene, 1, 0.05)} end={e4}>a odd: a = 5, b = 5</Lbl>
      <Lbl x={rx(2.25)} y={582} w={80} align="center" size={50} color={PUR} start={L(scene, 1, 0.55)} end={e4}>½</Lbl>
      <Lbl x={rx(2.75)} y={582} w={80} align="center" size={50} color={PUR} start={L(scene, 1, 0.6)} end={e4}>½</Lbl>
      <TexAt x={rx(3.4) + 50} y={496} w={100} size={46} color={C.red} start={L(scene, 2, 0.55)} end={e4} tex="\tfrac14" />
      <TexAt x={1590} y={150} w={600} size={46} start={L(scene, 0, 0.5)} tex={`\\text{lowest}=b-\\dfrac{a^2}{4}`} />
      <TexAt x={1590} y={280} w={600} size={52} start={L(scene, 2, 0.15)} tex={`\\left(\\tfrac12\\right)^2=\\tfrac14`} />
      <TexAt x={1590} y={385} w={600} size={50} start={L(scene, 3, 0.15)} tex={`b-\\tfrac{25}{4}=b-6\\tfrac14`} />
      <TexAt x={1590} y={500} w={600} size={50} start={L(scene, 3, 0.55)} tex={`b-6\\tfrac14+\\tfrac14=b-6`} />
      <TexAt x={1590} y={650} w={600} size={52} start={L(scene, 4, 0.2)} color={C.green} tex={`b-6<0\\Rightarrow b<6`} />
      {/* line 4: tiles and the floor table (the graphs are gone) */}
      <TexAt x={190} y={200} w={140} size={50} start={L(scene, 4, 0.1)} tex="b" color={GRN} />
      <TexAt x={190} y={330} w={140} size={50} start={L(scene, 4, 0.5)} tex="a" color={PUR} />
      <Lbl x={190} y={420} w={110} size={50} color={C.ink} start={L(scene, 4, 0.5)}>b &lt;</Lbl>
      {range(10).map((k) => {
        const g = ease(f, L(scene, 4, 0.35), 10);
        const on = k < 5 && g > 0.3;
        const tx: React.CSSProperties = { position: 'absolute', left: 300 + k * 90, width: 80, textAlign: 'center', fontWeight: 900, fontSize: 50 };
        return (
          <div key={k}>
            <div style={{ ...tx, top: 190, height: 80, borderRadius: 16, background: on ? GRN : C.line, color: on ? '#fff' : C.ink, lineHeight: '80px', opacity: tiles }}>{k + 1}</div>
            <div style={{ ...tx, top: 335, color: PUR, opacity: ease(f, L(scene, 4, 0.5) + k, 8) }}>{k + 1}</div>
            <div style={{ ...tx, top: 410, color: C.ink, opacity: ease(f, L(scene, 4, 0.6) + k, 8) }}>{[0, 1, 2, 4, 6, 9, 12, 16, 20, 25][k]}</div>
          </div>
        );
      })}
      <Lbl x={300} y={500} w={900} size={44} color={C.muted} start={L(scene, 4, 0.8)}>same as the best products</Lbl>
      <Chip x={160} y={640} color={C.green} solid size={72} start={L(scene, 5, 0.1)}>57</Chip>
      <TexAt x={700} y={600} w={800} size={58} start={L(scene, 5, 0.45)} tex={`x(a-x)\\le\\dfrac{a^2}{4}`} />
      <Lbl x={440} y={760} w={900} size={42} color={C.muted} start={L(scene, 5, 0.6)}>equal parts = the bottom of the U</Lbl>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number) => L(scene, i + 1, 0);
  const vals = [0, 0, 2, 3, 6, 8, 10, 10, 10, 10];
  const ties = ['(2,1)', '(3,2)', '(4,4)', '(5,6)', '(6,9)'];
  const hdr = (i: number, ch: string, n: string, col = C.red) => (
    <Chip x={ch === 'A' ? 760 : 780} y={130} color={col} solid size={58} start={L(scene, i, 0)} end={e(i)}>{`Choice ${ch}: ${n}`}</Chip>
  );
  return (
    <>
      {hdr(0, 'C', '59')}
      {range(10).map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: 330 + k * 125, top: 290, width: 110, textAlign: 'center', fontSize: 50, fontWeight: 900, color: PUR, opacity: win(f, L(scene, 0, 0.15) + k * 2, e(0)) }}>{k + 1}</div>
          <div style={{ position: 'absolute', left: 330 + k * 125, top: 380, width: 110, textAlign: 'center', fontSize: 66, fontWeight: 900, color: k === 2 || k === 4 ? C.red : C.ink, opacity: win(f, L(scene, 0, 0.3) + k * 3, e(0)) }}>{vals[k]}</div>
        </div>
      ))}
      <Lbl x={150} y={290} w={170} size={48} color={PUR} start={L(scene, 0, 0.15)} end={e(0)}>a</Lbl>
      <Lbl x={150} y={395} w={170} size={48} color={C.ink} start={L(scene, 0, 0.3)} end={e(0)}>pairs</Lbl>
      <Lbl x={330} y={480} w={1300} size={46} color={C.muted} start={L(scene, 0, 0.7)} end={e(0)}>any real x: a = 3 and a = 5 get one extra pair each</Lbl>
      <Svg>
        <Dip r1={1} r2={2} cx={760} cy={440} start={L(scene, 1, 0.05)} end={e(2)} />
        <Dip r1={2} r2={3} cx={760} cy={440} start={L(scene, 2, 0.05)} end={e(2)} />
      </Svg>
      <Lbl x={760} y={690} w={900} align="center" size={48} color={C.red} start={L(scene, 1, 0.5)} end={e(1)}>x² − 3x + 2 &lt; 0 only for 1 &lt; x &lt; 2</Lbl>
      <Lbl x={760} y={690} w={900} align="center" size={48} color={C.red} start={L(scene, 2, 0.4)} end={e(2)}>x² − 5x + 6 &lt; 0 only for 2 &lt; x &lt; 3</Lbl>
      <Lbl x={1250} y={400} w={600} size={56} color={C.red} start={L(scene, 1, 0.55)} end={e(2)}>no integer here!</Lbl>
      <TexAt x={1550} y={560} w={500} size={64} start={L(scene, 2, 0.65)} end={e(2)} color={C.red} tex="57+2=59" />
      {hdr(3, 'D', '62')}
      {ties.map((t, k) => <Chip key={k} x={330 + k * 250} y={300} color={C.red} size={52} start={L(scene, 3, 0.1 + 0.12 * k)} end={e(3)}>{t}</Chip>)}
      <TexAt x={960} y={440} w={800} size={64} start={L(scene, 3, 0.4)} end={e(3)} tex="57+5=62" color={C.red} />
      <Lbl x={960} y={580} w={600} align="center" size={96} color={C.red} start={L(scene, 3, 0.65)} end={e(3)}><span style={{ textDecoration: 'line-through' }}>0 &lt; 0</span></Lbl>
      {hdr(4, 'E', '64')}
      <TexAt x={960} y={380} w={800} size={110} start={L(scene, 4, 0.35)} end={e(4)} tex="64>62" color={C.red} />
      <Lbl x={960} y={560} w={1200} align="center" size={48} color={C.muted} start={L(scene, 4, 0.6)} end={e(4)}>even counting ties, 62 is the most</Lbl>
      {hdr(5, 'A', '50')}
      <TexAt x={960} y={380} w={800} size={110} start={L(scene, 5, 0.35)} tex="40+17>50" color={C.red} />
    </>
  );
};

// ============================================================ variant-q / try2
const VQ: React.FC<{ y?: number }> = ({ y = 150 }) => (
  <Card x={170} y={y} w={1580} start={0} size={52}>
    <div style={{ textAlign: 'center' }}>
      <Tex tex={`1\\le a\\le \\textcolor{${C.amber}}{8},\\quad 1\\le b\\le \\textcolor{${C.amber}}{12}`} size={80} />
    </div>
    <div style={{ textAlign: 'center', marginTop: 10 }}><Tex tex="x^2-ax+b<0" size={92} /></div>
    <div style={{ textAlign: 'center', marginTop: 10 }}>for at least one integer <Tex tex="x" size={52} />. How many pairs <Tex tex="(a,b)" size={52} />?</div>
  </Card>
);
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, 0, 12) }}>
      <VQ />
      <Lbl x={960} y={600} w={1400} align="center" size={46} color={C.muted} start={L(scene, 1, 0.3)}>changed: a up to 8, b up to 12</Lbl>
    </div>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={150} w={1130} start={0} size={44}>
      <div style={{ textAlign: 'center' }}><Tex tex={`1\\le a\\le \\textcolor{${C.amber}}{8},\\ 1\\le b\\le \\textcolor{${C.amber}}{12}`} size={64} /></div>
      <div style={{ textAlign: 'center', marginTop: 10 }}><Tex tex="x^2-ax+b<0" size={80} /></div>
      <div style={{ textAlign: 'center', marginTop: 10 }}>at least one integer <Tex tex="x" size={44} /></div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const best = BEST.slice(0, 8);
  const st = [0, 0, 0, 0, 0, 0].map((_, k) => L(scene, 0, 0.1 + 0.12 * k)).concat([L(scene, 1, 0.1), L(scene, 2, 0.1)]);
  const rows: TRow[] = range(8).map((i) => ({ a: i + 1, split: SPLIT[i], best: best[i], start: st[i], pairsAt: st[i] + 12 }));
  const t3 = L(scene, 3, 0);
  return (
    <>
      <BTable rows={rows} B={12} cell={52} />
      <TexAt x={960} y={730} w={1500} size={56} start={L(scene, 3, 0.05)} tex={`1+3+5+8+11+12\\textcolor{transparent}{=40}`} color={C.green} />
      <TexAt x={960} y={730} w={1500} size={56} start={L(scene, 3, 0.83)} tex="1+3+5+8+11+12=40" color={C.green} />
      <Answer x={1620} y={420} value="40" start={L(scene, 3, 1)} chime={CHIME} />
      <Confetti x={1620} y={420} start={L(scene, 3, 1)} seed={11} />
      <Lbl x={1490} y={575} w={300} size={48} color={C.red} start={L(scene, 1, 0.45)} end={t3}>12 is a tie</Lbl>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e2 = L(scene, 2, 0);
  const cut = ease(f, L(scene, 0, 0.5), 14);
  const bar = win(f, L(scene, 0, 0.3), e2);
  return (
    <>
      <TexAt x={960} y={140} w={900} size={72} start={0} end={e2} tex="x^2-ax+b<0" />
      <TexAt x={960} y={260} w={900} size={72} start={L(scene, 0, 0.25)} end={e2} tex="b<x(a-x)" />
      <Svg>
        <g opacity={bar}>{range(8).map((i) => <Coin key={i} x={960 + (i - 3.5) * 76 + (i < 4 ? -1 : 1) * 26 * cut} y={470} r={30} />)}</g>
      </Svg>
      <TexAt x={960} y={540} w={900} size={50} start={L(scene, 0, 0.6)} end={e2} tex={`\\textcolor{${XC}}{4}\\times\\textcolor{${AX}}{4}`} />
      <TexAt x={900} y={620} w={1000} size={58} start={L(scene, 1, 0.1)} end={e2} color={C.green} tex={`\\text{best product}>b`} />
      <Mk x={1300} y={618} ok start={L(scene, 1, 0.2)} />
      <TexAt x={900} y={720} w={1000} size={58} start={L(scene, 1, 0.5)} end={e2} color={C.red} tex={`\\text{best product}=b`} />
      <Mk x={1300} y={718} ok={false} start={L(scene, 1, 0.6)} />
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
