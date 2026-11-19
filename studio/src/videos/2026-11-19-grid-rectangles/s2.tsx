import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Counter, Frm, Grid, Rc, Sg, SlideBox, X, Y, lerp, slideIdx, spotsOf, st, type G, BL, VI, AM, GR } from './g';
import { Chime, Eq, Lbl, Say, Tag, tb, tg, tv, ta, tr } from './parts';
import { GRID3, SquareCard } from './s1';

const GP: G = { cols: 3, rows: 2, cell: 180, x: 160, y: 220 };

const Chk: React.FC<{ x: number; y: number; o: number; ok?: boolean }> = ({ x, y, o, ok = true }) =>
  o <= 0 ? null : (
    <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GP;
  const L = (i: number, t = 0) => at(scene, i, t);
  const drawP = ease(f, 0, 70);
  const labsO = (k: number, start: number) => ease(f, start + k * 6, 8);
  // line 3: picks
  const v1 = ease(f, L(1, 0.3), 12);
  const v3 = ease(f, L(1, 0.42), 12);
  const h1 = ease(f, L(1, 0.68), 12);
  const h2 = ease(f, L(1, 0.8), 12);
  // line 4: rectangle
  const box = ease(f, L(2, 0.5), 10);
  const bounce = box > 0 ? 1 + 0.06 * Math.sin(Math.min(1, (f - L(2, 0.5)) / 14) * Math.PI) : 1;
  // line 5: reset, amber rectangle then stretch
  const rst = ease(f, L(3, 0), 8);
  const reset = 1 - rst;
  const amb = ease(f, L(3, 0.1), 12);
  const str = ease(f, L(3, 0.45), 22);
  const str2 = ease(f, L(3, 0.62), 22);
  const land = ease(f, L(3, 0.85), 10);
  const pickO = ease(f, L(1, 0.5), 12) * (1 - rst);
  const l6 = L(4, 0);
  const fadeAll = 1 - ease(f, l6, 10);
  const vst = (i: number) => {
    const a = (i === 0 ? v1 : i === 2 ? v3 : 0) * reset;
    const b = (i === 2 || i === 3 ? land : 0);
    if (a > 0) return { c: BL, w: 10, o: a } as const;
    if (b > 0) return { c: BL, w: 10, o: b } as const;
    return undefined;
  };
  const hst = (j: number) => {
    const a = (j === 0 ? h1 : j === 1 ? h2 : 0) * reset;
    const b = j === 0 || j === 2 ? land : 0;
    if (a > 0) return { c: VI, w: 10, o: a } as const;
    if (b > 0) return { c: VI, w: 10, o: b } as const;
    return undefined;
  };
  const rx0 = X(g, 2);
  const rx1 = X(g, 3);
  const ry0 = Y(g, 0);
  const ry1 = Y(g, 2);
  return (
    <>
      <Stage>
        <Grid g={g} draw={drawP} v={vst} h={hst} labV={(i) => labsO(i, L(0, 0.55))} labH={(j) => labsO(j, L(0, 0.78))} />
        <g>
          <Rc g={g} c0={0} r0={0} c1={2} r1={1} color={GR} fill={GR} fo={0.28} w={6} o={box * reset} s={bounce} />
          <Rc g={g} c0={2} r0={0} c1={3} r1={2} color={AM} fill={AM} fo={0.2} w={7} o={amb} />
          {/* stretched dashed sides, overshooting the grid */}
          <Sg a={[rx0, ry0]} b={[rx0, lerp(ry0, ry0 - 38, str)]} color={BL} w={7} o={str} dash="12 10" />
          <Sg a={[rx0, ry1]} b={[rx0, lerp(ry1, ry1 + 38, str)]} color={BL} w={7} o={str} dash="12 10" />
          <Sg a={[rx1, ry0]} b={[rx1, lerp(ry0, ry0 - 38, str)]} color={BL} w={7} o={str} dash="12 10" />
          <Sg a={[rx1, ry1]} b={[rx1, lerp(ry1, ry1 + 38, str)]} color={BL} w={7} o={str} dash="12 10" />
          <Sg a={[rx0, ry0]} b={[lerp(rx0, rx0 - 40, str2)  , ry0]} color={VI} w={7} o={str2} dash="12 10" />
          <Sg a={[rx0, ry1]} b={[lerp(rx0, rx0 - 40, str2), ry1]} color={VI} w={7} o={str2} dash="12 10" />
          <Sg a={[rx1, ry0]} b={[lerp(rx1, rx1 + 40, str2), ry0]} color={VI} w={7} o={str2} dash="12 10" />
          <Sg a={[rx1, ry1]} b={[lerp(rx1, rx1 + 40, str2), ry1]} color={VI} w={7} o={str2} dash="12 10" />
        </g>
      </Stage>
      <div style={{ opacity: fadeAll }}>
        <Frm x={900} y={190} color={C.violet} start={L(0, 0.3)} size={54}>3 across, 2 down</Frm>
        <Eq x={900} y={360} start={L(1, 0.55)} out={L(3, 0)} tex={`\\text{vertical } ${tb('1, 3')} \\quad \\text{horizontal } ${tv('1, 2')}`} size={50} />
        <Say x={900} y={460} start={L(2, 0.62)} out={L(3, 0)} size={56} color={GR} weight={900}>1 rectangle</Say>
        <Eq x={900} y={360} start={L(3, 0.86)} tex={`\\text{vertical } ${tb('3, 4')} \\quad \\text{horizontal } ${tv('1, 3')}`} size={50} />
      </div>
      {/* L6 */}
      <PerfectMatch start={L(4, 0)} scene={scene} />
    </>
  );
};

const MiniLines: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <svg width={w} height={h} viewBox="0 0 160 120">
    <line x1={40} y1={10} x2={40} y2={110} stroke={BL} strokeWidth={9} strokeLinecap="round" />
    <line x1={120} y1={10} x2={120} y2={110} stroke={BL} strokeWidth={9} strokeLinecap="round" />
    <line x1={10} y1={30} x2={150} y2={30} stroke={VI} strokeWidth={9} strokeLinecap="round" />
    <line x1={10} y1={90} x2={150} y2={90} stroke={VI} strokeWidth={9} strokeLinecap="round" />
  </svg>
);
const MiniRect: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <svg width={w} height={h} viewBox="0 0 160 120">
    <rect x={40} y={30} width={80} height={60} fill={GR} fillOpacity={0.3} stroke={GR} strokeWidth={9} strokeLinejoin="round" />
  </svg>
);

const PerfectMatch: React.FC<{ start: number; scene: Parameters<SceneComponent>[0]['scene'] }> = ({ start, scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const a = ease(f, start + 8, 12);
  const box = (x: number, label: string, child: React.ReactNode, o: number) => (
    <div style={{ position: 'absolute', left: x, top: 280, width: 400, opacity: o, textAlign: 'center' }}>
      <div style={{ background: C.card, borderRadius: 28, padding: '18px 10px 6px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>{child}</div>
        <div style={{ fontSize: 48, fontWeight: 800, paddingBottom: 12 }}>{label}</div>
      </div>
    </div>
  );
  return (
    <>
      {box(900, 'a pick of lines', <MiniLines w={240} h={180} />, p)}
      {box(1470, 'a rectangle', <MiniRect w={240} h={180} />, ease(f, start + 16, 12))}
      <div style={{ position: 'absolute', left: 1320, top: 340, fontSize: 120, fontWeight: 900, color: GR, opacity: a, lineHeight: 1 }}>⇄</div>
      <Tag x={1000} y={600} start={at(scene, 4, 0.6)} color={GR} size={60}>a perfect match</Tag>
    </>
  );
};

// ------------------------------------------------------------------ proof2
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GP;
  const L = (i: number, t = 0) => at(scene, i, t);
  // line 1: the pair counts; line 2: the match table
  const tblStart = L(1, 0.05);
  const tblO = ease(f, tblStart - 6, 8);
  const colPairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const rowPairs: [number, number][] = [[0, 1], [0, 2], [1, 2]];
  const early = 1 - ease(f, L(1, 0), 10);
  const lbl = (a: number, b: number) => `${a + 1},${b + 1}`;
  const vOn = ease(f, L(0, 0.15), 12) * early;
  const hOn = ease(f, L(0, 0.55), 12) * early;
  return (
    <>
      <Stage>
        <Grid g={g} v={vOn > 0 ? () => ({ c: BL, w: 10, o: vOn }) : undefined} h={hOn > 0 ? () => ({ c: VI, w: 10, o: hOn }) : undefined} labV={() => 1} labH={() => 1} o={1} />
      </Stage>
      <div style={{ opacity: early }}>
        <Eq x={900} y={170} start={L(0, 0.2)} tex={`\\dfrac{4\\times3}{2} = ${tb('6')}`} size={80} />
        <Eq x={900} y={480} start={L(0, 0.58)} tex={`\\dfrac{3\\times2}{2} = ${tv('3')}`} size={80} />
      </div>
      {/* the table */}
      <div style={{ opacity: tblO }}>
        {colPairs.map(([a, b], c) => (
          <div key={c} style={{ position: 'absolute', left: 1060 + 130 * c - 6, top: 215, background: BL, color: '#fff', borderRadius: 999, padding: '0px 8px', fontSize: 48, fontWeight: 900 }}>
            {lbl(a, b)}
          </div>
        ))}
        {rowPairs.map(([a, b], r) => (
          <div key={r} style={{ position: 'absolute', left: 930, top: 300 + 110 * r + 2, background: VI, color: '#fff', borderRadius: 999, padding: '0px 8px', fontSize: 48, fontWeight: 900 }}>
            {lbl(a, b)}
          </div>
        ))}
      </div>
      <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        {rowPairs.flatMap(([r0, r1], r) =>
          colPairs.map(([c0, c1], c) => {
            const k = r * 6 + c;
            const o = ease(f, tblStart + k * 4, 6);
            const ox = 1060 + 130 * c;
            const oy = 296 + 110 * r + 6;
            const cs = 20;
            return (
              <g key={`${r}-${c}`} opacity={o}>
                <rect x={ox} y={oy} width={60} height={40} fill="#fff" stroke={C.line} strokeWidth={2} />
                {[0, 1, 2, 3].map((i) => <line key={`v${i}`} x1={ox + i * cs} y1={oy} x2={ox + i * cs} y2={oy + 40} stroke={ink2} strokeWidth={1.5} opacity={0.5} />)}
                {[0, 1, 2].map((j) => <line key={`h${j}`} x1={ox} y1={oy + j * cs} x2={ox + 60} y2={oy + j * cs} stroke={ink2} strokeWidth={1.5} opacity={0.5} />)}
                <rect x={ox + c0 * cs} y={oy + r0 * cs} width={(c1 - c0) * cs} height={(r1 - r0) * cs} fill={GR} fillOpacity={0.45} stroke={GR} strokeWidth={3} />
              </g>
            );
          }),
        )}
      </svg>
      <Eq x={1060} y={640} start={L(1, 0.72)} tex={`${tb('6')} \\times ${tv('3')} = ${tg('18')}`} size={88} />
      <Chime at={L(1, 0.95)} />
      <Tag x={900} y={750} start={L(2, 0.45)} color={GR} size={46}>A rectangle = 2 lines each way</Tag>
    </>
  );
};
const ink2 = C.ink;

// ------------------------------------------------------------------ squares
export const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GRID3;
  const L = (i: number, t = 0) => at(scene, i, t);
  const per = 16;
  const sp1 = spotsOf(3, 3, 1);
  const sp2 = spotsOf(3, 3, 2);
  const sp3 = spotsOf(3, 3, 3);
  const i1 = slideIdx(f, L(1, 0.3), 12, 9);
  const i2 = slideIdx(f, L(2, 0.3), per, 4);
  const i3 = slideIdx(f, L(3, 0.2), per, 1);
  const notSq = st(f, L(0, 0.35), L(0, 0.85), 10);
  const l5 = L(4, 0);
  const l7 = L(6, 0);
  const rowsOut = L(4, 0);
  const sk: G = { cols: 5, rows: 3, cell: 60, x: 1000, y: 570 };
  const ek = ease(f, L(5, 0.3), 14);
  const GC8: G = { cols: 8, rows: 8, cell: 40, x: 1000, y: 460 };
  return (
    <>
      <Stage>
        <Grid g={g} />
        <Rc g={g} c0={0} r0={1} c1={2} r1={2} color={GR} fill={GR} fo={0.25} w={6} o={notSq} />
        <SlideBox g={g} w={1} spots={sp1} start={L(1, 0.3)} per={12} out={L(2, 0.1)} />
        <SlideBox g={g} w={2} spots={sp2} start={L(2, 0.3)} per={per} out={L(3, 0.1)} />
        <SlideBox g={g} w={3} spots={sp3} start={L(3, 0.2)} per={per} out={L(4, 0)} />
        {/* sketch */}
        <g opacity={ease(f, l5 + 20, 12) * (1 - ease(f, l7, 10))}>
          <Grid g={sk} />
          <Rc g={sk} c0={0} r0={0} c1={2} r1={2} color={AM} fill={AM} fo={0.28} w={7} />
          <line x1={X(sk, 0)} y1={sk.y - 22} x2={X(sk, 4)} y2={sk.y - 22} stroke={BL} strokeWidth={8} strokeLinecap="round" opacity={ease(f, L(4, 0.55), 10)} />
          <line x1={sk.x + 5 * 60 + 24} y1={Y(sk, 0)} x2={sk.x + 5 * 60 + 24} y2={Y(sk, 2)} stroke={VI} strokeWidth={8} strokeLinecap="round" opacity={ease(f, L(4, 0.7), 10)} />
          <line x1={sk.x - 26} y1={Y(sk, 0)} x2={sk.x - 26} y2={Y(sk, 3)} stroke={VI} strokeWidth={14} strokeLinecap="round" opacity={ek} />
        </g>
        <g opacity={ease(f, l7 + 40, 12)}>
          <Grid g={GC8} board />
        </g>
      </Stage>
      <Frm x={940} y={170} color={AM} start={L(0, 0.15)} out={L(1, 0)} size={56}>width = height</Frm>
      <Tag x={900} y={600} start={L(0, 0.4)} out={L(0, 0.85)} color={C.red} size={46}>not a square</Tag>
      {/* rows */}
      <Eq x={940} y={250} start={L(1, 0.5)} out={rowsOut} tex={`${ta('1\\times1\\text{:}')}\\ ${tb('3')} \\times ${tv('3')} = 9`} size={62} />
      <Counter x={1560} y={236} n={f >= rowsOut ? 0 : i1 + 1} size={66} />
      <Eq x={940} y={350} start={L(2, 0.5)} out={rowsOut} tex={`${ta('2\\times2\\text{:}')}\\ ${tb('2')} \\times ${tv('2')} = 4`} size={62} />
      <Counter x={1560} y={336} n={f >= rowsOut ? 0 : i2 >= 0 ? i2 + 1 : 0} size={66} />
      <Eq x={940} y={450} start={L(3, 0.4)} out={rowsOut} tex={`${ta('3\\times3\\text{:}')}\\ ${tb('1')} \\times ${tv('1')} = 1`} size={62} />
      <Counter x={1560} y={436} n={f >= rowsOut ? 0 : i3 >= 0 ? 1 : 0} size={66} />
      <Eq x={940} y={580} start={L(3, 0.72)} out={rowsOut} tex={`9 + 4 + 1 = ${tg('14')}`} size={84} />
      <Chime at={L(3, 0.97)} />
      {/* square card + sketch labels */}
      <SquareCard x={900} y={150} stack size={60} o={ease(f, l5 + 4, 14) * (1 - ease(f, l7, 10))} />
      <Say x={1010} y={460} start={L(4, 0.55)} out={l7} size={48} color={BL} w={560}>m − k + 1 spots</Say>
      <Say x={1340} y={590} start={L(4, 0.7)} out={l7} size={48} color={VI} w={340}>n − k + 1</Say>
      <Eq x={900} y={370} start={L(5, 0.1)} out={l7} tex={`\\text{add for } ${ta('k')} = 1, 2, \\ldots, \\text{shorter side}`} size={48} />
      {/* L7 */}
      <Eq x={900} y={180} start={L(6, 0.15)} tex={`1^2 + 2^2 + \\cdots + ${tv('n')}^2`} size={72} />
      <Say x={900} y={290} start={L(6, 0.2)} size={44} color={C.muted}>square grid</Say>
      <Eq x={900} y={335} start={L(6, 0.6)} tex={`1^2 + 2^2 + \\cdots + 8^2 = ${tg('204')}`} size={62} />
      <Chime at={L(6, 0.97)} />
    </>
  );
};
