import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BoxRow, type BoxSt, Card, CHIME, ChoicePills, Chip, Jump, L, Lbl, SwapArc, TexRow, bx, win } from './parts';

// ============================================================ sol1-ways
export const Ways: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const boxes: BoxSt[] = range(8).map(() => ({}));
  const undimAt = L(scene, 3, 0);
  boxes.forEach((b, i) => { if (i !== 0) { b.dimT = L(scene, 0, 0.5); b.dimEnd = i === 4 ? undimAt : undefined; } });
  boxes[0].hlT = L(scene, 0, 0.3);
  boxes[0].cards = [
    { n: 1, openT: L(scene, 1, 0.45), closeT: L(scene, 2, 0.15), hlT: L(scene, 1, 0.5) },
    { n: 5, openT: L(scene, 2, 0.45), op: 1 },
  ];
  // after line 4 the card 5 is "taken" (greyed)
  const taken = ease(f, L(scene, 4, 0.05), 10);
  if (taken > 0) boxes[0].cards![1] = { n: 5, openT: L(scene, 2, 0.45), op: 1 - 0.55 * taken };
  boxes[4].hlT = L(scene, 3, 0.3);
  boxes[4].hlColor = C.violet;
  const fanN = [1, 2, 3, 4, 6, 7, 8];
  const fanO = ease(f, L(scene, 4, 0.3), 14);
  const f6 = ease(f, L(scene, 5, 0.2), 12);
  const cx5 = bx({}, 4);
  return (
    <>
      <BoxRow boxes={boxes} />
      <Jump a={0} b={4} start={L(scene, 3, 0.1)} fade={L(scene, 4, 0.2)} />
      {fanO > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {fanN.map((n, i) => {
            const a = (-54 + i * 18) * (Math.PI / 180);
            const R = 168;
            const px = cx5 + R * Math.sin(a), py = 338 - R * Math.cos(a) + 18 * (1 - fanO);
            const isOne = n === 1;
            const dim = 1 - 0.65 * f6 * (isOne ? 0 : 1);
            const lift = isOne ? -26 * f6 : 0;
            return (
              <g key={n} opacity={fanO * dim} transform={`translate(${px} ${py + lift}) rotate(${(a * 180) / Math.PI})`}>
                <rect x={-30} y={-40} width={60} height={80} rx={10} fill="#fff" stroke={isOne && f6 > 0.1 ? C.green : C.violet} strokeWidth={isOne && f6 > 0.1 ? 8 : 4} />
                <text y={16} textAnchor="middle" fontSize={46} fontWeight={900} fill={C.violet}>{n}</text>
              </g>
            );
          })}
        </svg>
      )}
      <Lbl x={bx({}, 0)} y={470} w={300} align="center" start={L(scene, 4, 0.1)} size={44} color={C.muted}>taken</Lbl>
      <Chip x={cx5 - 120} y={470} start={L(scene, 3, 0.5)} color={C.violet} size={44}>need card 1</Chip>
      {/* right panel */}
      <Lbl x={1050} y={190} start={L(scene, 1, 0.1)} size={46}>Way 1: card 1 in box 1</Lbl>
      <TexRow x={1620} y={160} tex={'\\dfrac18'} size={64} start={L(scene, 1, 0.55)} />
      <Lbl x={1050} y={390} start={L(scene, 2, 0.1)} size={46}>Way 2: some other card</Lbl>
      <TexRow x={1620} y={360} tex={'\\dfrac78'} size={64} start={L(scene, 2, 0.6)} end={L(scene, 5, 0.65)} />
      <TexRow x={1050} y={520} tex={'\\dfrac78\\times\\dfrac17'} size={64} start={L(scene, 5, 0.65)} end={L(scene, 6, 0.1)} />
      <TexRow x={1050} y={520} tex={'\\dfrac{\\cancel{7}}{8}\\times\\dfrac{1}{\\cancel{7}}=\\dfrac18'} size={64} start={L(scene, 6, 0.3)} />
      <TexRow x={150} y={640} tex={'\\dfrac18+\\dfrac18=\\dfrac14'} size={84} start={L(scene, 7, 0.4)} box={C.violet} />
    </>
  );
};

// ============================================================ sol1-sum
export const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const boxes: BoxSt[] = range(8).map(() => ({}));
  const s0 = L(scene, 0, 0.18), s1 = L(scene, 0, 0.92);
  const k = Math.max(0, Math.min(7, Math.floor(((f - s0) / (s1 - s0)) * 8)));
  const started = f >= s0;
  const tagO = ease(f, s0 - 6, 8);
  const toggles = ease(f, L(scene, 1, 0.1), 10) * (1 - ease(f, L(scene, 2, 0), 8));
  const hash = (i: number, t: number) => ((i * 2654435761 + t * 40503) >>> 7) % 4;
  const tag = (i: number, o: number, big: boolean) => (
    <div key={i} style={{ position: 'absolute', left: bx({}, i) - 45, top: 235, width: 90, height: 112, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, background: big ? C.violetSoft : 'transparent', borderRadius: 22, border: big ? `4px solid ${C.violet}` : 'none' }}>
      <Tex tex={'\\dfrac14'} size={52} />
    </div>
  );
  return (
    <>
      <BoxRow boxes={boxes} />
      {started && range(8).filter((i) => i < k).map((i) => tag(i, 0.3 * tagO, false))}
      {started && tag(k, tagO, true)}
      <Lbl x={1050} y={110} start={s0} size={50} color={C.muted}>one tag, slid through every box</Lbl>
      <Lbl x={1050} y={190} start={s0} size={110} color={C.violet} weight={900}>× {started ? k + 1 : 1}</Lbl>
      {toggles > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={toggles}>
          {range(8).map((i) => {
            const one = hash(i, Math.floor(f / 16)) === 0;
            return (
              <g key={i}>
                <circle cx={bx({}, i)} cy={500} r={34} fill={one ? C.green : '#e9ecf4'} />
                <text x={bx({}, i)} y={517} textAnchor="middle" fontSize={48} fontWeight={900} fill={one ? '#fff' : C.muted}>{one ? 1 : 0}</text>
              </g>
            );
          })}
        </svg>
      )}
      <Lbl x={150} y={560} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} size={48} color={C.muted}>each box: 1 or 0</Lbl>
      <Card x={1050} y={380} w={830} size={44} start={L(scene, 1, 0.5)} color={C.violet}>average count = add up the chances</Card>
      <TexRow x={1050} y={520} tex={'8\\times\\dfrac14=2'} size={92} start={L(scene, 2, 0.45)} box={C.green} />
      <Card x={150} y={560} w={880} size={44} start={L(scene, 3, 0.1)} color={C.amber}>The boxes affect each other, but averages still add up.</Card>
      <ChoicePills x={150} y={730} start={() => -1} always size={48} gap={18} hl={[1, C.green, L(scene, 2, 0.88)]} />
      <Sequence from={L(scene, 2, 0.88)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const boxes: BoxSt[] = range(8).map(() => ({}));
  const reset = L(scene, 2, 0);
  const swapT = L(scene, 7, 0.1);
  const pairT = L(scene, 4, 0.35);
  // demo (lines 0-1): box 2 is a home box; boxes 5 and 7 swap cards
  boxes[1].cards = [{ n: 2, openT: L(scene, 1, 0.3), closeT: reset }];
  boxes[4].cards = [{ n: 7, openT: L(scene, 1, 0.62), closeT: reset }];
  boxes[6].cards = [{ n: 5, openT: L(scene, 1, 0.62), closeT: reset }];
  boxes[1].goodT = L(scene, 1, 0.4); boxes[1].goodEnd = reset;
  boxes[4].goodT = boxes[6].goodT = L(scene, 1, 0.85); boxes[4].goodEnd = boxes[6].goodEnd = reset;
  // lines 2-3: box 1 holds card 1 (a home box); every box can be home
  boxes[0].cards = [
    { n: 1, openT: L(scene, 2, 0.4), closeT: L(scene, 4, 0) },
    { n: 2, openT: L(scene, 5, 0.5) },
  ];
  boxes[0].goodT = L(scene, 2, 0.6); boxes[0].goodEnd = L(scene, 4, 0);
  range(8).forEach((i) => { boxes[i].hlT = L(scene, 3, 0.1 + i * 0.07); boxes[i].hlEnd = L(scene, 4, 0); boxes[i].hlColor = C.green; });
  // lines 4-8: the pair of boxes 1 and 2
  boxes[0].hlT = undefined; boxes[0].hlEnd = undefined;
  [0, 1].forEach((i) => { boxes[i].dimT = undefined; });
  boxes[1].cards = [...(boxes[1].cards ?? []), { n: 1, openT: L(scene, 6, 0.5) }];
  boxes[0].good2T = boxes[1].good2T = swapT;
  return (
    <>
      <BoxRow boxes={boxes} />
      <PairOutline pairT={pairT} swapT={swapT} />
      <SwapArc a={4} b={6} start={L(scene, 1, 0.8)} end={reset} />
      <SwapArc a={0} b={1} start={swapT} />
      <Lbl x={1050} y={100} w={830} align="center" start={L(scene, 0, 0.3)} size={46} color={C.muted}>a good box is one of two kinds</Lbl>
      <Card x={1050} y={170} w={400} size={44} start={L(scene, 1, 0.3)} color={C.green}>Home box</Card>
      <Card x={1480} y={170} w={400} size={44} start={L(scene, 1, 0.62)} color={C.violet}>Swap</Card>
      <TexRow x={1250} y={290} w={390} tex={'\\dfrac18'} size={64} start={L(scene, 2, 0.6)} />
      <TexRow x={1250} y={475} w={390} tex={'8\\times\\dfrac18=1'} size={60} start={L(scene, 3, 0.55)} color={C.green} />
      <TexRow x={1680} y={268} w={400} tex={'\\dbinom82=28'} size={50} start={L(scene, 4, 0.5)} />
      <TexRow x={1680} y={410} w={400} tex={'\\dfrac18\\times\\dfrac17=\\dfrac1{56}'} size={54} start={L(scene, 7, 0.45)} />
      <TexRow x={1680} y={565} w={400} tex={'28\\times\\dfrac1{56}=\\dfrac12'} size={54} start={L(scene, 8, 0.5)} />
      <TexRow x={1680} y={705} w={400} tex={'2\\times\\dfrac12=1'} size={52} start={L(scene, 9, 0.62)} color={C.green} />
      <Lbl x={580} y={560} w={900} align="center" start={L(scene, 9, 0.25)} end={L(scene, 10, 0)} size={100} color={C.violet} weight={900}>TWO</Lbl>
      <TexRow x={bx({}, 0) - 30} y={470} tex={'\\dfrac18'} size={56} start={L(scene, 5, 0.6)} end={swapT} />
      <TexRow x={bx({}, 1) - 30} y={470} tex={'\\dfrac17'} size={56} start={L(scene, 6, 0.6)} end={swapT} />
      <TexRow x={150} y={560} tex={'1+1=2'} size={104} start={L(scene, 10, 0.4)} box={C.green} />
      <Card x={150} y={720} w={430} size={40} start={L(scene, 11, 0.25)} color={C.green}>Way 1: quicker</Card>
      <Card x={610} y={720} w={640} size={40} start={L(scene, 11, 0.55)} color={C.violet}>Way 2: shows the structure</Card>
    </>
  );
};

/** Purple outline on boxes 1 and 2 (the pair being tested), until the swap is confirmed. */
const PairOutline: React.FC<{ pairT: number; swapT: number }> = ({ pairT, swapT }) => {
  const f = useCurrentFrame();
  const o = win(f, pairT, swapT);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={o}>
      <rect x={140} y={350} width={210} height={110} rx={22} fill="none" stroke={C.violet} strokeWidth={6} strokeDasharray="14 10" />
    </svg>
  );
};
void Jump; void ChoicePills;
