import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Check, Choices, Mark } from '../../lib/ui';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Board, COLS, CaseTable, Card, Chime, G26, G4, KING, KingTok, Lbl, Mini, NEVER, RED, ROWS, SLUG, Sum, T_BLUE, T_GREEN, T_GREY, T_RED, T_RED2, T_VIO, TICK, Tag, W, cells, hop, k, px, py, type Cell, type Clash, type KingSpec, type Mark as MarkT, type Ring, type Tint, type TRow } from './parts';

export { SLUG };
const L = at;
const NOW = -20; // already on screen at the scene's first frame
const QTEXT = 'In how many ways can 4 identical kings be placed on different squares of a 4×4 board so that no two of the kings are on squares that touch, even at a corner?';
const VTEXT = 'Place 3 identical kings on a board with 2 rows and 6 columns so that no two touch, even at a corner. How many ways are there?';
const CH = ['63', '72', '77', '79', '81'];
const QC = { tl: [320, 340], tr: [620, 340], bl: [320, 640], br: [620, 640] } as const;
const ring = (q: readonly number[], t: number, end?: number): Ring => ({ x: q[0], y: q[1], t, end });
const ex1: [number, number][] = [[1, 1], [1, 3], [3, 2], [4, 4]]; // example placement used in several scenes
const cut = { t: 0, instant: true } as const;

// ---------------------------------------------------------------- intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Board kings={[k(1, 2, NOW), k(2, 4, NOW), k(3, 1, NOW), k(4, 3, NOW)]} ghosts={[{ r: 2, c: 2, t: L(scene, 0, 0.3), end: L(scene, 0, 0.95) }]}
      clashes={[{ a: [2, 2], b: [1, 2], t: L(scene, 0, 0.5), end: L(scene, 0, 0.95) }, { a: [2, 2], b: [3, 1], t: L(scene, 0, 0.5), end: L(scene, 0, 0.95) }]} />
    <W a={L(scene, 1, 0.05)}>
      <Lbl x={1370} y={300} size={96} weight={900} w={960}>4 kings:</Lbl>
      <Lbl x={1370} y={420} size={96} weight={900} w={960} color={C.violet}>how many ways?</Lbl>
    </W>
  </>
);

// ---------------------------------------------------------------- question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Board kings={[k(1, 2, NOW), k(2, 4, NOW), k(3, 1, NOW), k(4, 3, NOW)]} pulse={[L(scene, 0, 0.1), L(scene, 0, 0.7)]} />
    <W a={0}>
      <Card x={880} y={140} w={980} size={42}>
        In how many ways can 4 identical kings be placed on different squares of a 4×4 board so that no two of the kings are on squares that <Mark on={L(scene, 1, 0.45)}>touch, even at a corner</Mark>?
      </Card>
    </W>
    <W a={L(scene, 1, 0.5)}>
      <svg width={300} height={160} style={{ position: 'absolute', left: 900, top: 560 }}>
        <rect x={10} y={10} width={70} height={70} rx={8} fill="#f3ecdc" /><rect x={80} y={80} width={70} height={70} rx={8} fill="#dfe6ee" />
        <circle cx={80} cy={80} r={14} fill={RED} stroke="#fff" strokeWidth={4} />
      </svg>
      <Lbl x={1100} y={600} size={48} align="left" w={760} color={RED}>touch, even at a corner</Lbl>
    </W>
    <Choices x={880} y={470} start={(i) => L(scene, 2, 0.1) + 6 * i} items={CH} />
  </>
);

// ---------------------------------------------------------------- asked
const Asked: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0);
  const swap = L(scene, 1, 0.55);
  const side: Cell[] = [[1, 2], [3, 2], [2, 1], [2, 3]], diag: Cell[] = [[1, 1], [1, 3], [3, 1], [3, 3]];
  return (
    <>
      <Board kings={[k(2, 2, NOW, t1), hop([1, 2, t1], [3, 1, swap]), hop([3, 1, t1], [1, 2, swap]), k(2, 4, t1), k(4, 3, t1)]}
        tints={[{ cells: side, color: T_RED2, t: L(scene, 0, 0.3), end: t1 }, { cells: diag, color: T_RED2, t: L(scene, 0, 0.6), end: t1 }]} />
      <W a={L(scene, 0, 0.3)} b={t1}><Lbl x={1370} y={300} size={64} w={960} color={RED}>no king on these squares</Lbl></W>
      <W a={L(scene, 0, 0.6)} b={t1}><Lbl x={1370} y={400} size={64} w={960} color={RED}>diagonal ones too</Lbl></W>
      <Tag x={1000} y={320} a={L(scene, 1, 0.65)} color={C.primary} size={64}>same way</Tag>
    </>
  );
};

// ---------------------------------------------------------------- try
const Try: React.FC<{ scene: Scene; v?: boolean }> = ({ scene, v }) => (
  <>
    <Board g={v ? G26 : G4} />
    <Card x={v ? 920 : 880} y={100} w={v ? 940 : 980} size={v ? 40 : 34}>{v ? VTEXT : QTEXT}</Card>
    {!v && <Choices x={880} y={278} start={() => 0} items={CH} />}
    <div style={v ? undefined : { position: 'absolute', inset: 0, transform: 'translateY(10px) scale(0.8)', transformOrigin: '1370px 400px' }}>
      <Countdown scene={scene} seconds={5} x={v ? 1390 : 1370} y={v ? 590 : 615} tick={TICK} />
    </div>
  </>
);

// ---------------------------------------------------------------- sol1-quarters
const Sol1Quarters: SceneComponent = ({ scene }) => {
  const A: Cell = [1, 1], B: Cell = [1, 2], Cc: Cell = [2, 1], D: Cell = [2, 2];
  const pairs: [Cell, Cell][] = [[A, B], [A, Cc], [B, D], [Cc, D], [A, D], [B, Cc]];
  const tints: Tint[] = [], marks: MarkT[] = [];
  pairs.forEach(([a, b], i) => {
    const t = L(scene, 1, 0.08 + 0.12 * i), end = t + 11;
    tints.push({ cells: [a, b], color: T_RED2, t, end });
    marks.push({ x: (px(G4, a[1]) + px(G4, b[1])) / 2, y: (py(G4, a[0]) + py(G4, b[0])) / 2, t, end });
  });
  return (
    <>
      <Board cut={{ t: L(scene, 0, 0.3) }} zoom={{ t0: L(scene, 1, 0), t1: L(scene, 1, 0.25), cx: 320, cy: 340, s: 1.1 }} tints={tints} marks={marks}
        rings={[ring(QC.tl, L(scene, 2, 0.1)), ring(QC.tr, L(scene, 2, 0.2)), ring(QC.bl, L(scene, 2, 0.3)), ring(QC.br, L(scene, 2, 0.4)), { x: 850, y: 200, t: L(scene, 2, 0.7), end: L(scene, 2, 0.97), q: true }]} />
      <W a={L(scene, 1, 0.3)} b={L(scene, 2, 0)}><Lbl x={1370} y={330} size={64} w={960} color={RED}>every pair touches!</Lbl></W>
      <Tag x={1100} y={450} a={L(scene, 1, 0.8)} b={L(scene, 2, 0)} color={C.primary} size={64}>at most 1</Tag>
      <W a={L(scene, 2, 0.25)}><Lbl x={1370} y={400} size={56} w={960}>4 kings, 4 quarters → 1 each</Lbl></W>
    </>
  );
};

// ---------------------------------------------------------------- strips
const Strip: React.FC<{ x: number; y: number; cols: [number, number]; t: number; end?: number; s?: number; rows?: number }> = ({ x, y, cols, t, end, s = 50, rows = 2 }) => (
  <W a={t} b={end}>
    <svg width={4 * s} height={rows * s} style={{ position: 'absolute', left: x, top: y }}>
      {Array.from({ length: 4 * rows }, (_, i) => <rect key={i} x={(i % 4) * s + 1} y={Math.floor(i / 4) * s + 1} width={s - 2} height={s - 2} rx={5} fill={cols.includes((i % 4) + 1) ? 'rgba(123,97,255,0.55)' : '#e8eaf0'} />)}
      {cols.map((c) => <KingTok key={c} x={(c - 0.5) * s} y={s / 2} r={s * 0.34} />)}
    </svg>
  </W>
);

// ---------------------------------------------------------------- sol1-columns
const EMPTY4: TRow[] = [{}, {}, {}, {}];
const Sol1Columns: SceneComponent = ({ scene }) => {
  const pairsL: [number, number][] = [[1, 3], [1, 4], [2, 4]];
  return (
    <>
      <Board lab={0} cut={cut} dim={{ r0: 3, r1: 4, t: 0, end: L(scene, 3, 0.05) }} rings={[ring(QC.tl, L(scene, 0, 0.3)), ring(QC.tr, L(scene, 0, 0.5))]}
        tints={[{ cells: cells([1, 2], [2, 3]), color: T_RED2, t: L(scene, 1, 0.2) }]}
        marks={[{ x: 470, y: 265, t: L(scene, 1, 0.45) }, { x: 470, y: 415, t: L(scene, 1, 0.45) }]} />
      <W a={L(scene, 1, 0.3)} b={L(scene, 2, 0)}><Lbl x={1370} y={300} size={60} w={960} color={RED}>columns 2 and 3 touch</Lbl></W>
      {pairsL.map((p, i) => (
        <div key={i}>
          <Strip x={900} y={200 + 130 * i} cols={p} t={L(scene, 2, 0.4 + 0.2 * i)} end={L(scene, 3, 0.5)} />
          <W a={L(scene, 2, 0.4 + 0.2 * i)} b={L(scene, 3, 0.5)}><Lbl x={1130} y={215 + 130 * i} size={64} align="left" w={300}>{p[0]} &amp; {p[1]}</Lbl></W>
        </div>
      ))}
      <Tag x={1400} y={330} a={L(scene, 3, 0.15)} b={L(scene, 3, 0.5)} size={52}>top or bottom</Tag>
      <CaseTable t={L(scene, 3, 0.55)} rows={EMPTY4} />
    </>
  );
};

// ---------------------------------------------------------------- shared: top kings stepping through the three column pairs
const topKings = (row1: number, row2: number, s: number[]): KingSpec[] => [
  hop([row1, 1, s[0]], [row1, 1, s[1]], [row1, 2, s[2]], [row1, 1, s[3]]),
  hop([row2, 3, s[0]], [row2, 4, s[1]], [row2, 4, s[2]], [row2, 3, s[3]]),
];

// ---------------------------------------------------------------- sol1-high
const Sol1High: SceneComponent = ({ scene }) => {
  const s = [0.15, 0.4, 0.6, 0.85].map((x) => L(scene, 0, x));
  const kg: KingSpec[] = [
    hop([1, 1, s[0]], [1, 1, s[1]], [1, 2, s[2]], [1, 1, s[3]]),
    hop([1, 3, s[0]], [1, 4, s[1]], [1, 4, s[2]], [1, 3, s[3]]),
    k(3, 2, L(scene, 3, 0.1)), k(4, 4, L(scene, 3, 0.1)),
  ];
  const rows: TRow[] = [{ b: ['3', L(scene, 0, 0.6), '3 × 12', L(scene, 3, 0.5)], c: ['36', L(scene, 3, 0.8)] }, {}, {}, {}];
  const xs = [900, 1330, 1580];
  return (
    <>
      <Board lab={0} cut={cut} kings={kg} tints={[{ cells: ROWS(2), color: T_BLUE, t: L(scene, 1, 0.2) }, { cells: ROWS(3, 4), color: T_GREEN, t: L(scene, 2, 0.2) }]}
        rings={[ring(QC.bl, L(scene, 2, 0.1), L(scene, 3, 0.1)), ring(QC.br, L(scene, 2, 0.1), L(scene, 3, 0.1))]} />
      <CaseTable t={0} rows={rows} act={0} />
      <W a={L(scene, 1, 0.3)} b={L(scene, 2, 0)}><Lbl x={1370} y={620} size={56} w={960} color={C.blue}>row 2 stays empty</Lbl></W>
      {['3 column pairs', '× 2 rows', '× 2 rows'].map((tx, i) => (
        <W key={i} a={L(scene, 2, 0.35 + 0.22 * i)} b={L(scene, 3, 0)}><Lbl x={xs[i]} y={620} size={52} align="left" w={i ? 250 : 420} color={i ? C.primary : C.violet}>{tx}</Lbl></W>
      ))}
      <Sum x={900} y={600} left="3 \times 2 \times 2 =" right="12" t0={L(scene, 3, 0.05)} t1={L(scene, 3, 0.35)} size={64} />
      <Sum x={900} y={690} left="3 \times 12 =" right="36" t0={L(scene, 3, 0.5)} t1={L(scene, 3, 0.8)} size={64} />
    </>
  );
};

// ---------------------------------------------------------------- sol1-low
const Sol1Low: SceneComponent = ({ scene }) => {
  const s = [0.15, 0.4, 0.6, 0.85].map((x) => L(scene, 0, x));
  const kg = [...topKings(2, 2, s), k(4, 2, L(scene, 2, 0.2)), k(4, 4, L(scene, 2, 0.2))];
  const rows: TRow[] = [{ b: ['3 × 12', 0], c: ['36', 0] }, { b: ['3', L(scene, 0, 0.6), '3 × 3', L(scene, 2, 0.3)], c: ['9', L(scene, 2, 0.7)] }, {}, {}];
  return (
    <>
      <Board lab={0} cut={cut} kings={kg} tints={[{ cells: ROWS(3), color: T_RED, t: L(scene, 1, 0.2) }, { cells: ROWS(4), color: T_GREEN, t: L(scene, 1, 0.55) }]}
        marks={[{ x: 245, y: 490, t: L(scene, 1, 0.4) }, { x: 545, y: 490, t: L(scene, 1, 0.4) }]} />
      <CaseTable t={0} rows={rows} act={1} />
      <W a={L(scene, 1, 0.3)} b={L(scene, 2, 0)}><Lbl x={900} y={600} size={56} w={900} align="left" color={RED}>row 3: touches the top kings</Lbl></W>
      <W a={L(scene, 1, 0.7)} b={L(scene, 2, 0)}><Lbl x={900} y={680} size={56} w={900} align="left" color={C.primary}>row 4 only</Lbl></W>
      <Sum x={900} y={760} left="3 \times 3 =" right="9" t0={L(scene, 2, 0.3)} t1={L(scene, 2, 0.7)} size={64} />
    </>
  );
};

// ---------------------------------------------------------------- sol1-mixed
const Sol1Mixed: SceneComponent = ({ scene }) => {
  const s = [0.15, 0.45, 0.75].map((x) => L(scene, 0, x));
  const hopB = L(scene, 3, 0.3);
  const kg: KingSpec[] = [
    hop([1, 1, s[0]], [1, 2, s[1]], [1, 1, s[2]]),
    hop([2, 3, s[0]], [2, 4, s[1]], [2, 3, hopB]),
    k(3, 2, L(scene, 2, 0.75)), k(4, 4, L(scene, 2, 0.75)),
  ];
  const rows: TRow[] = [{ b: ['3 × 12', 0], c: ['36', 0] }, { b: ['3 × 3', 0], c: ['9', 0] },
    { b: ['3', L(scene, 0, 0.8), '3 × 6', L(scene, 2, 0.6), '3 × 6 − 1', L(scene, 4, 0.9)], c: ['18', L(scene, 2, 0.8), '17', L(scene, 4, 0.9)] }, {}];
  const gone = L(scene, 3, 0.2);
  const clash: Clash = { a: [2, 3], b: [3, 2], t: L(scene, 3, 0.45) };
  return (
    <>
      <Board lab={0} cut={cut} kings={kg} clashes={[clash]}
        tints={[
          { cells: [[3, 3], [3, 4]], color: T_RED2, t: L(scene, 1, 0.3), end: gone },
          { cells: [[4, 3], [4, 4], [3, 1], [3, 2], [4, 1], [4, 2]], color: T_GREEN, t: L(scene, 1, 0.55), end: gone },
          { cells: [[1, 2], [2, 2], [2, 1]], color: T_RED2, t: L(scene, 4, 0.15) },
          { cells: [[3, 3], [3, 4], [4, 3]], color: T_RED2, t: L(scene, 4, 0.45) },
          { cells: [[1, 1], [4, 4]], color: T_GREEN, t: L(scene, 4, 0.6) },
        ]}
        marks={[{ x: 695, y: 490, t: L(scene, 1, 0.35), end: gone }]} />
      <CaseTable t={0} rows={rows} act={2} />
      <Sum x={900} y={600} left="3 \times 2 =" right="6" t0={L(scene, 2, 0.15)} t1={L(scene, 2, 0.3)} size={64} end={L(scene, 3, 0)} />
      <Sum x={900} y={690} left="3 \times 6 =" right="18" t0={L(scene, 2, 0.5)} t1={L(scene, 2, 0.7)} size={64} end={L(scene, 3, 0)} />
      <W a={L(scene, 3, 0.45)} b={L(scene, 4, 0)}><Lbl x={900} y={620} size={60} w={900} align="left" color={RED}>touch at the center!</Lbl></W>
      <Sum x={900} y={620} left="18 - 1 =" right="17" t0={L(scene, 4, 0.7)} t1={L(scene, 4, 0.9)} size={64} />
    </>
  );
};

// ---------------------------------------------------------------- sol1-total
const Sol1Total: SceneComponent = ({ scene }) => {
  const m = L(scene, 0, 0.2);
  const kg = [hop([1, 1, NOW], [1, 4, m]), hop([2, 4, NOW], [2, 1, m]), hop([3, 2, NOW], [3, 3, m]), hop([4, 4, NOW], [4, 1, m])];
  const rows: TRow[] = [{ b: ['3 × 12', 0], c: ['36', 0] }, { b: ['3 × 3', 0], c: ['9', 0] }, { b: ['3 × 6 − 1', 0], c: ['17', 0] }, { b: ['mirror', L(scene, 0, 0.4)], c: ['17', L(scene, 0, 0.6)] }];
  return (
    <>
      <Board lab={0} cut={cut} kings={kg} />
      <CaseTable t={0} rows={rows} act={3} />
      <Sum x={900} y={600} left="36 + 9 + 17 + 17 =" right="79" t0={L(scene, 1, 0.1)} t1={L(scene, 1, 0.75)} size={60} w={980} />
      <W a={L(scene, 1, 0.85)}><div style={{ position: 'absolute', left: 900, top: 720, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 64, fontWeight: 900 }}>Answer: 79 (D)</div></W>
      <Chime t={L(scene, 1, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------- sol2-idea
const Sol2Idea: SceneComponent = ({ scene }) => (
  <>
    <Board lab={0} cut={cut} kings={[k(1, 2, L(scene, 0, 0.3), L(scene, 2, 0))]}
      tints={[
        { cells: COLS(2, 3), color: 'rgba(123,97,255,0.2)', t: L(scene, 1, 0.3), end: L(scene, 1, 0.65) },
        { cells: ROWS(2, 3), color: 'rgba(123,97,255,0.2)', t: L(scene, 1, 0.65), end: L(scene, 2, 0) },
        { cells: cells([1, 2], [2, 3]), color: T_RED2, t: L(scene, 2, 0.3) },
      ]}
      dim={{ r0: 3, r1: 4, t: L(scene, 2, 0) }} rings={[ring(QC.tl, L(scene, 2, 0.3)), ring(QC.tr, L(scene, 2, 0.45))]} />
    <W a={L(scene, 0, 0.5)} b={L(scene, 1, 0)}>
      <Lbl x={320} y={118} size={48} w={260} color={C.violet}>column? ↓</Lbl>
      <Lbl x={18} y={245} size={40} align="left" w={150} color={C.violet}>row? →</Lbl>
    </W>
    <Tag x={900} y={270} a={L(scene, 1, 0.35)} b={L(scene, 2, 0)} color={C.violet} size={60}>INSIDE: 2, 3</Tag>
    <Tag x={900} y={400} a={L(scene, 1, 0.7)} b={L(scene, 2, 0)} color="#8a91a0" size={60}>OUTSIDE: 1, 4</Tag>
    <Tag x={900} y={320} a={L(scene, 2, 0.35)} color={RED} size={60}>both inside = touch</Tag>
  </>
);

// ---------------------------------------------------------------- sol2-columns
const COMBOS: { p: [number, number]; name: string }[] = [{ p: [1, 4], name: 'out / out' }, { p: [1, 3], name: 'out / in' }, { p: [2, 4], name: 'in / out' }, { p: [2, 3], name: 'in / in' }];
const Sol2Columns: SceneComponent = ({ scene }) => (
  <>
    <Board cut={cut}
      tints={[{ cells: COLS(2, 3), color: T_VIO, t: -20 }, { cells: COLS(1, 4), color: T_GREY, t: -20 }]}
      dim={{ r0: 3, r1: 4, t: -20, end: L(scene, 1, 0) }} rings={[ring(QC.tl, L(scene, 0, 0.1), L(scene, 1, 0)), ring(QC.tr, L(scene, 0, 0.1), L(scene, 1, 0)), ring(QC.bl, L(scene, 1, 0.05)), ring(QC.br, L(scene, 1, 0.05))]} />
    <W a={L(scene, 1, 0)}><div style={{ position: 'absolute', left: 170, top: 190, width: 600, height: 300, background: 'rgba(246,247,251,0.72)' }} /></W>
    {COMBOS.map((c, i) => (
      <div key={i}>
        <Strip x={900} y={190 + 88 * i} cols={c.p} t={L(scene, 0, 0.2 + 0.1 * i)} s={56} rows={1} />
        <W a={L(scene, 0, 0.2 + 0.1 * i)}><Lbl x={1150} y={196 + 88 * i} size={48} align="left" w={300} color={i === 3 ? RED : C.ink}>{c.name}</Lbl></W>
      </div>
    ))}
    <W a={L(scene, 0, 0.65)}>
      <svg width={400} height={70} style={{ position: 'absolute', left: 890, top: 450 }}><line x1={0} y1={35} x2={390} y2={35} stroke={RED} strokeWidth={10} strokeLinecap="round" /></svg>
    </W>
    <Sum x={900} y={550} left="2 \times 2 - 1 =" right="3" t0={L(scene, 0, 0.75)} t1={L(scene, 0, 0.9)} size={64} />
    <Sum x={900} y={630} left="3 \times 3 =" right="9" t0={L(scene, 1, 0.4)} t1={L(scene, 1, 0.7)} size={64} />
    <Tag x={900} y={725} a={L(scene, 1, 0.8)} color={C.violet} size={48}>column plans</Tag>
  </>
);

// ---------------------------------------------------------------- sol2-rows
const Sol2Rows: SceneComponent = ({ scene }) => {
  const sw = L(scene, 0, 0.42), k3 = L(scene, 2, 0.1);
  return (
    <>
      <W b={sw}>
        <Board cut={cut} rot={{ t0: L(scene, 0, 0.05), t1: L(scene, 0, 0.4), deg: -90 }}
          tints={[{ cells: cells([1, 2], [2, 3]), color: T_RED2, t: -20 }]} rings={[ring(QC.tl, -20), ring(QC.tr, -20)]} />
      </W>
      <W a={sw - 4} b={k3}>
        <Board cut={cut} tints={[{ cells: cells([2, 3], [1, 2]), color: T_RED2, t: -20 }]} rings={[ring(QC.tl, -20), ring(QC.bl, -20)]} />
      </W>
      <W a={k3}>
        <Board lab={0} cut={cut} kings={ex1.map(([r, c]) => k(r, c, L(scene, 2, 0.5)))} />
      </W>
      <W a={L(scene, 0, 0.6)} b={L(scene, 1, 0)}><Lbl x={1370} y={300} size={60} w={960} color={RED}>both inside rows = touch</Lbl></W>
      <W a={L(scene, 1, 0.2)} b={L(scene, 2, 0)}><Lbl x={900} y={200} size={56} w={900} align="left">left pair: <b style={{ color: C.green }}>3</b></Lbl></W>
      <W a={L(scene, 1, 0.5)} b={L(scene, 2, 0)}><Lbl x={900} y={280} size={56} w={900} align="left">right pair: <b style={{ color: C.green }}>3</b></Lbl></W>
      <Sum x={900} y={370} left="3 \times 3 =" right="9" t0={L(scene, 1, 0.7)} t1={L(scene, 1, 0.9)} size={64} end={L(scene, 2, 0)} />
      <Tag x={900} y={480} a={L(scene, 1, 0.8)} b={L(scene, 2, 0)} size={48}>row plans</Tag>
      <W a={L(scene, 2, 0.15)}><div style={{ position: 'absolute', left: 900, top: 170 }}><Card x={0} y={0} w={440} size={50}><div style={{ fontSize: 36, color: C.muted }}>columns</div>top 1, 3<br />bottom 2, 4</Card></div></W>
      <W a={L(scene, 2, 0.3)}><div style={{ position: 'absolute', left: 1400, top: 170 }}><Card x={0} y={0} w={440} size={50}><div style={{ fontSize: 36, color: C.muted }}>rows</div>left 1, 3<br />right 1, 4</Card></div></W>
      <Sum x={900} y={400} left="9 \times 9 =" right="81" t0={L(scene, 2, 0.65)} t1={L(scene, 2, 0.88)} size={72} />
    </>
  );
};

// ---------------------------------------------------------------- sol2-center
const Sol2Center: SceneComponent = ({ scene }) => {
  const bad2 = L(scene, 3, 0.05), back = L(scene, 4, 0);
  const kg: KingSpec[] = [
    hop([1, 1, L(scene, 2, 0.15)], [1, 4, bad2]),
    hop([2, 3, L(scene, 2, 0.15)], [2, 2, bad2], [2, 1, back]),
    hop([3, 2, L(scene, 2, 0.15)], [3, 3, bad2]),
    hop([4, 4, L(scene, 2, 0.15)], [4, 1, bad2]),
    ...ex1.map(([r, c]) => k(r, c, NOW, L(scene, 1, 0))),
  ];
  const qb = (r: number, c: number, t: number, end: number) => ({ x: 170 + (c - 1) * 150, y: 190 + (r - 1) * 150, w: 300, h: 300, t, end });
  return (
    <>
      <Board cut={cut} kings={kg} center={{ t: L(scene, 1, 0.2), end: L(scene, 2, 0) }}
        boxes={[qb(1, 1, L(scene, 1, 0.45), L(scene, 1, 0.78)), qb(3, 3, L(scene, 1, 0.45), L(scene, 1, 0.78)), qb(1, 3, L(scene, 1, 0.8), L(scene, 2, 0)), qb(3, 1, L(scene, 1, 0.8), L(scene, 2, 0))]}
        clashes={[{ a: [2, 3], b: [3, 2], t: L(scene, 2, 0.45), end: L(scene, 3, 0.1) }, { a: [2, 2], b: [3, 3], t: L(scene, 3, 0.3), end: back }]} />
      <W a={L(scene, 0, 0.2)} b={L(scene, 2, 0)}><Check x={900} y={200} start={L(scene, 0, 0.2)}>side by side</Check></W>
      <W a={L(scene, 0, 0.4)} b={L(scene, 2, 0)}><Check x={900} y={290} start={L(scene, 0, 0.4)}>up and down</Check></W>
      <W a={L(scene, 0, 0.65)} b={L(scene, 2, 0)}><Lbl x={900} y={380} size={48} align="left" w={600} color={C.amber}>diagonal  ?</Lbl></W>
      <W a={L(scene, 2, 0.35)} b={L(scene, 3, 0.1)}><Lbl x={900} y={220} size={60} align="left" w={900} color={RED}>bad placement 1</Lbl></W>
      <W a={L(scene, 3, 0.3)} b={back}><Lbl x={900} y={220} size={60} align="left" w={900} color={RED}>bad placement 2</Lbl></W>
      <Sum x={900} y={330} left="81 - 2 =" right="79" t0={L(scene, 3, 0.45)} t1={L(scene, 3, 0.7)} size={72} />
      <Check x={900} y={470} start={L(scene, 3, 0.8)}>matches Solution 1</Check>
      <Tag x={900} y={620} a={L(scene, 4, 0.2)} size={48}>one piece per block</Tag>
      <Tag x={900} y={710} a={L(scene, 4, 0.6)} color={C.primary} size={48}>check the corners</Tag>
      <Chime t={L(scene, 3, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------- traps
const BAD1: Cell[] = [[1, 1], [2, 3], [3, 2], [4, 4]], BAD2: Cell[] = [[1, 4], [2, 2], [3, 3], [4, 1]];
const TrapCard: React.FC<{ a: number; b?: number; head: string; tex: string; sub: string; t0: number; minis?: { t: number; tag?: number } }> = ({ a, b, head, tex, sub, t0, minis }) => (
  <>
    <W a={a} b={b}>
      <div style={{ position: 'absolute', left: 900, top: 140, width: 960, height: minis ? 600 : 300, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `5px solid ${RED}`, boxShadow: '0 6px 22px rgba(239,67,67,0.12)' }} />
      <Lbl x={940} y={160} size={64} weight={900} color={RED} align="left" w={500}>{head}</Lbl>
      <Lbl x={940} y={340} size={42} weight={700} align="left" w={880}>{sub}</Lbl>
    </W>
    <Sum x={940} y={245} left={tex} t0={t0} size={64} w={900} end={b} />
    {minis && (
      <W a={minis.t} b={b}>
        <Mini x={980} y={420} cell={48} kings={BAD1} clash={[[2, 3], [3, 2]]} />
        <Mini x={1330} y={420} cell={48} kings={BAD2} clash={[[2, 2], [3, 3]]} />
      </W>
    )}
    {minis?.tag !== undefined && (
      <W a={minis.tag} b={b}>
        <Lbl x={1076} y={630} size={40} w={300} color={RED}>counted twice</Lbl>
        <Lbl x={1426} y={630} size={40} w={300} color={RED}>counted twice</Lbl>
      </W>
    )}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const dots = Array.from({ length: 81 }, (_, i) => i);
  const bad = [1 * 9 + 4, 6 * 9 + 7];
  return (
    <>
      <Board cut={cut} />
      <TrapCard a={L(scene, 0, 0.2)} b={L(scene, 1, 0)} head="E · 81" tex="9 \times 9 = 81" sub="forgets the center" t0={L(scene, 0, 0.3)} minis={{ t: L(scene, 0, 0.6) }} />
      <TrapCard a={L(scene, 1, 0.1)} b={L(scene, 2, 0)} head="C · 77" tex="81 - 2 \times 2 = 77" sub="you'd get it by counting each one twice" t0={L(scene, 1, 0.3)} minis={{ t: L(scene, 1, 0.1), tag: L(scene, 1, 0.6) }} />
      <TrapCard a={L(scene, 2, 0.1)} b={L(scene, 3, 0)} head="B · 72" tex="(9 - 1) \times 9 = 8 \times 9 = 72" sub="you'd get it by taking 1 from a 9 first" t0={L(scene, 2, 0.3)} />
      <TrapCard a={L(scene, 3, 0.1)} b={L(scene, 4, 0)} head="A · 63" tex="(9 - 2) \times 9 = 7 \times 9 = 63" sub="you'd get it by taking 2 from a 9 first" t0={L(scene, 3, 0.3)} />
      <W a={L(scene, 4, 0.05)}>
        <svg width={320} height={320} style={{ position: 'absolute', left: 930, top: 200 }}>
          {dots.map((i) => <circle key={i} cx={20 + (i % 9) * 35} cy={20 + Math.floor(i / 9) * 35} r={13} fill={bad.includes(i) ? RED : C.violet} opacity={bad.includes(i) ? 1 : 0.55} />)}
        </svg>
        <Lbl x={1320} y={200} size={52} align="left" w={540} color={C.violet}>9 column plans</Lbl>
        <Lbl x={1320} y={275} size={52} align="left" w={540} color={C.violet}>× 9 row plans</Lbl>
        <Lbl x={1320} y={380} size={52} align="left" w={540} color={RED}>2 of the 81 are bad</Lbl>
      </W>
    </>
  );
};

// ---------------------------------------------------------------- variant
const Waiting: React.FC<{ t: number }> = ({ t }) => (
  <W a={t}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {[330, 510, 690].map((x) => <KingTok key={x} x={x} y={240} r={44} />)}
    </svg>
  </W>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board g={G26} />
    <W a={L(scene, 0, 0.5)}><Lbl x={510} y={610} size={56} w={720}>2 rows × 6 columns</Lbl></W>
    <W a={L(scene, 0, 0.1)}><Card x={920} y={150} w={940} size={44}>{VTEXT}</Card></W>
    <Waiting t={L(scene, 1, 0.15)} />
    <Tag x={920} y={440} a={L(scene, 1, 0.5)} size={48}>no touching, even at a corner</Tag>
  </>
);

// ---------------------------------------------------------------- var-sol
const VarSol: SceneComponent = ({ scene }) => {
  const cs = [1, 2, 3, 4, 5, 6];
  const plans = ['L L L', 'L L R', 'L R R', 'R R R'];
  const kg: KingSpec[] = [hop([1, 1, L(scene, 3, 0.65)], [2, 1, L(scene, 4, 0.2)], [1, 1, L(scene, 4, 0.5)]), k(2, 4, L(scene, 3, 0.65)), k(1, 6, L(scene, 3, 0.65))];
  return (
    <>
      <Board g={G26} cut={{ t: L(scene, 0, 0.1), v: [2, 4], h: [] }} kings={kg}
        rings={[{ x: 270, y: 450, t: L(scene, 0, 0.3), end: L(scene, 3, 0.65) }, { x: 510, y: 450, t: L(scene, 0, 0.5), end: L(scene, 3, 0.65) }, { x: 750, y: 450, t: L(scene, 0, 0.7), end: L(scene, 3, 0.65) }]}
        tints={[{ cells: [[1, 2], [1, 3], [2, 2], [2, 3]], color: T_RED2, t: L(scene, 1, 0.6), end: L(scene, 2, 0) }]}
        marks={[{ x: 390, y: 390, t: L(scene, 1, 0.65), end: L(scene, 2, 0) }, { x: 390, y: 510, t: L(scene, 1, 0.65), end: L(scene, 2, 0) }]} />
      <W a={L(scene, 1, 0.2)}>
        {cs.map((c) => <Lbl key={c} x={px(G26, c)} y={270} size={48} w={100} color={c % 2 ? C.violet : C.blue}>{c % 2 ? 'L' : 'R'}</Lbl>)}
      </W>
      <W a={L(scene, 1, 0.6)} b={L(scene, 2, 0)}><Lbl x={1370} y={300} size={60} w={960} color={RED}>R, then L: touch!</Lbl></W>
      <W a={L(scene, 2, 0.3)} b={L(scene, 3, 0.2)}><Lbl x={1370} y={300} size={72} w={960} color={C.violet}>R → R → R</Lbl></W>
      {plans.map((p, i) => <W key={i} a={L(scene, 3, 0.5 + 0.12 * i)}><Lbl x={900} y={170 + 78 * i} size={64} align="left" w={400}>{p}</Lbl></W>)}
      <W a={L(scene, 3, 0.75)}><Lbl x={1300} y={250} size={64} align="left" w={500} color={C.green}>4 plans</Lbl></W>
      <Sum x={900} y={500} left="2 \times 2 \times 2 =" right="8" t0={L(scene, 4, 0.6)} t1={L(scene, 4, 0.85)} size={64} />
      <Sum x={900} y={600} left="4 \times 8 =" right="32" t0={L(scene, 5, 0.4)} t1={L(scene, 5, 0.78)} size={72} />
      <Chime t={L(scene, 5, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------- recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Board cut={cut} />
    <W a={L(scene, 0, 0.15)}><Mini x={910} y={230} cell={62} kings={[]} /><Lbl x={1034} y={490} size={44} w={300}>blocks</Lbl></W>
    <W a={L(scene, 0, 0.45)}>
      <Lbl x={1380} y={290} size={60} w={300}>columns</Lbl><Lbl x={1380} y={365} size={60} w={300} color={C.violet}>× rows</Lbl>
      <Lbl x={1380} y={490} size={44} w={300}>count</Lbl>
    </W>
    <W a={L(scene, 0, 0.75)}>
      <Mini x={1560} y={230} cell={62} kings={[]} />
      <svg width={300} height={300} style={{ position: 'absolute', left: 1560, top: 230 }}><circle cx={124} cy={124} r={30} fill="rgba(123,97,255,0.25)" stroke={KING} strokeWidth={8} /></svg>
      <Lbl x={1684} y={490} size={44} w={300}>corners</Lbl>
    </W>
    <SignOff start={L(scene, 1, 0.1)} text="Keep that pencil moving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: ({ scene }) => <Try scene={scene} />,
  'sol1-quarters': Sol1Quarters, 'sol1-columns': Sol1Columns, 'sol1-high': Sol1High, 'sol1-low': Sol1Low, 'sol1-mixed': Sol1Mixed, 'sol1-total': Sol1Total,
  'sol2-idea': Sol2Idea, 'sol2-columns': Sol2Columns, 'sol2-rows': Sol2Rows, 'sol2-center': Sol2Center,
  traps: Traps, variant: Variant, try2: ({ scene }) => <Try scene={scene} v />, 'var-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 4×4 board with four kings and a dashed fifth king beside it. */
export const Thumb: React.FC = () => {
  const cell = 140, r = 48;
  const ks: Cell[] = [[1, 2], [2, 4], [3, 1], [4, 3]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Room for', <span key="h" style={{ color: RED }}>Five?</span>]}>
      <svg width={680} height={580} fontFamily="Nunito, sans-serif">
        {Array.from({ length: 16 }, (_, i) => {
          const rr = Math.floor(i / 4), cc = i % 4;
          return <rect key={i} x={cc * cell + 3} y={rr * cell + 8} width={cell - 6} height={cell - 6} rx={12} fill={(rr + cc) % 2 ? '#f3ecdc' : '#dfe6ee'} />;
        })}
        {ks.map(([a, b]) => <KingTok key={`${a}${b}`} x={(b - 0.5) * cell} y={(a - 0.5) * cell + 8} r={r} />)}
        <KingTok x={615} y={150} r={52} ghost />
        <text x={615} y={335} fontSize={140} fontWeight={900} fill="#8a91a0" textAnchor="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};
