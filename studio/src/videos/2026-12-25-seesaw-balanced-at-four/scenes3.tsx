import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { Tex } from '../../lib/Tex';
import { ease, range } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Check } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, Lbl, Mk, QCard, Svg, TICK, TexAt, win } from './base';
import { AMB, Arc, GRN, PUR, Seesaw, StepsNote, mkCfg, type TileSpec } from './seesaw';
import { MatchSeesaw, Table, Chip56, type Row } from './table';
import { times } from './scenes2';

const L = at;
const BIG = mkCfg(false);

// ============================================================ sol2 board
const COLX = [170, 330, 520, 760, 1040, 1350, 1680];
const DATA: number[][][] = [
  [[4]],
  [[1, 7], [2, 6], [3, 5]],
  [[1, 2, 9], [1, 3, 8], [1, 4, 7], [1, 5, 6], [2, 3, 7], [2, 4, 6], [3, 4, 5]],
  [[1, 2, 3, 10], [1, 2, 4, 9], [1, 2, 5, 8], [1, 2, 6, 7], [1, 3, 4, 8], [1, 3, 5, 7], [1, 4, 5, 6], [2, 3, 4, 7], [2, 3, 5, 6]],
  [[1, 2, 3, 4, 10], [1, 2, 3, 5, 9], [1, 2, 3, 6, 8], [1, 2, 4, 5, 8], [1, 2, 4, 6, 7], [1, 3, 4, 5, 7], [2, 3, 4, 5, 6]],
  [[1, 2, 3, 4, 5, 9], [1, 2, 3, 4, 6, 8], [1, 2, 3, 5, 6, 7]],
  [[1, 2, 3, 4, 5, 6, 7]],
];
const FIRST = ['#7b61ff', '#f5a524', '#0cc281'];
/** shown[c] = frame each row of column c appears (array), or -1 = already there. colored = colour rows by first number. */
const Board: React.FC<{ cols: number[]; rowAt: (c: number, r: number) => number; totals?: (c: number) => number; countAt: (c: number) => number; colored?: boolean; light?: Record<number, number>; under?: boolean; sums?: Record<number, string> }> = ({ cols, rowAt, totals, countAt, colored, light = {}, under, sums = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cols.map((c) => {
        const cx = COLX[c];
        const hl = light[c] !== undefined ? ease(f, light[c], 8) : 0;
        return (
          <div key={c}>
            <div style={{ position: 'absolute', left: cx - 30, top: 122, width: 60, height: 60, borderRadius: 30, background: C.violet, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c + 1}</div>
            {totals && ease(f, totals(c), 10) > 0 && (
              <div style={{ position: 'absolute', left: cx - 70, width: 140, top: 184, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.amber, opacity: ease(f, totals(c), 10), transform: `scale(${1 + 0.25 * hl})` }}>{4 * (c + 1)}</div>
            )}
            {DATA[c].map((row, r) => {
              const o = ease(f, rowAt(c, r), 8);
              if (o <= 0) return null;
              const col = colored ? FIRST[row[0] - 1] ?? C.ink : C.ink;
              return (
                <div key={r} style={{ position: 'absolute', left: cx - 160, width: 320, top: 272 + 56 * r - 28, height: 56, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: row.length >= 6 ? 12 : 20, fontSize: 48, fontWeight: 800, color: col, opacity: o, transform: `translateY(${(1 - o) * 10}px)`, whiteSpace: 'nowrap' }}>
                  {row.map((n, k) => <span key={k} style={{ borderBottom: under && k < 3 && c === 5 ? `6px solid ${C.blue}` : undefined }}>{n}</span>)}
                </div>
              );
            })}
            {sums[c] && <div style={{ position: 'absolute', left: cx - 130, width: 260, top: 700 + 0, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, countAt(c) - 10, 8) }} />}
            <div style={{ position: 'absolute', left: cx - 130, width: 260, top: 760, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.green, opacity: ease(f, countAt(c), 10), transform: `scale(${0.8 + 0.2 * ease(f, countAt(c), 10)})`, whiteSpace: 'nowrap' }}>
              {sums[c] ? <span style={{ color: C.muted, fontSize: 44, fontWeight: 800 }}>{sums[c]} = </span> : null}{DATA[c].length}
            </div>
          </div>
        );
      })}
    </>
  );
};
const SubLabel: React.FC = () => <Lbl x={900} y={52} w={700} size={34} color={C.muted} start={0}>size = how many numbers</Lbl>;
const NO = -100;

export const Sol2Small: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  return (
    <>
      <SubLabel />
      <Board cols={[0, 1, 2, 3, 4, 5, 6]} rowAt={(c, r) => (c === 0 ? L(scene, 2, 0.15) : c === 1 ? L(scene, 2, 0.5 + 0.1 * r) : 1e9)}
        totals={(c) => l1 + 6 + c * 6} countAt={(c) => (c === 0 ? L(scene, 2, 0.3) : c === 1 ? L(scene, 2, 0.85) : 1e9)}
        light={{ 1: L(scene, 1, 0.3), 2: L(scene, 1, 0.5) }} />
      <Lbl x={1100} y={330} w={760} size={44} color={C.muted} start={l1 + 20}>total = 4 × size</Lbl>
      <Lbl x={10} y={192} w={110} size={36} color={C.muted} start={l1 + 6}>total</Lbl>
    </>
  );
};

export const Sol2Middle: SceneComponent = ({ scene }) => {
  const rowAt = (c: number, r: number) => {
    if (c <= 1) return NO;
    const line = c - 2, n = DATA[c].length;
    return L(scene, line, 0.1 + (0.7 * r) / n);
  };
  const cnt = (c: number) => (c <= 1 ? NO : L(scene, c - 2, 0.85));
  return (
    <>
      <SubLabel />
      <Board cols={[0, 1, 2, 3, 4]} rowAt={rowAt} totals={() => NO} countAt={cnt} colored
        sums={{ 2: '4+2+1', 3: '7+2', 4: '6+1' }} />
    </>
  );
};

export const Sol2Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const rowAt = (c: number, r: number) => (c <= 4 ? NO : c === 5 ? L(scene, 0, 0.15 + 0.2 * r) : L(scene, 1, 0.1));
  const cnt = (c: number) => (c <= 4 ? NO : c === 5 ? L(scene, 0, 0.8) : L(scene, 1, 0.85));
  const lit = (c: number) => win(f, L(scene, 3, 0.05 + 0.1 * c), L(scene, 3, 0.15 + 0.1 * c));
  return (
    <>
      <SubLabel />
      <Board cols={[0, 1, 2, 3, 4, 5, 6]} rowAt={rowAt} totals={() => NO} countAt={cnt} colored under />
      {range(7).map((c) => (
        <div key={c} style={{ position: 'absolute', left: COLX[c] - 120, top: 745, width: 240, height: 100, borderRadius: 24, border: `5px solid ${C.green}`, opacity: lit(c) * 0.9 }} />
      ))}
      <TexAt x={1620} y={430} w={560} size={48} start={L(scene, 1, 0.4)} end={l2} tex={'1+2+\\cdots+7=28'} />
      <Card x={1240} y={430} w={620} start={l2 + 4} end={l3} border={C.red} size={44}>
        <div style={{ color: C.violet }}>size 8</div>
        <div style={{ opacity: ease(f, l2 + 8, 10) }}><Tex tex={'1+2+\\cdots+8=36'} size={48} /></div>
        <div style={{ opacity: ease(f, L(scene, 2, 0.45), 10) }}><Tex tex={'36\\div 8=4.5'} size={48} /></div>
        <div style={{ color: C.red, fontSize: 38, whiteSpace: 'nowrap', opacity: ease(f, L(scene, 2, 0.7), 10) }}>✗ more numbers: even higher</div>
      </Card>
      {range(6).map((i) => <div key={i} style={{ position: 'absolute', left: (COLX[i] + COLX[i + 1]) / 2 - 20, top: 758, width: 40, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted, opacity: ease(f, L(scene, 3, 0.1 + 0.1 * i), 8) }}>+</div>)}
      <TexAt x={1722} y={752} w={170} size={64} color={C.green} start={L(scene, 3, 0.85)} end={l4} tex={'=31'} align="left" />
      <Sequence from={L(scene, 3, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.25} /></Sequence>
      <Card x={1240} y={470} w={620} start={l4 + 6} border={GRN} size={44}>Seesaw: 8 rows</Card>
      <Card x={1240} y={590} w={620} start={L(scene, 4, 0.55)} border={PUR} size={44}>By size: a check</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [0, 1, 2, 3].map((i) => L(scene, i, 0)), e = [1, 2, 3, 4].map((i) => (i < 4 ? L(scene, i, 0) : scene.frames));
  const card = (i: number, letter: string, val: string, children: React.ReactNode) => {
    const o = win(f, s[i] + 2, e[i] - 2);
    if (o <= 0) return null;
    return (
      <div style={{ position: 'absolute', left: 380, top: 130, width: 1160, height: 640, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.red}`, borderRadius: 36, boxShadow: '0 8px 30px rgba(239,67,67,0.15)', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, padding: '24px 48px' }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.red }}>Choice {letter}: {val}</div>
        {children}
      </div>
    );
  };
  const tile = (n: number, x: number, y: number, dash?: boolean, red?: boolean) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 96, borderRadius: 16, boxSizing: 'border-box', background: dash ? '#fff' : GRN, border: dash ? `6px dashed ${C.red}` : undefined, color: dash ? C.red : '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}{red ? '' : ''}</div>
  );
  return (
    <>
      {card(0, 'A', '15', (
        <>
          <TexAt x={100} y={150} w={900} size={80} start={s[0] + 14} tex={'16-\\underbrace{1}_{\\text{empty group}}=15'} align="left" />
          <div style={{ position: 'relative' }}>{tile(4, 60, 290, true)}<div style={{ position: 'absolute', left: 190, top: 310, fontSize: 48, fontWeight: 800, color: C.red }}>4 never used</div></div>
        </>
      ))}
      {card(1, 'B', '16', (
        <>
          <TexAt x={60} y={150} w={1000} size={56} start={s[1] + 14} tex={'1+1+1+2+2+2+3+4=16'} align="left" />
          <div style={{ position: 'relative' }}>{tile(4, 60, 290, true)}<div style={{ position: 'absolute', left: 190, top: 300, fontSize: 48, fontWeight: 800, color: C.red }}>the 4 is still waiting: stopped here</div></div>
        </>
      ))}
      {card(2, 'C', '30', (
        <>
          <TexAt x={100} y={150} w={900} size={80} start={s[2] + 14} tex={'15\\times 2=30'} align="left" />
          <div style={{ position: 'relative' }}>{tile(4, 60, 290, true)}<div style={{ position: 'absolute', left: 190, top: 305, fontSize: 52, fontWeight: 900, color: C.red, opacity: ease(f, L(scene, 2, 0.6), 10) }}>missed! the lone 4 is a group too</div></div>
        </>
      ))}
      {card(3, 'E', '32', (
        <>
          <TexAt x={100} y={150} w={900} size={80} start={s[3] + 14} tex={'16\\times 2=32'} align="left" />
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 60, top: 290, width: 220, height: 100, border: `6px dashed ${C.red}`, borderRadius: 30, boxSizing: 'border-box' }} />
            <div style={{ position: 'absolute', left: 310, top: 305, fontSize: 48, fontWeight: 800, color: C.red }}>✗ 0 numbers, no average</div>
          </div>
        </>
      ))}
    </>
  );
};

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <QCard x={260} y={200} w={1400} avg={10} marks={{ num: L(scene, 0, 0.8), avg: L(scene, 0, 0.7), how: L(scene, 1, 0.1) }} />
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={190} w={1100} size={50} avg={10} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const V10 = mkCfg(true, 10);
export const VROWS: Row[] = [
  { low: [], steps: 0, high: [], ways: 1, line: 1, t: 0.08 },
  { low: [11], steps: 1, high: [[9]], ways: 1, line: 1, t: 0.38 },
  { low: [12], steps: 2, high: [[8]], ways: 1, line: 1, t: 0.68 },
  { low: [11, 12], steps: 3, high: [[7], [8, 9]], ways: 2, line: 2, t: 0.05 },
];
const GROUPS = [[10], [9, 11], [9, 10, 11], [8, 12], [8, 10, 12], [7, 11, 12], [7, 10, 11, 12], [8, 9, 11, 12], [8, 9, 10, 11, 12]];
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { start, end } = times(scene, VROWS);
  end[VROWS.length - 1] = L(scene, 3, 0);
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const hold = L(scene, 4, 1);
  const tabO = 1 - ease(f, hold, 8);
  const tiles: TileSpec[] = [];
  const lit = L(scene, 0, 0.5);
  tiles.push({ n: 11, at: lit, mode: 'light', end: start[0] }, { n: 12, at: lit + 20, mode: 'light', end: start[0] });
  const ten = L(scene, 3, 0.45);
  return (
    <>
      <Svg>
        <MatchSeesaw cfg={V10} rows={VROWS} start={start} end={end} extra={tiles} />
        <Arc cfg={V10} n={11} label="1" start={lit + 6} end={start[0]} color={AMB} />
        <Arc cfg={V10} n={12} label="2" start={lit + 26} end={start[0]} color={AMB} hump={44} />
        <g opacity={ease(f, ten, 12)}>
          <rect x={V10.fx - 30} y={V10.by - 4 - 60 - 40 * (1 - ease(f, ten, 14))} width={60} height={60} rx={10} fill={GRN} />
          <text x={V10.fx} y={V10.by - 4 - 30 + 12 - 40 * (1 - ease(f, ten, 14))} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff">10</text>
        </g>
      </Svg>
      <StepsNote start={lit + 6} end={start[0]} from={10} y={700} />
      <Table cfg={V10} heads={['above', 'steps', 'below', 'ways']} rows={VROWS} start={start} end={end} o={tabO} waysO={tabO} />
      <TexAt x={1400} y={520} w={900} size={72} start={l3 + 8} end={l4} tex={'1+1+1+2=5'} />
      <TexAt x={1400} y={620} w={900} size={72} start={L(scene, 3, 0.65)} end={l4} tex={'5\\times 2=10'} />
      <TexAt x={1100} y={560} w={900} size={80} start={l4 + 6} end={hold} tex={'10-1='} align="left" />
      <TexAt x={1100} y={560} w={900} size={80} start={hold} tex={'10-1=9'} align="left" />
      <Answer x={480} y={720} value="9" start={hold} chime={CHIME} />
      {GROUPS.map((g, i) => {
        const o = ease(f, hold + 2 + i * 2, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: 930 + (i % 3) * 320, top: 200 + Math.floor(i / 3) * 90, opacity: o, display: 'flex', gap: 4 }}>
            {g.map((n, k) => <div key={k} style={{ position: 'relative', width: 56, height: 56 }}><Chip56 cfg={V10} n={n} x={0} y={28} /></div>)}
          </div>
        );
      })}
      <Lbl x={930} y={110} w={900} size={44} color={C.muted} start={hold}>all nine groups</Lbl>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tiles: TileSpec[] = [{ n: 1, at: 4 }, { n: 2, at: 14 }, { n: 9, at: 24 }];
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  return (
    <>
      <Svg>
        <Seesaw cfg={BIG} tiles={tiles} glow={0} />
        <Arc cfg={BIG} n={1} label="3" start={30} end={l1} color={PUR} />
        <Arc cfg={BIG} n={2} label="2" start={36} end={l1} color={PUR} />
        <Arc cfg={BIG} n={9} label="5" start={42} end={l1} color={AMB} />
      </Svg>
      <StepsNote start={30} end={l1} />
      <Lbl x={660} y={715} w={700} align="center" size={44} color={GRN} start={L(scene, 0, 0.35)} end={l2}>the average you want</Lbl>
      <Chip x={500} y={110} color={C.ink} start={L(scene, 0, 0.55)} end={l1}>steps below = steps above</Chip>
      <Check x={560} y={130} start={l1 + 6}>short side first</Check>
      <Check x={560} y={220} start={L(scene, 1, 0.35)}>middle number: in or out</Check>
      <Check x={560} y={310} start={L(scene, 1, 0.7)}>empty group: out</Check>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      {void f}
    </>
  );
};
