import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ANN, BEN, BAG, Bar, Brk, CARA, COLS, Card, ChoiceRow, Chime, Chip, Eq, Fig, GOLD, Guide, NEVER, QBody, RED, Svg, TICK, Txt, lin, win, type Pt } from './kit';
import { Answer } from '../../lib/ui';
import { CHIME } from './kit';

type S = { scene: Scene };
const NAMES: [string, string, string] = ['Ann', 'Ben', 'Cara'];
const BY = [220, 340, 460]; // bar rows
const BW = [750, 600, 480]; // 3 px per gram
const BN = ['Ann', 'Ben', 'Cara'];
const QChip: React.FC<{ start: number }> = ({ start }) => (
  <Chip x={1380} y={96} start={start} color={GOLD} size={46}><Tex tex="q=4/5" size={52} color="#fff" /></Chip>
);

export const Intro: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Fig f={f} cx={960} cy={480} names={NAMES} start={10} per={55} label="? g" tags={[{ text: 'clue 1', start: at(scene, 1, 0.1) }, { text: 'clue 2', start: at(scene, 1, 0.45) }]} />
  );
};

export const Question: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lap = at(scene, 3, 0);
  const per = Math.round((scene.lines[3].frames - 6) / 3);
  const marks = { names: L(1, 0.5), start: L(2, 0.05), frac: L(2, 0.6), forever: L(3, 0.7), gaps: L(4, 0.15), goal: L(5, 0.1) };
  return (
    <>
      <Fig f={f} cx={480} cy={480} names={NAMES} start={lap} per={per} maxK={3} tags={[{ text: '+90 g', start: L(4, 0.3), sub: 'more than Cara' }, { text: '+40 g', start: L(4, 0.6), sub: 'more than Cara' }]} />
      <Card y={112} start={0}><QBody m={marks} /></Card>
      <ChoiceRow x={860} y={760} start={(i) => L(6, i * 0.14)} />
    </>
  );
};

export const Asked: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const o0 = 1 - ease(f, at(scene, 1, 0), 10);
  const jar = (x: number, w: number, h: number, key: string) => (
    <g key={key} opacity={o0}>
      <rect x={x - w / 2} y={680 - h} width={w} height={h} rx={26} fill={C.card} stroke={BAG} strokeWidth={8} />
      <rect x={x - w / 2 + 4} y={680 - h + 4} width={w - 8} height={h / 2 - 4} rx={20} fill={GOLD} opacity={0.55} />
      <line x1={x - w / 2} y1={680 - h / 2} x2={x + w / 2} y2={680 - h / 2} stroke={BAG} strokeWidth={5} strokeDasharray="12 10" />
      <Txt p={[x, 680 - h * 0.75]} t="taken" color="#7e5f46" size={40} />
    </g>
  );
  const s = fadeUp(f, 4);
  return (
    <>
      <Svg>
        {jar(560, 360, 440, 'big')}
        {jar(1180, 170, 210, 'small')}
      </Svg>
      <Chip x={1000} y={130} start={2} color={C.violet} out={at(scene, 1, 0)}>example</Chip>
      <Eq x={790} y={400} tex="\dfrac12" start={at(scene, 0, 0.35)} out={at(scene, 1, 0)} size={64} />
      <Eq x={1300} y={520} tex="\dfrac12" start={at(scene, 0, 0.5)} out={at(scene, 1, 0)} size={64} />
      <div style={{ position: 'absolute', left: 380, top: 150, ...s, opacity: (s.opacity as number) * o0, fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>half of a big bag</div>
      <div style={{ position: 'absolute', left: 970, top: 400, ...s, opacity: (s.opacity as number) * o0, fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>half of a small bag</div>
      <Eq x={300} y={170} tex="\text{Ann}-\text{Cara}=90" start={at(scene, 1, 0.05)} size={64} />
      <Eq x={300} y={290} tex="\text{Ben}-\text{Cara}=40" start={at(scene, 1, 0.3)} size={64} />
      <Eq x={300} y={410} tex="\text{fraction}=?" start={at(scene, 1, 0.45)} size={64} color={C.violet} />
      <Chip x={300} y={580} start={at(scene, 1, 0.7)} color={C.primary} size={50}><Tex tex="\text{starting bag}=?\text{ g}" size={56} color="#fff" /></Chip>
    </>
  );
};

export const Try1: React.FC<S> = ({ scene }) => (
  <>
    <Card x={100} y={135} w={1150} start={0}><QBody /></Card>
    <ChoiceRow x={100} y={720} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
  </>
);

// ---- s1-turns: generic columns, q = 0.7 (never the real fraction) ----
const COLX = [300, 620, 940];
const BASE = 700;
const CW = 150;
const Arr: React.FC<{ a: Pt; b: Pt; o: number; lab: Pt; curve?: boolean }> = ({ a, b, o, lab, curve }) => {
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const c: Pt = curve ? [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 80] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const a2 = curve ? (Math.atan2(b[1] - c[1], b[0] - c[0]) * 180) / Math.PI : ang;
  return (
    <g opacity={o}>
      <path d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <path d="M 0 0 L -30 -15 L -30 15 Z" fill={C.ink} transform={`translate(${b[0]} ${b[1]}) rotate(${a2})`} />
      <foreignObject x={lab[0] - 90} y={lab[1] - 40} width={180} height={80}><div style={{ display: 'flex', justifyContent: 'center' }}><Tex tex="\times q" size={56} /></div></foreignObject>
    </g>
  );
};

export const S1Turns: React.FC<S> = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows = 1 - ease(f, L(5, 0), 10);
  const lift = 36 * ease(f, L(0, 0.25), 14);
  const slide = ease(f, L(0, 0.55), 30);
  const split = ease(f, L(1, 0.1), 12);
  const caraO = ease(f, L(1, 0.25), 14);
  const bx = COLX[0] + (COLX[1] - COLX[0]) * slide;
  const colLabel = (x: number, top: number, h: number, o: number) => (
    <foreignObject x={x + 2} y={top + h / 2 - 40} width={CW - 4} height={80} opacity={o}><div style={{ display: 'flex', justifyContent: 'center' }}><Tex tex="q\times" size={52} color="#fff" /></div></foreignObject>
  );
  const take = (x: number, top: number, h: number, color: string, o: number, lab = true) => (
    <g opacity={o}>
      <rect x={x} y={top} width={CW} height={h} rx={10} fill={color} />
      {lab && <Txt p={[x + CW / 2, top + h / 2]} t="takes" color="#fff" size={h > 70 ? 36 : 30} o={split} />}
    </g>
  );
  const gen = [700, 490, 343];
  const b5 = ease(f, L(5, 0.05), 14);
  const lapRows = [0, 1, 2].map((n) => {
    const y = 190 + n * 100;
    const wa = 200 * Math.pow(0.7, n), wb = wa * 0.7;
    const o = ease(f, L(3, 0.1 + n * 0.2), 10) * (1 - 0.7 * ease(f, L(4, 0), 10)) * rows;
    return (
      <g key={n} opacity={o}>
        <Txt p={[1140, y + 30]} t={`lap ${n + 1}`} size={36} color={C.muted} anchor="end" />
        <rect x={1160} y={y} width={wa} height={60} rx={10} fill={ANN} />
        <rect x={1160 + wa + 150} y={y} width={wb} height={60} rx={10} fill={BEN} />
        <foreignObject x={1160 + wa + 20} y={y - 6} width={130} height={80}><Tex tex="\times q" size={52} /></foreignObject>
      </g>
    );
  });
  return (
    <>
      <Svg>
        <g opacity={rows}>
          {/* Ann: leaves 280 stays, takes 120 lifts off */}
          <rect x={COLX[0]} y={BASE - 280} width={CW} height={280} rx={10} fill={BAG} />
          {colLabel(COLX[0], BASE - 280, 280, split)}
          {take(COLX[0], BASE - 400 - lift, 120, ANN, 1)}
          {/* Ben: a copy of Ann's leftover slides over; takes 84 on top, leaves 196 */}
          {f >= L(0, 0.5) && (
            <>
              <rect x={bx} y={BASE - 280} width={CW} height={280} rx={10} fill={BAG} />
              {take(bx, BASE - 280, 84, BEN, split, true)}
              {colLabel(bx, BASE - 196, 196, split)}
            </>
          )}
          {/* Cara */}
          <g opacity={caraO}>
            <rect x={COLX[2]} y={BASE - 196} width={CW} height={196} rx={10} fill={BAG} />
            {take(COLX[2], BASE - 196, 59, CARA, split, false)}
            <rect x={COLX[2]} y={BASE - 137} width={CW} height={137} rx={10} fill="none" stroke="#7e5f46" strokeWidth={0} />
            {colLabel(COLX[2], BASE - 137, 137, split)}
          </g>
          {[0, 1, 2].map((i) => <Txt key={i} p={[COLX[i] + CW / 2, BASE + 44]} t={NAMES[i]} color={COLS[i]} size={44} />)}
          <Arr a={[COLX[0] + CW + 8, BASE - 140]} b={[COLX[1] - 8, BASE - 140]} o={ease(f, L(2, 0.1), 12)} lab={[535, BASE - 70]} />
          <Arr a={[COLX[0] + CW + 8, BASE - 345]} b={[COLX[1] - 8, BASE - 248]} o={ease(f, L(2, 0.5), 12)} lab={[545, BASE - 365]} />
        </g>
        {lapRows}
        {[0, 1, 2].map((i) => <Bar key={i} y={250 + 150 * i} w={gen[i] * b5} color={COLS[i]} name={BN[i]} o={b5} />)}
      </Svg>
      <Eq x={1160} y={580} tex="\text{Ben}=q\times\text{Ann}" start={L(3, 0.7)} out={L(5, 0)} size={60} color={BEN} />
      <Eq x={1160} y={680} tex="\text{Cara}=q\times\text{Ben}" start={L(4, 0.3)} out={L(5, 0)} size={60} color={CARA} />
      <Eq x={1000} y={330} tex="\times q" start={L(5, 0.3)} size={64} />
      <Eq x={1000} y={480} tex="\times q" start={L(5, 0.55)} size={64} />
    </>
  );
};
