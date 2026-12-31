import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { AMB, AMB_T, ARM, Arrow, BLU, BLU_T, Corner, Draw, figL, figR, GRASS, GRASS_T, GRN, GRN_T, HOLE, map, MIDSQ, mix, type P, Ov, PATH_T, Piece, Pill, poly, pulse, span, SQ10, T, TRIS } from './kit';
import { Chime, EqRow, Mk, Say, Snap, wf } from './parts';

const RED = C.red;
const DKG = '#0a9f6a';

/** The half circle (radius r) unrolling to a straight upright line of the same length; its lower end is at `b`. p = 0 curve, 1 line. */
const unroll = (b: P, r: number, p: number): P[] => {
  const len = Math.PI * r;
  const n = 120;
  const out: P[] = [b];
  for (let i = 0; i < n; i++) {
    // heading: a half circle turns from 0° to 180° (up = 90°); flattening shrinks the turn round 90°
    const th = Math.PI / 2 + (Math.PI * (i + 0.5) / n - Math.PI / 2) * (1 - p);
    const [x, y] = out[i];
    out.push([x + (Math.cos(th) * len) / n, y - (Math.sin(th) * len) / n]);
  }
  return out;
};

// ================================================================= TRAPS
const Head: React.FC<{ t: string; s: number; out?: number; color?: string }> = ({ t, s, out, color = RED }) => {
  const f = useCurrentFrame();
  return <Pill x={60} y={128} t={t} color={color} size={54} o={ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out - 6, 8))} />;
};
const K = 38;
const RA = figR(110, 560, K);
const RBx = 1180;
const M = map(140, 780, 44);
const rc = (x0: number, y0: number, x1: number, y1: number) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((p) => M(p as P)));

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  // --- trap 1
  const o1 = 1 - ease(f, L(2) - 8, 8);
  const tC = w(1, 'each curved');
  const mv = ease(f, tC, 44);
  const b0: P = [110 + 10 * K, 560];
  const curve = unroll([b0[0] + (720 - b0[0]) * mv, b0[1] + (690 - b0[1]) * mv], 3 * K, mv);
  // --- trap 2
  const o2 = span(f, L(2), L(4) - 8);
  const thr = w(3, 'one of three');
  const tCut = w(3, "it's");
  const q = w(3, 'one fourth');
  const [SX, SY, SS] = [220, 260, 500];
  // --- trap 3
  const o3 = span(f, L(4), L(6) - 8);
  const tTwo = w(4, 'two straight');
  const tCr = w(4, 'cross');
  const tSub = w(5, 'both');
  const tX = w(5, 'crossing');
  const tSl = w(5, 'slide');
  const off = 1 - ease(f, tSl - 8, 12);
  const s3 = ease(f, tSl + 4, 40);
  const all = ease(f, w(5, 'together'), 12);
  const [e1, e2, e3] = [w(5, 'eighteen'), w(5, 'by ten', 1), w(5, 'one hundred')];
  // --- when not to cut
  const tTri = w(6, 'if you');
  return (
    <>
      {o1 > 0 && (
        <div style={{ opacity: o1 }}>
          <Head t="Trap 1: the perimeter" s={w(0, 'trap')} />
          <Ov>
            <path d={RA.full} fill={BLU_T} stroke={BLU} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, 0, 10)} />
            <g opacity={ease(f, w(0, 'area'), 10)}>
              <rect x={RBx} y={560 - 6 * K} width={10 * K} height={6 * K} fill={GRN_T} stroke={GRN} strokeWidth={6} />
            </g>
            <path d={RA.full} fill="none" stroke={RED} strokeWidth={11} strokeLinejoin="round" opacity={span(f, w(0, 'perimeter'), L(1))} />
            <Draw pts={[[RBx, 560], [RBx, 560 - 6 * K], [RBx + 10 * K, 560 - 6 * K], [RBx + 10 * K, 560], [RBx, 560]]} p={ease(f, w(0, 'perimeter'), 24)} c={RED} w={11} o={1 - ease(f, tC, 10)} />
            <T x={RBx + 5 * K} y={560 - 6 * K - 38} o={ease(f, w(1, 'the perimeter'), 8)}>10</T>
            <T x={RBx + 10 * K + 34} y={560 - 3 * K} o={ease(f, w(1, 'the perimeter'), 8)}>6</T>
            {/* the curved edge comes off, unrolls (same length) and stands next to a straight 6 */}
            <Draw pts={[[850, 690], [850, 690 - 6 * K]]} p={ease(f, tC + 10, 16)} c={C.ink} w={13} />
            <T x={895} y={690 - 3 * K} s={56} o={ease(f, tC + 16, 8)}>6</T>
            <path d={RA.edgeR} fill="none" stroke={RED} strokeWidth={11} opacity={span(f, tC - 8, tC + 20)} />
            {f >= tC && <Draw pts={curve} p={1} c={RED} w={13} />}
            <path d="M 670 690 H 900" stroke={C.muted} strokeWidth={4} strokeDasharray="10 9" opacity={ease(f, tC + 30, 10)} />
          </Ov>
          <Say x={890} y={236} w={700} align="center" start={w(0, 'same')} size={56} color={DKG} weight={900}>same area</Say>
          <Say x={300} y={590} w={560} align="center" start={w(1, 'our first')} size={52} color={RED} weight={900}>perimeter &gt; 32</Say>
          <EqRow x={1130} y={585} size={58} ps={['2\\times(10+6)', '=32']} ts={[w(1, 'perimeter'), w(1, 'thirty two')]} plain />
          <Say x={785} y={720} w={640} align="center" start={w(1, 'longer')} size={52} color={RED} weight={900}>curved edge &gt; 6</Say>
        </div>
      )}
      {o2 > 0 && (
        <div style={{ opacity: o2 }}>
          <Head t="Trap 2: pieces that aren't equal" s={L(2)} />
          <Ov>
            <rect x={SX} y={SY} width={SS} height={SS} fill="#fff" />
            <rect x={SX + SS / 2} y={SY} width={SS / 2} height={SS / 2} fill={BLU} fillOpacity={0.5} opacity={ease(f, w(3, 'shaded') - 24, 10)} />
            {range(3).map((i) => <rect key={i} x={SX + (i ? SS / 2 : 0)} y={SY + (i === 2 ? SS / 2 : 0)} width={SS / 2} height={i ? SS / 2 : SS} fill="none" stroke={RED} strokeWidth={14} opacity={span(f, w(2, 'counting') + 9 * i, w(2, 'counting') + 9 * i + 12)} />)}
            <Draw pts={[[SX + SS / 2, SY], [SX + SS / 2, SY + SS]]} p={1} />
            <Draw pts={[[SX + SS / 2, SY + SS / 2], [SX + SS, SY + SS / 2]]} p={1} />
            <Draw pts={[[SX, SY + SS / 2], [SX + SS / 2, SY + SS / 2]]} p={ease(f, tCut, 12)} dash c={GRN} w={9} />
            <rect x={SX} y={SY} width={SS} height={SS} fill="none" stroke={C.ink} strokeWidth={7} />
            {[[0.25, 0.5], [0.75, 0.25], [0.75, 0.75]].map(([a, b], i) => <T key={i} x={SX + a * SS} y={SY + b * SS} s={80} o={span(f, thr + 7 * i, tCut - 8)}>{i + 1}</T>)}
            {[[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]].map(([a, b], i) => <T key={i} x={SX + a * SS} y={SY + b * SS} s={80} c={DKG} o={ease(f, q + 3 * i, 8)}>{i + 1}</T>)}
          </Ov>
          <Say x={900} y={270} w={900} start={thr} size={60} weight={900}>3 pieces, but not equal</Say>
          <EqRow x={900} y={400} size={72} ps={['\\text{shaded}=', '\\dfrac{1}{4}']} ts={[w(3, 'shaded'), q]} />
          <EqRow x={900} y={590} size={72} last={RED} ps={['\\text{not}\\ ', '\\dfrac{1}{3}']} ts={[w(3, 'not one'), w(3, 'one third')]} />
          <Mk x={1370} y={435} ok start={q + 8} size={72} />
          <Mk x={1160} y={625} ok={false} start={w(3, 'third')} size={72} />
        </div>
      )}
      {o3 > 0 && (
        <div style={{ opacity: o3 }}>
          <Head t="Trap 3: taking a part away twice" s={L(4)} />
          <Ov>
            {/* the four pieces of grass: right ones 2 m left, top ones 2 m down */}
            <path d={rc(0, 0, 20, 12)} fill={f < tTwo + 24 ? GRASS_T : 'none'} stroke={C.muted} strokeWidth={5} strokeDasharray={f < tTwo ? undefined : '14 12'} />
            {([[0, 0, 8, 5], [10, 0, 20, 5], [0, 7, 8, 12], [10, 7, 20, 12]] as const).map(([a, b, c, d], i) => (
              f >= tTwo && <Piece key={i} d={rc(a, b, c, d)} dx={i % 2 ? -88 * s3 : 0} dy={i > 1 ? 88 * s3 : 0} p={i ? s3 : 0} at={M([(a + c) / 2, (b + d) / 2])} c={mix(all, i && s3 > 0 ? AMB : GRASS, GRN)} t={mix(all, i && s3 > 0 ? AMB_T : GRASS_T, GRN_T)} w={5} />
            ))}
            <g opacity={off}>
              <path d={rc(8, 0, 10, 12)} fill={PATH_T} opacity={ease(f, tTwo, 10)} />
              <path d={rc(0, 5, 20, 7)} fill={PATH_T} opacity={ease(f, tTwo + 10, 10)} />
              <path d={rc(8, 0, 10, 12)} fill="url(#hatchR)" opacity={ease(f, tSub, 8)} />
              <path d={rc(0, 5, 20, 7)} fill="url(#hatchR)" opacity={ease(f, tSub + 10, 8)} />
              <path d={rc(8, 5, 10, 7)} fill="#b01818" fillOpacity={0.35 + 0.6 * ease(f, tX, 8)} stroke="#b01818" strokeWidth={8} opacity={span(f, tCr, tCr + 24) + ease(f, tX, 8)} />
              <Arrow a={M([8, 10.7])} b={M([10, 10.7])} both h={16} o={span(f, w(4, 'two meters'), tSub)} />
              <T x={M([11.4, 0])[0]} y={M([0, 10.7])[1]} o={span(f, w(4, 'two meters'), tSub)}>2 m</T>
              <Arrow a={M([16, 5])} b={M([16, 7])} both h={16} o={span(f, w(4, 'two meters'), tSub)} />
              <T x={M([17.5, 0])[0]} y={M([0, 6])[1]} o={span(f, w(4, 'two meters'), tSub)}>2 m</T>
            </g>
            <path d={rc(0, 0, 18, 10)} fill={GRN_T} stroke={GRN} strokeWidth={10} strokeLinejoin="round" opacity={ease(f, w(5, 'together') + 8, 12)} />
            <T x={M([9, 0])[0]} y={M([0, 10])[1] - 38} s={56} o={ease(f, e1, 8)}>18 m</T>
            <T x={98} y={M([0, 5])[1]} s={56} up o={ease(f, e2, 8)}>10 m</T>
          </Ov>
          <Say x={1090} y={300} w={780} start={tSub} out={tSl} size={56} color={RED} weight={900}>subtract both paths?</Say>
          <Say x={1090} y={390} w={780} start={w(5, 'gone')} out={tSl} size={56} color="#b01818" weight={900}>crossing counted twice</Say>
          <Say x={1090} y={300} w={780} start={tSl + 9} size={56} color={AMB} weight={900}>slide the grass together</Say>
          <EqRow x={1090} y={420} size={84} ps={['18', '\\times 10', '=180']} ts={[e1, e2, e3]} />
        </div>
      )}
      {f >= L(6) - 6 && (
        <>
          <Head t="When NOT to cut" s={L(6)} color={C.ink} />
          <Ov>
            <g opacity={ease(f, w(6, 'learn'), 12)}>
              <path d={poly([[160, 610], [820, 610], [620, 290]])} fill={BLU_T} stroke={BLU} strokeWidth={7} strokeLinejoin="round" />
              <Draw pts={[[160, 610], [820, 610]]} p={ease(f, w(6, 'base'), 14)} w={12} />
              <Draw pts={[[620, 290], [620, 610]]} p={ease(f, w(6, 'height'), 14)} dash w={8} />
              <Corner v={[620, 610]} a={[620, 290]} b={[160, 610]} o={ease(f, w(6, 'height') + 8, 8)} />
              <T x={490} y={650} s={60} o={ease(f, w(6, 'base'), 8)}>b</T>
              <T x={580} y={480} s={60} o={ease(f, w(6, 'height'), 8)}>h</T>
              <path d={poly([[160, 610], [820, 610], [620, 290]])} fill="none" stroke={GRN} strokeWidth={10} strokeLinejoin="round" opacity={pulse(f, tTri, 26)} />
            </g>
            {/* a plain 60° slice of a circle */}
            <g opacity={ease(f, w(7, 'one plain'), 12)}>
              <path d="M 1400 660 L 1210 330.91 A 380 380 0 0 1 1590 330.91 Z" fill="#ffd98a" stroke="#c9801a" strokeWidth={8} strokeLinejoin="round" />
              {[[1330, 380], [1450, 360], [1400, 480], [1500, 410]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={26} fill="#d9483b" />)}
            </g>
          </Ov>
          <Pill x={90} y={715} w={800} t="Core Formula: Triangle area" color={BLU} size={50} o={ease(f, w(6, 'use the') , 10)} />
          <Pill x={960} y={715} w={880} t="Core Formula: Arcs and sectors" color={BLU} size={50} o={ease(f, w(7, 'use the'), 10)} />
        </>
      )}
      <Snap at={tSl + 44} />
      <Chime at={e3 + 4} v={0.22} />
    </>
  );
};

// ================================================================= TIPS
const PX = (i: number) => 40 + i * 620;
const Panel: React.FC<{ i: number; o: number; title: string }> = ({ i, o, title }) => (
  <>
    <div style={{ position: 'absolute', left: PX(i), top: 130, width: 580, height: 700, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', opacity: o }} />
    <Pill x={PX(i) + 30} y={150} t={title} color={AMB} size={48} o={o} />
  </>
);
const LT = figL(PX(2) + 50, 560, 24);
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const [tL, tC] = [w(0, 'the same length'), w(0, 'the same curve')];
  const [pL, pC] = [ease(f, tL, 30), ease(f, tC, 30)];
  // tip 2: 2, 3, then 4 parts a side
  const steps = [w(1, 'cut'), w(1, 'n'), w(1, 'you get')];
  const n = f < steps[0] ? 1 : f < steps[1] ? 2 : f < steps[2] ? 3 : 4;
  const [ax, ay, side] = [PX(1) + 60, 660, 460];
  const h = (side * Math.sqrt(3)) / 2;
  const tp = (i: number, j: number, k: number): P => [ax + (side * (i + j / 2)) / k, ay - (h * j) / k]; // i across, j up
  const tris = range(n).flatMap((j) => range(n - j).flatMap((i) => [
    { d: poly([tp(i, j, n), tp(i + 1, j, n), tp(i, j + 1, n)]), up: true },
    ...(i < n - j - 1 ? [{ d: poly([tp(i + 1, j, n), tp(i + 1, j + 1, n), tp(i, j + 1, n)]), up: false }] : []),
  ]));
  // tip 3: grass slides together, the path becomes a straight strip at the right edge
  const tP = w(2, 'the path');
  const p3 = ease(f, tP - 22, 28);
  const gone = ease(f, tP - 30, 10);
  return (
    <>
      <Panel i={0} o={ease(f, 0, 10)} title="1. Look for twins" />
      <Panel i={1} o={ease(f, L(1), 10)} title="2. Cut into n rows" />
      <Panel i={2} o={ease(f, L(2), 10)} title="3. A second way" />
      <Ov>
        {/* two equal straight edges */}
        <g opacity={ease(f, w(0, 'look'), 10)}>
          <Piece d={poly([[200, 270], [330, 250], [330, 450], [150, 450]])} c={BLU} t={BLU_T} w={6} dx={0} />
          <Piece d={poly([[330, 250], [500, 300], [470, 450], [330, 450]])} w={6} dx={50 * (1 - pL)} p={pL} at={[400, 360]} />
          {[0, 50 * (1 - pL)].map((d, i) => <Draw key={i} pts={[[330 + d, 250], [330 + d, 450]]} p={1} c={C.ink} w={12} o={span(f, w(0, 'two edges') + 4 * i, tL + 60)} />)}
        </g>
        {/* two equal curves: the same half circle, out and in */}
        <g opacity={ease(f, w(0, 'look') + 10, 10)}>
          <path d="M 130 550 H 300 A 90 90 0 0 1 300 730 H 130 Z" fill={BLU_T} stroke={BLU} strokeWidth={6} strokeLinejoin="round" />
          <Piece d="M 300 550 H 490 V 730 H 300 A 90 90 0 0 0 300 550 Z" w={6} dx={60 * (1 - pC)} p={pC} at={[440, 640]} />
          {[0, 60 * (1 - pC)].map((d, i) => <path key={i} d={`M ${300 + d} 550 A 90 90 0 0 1 ${300 + d} 730`} fill="none" stroke={C.ink} strokeWidth={12} opacity={span(f, w(0, 'two edges') + 10 + 4 * i, tC + 60)} />)}
        </g>
        <g opacity={ease(f, w(1, 'a triangle'), 10)}>
          {tris.map((t, i) => <path key={i} d={t.d} fill={t.up ? BLU_T : '#9dc0fb'} stroke={BLU} strokeWidth={5} strokeLinejoin="round" />)}
          {[[tp(0, 0, 1), tp(1, 0, 1)], [tp(1, 0, 1), tp(0, 1, 1)], [tp(0, 1, 1), tp(0, 0, 1)]].map(([a, b], i) => <Draw key={i} pts={[a, b]} p={1} w={12} c={C.ink} o={span(f, w(1, 'equal'), steps[0])} />)}
        </g>
        <g opacity={ease(f, w(2, 'check'), 10)}>
          <path d={LT.path} fill={PATH_T} stroke={C.muted} strokeWidth={3} opacity={1 - gone} />
          <path d={poly([LT.m([18, 0]), LT.m([20, 0]), LT.m([20, 12]), LT.m([18, 12])])} fill={PATH_T} stroke={C.muted} strokeWidth={5} opacity={ease(f, tP, 10)} />
          <Piece d={LT.left} c={GRASS} t={GRASS_T} />
          <Piece d={LT.right} c={GRASS} t={GRASS_T} dx={LT.slide * p3} p={p3} at={LT.m([15.5, 6])} />
          <path d={LT.rect(20)} fill="none" stroke={C.ink} strokeWidth={10} opacity={span(f, w(2, 'the whole'), tP)} />
          <Arrow a={LT.m([19, 14.3])} b={LT.m([19, 12.4])} w={6} h={14} o={span(f, tP, w(2, 'that leaves'))} />
        </g>
      </Ov>
      <Say x={PX(0) + 40} y={748} w={500} align="left" start={w(0, "that's where")} size={52} weight={900} color={DKG}>pieces fit here!</Say>
      <Say x={PX(1) + 290} y={690} w={560} align="center" start={w(1, 'n times')} size={80} weight={900} color={DKG}><i>n</i> × <i>n</i></Say>
      <EqRow x={PX(2) + 60} y={575} size={56} plain ps={['20\\times 12', '=240']} ts={[w(2, 'the whole'), w(2, 'two hundred')]} />
      <EqRow x={PX(2) + 60} y={652} size={56} plain ps={['2\\times 12', '=24']} ts={[tP, w(2, 'twenty four')]} />
      <EqRow x={PX(2) + 60} y={735} size={56} ps={['240-24', '=216']} ts={[w(2, 'that leaves'), w(2, 'leaves two', 1)]} />
      <Snap at={tL + 30} />
      <Snap at={tC + 30} />
    </>
  );
};

// ================================================================= SUMMARY
const SIG = ['matching edges', 'a leftover part, missing lengths', 'what fraction?'];
const STP = ['Which shape is hiding?', 'Pick your move', 'Check the fit', 'Find the area'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const tS = [w(0, 'matching'), w(0, 'a leftover'), w(0, 'what fraction')];
  const tT = [w(1, 'find'), w(1, 'pick'), w(1, 'check'), w(1, 'find the area')];
  const mv = [w(2, 'slide'), w(2, 'build'), w(2, 'equal')];
  const l = figL(110, 706, 11.5);
  const p = ease(f, mv[0] + 6, 26);
  const t = map(640, 708, 14);
  const s = map(1340, 690, 9.6);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 124, width: 1800, height: 712, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '8px 50px' }}>
        <div style={{ fontSize: 76, fontWeight: 900, color: AMB, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Cut and rearrange</div>
        <div style={{ display: 'flex', gap: 30, marginTop: 6 }}>
          <div style={{ width: 860, ...fadeUp(f, w(0, 'signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: BLU, letterSpacing: 3 }}>SIGNALS</div>
            {SIG.map((x, i) => <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: ease(f, tS[i], 10) }}><span style={{ color: BLU }}>● </span>{x}</div>)}
          </div>
          <div style={{ flex: 1, ...fadeUp(f, w(1, 'steps'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: AMB, letterSpacing: 3 }}>STEPS</div>
            {STP.map((x, i) => <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: ease(f, tT[i], 10) }}><span style={{ color: AMB }}>{i + 1}. </span>{x}</div>)}
          </div>
        </div>
      </div>
      <Ov>
        <g opacity={ease(f, mv[0], 8)}>
          <Piece d={l.left} c={GRASS} t={GRASS_T} w={4} />
          <Piece d={l.right} dx={l.slide * p} p={p} at={l.m([15.5, 6])} w={4} />
        </g>
        <g opacity={ease(f, mv[1], 8)}>
          {TRIS.map((x, i) => <path key={i} d={poly(x.map(t))} fill={i ? AMB_T : BLU_T} stroke={i ? AMB : BLU} strokeWidth={4} strokeLinejoin="round" />)}
          <path d={poly(SQ10.map(t))} fill="none" stroke={GRN} strokeWidth={6} />
          <path d={poly(HOLE.map(t))} fill="url(#hatch)" opacity={ease(f, w(2, 'subtract'), 8)} />
        </g>
        {[MIDSQ, ...ARM].map((a, i) => <path key={i} d={poly(a.map(s))} fill={i ? GRN_T : BLU} stroke={i ? GRN : BLU} strokeWidth={4} strokeLinejoin="round" opacity={ease(f, mv[2] + 4 * i, 8)} />)}
      </Ov>
      <Say x={365} y={610} w={300} start={mv[0]} size={50} weight={900}>slide</Say>
      <Say x={800} y={580} w={400} start={mv[1]} size={50} weight={900}>build bigger, subtract</Say>
      <Say x={1478} y={610} w={340} start={mv[2]} size={50} weight={900}>equal pieces</Say>
      <Say x={960} y={742} w={1700} align="center" start={w(3, 'strange')} size={64} weight={900} color={DKG}>Strange shape? Rearrange it!</Say>
      <SignOff start={w(3, 'keep your')} text="Keep your scissors ready!" />
    </>
  );
};
