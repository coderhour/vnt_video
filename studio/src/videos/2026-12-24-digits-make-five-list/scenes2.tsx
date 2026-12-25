import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chip, Label, Pieces } from '../2026-11-15-abcabc-div-88/parts';
import { AMB, AnsPill, BLU, Card, Dots, GRN, RED, Seat, SUC, TICK, VIO } from './parts';

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const col = (cx: number, blk: string, sum: number, n: number, eq: string, li: number, color: string) => (
    <>
      <Chip x={cx} w={600} y={180} start={Z(scene, li, 0.2)} color={color} size={72}><Tex tex={blk} size={72} color={color} /></Chip>
      <Label x={cx} w={760} align="center" y={300} size={46} color={C.ink} start={Z(scene, li, 0.45)}>last two digits add to {sum}</Label>
      <Chip x={cx} w={600} y={385} start={Z(scene, li, 0.6)} color={SUC} size={56}>{n} numbers</Chip>
      <Pieces x={cx} w={760} y={490} size={72} pieces={[{ tex: eq, t: Z(scene, li, 0.85), box: SUC }]} />
    </>
  );
  return (
    <>
      <Label x={960} w={1200} align="center" y={125} size={42} color={C.muted} start={Z(scene, 0, 0.5)}>blocks: by the first two digits</Label>
      {col(520, '1\\ 0\\ \\_\\ \\_', 4, 5, '21 + 5 = 26', 1, VIO)}
      {col(1400, '1\\ 1\\ \\_\\ \\_', 3, 4, '26 + 4 = 30', 2, BLU)}
      <Label x={1400} w={760} align="center" y={600} size={46} color={BLU} start={Z(scene, 3, 0.25)}>the LAST number in the block</Label>
      <Pieces x={1400} w={760} y={665} size={90} gap={22} pieces={[
        { tex: '1', t: Z(scene, 3, 0.1) }, { tex: '1', t: Z(scene, 3, 0.1) },
        { tex: '3', t: Z(scene, 3, 0.62), box: AMB }, { tex: '0', t: Z(scene, 3, 0.9), box: AMB },
      ]} />
      <AnsPill x={820} w={300} y={640} value="1130" start={Z(scene, 4, 0.85)} />
      <Label x={820} w={700} align="center" y={775} size={44} color={SUC} start={Z(scene, 4, 0.7)} end={Z(scene, 5, 0.3)}>same as Solution 1</Label>
      <Chip x={150} y={780} start={Z(scene, 5, 0.5)} color={VIO} size={48}>long list, one spot: skip blocks</Chip>
    </>
  );
};

// ============================================================ traps
const CY = [135, 300, 465, 630];
const TCard: React.FC<{ i: number; letter: string; v: number; start: number }> = ({ i, letter, v, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 150, top: CY[i], width: 1620, height: 150, boxSizing: 'border-box', background: C.card, border: `4px solid ${C.line}`, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: o, display: 'flex', alignItems: 'center', paddingLeft: 36, fontSize: 64, fontWeight: 900, color: RED }}>
      <span style={{ color: C.muted, fontSize: 46, marginRight: 14 }}>{letter}</span>{v}
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const cy = (i: number) => CY[i] + 38;
  return (
    <>
      <TCard i={0} letter="B" v={1121} start={Z(scene, 0, 0.05)} />
      <Chip x={500} y={cy(0)} start={Z(scene, 0, 0.4)} color={RED} size={50}>place 29</Chip>
      <Chip x={820} y={cy(0)} start={Z(scene, 0, 0.7)} color={RED} size={50}>one step too early</Chip>
      <TCard i={1} letter="D" v={1202} start={Z(scene, 1, 0.05)} />
      <Chip x={500} y={cy(1)} start={Z(scene, 1, 0.4)} color={RED} size={50}>place 31</Chip>
      <Chip x={820} y={cy(1)} start={Z(scene, 1, 0.7)} color={RED} size={50}>one step too late</Chip>
      <TCard i={2} letter="A" v={1022} start={Z(scene, 2, 0.05)} />
      <Chip x={500} y={cy(2)} start={Z(scene, 2, 0.45)} color={RED} size={50}>counts 21, not 15</Chip>
      <Chip x={1010} y={cy(2)} start={Z(scene, 3, 0.3)} color={RED} size={50}><Tex tex="014 = 14" size={50} color={RED} /></Chip>
      <Label x={1360} y={cy(2) + 8} size={44} color={C.muted} start={Z(scene, 3, 0.65)}>already counted</Label>
      <TCard i={3} letter="E" v={1310} start={Z(scene, 4, 0.05)} />
      <Chip x={500} y={cy(3)} start={Z(scene, 4, 0.5)} color={RED} size={50}>forgot the five 2-digit numbers</Chip>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seats = [['4', 0.15], ['13', 0.35], ['22', 0.55]] as const;
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 135, width: 1620, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: 56, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, Z(scene, 0, 0), 12) }}>
        A new list holds every positive whole number whose digits add up to 4.
        <span style={{ opacity: ease(f, Z(scene, 1, 0), 12) }}> It starts 4, 13, 22, … What is the 20th number?</span>
      </div>
      {seats.map(([v, t], i) => (
        <Seat key={v} x={150 + i * 215} y={480} w={170} fs={54} n={i + 1} v={v} t={Z(scene, 1, t)} />
      ))}
      <Dots x={830} y={485} start={Z(scene, 1, 0.65)} />
      <Seat x={1000} y={480} w={170} fs={54} n={20} q qt={Z(scene, 1, 0.8)} ring={VIO} ringT={Z(scene, 1, 0.82)} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 150, top: 160, width: 1110, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      A new list holds every positive whole number whose digits add up to 4. It starts 4, 13, 22, … What is the 20th number?
    </div>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <>
    <Card x={150} y={140} w={130} h={82} fs={46} v="4" start={Z(scene, 0, 0.12)} />
    {['13', '22', '31', '40'].map((v, i) => (
      <Card key={v} x={300 + i * 150} y={140} w={130} h={82} fs={46} v={v} start={Z(scene, 0, 0.4 + 0.1 * i)} />
    ))}
    <Chip x={950} y={145} start={Z(scene, 0, 0.9)} color={SUC} size={50}>total 5</Chip>
    <Pieces x={150} y={270} size={64} pieces={[{ tex: '4 + 3 + 2 + 1 = 10', t: Z(scene, 1, 0.35), box: SUC }]} />
    <Chip x={950} y={280} start={Z(scene, 1, 0.85)} color={SUC} solid size={50}>total 15</Chip>
    {['1003', '1012', '1021', '1030'].map((v, i) => (
      <Seat key={v} x={150 + i * 190} y={470} w={165} fs={48} n={16 + i} v={v} t={Z(scene, 2, 0.35 + 0.18 * i)} o={ease(f, Z(scene, 2, 0.05), 10)} />
    ))}
    <Seat x={150 + 4 * 190} y={470} w={165} fs={48} n={20} q qt={Z(scene, 3, 0.25)} ring={AMB} ringT={Z(scene, 3, 0.25)} v="1102" t={Z(scene, 4, 0.2)} o={ease(f, Z(scene, 2, 0.05), 10)} />
    <AnsPill x={1500} w={440} y={460} value="1102" start={Z(scene, 4, 0.8)} />
  </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <>
    {[['1 digit: 1', GRN], ['2 digits: 5', VIO], ['3 digits: 15', AMB]].map(([l, c], i) => (
      <Chip key={l} x={150} y={145 + i * 120} start={Z(scene, 0, 0.3 + 0.12 * i)} color={c} size={52}>{l}</Chip>
    ))}
    <Chip x={900} y={145} start={Z(scene, 0, 0.7)} end={Z(scene, 1, 0.25)} color={BLU} size={52}>10 _ _ : 5</Chip>
    <Chip x={900} y={145} start={Z(scene, 1, 0.25)} color={C.muted} size={52} style={{ opacity: 0.5 }}>10 _ _ : 5</Chip>
    <Label x={1320} y={155} size={44} color={C.muted} start={Z(scene, 1, 0.3)}>skip it</Label>
    <Chip x={900} y={265} start={Z(scene, 0, 0.85)} color={BLU} size={52}>11 _ _ : 4</Chip>
    <Label x={1320} y={275} size={44} color={BLU} start={Z(scene, 1, 0.65)}>list the last few</Label>
    <Seat x={910} y={520} w={170} fs={54} n={31} q qt={Z(scene, 2, 0.05)} ring={VIO} ringT={Z(scene, 2, 0.1)} o={ease(f, Z(scene, 2, 0), 10)} />
    <SignOff start={Z(scene, 2, 0.55)} text="Keep on counting!" />
  </>
  );
};
export { RED };
