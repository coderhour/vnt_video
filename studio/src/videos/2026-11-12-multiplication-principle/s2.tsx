import { useCurrentFrame } from 'remotion';
import { fadeUp } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, Ans, BLU, BOX, boxX, Chime, Chips, F, GRN, Icon, Mk, QCard, ROSE, Row, SLATE, SLOT, Say, Slots, TEAL, TICK, Tag, TextAt, VIO, cl, tg, tm, tn, tp, tr, type ChipSt, type TileSt } from './parts';

const D = (s: string): TileSt[] => s.split('').map((d) => ({ d }));
const LAB4 = ['1st', '2nd', '3rd', '4th'];
const X0 = 300;
const Y0 = 505;

// ============================================================ Figure E1: Nora
const E1Fig: React.FC<{ t0?: number[] }> = ({ t0 = [-99, -99, -99] }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <TextAt x={140} y={160} text="Nora" size={64} anchor="start" />
      {[0, 1, 2].map((r) => <Icon key={r} kind="shirt" x={200} y={260 + r * 120} size={90} color={BLU} v={r} o={F(f, t0[0] + r * 4, 10)} />)}
      {[0, 1, 2, 3].map((r) => <Icon key={r} kind="pants" x={360} y={260 + r * 120} size={90} color={VIO} v={r} o={F(f, t0[1] + r * 4, 10)} />)}
      {[0, 1].map((r) => <Icon key={r} kind="hat" x={520} y={260 + r * 120} size={90} color={AMB} v={r * 2} o={F(f, t0[2] + r * 4, 10)} />)}
    </Stage>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const f = useCurrentFrame();
  return (
    <>
      <E1Fig t0={[t(0, 0.3), t(0, 0.55), t(0, 0.8)]} />
      <Say x={900} y={170} w={980} size={40} start={t(1, 0.05)}>
        An outfit = <span style={{ color: BLU }}>1 shirt</span> + <span style={{ color: VIO }}>1 pants</span> + <span style={{ color: AMB }}>(1 hat or no hat)</span>
      </Say>
      <div style={{ position: 'absolute', left: 1180, top: 330, fontSize: 130, fontWeight: 900, color: GRN, ...fadeUp(f, t(1, 0.7)) }}>? outfits</div>
    </>
  );
};

const RedRow: React.FC<{ y: number; tex: string; note: string; start: number; out?: number }> = ({ y, tex, note, start, out }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1035, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={64} />
      <span style={{ display: 'inline-flex', width: 54, height: 54, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 38, fontWeight: 900, alignItems: 'center', justifyContent: 'center' }}>✕</span>
      <span style={{ fontSize: 38, fontWeight: 800, color: C.red, marginLeft: 16 }}>{note}</span>
    </div>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const noHat = F(f, t(1, 0.55), 12);
  const two = f >= t(1, 0.25) && f < t(1, 0.7);
  const hit = t(2, 0.82);
  return (
    <>
      <Chime at={t(2, 0.96)} />
      <E1Fig />
      <Stage>
        <g opacity={noHat}>
          <circle cx={520} cy={500} r={46} fill="none" stroke={AMB} strokeWidth={6} strokeDasharray="12 9" />
          <TextAt x={520} y={575} text="no hat" color={AMB} size={40} />
        </g>
      </Stage>
      <Slots
        x0={1035}
        y0={430}
        labels={['shirt', 'pants', 'hat']}
        boxO={[F(f, t(0, 0.1), 10), F(f, t(0, 0.2), 10), F(f, t(0, 0.3), 10)]}
        count={[f >= t(0, 0.59) ? '3' : null, f >= t(0, 0.85) ? '4' : null, f >= t(1, 0.7) ? '3' : two ? '2' : null]}
        struck={[0, 0, F(f, t(1, 0.5), 8) * (f < t(1, 0.7) ? 1 : 0)]}
        times={F(f, t(2), 10)}
      />
      <Row x={1035} y={640} tex={`${tm('3')} \\times ${tn('4')} = 12`} size={64} start={t(2, 0.3)} out={t(3)} />
      <Row x={1035} y={730} tex={`12 \\times ${tp('3')} = ${tg('36')}`} size={64} start={t(2, 0.6)} out={t(3)} />
      <Ans x={1770} y={470} value="36" hit={hit} size={200} />
      <Confetti x={1770} y={470} start={hit + 4} seed={5} />
      <RedRow y={640} tex="3 \times 4 \times 2 = 24" note="forgot no hat" start={t(3, 0.12)} />
      <RedRow y={730} tex="3 \times 4 = 12" note="no hats" start={t(3, 0.58)} />
    </>
  );
};

// ============================================================ Figure E2: the lock code
const QUESTION2 = (n: number, f: number, t2: number) => (
  <QCard>
    A lock code has 4 digits, each from 1 to 4.{' '}
    <span style={{ opacity: F(f, t2, 10) }}>No two digits next to each other can be the same. How many codes are possible?</span>
  </QCard>
);
void QUESTION2;
const CH2 = ['24', '81', '108', '144', '256'];

const Question2: React.FC<{ t2: number }> = ({ t2 }) => {
  const f = useCurrentFrame();
  return (
    <QCard>
      A lock code has 4 digits, each from 1 to 4.{' '}
      <span style={{ opacity: F(f, t2, 10) }}>No two digits next to each other can be the same. How many codes are possible?</span>
    </QCard>
  );
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Question2 t2={t(1, 0)} />
      <Slots x0={X0} y0={Y0} labels={LAB4} boxO={[1, 1, 1, 1].map((_, i) => F(f, t(0, 0.2 + i * 0.12), 10))} tiles={[0, 1, 2, 3].map(() => D('1234'))} tileCols={2} tileO={[0, 1, 2, 3].map((i) => F(f, t(0, 0.5 + i * 0.1), 10))} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: boxX(X0, i) + BOX, width: 40, top: Y0 - 62, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.red, opacity: F(f, t(1, 0.4 + i * 0.12), 8) }}>≠</div>
      ))}
      <Chips x={300} y={292} items={CH2.map((l, i): ChipSt => ({ label: l, start: t(2, 0.35 + i * 0.1) }))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Question2 t2={0} />
    <Slots x0={X0} y0={Y0} labels={LAB4} tiles={[0, 1, 2, 3].map(() => D('1234'))} tileCols={2} />
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ position: 'absolute', left: boxX(X0, i) + BOX, width: 40, top: Y0 - 62, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.red }}>≠</div>
    ))}
    <Chips x={300} y={292} items={CH2.map((l): ChipSt => ({ label: l, start: -99 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const sw = t(3, 0.5); // sample switches
  const B = f >= sw;
  const fine = f >= t(6, 0.45) && f < t(7);
  const sample = fine ? ['1', '2', '1', '2'] : B ? ['1', '4', '1', '3'] : ['2', f >= t(1, 0.75) ? '3' : '_', f >= t(2, 0.85) ? '2' : '_', '_'];
  if (!B && f >= t(3, 0.1)) sample[3] = '?';
  // greyed digit per box
  const greyA = [null, f >= t(1, 0.3) ? '2' : null, f >= t(2, 0.2) ? '3' : null, f >= t(3, 0.05) ? '2' : null];
  const greyB = [null, '1', '4', '1'];
  const grey = fine ? [null, '1', '2', '1'] : B ? greyB : greyA;
  const ring = [null, null, !B && f >= t(2, 0.5) ? '2' : null, null];
  const tiles = [0, 1, 2, 3].map((i) =>
    '1234'.split('').map((d): TileSt => ({ d, st: grey[i] === d ? 'off' : ring[i] === d ? 'ring' : 'on' })),
  );
  const tO = [0, 1, 2, 3].map((i) => (i === 0 ? 1 : 0.3 + 0.7 * F(f, t(i, 0.05), 10)));
  const cnt = [f >= t(0, 0.35) ? '4' : null, f >= t(1, 0.5) ? '3' : null, f >= t(2, 0.75) ? '3' : null, f >= t(3, 0.15) ? '3' : null];
  const glow = B ? [0, 1, 1, 1].map((v) => v * F(f, sw + 10, 10) * (1 - F(f, sw + 60, 12)) ) : [0, 0, 0, 0];
  const hit = t(4, 0.84);
  const chips: ChipSt[] = CH2.map((l, i) => ({
    label: l,
    start: -99,
    right: i === 2 ? hit : undefined,
    dim: [t(6, 0.5), t(7, 0.3), -1, t(7, 0.2), t(5, 0.5)][i] === -1 ? undefined : [t(6, 0.5), t(7, 0.65), 0, t(7, 0.2), t(5, 0.5)][i],
  }));
  const wrong = (y: number, tex: string, start: number, out: number) => <Row x={1130} y={y} tex={tr(tex)} size={64} start={start} out={out} />;
  return (
    <>
      <Chime at={t(4, 0.96)} />
      <QCard>
        A lock code has 4 digits, each from 1 to 4. No two digits next to each other can be the same. How many codes are possible?
      </QCard>
      <Chips x={300} y={292} items={chips} />
      <div style={{ position: 'absolute', left: 60, width: 230, top: 388, textAlign: 'right', fontSize: 34, fontWeight: 800, color: C.muted }}>sample code</div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: boxX(X0, i), width: BOX, top: 366, textAlign: 'center', fontSize: 72, fontWeight: 900, color: sample[i] === '_' || sample[i] === '?' ? C.line : SLOT[i], opacity: F(f, t(0, 0.6), 8) }}>
          {sample[i] === '?' ? '_' : sample[i]}
        </div>
      ))}
      <Mk x={boxX(X0, 3) + BOX + 20} y={385} ok start={t(6, 0.55)} out={t(7)} />
      <Slots x0={X0} y0={Y0} labels={LAB4} count={cnt} glow={glow} tiles={tiles} tileCols={2} tileO={tO} times={F(f, t(4), 10)} />
      <Say x={boxX(X0, 2) - 10} y={800} size={36} color={C.green} start={t(2, 0.5)} out={t(3, 0.45)} w={420}>can match the 1st!</Say>
      <Tag x={1130} y={730} color={VIO} outline size={38} start={t(3, 0.6)} out={t(4)}>which changes, how many doesn't</Tag>
      <Row x={1130} y={440} tex={`${tm('4')} \\times ${tn('3')} = 12`} size={64} start={t(4, 0.2)} out={t(5)} />
      <Row x={1130} y={530} tex={`12 \\times ${tp('3')} = 36`} size={64} start={t(4, 0.45)} out={t(5)} />
      <Row x={1130} y={620} tex={`36 \\times ${cl(TEAL, '3')} = ${tg('108')}`} size={64} start={t(4, 0.7)} out={t(5)} />
      <Ans x={1760} y={740} value="108" hit={hit} size={190} fs={0.4} out={t(5)} />
      <Confetti x={1760} y={740} start={hit + 4} seed={7} />
      {wrong(440, '4 \\times 4 \\times 4 \\times 4 = 256', t(5, 0.4), t(6))}
      {wrong(440, '4 \\times 3 \\times 2 \\times 1 = 24', t(6, 0.4), t(7))}
      {wrong(440, '4 \\times 4 \\times 3 \\times 3 = 144', t(7, 0.2), 99999)}
      {wrong(530, '3 \\times 3 \\times 3 \\times 3 = 81', t(7, 0.65), 99999)}
    </>
  );
};

// ============================================================ Figure E3: picky slots
const CH3 = ['1008', '1120', '1232', '1400', '2500'];
const Question3: React.FC<{ out?: number }> = () => (
  <QCard>Count the odd four-digit numbers greater than 5000. Their four digits must all be different. How many are there?</QCard>
);

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Question3 />
      <Slots x0={X0} y0={Y0} labels={LAB4} boxO={[0, 1, 2, 3].map((i) => F(f, t(0, 0.4 + i * 0.12), 10))} />
      <Tag x={1100} y={540} color={VIO} size={44} start={t(1, 0.5)}>4 different digits</Tag>
      <Chips x={300} y={292} items={CH3.map((l, i): ChipSt => ({ label: l, start: t(2, 0.35 + i * 0.1) }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Question3 />
    <Slots x0={X0} y0={Y0} labels={LAB4} />
    <Chips x={300} y={292} items={CH3.map((l): ChipSt => ({ label: l, start: -99 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </>
);

const tilePos = (x0: number, y0: number, n: number, i: number): Pt => {
  const w = 3 * 52 + 12;
  void n;
  return [x0 + BOX / 2 - w / 2 + (i % 3) * 58 + 26, y0 + BOX + 16 + Math.floor(i / 3) * 58 + 26];
};

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const split = F(f, t(4, 0.4), 22); // 0..1: one board -> two cases
  const xa = X0 + (110 - X0) * split;
  const y0 = Y0 + (330 - Y0) * split;
  const xb = 1030;
  const slide = F(f, t(10, 0.2), 24);
  const hit = t(10, 0.8);
  // ---- phase A tiles
  const swap = f >= t(3, 0.2) && f < t(3, 0.85);
  const flick = swap && Math.floor((f - t(3, 0.25)) / 14) % 2 === 0 && f >= t(3, 0.25);
  const odd = f >= t(2, 0.0);
  const amber = f >= t(2, 0.15) && f < t(4, 0.4);
  const caseA = f >= t(5, 0.3);
  const tb1: TileSt[] = caseA
    ? [{ d: '5' }, { d: '7', st: f >= t(5, 0.65) ? 'ring' : 'on' }, { d: '9' }]
    : '56789'.split('').map((d): TileSt => ({ d, st: amber && '579'.includes(d) ? 'amber' : swap && flick && d === '7' ? 'off' : 'on' }));
  const tb4: TileSt[] = '13579'.split('').map((d): TileSt => ({ d, st: caseA && d === '7' && f >= t(5, 0.7) ? 'off' : amber && '579'.includes(d) ? 'amber' : 'on' }));
  void odd;
  const cA1 = caseA ? (f >= t(5, 0.5) ? '3' : null) : swap && flick ? '4' : f >= t(0, 0.9) ? '5' : null;
  const cA4 = caseA ? (f >= t(5, 0.85) ? '4' : null) : f >= t(1, 0.85) ? '5' : null;
  const c1color = swap && flick ? C.red : undefined;
  const bdg: (string | null)[] = f >= t(4, 0.35) ? [null, null, null, null] : swap ? [ '②', null, null, '①'] : ['①', null, null, '②'];
  const boxOA = [F(f, t(0, 0.2), 8), 1, 1, F(f, t(1, 0.2), 8)];
  const dimA = (f: number, i: number) => (f < 0 ? 0 : i);
  void dimA;
  const arcs: [number, number][] = [[0, 0], [2, 4], [4, 3]];
  void arcs;
  // arcs: tile 5 (box1 idx0 <-> box4 idx2), tile 7 (box1 idx2 <-> box4 idx3), tile 9 (box1 idx4 <-> box4 idx4)
  const pairs: [number, number][] = [[0, 2], [2, 3], [4, 4]];
  const arcO = F(f, t(2, 0.3), 10) * (1 - F(f, t(4, 0.2), 10));
  const frameO = split;
  const rowA = (y: number, tex: string, s: number, x = 130) => <Row x={x} y={y} tex={tex} size={52} start={s} out={t(10, 0.3)} />;
  // phase B (case 2) board
  const tbB1: TileSt[] = D('68');
  const tbB4: TileSt[] = D('13579');
  return (
    <>
      <Chime at={t(10, 0.96)} />
      <Say x={300} y={130} w={1300} size={40} color={C.muted} start={0} out={t(4)}>odd · greater than 5000 · 4 different digits</Say>
      {/* case frames + titles */}
      <div style={{ position: 'absolute', inset: 0, opacity: frameO * (1 - slide), transform: 'none' }}>
        <div style={{ position: 'absolute', left: 80 + 380 * slide, top: 185, width: 780, height: 650, borderRadius: 34, border: `7px solid ${ROSE}`, background: 'rgba(230,73,128,0.05)' }} />
        <div style={{ position: 'absolute', left: 1000 - 380 * slide, top: 185, width: 780, height: 650, borderRadius: 34, border: `7px solid ${SLATE}`, background: 'rgba(71,85,105,0.05)' }} />
        <Tag x={110 + 380 * slide} y={198} color={ROSE} size={42} start={t(4, 0.5)}>Case 1</Tag>
        <Tag x={1030 - 380 * slide} y={198} color={SLATE} size={42} start={t(4, 0.5)}>Case 2</Tag>
      </div>
      <Tag x={960} y={118} center outline color={C.ink} size={40} start={t(4, 0.55)} out={t(10, 0.2)}>separate cases → add</Tag>
      {/* arcs between equal tiles */}
      <Stage>
        <g opacity={arcO}>
          {pairs.map(([a, b], i) => {
            const p = tilePos(X0, Y0, 5, a);
            const q = tilePos(boxX(X0, 3), Y0, 5, b);
            return <path key={i} d={`M ${p[0]} ${p[1] + 22} Q ${(p[0] + q[0]) / 2} ${Math.max(p[1], q[1]) + 150} ${q[0]} ${q[1] + 22}`} fill="none" stroke={AMB} strokeWidth={4} />;
          })}
        </g>
      </Stage>
      <Tag x={1100} y={545} color={AMB} size={42} start={t(2, 0.7)} out={t(3, 0.45)}>! count changes</Tag>
      <Tag x={1100} y={545} color={C.red} size={42} start={t(3, 0.55)} out={t(4, 0.3)}>still depends</Tag>
      {/* board A: phase A, then Case 1 */}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - slide, transform: `translateX(${380 * slide}px)` }}>
        <Slots
          x0={xa}
          y0={y0}
          labels={LAB4}
          boxO={boxOA}
          labelO={[1, 1, 1, 1]}
          count={[cA1, f >= t(6, 0.55) ? '8' : null, f >= t(6, 0.85) ? '7' : null, cA4]}
          countColor={[c1color, undefined, undefined, undefined]}
          badges={bdg}
          tiles={[f >= t(0, 0.35) ? tb1 : null, null, null, f >= t(1, 0.35) ? tb4 : null]}
          tileCols={3}
          notes={[null, '10 - 2 = 8', '10 - 3 = 7', null]}
          noteO={[0, F(f, t(6, 0.45), 10), F(f, t(6, 0.8), 10), 0]}
          times={F(f, t(7, 0.0), 10)}
        />
        {rowA(630, `${tm('3')} \\times ${cl(TEAL, '4')} = 12`, t(7, 0.12))}
        {rowA(692, `12 \\times ${tn('8')} = 96`, t(7, 0.45))}
        {rowA(754, `96 \\times ${tp('7')} = ${tg('672')}`, t(7, 0.75))}
      </div>
      {/* board B: Case 2 */}
      <div style={{ position: 'absolute', inset: 0, opacity: F(f, t(4, 0.45), 12) * (1 - slide), transform: `translateX(${-380 * slide}px)` }}>
        <Slots
          x0={xb}
          y0={330}
          labels={LAB4}
          count={[f >= t(8, 0.5) ? '2' : null, f >= t(8, 0.95) ? '8' : null, f >= t(8, 0.97) ? '7' : null, f >= t(8, 0.8) ? '5' : null]}
          tiles={[f >= t(8, 0.35) ? tbB1 : null, null, null, f >= t(8, 0.65) ? tbB4 : null]}
          notes={[null, '10 - 2 = 8', '10 - 3 = 7', null]}
          noteO={[0, F(f, t(8, 0.95), 10), F(f, t(8, 0.97), 10), 0]}
          times={F(f, t(9, 0.0), 10)}
        />
        {rowA(630, `${tm('2')} \\times ${cl(TEAL, '5')} = 10`, t(9, 0.12), 1050)}
        {rowA(692, `10 \\times ${tn('8')} = 80`, t(9, 0.45), 1050)}
        {rowA(754, `80 \\times ${tp('7')} = ${tg('560')}`, t(9, 0.75), 1050)}
      </div>
      {/* the sum */}
      <Row x={760} y={430} center w={1100} size={110} tex={`{\\color{${ROSE}}672} + {\\color{${SLATE}}560} =`} start={t(10, 0.4)} out={t(11)} />
      <Ans x={1400} y={500} value="1232" hit={hit} size={300} fs={0.34} out={t(11)} />
      <Confetti x={1400} y={500} start={hit + 4} seed={11} />
      <Chips
        x={300}
        y={292}
        items={CH3.map((l, i): ChipSt => ({ label: l, start: t(10, 0.45), right: i === 2 ? hit : undefined, dim: [t(12, 0.85), t(11, 0.8), undefined, t(11, 0.35), t(12, 0.3)][i] }))}
      />
      <Row x={960} y={450} center size={60} tex={tr('5 \\times 5 \\times 8 \\times 7 = 1400')} start={t(11, 0.12)} out={t(12)} />
      <Row x={960} y={540} center size={60} tex={tr('5 \\times 4 \\times 8 \\times 7 = 1120')} start={t(11, 0.6)} out={t(12)} />
      <Row x={960} y={450} center size={60} tex={tr('5 \\times 10 \\times 10 \\times 5 = 2500')} start={t(12, 0.12)} />
      <Row x={960} y={540} center size={60} tex={tr('5\\_\\_\\_:\\ 1 \\times 4 \\times 8 \\times 7 = 224')} start={t(12, 0.55)} />
      <Row x={960} y={630} center size={60} tex={tr('1232 - 224 = 1008')} start={t(12, 0.8)} />
    </>
  );
};
