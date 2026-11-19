import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Pillx, AMB, BLU, GRN, VIO } from './geo';
import { Arrow, Big, Card, FigP, GREY, Hl, MP, N, PL, SECS, SecLab, T0, TR1, U0, at2, type SecFn } from './kit';
import { CHIME, Eq, Say, win } from './parts';

const KEYS = ['UR', 'UL', 'LL', 'LR'] as const;
const L = (scene: Parameters<SceneComponent>[0]['scene']) => (i: number, t = 0) => at(scene, i, t);
void Arrow;

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const s0 = l(0, 0.3);
  const rc = l(0, 0.62);
  const idx = (c: 'T' | 'U', k: string) => (c === 'T' ? 0 : 4) + KEYS.indexOf(k as (typeof KEYS)[number]);
  const secs: SecFn = (c, k) => {
    const i = idx(c, k);
    const a = s0 + i * 7;
    const re = f >= rc;
    return { fill: re ? undefined : GREY, pulse: re ? 0 : PL(f, a, a + 8), pop: re ? 1 - N(f, rc, 14) : 0 };
  };
  const count = Math.max(0, Math.min(8, Math.floor((f - s0) / 7) + 1));
  return (
    <>
      <Stage>
        <FigP secs={secs} />
      </Stage>
      {f >= s0 && (
        <div style={{ position: 'absolute', left: 1120, top: 130, display: 'flex', alignItems: 'baseline', gap: 24, opacity: 1 - N(f, rc + 20, 10) }}>
          <span style={{ fontSize: 190, fontWeight: 900, color: C.ink, lineHeight: 1 }}>{count}</span>
          <span style={{ fontSize: 64, fontWeight: 800, color: C.muted }}>angles</span>
        </div>
      )}
      <Card x={1080} y={270} start={rc}>
        <Big color={BLU} size={130}>2</Big>
        <Big color={AMB} size={96}>sizes</Big>
      </Card>
      <Sequence from={rc} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.25} />
      </Sequence>
    </>
  );
};

// =====================================================================================
export const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const chips = ['zigzags', 'triangles', 'trapezoids'];
  return (
    <>
      <Stage>
        <FigP />
      </Stage>
      <div style={{ position: 'absolute', left: 1040, top: 140, fontSize: 100, fontWeight: 900, lineHeight: 1.05, opacity: N(f, l(1, 0.04)), transform: `translateY(${(1 - N(f, l(1, 0.04))) * 24}px)` }}>
        Parallel <span style={{ color: BLU }}>Lines</span>
        <br />
        <span style={{ color: AMB }}>&amp;</span> <span style={{ color: GRN }}>Angles</span>
      </div>
      {chips.map((c, i) => {
        const o = N(f, l(1, 0.4 + i * 0.14), 10);
        return (
          <div key={c} style={{ position: 'absolute', left: 1040 + (i === 2 ? 0 : i * 300), top: i === 2 ? 480 : 380, background: C.card, borderRadius: 999, padding: '8px 32px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}>
            {c}
          </div>
        );
      })}
    </>
  );
};

// =====================================================================================
const tcol = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const m = MP;
  // which sectors are bright: base 0.2
  const bright = (c: 'T' | 'U', k: string): number => {
    let b = 0;
    b = Math.max(b, (c === 'T' ? PL(f, l(1, 0.3), l(1, 0.5)) : 0) + (c === 'U' ? PL(f, l(1, 0.55), l(1, 0.8)) : 0));
    const hi = (cond: boolean, a: number, e: number) => (cond ? win(f, a, e) : 0);
    b = Math.max(b, hi(c === 'T' && k === 'LR', l(2, 0), l(5, 0)));
    b = Math.max(b, hi(c === 'U' && k === 'LR', l(2, 0), l(3, 0)));
    b = Math.max(b, hi(c === 'U' && k === 'UL', l(3, 0), l(4, 0)));
    b = Math.max(b, hi(c === 'U' && k === 'UR', l(4, 0), l(5, 0)));
    b = Math.max(b, win(f, l(6, 0)));
    return Math.min(1, b);
  };
  const trO = f < l(1, 0) ? 1 - 0.8 * N(f, l(0, 0), 12) : 0.2 + 0.8 * Math.max(N(f, l(1, 0), 12), N(f, l(6, 0), 10));
  const secs: SecFn = (c, k) => {
    const b = bright(c, k);
    const pulsing = c === 'T' ? PL(f, l(1, 0.3), l(1, 0.5)) : PL(f, l(1, 0.55), l(1, 0.8));
    const pulsed = (f >= l(1, 0.3) && f < l(2, 0) ? pulsing : 0) * 0.9;
    const sel = (c === 'T' && k === 'LR' && f >= l(2, 0) && f < l(5, 0)) || (c === 'U' && k === 'LR' && f >= l(2, 0) && f < l(3, 0)) || (c === 'U' && k === 'UL' && f >= l(3, 0) && f < l(4, 0)) || (c === 'U' && k === 'UR' && f >= l(4, 0) && f < l(5, 0));
    const ul = (c === 'T' && (k === 'UL' || k === 'UR') && f >= l(6, 0.55)) ? PL(f, l(6, 0.6), l(6, 0.7)) : 0;
    const dim = (1 - N(f, l(0, 0), 12)) * 0.8 + 0.2; // L1: fades to 20 %
    const o = f < l(1, 0) ? dim : Math.max(0.2, b);
    return { o: f < l(0, 0) ? 1 : o, pulse: sel ? 0.6 * N(f, l(2, 0), 10) : pulsed + ul };
  };
  const pt = (p: [number, number]) => m(p);
  const T = m(T0);
  const U = m(U0);
  const F_ = (f0: number, i: number): { p: number } => ({ p: N(f, l(i, 0.12), 40) * (f0 === 0 ? 1 : 1) });
  const hl = (i: number, nextI: number) => ({ p: F_(0, i).p, o: 0.6 * (1 - N(f, l(nextI, 0), 10)) });
  const hF = hl(2, 3);
  const hZ = hl(3, 4);
  const hC = hl(4, 5);
  const showLab = N(f, l(6, 0.2), 8);
  const showLabU = N(f, l(6, 0.38), 8);
  const lab = (c: 'T' | 'U', k: (typeof KEYS)[number], o: number) => <SecLab key={c + k} c={c} k={k} text={k === 'UL' || k === 'LR' ? '70°' : '110°'} o={o} size={44} />;
  const trLab = N(f, l(1, 0.1), 10) * (1 - N(f, l(2, 0), 10));
  const mid: [number, number] = [(T[0] + U[0]) / 2, (T[1] + U[1]) / 2];
  const lx = mid[0] + 62 * 0.94;
  const ly = mid[1] - 62 * 0.342;
  const rowOut = l(6, 0);
  return (
    <>
      <Stage>
        <FigP secs={secs} trO={trO} arrows={N(f, l(0, 0.35), 14)} mGlow={win(f, l(6, 0.68), l(6, 0.98))} />
        <Hl segs={[[T, pt([7.5, 5])], [T, pt([7.33, -1.41])], [U, pt([9.32, 0])]]} p={hF.p} o={hF.o} />
        <Hl segs={[[T, pt([7.5, 5])], [T, U], [U, pt([4.32, 0])]]} p={hZ.p} o={hZ.o} />
        <Hl segs={[[T, pt([7.5, 5])], [T, U], [U, pt([9.32, 0])]]} p={hC.p} o={hC.o} />
        <g opacity={trLab}>
          <text x={lx} y={ly} fontSize={40} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central" transform={`rotate(70 ${lx} ${ly})`} stroke={C.bg} strokeWidth={8} paintOrder="stroke">
            transversal
          </text>
        </g>
        {KEYS.map((k) => lab('T', k, showLab * (1 - N(f, l(6, 0.55), 10))))}
        {KEYS.map((k) => lab('U', k, showLabU * (1 - N(f, l(6, 0.55), 10))))}
        {void SECS}
        {void at2}
        {void TR1}
      </Stage>
      <Pillx x={1040} y={160} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={l(0, 0.2)} out={l(1, 0)} size={46}>
        point the same way, never meet
      </Pillx>
      <Pillx x={1040} y={160} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={l(1, 0.35)} out={l(2, 0)} size={46}>
        4 angles at each crossing
      </Pillx>
      <Card x={1040} y={160} start={l(2, 0.4)} out={rowOut}>
        <Big color={VIO}>F</Big>
        <span style={{ fontSize: 54, fontWeight: 800 }}>corresponding</span>
        <Tex tex="=" size={80} />
      </Card>
      <Card x={1040} y={310} start={l(3, 0.4)} out={rowOut}>
        <Big color={VIO}>Z</Big>
        <span style={{ fontSize: 54, fontWeight: 800 }}>alternate</span>
        <Tex tex="=" size={80} />
      </Card>
      <Card x={1040} y={460} start={l(4, 0.4)} out={rowOut} pad="10px 34px 14px">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <Big color={VIO}>C</Big>
            <span style={{ fontSize: 54, fontWeight: 800 }}>same-side</span>
          </div>
          <Tex tex={`${tcol('#3c83f6', 'a')} + ${tcol('#f59f0a', '(180^\\circ - a)')} = ${tcol('#0cc281', '180^\\circ')}`} size={64} />
        </div>
      </Card>
      <Pillx x={1040} y={720} color={C.red} start={l(5, 0.2)} out={rowOut} size={46}>
        parallel lines only!  &gt;
      </Pillx>
      <Say x={1040} y={150} start={l(6, 0.05)} out={l(6, 0.55)} size={56} w={880}>
        one angle is <span style={{ color: BLU }}>70°</span>: every angle is <span style={{ color: BLU }}>70°</span> or <span style={{ color: AMB }}>110°</span>
      </Say>
      <Eq x={1040} y={380} start={l(6, 0.66)} size={80} bg tex={`${tcol('#3c83f6', '70^\\circ')} + ${tcol('#f59f0a', '110^\\circ')} = ${tcol('#0cc281', '180^\\circ')}`} />
    </>
  );
};
