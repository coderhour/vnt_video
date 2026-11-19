import { useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SignOff } from '../../lib/Brand';
import { Pillx, AMB, BLU, GRN, Ln, PINK, Sec, Txt, VIO, pol } from './geo';
import { Big, Card, FigP, HLine, Hl, MP, N, SecLab, T0, TEAL, U0, kOf, type SecFn } from './kit';
import { Eq, Say, view, win } from './parts';
import { E1Fig } from './s3';

type P2 = [number, number];
const tc = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const GR = '#9aa1b0';

// ---------------- traps ----------------
const TM = MP; // figure T uses figure P's frame
const E1S = view(40, 540, 55);
const E3S = view(110, 400, 55);

const Mark: React.FC<{ x: number; y: number; ok: boolean; o: number }> = ({ x, y, ok, o }) =>
  o <= 0 ? null : (
    <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );

const Small3: React.FC<{ pinkO: number; tealO: number; o: number }> = ({ pinkO, tealO, o }) => {
  const m = E3S;
  const k = 55;
  const pt = (n: string, p: P2, dy: number) => <Txt key={n} p={[m(p)[0], m(p)[1] + dy]} text={n} size={44} o={o} />;
  const A: P2 = [0, 4];
  const B: P2 = [1.3, 0];
  const Cc: P2 = [4.21, 4];
  const D: P2 = [6.24, 0];
  const E: P2 = [8.7, 4];
  return (
    <g opacity={o}>
      <Ln a={m([-1, 4])} b={m([9.7, 4])} color={C.ink} w={4} />
      <Ln a={m([-1, 0])} b={m([9.7, 0])} color={C.ink} w={4} />
      <Txt p={m([10.3, 4])} text="m" size={44} />
      <Txt p={m([10.3, 0])} text="n" size={44} />
      {[A, B, Cc, D, E].slice(0, 4).map((p, i) => <Ln key={i} a={m(p)} b={m([A, B, Cc, D, E][i + 1])} color={C.ink} w={5} />)}
      <Ln a={m(A)} b={m(B)} color={PINK} w={10} o={0.6 * pinkO} />
      <Ln a={m(D)} b={m(Cc)} color={TEAL} w={10} o={0.6 * tealO} />
      <Sec c={m(A)} r={0.8 * k} a0={-72} a1={0} fill={PINK} fo={0.4} w={3} />
      <Sec c={m(D)} r={0.8 * k} a0={116.9} a1={180} fill={TEAL} fo={0.4} w={3} />
      <Txt p={pol(m(A), 1.9 * k, -36)} text="44°" size={44} color={PINK} />
      <Txt p={pol(m(D), 1.9 * k, 148)} text="56°" size={44} color={TEAL} />
      {pt('A', A, -42)}
      {pt('B', B, 46)}
      {pt('C', Cc, -42)}
      {pt('D', D, 46)}
      {pt('E', E, -42)}
    </g>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const k = kOf(TM);
  const U = TM(U0);
  const T = TM(T0);
  const figT = 1 - N(f, l(2, 0), 10);
  const secs: SecFn = () => undefined;
  const e1o = N(f, l(2, 0), 10);
  const mm = E1S;
  const kk = 55;
  const T1: P2 = [5, 6];
  const U1: P2 = [8.19, 0];
  const cSegs: [P2, P2][] = [[mm(T1), mm([8.2, 6])], [mm(T1), mm(U1)], [mm(U1), mm([11.2, 0])]];
  return (
    <>
      <Stage>
        <g opacity={figT}>
          <Ln a={TM([-1, 5])} b={TM([12, 5])} color={C.ink} w={4} />
          <Ln a={TM([-1, -1.1])} b={TM([12, 0.73])} color={C.ink} w={4} />
          <Ln a={TM([4.09, 7.5])} b={TM([7.73, -2.5])} color={C.ink} w={4} />
          <Sec c={T} r={0.8 * k} a0={290} a1={360} fill={BLU} fo={0.35} w={3} o={N(f, l(1, 0.35), 10)} />
          <Txt p={pol(T, 1.9 * k, 325)} text="70°" size={44} color={BLU} o={N(f, l(1, 0.4), 10)} />
          <Sec c={U} r={0.8 * k} a0={290} a1={368} fill={C.red} fo={0.35} w={3} o={N(f, l(1, 0.6), 10)} />
          <Txt p={pol(U, 1.9 * k, 329)} text="78°" size={44} color={C.red} o={N(f, l(1, 0.65), 10)} />
          {void secs}
        </g>
        <g opacity={e1o}>
          <E1Fig m={E1S} />
          <Hl segs={cSegs} p={N(f, l(3, 0.1), 30)} o={0.6 * N(f, l(3, 0.05), 6)} />
        </g>
        {void Small3}
        {void kk}
      </Stage>
      <Pillx x={1000} y={160} color={C.red} start={l(0, 0.45)} out={l(2, 0)} size={64}>
        only LOOKS parallel
      </Pillx>
      <Eq x={1000} y={330} start={l(1, 0.65)} out={l(2, 0)} size={100} tex={`${tc('#3c83f6', '70^\\circ')} ${tc('#ef4343', '\\neq')} ${tc('#ef4343', '78^\\circ')}`} />
      <Eq x={780} y={200} start={l(2, 0.6)} out={l(3, 0)} size={80} tex={`x = ${tc('#ef4343', '62^\\circ')}`} />
      <Mark x={1150} y={210} ok={false} o={N(f, l(2, 0.8), 8) * (1 - N(f, l(3, 0), 10))} />
      <Eq x={780} y={330} start={l(3, 0.45)} size={72} tex={`x = 180^\\circ - 62^\\circ = ${tc('#21c45d', '118^\\circ')}`} />
      <Mark x={1700} y={345} ok o={N(f, l(3, 0.75), 8)} />
    </>
  );
};

// ---------------- tips ----------------
const TP = view(95, 542, 55);
const FB = view(87.5, 650, 75);
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const figP = 0;
  const figB = 1;
  const A: P2 = [1, 6];
  const B: P2 = [1, 0];
  const P: P2 = [5.24, 3.55];
  const a = FB(A);
  const b = FB(B);
  const p = FB(P);
  const K = 75;
  const bend = N(f, l(1, 0.78), 8);
  return (
    <>
      <Stage>
        <g opacity={figP}>
          <FigP m={TP} arrows={1} />
          {(['UL', 'LR'] as const).map((k) => <SecLab key={k} m={TP} c="T" k={k} text="sharp" size={40} rr={2.3} o={N(f, l(0, 0.25), 10)} />)}
          {(['UR', 'LL'] as const).map((k) => <SecLab key={k} m={TP} c="T" k={k} text="wide" size={40} rr={2.3} o={N(f, l(0, 0.4), 10)} />)}
        </g>
        <g opacity={figB}>
          <HLine m={FB} y={6} x0={-0.5} x1={8} chev={1} chevX={7} label="m" labelX={8.5} />
          <HLine m={FB} y={0} x0={-0.5} x1={8} chev={1} chevX={7} label="n" labelX={8.5} />
          <HLine m={FB} y={3.55} x0={-0.5} x1={8} p={N(f, l(1, 0.1), 20)} color={VIO} w={3} dash="12 9" chev={N(f, l(1, 0.3), 10)} chevX={7} />
          <Ln a={a} b={p} color={C.ink} w={5} />
          <Ln a={p} b={b} color={C.ink} w={5} />
          <Sec c={a} r={0.8 * K} a0={-30} a1={0} fill={PINK} fo={0.4} w={3} o={N(f, l(0, 0.5), 10)} />
          <Sec c={b} r={0.8 * K} a0={0} a1={40} fill={TEAL} fo={0.4} w={3} o={N(f, l(0, 0.6), 10)} />
          <Sec c={p} r={0.8 * K} a0={150} a1={220} fill={GR} fo={0.3} w={3} o={1 - N(f, l(1, 0.3), 10)} />
          <Sec c={p} r={0.8 * K * 1.1} a0={150} a1={180} fill={PINK} fo={0.45} w={3} o={N(f, l(1, 0.4), 10)} />
          <Sec c={p} r={0.8 * K * 1.1} a0={180} a1={220} fill={TEAL} fo={0.45} w={3} o={N(f, l(1, 0.55), 10)} />
          <Txt p={pol(a, 2.3 * K, -15)} text="30°" size={44} color={PINK} o={N(f, l(0, 0.55), 10)} />
          <Txt p={pol(b, 2.3 * K, 20)} text="40°" size={44} color={TEAL} o={N(f, l(0, 0.65), 10)} />
          <Txt p={pol(p, 1.65 * K, 185)} text="?" size={52} o={N(f, l(0, 0.7), 10) * (1 - bend)} />
          <Txt p={pol(p, 1.65 * K, 185)} text="70°" size={52} color={GRN} o={bend} />
          <Txt p={pol(p, 2.5 * K, 165)} text="30°" size={44} color={PINK} o={N(f, l(1, 0.5), 10)} />
          <Txt p={pol(p, 2.5 * K, 200)} text="40°" size={44} color={TEAL} o={N(f, l(1, 0.6), 10)} />
          {[['A', a, [-34, -34]], ['B', b, [-34, 34]], ['P', p, [40, 0]]].map(([n, q, o]) => (
            <Txt key={n as string} p={[(q as P2)[0] + (o as P2)[0], (q as P2)[1] + (o as P2)[1]]} text={n as string} size={44} />
          ))}
        </g>
      </Stage>
      <Pillx x={980} y={180} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={l(0, 0.55)} size={46}>
        both on the bend side
      </Pillx>
      <Eq x={980} y={330} start={l(1, 0.62)} size={80} bg tex={`${tc('#e8559a', '30^\\circ')} + ${tc('#14b8a6', '40^\\circ')} = ${tc('#0cc281', '70^\\circ')}`} />
      {void [AMB, win, Say, figP, TP, SecLab]}
    </>
  );
};

// ---------------- summary ----------------
const SM = view(80, 500, 45);
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const rowStyle = (start: number): React.CSSProperties => ({ display: 'flex', alignItems: 'center', gap: 22, opacity: N(f, start, 10), transform: `translateY(${(1 - N(f, start, 10)) * 14}px)` });
  const eq = (c: string) => ({ fontSize: 44, fontWeight: 800, color: C.muted, marginLeft: 6 }) as React.CSSProperties;
  void eq;
  return (
    <>
      <Stage>
        <g opacity={N(f, l(0, 0.1), 12)}>
          <FigP m={SM} arrows={1} />
        </g>
      </Stage>
      <Card x={760} y={140} start={l(0, 0.1)} pad="8px 34px">
        <span style={{ fontSize: 56, fontWeight: 900 }}>
          Parallel lines: only <span style={{ color: BLU }}>2</span> <span style={{ color: AMB }}>angle sizes</span>
        </span>
      </Card>
      <Card x={760} y={250} start={l(1, 0.05)} pad="8px 40px 12px">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={rowStyle(l(1, 0.1))}>
            <Big color={VIO} size={64}>F</Big>
            <Tex tex="=" size={64} />
            <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>equal</span>
          </div>
          <div style={rowStyle(l(1, 0.5))}>
            <Big color={VIO} size={64}>Z</Big>
            <Tex tex="=" size={64} />
            <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>equal</span>
          </div>
          <div style={rowStyle(l(1, 0.85))}>
            <Big color={VIO} size={64}>C</Big>
            <Tex tex={`= ${tc('#0cc281', '180^\\circ')}`} size={64} />
          </div>
        </div>
      </Card>
      <Pillx x={1180} y={270} color={C.red} start={l(2, 0.1)} size={50}>
        parallel lines only!
      </Pillx>
      <Pillx x={1180} y={360} color={VIO} start={l(2, 0.5)} size={40}>
        stuck at a bend?
      </Pillx>
      <Pillx x={1180} y={435} color={VIO} start={l(2, 0.6)} size={40}>
        draw a helper parallel line
      </Pillx>
      <Eq x={760} y={572} start={l(3, 0.15)} size={52} tex={`\\text{C: } 180^\\circ - 62^\\circ = ${tc('#21c45d', '118^\\circ')}`} />
      <Eq x={760} y={652} start={l(3, 0.42)} size={52} tex={`\\text{zigzag: } 22^\\circ + 33^\\circ = ${tc('#21c45d', '55^\\circ')}`} />
      <Eq x={760} y={732} start={l(3, 0.7)} size={52} tex={`\\text{chain of Z's: } 68^\\circ,\\ 56^\\circ,\\ ${tc('#21c45d', '62^\\circ')}`} />
      <SignOff start={at(scene, 4, 0.72)} text="Happy angle hunting!" />
      {void [T0, Ln, Sec, SecLab, HLine]}
    </>
  );
};
