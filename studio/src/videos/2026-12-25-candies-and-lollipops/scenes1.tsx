import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { AMBER, Badge, CandyI, Chip, CircleMap, Choices, KC, LolliI, Lbl, NM, NEVER, PINK, QCard, RED, Svg, TICK, Table, TexRow, tA, tG, tP, tR, win, type Plan } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = L(scene, 1, 0.35), s2 = L(scene, 1, 0.82);
  const o = ease(f, s1, 14), k = ease(f, s2, 10);
  return (
    <>
      <Table pulse={{ c: [L(scene, 0, 0.05), L(scene, 0, 0.35)], l: [L(scene, 0, 0.35), L(scene, 0, 0.65)], k: [L(scene, 0, 0.65), L(scene, 0, 0.98)] }} />
      <div style={{ position: 'absolute', left: 1400, top: 110, fontSize: 170, fontWeight: 900, color: C.ink, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>196</div>
      <Svg><line x1={1390} y1={280} x2={1390 + 390 * k} y2={280 - 130 * k} stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={k > 0 ? 1 : 0} /></Svg>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={125} w={1740} size={44} hl={[L(scene, 0, 0.1), L(scene, 0, 0.45), L(scene, 0, 0.8), L(scene, 1, 0.1), L(scene, 2, 0.1)]} />
    <Choices x={110} y={375} size={58} pulse={L(scene, 2, 0.6)} />
    <Table s={0.56} cx={960} cy={775} />
  </>
);

// ============================================================ asked
const PLAN_A = (scene: Parameters<SceneComponent>[0]['scene']): Plan => {
  const e: Plan = [];
  const t = (n: number) => L(scene, 2, 0.03 + n * 0.085);
  const order: ['c' | 'l', number][] = [['c', 0], ['c', 0], ['c', 0], ['c', 0], ['c', 1], ['c', 1], ['l', 1], ['l', 2], ['l', 2]];
  order.forEach(([k, kid], n) => e.push([k, kid, t(n)]));
  return e;
};
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ex = ease(f, L(scene, 3, 0.55), 14);
  return (
    <>
      <Table plan={PLAN_A(scene)} names={[L(scene, 1, 0.25), L(scene, 1, 0.4), L(scene, 1, 0.55)]} swap={[L(scene, 1, 0.72), L(scene, 1, 0.9)]} tick={[L(scene, 3, 0.1), L(scene, 3, 0.2), L(scene, 3, 0.3)]} />
      <Chip x={820} y={60} start={L(scene, 1, 0.9)} end={L(scene, 2, 0)} color={C.muted} size={44}>same</Chip>
      {ex > 0 && (
        <div style={{ position: 'absolute', left: 1640, top: 250, width: 240, height: 200, borderRadius: 24, background: '#fff', border: `4px solid ${C.line}`, opacity: ex, boxSizing: 'border-box' }}>
          <div style={{ position: 'absolute', left: 30, top: 28, width: 180, height: 86, borderRadius: 18, border: `5px dashed ${RED}`, background: 'rgba(239,67,67,0.08)' }} />
          <div style={{ position: 'absolute', left: 90, top: 118, width: 60, height: 60, borderRadius: 30, background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>
        </div>
      )}
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={125} w={1150} size={42} />
    <Choices x={110} y={470} size={54} />
    <Countdown scene={scene} seconds={5} x={1580} y={460} tick={TICK} />
  </>
);

// ============================================================ sol1-all
const DX = (l: number) => 330 + 85 * l, DY = (m: number) => 205 + 88 * m;
export const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const rowT = (m: number) => (m === 0 ? a(1, 0.05) : m === 1 ? a(2, 0.1) : a(3, 0.03 + (m - 2) * 0.1));
  const rowStep = (m: number) => (m === 0 ? 5 : 3);
  const rule = ease(f, a(0, 0.45), 14);
  const tri = (m: number, l: number) => ({ x: 1660 + 55 * l, y: 330 + 55 * m });
  const lk = ease(f, a(5, 0.1), 20);
  return (
    <>
      <div style={{ position: 'absolute', left: 1000, top: 108, fontSize: 34, fontWeight: 800, color: rule > 0.5 ? C.muted : C.ink, textDecoration: rule > 0.5 ? 'line-through' : 'none', whiteSpace: 'nowrap' }}>every kid gets at least one item</div>
      <Chip x={1560} y={98} start={a(0, 0.6)} color={C.muted} size={34}>later</Chip>
      <Svg>
        {range(7).map((m) => range(7 - m).map((l) => {
          const p = pop(f, rowT(m) + l * rowStep(m), 30);
          return p > 0.01 ? <circle key={`${m}-${l}`} cx={DX(l)} cy={DY(m)} r={24 * p} fill={PINK} stroke={m === 0 && l === 2 && f >= a(1, 0.7) ? C.ink : '#c2417f'} strokeWidth={m === 0 && l === 2 && f >= a(1, 0.7) ? 6 : 2.5} /> : null;
        }))}
        {range(4).map((m) => range(4 - m).map((l) => {
          const p = pop(f, a(4, 0.1 + 0.07 * (m * 2 + l)), 30);
          return p > 0.01 ? <circle key={`a${m}-${l}`} cx={tri(m, l).x} cy={tri(m, l).y} r={16 * p} fill={AMBER} /> : null;
        }))}
        {lk > 0 && <>
          <circle cx={1760} cy={650} r={16} fill={PINK} opacity={lk} />
          {range(4).flatMap((m) => range(4 - m).map((l) => <line key={`k${m}${l}`} x1={1760} y1={635} x2={tri(m, l).x} y2={tri(m, l).y + 18} stroke={AMBER} strokeWidth={3} opacity={0.6 * lk} />))}
        </>}
        <CandyI x={1030} y={218} s={1} op={ease(f, a(3, 0.7), 10)} />
        <LolliI x={1030} y={348} s={1} op={ease(f, a(4, 0.5), 10)} />
      </Svg>
      {range(7).map((m) => <Lbl key={m} x={90} y={DY(m) - 26} w={220} size={44} color={C.ink} start={rowT(m)}>{`Mia ${m}`}</Lbl>)}
      {range(7).map((l) => <Lbl key={l} x={DX(l) - 40} y={120} w={80} align="center" size={48} color={C.violet} start={a(1, 0.1 + l * 0.08)}>{l}</Lbl>)}
      <Lbl x={90} y={120} w={220} size={48} color={C.violet} start={a(1, 0.1)}>Leo</Lbl>
      <Chip x={540} y={600} start={a(1, 0.75)} end={a(3, 0)} color={C.ink} size={48}>Leo 2, Sam 4</Chip>
      {range(7).map((m) => <Lbl key={m} x={930} y={DY(m) - 28} w={70} align="center" size={48} color={PINK} weight={900} start={m === 0 ? a(2, 0.02) : m === 1 ? a(2, 0.6) : rowT(m) + 10}>{7 - m}</Lbl>)}
      <TexRow x={1075} y={190} tex={'7+6+5+4+3+2+1 = 28'} size={48} start={a(3, 0.65)} />
      <TexRow x={1075} y={320} tex={`${tA('4+3+2+1')} = 10`} size={52} start={a(4, 0.55)} />
      <TexRow x={1075} y={540} tex={`28 \\times 10 = ${tG('280')}`} size={68} start={a(5, 0.45)} />
      <Chip x={1075} y={650} start={a(5, 0.7)} color={C.violet} size={44}>all ways</Chip>
    </>
  );
};

// ============================================================ sol1-remove
export const SolRemove: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const left = 1 - ease(f, a(3, 0.05), 14);
  return (
    <>
      <div style={{ opacity: left }}>
        <Table s={0.5} cx={330} cy={470} nameSize={84} names={a(0, 0.05)} dash={[a(0, 0.5), NEVER, NEVER]} />
        <Lbl x={30} y={640} w={600} size={40} color={RED} start={a(0, 0.6)}>Mia gets nothing</Lbl>
        <Chip x={760} y={130} start={a(1, 0.15)} color={C.violet} size={42}>Leo&apos;s candies: 0 1 2 3 4 5 6 → 7</Chip>
        <Chip x={760} y={225} start={a(1, 0.55)} color={AMBER} size={42}>Leo&apos;s lollipops: 0 1 2 3 → 4</Chip>
        <Lbl x={760} y={320} w={800} size={44} color={C.ink} start={a(1, 0.85)}>Sam gets the rest</Lbl>
        <TexRow x={760} y={410} tex={`7 \\times 4 = ${tR('28')}`} size={76} start={a(2, 0.15)} />
        <Lbl x={760} y={520} w={900} size={44} color={RED} start={a(2, 0.4)}>bad ways: Mia gets nothing</Lbl>
        <Lbl x={760} y={585} w={900} size={34} color={C.muted} start={a(2, 0.7)}>(not the candy splits)</Lbl>
      </div>
      <CircleMap t={[a(3, 0.1), a(3, 0.3), a(3, 0.5)]} ways />
      <TexRow x={1400} y={450} tex={'3 \\times 28 = 84'} size={56} start={a(3, 0.75)} />
      <TexRow x={1400} y={530} tex={`280 - 84 = ${tR('196')}`} size={56} start={a(4, 0.1)} />
      <div style={{ position: 'absolute', left: 1400, top: 630, background: '#fff7e0', border: `4px solid ${AMBER}`, borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900, color: '#b45309', opacity: ease(f, a(4, 0.6), 12) }}>wait…</div>
    </>
  );
};

// ============================================================ sol1-twice
export const SolTwice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const mk = 12;
  const plan: Plan = [...range(6).map((k) => ['c', 2, a(0, 0.35 + k * 0.05)] as ['c' | 'l', number, number]), ...range(3).map((k) => ['l', 2, a(0, 0.5 + k * 0.05)] as ['c' | 'l', number, number])];
  return (
    <>
      <Table s={0.5} cx={365} cy={620} plan={plan} dash={[a(0, 0.75), a(0, 0.75), NEVER]} names={0} nameSize={90} />
      <CircleMap t={[-mk, -mk, -mk]} dots={[a(1, 0.2), a(3, 0.3), a(3, 0.55)]} pulse={[a(1, 0.45), a(1, 0.7)]} xAt={a(4, 0.5)} />
      <TexRow x={1400} y={400} tex={'-1\\quad -1'} size={56} color={RED} start={a(1, 0.75)} end={a(2, 0.15)} />
      <TexRow x={1400} y={400} tex={`-1 - 1 + 1 = ${tR('-1')}`} size={48} start={a(2, 0.2)} />
      <Lbl x={1400} y={500} w={460} size={44} color={C.violet} start={a(2, 0.6)}>removed once</Lbl>
      <TexRow x={1400} y={580} tex={`${tG('+3')}`} size={84} start={a(3, 0.7)} />
      <Lbl x={1380} y={720} w={500} size={34} color={RED} start={a(4, 0.6)}>nobody holds the candies?</Lbl>
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexRow x={960} y={170} w={1500} tex={'280 - 84 + 3'} size={92} start={a(0, 0.05)} />
      <TexRow x={960} y={320} w={1500} tex={'196 + 3'} size={92} start={a(0, 0.35)} />
      <TexRow x={960} y={470} w={1500} tex={`= ${tG('199')}`} size={110} start={a(0, 0.65)} />
      <Badge x={780} y={620} text="D  199" start={scene.lines[0].from + scene.lines[0].frames - 14} />
    </>
  );
};
void [KC, NM, win, tP];
export { NEVER };
