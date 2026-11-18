import { useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, Ac, Dt, GRN, HEX, HEXM, Ln, Pillx, PolyLine, Sec, TCard, TINT, Txt, VIO, Walker, fanTri, hd, inside, lerp, mp, outside, tAm, tG, tV } from './geo';
import { Chime, Eq, F, TokRow, view, type Tok } from './parts';

const N = (f: number, a: number, d = 12) => F(f, a, d);
export const FF = view(230, 660, 70);
const U = 70;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Wedge at v between rays to q and r (the smaller angle). */
export const wedge = (v: [number, number], q: [number, number], r: [number, number]): [number, number] => {
  const a = hd(v, q);
  const b = hd(v, r);
  const d = (((b - a) % 360) + 360) % 360;
  return d <= 180 ? [a, a + d] : [b, b + (360 - d)];
};

// =====================================================================================
export const ProofFan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = FF;
  const hexP = N(f, 6, 70);
  const d = [at(scene, 1, 0.3), at(scene, 1, 0.5), at(scene, 1, 0.7)];
  const dg = d.map((t) => N(f, t, 20));
  const tintAt = [d[0] + 20, d[1] + 20, d[2] + 20, d[2] + 32];
  const dotPulse = N(f, at(scene, 1, 0.05), 6) * (1 - N(f, at(scene, 1, 0.25), 8));
  const farAt = [0, 1, 2, 3].map((k) => at(scene, 2, 0.12 + k * 0.2));
  const touch = N(f, at(scene, 3, 0.1), 10);
  const slivers = N(f, at(scene, 4, 0.1), 12);
  const tris = [0, 1, 2, 3].map((k) => fanTri(k));
  const farMid = (k: number) => lerp(HEX[k + 1], HEX[k + 2], 0.5);
  const away = (k: number): [number, number] => {
    const a = farMid(k);
    const dx = a[0] - HEXM[0];
    const dy = a[1] - HEXM[1];
    const l = Math.hypot(dx, dy);
    return [a[0] + (dx / l) * 0.85, a[1] + (dy / l) * 0.85];
  };
  const arcIn = N(f, at(scene, 4, 0.4), 12);
  return (
    <>
      <Stage>
        {tris.map((t, k) => {
          const o = N(f, tintAt[k], 12);
          return o > 0 ? <polygon key={k} points={t.map((q) => m(q).join(',')).join(' ')} fill={TINT[k].f} stroke={TINT[k].s} strokeWidth={2} opacity={o} /> : null;
        })}
        <PolyLine P={HEX} m={m} p={hexP} w={7} />
        {[2, 3, 4].map((i, k) => (
          <Ln key={i} a={m(HEX[0])} b={m(HEX[i])} p={dg[k]} color={C.ink} w={5} />
        ))}
        {/* far sides glow + counter */}
        {[0, 1, 2, 3].map((k) => {
          const g = N(f, farAt[k], 10);
          const gg = g * (1 - N(f, at(scene, 3, 0.05), 10) * 0.6);
          const b = m(away(k));
          return (
            <g key={k}>
              <Ln a={m(HEX[k + 1])} b={m(HEX[k + 2])} color={TINT[k].s} w={14} o={gg} />
              {g > 0 && (
                <g opacity={g}>
                  <circle cx={b[0]} cy={b[1]} r={30} fill={TINT[k].s} />
                  <text x={b[0]} y={b[1]} fontSize={40} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{k + 1}</text>
                </g>
              )}
            </g>
          );
        })}
        {/* slivers of every triangle's angles */}
        {tris.map((t, k) =>
          t.map((v, j) => {
            const [a0, a1] = wedge(v, t[(j + 1) % 3], t[(j + 2) % 3]);
            return <Sec key={`${k}-${j}`} c={m(v)} r={U * 0.95} a0={a0} a1={a1} fill={TINT[k].s} fo={0.5} w={2} o={N(f, at(scene, 4, 0.1 + k * 0.1), 10)} />;
          }),
        )}
        {HEX.map((_, i) => {
          const [a0, a1] = inside(HEX, i);
          return <Ac key={i} c={m(HEX[i])} r={U * 1.2} a0={a0} a1={a1} color={VIO} w={8} o={arcIn} />;
        })}
        <Dt p={m(HEX[0])} r={13 + 9 * dotPulse} color={VIO} o={N(f, at(scene, 1, 0), 8)} />
        {/* hexagon outline again on top so tints do not hide it */}
        <PolyLine P={HEX} m={m} p={hexP} w={7} />
        {/* the two sides that touch our corner */}
        <Ln a={m(HEX[5])} b={m(HEX[0])} color={C.muted} w={9} dash="14 10" o={touch} />
        <Ln a={m(HEX[0])} b={m(HEX[1])} color={C.muted} w={9} dash="14 10" o={touch} />
      </Stage>
      <Pillx x={850} y={150} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={at(scene, 0, 0.45)} out={at(scene, 4, 0)}>
        6 sides, not regular
      </Pillx>
      <Pillx x={850} y={150} color={VIO} start={at(scene, 4, 0.3)}>
        corners fill exactly
      </Pillx>
      <Pillx x={150} y={775} color={C.muted} start={at(scene, 3, 0.15)} out={at(scene, 4, 0)} size={38}>
        touch our corner
      </Pillx>
      <Eq x={850} y={250} start={at(scene, 3, 0.55)} tex="6 - 2 = 4 \text{ triangles}" size={64} />
      <Eq x={850} y={350} start={at(scene, 5, 0.3)} tex={`4 \\times 180^\\circ = ${tG('720^\\circ')}`} size={72} />
      <Eq x={850} y={470} start={at(scene, 6, 0.0)} tex="n \text{ sides} \rightarrow (n - 2) \text{ triangles}" size={56} />
      <Eq x={740} y={560} start={at(scene, 6, 0.4)} tex={`${tV('\\text{inside sum}')} = (n - 2) \\times ${tG('180^\\circ')}`} size={66} bg />
      {void [TCard, mp]}
    </>
  );
};

// =====================================================================================
export const ProofExt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = FF;
  const P = HEX;
  const tW = at(scene, 2, 0.2);
  const stage = 40;
  const walk = 26;
  const t = f - tW;
  const s = Math.max(0, Math.min(5, Math.floor(t / stage)));
  const local = t - s * stage;
  const w = t < 0 ? 0 : t >= 6 * stage ? 1 : clamp01(local / walk);
  const q = t < 0 ? 0 : t >= 6 * stage ? 1 : clamp01((local - walk) / (stage - walk));
  const a = P[s];
  const b = P[(s + 1) % 6];
  const [o0, o1] = outside(P, (s + 1) % 6);
  const pos = t >= 6 * stage ? P[0] : lerp(a, b, w);
  const head = t >= 6 * stage ? hd(P[0], P[1]) + 360 : hd(a, b) + (o1 - o0) * q;
  const walkerO = N(f, at(scene, 2, 0.05), 8);
  // per-corner turn start (corner index k = (s+1)%6 turns at stage s)
  const turnStart = (k: number) => tW + ((k + 5) % 6) * stage + walk;
  const extO = (k: number) => {
    let o = N(f, turnStart(k), 8);
    if (k === 1) o = Math.max(o, N(f, at(scene, 0, 0.35), 20));
    return o * (1 - N(f, at(scene, 4, 0), 10));
  };
  const secO = (k: number) => {
    let o = N(f, turnStart(k), 8);
    if (k === 1) o = Math.max(o, N(f, at(scene, 1, 0.15), 10));
    return o;
  };
  const tS = at(scene, 4, 0.06);
  const slide = P.map((_, k) => N(f, tS + k * 20, 18));
  const allDone = N(f, tS + 5 * 20 + 18, 10);
  const ring = N(f, tS + 5 * 20 + 20, 10);
  const [i0, i1] = inside(P, 1);
  const oneTurn = N(f, at(scene, 3, 0.6), 10);
  const rows1 = 1 - N(f, at(scene, 6, 0), 10);
  const toks2: Tok[] = [
    { tex: '=' },
    { tex: 'n \\times 180^\\circ', strike: N(f, at(scene, 6, 0.55), 8) },
    { tex: '-' },
    { tex: 'n \\times 180^\\circ', strike: N(f, at(scene, 6, 0.62), 8) },
    { tex: '+ 2 \\times 180^\\circ' },
  ].map((tk, i) => ({ ...tk, show: N(f, at(scene, 6, 0.4 + i * 0.03), 8) }));
  return (
    <>
      <Stage>
        <PolyLine P={P} m={m} w={7} />
        {/* straight line at P2: the side and its dashed extension; semicircle = 180 */}
        <Ac c={m(P[1])} r={U * 1.55} a0={hd(P[0], P[1])} a1={hd(P[0], P[1]) + 180} color={GRN} w={5} o={N(f, at(scene, 1, 0.55), 10) * (1 - N(f, at(scene, 2, 0), 10))} />
        <Ac c={m(P[1])} r={U * 0.85} a0={i0} a1={i1} color={VIO} w={9} o={N(f, at(scene, 1, 0.15), 10)} />
        {P.map((v, k) => {
          const [h0, h1] = outside(P, k);
          const e = extO(k);
          const so = secO(k) * (1 - 0.0);
          const apex = lerp(m(v), m(HEXM), slide[k]);
          return (
            <g key={k}>
              <Ln a={m(v)} b={m(mp(v, k === 1 ? 2.5 : 1.5, h0))} color={AMB} w={6} dash="12 9" o={e} p={k === 1 ? N(f, at(scene, 0, 0.35), 24) : 1} />
              {slide[k] > 0 && <Sec c={m(v)} r={U} a0={h0} a1={h1} fill={AMB} fo={0} stroke={AMB} w={2} dash="6 6" o={0.45} />}
              <Sec c={apex} r={U} a0={h0} a1={h1} fill={AMB} fo={0.45} w={3} o={so} />
            </g>
          );
        })}
        <Walker p={m(pos)} a={head} o={walkerO * (1 - allDone)} />
        <circle cx={m(HEXM)[0]} cy={m(HEXM)[1]} r={U + 10} fill="none" stroke={GRN} strokeWidth={8} opacity={ring * 0.9} />
        <Txt p={m(HEXM)} text="360°" size={44} color={GRN} o={ring} />
      </Stage>
      <Pillx x={850} y={150} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={at(scene, 3, 0.6)} out={at(scene, 4, 0)}>
        1 full turn
      </Pillx>
      <Eq x={850} y={250} start={at(scene, 1, 0.6)} tex={`${tV('\\text{inside}')} + ${tAm('\\text{outside}')} = ${tG('180^\\circ')}`} size={64} out={at(scene, 6, 0)} />
      <Eq x={850} y={350} start={at(scene, 5, 0.35)} tex={`n \\times (${tV('\\text{in}')} + ${tAm('\\text{out}')}) = n \\times ${tG('180^\\circ')}`} size={60} out={at(scene, 6, 0)} />
      <Eq x={830} y={250} start={at(scene, 6, 0.08)} tex={`${tAm('\\text{outside sum}')} = n \\times 180^\\circ - (n - 2) \\times 180^\\circ`} size={46} />
      <TokRow x={830} y={345} toks={toks2} size={46} />
      <Eq x={830} y={440} start={at(scene, 6, 0.78)} tex={`= ${tG('360^\\circ')}`} size={60} />
      <div style={{ position: 'absolute', left: 840, top: 570, background: C.card, borderRadius: 30, padding: '14px 40px', fontSize: 56, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: N(f, at(scene, 7, 0.3), 12) }}>
        Triangles, and <span style={{ color: AMB }}>one full turn</span>.
      </div>
      <Chime at={at(scene, 4, 0.93)} />
      {void [oneTurn, rows1, TCard]}
    </>
  );
};
