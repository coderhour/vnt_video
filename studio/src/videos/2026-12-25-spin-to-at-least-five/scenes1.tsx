import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Answer } from '../../lib/ui';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Arrow, Board, Card, CHIME, Chip, Choices5, G, Lbl, NEVER, P, QCard, R, Spinner, TexAt, TICK, Track, tokAt, Svg, win, type Arc, type BoxVal, col, GRN, Mk } from './parts';

const L = at;
const V = (tex: string, t = 0): BoxVal => ({ tex, at: t });

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = L(scene, 0, 0.1), l1 = L(scene, 1, 0);
  const hl: Record<number, number> = {};
  range(5).forEach((k) => { hl[k + 1] = ease(f, l0 + k * 14, 6) * (1 - ease(f, l0 + k * 14 + 14, 6)); });
  return (
    <>
      <Svg>
        <Track hl={hl} />
        <Spinner cx={960} cy={270} rot={1080 * ease(f, 0, 200)} />
      </Svg>
      <Chip x={1190} y={190} color={P} size={80} start={l1} solid>?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg><Spinner cx={330} cy={330} /></Svg>
    <QCard x={560} y={110} w={1290} m={[L(scene, 0, 0.55), L(scene, 1, 0.3), L(scene, 2, 0.3), L(scene, 2, 0.65)]} />
    <Choices5 x={100} y={610} show={L(scene, 2, 0)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, L(scene, 1, 0.1), 14);
  const hops: [number, number, number, number][] = [[L(scene, 2, 0.1), 18, 0, 3], [L(scene, 2, 0.45), 18, 3, 7]];
  const arcs: Arc[] = [{ a: 0, b: 3, p: ease(f, hops[0][0], 18) }, { a: 3, b: 7, p: ease(f, hops[1][0], 18) }];
  return (
    <>
      <Svg><Track green={g} left={ease(f, L(scene, 1, 0.4), 12)} fin={g} arcs={arcs} tok={tokAt(f, hops)} /></Svg>
      <Chip x={480} y={150} color={P} size={50} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)}>expected = average over many games</Chip>
      <TexAt x={1500} y={190} w={600} size={64} color={G} start={L(scene, 1, 0.15)} tex={'\\text{total}\\ge5'} />
      <Chip x={470} y={380} color={P} size={52} start={L(scene, 2, 0.15)}>3</Chip>
      <Chip x={1110} y={380} color={P} size={52} start={L(scene, 2, 0.5)}>4</Chip>
      <TexAt x={760} y={230} w={500} size={64} start={L(scene, 2, 0.75)} tex={'3+4=7'} />
      <Chip x={1010} y={240} color={C.ink} size={48} start={L(scene, 2, 0.85)}>2 spins</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1250} size={44} m={[0, 0, 0, 0]} />
    <Choices5 x={100} y={560} w={1250} size={48} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

// ============================================================ landing cards
const Cards: React.FC<{ items: { top: string; out: string; done: boolean; at: number; end?: number }[]; end?: number }> = ({ items, end }) => (
  <>
    {items.map((it, i) => (
      <Card key={i} x={140 + i * 430} y={345} w={400} start={it.at} end={it.end ?? end} border={it.done ? G : P} size={44}>
        <div style={{ color: P }}>{it.top}</div>
        <div style={{ color: it.done ? G : C.ink }}>{it.out}</div>
      </Card>
    ))}
  </>
);
const DONE = 'done, +0';

// ============================================================ sol1-near
export const Sol1Near: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hops: [number, number, number, number][] = [[L(scene, 0, 0.15), 22, 0, 4], [L(scene, 2, 0.05), 22, 4, 3]];
  const arcs: Arc[] = range(4).map((k) => ({ a: 4, b: 5 + k, p: ease(f, L(scene, 1, 0.1 + 0.15 * k), 14) * (1 - ease(f, L(scene, 2, 0), 10)) }));
  const vals: BoxVal[] = [V('1', L(scene, 1, 0.7)), V('\\dfrac54', L(scene, 5, 0.8)), null, null, null];
  const fr = (i: number) => L(scene, 3, [0.6, 0.05, 0.18, 0.3][i]);
  return (
    <>
      <Svg><Track green={1} left={1} fin={1} arcs={arcs} tok={tokAt(f, hops)} /></Svg>
      <Board vals={vals} show={L(scene, 0, 0.5)} />
      <Chip x={560} y={360} color={P} size={48} start={L(scene, 2, 0.3)} end={L(scene, 3, 0)}>1 spin, always</Chip>
      <Cards end={L(scene, 5, 0)} items={[{ top: 'spin 1', out: '→ 1 away', done: false, at: fr(0) }, { top: 'spin 2', out: DONE, done: true, at: fr(1), end: L(scene, 4, 0) }, { top: 'spin 3', out: DONE, done: true, at: fr(2), end: L(scene, 4, 0) }, { top: 'spin 4', out: DONE, done: true, at: fr(3), end: L(scene, 4, 0) }]} />
      <TexAt x={620} y={360} w={400} align="left" size={52} start={L(scene, 4, 0.2)} end={L(scene, 5, 0)} tex={'\\dfrac14\\times1'} />
      <TexAt x={600} y={375} w={900} size={64} start={L(scene, 5, 0.1)} tex={'E_2=1+\\dfrac14=\\dfrac54'} />
    </>
  );
};

// ============================================================ sol1-three
export const Sol1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals: BoxVal[] = [V('1'), V('\\dfrac54'), V('\\dfrac{25}{16}', L(scene, 4, 0.75)), null, null];
  const hl = { 0: win(f, L(scene, 2, 0.2), L(scene, 3, 0)), 1: win(f, L(scene, 2, 0.2), L(scene, 3, 0)) };
  return (
    <>
      <Svg><Track o={1 - ease(f, L(scene, 2, 0), 10)} green={1} left={1} fin={1} tok={{ t: 2, lift: 0 }} /></Svg>
      <Board vals={vals} show={0} hl={hl} />
      <Cards end={L(scene, 2, 0)} items={[{ top: 'spin 1', out: '→ 2 away', done: false, at: L(scene, 0, 0.25) }, { top: 'spin 2', out: '→ 1 away', done: false, at: L(scene, 0, 0.6) }, { top: 'spin 3', out: DONE, done: true, at: L(scene, 1, 0.1) }, { top: 'spin 4', out: DONE, done: true, at: L(scene, 1, 0.5) }]} />
      <TexAt x={960} y={345} size={52} start={L(scene, 2, 0.35)} tex={'E_3=1+\\dfrac14\\Bigl(\\dfrac54+1+0+0\\Bigr)'} />
      <TexAt x={560} y={485} w={700} size={52} start={L(scene, 3, 0.05)} end={L(scene, 4, 0)} tex={'\\dfrac54+1=\\dfrac94'} />
      <TexAt x={1320} y={485} w={800} size={52} start={L(scene, 3, 0.55)} end={L(scene, 4, 0)} tex={'\\dfrac14\\cdot\\dfrac94=\\dfrac{9}{16}'} />
      <TexAt x={960} y={485} size={52} start={L(scene, 4, 0.1)} tex={'E_3=1+\\dfrac{9}{16}=\\dfrac{25}{16}'} />
    </>
  );
};

// ============================================================ sol1-why
export const ROW_X = 420;
export const rows = (A: boolean) => ({
  r1: A ? 'E_5=1+\\dfrac14\\Bigl(E_4+E_3+E_2+E_1\\Bigr)' : `E_5=${col(GRN, '1+')}${col(P, '\\dfrac14\\Bigl(E_4')}${col(GRN, '+E_3+E_2+E_1\\Bigr)')}`,
  r2: A ? 'E_4=1+\\dfrac14\\Bigl(\\phantom{E_4+}E_3+E_2+E_1+0\\Bigr)' : `${col(GRN, 'E_4=1+\\dfrac14\\Bigl(')}\\phantom{E_4+}${col(GRN, 'E_3+E_2+E_1+0\\Bigr)')}`,
});

export const Sol1Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals: BoxVal[] = [V('1'), V('\\dfrac54'), V('\\dfrac{25}{16}'), null, null];
  const X = '\\times\\dfrac54';
  const solid = f >= L(scene, 5, 0.3);
  const A = rows(true), B = rows(false);
  return (
    <>
      <Board vals={vals} show={0} q={[3, 4]} />
      <Arrow i={0} label={X} start={L(scene, 0, 0.25)} />
      <Arrow i={1} label={X} start={L(scene, 0, 0.6)} />
      <Arrow i={2} label={solid ? X : X + '?'} dashed={!solid} start={L(scene, 1, 0.25)} />
      <Arrow i={3} label={solid ? X : X + '?'} dashed={!solid} start={L(scene, 1, 0.6)} />
      <TexAt x={120} y={500} w={1200} align="left" size={48} start={L(scene, 2, 0.15)} end={L(scene, 4, 0.05)} tex={A.r1} />
      <TexAt x={120} y={500} w={1200} align="left" size={48} start={L(scene, 4, 0.1)} tex={B.r1} />
      <TexAt x={120} y={650} w={1200} align="left" size={48} start={L(scene, 3, 0.15)} end={L(scene, 4, 0.05)} tex={A.r2} />
      <TexAt x={120} y={650} w={1200} align="left" size={48} start={L(scene, 4, 0.1)} tex={B.r2} />
      <TexAt x={1150} y={575} w={740} align="left" size={44} start={L(scene, 5, 0.3)} tex={'E_5=E_4+\\dfrac14E_4=\\dfrac54E_4'} />
      <Chip x={1150} y={740} color={G} size={40} start={L(scene, 5, 0.7)} end={L(scene, 6, 0)}>same check for the earlier boxes</Chip>
      <Chip x={1130} y={740} color={R} size={40} start={L(scene, 6, 0.3)}>6 away: 5, 4, 3 or 2, never 1</Chip>
      <div style={{ position: 'absolute', left: 196, top: 115, width: 14, height: 220, borderRadius: 7, background: R, opacity: ease(f, L(scene, 6, 0.3), 10) }} />
    </>
  );
};

// ============================================================ sol1-finish
export const Sol1Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals: BoxVal[] = [V('1'), V('\\dfrac54'), V('\\dfrac{25}{16}'), V('\\dfrac{125}{64}', L(scene, 0, 0.6)), V('\\dfrac{625}{256}', L(scene, 1, 0.55))];
  const X = '\\times\\dfrac54';
  void f;
  return (
    <>
      <Board vals={vals} show={0} />
      <Arrow i={0} label={X} start={0} />
      <Arrow i={1} label={X} start={0} />
      <Arrow i={2} label={X} start={0} pulse={L(scene, 0, 0)} />
      <Arrow i={3} label={X} start={0} pulse={L(scene, 1, 0)} />
      <TexAt x={420} y={510} w={1100} align="left" size={60} start={L(scene, 0, 0.4)} tex={'\\dfrac54\\cdot\\dfrac{25}{16}=\\dfrac{125}{64}'} />
      <TexAt x={420} y={670} w={1100} align="left" size={60} start={L(scene, 1, 0.05)} end={L(scene, 1, 0.5)} tex={'\\dfrac54\\cdot\\dfrac{125}{64}'} />
      <TexAt x={420} y={670} w={1100} align="left" size={60} start={L(scene, 1, 0.5)} tex={'\\dfrac54\\cdot\\dfrac{125}{64}=\\dfrac{625}{256}'} />
      <Answer x={1640} y={735} value="C" start={L(scene, 1, 1)} chime={CHIME} />
    </>
  );
};
void NEVER; void Lbl; void Mk;
