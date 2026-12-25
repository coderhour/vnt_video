import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Choices, Fig, QCard, QMark } from './figs';
import { Ang, BLUE, G1, G2, H, IBOX, M, ORANGE, Pulse, Spin, V, VB, VI, VL, VV, dir, lerpP, mapLerp, mid, smooth, unit } from './geo';
import { Chime, X } from './scenes1';
import { AMBER, At, Badge, Card, Chip, Dt, GREEN, Hatch, L, Ln, Pg, PURPLE, RED, RightMark, Svg, TICK, TexRow, P2, win, type Map2, type XY } from './parts';

const { A, B, C: Cc, D, E, F } = M;
const tc = (col: string, s: string) => `{\\color{${col}}${s}}`;
const cOr = '#f97316', cBl = '#3b82f6', cPu = '#7b61ff', cRd = '#ef4343';

// ============================================================ sol2-ptolemy
export const Ptolemy: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => L(scene, i, t);
  const pul = [A, B, D, Cc];
  const yPos: [XY, number, number][] = [[mid(A, B), -50, -26], [mid(B, Cc), 0, -40], [mid(Cc, A), 50, -26]];
  return (
    <>
      <Fig m={VB} />
      {pul.map((p, i) => <Pulse key={i} m={VB} p={p} color={PURPLE} start={k(0, 0.1 + i * 0.12)} />)}
      <Svg>
        {[[A, B], [B, D], [D, Cc], [Cc, A]].map(([a, b], i) => <Ln key={i} m={VB} a={a} b={b} color={PURPLE} w={12} start={k(0, 0.35 + i * 0.1)} end={k(1, 0.0)} />)}
        <Ln m={VB} a={A} b={D} color={C.ink} w={14} start={k(1, 0.1)} end={k(3, 0)} />
        <Ln m={VB} a={B} b={Cc} color={C.ink} w={14} start={k(1, 0.15)} end={k(3, 0)} />
        <Ln m={VB} a={A} b={B} color={cBl} w={14} start={k(1, 0.45)} end={k(3, 0)} />
        <Ln m={VB} a={D} b={Cc} color={cBl} w={14} start={k(1, 0.5)} end={k(3, 0)} />
        <Ln m={VB} a={B} b={D} color={cOr} w={14} start={k(1, 0.75)} end={k(3, 0)} />
        <Ln m={VB} a={Cc} b={A} color={cOr} w={14} start={k(1, 0.8)} end={k(3, 0)} />
        <Ln m={VB} a={A} b={D} color={AMBER} w={16} start={k(4, 0.55)} />
      </Svg>
      {yPos.map(([p, dx, dy], i) => <At key={i} m={VB} p={p} dx={dx} dy={dy} start={k(2, 0.25 + i * 0.2)} size={58} color={cPu}>y</At>)}
      <TexRow x={X} y={130} tex="\text{diagonal}\cdot\text{diagonal}=" size={54} start={k(1, 0.1)} />
      <TexRow x={X} y={215} tex={tc(cBl, '\\text{side}\\cdot\\text{opposite side}')} size={54} start={k(1, 0.4)} />
      <TexRow x={X} y={300} tex={`+\\;${tc(cOr, '\\text{side}\\cdot\\text{opposite side}')}`} size={54} start={k(1, 0.7)} />
      <TexRow x={X} y={460} tex={`AD\\cdot y=${tc(cBl, '6\\cdot y')}+${tc(cOr, '3\\cdot y')}`} size={70} start={k(3, 0.25)} end={k(4, 0.1)} />
      <TexRow x={X} y={460} tex={`AD\\cdot \\cancel{y}=${tc(cBl, '6\\cdot \\cancel{y}')}+${tc(cOr, '3\\cdot \\cancel{y}')}`} size={70} start={k(4, 0.1)} />
      <TexRow x={X} y={590} tex="AD=6+3=9" size={84} start={k(4, 0.5)} box={AMBER} />
    </>
  );
};

// ============================================================ sol2-area
const Clip: React.FC<{ q: number; children: React.ReactNode }> = ({ q, children }) => (
  <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${110 * (1 - q)}px 0 0 0)` }}>{children}</div>
);
const GD = (g: XY, h: XY): XY => [g[0] + (g[0] - h[0]), g[1] + (g[1] - h[1])];

export const AreaS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => L(scene, i, t);
  const m = mapLerp(VB, VL, smooth(f, 0, 26));
  const Dm = GD(G1, D); // mirror of D across the height E-G1
  const dB = (g: XY) => unit(g, D);
  return (
    <>
      <Clip q={1 - smooth(f, 0, 26)}>
        <Fig m={m} />
        <Svg>
          <Pg m={m} pts={[B, D, E]} fill="rgba(249,115,22,0.30)" start={k(1, 0.15)} />
          <Pg m={m} pts={[Cc, D, E]} fill="rgba(59,130,246,0.28)" start={k(1, 0.3)} />
          <Pg m={m} pts={[D, E, Dm]} fill="rgba(249,115,22,0.10)" stroke={cOr} sw={5} dash="10 8" start={k(2, 0.7)} end={k(3, 0)} />
          <Ln m={m} a={E} b={G1} color={C.ink} w={8} start={k(2, 0.1)} />
          <Ln m={m} a={E} b={G2} color={C.ink} w={8} start={k(2, 0.2)} />
          <Ln m={m} a={B} b={D} color={cOr} w={14} start={k(4, 0.05)} />
          <Ln m={m} a={D} b={H} color={C.ink} w={8} dash="14 10" start={k(4, 0.2)} />
          <Ln m={m} a={Cc} b={H} color={C.ink} w={8} start={k(4, 0.45)} />
          <Ln m={m} a={E} b={D} color={PURPLE} w={14} start={k(0, 0.3)} />
          <RightMark m={m} start={k(2, 0.3)} at={G1} d1={dB(G1)} d2={unit(G1, E)} size={22} />
          <RightMark m={m} start={k(2, 0.4)} at={G2} d1={dB(G2)} d2={unit(G2, E)} size={22} />
          <RightMark m={m} start={k(4, 0.6)} at={H} d1={unit(H, D)} d2={unit(H, Cc)} size={22} />
        </Svg>
        <At m={m} p={mid(E, D)} dx={44} dy={0} start={k(0, 0.35)} size={60} color={PURPLE}>x</At>
        <Ang m={m} v={D} a0={dir(D, E)} a1={dir(D, B)} rp={60} color={cOr} start={k(2, 0.5)} label="60°" lsize={44} ld={104} />
        <Ang m={m} v={D} a0={dir(D, Cc)} a1={dir(D, E)} rp={60} color={cBl} start={k(2, 0.6)} end={k(5, 0.15)} label="60°" lsize={44} lo={[170, 14]} />
        <Ang m={m} v={D} a0={dir(D, H)} a1={dir(D, Cc)} rp={60} color={GREEN} start={k(5, 0.2)} label="60°" lsize={44} ld={112} />
        {[[mid(E, G1), [205, 235], cOr, 0.3], [mid(E, G2), [590, 240], cBl, 0.45]].map(([p, t, col, tt], i) => {
          const [px, py] = P2(m, p as XY);
          const tg = t as XY;
          const o = win(f, k(3, tt as number));
          return (
            <div key={i}>
              <Svg o={o}><line x1={tg[0]} y1={tg[1] + 26} x2={px} y2={py} stroke={col as string} strokeWidth={4} /></Svg>
              <At m={m} p={p as XY} dx={tg[0] - px} dy={tg[1] - py} o={o} size={48} color={col as string}>{'x·√3/2'}</At>
            </div>
          );
        })}
        <At m={m} p={mid(Cc, H)} dx={112} dy={0} start={k(5, 0.5)} size={48} color={GREEN}>{'6·√3/2'}</At>
      </Clip>
      <TexRow x={X} y={110} tex="AE=9-DE" size={66} start={k(0, 0.1)} end={k(2, 0.0)} />
      <TexRow x={X} y={200} tex={`${tc(cOr, '\\triangle BDE')}+${tc(cBl, '\\triangle CDE')}=${tc(cPu, '\\triangle BDC')}`} size={56} start={k(1, 0.4)} />
      <Chip x={X} y={300} start={k(2, 0.7)} color={cOr} size={46}>an equilateral triangle, side x</Chip>
      <TexRow x={X} y={370} tex="\text{each height}=x\cdot\dfrac{\sqrt3}{2}" size={56} start={k(3, 0.4)} />
      <TexRow x={X} y={548} tex="180^\circ-120^\circ=60^\circ" size={56} start={k(5, 0.2)} />
      <TexRow x={X} y={648} tex="\text{height}=6\cdot\dfrac{\sqrt3}{2}" size={56} start={k(5, 0.55)} box={GREEN} />
    </>
  );
};

// ============================================================ sol2-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => L(scene, i, t);
  const q2 = smooth(f, k(2, 0.5), k(2, 0.5) + 26);
  const m = mapLerp(VL, VB, q2);
  const cx = k(0, 0.6);
  const row = (c: boolean) => {
    const h = c ? '\\cancel{\\dfrac12}' : '\\dfrac12';
    const r = c ? '\\cancel{\\dfrac{\\sqrt3}{2}}' : '\\dfrac{\\sqrt3}{2}';
    return [
      tc(cOr, `${h}\\cdot3\\cdot\\left(x\\cdot${r}\\right)`),
      `+${tc(cBl, `${h}\\cdot6\\cdot\\left(x\\cdot${r}\\right)`)}`,
      `=${tc(cPu, `${h}\\cdot3\\cdot\\left(6\\cdot${r}\\right)`)}`,
    ];
  };
  const [a0, b0, c0] = row(false), [a1, b1, c1] = row(true);
  const o0 = 1 - ease(f, cx, 10), o1 = ease(f, cx, 10);
  const out = 1 - ease(f, k(1, 0.0), 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, clipPath: q2 >= 1 ? 'none' : `inset(${110 * (1 - q2)}px 0 0 0)` }}>
        <Fig m={m} />
        <Svg>
          <Pg m={m} pts={[B, D, E]} fill="rgba(249,115,22,0.30)" start={-999} end={k(2, 0.0)} />
          <Pg m={m} pts={[Cc, D, E]} fill="rgba(59,130,246,0.28)" start={-999} end={k(2, 0.0)} />
          <Ln m={m} a={A} b={E} color={PURPLE} w={15} start={k(2, 0.7)} />
          <Ln m={m} a={E} b={D} color={RED} w={15} start={k(2, 0.45)} end={k(2, 0.7)} />
        </Svg>
        <At m={m} p={mid(E, D)} dx={44} dy={0} start={-999} end={k(2, 0.45)} size={60} color={PURPLE}>x</At>
        <At m={m} p={mid(E, D)} dx={44} dy={0} start={k(2, 0.45)} end={k(2, 0.7)} size={60} color={RED}>2</At>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: out }}>
        <div style={{ opacity: o0 }}>
          <TexRow x={X} y={100} tex={a0} size={50} start={k(0, 0.1)} />
          <TexRow x={X} y={285} tex={b0} size={50} start={k(0, 0.3)} />
          <TexRow x={X} y={470} tex={c0} size={50} start={k(0, 0.45)} />
        </div>
        <div style={{ opacity: o1 }}>
          <TexRow x={X} y={100} tex={a1} size={50} start={cx} />
          <TexRow x={X} y={285} tex={b1} size={50} start={cx} />
          <TexRow x={X} y={470} tex={c1} size={50} start={cx} />
        </div>
      </div>
      <TexRow x={X} y={150} tex="3x+6x=3\cdot6" size={72} start={k(1, 0.1)} end={k(2, 0.0)} />
      <TexRow x={X} y={150} tex="9x=18" size={72} start={k(2, 0.05)} />
      <TexRow x={X} y={260} tex="x=2" size={72} start={k(2, 0.4)} />
      <TexRow x={X} y={390} tex="AE=9-2=7" size={80} start={k(2, 0.6)} />
      <Choices x={X} y={530} w={900} green={3} greenT={k(2, 0.85)} start={(i) => k(2, 0.6 + i * 0.03)} />
      <Chime at={k(2, 0.95)} />
      <Card x={X} y={660} w={900} size={50} start={k(3, 0.3)} color={C.violet}>know the theorem → <b>skip the spin</b></Card>
    </>
  );
};

// ============================================================ traps
const TCard: React.FC<{ y: number; h: number; start: number; letter: string; children: React.ReactNode }> = ({ y, h, start, letter, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: X, top: y, width: 900, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${RED}`, borderRadius: 24, padding: '8px 28px', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: RED, minWidth: 50 }}>{letter}</div>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
};
const Note: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, start, 10), fontSize: 40, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>{children}</div>;
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => L(scene, i, t);
  const flash = win(f, k(0, 0.3), k(0, 0.3) + 130);
  const lead = (a: XY, b: XY, dx: number, dy: number, start: number, label: string, color: string) => {
    const [x1, y1] = P2(VB, a);
    return (
      <>
        <Svg><line x1={x1} y1={y1} x2={x1 + dx * 0.55} y2={y1 + dy * 0.55} stroke={color} strokeWidth={4} opacity={ease(f, start, 10)} /></Svg>
        <At m={VB} p={a} dx={dx} dy={dy} start={start} size={58} color={color}>{label}</At>
      </>
    );
  };
  return (
    <>
      <Fig m={VB} tF={-999} />
      <Svg><Ln m={VB} a={E} b={D} color={RED} w={16} start={-999} op={flash} /></Svg>
      <At m={VB} p={mid(A, F)} dx={52} dy={0} start={k(0, 0.1)} size={62} color={PURPLE}>6</At>
      {lead(mid(F, E), E, 100, 10, k(0, 0.1), '1', TEALC)}
      {lead(mid(E, D), D, 100, 0, k(0, 0.1), '2', BLUE)}
      <TCard y={100} h={165} start={k(0, 0.15)} letter="E">
        <Tex tex="9=AD=6+1+2" size={54} />
        <Note start={k(0, 0.5)}>AD goes past E!</Note>
      </TCard>
      <TCard y={285} h={165} start={k(1, 0.15)} letter="C">
        <Tex tex="9-3=6" size={54} />
        <Note start={k(1, 0.5)}>DE is 2, not 3</Note>
      </TCard>
      <TCard y={470} h={165} start={k(2, 0.15)} letter="B">
        <Tex tex={`6${tc(cRd, '-')}1=5`} size={54} />
        <Note start={k(2, 0.5)}>should be +</Note>
      </TCard>
      <TCard y={655} h={165} start={k(3, 0.15)} letter="A">
        <Tex tex="6-2=4" size={54} />
        <Note start={k(3, 0.5)}>take 2 from 9, not from 6</Note>
      </TCard>
    </>
  );
};
const TEALC = '#14b8a6';

// ============================================================ variant
const { A: vA, B: vB, C: vC, D: vD, E: vE, F: vF } = V;
const nrmAD: XY = (() => { const u = unit(vA, vD); return [-u[1], u[0]]; })();
const VFig: React.FC<{ full?: boolean; k?: (i: number, t?: number) => number; t3?: number; bracket?: number }> = ({ full, t3 = -999, bracket = -999 }) => {
  const o = 1.0;
  const a: XY = [vA[0] + nrmAD[0] * o, vA[1] + nrmAD[1] * o], d: XY = [vD[0] + nrmAD[0] * o, vD[1] + nrmAD[1] * o];
  return (
    <>
      <Fig m={VV} g={V} l3="4" l6={null} t3={t3} off={40} lsize={50} />
      <Svg>
        <Ln m={VV} a={vA} b={vE} color={PURPLE} w={14} start={full ? -999 : bracket + 20} />
        <Ln m={VV} a={a} b={d} color={C.violet} w={7} start={bracket} draw={20} />
        <Ln m={VV} a={[a[0] - nrmAD[0] * 0.3, a[1] - nrmAD[1] * 0.3]} b={[a[0] + nrmAD[0] * 0.3, a[1] + nrmAD[1] * 0.3]} color={C.violet} w={7} start={bracket} />
        <Ln m={VV} a={[d[0] - nrmAD[0] * 0.3, d[1] - nrmAD[1] * 0.3]} b={[d[0] + nrmAD[0] * 0.3, d[1] + nrmAD[1] * 0.3]} color={C.violet} w={7} start={bracket} />
      </Svg>
      <At m={VV} p={mid(a, d)} dx={64} dy={0} start={bracket + 6} size={62} color={C.violet}>16</At>
      <QMark p={mid(vA, vE)} m={VV} dx={-58} start={bracket + 24} pulse />
    </>
  );
};
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VFig t3={L(scene, 0, 0.6)} bracket={L(scene, 1, 0.45)} />
    <QCard x={940} y={110} w={940} size={44} start={4} variant hl={[L(scene, 0, 0.1), L(scene, 0, 0.5), L(scene, 1, 0.5)]} />
    <Chip x={X} y={560} start={L(scene, 1, 0.8)} color={C.violet} size={50}>comment your answer!</Chip>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VFig full bracket={-999} />
    <QCard x={940} y={110} w={940} size={44} variant hl={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1400} y={640} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const Inset: React.FC<{ start: number; k: (i: number, t?: number) => number }> = ({ start, k }) => {
  const f = useCurrentFrame();
  const m = VI;
  const o = ease(f, start, 12);
  const b4 = (a: XY, b: XY) => lerpP(a, b, 0.5);
  const nr: XY = (() => { const u = unit(vF, vD); return [-u[1], u[0]]; })();
  const off = 0.6;
  const bF: XY = [vF[0] + nr[0] * off, vF[1] + nr[1] * off], bD: XY = [vD[0] + nr[0] * off, vD[1] + nr[1] * off];
  const tk = (p: XY): [XY, XY] => [[p[0] - nr[0] * 0.15, p[1] - nr[1] * 0.15], [p[0] + nr[0] * 0.15, p[1] + nr[1] * 0.15]];
  return (
    <div style={{ position: 'absolute', left: IBOX.x, top: IBOX.y, width: IBOX.w, height: IBOX.h, boxSizing: 'border-box', overflow: 'hidden', borderRadius: 26, border: `5px solid ${C.violet}`, background: '#fff', opacity: o }}>
      <div style={{ position: 'absolute', left: -IBOX.x - 5, top: -IBOX.y - 5, width: 1920, height: 1080 }}>
        <Svg>
          <Pg m={m} pts={[vB, vD, vF]} fill="rgba(245,165,36,0.30)" start={k(0, 0.5)} />
          <Pg m={m} pts={[vB, vF, vE]} fill="rgba(20,184,166,0.32)" start={k(2, 0.15)} />
          <Pg m={m} pts={[vC, vD, vE]} fill="rgba(59,130,246,0.28)" start={k(2, 0.3)} />
          <Ln m={m} a={vB} b={vC} color={C.ink} w={7} start={-999} />
          <Ln m={m} a={vB} b={vD} color={C.ink} w={7} start={-999} />
          <Ln m={m} a={vD} b={vC} color={C.ink} w={7} start={-999} />
          <Ln m={m} a={vD} b={vA} color={C.ink} w={7} start={-999} />
          <Ln m={m} a={vB} b={vF} color={C.ink} w={7} start={k(0, 0.55)} />
          <Ln m={m} a={bF} b={bD} color={C.violet} w={6} start={k(3, 0.1)} />
          {[0, 1, 2, 3, 4].map((i) => <Ln key={i} m={m} a={tk(lerpP(bF, bD, i / 4))[0]} b={tk(lerpP(bF, bD, i / 4))[1]} color={C.violet} w={6} start={k(3, 0.2 + i * 0.05)} />)}
        </Svg>
        <Dt m={m} p={vB} color={C.ink} r={9} start={-999} ring={false} />
        <Dt m={m} p={vD} color={AMBER} r={11} start={-999} />
        <Dt m={m} p={vE} color={C.violet} r={11} start={-999} />
        <Dt m={m} p={vF} color={AMBER} r={11} start={k(0, 0.45)} />
        <At m={m} p={vB} dx={-30} dy={-30} start={-999} size={44}>B</At>
        <At m={m} p={vD} dx={-34} dy={26} start={-999} size={44}>D</At>
        <At m={m} p={vE} dx={30} dy={26} start={-999} size={44}>E</At>
        <At m={m} p={vF} dx={-30} dy={-28} start={k(0, 0.5)} size={44}>F</At>
        <At m={m} p={b4(vB, vD)} dx={-34} dy={34} start={-999} size={48} color={PURPLE}>4</At>
        <At m={m} p={b4(vD, vF)} dx={-40} dy={10} start={k(0, 0.65)} size={48} color={PURPLE}>4</At>
        <At m={m} p={b4(vB, vF)} dx={-6} dy={-34} start={k(0, 0.7)} size={48} color={PURPLE}>4</At>
        <At m={m} p={lerpP(bF, bD, 1 / 8)} dx={44} dy={0} start={k(3, 0.55)} size={52} color={TEALC}>1</At>
        <At m={m} p={lerpP(bF, bD, 5 / 8)} dx={44} dy={0} start={k(3, 0.7)} size={52} color={BLUE}>3</At>
      </div>
    </div>
  );
};

export const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => L(scene, i, t);
  const m = VV;
  const gone = 1 - ease(f, k(4, 0.02), 10);
  return (
    <>
      <Fig m={m} g={V} l3="4" l6={null} off={40} lsize={50} tF={k(0, 0.45)} />
      <Svg>
        <Pg m={m} pts={[vB, vD, vF]} fill="rgba(245,165,36,0.30)" start={k(0, 0.5)} />
        <Ln m={m} a={vB} b={vF} color={C.ink} w={7} start={k(0, 0.55)} />
        <Pg m={m} pts={[vB, vF, vE]} fill="rgba(20,184,166,0.32)" start={k(2, 0.15)} />
        <Pg m={m} pts={[vC, vD, vE]} fill="rgba(59,130,246,0.28)" start={k(2, 0.3)} />
        <Ln m={m} a={vA} b={vE} color={PURPLE} w={14} start={k(4, 0.3)} />
      </Svg>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, k(2, 0.0), 10) }}>
        <Spin m={m} a={vB} b={vD} p={vC} d={60} s0={k(1, 0.5)} s1={k(1, 0.95)} color={PURPLE} />
      </div>
      <At m={m} p={lerpP(vD, vF, 0.5)} dx={-34} dy={6} start={k(0, 0.65)} size={50} color={PURPLE}>4</At>
      <At m={m} p={lerpP(vB, vF, 0.5)} dx={-4} dy={-30} start={k(0, 0.7)} size={50} color={PURPLE}>4</At>
      <Inset start={k(0, 0.3)} k={k} />
      <div style={{ position: 'absolute', inset: 0, opacity: gone }}>
        <TexRow x={X} y={70} tex="AF=16-4=12" size={60} start={k(1, 0.3)} />
        <TexRow x={X} y={150} tex="CD=12" size={60} start={k(1, 0.75)} />
        <TexRow x={X} y={230} tex="4:12=1:3" size={60} start={k(2, 0.4)} />
        <TexRow x={X} y={300} tex="FE:ED=1:3" size={60} start={k(2, 0.7)} box={TEALC} />
      </div>
      <TexRow x={X} y={110} tex="AE=12+1=13" size={84} start={k(4, 0.2)} />
      <Badge x={1530} y={520} w={310} h={130} tex="13" start={k(4, 0.6)} chimeAt={k(4, 0.95)} size={90} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => L(scene, i, t);
  const sw = k(1, 0.05);
  const o0 = 1 - ease(f, sw, 12), o1 = ease(f, sw, 12);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: o0, isolation: 'isolate' }}>
        <Fig m={VB} tF={k(0, 0.15)} t3={-999} />
        <Svg>
          <Pg m={VB} pts={[B, D, F]} fill="rgba(245,165,36,0.30)" start={k(0, 0.2)} />
          <Ln m={VB} a={B} b={F} color={C.ink} w={8} start={k(0, 0.2)} />
        </Svg>
        <Spin m={VB} a={B} b={D} p={Cc} d={60} s0={k(0, 0.45)} s1={k(0, 0.9)} color={PURPLE} />
        <Card x={X} y={150} w={900} size={52} start={k(0, 0.15)} color={AMBER}>equal sides + <b>60°</b></Card>
        <Chip x={X} y={300} start={k(0, 0.4)} color={PURPLE} solid size={54}>build a small triangle, then spin</Chip>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: o1, isolation: 'isolate' }}>
        <Fig m={VB} />
        <Svg><Ln m={VB} a={A} b={E} color={PURPLE} w={16} start={sw} /></Svg>
        <Pulse m={VB} p={E} color={PURPLE} start={k(1, 0.4)} r={34} />
        <Card x={X} y={150} w={900} size={52} start={k(1, 0.2)} color={PURPLE}>AE <b>stops at E</b></Card>
        <Chip x={X} y={300} start={k(1, 0.55)} color={RED} size={48}>not the whole line AD</Chip>
      </div>
      <SignOff start={at2(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
const at2 = L;
void ORANGE; void Hatch; void G1; void G2; void H; void Ang; void RightMark; void Dt;
