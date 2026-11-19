import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Frm, Grid, Rc, X, Y, lerp, type G, BL, VI, AM, GR } from './g';
import { Chime, Eq, Lbl, Say, Tag, ta, tb, tg, tr, tv } from './parts';
import { PairsCard, RectCard, SquareCard } from './s1';

const GT: G = { cols: 3, rows: 3, cell: 110, x: 160, y: 270 };
const Red: React.FC<{ x: number; y: number; start: number; out?: number }> = ({ x, y, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return o <= 0 ? null : (
    <svg width={60} height={60} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={C.red} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};
const Ok: React.FC<{ x: number; y: number; start: number; out?: number }> = ({ x, y, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return o <= 0 ? null : (
    <svg width={60} height={60} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = GT;
  const vOn = (i: number) => ease(f, L(0, 0.55 + 0.1 * i), 8);
  const out2 = L(2, 0);
  return (
    <>
      <Stage>
        <Grid g={g} v={(i) => (vOn(i) > 0 ? { c: BL, w: 10, o: vOn(i) } : undefined)} />
        <g opacity={ease(f, L(0, 0.15), 12)}>
          <line x1={X(GT, 0)} y1={GT.y - 40} x2={X(GT, 3)} y2={GT.y - 40} stroke={C.muted} strokeWidth={6} />
        </g>
      </Stage>
      <Say x={325} y={165} start={L(0, 0.15)} w={330} size={46} color={C.muted} align="center">3 squares</Say>
      <Say x={1000} y={190} start={L(0, 0.75)} out={out2} size={150} weight={900} color={BL} w={200}>4</Say>
      <Say x={1180} y={250} start={L(0, 0.78)} out={out2} size={50} color={BL} w={500}>vertical lines</Say>
      <Say x={1000} y={400} start={L(0, 0.88)} out={out2} size={50} color={C.red} w={400}><s>3 lines</s></Say>
      <Red x={1260} y={400} start={L(0, 0.9)} out={out2} />
      {/* L2 */}
      <Eq x={900} y={480} start={L(1, 0.3)} out={out2} tex={`${tr('3 \\times 3 = 9')}`} size={72} />
      <Say x={1480} y={505} start={L(1, 0.35)} out={out2} size={46} color={C.red} w={560}>3 lines each way</Say>
      <Red x={1400} y={495} start={L(1, 0.4)} out={out2} />
      <Eq x={900} y={600} start={L(1, 0.7)} out={out2} tex={`${tg('6 \\times 6 = 36')}`} size={80} />
      <Ok x={1400} y={620} start={L(1, 0.8)} out={out2} />
      {/* L3 */}
      <Eq x={900} y={400} start={L(2, 0.25)} tex={`${tr('6 + 6 = 12')}`} size={72} />
      <Red x={1400} y={415} start={L(2, 0.3)} />
      <Eq x={900} y={520} start={L(2, 0.65)} tex={`${tg('6 \\times 6 = 36')}`} size={80} />
      <Ok x={1400} y={540} start={L(2, 0.75)} />
      <Tag x={900} y={650} start={L(2, 0.8)} color={GR} size={46}>every pair across × every pair down</Tag>
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const shows = [0, 1, 2, 3].map((i) => ease(f, L(0, 0.1 + 0.08 * i), 12));
  const ex = [
    { t: '4 by 2 → 30 rectangles', c: GR },
    { t: '4 by 3 → 40 not squares', c: C.violet },
    { t: '6 by 6 → chance 13/63', c: AM },
  ];
  return (
    <>
      <RectCard x={260} y={130} size={72} shows={shows} />
      <PairsCard x={300} y={390} size={52} o={ease(f, L(0, 0.6), 12)} />
      <SquareCard x={300} y={560} stack size={52} o={ease(f, L(1, 0.1), 12)} />
      <Say x={300} y={760} start={L(1, 0.5)} size={46} color={C.muted} w={800}>full grid · squares count too</Say>
      {ex.map((e, i) => (
        <Tag key={i} x={1150} y={400 + 95 * i} start={L(2, 0.35 + 0.18 * i)} color={e.c} size={46}>{e.t}</Tag>
      ))}
      <Tag x={1150} y={710} start={L(2, 0.9)} color={C.violet} size={40}>Count the lines, not the boxes!</Tag>
      <SignOff start={L(3, 0.55)} text="Happy counting!" />
    </>
  );
};
