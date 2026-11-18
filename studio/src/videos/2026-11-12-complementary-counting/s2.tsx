import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { mscene, BLU, Chime, Chips2, GOLD, GRN, Mk, Say, Tag, TICK, TokRow, VIO, type Chip2, type Tok } from './parts';
import { Boxes3, QCard } from './s1';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = '{\\color{#0cc281}\\text{good}} = {\\color{#3c83f6}\\text{all}} - {\\color{#7b61ff}\\text{bad}}';

// =====================================================================================
// Example 1 digit boxes: x 100, w 160, gap 60, y 290, height 130
export const EX = { x: 100, y: 290, w: 160, gap: 60, h: 130 };
export const DigitBoxes1: React.FC<{ strike?: number[]; labels?: number }> = ({ strike, labels = 1 }) => (
  <>
    {[0, 1, 2].map((i) => {
      const x = EX.x + i * (EX.w + EX.gap);
      return (
        <g key={i}>
          <rect x={x} y={EX.y} width={EX.w} height={EX.h} rx={14} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <text x={x + EX.w / 2} y={EX.y - 28} fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={C.muted} textAnchor="middle" opacity={labels}>{['hundreds', 'tens', 'ones'][i]}</text>
        </g>
      );
    })}
    {strike && null}
  </>
);
void [Boxes3, DigitBoxes1];

export const Digits: React.FC<{ col: number; from: number; show: number; strike: number }> = ({ col, from, show, strike }) => {
  const x0 = EX.x + col * (EX.w + EX.gap) - 4;
  const ds = range(10 - from).map((i) => i + from);
  return (
    <g opacity={show}>
      {ds.map((d, i) => {
        const cx = x0 + (i % 3) * 56 + 28;
        const cy = EX.y + EX.h + 40 + Math.floor(i / 3) * 56;
        const is7 = d === 7;
        return (
          <g key={d}>
            <text x={cx} y={cy} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={is7 ? VIO : C.ink} opacity={is7 ? 1 - 0.55 * strike : 1} textAnchor="middle" dominantBaseline="central">{d}</text>
            {is7 && strike > 0 && <line x1={cx - 22} y1={cy + 22 * strike} x2={cx + 22} y2={cy - 22 * strike} stroke={VIO} strokeWidth={8} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
};

export const Ex1: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const toks1: Tok[] = [{ tex: '100, 101, \\dots, 999', color: BLU, show: F(f, at(scene, 2, 0.12), 10) }];
  const toks2: Tok[] = [
    { tex: '999 - 99 =', show: F(f, at(scene, 2, 0.55), 10) },
    { tex: '900', color: BLU, show: F(f, at(scene, 2, 0.88), 10) },
  ];
  return (
    <>
      <QCard o={F(f, at(scene, 0, 0.0), 10)} y={120} />
      <Stage>
        <DigitBoxes1 labels={F(f, at(scene, 0, 0.6))} />
      </Stage>
      <div style={{ position: 'absolute', left: 820, top: 265, opacity: F(f, at(scene, 1, 0.55), 12) }}>
        <Tex tex={FORM} size={56} />
      </div>
      <Tag x={EX.x} y={470} start={at(scene, 1, 0.5)} color={VIO} size={54}>bad = no 7</Tag>
      <TokRow x={820} y={380} toks={toks1} size={64} />
      <TokRow x={820} y={490} toks={toks2} size={72} />
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const hit = at(scene, 3, 0.8);
  const pp = pop(f, hit);
  const toks3: Tok[] = [
    { tex: '8 \\times 9 \\times 9 =', show: g(2, 0.1) },
    { tex: '648', color: VIO, show: g(2, 0.55) },
  ];
  const toks4: Tok[] = [
    { tex: '900', color: BLU, show: g(3, 0.05) },
    { tex: '-', show: g(3, 0.12) },
    { tex: '648', color: VIO, show: g(3, 0.17) },
    { tex: '=', show: g(3, 0.4) },
    { tex: '252', color: GRN, show: g(3, 0.8) },
  ];
  const cnt = (x: number, v: string, t: number) => (
    <Say x={x + EX.w / 2} y={680} w={160} align="center" start={t} size={84} weight={900} color={VIO}>{v}</Say>
  );
  return (
    <>
      <Stage>
        <DigitBoxes1 />
        <Digits col={0} from={1} show={g(0, 0.15)} strike={g(0, 0.5)} />
        <Digits col={1} from={0} show={g(1, 0.1)} strike={g(1, 0.4)} />
        <Digits col={2} from={0} show={g(1, 0.1)} strike={g(1, 0.4)} />
      </Stage>
      {cnt(EX.x, '8', at(scene, 0, 0.78))}
      {cnt(EX.x + 1 * (EX.w + EX.gap), '9', at(scene, 1, 0.68))}
      {cnt(EX.x + 2 * (EX.w + EX.gap), '9', at(scene, 1, 0.8))}
      <div style={{ position: 'absolute', left: 820, top: 190, opacity: 0.9 }}>
        <Tex tex={FORM} size={56} />
      </div>
      <TokRow x={820} y={320} toks={toks3} size={72} />
      <TokRow x={820} y={450} toks={toks4} size={72} />
      {pp > 0 && (
        <div style={{ position: 'absolute', left: 820, top: 590, background: C.green, color: '#fff', borderRadius: 50, padding: '0 56px', fontSize: 120, fontWeight: 900, lineHeight: 1.2, transform: `scale(${pp})`, transformOrigin: '0 50%', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>252</div>
      )}
      <Confetti x={950} y={640} start={hit + 4} seed={7} />
      <Chime at={at(scene, 3, 0.97)} />
    </>
  );
};

// =====================================================================================
// Figure C: the coin board. 4 x 4, cells 110, top-left (160, 220).
const BX = 160;
const BY = 220;
const BU = 110;
type RC = [number, number];
export const ctr = ([r, c]: RC): [number, number] => [BX + c * BU + BU / 2, BY + r * BU + BU / 2];
const GOOD_S: RC[] = [[0, 0], [0, 2], [2, 0]];
export const BAD_S: RC[] = [[0, 0], [1, 2], [3, 1]];

export const Coin: React.FC<{ cx: number; cy: number; o?: number; ring?: string }> = ({ cx, cy, o = 1, ring }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {ring && <circle cx={cx} cy={cy} r={48} fill="none" stroke={ring} strokeWidth={6} />}
      <circle cx={cx} cy={cy} r={38} fill={GOLD} stroke="#8a6200" strokeWidth={4} />
      <circle cx={cx} cy={cy} r={24} fill="none" stroke="#c78f00" strokeWidth={3} />
    </g>
  );

export const BoardGrid: React.FC<{ outline?: number; cellTint?: (r: number, c: number) => string | null }> = ({ outline = 1, cellTint }) => (
  <g>
    {range(4).flatMap((r) =>
      range(4).map((c) => (
        <rect key={`${r}${c}`} x={BX + c * BU + 3} y={BY + r * BU + 3} width={BU - 6} height={BU - 6} rx={8} fill={cellTint?.(r, c) ?? '#fff'} stroke={C.line} strokeWidth={3} opacity={outline} />
      )),
    )}
    <rect x={BX} y={BY} width={4 * BU} height={4 * BU} fill="none" stroke={BLU} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - outline} />
  </g>
);

/** Violet row/column line through a cell. */
export const Cross: React.FC<{ rc: RC; o: number; rows?: boolean; cols?: boolean }> = ({ rc, o, rows = true, cols = true }) => {
  const [cx, cy] = ctr(rc);
  return o <= 0 ? null : (
    <g stroke={VIO} strokeWidth={7} strokeLinecap="round" opacity={0.6 * o}>
      {rows && <line x1={BX + 8} y1={cy} x2={BX + 4 * BU - 8} y2={cy} />}
      {cols && <line x1={cx} y1={BY + 8} x2={cx} y2={BY + 4 * BU - 8} />}
    </g>
  );
};

const Hatch: React.FC<{ id: string; x: number; y: number; w: number; h: number; o: number }> = ({ id, x, y, w, h, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <defs>
        <pattern id={id} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={16} height={16} fill="rgba(123,97,255,0.12)" />
          <line x1={0} y1={0} x2={0} y2={16} stroke={VIO} strokeWidth={5} opacity={0.5} />
        </pattern>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
    </g>
  );

export const drop = (f: number, t: number, to: [number, number]): [number, number, number] => {
  const p = ease(f, t, 16);
  const b = f > t + 14 && f < t + 26 ? Math.max(0, Math.sin((f - t - 14) * 0.9) * 10 * (1 - (f - t - 14) / 12)) : 0;
  return [to[0], to[1] - (1 - p) * 150 - b, p];
};

export const QTEXT1 = 'Three identical coins go on three different squares of a 4 × 4 board.';
const QTEXT2 = 'In how many ways can at least two coins share a row, or share a column?';
const CHOICES = ['96', '304', '464', '560', '608'];

export const Ex2: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const outline = F(f, at(scene, 0, 0.05), 16);
  const t = [0.3, 0.45, 0.6].map((x) => at(scene, 0, x));
  const rowO = F(f, at(scene, 1, 0.5), 8) * (1 - F(f, at(scene, 1, 0.68), 8));
  const colO = F(f, at(scene, 1, 0.72), 8) * (1 - F(f, at(scene, 1, 0.9), 8));
  const items: Chip2[] = CHOICES.map((c, i) => ({ label: c, start: at(scene, 2, 0.25 + i * 0.13) }));
  return (
    <>
      <Stage>
        <BoardGrid outline={outline} />
        <rect x={BX} y={BY} width={4 * BU} height={BU} fill={GOLD} opacity={0.3 * rowO} />
        <rect x={BX} y={BY} width={BU} height={4 * BU} fill={BLU} opacity={0.25 * colO} />
        {GOOD_S.map((rc, i) => {
          const [x, y, p] = drop(f, t[i], ctr(rc));
          return <Coin key={i} cx={x} cy={y} o={p} />;
        })}
      </Stage>
      <Say x={720} y={230} w={1100} start={at(scene, 0, 0.3)} size={48}>{QTEXT1}</Say>
      <Say x={720} y={380} w={1100} start={at(scene, 1, 0.0)} size={48}>{QTEXT2}</Say>
      <Tag x={720} y={540} start={at(scene, 1, 0.72)} color={VIO} size={46}>share a row OR a column</Tag>
      <Chips2 x={720} y={700} items={items} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const items: Chip2[] = CHOICES.map((c) => ({ label: c, start: 0 }));
  return (
    <>
      <Stage>
        <BoardGrid />
        {GOOD_S.map((rc, i) => (
          <Coin key={i} cx={ctr(rc)[0]} cy={ctr(rc)[1]} />
        ))}
      </Stage>
      <Say x={690} y={230} w={500} start={0} size={42} weight={700}>{QTEXT1}</Say>
      <Say x={690} y={410} w={500} start={0} size={42} weight={700}>{QTEXT2}</Say>
      <Chips2 x={720} y={720} items={items} />
      <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
    </>
  );
};

// =====================================================================================
const mini = (cx: number, cy: number, order: number[], o: number, key: string) => (
  <g key={key} opacity={o}>
    {order.map((n, i) => (
      <g key={i}>
        <circle cx={cx + (i - 1) * 78} cy={cy} r={34} fill={GOLD} stroke="#8a6200" strokeWidth={3} />
        <text x={cx + (i - 1) * 78} y={cy + 2} fontFamily={NUNITO} fontWeight={900} fontSize={42} fill={C.ink} textAnchor="middle" dominantBaseline="central">{n}</text>
      </g>
    ))}
  </g>
);

const PERMS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];

export const Ex2Solve: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number, t: number, d = 10) => F(f, L(i, t), d);
  const RX = 720;

  // ----- coins -----
  const mv = (from: RC, to: RC, t: number, d = 22): [number, number] => {
    const p = ease(f, t, d);
    const a = ctr(from);
    const b = ctr(to);
    return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p - Math.sin(p * Math.PI) * 28];
  };
  const tM2 = L(0, 0.42);
  const tM3 = L(0, 0.58);
  const c1 = ctr([0, 0]);
  const c2 = mv([0, 2], [1, 2], tM2);
  const c3 = mv([2, 0], [3, 1], tM3);
  const phase1 = f < L(1, 0.0) + 8; // coins sit on the good/bad sample during line 1
  // line 2: coins placed one at a time
  const p1 = L(1, 0.66);
  const p2 = L(1, 0.82);
  const l2 = (n: number) => {
    // free cells glow
    return n;
  };
  void l2;
  const taken = (r: number, c: number) => (f >= p1 && r === 0 && c === 0) || (f >= p2 && r === 1 && c === 2);
  const glowAll = g(1, 0.5) * (1 - g(2, 0));
  const tint2 = (r: number, c: number) => (glowAll > 0 && !taken(r, c) ? `rgba(60,131,246,${0.28 * glowAll})` : glowAll > 0 && taken(r, c) ? `rgba(138,145,160,${0.2 * glowAll})` : null);

  // line 5/6 : remaining squares
  const q1 = L(4, 0.0);
  const q2 = L(5, 0.0);
  const hat1 = g(4, 0.1);
  const hat2 = g(5, 0.1);
  const rem1 = g(4, 0.55);
  const rem2 = g(5, 0.3);
  const coin3At = L(5, 0.45);
  const rowsOnly = g(8, 0.0);

  const stage2 = f >= L(1, 0) && f < L(2, 0); // coins hidden-from-sample in line 2 handled below
  void stage2; void q1; void q2;

  // which coins are visible
  const vis1 = f < L(1, 0) ? 1 : f < L(4, 0) ? 0 : 1;
  let coinsDraw: React.ReactNode = null;
  if (f < L(1, 0)) {
    coinsDraw = (
      <>
        <Coin cx={c1[0]} cy={c1[1]} />
        <Coin cx={c2[0]} cy={c2[1]} />
        <Coin cx={c3[0]} cy={c3[1]} />
      </>
    );
  } else if (f < L(2, 0)) {
    const a = drop(f, p1 - 14, ctr([0, 0]));
    const b = drop(f, p2 - 14, ctr([1, 2]));
    coinsDraw = (
      <>
        <Coin cx={a[0]} cy={a[1]} o={a[2]} />
        <Coin cx={b[0]} cy={b[1]} o={b[2]} />
      </>
    );
  } else if (f >= L(4, 0)) {
    // line 5 coin 1 at (0,0); line 6 coin 2 at (1,2) and coin 3 at (3,1); from line 9 coins on the bad sample
    const n1 = drop(f, L(4, 0.02), ctr([0, 0]));
    const n2 = drop(f, L(5, 0.02), ctr([1, 2]));
    const n3 = drop(f, coin3At, ctr([3, 1]));
    coinsDraw = (
      <>
        <Coin cx={n1[0]} cy={n1[1]} o={n1[2]} />
        <Coin cx={n2[0]} cy={n2[1]} o={f >= L(5, 0) ? n2[2] : 0} />
        <Coin cx={n3[0]} cy={n3[1]} o={f >= L(5, 0.4) ? n3[2] : 0} />
      </>
    );
  }
  void vis1;

  // crosses on line 1 (violet row + column per coin)
  const cr1 = g(0, 0.2, 8);
  const cr2 = F(f, tM2 + 22, 8);
  const cr3 = F(f, tM3 + 22, 8);
  const crOut = 1 - g(1, 0.0, 8);
  // lines on rows-only line (L9)
  const ro = rowsOnly * (1 - g(10, 0.0, 8));
  const showBadSample = f >= L(8, 0) && f < L(10, 0);
  // 16 -> 15 -> 14 counters
  const T = (x: number, y: number, v: string, s: number, col: string, size = 110) => (
    <Say x={x} y={y} w={200} start={s} out={L(2, 0)} size={size} weight={900} color={col}>{v}</Say>
  );

  // permutations
  const pS = L(2, 0.05);
  const collapse = ease(f, L(2, 0.58), 26);
  const pPos = (i: number): [number, number] => {
    const home: [number, number] = [RX + 140 + (i % 2) * 330, 350 + Math.floor(i / 2) * 90];
    const dest: [number, number] = [RX + 305, 440];
    return [home[0] + (dest[0] - home[0]) * collapse, home[1] + (dest[1] - home[1]) * collapse];
  };

  const rowAll: Tok[] = [
    { tex: '\\dfrac{16 \\times 15 \\times 14}{6} =', show: g(3, 0.05) },
    { tex: '560', color: BLU, show: g(3, 0.72) },
  ];
  const rowBad: Tok[] = [
    { tex: '\\dfrac{16 \\times 9 \\times 4}{6} =', show: g(5, 0.5) },
    { tex: '96', color: VIO, show: g(5, 0.92) },
  ];
  const t464 = L(6, 0.8);
  const row464: Tok[] = [
    { tex: '560', color: BLU, show: g(6, 0.0) },
    { tex: '-', show: g(6, 0.1) },
    { tex: '96', color: VIO, show: g(6, 0.14) },
    { tex: '=', show: g(6, 0.5) },
    { tex: '464', color: GRN, show: F(f, t464, 8) },
  ];
  const outA = g(6, 0.0); // fades 3x3 / 2x2 rows
  const outB = g(8, 0.0); // fades everything before the rows-only part
  const outC = g(10, 0.0);

  const chips: Chip2[] = [
    { label: '96', start: L(6, 0) },
    { label: '304', start: L(6, 0.02), right: undefined, dim: L(9, 0.85), sub: { text: 'rows only', start: L(9, 0.85) } },
    { label: '464', start: L(6, 0.04), right: t464 },
    { label: '560', start: L(6, 0.06) },
    { label: '608', start: L(6, 0.08), dim: L(10, 0.5) },
  ];
  chips[0].dim = L(7, 0.05);
  chips[0].sub = { text: 'bad', start: L(7, 0.05) };
  chips[3].dim = L(7, 0.5);
  chips[3].sub = { text: 'all', start: L(7, 0.5) };
  // chip 256 isn't a choice; 304 gets its tag after 560 - 256 = 304
  void outC;

  return (
    <>
      <Stage>
        <BoardGrid cellTint={tint2} />
        {/* line 1 crosses */}
        <g opacity={crOut}>
          <Cross rc={[0, 0]} o={cr1} />
          <Cross rc={[1, 2]} o={cr2} />
          <Cross rc={[3, 1]} o={cr3} />
        </g>
        {/* line 5: first coin crosses out row 0 and col 0; remaining 3 x 3 */}
        <Hatch id="h1" x={BX} y={BY} w={4 * BU} h={BU} o={hat1 * (1 - g(6, 0.0))} />
        <Hatch id="h2" x={BX} y={BY + BU} w={BU} h={3 * BU} o={hat1 * (1 - g(6, 0.0))} />
        <rect x={BX + BU + 4} y={BY + BU + 4} width={3 * BU - 8} height={3 * BU - 8} fill="none" stroke={VIO} strokeWidth={7} strokeDasharray="14 10" opacity={rem1 * (1 - g(5, 0.0, 8))} />
        {/* line 6: second coin crosses out row 1 and col 2; remaining 2 x 2 (rows 2,3 x cols 1,3) */}
        <Hatch id="h3" x={BX + BU} y={BY + BU} w={3 * BU} h={BU} o={hat2 * (1 - g(6, 0.0))} />
        <Hatch id="h4" x={BX + 2 * BU} y={BY + 2 * BU} w={BU} h={2 * BU} o={hat2 * (1 - g(6, 0.0))} />
        {[1, 3].flatMap((c) => [2, 3].map((r) => <rect key={`${r}${c}`} x={BX + c * BU + 6} y={BY + r * BU + 6} width={BU - 12} height={BU - 12} rx={8} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="12 8" opacity={rem2 * (1 - g(6, 0.0, 8))} />))}
        {/* rows-only lines on the bad sample */}
        {showBadSample && BAD_S.map((rc, i) => <Cross key={i} rc={rc} o={ro} cols={false} />)}
        {coinsDraw}
        {/* permutation strips */}
        {PERMS.map((p, i) => mini(pPos(i)[0], pPos(i)[1], p, g(2, 0.1 + i * 0.03) * (i === 0 ? 1 : 1 - collapse * 0.97) * (1 - g(3, 0.0)), `p${i}`))}
      </Stage>
      {/* top tag */}
      <Tag x={RX} y={215} start={L(0, 0.7)} out={L(1, 0.0)} color={VIO} size={44}>bad: own row AND own column</Tag>
      {/* line 2 counters */}
      {T(RX, 300, '16', L(1, 0.56), BLU)}
      {T(RX + 200, 300, '15', L(1, 0.72), BLU)}
      {T(RX + 400, 300, '14', L(1, 0.88), BLU)}
      {/* line 3 */}
      <Say x={RX} y={250} w={1000} start={L(2, 0.28)} out={L(3, 0)} size={46} color={VIO} weight={900}>6 copies of each set</Say>
      <TokRow x={RX + 120} y={560} toks={[{ tex: '3 \\times 2 \\times 1 = 6', show: g(2, 0.7) }]} size={72} out={L(3, 0)} />
      {/* line 4: all */}
      <TokRow x={RX} y={225} toks={rowAll} size={68} out={L(6, 0)} />
      {/* line 5/6 */}
      <TokRow x={RX} y={420} toks={[{ tex: '3 \\times 3 = 9', color: VIO, show: g(4, 0.88) }]} size={68} out={L(6, 0)} />
      <TokRow x={RX} y={510} toks={[{ tex: '2 \\times 2 = 4', color: VIO, show: g(5, 0.35) }]} size={68} out={L(6, 0)} />
      <TokRow x={RX} y={625} toks={rowBad} size={68} out={L(6, 0)} />
      <TokRow x={RX} y={330} toks={row464} size={84} out={L(8, 0)} />
      <Chips2 x={RX} y={720} items={chips} />
      <Chime at={L(6, 0.97)} />
      {/* line 9-11 */}
      <Tag x={RX} y={215} start={L(8, 0.05)} out={L(10, 0)} color={VIO} size={44}>rows all different</Tag>
      <TokRow x={RX} y={295} toks={[{ tex: '\\binom{4}{3} = 4 \\text{ rows}', color: VIO, show: g(8, 0.3) }]} size={60} out={L(10, 0)} />
      <TokRow x={RX} y={415} toks={[{ tex: '4 \\times 4 \\times 4 = 64', color: VIO, show: g(8, 0.62) }]} size={64} out={L(10, 0)} />
      <TokRow x={RX} y={515} toks={[{ tex: '4 \\times 64 =', show: g(9, 0.05) }, { tex: '256', color: VIO, show: g(9, 0.45) }]} size={68} out={L(10, 0)} />
      <TokRow x={RX} y={610} toks={[{ tex: '560 - 256 =', show: g(9, 0.6) }, { tex: '304', color: C.ink, show: g(9, 0.86) }]} size={68} out={L(10, 0)} />
      <TokRow x={RX} y={440} toks={[{ tex: '304 + 304 =', color: C.red, show: g(10, 0.25) }, { tex: '608', color: C.red, show: g(10, 0.55) }, { tex: '> 560', color: C.red, show: g(10, 0.7) }]} size={72} />
      <Mk x={RX + 920} y={455} ok={false} start={L(10, 0.82)} />
      <Say x={RX} y={560} w={900} start={L(10, 0.82)} size={46} color={C.red} weight={800}>more than all!</Say>
    </>
  );
};
