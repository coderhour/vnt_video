import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { M, O, mid, unit, type G } from './geo';
import { AMBER, At, Circ, Dt, Hl, Ln, NEVER, P2, PURPLE, Pg, QBadge, Svg, type Map2, type XY } from './parts';

export const GRN = 'rgba(12,194,129,0.18)';

/** Outward label spot for a segment a-b of the figure (away from the circle centre), in px offsets. */
export const outward = (a: XY, b: XY, off: number): [number, number] => {
  const m = mid(a, b);
  const u = unit(O, m);
  return [u[0] * off, -u[1] * off];
};

/** The figure: circle, triangle ABC, D with BD and CD, the line AD with E, optional F; labels. Times default to "already there". */
export const Fig: React.FC<{ m: Map2; g?: G; tTri?: number; tD?: number; tAD?: number; tE?: number; tF?: number; t3?: number; t6?: number; l3?: string; l6?: string | null; ink?: string; ad?: [number, number]; off?: number; lsize?: number }> = ({ m, g = M, tTri = -999, tD = -999, tAD = -999, tE = -999, tF = NEVER, t3 = -999, t6 = -999, l3 = '3', l6 = '6', ink = C.ink, ad = [52, -8], off = 50, lsize = 54 }) => {
  const { A, B, C: Cc, D, E, F, R } = g;
  const [x3, y3] = outward(B, D, off);
  const [x6, y6] = outward(D, Cc, off);
  return (
    <>
      <Svg>
        <Pg m={m} pts={[A, B, Cc]} fill={GRN} start={tTri} />
        <Circ m={m} c={O} r={R} color="#9aa3b2" w={6} start={-999} />
        <Ln m={m} a={A} b={B} color={ink} w={7} start={tTri} draw={14} />
        <Ln m={m} a={B} b={Cc} color={ink} w={7} start={tTri + 10} draw={14} />
        <Ln m={m} a={Cc} b={A} color={ink} w={7} start={tTri + 20} draw={14} />
        <Ln m={m} a={B} b={D} color={ink} w={7} start={tD + 4} draw={10} />
        <Ln m={m} a={D} b={Cc} color={ink} w={7} start={tD + 8} draw={10} />
        <Ln m={m} a={A} b={D} color={ink} w={7} start={tAD} draw={18} />
      </Svg>
      <Dt m={m} p={A} color={ink} r={10} start={tTri} ring={false} />
      <Dt m={m} p={B} color={ink} r={10} start={tTri + 10} ring={false} />
      <Dt m={m} p={Cc} color={ink} r={10} start={tTri + 20} ring={false} />
      <Dt m={m} p={D} color={AMBER} r={13} start={tD} />
      <Dt m={m} p={E} color={C.violet} r={12} start={tE} />
      <Dt m={m} p={F} color={AMBER} r={12} start={tF} />
      <At m={m} p={A} dx={ad[0]} dy={ad[1]} start={tTri} size={lsize}>A</At>
      <At m={m} p={B} dx={-46} dy={-6} start={tTri + 10} size={lsize}>B</At>
      <At m={m} p={Cc} dx={46} dy={-6} start={tTri + 20} size={lsize}>C</At>
      <At m={m} p={D} dx={-48} dy={30} start={tD} size={lsize}>D</At>
      <At m={m} p={E} dx={34} dy={32} start={tE} size={lsize}>E</At>
      <At m={m} p={F} dx={42} dy={-20} start={tF} size={lsize}>F</At>
      <At m={m} p={mid(B, D)} dx={x3} dy={y3} start={t3} size={58} color={PURPLE}>{l3}</At>
      {l6 !== null && <At m={m} p={mid(D, Cc)} dx={x6} dy={y6} start={t6} size={58} color={PURPLE}>{l6}</At>}
    </>
  );
};

export const QMark: React.FC<{ p: XY; m: Map2; start: number; dx?: number; dy?: number; color?: string; size?: number; pulse?: boolean }> = ({ p, m, start, dx = 0, dy = 0, color = C.violet, size = 34, pulse }) => {
  const [x, y] = P2(m, p);
  return <Svg><QBadge x={x + dx} y={y + dy} color={color} start={start} size={size} pulse={pulse} /></Svg>;
};

export const CH = ['4', '5', '6', '7', '9'];
export const Choices: React.FC<{ x: number; y: number; w: number; start?: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number }> = ({ x, y, w, start = () => -999, size = 52, gap = 18, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        const p = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${isG ? 1 + 0.08 * Math.sin(g * Math.PI) : 1})`, display: 'flex', alignItems: 'center', background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '4px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900 }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; hl?: number[]; variant?: boolean }> = ({ x, y, w, size, start = -999, hl = [], variant }) => {
  const f = useCurrentFrame();
  const h = (i: number) => hl[i] ?? NEVER;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          <Hl on={h(0)}>Equilateral triangle <b>ABC</b> is inscribed in a circle.</Hl> <Hl on={h(1)}><b>BD = 4</b>, and the whole line <b>AD = 16</b>.</Hl> <Hl on={h(2)}>What is <b>AE</b>?</Hl>
        </>
      ) : (
        <>
          <Hl on={h(0)}>Equilateral triangle <b>ABC</b> is inscribed in a circle.</Hl> <Hl on={h(1)}>Point <b>D</b> is on the arc <b>BC</b> that does not contain <b>A</b>,</Hl> <Hl on={h(2)}>with <b>BD = 3</b> and <b>CD = 6</b>.</Hl> <Hl on={h(3)}>Segment <b>AD</b> meets <b>BC</b> at <b>E</b>. What is <b>AE</b>?</Hl>
        </>
      )}
    </div>
  );
};
void Tex;
