import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, Chime, Eq, GRN, PINK, Say, TICK, VIO, cl, pulse, tA1, tAn, tD, tN, tS } from './parts';
import { BASE, Brace, F, Fence, MOVE_PINK, NEUTRAL, NthCard, PALE_PINK, PillTag, RectGlow, SLATE, Stair, SumCard, T, VBrace, mixc, type PostSpec } from './stair';

const B = BASE;

// ------------------------------------------------------------------ Figure T1 (1..5)
export const HS1 = [1, 2, 3, 4, 5];
const U1 = 80;
export const colX1 = (k: number) => 340 + U1 * k;
/** Copy transform: rotate 180° about its own centre, then slide so its top-left corner reaches (300, 290). */
export const copyTf1 = (rot: number, slide: number) => `translate(${-700 * slide} ${-80 * slide}) rotate(${180 * rot} 1200 ${B - 200})`;

export const Soft: React.FC<{ at: number }> = ({ at: t }) => (
  <Sequence from={t} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={0.35} />
  </Sequence>
);

const copyStyle = (moving: number) => ({ fill: mixc(PALE_PINK, MOVE_PINK, moving), stroke: PINK, sw: 2 });

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = at(scene, 0, 0.8);
  const pq = pop(f, flip);
  const sw = ease(f, flip, 8);
  const gauss = ease(f, at(scene, 1, 0.3), 10);
  const copyO = ease(f, at(scene, 1, 0.78), 14);
  return (
    <>
      <Chime at={at(scene, 0, 0.97)} />
      <Stage>
        <Stair x0={300} bw={U1} bh={U1} hs={HS1} />
        <g opacity={copyO}>
          <Stair x0={1000} bw={U1} bh={U1} hs={HS1} fill={PALE_PINK} stroke={PINK} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 250, top: 190, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', fontSize: 96 }}>
        <Tex tex="1 + 2 + 3 + \cdots + 100 =" size={96} />
        <span style={{ position: 'relative', display: 'inline-block', width: 280, height: 120, marginLeft: 22 }}>
          <span style={{ position: 'absolute', left: 0, top: 0, fontSize: 96, fontWeight: 900, color: C.ink, opacity: 1 - sw }}>?</span>
          <span style={{ position: 'absolute', left: 0, top: 0, fontSize: 96, fontWeight: 900, color: PINK, opacity: sw, transform: `scale(${pq})`, transformOrigin: '0 50%' }}>5050</span>
        </span>
      </div>
      <div style={{ position: 'absolute', left: 725, top: 470, background: C.card, borderRadius: 28, padding: '10px 34px', fontSize: 60, fontWeight: 900, color: C.ink, boxShadow: '0 8px 26px rgba(30,40,80,0.10)', opacity: gauss, transform: `translateY(${(1 - gauss) * 20}px)` }}>Gauss</div>
    </>
  );
};

// =====================================================================================
const FX = [300, 560, 820, 1080];
const VALS = ['7', '11', '15', '19'];
const PLACES = ['1st', '2nd', '3rd', '4th'];
export const fencePosts = (t0: number[], extra: Partial<PostSpec>[] = []): PostSpec[] =>
  FX.map((x, i) => ({ x, val: VALS[i], place: PLACES[i], t: t0[i], placeT: t0[i] + 6, ...extra[i] }));

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tp = [0.28, 0.5, 0.7, 0.9].map((t) => at(scene, 0, t));
  const ta = [0.38, 0.6, 0.8].map((t) => at(scene, 0, t));
  const first = F(f, at(scene, 3, 0.3));
  const pulseD = pulse(f, at(scene, 3, 0.55), at(scene, 3, 0.8));
  const countN = [0.25, 0.5, 0.75].map((t) => F(f, at(scene, 4, t), 8));
  const rail = F(f, at(scene, 5, 0.1), 30);
  const small = F(f, at(scene, 6, 0.0), 24);
  const sc = 1 - 0.4 * small;
  const tf = `translate(960 ${560 - 230 * small}) scale(${sc}) translate(-960 -560)`;
  const out4 = F(f, at(scene, 5, 0.05), 8);
  const outAll = F(f, at(scene, 6, 0.0), 10);
  return (
    <>
      <Stage>
        <Fence
          tf={tf}
          posts={fencePosts(tp, [{ valColor: first > 0.5 ? BLU : C.ink, hl: first }, {}, {}, {}])}
          arcs={ta.map((t, i) => ({ i, label: '+4', t, pulse: pulseD }))}
          rail={rail}
        />
        {/* L5: three counting arcs on the long-division row: small violet 1-2-3 */}
        {countN.map((o, i) => (
          <T key={i} x={(FX[i] + FX[i + 1]) / 2} y={470 - 4} text={String(i + 1)} color={VIO} size={52} o={o * (1 - F(f, at(scene, 5, 0.0), 8))} />
        ))}
        {/* L3: first term label */}
        <T x={300} y={745} text="first term" color={BLU} size={40} o={first * (1 - outAll)} />
        {/* L5: posts and gaps */}
        <T x={690} y={680} text="4 posts" color={VIO} size={56} o={F(f, at(scene, 5, 0.45)) * (1 - outAll)} />
        <T x={690} y={745} text="3 gaps" color={AMB} size={56} o={F(f, at(scene, 5, 0.65)) * (1 - outAll)} />
      </Stage>
      <div style={{ opacity: 1 - outAll }}>
        <PillTag x={200} y={120} start={at(scene, 0, 0.1)} color={C.ink} size={72}>Arithmetic sequences</PillTag>
        <PillTag x={1150} y={125} start={at(scene, 1, 0.15)} color={SLATE} size={44}>arithmetic sequence</PillTag>
        <PillTag x={640} y={655} start={at(scene, 2, 0.3)} out={at(scene, 4, 0.0)} color={AMB} size={60}>common difference d = 4</PillTag>
        <Eq x={200} y={640} start={at(scene, 3, 0.3)} out={at(scene, 5, 0.0)} tex={`${tA1('a_1 = 7')}`} size={64} />
        <Eq x={640} y={655} start={at(scene, 4, 0.86)} out={at(scene, 5, 0.0)} tex={`${tA1('7')} + ${tN('3')} \\times ${tD('4')} = 19`} size={72} />
      </div>
      <NthCard x={360} y={640} t0={at(scene, 6, 0.1)} dt={12} />
    </>
  );
};

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const t1 = at(scene, 1, 0.81);
  return (
    <>
      <Stage>
        <Fence tf={`translate(520 250) scale(0.5) translate(-960 -560)`} posts={fencePosts([0, 0, 0, 0], [{ valColor: BLU }, {}, {}, { valColor: GRN }])} arcs={[0, 1, 2].map((i) => ({ i, label: '+4', t: 0 }))} lineX0={200} lineX1={1720} />
      </Stage>
      <SumCard x={960} y={150} size={84} t0={at(scene, 0, 0.35)} dt={12} labels={at(scene, 0, 0.8)} />
      <Eq x={960} y={420} start={t1} tex={`${tA1('7')} + 11 + 15 + ${tAn('19')} = ${tS('52')}`} size={64} />
      <Eq x={960} y={520} start={at(scene, 2, 0.39)} tex={`${tA1('7')} + ${tAn('19')} = 26`} size={64} />
      <Eq x={960} y={620} start={at(scene, 2, 0.64)} tex={`${tN('4')} \\times 26 = 104`} size={64} />
      <Eq x={960} y={720} start={at(scene, 2, 0.89)} tex={`104 \\div 2 = ${tS('52')} \\ \\checkmark`} size={64} />
    </>
  );
};

// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tb = at(scene, 0, 0.3);
  const cum = [0, 1, 3, 6, 10];
  const appear = (k: number, j: number) => tb + (cum[k] + j) * 4;
  const colDone = (k: number) => F(f, tb + (cum[k] + k) * 4 + 4, 8);
  const tCopy = at(scene, 1, 0.02);
  const tRot = at(scene, 1, 0.3);
  const rot = F(f, tRot, 35);
  const tSl = at(scene, 2, 0.1);
  const sl = F(f, tSl, 40);
  const moving = Math.max(rot * (1 - rot) * 4, sl * (1 - sl) * 4);
  const glow = F(f, tSl + 40, 10);
  const lab = [0.1, 0.3, 0.48, 0.62, 0.72].map((t) => F(f, at(scene, 3, t), 8));
  const split = [['1', '5'], ['2', '4'], ['3', '3'], ['4', '2'], ['5', '1']];
  const labOut = 1 - F(f, at(scene, 4, 0.0), 8);
  const copyO = F(f, tCopy, 10) * (1 - 0.7 * F(f, at(scene, 4, 0.6), 14));
  const braceO = F(f, at(scene, 4, 0.0));
  return (
    <>
      <Soft at={tSl + 42} />
      <Stage>
        <Stair x0={300} bw={U1} bh={U1} hs={HS1} appear={appear} />
        <g opacity={copyO}>
          <Stair x0={1000} bw={U1} bh={U1} hs={HS1} tf={copyTf1(rot, sl)} style={() => copyStyle(moving)} />
        </g>
        <RectGlow x={300} y={B - 6 * U1} w={400} h={6 * U1} o={glow} />
        {HS1.map((h, k) => (
          <T key={k} x={colX1(k)} y={B + 46} text={String(h)} color={k === 0 ? BLU : k === 4 ? GRN : C.ink} size={48} o={colDone(k) * (1 - lab[k])} />
        ))}
        {/* L3: one big label at a time above the rectangle, the column highlighted, the 6 under it */}
        {split.map(([a, b], k) => {
          const next = k < 4 ? lab[k + 1] : 0;
          const o = lab[k] * (1 - next) * labOut;
          return (
            <g key={k}>
              <rect x={300 + U1 * k + 4} y={B - 6 * U1 + 4} width={U1 - 8} height={6 * U1 - 8} rx={8} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="14 9" opacity={o} />
              <text x={500} y={B - 6 * U1 - 38} textAnchor="middle" dominantBaseline="central" fontWeight={900} fontSize={64} opacity={o} fontFamily="inherit">
                <tspan fill={k === 0 ? BLU : C.ink}>{a}</tspan>
                <tspan fill={C.ink}> + </tspan>
                <tspan fill={k === 0 ? GRN : C.ink}>{b}</tspan>
                <tspan fill={C.ink}> = 6</tspan>
              </text>
              <T x={colX1(k)} y={B + 46} text="6" size={56} o={lab[k]} />
            </g>
          );
        })}
        {/* L4: braces */}
        <Brace x0={300} x1={700} y={B - 6 * U1 - 14} dir={-1} color={VIO} o={braceO} />
        <T x={500} y={B - 6 * U1 - 66} text="5 columns" color={VIO} size={52} o={braceO} />
        <VBrace y0={B - 6 * U1} y1={B} x={722} dir={1} color={VIO} o={F(f, at(scene, 4, 0.1))} />
        <T x={810} y={B - 3 * U1} text="6" color={VIO} size={64} o={F(f, at(scene, 4, 0.1))} />
      </Stage>
      <Eq x={1000} y={170} start={at(scene, 0, 0.65)} tex="1 + 2 + 3 + 4 + 5" size={64} out={at(scene, 4, 0.8)} />
      <Eq x={1000} y={170} start={at(scene, 4, 0.8)} tex={`1 + 2 + 3 + 4 + 5 = ${tS('15')}\\ \\checkmark`} size={64} />
      <PillTag x={1000} y={300} start={at(scene, 3, 0.72)} out={at(scene, 4, 0.0)} color={SLATE} size={48}>first + last</PillTag>
      <Eq x={1000} y={330} start={at(scene, 4, 0.22)} tex={`${tN('5')} \\times 6 = 30`} size={72} />
      <Say x={1480} y={350} start={at(scene, 4, 0.3)} w={300} size={44} color={C.muted}>blocks</Say>
      <Eq x={1000} y={460} start={at(scene, 4, 0.84)} tex={`30 \\div 2 = ${tS('15')}`} size={72} />
    </>
  );
};

// =====================================================================================
export const HS2 = [2, 5, 8, 11];
const U2W = 100;
const U2H = 40;
const colX2 = (k: number) => 350 + U2W * k;
const copyTf2 = (rot: number, slide: number) => `translate(${-700 * slide} ${-80 * slide}) rotate(${180 * rot} 1200 ${B - 220})`;

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tb = at(scene, 0, 0.12);
  const cum = [0, 2, 7, 15];
  const appear = (k: number, j: number) => tb + (cum[k] + j) * 2;
  const tCopy = at(scene, 1, 0.02);
  const rot = F(f, at(scene, 1, 0.12), 25);
  const sl = F(f, at(scene, 1, 0.3), 30);
  const moving = Math.max(rot * (1 - rot) * 4, sl * (1 - sl) * 4);
  const glow = F(f, at(scene, 1, 0.3) + 30, 10);
  // L2: highlight frame col 0 -> 1 -> 2
  const h1 = F(f, at(scene, 2, 0.05), 14);
  const h2 = F(f, at(scene, 2, 0.55), 14);
  const hx = 300 + U2W * (h1 + h2 - 0);
  const flashA = pulse(f, at(scene, 2, 0.12), at(scene, 2, 0.4));
  const flashB = pulse(f, at(scene, 2, 0.62), at(scene, 2, 0.9));
  const inL2 = F(f, at(scene, 2, 0.0), 8) * (1 - F(f, at(scene, 3, 0.0), 8));
  const L2o = (k: number) => (k === 1 ? flashA : k === 2 ? flashB : 0);
  const style = (k: number, j: number) => {
    if (k >= 1 && j >= HS2[k] - 3) {
      const p = L2o(k);
      if (p > 0.01) return { fill: mixc(NEUTRAL, '#f59f0a', 0.55 * p), stroke: AMB, sw: 3 };
    }
    return undefined;
  };
  const ghosts = [1, 2].map((k) => {
    const o = k === 1 ? ease(f, at(scene, 2, 0.12), 8) : ease(f, at(scene, 2, 0.62), 8);
    return o * inL2;
  });
  const sums = [0, 1, 2, 3].map((k) => F(f, at(scene, 3, 0.1 + 0.15 * k), 8));
  const stepO = F(f, at(scene, 0, 0.5));
  return (
    <>
      <Soft at={at(scene, 1, 0.3) + 32} />
      <Stage>
        <Stair x0={300} bw={U2W} bh={U2H} hs={HS2} appear={appear} style={style} step={3} stepO={stepO} />
        <g opacity={F(f, tCopy, 10)}>
          <Stair x0={1000} bw={U2W} bh={U2H} hs={HS2} tf={copyTf2(rot, sl)} style={() => copyStyle(moving)} />
        </g>
        <RectGlow x={300} y={B - 13 * U2H} w={400} h={13 * U2H} o={glow} />
        {HS2.map((h, k) => (
          <T key={k} x={colX2(k)} y={B + 46} text={String(h)} color={k === 0 ? BLU : k === 3 ? GRN : C.ink} size={48} o={F(f, tb + cum[k] * 2 + 4, 8) * (1 - sums[k])} />
        ))}
        {/* +3 hops between the column tops */}
        {[0, 1, 2].map((k) => (
          <ArcHop key={k} k={k} t={at(scene, 0, 0.45 + 0.17 * k)} out={F(f, at(scene, 1, 0.12), 8)} />
        ))}
        {/* L2 highlight frame */}
        <rect x={hx} y={B - 13 * U2H - 6} width={U2W} height={13 * U2H + 12} rx={6} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 8" opacity={F(f, at(scene, 1, 0.8), 8) * (1 - F(f, at(scene, 3, 0.0), 8))} />
        {[1, 2].map((k, i) => (
          <rect key={k} x={300 + U2W * k + 3} y={B - HS2[k] * U2H + 3} width={U2W - 6} height={3 * U2H - 6} fill="none" stroke="#94a3b8" strokeWidth={5} strokeDasharray="10 7" opacity={ghosts[i]} />
        ))}
        {/* L3: 13 over every column */}
        {[0, 1, 2, 3].map((k) => (
          <T key={k} x={colX2(k)} y={B - 13 * U2H - 40} text="13" size={56} color={C.ink} o={sums[k]} />
        ))}
        {HS2.map((_, k) => <T key={k} x={colX2(k)} y={B + 46} text="6" size={0.1} o={0} />)}
      </Stage>
      <Eq x={780} y={200} start={at(scene, 1, 0.77)} tex={`${tA1('2')} + ${tAn('11')} = 13`} size={64} />
      <PillTag x={780} y={340} start={at(scene, 2, 0.1)} out={at(scene, 3, 0.0)} color={AMB} size={48}>bottom +3</PillTag>
      <PillTag x={780} y={420} start={at(scene, 2, 0.14)} out={at(scene, 3, 0.0)} color="#94a3b8" size={48}>top −3</PillTag>
      <PillTag x={780} y={340} start={at(scene, 3, 0.7)} out={at(scene, 4, 0.0)} color={SLATE} size={48}>first + last</PillTag>
      <Eq x={780} y={300} start={at(scene, 4, 0.5)} tex={`${tN('4')} \\times 13 = 52`} size={72} />
      <Eq x={780} y={400} start={at(scene, 4, 0.88)} tex={`52 \\div 2 = ${tS('26')}`} size={72} />
      <SumCard x={780} y={520} size={72} t0={at(scene, 4, 0.96)} dt={0} glow={pulse(f, at(scene, 4, 0.97), at(scene, 4, 1.0) + 25)} />
      <Eq x={780} y={745} start={at(scene, 4, 0.97)} tex={`${tN('n = 4')},\\ ${tA1('a_1 = 2')},\\ ${tAn('a_n = 11')}`} size={56} />
    </>
  );
};

const ArcHop: React.FC<{ k: number; t: number; out: number }> = ({ k, t, out }) => {
  const f = useCurrentFrame();
  const x0 = colX2(k);
  const x1 = colX2(k + 1);
  const y0 = B - HS2[k] * U2H;
  const y1 = B - HS2[k + 1] * U2H;
  const d = ease(f, t, 14);
  if (d <= 0 || out >= 1) return null;
  const ex = x1 - 14;
  const ey = y1 - 28;
  const cx = x0 + 6;
  const cy = ey - 40;
  return (
    <g opacity={1 - out}>
      <path d={`M ${x0 + 14} ${y0 - 26} Q ${cx} ${cy} ${ex} ${ey}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
      <T x={x0 - 34} y={(y0 + y1) / 2 - 40} text="+3" color={AMB} size={46} o={Math.min(1, d * 2)} />
    </g>
  );
};

// =====================================================================================
const CX = (i: number) => 640 + 160 * i;
const TOP = ['1', '2', '3', '⋯', '99', '100'];
const BOT = ['100', '99', '98', '⋯', '2', '1'];

export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = (i: number) => F(f, at(scene, 0, 0.1 + 0.07 * i), 8);
  const r2 = (i: number) => F(f, at(scene, 0, 0.55 + 0.07 * (5 - i)), 8);
  const bar = [0.1, 0.32, 0.5, 0.6, 0.7, 0.82].map((t) => F(f, at(scene, 1, t), 8));
  const gaussOut = F(f, at(scene, 4, 0.62), 10);
  const flip = at(scene, 3, 0.7);
  const rowY1 = 280;
  const rowY2 = 390;
  const barY = 505;
  const colr = (i: number, top: boolean) => (i === 0 ? (top ? BLU : GRN) : i === 5 ? (top ? GRN : BLU) : C.ink);
  return (
    <>
      <Chime at={at(scene, 3, 0.97)} />
      <Confetti x={1450} y={700} start={flip + 4} seed={11} />
      <div style={{ opacity: 1 - gaussOut }}>
        <Stage>
          <rect x={330} y={rowY2 - 52} width={1250} height={104} rx={26} fill="rgba(224,69,139,0.07)" stroke={PINK} strokeWidth={4} opacity={r2(5)} />
          <T x={470} y={rowY1} text="S =" color={PINK} size={64} o={r1(0)} />
          <T x={470} y={rowY2} text="S =" color={PINK} size={64} o={r2(5)} />
          {TOP.map((t, i) => (
            <g key={i}>
              <T x={CX(i)} y={rowY1} text={t} color={colr(i, true)} size={64} o={r1(i)} />
              {i < 5 && <T x={CX(i) + 80} y={rowY1} text="+" size={56} color={C.muted} o={r1(i + 1)} />}
              <T x={CX(i)} y={rowY2} text={BOT[i]} color={colr(i, false)} size={64} o={r2(i)} />
              {i < 5 && <T x={CX(i) + 80} y={rowY2} text="+" size={56} color={C.muted} o={r2(i)} />}
              {i !== 3 ? <T x={CX(i)} y={barY} text="101" size={60} color={C.ink} o={bar[i]} /> : <T x={CX(i)} y={barY} text="⋯" size={60} color={C.muted} o={bar[i]} />}
              {i !== 3 && <line x1={CX(i) - 48} x2={CX(i) + 48} y1={barY - 40} y2={barY - 40} stroke={C.ink} strokeWidth={4} opacity={bar[i]} />}
            </g>
          ))}
          <Brace x0={CX(0) - 60} x1={CX(5) + 70} y={barY + 38} dir={1} color={VIO} o={F(f, at(scene, 2, 0.1))} />
          <T x={(CX(0) + CX(5)) / 2 + 5} y={barY + 100} text="100 columns" color={VIO} size={56} o={F(f, at(scene, 2, 0.12))} />
        </Stage>
        <Eq x={520} y={620} start={at(scene, 2, 0.4)} tex={`2${tS()} = ${tN('100')} \\times 101 = 10100`} size={72} />
        <Eq x={520} y={720} start={at(scene, 3, 0.47)} tex={`${tS()} = 10100 \\div 2 = ${tS('5050')}`} size={72} />
      </div>
      <div style={{ opacity: gaussOut }}>
        <Eq x={330} y={190} start={at(scene, 4, 0.69)} tex={`1 + 2 + \\cdots + ${tN('n')} = \\dfrac{${tN('n')}\\,(${tN('n')} + 1)}{2}`} size={88} />
        <Say x={560} y={380} w={900} start={at(scene, 4, 0.78)} size={50} color={SLATE} weight={900}>{'n + 1  =  '}<span style={{ color: BLU }}>first</span> + <span style={{ color: GRN }}>last</span></Say>
        <TieBack t={at(scene, 4, 0.92)} />
      </div>
    </>
  );
};

const TieBack: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 14);
  return (
    <>
      <Stage>
        <g opacity={o} transform="translate(1250 500) scale(0.5) translate(-300 -290)">
          <Stair x0={300} bw={U1} bh={U1} hs={HS1} />
          <Stair x0={300} bw={U1} bh={U1} hs={HS1} fill={PALE_PINK} stroke={PINK} tf={`translate(0 -80) rotate(180 500 ${B - 200})`} />
          <rect x={300} y={B - 6 * U1} width={400} height={6 * U1} fill="none" stroke={PINK} strokeWidth={8} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 560, top: 560, opacity: o, fontSize: 56, fontWeight: 900, color: C.ink, width: 620, lineHeight: 1.2 }}>Two staircases make one rectangle.</div>
    </>
  );
};
void [cl, VBrace];
