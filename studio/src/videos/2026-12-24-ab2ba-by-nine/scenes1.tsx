import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arrow, Chip, GRN, Label, Pieces, RED, SUC, AMB, VIO } from '../2026-11-15-abcabc-div-88/parts';
import { CHIME, ChoiceRow, QuestionCard, STEP, TICK, Tiles } from './parts';

const TX = 560;
export const pair = (a: number | string, b: number | string) => `(${a},\\ ${b})`;
export const PairChip: React.FC<{ x: number; y: number; a: number; b: number; start: number; color?: string; end?: number }> = ({ x, y, a, b, start, color = VIO, end }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} size={52}>
    <Tex tex={pair(a, b)} size={52} color={color} />
  </Chip>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} w={600} y={190} start={Z(scene, 0, 0.45)} color={GRN} size={72}>
      <Tex tex="\div 9\ ?" size={72} color={GRN} />
    </Chip>
    <Tiles x={TX} y={400} />
    <Arrow x1={TX + 40} y1={620} x2={TX + 5 * STEP - 90} y2={620} color={VIO} t={Z(scene, 0, 0.12)} end={Z(scene, 0, 0.56)} />
    <Arrow x1={TX + 5 * STEP - 90} y1={690} x2={TX + 40} y2={690} color={GRN} t={Z(scene, 0, 0.5)} />
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rg = Object.fromEntries([0, 1, 2, 3, 4].map((i) => [i, { t: Z(scene, 1, 0.45 + 0.1 * i), end: Z(scene, 1, 0.55 + 0.1 * i) + 14 }]));
  return (
    <>
      <div style={{ opacity: ease(f, Z(scene, 1, 0), 14) }}>
        <QuestionCard x={150} y={116} w={1620} size={56} hl9={Z(scene, 2, 0.6)} hlA={Z(scene, 3, 0.35)} hlEq={Z(scene, 3, 0.75)} />
      </div>
      <Tiles x={TX} y={450} rings={rg} />
      <ChoiceRow x={390} y={700} show={(i) => Z(scene, 4, 0.15 + 0.15 * i)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sx = (i: number) => TX + i * STEP + 60;
  const arc = (a: number, b: number, d: number) => `M ${sx(a)} 610 C ${sx(a)} ${610 + d}, ${sx(b)} ${610 + d}, ${sx(b)} 610`;
  const t1 = Z(scene, 0, 0.3), t2 = Z(scene, 0, 0.6), t3 = Z(scene, 0, 0.88);
  const ex = Z(scene, 1, 0.55) - 0;
  const back = Z(scene, 1, 0.97);
  const altP = ease(f, ex, 14) * (1 - ease(f, back, 10));
  return (
    <>
      <QuestionCard x={150} y={116} w={1620} size={56} />
      <Tiles x={TX} y={450} alt={['3', '4', '2', '4', '3']} altP={altP} rings={{ 2: { t: t3, end: t3 + 40 } }} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} fill="none" strokeWidth={9} strokeLinecap="round">
        <path d={arc(0, 4, 190)} stroke={VIO} opacity={ease(f, t1, 16)} />
        <path d={arc(1, 3, 110)} stroke={GRN} opacity={ease(f, t2, 16)} />
      </svg>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={150} y={110} w={1110} size={44} />
    <Tiles x={150} y={400} s={0.8} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1
const Mult: React.FC<{ x: number; v: number; start: number; odd: boolean; fade: number }> = ({ x, v, start, odd, fade }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const bad = odd ? ease(f, fade, 10) : 0;
  const col = bad > 0.5 ? RED : SUC;
  return (
    <div style={{ position: 'absolute', left: x, top: 720, opacity: o * (1 - 0.65 * bad), transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ border: `4px solid ${col}`, color: col, borderRadius: 999, padding: '4px 30px', fontSize: 56, fontWeight: 900, background: '#fff', position: 'relative' }}>
        {v}
        {bad > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', width: `${bad * 100}%`, height: 8, marginTop: -4, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
      </div>
    </div>
  );
};

export const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mp = ease(f, Z(scene, 3, 0.5), 14) * (1 - ease(f, Z(scene, 4, 0), 10));
  return (
    <>
      <Tiles x={780} y={110} plus={ease(f, Z(scene, 0, 0.55), 12)} alt={['9', '9', '2', '9', '9']} altP={mp} />
      <Pieces x={960} w={1700} y={300} size={60} pieces={[{ tex: '9\\ \\text{divides the digit sum}\\ \\Longleftrightarrow\\ 9\\ \\text{divides the number}', t: Z(scene, 1, 0.55), box: GRN }]} />
      <Pieces x={960} w={1700} y={430} size={68} pieces={[{ tex: 'A + B + 2 + B + A', t: Z(scene, 2, 0.2) }, { tex: '= 2A + 2B + 2', t: Z(scene, 2, 0.62) }]} />
      <Chip x={330} y={565} start={Z(scene, 3, 0.1)} color={AMB} size={56}>even</Chip>
      <Pieces x={1040} w={1000} y={555} size={64} pieces={[{ tex: '9+9+2+9+9 = 38', t: Z(scene, 3, 0.55) }]} />
      <Mult x={470} v={9} start={Z(scene, 4, 0.3)} odd fade={Z(scene, 5, 0.12)} />
      <Mult x={680} v={18} start={Z(scene, 4, 0.5)} odd={false} fade={0} />
      <Mult x={920} v={27} start={Z(scene, 4, 0.66)} odd fade={Z(scene, 5, 0.12)} />
      <Mult x={1160} v={36} start={Z(scene, 4, 0.82)} odd={false} fade={0} />
    </>
  );
};

// ============================================================ sol1-list
export const Sol1List: SceneComponent = ({ scene }) => {
  const P1: [number, number][] = [[1, 7], [2, 6], [3, 5], [4, 4], [5, 3], [6, 2], [7, 1], [8, 0]];
  return (
    <>
      <Pieces x={200} y={120} size={64} pieces={[{ tex: '2A + 2B + 2 = 18', t: Z(scene, 0, 0.15) }]} />
      <Pieces x={200} y={235} size={64} pieces={[{ tex: '2A + 2B = 16', t: Z(scene, 0, 0.5) }]} />
      <Pieces x={200} y={350} size={64} pieces={[{ tex: 'A + B = 8', t: Z(scene, 0, 0.8), box: GRN }]} />
      {P1.map(([a, b], i) => (
        <PairChip key={i} x={900 + (i % 4) * 220} y={130 + Math.floor(i / 4) * 100} a={a} b={b} start={Z(scene, 1, 0.25 + 0.075 * i)} />
      ))}
      <Chip x={900} y={340} start={Z(scene, 1, 0.9)} color={SUC} size={56}>8 ways</Chip>
      <PairChip x={900} y={460} a={0} b={8} start={Z(scene, 2, 0.15)} color={RED} />
      <Label x={1130} y={470} size={46} color={RED} start={Z(scene, 2, 0.5)}>{"can't start with 0"}</Label>
      <Pieces x={200} y={500} size={64} pieces={[{ tex: '2A + 2B + 2 = 36', t: Z(scene, 3, 0.1) }]} />
      <Pieces x={200} y={610} size={64} pieces={[{ tex: '2A + 2B = 34', t: Z(scene, 3, 0.45) }]} />
      <Pieces x={200} y={720} size={64} pieces={[{ tex: 'A + B = 17', t: Z(scene, 3, 0.78), box: GRN }]} />
      <PairChip x={900} y={600} a={8} b={9} start={Z(scene, 4, 0.3)} />
      <PairChip x={1120} y={600} a={9} b={8} start={Z(scene, 4, 0.55)} />
      <Chip x={1350} y={600} start={Z(scene, 4, 0.85)} color={SUC} size={52}>2 ways</Chip>
      <Pieces x={1180} w={460} y={700} size={80} pieces={[{ tex: '8 + 2', t: Z(scene, 5, 0.4) }, { tex: '= 10', t: Z(scene, 6, 0.1), box: GRN }]} />
      <Label x={1730} w={260} align="center" y={575} size={46} color={SUC} start={Z(scene, 6, 0.55)}>choice C</Label>
      <Answer x={1730} y={740} value="10" start={Z(scene, 6, 0.6)} chime={CHIME} />
    </>
  );
};
