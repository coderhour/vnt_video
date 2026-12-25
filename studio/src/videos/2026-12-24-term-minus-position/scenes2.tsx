import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Check } from '../../lib/ui';
import { AM, BL, Card, CHIME, col, GR, INK, L, Loop, PillW, RD, Sfx, Svg, TICK, VI, W, X } from './parts';
import { QCard, RULE, TERM_VALS } from './scenes1';

// ============================================================ sol2-gap
const CX = (i: number) => 480 + 230 * i;
const Y = { pos: 200, term: 330, gap: 560 };
const GAPS = ['1', '−2', '−½'];
const CALC1 = ['2 − 1', '0 − 2', '2½ − 3'];
const CALC2 = ['5 − 4', '3 − 5', '5½ − 6'];
const TS = ['2', '0', '2½', '5', '3', '5½'];

const Arc: React.FC<{ x1: number; x2: number; y: number; up: boolean; a: number; label: string; color: string }> = ({ x1, x2, y, up, a, label, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 18);
  if (p <= 0) return null;
  const d = up ? -50 : 28;
  return (
    <g opacity={p}>
      <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + d * 2} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <text x={(x1 + x2) / 2} y={y + d * 1.0 + (up ? -14 : 56)} textAnchor="middle" fontSize={52} fontWeight={900} fill={color}>{label}</text>
    </g>
  );
};

export const SolGap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gapIn = L(scene, 1, 0.3);
  const calc = (arr: string[], line: number, base: number) =>
    arr.map((c, i) => <W key={`${line}${i}`} x={CX(base + i)} y={655} size={52} weight={700} color={C.muted} a={L(scene, line, 0.1 + 0.28 * i)} center>{c}</W>);
  const box = (a: number, x1: number, x2: number) => {
    const p = ease(f, a, 14);
    return p > 0 ? <rect x={x1} y={540} width={x2 - x1} height={185} rx={26} fill="none" stroke={AM} strokeWidth={8} opacity={p} /> : null;
  };
  return (
    <>
      <W x={110} y={Y.pos + 8} a={4} size={48} color={BL}>position</W>
      <W x={110} y={Y.term + 8} a={L(scene, 0, 0.1)} size={48} color={INK}>term</W>
      <W x={110} y={Y.gap + 8} a={gapIn} size={48} color={AM}>gap</W>
      {range(6).map((i) => <X key={`p${i}`} x={CX(i)} y={Y.pos} tex={`${i + 1}`} size={72} color={BL} a={L(scene, 0, 0.05 + 0.04 * i)} center />)}
      {range(6).map((i) => <W key={`t${i}`} x={CX(i)} y={Y.term} size={72} weight={700} a={L(scene, 0, 0.2 + 0.07 * i)} center>{TS[i]}</W>)}
      <Svg>
        <Arc x1={CX(0)} x2={CX(3)} y={Y.pos - 6} up a={L(scene, 0, 0.62)} label="+3" color={BL} />
        <Arc x1={CX(0)} x2={CX(3)} y={Y.term + 108} up={false} a={L(scene, 0, 0.8)} label="+3" color={INK} />
        {box(L(scene, 3, 0.6), CX(0) - 112, CX(2) + 112)}
        {box(L(scene, 3, 0.82), CX(3) - 112, CX(5) + 112)}
      </Svg>
      <W x={480} y={765} a={gapIn} size={56} color={INK}>
        <span style={{ color: AM }}>gap</span> = term − <span style={{ color: BL }}>position</span>
      </W>
      {range(3).map((i) => <W key={`g${i}`} x={CX(i)} y={Y.gap - 6} size={72} weight={800} color={AM} a={L(scene, 2, 0.1 + 0.28 * i + 0.1)} center>{GAPS[i]}</W>)}
      {calc(CALC1, 2, 0)}
      {range(3).map((i) => <W key={`h${i}`} x={CX(3 + i)} y={Y.gap - 6} size={72} weight={800} color={AM} a={L(scene, 3, 0.1 + 0.15 * i + 0.1)} center>{GAPS[i]}</W>)}
      {calc(CALC2, 3, 3)}
    </>
  );
};

// ============================================================ sol2-why
export const SolWhy: SceneComponent = ({ scene }) => {
  const ru = [L(scene, 1, 0.05), L(scene, 1, 0.38), L(scene, 1, 0.7)];
  const cancel = L(scene, 2, 0.7);
  const arrows = [L(scene, 3, 0.1), L(scene, 3, 0.36), L(scene, 3, 0.62)];
  const g = col(AM, '\\mathrm{gap}');
  return (
    <>
      <X x={110} y={118} tex={`${g}=x_n-n`} size={56} a={L(scene, 0, 0.1)} b={L(scene, 2, 0)} />
      <X x={110} y={196} tex={`n-x_n=-${g}`} size={56} a={L(scene, 0, 0.55)} b={L(scene, 2, 0)} />
      <X x={110} y={300} tex={RULE} size={56} a={ru[0]} b={ru[1]} />
      <X x={110} y={300} tex={`x_{n+1}=n+\\dfrac{1}{-${g}}`} size={56} a={ru[1]} b={ru[2]} />
      <X x={110} y={300} tex={`x_{n+1}=n-\\dfrac{1}{${g}}`} size={56} a={ru[2]} b={L(scene, 2, 0)} />
      <X x={110} y={118} tex={`x_{n+1}=n-\\dfrac{1}{${g}}`} size={56} a={L(scene, 2, 0)} />
      <X x={110} y={290} tex={`${col(AM, '\\text{next gap}')}=x_{n+1}-(n+1)`} size={54} a={L(scene, 2, 0.1)} />
      <X x={110} y={410} tex={`=n-\\dfrac{1}{${g}}-n-1`} size={54} a={L(scene, 2, 0.35)} b={cancel} />
      <X x={110} y={410} tex={`=${col(RD, '\\cancel{n}')}-\\dfrac{1}{${g}}${col(RD, '-\\cancel{n}')}-1`} size={54} a={cancel} />
      <X x={110} y={590} tex={col(AM, '=-1-\\dfrac{1}{\\mathrm{gap}}')} size={60} a={L(scene, 2, 0.85)} />
      <Loop cx={1400} cy={460} r={230} nodeR={78} size={56} vals={['1', '-2', '\\text{−½}']} a={L(scene, 3, 0)} arrows={arrows} />
      <W x={1500} y={140} a={arrows[0] + 6} size={50} weight={800} color={AM}>−1 − 1/1 = −2</W>
      <W x={1400} y={740} a={arrows[1] + 6} size={50} weight={800} color={AM} center>−1 + 1/2 = −½</W>
      <W x={900} y={290} a={arrows[2] + 6} size={50} weight={800} color={AM}>−1 + 2 = 1</W>
    </>
  );
};

// ============================================================ sol2-sum
export const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = L(scene, 5, 0);
  const lanes = 1 - ease(f, swap, 12);
  const pairs = ['1+30', '2+29', '3+28'];
  const a5 = L(scene, 5, 0.05);
  const tipA = L(scene, 6, 0);
  const card = (x: number, big: string, c: string, sub: string) => (
    <Card x={x} y={190} w={780} h={420} a={a5} b={tipA} border={c}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontSize: 56, fontWeight: 800, color: C.muted }}>{sub}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontSize: 170, fontWeight: 900, color: c }}>{big}</div>
    </Card>
  );
  return (
    <>
      <div style={{ opacity: lanes }}>
        <W x={120} y={115} a={4} size={54} color={INK}>
          sum of terms = <span style={{ color: BL }}>sum of positions</span> + <span style={{ color: AM }}>sum of gaps</span>
        </W>
        <PillW x={110} y={265} a={L(scene, 1, 0)} color={BL}>positions</PillW>
        {pairs.map((p, i) => <X key={p} x={430 + 250 * i} y={255} tex={p} size={58} color={BL} a={L(scene, 1, 0.08 + 0.1 * i)} />)}
        <W x={1190} y={255} a={L(scene, 1, 0.35)} size={58} color={BL}>⋯</W>
        <X x={1290} y={245} tex={col(BL, '15\\times31=465')} size={62} a={L(scene, 1, 0.55)} />
        <W x={1290} y={335} a={L(scene, 1, 0.6)} size={40} color={C.muted}>15 pairs of 31</W>
        <PillW x={110} y={485} a={L(scene, 2, 0)} color={AM}>gaps</PillW>
        <W x={380} y={470} a={L(scene, 2, 0.25)} size={66} weight={800} color={AM}>1 − 2 − ½ = −1½</W>
        <W x={380} y={585} a={L(scene, 3, 0.05)} size={66} weight={800} color={AM}>30 ÷ 3 = 10</W>
        <W x={800} y={604} a={L(scene, 3, 0.1)} size={44} color={C.muted}>loops</W>
        <W x={1000} y={585} a={L(scene, 3, 0.55)} size={66} weight={800} color={AM}>10 × (−1½) = −15</W>
        <X x={380} y={715} tex={col(GR, '465-15=450')} size={74} a={L(scene, 4, 0.1)} />
        <Check x={980} y={725} start={L(scene, 4, 0.6)}>
          <span style={{ color: GR }}>Choice C</span>
        </Check>
        <Sfx src={CHIME} a={L(scene, 4, 0.9)} />
      </div>
      {card(120, '465', BL, '1 + 2 + … + 30')}
      {card(1020, '450', VI, 'x₁ + … + x₃₀')}
      <PillW x={150} y={640} a={L(scene, 5, 0.5)} b={tipA} color={GR} size={56}>bigger by 15</PillW>
      <W x={960} y={110} a={tipA} size={56} color={INK} center>climb together</W>
      {range(6).map((i) => <X key={`a${i}`} x={450 + 230 * i} y={230} tex={`${i + 1}`} size={72} color={BL} a={tipA + 4 + 4 * i} center />)}
      {range(6).map((i) => <W key={`b${i}`} x={450 + 230 * i} y={450} size={72} weight={700} a={tipA + 12 + 4 * i} center>{TS[i]}</W>)}
      <Svg>
        {range(6).map((i) => {
          const p = ease(f, tipA + 24 + 4 * i, 12);
          return p > 0 ? <g key={i} opacity={p}><line x1={450 + 230 * i} y1={345} x2={450 + 230 * i} y2={420 - 60 + 50} stroke={AM} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 14" /></g> : null;
        })}
      </Svg>
      <W x={110} y={250} a={tipA} size={40} color={BL}>position</W>
      <W x={110} y={470} a={tipA} size={40} color={INK}>term</W>
      <W x={960} y={640} a={tipA + 50} size={52} color={INK} center>terms ≈ positions, so subtract them</W>
    </>
  );
};

// ============================================================ traps
const TCard: React.FC<{ x: number; y: number; w: number; h: number; a: number; head: string; children: React.ReactNode }> = ({ x, y, w, h, a, head, children }) => (
  <Card x={x} y={y} w={w} h={h} a={a} border={RD}>
    <div style={{ padding: '14px 30px', fontSize: 52, fontWeight: 800 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 4 }}>
        <span style={{ background: RD, color: '#fff', borderRadius: 14, padding: '0 22px', fontSize: 52, fontWeight: 900 }}>{head.split(' ')[0]}</span>
        <span style={{ fontSize: 60, fontWeight: 900, color: RD }}>{head.split(' ')[1]}</span>
      </div>
      {children}
    </div>
  </Card>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sub = (i: number, t: number) => ease(f, L(scene, i, t), 12);
  const so = (i: number, t: number): React.CSSProperties => ({ opacity: sub(i, t) });
  const rule5 = L(scene, 4, 0);
  return (
    <>
      <TCard x={80} y={110} w={860} h={290} a={L(scene, 0, 0)} head="E 465">
        <div style={so(0, 0.25)}><Tex tex="1+2+\cdots+30=465" size={56} /></div>
        <div style={{ ...so(0, 0.6), color: RD, fontSize: 46 }}>positions only: the gaps are missing</div>
      </TCard>
      <TCard x={980} y={110} w={860} h={290} a={L(scene, 1, 0)} head="D 460">
        <div style={{ ...so(1, 0.2), fontWeight: 700 }}>1 − 2 <span style={{ color: RD }}>+ ½</span> = −½ per loop</div>
        <div style={{ ...so(1, 0.6), fontWeight: 700 }}>465 − 5 = 460</div>
      </TCard>
      <TCard x={80} y={430} w={860} h={390} a={L(scene, 2, 0)} head="B 445">
        <div style={{ ...so(2, 0.2), color: RD, fontSize: 46 }}>only the −2 in each loop</div>
        <div style={so(2, 0.45)}><Tex tex="10\times(-2)=-20" size={56} /></div>
        <div style={so(2, 0.7)}><Tex tex="465-20=445" size={56} /></div>
      </TCard>
      <TCard x={980} y={430} w={860} h={390} a={L(scene, 3, 0)} head="A 435">
        <div style={{ opacity: sub(3, 0.25) * (1 - ease(f, rule5, 10)) }}><Tex tex="1+2+\cdots+29=435" size={56} /></div>
        <div style={{ position: 'absolute', left: 30, top: 100, opacity: ease(f, rule5 + 6, 12) }}>
          <Tex tex={`x_{n+1}=${col(INK, 'n')}+${col('#c5cad6', '\\dfrac{1}{n-x_n}')}`} size={52} />
          <div style={{ fontSize: 44, marginTop: 8 }}>29 steps: <span style={{ color: BL }}>n = 1 to 29</span></div>
          <div style={{ fontSize: 44, color: RD }}>x₁ and the fractions: skipped</div>
        </div>
      </TCard>
    </>
  );
};

// ============================================================ variant / try2 / variant-sol
const VCard: React.FC<{ live: boolean; scene: Parameters<SceneComponent>[0]['scene'] }> = ({ live, scene }) => {
  const f = useCurrentFrame();
  const m = (i: number, t: number) => (live ? L(scene, i, t) : -99);
  const hl = ease(f, m(0, 0.5), 14);
  const lab = (s: string) => <span style={{ display: 'inline-block', width: 150, fontSize: 40, fontWeight: 800, color: C.muted }}>{s}</span>;
  return (
    <div style={{ position: 'absolute', left: 80, top: 110, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, live ? 4 : -99, 12) }}>
      <div style={{ fontSize: 52, fontWeight: 700, padding: '8px 0' }}>{lab('Start')}<span style={{ background: `rgba(245,159,10,${0.25 * hl})`, borderRadius: 10, padding: '0 10px' }}><Tex tex="x_1=-1" size={60} color={hl > 0.5 ? AM : INK} /></span><span style={{ marginLeft: 20, fontSize: 40, color: AM, opacity: hl }}>new!</span></div>
      <div style={{ fontSize: 52, fontWeight: 700, padding: '8px 0' }}>{lab('Rule')}<Tex tex={RULE} size={60} /><span style={{ marginLeft: 20, fontSize: 40, color: C.muted }}>same</span></div>
      <div style={{ fontSize: 52, fontWeight: 700, padding: '8px 0', opacity: live ? ease(f, L(scene, 1, 0.05), 12) : 1 }}>{lab('Find')}<Tex tex="x_1+x_2+\cdots+x_{19}=\;?" size={60} /></div>
    </div>
  );
};

export const Variant: SceneComponent = ({ scene }) => <VCard live scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard live={false} scene={scene} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const loopOut = 1 - ease(f, L(scene, 1, 0), 12);
  const arrows = [L(scene, 0, 0.62), L(scene, 0, 0.74), L(scene, 0, 0.86)];
  const leftover = L(scene, 1, 0.55);
  return (
    <>
      <X x={110} y={130} tex={`${col(AM, '\\mathrm{gap}_1')}=-1-1=-2`} size={62} a={L(scene, 0, 0.05)} b={L(scene, 1, 0)} />
      <W x={110} y={280} a={L(scene, 0, 0.82)} b={L(scene, 1, 0)} size={60} weight={800}>terms: −1, 1½, 4, 2</W>
      <W x={110} y={410} a={L(scene, 0, 0.82)} b={L(scene, 1, 0)} size={42} color={C.muted}>gap + position: −2 + 1, −½ + 2, 1 + 3, −2 + 4</W>
      <Loop cx={1450} cy={470} r={230} nodeR={80} size={54} vals={['1', '-2', '\\text{−½}']} a={L(scene, 0, 0.3)} arrows={arrows} lit={[1, 2, 0]} op={loopOut} />
      {/* 19 dots */}
      {range(18).map((k) => {
        const g = Math.floor(k / 3);
        const j = k % 3;
        const gx = 160 + 330 * (g % 3) + 70 * j;
        const gy = g < 3 ? 250 : 380;
        const p = ease(f, L(scene, 1, 0.05 + 0.04 * g), 10);
        return <div key={k} style={{ position: 'absolute', left: gx - 26, top: gy - 26, width: 52, height: 52, borderRadius: '50%', background: BL, opacity: p, transform: `scale(${0.5 + 0.5 * p})` }} />;
      })}
      {range(6).map((g) => {
        const gx = 160 + 330 * (g % 3) - 40;
        const gy = (g < 3 ? 250 : 380) - 50;
        const p = ease(f, L(scene, 1, 0.1 + 0.04 * g), 10);
        return <div key={`b${g}`} style={{ position: 'absolute', left: gx, top: gy, width: 230, height: 100, borderRadius: 30, border: `5px solid ${AM}`, opacity: p * 0.9 }} />;
      })}
      <div style={{ position: 'absolute', left: 160 - 26, top: 540 - 26, width: 52, height: 52, borderRadius: '50%', background: AM, opacity: ease(f, leftover, 10) }} />
      <X x={240} y={500} tex={col(AM, '-2')} size={64} a={leftover + 4} />
      <X x={110} y={620} tex="19=6\times3+1" size={72} a={L(scene, 1, 0.7)} b={L(scene, 2, 0)} />
      <W x={1150} y={150} a={L(scene, 2, 0.15)} size={60} weight={800} color={AM}>6 × (−1½) = −9</W>
      <X x={1150} y={290} tex={col(AM, '-9-2=-11')} size={60} a={L(scene, 2, 0.6)} />
      <X x={1150} y={430} tex={col(BL, '1+2+\\cdots+19=190')} size={60} a={L(scene, 3, 0.1)} />
      <X x={1150} y={545} tex={col(GR, '190-11=179')} size={68} a={L(scene, 3, 0.45)} />
      <Answer x={1700} y={760} value="179" start={L(scene, 3, 0.9)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, L(scene, 0, 0.45), 18);
  const step = ease(f, L(scene, 0, 0.7), 16);
  const l1 = L(scene, 1, 0);
  const lit = [step > 0.5 ? 1 : 0];
  const so = L(scene, 2, 0.1);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l1, 10) * 0 }}>
        <W x={960} y={180} a={4} size={110} center>
          term = <span style={{ display: 'inline-block', color: BL, transform: `translateY(${-70 * lift}px)`, opacity: 1 - 0.55 * lift }}>position</span> + <span style={{ color: AM }}>gap</span>
        </W>
      </div>
      <Loop cx={1180} cy={560} r={150} nodeR={62} size={50} vals={['1', '-2', '\\text{−½}']} a={L(scene, 0, 0.4)} arrows={[L(scene, 0, 0.45), L(scene, 0, 0.5), L(scene, 0, 0.55)]} lit={lit.length ? [step > 0.5 ? 1 : 0] : []} />
      <PillW x={190} y={600} a={l1} color={BL} size={54}>add the positions</PillW>
      <PillW x={190} y={700} a={l1 + 12} color={AM} size={54}>add the gaps</PillW>
      <W x={1540} y={560} a={l1 + 30} size={54} color={RD} style={{ border: `5px dashed ${RD}`, borderRadius: 999, padding: '4px 28px' }}>leftovers?</W>
      <SignOffBridge start={so} />
    </>
  );
};

import { SignOff } from '../../lib/Brand';
const SignOffBridge: React.FC<{ start: number }> = ({ start }) => <SignOff start={start} text="Keep exploring!" />;
void [Answer, Svg, Sfx, VI, Tex];
