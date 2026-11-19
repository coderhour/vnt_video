import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { A, AMB, BLU, Chime, Chip, Eq, F, GRN, INK, MUT, Mark, RED, Show, TEAL, TICK, VIO, cl, tA, tB, tG, tR, tT, tV, win } from './parts';

const seg = (f: number, a: number): React.CSSProperties => ({ opacity: F(f, a, 10), display: 'inline-block' });
const Chp: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = VIO }) => (
  <span style={{ display: 'inline-block', background: bg, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 38, fontWeight: 900, verticalAlign: 'middle', marginRight: 22 }}>{children}</span>
);

// ===================================================================================== Example 1
const E1_TOK = (hl: [boolean, boolean]) => ({
  t1: hl[0] ? `(x^{\\boxed{21}}` : '(x^{21}',
  t2: hl[1] ? `+2x^{\\boxed{10}}` : '+2x^{10}',
});

const Ex1Card: React.FC<{ at: (k: number) => number; hl?: [number, number] }> = ({ at, hl = [1e9, 1e9] }) => {
  const f = useCurrentFrame();
  const h0 = F(f, hl[0], 8) > 0.5;
  const h1 = F(f, hl[1], 8) > 0.5;
  const tk = E1_TOK([h0, h1]);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1600, height: 260, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 38, fontWeight: 900 }}>Example 1</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        <span style={seg(f, at(0))}><Tex tex={tk.t1} size={72} /></span>
        <span style={seg(f, at(1))}><Tex tex={tk.t2} size={72} /></span>
        <span style={seg(f, at(2))}><Tex tex="-5)" size={72} /></span>
        <span style={{ ...seg(f, at(3)), marginLeft: 14 }}><Tex tex={`\\div\\,(x+1)`} size={72} /></span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 176, textAlign: 'center', fontSize: 56, fontWeight: 800, ...seg(f, at(4)) }}>What is the remainder?</div>
    </div>
  );
};

export const Ex1: SceneComponent = ({ scene }) => (
  <div style={{ position: 'absolute', left: 160, top: 135 }}>
    <Ex1Card at={(k) => [A(scene, 0, 0.14), A(scene, 0, 0.3), A(scene, 0, 0.62), A(scene, 0, 0.78), A(scene, 1, 0.0)][k]} />
  </div>
);

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const sh = F(f, 0, 16);
  const s = 1 - 0.38 * sh;
  const l4 = A(scene, 3, 0);
  const l3out = 1 - F(f, l4, 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 960 - 800 * s, top: 125, transform: `scale(${s})`, transformOrigin: '0 0' }}>
        <Ex1Card at={() => -100} hl={[A(scene, 2, 0.3), A(scene, 2, 0.74)]} />
      </div>
      {/* L1 */}
      <Show x={160} y={305} a={A(scene, 0, 0.1)}><div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 46, fontWeight: 900 }}>Which formula?</div></Show>
      <Show x={560} y={305} a={A(scene, 0, 0.5)}><div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 46, fontWeight: 900 }}>remainder theorem: plug in <span style={{ background: '#fff', color: AMB, borderRadius: 12, padding: '0 12px' }}>a</span></div></Show>
      {/* L2 */}
      <Eq x={160} y={395} a={A(scene, 1, 0.12)} tex={`x+1=x-(${tA('-1')})`} size={60} />
      <Eq x={830} y={395} a={A(scene, 1, 0.45)} tex={`${tA('a')}=${tA('-1')}`} size={60} />
      <Show x={1180} y={395} a={A(scene, 1, 0.78)}>
        <div style={{ position: 'relative', background: C.card, border: `4px solid ${RED}`, borderRadius: 22, padding: '2px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <Tex tex={tR('a=1')} size={60} />
          <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 6, background: RED, borderRadius: 3 }} />
        </div>
      </Show>
      <Mark x={1440} y={402} a={A(scene, 1, 0.82)} ok={false} />
      {/* L3 */}
      <div style={{ opacity: l3out }}>
        <Eq x={160} y={500} a={A(scene, 2, 0.1)} tex={`(-1)^{\\text{odd}}=-1`} size={56} box={GRN} />
        <Eq x={900} y={500} a={A(scene, 2, 0.58)} tex={`(-1)^{\\text{even}}=+1`} size={56} box={GRN} />
        <Show x={170} y={610} a={A(scene, 2, 0.3)}><span style={{ fontSize: 48, fontWeight: 900, color: AMB }}>21 is odd</span></Show>
        <Show x={910} y={610} a={A(scene, 2, 0.74)}><span style={{ fontSize: 48, fontWeight: 900, color: AMB }}>10 is even</span></Show>
      </div>
      {/* L4 */}
      <Eq x={160} y={510} a={A(scene, 3, 0.02)} tex={`P(${tA('-1')})=(${tA('-1')})^{21}+2(${tA('-1')})^{10}-5`} size={60} />
      <Eq x={160} y={600} a={A(scene, 3, 0.2)} tex={`=-1+2\\cdot1-5`} size={60} />
      <Eq x={160} y={690} a={A(scene, 3, 0.82)} tex={`=${tG('-4')}`} size={72} />
      <Show x={1280} y={580} a={A(scene, 3, 0.82)}>
        <div style={{ width: 210, height: 210, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, A(scene, 3, 0.82))})`, boxShadow: '0 14px 34px rgba(33,196,93,0.35)' }}>−4</div>
      </Show>
      <Chime at={A(scene, 3, 0.93)} />
    </>
  );
};

// ===================================================================================== shared choice chips
const CHW = 220;
const ChoiceChip: React.FC<{ x: number; y: number; w: number; h: number; i: number; tex: string; a: number; right?: number; wrong?: number; size: number; rightIdx?: number }> = ({ x, y, w, h, i, tex, a, right, wrong, size, rightIdx }) => {
  const f = useCurrentFrame();
  const rt = right !== undefined && rightIdx === i ? F(f, right, 8) : 0;
  const wr = wrong !== undefined ? F(f, wrong, 8) : 0;
  const bg = rt > 0.05 ? C.green : wr > 0.05 ? '#f6d4d4' : C.card;
  const fg = rt > 0.05 ? '#fff' : INK;
  return (
    <Show x={x} y={y} a={a} d={10}>
      <div style={{ width: w, height: h, borderRadius: 22, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: wr > 0.05 ? `4px solid ${RED}` : undefined, boxSizing: 'border-box', transform: `scale(${1 + 0.1 * Math.max(0, rt) * (1 - rt)})` }}>
        <span style={{ opacity: 0.55, fontSize: size * 0.62 }}>{'ABCDE'[i]}</span>
        <Tex tex={tex} size={size} />
      </div>
    </Show>
  );
};
const Chips: React.FC<{ x: number; y: number; tex: string[]; at: (i: number) => number; rightIdx?: number; right?: number; wrong?: (number | undefined)[]; w?: number; size?: number; h?: number }> = ({ x, y, tex, at, rightIdx, right, wrong = [], w = CHW, size = 52, h = 100 }) => (
  <>
    {tex.map((t, i) => (
      <ChoiceChip key={i} x={x + i * (w + 16)} y={y} w={w} h={h} i={i} tex={t} a={at(i)} right={right} rightIdx={rightIdx} wrong={wrong[i]} size={size} />
    ))}
  </>
);

// ===================================================================================== Example 2
const EX2_CH = ['2', '8', '20', '26', '32'];

const Ex2Card: React.FC<{ at: (k: number) => number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1320, height: 425, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: 47, fontWeight: 600, lineHeight: 1.45, padding: '76px 38px 0' }}>
      <div style={{ position: 'absolute', left: 36, top: 20, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 36, fontWeight: 900 }}>Example 2</div>
      <div>
        <span style={seg(f, at(0))}><Tex tex="P(x)" size={52} /> divided by <span style={{ border: `4px solid ${AMB}`, borderRadius: 12, padding: '0 8px' }}><Tex tex="x" size={52} /></span> leaves <Tex tex={tG('2')} size={58} />,</span>{' '}
        <span style={seg(f, at(1))}>by <span style={{ border: `4px solid ${AMB}`, borderRadius: 12, padding: '0 8px' }}><Tex tex="x-1" size={52} /></span> leaves <Tex tex={tG('5')} size={58} />,</span>{' '}
        <span style={seg(f, at(2))}>and by <span style={{ border: `4px solid ${AMB}`, borderRadius: 12, padding: '0 8px' }}><Tex tex="x+1" size={52} /></span> leaves <Tex tex={tG('11')} size={58} />.</span>{' '}
        <span style={seg(f, at(3))}>Divide <Tex tex="P(x)" size={52} /> by <Tex tex="x^3-x" size={52} />; call the remainder <Tex tex="R(x)" size={52} />.</span>{' '}
        <span style={{ ...seg(f, at(4)), fontWeight: 800 }}>What is <Tex tex="R(2)" size={58} />?</span>
      </div>
    </div>
  );
};

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 125 }}>
      <Ex2Card at={(k) => [A(scene, 0, 0.3), A(scene, 0, 0.52), A(scene, 0, 0.76), A(scene, 1, 0.05), A(scene, 1, 0.72)][k]} />
    </div>
    <Chips x={100} y={575} tex={EX2_CH} at={(i) => A(scene, 2, 0.35 + i * 0.12)} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 125 }}>
      <Ex2Card at={() => -100} />
    </div>
    <Chips x={100} y={575} tex={EX2_CH} at={() => -100} />
    <Countdown scene={scene} seconds={5} x={1655} y={560} tick={TICK} />
  </>
);

// plot mapping
const PX = (x: number) => 1180 + 150 * x;
const PY = (y: number) => 790 - 22 * y;
const R2 = (x: number) => 6 * x * x - 3 * x + 2;
const parab = (x0: number, x1: number) => {
  const n = Math.max(2, Math.ceil((x1 - x0) / 0.05));
  return range(n + 1).map((i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    return `${i === 0 ? 'M' : 'L'} ${PX(x)} ${PY(R2(x))}`;
  }).join(' ');
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const st = (i: number) => A(scene, i, 0);
  const pg = (a: number, b: number) => 1 - F(f, A(scene, a, b), 8); // 1 until
  // parabola progress
  const xEnd1 = -1.3 + 2.6 * F(f, A(scene, 5, 0.72), 22);
  const xEnd2 = 1.3 + 0.7 * F(f, A(scene, 6, 0.55), 26);
  const xEnd = f < A(scene, 6, 0) ? xEnd1 : xEnd2;
  const pageA2 = A(scene, 2, 0);
  const pageB = A(scene, 3, 0);
  const pageC = A(scene, 5, 0);
  const pageD = A(scene, 6, 0);
  const pageE = A(scene, 8, 0);
  const o = (a: number, b?: number) => win(f, a, b, 8);
  return (
    <>
      {/* mini question + choices strip */}
      <div style={{ position: 'absolute', left: 50, top: 118, background: C.card, borderRadius: 24, padding: '4px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        <Tex tex={`\\div x\\to ${tG('2')},\\ \\div(x-1)\\to ${tG('5')},\\ \\div(x+1)\\to ${tG('11')};\\ \\div(x^3-x)\\to R(x).\\ R(2)?`} size={46} />
      </div>
      <Chips x={50} y={205} tex={EX2_CH} at={() => -100} w={226} h={78} size={46} rightIdx={2} right={A(scene, 6, 0.93)} wrong={[A(scene, 7, 0.25), A(scene, 7, 0.15), undefined, A(scene, 8, 0.75), A(scene, 8, 0.5)]} />
      {/* page A: L1 rows + L2 */}
      <div style={{ opacity: 1 - F(f, pageA2, 8) }}>
        <Eq x={110} y={300} a={A(scene, 0, 0.3)} tex={`P(${tA('0')})=${tG('2')}`} size={52} />
        <Eq x={110} y={375} a={A(scene, 0, 0.55)} tex={`P(${tA('1')})=${tG('5')}`} size={52} />
        <Eq x={110} y={450} a={A(scene, 0, 0.82)} tex={`P(${tA('-1')})=${tG('11')}`} size={52} />
        <Show x={600} y={312} a={A(scene, 0, 0.3)}><Tex tex={`x=x-${tA('0')}\\to ${tA('a=0')}`} size={48} /></Show>
        <Show x={600} y={387} a={A(scene, 0, 0.55)}><Tex tex={`x-1\\to ${tA('a=1')}`} size={48} /></Show>
        <Show x={600} y={462} a={A(scene, 0, 0.82)}><Tex tex={`x+1\\to ${tA('a=-1')}`} size={48} /></Show>
        <Eq x={110} y={560} a={A(scene, 1, 0.2)} tex={`\\deg(x^3-x)=3`} size={54} />
        <Eq x={110} y={640} a={A(scene, 1, 0.45)} tex={`\\Rightarrow R(x)=Ax^2+Bx+C`} size={54} />
      </div>
      {/* page A2: L3, L4 */}
      <div style={{ opacity: F(f, pageA2, 8) * (1 - F(f, pageB, 8)) }}>
        <Eq x={110} y={300} a={pageA2} tex={`R(x)=Ax^2+Bx+C`} size={52} />
      </div>
      <Eq x={110} y={395} a={A(scene, 2, 0.1)} b={pageB} tex={`x^3-x=x(x-1)(x+1)`} size={54} />
      <Show x={110} y={480} a={A(scene, 2, 0.3)} b={pageB}>
        <div style={{ display: 'flex', gap: 14 }}>
          {['0', '1', '−1'].map((t, i) => <span key={i} style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 42, fontWeight: 900, opacity: F(f, A(scene, 2, 0.3 + i * 0.07), 8) }}>{t}</span>)}
          <span style={{ fontSize: 38, fontWeight: 800, color: AMB, alignSelf: 'center' }}>zeros</span>
        </div>
      </Show>
      <Eq x={110} y={575} a={A(scene, 2, 0.58)} b={pageB} tex={`P(x)=\\underbrace{(x^3-x)\\cdot S(x)}_{${tR('=0')}\\text{ at }0,\\,1,\\,-1}+R(x)`} size={50} />
      <Show x={110} y={745} a={A(scene, 2, 0.84)} b={pageB}><span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 44, fontWeight: 900 }}>R = P there</span></Show>
      {/* page B: L5, L6 */}
      <Eq x={110} y={300} a={pageB} b={pageC} tex={`R(x)=Ax^2+Bx+C`} size={50} />
      <Eq x={110} y={385} a={A(scene, 3, 0.12)} b={pageC} tex={`R(${tA('0')})=C=${tG('2')}`} size={54} />
      <Eq x={110} y={470} a={A(scene, 3, 0.5)} b={pageC} tex={`R(${tA('1')})=A+B+2=${tG('5')}`} size={54} />
      <Eq x={110} y={555} a={A(scene, 3, 0.82)} b={pageC} tex={`\\Rightarrow A+B=3`} size={54} />
      <Eq x={110} y={650} a={A(scene, 4, 0.1)} b={pageC} tex={`R(${tA('-1')})=A-B+2=${tG('11')}`} size={54} />
      <Eq x={110} y={735} a={A(scene, 4, 0.7)} b={pageC} tex={`\\Rightarrow A-B=9`} size={54} />
      {/* page C: L7 */}
      <Eq x={110} y={300} a={pageC} b={pageD} tex={`A+B=3`} size={54} />
      <Eq x={110} y={375} a={A(scene, 5, 0.05)} b={pageD} tex={`A-B=9`} size={54} />
      <Show x={110} y={448} a={A(scene, 5, 0.1)} b={pageD}><div style={{ width: 360, height: 5, background: INK, borderRadius: 3 }} /></Show>
      <Eq x={110} y={470} a={A(scene, 5, 0.2)} b={pageD} tex={`2A=12`} size={54} />
      <Eq x={110} y={550} a={A(scene, 5, 0.34)} b={pageD} tex={`A=6`} size={54} />
      <Eq x={110} y={625} a={A(scene, 5, 0.5)} b={pageD} tex={`B=3-6=-3`} size={54} />
      <Eq x={110} y={715} a={A(scene, 5, 0.64)} b={pageD} tex={`R(x)=6x^2-3x+2`} size={58} box={GRN} />
      {/* page D: L8 */}
      <Eq x={110} y={300} a={pageD} b={pageE} tex={`R(x)=6x^2-3x+2`} size={54} />
      <Eq x={110} y={400} a={A(scene, 6, 0.12)} b={pageE} tex={`R(${tA('2')})=6\\cdot4-3\\cdot2+2`} size={52} />
      <Eq x={110} y={495} a={A(scene, 6, 0.52)} b={pageE} tex={`=24-6+2=${tG('20')}`} size={62} />
      {/* page E: L10 traps (red) */}
      <Eq x={110} y={420} a={A(scene, 8, 0.1)} tex={`${tR('6x^2+3x+2')}\\to 32`} size={52} />
      <Show x={110} y={500} a={A(scene, 8, 0.1)}><span style={{ fontSize: 40, fontWeight: 800, color: RED }}>swap the values (E)</span></Show>
      <Eq x={110} y={590} a={A(scene, 8, 0.55)} tex={`${tR('6x^2+2')}\\to 24+2=26`} size={52} />
      <Show x={110} y={670} a={A(scene, 8, 0.55)}><span style={{ fontSize: 40, fontWeight: 800, color: RED }}>drop the Bx term (D)</span></Show>
      {/* ---------------- plot ---------------- */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        <g opacity={o(A(scene, 0, 0.2))}>
          <line x1={PX(-1.5)} y1={PY(0)} x2={PX(2.5)} y2={PY(0)} stroke={MUT} strokeWidth={4} strokeLinecap="round" />
          <line x1={PX(0)} y1={PY(-1)} x2={PX(0)} y2={PY(21)} stroke={MUT} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
          {[-1, 0, 1, 2].map((x) => <line key={x} x1={PX(x)} y1={PY(0) - 8} x2={PX(x)} y2={PY(0) + 8} stroke={AMB} strokeWidth={5} />)}
          {[-1, 0, 1].map((x) => <text key={x} x={PX(x)} y={PY(-2.1)} fill={AMB} fontFamily="Nunito" fontWeight={900} fontSize={46} textAnchor="middle">{x}</text>)}
          <text x={PX(2)} y={PY(-2.1)} fill={AMB} fontFamily="Nunito" fontWeight={900} fontSize={46 + 14 * g(6, 0.7)} textAnchor="middle" opacity={0.5 + 0.5 * g(6, 0.7)}>2</text>
        </g>
        {/* red dashed lines */}
        <g opacity={g(7, 0.18)} stroke={RED} strokeWidth={5} strokeDasharray="14 10" fill="none">
          <line x1={PX(-0.4)} y1={PY(0.8)} x2={PX(2)} y2={PY(8)} />
          <line x1={PX(-1.2)} y1={PY(12.8 + 0)} x2={PX(2)} y2={PY(2)} opacity={g(7, 0.4)} />
        </g>
        {/* parabola */}
        {f >= A(scene, 5, 0.72) && <path d={parab(-1.3, xEnd)} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" transform={`translate(0 0)`} />}
        {/* dots */}
        {[[0, 2, 0, 0.3], [1, 5, 0, 0.55], [-1, 11, 0, 0.82]].map(([x, y, , t], i) => (
          <g key={i} opacity={g(0, t, 8)}>
            <circle cx={PX(x)} cy={PY(y)} r={13} fill={GRN} />
            <circle cx={PX(x)} cy={PY(y)} r={30} fill="none" stroke={GRN} strokeWidth={6} opacity={g(2, 0.74, 10)} />
            <text x={PX(x) + 26} y={PY(y) - 18} fontFamily="Nunito" fontWeight={900} fontSize={52} fill={GRN} stroke={C.bg} strokeWidth={8} paintOrder="stroke">{y}</text>
          </g>
        ))}
        {/* answer dot */}
        {g(6, 0.85, 8) > 0.01 && (
          <g opacity={g(6, 0.85, 8)}>
            <circle cx={PX(2)} cy={PY(20)} r={20 * pop(f, A(scene, 6, 0.85))} fill={C.green} />
            <text x={PX(2) + 34} y={PY(20) - 6} fontFamily="Nunito" fontWeight={900} fontSize={64} fill={C.green} stroke={C.bg} strokeWidth={9} paintOrder="stroke">20</text>
          </g>
        )}
        {/* red dots */}
        <g opacity={g(7, 0.28, 8)}>
          <circle cx={PX(2)} cy={PY(8)} r={14} fill={RED} />
          <text x={PX(2) + 28} y={PY(8) - 6} fontFamily="Nunito" fontWeight={900} fontSize={52} fill={RED} stroke={C.bg} strokeWidth={8} paintOrder="stroke">8</text>
        </g>
        <g opacity={g(7, 0.52, 8)}>
          <circle cx={PX(2)} cy={PY(2)} r={14} fill={RED} />
          <text x={PX(2) + 28} y={PY(2) - 6} fontFamily="Nunito" fontWeight={900} fontSize={52} fill={RED} stroke={C.bg} strokeWidth={8} paintOrder="stroke">2</text>
        </g>
      </svg>
      <Chime at={A(scene, 6, 0.95)} />
    </>
  );
};

// ===================================================================================== Example 3
const EX3_CH = ['2', '53', '443', '562', '947'];
const Ex3Card: React.FC<{ at: (k: number) => number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1320, height: 420, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 600, lineHeight: 1.5, padding: '80px 38px 0' }}>
      <div style={{ position: 'absolute', left: 36, top: 20, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 36, fontWeight: 900 }}>Example 3</div>
      <div>
        <span style={seg(f, at(0))}>What remainder do we get when </span>
        <span style={{ ...seg(f, at(1)), margin: '0 12px' }}><Tex tex="2^{100}" size={74} /></span>
        <span style={seg(f, at(2))}>is divided by <Tex tex="1001" size={66} />?</span>
      </div>
      <div style={{ marginTop: 18, ...seg(f, at(3)) }}><Tex tex={`1001=${tT('7')}\\cdot${tV('11')}\\cdot${tB('13')}`} size={66} /></div>
    </div>
  );
};

export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 125 }}>
      <Ex3Card at={(k) => [A(scene, 0, 0.36), A(scene, 0, 0.64), A(scene, 0, 0.8), A(scene, 1, 0.2)][k]} />
    </div>
    <Chips x={100} y={575} tex={EX3_CH} at={(i) => A(scene, 2, [0.12, 0.24, 0.38, 0.58, 0.78][i])} />
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 125 }}>
      <Ex3Card at={() => -100} />
    </div>
    <Chips x={100} y={575} tex={EX3_CH} at={() => -100} />
    <Countdown scene={scene} seconds={5} x={1655} y={560} tick={TICK} />
  </>
);

const BOXC = [400, 960, 1520];
const BW = 540;
const TX = (i: number) => 110 + 154 * i;
const TILES = [3, 16, 29, 42, 55, 68, 81, 94, 107, 120, 133];
const BY11 = [3, 5, 7, 9, 0, 2, 4, 6, 8, 10, 1];
const TILE2 = [133, 276, 419, 562];
const BY7 = ['0', '3', '6', '2'];
const T2X = (j: number) => 110 + 270 * j;

const RemBox: React.FC<{ i: number; hdr: string; color: string; a: number; chipAt: number; chip: string; rows: { tex: string; a: number }[] }> = ({ i, hdr, color, a, chipAt, chip, rows }) => {
  const f = useCurrentFrame();
  return (
    <Show x={BOXC[i] - BW / 2} y={268} a={a} up>
      <div style={{ width: BW, height: 272, borderRadius: 28, background: C.card, border: `5px solid ${color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', position: 'relative', boxSizing: 'border-box' }}>
        <div style={{ position: 'absolute', left: 20, top: 8, fontSize: 52, fontWeight: 900, color }}>{hdr}</div>
        {rows.map((r, k) => (
          <div key={k} style={{ position: 'absolute', left: 24, top: 66 + k * 62, opacity: F(f, r.a, 10), whiteSpace: 'nowrap' }}><Tex tex={r.tex} size={48} /></div>
        ))}
        <div style={{ position: 'absolute', right: 20, top: 14, width: 78, height: 78, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, chipAt)})` }}>{chip}</div>
      </div>
    </Show>
  );
};

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const boxOut = F(f, A(scene, 4, 0.0), 14);
  const T5 = (k: number) => (k >= 10 ? A(scene, 5, 0.9) : A(scene, 4, 0.34 + k * 0.04));
  const flyP = F(f, A(scene, 8, 0.02), 16);
  const dX = 1040 + 3 * 168;
  const lift = F(f, A(scene, 6, 0.02), 16);
  const s1fade = 1 - F(f, A(scene, 6, 0.1), 10);
  const t6 = (k: number) => A(scene, 5, 0.46 + k * 0.05);
  const t2a = [A(scene, 6, 0.0), A(scene, 7, 0.07), A(scene, 7, 0.2), A(scene, 7, 0.32)];
  const s2fade0 = 0;
  void s2fade0;
  const t2fadeOut = 1 - F(f, A(scene, 8, 0.3), 10);
    return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 124, background: C.card, borderRadius: 24, padding: '4px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        <Tex tex={`2^{100}\\div1001\\ (=${tT('7')}\\cdot${tV('11')}\\cdot${tB('13')})\\text{: remainder?}`} size={44} />
      </div>
      <Chips x={1040} y={128} tex={EX3_CH} at={() => -100} w={152} h={76} size={40} rightIdx={3} right={flyP > 0.99 ? A(scene, 8, 0.02) + 16 : 1e9} wrong={[A(scene, 8, 0.55), A(scene, 8, 0.8), A(scene, 9, 0.12), undefined, A(scene, 9, 0.62)]} />
      {/* boxes */}
      <div style={{ opacity: 1 - boxOut, transform: `translateY(${-boxOut * 40}px)` }}>
        <RemBox i={0} hdr="÷ 7" color={TEAL} a={A(scene, 0, 0.45)} chipAt={A(scene, 1, 0.92)} chip="2"
          rows={[{ tex: `2^3=8\\to ${tT('1')}`, a: A(scene, 1, 0.28) }, { tex: `2^{100}=(2^3)^{33}\\cdot2`, a: A(scene, 1, 0.58) }, { tex: `\\to 1\\cdot 2=2`, a: A(scene, 1, 0.8) }]} />
        <RemBox i={1} hdr="÷ 11" color={VIO} a={A(scene, 0, 0.6)} chipAt={A(scene, 2, 0.94)} chip="1"
          rows={[{ tex: `2^{10}=1024\\to ${tV('1')}`, a: A(scene, 2, 0.45) }, { tex: `2^{100}=(2^{10})^{10}`, a: A(scene, 2, 0.76) }, { tex: `\\to 1`, a: A(scene, 2, 0.9) }]} />
        <RemBox i={2} hdr="÷ 13" color={BLU} a={A(scene, 0, 0.75)} chipAt={A(scene, 3, 0.96)} chip="3"
          rows={[{ tex: `2^{12}=4096\\to ${tB('1')}`, a: A(scene, 3, 0.5) }, { tex: `2^{100}=(2^{12})^{8}\\cdot2^4`, a: A(scene, 3, 0.72) }, { tex: `2^4=16\\to 3`, a: A(scene, 3, 0.86) }]} />
        <Show x={960} y={560} c w={800} a={A(scene, 0, 0.78)} b={A(scene, 4, 0)}><span style={{ fontSize: 44, fontWeight: 900, color: MUT }}>different primes → combine</span></Show>
      </div>
      {/* L5 chips top right */}
      <div style={{ opacity: boxOut }}>
        <Show x={170} y={262} a={A(scene, 4, 0.05)}><span style={{ fontSize: 44, fontWeight: 900, color: MUT }}>remainders so far:</span></Show>
        <Show x={640} y={252} a={A(scene, 4, 0.0)}><Chip x={0} y={0} a={-100} border={TEAL}><span style={{ color: GRN }}>2</span> by <span style={{ color: TEAL }}>7</span></Chip></Show>
        <Show x={950} y={252} a={A(scene, 4, 0.0)}><Chip x={0} y={0} a={-100} border={VIO}><span style={{ color: GRN }}>1</span> by <span style={{ color: VIO }}>11</span></Chip></Show>
        <Show x={1290} y={252} a={A(scene, 4, 0.0)}><Chip x={0} y={0} a={-100} border={BLU}><span style={{ color: GRN }}>3</span> by <span style={{ color: BLU }}>13</span></Chip></Show>
      </div>
      {/* tile strip 1 */}
      {TILES.map((n, k) => {
        const isLast = k === 10;
        const x = TX(k);
        const lx = isLast ? x + (T2X(0) - x) * lift : x;
        const op = isLast ? t2fadeOut : s1fade;
        const done = k < 10 && A(scene, 6, 0.1) < f;
        if (done) return null;
        const ok = isLast && g(5, 0.96) > 0.5;
        return (
          <Show key={n} x={lx} y={520} a={T5(k)} d={10}>
            <div style={{ width: 140, height: 110, borderRadius: 20, background: ok ? C.green : C.card, color: ok ? '#fff' : BLU, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 16px rgba(30,40,80,0.1)', opacity: op, border: `4px solid ${ok ? C.green : BLU}`, boxSizing: 'border-box' }}>{n}</div>
          </Show>
        );
      })}
      {/* +13 arcs */}
      <div style={{ opacity: s1fade }}>
        {range(10).map((k) => (
          <Show key={k} x={TX(k) + 106} y={470} a={T5(k + 1)}>
            <span style={{ fontSize: 40, fontWeight: 900, color: BLU }}>{k === 0 && g(4, 0.78) > 0.3 ? '' : '+13'}</span>
          </Show>
        ))}
      </div>
      <Show x={150} y={385} a={A(scene, 4, 0.78)} b={A(scene, 5, 0.0)}><span style={{ background: C.card, borderRadius: 999, padding: '2px 28px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', color: BLU }}>+13 = +<span style={{ color: VIO }}>11</span> + 2</span></Show>
      {/* L6 violet chips */}
      <div style={{ opacity: s1fade }}>
        {BY11.map((v, k) => (
          <Show key={k} x={TX(k) + 30} y={650} a={t6(k)} d={8}>
            <div style={{ width: 80, height: 70, borderRadius: 999, background: k === 10 && g(5, 0.96) > 0.3 ? C.green : VIO, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
          </Show>
        ))}
        <Show x={110} y={738} a={A(scene, 5, 0.4)}><span style={{ fontSize: 38, fontWeight: 800, color: VIO }}>remainder by 11 →</span></Show>
      </div>
      {/* 133 stays: chip under it after lift */}
      <Show x={T2X(0) + 30} y={650} a={A(scene, 6, 0.12)} b={A(scene, 8, 0.3)}><div style={{ width: 80, height: 70, borderRadius: 999, background: VIO, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div></Show>
      {/* L7 */}
      <Show x={110} y={430} a={A(scene, 6, 0.4)} b={A(scene, 7, 0.0)}><span style={{ background: C.card, borderRadius: 999, padding: '2px 28px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><Tex tex={`143=${tV('11')}\\cdot${tB('13')}`} size={50} /></span></Show>
      <Show x={110} y={745} a={A(scene, 6, 0.78)} b={A(scene, 7, 0.0)}><span style={{ fontSize: 40, fontWeight: 800, color: MUT }}>keeps 1 by <span style={{ color: VIO }}>11</span> and 3 by <span style={{ color: BLU }}>13</span></span></Show>
      <Show x={600} y={440} a={A(scene, 6, 0.55)} b={A(scene, 7, 0.0)}><span style={{ fontSize: 40, fontWeight: 800, color: MUT }}><span style={{ color: TEAL }}>7</span> and 143 share no factor → one answer below 1001</span></Show>
      {/* L8 second strip */}
      {TILE2.slice(1).map((n, jj) => {
        const j = jj + 1;
        const isAns = j === 3;
        const ok = isAns && g(7, 0.9) > 0.3;
        const fly = isAns ? flyP : 0;
        if (isAns && flyP >= 1) return null;
        const x = T2X(j) + (isAns ? (dX + 10 - T2X(j)) * fly : 0);
        const y = 520 + (isAns ? (128 - 520) * fly : 0);
        return (
          <Show key={n} x={x} y={y} a={t2a[j]} d={10}>
            <div style={{ width: isAns ? 140 + 12 * fly : 140, height: isAns ? 110 - 34 * fly : 110, borderRadius: 20, background: ok ? C.green : C.card, color: ok ? '#fff' : BLU, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 16px rgba(30,40,80,0.1)', border: `4px solid ${ok ? C.green : BLU}`, boxSizing: 'border-box', opacity: isAns ? 1 : t2fadeOut }}>{n}</div>
          </Show>
        );
      })}
      <div style={{ opacity: t2fadeOut }}>
        {[1, 2, 3].map((j) => (
          <Show key={j} x={T2X(j) - 130} y={470} a={t2a[j]}><span style={{ fontSize: 40, fontWeight: 900, color: BLU }}>+143</span></Show>
        ))}
        {BY7.map((v, k) => (
          <Show key={k} x={T2X(k) + 30} y={725} a={A(scene, 7, 0.62 + k * 0.065)} d={8}>
            <div style={{ width: 80, height: 70, borderRadius: 999, background: k === 3 && g(7, 0.94) > 0.3 ? C.green : TEAL, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
          </Show>
        ))}
        <Show x={T2X(3) + 170} y={735} a={A(scene, 7, 0.5)}><span style={{ fontSize: 40, fontWeight: 800, color: TEAL }}>← remainder by 7</span></Show>
      </div>
      {/* chime + confetti on the answer */}
      <Confetti x={dX + 120} y={180} start={A(scene, 8, 0.2)} seed={7} />
      <Chime at={A(scene, 8, 0.36)} />
      {/* L9 */}
      <Show x={960} y={395} c w={1400} a={A(scene, 8, 0.3)}><Tex tex={`2^{100}\\to \\text{remainder } ${tG('562')}`} size={84} /></Show>
      <Show x={150} y={545} a={A(scene, 8, 0.55)} b={A(scene, 9, 0.0)}>
        <div style={{ background: C.card, border: `4px solid ${RED}`, borderRadius: 22, padding: '6px 26px', fontSize: 44, fontWeight: 800, display: 'flex', gap: 12, alignItems: 'center', whiteSpace: 'nowrap' }}>(A) 2: by <span style={{ color: VIO }}>11</span> → 2 ≠ 1 <span style={{ color: RED }}>✗</span></div>
      </Show>
      <Show x={150} y={645} a={A(scene, 8, 0.82)} b={A(scene, 9, 0.0)}>
        <div style={{ background: C.card, border: `4px solid ${RED}`, borderRadius: 22, padding: '6px 26px', fontSize: 44, fontWeight: 800, display: 'flex', gap: 12, alignItems: 'center', whiteSpace: 'nowrap' }}>(B) 53: by <span style={{ color: TEAL }}>7</span> → 4 ≠ 2 <span style={{ color: RED }}>✗</span></div>
      </Show>
      {/* L10 */}
      <Show x={150} y={545} a={A(scene, 9, 0.1)}>
        <div style={{ background: C.card, border: `4px solid ${RED}`, borderRadius: 22, padding: '6px 26px', fontSize: 44, fontWeight: 800, display: 'flex', gap: 14, alignItems: 'center', whiteSpace: 'nowrap' }}>
          (C) 443: by <span style={{ color: VIO }}>11</span> → 3, by <span style={{ color: BLU }}>13</span> → 1 <span style={{ color: RED, fontSize: 52 }}>⇄</span> swapped <span style={{ color: RED }}>✗</span>
        </div>
      </Show>
      <Show x={150} y={645} a={A(scene, 9, 0.62)}>
        <div style={{ background: C.card, border: `4px solid ${RED}`, borderRadius: 22, padding: '6px 26px', fontSize: 44, fontWeight: 800, display: 'flex', gap: 12, alignItems: 'center', whiteSpace: 'nowrap' }}>(E) 947: by <span style={{ color: BLU }}>13</span> → 11 ≠ 3 <span style={{ color: RED }}>✗</span></div>
      </Show>
    </>
  );
};

void win;
void cl;
void tA;
void fadeUp;
void (null as unknown as Scene);
