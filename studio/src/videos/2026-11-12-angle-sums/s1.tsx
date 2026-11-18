import { useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { A_, AMB, Ac, B_, BLU, C_, Chev, Dt, FigA, GRN, HEX, Ln, PINK, PolyLine, Pillx, RED, Sec, TCard, TRI, Txt, VIO, hd, inside, lerp, mp, outside, tA, tB, tCc, tG } from './geo';
import { Chime, Eq, F, RightMark, view } from './parts';

const N = (f: number, a: number, d = 12) => F(f, a, d);

// =====================================================================================
export const FA = view(120, 542, 62);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = [14, 52, 90];
  const t = s0.map((s) => N(f, s, 36));
  const lift = s0.map((s) => N(f, s - 8, 8) * (1 - N(f, s + 36, 8)));
  const line = N(f, at(scene, 0, 0.72), 22);
  const glow = N(f, at(scene, 0, 0.8), 16);
  const chips = ['triangle', 'polygon', 'outside angles'];
  return (
    <>
      <Stage>
        <FigA m={FA} t={t} lift={lift} line={line} glow={glow} ghostO={1 - 0.5 * Math.max(...t)} />
      </Stage>
      <div style={{ position: 'absolute', left: 840, top: 130, fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', opacity: N(f, at(scene, 1, 0.05)), transform: `translateY(${(1 - N(f, at(scene, 1, 0.05))) * 24}px)` }}>
        Angle <span style={{ color: GRN }}>Sums</span>
      </div>
      {chips.map((c, i) => {
        const o = N(f, at(scene, 1, 0.4 + i * 0.12), 10);
        return (
          <div key={c} style={{ position: 'absolute', left: 840 + (i === 2 ? 0 : i * 250), top: 290 + (i === 2 ? 100 : 0), background: C.card, borderRadius: 999, padding: '8px 32px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}>
            {c}
          </div>
        );
      })}
    </>
  );
};

// =====================================================================================
const SM = view(90, 430, 40);
const SH = view(144, 478, 44);

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const aO = 1 - N(f, at(scene, 1, 0), 10);
  const hO = N(f, at(scene, 1, 0.02), 10) * (1 - N(f, at(scene, 4, 0), 10));
  const hexP = N(f, at(scene, 1, 0.02), 40);
  const c3 = N(f, at(scene, 2, 0.15), 10);
  const dartO = N(f, at(scene, 3, 0.3), 10) * (1 - N(f, at(scene, 4, 0), 10));
  const sqO = N(f, at(scene, 4, 0.0), 10);
  // square: side 2.5 units at 100 px/unit
  const SQ = view(150, 480, 100);
  const sq = [[0, 0], [2.5, 0], [2.5, 2.5], [0, 2.5]] as [number, number][];
  const pulseI = (i: number) => N(f, at(scene, 5, 0.2 + i * 0.15), 6) * (1 - N(f, at(scene, 5, 0.3 + i * 0.15), 8));
  const t3 = at(scene, 2, 0);
  const p2 = HEX[1];
  const ext = mp(p2, 2.2, hd(HEX[0], HEX[1]));
  const [o0, o1] = outside(HEX, 1);
  const dart = [[640, 410], [720, 560], [640, 510], [560, 560]];
  return (
    <>
      <Stage>
        <g opacity={aO}>
          <Txt p={SM([4.5, -4.2])} text="180°" size={64} color={GRN} o={N(f, at(scene, 0, 0.42), 10)} />
          <FigA m={SM} t={[1, 1, 1]} line={1} glow={0.4} ghostO={0.5} outlineW={5} />
        </g>
        <g opacity={hO}>
          <PolyLine P={HEX} m={SH} p={hexP} w={6} fill={AMB} fo={0.0} />
          <Txt p={SH([3.667, 3])} text="n sides" size={56} o={N(f, at(scene, 1, 0.35), 10)} />
          {c3 > 0 && (
            <g opacity={c3}>
              <Ln a={SH(p2)} b={SH(ext)} color={AMB} w={6} dash="12 9" />
              <Sec c={SH(p2)} r={56} a0={o0} a1={o1} fill={AMB} fo={0.45} w={3} />
            </g>
          )}
        </g>
        <g opacity={dartO}>
          <polygon points={dart.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.muted} strokeWidth={7} strokeLinejoin="round" />
          <line x1={575} y1={415} x2={705} y2={565} stroke={C.muted} strokeWidth={12} strokeLinecap="round" opacity={N(f, at(scene, 3, 0.55), 8)} />
          <line x1={705} y1={415} x2={575} y2={565} stroke={C.muted} strokeWidth={12} strokeLinecap="round" opacity={N(f, at(scene, 3, 0.55), 8)} />
        </g>
        <g opacity={sqO}>
          <PolyLine P={sq} m={SQ} w={8} fill={VIO} fo={0.08} />
          {[0, 1, 2, 3].map((i) => {
            const q = sq[i];
            const nx = sq[(i + 1) % 4];
            const pv = sq[(i + 3) % 4];
            return <RightMark key={i} at={SQ(q)} toward={SQ(nx)} along={SQ(pv)} color={VIO} s={30 + 8 * pulseI(i)} o={N(f, at(scene, 4, 0.5 + 0.05 * i), 8)} />;
          })}
          {[0, 1, 2, 3].map((i) => {
            const q = sq[i];
            const c = lerp(SQ(q), SQ([1.25, 1.25]), 0.5);
            return <Txt key={i} p={c} text="90°" size={42} color={VIO} o={N(f, at(scene, 5, 0.2 + i * 0.15), 8)} />;
          })}
        </g>
      </Stage>
      <Eq x={730} y={140} start={at(scene, 0, 0.62)} tex={`${tA()} + ${tB()} + ${tCc()} = ${tG('180^\\circ')}`} size={72} bg />
      <TCard
        x={730}
        y={280}
        size={72}
        start={at(scene, 1, 0.4)}
        toks={[
          { tex: '\\text{inside sum}', color: VIO, show: at(scene, 1, 0.45) },
          { tex: '=', show: at(scene, 1, 0.56) },
          { tex: '(n - 2)', show: at(scene, 1, 0.66) },
          { tex: '\\times', show: at(scene, 1, 0.78) },
          { tex: '180^\\circ', color: GRN, show: at(scene, 1, 0.84) },
        ]}
      />
      <TCard
        x={730}
        y={415}
        size={72}
        start={at(scene, 2, 0.4)}
        toks={[
          { tex: '\\text{outside sum}', color: AMB, show: at(scene, 2, 0.45) },
          { tex: '=', show: at(scene, 2, 0.6) },
          { tex: '360^\\circ', color: GRN, show: at(scene, 2, 0.78) },
        ]}
      />
      <Pillx x={730} y={570} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={at(scene, 3, 0.2)} out={at(scene, 4, 0)} size={40}>
        no dents: every corner points outward
      </Pillx>
      <Eq x={820} y={585} start={at(scene, 4, 0.2)} tex="4 - 2 = 2" size={64} />
      <Eq x={820} y={665} start={at(scene, 4, 0.55)} tex={`2 \\times 180^\\circ = ${tG('360^\\circ')}`} size={64} />
      <Eq x={820} y={750} start={at(scene, 5, 0.3)} tex={`4 \\times 90^\\circ = ${tG('360^\\circ')}`} size={64} />
      <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: 1330, top: 760, opacity: N(f, at(scene, 5, 0.75), 8) }}>
        <circle cx={27} cy={27} r={27} fill={C.primary} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Chime at={at(scene, 5, 0.95)} />
      {void [t3, B_, A_, C_, TRI, Ac, BLU, PINK, RED, Dt, Chev, inside]}
    </>
  );
};

// =====================================================================================
export const FP = view(190, 600, 62);
const M1: [number, number] = [1.5, 3];
const M2: [number, number] = [6, 3];

export const ProofTri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = 66;
  const rot1 = 180 * N(f, at(scene, 2, 0.46), 40);
  const rot2 = 180 * N(f, at(scene, 3, 0.36), 40);
  const lineP = N(f, at(scene, 1, 0.1), 30);
  const zO = N(f, at(scene, 2, 0.05), 10) * (1 - N(f, at(scene, 3, 0), 10));
  const bO = N(f, at(scene, 3, 0.05), 10) * (1 - N(f, at(scene, 4, 0), 10));
  const p = (q: [number, number]) => FP(q);
  const m1 = p(M1);
  const m2 = p(M2);
  const vA = p(A_);
  const vB = p(B_);
  const vC = p(C_);
  const [a0, a1] = inside(TRI, 0);
  const [b0, b1] = inside(TRI, 1);
  const [c0, c1] = inside(TRI, 2);
  const glow = N(f, at(scene, 4, 0.55), 16);
  const lab = (s: string, q: [number, number], col: string) => <Txt p={p(q)} text={s} size={52} color={col} />;
  return (
    <>
      <Stage>
        {/* top line */}
        <Ln a={p([3, 6])} b={p([-2, 6])} p={lineP} color={C.ink} w={5} />
        <Ln a={p([3, 6])} b={p([10, 6])} p={lineP} color={C.ink} w={5} />
        <Ln a={p([-2, 6])} b={p([10, 6])} p={glow} color={GRN} w={9} glow={glow} />
        <Chev p={p([7, 0])} a={0} o={lineP} />
        <Chev p={p([8.2, 6])} a={0} o={lineP} />
        <polygon points={TRI.map((q) => p(q).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        {/* the three corner arcs (violet A, pink B, blue C) */}
        <Ac c={vA} r={56} a0={a0} a1={a1} color={VIO} w={9} />
        <Ac c={vB} r={56} a0={b0} a1={b1} color={PINK} w={9} />
        <Ac c={vC} r={56} a0={c0} a1={c1} color={BLU} w={9} o={1 - N(f, at(scene, 4, 0.05), 8)} />
        {lab('A', [-0.7, -0.55], VIO)}
        {lab('B', [9.7, -0.55], PINK)}
        {lab('C', [3, 6.8], BLU)}
        {/* the violet Z: spins about the middle of CA */}
        <g opacity={zO} transform={`rotate(${-rot1} ${m1[0]} ${m1[1]})`}>
          <Ln a={vA} b={p([4, 0])} color={VIO} w={11} />
          <Ln a={vA} b={vC} color={VIO} w={11} />
          <Ln a={vC} b={p([-1, 6])} color={VIO} w={11} />
          <Sec c={vA} r={R} a0={a0} a1={a1} fill={VIO} fo={0.5} w={3} />
        </g>
        {N(f, at(scene, 2, 0.46), 40) >= 1 && <Sec c={vC} r={R} a0={180} a1={180 + a1} fill={VIO} fo={0.5} w={3} o={1 - zO} />}
        {/* the pink backwards Z */}
        <g opacity={bO} transform={`rotate(${-rot2} ${m2[0]} ${m2[1]})`}>
          <Ln a={vB} b={p([5, 0])} color={PINK} w={11} />
          <Ln a={vB} b={vC} color={PINK} w={11} />
          <Ln a={vC} b={p([7, 6])} color={PINK} w={11} />
          <Sec c={vB} r={R} a0={b0} a1={b1} fill={PINK} fo={0.5} w={3} />
        </g>
        {N(f, at(scene, 3, 0.36), 40) >= 1 && <Sec c={vC} r={R} a0={315} a1={360} fill={PINK} fo={0.5} w={3} o={1 - bO} />}
        <Sec c={vC} r={R} a0={c0} a1={c1} fill={BLU} fo={0.4} w={3} o={N(f, at(scene, 4, 0.1), 8)} />
        <Dt p={m1} r={9} o={zO} color={C.ink} />
        <Dt p={m2} r={9} o={bO} color={C.ink} />
        <Txt p={p([8, 6.95])} text="180°" size={60} color={GRN} o={glow} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 190 }}>
        <Pillx x={0} y={0} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={at(scene, 1, 0.5)} out={at(scene, 2, 0)} size={44}>
          parallel lines
        </Pillx>
        <Pillx x={0} y={0} color={VIO} start={at(scene, 2, 0.08)} out={at(scene, 3, 0)} size={44}>
          Z: equal angles
        </Pillx>
        <Pillx x={0} y={0} color={PINK} start={at(scene, 3, 0.08)} out={at(scene, 4, 0)} size={44}>
          flipped Z: equal angles
        </Pillx>
      </div>
      <Eq x={880} y={320} start={at(scene, 4, 0.5)} tex={`${tA()} + ${tCc()} + ${tB()} = ${tG('180^\\circ')}`} size={72} bg />
      <Chime at={at(scene, 4, 0.92)} />
      {void [lerp, HEX, PolyLine, C_, AMB]}
    </>
  );
};
