import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, Bars, CChip, Chime, Eq, F, GRN, Mk, PX4, PlaceChart, Rw, Say, SwapRule, Tag, VIO, cue, pulse, tA, tD, tN, tS, win } from './parts';

const fall = (f: number, a: number) => 1 - ease(f, a, 10);

// =====================================================================================
// Intro: the hook
// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc = F(f, 6, 20) * fall(f, at(scene, 1, 0.0));
  const t2 = at(scene, 1, 0.0);
  const slide = ease(f, t2 + 4, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, fontSize: 150, fontWeight: 900, color: BLU }}>
        <span>452</span>
        <span>452</span>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 570, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={`\\div ${tD('13')}\\ ?`} size={110} />
      </div>
      {/* ghost long division: a bracket and scribbled digits, nothing correct */}
      <Stage>
        <g opacity={sc * 0.9} stroke="#b9bfcc" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 640 700 v 130 M 640 700 H 1280" opacity={F(f, 4, 10)} />
          <path d="M 700 730 q 20 -26 40 0 t 40 0 t 40 0" opacity={F(f, 14, 10)} />
          <path d="M 830 730 q 20 -26 40 0 t 40 0" opacity={F(f, 28, 10)} />
          <path d="M 700 790 q 30 -22 60 0 t 60 0 t 60 0 t 60 0" opacity={F(f, 44, 10)} />
          <path d="M 1010 735 l 60 40 M 1070 735 l -60 40" opacity={F(f, 60, 10)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 100, top: 135, opacity: slide, transform: `translateX(${(1 - slide) * -80}px)`, fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap' }}>
        Divisibility by <span style={{ color: VIO }}>3</span>, <span style={{ color: VIO }}>9</span>, <span style={{ color: VIO }}>11</span>
      </div>
      <Tag x={100} y={262} start={t2 + 18} color={VIO} size={44}>
        + a trick for 7, 11, 13
      </Tag>
    </>
  );
};

// =====================================================================================
// Says: the formula card
// =====================================================================================
const LINE1 = `${tN('N')} \\equiv ${tS('\\text{digit sum}')} \\pmod{${tD('9')}}`;
const LINE2 = `${tN('N')} \\equiv ${tS('\\text{alternating sum}')} \\pmod{${tD('11')}}`;

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = fall(f, at(scene, 5, 0.0));
  const t = (i: number, p: string) => cue(scene, i, p);
  const glow = pulse(f, at(scene, 3, 0.0), at(scene, 3, 0.9));
  const SX = 150;
  const strip: [string, string, number][] = [
    ['…', C.muted, t(1, 'eleven uses')],
    ['−', AMB, t(1, 'minus.')],
    ['+', GRN, t(1, 'plus,')],
    ['−', AMB, t(1, 'then minus')],
    ['+', GRN, t(1, 'with plus')],
  ];
  const chip = (cx: number, start: number, node: React.ReactNode) => (
    <CChip cx={cx} cy={620} start={start} bg={C.card} fg={C.ink} size={44} out={at(scene, 5, 0)}>
      {node}
    </CChip>
  );
  const check = <span style={{ color: C.green, marginLeft: 10 }}>✓</span>;
  const p5 = (p: string) => cue(scene, 5, p);
  return (
    <>
      <div style={{ opacity: card }}>
        {/* glow behind both lines */}
        <div style={{ position: 'absolute', left: 110, top: 118, width: 1230, height: 118, borderRadius: 30, background: C.primarySoft, opacity: glow }} />
        <div style={{ position: 'absolute', left: 110, top: 278, width: 1230, height: 118, borderRadius: 30, background: C.primarySoft, opacity: glow }} />
        <Rw x={SX} y={130} size={76} toks={[
          { tex: tN('N'), at: t(0, 'three and nine') },
          { tex: '\\equiv', at: t(0, 'use the') },
          { tex: tS('\\text{digit sum}'), at: t(0, 'digit sum') },
          { tex: `\\pmod{${tD('9')}}`, at: t(0, 'if three') },
        ]} />
        <Tag x={SX + 960} y={150} start={t(0, 'three or nine')} color={VIO} size={40}>
          and mod 3
        </Tag>
        <Rw x={SX} y={290} size={76} toks={[
          { tex: tN('N'), at: t(1, 'eleven uses') },
          { tex: '\\equiv', at: t(1, 'uses the') },
          { tex: tS('\\text{alternating sum}'), at: t(1, 'alternating') },
          { tex: `\\pmod{${tD('11')}}`, at: t(1, 'start at') },
        ]} />
        {/* sign strip */}
        {strip.map(([g, col, s], i) => {
          const o = ease(f, s, 8);
          return (
            <div key={i} style={{ position: 'absolute', left: SX + 20 + i * 100, top: 412, width: 80, textAlign: 'center', fontSize: 84, fontWeight: 900, color: col, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
              {g}
            </div>
          );
        })}
        <Say x={SX + 20 + 4 * 100 - 110} y={510} w={300} align="left" size={42} color={GRN} start={t(1, 'start at')}>
          ↑ start here
        </Say>
        {chip(480, t(2, 'if eleven'), <Tex tex={`${tD('11')} \\mid ${tS('\\text{sum}')} \\Rightarrow ${tD('11')} \\mid ${tN('N')}`} size={46} />)}
        {chip(960, t(2, 'zero counts'), <>0{check}</>)}
        {chip(1170, t(2, 'minus eleven'), <>−11{check}</>)}
        <Tag x={1550} y={165} start={t(3, 'same remainder')} color={GRN} size={38}>
          same remainder
        </Tag>
        <svg width={120} height={260} style={{ position: 'absolute', left: 1420, top: 150, opacity: F(f, t(3, 'same remainder'), 10) }}>
          <path d="M 10 10 q 70 0 70 50 v 40 q 0 20 30 20 q -30 0 -30 20 v 40 q 0 50 -70 50" fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Tag x={1500} y={330} start={t(4, 'if the alternating')} color={AMB} size={38}>
          negative? add 11s
        </Tag>
        <Tag x={SX} y={740} start={t(3, 'even better')} color={BLU} size={40}>
          whole numbers · any number of digits
        </Tag>
      </div>
      {/* L5: the check card */}
      <div style={{ opacity: ease(f, at(scene, 5, 0.0) + 6, 10) }}>
        <div style={{ position: 'absolute', left: 150, top: 250, fontSize: 150, fontWeight: 900, color: BLU, opacity: ease(f, p5('check'), 10), display: 'flex' }}>
          <span>8</span>
          <span style={{ borderBottom: f >= cue(scene, 5, 'one minus nine') ? `10px solid ${AMB}` : '10px solid transparent' }}>9</span>
          <span>1</span>
        </div>
        <Rw x={700} y={170} size={64} toks={[
          { tex: '8 + 9 + 1 =', at: p5('its digit') },
          { tex: tS('18'), at: p5('eighteen') },
        ]} />
        <CChip cx={1480} cy={205} start={p5('divides it')} size={52}>
          9 <span style={{ marginLeft: 6 }}>✓</span>
        </CChip>
        <Rw x={700} y={350} size={64} toks={[
          { tex: '1', at: p5('one minus nine') },
          { tex: '-', at: p5('one minus nine') + 4 },
          { tex: '9', at: p5('nine plus eight') - 6, ul: AMB },
          { tex: '+', at: p5('plus eight') - 4 },
          { tex: '8 =', at: p5('plus eight') },
          { tex: tS('0'), at: p5('is zero') },
        ]} />
        <CChip cx={1480} cy={385} start={p5('does too')} size={52}>
          11 <span style={{ marginLeft: 6 }}>✓</span>
        </CChip>
      </div>
    </>
  );
};

// =====================================================================================
// Proof 1: mod 9
// =====================================================================================
/** Row 4738 = 4*1000 + ... where each place value crossfades to a green 1. */
const SwapRow: React.FC<{ x: number; y: number; start: number; swaps: number[]; size?: number }> = ({ x, y, start, swaps, size = 52 }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start);
  const sw = (a: string, k: number) => {
    const p = ease(f, swaps[k], 10);
    const w0 = a.length * 0.5 * size;
    return (
      <span style={{ position: 'relative', display: 'inline-block', width: w0 + (0.5 * size - w0) * p, height: size * 1.1 }}>
        <span style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - p, whiteSpace: 'nowrap' }}>
          <Tex tex={a} size={size} />
        </span>
        <span style={{ position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'center', opacity: p }}>
          <Tex tex={tS('1')} size={size} />
        </span>
      </span>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', ...fu }}>
      <Tex tex={tN('4738')} size={size} />
      <span style={{ position: 'relative', display: 'inline-block', width: size * 0.9, height: size * 1.1 }}>
        <span style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, swaps[0], 10) }}><Tex tex="=" size={size} /></span>
        <span style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, swaps[0], 10) }}><Tex tex={tS('\\equiv')} size={size} /></span>
      </span>
      <Tex tex="4 \cdot" size={size} />
      {sw('1000', 0)}
      <Tex tex="+ 7 \cdot" size={size} />
      {sw('100', 1)}
      <Tex tex="+ 3 \cdot" size={size} />
      {sw('10', 2)}
      <Tex tex="+ 8" size={size} />
    </div>
  );
};

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const o1 = at(scene, 2, 0.0);
  const o2 = at(scene, 3, 0.0);
  const swaps = [t(4, 'counts as itself'), t(4, 'counts as itself') + 16, t(4, 'counts as itself') + 32];
  const chipAt = [t(3, 'each power'), t(3, 'ten times'), t(3, 'swap that'), t(3, 'stays one')];
  const dA = [t(4, 'four thousand'), t(4, 'seven hundred'), t(4, 'thirty'), t(4, 'eight,')];
  const green1 = (cx: number, s: number) => (
    <CChip cx={cx} cy={545} start={s} bg={GRN} size={48} w={130}>
      ≡ 1
    </CChip>
  );
  return (
    <>
      <SwapRule start={t(1, 'and inside')} />
      <Eq y={230} start={t(0, 'congruent mod')} out={o1} tex={`a \\equiv b \\pmod{${tD('9')}}`} size={60} />
      <Say x={1000} y={320} start={t(0, 'same remainder')} out={o1} color={GRN} size={48}>
        same remainder ÷ 9
      </Say>
      {/* L2: Figure B */}
      <Bars kind="nine" start={at(scene, 2, 0.0)} out={o2} />
      <Eq y={230} start={t(2, 'congruent to one,')} out={o2} tex={`10 \\equiv 1 \\pmod{${tD('9')}}`} size={60} />
      <Rw y={340} size={56} out={o2} toks={[
        { tex: '100 = 99 + 1', at: t(2, 'one hundred') },
        { tex: `\\equiv ${tS('1')}`, at: t(2, 'one too') },
      ]} />
      {/* L3: the place chart, empty, with ≡ 1 chips */}
      <PlaceChart cellAt={o2} labAt={o2} />
      {[3, 2, 1, 0].map((i, k) => green1(PX4[i], chipAt[k]))}
      <Rw y={230} size={52} toks={[
        { tex: '1000 = 10 \\times 100', at: chipAt[2] },
        { tex: `\\equiv ${tS('1')} \\times ${tS('1')} = ${tS('1')}`, at: chipAt[3] + 6 },
      ]} out={at(scene, 4, 0.0)} />
      {/* L4: digits drop in, expansion, swap, sum */}
      <PlaceChart digits={['4', '7', '3', '8']} dAt={dA} noCells />
      <SwapRow x={1000} y={230} start={t(4, 'every digit')} swaps={swaps} />
      <Rw y={340} size={52} toks={[
        { tex: `\\equiv 4 + 7 + 3 + 8`, at: t(4, 'four plus seven') },
        { tex: `= ${tS('22')}`, at: t(4, 'twenty-two') },
      ]} />
      {/* L5 */}
      <Rw y={470} size={52} toks={[
        { tex: '22 = 2 \\times 9 +', at: t(5, 'twenty-two leaves') },
        { tex: tS('4'), at: t(5, 'leaves four') + 8 },
      ]} />
      <Rw y={580} size={52} toks={[
        { tex: `${tN('4738')} \\equiv ${tS('4')} \\pmod{${tD('9')}}`, at: t(5, 'so the number') },
      ]} />
      <Tag x={1520} y={585} start={t(5, 'same proof')} color={VIO} size={40}>
        and mod 3
      </Tag>
      <Rw y={700} size={52} toks={[{ tex: `10 = 3 \\times 3 + 1`, at: t(5, 'ten is three') }]} />
    </>
  );
};

// =====================================================================================
// Proof 2: mod 11
// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const o2 = at(scene, 1, 0.0);
  const tg = (i: number, s: number, plus: boolean) => (
    <CChip cx={PX4[i]} cy={545} start={s} bg={plus ? GRN : AMB} size={48} w={130} flip>
      {plus ? '+1' : '−1'}
    </CChip>
  );
  const dsA = at(scene, 1, 0.0);
  return (
    <>
      <SwapRule start={0} />
      <Bars kind="eleven" start={at(scene, 0, 0.05)} out={o2} pulseAt={[at(scene, 0, 0.45), at(scene, 0, 0.8)]} />
      <Eq y={230} start={t(0, 'ten is congruent')} tex={`10 \\equiv -1 \\pmod{${tD('11')}}`} size={60} />
      <Rw y={340} size={52} toks={[
        { tex: '100 = 99 + 1', at: t(1, 'one hundred') },
        { tex: `\\equiv ${tS('+1')}`, at: t(1, "so it's plus one") },
      ]} />
      <Rw y={440} size={48} toks={[
        { tex: '1000 = 10 \\times 100', at: t(1, 'one thousand') },
        { tex: `\\equiv ${tA('-1')} \\times ${tS('1')} = ${tA('-1')}`, at: t(1, 'minus one again') },
      ]} />
      <PlaceChart digits={['4', '7', '3', '8']} dAt={[dsA, dsA, dsA, dsA]} cellAt={dsA} labAt={dsA} ul={[t(2, 'minus four'), undefined, t(2, 'minus three'), undefined]} />
      {tg(3, dsA + 6, true)}
      {tg(2, t(1, 'ten ') > 0 ? dsA + 14 : 0, false)}
      {tg(1, t(1, "so it's plus one"), true)}
      {tg(0, t(1, 'minus one again'), false)}
      <Rw y={560} size={52} toks={[
        { tex: `${tN('4738')} \\equiv`, at: t(2, 'acts like') },
        { tex: tS('8'), at: t(2, 'eight,') },
        { tex: '-', at: t(2, 'minus three') },
        { tex: '3', at: t(2, 'minus three') + 6, ul: AMB },
        { tex: '+', at: t(2, 'plus seven') },
        { tex: '7', at: t(2, 'plus seven') + 4 },
        { tex: '-', at: t(2, 'minus four') },
        { tex: '4', at: t(2, 'minus four') + 6, ul: AMB },
        { tex: `= ${tS('8')}`, at: t(3, 'that') },
      ]} />
      <Rw y={670} size={52} toks={[
        { tex: `${tN('4738')} = ${tD('11')} \\times 430 + ${tS('8')}`, at: t(3, 'and four thousand') },
      ]} />
      <Mk x={1600} y={680} ok start={t(3, 'plus eight')} />
    </>
  );
};

// =====================================================================================
// Proof 3: 1001
// =====================================================================================
const CARD_L = 330;
const CARD_R = 660;
const CARD_Y = 400;
const Card: React.FC<{ cx: number; text?: string; color: string; o?: number; tint?: string; dots?: boolean }> = ({ cx, text, color, o = 1, tint = C.card, dots }) => (
  <g opacity={o}>
    <rect x={cx - 150} y={CARD_Y - 95} width={300} height={190} rx={26} fill={tint} stroke={color} strokeWidth={6} />
    {text && (
      <text x={cx} y={CARD_Y + 42} fontSize={120} fontWeight={900} fill={color} textAnchor="middle">
        {text}
      </text>
    )}
    {dots && [-70, 0, 70].map((d) => <circle key={d} cx={cx + d} cy={CARD_Y} r={14} fill={color} opacity={0.55} />)}
  </g>
);

export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const o4 = at(scene, 3, 0.0);
  const o5 = at(scene, 4, 0.0);
  const o6 = at(scene, 5, 0.0);
  const o7 = at(scene, 6, 0.0);
  const gap = F(f, t(1, 'is four hundred fifty-two thousand') + 20, 18);
  const lShift = -22 * gap;
  const rShift = 22 * gap;
  const L123 = fall(f, o4);
  const hit = t(2, 'thirteen divides');
  const pp = pop(f, hit);
  const treeO = L123;
  const chipC = [1210, 1400, 1590];
  const rowsOut = o4;
  const gridOut = 1 - ease(f, o7, 10);
  void o6;
  return (
    <>
      <SwapRule start={0} out={o7} />
      {/* L1: factor tree */}
      <Rw y={200} size={56} out={rowsOut} toks={[{ tex: `${tD('7')} \\times ${tD('11')} = 77`, at: t(0, 'seven times') }]} />
      <Rw y={290} size={56} out={rowsOut} toks={[
        { tex: '77 \\times', at: t(0, 'and seventy-seven') },
        { tex: tD('13'), at: t(0, 'times thirteen') + 6 },
        { tex: `= ${tD('1001')}`, at: t(0, 'one thousand one') },
      ]} />
      <div style={{ opacity: treeO }}>
        <Stage>
          {[0, 1, 2].map((k) => (
            <line key={k} x1={1400} y1={372} x2={chipC[k]} y2={420} stroke={VIO} strokeWidth={5} opacity={F(f, t(0, 'one thousand one') + 6 + k * 6, 8)} />
          ))}
        </Stage>
        {['7', '11', '13'].map((v, k) => (
          <CChip key={v} cx={chipC[k]} cy={448} start={t(0, 'one thousand one') + 8 + k * 6} size={48} w={90}>
            {v}
            {k < 2 && <span style={{ marginLeft: 6, opacity: ease(f, k === 0 ? t(2, 'seven and') : t(2, 'eleven too'), 8) }}>✓</span>}
            {k === 2 && <span style={{ marginLeft: 6, opacity: ease(f, hit + 6, 8) }}>✓</span>}
          </CChip>
        ))}
      </div>
      {/* L2-L3: Figure H again */}
      <Stage>
        <Card cx={CARD_L + lShift} text="452" color={BLU} o={F(f, at(scene, 1, 0.0), 12) * L123} />
        <Card cx={CARD_R + rShift} text="452" color={BLU} o={F(f, at(scene, 1, 0.0), 12) * L123} />
      </Stage>
      <div style={{ position: 'absolute', left: CARD_L - 150, width: 480 + 2 * 150 - 160 + 0, top: 560, display: 'none' }} />
      <div style={{ position: 'absolute', left: 0, width: 1000, top: 560, display: 'flex', justifyContent: 'center', opacity: L123 * ease(f, at(scene, 1, 0.1), 10) }}>
        {f < hit ? <Tex tex={`\\div ${tD('13')}\\ ?`} size={110} /> : (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20, transform: `scale(${0.8 + 0.2 * pp})` }}>
            <Tex tex={`\\div ${tD('13')}`} size={110} />
            <svg width={110} height={110} viewBox="0 0 54 54">
              <circle cx={27} cy={27} r={27} fill={C.green} />
              <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
      </div>
      <Chime at={hit + 12} />
      <Confetti x={640} y={420} start={hit + 4} seed={3} />
      <Rw y={530} size={52} out={rowsOut} toks={[
        { tex: `${tN('452452')} = 452 \\times 1000 + 452`, at: t(1, 'plus') },
      ]} />
      <Rw y={640} size={52} out={rowsOut} toks={[
        { tex: `= 452 \\times ${tD('1001')}`, at: t(2, 'times one thousand one') },
      ]} />
      {/* L4: blocks of three alternate */}
      <Rw y={200} size={52} out={o5} toks={[
        { tex: `1000 = ${tD('1001')} - 1`, at: t(3, 'one thousand is') },
      ]} />
      <Rw y={290} size={52} out={o5} toks={[
        { tex: `\\equiv ${tA('-1')} \\pmod{${tD('1001')}}`, at: t(3, 'so mod') },
      ]} />
      <Tag x={1000} y={385} start={t(3, 'so mod')} out={o5} color={VIO} size={40}>
        and mod 7, 11, 13
      </Tag>
      <Stage>
        <Card cx={CARD_L} color={AMB} dots tint="rgba(245,159,10,0.10)" o={F(f, t(3, 'blocks of three'), 10) * (1 - ease(f, t(4, 'try'), 6)) * (1 - ease(f, o7, 10))} />
        <Card cx={CARD_R} color={GRN} dots tint="rgba(12,194,129,0.10)" o={F(f, t(3, 'blocks of three'), 10) * (1 - ease(f, t(4, 'try'), 6)) * (1 - ease(f, o7, 10))} />
      </Stage>
      <CChip cx={CARD_L} cy={250} start={t(3, 'blocks of three')} bg={AMB} size={64} w={90} out={o5}>
        −
      </CChip>
      <CChip cx={CARD_R} cy={250} start={t(3, 'blocks of three') + 8} bg={GRN} size={64} w={90} out={o5}>
        +
      </CChip>
      {/* L5: 371 294 */}
      <Stage>
        <Card cx={CARD_L} text="371" color={AMB} tint="rgba(245,159,10,0.10)" o={F(f, t(4, 'try'), 10) * gridOut * fall(f, o6 + 400)} />
        <Card cx={CARD_R} text="294" color={GRN} tint="rgba(12,194,129,0.10)" o={F(f, t(4, 'try'), 10) * gridOut * fall(f, o6 + 400)} />
      </Stage>
      <CChip cx={CARD_L} cy={250} start={t(4, 'try')} bg={AMB} size={64} w={90} out={o7}>
        −
      </CChip>
      <CChip cx={CARD_R} cy={250} start={t(4, 'try')} bg={GRN} size={64} w={90} out={o7}>
        +
      </CChip>
      <Rw y={200} size={56} out={o6} toks={[
        { tex: `${tS('294')} - ${tA('371')} =`, at: t(4, 'two hundred ninety-four minus') },
        { tex: tS('-77'), at: t(4, 'minus seventy-seven') },
      ]} />
      {/* L6 */}
      <Rw y={330} size={52} out={o7} toks={[{ tex: `77 = ${tD('7')} \\times ${tD('11')}`, at: t(5, 'seventy-seven is') }]} />
      <Rw y={430} size={52} out={o7} toks={[{ tex: `77 = ${tD('13')} \\times 5 + 12`, at: t(5, "thirteen doesn't") }]} />
      {[
        ['7', true, t(5, 'seven times'), 1150],
        ['11', true, t(5, 'eleven, and'), 1350],
        ['13', false, t(5, "thirteen doesn't"), 1550],
      ].map(([v, ok, s, cx]) => (
        <CChip key={String(v)} cx={cx as number} cy={590} start={s as number} bg={ok ? VIO : '#b8bdc9'} size={52} w={100} out={o7}>
          {v as string} <span style={{ marginLeft: 6 }}>{ok ? '✓' : '✗'}</span>
        </CChip>
      ))}
    </>
  );
};

void [win, AMB];
