import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Card, CHIME, Chip, Choices5, col, CX, CY, Dot, hF, hopPath, KLine, Lbl, lerp, M_, MapView, Mk, NEVER, P_, Q_, Ramp, rx, ry, Svg, TexAt, TICK, win } from './parts';
import { QCard } from './scenes1';

const L = at;
const RED = C.red;

// ============================================================ sol2-partner
const Cell: React.FC<{ x: number; y: number; start: number; tex: string; color?: string; strike?: number; size?: number }> = ({ x, y, start, tex, color = C.ink, strike = 0, size = 64 }) => (
  <>
    <TexAt x={x} y={y} w={320} size={size} color={color} start={start} tex={tex} />
    {strike > 0 && <div style={{ position: 'absolute', left: x - 110, top: y + 38, width: 220 * strike, height: 8, background: RED, borderRadius: 4 }} />}
  </>
);

export const Sol2Partner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const st = ease(f, l4 + 10, 14);
  return (
    <>
      <TexAt x={960} y={125} w={900} size={72} start={l0 + 20} tex="(2q-p)^2" />
      <TexAt x={520} y={275} w={120} size={64} start={l1 + 10} tex="=" />
      <Cell x={720} y={275} start={l1 + 20} tex="4q^2" />
      <Cell x={1040} y={275} start={l1 + 60} tex="-4pq" color={RED} strike={st} />
      <Cell x={1360} y={275} start={l1 + 100} tex="+p^2" />
      <TexAt x={960} y={410} w={900} size={72} start={l2 + 20} tex={`(q+2p)^2`} />
      <Chip x={1330} y={420} color={Q_} size={44} start={l2 + 90}>partner</Chip>
      <TexAt x={520} y={555} w={120} size={64} start={l3 + 10} tex="=" />
      <Cell x={720} y={555} start={l3 + 20} tex="q^2" />
      <Cell x={1040} y={555} start={l3 + 50} tex="+4pq" color={RED} strike={st} />
      <Cell x={1360} y={555} start={l3 + 90} tex="+4p^2" />
      <TexAt x={960} y={700} w={1500} size={64} start={l4 + 60} tex={`(2q-p)^2+(q+2p)^2=5p^2+5q^2`} />
    </>
  );
};

// ============================================================ sol2-finish
export const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const share = lerp(0.3, 0, ease(f, l3 + 60, 30));
  const w = 900;
  return (
    <>
      <TexAt x={960} y={120} w={1700} size={60} start={l0 + 20} tex={`5p^2+5q^2=5(p^2+q^2)\\le 5\\times 20=100`} />
      <TexAt x={430} y={215} w={600} size={56} start={l1 + 10} tex={`${col(RED, '(q+2p)^2')}\\ge 0`} />
      <TexAt x={1200} y={215} w={800} size={56} start={l1 + 80} tex={`(2q-p)^2\\le 100`} />
      <Lbl x={150} y={338} w={120} size={52} start={l1 + 80}>100</Lbl>
      <div style={{ position: 'absolute', left: 290, top: 325, width: w, height: 80, borderRadius: 18, overflow: 'hidden', display: 'flex', opacity: ease(f, l1 + 90, 12), border: `5px solid ${C.ink}`, boxSizing: 'border-box' }}>
        <div style={{ width: `${(1 - share) * 100}%`, background: 'rgba(123,97,255,0.30)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: P_ }}>ours</div>
        <div style={{ width: `${share * 100}%`, background: 'rgba(239,67,67,0.30)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: RED, overflow: 'hidden' }}>{share > 0.08 ? 'partner' : ''}</div>
      </div>
      <TexAt x={960} y={420} w={900} size={60} start={l2 + 10} tex={`2q-p\\le 10`} />
      <TexAt x={960} y={510} w={1100} size={54} start={l3 + 20} tex={`q+2p=4+2(-2)=0`} />
      <TexAt x={960} y={600} w={1100} size={54} start={l3 + 90} tex={`2q-p=8+2=10\\ \\checkmark`} />
      <TexAt x={430} y={700} w={600} size={72} start={l4 + 8} tex={`7\\times 10=70`} />
      <Card x={850} y={705} w={380} start={l4 + 60} border={Q_} size={46}><div style={{ textAlign: 'center' }}>Map</div></Card>
      <Card x={1270} y={705} w={560} start={l4 + 90} border={P_} size={46}><div style={{ textAlign: 'center' }}>Partner square</div></Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const l = [0, 1, 2, 3].map((i) => L(scene, i, 0));
  return (
    <>
      <Choices5 x={100} y={125} size={52} show={() => 0} light={(i) => (i < 4 ? l[i] + 4 : NEVER)} markE={0} red={[0, 1, 2, 3]} />
      <Card x={100} y={245} w={1700} start={l[0] + 10} border={RED} size={46}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Tex tex="a_{13}=10" size={52} />
          <span>just post 13: it needs <Tex tex="\times 7" size={50} /></span>
        </div>
      </Card>
      <Mk x={1720} y={257} ok={false} start={l[0] + 30} size={64} />
      <Card x={100} y={365} w={1700} start={l[1] + 10} border={RED} size={46}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Tex tex={`7\\times \\dfrac{10}{2}=35`} size={52} />
          <Tex tex={`\\dfrac{6.4+13.6}{2}=10`} size={52} color={C.muted} />
        </div>
        <div style={{ fontSize: 40, color: C.muted, marginTop: 14 }}>first + last of the seven, already averaged</div>
      </Card>
      <Mk x={1720} y={413} ok={false} start={l[1] + 30} size={64} />
      <Card x={100} y={590} w={1700} start={l[2] + 10} border={RED} size={46}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Tex tex={`p=1,\\ q=4:\\ 2\\times 4-1=7,\\ 7\\times 7=49`} size={48} />
          <span style={{ color: C.blue, border: `4px solid ${C.blue}`, borderRadius: 999, padding: '0 22px', fontSize: 36, fontWeight: 900 }}>p can be negative</span>
        </div>
      </Card>
      <Mk x={1720} y={603} ok={false} start={l[2] + 30} size={64} />
      <Card x={100} y={705} w={1700} start={l[3] + 10} border={RED} size={46}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Tex tex={`p=-1,\\ q=4:\\ 2\\times 4+1=9,\\ 7\\times 9=63`} size={48} />
          <Tex tex={`1+16=17<20`} size={48} color={C.muted} />
        </div>
      </Card>
      <Mk x={1720} y={718} ok={false} start={l[3] + 30} size={64} />
    </>
  );
};

// ============================================================ variant
const hV = (n: number) => 2 + (n - 2) / 3; // post 2 = 2, post 5 = 3
const VLIM = (c?: string) => `a_{${c ? col(c, '2') : '2'}}^2+a_{${c ? col(c, '5') : '5'}}^2\\le ${c ? col(c, '45') : '45'}`;
const VSUM = (c?: string) => `a_{${c ? col(c, '6') : '6'}}+a_7+a_8+a_9+a_{${c ? col(c, '10') : '10'}}`;

const VCard: React.FC<{ x: number; y: number; w: number; size?: number; hi?: string }> = ({ x, y, w, size = 52, hi }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>An arithmetic sequence now satisfies</div>
    <div style={{ textAlign: 'center' }}><Tex tex={`${VLIM(hi)}.`} size={size + 12} /></div>
    <div>What is the largest possible value of</div>
    <div style={{ textAlign: 'center' }}><Tex tex={`${VSUM(hi)}?`} size={size + 8} /></div>
  </div>
);

export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = ease(f, L(scene, 0, 0.4), 10) > 0 ? M_ : undefined;
  return (
    <>
      <VCard x={100} y={122} w={1720} hi={hi} />
      <Svg>
        <Ramp h={hV} count={10} tx={0} ty={100} col={{ 2: P_, 5: Q_ }} />
      </Svg>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={110} w={1250} size={42} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const rampO = 1 - ease(f, l2, 12);
  const mapO = ease(f, l2 + 4, 14);
  const vc: Record<number, string> = {};
  if (f >= l0) for (let n = 6; n <= 10; n++) vc[n] = M_;
  if (f >= l1) { vc[2] = P_; vc[5] = Q_; }
  const CXv = 400, CYv = 520, Uv = 40;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: rampO }}>
        <Svg>
          <Ramp h={hV} count={10} ty={100} col={vc} lineO={1}>
            <g opacity={ease(f, l1 + 10, 12)}>
              <path d={hopPath(hV, 2, 5, 40)} stroke={C.blue} strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d={hopPath(hV, 5, 8, 40)} stroke={C.blue} strokeWidth={7} fill="none" strokeLinecap="round" />
            </g>
          </Ramp>
        </Svg>
        <Lbl x={(rx(2) + rx(5)) / 2} y={360} w={300} align="center" size={48} color={C.blue} start={l1 + 20}>3 steps</Lbl>
        <Lbl x={(rx(5) + rx(8)) / 2} y={340} w={300} align="center" size={48} color={C.blue} start={l1 + 60}>3 steps</Lbl>
        <TexAt x={1250} y={150} w={700} size={60} align="left" start={l0 + 40} end={l2} tex={`10-6+1=5`} />
        <TexAt x={1250} y={250} w={700} size={56} align="left" start={l1 + 30} end={l2} tex={`${col(P_, 'p')}=a_2,\\ ${col(Q_, 'q')}=a_5`} />
        <TexAt x={1250} y={350} w={700} size={60} align="left" start={l1 + 80} end={l2} tex={`a_8=2q-p`} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: mapO }}>
        <Svg>
          <MapView cx={CXv} cy={CYv} u={Uv} r2={45} fs={52} circ={1} shade={1}>
            {(P) => {
              const [ox, oy] = P(0, 0), [tx, ty] = P(-3, 6), [hx] = P(-3, 0);
              return (
                <>
                  <KLine P={P} k={15} />
                  <g opacity={ease(f, l2 + 20, 12)}>
                    <path d={`M ${ox} ${oy} H ${hx} V ${ty}`} stroke={C.blue} strokeWidth={7} fill="none" />
                    <text x={(ox + hx) / 2} y={oy + 52} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.blue}>t</text>
                    <text x={hx - 14} y={(oy + ty) / 2 + 16} textAnchor="end" fontSize={50} fontWeight={900} fill={C.blue}>2t</text>
                  </g>
                  <Dot x={tx} y={ty} color={M_} r={14} />
                </>
              );
            }}
          </MapView>
        </Svg>
        <TexAt x={900} y={140} w={700} size={60} align="left" start={l2 + 30} tex={`5t^2=45`} />
        <TexAt x={900} y={230} w={700} size={60} align="left" start={l2 + 70} tex={`t^2=9`} />
        <TexAt x={900} y={320} w={700} size={60} align="left" start={l2 + 110} tex={`t=3`} />
        <TexAt x={900} y={415} w={700} size={60} align="left" start={l3 + 8} tex={`p=${col(P_, '-3')},\\ q=${col(Q_, '6')}`} />
        <TexAt x={900} y={505} w={700} size={60} align="left" start={l3 + 60} tex={`a_8=2\\times 6+3=15`} />
        <TexAt x={900} y={600} w={700} size={72} align="left" start={l4 + 8} tex={`5\\times 15=75`} />
        <Answer x={1690} y={600} value="75" start={L(scene, 4, 1)} chime={CHIME} />
        <Chip x={900} y={715} color={C.green} size={46} start={l4 + 70}>{'9 + 12 + 15 + 18 + 21 = 75'}</Chip>
      </div>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const rampO = 1 - ease(f, l1, 12);
  const mapO = ease(f, l1 + 4, 14);
  const cl: Record<number, string> = {};
  for (let n = 10; n <= 16; n++) cl[n] = C.blue;
  cl[13] = M_;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: rampO }}>
        <Svg>
          <Ramp h={hF} col={cl} />
        </Svg>
        <TexAt x={700} y={125} w={1300} size={64} start={l0 + 30} tex={`\\text{total}=${col(C.blue, '\\text{count}')}\\times ${col(M_, '\\text{middle}')}`} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: mapO }}>
        <Svg>
          <MapView circ={1} shade={1} ticks={1}>
            {(P) => {
              const [tx, ty] = P(-2, 4);
              return (
                <>
                  <KLine P={P} k={10} />
                  <Dot x={tx} y={ty} color={M_} r={14} />
                </>
              );
            }}
          </MapView>
        </Svg>
        <Card x={950} y={160} w={800} start={l1 + 20} border={P_} size={46}>
          <Tex tex={`${col(P_, '(2q-p)^2')}+${col(RED, '(q+2p)^2')}`} size={60} />
        </Card>
        <TexAt x={950} y={310} w={900} size={60} align="left" start={l1 + 60} tex={`=5(p^2+q^2)\\le 100`} />
        <Chip x={950} y={440} color={Q_} size={50} start={l1 + 100}>Map: slide a line</Chip>
        <Chip x={950} y={540} color={P_} size={50} start={l1 + 120}>Partner square</Chip>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
void [QCard, Choices5, CX, CY, win, Mk, hopPath, Lbl];
