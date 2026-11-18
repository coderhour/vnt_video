import { useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { A_, AMB, Ac, B_, BLU, C_, FigA, GRN, HEX, HEXM, Ln, N9, PINK, Pillx, PolyLine, RED, Sec, TINT, TRI, Turns, Txt, VIO, hd, inside, lerp, mp, outside, tAm, tB, tCc, tA, tG, tV, fanTri } from './geo';
import { Chime, Eq, F, Mk, view } from './parts';
import { FF, wedge } from './s2';
import { Hept } from './s3';

const N = (f: number, a: number, d = 12) => F(f, a, d);
type P2 = [number, number];
const U = 70;
const redTex = (s: string) => `{\\color{#ef4343}${s}}`;
const reg = (n: number, r: number): P2[] => Array.from({ length: n }, (_, k): P2 => [r * Math.cos(((90 + (360 / n) * k) * Math.PI) / 180), r * Math.sin(((90 + (360 / n) * k) * Math.PI) / 180)]);

// =====================================================================================
const TE1 = view(300, 470, 52);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = FF;
  const hexO = 1 - N(f, at(scene, 4, 0), 10);
  const n9O = N(f, at(scene, 4, 0.02), 10) * (1 - N(f, at(scene, 5, 0), 10));
  const hepO = N(f, at(scene, 5, 0.02), 10) * (1 - N(f, at(scene, 6, 0), 10));
  const twoO = N(f, at(scene, 6, 0.02), 10);
  const out45 = at(scene, 4, 0);
  const fanO = (k: number) => N(f, at(scene, 1, 0.3 + k * 0.1), 10);
  const ring = N(f, at(scene, 2, 0.25), 12);
  const v4 = N9[4];
  const [o0, o1] = outside(N9, 4);
  const [i0, i1] = inside(N9, 4);
  const bis = (o0 + o1) / 2;
  const tr = view(110, 560, 38);
  const dg = view(880, 480, 50);
  const gather = (a: number) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => N(f, at(scene, 6, a + k * 0.03), 22));
  const g3 = gather(0.3).slice(0, 3);
  return (
    <>
      <Stage>
        <g opacity={hexO}>
          {HEX.map((_, i) => {
            const t = [HEX[i], HEX[(i + 1) % 6], HEXM];
            return fanO(i) > 0 ? <polygon key={i} points={t.map((q) => m(q).join(',')).join(' ')} fill="rgba(239,67,67,0.10)" stroke={RED} strokeWidth={2} opacity={fanO(i)} /> : null;
          })}
          <PolyLine P={HEX} m={m} w={7} />
          {HEX.map((q, i) => <Ln key={i} a={m(HEXM)} b={m(q)} color={C.ink} w={3} o={N(f, at(scene, 1, 0.12), 10)} />)}
          {HEX.map((_, i) => {
            const [a0, a1] = wedge(HEXM, HEX[i], HEX[(i + 1) % 6]);
            return <Sec key={i} c={m(HEXM)} r={U * 0.9} a0={a0} a1={a1} fill={RED} fo={0.5} stroke="#fff" w={2} o={ring} />;
          })}
          <circle cx={m(HEXM)[0]} cy={m(HEXM)[1]} r={9} fill={C.ink} opacity={N(f, at(scene, 1, 0.05), 8)} />
        </g>
        <g opacity={n9O}>
          <PolyLine P={N9} m={TE1} w={7} fill={VIO} fo={0.05} />
          <Ac c={TE1(v4)} r={52 * 0.8} a0={i0} a1={i1} color={VIO} w={9} o={N(f, at(scene, 4, 0.7), 10)} />
          <Ln a={TE1(N9[3])} b={TE1(mp(v4, 1.8, hd(N9[3], v4)))} color={AMB} w={6} dash="12 9" o={N(f, at(scene, 4, 0.5), 10)} />
          <Sec c={TE1(v4)} r={52 * 1.1} a0={o0} a1={o1} fill={AMB} fo={0.45} w={3} o={N(f, at(scene, 4, 0.5), 10)} />
          <Txt p={TE1(lerp(v4, [0, 0], 0.5))} text="140°" size={52} color={VIO} o={N(f, at(scene, 4, 0.75), 10)} />
          <Txt p={[TE1(v4)[0] + 118 * Math.cos((bis * Math.PI) / 180), TE1(v4)[1] - 118 * Math.sin((bis * Math.PI) / 180)]} text="40°" size={52} color={AMB} o={N(f, at(scene, 4, 0.6), 10)} />
        </g>
        <g opacity={hepO}>
          <Hept p={1} morph={1} labels={1} />
        </g>
        <g opacity={twoO}>
          <PolyLine P={TRI} m={tr} w={6} />
          <Turns P={TRI} m={tr} centre={[4, 2]} p={g3} r={50} />
          <circle cx={tr([4, 2])[0]} cy={tr([4, 2])[1]} r={58} fill="none" stroke={GRN} strokeWidth={7} opacity={N(f, at(scene, 6, 0.5), 10)} />
          <Txt p={[tr([4, 2])[0], 600]} text="360°" size={60} color={GRN} o={N(f, at(scene, 6, 0.55), 10)} />
          <PolyLine P={reg(12, 3.2)} m={dg} w={5} />
          <Turns P={reg(12, 3.2)} m={dg} centre={[0, 0]} p={gather(0.3)} r={62} />
          <circle cx={dg([0, 0])[0]} cy={dg([0, 0])[1]} r={70} fill="none" stroke={GRN} strokeWidth={7} opacity={N(f, at(scene, 6, 0.6), 10)} />
          <Txt p={[dg([0, 0])[0], 690]} text="360°" size={60} color={GRN} o={N(f, at(scene, 6, 0.65), 10)} />
        </g>
      </Stage>
      {/* trap one */}
      <Eq x={850} y={190} start={at(scene, 0, 0.55)} tex={`6 \\times 180^\\circ = ${redTex('1080^\\circ')}`} size={72} out={out45} />
      <Mk x={1520} y={205} ok={false} start={at(scene, 0, 0.8)} out={out45} />
      <Pillx x={850} y={310} color={RED} start={at(scene, 2, 0.3)} out={out45} size={44}>not a corner</Pillx>
      <Eq x={850} y={400} start={at(scene, 3, 0.35)} tex={`1080^\\circ - 360^\\circ = ${tG('720^\\circ')}`} size={72} out={out45} />
      <Mk x={1640} y={415} ok start={at(scene, 3, 0.85)} out={out45} />
      {/* trap two */}
      <Pillx x={780} y={190} color={RED} start={at(scene, 4, 0.12)} out={at(scene, 5, 0)} size={48}>inside = 40°?</Pillx>
      <Mk x={1160} y={195} ok={false} start={at(scene, 4, 0.3)} out={at(scene, 5, 0)} />
      <Pillx x={780} y={300} color={VIO} start={at(scene, 4, 0.7)} out={at(scene, 5, 0)} size={48}>inside 140°</Pillx>
      <Pillx x={780} y={390} color={AMB} start={at(scene, 4, 0.55)} out={at(scene, 5, 0)} size={48}>outside 40°</Pillx>
      {/* trap three */}
      <Eq x={780} y={190} start={at(scene, 5, 0.1)} tex={redTex('\\text{sum} \\div n')} size={72} out={at(scene, 6, 0)} />
      <Mk x={1130} y={205} ok={false} start={at(scene, 5, 0.3)} out={at(scene, 6, 0)} />
      <Pillx x={780} y={320} color={C.primary} start={at(scene, 5, 0.5)} out={at(scene, 6, 0)} size={38}>share equally only if all angles are equal</Pillx>
      {/* trap four */}
      <Pillx x={1280} y={160} color={GRN} start={at(scene, 6, 0.15)} size={48}>always 360°</Pillx>
      <Chime at={at(scene, 3, 0.93)} />
      {void [A_, B_, C_, BLU, PINK, TINT, fanTri, tA, tB, tCc, tV, tAm]}
    </>
  );
};

// =====================================================================================
const TM = view(100, 540, 56);

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const aO = 1 - N(f, at(scene, 2, 0), 10);
  const [b0, b1] = inside(TRI, 1);
  const [a0, a1] = inside(TRI, 0);
  const [c0, c1] = inside(TRI, 2);
  const g1 = N(f, at(scene, 0, 0.35), 8) * (1 - N(f, at(scene, 1, 0), 8));
  const pk = N(f, at(scene, 1, 0.4), 8) * (1 - N(f, at(scene, 2, 0), 8));
  const hexO = N(f, at(scene, 3, 0.0), 10);
  const hx = view(330, 460, 62);
  const H6 = reg(6, 2.4);
  const lab = (s: string, q: P2, col: string) => <Txt p={TM(q)} text={s} size={48} color={col} o={aO} />;
  return (
    <>
      <Stage>
        <g opacity={aO}>
          <polygon points={TRI.map((q) => TM(q).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Ln a={TM(B_)} b={TM([12, 0])} color={AMB} w={6} dash="12 9" o={N(f, at(scene, 0, 0.1), 14)} />
          <Sec c={TM(B_)} r={70} a0={0} a1={135} fill={AMB} fo={0.4 + 0.25 * g1} w={3} o={N(f, at(scene, 0, 0.1), 14)} />
          <Ac c={TM(A_)} r={50} a0={a0} a1={a1} color={VIO} w={9 + 7 * g1} />
          <Ac c={TM(C_)} r={50} a0={c0} a1={c1} color={BLU} w={9 + 7 * g1} />
          <Ac c={TM(B_)} r={50} a0={b0} a1={b1} color={PINK} w={9 + 8 * pk} />
          {lab('A', [-0.6, -0.5], VIO)}
          {lab('B', [9.6, -0.6], PINK)}
          {lab('C', [3, 6.7], BLU)}
        </g>
        <g opacity={hexO}>
          <PolyLine P={H6} m={hx} w={7} />
          <Ln a={hx(H6[4])} b={hx(mp(H6[4], 1.4, hd(H6[3], H6[4])))} color={AMB} w={6} dash="12 9" />
          <Sec c={hx(H6[4])} r={62 * 1.1} a0={outside(H6, 4)[0]} a1={outside(H6, 4)[1]} fill={AMB} fo={0.45} w={3} o={N(f, at(scene, 3, 0.3), 10)} />
          <Ac c={hx(H6[4])} r={62 * 0.7} a0={inside(H6, 4)[0]} a1={inside(H6, 4)[1]} color={VIO} w={9} o={N(f, at(scene, 3, 0.55), 10)} />
        </g>
      </Stage>
      <Eq x={900} y={170} start={at(scene, 0, 0.3)} tex={`${tAm('\\text{outside at }B')} = ${tA()} + ${tCc()}`} size={56} out={at(scene, 2, 0)} />
      <Eq x={900} y={265} start={at(scene, 1, 0.1)} tex={`${tAm('\\text{out}')} + ${tB()} = ${tG('180^\\circ')}`} size={56} out={at(scene, 2, 0)} />
      <Eq x={900} y={360} start={at(scene, 1, 0.3)} tex={`${tA()} + ${tCc()} + ${tB()} = ${tG('180^\\circ')}`} size={56} out={at(scene, 2, 0)} />
      <Mk x={1760} y={375} ok start={at(scene, 1, 0.8)} out={at(scene, 2, 0)} />
      <Eq x={800} y={190} start={at(scene, 2, 0.05)} tex={`${tV('\\text{regular angle}')} = ${tG('180^\\circ')} - \\dfrac{${tAm('360^\\circ')}}{n}`} size={68} bg />
      <Eq x={800} y={380} start={at(scene, 3, 0.2)} tex={`${tAm('360^\\circ')} \\div 6 = ${tAm('60^\\circ')}`} size={64} />
      <Eq x={800} y={480} start={at(scene, 3, 0.5)} tex={`180^\\circ - ${tAm('60^\\circ')} = ${tV('120^\\circ')}`} size={64} />
      <Chime at={at(scene, 3, 0.95)} />
      {void [HEXM, PolyLine, FigA]}
    </>
  );
};

// =====================================================================================
const SA = view(170, 344, 34);
const SF = view(841, 378, 34);
const SD = view(1590 - 3.667 * 34, 300 + 3 * 34, 34);

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = N(f, at(scene, 0, 0.3), 12);
  const c2 = N(f, at(scene, 1, 0.3), 12);
  const c3 = N(f, at(scene, 2, 0.3), 12);
  const tris = [0, 1, 2, 3].map((k) => fanTri(k));
  const chip = (x: number, s: string, a: number) => (
    <div style={{ position: 'absolute', left: x, top: 690, background: C.card, borderRadius: 999, padding: '8px 30px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: N(f, a, 10), whiteSpace: 'nowrap' }}>{s}</div>
  );
  return (
    <>
      <Stage>
        <g opacity={c1}>
          <FigA m={SA} t={[1, 1, 1]} line={1} glow={0.3} ghostO={0.5} outlineW={4} />
        </g>
        <g opacity={c2}>
          {tris.map((t, k) => <polygon key={k} points={t.map((q) => SF(q).join(',')).join(' ')} fill={TINT[k].f} stroke={TINT[k].s} strokeWidth={2} />)}
          <PolyLine P={HEX} m={SF} w={5} />
        </g>
        <g opacity={c3}>
          <Turns P={HEX} m={SD} centre={HEXM} p={[1, 1, 1, 1, 1, 1]} r={100} />
          <circle cx={SD(HEXM)[0]} cy={SD(HEXM)[1]} r={108} fill="none" stroke={GRN} strokeWidth={6} />
          <Txt p={SD(HEXM)} text="360°" size={44} color={GRN} />
        </g>
      </Stage>
      <Eq x={70} y={470} start={at(scene, 0, 0.3)} tex={`${tA()} + ${tB()} + ${tCc()} = ${tG('180^\\circ')}`} size={52} />
      <Eq x={810} y={470} start={at(scene, 1, 0.3)} tex={`(n - 2) \\times ${tG('180^\\circ')}`} size={52} />
      <Eq x={1300} y={470} start={at(scene, 2, 0.3)} tex={`${tAm('\\text{outside sum}')} = ${tG('360^\\circ')}`} size={52} />
      <Pillx x={700} y={575} color={GRN} start={at(scene, 2, 0.6)} size={44}>regular: each = sum ÷ n</Pillx>
      {chip(120, '9-gon: 140° two ways', at(scene, 3, 0.15))}
      {chip(700, '7-gon: guess big', at(scene, 3, 0.4))}
      {chip(1170, 'Q and R: outside angles', at(scene, 3, 0.65))}
      <SignOff start={at(scene, 4, 0.6)} text="Now go turn some corners!" />
      {void [Mk, lerp, PINK, BLU]}
    </>
  );
};
