import { useCurrentFrame } from 'remotion';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Pillx, AMB, BLU, GRN, Ln, PINK, Sec, Txt, VIO, pol } from './geo';
import { Card, Glow, HLine, Hl, N, PL, RUST, TEAL, kOf } from './kit';
import { Chime, Chips, Eq, Say, TICK, view, win, type ChipState } from './parts';

type P2 = [number, number];
const tc = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const SUCC = C.green;
const PAUSE = <>暂停，试一试<span style={{ color: C.primary }}>！</span></>;
const GR = '#9aa1b0';

// =====================================================================================
// Example 1
const E1 = view(50, 696, 75);
const T1: P2 = [5, 6];
const U1: P2 = [8.19, 0];
const TR_A: P2 = [4.18, 7.55];
const TR_B: P2 = [9.01, -1.55];

export const E1Fig: React.FC<{ m?: (p: P2) => P2; xo?: number; xText?: string; xColor?: string; small?: boolean; hide?: boolean }> = ({ m = E1, xo = 1, xText = 'x°', xColor = C.ink }) => {
  const k = kOf(m);
  return (
    <g>
      <HLine m={m} y={6} x0={0} x1={12} chev={1} chevX={10.5} label="m" labelX={12.5} lab={Math.max(44, 44 * (k / 75))} />
      <HLine m={m} y={0} x0={0} x1={12} chev={1} chevX={10.5} label="n" labelX={12.5} lab={Math.max(44, 44 * (k / 75))} />
      <Ln a={m(TR_A)} b={m(TR_B)} color={C.ink} w={4} />
      <Sec c={m(T1)} r={0.8 * k} a0={298} a1={360} fill={BLU} fo={0.35} w={3} />
      <Txt p={pol(m(T1), 1.75 * k, 329)} text="62°" size={Math.max(44, 44 * (k / 75))} color={BLU} />
      <Sec c={m(U1)} r={0.8 * k} a0={0} a1={118} fill={AMB} fo={0.35} w={3} o={xo} />
      <Txt p={pol(m(U1), 1.75 * k, 59)} text={xText} size={Math.max(44, 44 * (k / 75))} color={xColor} o={xo} />
    </g>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = E1;
  const k = kOf(m);
  const solved = N(f, l(3, 0.72), 8);
  const cSegs: [P2, P2][] = [[m(T1), m([8.2, 6])], [m(T1), m(U1)], [m(U1), m([11.2, 0])]];
  const slide = Math.min(1, Math.max(0, (f - l(4, 0.1)) / 50));
  const se = slide * slide * (3 - 2 * slide);
  const dx = (U1[0] - T1[0]) * 75 * se;
  const dy = (T1[1] - U1[1]) * 75 * se;
  const poly = (ps: P2[]) => ps.map((p) => m(p).join(',')).join(' ');
  return (
    <>
      <Stage>
        <g opacity={N(f, l(1, 0), 10)}>
          <polygon points={poly([[0, 6], [12, 6], [12, 0], [0, 0]])} fill="#8a91a0" fillOpacity={0.1} />
          <polygon points={poly([T1, [12, 6], [12, 0], U1])} fill={VIO} fillOpacity={0.13} />
        </g>
        <Glow a={pol(m(U1), 2.4 * k, 298)} b={pol(m(U1), 2.4 * k, 118)} g={win(f, l(4, 0.55), l(4, 0.99))} />
        <E1Fig xText={solved > 0.5 ? '118°' : 'x°'} xColor={solved > 0.5 ? SUCC : C.ink} />
        <Hl segs={cSegs} p={N(f, l(2, 0.05), 40)} o={0.6 * (1 - N(f, l(4, 0.9), 10)) * N(f, l(2, 0.05), 6)} />
        {/* L2 tags */}
        <Txt p={m([1.7, 3])} text="两线之间" size={46} color={C.muted} o={N(f, l(1, 0.3), 10)} />
        <Txt p={m([10.1, 3])} text="同一侧" size={46} color={VIO} o={N(f, l(1, 0.7), 10)} />
        {/* L5: blue copy slides down */}
        {f >= l(4, 0.1) && <Sec c={m(T1)} r={0.8 * k} a0={298} a1={360} fill={BLU} fo={0.45} stroke={BLU} w={3} tf={`translate(${dx} ${dy})`} o={0.9} />}
      </Stage>
      <Card x={1040} y={140} start={0} pad="12px 30px">
        <div style={{ fontSize: 52, fontWeight: 800, whiteSpace: 'normal', width: 800, lineHeight: 1.25 }}>
          直线<i>m</i>和<i>n</i>平行。<br />求<b>x</b>。
        </div>
      </Card>
      <Card x={1040} y={330} start={l(2, 0.45)}>
        <span style={{ fontSize: 100, fontWeight: 900, color: VIO, lineHeight: 1 }}>C</span>
        <span style={{ fontSize: 80, fontWeight: 900 }}>= <span style={{ color: GRN }}>180°</span></span>
      </Card>
      <Eq x={1040} y={490} start={l(3, 0.08)} size={64} bg tex={`${tc('#f59f0a', 'x')} + ${tc('#3c83f6', '62^\\circ')} = ${tc('#0cc281', '180^\\circ')}`} />
      <Eq x={1040} y={600} start={l(3, 0.4)} size={64} bg tex={`x = 180^\\circ - 62^\\circ = ${tc('#21c45d', '118^\\circ')}`} />
      <Eq x={1040} y={710} start={l(4, 0.55)} size={64} bg tex={`${tc('#3c83f6', '62^\\circ')} + ${tc('#f59f0a', '118^\\circ')} = ${tc('#0cc281', '180^\\circ')}`} />
      <Chime at={l(3, 0.86)} />
    </>
  );
};

// =====================================================================================
// Example 2 (off-scale figure: drawn angles are not the labelled ones)
const E2 = view(87.5, 650, 75);
const A2: P2 = [1, 6];
const P2_: P2 = [5.51, 3.6];
const Q2: P2 = [3.29, 1.6];
const B2: P2 = [5.58, 0];
const K2 = 75;
const R2 = 0.8 * K2;
const CHOICES2 = ['49', '55', '60', '87', '131'];

type E2S = {
  path?: number;
  given?: number[]; // pop of 22, 71, 38
  x?: string;
  xColor?: string;
  helpers?: [number, number]; // p, q draw progress
  chev?: number;
  hl?: { segs: [P2, P2][]; p: number; o: number }[];
  pink?: number;
  teal?: number;
  rust?: number;
  rustP?: number;
  pulseLines?: number;
  flash?: [number, number];
  xo?: number;
};

const Fig2: React.FC<E2S> = ({ path = 1, given = [1, 1, 1], x = 'x°', xColor = C.ink, helpers = [0, 0], chev = 0, hl = [], pink = 0, teal = 0, rust = 0, rustP = 0, pulseLines = 0, flash = [0, 0], xo = 1 }) => {
  const m = E2;
  const A = m(A2);
  const P = m(P2_);
  const Q = m(Q2);
  const B = m(B2);
  const cv = pulseLines > 0 ? VIO : C.ink;
  const lab = 44;
  return (
    <g>
      <HLine m={m} y={6} x0={-0.5} x1={9} chev={1} chevX={8} label="m" labelX={9.5} color={cv} />
      <HLine m={m} y={0} x0={-0.5} x1={9} chev={1} chevX={8} label="n" labelX={9.5} color={cv} />
      <HLine m={m} y={3.6} x0={-0.5} x1={9} p={helpers[0]} color={VIO} w={3} dash="12 9" chev={chev} chevX={8} />
      <HLine m={m} y={1.6} x0={-0.5} x1={9} p={helpers[1]} color={VIO} w={3} dash="12 9" chev={chev} chevX={8} />
      {/* angle sectors */}
      <Sec c={A} r={R2} a0={332} a1={360} fill={pink > 0 ? PINK : GR} fo={0.4} w={3} o={given[0]} />
      <Sec c={P} r={R2} a0={152} a1={222} fill={GR} fo={0.3} w={3} o={xo} />
      <Sec c={Q} r={R2} a0={-35} a1={42} fill={GR} fo={0.3} w={3} o={given[1]} />
      <Sec c={B} r={R2} a0={145} a1={180} fill={teal > 0 ? TEAL : GR} fo={0.4} w={3} o={given[2]} />
      <Sec c={P} r={R2 * 1.1} a0={152} a1={180} fill={PINK} fo={0.45} w={3} o={pink} />
      <Sec c={Q} r={R2 * 1.1} a0={-35} a1={0} fill={TEAL} fo={0.45} w={3} o={teal} />
      <Sec c={Q} r={R2 * 1.1} a0={0} a1={42} fill={RUST} fo={0.45} w={3} o={rust} />
      <Sec c={P} r={R2 * 1.1} a0={180} a1={222} fill={RUST} fo={0.45} w={3} o={rustP} />
      {/* path */}
      <Ln a={A} b={P} p={Math.min(1, path * 3)} color={C.ink} w={5} />
      <Ln a={P} b={Q} p={Math.max(0, Math.min(1, path * 3 - 1))} color={C.ink} w={5} />
      <Ln a={Q} b={B} p={Math.max(0, Math.min(1, path * 3 - 2))} color={C.ink} w={5} />
      {hl.map((h, i) => (
        <Hl key={i} segs={h.segs} p={h.p} o={h.o} />
      ))}
      <Ln a={A} b={P} color={VIO} w={9} o={0.55 * flash[0]} />
      <Ln a={Q} b={B} color={VIO} w={9} o={0.55 * flash[1]} />
      {[['A', A, [-36, -34]], ['P', P, [44, -14]], ['Q', Q, [-44, 8]], ['B', B, [14, 46]]].map(([n, p, o]) => (
        <Txt key={n as string} p={[(p as P2)[0] + (o as P2)[0], (p as P2)[1] + (o as P2)[1]]} text={n as string} size={lab} o={path} />
      ))}
      {/* labels */}
      <Txt p={pol(A, 2.3 * K2, 346)} text="22°" size={lab} color={pink > 0 ? PINK : C.ink} o={given[0]} />
      <Txt p={pol(P, 1.55 * K2, 187)} text={x} size={lab} color={xColor} o={xo} />
      <Txt p={pol(Q, 1.5 * K2, 10)} text="71°" size={lab} o={given[1]} />
      <Txt p={pol(B, 2.3 * K2, 162)} text="38°" size={lab} color={teal > 0 ? TEAL : C.ink} o={given[2]} />
      <Txt p={pol(P, 2.3 * K2, 166)} text="22°" size={lab} color={PINK} o={pink} />
      <Txt p={pol(Q, 2.3 * K2, -17.5)} text="38°" size={lab} color={TEAL} o={teal} />
      <Txt p={pol(Q, 2.3 * K2, 32)} text="33°" size={lab} color={RUST} o={rust} />
      <Txt p={pol(P, 2.3 * K2, 205)} text="33°" size={lab} color={RUST} o={rustP} />
    </g>
  );
};

const QCard: React.FC = () => (
  <div style={{ fontSize: 42, fontWeight: 700, whiteSpace: 'normal', width: 920, lineHeight: 1.28 }}>
    <span style={{ color: VIO, fontWeight: 900 }}>AMC 8风格</span> · 直线<i>m</i>和<i>n</i>平行。<span style={{ whiteSpace: 'nowrap' }}>折线A → P → Q → B。</span> <span style={{ whiteSpace: 'nowrap' }}>A处的角 = 22°，</span><span style={{ whiteSpace: 'nowrap' }}>∠PQB = 71°，</span><span style={{ whiteSpace: 'nowrap' }}>B处的角 = 38°。</span>求<b>x</b>。
  </div>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const items: ChipState[] = CHOICES2.map((c, i) => ({ label: c, start: l(2, 0.02 + i * 0.02) }));
  return (
    <>
      <Stage>
        <Fig2 path={N(f, l(0, 0.42), 45)} given={[N(f, l(1, 0.2), 8), N(f, l(1, 0.58), 8), N(f, l(1, 0.85), 8)]} />
      </Stage>
      <Card x={860} y={130} start={0}>
        <QCard />
      </Card>
      <Chips x={60} y={722} items={items} />
    </>
  );
};

const Pause2: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <Stage>
      <Fig2 />
    </Stage>
    <Card x={860} y={130} start={0}>
      <QCard />
    </Card>
    <Chips x={60} y={722} items={CHOICES2.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={620} tick={TICK} label={PAUSE} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => <Pause2 scene={scene} />;

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = E2;
  const A = m(A2);
  const P = m(P2_);
  const Q = m(Q2);
  const B = m(B2);
  const seg = (a: P2, b: P2): [P2, P2] => [m(a), m(b)];
  const zOut = (i: number, next: number) => 0.6 * (1 - N(f, l(next, 0), 8)) * N(f, l(i, 0.05), 6);
  const hl = [
    { segs: [seg(A2, [3.8, 6]), seg(A2, P2_), seg(P2_, [2.7, 3.6])], p: N(f, l(2, 0.08), 30), o: zOut(2, 3) },
    { segs: [seg(B2, [2.8, 0]), seg(B2, Q2), seg(Q2, [6.2, 1.6])], p: N(f, l(3, 0.08), 30), o: zOut(3, 4) },
    { segs: [seg(Q2, [6.2, 1.6]), seg(Q2, P2_), seg(P2_, [2.7, 3.6])], p: N(f, l(5, 0.08), 30), o: zOut(5, 6) },
  ];
  const sol = N(f, l(6, 0.55), 8);
  const items: ChipState[] = CHOICES2.map((c, i) => ({
    label: c,
    start: -20,
    right: i === 1 ? l(6, 0.55) : undefined,
    wrong: i === 2 || i === 4 ? l(7, 0.3) : i === 0 ? l(8, 0.3) : i === 3 ? l(9, 0.3) : undefined,
  }));
  const row = (y: number, tex: string, s: number, o?: number, size = 56, color?: string) => <Eq x={1040} y={y} start={s} tex={tex} size={size} out={o} color={color} />;
  return (
    <>
      <Stage>
        <Fig2
          x={sol > 0.5 ? '55°' : 'x°'}
          xColor={sol > 0.5 ? SUCC : C.ink}
          helpers={[N(f, l(1, 0.2), 20), N(f, l(1, 0.55), 20)]}
          chev={N(f, l(1, 0.72), 10)}
          pulseLines={PL(f, l(1, 0.82), l(1, 0.98))}
          flash={[PL(f, l(0, 0.35), l(0, 0.55)), PL(f, l(0, 0.6), l(0, 0.85))]}
          hl={hl}
          pink={N(f, l(2, 0.3), 10)}
          teal={N(f, l(3, 0.3), 10)}
          rust={N(f, l(4, 0.4), 10)}
          rustP={N(f, l(5, 0.5), 10)}
        />
      </Stage>
      <Pillx x={1040} y={150} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={l(0, 0.1)} out={l(1, 0)} size={44}>
        没有一段从m通到n
      </Pillx>
      <Pillx x={1040} y={150} color={VIO} start={l(1, 0.8)} out={l(2, 0)} size={46}>
        4条平行线
      </Pillx>
      {row(150, `71^\\circ - ${tc('#14b8a6', '38^\\circ')} = ${tc('#c2410c', '33^\\circ')}`, l(4, 0.45), undefined, 64)}
      {row(270, `x = ${tc('#e8559a', '22^\\circ')} + ${tc('#c2410c', '33^\\circ')} = ${tc('#21c45d', '55^\\circ')}`, l(6, 0.42), undefined, 72)}
      {row(430, `\\text{(C)}\\ 22^\\circ + 38^\\circ = 60^\\circ`, l(7, 0.2), l(8, 0), 56, C.red)}
      <Say x={1040} y={505} start={l(7, 0.3)} out={l(8, 0)} size={44} color={C.muted} w={500}>忽略了Q</Say>
      {row(610, `\\text{(E)}\\ 22^\\circ + 71^\\circ + 38^\\circ = 131^\\circ`, l(7, 0.6), l(8, 0), 56, C.red)}
      {row(430, `\\text{(A)}\\ 71^\\circ - 22^\\circ = 49^\\circ`, l(8, 0.15), undefined, 56, C.red)}
      {row(520, `\\text{(D)}\\ 71^\\circ + 38^\\circ - 22^\\circ = 87^\\circ`, l(9, 0.2), undefined, 56, C.red)}
      <Say x={1040} y={590} start={l(9, 0.6)} size={44} color={C.muted} w={600}>不是Z的步骤</Say>
      <Chips x={60} y={722} items={items} />
      <Chime at={l(6, 0.9)} />
      {void [BLU]}
    </>
  );
};
