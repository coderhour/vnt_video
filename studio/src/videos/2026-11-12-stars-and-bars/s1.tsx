import { useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  AMB, BLU, Braces, Chime, Eq, FORMULA, fadeHex, GRN, Mk, Pieces, Say, SLATE, Spots, T, Tag, TexChip, VIO,
  ats, cl, seg, shimScene, sx, tB, tK, tN, tW, type Lay, type Pc,
} from './parts';

// ---------------------------------------------------------------- shared bits

const TRIPLES: [number, number, number][] = (() => {
  const o: [number, number, number][] = [];
  for (let a = 10; a >= 0; a--) for (let b = 10 - a; b >= 0; b--) o.push([a, b, 10 - a - b]);
  return o;
})();

/** The scrolling list window of sharings (no counter). */
export const ListWindow: React.FC<{ scroll: number; o?: number; x?: number; y?: number; scale?: number }> = ({ scroll, o = 1, x = 1000, y = 240, scale = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 760, height: 560, transform: `scale(${scale})`, transformOrigin: '0 0', opacity: o }}>
    <div style={{ position: 'absolute', inset: 0, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)', maskImage: 'linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 18, transform: `translateY(${-scroll}px)` }}>
        {TRIPLES.map((t, i) => (
          <div key={i} style={{ height: 80, lineHeight: '80px', fontSize: 56, fontWeight: 800, textAlign: 'center', color: C.ink }}>
            {t[0]}, {t[1]}, {t[2]}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const CANDY = (i: number): [number, number] => [190 + (i % 5) * 102, i < 5 ? 290 : 372];
export const BOWLX = [235, 390, 545];

/** Figure H: ten candies and three bowls (SVG, drawn at full size; `tr` transforms it). */
export const FigH: React.FC<{ tr?: string; o?: number }> = ({ tr, o = 1 }) => (
  <g transform={tr} opacity={o}>
    {range(10).map((i) => (
      <circle key={i} cx={CANDY(i)[0]} cy={CANDY(i)[1]} r={27} fill={AMB} stroke="#c77c00" strokeWidth={3} />
    ))}
    <T x={390} y={222} size={44} color={AMB}>10 candies</T>
    {BOWLX.map((x, j) => (
      <g key={j}>
        <path d={`M ${x - 65} 480 A 65 90 0 0 0 ${x + 65} 480 Z`} fill="rgba(60,131,246,0.14)" stroke={BLU} strokeWidth={6} strokeLinejoin="round" />
        <T x={x} y={518} size={52} color={BLU}>{j + 1}</T>
      </g>
    ))}
    <T x={390} y={620} size={44} color={BLU}>3 kids</T>
  </g>
);

export const Bowl: React.FC<{ x: number; y: number; w?: number; dots?: number; label?: string; o?: number; lsize?: number }> = ({ x, y, w = 150, dots = 0, label, o = 1, lsize = 44 }) => (
  <g opacity={o}>
    <path d={`M ${x - w / 2} ${y} A ${w / 2} ${w * 0.62} 0 0 0 ${x + w / 2} ${y} Z`} fill="rgba(60,131,246,0.14)" stroke={BLU} strokeWidth={6} strokeLinejoin="round" />
    {range(dots).map((d) => (
      <circle key={d} cx={x - 36 + (d % 3) * 36} cy={y + 24 + Math.floor(d / 3) * 34} r={15} fill={AMB} stroke="#c77c00" strokeWidth={2} />
    ))}
    {label && <T x={x} y={y + w * 0.62 + 44} size={lsize} color={BLU}>{label}</T>}
  </g>
);

const MiniFormula: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: 'absolute', left: 1440, top: 120, background: C.card, borderRadius: 24, padding: '4px 26px', boxShadow: '0 6px 22px rgba(30,40,80,0.10)', opacity: o }}>
    <Tex tex={FORMULA} size={54} />
  </div>
);

// ---------------------------------------------------------------- intro

const TitleCard: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: 108, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * -20}px)` }}>
      <div style={{ background: C.card, borderRadius: 36, padding: '0 56px 8px', fontSize: 104, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 34px rgba(30,40,80,0.10)' }}>
        <span style={{ color: AMB }}>Stars</span> and <span style={{ color: VIO }}>Bars</span>
      </div>
    </div>
  );

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 1, 0);
  return (
    <>
      <Stage>
        <FigH />
      </Stage>
      <ListWindow scroll={f * 11} o={1 - 0.65 * ease(f, t2, 12)} />
      <TitleCard o={ease(f, t2, 12)} />
    </>
  );
};

// ---------------------------------------------------------------- says

const DOT_START: [number, number][] = [[640, 450], [700, 420], [760, 455], [665, 505], [725, 500], [785, 510], [700, 560]];
const BOWL3 = [1130, 1350, 1570];
const DOT_END: [number, number][] = [
  [BOWL3[0] - 46, 452], [BOWL3[0], 452], [BOWL3[0] + 46, 452], [BOWL3[0], 496],
  [BOWL3[2] - 46, 452], [BOWL3[2], 452], [BOWL3[2] + 46, 452],
];

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, 0, 22);
  const s = 1 - 0.55 * sh;
  const tr = `translate(${-2 * sh + 0} ${50 * sh}) scale(${s})`;
  const titleO = 1 - ease(f, 0, 14);
  // L1 ("shows up again and again on the AMC 10"): the list of sharings comes back, full strength, with an AMC 10 pill
  const l2s = at(scene, 1, 0);
  const listO = (0.35 + 0.65 * ease(f, 8, 20)) * (1 - ease(f, l2s, 10));
  // L2: n dots -> k bowls
  const tMove = at(scene, 1, 0.5);
  const mv = ease(f, tMove, 24);
  const nO = ease(f, at(scene, 1, 0.08), 10);
  const kO = ease(f, at(scene, 1, 0.36), 10);
  const l2Out = 1 - ease(f, at(scene, 2, 0), 8);
  // L3: formula build
  const F3 = at(scene, 2, 0);
  const pc = ease(f, at(scene, 2, 0.5), 10);
  const bigF = `\\dbinom{${seg(f, F3 + 4, '#f59f0a', 'n')} ${seg(f, at(scene, 2, 0.3), '#7b61ff', '+ k - 1')}}{${seg(f, at(scene, 2, 0.72), '#7b61ff', 'k - 1')}}`;
  const bigFd = `{\\color{${fadeHex('#333333', pc)}}${bigF}}`;
  const l3In = ease(f, F3, 8);
  const l3Out = 1 - ease(f, at(scene, 3, 0), 8);
  // L4: check 3 candies, 2 kids
  const P = [[0, 3], [1, 2], [2, 1], [3, 0]];
  const tp = [0.33, 0.47, 0.61, 0.75].map((t) => at(scene, 3, t) + 9);
  let cur = -1;
  tp.forEach((t, i) => { if (f >= t) cur = i; });
  const l4O = ease(f, at(scene, 3, 0), 8) * (1 - ease(f, at(scene, 4, 0), 8));
  const l5Row1 = at(scene, 4, 0.1);
  const l5Row2 = at(scene, 4, 0.5);
  return (
    <>
      <Stage>
        <FigH tr={tr} />
      </Stage>
      <div style={{ opacity: listO }}>
        <ListWindow scroll={f * 11 + 1400} />
      </div>
      <Tag x={1180} y={128} start={at(scene, 0, 0.12)} out={l2s} color={VIO} size={56}>AMC 10 again and again</Tag>
      {titleO > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 108, display: 'flex', justifyContent: 'center', opacity: titleO }}>
          <div style={{ background: C.card, borderRadius: 36, padding: '0 56px 8px', fontSize: 104, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 34px rgba(30,40,80,0.10)' }}>
            <span style={{ color: AMB }}>Stars</span> and <span style={{ color: VIO }}>Bars</span>
          </div>
        </div>
      )}

      {/* L2: n identical things, k different boxes */}
      <div style={{ opacity: l2Out }}>
        <div style={{ position: 'absolute', left: 520, width: 360, top: 180, textAlign: 'center', opacity: nO }}>
          <Tex tex={tN('n')} size={130} />
        </div>
        <Say x={700} y={600} w={440} align="center" start={at(scene, 1, 0.1)} size={48} color={AMB}>identical things</Say>
        <div style={{ position: 'absolute', left: 1170, width: 360, top: 180, textAlign: 'center', opacity: kO }}>
          <Tex tex={tK('k')} size={130} />
        </div>
        <Say x={1350} y={600} w={560} align="center" start={at(scene, 1, 0.38)} size={48} color={BLU}>different boxes</Say>
        <Tag x={1350 - 230} y={690} start={at(scene, 1, 0.78)} color={GRN} size={44}>a box may be empty</Tag>
        <Stage>
          {BOWL3.map((x, j) => (
            <Bowl key={j} x={x} y={400} w={190} o={kO} />
          ))}
          {DOT_START.map((p, i) => {
            const e = DOT_END[i];
            const x = p[0] + (e[0] - p[0]) * mv;
            const y = p[1] + (e[1] - p[1]) * mv;
            return <circle key={i} cx={x} cy={y} r={20} fill={AMB} stroke="#c77c00" strokeWidth={3} opacity={nO} />;
          })}
        </Stage>
      </div>

      {/* L3: the formula card */}
      {l3In > 0 && (
        <div style={{ position: 'absolute', left: 340, width: 1520, top: 290, display: 'flex', justifyContent: 'center', opacity: l3In * l3Out }}>
          <div style={{ background: C.card, borderRadius: 40, padding: '10px 80px', boxShadow: '0 10px 34px rgba(30,40,80,0.10)' }}>
            <Tex tex={bigFd} size={150} />
          </div>
        </div>
      )}
      <MiniFormula o={ease(f, at(scene, 3, 0), 10)} />

      {/* L4: three candies, two kids */}
      <div style={{ opacity: l4O }}>
        <Stage>
          {range(3).map((i) => (
            <circle key={i} cx={420 + i * 90} cy={300} r={32} fill={AMB} stroke="#c77c00" strokeWidth={3} />
          ))}
          <T x={510} y={228} size={44} color={AMB}>3 candies</T>
          <Bowl x={460} y={430} w={190} dots={cur >= 0 ? P[cur][0] : 0} label="kid 1" lsize={48} />
          <Bowl x={760} y={430} w={190} dots={cur >= 0 ? P[cur][1] : 0} label="kid 2" lsize={48} />
        </Stage>
        {P.map((p, i) => (
          <Say key={i} x={1180} y={250 + i * 105} w={300} start={tp[i]} size={72} weight={900} color={C.ink}>{p[0]}, {p[1]}</Say>
        ))}
        <Tag x={1180} y={690} start={at(scene, 3, 0.88)} color={GRN} size={60}>4 ways</Tag>
      </div>

      {/* L5: the formula agrees */}
      <Eq y={330} x={560} size={100} start={l5Row1} tex={`${tN('3')} + ${tK('2')} - 1 = ${seg(f, at(scene, 4, 0.36), '#0cc281', '4')}`} />
      <Eq y={520} x={560} size={100} start={l5Row2} tex={`\\dbinom{4}{1} = ${seg(f, at(scene, 4, 0.74), '#0cc281', '4')}`} />
      <Mk x={1090} y={590} ok start={at(scene, 4, 0.9)} />
    </>
  );
};

// ---------------------------------------------------------------- proof (Figure R, L = 8, kids Ava, Ben, Cy)

export const LAY8: Lay = { L: 8, p: 130, cx: 960, cy: 400 };
const PILE: [number, number][] = [[880, 292], [960, 268], [1040, 298], [915, 348], [995, 354], [1075, 332]];
const NAMES3 = ['Ava', 'Ben', 'Cy'];
const ROW_A = '**|***|*'; // 2, 3, 1
const ROW_B = '**||****'; // 2, 0, 4
const ROW_C = '***|*|**'; // 3, 1, 2

const Arrow2: React.FC<{ x: number; y: number; label: string; lit: number }> = ({ x, y, label, lit }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 480, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: lit > 0.5 ? GRN : C.card, color: lit > 0.5 ? '#fff' : C.muted, borderRadius: 999, padding: '8px 36px', fontSize: 46, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${1 + 0.08 * lit})`, whiteSpace: 'nowrap' }}>{label}</div>
  </div>
);

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY8;
  // phase times
  const tSl = at(scene, 1, 0.05);
  const tB1 = at(scene, 1, 0.5);
  const tB2 = at(scene, 1, 0.68);
  const tMove = at(scene, 4, 0.08);
  const tRow2Out = at(scene, 6, 0.2);
  const tRebuild = at(scene, 6, 0.4);
  const tSpots = at(scene, 7, 0.06);
  const tFill = at(scene, 8, 0.3);
  const tSwap = at(scene, 8, 0.6);
  const tGen = at(scene, 10, 0);

  // stage 1: row A built from the pile, then re-flowed into row B, then faded for row C
  const stars: Pc[] = range(6).map((i) => {
    const mv = [{ t: tSl + i * 3, d: 24, to: i }];
    if (i >= 2) mv.push({ t: tB1 - 4, d: 16, to: i + 1 });
    if (i === 5) mv.push({ t: tB2 - 4, d: 16, to: 7 });
    return { k: 's', s0: i, px0: PILE[i], at: -999, mv, out: tRow2Out } as Pc;
  });
  // row A star slots: 0,1,3,4,5,7 -> after the bar slides left (row B): 0,1,4,5,6,7
  const starsFinal = [0, 1, 3, 4, 5, 7];
  const starsB = [0, 1, 4, 5, 6, 7];
  stars.forEach((pc, i) => {
    if (starsFinal[i] !== starsB[i]) pc.mv!.push({ t: tMove + 4, d: 18, to: starsB[i] });
  });
  const barL: Pc = { k: 'b', s0: 2, at: tB1, drop: 230, out: tRow2Out };
  const barR: Pc = { k: 'b', s0: 6, at: tB2, drop: 230, out: tRow2Out, mv: [{ t: tMove, d: 22, to: 3 }] };
  const rowCPcs: Pc[] = [];
  // row C: Ava's 3 stars, bar, Ben's star, bar, Cy's 2 stars
  // spoken: Ava's stars 3.2 s, a bar 4.5 s, Ben's star 5.7 s, a bar 7.05 s, Cy's stars 8.1 s (offsets into line 7)
  const cT = [3.2, 3.4, 3.6, 4.5, 5.7, 7.05, 8.1, 8.5].map((s) => ats(scene, 6, s));
  ROW_C.split('').forEach((ch, i) => rowCPcs.push({ k: ch === '|' ? 'b' : 's', s0: i, at: cT[i], out: tSpots }));
  // stage 2: spots, then bars + stars
  const barA2: Pc = { k: 'b', s0: 2, at: at(scene, 8, 0.05), drop: 230, mv: [{ t: tSwap, d: 26, to: 5, arc: -95 }] };
  const barB2: Pc = { k: 'b', s0: 5, at: at(scene, 8, 0.15), drop: 230, mv: [{ t: tSwap, d: 26, to: 2, arc: 95 }] };
  const fill2: Pc[] = [0, 1, 3, 4, 6, 7].map((slot, i) => ({ k: 's', s0: slot, at: tFill + i * 5, drop: 120 }));
  const gOut = 1 - ease(f, tGen, 10);

  // braces specs
  const fadeA = 1 - ease(f, tMove, 8);
  const fadeB = ease(f, tMove + 22, 10) * (1 - ease(f, tRow2Out, 8));
  const nameIn = (k: number) => ease(f, at(scene, 0, 0.62 + 0.1 * k) + 9, 10);
  const specA = [
    { b: ease(f, at(scene, 2, 0.12), 10) * (1 - ease(f, tRow2Out, 8)), n: nameIn(0) * (1 - ease(f, tRow2Out, 8)), c: ease(f, at(scene, 3, 0.58), 8) * (1 - ease(f, tRow2Out, 8)) },
    { b: ease(f, at(scene, 2, 0.5), 10) * fadeA, n: nameIn(1) * fadeA, c: ease(f, at(scene, 3, 0.72), 8) * fadeA },
    { b: ease(f, at(scene, 2, 0.8), 10) * fadeA, n: nameIn(2) * fadeA, c: ease(f, at(scene, 3, 0.87), 8) * fadeA },
  ];
  const specB = [
    { b: 0, n: 0, c: 0 },
    { b: fadeB, n: fadeB, c: ease(f, at(scene, 4, 0.5), 8) * fadeB },
    { b: fadeB, n: fadeB, c: ease(f, at(scene, 4, 0.58), 8) * fadeB },
  ];
  const cb = (k: number) => ease(f, cT[[2, 4, 7][k]] + 2, 8) * (1 - ease(f, tSpots, 8));
  const cc = (k: number) => ease(f, cT[[2, 4, 7][k]] + 8, 8) * (1 - ease(f, tSpots, 8));
  const specC = [0, 1, 2].map((k) => ({ b: cb(k), n: cb(k), c: cc(k) }));

  // chips
  const chipA = ease(f, at(scene, 3, 0.86), 10) * (1 - ease(f, tMove, 8));
  const chipB = ease(f, at(scene, 5, 0.5), 10) * (1 - ease(f, at(scene, 6, 0.15), 8));
  const chipC = ease(f, at(scene, 6, 0.18), 10) * (1 - ease(f, tSpots, 8));
  const arrow1 = ease(f, at(scene, 5, 0.05), 6) * (1 - ease(f, at(scene, 6, 0.15), 6));
  const arrow2 = ease(f, at(scene, 6, 0.18), 6) * (1 - ease(f, tSpots, 6));
  const arrowsO = ease(f, at(scene, 5, 0), 8) * (1 - ease(f, tSpots, 8));
  const emptyFine = ease(f, at(scene, 4, 0.72), 10) * (1 - ease(f, at(scene, 5, 0), 8));
  const chipPos = { left: 0, width: 1920, display: 'flex', justifyContent: 'center' } as const;
  const fadedOut = 1 - ease(f, tSpots, 8);
  void fadedOut;
  const t8 = at(scene, 7, 0.8);
  const spotsHide = 1 - ease(f, tGen, 10);
  const barsSame = ease(f, at(scene, 8, 0.7), 10) * (1 - ease(f, tGen, 8));
  const chip8Out = 1 - ease(f, at(scene, 8, 0.66), 8);
  return (
    <>
      {/* L1: pile label */}
      <Say x={960} y={118} w={700} align="center" start={at(scene, 0, 0.45)} out={tSl} size={56} color={AMB}>6 cookies</Say>
      <Stage>
        <g opacity={gOut}>
          <Pieces lay={L} pcs={[...stars, barL, barR]} />
          <Pieces lay={L} pcs={rowCPcs} />
          <Braces row={ROW_A} lay={L} specs={specA} names={NAMES3} />
          <Braces row={ROW_B} lay={L} specs={specB} names={NAMES3} />
          <Braces row={ROW_C} lay={L} specs={specC} names={NAMES3} />
          <Spots lay={L} o={ease(f, tSpots, 10) * spotsHide} nums={ease(f, tSpots + 8, 10)} />
          <Pieces lay={L} pcs={[barA2, barB2, ...fill2]} />
        </g>
      </Stage>

      {/* chips (counts as sharings) */}
      <div style={{ position: 'absolute', top: 175, ...chipPos, opacity: chipA }}>
        <div style={{ background: C.card, borderRadius: 26, padding: '4px 36px', boxShadow: '0 6px 22px rgba(30,40,80,0.10)' }}><Tex tex={`(${tN('2')}, ${tN('3')}, ${tN('1')})`} size={72} /></div>
      </div>
      <div style={{ position: 'absolute', top: 175, ...chipPos, opacity: chipB }}>
        <div style={{ background: C.card, borderRadius: 26, padding: '4px 36px', boxShadow: '0 6px 22px rgba(30,40,80,0.10)' }}><Tex tex={`(${tN('2')}, ${tN('0')}, ${tN('4')})`} size={72} /></div>
      </div>
      <div style={{ position: 'absolute', top: 175, ...chipPos, opacity: chipC }}>
        <div style={{ background: C.card, borderRadius: 26, padding: '4px 36px', boxShadow: '0 6px 22px rgba(30,40,80,0.10)' }}><Tex tex={`(${tN('3')}, ${tN('1')}, ${tN('2')})`} size={72} /></div>
      </div>
      <Tag x={0} center y={175} start={at(scene, 4, 0.72)} out={at(scene, 5, 0)} color={VIO} size={52}>empty is fine</Tag>
      <div style={{ opacity: arrowsO * (emptyFine >= 0 ? 1 : 1) }}>
        <Arrow2 x={430} y={730} label="row  →  sharing" lit={arrow1} />
        <Arrow2 x={1010} y={730} label="sharing  →  row" lit={arrow2} />
      </div>

      {/* L7: 6 + 2 = 8 spots */}
      <TexChip center y={175} start={at(scene, 7, 0.38)} out={at(scene, 8, 0.66)} size={72} tex={`${seg(f, at(scene, 7, 0.38), '#f59f0a', '6')} + ${seg(f, at(scene, 7, 0.52), '#7b61ff', '2')} = ${seg(f, at(scene, 7, 0.8), '#333333', '8')} \\text{ spots}`} />
      <Tag x={0} center y={175} start={at(scene, 8, 0.7)} out={tGen} color={VIO} size={56}>bars look the same</Tag>
      <div style={{ display: 'none' }}>{barsSame}{chip8Out}{t8}</div>

      {/* L8-L9: choose */}
      <Eq y={560} x={460} size={88} start={at(scene, 8, 0.82)} out={tGen} tex={`\\dbinom{8}{2} ${seg(f, at(scene, 9, 0.05), '#333333', '= \\dfrac{8 \\times 7}{2}')} ${seg(f, at(scene, 9, 0.7), '#333333', '=')}${seg(f, at(scene, 9, 0.78), '#0cc281', '28')}`} />
      <Chime at={at(scene, 9, 0.96)} />
      <GreenPop start={at(scene, 9, 0.8)} out={tGen} x={1560} y={585} text="28 ways" />

      {/* L10: in general */}
      <Eq y={150} center size={90} start={at(scene, 10, 0.04)} tex={`${tK('k')} \\text{ boxes} \\;\\to\\; ${tB('k - 1')} \\text{ bars}`} />
      <Eq y={300} center size={90} start={at(scene, 10, 0.5)} tex={`${tN('n')} + (${tB('k - 1')}) \\text{ spots}`} />
      <GlowCard start={at(scene, 10, 0.8)} y={440} size={100} />
    </>
  );
};

export const GreenPop: React.FC<{ start: number; out?: number; x: number; y: number; text: string; size?: number }> = ({ start, out, x, y, text, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 8);
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 200, width: 400, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, opacity: o }}>
      <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '4px 36px', fontSize: size, fontWeight: 900, boxShadow: '0 14px 36px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};

export const GlowCard: React.FC<{ start: number; y: number; out?: number; size?: number }> = ({ start, y, out, size = 110 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  const glow = 0.5 + 0.5 * Math.sin((f - start) / 6);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', opacity: p * o, transform: `scale(${0.9 + 0.1 * p})` }}>
      <div style={{ background: C.card, borderRadius: 40, padding: '10px 80px', border: `6px solid ${GRN}`, boxShadow: `0 0 ${30 + 30 * glow}px rgba(12,194,129,${0.35 + 0.25 * glow})` }}>
        <Tex tex={FORMULA} size={size} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- proof2: ten candies, twelve spots, sixty-six

export const LAY12: Lay = { L: 12, p: 125, cx: 960, cy: 400 };

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY12;
  const t0 = at(scene, 0, 0.22);
  const tB1 = at(scene, 0, 0.6);
  const tB2 = at(scene, 0, 0.7);
  const pcs: Pc[] = range(10).map((i) => {
    const mv = [{ t: t0 + i * 3, d: 26, to: i }];
    if (i >= 4) mv.push({ t: tB1 - 4, d: 16, to: i + 1 });
    if (i >= 7) mv.push({ t: tB2 - 4, d: 16, to: i + 2 });
    return { k: 's', s0: i, px0: CANDY(i), at: -999, morph: [t0 + i * 3, t0 + i * 3 + 14], circ: AMB, mv } as Pc;
  });
  const bars: Pc[] = [
    { k: 'b', s0: 4, at: tB1, drop: 230 },
    { k: 'b', s0: 8, at: tB2, drop: 230 },
  ];
  const hit = at(scene, 1, 0.84);
  const l3 = at(scene, 2, 0.05);
  const outFig = 1 - ease(f, l3, 10);
  const candyLabel = 1 - ease(f, t0, 10);
  return (
    <>
      <div style={{ opacity: outFig }}>
        <Stage>
          <T x={390} y={222} size={44} color={AMB} o={candyLabel}>10 candies</T>
          <Pieces lay={L} pcs={[...pcs, ...bars]} />
        </Stage>
        <TexChip center y={175} start={at(scene, 0, 0.66)} size={72} tex={`${tN('10')} + ${tB('2')} = ${seg(f, at(scene, 0, 0.86), '#333333', '12')} \\text{ spots}`} />
        <Eq y={560} x={230} size={80} start={at(scene, 1, 0.04)} tex={`\\dbinom{12}{2} = \\dfrac{12 \\times 11}{2} = ${seg(f, hit, '#0cc281', '66')}`} />
        <GreenPop start={hit} x={1560} y={520} text="66 ways" size={80} />
        <div style={{ opacity: ease(f, hit, 6) }}>
          <ListWindow scroll={0} x={1440} y={640} scale={0.32} />
        </div>
        <Chime at={at(scene, 1, 0.96)} />
      </div>
      <GlowCard start={l3} y={360} size={96} />
      <Say x={960} y={170} w={1500} align="center" start={l3} size={104} weight={900}>Choosing where the bars go.</Say>
    </>
  );
};

void [SLATE, Spots, Braces, clamp, fadeUp, cl, tW, sx];

export const ProofGen: SceneComponent = ({ scene }) => <Proof scene={shimScene(scene, 10)} />;
export const Proof2End: SceneComponent = ({ scene }) => <Proof2 scene={shimScene(scene, 2)} />;
