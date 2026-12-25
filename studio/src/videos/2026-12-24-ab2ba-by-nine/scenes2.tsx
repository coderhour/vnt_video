import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chip, GRN, Label, Mk, Pieces, RED, SUC, AMB, VIO } from '../2026-11-15-abcabc-div-88/parts';
import { CHIME, TICK, Tiles } from './parts';
import { PairChip } from './scenes1';

const TX = 560;

// ============================================================ sol2
const CX = [330, 700, 1200];
const ry = (i: number) => 250 + 60 * (i - 1);
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cell = (i: number, col: number, tex: string, t: number, color?: string, strike?: boolean) => (
    <div key={`${i}-${col}`} style={{ position: 'absolute', left: CX[col] - 150, width: 300, top: ry(i), display: 'flex', justifyContent: 'center', opacity: ease(f, t, 10) }}>
      <div style={{ position: 'relative' }}>
        <Tex tex={tex} size={52} color={color} />
        {strike && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${ease(f, t + 14, 10) * 100}% + 12px)`, height: 7, marginTop: -3, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
      </div>
    </div>
  );
  const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const mid = (ry(1) + ry(7) + 52) / 2 - 36;
  return (
    <>
      <Pieces x={960} w={1700} y={95} size={60} pieces={[{ tex: 'A + B = 8\\ \\text{or}\\ 17', t: Z(scene, 0, 0.3) }]} />
      <Label x={CX[1]} w={300} align="center" y={175} size={48} color={GRN} start={Z(scene, 0, 0.7)}>sum 8</Label>
      <Label x={CX[2]} w={300} align="center" y={175} size={48} color={VIO} start={Z(scene, 0, 0.8)}>sum 17</Label>
      {rows.map((i) => cell(i, 0, `A = ${i}`, Z(scene, 0, 0.45 + 0.05 * i)))}
      {cell(1, 1, 'B = 7', Z(scene, 1, 0.45), GRN)}
      {cell(1, 2, 'B = 16', Z(scene, 1, 0.65), C.muted, true)}
      {[2, 3, 4, 5, 6, 7].map((i) => cell(i, 1, `B = ${8 - i}`, Z(scene, 2, 0.15 + 0.12 * (i - 2)), GRN))}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, Z(scene, 2, 0.85), 12) }} width={1920} height={1080} fill="none">
        <path d={`M 1390 ${ry(1) + 8} Q 1420 ${ry(1) + 8} 1420 ${ry(1) + 40} L 1420 ${mid - 10} Q 1420 ${mid} 1440 ${mid} Q 1420 ${mid} 1420 ${mid + 10} L 1420 ${ry(7) + 20} Q 1420 ${ry(7) + 50} 1390 ${ry(7) + 50}`} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
      </svg>
      <Chip x={1470} y={mid - 34} start={Z(scene, 2, 0.9)} color={SUC} size={52}>7</Chip>
      {cell(8, 1, 'B = 0', Z(scene, 3, 0.25), GRN)}
      {cell(8, 2, 'B = 9', Z(scene, 3, 0.5), VIO)}
      <Chip x={1470} y={ry(8) - 6} start={Z(scene, 3, 0.8)} color={SUC} size={52}>2</Chip>
      {cell(9, 2, 'B = 8', Z(scene, 4, 0.45), VIO)}
      <Chip x={1590} y={ry(9) - 6} start={Z(scene, 4, 0.8)} color={SUC} size={52}>1</Chip>
      <Pieces x={1600} w={500} y={130} size={52} pieces={[{ tex: '7 + 2 + 1 = 10', t: Z(scene, 5, 0.35), box: GRN }]} />
    </>
  );
};

// ============================================================ traps
const CY = [120, 290, 460, 630];
const Card: React.FC<{ i: number; letter: string; v: number; start: number }> = ({ i, letter, v, start }) => {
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
      <Card i={0} letter="A" v={8} start={Z(scene, 0, 0.05)} />
      <Chip x={420} y={cy(0)} start={Z(scene, 0, 0.45)} color={GRN} size={50}><Tex tex="A + B = 8" size={50} color={GRN} /></Chip>
      <Chip x={800} y={cy(0)} start={Z(scene, 0, 0.8)} color={RED} size={50}><Tex tex="A + B = 17" size={50} color={RED} /> missing</Chip>
      <Card i={1} letter="B" v={9} start={Z(scene, 1, 0.05)} />
      <Chip x={420} y={cy(1)} start={Z(scene, 1, 0.45)} color={RED} size={50}><Tex tex="A = 0" size={50} color={RED} /> let in</Chip>
      <Chip x={900} y={cy(1)} start={Z(scene, 1, 0.45)} color={RED} size={50}><Tex tex="A + B = 17" size={50} color={RED} /> missing</Chip>
      <Card i={2} letter="D" v={11} start={Z(scene, 2, 0.05)} />
      <Chip x={420} y={cy(2)} start={Z(scene, 2, 0.3)} color={GRN} size={50}><Tex tex="10 + 1" size={50} color={GRN} /></Chip>
      <Chip x={760} y={cy(2)} start={Z(scene, 2, 0.5)} color={RED} size={50}><Tex tex="08280 = 8{,}280" size={50} color={RED} /></Chip>
      <Chip x={1280} y={cy(2)} start={Z(scene, 2, 0.8)} color={RED} size={50}>only 4 digits</Chip>
      <Card i={3} letter="E" v={20} start={Z(scene, 3, 0.05)} />
      <Chip x={420} y={cy(3)} start={Z(scene, 3, 0.55)} color={RED} size={50}><Tex tex="10 \times 2" size={50} color={RED} /></Chip>
      <PairChip x={800} y={cy(3)} a={1} b={7} start={Z(scene, 4, 0.55)} />
      <PairChip x={1050} y={cy(3)} a={7} b={1} start={Z(scene, 4, 0.78)} />
      <Label x={1300} y={cy(3) + 8} size={44} color={C.muted} start={Z(scene, 4, 0.85)}>both already listed</Label>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Tiles x={TX} y={230} mid="5" />
    <Pieces x={960} w={700} y={470} size={72} pieces={[{ tex: 'A \\neq 0', t: Z(scene, 0, 0.7), box: AMB }]} />
    <Chip x={960} w={900} y={600} start={Z(scene, 1, 0.1)} color={RED} size={64}>A and B different</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Label x={150} y={130} size={56} start={-20}>How many are divisible by 9?</Label>
    <Tiles x={150} y={290} s={0.9} mid="5" />
    <Pieces x={150} y={520} size={60} pieces={[{ tex: 'A \\neq 0', t: -20, box: AMB }]} />
    <Chip x={150} y={640} start={-20} color={RED} size={52}>A and B different</Chip>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mp = ease(f, Z(scene, 0, 0.7), 14);
  const P11: [number, number][] = [[2, 9], [3, 8], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3], [9, 2]];
  return (
    <>
      <Tiles x={780} y={80} mid="5" alt={['9', '9', '5', '9', '9']} altP={mp} />
      <Pieces x={200} y={290} size={64} pieces={[{ tex: '2A + 2B + 5', t: Z(scene, 0, 0.2) }]} />
      <Chip x={700} y={296} start={Z(scene, 0, 0.45)} color={AMB} size={52}>odd</Chip>
      <Chip x={900} y={296} start={Z(scene, 0, 0.8)} color={AMB} size={52}><Tex tex="\le 41" size={52} color={AMB} /></Chip>
      <Chip x={160} y={410} start={Z(scene, 1, 0.5)} color={SUC} size={56}>9</Chip>
      <Chip x={960} y={410} start={Z(scene, 1, 0.8)} color={SUC} size={56}>27</Chip>
      <Pieces x={160} y={500} size={60} pieces={[{ tex: 'A + B = 2', t: Z(scene, 2, 0.25) }]} />
      <Pieces x={290} y={412} size={52} pieces={[{ tex: '2A + 2B = 4', t: Z(scene, 2, 0) }]} />
      <PairChip x={160} y={600} a={1} b={1} start={Z(scene, 2, 0.35)} color={RED} />
      <Label x={160} y={690} size={44} color={RED} start={Z(scene, 2, 0.5)}>equal</Label>
      <PairChip x={420} y={600} a={2} b={0} start={Z(scene, 2, 0.7)} color={SUC} />
      <Mk x={630} y={604} ok start={Z(scene, 2, 0.75)} />
      <Chip x={720} y={600} start={Z(scene, 2, 0.92)} color={SUC} size={52}>1 way</Chip>
      <Pieces x={960} y={500} size={60} pieces={[{ tex: 'A + B = 11', t: Z(scene, 3, 0.25) }]} />
      <Pieces x={1120} y={412} size={52} pieces={[{ tex: '2A + 2B = 22', t: Z(scene, 3, 0) }]} />
      {P11.map(([a, b], i) => (
        <PairChip key={i} x={960 + (i % 4) * 225} y={590 + Math.floor(i / 4) * 98} a={a} b={b} start={Z(scene, 3, 0.3 + 0.04 * i)} />
      ))}
      <Label x={960} y={785} size={44} color={C.muted} start={Z(scene, 3, 0.62)}>11 is odd: never equal</Label>
      <Chip x={1560} y={505} start={Z(scene, 3, 0.9)} color={SUC} size={52}>8 ways</Chip>
      <Pieces x={160} y={760} size={72} pieces={[{ tex: '1 + 8', t: Z(scene, 4, 0.4) }, { tex: '= 9', t: Z(scene, 5, 0.1), box: GRN }]} />
      <Answer x={1700} y={330} value="9" start={Z(scene, 5, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tiles x={TX} y={130} plus={ease(f, Z(scene, 0, 0.45), 12)} />
      <Pieces x={960} w={1700} y={420} size={56} pieces={[{ tex: 'A + B = 8:\\ (1,7),\\ (2,6),\\ \\ldots,\\ (8,0)', t: Z(scene, 1, 0.25) }]} />
      <Pieces x={960} w={1700} y={540} size={56} pieces={[{ tex: 'A + B = 17:\\ (8,9),\\ (9,8)', t: Z(scene, 1, 0.65) }]} />
      <SignOff start={Z(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};
