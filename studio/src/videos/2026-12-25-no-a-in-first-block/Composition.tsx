import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Choices, Mark } from '../../lib/ui';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { useCurrentFrame } from 'remotion';
import { Ban, Card, Chime, FULL, FULLV, Fig, Lbl, NEVER, Shuffle, Slide, SLUG, Sum, Table, TICK, TileBox, W, COL, geo, row } from './parts';

export { SLUG };
const L = at;
const TRAY = (y: number, extra = {}) => ({ y, chars: 'AAABBBCCC', ...extra });
const TY = 565; // table top in the sol1 scenes
const rowCells = (r: number, t = 0) => Object.fromEntries([1, 2, 3, 4].map((c) => [`${r},${c}`, t]));
const QTEXT = 'The letters A, A, A, B, B, B, C, C, C are placed in a row of 9 places so that none of the first three places holds an A, none of the middle three places holds a B, and none of the last three places holds a C. How many such rows are there?';
const VTEXT = 'The letters A, A, A, A, B, B, B, B, C, C, C, C are placed in a row of 12 places. No A in the first four places, no B in the middle four, no C in the last four. How many such rows are there?';
const CH = ['2', '20', '27', '54', '56'];

// ---------------------------------------------------------------- intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = (k: number) => L(scene, 1, k);
  const tiles = [null, null, null, { ch: 'A', t: t1(0.1), src: 0 }, null, null, { ch: 'A', t: t1(0.3), src: 1 }, null, { ch: 'A', t: t1(0.5), src: 2 }];
  return (
    <>
      <Lbl x={960} y={50} size={170} weight={900} w={600} color={C.ink}>20?</Lbl>
      <div style={{ position: 'absolute', left: 960 - 170, top: 50 + 100, width: 340 * ease(f, L(scene, 0, 0.72), 10), height: 14, borderRadius: 7, background: C.red }} />
      <Fig y={270} tiles={tiles} tray={TRAY(560)} qs={[[0, 1, 2, 4, 5, 7], t1(0.6), NEVER]} />
    </>
  );
};

// ---------------------------------------------------------------- question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Fig y={130} pb={[[0, L(scene, 1, 0.15)], [1, L(scene, 1, 0.6)], [2, L(scene, 2, 0.05)]]} />
    {['A', 'B', 'C'].map((ch, i) => (
      <W key={ch} a={L(scene, 0, 0.55 + 0.12 * i)}><div style={{ position: 'absolute', left: 660 + 300 * i - 80, top: 360, display: 'flex', alignItems: 'center', gap: 16, fontSize: 56, fontWeight: 900, color: COL[ch] }}><TileBox ch={ch} s={70} />×3</div></W>
    ))}
    <Card x={210} y={455} w={1500} size={44}>{QTEXT.slice(0, -29)}<Mark on={L(scene, 2, 0.5)}>How many</Mark> such rows are there?</Card>
    <Choices x={210} y={735} start={(i) => L(scene, 0, 0.8) + 5 * i} items={CH} />
  </>
);

// ---------------------------------------------------------------- asked
const Asked: SceneComponent = ({ scene }) => {
  const a = L(scene, 2, 0.15);
  const tiles = [null, null, null, { ch: 'A', t: 0, move: [4, a] as [number, number] }, { ch: 'A', t: 0, move: [3, a] as [number, number] }];
  return (
    <>
      <W a={L(scene, 0, 0.1)} b={L(scene, 1, 0)}><Lbl x={960} y={50} size={72} color={C.violet} weight={900}>Hi, I'm Vantee!</Lbl></W>
      <Fig y={210} frames={L(scene, 1, 0.1)} tiles={L(scene, 2, 0) > 0 ? tiles.map((t) => t && { ...t, t: L(scene, 2, 0) }) : tiles} />
      <W a={L(scene, 2, 0.5)}>
        <div style={{ position: 'absolute', left: 760 - 100, top: 520, display: 'flex', gap: 10 }}><TileBox ch="A" s={90} dot /><TileBox ch="A" s={90} /></div>
        <Lbl x={960} y={510} size={96} w={100}>=</Lbl>
        <div style={{ position: 'absolute', left: 1160 - 95, top: 520, display: 'flex', gap: 10 }}><TileBox ch="A" s={90} /><TileBox ch="A" s={90} dot /></div>
        <Lbl x={960} y={650} size={60} color={C.green} w={800}>same row</Lbl>
      </W>
    </>
  );
};

// ---------------------------------------------------------------- try
const Try: React.FC<{ scene: Scene; v?: boolean }> = ({ scene, v }) => (
  <>
    <Fig n={v ? 4 : 3} S={v ? 95 : 120} y={130} />
    <Card x={120} y={380} w={1100} size={38}>{v ? VTEXT : QTEXT}</Card>
    {!v && <Choices x={120} y={680} start={() => 0} items={CH} />}
    <Countdown scene={scene} seconds={5} x={1560} y={610} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- sol1-setup
const Sol1Setup: SceneComponent = ({ scene }) => {
  const cxb = geo(3, 120).bx(0) + geo(3, 120).bw / 2;
  return (
    <>
      <Fig y={240} tray={TRAY(490, { out: L(scene, 1, 0) })} />
      <W a={L(scene, 0, 0.45)}>
        {['A', 'B', 'C'].map((ch, i) => (
          <div key={ch} style={{ position: 'absolute', left: cxb - 130 + i * 100, top: 150 }}>
            <TileBox ch={ch} s={72} grey={ch === 'A'} />
            {ch === 'A' && <div style={{ position: 'absolute', left: -6, top: 30, width: 84, height: 9, background: C.red, transform: 'rotate(-35deg)', borderRadius: 5 }} />}
          </div>
        ))}
      </W>
      <W a={L(scene, 1, 0.1)} b={L(scene, 2, 0)}><Lbl x={960} y={500} size={70} weight={900} w={1500}>How many B tiles in the first block?</Lbl></W>
      <Table x={405} y={TY} R={4} data={FULL} cells={{}} lab={[0.3, 0.45, 0.6, 0.75].map((k) => L(scene, 2, k))} hdr={L(scene, 2, 0.1)} />
    </>
  );
};

// ---------------------------------------------------------------- sol1-one
const Sol1One: SceneComponent = ({ scene }) => {
  const l = L;
  const tiles = [
    { ch: 'B', t: l(scene, 0, 0.15), src: 3 }, { ch: 'C', t: l(scene, 0, 0.45), src: 6 }, { ch: 'C', t: l(scene, 0, 0.7), src: 7 },
    { ch: 'C', t: l(scene, 1, 0.6), src: 8 }, { ch: 'A', t: l(scene, 2, 0.5), src: 0 }, { ch: 'A', t: l(scene, 2, 0.7), src: 1 },
    { ch: 'A', t: l(scene, 3, 0.2), src: 2 }, { ch: 'B', t: l(scene, 3, 0.45), src: 4 }, { ch: 'B', t: l(scene, 3, 0.7), src: 5 },
  ];
  const t = (k: number) => l(scene, 4, k);
  return (
    <>
      <Fig y={190} tiles={tiles} tray={TRAY(440, { glow: [[8], l(scene, 1, 0), l(scene, 1, 0.55)] })} pb={[[2, l(scene, 1, 0.3)], [1, l(scene, 2, 0.1)]]} />
      <Table x={405} y={TY} R={4} data={FULL} lab={0} cells={{ '1,1': t(0.1), '1,2': t(0.35), '1,3': t(0.6) }} lit={[[1, 0, NEVER]]} />
    </>
  );
};

// ---------------------------------------------------------------- sol1-orders
const Sol1Orders: SceneComponent = ({ scene }) => {
  const g = geo(3, 120);
  const ch = [['B', 'C', 'C'], ['C', 'A', 'A'], ['A', 'B', 'B']];
  const win = [[0.05, 0.3], [0.38, 0.63], [0.7, 0.95]];
  return (
    <>
      <Fig y={190} />
      {[0, 1, 2].map((b) => (
        <div key={b}>
          <Slide block={b} y={190} chars={ch[b]} a={L(scene, 1, win[b][0])} b={L(scene, 1, win[b][1])} />
          <W a={L(scene, 0, 0.2 + 0.2 * b)} b={L(scene, 1, win[b][0])}><Shuffle x={g.bx(b) + g.bw / 2} y={110} /></W>
          <W a={L(scene, 1, win[b][1])}><Lbl x={g.bx(b) + g.bw / 2} y={400} size={46} color={C.violet}>3 orders</Lbl></W>
        </div>
      ))}
      <Sum x={960} y={450} left="3 \times 3 \times 3 =" right="27" t0={L(scene, 2, 0.1)} t1={L(scene, 2, 0.6)} size={72} />
      <Table x={405} y={TY} R={4} data={FULL} lab={0} cells={{ ...Object.fromEntries([1, 2, 3].map((c) => [`1,${c}`, 0])), '1,4': L(scene, 2, 0.6) }} lit={[[1, 0, NEVER]]} />
    </>
  );
};

// ---------------------------------------------------------------- sol1-two
const Sol1Two: SceneComponent = ({ scene }) => {
  const l = L;
  const tiles = [
    { ch: 'B', t: l(scene, 0, 0.1), src: 3 }, { ch: 'B', t: l(scene, 0, 0.3), src: 4 }, { ch: 'C', t: l(scene, 0, 0.5), src: 6 },
    { ch: 'A', t: l(scene, 1, 0.5), src: 0, ring: l(scene, 2, 0.75) }, { ch: 'C', t: l(scene, 1, 0.1), src: 7 }, { ch: 'C', t: l(scene, 1, 0.3), src: 8 },
    { ch: 'A', t: l(scene, 2, 0.1), src: 1 }, { ch: 'B', t: l(scene, 2, 0.3), src: 5, ring: l(scene, 2, 0.75) }, { ch: 'A', t: l(scene, 2, 0.5), src: 2 },
  ];
  tiles[2].ring = l(scene, 2, 0.75);
  return (
    <>
      <Fig y={190} tiles={tiles} tray={TRAY(440, { out: l(scene, 3, 0) })} />
      <Sum x={960} y={450} left="3 \times 3 \times 3 =" right="27" t0={l(scene, 3, 0.1)} t1={l(scene, 3, 0.55)} size={72} />
      <Table x={405} y={TY} R={4} data={FULL} lab={0} lit={[[2, 0, NEVER]]} cells={{ ...rowCells(1), '2,1': l(scene, 0, 0.7), '2,2': l(scene, 1, 0.7), '2,3': l(scene, 2, 0.7), '2,4': l(scene, 3, 0.55) }} />
    </>
  );
};

// ---------------------------------------------------------------- sol1-ends
const Sol1Ends: SceneComponent = ({ scene }) => {
  const l = L;
  const r0 = row('CCCAAABBB', l(scene, 0, 0.3), 5).map((t) => t && { ...t, out: l(scene, 1, 0.05) });
  const r3 = row('BBBCCCAAA', l(scene, 1, 0.3), 5);
  return (
    <>
      <Fig y={190} tiles={r0} />
      <Fig y={190} tiles={r3} bare />
      <Table x={60} y={TY} R={4} data={FULL} lab={0} hdr={0} lit={[[0, l(scene, 0, 0), l(scene, 1, 0.1)], [3, l(scene, 1, 0.1), l(scene, 2, 0)]]}
        cells={{ '1,1': 0, '1,2': 0, '1,3': 0, '1,4': 0, '2,1': 0, '2,2': 0, '2,3': 0, '2,4': 0, '0,1': l(scene, 0, 0.35), '0,2': l(scene, 0, 0.55), '0,3': l(scene, 0, 0.75), '3,1': l(scene, 1, 0.35), '3,2': l(scene, 1, 0.55), '3,3': l(scene, 1, 0.75), '0,4': l(scene, 2, 0.3), '3,4': l(scene, 2, 0.45) }} />
      <Sum x={1200} y={630} left="1 + 27 + 27 + 1 =" right="56" t0={l(scene, 3, 0.1)} t1={l(scene, 3, 0.73)} size={54} w={700} align="left" />
      <W a={l(scene, 3, 0.86)}><div style={{ position: 'absolute', left: 1220, top: 722, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 60, fontWeight: 900 }}>Answer: E · 56</div></W>
      <Chime t={l(scene, 3, 1)} />
    </>
  );
};

// ---------------------------------------------------------------- sol2-place
const Sol2Place: SceneComponent = ({ scene }) => (
  <>
    <Fig y={190} tray={TRAY(440, { lift: [[0, 1, 2], L(scene, 0, 0.5)] })} dim={[0, L(scene, 1, 0.1)]} lit={[[3, 4, 5, 6, 7, 8], L(scene, 1, 0.3)]} />
    <W a={L(scene, 1, 0.4)} b={L(scene, 2, 0)}><Lbl x={960} y={590} size={64} weight={900} color={C.primary}>3 of 6 places</Lbl></W>
    <Sum x={960} y={580} left="(6 \times 5 \times 4) \div 6 =" right="20" t0={L(scene, 2, 0.05)} t1={L(scene, 2, 0.55)} size={72} />
    <W a={L(scene, 2, 0.35)}><Lbl x={960} y={700} size={44} color={C.muted} w={1400} weight={700}>÷ 6: the 3 A tiles are alike, 3 × 2 × 1 orders</Lbl></W>
    <W a={L(scene, 2, 0.75)}><Lbl x={1560} y={585} size={70} color={C.muted} w={200}>20?</Lbl></W>
  </>
);

// ---------------------------------------------------------------- sol2-fill
const A3 = (n = 0) => [3, 6, 8].map((i) => ({ i, t: n }));
const Sol2Fill: SceneComponent = ({ scene }) => {
  const tiles: any[] = [];
  A3().forEach(({ i }) => (tiles[i] = { ch: 'A', t: 0 }));
  tiles[4] = { ch: 'C', t: L(scene, 0, 0.3) }; tiles[5] = { ch: 'C', t: L(scene, 0, 0.55) };
  tiles[7] = { ch: 'B', t: L(scene, 1, 0.3) };
  ['B', 'B', 'C'].forEach((ch, i) => (tiles[i] = { ch, t: L(scene, 2, 0.3 + 0.1 * i), src: i, hover: NEVER }));
  const g = geo(3, 120);
  return (
    <>
      <Fig y={360} tiles={tiles} tray={{ y: 630, chars: 'BBC', in: L(scene, 2, 0.1) }} />
      <W a={L(scene, 2, 0.5)}><Shuffle x={g.bx(0) + g.bw / 2} y={128} s={80} /></W>
    </>
  );
};

// ---------------------------------------------------------------- sol2-same
const Sol2Same: SceneComponent = ({ scene }) => {
  const t = L(scene, 1, 0.1);
  const mk = (full: string) => row(full, t, 4).map((x, i) => (x && '_' !== full[i] && full[i] !== 'A' ? x : x && full[i] === 'A' ? { ...x, t: 0 } : x));
  return (
    <>
      <Fig S={90} y={120} labels={false} tiles={mk('CCCAAABBB')} />
      <Fig S={90} y={350} labels={false} tiles={mk('BBBCCCAAA')} />
      <W a={L(scene, 0, 0.7)}><Lbl x={1640} y={220} size={64} weight={900} color={C.primary} w={400}>2 ways</Lbl></W>
      <Sum x={960} y={570} left="2 \times 1 =" right="2" t0={L(scene, 1, 0.5)} t1={L(scene, 1, 0.75)} size={76} />
    </>
  );
};

// ---------------------------------------------------------------- sol2-split
const Sol2Split: SceneComponent = ({ scene }) => {
  const l = L;
  const tiles: any[] = [];
  [3, 6, 8].forEach((i) => (tiles[i] = { ch: 'A', t: 0 })); tiles[4] = { ch: 'C', t: 0 }; tiles[5] = { ch: 'C', t: 0 }; tiles[7] = { ch: 'B', t: 0 };
  const a = l(scene, 2, 0.1), b = l(scene, 2, 0.55);
  const g = geo(3, 120);
  return (
    <>
      <Fig y={190} tiles={tiles} />
      <Sum x={640} y={470} left="20 - 2 =" right="18" t0={l(scene, 0, 0.3)} t1={l(scene, 0, 0.6)} size={80} end={l(scene, 1, 0)} />
      <W a={l(scene, 1, 0.1)} b={l(scene, 2, 0)}>
        <Lbl x={140} y={450} size={50} align="left" w={1500}>3 gaps: 2 C + 1 B  →  left over: 1 C + 2 B</Lbl>
        <Lbl x={140} y={540} size={40} align="left" w={1500} color={C.muted} weight={700}>the other kind: 3 gaps: 1 C + 2 B  →  left over: 2 C + 1 B</Lbl>
      </W>
      {/* block 1 shown by Slide in L2 */}
      {l(scene, 2, 0) < 1e5 && <SlideOver scene={scene} a={a} b={b} />}
      {['CBB', 'BCB', 'BBC'].map((s, k) => (
        <W key={s} a={a + k * (b - a) / 2} b={l(scene, 4, 0)}><Lbl x={400 + 240 * k} y={450} size={60} w={220} color={C.ink}>{s}</Lbl></W>
      ))}
      <Sum x={640} y={560} left="18 \times 3 =" right="54" t0={l(scene, 2, 0.6)} t1={l(scene, 2, 0.8)} size={72} end={l(scene, 4, 0)} />
      <Sum x={640} y={670} left="54 + 2 =" right="56" t0={l(scene, 3, 0.05)} t1={l(scene, 3, 0.45)} size={72} end={l(scene, 4, 0)} />
      <W a={l(scene, 3, 0.3)} b={l(scene, 4, 0)}>
        <Lbl x={1250} y={480} size={48} align="left" w={500} color={C.muted}>Solution 1: 56</Lbl>
        <svg style={{ position: 'absolute', left: 1620, top: 476 }} width={60} height={60}><circle cx={30} cy={30} r={30} fill={C.green} /><path d="M16 31 L26 41 L45 20" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </W>
      <Chime t={l(scene, 3, 0.9)} />
      <W a={l(scene, 4, 0.05)}>
        <Card x={140} y={480} w={780} size={46}><b style={{ color: C.violet }}>Cases:</b> see every block</Card>
        <Card x={1000} y={480} w={780} size={46}><b style={{ color: C.primary }}>One letter first:</b> when it settles almost everything</Card>
      </W>
      <div style={{ display: 'none' }}>{g.tot}</div>
    </>
  );
};
// Covers block 1 with the sliding C tile (the static tiles under it are hidden by a slot-coloured patch).
const SlideOver: React.FC<{ scene: Scene; a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  if (f < a - 1) return null;
  const g = geo(3, 120);
  return (
    <>
      {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: g.sx(i), top: 190, width: 120, height: 120, borderRadius: 22, background: '#fff', border: `4px solid ${C.line}`, boxSizing: 'border-box' }} />)}
      <Slide block={0} y={190} chars={['C', 'B', 'B']} a={a} b={b} />
    </>
  );
};

// ---------------------------------------------------------------- traps
const TrapCard: React.FC<{ x: number; y: number; t: number; head: string; sub: string; children?: React.ReactNode }> = ({ x, y, t, head, sub, children }) => (
  <W a={t}>
    <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 350, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${C.red}`, boxShadow: '0 6px 22px rgba(239,67,67,0.12)' }} />
    <Lbl x={x + 30} y={y + 14} size={56} weight={900} color={C.red} align="left" w={400}>{head}</Lbl>
    <Lbl x={x + 30} y={y + 80} size={38} weight={700} color={C.ink} align="left" w={850}>{sub}</Lbl>
    {children}
  </W>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = L;
  const mk = (s: string) => row(s, 0, 0);
  const X0 = 40, X1 = 980, Y0 = 125, Y1 = 490;
  return (
    <>
      <TrapCard x={X0} y={Y0} t={l(scene, 0, 0.3)} head="B · 20" sub="what you'd get if you placed only the A tiles">
        <Fig S={56} cx={X0 + 450} y={Y0 + 150} labels={false} tiles={mk('___A__A_A')} />
        <Fig S={56} cx={X0 + 450} y={Y0 + 150} labels={false} bare tiles={row('____CC_B_', l(scene, 1, 0), 4)} />
        <W a={l(scene, 1, 0.1)}><Lbl x={X0 + 30} y={Y0 + 270} size={40} align="left" w={850} color={C.red}>first block: CBB · BCB · BBC</Lbl></W>
      </TrapCard>
      <TrapCard x={X1} y={Y0} t={l(scene, 2, 0.3)} head="A · 2" sub="1 + 1 = 2: one kind of letter per block">
        <Fig S={50} cx={X1 + 450} y={Y0 + 135} labels={false} tiles={mk('CCCAAABBB')} />
        <Fig S={50} cx={X1 + 450} y={Y0 + 240} labels={false} tiles={mk('BBBCCCAAA')} />
      </TrapCard>
      <TrapCard x={X0} y={Y1} t={l(scene, 3, 0.3)} head="C · 27" sub="only 1 B in the first block: 27">
        <Fig S={56} cx={X0 + 450} y={Y1 + 150} labels={false} tiles={mk('BCCCAAABB')} />
      </TrapCard>
      <TrapCard x={X1} y={Y1} t={l(scene, 4, 0.3)} head="D · 54" sub="27 + 27 = 54">
        <Lbl x={X1 + 20} y={Y1 + 200} size={34} color={C.muted} align="left" w={150}>missing:</Lbl>
        <Fig S={46} cx={X1 + 560} y={Y1 + 140} labels={false} tiles={mk('CCCAAABBB')} />
        <Fig S={46} cx={X1 + 560} y={Y1 + 240} labels={false} tiles={mk('BBBCCCAAA')} />
      </TrapCard>
    </>
  );
};

// ---------------------------------------------------------------- variant
const VarTop: React.FC<{ pb?: [number, number][]; empty?: boolean }> = ({ pb }) => (
  <Fig n={4} S={95} y={140} pb={pb} />
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarTop pb={[[0, L(scene, 1, 0.1)], [1, L(scene, 1, 0.4)], [2, L(scene, 1, 0.7)]]} />
    {['A', 'B', 'C'].map((ch, i) => (
      <W key={ch} a={L(scene, 0, 0.55 + 0.12 * i)}><div style={{ position: 'absolute', left: 660 + 300 * i - 80, top: 365, display: 'flex', alignItems: 'center', gap: 16, fontSize: 56, fontWeight: 900, color: COL[ch] }}><TileBox ch={ch} s={70} />×4</div></W>
    ))}
    <Card x={210} y={455} w={1500} size={44} start={L(scene, 0, 0.1)}>{VTEXT}</Card>
  </>
);
const Try2: SceneComponent = ({ scene }) => <Try scene={scene} v />;

// ---------------------------------------------------------------- variant-sol
const VariantSol: SceneComponent = ({ scene }) => {
  const l = L;
  const g = geo(4, 95);
  const r1 = row('BCCCCAAAABBB', l(scene, 1, 0.1), 3).map((t) => t && { ...t, out: l(scene, 2, 0.45) });
  [0, 4, 8].forEach((i) => r1[i] && (r1[i]!.ring = l(scene, 1, 0.6)));
  const r3 = row('BBBCCCCAAAAB', l(scene, 2, 0.5), 3).map((t) => t && { ...t, out: l(scene, 3, 0) });
  const r2 = row('BBCCCCAAAABB', l(scene, 3, 0.05), 3);
  return (
    <>
      <Fig n={4} S={95} y={140} tiles={r1} />
      <Fig n={4} S={95} y={140} tiles={r3} bare />
      <Fig n={4} S={95} y={140} tiles={r2} bare />
      {[0, 1, 2].map((b) => <W key={b} a={l(scene, 1, 0.7)} b={l(scene, 3, 0)}><Lbl x={g.bx(b) + g.bw / 2} y={315} size={42} color={C.violet} w={300}>4 orders</Lbl></W>)}
      {[0, 1, 2].map((b) => <W key={b} a={l(scene, 3, 0.6)} b={l(scene, 5, 0)}><Lbl x={g.bx(b) + g.bw / 2} y={315} size={42} color={C.violet} w={300}>6 orders</Lbl></W>)}
      <Table x={40} y={380} R={5} data={FULLV} rh={58} lab={[0.3, 0.45, 0.6, 0.75, 0.9].map((k) => l(scene, 0, k))}
        lit={[[1, l(scene, 1, 0), l(scene, 2, 0.45)], [3, l(scene, 2, 0.45), l(scene, 3, 0)], [2, l(scene, 3, 0), l(scene, 5, 0)]]}
        cells={{ '1,1': l(scene, 1, 0.3), '1,2': l(scene, 1, 0.45), '1,3': l(scene, 1, 0.6), '1,4': l(scene, 2, 0.1), '3,1': l(scene, 2, 0.6), '3,2': l(scene, 2, 0.7), '3,3': l(scene, 2, 0.8), '3,4': l(scene, 2, 0.9),
          '2,1': l(scene, 3, 0.2), '2,2': l(scene, 3, 0.3), '2,3': l(scene, 3, 0.4), '2,4': l(scene, 4, 0.35), '0,1': l(scene, 5, 0.1), '0,2': l(scene, 5, 0.1), '0,3': l(scene, 5, 0.1), '0,4': l(scene, 5, 0.2), '4,1': l(scene, 5, 0.15), '4,2': l(scene, 5, 0.15), '4,3': l(scene, 5, 0.15), '4,4': l(scene, 5, 0.25) }} />
      <Sum x={1530} y={395} left="4 \times 4 \times 4 =" right="64" t0={l(scene, 2, 0.1)} t1={l(scene, 2, 0.15)} size={58} w={650} />
      <W a={l(scene, 3, 0.4)}>
        {['BBCC', 'BCBC', 'BCCB', 'CBBC', 'CBCB', 'CCBB'].map((s, i) => (
          <Lbl key={s} x={1330 + 200 * (i % 3)} y={480 + 62 * Math.floor(i / 3)} size={48} w={190} color={C.ink}>{s}</Lbl>
        ))}
      </W>
      <Sum x={1530} y={610} left="6 \times 6 \times 6 =" right="216" t0={l(scene, 4, 0.1)} t1={l(scene, 4, 0.35)} size={58} w={650} />
      <Sum x={960} y={745} left="1 + 64 + 216 + 64 + 1 =" right="346" t0={l(scene, 5, 0.3)} t1={l(scene, 5, 0.6)} size={64} />
      <Chime t={l(scene, 5, 0.92)} />
    </>
  );
};

// ---------------------------------------------------------------- recap
const Recap: SceneComponent = ({ scene }) => {
  const tiles = row('BCCCAAABB', 0, 0);
  const all: Record<string, number> = {};
  for (let r = 0; r < 4; r++) for (let c = 1; c < 5; c++) all[`${r},${c}`] = 0;
  return (
    <>
      <Fig y={190} tiles={tiles} arrows={[L(scene, 0, 0.35), L(scene, 0, 0.6)]} />
      <Table x={60} y={470} R={4} data={FULL} cells={all} lab={0} lit={[[0, L(scene, 1, 0.1), NEVER], [3, L(scene, 1, 0.1), NEVER]]} />
      <Sum x={1200} y={600} left="1 + 27 + 27 + 1 =" right="56" t0={L(scene, 1, 0.5)} size={54} w={680} align="left" />
      <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: ({ scene }) => <Try scene={scene} />,
  'sol1-setup': Sol1Setup, 'sol1-one': Sol1One, 'sol1-orders': Sol1Orders, 'sol1-two': Sol1Two, 'sol1-ends': Sol1Ends,
  'sol2-place': Sol2Place, 'sol2-fill': Sol2Fill, 'sol2-same': Sol2Same, 'sol2-split': Sol2Split,
  traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: three blocks of three empty slots, one per line, with ban signs A, B, C; loose tiles below. */
export const Thumb: React.FC = () => {
  const pile = [['A', 20, 0, -14], ['B', 120, 18, 10], ['C', 230, -4, -8], ['A', 330, 22, 16], ['B', 430, 2, -12], ['C', 530, 26, 8]] as const;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['No A', <span key="h" style={{ color: C.red }}>Here?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 650 }}>
        {[0, 1, 2].map((b) => (
          <div key={b} style={{ position: 'absolute', left: 0, top: 6 + b * 152, display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ display: 'flex', gap: 12, background: '#fff', borderRadius: 24, padding: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>
              {[0, 1, 2].map((i) => <div key={i} style={{ width: 116, height: 116, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${C.line}`, background: C.bg }} />)}
            </div>
            <Ban ch={'ABC'[b]} s={104} />
          </div>
        ))}
        {pile.map(([ch, x, y, r], i) => (
          <div key={i} style={{ position: 'absolute', left: x, top: 500 + y + (i % 2) * 40, transform: `rotate(${r}deg)` }}><TileBox ch={ch} s={92} /></div>
        ))}
      </div>
    </ThumbFrame>
  );
};
