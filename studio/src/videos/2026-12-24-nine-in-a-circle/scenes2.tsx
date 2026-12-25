import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import {
  Card, CHIME, Choices, D, Disc, Dot, GLine, GraphAxes, gx, gy, GREY, lerp, Lbl, Mk, ORANGE, Pair, Pill, QCard7, Ring, ringPos, Svg, TexAt, TICK, two, zero,
} from './parts';

const L = at;
const val = (v: number, top = 2): D => (v === top ? { k: 'two', t: String(top) } : { k: 'zero', t: '0' });
const FILL = [2, 0, 2, 0, 2, 0, 2, 0, 0];
const lab = (i: number, name = 'a'): D => ({ k: 'lab', t: name, sub: String(i + 1) });
const coinLab = (i: number): D => ({ k: 'coin', t: 'a', sub: String(i + 1) });

// ============================================================ sol2-coins
export const Sol2Coins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const discs: D[] = range(9).map((i) => {
    const p = ease(f, L(scene, 0, 0.15) + i * 3, 14);
    return { ...(p < 0.5 ? lab(i) : coinLab(i)), sx: Math.max(0.04, Math.abs(1 - 2 * p)) };
  });
  const rows = [
    { a: two, b: { k: 'H', t: 'H' } as D, s: 'always heads', c: C.primary },
    { a: zero, b: { k: 'T', t: 'T' } as D, s: 'always tails', c: C.violet },
    { a: { k: 'oth', t: '1' } as D, b: { k: 'tag', lo: 'T', hi: 'H' } as D, s: 'H or T, fair', c: C.muted },
  ];
  return (
    <>
      <Svg>
        <Ring discs={discs} />
        {rows.map((r, k) => <Pair key={k} x={960} y={140 + k * 100} a={r.a} b={r.b} sp={190} col={r.c} w={8} r={46} op={ease(f, L(scene, 1, 0.12 + 0.28 * k), 10)} />)}
      </Svg>
      {rows.map((r, k) => <Lbl key={k} x={1250} y={140 + k * 100 - 28} size={50} color={r.c} start={L(scene, 1, 0.12 + 0.28 * k)} w={600}>{r.s}</Lbl>)}
      <TexAt x={900} y={410} start={L(scene, 2, 0.35)} tex={'P(\\text{heads})=\\dfrac{a}{2}'} size={64} color={C.primary} />
      <TexAt x={900} y={580} w={960} start={L(scene, 3, 0.3)} tex={'P(\\text{tails})=\\dfrac{2-a}{2}'} size={64} color={C.violet} />
      <TexAt x={900} y={735} w={960} start={L(scene, 3, 0.75)} tex={'\\text{same as }1-\\dfrac a2'} size={48} color={C.muted} />
    </>
  );
};

// ============================================================ sol2-chance
export const Sol2Chance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const discs: D[] = range(9).map((i) => coinLab(i));
  const fly = ease(f, L(scene, 2, 0.6), 36);
  const chips = range(9).map((i) => ({ i, t: 'p', col: C.violet, op: ease(f, L(scene, 2, 0.08 + 0.05 * i), 8) * (1 - fly) }));
  const BX = 1380;
  const BY = 190;
  return (
    <>
      <Svg>
        <Ring discs={discs} chips={chips} />
        <g opacity={1 - ease(f, l2, 8)}>
          <Pair x={960} y={150} a={{ k: 'coin', t: 'a' }} b={{ k: 'coin', t: 'b' }} sp={300} col={C.violet} w={8} r={50} op={ease(f, L(scene, 0, 0.05), 10)} />
        </g>
        <g opacity={ease(f, L(scene, 2, 0.15), 10)}>
          <rect x={1000} y={BY - 70} width={720} height={140} rx={30} fill="#fff" stroke={C.violet} strokeWidth={6} />
        </g>
        {range(9).map((i) => {
          const [px, py] = ringPos(i);
          const a = ((-90 + 40 * (i + 0.5)) * Math.PI) / 180;
          const cx0 = 480 + 335 * Math.cos(a);
          const cy0 = 460 + 335 * Math.sin(a);
          const t = fly * (1 - 0.0 * px * py);
          return fly > 0 ? <circle key={i} cx={lerp(cx0, BX + (i - 4) * 36, t)} cy={lerp(cy0, BY + 30, t)} r={16} fill={C.violet} /> : null;
        })}
      </Svg>
      <Lbl x={900} y={290} w={960} size={44} color={C.violet} start={L(scene, 0, 0.55)} end={l2}>two separate flips, so the chances multiply</Lbl>
      <TexAt x={900} y={365} start={L(scene, 0, 0.7)} end={l2} tex={'\\dfrac a2\\times\\dfrac{2-b}{2}'} size={72} />
      <TexAt x={900} y={560} start={L(scene, 1, 0.1)} end={l2} tex={'=\\dfrac{\\textcolor{#7b61ff}{a(2-b)}}{4}'} size={72} />
      <Lbl x={1360} y={BY - 58} w={680} align="center" size={44} color={C.violet} start={L(scene, 2, 0.2)}>average drops per round</Lbl>
      <Lbl x={900} y={330} w={960} size={44} color={C.muted} start={L(scene, 2, 0.1)}>p = chance of heads, then tails</Lbl>
      <Lbl x={900} y={430} w={960} size={48} color={C.muted} start={L(scene, 2, 0.8)}>chance ¼ adds ¼ to the average</Lbl>
      <TexAt x={900} y={570} start={L(scene, 3, 0.3)} tex={'\\text{total}=4\\times(\\text{average drops})'} size={64} color={C.violet} />
    </>
  );
};

// ============================================================ sol2-bound
const COINS = [1, 1, 0, 1, 0, 0, 1, 0, 0]; // H H T H T T H T T
export const Sol2Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const discs: D[] = COINS.map((h) => ({ k: h ? 'H' : 'T', t: h ? 'H' : 'T' }));
  const kind = (i: number) => (COINS[i] === 1 && COINS[(i + 1) % 9] === 0 ? 'HT' : COINS[i] === 0 && COINS[(i + 1) % 9] === 1 ? 'TH' : '');
  const arrows = range(9).map((i) => {
    const k = kind(i);
    const t = L(scene, 0, 0.4 + 0.04 * i);
    return k === 'HT' ? { i, col: ORANGE, w: 13, op: ease(f, t, 8) } : k === 'TH' ? { i, col: C.violet, w: 13, op: ease(f, t, 8) } : { i, op: 1 };
  });
  const bx = (k: number) => 900 + 80 * k;
  return (
    <>
      <Svg>
        <Ring discs={discs} arrows={arrows} />
        {range(10).map((k) => {
          const pair = Math.floor(k / 2);
          const t = L(scene, 1, 0.08 + 0.1 * pair) + (k % 2) * 4;
          const fill = ease(f, t, 8);
          const over = k === 9;
          const col = over ? C.red : k % 2 === 0 ? ORANGE : C.violet;
          return (
            <g key={k} opacity={over ? ease(f, L(scene, 1, 0.8), 8) : 1}>
              <rect x={bx(k)} y={150} width={70} height={76} rx={14} fill={fill > 0 && (!over || true) ? col : '#fff'} fillOpacity={0.15 + 0.85 * fill * (over ? 0.35 : 1)} stroke={over ? C.red : GREY} strokeWidth={4} strokeDasharray={over ? '10 7' : undefined} />
            </g>
          );
        })}
      </Svg>
      <Lbl x={900} y={100} w={900} size={38} color={C.muted} start={L(scene, 1, 0.02)}>the nine gaps in the circle</Lbl>
      <Lbl x={900} y={240} w={700} size={44} color={C.ink} start={L(scene, 1, 0.55)} end={L(scene, 1, 0.8)}>4 pairs = 8 gaps</Lbl>
      <TexAt x={900} y={245} start={L(scene, 1, 0.8)} tex={'5\\text{ pairs}=10\\text{ gaps}>9'} size={52} color={C.red} />
      <Mk x={bx(9) + 4} y={235} size={60} start={L(scene, 1, 0.88)} />
      <TexAt x={900} y={350} start={L(scene, 2, 0.2)} tex={'\\text{drops}\\le4\\ \\Rightarrow\\ \\text{average}\\le4'} size={56} />
      <TexAt x={900} y={470} start={L(scene, 3, 0.35)} tex={'4\\times4=16'} size={84} color={C.primary} />
      <Lbl x={900} y={590} w={960} size={40} color={C.muted} start={L(scene, 3, 0.6)}>2, 0, 2, 0, 2, 0, 2, 0, 0 reaches it</Lbl>
      <Card x={900} y={690} w={960} border={C.primary} size={44} start={L(scene, 4, 0.45)}>Pieces look like chances? Try coins.</Card>
    </>
  );
};

// ============================================================ traps
const ALL1: D = { k: 'oth', t: '1' };
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const l2 = L(scene, 2, 0);
  const l3 = L(scene, 3, 0);
  const stepD = (i: number) => L(scene, 0, 0.12 + 0.07 * i);
  let discs: D[];
  if (f < l3) {
    discs = range(9).map((i) => (i < 8 ? (f >= stepD(i) ? val(i % 2 === 0 ? 2 : 0) : { k: 'tag' as const }) : f >= L(scene, 0, 0.85) ? { ...two, ring: f >= l1 ? C.red : undefined } : { k: 'tag' as const }));
  } else discs = range(9).map(() => ALL1);
  const arrows = range(9).map((i) => (f < l3 && i === 8 && f >= l1 ? { i, col: C.red, w: 13 } : f < l3 && i < 8 && i % 2 === 0 && f >= stepD(i + 1) ? { i, col: ORANGE, w: 13 } : { i }));
  const chips = f < l3 ? (f >= l1 ? [{ i: 8, t: '0', col: C.red }] : []) : range(9).map((i) => ({ i, t: '1', op: ease(f, l3 + 6 + 4 * i, 8) }));
  const tenAt = (k: number) => L(scene, 2, 0.15 + 0.05 * k);
  return (
    <>
      <Svg>
        <Ring discs={discs} arrows={arrows} chips={chips} />
        {range(10).map((k) => (
          <g key={k} opacity={ease(f, tenAt(k), 8) * (f < l2 || f >= l3 ? 0 : 1)}>
            <Disc x={940 + 92 * k} y={420} d={val(k % 2 === 0 ? 2 : 0)} r={38} />
          </g>
        ))}
      </Svg>
      <Card x={900} y={100} w={960} border={C.red} size={52} start={0} end={l2}>Choice D: 18</Card>
      <Card x={900} y={100} w={960} border={C.red} size={52} start={l2} end={l3}>Choice E: 20</Card>
      <Card x={900} y={100} w={960} border={C.red} size={52} start={l3}>Choice A: 9</Card>
      <TexAt x={900} y={240} start={L(scene, 1, 0.1)} end={l2} tex={'4\\tfrac12\\times4=18'} size={72} />
      <div style={{ position: 'absolute', left: 890, top: 285, width: 460 * ease(f, L(scene, 1, 0.4), 10), height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-6deg)', opacity: f < l2 ? 1 : 0 }} />
      <TexAt x={900} y={380} start={L(scene, 1, 0.6)} end={l2} tex={'2,\\ 2\\ \\text{meet:}\\ 2\\times(2-2)=0'} size={56} color={C.red} />
      <TexAt x={900} y={240} start={L(scene, 2, 0.1)} end={l3} tex={'5\\times4=20'} size={72} />
      <Lbl x={900} y={520} w={900} size={46} color={C.red} start={L(scene, 2, 0.6)} end={l3}>5 pairs = 10 numbers, the ring has 9</Lbl>
      <TexAt x={900} y={240} start={L(scene, 3, 0.2)} tex={'1\\times(2-1)=1'} size={72} />
      <TexAt x={900} y={360} start={L(scene, 3, 0.55)} tex={'9\\times1=9'} size={72} />
    </>
  );
};

// ============================================================ traps-more
export const TrapsMore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const v = 1 + Math.sin((f - 0) / 14); // 0..2, back and forth
  const B = [2, 0, 0, 2, 0, 0, 2, 0, 0];
  let discs: D[];
  let arrows: { i: number; col?: string; w?: number }[];
  let chips: { i: number; t: string; col?: string; op?: number }[];
  if (f < l1) {
    discs = range(9).map((i) => (i === 2 ? { k: 'oth', t: 'x', sc: 1.1 } : ALL1));
    arrows = range(9).map((i) => ({ i }));
    chips = [{ i: 1, t: '2−x', col: C.violet }, { i: 2, t: 'x', col: C.violet }, ...[0, 3, 4, 5, 6, 7, 8].map((i) => ({ i, t: '1' }))];
  } else {
    discs = B.map((b) => val(b));
    arrows = range(9).map((i) => (i % 3 === 0 ? { i, col: ORANGE, w: 13, op: ease(f, l1 + 10 + 12 * (i / 3), 8) } : { i }));
    chips = range(9).map((i) => ({ i, t: i % 3 === 0 ? '4' : '0', col: i % 3 === 0 ? ORANGE : GREY, op: ease(f, l1 + 10 + 4 * i, 8) }));
  }
  return (
    <>
      <Svg>
        <Ring discs={discs} arrows={arrows} chips={chips} />
        <g opacity={f < l1 ? ease(f, 0, 8) : 0}>
          <line x1={1000} y1={470} x2={1600} y2={470} stroke={GREY} strokeWidth={9} strokeLinecap="round" />
          <circle cx={1000 + 300 * v} cy={470} r={22} fill={C.violet} />
          <text x={1000} y={540} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>0</text>
          <text x={1600} y={540} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>2</text>
        </g>
      </Svg>
      <Pill x={900} y={380} color={C.violet} size={40} start={0} end={l1}>slide x from 0 to 2</Pill>
      <TexAt x={900} y={110} start={L(scene, 0, 0.2)} end={l1} tex={'(2-x)+x=2'} size={68} color={C.violet} />
      <TexAt x={900} y={220} start={L(scene, 0, 0.5)} end={l1} tex={'7+2=9\\ \\text{always}'} size={68} />
      <Card x={900} y={100} w={960} border={C.red} size={52} start={l1}>Choice B: 12</Card>
      <TexAt x={900} y={250} start={L(scene, 1, 0.55)} tex={'3\\times4=12'} size={80} />
    </>
  );
};

// ============================================================ variant
const ring7 = (name: string, d?: (i: number) => D): D[] => range(7).map((i) => (d ? d(i) : { k: 'lab', t: name, sub: String(i + 1) }));
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Ring n={7} discs={ring7('b')} />
    </Svg>
    <QCard7 x={900} y={100} w={960} goalT={L(scene, 2, 0.1)} />
    <Pill x={900} y={600} color={C.violet} start={L(scene, 0, 0.5)}>0 ≤ each ≤ 3</Pill>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard7 x={100} y={100} w={1250} size={42} />
    <Pill x={100} y={600} color={C.violet} start={0}>0 ≤ each ≤ 3</Pill>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0);
  const V = [3, 0, 3, 0, 3, 0, 0];
  const tagAt = (i: number) => L(scene, 0, 0.1 + 0.1 * i);
  const fillAt = (i: number) => L(scene, 3, 0.04 + 0.1 * i);
  const discs: D[] = range(7).map((i) => {
    if (f >= fillAt(i)) return val(V[i], 3);
    if (f >= tagAt(i)) return { k: 'tag', hi: '3', ring: i === 6 && f >= L(scene, 2, 0.5) ? C.red : undefined };
    return lab(i, 'b');
  });
  const drops = [0, 2, 4];
  const dropT = (j: number) => L(scene, 3, 0.45 + 0.1 * j);
  const arrows = range(7).map((i) => {
    const j = drops.indexOf(i);
    return j >= 0 && f >= dropT(j) ? { i, col: ORANGE, w: 13 } : { i };
  });
  const chips = f >= l3 ? range(7).map((i) => ({ i, t: drops.includes(i) ? '9' : '0', col: drops.includes(i) ? ORANGE : GREY, op: ease(f, l3 + 20 + 5 * i, 8) })) : [];
  const brackets = drops.map((i, j) => ({ i, op: ease(f, L(scene, 2, 0.2 + 0.12 * j), 10) * (1 - ease(f, l3, 10)) }));
  return (
    <>
      <Svg>
        <Ring n={7} discs={discs} arrows={arrows} chips={chips} brackets={brackets} />
      </Svg>
      <TexAt x={900} y={110} start={L(scene, 1, 0.1)} tex={'3\\times(3-0)=9'} size={76} color={ORANGE} />
      <TexAt x={900} y={240} start={L(scene, 1, 0.6)} tex={'\\text{every other case}=0'} size={64} color={C.muted} />
      <Pill x={10} y={190} color={C.red} size={34} start={L(scene, 2, 0.5)} end={l3}>left over</Pill>
      <Pill x={900} y={400} color={C.violet} start={L(scene, 2, 0.7)}>at most 3 drops</Pill>
      <TexAt x={900} y={540} start={L(scene, 3, 0.1)} tex={'3\\times9\\phantom{=27}'} size={90} />
      <TexAt x={900} y={540} start={L(scene, 3, 0.78)} tex={'3\\times9=27'} size={90} />
      <Answer x={1600} y={640} value="27" start={L(scene, 3, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ringO = ease(f, L(scene, 1, 0.1), 12);
  const g0 = ease(f, L(scene, 0, 0.5), 10);
  const drops = [0, 2, 4, 6];
  return (
    <>
      <Svg>
        <g opacity={ringO}>
          <Ring discs={FILL.map((v) => val(v))} arrows={range(9).map((i) => (drops.includes(i) ? { i, col: ORANGE, w: 13 } : { i }))} />
        </g>
        <GraphAxes start={L(scene, 0, 0.3)} />
        <GLine y0={2} y1={3} col={C.violet} start={L(scene, 0, 0.3)} />
        <Dot x={gx(0)} y={gy(2)} col={C.violet} r={22} ring op={g0} />
        <Dot x={gx(2)} y={gy(3)} col={C.violet} r={22} ring op={g0} />
      </Svg>
      <Card x={900} y={100} w={960} border={C.violet} size={48} start={L(scene, 0, 0.1)}>Straight line in each number? Test the ends.</Card>
      <Card x={900} y={300} w={960} border={C.primary} size={48} start={L(scene, 1, 0.1)}>Then count what fits.</Card>
      <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [Mk, Dot, Choices, Lbl, Pair, TexAt];
