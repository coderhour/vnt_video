import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { SFX, Sfx } from '../../lib/Short';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NumLine, Walk, XDot, px, type NLView } from './NL';
import { AnsChip, ChoiceList, ChoiceRow, EqC, F, QCard, Ring, TagC, TxtC } from './bits';
import { AMB, BLU, Chime, Mk, TICK, TokRow, VIO, cue, tF, tN, tX, type Tok } from './parts';
import { fl, fr } from './s1';

const Q1 = `${tX('x')} + ${fl('x')} = 12.6`;
const Q2 = `4${tX('x')} - 3${fl('x')} = 7`;
const Q3 = `${tX('x')}^2 = 10${fr('x')}`;
const SPLIT = `${tX('x')} = ${tN('n')} + ${tF('f')}`;

// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={300} tex={Q1} size={140} start={at(scene, 0, 0.1)} />
    <EqC cx={960} y={560} start={cue(scene, 0, 'What is x')} tex={`${tX('x')} = \\,?`} size={130} />
  </>
);

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = 520;
  const l1 = at(scene, 1);
  const l2 = at(scene, 2);
  const l3 = at(scene, 3);
  const l4 = at(scene, 4);
  // slotted row 2n + f = 12.6
  const slots = [
    { t: tN('2n'), w: 170 },
    { t: '+', w: 110 },
    { t: tF('f'), w: 100 },
    { t: '=', w: 110 },
    { t: '12.6', w: 290 },
  ];
  const total = slots.reduce((a, s) => a + s.w, 0);
  let acc = L - total / 2;
  const cx = slots.map((s) => {
    const c = acc + s.w / 2;
    acc += s.w;
    return c;
  });
  const rowO = F(f, l2 + 2, 10);
  const c12 = cue(scene, 2, 'twelve,', { shift: -4 });
  const c06 = cue(scene, 2, 'zero point six');
  const slide12 = F(f, c12 + 4, 16);
  const slide06 = F(f, c06 + 4, 16);
  const chip = (txt: string, color: string, x0: number, x1: number, s: number, t0: number) => {
    const o = F(f, t0, 6);
    const x = x0 + (x1 - x0) * s;
    const y = 610 + 30 * s;
    return (
      <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', opacity: o, background: color, color: '#fff', borderRadius: 24, padding: '4px 30px', fontSize: 84, fontWeight: 900, boxShadow: `0 10px 26px ${color}55` }}>
        {txt}
      </div>
    );
  };
  const tSix = cue(scene, 3, 'n is six');
  const tx = cue(scene, 3, 'And x is');
  const tSum = cue(scene, 3, 'six plus');
  const tAns = cue(scene, 3, 'six point six', { last: true });
  const r1: Tok[] = [
    { tex: tN('2n'), show: F(f, cue(scene, 3, 'Two n is twelve'), 10) },
    { tex: '=', show: F(f, cue(scene, 3, 'is twelve'), 10) },
    { tex: tN('12'), show: F(f, cue(scene, 3, 'is twelve'), 10) },
    { tex: '\\Rightarrow', show: F(f, cue(scene, 3, 'so n'), 10) },
    { tex: tN('n'), show: F(f, cue(scene, 3, 'so n'), 10) },
    { tex: '=', show: F(f, tSix, 10) },
    { tex: tN('6'), show: F(f, tSix, 10) },
  ];
  const r2: Tok[] = [
    { tex: tX('x'), show: F(f, tx, 10) },
    { tex: '=', show: F(f, tx, 10) },
    { tex: tN('6'), show: F(f, tSum, 10) },
    { tex: '+', show: F(f, tSum + 6, 10) },
    { tex: tF('0.6'), show: F(f, cue(scene, 3, 'zero point six'), 10) },
    { tex: '=', show: F(f, tAns - 6, 10) },
    { tex: tX('6.6'), show: F(f, tAns, 10) },
  ];
  const v: NLView = { ox: 1450, oy: 745, k: 170, c: 6.5, bh: 60, ts: 44 };
  const rev = F(f, tAns + 6, 10);
  return (
    <>
      <Sfx at={tAns - 31} src={SFX.riser} volume={0.3} />
      <EqC cx={1450} y={105} start={at(scene, 0, 0.5)} tex={SPLIT} size={72} card />
      <EqC cx={L} y={110} start={at(scene, 0, 0.1)} tex={Q1} size={64} />
      <EqC cx={L} y={250} start={at(scene, 1, 0.05)} tex={`${tX('x')} + ${fl('x')} = (${tN('n')} + ${tF('f')}) + ${tN('n')}`} size={60} />
      <EqC cx={L} y={350} start={cue(scene, 1, "That's two")} tex={`= ${tN('2n')} + ${tF('f')}`} size={68} />
      {/* slotted row */}
      <div style={{ position: 'absolute', left: 0, top: 460, width: 1000, height: 120, opacity: rowO }}>
        {slots.map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: cx[i], transform: 'translateX(-50%)', top: 0, whiteSpace: 'nowrap' }}>
            <Tex tex={s.t} size={104} />
          </div>
        ))}
      </div>
      {chip('12', VIO, cx[4] - 60, cx[0], slide12, c12)}
      {chip('0.6', AMB, cx[4] + 50, cx[2], slide06, c06)}
      <TagC cx={cx[0]} y={772} start={c12 + 14} color={VIO} size={44}>
        <Tex tex="2n" size={44} color="#fff" /> whole
      </TagC>
      <TagC cx={cx[2] + 40} y={772} start={c06 + 14} color={AMB} size={44}>
        <Tex tex="f < 1" size={44} color="#fff" />
      </TagC>
      {/* right column */}
      <TokRow x={1010} y={215} toks={r1} size={72} />
      <TokRow x={1010} y={310} toks={r2} size={72} />
      <AnsChip x={1400} y={420} start={tAns} chime={l4 - 24} size={92}>6.6</AnsChip>
      <Stage>
        <g opacity={F(f, tAns - 6, 10)}>
          <NumLine v={v} lo={5} hi={8} lit={(n) => (n === 6 ? rev : 0)} tick={(t) => (t === 6 ? rev : 0)} />
          <Walk v={v} a={6} b={6.6} o={rev} />
          <XDot v={v} x={6.6} o={rev} r={14} />
        </g>
      </Stage>
      <EqC cx={1400} y={545} start={cue(scene, 4, 'Check')} tex={`6.6 + 6 = 12.6`} size={72} />
      <Mk x={1730} y={565} ok start={cue(scene, 4, 'It works')} />
    </>
  );
};

// =====================================================================================
export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={220} tex={Q2} size={130} start={at(scene, 0, 0.1)} />
    <TxtC cx={960} y={440} start={cue(scene, 0, 'How many')} size={78} weight={900}>How many real <Tex tex="x" size={78} color={BLU} />?</TxtC>
    <ChoiceRow x={330} y={640} start={at(scene, 1, 0.05)} items={['1', '3', '4', '5', 'infinitely many']} size={58} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard cx={700} y={220} tex={Q2} size={110} />
    <TxtC cx={700} y={420} start={0} size={66} weight={900} w={1000}>How many real <Tex tex="x" size={66} color={BLU} />?</TxtC>
    <ChoiceRow x={110} y={600} start={0} items={['1', '3', '4', '5', 'infinitely many']} size={42} />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

// =====================================================================================
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = 500;
  const l3 = at(scene, 3);
  const l6 = at(scene, 6);
  const l7 = at(scene, 7);
  const cols = [7, 6, 5, 4];
  const fs = ['0', '\\dfrac14', '\\dfrac12', '\\dfrac34'];
  const xs = ['7', '6.25', '5.5', '4.75'];
  const xv = [7, 6.25, 5.5, 4.75];
  const cX = (i: number) => 1140 + 150 * i;
  const tList = [cue(scene, 4, 'be seven', { shift: 6 }), cue(scene, 4, 'six, five'), cue(scene, 4, 'five, or'), cue(scene, 4, 'or four', { shift: 4 })];
  const nT = [at(scene, 5, 0.0), at(scene, 5, 0.04), at(scene, 5, 0.08), at(scene, 5, 0.12)];
  const fT = [cue(scene, 5, 'zero,'), cue(scene, 5, 'one quarter'), cue(scene, 5, 'one half'), cue(scene, 5, 'three quarters')];
  const xT = [cue(scene, 6, 'is seven'), cue(scene, 6, 'six point two'), cue(scene, 6, 'five point five'), cue(scene, 6, 'four point seven')];
  const dropAt = (i: number) => xT[i] + 4;
  const nl: Tok[] = [
    { tex: `${tN('n')} =`, show: F(f, tList[0] - 8, 8) },
    ...cols.flatMap((c, i) => [{ tex: tN(String(c)), show: F(f, tList[i], 8) }, ...(i < 3 ? [{ tex: ',', show: F(f, tList[i], 8) }] : [])]),
  ];
  const v: NLView = { ox: 1415, oy: 745, k: 150, c: 6, bh: 60, ts: 44 };
  const tabO = F(f, nT[0] - 6, 10);
  const four = cue(scene, 6, 'Four solutions');
  const lblx = 1010;
  const rowY = [230, 340, 450];
  const cell = (tex: string, i: number, row: number, s: number, color?: string, out?: number) => (
    <EqC key={`${row}-${i}`} cx={cX(i)} y={rowY[row]} start={s} tex={tex} size={58} color={color} out={out} />
  );
  const bl = (id: number) => {
    const c = cue(scene, 8, id === 0 ? 'Three forgets' : id === 1 ? 'One tries' : 'Infinitely many forgets');
    return c;
  };
  return (
    <>
      <Sfx at={four - 31} src={SFX.riser} volume={0.3} />
      <Chime at={l7 - 28} />
      {xT.map((t, i) => <Sfx key={i} at={dropAt(i)} src={SFX.click} volume={0.3} />)}
      {/* left column: algebra */}
      <EqC cx={L} y={165} start={at(scene, 0, 0.05)} out={l3} tex={SPLIT} size={70} />
      <EqC cx={L} y={255} start={cue(scene, 0, 'Then four x')} out={l3} tex={`4${tX('x')} = 4${tN('n')} + 4${tF('f')}`} size={70} />
      <EqC cx={L} y={355} start={cue(scene, 1, 'Take away')} out={l3} tex={`4${tN('n')} + 4${tF('f')} - 3${tN('n')}`} size={70} />
      <EqC cx={L} y={445} start={cue(scene, 1, "you're left")} out={l3} tex={`= ${tN('n')} + 4${tF('f')}`} size={70} />
      <EqC cx={L} y={545} start={cue(scene, 1, 'So n plus')} out={l3 - 6} tex={`${tN('n')} + 4${tF('f')} = 7`} size={80} card />
      <TagC cx={1180} y={400} start={cue(scene, 2, 'But n is')} out={l3} color={VIO} size={48}>
        <Tex tex="n" size={48} color="#fff" /> whole
      </TagC>
      <TagC cx={1180} y={500} start={cue(scene, 2, 'and f is')} out={l3} color={AMB} size={48}>
        <Tex tex="0 \le f < 1" size={48} color="#fff" />
      </TagC>
      <TagC cx={1180} y={610} start={cue(scene, 2, "That's the key")} out={l3} color={C.primary} size={56}>
        the key!
      </TagC>
      <EqC cx={L} y={100} start={l3 - 6} out={l6} tex={`${tN('n')} + 4${tF('f')} = 7`} size={64} card />
      <EqC cx={L} y={215} start={at(scene, 3, 0.04)} out={l6} tex={`${tF('f')} = \\dfrac{7 - ${tN('n')}}{4}`} size={64} />
      <EqC cx={L} y={365} start={cue(scene, 3, 'It must be')} out={l6} tex={`0 \\le \\dfrac{7 - ${tN('n')}}{4} < 1`} size={60} />
      <EqC cx={L} y={520} start={at(scene, 4, 0.04)} out={l6} tex={`0 \\le 7 - ${tN('n')} < 4`} size={60} />
      <EqC cx={L} y={600} start={cue(scene, 4, 'n can be')} out={l6} tex={`7 - ${tN('n')} = 0,\\ 1,\\ 2,\\ 3`} size={60} />
      <TokRow x={300} y={690} toks={nl} size={64} out={l6} />
      {/* table */}
      <div style={{ position: 'absolute', left: 960, top: 185, width: 920, height: 360, background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: tabO }} />
      <EqC cx={lblx} y={rowY[0]} start={nT[0]} tex={tN('n')} size={58} />
      <EqC cx={lblx} y={rowY[1]} start={nT[0]} tex={tF('f')} size={58} />
      <EqC cx={lblx} y={rowY[2]} start={nT[0]} tex={tX('x')} size={58} />
      {cols.map((c, i) => cell(tN(String(c)), i, 0, nT[i]))}
      {fs.map((t, i) => cell(tF(t), i, 1, fT[i]))}
      {xs.map((t, i) => cell(tX(t), i, 2, xT[i]))}
      {/* ghost column */}
      {cell(`{\\color{#ef4343}3}`, 4, 0, at(scene, 7, 0.02))}
      {cell(`{\\color{#ef4343}1}`, 4, 1, cue(scene, 7, 'f equal to one'))}
      {cell(`{\\color{#ef4343}4}`, 4, 2, cue(scene, 7, 'Then x is four'))}
      <EqC cx={1420} y={555} start={cue(scene, 7, 'But four times')} tex={`4 \\cdot 4 - 3 \\cdot 4 = 4 {\\color{#ef4343}\\ne} 7`} size={66} />
      <Mk x={1760} y={575} ok={false} start={cue(scene, 7, 'Not seven')} />
      {/* mini line */}
      <Stage>
        <g opacity={F(f, xT[0] - 4, 10)}>
          <NumLine v={v} lo={4} hi={8} lit={(n) => (n >= 4 && n <= 7 ? F(f, xT[7 - n] + 6, 8) : 0)} />
          {xv.map((x, i) => {
            const p = ease(f, dropAt(i), 10);
            const nn = Math.floor(x);
            return (
              <g key={i}>
                <Walk v={v} a={nn} b={x} o={p} yOff={0} />
                <XDot v={v} x={x} o={p} r={14} />
              </g>
            );
          })}
        </g>
        <Ring cx={px(v, 7)} cy={v.oy} start={bl(0)} end={bl(0) + 50} color={C.red} r={24} />
      </Stage>
      {/* choices */}
      <ChoiceList
        x={100}
        y={190}
        gap={108}
        items={[
          { label: '1', start: l6 + 6, wrong: bl(1), tag: 'whole x only', tagStart: bl(1) },
          { label: '3', start: l6 + 6, wrong: bl(0), tag: 'dropped f = 0', tagStart: bl(0) },
          { label: '4', start: l6 + 6, right: four },
          { label: '5', start: l6 + 6, wrong: cue(scene, 7, 'Choice five takes'), tag: 'f = 1', tagStart: cue(scene, 7, 'Choice five takes') },
          { label: 'infinitely many', start: l6 + 6, wrong: bl(2), tag: 'n must be whole', tagStart: bl(2) },
        ]}
        tagW={420}
      />
    </>
  );
};

// =====================================================================================
export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <QCard y={220} tex={Q3} size={140} start={at(scene, 0, 0.1)} />
    <TxtC cx={960} y={440} start={cue(scene, 0, 'How many')} size={78} weight={900}>How many real <Tex tex="x" size={78} color={BLU} />?</TxtC>
    <ChoiceRow x={470} y={640} start={at(scene, 1, 0.05)} items={['3', '6', '7', '8', '9']} size={60} />
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <QCard cx={700} y={220} tex={Q3} size={116} />
    <TxtC cx={700} y={420} start={0} size={66} weight={900} w={1000}>How many real <Tex tex="x" size={66} color={BLU} />?</TxtC>
    <ChoiceRow x={190} y={600} start={0} items={['3', '6', '7', '8', '9']} size={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

void [px, VIO, BLU];
