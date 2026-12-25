import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import {
  BAD_L, BAD_R, BIG, BIRDS, BLUE, Board, Card, Choices5, CHIME, Chip, Flip, Flock, GOLD, GOOD, GRAYS, Kind, KEYS, Lbl, LW, MkS, NEVER, NO_M, ONE_BAD, ONE_GOOD,
  PartLabels, PINK, px, QCard, Rule, Svg, Tally, tileStyle, TexAt, THIRDS, TICK, TWO_M, useColors, win, Wire, type WireGeo,
} from './parts';

const L = at;
const QW: WireGeo = { x0: 60, len: 780, y: 330 };
const AG: WireGeo = { x0: 260, len: 1400, y: 620 };
const AB: WireGeo = { x0: 260, len: 1400, y: 560 };
const QUARTERS = [0, 0.25, 0.5, 0.75, 1];
const QCOLS = [C.violet, C.primary, C.primary, C.violet];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pairRules = (t0: number, groups: [string[], Kind][], settle: Kind, gap = 50): Rule[] =>
  groups.flatMap(([ks, k], i) => [[ks, t0 + i * gap, k] as Rule, [ks, t0 + i * gap + 32, settle] as Rule]);

/** Curved arrow with a head. */
const Arr: React.FC<{ a: [number, number]; b: [number, number]; bend?: number; o?: number; color?: string; w?: number }> = ({ a, b, bend = 0, o = 1, color = C.violet, w = 6 }) => {
  if (o <= 0.01) return null;
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 - bend;
  const ang = Math.atan2(b[1] - cy, b[0] - cx);
  const h = 22;
  const p1: [number, number] = [b[0] - h * Math.cos(ang - 0.45), b[1] - h * Math.sin(ang - 0.45)];
  const p2: [number, number] = [b[0] - h * Math.cos(ang + 0.45), b[1] - h * Math.sin(ang + 0.45)];
  return (
    <g opacity={o}>
      <path d={`M${a[0]},${a[1]} Q${cx},${cy} ${b[0]},${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${b[0]},${b[1]} ${p1.join(',')} ${p2.join(',')}`} fill={color} />
    </g>
  );
};

/** Wire geometry that moves from the big layout to the left layout. */
const moving = (lay: number): WireGeo => ({ x0: lerp(AB.x0, LW.x0, lay), len: lerp(AB.len, LW.len, lay), y: lerp(AB.y, LW.y, lay) });

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const gl = ease(f, l1, 15);
  return (
    <>
      <Svg>
        <Wire g={AG} cutO={0.35} tintO={0.45 + 0.55 * gl} glow={[0, gl, 0]} />
        <Flock g={AG} ps={[0.12, 0.42, 0.8]} cols={GRAYS} from={6} s={96} mark={{ i: 1, at: l1 + 4 }} qmark={l1 + 14} />
      </Svg>
      <PartLabels g={AG} names={[]} start={0} />
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 1, 0.25), L(scene, 1, 0.8), L(scene, 2, 0.35), L(scene, 2, 0.8)];
  return (
    <>
      <Svg>
        <Wire g={QW} tintO={0} cutO={0} />
        <Flock g={QW} ps={[0.12, 0.42, 0.8]} cols={GRAYS} from={0} drop={false} s={80} />
      </Svg>
      <PartLabels g={QW} names={[]} start={0} />
      <QCard x={900} y={110} w={980} size={44} marks={marks} />
      <Choices5 x={900} y={580} size={50} w={980} light={() => L(scene, 3, 0.1)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const g = AB;
  const cuts = ease(f, l2, 14);
  const ps = [0.12, 0.42, 0.8];
  const bx = (a: number, b: number): [number, number] => [px(g, a) + 12, px(g, b) - 12];
  return (
    <>
      <Svg>
        <Wire g={g} cutO={cuts} tintO={cuts} glow={[0, win(f, l3), 0]} />
        <Flock g={g} ps={ps} cols={GRAYS} from={-30} drop={false} s={90} mark={{ i: 1, at: l3 }} />
        {[0, 1, 2].map((i) => {
          const [a, b] = bx(THIRDS[i], THIRDS[i + 1]);
          const y = g.y + 118;
          return (
            <g key={i} opacity={ease(f, l2 + 30 + i * 6, 12)} stroke={C.violet} strokeWidth={6} strokeLinecap="round">
              <line x1={a} y1={y} x2={b} y2={y} /><line x1={a} y1={y - 14} x2={a} y2={y + 14} /><line x1={b} y1={y - 14} x2={b} y2={y + 14} />
            </g>
          );
        })}
        <Arr a={[px(g, 0.42) - 30, g.y - 215]} b={[px(g, 0.12) + 20, g.y - 215 + 40]} bend={90} o={ease(f, l3 + 20, 12)} />
        <Arr a={[px(g, 0.42) + 30, g.y - 215]} b={[px(g, 0.8) - 20, g.y - 215 + 40]} bend={90} o={ease(f, l3 + 28, 12)} />
      </Svg>
      <PartLabels g={g} names={['left', 'middle', 'right']} start={l2} />
      {[0, 1, 2].map((i) => <TexAt key={i} x={px(g, (THIRDS[i] + THIRDS[i + 1]) / 2)} y={g.y + 124} w={300} size={60} start={l2 + 34 + i * 6} tex={'\\dfrac{1}{3}'} color={C.violet} />)}
      <Chip x={300} y={250} color={C.violet} size={48} start={L(scene, 1, 0.2)} end={l2}>segment = wire</Chip>
      <Chip x={1080} y={250} color={C.violet} size={48} start={L(scene, 1, 0.55)} end={l2}>point = bird</Chip>
      <Chip x={540} y={150} color={C.green} size={52} solid start={l3 + 40}>middle bird in the middle part?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Wire g={{ ...QW, y: 290 }} tintO={0} cutO={0} />
      <Flock g={{ ...QW, y: 290 }} ps={[0.12, 0.42, 0.8]} cols={GRAYS} from={0} drop={false} s={80} />
    </Svg>
    <QCard x={900} y={110} w={980} size={40} />
    <Choices5 x={900} y={520} size={48} w={980} />
    <Countdown scene={scene} seconds={5} x={460} y={610} tick={TICK} />
  </>
);

// ============================================================ sol1-setup
export const SolSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const lay = ease(f, l2, 22);
  const g = moving(lay);
  const cols = useColors(L(scene, 0, 0.25));
  const s = 90 - 12 * lay;
  const br = win(f, l1 + 24, l2);
  const style = tileStyle(f, []);
  const rows = [PINK, BLUE, GOLD];
  const names = ['pink', 'blue', 'gold'];
  return (
    <>
      <Svg>
        <Wire g={g} />
        <Flock g={g} ps={[0.12, 0.42, 0.8]} cols={cols} from={-30} drop={false} s={s} />
        <Flock g={g} ps={[1 / 3]} cols={['#9aa3b5']} from={l4 + 6} to={l4 + 100} s={s} />
        {[0, 1, 2].map((i) => {
          const y = g.y + 118;
          const a = px(g, THIRDS[i]) + 12, b = px(g, THIRDS[i + 1]) - 12;
          return (
            <g key={i} opacity={br} stroke={C.violet} strokeWidth={6} strokeLinecap="round">
              <line x1={a} y1={y} x2={b} y2={y} /><line x1={a} y1={y - 14} x2={a} y2={y + 14} /><line x1={b} y1={y - 14} x2={b} y2={y + 14} />
            </g>
          );
        })}
        {[0, 1, 2].map((i) => (
          <Arr key={i} a={[px(g, 0.12), g.y - 300]} b={[px(g, (THIRDS[i] + THIRDS[i + 1]) / 2), g.y - 160]} bend={20} o={win(f, l1 + 30 + i * 8, l2)} />
        ))}
      </Svg>
      <PartLabels g={g} names={['left', 'middle', 'right']} start={0} />
      {[0, 1, 2].map((i) => <TexAt key={i} x={px(g, (THIRDS[i] + THIRDS[i + 1]) / 2)} y={g.y + 124} w={300} size={60} start={l1 + 24 + i * 6} end={l2} tex={'\\dfrac{1}{3}'} color={C.violet} />)}
      <Lbl x={px(g, 0.12) - 200} y={g.y - 380} w={400} align="center" size={48} color={PINK} start={l1 + 20} end={l2}>one bird</Lbl>
      {/* three rows: one per bird, three slots each */}
      {rows.map((c, i) => (
        <RowSlots key={i} y={230 + i * 110} color={c} name={names[i]} start={l2 + 20 + i * 36} end={l3 + 6} />
      ))}
      <TexAt x={1030} y={540} w={420} size={76} align="left" start={l3 + 10} tex={'3\\times3\\times3'} />
      <TexAt x={1480} y={540} w={300} size={76} align="left" start={L(scene, 3, 0.5)} tex={'=27'} />
      <Board x={960} y={110} style={style} pre={[l3 + 20, l3 + 85, l3 + 120]} />
      <Chip x={70} y={330} color={C.red} size={46} start={l4 + 10}>exactly on a cut: chance 0</Chip>
    </>
  );
};

const RowSlots: React.FC<{ y: number; color: string; name: string; start: number; end: number }> = ({ y, color, name, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ position: 'absolute', left: 980, top: 0, width: 190, fontSize: 48, fontWeight: 900, color, lineHeight: '84px' }}>{name}</div>
      {['L', 'M', 'R'].map((l, i) => (
        <div key={l} style={{ position: 'absolute', left: 1190 + i * 100, top: 0, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${color}`, background: '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '74px' }}>{l}</div>
      ))}
      <div style={{ position: 'absolute', left: 1520, top: 0, fontSize: 72, fontWeight: 900, color, lineHeight: '84px' }}>3</div>
    </div>
  );
};

// ============================================================ sol1-more
export const SolMore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4, l5] = [1, 2, 3, 4, 5].map((i) => L(scene, i, 0));
  const g = LW;
  const style = tileStyle(f, [
    [NO_M, L(scene, 1, 0.3), 'gray'],
    [['MMM'], L(scene, 2, 0.6), 'green'],
    ...pairRules(l5 + 12, [[['LMM', 'RMM'], 'pink'], [['MLM', 'MRM'], 'blue'], [['MML', 'MMR'], 'gold']], 'green', 46),
  ]);
  return (
    <>
      <Svg>
        <Wire g={g} />
        <Flock g={g} ps={[0.38, 0.5, 0.62]} from={l2} to={l3} s={80} mark={{ i: 1, at: L(scene, 2, 0.55), ok: true }} />
        <Flock g={g} ps={[0.15, 0.42, 0.58]} from={l3} to={L(scene, 4, 0.5)} s={80} ring={{ i: 0, at: L(scene, 3, 0.5) }} mark={{ i: 1, at: L(scene, 4, 0.1), ok: true }} />
        <Flock g={g} ps={[0.42, 0.58, 0.85]} from={L(scene, 4, 0.5)} to={l5} s={80} ring={{ i: 2, at: L(scene, 4, 0.62) }} mark={{ i: 1, at: L(scene, 4, 0.7), ok: true }} />
      </Svg>
      <PartLabels g={g} start={0} />
      <Lbl x={70} y={290} w={830} size={48} color={C.violet} start={l1} end={l2}>0 in the middle part</Lbl>
      <Lbl x={70} y={290} w={830} size={48} color={C.violet} start={l2} end={l3}>3 in the middle part</Lbl>
      <Lbl x={70} y={290} w={830} size={48} color={C.violet} start={l3} end={l5}>2 in the middle part</Lbl>
      <TexAt x={480} y={300} w={820} size={72} start={L(scene, 5, 0.1)} tex={'3\\times2=6'} />
      <Board x={960} y={110} style={style} />
      <Tally x={960} y={590} start={0} vals={[[L(scene, 1, 0.35), '0 cases'], undefined, [L(scene, 5, 0.85), '6 cases'], [L(scene, 2, 0.7), '1 case']]} />
      <TexAt x={980} y={738} w={500} align="left" size={64} start={L(scene, 2, 0.8)} end={L(scene, 5, 0.8)} tex={'1'} />
      <TexAt x={980} y={738} w={500} align="left" size={64} start={L(scene, 5, 0.8)} tex={'1+6'} />
    </>
  );
};

// ============================================================ sol1-one
export const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4] = [1, 2, 3, 4].map((i) => L(scene, i, 0));
  const g = LW;
  const style = tileStyle(f, [
    [NO_M, -99, 'gray'],
    [['MMM', ...TWO_M], -99, 'green'],
    [ONE_BAD, L(scene, 1, 0.55), 'gray'],
    ...pairRules(l3 + 10, [[['MLR', 'MRL'], 'pink'], [['LMR', 'RML'], 'blue'], [['LRM', 'RLM'], 'gold']], 'green', 52),
  ]);
  const fade = 1 - ease(f, L(scene, 4, 0.45), 12);
  return (
    <>
      <Svg>
        <Wire g={g} />
        <Flock g={g} ps={[0.1, 0.24, 0.5]} from={l1} to={L(scene, 1, 0.5)} s={80} mark={{ i: 1, at: L(scene, 1, 0.22), ok: false }} />
        <Flock g={g} ps={[0.5, 0.76, 0.9]} from={L(scene, 1, 0.5)} to={l2} s={80} mark={{ i: 1, at: L(scene, 1, 0.72), ok: false }} />
        <Flock g={g} ps={[0.12, 0.42, 0.8]} from={l2} to={l4} s={80} mark={{ i: 1, at: L(scene, 2, 0.4), ok: true }} />
      </Svg>
      <PartLabels g={g} start={0} />
      <Lbl x={70} y={290} w={830} size={48} color={C.violet} start={0} end={l1}>1 in the middle part</Lbl>
      <Lbl x={70} y={290} w={830} size={48} color={C.red} start={l1} end={l2}>the other two: same side</Lbl>
      <Lbl x={70} y={290} w={830} size={48} color={C.green} start={l2} end={l3}>the other two: opposite sides</Lbl>
      <TexAt x={480} y={215} w={820} size={72} start={L(scene, 3, 0.1)} end={l4} tex={'3\\times2=6'} />
      <div style={{ opacity: fade }}>
        <Board x={960} y={110} style={style} />
        <Tally x={960} y={590} start={-99} pulse={[NEVER, 0]} vals={[[-99, '0 cases'], [L(scene, 3, 0.85), '6 cases'], [-99, '6 cases'], [-99, '1 case']]} />
        <TexAt x={980} y={738} w={600} align="left" size={64} start={-99} end={L(scene, 3, 0.85)} tex={'1+6'} />
        <TexAt x={980} y={738} w={600} align="left" size={64} start={L(scene, 3, 0.85)} end={L(scene, 4, 0.2)} tex={'1+6+6'} />
      </div>
      <TexAt x={980} y={738} w={600} align="left" size={64} start={L(scene, 4, 0.15)} end={L(scene, 4, 0.45)} tex={'1+6+6=13'} />
      <TexAt x={1400} y={250} w={900} size={84} start={L(scene, 4, 0.45) + 12} tex={'1+6+6=13'} />
      <TexAt x={1400} y={400} w={500} size={140} start={L(scene, 4, 0.6)} color={C.green} tex={'\\dfrac{13}{27}'} />
      <Answer x={1720} y={560} value="C" start={L(scene, 4, 0.9)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-left
export const Sol2Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4] = [1, 2, 3, 4].map((i) => L(scene, i, 0));
  const A: WireGeo = { ...LW, y: 470 };
  const B: WireGeo = { ...LW, y: 800 };
  const style = tileStyle(f, [
    ...pairRules(l3 + 14, [[['MLL', 'RLL'], 'pink'], [['LML', 'LRL'], 'blue'], [['LLM', 'LLR'], 'gold']], 'red', 52),
    [['LLL'], L(scene, 4, 0.2), 'red'],
  ]);
  return (
    <>
      <Svg>
        <Wire g={A} glow={[win(f, l1), 0, 0]} h={120} />
        <Flock g={A} ps={[0.08, 0.22, 0.6]} from={l1} s={70} nums={l2} mark={{ i: 1, at: L(scene, 1, 0.6) }} to={l4} />
        <Flock g={A} ps={[0.06, 0.17, 0.28]} from={l4} s={70} mark={{ i: 1, at: L(scene, 4, 0.2) }} />
        <g opacity={win(f, l2, l3)}>
          <Wire g={B} h={120} />
        </g>
        <Flock g={B} ps={[0.2, 0.76, 0.92]} from={l2 + 30} to={l3} s={70} nums={l2 + 40} mark={{ i: 1, at: L(scene, 2, 0.65) }} />
      </Svg>
      <PartLabels g={A} start={0} size={44} />
      <Card x={70} y={130} w={830} size={44} border={C.red} start={l1}>at least 2 birds in the left part</Card>
      <TexAt x={1400} y={540} w={880} size={64} start={0} tex={'\\text{all cases}-\\text{bad cases}'} />
      <TexAt x={1400} y={640} w={880} size={72} start={l3 + 40} end={L(scene, 4, 0.3)} tex={'3\\times2=6'} />
      <TexAt x={1400} y={640} w={880} size={72} start={L(scene, 4, 0.5)} tex={'6+1=7'} color={C.red} />
      <Board x={960} y={110} style={style} />
    </>
  );
};

// ============================================================ sol2-mirror
export const Sol2Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3] = [1, 2, 3].map((i) => L(scene, i, 0));
  const A: WireGeo = { ...LW, y: 470 };
  const p = ease(f, 6, 36);
  const sx = Math.cos(Math.PI * p);
  const style = tileStyle(f, [
    [BAD_L, -99, 'red'],
    [BAD_R, L(scene, 0, 0.6), 'red'],
    [GOOD, l2 + 10, 'green'],
  ]);
  return (
    <>
      <Svg>
        <Flip cx={A.x0 + A.len / 2} sx={sx}>
          <Wire g={A} glow={[1, 0, 0]} h={120} />
          <Flock g={A} ps={[0.08, 0.22, 0.6]} from={-30} drop={false} s={70} />
        </Flip>
      </Svg>
      <PartLabels g={A} start={0} size={44} />
      <Lbl x={70} y={150} w={830} size={56} color={C.red} start={L(scene, 0, 0.6)}>right: 7</Lbl>
      <TexAt x={1400} y={540} w={880} size={80} start={l1 + 20} end={l2} tex={'7+7=14'} color={C.red} />
      <Chip x={1180} y={650} color={C.red} size={48} start={L(scene, 1, 0.55)} end={l2}>never both</Chip>
      <TexAt x={1200} y={505} w={800} size={72} start={l2 + 6} end={l3} tex={'27-14=13'} />
      <TexAt x={1200} y={615} w={800} size={88} start={L(scene, 2, 0.5)} end={l3} color={C.green} tex={'\\dfrac{13}{27}'} />
      {f < l3 && <Answer x={1700} y={680} value="✓" start={L(scene, 2, 0.9)} chime={CHIME} />}
      <Board x={960} y={110} style={style} />
      <Card x={960} y={620} w={880} size={52} border={C.primary} start={l3}>Two matching ends? Count one, then double it.</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4, l5, l6] = [1, 2, 3, 4, 5, 6].map((i) => L(scene, i, 0));
  const g = LW;
  const h = win(f, l4, l5);
  const HB = [0, 0.5, 1];
  const bars: [string, number, string][] = [['left', 7, C.violet], ['middle', 13, C.green], ['right', 7, C.violet]];
  return (
    <>
      <Choices5 x={960} y={120} size={48} w={900} gap={12} bad={(i) => [l1, l3, NEVER, l4, l6][i]} light={(i) => (i === 1 ? l2 : NEVER)} dim />
      <Svg>
        <Wire g={g} glow={[win(f, l1, l2), 0, 0]} cutO={1 - h} tintO={1 - h} />
        <Wire g={g} bounds={HB} cols={[C.violet, C.violet]} base={[0.15, 0.25]} cutO={h} tintO={h} />
        <Flock g={g} ps={[0.5]} cols={[PINK]} from={l2 + 6} to={l3} s={80} />
        {[0, 1, 2].map((i) => <Arr key={i} a={[px(g, 0.5), g.y - 300]} b={[px(g, (THIRDS[i] + THIRDS[i + 1]) / 2), g.y - 165]} bend={20} o={win(f, l2 + 20 + i * 8, l3)} />)}
        <Flock g={g} ps={[0.12, 0.42, 0.8]} from={l3} to={l4} s={80} mark={{ i: 1, at: l3 + 60 }} />
        <g opacity={1 - ease(f, l6, 8)}><MkS cx={px(g, 0.5)} cy={g.y - 70} ok={false} start={l5 + 40} size={80} /></g>
      </Svg>
      <PartLabels g={g} start={0} end={l4} />
      <PartLabels g={g} names={['half', 'half']} bounds={HB} start={l4} end={l5} />
      <PartLabels g={g} start={l5} />
      <TexAt x={207} y={265} w={300} size={70} start={l1 + 10} end={l2} tex={'\\dfrac{7}{27}'} />
      <Lbl x={480} y={300} w={820} align="center" size={52} color={C.red} start={l1 + 30} end={l2}>middle part?</Lbl>
      <Card x={960} y={400} w={880} size={48} border={C.green} start={l2 + 12} end={l3}>one bird, picked BEFORE it lands: 1/3 ✓</Card>
      <Lbl x={960} y={380} w={880} size={44} color={C.muted} start={l3 + 40} end={l4}>the middle bird's part (out of 27)</Lbl>
      {bars.map(([n, v, col], i) => (
        <BarRow key={n} y={440 + i * 88} name={n} v={v} col={col} start={l3 + 60 + i * 14} end={l4} />
      ))}
      <TexAt x={275} y={240} w={300} size={70} start={l4 + 14} end={l5} tex={'\\dfrac{1}{2}'} />
      <TexAt x={685} y={240} w={300} size={70} start={l4 + 20} end={l5} tex={'\\dfrac{1}{2}'} />
      <Lbl x={480} y={300} w={820} align="center" size={52} color={C.red} start={l5 + 20} end={l6}>thirds, not halves</Lbl>
      <TexAt x={1250} y={440} w={800} size={80} start={l6 + 10} tex={'27-7=20'} />
      <DashSlot x={1560} y={420} start={L(scene, 6, 0.6)} />
    </>
  );
};

const BarRow: React.FC<{ y: number; name: string; v: number; col: string; start: number; end: number }> = ({ y, name, v, col, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const e = ease(f, start, 20);
  return (
    <div style={{ position: 'absolute', left: 0, top: y, opacity: o }}>
      <div style={{ position: 'absolute', left: 960, top: 0, width: 190, fontSize: 48, fontWeight: 800, lineHeight: '70px' }}>{name}</div>
      <div style={{ position: 'absolute', left: 1160, top: 8, width: v * 24 * e, height: 54, borderRadius: 14, background: col, opacity: 0.85 }} />
      <div style={{ position: 'absolute', left: 1160 + v * 24 + 20, top: 0, fontSize: 56, fontWeight: 900, lineHeight: '70px', color: col }}>{v}</div>
    </div>
  );
};

const DashSlot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 230, height: 100, boxSizing: 'border-box', border: `6px dashed ${C.red}`, borderRadius: 20, opacity: o, color: C.red, fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '86px' }}>
      − 7 ?
    </div>
  );
};

// ============================================================ variant-q / try2
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = AG;
  const [l1, l2] = [1, 2].map((i) => L(scene, i, 0));
  const gl = win(f, l2);
  return (
    <>
      <Svg>
        <Wire g={g} bounds={QUARTERS} cols={QCOLS} base={[0.15, 0.15, 0.15, 0.15]} glow={[0, gl, gl, 0]} cutO={ease(f, L(scene, 0, 0.3), 14)} tintO={ease(f, L(scene, 0, 0.3), 14)} />
        <Flock g={g} ps={[0.1, 0.38, 0.7]} from={l1} s={90} />
      </Svg>
      <PartLabels g={g} bounds={QUARTERS} names={['1', '2', '3', '4']} start={L(scene, 0, 0.4)} size={56} color={C.ink} />
      <Lbl x={960} y={250} w={1700} align="center" size={56} color={C.violet} start={l2}>P(middle bird in part 2 or 3) = ?</Lbl>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const g: WireGeo = { ...AG, y: 250 };
  return (
    <>
      <Svg>
        <Wire g={g} bounds={QUARTERS} cols={QCOLS} base={[0.15, 0.15, 0.15, 0.15]} glow={[0, 1, 1, 0]} h={110} />
        <Flock g={g} ps={[0.1, 0.38, 0.7]} from={0} drop={false} s={80} />
      </Svg>
      <PartLabels g={g} bounds={QUARTERS} names={['1', '2', '3', '4']} start={0} size={48} color={C.ink} />
      <Lbl x={960} y={50} w={1700} align="center" size={56} color={C.violet} start={0}>P(middle bird in part 2 or 3) = ?</Lbl>
      <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
    </>
  );
};

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = AG;
  const [l1, l2, l3, l4, l5, l6] = [1, 2, 3, 4, 5, 6].map((i) => L(scene, i, 0));
  const flipP = ease(f, l4 + 4, 34);
  const sx = Math.cos(Math.PI * flipP);
  const red1 = win(f, l1, l4 + 4) + 0 * flipP;
  const redA = f < l4 ? win(f, l1, l5) : 1 - flipP;
  const redB = f < l4 ? 0 : flipP;
  const green = win(f, l5);
  void red1;
  return (
    <>
      <Svg>
        <Wire g={g} bounds={QUARTERS} cols={[C.red, C.primary, C.primary, C.red]} base={[0.1, 0.1, 0.1, 0.1]} glow={[redA * (1 - win(f, l5)), green, green, redB * (1 - win(f, l5))]} />
        <Flock g={g} ps={[0.08, 0.18, 0.6]} from={l1} to={l3} s={90} mark={{ i: 1, at: L(scene, 1, 0.5) }} />
        {[0.375, 0.625, 0.875].map((c, i) => <Arr key={c} a={[px(g, 0.6), g.y - 235]} b={[px(g, c), g.y - 150]} bend={30} o={win(f, l2 + 30 + i * 10, l3)} />)}
        <Flip cx={g.x0 + g.len / 2} sx={sx}>
          <Flock g={g} ps={[0.05, 0.13, 0.21]} from={l3} to={l5} s={90} />
        </Flip>
      </Svg>
      <PartLabels g={g} bounds={QUARTERS} names={['1', '2', '3', '4']} start={0} size={56} color={C.ink} />
      <TexAt x={960} y={120} w={1500} size={80} start={L(scene, 0, 0.35)} end={l6} tex={'4\\times4\\times4=64'} />
      <Lbl x={960} y={235} w={1500} align="center" size={48} color={C.red} start={l1} end={l5}>bad on the left: at least 2 birds in part 1</Lbl>
      <TexAt x={640} y={310} w={1000} size={72} start={L(scene, 2, 0.6)} end={l3} tex={'3\\times3=9'} />
      <TexAt x={640} y={310} w={1000} size={72} start={L(scene, 3, 0.5)} end={l4} tex={'9+1=10'} />
      <TexAt x={640} y={310} w={1000} size={72} start={L(scene, 4, 0.5)} end={l5} tex={'10+10=20'} />
      <TexAt x={640} y={310} w={1000} size={72} start={L(scene, 5, 0.4)} end={l6} color={C.green} tex={'64-20=44'} />
      <TexAt x={960} y={130} w={1200} size={84} start={L(scene, 6, 0.1)} color={C.green} tex={'\\dfrac{44}{64}=\\dfrac{11}{16}'} />
      <Lbl x={960} y={370} w={1200} align="center" size={44} color={C.muted} start={L(scene, 6, 0.3)}>divide top and bottom by 4</Lbl>
      <Answer x={1640} y={330} value="✓" start={L(scene, 6, 0.92)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = AG;
  const [l1, l2] = [1, 2].map((i) => L(scene, i, 0));
  return (
    <>
      <Svg>
        <Wire g={g} glow={[win(f, 0, l2), 0, 0]} />
        <Flock g={g} ps={[0.1, 0.24, 0.62]} from={0} s={90} mark={{ i: 1, at: L(scene, 0, 0.5) }} />
      </Svg>
      <PartLabels g={g} start={0} />
      <Lbl x={960} y={250} w={1500} align="center" size={56} color={C.violet} start={L(scene, 0, 0.45)} end={l1}>at least 2 birds in the left part</Lbl>
      <Lbl x={960} y={150} w={1500} align="center" size={56} color={C.muted} start={l1}>all − 2 × one end</Lbl>
      <TexAt x={960} y={250} w={1500} size={96} start={l1 + 20} tex={'27-2\\times7=13'} />
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
