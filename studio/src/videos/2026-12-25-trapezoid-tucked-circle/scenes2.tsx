import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Base, bottom, Incircle, RX, left, right, top } from './scenes1';
import { BLUC, Chime, Chip, Circ, Dot, endOf, Fig, GRN, ID, INK, L, Lbl, MAIN, mkGeo, ORGC, Poly, RA, RED, Row, Seg, T, Ticks, Tri, Tx, VIO, AMB, win, off, mid, cen, lp, GREY, type Pt } from './parts';

export const tb = (s: string) => T`{\color{#3c83f6}${s}}`;
export const to = (s: string) => T`{\color{#f2780c}${s}}`;

const Bar: React.FC<{ x: number; y: number; w: number; h?: number; color: string; start: number; end?: number; text?: string; fs?: number }> = ({ x, y, w, h = 64, color, start, end, text, fs = 46 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * k, height: h, background: color, borderRadius: 12, opacity: o, border: '4px solid #fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: fs, fontWeight: 900, overflow: 'hidden', whiteSpace: 'nowrap' }}>{text}</div>
  );
};

/** Label for a square side: pushed away from the square's centre. */
const away = (a: Pt, b: Pt, c: Pt, d = 36): Pt => {
  const m = lp(a, b, 0.5);
  const dx = m[0] - c[0], dy = m[1] - c[1], n = Math.hypot(dx, dy);
  return [m[0] + (dx / n) * d, m[1] + (dy / n) * d];
};

// ============================================================ sol1-tangents
export const Tangents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, L(scene, 0, 0.1), 40);
  const g = mkGeo(12, 18, 3, 36 + 14 * z, 320 - 220 * z, 740 - 20 * z);
  const sq = cen(g.E, g.TD, g.I, g.TC);
  const PU = 32, X0 = 1100, w = (u: number) => u * PU;
  const blue = g.de - 3, orange = g.ce - 3;
  const s4 = L(scene, 4, 0), s5 = L(scene, 5, 0);
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Tri p={bottom(g)} color={GRN} fo={0.14} stroke={INK} sw={7} start={-99} />
            <g opacity={1 - z}>
              <Poly u={1} p={[g.A, g.B, g.C, g.D]} stroke={INK} sw={7} start={-99} />
              <Seg u={1} a={g.A} b={g.C} color={INK} w={6} start={-99} />
              <Seg u={1} a={g.B} b={g.D} color={INK} w={6} start={-99} />
            </g>
            <Circ c={g.I} r={g.R} start={-99} />
            <Dot u={1} p={g.E} start={-99} />
            <RA c={g.E} a={g.D} b={g.C} start={-99} s={28} />
            <Tx u={1} p={off(g.D, -34, 30)} t="D" start={-99} />
            <Tx u={1} p={off(g.C, 34, 30)} t="C" start={-99} />
            <Tx u={1} p={off(g.E, -36, 0)} t="E" start={-99} />
            {/* L1: blue pieces from D */}
            <Seg u={1} a={g.D} b={g.I} color="#9aa1b2" w={6} dash start={L(scene, 1, 0.05)} />
            <Seg u={1} a={g.D} b={g.TD} color={BLUC} w={16} start={L(scene, 1, 0.35)} dur={12} />
            <Seg u={1} a={g.D} b={g.TB} color={BLUC} w={16} start={L(scene, 1, 0.5)} dur={12} />
            <Ticks u={1} a={g.D} b={g.TD} at={[0.5]} start={L(scene, 1, 0.7)} color={BLUC} />
            <Ticks u={1} a={g.D} b={g.TB} at={[0.5]} start={L(scene, 1, 0.7)} color={BLUC} />
            {/* L2: orange pieces from C */}
            <Seg u={1} a={g.C} b={g.I} color="#9aa1b2" w={6} dash start={L(scene, 2, 0.05)} />
            <Seg u={1} a={g.C} b={g.TB} color={ORGC} w={16} start={L(scene, 2, 0.35)} dur={12} />
            <Seg u={1} a={g.C} b={g.TC} color={ORGC} w={16} start={L(scene, 2, 0.5)} dur={12} />
            <Ticks u={1} a={g.C} b={g.TB} at={[0.5]} start={L(scene, 2, 0.7)} color={ORGC} n={2} />
            <Ticks u={1} a={g.C} b={g.TC} at={[0.5]} start={L(scene, 2, 0.7)} color={ORGC} n={2} />
            {[g.TB, g.TD, g.TC].map((p, i) => <Dot key={i} u={1} p={p} r={8} color={INK} start={L(scene, 1, 0.3)} />)}
            {/* L3: radii, right angles, the 3 x 3 square */}
            <Poly u={1} p={[g.E, g.TD, g.I, g.TC]} fill={AMB} fo={0.3} start={L(scene, 3, 0.5)} />
            <Seg u={1} a={g.I} b={g.TD} color={INK} w={7} start={L(scene, 3, 0.05)} dur={12} />
            <Seg u={1} a={g.I} b={g.TC} color={INK} w={7} start={L(scene, 3, 0.15)} dur={12} />
            <RA c={g.TD} a={g.I} b={g.E} start={L(scene, 3, 0.3)} s={22} />
            <RA c={g.TC} a={g.I} b={g.E} start={L(scene, 3, 0.4)} s={22} />
            {([[g.E, g.TD], [g.E, g.TC], [g.I, g.TD], [g.I, g.TC]] as [Pt, Pt][]).map(([a, b], i) => (
              <Tx key={i} u={1} p={away(a, b, sq, 34)} t="3" size={52} start={L(scene, 3, 0.55 + 0.1 * i)} />
            ))}
          </>
        )}
      </Fig>
      {/* panel */}
      <Bar x={X0} y={130} w={w(blue)} color={BLUC} start={s4 + 6} text="" />
      <Bar x={X0 + w(blue)} y={130} w={w(orange)} color={ORGC} start={s4 + 12} />
      <Lbl x={X0} y={206} start={s4 + 30} size={44} color={INK}>CD = 18</Lbl>
      <Row x={X0} y={270} start={L(scene, 4, 0.55)} end={s5} tex={T`${tb('\\text{blue}')} + ${to('\\text{orange}')} = 18`} size={58} />
      <Row x={X0} y={270} start={L(scene, 5, 0.05)} tex={T`DE = ${tb('\\text{blue}')} + 3`} size={58} />
      <Row x={X0} y={350} start={L(scene, 5, 0.2)} tex={T`CE = ${to('\\text{orange}')} + 3`} size={58} />
      <Bar x={X0} y={460} w={w(blue)} color={BLUC} start={L(scene, 5, 0.38)} />
      <Bar x={X0 + w(blue)} y={460} w={w(orange)} color={ORGC} start={L(scene, 5, 0.42)} />
      <Bar x={X0 + w(18)} y={460} w={w(3)} color={GRN} start={L(scene, 5, 0.5)} text="3" />
      <Bar x={X0 + w(21)} y={460} w={w(3)} color={GRN} start={L(scene, 5, 0.56)} text="3" />
      <Lbl x={X0 + w(9) - 40} y={530} start={L(scene, 5, 0.6)} size={48}>18</Lbl>
      <Lbl x={X0 + w(19.5) - 40} y={530} start={L(scene, 5, 0.6)} size={48}>3 + 3</Lbl>
      <Row x={X0} y={600} start={L(scene, 5, 0.7)} tex={T`18 + 6 = 24`} size={64} />
      <Chip x={X0} y={710} start={L(scene, 5, 0.82)} color={GRN} size={50}>short sides: 24 together</Chip>
    </>
  );
};

// ============================================================ sol1-area
export const AreaS: SceneComponent = ({ scene }) => {
  const g = mkGeo(12, 18, 3, 50, 100, 720);
  const PU = 18, X0 = 1060, w = (u: number) => u * PU;
  const lab = (a: Pt, b: Pt, c: Pt) => away(a, b, c, 30);
  const col = [GRN, VIO, AMB];
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Tri p={bottom(g)} color={GRN} fo={0} stroke={INK} sw={7} start={-99} />
            <Poly u={1} p={[g.I, g.D, g.C]} fill={GRN} fo={0.32} start={L(scene, 1, 0.05)} />
            <Poly u={1} p={[g.I, g.C, g.E]} fill={VIO} fo={0.32} start={L(scene, 1, 0.2)} />
            <Poly u={1} p={[g.I, g.E, g.D]} fill={AMB} fo={0.32} start={L(scene, 1, 0.35)} />
            <Circ c={g.I} r={g.R} start={-99} fo={0.1} />
            <Dot u={1} p={g.E} start={-99} />
            <RA c={g.E} a={g.D} b={g.C} start={-99} s={28} />
            <Tx u={1} p={off(g.D, -34, 30)} t="D" start={-99} />
            <Tx u={1} p={off(g.C, 34, 30)} t="C" start={-99} />
            <Tx u={1} p={off(g.E, -36, 0)} t="E" start={-99} />
            <Dot u={1} p={g.I} r={8} start={L(scene, 0, 0.4)} />
            {[g.C, g.D, g.E].map((p, i) => <Seg key={i} u={1} a={g.I} b={p} color={INK} w={6} start={L(scene, 0, 0.45 + 0.15 * i)} dur={12} />)}
            {([[g.TB, g.C, g.D], [g.TC, g.I, g.E], [g.TD, g.I, g.E]] as Pt[][]).map(([t], i) => (
              <g key={i}>
                <Seg u={1} a={g.I} b={t} color={RED} w={8} start={L(scene, 1, 0.45 + 0.15 * i)} dur={10} />
                <RA c={t} a={g.I} b={i === 0 ? g.C : i === 1 ? g.E : g.E} start={L(scene, 1, 0.55 + 0.15 * i)} s={20} />
                <Tx u={1} p={lab(g.I, t, g.I)} t="3" size={50} color={RED} start={L(scene, 1, 0.6 + 0.15 * i)} />
              </g>
            ))}
            <Tx u={1} p={g.m(11.2, 1.6)} t="63" size={80} color={INK} start={L(scene, 3, 0.8)} />
          </>
        )}
      </Fig>
      <Bar x={X0} y={170} w={w(18)} color={col[0]} start={L(scene, 2, 0.1)} />
      <Bar x={X0 + w(18)} y={170} w={w(g.ce)} color={col[1]} start={L(scene, 2, 0.3)} />
      <Bar x={X0 + w(18 + g.ce)} y={170} w={w(g.de)} color={col[2]} start={L(scene, 2, 0.45)} />
      <Lbl x={X0 + w(9) - 40} y={246} start={L(scene, 2, 0.55)} size={50}>18</Lbl>
      <Lbl x={X0 + w(30) - 40} y={246} start={L(scene, 2, 0.6)} size={50}>24</Lbl>
      <Row x={X0} y={330} start={L(scene, 2, 0.7)} tex={T`18 + 24 = 42`} size={68} />
      <Row x={X0} y={420} start={L(scene, 3, 0.15)} tex={T`\dfrac12 \times 42 \times 3`} size={68} />
      <Row x={X0} y={600} start={L(scene, 3, 0.55)} tex={T`= 63`} size={76} box="#21c45d" />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};
void [Base, left, right, top, Chime, mid, GREY];
