import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { AMBER, Badge, CandyI, Cards, Chip, CircleMap, KC, LolliI, Lbl, NEVER, QCard, RED, Svg, TICK, Table, TexRow, tA, tG, tP, tR, type Plan } from './parts';

const TX = { s: 0.8, cx: 620, cy: 560 };
type Sc = Parameters<SceneComponent>[0]['scene'];
const endOf = (scene: Sc, i: number) => scene.lines[i].from + scene.lines[i].frames - 14;
const CARD_T = (scene: Sc) => [L(scene, 0, 0.05), L(scene, 0, 0.12), L(scene, 0, 0.19)];

// ============================================================ sol2-a
export const Sol2A: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const plan: Plan = [['l', 0, a(1, 0.1)], ['l', 1, a(1, 0.22)], ['l', 2, a(1, 0.34)]];
  return (
    <>
      <Table {...TX} names={0} plan={plan} dimC={f < a(1, 0.4)} pulse={{ l: [a(0, 0.5), a(0, 0.85)] }} tick={[a(1, 0.5), a(1, 0.58), a(1, 0.66)]} wiggle={a(1, 0.7)} />
      <Cards t={CARD_T(scene)} res={['1 \\times 28 = 28', undefined, undefined]} rt={[a(2, 0.55)]} tri={a(2, 0.15)} active={f >= a(2, 0) ? 0 : undefined} />
      <Lbl x={80} y={730} w={900} size={44} color={C.muted} start={a(1, 0.75)}>the six candies can go anywhere</Lbl>
    </>
  );
};

// ============================================================ sol2-b
export const Sol2B: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => L(scene, i, t);
  const plan: Plan = [['l', 0, -100], ['l', 0, -100], ['l', 1, -100], ['c', 2, a(2, 0.45)]];
  return (
    <>
      <Table {...TX} names={0} plan={plan} glow={[NEVER, NEVER, a(2, 0.05)]} tick={[NEVER, NEVER, a(2, 0.75)]} />
      <Chip x={80} y={135} start={a(0, 0.1)} color={C.muted} size={40}>example</Chip>
      <Cards t={[-1, -1, -1]} res={['1 \\times 28 = 28', '6 \\times 21 = 126', undefined]} rt={[-1, a(3, 0.7)]} tri={-60} active={1} />
      <Chip x={80} y={690} start={a(1, 0.2)} color={C.violet} size={46}>3 choices × 2 choices = 6</Chip>
      <TexRow x={80} y={775} tex={`${tP('6+5+4+3+2+1')} = 21`} size={56} start={a(3, 0.15)} />
    </>
  );
};

// ============================================================ sol2-c
export const Sol2C: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => L(scene, i, t);
  const plan: Plan = [['l', 0, -100], ['l', 0, -100], ['l', 0, -100], ['c', 1, a(1, 0.25)], ['c', 2, a(1, 0.5)]];
  return (
    <>
      <Table {...TX} names={0} plan={plan} glow={[NEVER, a(1, 0.05), a(1, 0.05)]} tick={[NEVER, a(1, 0.8), a(1, 0.85)]} />
      <Cards t={[-1, -1, -1]} res={['1 \\times 28 = 28', '6 \\times 21 = 126', '3 \\times 15 = 45']} rt={[-1, -1, a(2, 0.7)]} tri={-60} active={2} />
      <Chip x={80} y={690} start={a(0, 0.5)} color={C.violet} size={46}>3 choices</Chip>
      <TexRow x={80} y={775} tex={`${tP('5+4+3+2+1')} = 15`} size={56} start={a(2, 0.3)} />
    </>
  );
};

// ============================================================ sol2-answer
export const Sol2Answer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => L(scene, i, t);
  const f = useCurrentFrame();
  const ok = ease(f, endOf(scene, 0) - 10, 10);
  return (
    <>
      <Cards t={[-1, -1, -1]} res={['1 \\times 28 = 28', '6 \\times 21 = 126', '3 \\times 15 = 45']} rt={[-1, -1, -1]} tri={-60} />
      <TexRow x={80} y={150} tex={'28 + 126 + 45'} size={70} start={a(0, 0.3)} />
      <TexRow x={620} y={150} tex={`= ${tG('199')}`} size={70} start={a(0, 0.65)} />
      {ok > 0 && <Svg><g transform={`translate(1050 190) scale(${ok})`}><circle r={36} fill={C.green} /><path d="M-16 2 L-5 14 L18 -12" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g></Svg>}
      <Badge x={80} y={260} text="199" start={endOf(scene, 0)} />
      <div style={{ position: 'absolute', left: 80, top: 520, width: 1000, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.violet}`, borderRadius: 24, padding: '14px 30px', fontSize: 50, fontWeight: 800, opacity: ease(f, a(1, 0.2), 12) }}>One small pile? Hand it out first.</div>
    </>
  );
};

// ============================================================ traps
const TC: React.FC<{ x: number; y: number; w: number; h: number; start: number; title: string; children?: React.ReactNode }> = ({ x, y, w, h, start, title, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 44, fontWeight: 900, color: RED }}>{title}</div>
      {children}
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const X0 = 60, X1 = 970, W = 890;
  const and = ease(f, a(3, 0.55), 10);
  return (
    <>
      <TC x={X0} y={130} w={W} h={290} start={a(0, 0.05)} title="Choice C · 196" />
      <TexRow x={X0 + 40} y={215} tex={'280 - 84 = 196'} size={64} start={a(0, 0.3)} />
      <Chip x={X0 + 40} y={325} start={a(0, 0.65)} color={RED} size={44}>+3 missing</Chip>
      <TC x={X1} y={130} w={W} h={290} start={a(1, 0.05)} title="Choice B · 193" />
      <TexRow x={X1 + 40} y={210} tex={`${tR('\\cancel{196 - 3 = 193}')}`} size={60} start={a(1, 0.3)} />
      <TexRow x={X1 + 40} y={305} tex={`196 + 3 = ${tG('199')}`} size={60} start={a(1, 0.65)} />
      <TC x={X0} y={450} w={W} h={350} start={a(2, 0.05)} title="Choice E · 280" />
      <TexRow x={X0 + 40} y={545} tex={'28 \\times 10 = 280'} size={64} start={a(2, 0.3)} />
      <Svg><rect x={X0 + 40} y={665} width={150} height={90} rx={18} fill="rgba(239,67,67,0.08)" stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, a(2, 0.6), 10)} /></Svg>
      <Lbl x={X0 + 215} y={687} w={600} size={42} color={RED} start={a(2, 0.65)}>a tray left empty</Lbl>
      <TC x={X1} y={450} w={W} h={350} start={a(3, 0.05)} title="Choice A · 10" />
      <div style={{ position: 'absolute', left: X1 + 40, top: 530, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, a(3, 0.2), 10) }}>
        candy <span style={{ color: RED, textDecoration: and > 0.5 ? 'line-through' : 'none' }}>AND</span> {and > 0.5 && <span style={{ color: C.green, fontWeight: 900 }}>OR </span>}lollipop
      </div>
      <Svg>
        {range(3).map((i) => {
          const o = ease(f, a(4, 0.1 + i * 0.1), 10);
          const x = X1 + 40 + i * 170;
          return <g key={i} opacity={o}><rect x={x} y={600} width={150} height={96} rx={16} fill="#fff" stroke={KC[i]} strokeWidth={5} /><CandyI x={x + 42} y={648} s={1} /><LolliI x={x + 108} y={642} s={0.85} /></g>;
        })}
      </Svg>
      <Lbl x={X1 + 560} y={620} w={320} size={40} color={C.ink} start={a(4, 0.45)}>3 candies left</Lbl>
      <TexRow x={X1 + 40} y={710} tex={`${tP('4+3+2+1')} = 10`} size={50} start={a(4, 0.65)} />
    </>
  );
};

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard variant x={90} y={125} w={1740} size={52} hl={[L(scene, 0, 0.2), L(scene, 0, 0.4), L(scene, 1, 0.1)]} />
    <Table pc={5} pl={2} s={1.3} cx={960} cy={1166} kids={false} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard variant x={90} y={125} w={1150} size={44} />
    <Table pc={5} pl={2} s={0.9} cx={620} cy={1010} kids={false} />
    <Countdown scene={scene} seconds={5} x={1580} y={460} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const fin = ease(f, a(4, 0.0), 12);
  return (
    <>
      <TexRow x={80} y={135} tex={`${tP('6+5+4+3+2+1')} = 21`} size={60} start={a(0, 0.5)} />
      <TexRow x={80} y={225} tex={`${tA('3+2+1')} = 6`} size={60} start={a(1, 0.15)} />
      <TexRow x={80} y={315} tex={`21 \\times 6 = 126`} size={60} start={a(1, 0.6)} />
      <div style={{ opacity: 1 - fin }}>
        <Table pc={5} pl={2} s={0.42} cx={380} cy={640} names={0} nameSize={90} dash={[a(2, 0.05), NEVER, NEVER]} />
      </div>
      <Chip x={950} y={90} start={a(2, 0.25)} color={C.violet} size={40}>Leo&apos;s candies: 0–5 → 6</Chip>
      <Chip x={950} y={185} start={a(2, 0.55)} color={AMBER} size={40}>Leo&apos;s lollipops: 0–2 → 3</Chip>
      <TexRow x={950} y={285} tex={`6 \\times 3 = ${tR('18')}`} size={60} start={a(2, 0.8)} />
      <TexRow x={950} y={385} tex={'3 \\times 18 = 54'} size={60} start={a(3, 0.2)} />
      <TexRow x={950} y={485} tex={'126 - 54 = 72'} size={60} start={a(3, 0.6)} />
      <CircleMap s={0.45} tx={-52} ty={408} t={[a(4, 0.0), a(4, 0.05), a(4, 0.1)]} labels={false} dots={[a(4, 0.3), a(4, 0.45), a(4, 0.6)]} />
      <TexRow x={950} y={585} tex={`72 + 3 = ${tG('75')}`} size={68} start={a(4, 0.86)} />
      <Badge x={1450} y={560} text="75" start={endOf(scene, 4)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => L(scene, i, t);
  const plan: Plan = [['l', 0, a(1, 0.05)], ['l', 0, a(1, 0.17)], ['l', 0, a(1, 0.29)], ['c', 1, a(1, 0.55)], ['c', 2, a(1, 0.75)]];
  return (
    <>
      <Chip x={80} y={140} start={a(0, 0.15)} color={C.primary} size={54}>count all</Chip>
      <Chip x={80} y={240} start={a(0, 0.45)} color={RED} size={54}>− left-out ways</Chip>
      <Chip x={80} y={340} start={a(0, 0.75)} color={C.violet} size={54}>+ removed twice</Chip>
      <CircleMap s={0.6} tx={874} ty={48} t={[a(0, 0.45), a(0, 0.55), a(0, 0.65)]} labels={false} dots={[a(0, 0.8), a(0, 0.85), a(0, 0.9)]} />
      <Table s={0.5} cx={420} cy={720} nameSize={84} names={0} plan={plan} glow={[NEVER, a(1, 0.4), a(1, 0.4)]} tick={[NEVER, a(1, 0.85), a(1, 0.9)]} />
      <SignOff start={a(2, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [Svg, TexRow, tR];
