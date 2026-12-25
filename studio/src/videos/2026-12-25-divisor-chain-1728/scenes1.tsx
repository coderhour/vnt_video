import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arr, BoxFig, Brace, CA, CB, CC, CHIME, CT, Card, Chain, Choices5, Chip, Lbl, Mk, NEVER, PList, QCard, TICK, TexAt, Tok, lay, win, type PRow } from './parts';

const L = at;
const CX = [440, 960, 1480];
const COL = [CA, CB, CC];
const LET = ['a', 'b', 'c'];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const f = useCurrentFrame();
  const chip = ease(f, 8, 10);
  return (
    <>
      {CX.map((cx, i) => <BoxFig key={i} cx={cx} top={300} letter={LET[i]} color={COL[i]} start={2} content="?" />)}
      <Lbl x={700} y={390} w={80} align="center" size={72} color={C.muted} start={2}>×</Lbl>
      <Lbl x={1220} y={390} w={80} align="center" size={72} color={C.muted} start={2}>×</Lbl>
      <Lbl x={1640} y={385} w={230} size={64} color={C.ink} start={2}>= 1728</Lbl>
      <div style={{ position: 'absolute', left: 560, top: 700, width: 200, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.red, background: '#fff', border: `5px solid ${C.red}`, borderRadius: 999, opacity: chip, transform: `scale(${0.7 + 0.3 * chip})` }}>280</div>
      <Mk x={790} y={720} ok={false} start={L(scene, 0, 0.6)} />
      <Lbl x={880} y={725} w={300} size={56} color={C.red} start={L(scene, 0, 0.65)}>wrong</Lbl>
      <Arr x1={CX[0]} x2={CX[1]} y={640} start={l1 + 4} color={C.violet} label="divides" />
      <Arr x1={CX[1]} x2={CX[2]} y={640} start={l1 + 22} color={C.violet} label="divides" />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [0.3, 0.45, 0.6, 0.75, 0.9].map((t) => L(scene, 2, t));
  return (
    <>
      <QCard x={110} y={150} w={1700} t={[L(scene, 2, 0), L(scene, 0, 0.55), L(scene, 0, 0.8), L(scene, 1, 0.2), L(scene, 1, 0.6), L(scene, 1, 0.85)]} />
      <Choices5 x={110} y={580} show={() => 0} light={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const l2 = L(scene, 2, 0);
  const l3 = L(scene, 3, 0);
  const row = (y: number, vals: string[], mul: string[], chk: string, t: number, ok = true, bad = false) => (
    <>
      <Chain y={y} vals={vals} mul={mul} bad={bad} start={t} />
      <TexAt x={1130} y={y + 14} w={640} align="left" size={52} start={t + 40} tex={chk} />
      <Mk x={1790} y={y + 22} ok={ok} start={t + 50} />
    </>
  );
  return (
    <>
      <TexAt x={120} y={150} w={700} align="left" size={80} start={L(scene, 0, 0.05)} tex={'a \\to b \\to c'} />
      <Lbl x={120} y={250} w={1700} size={48} color={C.muted} start={L(scene, 0, 0.35)}>each one a multiple of the one before</Lbl>
      {row(340, ['2', '12', '72'], ['× 6', '× 6'], '2 \\cdot 12 \\cdot 72 = 1728', l1 + 10)}
      {row(460, ['12', '12', '12'], ['× 1', '× 1'], '12 \\cdot 12 \\cdot 12 = 1728', l2 + 10)}
      <Chip x={150} y={568} color={C.green} size={36} start={L(scene, 2, 0.75)}>equal is fine</Chip>
      {row(645, ['8', '12', '18'], [], '8 \\cdot 12 \\cdot 18 = 1728', l3 + 10, false, true)}
      <Lbl x={1130} y={745} w={400} align="left" size={36} color={C.green} start={l3 + 60}>product OK</Lbl>
      <TexAt x={150} y={760} w={600} align="left" size={52} color={C.red} start={L(scene, 3, 0.55)} tex={'12 \\div 8 = 1.5'} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1200} size={44} t={[0, 0, 0, 0, 0, 0]} />
    <Choices5 x={100} y={560} w={1200} size={58} show={() => 0} light={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-primes
const Dashed: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number }> = ({ x1, y1, x2, y2, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" />
    </svg>
  );
};
const Line: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end, color = C.green }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

export const Sol1Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const l2 = L(scene, 2, 0);
  const l3 = L(scene, 3, 0);
  const l4 = L(scene, 4, 0);
  const l5 = L(scene, 5, 0);
  const gather = L(scene, 1, 0.55);
  const g = ease(f, gather, 26);
  const open = L(scene, 1, 0.12);
  const pileX = 1150;
  const cardCx = [480, 960, 1440];
  const out3 = l3 - 6;
  const mid = (a: number, b: number) => a + (b - a) * g;
  // pile slots
  const p2 = (i: number) => ({ x: pileX - 198 + i * 68, y: 330 });
  const p3 = (i: number) => ({ x: pileX - 96 + i * 68, y: 410 });
  const toks: React.ReactNode[] = [];
  cardCx.forEach((cx, k) => {
    [2, 2, 3].forEach((n, j) => {
      const sx = cx - 96 + j * 68;
      const sy = 352;
      const to = n === 2 ? p2(2 * k + j) : p3(k);
      toks.push(<Tok key={`${k}-${j}`} x={mid(sx, to.x)} y={mid(sy, to.y)} n={n} start={open + j * 4} end={out3} />);
    });
  });
  const boxCx = [600, 1150, 1700];
  const vs = (t: number, u: number) => ({ t, u });
  void vs;
  // L3: 12 vs 72
  const x12 = [420, 500, 680];
  const x72 = [420, 500, 580, 680, 760];
  const n72 = [2, 2, 2, 3, 3];
  const l4o = l4 - 6;
  const l5o = l5 - 6;
  return (
    <>
      <TexAt x={960} y={120} w={1200} size={76} start={L(scene, 0, 0.1)} end={out3} tex={'1728 = 12 \\times 12 \\times 12'} />
      {cardCx.map((cx, k) => (
        <div key={k} style={{ position: 'absolute', left: cx - 130, top: 262, width: 260, height: 170, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${C.line}`, background: '#fff', opacity: win(f, open - 6, gather + 4) * (1 - g), textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink, paddingTop: 6 }}>12</div>
      ))}
      {toks}
      <TexAt x={110} y={345} w={700} align="left" size={68} start={L(scene, 1, 0.85)} end={out3} tex={'1728 = 2^6 \\cdot 3^3'} />
      {boxCx.map((cx, i) => <BoxFig key={i} cx={cx} top={650} w={200} h={140} fs={44} letter={LET[i]} color={COL[i]} start={l2 + 4} end={out3} />)}
      {boxCx.map((cx, i) => <Dashed key={i} x1={pileX} y1={480} x2={cx} y2={596} start={l2 + 14 + i * 6} end={out3} />)}
      {/* 12 vs 72 */}
      <Lbl x={230} y={290} w={150} align="right" size={64} color={C.ink} start={l3 + 6} end={l4o}>12</Lbl>
      <Lbl x={230} y={470} w={150} align="right" size={64} color={C.ink} start={l3 + 6} end={l4o}>72</Lbl>
      {x12.map((x, i) => <Tok key={`a${i}`} x={x} y={290} n={[2, 2, 3][i]} start={l3 + 8} end={l4o} />)}
      {x72.map((x, i) => <Tok key={`b${i}`} x={x} y={470} n={n72[i]} start={l3 + 14} end={l4o} ring={i === 2 || i === 4 ? C.amber : undefined} />)}
      {x12.map((x, i) => <Line key={`m${i}`} x1={x + 28} y1={352} x2={x + 28} y2={466} start={L(scene, 3, 0.4) + i * 8} end={l4o} />)}
      <Lbl x={380} y={545} w={800} size={44} color={C.amber} start={L(scene, 3, 0.55)} end={l4o}>spare 2 and spare 3</Lbl>
      <TexAt x={960} y={370} w={700} align="left" size={72} start={L(scene, 3, 0.75)} end={l4o} tex={'72 = 12 \\times 6'} />
      <div style={{ opacity: 1 - ease(f, l4o, 6) }}><Mk x={1580} y={380} ok start={L(scene, 3, 0.85)} /></div>
      {/* 8 vs 12 */}
      <Lbl x={230} y={290} w={150} align="right" size={64} color={C.ink} start={l4 + 6} end={l5o}>8</Lbl>
      <Lbl x={230} y={470} w={150} align="right" size={64} color={C.ink} start={l4 + 6} end={l5o}>12</Lbl>
      {[420, 500, 580].map((x, i) => <Tok key={`c${i}`} x={x} y={290} n={2} start={l4 + 8} end={l5o} ring={i === 2 ? C.red : undefined} />)}
      {x12.map((x, i) => <Tok key={`d${i}`} x={x} y={470} n={[2, 2, 3][i]} start={l4 + 14} end={l5o} />)}
      {[420, 500].map((x, i) => <Line key={`e${i}`} x1={x + 28} y1={352} x2={x + 28} y2={466} start={L(scene, 4, 0.35) + i * 8} end={l5o} />)}
      <div style={{ opacity: 1 - ease(f, l5o, 6) }}><Mk x={575} y={375} ok={false} start={L(scene, 4, 0.7)} size={48} /></div>
      <TexAt x={960} y={370} w={700} align="left" size={72} color={C.red} start={L(scene, 4, 0.75)} end={l5o} tex={'\\text{8 does not divide 12}'} />
      {/* rule card */}
      <Tok x={200} y={314} n={2} start={l5 + 6} />
      <Tok x={200} y={444} n={3} start={l5 + 40} />
      <TexAt x={300} y={300} w={1400} align="left" size={76} start={l5 + 6} tex={'\\text{count of 2s: } a \\le b \\le c'} />
      <TexAt x={300} y={430} w={1400} align="left" size={76} start={l5 + 40} tex={'\\text{count of 3s: } a \\le b \\le c'} />
    </>
  );
};

// ============================================================ sol1-twos / sol1-threes
const BX = [260, 560, 860];
const BTOP = 380;
const ROW0 = 220;
const RP = 72;
const rowY = (i: number) => ROW0 + i * RP;

/** Left side: pile + three small boxes holding the newest row. */
const ShareBoxes: React.FC<{ n: number; total: number; rows: PRow[]; start: number }> = ({ n, total, rows, start }) => {
  const f = useCurrentFrame();
  let cur: [number, number, number] | null = null;
  for (const r of rows) if (!r.red && f >= r.t && (r.out === undefined || f < r.out)) cur = r.v;
  const pile = lay(560, 190 - 14, [[n, total]], 48, 6, 10);
  return (
    <>
      {BX.map((cx, i) => <BoxFig key={i} cx={cx} top={BTOP} w={180} h={156} fs={44} letter={LET[i]} color={COL[i]} start={start} num={cur ? String(cur[i]) : undefined} />)}
      {cur && BX.flatMap((cx, i) => lay(cx, BTOP, [[n, cur![i]]], 40, 3, 8).map((p, k) => <Tok key={`${i}-${k}`} x={p.x} y={p.y} n={n} start={0} s={40} />))}
      {pile.map((p, k) => <Tok key={`p${k}`} x={p.x} y={p.y} n={n} start={start + k * 3} s={48} />)}
    </>
  );
};

export const SolTwos: SceneComponent = ({ scene }) => {
  const l5 = L(scene, 5, 0);
  const l6 = L(scene, 6, 0);
  const rows: PRow[] = [
    { v: [0, 0, 6], t: L(scene, 1, 0.38) },
    { v: [0, 1, 5], t: L(scene, 1, 0.52) },
    { v: [0, 2, 4], t: L(scene, 1, 0.66) },
    { v: [0, 3, 3], t: L(scene, 1, 0.82) },
    { v: [0, 4, 2], t: L(scene, 2, 0.12), out: L(scene, 2, 0.62), i: 4, red: true, note: '4 > 2' },
    { v: [1, 1, 4], t: L(scene, 3, 0.22), i: 4 },
    { v: [1, 2, 3], t: L(scene, 3, 0.6), i: 5 },
    { v: [2, 2, 2], t: L(scene, 4, 0.35), i: 6 },
  ];
  return (
    <>
      <ShareBoxes n={2} total={6} rows={rows} start={4} />
      <PList x0={1240} pitch={160} y0={ROW0} rows={rows} start={L(scene, 1, 0.2)} title="how many 2s" color={CT[2]} />
      <Brace x={1690} y1={rowY(0)} y2={rowY(3) + 62} start={L(scene, 2, 0.7)} label="4 ways" />
      <Brace x={1690} y1={rowY(4)} y2={rowY(5) + 62} start={L(scene, 3, 0.85)} label="2 ways" />
      <Brace x={1690} y1={rowY(6)} y2={rowY(6) + 62} start={L(scene, 4, 0.7)} label="1 way" />
      <Lbl x={130} y={680} w={800} size={44} color={C.muted} start={L(scene, 3, 0.3)} end={L(scene, 4, 0) - 6}>b gets at least 1</Lbl>
      <Lbl x={130} y={680} w={900} size={44} color={C.muted} start={L(scene, 4, 0.2)} end={l5}>b and c get at least 2 each</Lbl>
      <TexAt x={130} y={670} w={800} align="left" size={60} color={C.red} start={L(scene, 5, 0.55)} end={l6} tex={'3 + 3 + 3 = 9 > 6'} />
      <TexAt x={130} y={670} w={800} align="left" size={64} start={L(scene, 6, 0.15)} tex={'4 + 2 + 1 = 7'} />
      <Lbl x={130} y={760} w={900} size={56} color={C.green} start={L(scene, 6, 0.5)}>7 ways for the 2s</Lbl>
    </>
  );
};

export const SolThrees: SceneComponent = ({ scene }) => {
  const rows: PRow[] = [
    { v: [0, 0, 3], t: L(scene, 0, 0.55) },
    { v: [0, 1, 2], t: L(scene, 0, 0.8) },
    { v: [1, 1, 1], t: L(scene, 1, 0.4) },
  ];
  return (
    <>
      <ShareBoxes n={3} total={3} rows={rows} start={4} />
      <PList x0={1240} pitch={160} y0={ROW0} rows={rows} start={L(scene, 0, 0.3)} title="how many 3s" color={CT[3]} />
      <TexAt x={130} y={670} w={900} align="left" size={64} start={L(scene, 1, 0.7)} tex={'2 + 1 = 3'} />
      <Lbl x={130} y={760} w={900} size={56} color={C.green} start={L(scene, 1, 0.8)}>3 ways for the 3s</Lbl>
    </>
  );
};

// ============================================================ sol1-answer
const R2: [number, number, number][] = [[0, 0, 6], [0, 1, 5], [0, 2, 4], [0, 3, 3], [1, 1, 4], [1, 2, 3], [2, 2, 2]];
const R3: [number, number, number][] = [[0, 0, 3], [0, 1, 2], [1, 1, 1]];
const GX = (c: number) => 420 + c * 400;
const GY = (r: number) => 200 + r * 80;
const cell = (r: number, c: number) => {
  const t = [0, 0, 0];
  const a = R2[r];
  const b = R3[c];
  for (let k = 0; k < 3; k++) t[k] = 2 ** a[k] * 3 ** b[k];
  return t.join(', ');
};
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const l2 = L(scene, 2, 0);
  const out = L(scene, 1, 0.86);
  const mk = L(scene, 2, 0.92);
  const ov = win(f, L(scene, 1, 0.12), out);
  const boxTok = [[[2, 1]], [[2, 2], [3, 1]], [[2, 3], [3, 2]]] as [number, number][][];
  const nums = ['2', '12', '72'];
  return (
    <>
      <Lbl x={30} y={135} w={380} size={36} color={C.muted} start={2}>2s ↓ · 3s →</Lbl>
      {R3.map((r, c) => <Lbl key={c} x={GX(c) + 200} y={128} w={400} align="center" size={46} color={CT[3]} start={L(scene, 0, 0.5) + c * 10}>{r.join(', ')}</Lbl>)}
      {R2.map((r, i) => <Lbl key={i} x={400} y={GY(i) + 14} w={380} align="right" size={46} color={CT[2]} start={L(scene, 0, 0.15) + i * 8}>{r.join(', ')}</Lbl>)}
      {range(7).map((r) => range(3).map((c) => {
        const o = ease(f, L(scene, 0, 0.55), 12);
        const hi = ease(f, L(scene, 1, 0.02), 10);
        const lit = r === 5 || c === 1 ? hi : 0;
        const fillT = r === 5 && c === 1 ? out : L(scene, 2, 0.05) + (r * 3 + c) * 4;
        const fo = ease(f, fillT, 8);
        return (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: GX(c) + 4, top: GY(r) + 4, width: 392, height: 72, boxSizing: 'border-box', borderRadius: 14, border: `3px solid ${C.line}`, background: lit > 0 ? `rgba(245,165,36,${0.18 * lit})` : '#fff', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.ink }}>
            <span style={{ opacity: fo }}>{cell(r, c)}</span>
          </div>
        );
      }))}
      <div style={{ position: 'absolute', left: 0, top: 100, width: 1700, height: 700, background: 'rgba(246,247,251,0.95)', opacity: ov }} />
      {CX.map((cx, i) => <BoxFig key={i} cx={cx} top={300} letter={LET[i]} color={COL[i]} start={L(scene, 1, 0.14)} end={out} num={nums[i]} />)}
      {boxTok.flatMap((g, i) => lay(CX[i], 300, g, 56, 4).map((p, k) => <Tok key={`${i}-${k}`} x={p.x} y={p.y} n={p.n} start={L(scene, 1, 0.24 + i * 0.12) + k * 3} end={out} />))}
      <Choices5 x={420} y={780} size={40} w={1300} gap={16} show={() => L(scene, 2, 0)} light={() => NEVER} markB={mk} />
      <TexAt x={1650} y={190} w={250} align="left" size={72} start={L(scene, 2, 0.1)} tex={'7 \\times 3'} />
      <TexAt x={1650} y={290} w={250} align="left" size={72} start={L(scene, 2, 0.55)} tex={'= 21'} />
      <Answer x={1760} y={580} value="B" start={mk} chime={CHIME} />
    </>
  );
};
void [Brace, Card, Chip, Tex];
