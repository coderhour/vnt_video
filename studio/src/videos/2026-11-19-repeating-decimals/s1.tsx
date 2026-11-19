import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Card, Chime, Eq, Grp, GRN, Mk, Say, SLT, Tag, VIO, at, tN, tP, tS, tT } from './parts';
import { ROWS, TapeRow } from './tape';

const BAND = (s: string) => `{\\color{#3c83f6}${s}}`;
const BIG9 = `0.{\\color{#3c83f6}9999999999}\\ldots`;

// ---------------------------------------------------------------- intro
const X0 = 260;
const X1 = 1660;
const NY = 560;
const nx = (v: number) => X0 + 14000 * (v - 0.9);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = [0.9, 0.99, 0.999, 0.9999];
  const dStart = [at(scene, 0, 0.06), at(scene, 0, 0.2), at(scene, 0, 0.32), at(scene, 0, 0.44)];
  const lens = ease(f, at(scene, 0, 0.55), 14);
  const shrink = ease(f, at(scene, 1, 0.05), 22);
  const beat = at(scene, 1, 0.5);
  const sw = ease(f, beat, 10);
  const pp = pop(f, beat);
  const lensX = 1400;
  const lensY = 735;
  const gap = 150 * (1 - shrink);
  return (
    <>
      {/* number: 0.9999999999... becomes 0.(bar 9) = 1 */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 180, textAlign: 'center', whiteSpace: 'nowrap', opacity: 1 - sw }}>
        <Tex tex={BIG9} size={120} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 180, textAlign: 'center', whiteSpace: 'nowrap', opacity: sw, transform: `scale(${0.9 + 0.1 * pp})` }}>
        <Tex tex={`0.${BAND('\\overline{9}')} \\;{\\color{#21c45d}= 1}`} size={120} />
      </div>
      {/* number line */}
      <Stage>
        <line x1={X0} y1={NY} x2={X1} y2={NY} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <line x1={X0} y1={NY - 24} x2={X0} y2={NY + 24} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <line x1={X1} y1={NY - 24} x2={X1} y2={NY + 24} stroke={C.green} strokeWidth={8} strokeLinecap="round" />
        {dots.map((v, i) => {
          const p = ease(f, dStart[i], 10);
          const t = ease(f, dStart[i], 20);
          const from = i === 0 ? X0 : nx(dots[i - 1]);
          const x = from + (nx(v) - from) * (i === 0 ? 1 : t);
          return p > 0 ? <circle key={i} cx={x} cy={NY} r={13} fill={BLU} opacity={p} /> : null;
        })}
        {/* lens */}
        {lens > 0 && (
          <g opacity={lens}>
            <line x1={1652} y1={NY + 10} x2={lensX + 85} y2={lensY - 100} stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" />
            <line x1={1670} y1={NY + 10} x2={lensX + 110} y2={lensY - 70} stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" />
            <circle cx={lensX} cy={lensY} r={118} fill={C.card} stroke={C.muted} strokeWidth={6} />
            <line x1={lensX + 70} y1={lensY - 55} x2={lensX + 70} y2={lensY + 55} stroke={C.green} strokeWidth={8} strokeLinecap="round" />
            <circle cx={lensX + 70 - gap * 0.9} cy={lensY} r={16} fill={BLU} />
            {gap > 4 && (
              <g stroke={C.red} strokeWidth={7} strokeLinecap="round" fill="none">
                <path d={`M ${lensX + 70 - gap * 0.9 + 18} ${lensY + 40} v 14 H ${lensX + 70} v -14`} />
              </g>
            )}
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: X0 - 80, top: NY + 40, width: 160, textAlign: 'center' }}><Tex tex="0.9" size={56} /></div>
      <div style={{ position: 'absolute', left: X1 - 80, top: NY + 40, width: 160, textAlign: 'center' }}><Tex tex="1" size={64} color={C.green} /></div>
      {gap > 4 && (
        <div style={{ position: 'absolute', left: lensX + 130, top: lensY - 52, opacity: lens * (1 - shrink), background: C.red, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900 }}>gap?</div>
      )}
      <Chime at={at(scene, 1, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------- hello
export const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = ease(f, 0, 22);
  const sc = 1 - 0.55 * mv;
  const line = 1 - ease(f, 0, 10);
  const p1 = ease(f, at(scene, 0, 0.1), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 180 - 70 * mv, textAlign: 'center', transform: `translateX(${mv * 600}px) scale(${sc})`, transformOrigin: 'center top', whiteSpace: 'nowrap' }}>
        <Tex tex={`0.${BAND('\\overline{9}')} \\;{\\color{#21c45d}= 1}`} size={120} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: line }} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center', fontSize: 110, fontWeight: 900, opacity: p1, transform: `translateX(${(1 - p1) * -260}px)` }}>
        Repeating <span style={{ color: VIO }}>Decimals</span>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 540, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, at(scene, 1, 0.45), 14), transform: `translateY(${(1 - ease(f, at(scene, 1, 0.45), 14)) * 24}px)` }}>
        <Tex tex={`0.${BAND('\\overline{27}')} \\;\\to\\; \\dfrac{?}{?}`} size={96} />
      </div>
    </>
  );
};

// ---------------------------------------------------------------- says
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 2, 0);
  const barP = ease(f, at(scene, 0, 0.64), 22);
  const nines = ease(f, at(scene, 1, 0.5), 14);
  return (
    <>
      <Grp off={l3 - 6}>
        <TapeRow y={290} spec={ROWS.r27} buildAt={at(scene, 0, 0.04)} per={6} />
      </Grp>
      {/* the chip with the bar drawn over 27 only */}
      <Grp on={at(scene, 0, 0.6)} off={at(scene, 1, 0.12)}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 440, display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'grid', alignItems: 'baseline', background: C.card, borderRadius: 30, padding: '4px 56px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
            <div style={{ gridArea: '1 / 1' }}><Tex tex={`0.${BAND('27')}`} size={110} /></div>
            <div style={{ gridArea: '1 / 1', clipPath: `inset(0 ${(1 - barP) * 100}% 0 0)` }}><Tex tex={`0.${BAND('\\overline{27}')}`} size={110} /></div>
          </div>
        </div>
      </Grp>
      {/* the rule */}
      <Grp on={at(scene, 1, 0.08)} off={l3 - 6}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 400, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.card, borderRadius: 36, padding: '24px 60px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
            <Tex tex={`0.\\overline{${BAND('\\text{block}')}} = \\dfrac{${BAND('\\text{block}')}}{${tN('99\\ldots9')}}`} size={96} />
          </div>
        </div>
        <Say x={1030} y={700} w={700} size={48} color={AMB} start={at(scene, 1, 0.5)}>one 9 per digit</Say>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: nines }}>
          <path d="M 1050 660 q 0 20 20 20 h 105 q 20 0 20 20 q 0 -20 20 -20 h 105 q 20 0 20 -20" fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" />
        </svg>
      </Grp>
      {/* examples */}
      <Eq x={190} y={250} size={80} start={at(scene, 2, 0.04)} tex={`0.${BAND('\\overline{27}')} = \\dfrac{${BAND('27')}}{${tN('99')}}`} />
      <Eq x={790} y={250} size={80} start={at(scene, 2, 0.7)} tex={`= \\dfrac{3}{11}`} />
      <Tag x={640} y={455} color="#8a91a0" size={40} start={at(scene, 2, 0.34)} out={at(scene, 3, 0.1)}>÷ 9</Tag>
      <Eq x={190} y={470} size={80} start={at(scene, 3, 0.2)} tex={`0.${BAND('\\overline{4}')} = \\dfrac{${BAND('4')}}{${tN('9')}}`} />
      <Mk x={940} y={330} ok start={at(scene, 4, 0.3)} />
      <Card x={300} y={710} start={at(scene, 4, 0.22)} border={GRN}><span style={{ fontSize: 46, fontWeight: 800 }}>block starts right after the point</span></Card>
      <Card x={1150} y={300} start={at(scene, 4, 0.7)} pad="6px 30px"><Tex tex={`0.${tP('3')}${BAND('\\overline{18}')}`} size={72} /></Card>
      <Tag x={1150} y={420} color={AMB} size={40} start={at(scene, 4, 0.78)}>late start: one more step</Tag>
    </>
  );
};

// ---------------------------------------------------------------- check
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = ease(f, at(scene, 1, 0.3), 24);
  return (
    <>
      <Eq x={150} y={260} size={150} start={0} tex={'\\dfrac{3}{11}'} />
      <Eq x={900} y={215} size={72} start={at(scene, 0, 0.35)} tex={'30 \\div 11 = 2\\ \\text{r}\\ 8'} />
      <Eq x={900} y={305} size={96} start={at(scene, 0, 0.6)} tex={'0.2'} />
      <Eq x={900} y={445} size={72} start={at(scene, 1, 0.1)} tex={`80 \\div 11 = 7\\ \\text{r}\\ ${tN('3')}`} />
      <Eq x={900} y={540} size={96} start={at(scene, 1, 0.3)} out={at(scene, 1, 0.62)} tex={'0.27'} />
      <Eq x={900} y={540} size={96} start={at(scene, 1, 0.64)} tex={'0.2727\\ldots'} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d="M 1490 470 C 1700 100 1250 70 760 80 C 480 85 360 150 330 290" fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeDasharray={2600} strokeDashoffset={2600 * (1 - back)} />
        {back > 0.97 && <path d="M 306 252 L 330 294 L 358 258" fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      <Say x={760} y={100} w={500} size={48} color={AMB} start={at(scene, 1, 0.4)}>back to 3!</Say>
      <Card x={900} y={675} start={at(scene, 1, 0.78)} border={C.green} pad="0px 34px"><Tex tex={`= 0.${BAND('\\overline{27}')}`} size={80} /><span style={{ marginLeft: 20, fontSize: 56, color: C.green, fontWeight: 900 }}>✓</span></Card>
    </>
  );
};

// ---------------------------------------------------------------- stops
export const Stops: SceneComponent = ({ scene }) => {
  const two = (s: string) => tT(s);
  return (
    <>
      <Eq x={150} y={130} size={80} start={at(scene, 0, 0.22)} tex={`0.375 = \\dfrac{375}{1000}`} />
      <Eq x={730} y={130} size={80} start={at(scene, 0, 0.8)} tex={`= \\dfrac{3}{8}`} />
      <Tag x={760} y={350} color="#8a91a0" size={40} start={at(scene, 0, 0.6)}>÷ 125</Tag>
      <Card x={150} y={425} w={1650} start={at(scene, 1, 0.1)} pad="10px 40px">
        <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
          In lowest terms: <span style={{ color: C.green }}>stops</span> <Tex tex="\iff" size={52} /> bottom has only <span style={{ color: GRN }}>2s</span> and <span style={{ color: GRN }}>5s</span>
        </div>
      </Card>
      <Card x={110} y={600} start={at(scene, 2, 0.1)} pad="6px 30px"><Tex tex={`8 = ${two('2')} \\times ${two('2')} \\times ${two('2')} = ${two('2')}^3`} size={64} /></Card>
      <Tag x={290} y={715} color={C.green} size={44} start={at(scene, 2, 0.2)}>3/8 stops</Tag>
      <Card x={990} y={570} start={at(scene, 2, 0.5)} pad="4px 30px"><Tex tex={`${tS('11')}`} size={72} /><span style={{ marginLeft: 22, fontSize: 40, fontWeight: 800, color: SLT }}>a different prime</span></Card>
      <Card x={990} y={700} start={at(scene, 2, 0.72)} pad="0px 30px"><Tex tex={`\\dfrac{3}{11} = 0.${BAND('\\overline{27}')}`} size={56} /></Card>
      <Tag x={1450} y={725} color={SLT} size={40} start={at(scene, 2, 0.8)}>never stops</Tag>
    </>
  );
};
