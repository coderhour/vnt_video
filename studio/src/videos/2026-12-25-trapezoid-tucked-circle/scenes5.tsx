import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Base, Incircle, RX, bottom, left, right, top } from './scenes1';
import { AMB, Chime, Chip, Cross, endOf, Fig, GRN, Hl, ID, INK, L, Lbl, MAIN, mkGeo, OK, Poly, Pulse, RED, Row, Seg, T, TICK, Tri, Tx, VAR, VIO, off, mid, cen, lp, win, ChoicePills, type Pt, type Geo } from './parts';

// ============================================================ traps
type St = 'ok' | 'miss' | 'off';
const Pieces4: React.FC<{ g: Geo; st: [St, St, St, St]; op?: number }> = ({ g, st, op = 1 }) => {
  const polys: [Pt, Pt, Pt][] = [bottom(g), left(g), right(g), top(g)];
  return (
    <g opacity={op}>
      <defs>
        <pattern id="hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="16" stroke={RED} strokeWidth="6" />
        </pattern>
      </defs>
      {polys.map((p, i) => st[i] === 'off' ? null : (
        <polygon key={i} points={p.map((q) => q.join(',')).join(' ')} fill={st[i] === 'ok' ? OK : 'url(#hatch)'} fillOpacity={st[i] === 'ok' ? 0.4 : 0.85} />
      ))}
    </g>
  );
};
const XMark: React.FC<{ p: Pt; start: number }> = ({ p, start }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return <path d={`M${p[0] - 30} ${p[1] + 30} L${p[0] + 30} ${p[1] - 30}`} stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={0.8 * o} />;
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mkGeo(12, 18, 3, 30, 270, 720);
  const h = mkGeo(12, 18, 3, 36, 100, 700);
  const sq = cen(h.E, h.TD, h.I, h.TC);
  const li = f < L(scene, 1, 0) ? 0 : f < L(scene, 2, 0) ? 1 : 2;
  const states: [St, St, St, St][] = [['ok', 'miss', 'miss', 'ok'], ['ok', 'ok', 'miss', 'ok'], ['ok', 'miss', 'ok', 'miss']];
  const fig1 = 1 - ease(f, L(scene, 3, 0), 10);
  const fig2 = ease(f, L(scene, 3, 0.02), 10);
  const s = (i: number) => L(scene, i, 0);
  const e = (i: number) => L(scene, i + 1, 0);
  const PX = 900;
  const card = (i: number, name: string, val: string, sub: string, tex: string, end?: boolean) => (
    <>
      <Chip x={PX} y={110} start={s(i)} end={end ? undefined : e(i)} color={RED} size={64} solid>{name} · {val}</Chip>
      <Lbl x={PX} y={220} start={s(i) + 8} end={end ? undefined : e(i)} size={50} color={RED}>{sub}</Lbl>
      <Row x={PX} y={310} start={s(i) + 20} end={end ? undefined : e(i)} tex={tex} size={72} />
    </>
  );
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <g opacity={fig1}>
              <Pieces4 g={g} st={states[li]} />
              <Base g={g} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} sw={6} />
              <Seg u={1} a={g.B} b={g.D} color={INK} w={13} start={L(scene, 2, 0.15)} end={e(2)} dur={10} />
            </g>
            <g opacity={fig2}>
              <Tri p={bottom(h)} color={GRN} fo={0.12} stroke={INK} sw={7} start={-99} />
              <Incircle g={h} start={-99} fo={0.15} />
              <Poly u={1} p={[h.E, h.TD, h.I, h.TC]} fill={AMB} fo={0.4} start={L(scene, 3, 0.15)} />
              {([[h.E, h.TD], [h.E, h.TC]] as [Pt, Pt][]).map(([a, b], i) => {
                const m = lp(a, b, 0.5);
                const dx = m[0] - sq[0], dy = m[1] - sq[1], n = Math.hypot(dx, dy);
                const p: Pt = [m[0] + (dx / n) * 40, m[1] + (dy / n) * 40];
                return (
                  <g key={i}>
                    <Tx u={1} p={p} t="3" size={56} start={L(scene, 3, 0.3 + 0.1 * i)} />
                    <XMark p={p} start={L(scene, 3, 0.55 + 0.1 * i)} />
                  </g>
                );
              })}
              <Tx u={1} p={off(h.D, -34, 30)} t="D" start={-99} />
              <Tx u={1} p={off(h.C, 34, 30)} t="C" start={-99} />
              <Tx u={1} p={off(h.E, 4, -42)} t="E" start={-99} />
            </g>
          </>
        )}
      </Fig>
      {card(0, 'A', '91', 'both sides forgotten', T`63 + 28 = 91`)}
      {card(1, 'C', '133', 'one side forgotten', T`63 + 28 + 42 = 133`)}
      {card(2, 'B', '105', 'stops at the diagonal BD', T`63 + 42 = 105`)}
      {card(3, 'D', '150', 'forgot the two 3s', T`\text{short sides: } 18,\ \text{not } 24`, true)}
      <Row x={PX} y={430} start={L(scene, 4, 0.2)} tex={T`18 + 18 = 36`} size={56} />
      <Row x={PX} y={520} start={L(scene, 4, 0.5)} tex={T`\dfrac12 \times 36 \times 3 = 54`} size={56} />
      <Row x={PX} y={705} start={L(scene, 4, 0.8)} tex={T`54 + 36 + 36 + 24 = 150`} size={56} />
    </>
  );
};

// ============================================================ variant
const VQ: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, hl = true, x = 930, y = 110, w = 950, size = 44 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    The diagonals are perpendicular again, but now <Hl on={hl ? L(scene, 0, 0.6) : -99}>the parallel sides are 5 and 15</Hl>. <Hl on={hl ? L(scene, 1, 0.1) : -99}>The circle in the bottom triangle has radius 3.</Hl> What is the area of the trapezoid?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => {
  const g = VAR;
  return (
    <>
      <VQ scene={scene} />
      <Fig v={ID}>
        {() => (
          <>
            <Base g={g} letters={L(scene, 0, 0.1)} lab={L(scene, 0, 0.55)} diag={-99} dot={-99} mark={L(scene, 0, 0.8)} />
            <Incircle g={g} start={L(scene, 1, 0.1)} pulse={L(scene, 1, 0.15)} />
          </>
        )}
      </Fig>
      <Chip x={930} y={500} start={L(scene, 1, 0.65)} color={VIO} size={84}>area = ?</Chip>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => {
  const g = mkGeo(5, 15, 3, 30, 200, 800);
  return (
    <>
      <VQ scene={scene} hl={false} x={80} y={90} w={1150} size={42} />
      <Fig v={ID}>
        {() => (
          <>
            <Base g={g} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} />
            <Incircle g={g} start={-99} />
          </>
        )}
      </Fig>
      <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
    </>
  );
};
export const VariantSol: SceneComponent = ({ scene }) => {
  const g = VAR;
  const two = (p: Pt, v: string, s: number) => (
    <>
      <Tx u={1} p={off(p, 0, -26)} t="area" size={44} color={INK} start={s} />
      <Tx u={1} p={off(p, 0, 26)} t={v} size={56} color={INK} start={s} />
    </>
  );
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Tri p={bottom(g)} color={GRN} fo={0.25} start={L(scene, 1, 0.1)} />
            <Tri p={left(g)} color={VIO} fo={0.25} start={L(scene, 2, 0.3)} />
            <Tri p={right(g)} color={VIO} fo={0.25} start={L(scene, 2, 0.3)} />
            <Tri p={top(g)} color={AMB} fo={0.3} start={L(scene, 3, 0.2)} />
            <Base g={g} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} />
            <Incircle g={g} start={-99} fo={0.2} />
            <Tx u={1} p={g.m(10.8, 1.5)} t="54" size={64} color={INK} start={L(scene, 1, 0.6)} />
            {two(cen(...left(g)), '18', L(scene, 2, 0.6))}
            {two(cen(...right(g)), '18', L(scene, 2, 0.7))}
            <Tx u={1} p={cen(...top(g))} t="area 6" size={44} color={INK} start={L(scene, 3, 0.45)} />
          </>
        )}
      </Fig>
      <Row x={RX + 10} y={100} start={L(scene, 0, 0.35)} tex={T`15 + 3 + 3 = 21`} size={48} />
      <Row x={RX + 10} y={175} start={L(scene, 0, 0.7)} tex={T`15 + 21 = 36`} size={48} />
      <Row x={RX + 10} y={250} start={L(scene, 1, 0.3)} tex={T`\dfrac12 \times 36 \times 3 = 54`} size={48} />
      <Row x={RX + 10} y={385} start={L(scene, 2, 0.15)} tex={T`5 : 15 = 1 : 3`} size={48} />
      <Row x={RX + 10} y={465} start={L(scene, 2, 0.5)} tex={T`\dfrac13 \times 54 = 18`} size={48} />
      <Row x={RX + 10} y={590} start={L(scene, 3, 0.35)} tex={T`\dfrac13 \times 18 = 6`} size={48} />
      <Row x={RX + 10} y={715} start={L(scene, 3, 0.65)} tex={T`54 + 18 + 18 + 6 = 96`} size={52} box={OK} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const g = MAIN;
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Tri p={bottom(g)} color={GRN} fo={0.3} start={L(scene, 0, 0.1)} />
            <Base g={g} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} />
            <Incircle g={g} start={-99} pulse={L(scene, 0, 0.5)} />
            <Pulse u={1} p={[(g.D[0] + g.C[0]) / 2, g.D[1] + 52]} start={L(scene, 0, 0.35)} color={GRN} />
            <Tx u={1} p={g.m(11.2, 1.6)} t="63" size={70} start={L(scene, 0, 0.6)} />
            <Tri p={left(g)} color={VIO} fo={0.2} start={L(scene, 1, 0.4)} />
            <Tri p={right(g)} color={VIO} fo={0.2} start={L(scene, 1, 0.55)} />
            <Tri p={top(g)} color={AMB} fo={0.3} start={L(scene, 1, 0.7)} />
            <Tx u={1} p={cen(...left(g))} t="42" size={70} start={L(scene, 1, 0.45)} />
            <Tx u={1} p={cen(...right(g))} t="42" size={70} start={L(scene, 1, 0.6)} />
            <Tx u={1} p={cen(...top(g))} t="28" size={64} start={L(scene, 1, 0.75)} />
          </>
        )}
      </Fig>
      <Row x={RX} y={250} start={L(scene, 0, 0.4)} tex={T`\text{longest side } 18,\ r = 3 \Rightarrow 63`} size={48} />
      <Row x={RX} y={420} start={L(scene, 1, 0.3)} tex={T`12 : 18 = 2 : 3`} size={72} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [ChoicePills, win, Seg, mid];
