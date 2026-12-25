import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Camper, CH5, ChCard, CircleMap, Icon, Mv, SheetCard, TXT } from './camp';
import { QBox } from './scenes1';
import { AMB, Badge, Box, Chime, Chip, endOf, INK, L, Lbl, Mk, NEVER, OK, RED, Row, Strike, SVG, T, TICK, VIO, win } from './parts';
import { Dash } from './camp';

/** Chip with an optional red strike line (struck = frame; w = approximate chip width). */
export const CS: React.FC<{ x: number; y: number; w: number; start: number; end?: number; struck: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, end, struck, size = 44, color = RED, children }) => (
  <>
    <Chip x={x} y={y} start={start} end={end} color={color} size={size}>{children}</Chip>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={win(useCurrentFrame(), start, end)}><Strike x={x + 8} y={y} w={w - 16} h={size + 22} start={struck} /></g>
    </svg>
  </>
);

// ============================================================ left panel (sol2): three rows of campers
const PX = (j: number) => 450 + j * 90;
const PY: Record<'A' | 'B' | 'S', number> = { A: 230, B: 340, S: 450 };
type R = 'A' | 'B' | 'S';
/** key list for one camper: [frame, row, slot] */
const kf = (rows: [number, R, number][]): [number, number, number][] => rows.map(([t, r, j]) => [t, PX(j), PY[r]]);
export const Panel: React.FC<{ campers: Record<number, [number, R, number][]>; from?: number; hint?: number; ring?: number[]; ringT?: number; ringEnd?: number; crossAB?: number; skipOk?: number; hintEnd?: number }> = ({ campers, from = 4, hint = NEVER, hintEnd, ring = [], ringT = NEVER, ringEnd = NEVER, crossAB = NEVER, skipOk = -99 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Icon k="A" x={85} y={PY.A - 20} s={0.5} /><text x={130} y={PY.A - 20} dominantBaseline="central" fontSize={38} fontWeight={800} fill={TXT.A}>archery</text>
      <Icon k="B" x={85} y={PY.B - 20} s={0.5} /><text x={130} y={PY.B - 20} dominantBaseline="central" fontSize={38} fontWeight={800} fill={TXT.B}>boating</text>
      <text x={60} y={PY.S - 14} dominantBaseline="central" fontSize={38} fontWeight={800} fill={INK}>skips the morning</text>
      <g opacity={win(f, skipOk)}>
        <Icon k="C" x={90} y={PY.S + 30} s={0.5} /><text x={130} y={PY.S + 30} dominantBaseline="central" fontSize={40} fontWeight={800} fill={TXT.C}>climbs</text>
        <Mk ok x={300} y={PY.S + 30} start={skipOk} size={14} />
      </g>
      <g opacity={win(f, hint, hintEnd)}>
        <text x={620} y={PY.A} dominantBaseline="central" fontSize={40} fontWeight={800} fill={TXT.C}>+ climbing?</text>
        <text x={620} y={PY.B} dominantBaseline="central" fontSize={40} fontWeight={800} fill={TXT.C}>+ climbing?</text>
      </g>
      {[1, 2, 3, 4, 5].map((n) => campers[n] && <Mv key={n} n={n} s={0.78} from={from + n * 2} keys={kf(campers[n])} ring={ring.includes(n) && f > ringT && f < ringEnd ? '#21c45d' : undefined} />)}
      {crossAB > 0 && <><Mk x={340} y={PY.A} start={crossAB} size={22} /><Mk x={340} y={PY.B} start={crossAB + 8} size={22} /></>}
    </>
  );
};

// table: columns skip | who skips | A or B | climb yes/no | total
const COLS = [['skip'], ['who', 'skips'], ['A or B'], ['climb', 'yes/no'], ['total']];
const FULL = [['0', '1', '30', '31', '930'], ['1', '5', '14', '16', '1120'], ['2', '10', '6', '8', '480'], ['3', '10', '2', '4', '80']];
const TX = (c: number) => 980 + c * 200;
const TY = (r: number) => 270 + r * 96;
export const Table: React.FC<{ show: (r: number, c: number) => number | undefined; hl?: number }> = ({ show, hl = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {COLS.map((h, c) => h.map((w, i) => <text key={c + w} x={TX(c)} y={h.length === 1 ? 160 : 145 + i * 36} textAnchor="middle" dominantBaseline="central" fontSize={34} fontWeight={800} fill={C.muted}>{w}</text>))}
      <line x1={880} x2={1880} y1={205} y2={205} stroke="#c9cedb" strokeWidth={4} />
      {FULL.map((row, r) => row.map((v, c) => {
        const t = show(r, c);
        const o = t === undefined ? 0 : ease(f, t, 8);
        return (
          <g key={r + '-' + c}>
            <rect x={TX(c) - 94} y={TY(r) - 42} width={188} height={84} rx={16} fill="#fff" stroke={c === 4 && o > 0 ? '#21c45d' : '#dfe3ee'} strokeWidth={c === 4 && o > 0 ? 8 : 4} opacity={t === undefined ? 0.7 : 1} />
            <text x={TX(c)} y={TY(r) + 3} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={c === 4 ? OK : INK} opacity={o}>{v}</text>
          </g>
        );
      }))}
    </>
  );
};
const DONE = -99;

// ============================================================ sol2-none
export const Sol2None: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const campers: Record<number, [number, R, number][]> = {
    1: [[0, 'A', 0]], 2: [[0, 'A', 1]], 3: [[0, 'B', 0]], 4: [[0, 'B', 1]],
    5: [[0, 'B', 2], [l(1, 0.35), 'S', 0], [l(2, 0.1), 'B', 2]],
  };
  const sh = (r: number, c: number) => (r === 0 ? [l(2, 0.15), l(2, 0.15), l(3, 0.85), l(4, 0.9), l(5, 0.4)][c] : undefined);
  const tog = ['✓', '–', '✓', '✓', '–'];
  const f = useCurrentFrame();
  const g = (a: number, b?: number) => win(f, a, b);
  return (
    <>
      <SVG>
        <Panel campers={campers} from={l(0, 0.2)} hint={l(1, 0.5)} hintEnd={l(2, 0.4)} skipOk={l(1, 0.5)} />
        <Table show={sh} hl={l(5, 0.5)} />
        {/* L3: all A / all B struck */}
        {/* L4: five mountain toggles */}
        {tog.map((t, i) => (
          <g key={i} opacity={g(l(4, 0.08 + i * 0.07), l(5, 0.1))}>
            <Icon k="C" x={120 + i * 130} y={600} s={0.7} />
            <text x={120 + i * 130} y={680} textAnchor="middle" fontSize={60} fontWeight={900} fill={t === '✓' ? OK : RED}>{t}</text>
          </g>
        ))}
      </SVG>
      <Row x={80} y={580} tex={T`2 \cdot 2 \cdot 2 \cdot 2 \cdot 2 = 32`} start={l(2, 0.3)} end={l(4, 0)} size={64} />
      <CS x={80} y={720} w={150} start={l(3, 0.15)} end={l(4, 0)} struck={l(3, 0.4)}>all A</CS>
      <CS x={250} y={720} w={150} start={l(3, 0.3)} end={l(4, 0)} struck={l(3, 0.5)}>all B</CS>
      <Row x={460} y={715} tex={T`32 - 2 = 30`} start={l(3, 0.55)} end={l(4, 0)} size={60} />
      <CS x={80} y={740} w={170} start={l(4, 0.55)} end={l(5, 0.1)} struck={l(4, 0.65)}>all no</CS>
      <Row x={330} y={735} tex={T`32 - 1 = 31`} start={l(4, 0.7)} end={l(5, 0.1)} size={60} />
      <Row x={120} y={650} tex={T`30 \cdot 31 = 930`} start={l(5, 0.1)} size={72} box={OK} />
    </>
  );
};

// ============================================================ sol2-one
const BASE: Record<number, [number, R, number][]> = { 1: [[0, 'A', 0]], 2: [[0, 'A', 1]], 3: [[0, 'B', 0]], 4: [[0, 'B', 1]] };
export const Sol2One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const campers = { ...BASE, 5: [[0, 'B', 2], [l(0, 0.12), 'S', 0]] as [number, R, number][] };
  const sh = (r: number, c: number) => {
    if (r === 0) return DONE;
    if (r !== 1) return undefined;
    return [l(0, 0.5), l(0, 0.85), l(1, 0.85), l(2, 0.85), l(3, 0.5)][c];
  };
  const cyc = Math.min(5, 1 + Math.floor(Math.max(0, f - l(0, 0.3)) / 7));
  return (
    <>
      <SVG>
        <Panel campers={campers} from={DONE} skipOk={l(0, 0.14)} />
        <Table show={(r, c) => (r === 0 ? DONE : sh(r, c))} hl={DONE} />
      </SVG>
      <Lbl x={90} y={560} start={l(0, 0.3)} end={l(1, 0)} size={48} color={C.muted}>who skips?</Lbl>
      <div style={{ position: 'absolute', left: 90, top: 630, width: 110, height: 110, borderRadius: 24, background: '#fff', border: `6px solid ${VIO}`, opacity: win(f, l(0, 0.3), l(1, 0)), fontSize: 80, fontWeight: 900, textAlign: 'center', lineHeight: '98px', color: VIO }}>{cyc}</div>
      <Lbl x={240} y={655} start={l(0, 0.8)} end={l(1, 0)} size={64} color={VIO} weight={900}>5 ways</Lbl>
      <Row x={80} y={560} tex={T`2^4 = 16`} start={l(1, 0.2)} end={l(2, 0)} size={64} />
      <CS x={80} y={720} w={150} start={l(1, 0.5)} end={l(2, 0)} struck={l(1, 0.62)}>all A</CS>
      <CS x={250} y={720} w={150} start={l(1, 0.55)} end={l(2, 0)} struck={l(1, 0.7)}>all B</CS>
      <Row x={80} y={640} tex={T`16 - 2 = 14`} start={l(1, 0.82)} end={l(2, 0)} size={64} />
      <Row x={80} y={580} tex={T`2^4 = 16`} start={l(2, 0.45)} end={l(3, 0)} size={64} />
      <Chip x={80} y={720} start={l(2, 0.2)} end={l(3, 0)} color={OK} size={44}>all no ✓</Chip>
      <Row x={80} y={620} tex={T`5 \cdot 14 \cdot 16 = 1120`} start={l(3, 0.15)} size={68} box={OK} />
    </>
  );
};

// ============================================================ sol2-more
export const Sol2More: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const campers: Record<number, [number, R, number][]> = {
    1: [[0, 'A', 0], [l(5, 0.62), 'S', 4]], 2: [[0, 'A', 1], [l(5, 0.2), 'S', 3]], 3: [[0, 'B', 0], [l(3, 0.2), 'S', 2]],
    4: [[0, 'B', 1], [l(0, 0.35), 'S', 1]], 5: [[0, 'S', 0]],
  };
  const sh = (r: number, c: number): number | undefined => {
    if (r < 2) return DONE;
    if (r === 2) return [l(0, 0.1), l(0, 0.88), l(1, 0.45), l(1, 0.85), l(2, 0.35)][c];
    if (r === 3) return [l(3, 0.1), l(3, 0.85), l(4, 0.35), l(4, 0.6), l(4, 0.9)][c];
    return undefined;
  };
  return (
    <>
      <SVG>
        <Panel campers={campers} from={DONE} skipOk={DONE} ring={[1, 2]} ringT={l(3, 0.3)} ringEnd={l(4, 0.9)} />
        <Table show={sh} hl={DONE} />
        <Mk x={340} y={PY_A} start={l(5, 0.78)} size={22} />
        <Mk x={340} y={PY_B} start={l(5, 0.8)} size={22} />
      </SVG>
      <Row x={80} y={560} tex={T`5 \cdot 4 = 20`} start={l(0, 0.25)} end={l(1, 0)} size={60} />
      <Lbl x={80} y={650} start={l(0, 0.5)} end={l(1, 0)} size={42} color={VIO}>2 then 5 = 5 then 2</Lbl>
      <Row x={80} y={720} tex={T`20 \div 2 = 10`} start={l(0, 0.75)} end={l(1, 0)} size={60} />
      <Row x={80} y={590} tex={T`2^3 - 2 = 6`} start={l(1, 0.35)} end={l(2, 0)} size={64} />
      <Row x={80} y={700} tex={T`2^3 = 8`} start={l(1, 0.75)} end={l(2, 0)} size={64} />
      <Row x={80} y={620} tex={T`10 \cdot 6 \cdot 8 = 480`} start={l(2, 0.25)} end={l(3, 0)} size={68} box={OK} />
      <Lbl x={80} y={590} start={l(3, 0.5)} end={l(4, 0)} size={46} color={VIO}>{'choose 3 to skip'}<br />{'= choose 2 to stay = 10'}</Lbl>
      <Row x={80} y={550} tex={T`2^2 - 2 = 2`} start={l(4, 0.3)} end={l(5, 0)} size={60} />
      <Row x={80} y={630} tex={T`2^2 = 4`} start={l(4, 0.55)} end={l(5, 0)} size={60} />
      <Row x={80} y={710} tex={T`10 \cdot 2 \cdot 4 = 80`} start={l(4, 0.8)} end={l(5, 0)} size={60} box={OK} />
      <Lbl x={80} y={580} start={l(5, 0.12)} size={44} color={INK}>4 skip: 1 camper left</Lbl>
      <Lbl x={80} y={660} start={l(5, 0.55)} size={44} color={INK}>5 skip: none left</Lbl>
      <Lbl x={80} y={750} start={l(5, 0.8)} size={40} color={RED}>archery and boating need someone</Lbl>
    </>
  );
};
const PY_A = 230, PY_B = 340;

// ============================================================ sol2-answer
export const Sol2Answer: SceneComponent = ({ scene }) => {
  const t = endOf(scene, 0);
  return (
    <>
      <SVG>
        <Table show={() => DONE} hl={L(scene, 0, 0.3)} />
        <Mk ok x={1830} y={730} start={t - 20} size={26} />
      </SVG>
      <Row x={900} y={680} tex={T`930 + 1120 + 480 + 80 = 2610`} start={L(scene, 0, 0.35)} size={56} />
      <Chip x={60} y={300} start={L(scene, 1, 0.2)} color={VIO} size={42}>Solution 1: faster</Chip>
      <Chip x={60} y={440} start={L(scene, 1, 0.55)} color={OK} size={42}>Solution 2: nothing to add back</Chip>
      <Chime start={t} />
    </>
  );
};

// ============================================================ traps
const Box2: React.FC<{ x: number; y: number; w: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, w, start, end, children }) => (
  <Dash x={x} y={y} w={w} h={90} start={start} end={end} color={AMB} size={48}>{children}</Dash>
);
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <SVG>
        <SheetCard k="A" cx={1560} cy={560} o={win(useCurrentFrame(), l(0, 0.5), l(1, 0))} red={l(0, 0.55)} />
      </SVG>
      {/* L0 E */}
      <Chip x={200} y={130} start={l(0, 0.05)} end={l(1)} color={RED} size={72} solid>E  3125</Chip>
      <Row x={200} y={290} tex={T`5^5 = 3125`} start={l(0, 0.35)} end={l(1)} size={96} box={RED} />
      <Lbl x={200} y={500} start={l(0, 0.6)} end={l(1)} size={52} color={RED}>an empty list slips in</Lbl>
      {/* L1 D */}
      <Chip x={200} y={130} start={l(1, 0.05)} end={l(2)} color={RED} size={72} solid>D  2851</Chip>
      <Row x={200} y={290} tex={T`3125 - 243 - 32 + 1 = 2851`} start={l(1, 0.3)} end={l(2)} size={80} box={RED} />
      <Box2 x={200} y={480} w={620} start={l(1, 0.55)} end={l(2)}>− 243 (B empty)</Box2>
      <Lbl x={860} y={500} start={l(1, 0.7)} end={l(2)} size={46} color={AMB}>missing!</Lbl>
      {/* L2 C */}
      <Chip x={200} y={130} start={l(2, 0.05)} end={l(3)} color={RED} size={72} solid>C  2640</Chip>
      <Row x={200} y={290} tex={T`3125 - 243 - 243 + 1 = 2640`} start={l(2, 0.3)} end={l(3)} size={80} box={RED} />
      <Box2 x={200} y={480} w={560} start={l(2, 0.55)} end={l(3)}>− 32 (C empty)</Box2>
      <Lbl x={800} y={500} start={l(2, 0.7)} end={l(3)} size={46} color={AMB}>missing!</Lbl>
      {/* L3 B */}
      <Chip x={200} y={130} start={l(3, 0.05)} color={RED} size={72} solid>B  2639</Chip>
      <Row x={200} y={290} tex={T`3125 - 243 - 243 = 2639`} start={l(3, 0.3)} size={80} box={RED} />
      <Box2 x={200} y={480} w={240} start={l(3, 0.5)}>− 32</Box2>
      <Box2 x={480} y={480} w={240} start={l(3, 0.6)}>+ 3</Box2>
      <Lbl x={760} y={500} start={l(3, 0.75)} size={46} color={AMB}>both missing!</Lbl>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QBox four x={80} y={120} w={1760} size={50} marks={[NEVER, NEVER, NEVER, NEVER]} />
    <SVG>{[1, 2, 3, 4].map((n, i) => <Camper key={n} x={640 + i * 200} y={640} n={n} o={ease(useCurrentFrame(), L(scene, 1, 0.1 + i * 0.12), 10)} />)}</SVG>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QBox four x={60} y={120} w={1310} size={38} />
    <SVG>{[1, 2, 3, 4].map((n, i) => <Camper key={n} x={240 + i * 200} y={560} n={n} />)}</SVG>
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const t = endOf(scene, 3);
  return (
    <>
      <SVG>
        {CH5.map((k, i) => <ChCard key={k} kind={k} x={150 + i * 250} y={120} w={220} h={140} start={l(0, 0.05 + i * 0.06)} />)}
      </SVG>
      <Row x={160} y={310} tex={T`5^4 = 625`} start={l(0, 0.55)} size={72} />
      <Row x={160} y={420} tex={T`A\text{ empty: } 3^4 = 81`} start={l(1, 0.15)} size={64} />
      <Row x={160} y={510} tex={T`B\text{ empty: } 3^4 = 81`} start={l(1, 0.6)} size={64} />
      <Row x={160} y={600} tex={T`C\text{ empty: } 2^4 = 16`} start={l(2, 0.15)} size={64} />
      <Row x={160} y={700} tex={T`81 + 81 + 16 = 178`} start={l(2, 0.65)} size={64} box={RED} />
      <Row x={1050} y={310} tex={T`625 - 178 = 447`} start={l(3, 0.1)} size={72} />
      <Row x={1050} y={430} tex={T`447 + 3`} start={l(3, 0.45)} size={72} />
      <Row x={1050} y={540} tex={T`= 450`} start={l(3, 0.85)} size={72} />
      <Badge x={1450} y={680} value="450" start={t} size={96} />
      <Chime start={t} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <SVG>
        <g opacity={win(useCurrentFrame(), l(0, 0.1), l(2, 0.05))}>
          {CH5.map((k, i) => <ChCard key={k} kind={k} x={150 + i * 250} y={140} w={220} h={150} start={l(0, 0.05 + i * 0.06)} end={l(1, 0.5)} />)}
        </g>
        <g transform="translate(980 110) scale(0.7) translate(-760 -130)" opacity={win(useCurrentFrame(), l(1, 0.5), l(2, 0.05))}>
          <CircleMap labels={false} dash={{ A: [[l(1, 0.6)]], B: [[l(1, 0.6)]] }} sw={9} />
        </g>
      </SVG>
      <Row x={620} y={350} tex={T`\times\ \text{every number}`} start={l(0, 0.35)} end={l(1, 0.5)} size={80} />
      <Chip x={540} y={660} start={l(1, 0.2)} end={l(2, 0.05)} color={RED} size={56}>− empty sets</Chip>
      <Chip x={1000} y={660} start={l(1, 0.45)} end={l(2, 0.05)} color={OK} size={56}>+ removed twice</Chip>
      <SignOff start={l(2, 0.1)} text="See you at the next one!" />
    </>
  );
};
void [NEVER, TXT, Box, Camper];
