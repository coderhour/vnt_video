import { useCurrentFrame } from 'remotion';
import { pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Pillx, Ac, GRN, Ln, PINK, Sec, Txt, VIO, pol } from './geo';
import { Card, Hl, N, PL, TEAL } from './kit';
import { Chime, Chips, Eq, Say, Ticks, TICK, view, win, type ChipState } from './parts';

type P2 = [number, number];
const tc = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const SUCC = C.green;
const GR = '#9aa1b0';
const m3 = view(120, 535, 90);
const K = 90;
const R = 0.8 * K;
const A: P2 = [0, 4];
const Bp: P2 = [1.3, 0];
const Cp: P2 = [4.21, 4];
const Dp: P2 = [6.24, 0];
const Ep: P2 = [8.7, 4];
const CH3 = ['44', '56', '62', '68', '118'];
const ang = (a: P2, b: P2) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const A_BD = ang(Cp, Dp); // -63.1
const D_DC = ang(Dp, Cp); // 116.9
const poly = (ps: P2[]) => ps.map((p) => m3(p).join(',')).join(' ');

type S3 = {
  path?: number;
  ticks?: number;
  tickFlash?: [number, number, number];
  aO?: number;
  x?: string;
  xColor?: string;
  xo?: number;
  tri?: { abc?: number; bcd?: number; cde?: number };
  arcPink?: number;
  arcTeal?: number;
  pinkLab?: number;
  tealLab?: number;
  secB?: number;
  secC?: number;
  hl?: { segs: [P2, P2][]; p: number; o: number }[];
  ringO?: number;
};

const Fig3: React.FC<S3> = ({ path = 1, ticks = 0, tickFlash = [0, 0, 0], aO = 1, x = 'x°', xColor = C.ink, xo = 1, tri = {}, arcPink = 0, arcTeal = 0, pinkLab = 0, tealLab = 0, secB = 0, secC = 0, hl = [] }) => {
  const [a, b, c, d, e] = [A, Bp, Cp, Dp, Ep].map((p) => m3(p));
  const tk = (n: number, p: [number, number], q: [number, number], fl: number) => <Ticks p={p} q={q} n={n} color={fl > 0 ? VIO : C.ink} o={ticks} />;
  return (
    <g>
      {tri.abc ? <polygon points={poly([A, Bp, Cp])} fill={PINK} fillOpacity={0.13 * tri.abc} /> : null}
      {tri.bcd ? <polygon points={poly([Bp, Cp, Dp])} fill={TEAL} fillOpacity={0.14 * tri.bcd} /> : null}
      {tri.cde ? <polygon points={poly([Cp, Dp, Ep])} fill={GRN} fillOpacity={0.14 * tri.cde} /> : null}
      <Ln a={m3([-1, 4])} b={m3([9.7, 4])} color={C.ink} w={4} />
      <Ln a={m3([-1, 0])} b={m3([9.7, 0])} color={C.ink} w={4} />
      <Txt p={m3([10.15, 4])} text="m" size={44} />
      <Txt p={m3([10.15, 0])} text="n" size={44} />
      {[4, 0].map((y) => (
        <path key={y} d={`M ${m3([9.1, y])[0] - 14} ${m3([9.1, y])[1] - 18} L ${m3([9.1, y])[0] + 6} ${m3([9.1, y])[1]} L ${m3([9.1, y])[0] - 14} ${m3([9.1, y])[1] + 18}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {/* sectors */}
      <Sec c={a} r={R} a0={-72} a1={0} fill={GR} fo={0.35} w={3} o={aO} />
      <Sec c={e} r={R} a0={180} a1={238.4} fill={GR} fo={0.3} w={3} o={xo} />
      <Sec c={b} r={R * 0.95} a0={54} a1={108} fill={PINK} fo={0.4} w={3} o={arcPink} />
      <Sec c={c} r={R * 0.95} a0={180} a1={234} fill={PINK} fo={0.4} w={3} o={arcPink} />
      <Sec c={b} r={R * 0.95} a0={0} a1={54} fill={PINK} fo={0.4} w={3} o={secB} />
      <Sec c={c} r={R * 0.95} a0={234} a1={A_BD + 360} fill={TEAL} fo={0.4} w={3} o={arcTeal} />
      <Sec c={d} r={R * 0.95} a0={D_DC} a1={180} fill={TEAL} fo={0.4} w={3} o={arcTeal} />
      <Sec c={c} r={R * 0.95} a0={A_BD + 360} a1={360} fill={TEAL} fo={0.4} w={3} o={secC} />
      {/* path */}
      <Ln a={a} b={b} p={Math.min(1, path * 4)} color={C.ink} w={5} />
      <Ln a={b} b={c} p={Math.max(0, Math.min(1, path * 4 - 1))} color={C.ink} w={5} />
      <Ln a={c} b={d} p={Math.max(0, Math.min(1, path * 4 - 2))} color={C.ink} w={5} />
      <Ln a={d} b={e} p={Math.max(0, Math.min(1, path * 4 - 3))} color={C.ink} w={5} />
      {tk(1, a, b, tickFlash[0])}
      {tk(1, a, c, tickFlash[0])}
      {tk(2, b, c, tickFlash[1])}
      {tk(2, b, d, tickFlash[1])}
      {tk(3, c, d, tickFlash[2])}
      {tk(3, c, e, tickFlash[2])}
      {hl.map((h, i) => (
        <Hl key={i} segs={h.segs} p={h.p} o={h.o} />
      ))}
      {/* point labels */}
      {([['A', a, -44], ['B', b, 48], ['C', c, -44], ['D', d, 48], ['E', e, -44]] as [string, P2, number][]).map(([n, p, dy]) => (
        <Txt key={n} p={[p[0], p[1] + dy]} text={n} size={44} o={path} />
      ))}
      {/* angle labels */}
      <Txt p={pol(a, 1.55 * K, -36)} text="44°" size={44} o={aO} />
      <Txt p={pol(e, 1.7 * K, 209)} text={x} size={44} color={xColor} o={xo} />
      <Txt p={pol(b, 1.9 * K, 81)} text="68°" size={44} color={PINK} o={pinkLab} />
      <Txt p={pol(c, 1.3 * K, 207)} text="68°" size={44} color={PINK} o={pinkLab} />
      <Txt p={pol(b, 1.9 * K, 24)} text="68°" size={44} color={PINK} o={secB * pinkLab} />
      <Txt p={pol(c, 1.9 * K, 265)} text="56°" size={44} color={TEAL} o={tealLab} />
      <Txt p={pol(d, 1.9 * K, 148)} text="56°" size={44} color={TEAL} o={tealLab} />
      <Txt p={pol(c, 1.9 * K, 328)} text="56°" size={44} color={TEAL} o={secC * tealLab} />
      {void Ac}
    </g>
  );
};

const QC: React.FC<{ l: (i: number, t?: number) => number }> = ({ l }) => (
  <>
    <Card x={1060} y={130} start={0}>
      <div style={{ fontSize: 40, fontWeight: 700, whiteSpace: 'normal', width: 770, lineHeight: 1.28 }}>
        Lines <i>m</i> and <i>n</i> are parallel. A path bounces A, B, C, D, E between them.
      </div>
    </Card>
    <Card x={1060} y={270} start={l(1, 0.5)}>
      <span style={{ fontSize: 46, fontWeight: 800 }}>AB = AC, BC = BD, CD = CE</span>
    </Card>
    <Card x={1060} y={365} start={l(2, 0.45)}>
      <span style={{ fontSize: 50, fontWeight: 800 }}>∠BAC = 44°. What is <b>x</b>?</span>
    </Card>
  </>
);

const Pre = (scene: Scene, always?: boolean) => {
  void scene;
  void always;
};
void Pre;

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const items: ChipState[] = CH3.map((c, i) => ({ label: c, start: l(3, 0.02 + i * 0.03) }));
  return (
    <>
      <Stage>
        <Fig3
          path={N(f, l(0, 0.5), 50)}
          ticks={N(f, l(1, 0.1), 10)}
          tickFlash={[PL(f, l(1, 0.15), l(1, 0.38)), PL(f, l(1, 0.45), l(1, 0.68)), PL(f, l(1, 0.75), l(1, 0.98))]}
          aO={N(f, l(2, 0.45), 8)}
          xo={N(f, l(2, 0.5), 8)}
        />
      </Stage>
      <QC l={l} />
      <Chips x={60} y={700} items={items} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig3 ticks={1} />
      </Stage>
      <QC l={() => 0 * l(0)} />
      <Chips x={60} y={700} items={CH3.map((c) => ({ label: c, start: 0 }))} />
      <Countdown scene={scene} seconds={5} x={1560} y={700} tick={TICK} />
    </>
  );
};

const ChainChip: React.FC<{ x: number; y: number; start: number; out?: number; children: React.ReactNode; ok?: boolean }> = ({ x, y, start, out, children, ok }) => {
  const f = useCurrentFrame();
  const p = N(f, start, 12) * (out === undefined ? 1 : 1 - N(f, out, 8));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - (1 - p) * 70, top: y, opacity: p, background: ok ? SUCC : C.card, color: ok ? '#fff' : C.ink, borderRadius: 22, padding: '10px 26px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>{children}</div>
  );
};
const ZIcon: React.FC<{ x: number; y: number; start: number; out?: number }> = ({ x, y, start, out }) => {
  const f = useCurrentFrame();
  return (
    <svg width={50} height={50} viewBox="0 0 50 50" style={{ position: 'absolute', left: x, top: y, opacity: N(f, start, 8) * (out === undefined ? 1 : 1 - N(f, out, 8)) }}>
      <path d="M8 10 H42 L8 40 H42" stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const s = (a: P2, b: P2): [P2, P2] => [m3(a), m3(b)];
  const zO = (i: number, nx: number) => 0.6 * (1 - N(f, l(nx, 0), 8)) * N(f, l(i, 0.05), 6);
  const hl = [
    { segs: [s(Cp, [2.3, 4]), s(Cp, Bp), s(Bp, [3.5, 0])], p: N(f, l(2, 0.1), 30), o: zO(2, 3) },
    { segs: [s(Dp, [3.6, 0]), s(Dp, Cp), s(Cp, [7.1, 4])], p: N(f, l(5, 0.1), 30), o: zO(5, 6) },
  ];
  const solved = N(f, l(7, 0.84), 8);
  const ans = l(7, 0.84);
  const rowOut = (a: number) => a;
  void rowOut;
  const row = (y: number, tex: string, a: number, o?: number, size = 60, color?: string) => <Eq x={1080} y={y} start={a} tex={tex} size={size} out={o} color={color} />;
  const chips: ChipState[] = CH3.map((c, i) => ({
    label: c,
    start: -20,
    right: i === 2 ? ans : undefined,
    wrong: i === 1 || i === 3 ? l(8, 0.35) : i === 0 ? l(9, 0.3) : i === 4 ? l(10, 0.3) : undefined,
  }));
  const popS = pop(f - ans, 0);
  const ringP = Math.max(0, Math.min(1, (f - ans) / 24));
  const E = m3(Ep);
  return (
    <>
      <Stage>
        <Fig3
          ticks={1}
          x={solved > 0.5 ? '62°' : 'x°'}
          xColor={solved > 0.5 ? SUCC : C.ink}
          tri={{ abc: win(f, l(0, 0.05), l(3, 0)), bcd: win(f, l(3, 0.05), l(5, 0)), cde: win(f, l(6, 0.05), l(8, 0)) }}
          arcPink={N(f, l(0, 0.3), 10)}
          arcTeal={N(f, l(4, 0.3), 10)}
          pinkLab={N(f, l(1, 0.72), 10)}
          tealLab={N(f, l(4, 0.72), 10)}
          secB={N(f, l(2, 0.72), 10)}
          secC={N(f, l(5, 0.8), 10)}
          hl={hl}
        />
        {ringP > 0 && ringP < 1 && <circle cx={E[0]} cy={E[1]} r={30 + 220 * ringP} fill="none" stroke={SUCC} strokeWidth={14 * (1 - ringP)} opacity={1 - ringP} />}
      </Stage>
      {/* L1-L2 */}
      <Pillx x={1080} y={140} color={PINK} start={l(0, 0.3)} out={l(2, 0)} size={44}>
        equal base angles
      </Pillx>
      {row(230, `180^\\circ - 44^\\circ = 136^\\circ`, l(1, 0.05), l(2, 0))}
      {row(330, `136^\\circ \\div 2 = ${tc('#e8559a', '68^\\circ')}`, l(1, 0.68), l(2, 0))}
      {/* L4 */}
      <Pillx x={40} y={612} color={TEAL} start={l(3, 0.25)} out={l(4, 0)} size={42}>
        between the equal sides: 68°
      </Pillx>
      {/* L5 */}
      {row(230, `180^\\circ - 68^\\circ = 112^\\circ`, l(4, 0.05), l(5, 0))}
      {row(330, `112^\\circ \\div 2 = ${tc('#14b8a6', '56^\\circ')}`, l(4, 0.68), l(5, 0))}
      {/* L7 */}
      <Pillx x={1080} y={140} color={GRN} start={l(6, 0.3)} out={l(7, 0)} size={42}>
        between the equal sides: 56°
      </Pillx>
      {/* L8 */}
      {row(230, `180^\\circ - 56^\\circ = 124^\\circ`, l(7, 0.05), l(8, 0))}
      {row(330, `124^\\circ \\div 2 = ${tc('#21c45d', '62^\\circ')}`, l(7, 0.62), l(8, 0))}
      {f >= ans && f < l(8, 0.3) && (
        <div style={{ position: 'absolute', left: 1080, top: 450, background: SUCC, color: '#fff', borderRadius: 40, padding: '8px 52px', fontSize: 110, fontWeight: 900, transform: `scale(${popS})`, transformOrigin: 'left center', boxShadow: '0 14px 40px rgba(33,196,93,0.4)', opacity: 1 - N(f, l(8, 0.15), 10) }}>x = 62°</div>
      )}
      <Confetti x={E[0]} y={E[1]} start={ans + 2} seed={19} />
      {void [ChainChip, ZIcon, Say]}
      {row(230, `180^\\circ - 62^\\circ = 118^\\circ`, l(10, 0.4), undefined, 60, C.red)}
      <Pillx x={1080} y={250} color={C.red} start={l(8, 0.4)} out={l(9, 0)} size={46}>
        stops along the way
      </Pillx>
      <Pillx x={1080} y={250} color={C.red} start={l(9, 0.4)} out={l(10, 0)} size={46}>
        no Z sends it to E
      </Pillx>
      <Chips
        x={60}
        y={700}
        items={chips}
      />
      <Chime at={ans + 8} />
      {void win}
    </>
  );
};
