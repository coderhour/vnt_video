import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Counter, Frm, Grid, Rc, Sg, X, Y, lerp, st, type G, BL, VI, AM, GR, TL } from './g';
import { Chime, Eq, Lbl, Say, Tag, cl, tb, tt, tv, tg } from './parts';

const GC: G = { cols: 8, rows: 8, cell: 80, x: 160, y: 130 };
export const GRID3: G = { cols: 3, rows: 3, cell: 160, x: 200, y: 200 };

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slam = pop(f, at(scene, 0, 0.74));
  const dim = ease(f, at(scene, 0, 0.74), 10);
  return (
    <>
      <Stage>
        <Grid g={GC} board draw={ease(f, 0, 6)} />
        <Rc g={GC} c0={1} r0={1} c1={3} r1={3} color={AM} fill={AM} fo={0.2} w={9} o={ease(f, at(scene, 0, 0.45), 10)} />
        <Rc g={GC} c0={4} r0={3} c1={7} r1={6} color={AM} fill={AM} fo={0.2} w={9} o={ease(f, at(scene, 0, 0.55), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 250, opacity: 1 - 0.65 * dim, ...{} }}>
        <div style={{ fontSize: 150, fontWeight: 900, color: C.ink, lineHeight: 1 }}>64</div>
        <div style={{ fontSize: 54, fontWeight: 800, color: C.muted }}>little squares</div>
      </div>
      {slam > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 520, fontSize: 190, fontWeight: 900, color: GR, lineHeight: 1, transform: `scale(${slam})`, transformOrigin: '0 50%' }}>204</div>
      )}
      <Chime at={at(scene, 0, 0.93)} />
    </>
  );
};

export const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 22);
  const g: G = { cols: 8, rows: 8, cell: lerp(80, 48, m), x: lerp(160, 120, m), y: lerp(130, 360, m) };
  return (
    <>
      <Stage>
        <Grid g={g} board />
      </Stage>
      <div style={{ position: 'absolute', left: 60, width: 1800, top: 125, textAlign: 'center', fontSize: 100, fontWeight: 900, opacity: ease(f, 10, 14), transform: `translateY(${(1 - ease(f, 10, 14)) * 20}px)` }}>
        Squares <span style={{ color: AM }}>&amp;</span> Rectangles <span style={{ color: C.muted }}>in a Grid</span>
      </div>
      <Frm x={740} y={430} color={GR} start={at(scene, 1, 0.1)} size={64}>rectangles</Frm>
      <Frm x={1190} y={430} color={AM} start={at(scene, 1, 0.3)} size={64}>squares</Frm>
      <Tag x={900} y={600} start={at(scene, 1, 0.5)} color={C.violet} size={52}>AMC 8</Tag>
    </>
  );
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GRID3;
  const a = ease(f, at(scene, 0, 0.1), 16);
  const sidesV = ease(f, at(scene, 0, 0.5), 12);
  const sidesH = ease(f, at(scene, 1, 0.1), 12);
  const e1 = ease(f, at(scene, 0, 0.62), 22);
  const e2 = ease(f, at(scene, 1, 0.25), 22);
  const [x0, x1, y0, y1] = [X(g, 1), X(g, 3), Y(g, 1), Y(g, 2)];
  return (
    <>
      <Stage>
        <Grid g={g} />
        <Rc g={g} c0={1} r0={1} c1={3} r1={2} color={GR} fill={GR} fo={0.25} w={4} o={a} />
        {/* vertical sides, extending into full lines */}
        <Sg a={[x0, lerp(y0, Y(g, 0), e1)]} b={[x0, lerp(y1, Y(g, 3), e1)]} color={BL} o={sidesV} />
        <Sg a={[x1, lerp(y0, Y(g, 0), e1)]} b={[x1, lerp(y1, Y(g, 3), e1)]} color={BL} o={sidesV} />
        {/* horizontal sides, extending left into full lines */}
        <Sg a={[lerp(x0, X(g, 0), e2), y0]} b={[x1, y0]} color={VI} o={sidesH} />
        <Sg a={[lerp(x0, X(g, 0), e2), y1]} b={[x1, y1]} color={VI} o={sidesH} />
      </Stage>
      <Frm x={1000} y={230} color={BL} start={at(scene, 0, 0.75)} size={54}>2 vertical lines</Frm>
      <Frm x={1000} y={360} color={VI} start={at(scene, 1, 0.4)} size={54}>2 horizontal lines</Frm>
      <div style={{ position: 'absolute', left: 940, top: 540, display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800, opacity: ease(f, at(scene, 2, 0.45), 12) }}>
        <span style={{ color: BL }}>pick 2 vertical</span>
        <span>×</span>
        <span style={{ color: VI }}>pick 2 horizontal</span>
      </div>
      <div style={{ position: 'absolute', left: 940, top: 625, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, opacity: ease(f, at(scene, 2, 0.75), 12) }}>
        <span>=</span>
        <span style={{ color: GR }}>1 rectangle</span>
      </div>
    </>
  );
};

/** The Rectangle card, built term by term. Columns: [tex, label?, labelColor?]. */
export const RectCard: React.FC<{ x: number; y: number; size?: number; shows: number[]; labels?: boolean; stack?: boolean }> = ({ x, y, size = 72, shows, labels = true, stack = false }) => {
  const cols = [
    { tex: '\\text{rectangles} =', lab: '' },
    { tex: `\\dfrac{(${cl('#3c83f6', 'm')}+1)\\,${cl('#3c83f6', 'm')}}{2}`, lab: 'pairs of vertical lines', col: BL },
    { tex: '\\times', lab: '' },
    { tex: `\\dfrac{(${cl('#7b61ff', 'n')}+1)\\,${cl('#7b61ff', 'n')}}{2}`, lab: 'pairs of horizontal lines', col: VI },
  ];
  const col = (c: (typeof cols)[number], i: number) => (
    <div key={i} style={{ position: 'relative', opacity: shows[i], transform: `translateY(${(1 - shows[i]) * 20}px)` }}>
      <Tex tex={c.tex} size={size} />
      {labels && c.lab && (
        <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', fontSize: 38, fontWeight: 800, color: c.col, marginTop: -4 }}>{c.lab}</div>
      )}
    </div>
  );
  return stack ? (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
      {col(cols[0], 0)}
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 14, marginLeft: 20 }}>{cols.slice(1).map((c, i) => col(c, i + 1))}</div>
    </div>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>{cols.map(col)}</div>
  );
};

export const PairsCard: React.FC<{ x: number; y: number; size?: number; o?: number }> = ({ x, y, size = 60, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={`\\text{pairs from } ${tt('L')} \\text{ lines} = \\dfrac{${tt('L')}\\,(${tt('L')}-1)}{2}`} size={size} />
    </div>
  );

export const SquareCard: React.FC<{ x: number; y: number; size?: number; o?: number; stack?: boolean }> = ({ x, y, size = 56, o = 1, stack = false }) => {
  if (o <= 0) return null;
  const a = `${cl('#f59f0a', 'k')}\\times${cl('#f59f0a', 'k')}\\text{ squares} =`;
  const b = `(${cl('#3c83f6', 'm')}-${cl('#f59f0a', 'k')}+1)\\times(${cl('#7b61ff', 'n')}-${cl('#f59f0a', 'k')}+1)`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o }}>
      {stack ? (
        <>
          <Tex tex={a} size={size} />
          <div style={{ marginLeft: 40 }}>
            <Tex tex={b} size={size} />
          </div>
        </>
      ) : (
        <Tex tex={`${a} ${b}`} size={size} />
      )}
    </div>
  );
};

export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, 0, 22);
  const g: G = { cols: 3, rows: 3, cell: lerp(160, 110, sh), x: lerp(200, 160, sh), y: lerp(200, 230, sh) };
  const L1 = (t: number) => at(scene, 0, t);
  const pv = st(f, L1(0.4), L1(0.55), 5);
  const ph = st(f, L1(0.7), L1(0.85), 5);
  const labs = ease(f, at(scene, 4, 0.0), 14);
  const showFig = 1;
  const rowsO = 1 - ease(f, at(scene, 2, 0), 10);
  const a2 = at(scene, 1, 0);
  // L3 diagram: 5 teal ticks, arcs from the first
  const tx = (i: number) => 1000 + 130 * i;
  const ty = 680;
  const arcs = [1, 2, 3, 4].map((i) => ease(f, at(scene, 2, 0.2 + 0.1 * i), 14));
  const twice = ease(f, at(scene, 2, 0.65), 12);
  const diagO = (1 - ease(f, at(scene, 3, 0), 10)) * ease(f, at(scene, 2, 0), 8);
  const l5 = at(scene, 4, 0);
  const l6 = at(scene, 5, 0);
  const fadeL5 = 1 - ease(f, l6, 10);
  const shows = [0, 1, 2, 3].map((i) => ease(f, at(scene, 5, 0.04 + 0.1 * i), 12));
  return (
    <>
      <Stage>
        <Grid
          g={g}
          v={(i) => (pv > 0 ? { c: BL, w: 10, o: pv } : at(scene, 4, 0) <= f ? undefined : undefined)}
          h={(j) => (ph > 0 ? { c: VI, w: 10, o: ph } : undefined)}
          labV={(i) => labs * ease(f, at(scene, 4, 0.1 + 0.05 * i), 8)}
          labH={(j) => labs * ease(f, at(scene, 4, 0.1 + 0.05 * j), 8)}
          o={showFig}
        />
        {/* L3 teal tick diagram */}
        <g opacity={diagO}>
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={tx(i)} y1={ty - 40} x2={tx(i)} y2={ty + 40} stroke={TL} strokeWidth={10} strokeLinecap="round" />
          ))}
          {[1, 2, 3, 4].map((i) => {
            const mx = (tx(0) + tx(i)) / 2;
            const h = 36 * i + 30;
            return <path key={i} d={`M ${tx(0)} ${ty - 44} Q ${mx} ${ty - 44 - h * 2} ${tx(i)} ${ty - 44}`} fill="none" stroke={TL} strokeWidth={6} opacity={arcs[i - 1]} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arcs[i - 1]} />;
          })}
          {/* the pair (tick 0, tick 2) highlighted from both ends */}
          <path d={`M ${tx(0)} ${ty - 44} Q ${(tx(0) + tx(2)) / 2} ${ty - 44 - 204} ${tx(2)} ${ty - 44}`} fill="none" stroke={AM} strokeWidth={12} opacity={twice} />
        </g>
      </Stage>
      {/* braces */}
      <Say x={325} y={590} start={L1(0.0)} w={540} size={46} color={BL} align="center">m{labs > 0.3 ? ' = 3' : ''} squares across</Say>
      <Say x={510} y={380} start={L1(0.12)} w={330} size={46} color={VI}>n{labs > 0.3 ? ' = 3' : ''}<br />squares down</Say>
      <Eq x={940} y={330} start={L1(0.38)} tex={`${tb('m')}+1\\text{ vertical lines}`} size={58} out={at(scene, 2, 0)} />
      <Eq x={940} y={420} start={L1(0.68)} tex={`${tv('n')}+1\\text{ horizontal lines}`} size={58} out={at(scene, 2, 0)} />
      <Tag x={940} y={540} start={L1(0.9)} color={C.violet} size={44} out={at(scene, 2, 0)}>one more line than squares</Tag>
      <div style={{ opacity: 1 - ease(f, l5, 10) }}>
        <PairsCard x={900} y={150} o={ease(f, a2 + 4, 14)} />
      </div>
      {/* L3 labels */}
      <Say x={1480} y={420} start={at(scene, 2, 0.62)} out={at(scene, 3, 0)} size={44} color={AM} w={420}>counted twice</Say>
      <Eq x={900} y={305} start={at(scene, 2, 0.62)} out={at(scene, 3, 0)} tex={`${tt('L')} \\times (${tt('L')}-1)`} size={64} />
      <Eq x={1370} y={301} start={at(scene, 2, 0.78)} out={at(scene, 3, 0)} tex={`\\div 2`} size={72} color={AM} />
      {/* L4 conditions */}
      <Tag x={900} y={400} start={at(scene, 3, 0.15)} color={C.violet} size={46} out={at(scene, 4, 0)}>full grid, no squares missing</Tag>
      <Tag x={900} y={510} start={at(scene, 3, 0.6)} color={GR} size={46} out={at(scene, 4, 0)}>squares count as rectangles</Tag>
      {/* L5 */}
      <div style={{ opacity: fadeL5 }}>
        <Eq x={900} y={300} start={at(scene, 4, 0.35)} tex={`\\dfrac{4\\times 3}{2} = 6`} size={72} />
        <Frm x={900} y={500} color={BL} start={at(scene, 4, 0.55)} size={50}>6 pairs across</Frm>
        <Frm x={900} y={590} color={VI} start={at(scene, 4, 0.75)} size={50}>6 pairs down</Frm>
      </div>
      {/* L6 */}
      <RectCard x={900} y={130} shows={shows} stack />
      <Eq x={900} y={500} start={at(scene, 5, 0.6)} tex={`${tb('6')} \\times ${tv('6')} = ${tg('36')}`} size={96} />
      <Chime at={at(scene, 5, 0.95)} />
    </>
  );
};
