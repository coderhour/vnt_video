import { useCurrentFrame } from 'remotion';
import { at as Z, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Check } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { CHIME, ClueCards, Eq, GRN, Lab, NEVER, OK, RED, Show, TICK, Tbl, Tile, VIO } from './parts';
import { QCard } from './scenes1';

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  const tile = (letter: string, val: string, from: number, to: number) => (
    <Show from={from} to={to}>
      <div style={{ position: 'absolute', left: 100, top: 220, width: 360, height: 120, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 24, background: C.card, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', fontSize: 80, fontWeight: 900, color: RED }}>
        <span style={{ fontSize: 56 }}>{letter}</span>{val}
      </div>
    </Show>
  );
  return (
    <>
      <Show to={t(3, 0)}><ClueCards marks={[[0, 'ok', t(2, 0.3)], [2, 'ok', t(2, 0.5)], [1, 'x', t(2, 0.75)]]} /></Show>
      {/* 73 and 108 both pass the 5 and 7 rules and fail only the 3 rule */}
      <Show from={t(3, 0) - 10}><ClueCards marks={[[1, 'ok', t(3, 0.3)], [2, 'ok', t(3, 0.3)], [0, 'x', t(3, 0.7)]]} /></Show>
      {tile('B', '23', t(0, 0), t(2, 0))}
      <Show from={t(0, 0.3)} to={t(2, 0)}>
        <Lab x={100} y={380} start={t(0, 0.3)} size={48} color={RED} w={900}>"3N" misread as "N"</Lab>
        <Eq x={100} y={470} start={t(0, 0.55)} tex="N \div 7 \text{ leaves } 2\ ?" size={60} color={RED} />
        <Eq x={100} y={580} start={t(1, 0.3)} tex="3 \times 23 = 69 = 63 + 6" size={60} color={RED} />
        <Lab x={1000} y={590} start={t(1, 0.6)} size={52} color={RED} w={600}>leaves 6, not 2</Lab>
      </Show>
      {tile('A', '17', t(2, 0), t(3, 0))}
      <Show from={t(2, 0.2)} to={t(3, 0)}>
        <Lab x={100} y={380} start={t(2, 0.2)} size={48} color={C.muted} w={1100}>fits the 3 rule and the 7 rule</Lab>
        <Eq x={100} y={470} start={t(2, 0.5)} tex="2 \times 17 = 34 = 30 + 4" size={60} color={RED} />
        <Lab x={1000} y={480} start={t(2, 0.8)} size={52} color={RED} w={700}>leaves 4, not 1</Lab>
      </Show>
      {tile('D', '73', t(3, 0), t(4, 0))}
      {tile('E', '108', t(4, 0), NEVER)}
      <Show from={t(3, 0.1)}>
        <Tile x={100} y={400} w={140} h={96} start={t(3, 0.1)} text="3" size={56} />
        <Tile x={270} y={400} w={190} h={96} start={t(3, 0.2)} text="38" size={56} color={GRN} />
        <Tile x={490} y={400} w={190} h={96} start={t(3, 0.35)} text="73" size={56} color={RED} />
        <Tile x={710} y={400} w={210} h={96} start={t(4, 0.1)} text="108" size={56} color={RED} />
      </Show>
      <Show from={t(3, 0.5)} to={t(4, 0)}>
        <Eq x={100} y={540} start={t(3, 0.5)} tex="73 = 72 + 1" size={60} color={RED} />
        <Lab x={560} y={550} start={t(3, 0.75)} size={48} color={RED} w={900}>÷ 3 leaves 1, not 2</Lab>
      </Show>
      <Show from={t(4, 0.35)}>
        <Eq x={100} y={540} start={t(4, 0.35)} tex="108 = 3 \times 36" size={60} color={RED} />
        <Lab x={640} y={550} start={t(4, 0.65)} size={48} color={RED} w={900}>÷ 3 leaves 0, not 2</Lab>
      </Show>
    </>
  );
};

// ============================================================ variant
const VT = ['N = a multiple of 3', '2N ÷ 5 leaves 3', '3N ÷ 7 leaves 5'];
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <ClueCards texts={VT} show={[Z(scene, 0, 0.1), Z(scene, 0, 0.45), Z(scene, 1, 0.05)]} />
    <QCard x={60} y={230} w={1500} size={50} variant hl={[Z(scene, 1, 0.5), NEVER, NEVER]} />
    <Lab x={60} y={640} start={Z(scene, 1, 0.7)} size={64} color={VIO} w={900}>smallest positive N = ?</Lab>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <ClueCards texts={VT} />
    <QCard x={60} y={210} w={1130} size={40} variant />
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  const L2 = t(2, 0);
  return (
    <>
      <ClueCards texts={VT} />
      <Tbl x={100} y={218} lw={400} cw={110} rh={92} size={52} hide={L2} hl={{ col: 4, at: t(0, 0.5) }}
        rows={[
          { label: 'leftover', vals: ['0', '1', '2', '3', '4'], at: (i) => t(0, 0.05 + 0.04 * i), color: VIO },
          { label: 'doubled', vals: ['0', '2', '4', '6', '8'], at: (i) => t(0, 0.2 + 0.05 * i), color: C.ink },
          { label: 'take out 5', vals: ['0', '2', '4', '1', '3'], at: (i) => t(0, 0.3 + 0.06 * i), color: GRN },
        ]} />
      <Tbl x={100} y={520} lw={400} cw={110} rh={92} size={52} hide={L2} hl={{ col: 4, at: t(1, 0.5) }}
        rows={[
          { label: 'leftover', vals: ['0', '1', '2', '3', '4', '5', '6'], at: (i) => t(1, 0.03 + 0.03 * i), color: VIO },
          { label: 'tripled', vals: ['0', '3', '6', '9', '12', '15', '18'], at: (i) => t(1, 0.15 + 0.05 * i), color: C.ink },
          { label: 'take out 7', vals: ['0', '3', '6', '2', '5', '1', '4'], at: (i) => t(1, 0.25 + 0.05 * i), color: GRN },
        ]} />
      <Show from={L2}>
        <Tile x={100} y={230} w={140} start={t(2, 0.25)} text="4" mark="x" markAt={t(2, 0.7)} />
        <Tile x={290} y={230} w={330} start={t(2, 0.5)} text="4 + 35" glowAt={t(3, 0.35)} />
        <Lab x={660} y={245} start={t(2, 0.6)} size={64} w={120}>…</Lab>
        <Lab x={100} y={360} start={t(2, 0.75)} size={48} color={RED} w={700}>not a multiple of 3</Lab>
        <Lab x={290} y={450} start={t(3, 0.5)} size={48} color={OK} w={800}>a multiple of 3: it fits!</Lab>
      </Show>
      <Show from={t(4, 0)}>
        <Tile x={290} y={230} w={330} start={t(4, 0)} text="39" color={GRN} fill="#e8faf1" size={72} />
      </Show>
      <Answer x={1620} y={430} value="39" start={t(4, 0.95)} chime={CHIME} />
      <Eq x={100} y={560} start={t(5, 0.3)} tex="2 \times 39 = 78 = 75 + 3" size={60} />
      <Eq x={100} y={670} start={t(5, 0.65)} tex="3 \times 39 = 117 = 112 + 5" size={60} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, k = 0) => Z(scene, i, k);
  return (
    <>
      <ClueCards flips={[t(0, 0.3), t(0, 0.55)]} />
      <Show from={t(0, 0.7)}>
        <Eq x={100} y={250} start={t(0, 0.75)} tex="3N \to N" size={72} color={VIO} />
      </Show>
      <Check x={100} y={400} start={t(1, 0.1)}>Turn every clue into a clue about N</Check>
      <Check x={100} y={500} start={t(1, 0.4)}>Put the clues together</Check>
      <Check x={100} y={600} start={t(1, 0.65)}>Step up the list until every rule fits</Check>
      <SignOff start={t(2, 0.1)} text="Happy puzzling!" />
    </>
  );
};
