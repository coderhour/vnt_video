import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Check, Confetti } from '../../lib/ui';
import { Card, CHIME, type Cell, Chip, Grid, Key, L, Lbl, MIXG, Mk, PURPLE, QCard, RuleDiagram, Slots, Svg, Tag, Tally, Tbl, TexRow, TICK, type TRow, V1, V2, V3, V4, V5, V6, Blk, win } from './parts';

const cell = (v: string, t: number): Cell => ({ v, t });
const NO = -99;
const prod = (s: string) => s.replace(/ x /g, ' \\times ');

// ============================================================ sol2-idea
export const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const c1 = a(1, 0.1);
  const bob = (k: number) => 6 * Math.sin((f + k * 12) / 8);
  return (
    <>
      <Svg>
        <Grid x={600} y={200} cols={['  ', '  ', '  ', '  '].map((c, k) => (k === 0 && f >= c1 ? 'RR' : k === 1 && f >= c1 + 12 ? 'WW' : c))} />
        <Blk x={600} y={200} w={360} h={360} op={ease(f, a(1, 0.3), 10)} />
        {[0, 1, 2].map((k) => (
          <g key={k} opacity={ease(f, a(0, 0.15 + k * 0.2), 10) * (1 - ease(f, a(1, 0), 10) * 0.6)} transform={`translate(${690 + k * 150} ${150 + bob(k)})`}>
            <circle r={44} fill={PURPLE} />
            <text y={17} textAnchor="middle" fontSize={52} fontWeight={900} fill="#fff">D</text>
          </g>
        ))}
      </Svg>
      <Mk x={420} y={640} ok={false} start={a(1, 0.55)} size={64} />
      <Lbl x={510} y={640} start={a(1, 0.55)} size={56} color={C.red}>only 2 colors</Lbl>
      <Key rows={[a(2, 0.18), a(2, 0.45), a(2, 0.7)]} startAt={a(2, 0.9)} />
    </>
  );
};

// ============================================================ sol2 rows
const ROWS_Y = [150, 270, 390, 510];
const Row2: React.FC<{ i: number; pat: string; tex: string; start: number; tProd: number; paint?: string[]; tPaint?: number }> = ({ i, pat, tex, start, tProd, paint, tPaint = 0 }) => {
  const f = useCurrentFrame();
  const y = ROWS_Y[i];
  return (
    <>
      <Slots x={100} y={y} pat={pat} start={start} />
      <div style={{ position: 'absolute', left: 590, top: y + 8, whiteSpace: 'nowrap', opacity: ease(f, tProd, 10) }}><Tex tex={prod(tex)} size={52} /></div>
      {paint && <Svg><Grid x={1150} y={y + 2} s={48} cols={paint} op={ease(f, tPaint, 10)} /></Svg>}
    </>
  );
};
const K0 = [NO, NO, NO];

export const None: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Key rows={K0} startAt={NO} />
      <Slots x={100} y={150} pat="MMMM" start={a(0, 0.05)} />
      <div style={{ position: 'absolute', left: 590, top: 158, whiteSpace: 'nowrap', opacity: ease(f, a(0, 0.45), 10) }}><Tex tex="6 \times 4 \times 4 \times 4 = 384" size={56} /></div>
      <Svg><Grid x={100} y={330} s={110} cols={V2} op={ease(f, a(0, 0.6), 10)} /></Svg>
      <Tally items={[['no doubles', 384, a(0, 0.88)]]} />
    </>
  );
};

export const One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Key rows={K0} startAt={NO} />
      <Row2 i={0} pat="DMMM" tex="3 x 2 x 4 x 4 = 96" start={a(0, 0.05)} tProd={a(0, 0.5)} paint={V3} tPaint={a(0, 0.7)} />
      <Row2 i={1} pat="MDMM" tex="6 x 1 x 2 x 4 = 48" start={a(1, 0.05)} tProd={a(1, 0.5)} paint={V1} tPaint={a(1, 0.7)} />
      <Row2 i={2} pat="MMDM" tex="48" start={a(2, 0.3)} tProd={a(2, 0.4)} />
      <Row2 i={3} pat="MMMD" tex="96" start={a(2, 0.55)} tProd={a(2, 0.65)} />
      <Chip x={720} y={398} start={a(2, 0.2)} color={PURPLE} size={48}>flipped</Chip>
      <div style={{ position: 'absolute', left: 100, top: 660, whiteSpace: 'nowrap', opacity: ease(f, a(3, 0.15), 10) }}><Tex tex="96 + 48 + 48 + 96 = 288" size={64} /></div>
      <Tally items={[['no doubles', 384, -99], ['one double', 288, a(3, 0.8)]]} />
    </>
  );
};

export const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Key rows={K0} startAt={NO} />
      <Row2 i={0} pat="DMDM" tex="3 x 2 x 1 x 2 = 12" start={a(0, 0.05)} tProd={a(0, 0.5)} paint={V4} tPaint={a(0, 0.7)} />
      <Row2 i={1} pat="MDMD" tex="12" start={a(1, 0.1)} tProd={a(1, 0.4)} />
      <Chip x={720} y={276} start={a(1, 0.2)} color={PURPLE} size={48}>flipped</Chip>
      <Row2 i={2} pat="DMMD" tex="3 x 2 x 4 x 1 = 24" start={a(2, 0.05)} tProd={a(2, 0.2)} paint={V5} tPaint={a(2, 0.35)} />
      <div style={{ position: 'absolute', left: 100, top: 560, whiteSpace: 'nowrap', opacity: ease(f, a(2, 0.7), 10) }}><Tex tex="12 + 12 + 24 = 48" size={64} /></div>
      <Tally items={[['no doubles', 384, -99], ['one double', 288, -99], ['two doubles', 48, a(2, 0.9)]]} />
    </>
  );
};

// ============================================================ sol2-total
export const Sol2Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Slots x={100} y={150} pat="DDMD" start={a(0, 0.05)} />
      <Mk x={600} y={165} ok={false} start={a(0, 0.15)} size={64} />
      <Lbl x={690} y={160} start={a(0, 0.15)} size={52} color={C.red}>3 doubles: two would touch</Lbl>
      <div style={{ position: 'absolute', left: 100, top: 390, whiteSpace: 'nowrap', opacity: ease(f, a(0, 0.5), 10) }}><Tex tex="384 + 288 + 48 = 720" size={84} /></div>
      <Check x={1130} y={405} start={a(0, 0.85)}>720</Check>
      <Card x={100} y={600} w={780} size={52} start={a(1, 0.1)} color={MIXG}>long grid → table</Card>
      <Card x={960} y={600} w={860} size={52} start={a(1, 0.55)} color={PURPLE}>short grid → double-check</Card>
    </>
  );
};

// ============================================================ traps
const AT = (f: number, s: number): React.CSSProperties => ({ position: 'absolute', opacity: ease(f, s, 10), whiteSpace: 'nowrap' });
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const flip = ease(f, a(2, 0.4), 22) * 180;
  const wrong: [string, string][] = [['3', '6'], ['12', '30'], ['60', '144'], ['288', '696']];
  const pulse = win(f, a(1, 0.5), a(1, 0.98)) * (0.6 + 0.4 * Math.sin(f / 4));
  return (
    <>
      <Card x={60} y={130} w={880} h={330} start={a(0, 0.05)} color={C.red}>
        <div style={{ ...AT(f, a(0, 0.05)), left: 30, top: 14, fontSize: 52 }}><span style={{ color: C.muted }}>A</span> all mixes only</div>
        <div style={{ ...AT(f, a(0, 0.3)), left: 30, top: 90 }}><Tex tex="6 \times 4 \times 4 \times 4 = 384" size={56} /></div>
        <svg style={{ ...AT(f, a(0, 0.6)), left: 0, top: 0 }} width={880} height={330}><Grid x={30} y={175} s={60} cols={V1} /></svg>
        <div style={{ ...AT(f, a(0, 0.65)), left: 340, top: 172, fontSize: 48, color: C.green, lineHeight: 1.25 }}>has a double,<br />and it works</div>
      </Card>
      <Card x={60} y={480} w={880} h={330} start={a(1, 0.05)} color={C.red}>
        <div style={{ ...AT(f, a(1, 0.05)), left: 30, top: 14, fontSize: 52 }}><span style={{ color: C.muted }}>C</span> 588 + <span style={{ color: C.red, opacity: ease(f, a(1, 0.35), 10) }}>132 missing</span></div>
        <svg style={{ ...AT(f, a(1, 0.4)), left: 0, top: 0 }} width={880} height={330}>
          <Grid x={30} y={120} s={80} cols={V6} />
          <rect x={30 + 240} y={120} width={80} height={160} fill="none" stroke={PURPLE} strokeWidth={9} opacity={pulse} />
        </svg>
        <div style={{ ...AT(f, a(1, 0.7)), left: 390, top: 170, fontSize: 48, color: PURPLE, lineHeight: 1.25 }}>ends in a double</div>
      </Card>
      <Card x={980} y={130} w={880} h={410} start={a(2, 0.02)} color={C.red}>
        <div style={{ ...AT(f, a(2, 0.02)), left: 30, top: 14, fontSize: 52 }}><span style={{ color: C.muted }}>E</span> mix → double ×2 ?</div>
        <svg style={{ ...AT(f, a(2, 0.25)), left: 0, top: 0 }} width={880} height={380}>
          <g transform={`rotate(${flip} 100 210)`}><Grid x={60} y={130} s={80} cols={['BB']} /></g>
        </svg>
        <div style={{ ...AT(f, a(2, 0.65)), left: 30, top: 305, fontSize: 48, fontWeight: 900 }}>1 way, not 2</div>
        {wrong.map(([d, m], i) => (
          <div key={i} style={{ ...AT(f, a(2, 0.68 + i * 0.07)), left: 380, top: 76 + i * 56, display: 'flex', gap: 14, fontSize: 44, fontWeight: 900, lineHeight: 1.15 }}>
            <span style={{ width: 130, textAlign: 'center', border: `4px solid ${PURPLE}`, borderRadius: 12, color: PURPLE }}>{d}</span>
            <span style={{ width: 150, textAlign: 'center', border: `4px solid ${MIXG}`, borderRadius: 12, color: MIXG }}>{m}</span>
          </div>
        ))}
        <div style={{ ...AT(f, a(2, 0.9)), left: 380, top: 318 }}><Tex tex="288 + 696 = 984" size={48} /></div>
      </Card>
      <Card x={980} y={560} w={880} h={250} start={a(3, 0.05)} color={C.red}>
        <div style={{ ...AT(f, a(3, 0.05)), left: 30, top: 10, fontSize: 52 }}><span style={{ color: C.muted }}>B</span> 36 two-column paintings</div>
        <div style={{ ...AT(f, a(3, 0.3)), left: 30, top: 80 }}><Tex tex="36 \times 4 \times 4 = 576" size={48} /></div>
        <div style={{ ...AT(f, a(3, 0.62)), left: 30, top: 140 }}><Tex tex="36 = 6 + 30" size={48} /></div>
        <div style={{ ...AT(f, a(4, 0.1)), left: 490, top: 70, fontSize: 44, fontWeight: 900 }}><span style={{ color: MIXG }}>mix</span> → <span style={{ color: MIXG }}>mix</span> ×4</div>
        <div style={{ ...AT(f, a(3, 0.85)), left: 490, top: 124, fontSize: 44, fontWeight: 900, color: C.muted }}>
          <span style={{ color: ease(f, a(4, 0.4), 10) > 0.5 ? PURPLE : C.muted }}>double</span> → <span style={{ color: ease(f, a(4, 0.4), 10) > 0.5 ? MIXG : C.muted }}>mix</span> ×2
        </div>
        <div style={{ ...AT(f, a(3, 0.85)), left: 490, top: 178, fontSize: 44, fontWeight: 900, color: C.muted }}>
          <span style={{ color: ease(f, a(4, 0.7), 10) > 0.5 ? MIXG : C.muted }}>mix</span> → <span style={{ color: ease(f, a(4, 0.7), 10) > 0.5 ? PURPLE : C.muted }}>double</span> ×1
        </div>
      </Card>
    </>
  );
};

// ============================================================ variant
const VarGrid: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <Grid x={x} y={y} s={s} cols={[f >= t ? 'RR' : '  ', '  ', '  ', '  ']} />
    </Svg>
  );
};
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarGrid x={600} y={200} s={180} t={L(scene, 0, 0.3)} />
    <Chip x={600} y={620} start={L(scene, 0, 0.5)} color={PURPLE} size={52}>every 2 × 2 block: all 3 colors</Chip>
    <Lbl x={960} y={730} w={900} align="center" start={L(scene, 1, 0.1)} size={72} color={C.ink}>How many ways?</Lbl>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarGrid x={100} y={230} s={140} t={-99} />
    <Chip x={100} y={600} start={5} color={PURPLE} size={52}>every 2 × 2 block: all 3 colors</Chip>
    <Lbl x={100} y={710} w={900} start={5} size={64} color={C.ink}>How many ways?</Lbl>
    <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => L(scene, i, t);
  const rows: TRow[] = [
    { lab: '1', d: cell('1', a(0, 0.4)), m: cell('0', a(0, 0.7)) },
    { lab: '2', d: cell('0', a(1, 0.08)), m: cell('2', a(1, 0.4)), work: '2 \\times 1 + 4 \\times 0 = 2', wT: a(1, 0.25) },
    { lab: '3', d: cell('2', a(1, 0.55)), m: cell('8', a(1, 0.9)), work: '2 \\times 0 + 4 \\times 2 = 8', wT: a(1, 0.75) },
    { lab: '4', d: cell('8', a(2, 0.1)), m: cell('36', a(2, 0.85)), work: '2 \\times 2 + 4 \\times 8 = 36', wT: a(2, 0.5) },
  ];
  const tA = a(3, 0.98);
  return (
    <>
      <Svg><RuleDiagram x={100} y={100} t={{ d2m: NO, m2d: NO, mm: NO, dd: NO }} /></Svg>
      <Tbl rows={rows} tH={NO} caption={NO} />
      <TexRow x={100} y={440} tex="8 + 36" start={a(3, 0.1)} size={72} />
      <TexRow x={100} y={515} tex="= 44" start={tA} size={80} color={C.green} />
      <Answer x={330} y={760} value="44" start={tA} chime={CHIME} />
      <Confetti x={330} y={760} start={tA} seed={11} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const g1 = 1 - ease(f, a(1, 0), 10);
  const pulse = 0.6 + 0.4 * Math.sin(f / 4);
  return (
    <>
      <Svg>
        <g opacity={g1}>
          <Grid x={600} y={200} cols={V1} colOp={(k) => (k === 3 ? 1 : 0.35)} />
          <rect x={1140} y={200} width={180} height={360} fill="none" stroke={PURPLE} strokeWidth={10} opacity={pulse} />
        </g>
        <g opacity={1 - g1}><RuleDiagram x={100} y={150} t={{ d2m: a(1, 0.05), m2d: a(1, 0.12), mm: a(1, 0.2) }} /></g>
      </Svg>
      <Chip x={700} y={620} start={a(0, 0.5)} end={a(1, 0)} color={PURPLE} size={56}>double or mix?</Chip>
      <Tag x={900} y={290} kind="double" start={a(1, 0.5)}>doubles</Tag>
      <Lbl x={1150} y={265} start={a(1, 0.6)} size={90} weight={900}>+</Lbl>
      <Tag x={1230} y={290} kind="mix" start={a(1, 0.7)}>mixes</Tag>
      <Lbl x={900} y={420} start={a(1, 0.8)} size={56} color={C.ink}>= every painting</Lbl>
      <SignOff start={a(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void QCard;
