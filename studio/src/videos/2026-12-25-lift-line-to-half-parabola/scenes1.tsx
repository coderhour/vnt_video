import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { FigA, Ring, SX, SY, hitsAt } from './fig';
import { Ab, Card, CHIME, Choices, Chip, GR, Hl, Lbl, NEVER, ON, OK, PU, RD, OR, TexAt, TICK, lerp, pulse, tc, win } from './parts';

const L = at;
const PX = 1010; // right-panel left edge

/** The question card (right panel). `hl` = frames of the three sweeps; `le`/`lt` = frames of the ≤ / < colours. */
const QCard: React.FC<{ x?: number; y?: number; w?: number; start?: number; hl?: [number, number, number]; le?: number; lt?: number; size?: number }> = ({ x = PX, y = 70, w = 870, start = ON, hl = [NEVER, NEVER, NEVER], le = NEVER, lt = NEVER, size = 48 }) => {
  const f = useCurrentFrame();
  const ge = f >= le ? OK : 'inherit', gl = f >= lt ? RD : 'inherit';
  return (
    <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 700, padding: '16px 34px' }}>
      <div><Hl on={hl[0]}><Tex tex={String.raw`\sqrt{x+3}=x+k`} size={size + 8} /></Hl></div>
      <div style={{ whiteSpace: 'normal' }}>has <Hl on={hl[1]}>exactly two real solutions</Hl> exactly when</div>
      <div><Hl on={hl[1] === NEVER ? NEVER : hl[1] + 30}><Tex tex={String.raw`p\,\textcolor{${ge === 'inherit' ? '#333333' : OK}}{\le}\,k\,\textcolor{${gl === 'inherit' ? '#333333' : RD}}{<}\,q`} size={size + 8} /></Hl></div>
      <div>What is <Hl on={hl[2]}><Tex tex="q-p" size={size + 8} /></Hl>?</div>
    </Card>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = L(scene, 0, 0.42), more = L(scene, 1, 0.12);
  const k = f < more ? lerp(f, 2.5, 25 / 8, up, 26) : lerp(f, 25 / 8, 3.5, more, 28);
  const ins = ease(f, up + 14, 10) * (1 - ease(f, more + 6, 10));
  return <FigA k={k} dx={452} chip inset={ins} chipText={f >= up + 20 && f < more && hitsAt(k).length === 2 ? '2 hits!' : undefined} />;
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <FigA k={2.5} dots={0} />
    <QCard y={105} hl={[L(scene, 0, 0.45), L(scene, 1, 0.1), L(scene, 2, 0.6)]} le={L(scene, 2, 0.05)} lt={L(scene, 2, 0.2)} />
    <Choices x={PX} y={570} show={() => ON} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.15), b = L(scene, 2, 0.1);
  const k = 2.5 + 0.35 * Math.sin(Math.max(0, f - a) / 22);
  const kp = f >= a ? pulse(f, a + 20, 0.3) : 1;
  const arrow = ease(f, a + 20, 12) * (1 - ease(f, b - 6, 10));
  const [ax, ay] = [SX(-0.3), SY(-0.3 + k)];
  return (
    <>
      <FigA k={k} dots={0} line={f >= a ? 1 : 0} label={f >= a ? 1 : 0} over={arrow > 0 && (
        <g opacity={arrow} stroke={PU} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${ax - 230} ${ay - 120} V${ay + 60} M${ax - 254} ${ay - 94} L${ax - 230} ${ay - 122} L${ax - 206} ${ay - 94} M${ax - 254} ${ay + 34} L${ax - 230} ${ay + 62} L${ax - 206} ${ay + 34}`} />
        </g>
      )} />
      <Ab x={PX + 40} y={150} start={L(scene, 0, 0.1)} style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={String.raw`\sqrt{x+3}=x+`} size={64} />
        <span style={{ display: 'inline-block', transform: `scale(${kp})`, background: f >= a ? C.violetSoft : 'transparent', borderRadius: 14, padding: '0 10px' }}><Tex tex="k" size={72} color={PU} /></span>
      </Ab>
      <Ab x={PX + 40} y={290} start={b - 20} style={{ fontSize: 48, fontWeight: 800 }}>Values of <span style={{ color: PU }}>k</span> that give two solutions:</Ab>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {f >= b - 10 && (() => {
          const o = ease(f, b - 10, 12), g = ease(f, b + 8, 14);
          const x1 = 1110, x2 = 1690, y = 560;
          return (
            <g opacity={o}>
              <line x1={1030} y1={y} x2={1860} y2={y} stroke={C.muted} strokeWidth={5} />
              <text x={1860} y={y + 62} textAnchor="end" fontSize={48} fontWeight={800} fill={PU} fontStyle="italic">k</text>
              <line x1={x1} y1={y} x2={x1 + (x2 - x1) * g} y2={y} stroke={OK} strokeWidth={22} strokeLinecap="butt" />
              <circle cx={x1} cy={y} r={20} fill={OK} stroke="#fff" strokeWidth={4} />
              <circle cx={x2} cy={y} r={20} fill="#fff" stroke={OK} strokeWidth={8} opacity={g} />
              <text x={x1} y={y + 74} textAnchor="middle" fontSize={56} fontWeight={900} fill={OK} fontStyle="italic">p</text>
              <text x={x2} y={y + 74} textAnchor="middle" fontSize={56} fontWeight={900} fill={OK} fontStyle="italic" opacity={g}>q</text>
              <g opacity={ease(f, L(scene, 2, 0.5), 14)} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round">
                <path d={`M${x1} ${y - 50} V${y - 76} H${x2} V${y - 50}`} />
              </g>
              <text x={(x1 + x2) / 2} y={y - 100} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.ink} opacity={ease(f, L(scene, 2, 0.5), 14)}>width = ?</text>
            </g>
          );
        })()}
      </svg>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <FigA k={2.5} dots={0} />
    <QCard y={105} size={40} />
    <div style={{ position: 'absolute', left: 1277, top: 470, transform: 'scale(0.72)', transformOrigin: '0 0' }}><Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} /></div>
  </>
);

// ============================================================ solution 1: the graph
export const Sol1Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = L(scene, 1, 0.25), c1 = L(scene, 2, 0.3), c2 = L(scene, 2, 0.8);
  const curve = ease(f, c0, 10) * 0.02 + 0.98 * ease(f, c1 + 30, 60);
  const ln = L(scene, 3, 0.15);
  const k = 2.5 + (f > L(scene, 3, 0.62) ? 0.6 * Math.sin(Math.min(1, (f - L(scene, 3, 0.62)) / 60) * Math.PI * 2) : 0);
  const tri = ease(f, L(scene, 3, 0.3), 14) * (1 - ease(f, L(scene, 3, 0.6), 10));
  const dotAt = (t: number, x: number, y: number, col = OR) => f >= t ? <circle cx={SX(x)} cy={SY(y)} r={13} fill={col} stroke="#fff" strokeWidth={3} opacity={ease(f, t, 8)} /> : null;
  return (
    <>
      <FigA k={k} dots={0} line={ease(f, ln, 12)} label={ease(f, L(scene, 3, 0.62), 12)} curve={f >= c0 ? curve : 0} startDot={ease(f, c0, 8)}
        over={<>
          {dotAt(c1, -2, 1)}{dotAt(c2, 1, 2)}
          {tri > 0 && (
            <g opacity={tri} fill="none" stroke={PU} strokeWidth={6} strokeDasharray="12 9">
              <path d={`M${SX(-1)} ${SY(1.5)} V${SY(2.5)} H${SX(0)}`} />
              <text x={SX(-1) - 18} y={(SY(1.5) + SY(2.5)) / 2 + 16} textAnchor="end" fontSize={44} fontWeight={800} fill={PU} stroke="none">1 up</text>
              <text x={(SX(-1) + SX(0)) / 2 - 24} y={SY(2.5) - 18} textAnchor="middle" fontSize={40} fontWeight={800} fill={PU} stroke="none">1 across</text>
            </g>
          )}
        </>} />
      <Ab x={PX} y={80} start={L(scene, 0, 0.2)} style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <div style={{ border: `6px solid ${GR}`, borderRadius: 24, padding: '4px 26px', background: '#fff' }}><Tex tex={String.raw`y=\sqrt{x+3}`} size={60} color={GR} /></div>
      </Ab>
      <Ab x={PX} y={200} start={L(scene, 0, 0.5)} style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <div style={{ border: `6px solid ${PU}`, borderRadius: 24, padding: '4px 26px', background: '#fff' }}><Tex tex={String.raw`y=x+k`} size={60} color={PU} /></div>
      </Ab>
      <TexAt x={PX} y={400} start={L(scene, 1, 0.3)} tex={String.raw`x=-3:\;\sqrt{0}=0`} />
      <TexAt x={PX} y={500} start={c1} tex={String.raw`x=-2:\;\sqrt{1}=1`} />
      <TexAt x={PX} y={600} start={c2} tex={String.raw`x=1:\;\sqrt{4}=2`} />
    </>
  );
};

// ============================================================ solution 1: the start
export const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = L(scene, 1, 0.1);
  const k = lerp(f, 2.5, 3, up, 40);
  const tag = ease(f, L(scene, 0, 0.45), 10) * (1 - ease(f, up + 6, 10));
  return (
    <>
      <FigA k={k} chip over={<>
        {tag > 0 && (
          <g opacity={tag}>
            <path d={`M${SX(-3)} ${SY(0) + 4} V${SY(-0.5)} L${SX(-3) + 110} ${SY(-0.5) + 34}`} stroke={RD} strokeWidth={6} strokeDasharray="10 8" fill="none" />
            <text x={SX(-3) + 122} y={SY(-0.5) + 46} fontSize={44} fontWeight={800} fill={RD}>line below dot</text>
          </g>
        )}
        <Ring f={f} t={up + 40} x={-3} y={0} />
        {f >= L(scene, 3, 0.05) && <circle cx={SX(-2)} cy={SY(1)} r={13} fill={OR} stroke="#fff" strokeWidth={3} opacity={ease(f, L(scene, 3, 0.05), 8)} />}
      </>} />
      <TexAt x={PX} y={120} start={L(scene, 2, 0.15)} tex={String.raw`x=-3:\;0=-3+k`} />
      <TexAt x={PX} y={240} start={L(scene, 2, 0.6)} tex={String.raw`k=3`} size={64} color={PU} />
      <TexAt x={PX} y={380} start={L(scene, 3, 0.1)} tex={String.raw`x=-2:\;\sqrt{1}=1`} />
      <TexAt x={PX} y={470} start={L(scene, 3, 0.35)} tex={String.raw`-2+3=1\;\textcolor{${OK}}{\checkmark}`} />
      <Ab x={PX} y={600} start={L(scene, 3, 0.6)} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <svg width={64} height={64}><circle cx={32} cy={32} r={24} fill={OK} /></svg>
        <div style={{ background: '#fff', border: `6px solid ${OK}`, borderRadius: 999, padding: '4px 40px' }}><Tex tex="p=3" size={72} color={OK} /></div>
      </Ab>
    </>
  );
};

// ============================================================ solution 1: the touch
const QUAD = (a: string, b: string, c: string) => String.raw`${tc(a, 'x^2')}+${tc(b, '(2k-1)')}x+${tc(c, '(k^2-3)')}=0`;
export const Sol1Touch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = L(scene, 0, 0.3), s1 = L(scene, 0, 0.95);
  const k = lerp(f, 3, 13 / 4, s0, Math.max(30, s1 - s0));
  const ins = ease(f, s0 - 20, 14);
  const three = L(scene, 3, 0);
  const qy = lerp(f, 300, 100, three, 16);
  const clear = (t: number) => 1 - ease(f, three, 10) - 0 * t;
  const strike = f >= L(scene, 3, 0.55);
  const rowC = (y: number, start: number, tex: string, size = 52) => <TexAt x={PX} y={y} start={start} tex={tex} size={size} />;
  return (
    <>
      <FigA k={k} chip inset={ins} idy={40} over={<Ring f={f} t={s1} x={-2.75} y={0.5} />} />
      {/* rows 1-3 */}
      <Ab x={PX} y={110} start={L(scene, 1, 0.1)} end={three}> <Tex tex={String.raw`x+3=(x+k)^2`} size={52} /></Ab>
      <Ab x={PX} y={205} start={L(scene, 1, 0.45)} end={three}><Tex tex={String.raw`x+3=x^2+2kx+k^2`} size={52} /></Ab>
      <Ab x={PX} y={qy} start={L(scene, 1, 0.8)} style={{}}>
        <Tex tex={f >= L(scene, 2, 0.4) ? QUAD(BLc, GRc, ORc) : String.raw`x^2+(2k-1)x+(k^2-3)=0`} size={48} />
      </Ab>
      <TexAt x={PX} y={400} start={L(scene, 2, 0.15)} end={three} tex={String.raw`b^2-4ac=0`} size={56} />
      <Ab x={PX} y={510} start={L(scene, 2, 0.5)} end={three} style={{ display: 'flex', gap: 18 }}>
        <Tex tex={String.raw`a=1`} size={46} color={BLc} />
        <Tex tex={String.raw`b=2k-1`} size={46} color={GRc} />
        <Tex tex={String.raw`c=k^2-3`} size={46} color={ORc} />
      </Ab>
      {/* rows 4-6 under the quadratic */}
      {rowC(200, L(scene, 3, 0.1), String.raw`(2k-1)^2-4(k^2-3)`)}
      <Ab x={PX} y={300} start={L(scene, 3, 0.35)}><Tex tex={strike ? String.raw`\cancel{4k^2}-4k+1\cancel{-4k^2}+12` : String.raw`4k^2-4k+1-4k^2+12`} size={52} /></Ab>
      {rowC(400, L(scene, 3, 0.7), String.raw`13-4k`, 60)}
      <TexAt x={PX} y={520} start={L(scene, 4, 0.2)} tex={String.raw`13-4k=0\;\to\;k=\dfrac{13}{4}`} size={60} color={PU} />
    </>
  );
};
const BLc = C.blue, GRc = '#c026d3', ORc = C.amber;

// ============================================================ solution 1: check
export const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, L(scene, 1, 0.1), 12);
  return (
    <>
      <FigA k={13 / 4} chip inset={1} idy={40} world={(sc) => m > 0 && <circle cx={-2.75} cy={0.5} r={22 / (175 * sc)} fill="none" stroke={OK} strokeWidth={6} opacity={m} vectorEffect="non-scaling-stroke" />} />
      <Ab x={PX + 40} y={110} start={L(scene, 0, 0.15)}><div style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 60, fontWeight: 900 }}>Real or fake?</div></Ab>
      <TexAt x={PX} y={215} start={L(scene, 0, 0.5)} tex={String.raw`x=-\dfrac{b}{2a}=-\dfrac{2k-1}{2}=-\dfrac{11}{4}`} size={46} />
      <Lbl x={PX + 40} y={340} start={L(scene, 1, 0.1)} size={48} color={OK}>touch point: x = −11/4</Lbl>
      <TexAt x={PX} y={410} start={L(scene, 1, 0.2)} tex={String.raw`\sqrt{-\dfrac{11}{4}+3}=\sqrt{\dfrac{1}{4}}=\dfrac{1}{2}`} size={56} />
      <TexAt x={PX} y={640} start={L(scene, 1, 0.6)} tex={String.raw`-\dfrac{11}{4}+\dfrac{13}{4}=\dfrac{1}{2}\;\textcolor{${OK}}{\checkmark}`} size={56} />
    </>
  );
};

// ============================================================ solution 1: answer
export const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = L(scene, 0, 0.45);
  const k = lerp(f, 13 / 4, 3.5, sl, 40);
  const qb = L(scene, 0, 0.8);
  const g = ease(f, L(scene, 1, 0.1), 14);
  const y = 660, x1 = 1110, x2 = 1500;
  return (
    <>
      <FigA k={k} chip />
      <Ab x={PX} y={60} start={qb} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <svg width={64} height={64}><circle cx={32} cy={32} r={24} fill="#fff" stroke={OK} strokeWidth={9} /></svg>
        <div style={{ background: '#fff', border: `6px solid ${OK}`, borderRadius: 999, padding: '4px 40px' }}><Tex tex={String.raw`q=\dfrac{13}{4}`} size={60} color={OK} /></div>
      </Ab>
      <TexAt x={PX} y={250} start={ON} tex={String.raw`k=\dfrac{13}{4}`} size={60} color={PU} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {g > 0 && (
          <g opacity={g}>
            <line x1={1040} y1={y} x2={1600} y2={y} stroke={C.muted} strokeWidth={5} />
            <line x1={x1} y1={y} x2={x2} y2={y} stroke={OK} strokeWidth={22} />
            <circle cx={x1} cy={y} r={20} fill={OK} stroke="#fff" strokeWidth={4} />
            <circle cx={x2} cy={y} r={20} fill="#fff" stroke={OK} strokeWidth={8} />
          </g>
        )}
      </svg>
      <TexAt x={x1} y={y + 40} start={L(scene, 1, 0.12)} align="center" tex="3" size={56} />
      <TexAt x={x2} y={y + 30} start={L(scene, 1, 0.12)} align="center" tex={String.raw`\dfrac{13}{4}`} size={56} />
      <TexAt x={PX} y={410} start={L(scene, 1, 0.45)} tex={String.raw`\dfrac{13}{4}-3=\dfrac{1}{4}`} size={60} />
      <Answer x={1720} y={440} value="B" start={L(scene, 1, 0.9)} chime={CHIME} />
    </>
  );
};
