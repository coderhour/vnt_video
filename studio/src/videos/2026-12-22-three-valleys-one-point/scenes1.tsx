import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Axis, Bracket, GoldMark, Houses, Pin } from './geo';
import { Card, CHOICES, ChoiceChips, Chip, FFormula, GOLD_D, GREEN, L, Lbl, PURPLE, RED, Svg, TICK, TexRow, px, win } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 560;
  const cx = px(10.5);
  const m = ease(f, L(scene, 0, 0.45), 14);
  const cross = ease(f, L(scene, 1, 0.55), 10);
  const drops: [number, 'x' | 'y' | 'xy', number, number][] = [[9.2, 'x', 0.1, 84], [10.5, 'y', 0.2, 84], [11.8, 'xy', 0.3, 84]];
  return (
    <>
      <Svg>
        <Axis y={Y} />
        <Houses y={Y} start={4} gap={2} />
        <GoldMark cx={cx} y1={Y - 280 * m} y2={Y} op={m} />
        {drops.map(([v, k, d, h]) => {
          const p = ease(f, L(scene, 1, d), 22);
          return <Pin key={k} cx={px(v)} ty={Y - 14 - (1 - p) * 420} kind={k} h={h} op={p > 0 ? 1 : 0} />;
        })}
        <g opacity={cross} stroke={RED} strokeWidth={22} strokeLinecap="round">
          <line x1={cx - 70} y1={Y - 250} x2={cx + 70} y2={Y - 110} />
          <line x1={cx + 70} y1={Y - 250} x2={cx - 70} y2={Y - 110} />
        </g>
      </Svg>
      <Lbl x={cx} y={190} w={800} align="center" size={64} color={GOLD_D} weight={900} start={L(scene, 0, 0.5)}>middle = 10.5</Lbl>
      <Lbl x={cx} y={690} w={800} align="center" size={84} color={RED} weight={900} start={L(scene, 1, 0.6)}>NOT here</Lbl>
      <Lbl x={X_HOUSES} y={760} w={900} size={44} color={C.muted} start={L(scene, 0, 0.1)}>20 houses on a street</Lbl>
    </>
  );
};
const X_HOUSES = 130;

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 590;
  const sh = [L(scene, 4, 0.14), L(scene, 4, 0.42), L(scene, 4, 0.7), L(scene, 5, 0.14), L(scene, 5, 0.6)];
  const hl: [number, number, number] = [L(scene, 1, 0.12), L(scene, 1, 0.42), L(scene, 1, 0.7)];
  return (
    <>
      <Card x={90} y={120} w={1740} start={L(scene, 0, 0.05)} pad="18px 34px">
        <div style={{ position: 'relative', height: 135 }}>
          <FFormula x={0} y={4} size={64} hl={hl} />
        </div>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginTop: 6 }}>
          for real x, y and k = 1 to 20 <span style={{ color: C.ink }}>· smallest F?</span>
        </div>
      </Card>
      <Svg>
        <Axis y={Y} u={64} ox={320} labels={[0, 5, 10, 15, 20]} fs={36} />
        <Houses y={Y} u={64} ox={320} r={11} start={L(scene, 1, 0.0)} gap={1} />
        <Pin cx={320 + 64 * 3} ty={Y - 10} kind="x" h={78} op={ease(f, hl[0] + 4, 8)} />
        <Pin cx={320 + 64 * 5} ty={Y - 10} kind="y" h={78} op={ease(f, hl[1] + 4, 8)} />
        <Pin cx={320 + 64 * 8} ty={Y - 10} kind="xy" h={78} op={ease(f, hl[2] + 4, 8)} />
      </Svg>
      <ChoiceChips x={190} y={730} start={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const Y = 330;
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Axis y={Y} />
        <Houses y={Y} start={0} gap={1} mark={[9]} />
        <Pin cx={px(4)} ty={Y - 8} kind="x" h={100} op={ease(f, L(scene, 0, 0.1), 10)} />
        <Bracket x1={px(4)} x2={px(9)} y={470} color={GREEN} start={L(scene, 0, 0.5)} />
      </Svg>
      <Lbl x={px(9)} y={220} w={300} align="center" size={52} color="#d97706" weight={900} start={L(scene, 0, 0.35)}>k = 9</Lbl>
      <TexRow x={px(6.5)} y={490} w={900} tex={String.raw`|x-k| = \text{distance}`} size={60} start={L(scene, 0, 0.6)} />
      <Chip x={180} y={620} start={L(scene, 1, 0.12)} color={PURPLE} solid size={56}>20 + 20 + 20 = 60 distances</Chip>
      <Chip x={180} y={720} start={L(scene, 1, 0.55)} color={GREEN} size={50}>make the total as small as possible</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={90} y={120} w={1250} start={0} pad="18px 34px">
      <div style={{ position: 'relative', height: 100 }}>
        <FFormula x={0} y={4} size={48} />
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 6 }}>k = 1 to 20 · smallest F?</div>
    </Card>
    <ChoiceChips x={90} y={420} start={() => 0} size={46} gap={18} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-street
const PAIRS = range(10).map((i) => i + 1); // pair i: i and 21 - i
export const Street: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 500;
  const hops = [3, 16, 5, 12, 19, 8];
  const hopT = hops.map((_, i) => L(scene, 1, 0.1 + i * 0.14));
  let wander = hops[0];
  hops.forEach((h, i) => { wander += (h - (i === 0 ? hops[0] : hops[i - 1])) * ease(f, hopT[i], 6); });
  const pinFade1 = ease(f, L(scene, 1, 0.02), 8) * (1 - ease(f, L(scene, 2, 0.02), 8));
  // line 3: pin inside the 3-18 pair, then outside it
  const out = ease(f, L(scene, 3, 0.52), 10);
  const pin3 = 9 + (2 - 9) * out;
  const pin3o = ease(f, L(scene, 3, 0.0), 8) * (1 - ease(f, L(scene, 4, 0.0), 8));
  // line 4: pin at 10
  const pin4o = ease(f, L(scene, 4, 0.0), 8);
  const arcDraw = (i: number) => ease(f, L(scene, 2, 0.1 + (i - 1) * 0.075), 14);
  const glow = ease(f, L(scene, 3, 0.0), 10) * (1 - ease(f, L(scene, 4, 0.0), 10));
  const inside = out < 0.5;
  const segCol = inside ? GREEN : RED;
  const a = px(3), b = px(18);
  const pp = px(pin3);
  return (
    <>
      <Svg>
        <Axis y={Y} />
        {/* gold middle band for line 4 */}
        <rect x={px(10)} y={Y - 200} width={px(11) - px(10)} height={200} fill="#f5b800" opacity={0.45 * pin4o} rx={6} />
        {PAIRS.map((i) => {
          const x1 = px(i), x2 = px(21 - i);
          const rx = (x2 - x1) / 2, ry = rx * 0.3;
          const hot = i === 3;
          const o = ease(f, L(scene, 2, 0.1), 6) * (glow > 0 ? (hot ? 1 : 1 - 0.75 * glow) : 1);
          return (
            <path key={i} d={`M ${x1} ${Y - 20} A ${rx} ${ry} 0 0 1 ${x2} ${Y - 20}`} fill="none" stroke={hot && glow > 0 ? '#f59e0b' : C.blue} strokeWidth={hot && glow > 0 ? 10 : 5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arcDraw(i)} opacity={o} />
          );
        })}
        <Houses y={Y} start={0} gap={2} />
        <Pin cx={px(wander)} ty={Y - 18} kind="x" h={84} op={pinFade1} />
        <Pin cx={pp} ty={Y - 18} kind="x" h={84} op={pin3o} />
        <Pin cx={px(10)} ty={Y - 18} kind="x" h={84} op={pin4o} />
        {/* line 3: the two distances of the 3-18 pair */}
        <g opacity={pin3o}>
          <line x1={Math.min(pp, a)} x2={Math.max(pp, a)} y1={590} y2={590} stroke={segCol} strokeWidth={14} strokeLinecap="round" />
          <line x1={Math.min(pp, b)} x2={Math.max(pp, b)} y1={620} y2={620} stroke={segCol} strokeWidth={14} strokeLinecap="round" />
        </g>
        <Bracket x1={px(1)} x2={px(10)} y={600} color={GREEN} start={L(scene, 4, 0.5)} />
        <Bracket x1={px(10)} x2={px(20)} y={600} color={PURPLE} start={L(scene, 4, 0.62)} />
      </Svg>
      <Lbl x={960} y={150} w={1400} align="center" size={56} color={C.muted} start={L(scene, 0, 0.3)} end={L(scene, 2, 0.05)}>distance from x to each house, added up</Lbl>
      <Lbl x={960} y={150} w={1400} align="center" size={56} color={C.ink} start={L(scene, 2, 0.15)} end={L(scene, 3, 0.0)}>pair the outside houses</Lbl>
      <Lbl x={960} y={150} w={1400} align="center" size={60} color={GOLD_D} weight={900} start={L(scene, 3, 0.1)} end={L(scene, 3, 0.5)}>cost = 15 = the gap</Lbl>
      <Lbl x={960} y={150} w={1400} align="center" size={60} color={RED} weight={900} start={L(scene, 3, 0.58)} end={L(scene, 4, 0.0)}>more than 15</Lbl>
      <TexRow x={150} y={625} tex={String.raw`9+8+\cdots+1=45`} size={54} start={L(scene, 4, 0.5)} />
      <TexRow x={1100} y={625} tex={String.raw`1+2+\cdots+10=55`} size={54} start={L(scene, 4, 0.62)} />
      <TexRow x={960} y={715} w={900} tex={String.raw`45+55=100`} size={68} start={L(scene, 4, 0.78)} box={C.green} />
    </>
  );
};

// ============================================================ sol1-clash
export const Clash: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const OX = 330, UU = 70;
  const mx = (v: number) => OX + v * UU;
  const rows = [220, 380, 540];
  const names: ['x' | 'y' | 'xy', string, string][] = [['x', 'x', GREEN], ['y', 'y', GREEN], ['xy', 'x + y', PURPLE]];
  const mv = ease(f, L(scene, 1, 0.12), 18);
  const fly = ease(f, L(scene, 1, 0.3), 26);
  const arc = Math.sin(fly * Math.PI) * 60;
  const pinPos = [10.5 - 0.5 * mv, 10.5 - 0.5 * mv, 10.5 + 9.5 * fly];
  const heads = [48, 48, 48];
  return (
    <>
      <Svg>
        {rows.map((y, r) => (
          <g key={r}>
            <rect x={mx(10)} y={y - 120} width={UU} height={120} fill="#f5b800" opacity={0.4 * ease(f, L(scene, 0, 0.1 + r * 0.15), 10)} rx={6} />
            <Axis y={y} ox={OX} u={UU} fs={34} />
            <Houses y={y} ox={OX} u={UU} r={11} start={r * 3} gap={1} />
            <Pin cx={mx(pinPos[r])} ty={y - 12 - (r === 2 ? arc : 0)} kind={names[r][0]} h={heads[r]} op={ease(f, 0, 8)} />
          </g>
        ))}
      </Svg>
      {rows.map((y, r) => (
        <Chip key={r} x={mx(15)} y={y - 96} start={L(scene, 0, 0.1 + r * 0.15)} color={r === 2 && f > L(scene, 1, 0.55) ? RED : C.green} solid size={44}>
          {r === 2 && f > L(scene, 1, 0.55) ? '190' : '100'}
        </Chip>
      ))}
      <Lbl x={60} y={rows[0] - 76} w={220} size={52} color={GREEN} weight={900} start={0}>x</Lbl>
      <Lbl x={60} y={rows[1] - 76} w={220} size={52} color={GREEN} weight={900} start={0}>y</Lbl>
      <Lbl x={60} y={rows[2] - 76} w={220} size={52} color={PURPLE} weight={900} start={0}>x + y</Lbl>
      <Lbl x={960} y={690} w={1200} align="center" size={64} color={RED} weight={900} start={L(scene, 0, 0.62)} end={L(scene, 1, 0.1)}>not all at once!</Lbl>
      <TexRow x={mx(5)} y={rows[2] + 50} tex={String.raw`19+18+\cdots+1=190`} size={50} color={RED} start={L(scene, 1, 0.62)} />
      <TexRow x={960} y={690} w={1200} tex={String.raw`100+100+190=390`} size={66} color={RED} start={L(scene, 1, 0.8)} box={RED} />
    </>
  );
};
