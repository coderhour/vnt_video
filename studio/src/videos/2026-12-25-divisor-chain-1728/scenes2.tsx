import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arr, BoxFig, Brace, CA, CB, CC, CHIME, CT, Chain, Choices5, Chip, Lbl, Mk, NCard, NEVER, PList, QCard, TICK, TexAt, Tok, lay, win, type PRow } from './parts';

const L = at;
const COL = [CA, CB, CC];
const LET = ['a', 'b', 'c'];

// ============================================================ sol2-build
export const Sol2Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = L(scene, 4, 0);
  const out = l4 - 6;
  const cxs = [300, 760, 1220];
  const ph = f >= L(scene, 2, 0.8) ? 3 : f >= L(scene, 2, 0.65) ? 2 : f >= L(scene, 2, 0.5) ? 1 : 0;
  const h = (k: number, t: string) => `\\textcolor{${ph === k ? '#f59f0a' : '#333333'}}{${t}}`;
  const row = `${h(1, 'a')} \\times (${h(1, 'a')} \\cdot ${h(2, 'm')}) \\times (${h(1, 'a')} \\cdot ${h(2, 'm')} \\cdot ${h(3, 'n')})`;
  const p2 = (i: number) => 762 + i * 68;
  const p3 = (i: number) => 864 + i * 68;
  const box = (x: number, y: number, w: number, t: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 76, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${C.amber}`, opacity: ease(f, t, 10) }} />
  );
  return (
    <>
      {cxs.map((cx, i) => <NCard key={i} cx={cx} y={190} w={130} h={100} text={LET[i]} color={COL[i]} start={2 + i * 4} end={out} size={60} />)}
      <Arr x1={cxs[0] + 77} x2={cxs[1] - 77} y={240} start={L(scene, 0, 0.4)} end={out} />
      <Arr x1={cxs[1] + 77} x2={cxs[2] - 77} y={240} start={L(scene, 0, 0.55)} end={out} />
      <Lbl x={(cxs[0] + cxs[1]) / 2} y={176} w={300} align="center" size={48} color={C.violet} start={L(scene, 1, 0.25)} end={out}>× m</Lbl>
      <Lbl x={(cxs[1] + cxs[2]) / 2} y={176} w={300} align="center" size={48} color={C.violet} start={L(scene, 1, 0.6)} end={out}>× n</Lbl>
      <TexAt x={120} y={340} w={900} align="left" size={64} start={L(scene, 1, 0.3)} end={out} tex={'b = a \\cdot m'} />
      <TexAt x={120} y={430} w={1100} align="left" size={64} start={L(scene, 1, 0.7)} end={out} tex={'c = b \\cdot n = a \\cdot m \\cdot n'} />
      <TexAt x={120} y={540} w={1400} align="left" size={64} start={L(scene, 2, 0.4)} end={out} tex={row} />
      <TexAt x={120} y={640} w={1000} align="left" size={64} start={L(scene, 2, 0.75)} end={out} tex={'a^3 \\cdot m^2 \\cdot n = 1728'} />
      <Chip x={1450} y={330} color={CA} size={44} start={L(scene, 3, 0.15)} end={out}>pick a</Chip>
      <Chip x={1450} y={420} color={C.violet} size={44} start={L(scene, 3, 0.35)} end={out}>pick m</Chip>
      <Chip x={1450} y={510} color={C.green} size={44} solid start={L(scene, 3, 0.55)} end={out}>n is forced</Chip>
      <TexAt x={120} y={745} w={1300} align="left" size={60} start={L(scene, 3, 0.6)} end={out} tex={'n = 1728 \\div (a^3 \\cdot m^2)'} />
      {range(6).map((i) => <Tok key={`t${i}`} x={p2(i)} y={300} n={2} start={l4 + 4 + i * 3} />)}
      {range(3).map((i) => <Tok key={`u${i}`} x={p3(i)} y={380} n={3} start={l4 + 22 + i * 3} />)}
      {box(p2(0) - 10, 290, 212, L(scene, 4, 0.4))}
      {box(p2(3) - 10, 290, 212, L(scene, 4, 0.5))}
      {box(p3(0) - 10, 370, 212, L(scene, 4, 0.75))}
      <Lbl x={460} y={480} w={1000} align="center" size={44} color={C.amber} start={L(scene, 4, 0.82)}>each group of three puts one 2 (or one 3) into <Tex tex="a" size={44} /></Lbl>
      <TexAt x={200} y={590} w={1500} align="left" size={56} start={L(scene, 5, 0.1)} tex={'\\text{2s: 0, 1 or 2 groups} \\to 1,\\ 2,\\ 4'} />
      <TexAt x={200} y={670} w={1500} align="left" size={56} start={L(scene, 5, 0.35)} tex={'\\text{3s: 0 or 1 group} \\to \\times 1 \\text{ or } \\times 3'} />
      <TexAt x={200} y={755} w={1500} align="left" size={64} color={C.green} start={L(scene, 5, 0.7)} tex={'a = 1, 2, 3, 4, 6, 12'} />
    </>
  );
};

// ============================================================ sol2-count
const AS = [1, 2, 3, 4, 6, 12];
const LEFT = ['1728 = 2^6 \\cdot 3^3', '216 = 2^3 \\cdot 3^3', '64 = 2^6', '27 = 3^3', '8 = 2^3', '1'];
const MS = ['1, 2, 3, 4, 6, 8, 12, 24', '1, 2, 3, 6', '1, 2, 4, 8', '1, 3', '1, 2', '1'];
const HM = [8, 4, 4, 2, 2, 1];
const RY = (i: number) => 190 + i * 92;
export const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const l6 = L(scene, 6, 0);
  const l7 = L(scene, 7, 0);
  // [left, m, count] start frames per row
  const T: [number, number, number][] = [
    [4, L(scene, 1, 0.8), L(scene, 1, 0.93)],
    [L(scene, 2, 0.1), L(scene, 2, 0.55), L(scene, 2, 0.8)],
    [L(scene, 3, 0.1), L(scene, 3, 0.55), L(scene, 3, 0.8)],
    [L(scene, 4, 0.12), L(scene, 4, 0.35), L(scene, 4, 0.82)],
    [L(scene, 4, 0.45), L(scene, 4, 0.62), L(scene, 4, 0.85)],
    [L(scene, 5, 0.2), L(scene, 5, 0.5), L(scene, 5, 0.75)],
  ];
  const tab = (1 - ease(f, l6, 12)) * (1 - ease(f, l7, 10));
  const pileX = 960;
  const pOut = l2 - 6;
  const p2 = (i: number) => pileX - 198 + i * 68;
  const p3 = (i: number) => pileX - 96 + i * 68;
  const pair = (x: number, y: number, t: number) => (
    <div style={{ position: 'absolute', left: x - 8, top: y - 8, width: 2 * 68 - 12 + 16, height: 72, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${C.amber}`, opacity: ease(f, t, 10) * (1 - ease(f, pOut, 6)) }} />
  );
  return (
    <>
      <div style={{ opacity: tab }}>
        {[['a', 140, 120], ['1728 ÷ a³', 500, 640], ['m', 1250, 700], ['how many', 1730, 220]].map(([t, cx, w]) => (
          <Lbl key={t as string} x={cx as number} y={118} w={w as number} align="center" size={40} color={C.violet} start={2}>{t as string}</Lbl>
        ))}
        {AS.map((a, i) => (
          <div key={a}>
            <Lbl x={140} y={RY(i) + 10} w={120} align="center" size={60} color={CA} start={2 + i * 3}>{a}</Lbl>
            <Lbl x={370} y={RY(i) + 18} w={130} align="right" size={36} color={C.muted} start={T[i][0]}>{`÷ ${a ** 3}`}</Lbl>
            <TexAt x={390} y={RY(i) + 10} w={480} align="left" size={50} start={T[i][0] + 6} tex={LEFT[i]} />
            <TexAt x={900} y={RY(i) + 12} w={700} align="left" size={52} start={T[i][1]} tex={MS[i]} />
            <Lbl x={1730} y={RY(i) + 8} w={200} align="center" size={60} color={C.green} weight={900} start={T[i][2]}>{HM[i]}</Lbl>
          </div>
        ))}
      </div>
      {/* row 1: the pile with pairs */}
      {range(6).map((i) => <Tok key={`t${i}`} x={p2(i)} y={420} n={2} start={L(scene, 0, 0.1) + i * 3} end={pOut} />)}
      {range(3).map((i) => <Tok key={`u${i}`} x={p3(i)} y={500} n={3} start={L(scene, 0, 0.1) + 20 + i * 3} end={pOut} />)}
      {pair(p2(0), 420, L(scene, 0, 0.45))}
      {pair(p2(2), 420, L(scene, 0, 0.55))}
      {pair(p2(4), 420, L(scene, 0, 0.65))}
      {pair(p3(0), 500, L(scene, 0, 0.8))}
      <Lbl x={960} y={600} w={1120} align="center" size={48} color={CT[2]} start={L(scene, 1, 0.3)} end={pOut}>pairs of 2s: 0, 1, 2, 3 → 4 ways</Lbl>
      <Lbl x={960} y={665} w={1120} align="center" size={48} color={CT[3]} start={L(scene, 1, 0.5)} end={pOut}>pairs of 3s: 0, 1 → 2 ways</Lbl>
      <TexAt x={960} y={720} w={800} size={56} start={L(scene, 1, 0.68)} end={pOut} tex={'4 \\times 2 = 8'} />
      {/* total */}
      <div style={{ opacity: ease(f, l6 + 20, 10) * (1 - ease(f, l7, 10)) }}>
        <TexAt x={960} y={150} w={1500} size={84} start={l6 + 20} tex={'8 + 4 + 4 + 2 + 2 + 1 = 21'} />
        <Choices5 x={210} y={330} size={64} w={1500} show={() => 0} light={() => NEVER} markB={L(scene, 6, 0.9)} />
      </div>
      <div style={{ opacity: 1 - ease(f, l7, 10) }}>
        <Answer x={960} y={650} value="B" start={L(scene, 6, 0.9)} chime={CHIME} />
      </div>
      <Lbl x={960} y={430} w={1600} align="center" size={64} color={C.violet} start={L(scene, 7, 0.1)}>few cubes fit → build up from a</Lbl>
    </>
  );
};

// ============================================================ traps
const T2: [string, number][] = [['0, 0, 6', 3], ['0, 1, 5', 6], ['0, 2, 4', 6], ['0, 3, 3', 3], ['1, 1, 4', 3], ['1, 2, 3', 6], ['2, 2, 2', 1]];
const T3: [string, number][] = [['0, 0, 3', 3], ['0, 1, 2', 6], ['1, 1, 1', 1]];
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const l3 = L(scene, 3, 0);
  const l4 = L(scene, 4, 0);
  const l5 = L(scene, 5, 0);
  const o1 = l2 - 6;
  const o2 = l3 - 6;
  const o3 = l4 - 6;
  const o4 = l5 - 6;
  const list = (rows: [string, number][], x: number, t0: number, step: number, col: string) =>
    rows.map(([s, k], i) => (
      <div key={i}>
        <Lbl x={x} y={310 + i * 52} w={280} size={44} color={col} start={t0 + i * step} end={o1}>{s}</Lbl>
        <Lbl x={x + 270} y={310 + i * 52} w={120} size={44} color={C.amber} start={t0 + i * step + 6} end={o1}>{`→ ${k}`}</Lbl>
      </div>
    ));
  const sh = [['0, 0, 6', 0.08], ['0, 6, 0', 0.17], ['6, 0, 0', 0.26]] as const;
  return (
    <>
      <Choices5 x={420} y={110} size={52} w={1500} show={() => 0} light={(i) => [L(scene, 5, 0.05), NEVER, L(scene, 4, 0.05), L(scene, 3, 0.05), L(scene, 0, 0.05)][i]} markB={0} />
      {/* E */}
      <div style={{ position: 'absolute', left: 740, top: 400, opacity: win(f, L(scene, 0, 0.35), L(scene, 1, 0) - 6) }}>
        <div style={{ position: 'relative', fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
          <Tex tex={'\\text{a divides b, b divides c}'} size={64} />
          <div style={{ position: 'absolute', left: -20, right: -20, top: '50%', height: 8, borderRadius: 4, background: C.red, transform: `scaleX(${ease(f, L(scene, 0, 0.6), 14)})`, transformOrigin: 'left' }} />
        </div>
      </div>
      <Lbl x={960} y={520} w={900} align="center" size={48} color={C.red} start={L(scene, 0, 0.7)} end={L(scene, 1, 0) - 6}>rule ignored</Lbl>
      {/* L1 lists */}
      <Lbl x={110} y={236} w={500} size={40} color={CT[2]} start={L(scene, 1, 0.1)} end={o1}>the 2s: orders per row</Lbl>
      {list(T2, 110, L(scene, 1, 0.12), 12, C.ink)}
      <Lbl x={110} y={690} w={500} size={56} color={C.ink} start={L(scene, 1, 0.55)} end={o1}>28</Lbl>
      <Lbl x={640} y={236} w={500} size={40} color={CT[3]} start={L(scene, 1, 0.6)} end={o1}>the 3s</Lbl>
      {list(T3, 640, L(scene, 1, 0.64), 12, C.ink)}
      <Lbl x={640} y={500} w={500} size={56} color={C.ink} start={L(scene, 1, 0.88)} end={o1}>10</Lbl>
      <Lbl x={1180} y={236} w={700} size={40} color={C.violet} start={L(scene, 1, 0.05)} end={o1}>one row, shuffled</Lbl>
      {sh.map(([s, t], i) => <Lbl key={s} x={1180} y={310 + i * 52} w={400} size={44} color={C.violet} start={L(scene, 1, t)} end={o1}>{s}</Lbl>)}
      {/* L2 */}
      <TexAt x={960} y={290} w={1400} size={100} start={l2 + 6} end={o2} tex={'28 \\times 10 = 280'} />
      <Chain y={460} vals={['8', '12', '18']} bad start={L(scene, 2, 0.5)} end={o2} x0={500} />
      <TexAt x={960} y={620} w={900} size={56} color={C.red} start={L(scene, 2, 0.8)} end={o2} tex={'\\text{8 does not divide 12}'} />
      {/* L3 D */}
      <TexAt x={960} y={330} w={1400} size={110} start={l3 + 6} end={o3} tex={'\\textcolor{#ef4343}{28} \\times \\textcolor{#21c45d}{3} = 84'} />
      <Chip x={330} y={520} color={C.red} size={44} start={L(scene, 3, 0.55)} end={o3}>2s: any order</Chip>
      <Chip x={900} y={520} color={C.green} size={44} start={L(scene, 3, 0.7)} end={o3}>3s: never go down</Chip>
      {/* L4 C */}
      <TexAt x={600} y={310} w={500} align="left" size={110} start={l4 + 6} end={o4} tex={'28 \\times'} />
      <div style={{ position: 'absolute', left: 900, top: 320, width: 150, height: 120, boxSizing: 'border-box', borderRadius: 20, border: `6px dashed ${C.muted}`, opacity: win(f, l4 + 14, o4) }} />
      <Lbl x={840} y={500} w={1000} align="center" size={48} color={C.red} start={L(scene, 4, 0.55)} end={o4}>the 3s were forgotten</Lbl>
      {/* L5 A */}
      <TexAt x={560} y={330} w={800} size={110} color={C.red} start={l5 + 6} tex={'7 + 3 = 10'} />
      <TexAt x={1380} y={330} w={500} size={110} color={C.green} start={L(scene, 5, 0.55)} tex={'7 \\times 3'} />
      <Lbl x={560} y={500} w={400} align="center" size={48} color={C.red} start={L(scene, 5, 0.4)}>added</Lbl>
      <Lbl x={1380} y={500} w={400} align="center" size={48} color={C.green} start={L(scene, 5, 0.65)}>multiplied</Lbl>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <QCard x={110} y={200} w={1700} total="2000" t={[L(scene, 1, 0.1), NEVER, NEVER, L(scene, 0, 0.45), L(scene, 0, 0.7), L(scene, 0, 0.88)]} />
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={200} w={1200} size={44} total="2000" t={[0, NEVER, NEVER, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={420} tick={TICK} />
  </>
);

// ============================================================ variant-solve
export const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const gather = L(scene, 0, 0.62);
  const g = ease(f, gather, 26);
  const open = L(scene, 0, 0.3);
  const out = l1 - 6;
  const cardCx = [700, 1050, 1400];
  const p2 = (i: number) => ({ x: 830 + i * 68, y: 330 });
  const p5 = (i: number) => ({ x: 864 + i * 68, y: 410 });
  const mid = (a: number, b: number) => a + (b - a) * g;
  const toks: React.ReactNode[] = [];
  cardCx.forEach((cx, k) => {
    [2, 5].forEach((n, j) => {
      const to = n === 2 ? p2(k) : p5(k);
      toks.push(<Tok key={`${k}${j}`} x={mid(cx - 62 + j * 68, to.x)} y={mid(350, to.y)} n={n} start={open + j * 4} end={out} />);
    });
  });
  const lone = p2(3);
  const rows2: PRow[] = [
    { v: [0, 0, 4], t: L(scene, 1, 0.35) },
    { v: [0, 1, 3], t: L(scene, 1, 0.55) },
    { v: [0, 2, 2], t: L(scene, 1, 0.78) },
    { v: [1, 1, 2], t: L(scene, 2, 0.3) },
  ];
  const rows5: PRow[] = [
    { v: [0, 0, 3], t: L(scene, 3, 0.2) },
    { v: [0, 1, 2], t: L(scene, 3, 0.4) },
    { v: [1, 1, 1], t: L(scene, 3, 0.6) },
  ];
  const mk = L(scene, 4, 0.9);
  return (
    <>
      <TexAt x={960} y={90} w={1500} size={76} start={L(scene, 0, 0.08)} end={L(scene, 0, 0.8)} tex={'2000 = 2 \\times 10 \\times 10 \\times 10'} />
      <TexAt x={960} y={90} w={1500} size={76} start={L(scene, 0, 0.82)} tex={'2000 = 2^4 \\cdot 5^3'} />
      {cardCx.map((cx, k) => (
        <div key={k} style={{ position: 'absolute', left: cx - 120, top: 250, width: 240, height: 170, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${C.line}`, background: '#fff', opacity: win(f, open - 6, gather + 4) * (1 - g), textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink, paddingTop: 6 }}>10</div>
      ))}
      <Tok x={mid(330, lone.x)} y={mid(350, lone.y)} n={2} start={L(scene, 0, 0.12)} end={out} />
      {toks}
      <PList x0={260} pitch={140} y0={330} rows={rows2} start={L(scene, 1, 0.2)} title="how many 2s" color={CT[2]} />
      <PList x0={1100} pitch={140} y0={330} rows={rows5} start={L(scene, 3, 0.1)} title="how many 5s" color={CT[5]} />
      <Brace x={620} y1={330} y2={330 + 4 * 72 - 10} start={L(scene, 2, 0.7)} label="3 + 1 = 4 ways" size={38} />
      <Brace x={1460} y1={330} y2={330 + 3 * 72 - 10} start={L(scene, 3, 0.8)} label="3 ways" size={38} />
      <TexAt x={720} y={720} w={260} align="left" size={88} start={L(scene, 4, 0.05)} tex={'4 \\times 3'} />
      <TexAt x={990} y={720} w={500} size={88} align="left" start={L(scene, 4, 0.55)} tex={'= 12'} />
      <Answer x={1730} y={620} value="12" start={mk} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const cx = [440, 960, 1480];
  return (
    <>
      {cx.map((c, i) => <BoxFig key={i} cx={c} top={300} letter={LET[i]} color={COL[i]} start={4} />)}
      {cx.flatMap((c, i) => lay(c, 300, [[2, i + 1]], 56, 4).map((p, k) => <Tok key={`${i}-${k}`} x={p.x} y={p.y} n={2} start={L(scene, 0, 0.35) + i * 14 + k * 4} />))}
      <Arr x1={cx[0] + 160} x2={cx[1] - 160} y={430} start={L(scene, 0, 0.6)} color={C.green} />
      <Arr x1={cx[1] + 160} x2={cx[2] - 160} y={430} start={L(scene, 0, 0.7)} color={C.green} />
      <Lbl x={960} y={620} w={1600} align="center" size={64} color={C.green} start={L(scene, 0, 0.75)}>the count never goes down</Lbl>
      <TexAt x={960} y={720} w={1700} size={64} start={L(scene, 1, 0.1)} tex={'\\text{ways for the 2s} \\times \\text{ways for the 3s}'} />
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
void [Chain, Chip, Mk, CB, CC];
