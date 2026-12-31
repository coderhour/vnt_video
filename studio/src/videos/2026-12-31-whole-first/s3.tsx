import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { type Pt, Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Chs } from './choices';
import { ACC, BLU, Bar, BoxI, CheckRows, Chime, Corner, Eq, Fig, Lbl, Mk, OBChip, OK, ORA, On, QCard, RED, Run, SIDES, SLA, Say, Strike, TICK, TRI, Tag, TrapCard, VIO, figGeo, mix, pulse, win, wordsOf } from './parts';

// ================================================================= EXAMPLE 3
const T = (t: string) => <Tex tex={t} size={58} />;
const CH3: React.ReactNode[] = [T('\\pi'), T('3\\pi'), T('12'), T('6\\pi'), T('24\\pi')];
const Q3 = [['Quarter circle: center A,', ' radius 12.'], ['Right triangle: right angle at A,', ' bottom side 12.'], ['Orange area = blue area.', ''], ['How tall is the triangle?', '']];

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const tQ = wf(0, 'a quarter circle');
  const tT = wf(1, 'a right triangle');
  const tO = wf(2, 'orange');
  const tB = wf(2, 'blue');
  const tH = wf(3, 'how tall');
  const ghost = win(f, 0, tQ - 8, 10);
  const qT = [tQ, tT, wf(2, 'their areas'), tH];
  const q2 = [wf(0, 'radius'), wf(1, 'bottom'), 0, 0]; // the second half of a card line, on its own word
  const g = figGeo(330, 740, 32);
  return (
    <>
      <Stage>
        {ghost > 0 && <Fig ax={330} ay={740} u={32} or={0.9 * ghost} pu={0.3 * ghost} bl={0.9 * ghost} qo={ghost} to={ghost} />}
        <Fig ax={330} ay={740} u={32} q={ease(f, tQ, 24)} t={ease(f, tT, 30)} qo={f >= tQ ? 1 : 0} to={f >= tT ? 1 : 0}
          la={ease(f, wf(0, 'at a', 1), 8)} rad={ease(f, wf(0, 'radius'), 8) * (1 - ease(f, tT - 4, 8))}
          sq={ease(f, wf(1, 'right angle'), 8)} bot={ease(f, wf(1, 'twelve'), 8)}
          or={ease(f, tO, 10)} bl={ease(f, tB, 10)} pu={0.3 * ease(f, wf(2, 'their areas'), 10)}
          rOr={pulse(f, tO, 34) + pulse(f, wf(2, 'their areas'), 30)} rBl={pulse(f, tB, 34) + pulse(f, wf(2, 'their areas'), 30)} hl="?" hlo={ease(f, tH, 6)} />
        {pulse(f, tH, 44) > 0 && <line x1={g.A[0]} y1={g.A[1]} x2={g.C[0]} y2={g.C[1]} stroke={ACC} strokeWidth={18} strokeLinecap="round" opacity={pulse(f, tH, 44)} />}
      </Stage>
      <QCard x={860} y={140} w={960} size={50} o={ease(f, tQ, 10)}>
        {Q3.map((q, i) => <div key={i} style={{ opacity: ease(f, qT[i], 10), fontWeight: i === 3 ? 900 : 800, marginTop: i ? 8 : 0 }}>{q[0]}<On t={q2[i]}>{q[1]}</On></div>)}
      </QCard>
      <OBChip x={860} y={626} start={wf(2, 'equal')} size={60} />
      <Chs x={790} y={738} size={56} gap={12} items={CH3.map((c, i) => ({ label: c, start: 215 + i * 4 }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage><Fig ax={330} ay={740} u={32} la={1} sq={1} bot={1} or={1} bl={1} pu={0.3} hl="?" /></Stage>
    <QCard x={770} y={130} w={665} size={48}>{Q3.map((q, i) => <div key={i} style={{ fontWeight: i === 3 ? 900 : 800, marginTop: i ? 6 : 0 }}>{q.join('')}</div>)}</QCard>
    <Chs x={770} y={650} size={56} gap={12} items={CH3.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1680} y={390} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex3-solve
const word = (t: string, c: string) => <span style={{ color: c }}>{t}</span>;
// true areas, so the bars are to scale: orange = blue = circle segment, violet = the rest of the quarter circle
const TH = (() => { const g = figGeo(0, 0, 1); return Math.atan2(-g.P[1], g.P[0]); })();
const A_OR = 72 * (TH - Math.sin(TH));
const A_ALL = 36 * Math.PI;
const BARW = 640;
const OW = (BARW * A_OR) / A_ALL;

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const tPur = wf(0, 'purple');
  const tQ = wf(1, 'the quarter');
  const tTr = wf(1, 'the triangle');
  const q = { o: wf(1, 'orange'), p: wf(1, 'purple') };
  const t = { b: wf(1, 'blue'), p: wf(1, 'purple', 0, 0, 1) };
  const tOB = wf(2, 'orange');
  const tPP = wf(2, 'purple');
  const tEq = wf(2, 'equal areas');
  const t144 = wf(3, 'one hundred');
  const tQuar = wf(3, 'a quarter');
  const t36 = wf(3, 'thirty six');
  const t6h = wf(4, 'six h');
  const tDiv = wf(5, 'divide');
  const t6 = wf(6, 'six pi');
  const tAns = wf(6, 'answer') + 14;
  const tCheck = L(7) - 6;
  // one figure → two copies
  const p = ease(f, tQ - 14, 22);
  const u = mix(28, 17, p);
  const ay = mix(665, 460, p);
  const axQ = mix(760, 330, p);
  const axT = mix(760, 1260, p);
  const two = 1 - ease(f, tCheck, 10);
  const barsO = win(f, tQ, L(3) - 6);
  const sameO = pulse(f, tOB, 40);
  const samP = pulse(f, tPP, 40);
  const mid = f >= tQ - 14;
  const g = figGeo(760, 665, 28);
  return (
    <>
      <Tag x={1180} y={150} start={wf(0, 'shapes overlap')} out={tQ - 16} color={SLA} size={56} outline>signal: overlap</Tag>
      <Say x={1180} y={300} w={640} start={tPur} out={tQ - 16} size={62} weight={900} color={VIO}>the same piece in both shapes</Say>
      <div style={{ opacity: two }}>
        <Stage>
          <Fig ax={axT} ay={ay} u={u} qo={mid ? 1 - p : 1} or={mid ? 1 - p : 1} pu={mix(0.45 + 0.5 * pulse(f, tPur, 60), 0.75, p)} bl={1} sq={1} la={1} rPu={pulse(f, tPur, 60) + samP + pulse(f, t.p, 34)} rBl={sameO + pulse(f, t.b, 34)}
            bot={Math.max(1 - p, ease(f, wf(4, 'twelve'), 8))} hl={f >= wf(4, 'the height') ? 'h' : '?'} hlo={Math.max(1 - p, ease(f, wf(4, 'the height'), 8))} />
          {mid && <Fig ax={axQ} ay={ay} u={u} t={1} to={1 - p} or={1} pu={mix(0.45, 0.75, p)} bl={1 - p} la={1} rPu={samP + pulse(f, q.p, 34)} rOr={sameO + pulse(f, q.o, 34)}
            full={win(f, wf(3, "a circle's area"), tQuar + 24)} rad={win(f, wf(3, 'the radius'), tQuar)} />}
        </Stage>
        {/* totals as pieces */}
        <div style={{ opacity: barsO }}>
          <Say x={100} y={524} w={840} start={tQ} size={48} weight={900}>quarter circle <On t={q.o}>= {word('orange', ORA)}</On> <On t={q.p}>+ {word('purple', VIO)}</On></Say>
          <Say x={1100} y={524} w={760} start={tTr} size={48} weight={900}>triangle <On t={t.b}>= {word('blue', BLU)}</On> <On t={t.p}>+ {word('purple', VIO)}</On></Say>
          <Bar x={100} y={600} h={74} segs={[{ w: OW - 6, c: ORA, o: ease(f, q.o, 8), ring: sameO }, { w: BARW - OW, c: VIO, o: ease(f, q.p, 8), ring: samP }]} />
          <Bar x={1100} y={600} h={74} segs={[{ w: OW - 6, c: BLU, o: ease(f, t.b, 8), ring: sameO }, { w: BARW - OW, c: VIO, o: ease(f, t.p, 8), ring: samP }]} />
          <div style={{ position: 'absolute', left: 830, width: 180, top: 574, textAlign: 'center', fontSize: 110, fontWeight: 900, lineHeight: '124px', color: ACC, opacity: ease(f, tEq, 6), transform: `scale(${pop(f, tEq)})` }}>=</div>
          <Tag x={920} y={330} center start={tEq} color={ACC} size={56}>equal areas</Tag>
        </div>
        {/* the two areas */}
        <Run x={590} y={170} size={64} out={L(5) - 6} items={[['\\pi', wf(3, 'pi')], ['\\times', wf(3, 'times')], ['12^2', wf(3, 'the radius')], ['=', t144 - 6], ['144\\pi', t144]]} />
        <Run x={590} y={290} size={64} out={L(5) - 6} items={[['144\\pi\\div4', tQuar], ['=', t36 - 6], ['36\\pi', t36]]} />
        <Run x={1140} y={552} size={62} out={L(5) - 6} items={[['\\dfrac12', wf(4, 'half')], ['\\times', wf(4, 'twelve') - 4], ['12', wf(4, 'twelve')], ['\\times', wf(4, 'times')], ['h', wf(4, 'the height')], ['=', t6h - 6], ['6h', t6h]]} />
        <Say x={100} y={585} w={820} start={wf(4, 'the triangle')} out={L(5) - 6} size={62} weight={900}>quarter circle = <Tex tex="36\pi" size={70} /></Say>
        <Run x={960} y={515} center size={96} out={L(6) - 4} items={[['6h', wf(5, 'six h')], ['=', wf(5, 'equals')], ['36\\pi', wf(5, 'thirty six')]]} />
        <Run x={960} y={645} center size={64} out={L(6) - 4} items={[['6h\\div6', tDiv], ['=', tDiv], ['36\\pi\\div6', wf(5, 'both sides')]]} />
        <Run x={960} y={545} center size={128} items={[['h', wf(6, 'the height')], ['=', wf(6, 'is')], ['6\\pi', t6, f >= tAns ? OK : C.ink]]} />
      </div>
      {/* the check: the real picture, to scale */}
      {f >= tCheck && (
        <div style={{ opacity: ease(f, tCheck + 6, 10) }}>
          <Stage>
            <Fig ax={760} ay={665} u={28} or={1} pu={0.45} bl={1} sq={1} la={1} bot={1} rBl={pulse(f, wf(7, 'poke'), 60)} />
            {([[g.D, 90, '12', wf(7, 'twelve')], [g.C, 235, '', wf(7, 'six pi')]] as [Pt, number, string, number][]).map(([to, dx, lab, at]) => (
              <g key={dx} opacity={ease(f, at, 8)}>
                <path d={`M ${760 - dx - 16} ${g.A[1]} H ${760 - dx + 16} M ${760 - dx} ${g.A[1]} V ${to[1]} M ${760 - dx - 16} ${to[1]} H ${760 - dx + 16}`} stroke={dx > 100 ? ACC : SLA} strokeWidth={7} fill="none" strokeLinecap="round" />
                <path d={`M ${760 - dx + 24} ${to[1]} H 748`} stroke={dx > 100 ? ACC : SLA} strokeWidth={4} strokeDasharray="10 10" />
                {lab && <Lbl p={[760 - dx - 20, 500]} text={lab} size={60} anchor="end" />}
              </g>
            ))}
          </Stage>
          <div style={{ position: 'absolute', left: 370, width: 130, top: 355, textAlign: 'right', opacity: ease(f, wf(7, 'six pi'), 8) }}><Tex tex="6\pi" size={68} /></div>
          <Run x={1200} y={290} size={92} items={[['6\\pi', wf(7, 'six pi')], ['\\approx', wf(7, 'about')], ['19', wf(7, 'nineteen')]]} />
          <Run x={1200} y={430} size={92} items={[['19', wf(7, "that's")], ['>', wf(7, 'more')], ['12', wf(7, 'twelve')]]} />
          <Mk x={1600} y={446} ok start={wf(7, 'really')} size={76} />
        </div>
      )}
      <Chs x={270} y={738} size={56} gap={20} items={CH3.map((c, i) => ({ label: c, start: 0, right: i === 3 ? tAns : undefined, dim: i !== 3 && f > tAns ? tAns : undefined }))} />
      <Chime at={tAns} v={0.4} />
      <Confetti x={960} y={640} start={tAns} seed={9} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const tC = wf(3, 'twelve');
  const flat = ease(f, wf(3, 'then the triangle'), 24); // the top slides down from 6π to 12
  const h = mix(6 * Math.PI, 12, flat);
  const M = (s: string) => <Tex tex={s} size={56} />;
  const none = f >= wf(3, 'no blue');
  return (
    <>
      <CheckRows right="D" rows={CH3.map((c, i) => ['ABCDE'[i], c])} reason={{
        B: { t: wf(0, 'three pi'), at: wf(0, 'forgets'), node: <><On t={wf(0, 'the half')}>{M('12h=36\\pi')}</On><span>forgets the half</span></> },
        E: { t: wf(1, 'twenty four'), at: wf(1, 'uses'), node: <><On t={wf(1, 'the whole')}>{M('6h=144\\pi')}</On><On t={wf(1, 'the whole')}>whole circle</On></> },
        A: { t: wf(2, 'pi'), at: wf(2, 'uses'), node: <><On t={wf(2, 'six pi')}>{M('6h=6\\pi')}</On><span>arc length, <On t={wf(2, 'the area')}>not area</On></span></> },
        C: { t: tC, at: wf(3, 'copies'), node: <><span>copies the radius</span><On t={wf(3, 'no blue')}>so no blue</On></> },
      }} />
      <Stage>
        <Fig ax={1470} ay={500} u={18} h={h} or={1} pu={0.45} bl={1} la={1} bot={1} sq={1} size={52}
          rBl={0} full={win(f, wf(1, 'the whole'), L(2) - 4)} arc={win(f, wf(2, 'the arc'), L(3))}
          rPu={0} hl={f >= wf(3, 'then the triangle') + 20 ? '12' : 'h'} hlo={1 - win(f, wf(1, 'the whole'), L(2) - 4)} />
        {win(f, wf(0, 'the half'), L(1) - 4) > 0 && (
          <path d={`M 1470 500 L ${1470 + 216} 500 L 1470 ${500 - 108 * Math.PI} Z`} fill="none" stroke={RED} strokeWidth={14} strokeLinejoin="round" opacity={win(f, wf(0, 'the half'), L(1) - 4)} />
        )}
      </Stage>
      <Say x={1560} y={600} w={520} align="center" start={wf(0, 'the half')} out={L(1) - 4} size={56} weight={900}>half of 12 × h</Say>
      <Eq x={1560} y={600} start={wf(2, 'six pi')} out={L(3)} tex="\text{arc}=6\pi" size={66} color={RED} />
      <Say x={1560} y={600} w={520} align="center" start={wf(3, 'no blue')} size={60} weight={900} color={RED}>{none ? 'no blue at all' : ''}</Say>
    </>
  );
};

// ================================================================= TRAPS
const Tile: React.FC<{ ch: string; ring?: string }> = ({ ch, ring = SLA }) => (
  <span style={{ display: 'inline-flex', width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', border: `6px solid ${ring}`, background: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>{ch}</span>
);
const KIDS: { x: number; y: number }[] = [{ x: 560, y: 400 }, { x: 670, y: 480 }, { x: 590, y: 550 }, { x: 960, y: 420 }, { x: 960, y: 540 }, { x: 1290, y: 380 }, { x: 1370, y: 480 }, { x: 1270, y: 570 }];

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const w1 = win(f, 0, L(2) - 4, 10);
  const tTr3 = wf(4, 'three');
  const w2 = win(f, L(2) - 4, tTr3, 10);
  const w3 = win(f, tTr3, L(7) - 4, 10);
  const w4 = win(f, L(7) - 4, undefined, 10);
  const tWh = wf(0, 'the whole');
  const tPc = wf(0, 'a piece');
  const t33 = wf(1, 'thirty three');
  const tBut = wf(1, 'but the answer');
  const t11 = wf(1, 'eleven');
  const tFit = wf(6, 'both fit');
  const tab = ease(f, L(5), 8);
  const tg = wf(8, 'twice');
  return (
    <>
      <TrapCard label={f >= wf(0, 'stopping') ? 'Trap 1: stopping at the whole' : 'Trap 1'} o={w1} />
      <div style={{ opacity: w1 }}>
        <Bar x={300} y={300} h={120} size={64} segs={range(4).map((k) => {
          const pc = k === 3 && f >= tPc;
          return { w: ([6, 7, 9, 11][k] * 1280) / 33, c: pc ? '#fff' : ACC, ink: pc ? C.ink : '#fff', o: ease(f, wf(0, 'trap one'), 8), ring: pc ? ease(f, tPc, 8) : 0, label: k === 3 && f >= t11 ? '11' : undefined };
        })} />
        <Say x={300} y={440} w={900} start={tWh} size={58} weight={900} color={ACC}>the whole<On t={t33}> = 33</On></Say>
        <Say x={1100} y={440} w={502} start={tPc} size={58} weight={900}><span style={{ display: 'block', textAlign: 'right' }}>one piece</span></Say>
        <div style={{ position: 'absolute', left: 300, top: 600, display: 'flex', gap: 130, fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ opacity: ease(f, tBut, 8) }}><Strike t={tBut + 14}>answer: 33</Strike></span>
          <span style={{ opacity: ease(f, t11, 8) }}>answer: 11</span>
        </div>
        <Mk x={1330} y={612} ok start={t11 + 6} size={84} />
      </div>

      <TrapCard label={f >= wf(2, 'always') ? 'Trap 2: always dividing by 2' : 'Trap 2'} o={w2} />
      <div style={{ opacity: w2 }}>
        <div style={{ position: 'absolute', left: 180, top: 250, fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, wf(2, 'always'), 8) }}><Strike t={wf(2, 'count')}>always ÷ 2</Strike></div>
        <Say x={820} y={256} w={900} start={wf(2, 'count')} size={72} weight={900} color={ACC}>count the repeats first</Say>
        {([['corner', wf(3, 'corner'), wf(3, 'in two'), 2], ['box', wf(3, 'box'), wf(3, 'in three'), 3]] as [string, number, number, number][]).map(([n, a, b, k], i) => (
          <div key={n}>
            <div style={{ position: 'absolute', left: 180, top: 430 + i * 190, opacity: ease(f, a, 8), display: 'flex', alignItems: 'center', gap: 34, height: 140 }}>
              {i === 0 ? <Tile ch="a" /> : <span style={{ display: 'inline-block', width: 100, height: 100, boxSizing: 'border-box', border: `6px solid ${SLA}`, borderRadius: 12, background: '#fff' }} />}
              <span style={{ fontSize: 68, fontWeight: 900 }}>each {n}</span>
            </div>
            <Say x={760} y={458 + i * 190} w={600} start={b} size={68} weight={900}>in {k} totals</Say>
            <Say x={1270} y={458 + i * 190} w={500} start={b + 4} size={68} weight={900} color={ACC}>so ÷ {k}</Say>
          </div>
        ))}
      </div>

      <TrapCard label={f >= wf(4, 'hunting') ? "Trap 3: a piece the facts can't give" : 'Trap 3'} o={w3} />
      <div style={{ opacity: w3 }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 340, display: 'flex', justifyContent: 'center', gap: 40, alignItems: 'center', fontSize: 84, fontWeight: 900, opacity: win(f, wf(4, 'hunting'), L(5) - 2) }}>
          one piece = <span style={{ transform: `rotate(${10 * Math.sin((f - L(4)) / 7)}deg)`, display: 'inline-block', color: SLA, fontSize: 130 }}>?</span>
        </div>
        <Say x={960} y={560} w={1500} align="center" start={wf(4, 'the facts')} out={L(5) - 2} size={66} weight={900} color={RED}>the facts can't tell us</Say>
        <div style={{ opacity: tab }}>
          <Run x={180} y={250} size={80} items={[['a+b', wf(5, 'a plus b')], ['=', wf(5, 'is')], ['12', wf(5, 'twelve')]]} />
          <Run x={180} y={360} size={80} items={[['b+c', wf(5, 'b plus c')], ['=', wf(5, 'nine') - 5], ['9', wf(5, 'nine')]]} />
          <Run x={900} y={305} size={80} items={[['a-c', wf(5, 'a is')], ['=', wf(5, 'a is')], ['3', wf(5, 'three'), ACC]]} />
          <Mk x={1310} y={326} ok start={wf(5, 'for sure')} size={76} />
          {([[1, 11, 8, wf(6, 'one')], [5, 7, 4, wf(6, 'five')]] as [number, number, number, number][]).map(([b, a, c, at], i) => (
            <div key={b} style={{ position: 'absolute', left: 180, top: 520 + i * 140, display: 'flex', gap: 70, alignItems: 'center', fontSize: 74, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, at, 8) }}>
              <span style={{ background: SLA, color: '#fff', borderRadius: 20, padding: '0 28px' }}>b = {b}</span>
              <On t={at + 8}>a = {a}</On><On t={at + 12}>c = {c}</On>
            </div>
          ))}
          {[0, 1].map((i) => <Mk key={i} x={1120} y={532 + i * 140} ok start={tFit + i * 6} size={76} />)}
        </div>
      </div>

      <TrapCard label="When NOT to use it" o={w4} color={SLA} />
      <div style={{ opacity: w4 }}>
        <Stage>
          <ellipse cx={780} cy={480} rx={330} ry={176} fill={`${ORA}30`} stroke={ORA} strokeWidth={8} opacity={ease(f, wf(7, 'some kids'), 10)} />
          <ellipse cx={1140} cy={480} rx={330} ry={176} fill={`${BLU}30`} stroke={BLU} strokeWidth={8} opacity={ease(f, wf(7, 'some play piano'), 10)} />
          <clipPath id="soccer"><ellipse cx={780} cy={480} rx={330} ry={176} /></clipPath>
          <ellipse cx={1140} cy={480} rx={330} ry={176} fill="#ddd6ff" clipPath="url(#soccer)" opacity={ease(f, wf(7, 'both'), 10)} />
          {KIDS.map((k, i) => {
            const both = i === 3 || i === 4;
            const at = i < 3 ? wf(7, 'soccer') + i * 4 : both ? wf(7, 'both') + (i - 3) * 4 : wf(7, 'piano') + (i - 5) * 4;
            return (
              <g key={i} opacity={ease(f, at, 8)}>
                <circle cx={k.x} cy={k.y} r={24} fill={both ? VIO : i < 3 ? ORA : BLU} />
                {both && <circle cx={k.x} cy={k.y} r={36} fill="none" stroke={VIO} strokeWidth={6} opacity={ease(f, tg, 8)} />}
              </g>
            );
          })}
        </Stage>
        <Say x={200} y={270} w={300} start={wf(7, 'soccer')} size={60} weight={900} color={ORA}>soccer</Say>
        <Say x={1490} y={270} w={300} start={wf(7, 'piano')} size={60} weight={900} color={BLU}>piano</Say>
        <Tag x={960} y={204} center start={tg} color={VIO} size={52}>counted twice</Tag>
        <Say x={220} y={440} w={230} start={wf(8, 'only once')} size={52} weight={900} color={ORA}>counted once</Say>
        <Say x={1500} y={440} w={250} start={wf(8, 'only once') + 6} size={52} weight={900} color={BLU}>counted once</Say>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 690, textAlign: 'center', fontSize: 72, fontWeight: 900, opacity: win(f, wf(8, "can't"), wf(8, 'use the') - 2) }}><Strike t={wf(8, 'divide')}>just divide</Strike></div>
        <Tag x={960} y={700} center start={wf(8, 'use the')} color={ACC} size={56}>Core Formula: Inclusion–Exclusion</Tag>
      </div>
    </>
  );
};

// ================================================================= TIPS
const Apple: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <svg width={92} height={100} viewBox="0 0 92 100" style={{ opacity: o, flex: 'none' }}>
    <path d="M46 30 C30 14 6 24 8 52 C10 80 30 98 46 90 C62 98 82 80 84 52 C86 24 62 14 46 30 Z" fill="#d9534f" />
    <path d="M46 30 Q46 14 54 6" stroke="#6b4a2b" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const Pear: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <svg width={92} height={100} viewBox="0 0 92 100" style={{ opacity: o, flex: 'none' }}>
    <path d="M46 16 C32 16 32 34 28 46 C22 56 12 62 12 76 C12 92 30 96 46 96 C62 96 80 92 80 76 C80 62 70 56 64 46 C60 34 60 16 46 16 Z" fill="#c3cf3d" />
    <path d="M46 18 Q46 8 54 4" stroke="#6b4a2b" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const o0 = win(f, 0, L(1) - 4);
  const o1 = win(f, L(1) - 4, L(2) - 4);
  const o2 = win(f, L(2) - 4, L(4) - 4);
  const o4 = win(f, L(4) - 4);
  const tPc = wf(0, 'any piece');
  const tRest = wf(0, 'the rest');
  const t5 = wf(1, 'five');
  const fly = ease(f, t5 + 2, 20);
  const tCan = wf(3, 'cancel');
  const tMore = wf(3, 'three more');
  const gone = ease(f, tCan, 14);
  const gone2 = ease(f, tMore - 4, 14);
  const P = [TRI.a, TRI.b, TRI.c];
  const boxes = [[3, '11', 'eleven'], [2, '9', 'nine'], [1, '7', 'seven'], [0, '6', 'six']] as [number, string, string][];
  return (
    <>
      <Say x={960} y={330} w={1200} align="center" start={wf(0, 'three')} out={wf(0, 'the whole') - 6} size={110} weight={900}>3 quick tips</Say>
      <div style={{ opacity: o0 }}>
        <Bar x={460} y={250} h={130} o={ease(f, wf(0, 'the whole'), 8)} segs={range(4).map((k) => ({ w: 245, c: k === 1 && f >= tPc ? '#fff' : ACC, ring: k === 1 ? ease(f, tPc, 8) : 0, o: k === 1 ? 1 : 1 - 0.6 * ease(f, tRest, 8) }))} />
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 520, display: 'flex', justifyContent: 'center', gap: 30, fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <On t={tPc}>piece</On><On t={wf(0, 'is the whole')}>=</On><On t={wf(0, 'is the whole', 2)} color={ACC}>whole</On><On t={wf(0, 'minus')}>−</On><On t={tRest}>the rest</On>
        </div>
      </div>
      <div style={{ opacity: o1 }}>
        <Stage>
          {SIDES.map((s, k) => <line key={k} x1={s.e[0][0]} y1={s.e[0][1]} x2={s.e[1][0]} y2={s.e[1][1]} stroke={k === 1 && f >= wf(1, 'the bottom') ? ACC : C.ink} strokeWidth={k === 1 && f >= wf(1, 'the bottom') ? 16 : 7} />)}
        </Stage>
        {SIDES.map((s, k) => <div key={k} style={{ position: 'absolute', left: s.at[0] - 55, top: s.at[1] - 40, width: 110, textAlign: 'center', fontSize: 72, fontWeight: 900, lineHeight: '80px' }}>{s.n}</div>)}
        {P.map((p, c) => <Corner key={c} p={p} ring={c === 0 && f >= wf(1, 'the top') ? ACC : SLA} sc={1 + 0.14 * pulse(f, wf(1, 'the corners') + c * 6, 26)}>{c === 0 && fly >= 1 ? '5' : 'abc'[c]}</Corner>)}
        <Run x={960} y={220} size={80} items={[['a+b+c', wf(1, 'the corners')], ['=', wf(1, 'fourteen') - 5], ['14', wf(1, 'fourteen')]]} />
        <Run x={960} y={360} size={80} items={[['b+c', wf(1, 'the bottom')], ['=', wf(1, 'nine') - 5], ['9', wf(1, 'nine')]]} />
        <Run x={960} y={520} size={100} items={[['a', wf(1, 'the top')], ['=', wf(1, 'the top')], ['14-9', wf(1, 'corner', 0, 0, 0)], ['=', t5 - 5], ['5', t5, ACC]]} />
        {fly > 0 && fly < 1 && <div style={{ position: 'absolute', left: mix(1500, TRI.a[0], fly) - 40, top: mix(570, TRI.a[1], fly) - 50, width: 80, textAlign: 'center', fontSize: 84, fontWeight: 900, lineHeight: '100px', color: ACC }}>5</div>}
      </div>
      <div style={{ opacity: o2 }}>
        {[0, 1].map((r) => {
          const tA = wf(2, 'three apples', 0, 0, r);
          const nP = r ? 5 : 2;
          const tP = wf(2, r ? 'five pears' : 'two pears');
          const tD = wf(2, r ? 'twenty one' : 'twelve');
          return (
            <div key={r} style={{ position: 'absolute', left: 100, top: 130 + r * 180, width: 1720, height: 160, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 26, opacity: ease(f, tA - 6, 8), display: 'flex', alignItems: 'center', gap: 28, paddingLeft: 40 }}>
              {range(3).map((k) => <Apple key={k} o={ease(f, tA + k * 4, 8) * (1 - 0.85 * gone)} />)}
              <span style={{ width: 24 }} />
              {range(nP).map((k) => <Pear key={k} o={ease(f, tP + k * 4, 8) * (k < 2 ? 1 - 0.85 * gone2 : 1)} />)}
              <span style={{ position: 'absolute', right: 60, fontSize: 88, fontWeight: 900, opacity: ease(f, tD, 8) }}>= ${r ? 21 : 12}</span>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 780, top: 318, width: 366, height: 144, boxSizing: 'border-box', border: `8px solid ${ACC}`, borderRadius: 24, opacity: ease(f, tMore, 8) }} />
        <Run x={300} y={520} size={80} items={[['\\text{3 pears}', wf(3, 'pears')], ['=', wf(3, 'cost')], ['\\$21-\\$12', wf(3, 'cost')], ['=', wf(3, 'nine') - 4], ['\\$9', wf(3, 'nine')]]} />
        <Run x={300} y={650} size={80} items={[['\\text{1 pear}', wf(3, 'one pear')], ['=', wf(3, 'is')], ['\\$9\\div3', wf(3, 'is')], ['=', wf(3, 'three dollars') - 4], ['\\$3', wf(3, 'three dollars'), ACC]]} />
      </div>
      <div style={{ opacity: o4 }}>
        {boxes.map(([k, n, w], i) => <BoxI key={k} k={k} cx={480 + i * 320} by={440} sc={1.5} o={ease(f, wf(4, 'our boxes') + i * 5, 8)} ring={f >= wf(4, w) ? ACC : SLA} label={f >= wf(4, w) ? n : '?'} size={92} />)}
        <div style={{ position: 'absolute', left: 230, top: 440, width: 1460, height: 18, borderRadius: 9, background: SLA, opacity: ease(f, wf(4, 'tip'), 10) }} />
        <Say x={960} y={150} w={1200} align="center" start={wf(4, 'rebuild')} out={wf(4, 'our boxes')} size={76} weight={900}>put the pieces back</Say>
        <Run x={960} y={560} center size={110} items={[...boxes.flatMap(([, n, w], i): [string, number][] => (i ? [['+', wf(4, w) - 4], [n, wf(4, w)]] : [[n, wf(4, w)]])), ['=', wf(4, 'they')], ['33', wf(4, 'thirty three'), OK]]} />
        <Mk x={1570} y={585} ok start={wf(4, 'thirty three') + 6} size={90} />
        <Chime at={wf(4, 'thirty three') + 6} />
      </div>
    </>
  );
};

// ================================================================= SUMMARY
const SUM_SIG = ['totals, but no pieces', 'the totals overlap', 'things only move around'];
const SUM_STEPS = ['write each total as pieces', 'add or compare', 'what repeats or cancels?', 'the whole, or one piece?'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const sigT = [wf(0, 'totals without'), wf(0, 'totals that'), wf(0, 'things')];
  const stepT = [wf(1, 'write'), wf(1, 'add'), wf(1, 'see what'), wf(1, 'then check')];
  const tHook = wf(2, "can't");
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 124, width: 1720, height: 712, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '22px 50px' }}>
        <div style={{ fontSize: 80, fontWeight: 900, color: ACC, lineHeight: 1, ...fadeUp(f, 0, 12) }}>Whole first</div>
        <div style={{ display: 'flex', gap: 50, marginTop: 24 }}>
          {([['SIGNALS', SUM_SIG, sigT, wf(0, 'the signals'), '●'], ['STEPS', SUM_STEPS, stepT, wf(1, 'the steps'), '']] as [string, string[], number[], number, string][]).map(([h, list, t, at, b]) => (
            <div key={h} style={{ flex: 1, ...fadeUp(f, at, 12) }}>
              <div style={{ fontSize: 50, fontWeight: 900, color: SLA, letterSpacing: 3, marginBottom: 6 }}>{h}</div>
              {list.map((s, i) => (
                <div key={i} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.36, whiteSpace: 'nowrap', opacity: ease(f, t[i], 10) }}><span style={{ color: ACC }}>{b || `${i + 1}.`} </span>{s}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
      {/* the signature bars: two totals, one shared piece */}
      <Bar x={150} y={574} h={52} o={ease(f, sigT[1], 10)} segs={[{ w: 300, c: ORA }, { w: 220, c: VIO, ring: pulse(f, stepT[2], 50) }]} />
      <Bar x={456} y={634} h={52} o={ease(f, sigT[1] + 8, 10)} segs={[{ w: 220, c: VIO, ring: pulse(f, stepT[2], 50) }, { w: 260, c: BLU }]} />
      <div style={{ position: 'absolute', left: 150, top: 712, background: C.primarySoft, border: `5px solid ${ACC}`, borderRadius: 24, padding: '4px 36px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, tHook, 10) }}>Can't find the pieces? <On t={wf(2, 'start')}>Start with the whole!</On></div>
      <SignOff start={wf(2, 'keep it')} text="Keep it balanced!" />
    </>
  );
};
