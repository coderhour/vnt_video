import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Blk, CHIME, type Cell, Choices, Chip, Grid, L, Lbl, MIXG, PURPLE, RuleDiagram, RuleRow, Svg, Tag, Tbl, TexRow, Tile, type TRow, V1, cellX, rowY, win } from './parts';

const cl = (s: string, f: number, a: number) => (f >= a ? s : '  ');
const cell = (v: string, t: number, g?: [number, number]): Cell => ({ v, t, g });

// ============================================================ sol1-types
export const Types: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const big = 1 - ease(f, a(2, 0), 10);
  const pulse = win(f, a(0, 0.15), a(0, 0.6)) * (0.6 + 0.4 * Math.sin(f / 4));
  const mixes = ['RW', 'RB', 'WR', 'WB', 'BR', 'BW'];
  return (
    <>
      <Svg>
        <g opacity={big}>
          <Grid x={600} y={200} cols={['RW', 'BB', '  ', '  '].map((c, k) => (k === 0 ? cl(c, f, a(0, 0.55)) : k === 1 ? cl(c, f, a(1, 0.1)) : c))} />
          <rect x={600} y={200} width={180} height={360} fill="none" stroke={PURPLE} strokeWidth={10} opacity={pulse} />
          <Blk x={600} y={200} w={360} h={360} op={ease(f, a(1, 0.28), 10)} />
          <Blk x={960} y={200} w={180} h={360} dash op={ease(f, a(1, 0.55), 10)} />
          <g opacity={ease(f, a(1, 0.55), 10)} stroke={PURPLE} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1050 180 C1050 130, 870 130, 870 180" />
            <path d="M852 164 L870 184 L890 164" />
          </g>
        </g>
        <g opacity={1 - big}>
          <Grid x={100} y={260} s={100} cols={['RW', 'BB', '  ', '  ']} />
        </g>
        {mixes.map((c, k) => <Tile key={c} x={700 + k * 100} y={496} c={c} op={ease(f, a(3, 0.3 + k * 0.06), 8)} />)}
        {['RR', 'WW', 'BB'].map((c, k) => <Tile key={c} x={700 + k * 100} y={226} c={c} op={ease(f, a(2, 0.3 + k * 0.14), 8)} />)}
      </Svg>
      <Lbl x={960} y={62} w={800} align="center" start={a(1, 0.6)} end={a(2, 0)} size={48} color={PURPLE}>must fit this one</Lbl>
      <Tag x={700} y={135} kind="double" start={a(2, 0.1)} />
      <Lbl x={1060} y={256} start={a(2, 0.8)} size={96} weight={900}>3</Lbl>
      <Tag x={700} y={405} kind="mix" start={a(3, 0.05)} />
      <TexRow x={1380} y={536} tex="3 \times 2 = 6" start={a(3, 0.62)} size={64} />
    </>
  );
};

// ============================================================ sol1-double
export const Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const l2 = a(2, 0.05);
  const cp = (x: number, c: string, k: number) => (
    <g opacity={ease(f, l2 + k * 18, 10)}>
      <Grid x={x} y={200} cols={['RR', c]} />
      <Blk x={x} y={200} w={360} h={360} />
    </g>
  );
  return (
    <>
      <Svg>
        <Grid x={140} y={200} cols={['RR', '??']} />
        <Blk x={140} y={200} w={360} h={360} />
        {cp(640, 'WB', 0)}
        {cp(1100, 'BW', 1)}
      </Svg>
      <Tag x={140} y={585} kind="double" start={a(0, 0.3)} />
      <Chip x={140} y={665} start={a(1, 0.15)} color={PURPLE} size={52}>missing: W, B</Chip>
      <Tag x={820} y={585} kind="mix" start={l2 + 20} />
      <Tag x={1280} y={585} kind="mix" start={l2 + 38} />
      <Lbl x={1560} y={340} start={a(2, 0.4)} size={64} weight={900} color={C.ink}>2 ways</Lbl>
      <RuleRow x={640} y={740} from="double" to="mix" lab="×2" start={a(2, 0.85)} />
    </>
  );
};

// ============================================================ sol1-mix
export const Mix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const o2 = ease(f, a(1, 0.1), 10);
  return (
    <>
      <Svg>
        <Grid x={100} y={200} cols={['RW', '??']} />
        <Blk x={100} y={200} w={360} h={360} />
        <g opacity={o2}>
          <Grid x={560} y={200} cols={['RW', 'BB']} />
          <Blk x={560} y={200} w={360} h={360} />
        </g>
        {[['BR', 'BW'], ['RB', 'WB']].map((r, ri) => r.map((c, k) => <Tile key={c} x={1000 + k * 100} y={ri === 0 ? 235 : 485} c={c} op={ease(f, a(2, 0.35 + ri * 0.25 + k * 0.1), 8)} />))}
      </Svg>
      <Tag x={100} y={585} kind="mix" start={a(0, 0.05)} />
      <Chip x={100} y={665} start={a(0, 0.45)} color={C.ink} size={52}>missing: B</Chip>
      <Chip x={700} y={585} start={a(1, 0.45)} color={PURPLE} size={52}>1 double</Chip>
      <Lbl x={1000} y={170} start={a(2, 0.2)} size={48} color={C.muted}>B on top</Lbl>
      <Lbl x={1000} y={422} start={a(2, 0.55)} size={48} color={C.muted}>B on the bottom</Lbl>
      <TexRow x={1400} y={330} tex="2 \times 2 = 4" start={a(3, 0.05)} size={64} />
      <Tag x={1400} y={430} kind="mix" start={a(3, 0.3)}>4 mixes</Tag>
      <RuleRow x={100} y={745} from="mix" to="double" lab="×1" start={a(3, 0.1)} />
      <RuleRow x={920} y={745} from="mix" to="mix" lab="×4" start={a(3, 0.5)} />
    </>
  );
};

// ============================================================ sol1-rule
export const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const rows: TRow[] = [1, 2, 3, 4].map((n) => ({ lab: String(n), tL: a(0, 0.4) }));
  const g = (x: number, y: number, w: number, c: string, s: number, e: number) => <rect x={x} y={y} width={w} height={80} rx={16} fill="none" stroke={c} strokeWidth={8} opacity={win(f, s, e)} />;
  return (
    <>
      <Tbl rows={rows} tH={a(0, 0.25)} caption={a(0, 0.5)} />
      <Svg>
        <RuleDiagram x={100} y={100} t={{ d2m: 0, m2d: 0, mm: 0, dd: a(1, 0.55) }} hot={{ m2d: [a(1, 0.2), a(1, 0.9)], d2m: [a(2, 0.25), a(2, 0.95)], mm: [a(2, 0.45), a(2, 0.95)] }} />
        <g opacity={win(f, a(1, 0.3), a(1, 0.95))} stroke={MIXG} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${cellX(2) + 85} ${rowY(0) + 82} L${cellX(1) + 85} ${rowY(1) - 4}`} />
          <path d={`M${cellX(1) + 70} ${rowY(1) - 22} L${cellX(1) + 85} ${rowY(1) - 4} L${cellX(1) + 104} ${rowY(1) - 20}`} />
        </g>
        {g(cellX(2), rowY(0), 170, MIXG, a(1, 0.3), a(1, 0.95))}
        {g(cellX(1), rowY(1), 170, PURPLE, a(1, 0.3), a(1, 0.95))}
        {g(cellX(1), rowY(0), 170, PURPLE, a(2, 0.25), a(2, 0.95))}
        {g(cellX(2), rowY(0), 170, MIXG, a(2, 0.25), a(2, 0.95))}
        {g(cellX(2), rowY(1), 170, MIXG, a(2, 0.25), a(2, 0.95))}
      </Svg>
      <Lbl x={100} y={470} start={a(1, 0.1)} size={48}>new <span style={{ color: PURPLE }}>doubles</span> = old <span style={{ color: MIXG }}>mixes</span></Lbl>
      <Lbl x={100} y={560} start={a(2, 0.1)} size={48}>new <span style={{ color: MIXG }}>mixes</span> =</Lbl>
      <Lbl x={100} y={620} start={a(2, 0.3)} size={48}>2 × old <span style={{ color: PURPLE }}>doubles</span></Lbl>
      <Lbl x={100} y={680} start={a(2, 0.6)} size={48}>+ 4 × old <span style={{ color: MIXG }}>mixes</span></Lbl>
    </>
  );
};

// ============================================================ sol1-table
export const tableRows = (a: (i: number, t?: number) => number): TRow[] => [
  { lab: '1', d: cell('3', a(0, 0.35)), m: cell('6', a(0, 0.65)) },
  { lab: '2', d: cell('6', a(1, 0.35), [a(1, 0.3), a(1, 0.5)]), m: cell('30', a(1, 0.85)), work: '2 \\times 3 + 4 \\times 6 = 30', wT: a(1, 0.55) },
  { lab: '3', d: cell('30', a(2, 0.3)), m: cell('132', a(2, 0.85)), work: '2 \\times 6 + 4 \\times 30 = 132', wT: a(2, 0.5) },
  { lab: '4', d: cell('132', a(3, 0.5)), m: cell('588', a(4, 0.85)), work: '2 \\times 30 + 4 \\times 132 = 588', wT: a(4, 0.4) },
];
export const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const rows = tableRows(a);
  rows[0].m!.g = [a(1, 0.45), a(1, 0.9)]; rows[0].d!.g = [a(1, 0.5), a(1, 0.9)];
  rows[1].d!.g = [a(2, 0.4), a(2, 0.9)]; rows[1].m!.g = [a(2, 0.4), a(2, 0.9)];
  rows[2].d!.g = [a(4, 0.3), a(4, 0.9)]; rows[2].m!.g = [a(4, 0.3), a(4, 0.9)];
  const ts = [a(0, 0.1), a(1, 0.05), a(2, 0.05), a(3, 0.1)];
  return (
    <>
      <Svg>
        <RuleDiagram x={100} y={100} t={{ d2m: 0, m2d: 0, mm: 0, dd: 0 }} />
        <Grid x={100} y={480} s={100} cols={V1.map((c, k) => cl(c, f, ts[k]))} colOp={(k) => ease(f, ts[k], 10)} />
      </Svg>
      <Tbl rows={rows} tH={-99} caption={-99} />
    </>
  );
};

// ============================================================ sol1-total
export const Total: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => L(scene, i, t);
  const rows = tableRows(() => -99);
  rows[3].d!.g = [a(0, 0.25), a(1, 0.4)]; rows[3].m!.g = [a(0, 0.25), a(1, 0.4)];
  const tG = a(1, 0.9);
  return (
    <>
      <Svg>
        <RuleDiagram x={100} y={100} t={{ d2m: 0, m2d: 0, mm: 0, dd: 0 }} />
      </Svg>
      <Tbl rows={rows.map((r) => ({ ...r, work: undefined }))} tH={-99} caption={-99} />
      <TexRow x={100} y={440} tex="132 + 588" start={a(0, 0.3)} size={72} />
      <TexRow x={100} y={515} tex="= 720" start={tG} size={80} color={C.green} />
      <Answer x={330} y={760} value="720" start={tG} chime={CHIME} />
      <Confetti x={330} y={760} start={tG} seed={7} />
      <Choices x={690} y={745} start={() => 0} always size={52} green={3} greenT={tG} />
    </>
  );
};
