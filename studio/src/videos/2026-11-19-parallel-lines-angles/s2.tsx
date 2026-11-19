import { useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Pillx, AMB, Ac, BLU, GRN, Ln, Sec, VIO, pol } from './geo';
import { Arrow, Big, Card, ChkS, FigP, Glow, MP, N, PL, SECS, SecLab, T0, U0, kOf, type SecFn, type SecKey } from './kit';
import { Chime, Eq, win } from './parts';

const KEYS: SecKey[] = ['UR', 'UL', 'LL', 'LR'];
const tc = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const bl = (s: string) => tc('#3c83f6', s);
const am = (s: string) => tc('#f59f0a', s);
const gr = (s: string) => tc('#0cc281', s);

const ArcArr: React.FC<{ c: [number, number]; r: number; a0: number; a1: number; o: number }> = ({ c, r, a0, a1, o }) => {
  if (o <= 0) return null;
  const rad = (a: number) => (a * Math.PI) / 180;
  const head = (a: number, dirSign: number) => {
    const e = pol(c, r, a);
    // tangent heading (screen) for increasing maths angle = (-sin a, -cos a)
    const tx = -Math.sin(rad(a)) * dirSign;
    const ty = -Math.cos(rad(a)) * dirSign;
    const ang = Math.atan2(ty, tx);
    const h = (s: number) => [e[0] - 28 * Math.cos(ang + s), e[1] - 28 * Math.sin(ang + s)];
    return `M ${h(0.5)[0]} ${h(0.5)[1]} L ${e[0]} ${e[1]} L ${h(-0.5)[0]} ${h(-0.5)[1]}`;
  };
  return (
    <g opacity={o} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Ac c={c} r={r} a0={a0} a1={a1} color={VIO} w={8} />
      <path d={head(a1, 1)} />
      <path d={head(a0, -1)} />
    </g>
  );
};

/** Copy of line m with T's four sectors, translated by (dx, dy) pixels. */
const Copy: React.FC<{ d: [number, number]; o?: number; fo?: number; lift?: number; sectors?: boolean; lineO?: number }> = ({ d, o = 1, fo = 0.35, lift = 0, sectors = true, lineO = 0.8 }) => {
  const m = MP;
  const k = kOf(m);
  const T = m(T0);
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${d[0]} ${d[1]})`} style={lift > 0 ? { filter: `drop-shadow(0 ${10 * lift}px ${10 * lift}px rgba(30,40,80,0.35))` } : undefined}>
      <Ln a={m([-1, 5])} b={m([10.18, 5])} color={VIO} w={7} o={lineO} />
      {sectors &&
        SECS.map((s) => (
          <Sec key={s.k} c={T} r={0.8 * k} a0={s.a0} a1={s.a1} fill={s.col} fo={fo} stroke={VIO} w={3} />
        ))}
    </g>
  );
};

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = MP;
  const k = kOf(m);
  const T = m(T0);
  const U = m(U0);
  const nO = f < l(4, 0) ? 0.15 : 0.15 + 0.85 * N(f, l(4, 0), 14);
  // ---- slide of the copy
  const slideStart = l(4, 0.64);
  const land = l(5, 0.72);
  const sP = Math.min(1, Math.max(0, (f - slideStart) / (land - slideStart)));
  const sE = sP * sP * (3 - 2 * sP);
  const D: [number, number] = [1.82 * 70 * sE, 5 * 70 * sE];
  const lift = N(f, l(4, 0.3), 12) * (1 - N(f, land, 6));
  const landed = f >= land;
  const bump = landed ? Math.max(0, 1 - (f - land) / 9) * 6 * Math.sin(((f - land) / 9) * Math.PI * 2) : 0;
  const copyO = f >= l(4, 0.3) ? 1 : 0;
  // ghost re-slide in the last line
  const gs = l(9, 0.12);
  const gP = Math.min(1, Math.max(0, (f - gs) / 70));
  const gE = gP * gP * (3 - 2 * gP);
  const ghostO = f >= gs ? 0.35 * (1 - N(f, gs + 80, 12)) : 0;
  // ---- sector states
  const tOnly = f < l(4, 0);
  const pairs = (i: number) => PL(f, l(6, 0.08) + i * 16, l(6, 0.08) + i * 16 + 14);
  const secs: SecFn = (c, key) => {
    const i = KEYS.indexOf(key);
    if (c === 'T') {
      let pulse = 0;
      let o = 1;
      if (f >= l(1, 0.1) && f < l(2, 0)) pulse = key === 'UL' || key === 'UR' ? PL(f, l(1, 0.12), l(1, 0.6)) : 0;
      if (f >= l(2, 0) && f < l(3, 0)) {
        o = key === 'UR' ? 1 : key === 'UL' ? 1 : key === 'LR' ? 1 : 0.4;
        pulse = key === 'UL' ? PL(f, l(2, 0.25), l(2, 0.45)) : key === 'LR' ? PL(f, l(2, 0.5), l(2, 0.7)) : key === 'UR' ? 0.5 : 0;
      }
      if (f >= l(4, 0)) o = 0.35;
      if (f >= l(6, 0) && f < l(7, 0)) pulse = pairs(i);
      if (f >= l(7, 0) && f < l(8, 0) && key === 'LR') pulse = PL(f, l(7, 0.35), l(7, 0.6));
      if (f >= l(8, 0) && f < l(9, 0) && key === 'LR') pulse = PL(f, l(8, 0.3), l(8, 0.55));
      if (f >= l(6, 0) && !(f >= l(7, 0)) ) o = Math.max(0.35, pairs(i));
      if (f >= l(7, 0)) o = key === 'LR' ? 0.9 : 0.35;
      if (f >= l(9, 0)) o = 0.35;
      return { o, pulse };
    }
    // crossing U
    if (tOnly) return { o: 0 };
    if (!landed) return { o: N(f, l(4, 0), 12), dash: true };
    let pulse = 0;
    if (f >= l(6, 0) && f < l(7, 0)) pulse = pairs(i);
    if (f >= l(7, 0) && f < l(8, 0) && key === 'LR') pulse = PL(f, l(7, 0.35), l(7, 0.6));
    if (f >= l(7, 0) && f < l(8, 0) && key === 'UL') pulse = 0;
    if (f >= l(8, 0) && f < l(9, 0)) pulse = key === 'LR' ? PL(f, l(8, 0.3), l(8, 0.55)) : key === 'UL' ? PL(f, l(8, 0.3), l(8, 0.55)) : 0;
    if (f >= l(8, 0) && f < l(9, 0) && key === 'LR') pulse = PL(f, l(8, 0.3), l(8, 0.55));
    if (f >= l(9, 0)) pulse = 0;
    if (f >= l(8, 0) && f < l(9, 0) && key === 'UL') pulse = PL(f, l(8, 0.3), l(8, 0.55));
    return { o: N(f, land, 8) * 1, pulse };
  };
  // U's own sectors also pulse in the C line
  const secsC: SecFn = (c, key) => {
    const b = secs(c, key);
    if (!b) return b;
    if (c === 'U' && landed && f >= l(8, 0) && f < l(9, 0) && key === 'UR') return { ...b, pulse: PL(f, l(8, 0.45), l(8, 0.8)) };
    if (c === 'U' && landed && f >= l(8, 0) && f < l(9, 0) && key === 'LR') return { ...b, pulse: PL(f, l(8, 0.45), l(8, 0.8)) };
    return b;
  };
  // ---- paths
  const pTLR = pol(T, 1.2 * k, 325);
  const pULR = pol(U, 1.2 * k, 325);
  const pUUL = pol(U, 1.2 * k, 145);
  const pUUR = pol(U, 1.2 * k, 55);
  const zA = N(f, l(7, 0.1), 50) * (1 - N(f, l(8, 0), 10));
  const cA = N(f, l(8, 0.1), 50) * (1 - N(f, l(9, 0), 10));
  const letters = N(f, l(3, 0.15), 10) * (1 - N(f, l(4, 0.1), 10));
  const ang = (o: number) => <Arrow pts={[pTLR, pULR, pUUL]} p={Math.min(1, o * 1.0)} o={o > 0 ? 1 : 0} />;
  void ang;
  return (
    <>
      <Stage>
        <Glow a={m([-1, 5])} b={m([12, 5])} g={win(f, l(1, 0.1), l(2, 0))} />
        <FigP secs={secsC} nO={nO} arrows={1} trO={1} />
        {/* the n line glow for C */}
        <Glow a={pol(U, 2 * k, 110)} b={pol(U, 2 * k, 290)} g={win(f, l(8, 0.35), l(9, 0))} />
        {/* L3: opposite angles link */}
        <ArcArr c={T} r={128} a0={-35} a1={145} o={N(f, l(2, 0.4), 12) * (1 - N(f, l(3, 0), 10))} />
        {/* L4 letters */}
        {KEYS.map((key) => (
          <SecLab key={key} c="T" k={key} text={key === 'UL' || key === 'LR' ? 'a' : '180° − a'} size={key === 'UL' || key === 'LR' ? 54 : 38} o={letters} rr={key === 'UL' || key === 'LR' ? 1.5 : 1.95} />
        ))}
        {/* the copy of line m */}
        <Copy d={[D[0], D[1] + bump]} o={copyO} fo={0.35 * (1 - N(f, land, 8))} lift={lift} sectors lineO={landed ? 0.5 : 0.85} />
        <Copy d={[1.82 * 70 * gE, 5 * 70 * gE]} o={ghostO} fo={0.2} sectors lineO={0.5} />
        {/* L7: check marks */}
        {KEYS.map((key, i) => {
          const s = SECS.find((q) => q.k === key)!;
          const p = pol(U, 2.35 * k, (s.a0 + s.a1) / 2);
          return <ChkS key={key} p={p} o={N(f, l(6, 0.08) + i * 16 + 6, 6)} />;
        })}
        {/* L8 / L9 arrows */}
        <Arrow pts={[pTLR, pULR, pUUL]} p={zA} o={zA > 0 ? 1 : 0} />
        <Arrow pts={[pTLR, pULR, pUUR]} p={cA} o={cA > 0 ? 1 : 0} />
      </Stage>
      {/* rows */}
      <Eq x={1000} y={170} start={l(1, 0.35)} out={l(4, 0)} size={50} bg tex={`${bl('\\text{top-left}')} + ${am('\\text{top-right}')} = ${gr('180^\\circ')}`} />
      <Eq x={1000} y={300} start={l(2, 0.5)} out={l(4, 0)} size={50} bg tex={`\\begin{aligned}${bl('\\text{top-left}')} &= 180^\\circ - ${am('\\text{top-right}')}\\\\ &= ${bl('\\text{bottom-right}')}\\end{aligned}`} />
      <Pillx x={620} y={190} color={C.card} tc={VIO} border={`3px solid ${C.line}`} start={l(2, 0.45)} out={l(3, 0)} size={42}>
        opposite: equal
      </Pillx>
      <Eq x={1040} y={500} start={l(3, 0.45)} out={l(4, 0)} size={72} bg tex={`${bl('a')},\\ ${am('180^\\circ - a')}`} />
      <Pillx x={1040} y={160} color={VIO} start={l(4, 0.25)} out={l(5, 0)} size={44}>
        copy of line m + its 4 angles
      </Pillx>
      <Pillx x={1040} y={160} color={VIO} start={l(5, 0.05)} out={l(6, 0)} size={46}>
        sliding never turns it
      </Pillx>
      <Card x={1040} y={300} start={l(6, 0.72)}>
        <Big color={VIO} size={80}>F</Big>
        <span style={{ fontSize: 56, fontWeight: 800 }}>equal</span>
        <ChkInline />
      </Card>
      <Card x={1040} y={430} start={l(7, 0.72)}>
        <Big color={VIO} size={80}>Z</Big>
        <span style={{ fontSize: 56, fontWeight: 800 }}>equal</span>
        <ChkInline />
      </Card>
      <Card x={1040} y={560} start={l(8, 0.72)}>
        <Big color={VIO} size={80}>C</Big>
        <Tex tex={`= ${gr('180^\\circ')}`} size={72} />
        <ChkInline />
      </Card>
      <Pillx x={1040} y={160} color={GRN} start={l(9, 0.12)} size={46}>
        one crossing, slid down
      </Pillx>
      <Chime at={l(8, 0.95)} />
      {void [AMB, BLU]}
    </>
  );
};

const ChkInline: React.FC = () => (
  <svg width={54} height={54} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.primary} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
