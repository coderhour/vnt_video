import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, Bar, Card, Chip, ChoiceRow, FR2, G, L, Lbl, P, QCard, RED, Safe, SumRow, THIRDS, TICK, TexRow, tcol, win, COL } from './parts';

const COND = '\;x>1,\\ y>1,\\ z>1,\\quad x+2y+3z=19';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = pop(f, L(scene, 0, 0.25), 30);
  const strike = ease(f, L(scene, 0, 0.85), 14);
  return (
    <>
      <TexRow x={960} y={135} w={1400} tex={'x+2y+3z=19,\\quad x,y,z>1'} size={60} start={-999} />
      <SumRow cx={960} y={260} size={62} />
      <div style={{ position: 'absolute', left: 1660, top: 262, transform: `scale(${s})`, background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '4px 30px', fontSize: 64, fontWeight: 900 }}>
        52?
        <div style={{ position: 'absolute', left: 14, top: 44, height: 8, width: `${strike * 90}%`, background: RED, borderRadius: 4, transform: 'rotate(-8deg)', transformOrigin: 'left' }} />
      </div>
      <Bar w={THIRDS} start={L(scene, 1, 0.1)} />
      <Lbl x={960} y={680} w={1000} align="center" size={56} start={L(scene, 1, 0.3)} color={C.ink}>budget = 19</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [0.14, 0.34, 0.54, 0.72, 0.9].map((t) => L(scene, 4, t));
  return (
    <>
      <QCard x={110} y={110} w={1700} size={64} hlCond={L(scene, 1, 0.3)} hl={[L(scene, 2, 0.1), L(scene, 2, 0.55), L(scene, 3, 0.1)]} />
      <ChoiceRow y={560} start={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = ease(f, L(scene, 1, 0.3), 30);
  return (
    <>
      <TexRow x={960} y={150} w={1000} tex={'x+2y+3z=19'} size={76} box={C.violet} start={L(scene, 0, 0.1)} />
      <Chip x={1510} y={160} start={L(scene, 0, 0.25)} color={C.violet} solid size={46}>fixed</Chip>
      <Chip x={380} y={330} start={L(scene, 0, 0.5)} color={G} size={46}>x can move</Chip>
      <Chip x={760} y={330} start={L(scene, 0, 0.65)} color={P} size={46}>y can move</Chip>
      <Chip x={1140} y={330} start={L(scene, 0, 0.8)} color={A} size={46}>z can move</Chip>
      <Lbl x={960} y={470} w={1200} align="center" size={56} start={L(scene, 1, 0.1)} color={RED} weight={900}>goal: the LOWEST total</Lbl>
      <SumRow cx={900} y={600} size={60} start={L(scene, 1, 0.1)} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(scene, 1, 0.3), 10) }} width={1920} height={1080}>
        <path d={`M1700 ${600} L1700 ${740 + d * 20}`} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        <path d={`M1660 ${700 + d * 20} L1700 ${750 + d * 20} L1740 ${700 + d * 20}`} stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1250} size={48} />
    <ChoiceRow y={520} start={() => 0} always size={40} cx={735} gap={14} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

void [FR2, COL, tcol, win, Safe, Tex, COND];
