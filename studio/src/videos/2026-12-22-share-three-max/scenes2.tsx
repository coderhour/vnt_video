import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BRow, Bar, Card, ChoiceRow, Chime, Chip, L, Lbl, RED, TexRow, XC, YC, ZC, tc, win } from './parts';

const Bf = (t: number) => t + (t / 2) * (3.5 - t) ** 2;
const gapF = (t: number) => ((2 * t - 3) ** 2 * (4 - t)) / 8;

// ============================================================ sol1-table
// horizontal table: one column per x, sorted; the plot below shares the column centres
const COLX = (xv: number) => 480 + (xv - 1) * 1160;
const ROWS: { x: string; b: string; note?: string; line: number; t: number; xv: number }[] = [
  { x: '1', b: '\\dfrac{33}{8}', note: '\\approx 4.13', line: 1, t: 0.25, xv: 1 },
  { x: '2', b: '\\dfrac{17}{4}', note: '\\approx 4.25', line: 1, t: 0.7, xv: 2 },
  { x: '\\dfrac{3}{2}', b: '\\dfrac{9}{2}', line: 2, t: 0.55, xv: 1.5 },
  { x: '\\dfrac{5}{4}', b: '\\dfrac{565}{128}', note: '\\approx 4.41', line: 3, t: 0.2, xv: 1.25 },
  { x: '\\dfrac{7}{4}', b: '\\dfrac{567}{128}', note: '\\approx 4.43', line: 3, t: 0.6, xv: 1.75 },
];
const PY = (b: number) => 805 - ((b - 4.1) / 0.42) * 130;

export const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const curve = ease(f, L(scene, 3, 0.55), 40);
  const pts = Array.from({ length: 41 }, (_, i) => 1 + i / 40).filter((_, i) => i <= Math.round(curve * 40));
  const path = pts.map((t, i) => `${i ? 'L' : 'M'}${COLX(t)} ${PY(Bf(t))}`).join(' ');
  const hi = win(f, L(scene, 2, 0.55));
  return (
    <>
      <BRow start={0} />
      {hi > 0 && <div style={{ position: 'absolute', left: COLX(1.5) - 140, top: 262, width: 280, height: 410, borderRadius: 24, background: C.primarySoft, opacity: hi }} />}
      <TexRow x={150} y={320} tex={'x'} size={60} color={C.muted} start={L(scene, 0, 0.3)} />
      <TexRow x={150} y={490} tex={'B'} size={60} color={C.muted} start={L(scene, 0, 0.3)} />
      {ROWS.map((r) => {
        const st = L(scene, r.line, r.t);
        const c = COLX(r.xv);
        const isHi = r.xv === 1.5;
        return (
          <div key={r.xv}>
            <TexRow x={c} y={268} center tex={r.x} size={58} start={st} />
            <TexRow x={c} y={452} center tex={r.b} size={58} start={st + 6} color={isHi ? C.primary : undefined} />
            {r.note && <TexRow x={c} y={608} center tex={r.note} size={46} color={C.muted} start={st + 12} />}
          </div>
        );
      })}
      {/* plot of the true B(x) on [1, 2], dots under their table column */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={380} y1={822} x2={1740} y2={822} stroke={C.line} strokeWidth={4} opacity={win(f, L(scene, 1, 0.1))} />
        {path && <path d={path} fill="none" stroke={C.line} strokeWidth={8} strokeLinecap="round" />}
        {ROWS.map((r) => {
          const s = pop(f, L(scene, r.line, r.t) + 10, 30);
          return f >= L(scene, r.line, r.t) + 10 ? <circle key={r.xv} cx={COLX(r.xv)} cy={PY(Bf(r.xv))} r={(r.xv === 1.5 ? 17 : 12) * s} fill={r.xv === 1.5 ? C.primary : C.violet} /> : null;
        })}
      </svg>
    </>
  );
};

// ============================================================ sol1-reach
export const Reach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = (x: number, label: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: 170, width: 540, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `5px solid ${C.green}`, borderRadius: 22, padding: '10px 10px 8px', opacity: win(f, st, L(scene, 3, 0)), transform: `scale(${0.85 + 0.15 * win(f, st)})`, whiteSpace: 'nowrap' }}>
      <div style={{ minHeight: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}><Tex tex={label} size={48} /></div>
      <div style={{ color: C.green }}><Tex tex={'= \\dfrac{3}{2}'} size={62} /></div>
    </div>
  );
  const bEnd = L(scene, 2, 0);
  return (
    <>
      <Bar x={630} y={130} unit={220} h={86} labSize={48} end={bEnd} states={[
        { t: 0, v: [1.5, 0.9, 0.6], lab: ['\\dfrac{3}{2}', null, null] },
        { t: L(scene, 1, 0.45), v: [1.5, 1, 0.5], lab: ['\\dfrac{3}{2}', '1', '\\dfrac{1}{2}'] },
      ]} />
      <TexRow x={960} y={365} center tex={`${tc(YC, 'y')} + ${tc(ZC, 'z')} = \\tfrac{3}{2}`} size={66} start={L(scene, 0, 0.55)} end={bEnd} />
      <TexRow x={960} y={485} center tex={`${tc(YC, 'y')} = ${tc(ZC, 'z')} + \\tfrac{1}{2}`} size={66} start={L(scene, 1, 0.1)} end={bEnd} />
      <TexRow x={960} y={605} center tex={`\\left(${tc(ZC, 'z')} + \\tfrac{1}{2}\\right) + ${tc(ZC, 'z')} = \\tfrac{3}{2} \\;\\Rightarrow\\; 2z = 1`} size={66} start={L(scene, 1, 0.4)} end={bEnd} />
      <TexRow x={960} y={725} center tex={'z = \\tfrac{1}{2},\\; y = 1'} size={66} start={L(scene, 1, 0.7)} end={bEnd} />
      {chip(90, 'x', L(scene, 2, 0.25))}
      {chip(690, 'xy = \\dfrac{3}{2} \\cdot 1', L(scene, 2, 0.45))}
      {chip(1290, '2xyz = 2 \\cdot \\dfrac{3}{2} \\cdot 1 \\cdot \\dfrac{1}{2}', L(scene, 2, 0.62))}
      <Lbl x={655} y={270} w={60} align="center" start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} size={64}>+</Lbl>
      <Lbl x={1255} y={270} w={60} align="center" start={L(scene, 2, 0.62)} end={L(scene, 3, 0)} size={64}>+</Lbl>
      <TexRow x={960} y={620} center tex={'\\dfrac{3}{2} + \\dfrac{3}{2} + \\dfrac{3}{2} = \\dfrac{9}{2}'} size={84} start={L(scene, 2, 0.82)} end={L(scene, 3, 0)} />
      <TexRow x={960} y={150} center tex={'\\text{best} \\ge \\dfrac{9}{2}'} size={78} start={L(scene, 3, 0.1)} />
      <ChoiceRow x={960} y={470} center size={72} gap={24} start={() => L(scene, 3, 0.2)} grey={{ 0: L(scene, 3, 0.45), 1: L(scene, 3, 0.65) }} />
      <Lbl x={676} y={700} w={500} align="center" size={44} color={RED} start={L(scene, 3, 0.55)}>too small</Lbl>
    </>
  );
};

// ============================================================ sol2-gap
const GX = (t: number) => 150 + t * 270;
const GY = (v: number) => 690 - v * 72;
export const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, L(scene, 2, 0.05), 50);
  const n = Math.round(draw * 60);
  const path = Array.from({ length: n + 1 }, (_, i) => (i * 3) / 60).map((t, i) => `${i ? 'L' : 'M'}${GX(t)} ${GY(gapF(t))}`).join(' ');
  const touch = win(f, L(scene, 2, 0.55));
  const FAC = `\\dfrac{9}{2} - B = \\dfrac{${tc(XC, '(2x - 3)^2')}\\,${tc(YC, '(4 - x)')}}{8}`;
  return (
    <>
      <BRow start={0} />
      {/* L0: could something in between sneak higher? */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={win(f, L(scene, 0, 0.3), L(scene, 1, 0))}>
          <line x1={400} y1={520} x2={1520} y2={520} stroke={C.muted} strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={470 + i * 245} cy={520} r={14} fill={i === 2 ? C.primary : C.violet} />)}
        </g>
      </svg>
      {[0, 1, 2, 3].map((i) => <Lbl key={i} x={595 + i * 245} y={430} w={80} align="center" size={84} color={RED} start={L(scene, 0, 0.45 + i * 0.1)} end={L(scene, 1, 0)}>?</Lbl>)}
      <Lbl x={960} y={610} w={1500} align="center" size={54} color={C.muted} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)}>Could some x in between sneak higher?</Lbl>
      {/* L1: the gap */}
      <TexRow x={1400} y={300} center tex={'\\text{gap} = \\dfrac{9}{2} - B'} size={68} start={L(scene, 1, 0.2)} end={L(scene, 4, 0.3)} />
      {/* L2: the graph of the true gap on [0, 3] */}
      {f >= L(scene, 2, 0) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={GX(0)} y1={GY(0)} x2={GX(3) + 20} y2={GY(0)} stroke={C.muted} strokeWidth={4} />
          <line x1={GX(0)} y1={GY(4.8)} x2={GX(0)} y2={GY(0)} stroke={C.muted} strokeWidth={4} />
          <path d={path} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={GX(1.5)} cy={GY(0)} r={16 * touch} fill={RED} />
        </svg>
      )}
      <Lbl x={GX(3) + 30} y={GY(0) - 22} w={60} size={48} color={C.muted} start={L(scene, 2, 0.1)}>x</Lbl>
      <TexRow x={GX(1.5)} y={GY(0) + 14} center tex={'\\dfrac{3}{2}'} size={44} color={RED} start={L(scene, 2, 0.6)} />
      <Chip x={GX(1.5) + 200} y={GY(0) - 150} center start={L(scene, 2, 0.7)} color={RED} size={40}>gap = 0</Chip>
      {/* L3: the square factor */}
      <TexRow x={GX(1.5)} y={GY(0) - 270} center tex={tc(XC, '(2x - 3)^2')} size={58} start={L(scene, 3, 0.55)} box={XC} />
      {/* L4 */}
      <TexRow x={1400} y={500} center tex={'36 - 57x + 28x^2 - 4x^3 = (2x - 3)^2(4 - x)'} size={40} color={C.muted} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)} />
      <TexRow x={1400} y={290} center tex={FAC} size={58} start={L(scene, 4, 0.35)} />
      {/* L5 */}
      <TexRow x={1400} y={520} center tex={`${tc(XC, '(2x - 3)^2')} \\ge 0`} size={56} start={L(scene, 5, 0.2)} box={XC} />
      <TexRow x={1400} y={640} center tex={`${tc(YC, '4 - x')} > 0 \\;(x \\le 3)`} size={54} start={L(scene, 5, 0.5)} box={YC} />
    </>
  );
};

// ============================================================ sol2-answer
export const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = L(scene, 1, 0.78);
  const s = pop(f, g, 30);
  return (
    <>
      <TexRow x={900} y={130} center tex={'\\text{score} \\le \\dfrac{9}{2}'} size={74} start={L(scene, 0, 0.05)} />
      <ChoiceRow x={900} y={400} center size={72} gap={24} green={g} cross={{ 3: L(scene, 0, 0.62), 4: L(scene, 0, 0.8) }} grey={{ 3: L(scene, 0, 0.62), 4: L(scene, 0, 0.8) }} />
      <Chime at={g} />
      {f >= g && (
        <div style={{ position: 'absolute', left: 1560, top: 400, width: 230, height: 230, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          <Tex tex={'\\dfrac{9}{2}'} size={78} />
        </div>
      )}
      <Card x={200} y={640} w={700} size={52} align="center" start={L(scene, 2, 0.25)} color={C.primary}>Table: fast on test day</Card>
      <Card x={1000} y={640} w={700} size={52} align="center" start={L(scene, 3, 0.15)} color={YC}>Gap proof: sure</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rc = (x: number, y: number, w: number, h: number, st: number, end: number | undefined, head: string, hex: string) => {
    const o = win(f, st, end);
    return o > 0 ? (
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <div style={{ position: 'absolute', left: 30, top: 14, display: 'flex', alignItems: 'center', gap: 16, fontWeight: 900, color: RED }}>
          <span style={{ fontSize: 44, color: C.muted }}>{head}</span>
          <Tex tex={hex} size={64} />
        </div>
      </div>
    ) : null;
  };
  const bv = ['0', '\\dfrac{33}{8}', '\\dfrac{17}{4}', '\\dfrac{27}{8}'];
  const arrow = ease(f, L(scene, 3, 0.2), 20);
  const endB = L(scene, 4, 0);
  return (
    <>
      {/* A */}
      {rc(260, 150, 1400, 640, L(scene, 0, 0.05), L(scene, 2, 0), 'A', '4')}
      <TexRow x={330} y={340} tex={'(1, 1, 1):\\quad 1 + 1 + 2 = 4'} size={64} start={L(scene, 0, 0.35)} end={L(scene, 2, 0)} />
      <TexRow x={330} y={450} tex={'z = 0:\\quad 2 \\times 2 = 4'} size={64} start={L(scene, 0, 0.7)} end={L(scene, 2, 0)} />
      <Chip x={330} y={580} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} color={C.primary} solid size={52}>
        <Tex tex={'\\text{fix: } y = z + \\dfrac{1}{2}'} size={52} color="#fff" />
      </Chip>
      {/* B */}
      {rc(260, 150, 1400, 640, L(scene, 2, 0.05), endB, 'B', '\\dfrac{17}{4}')}
      {[0, 1, 2, 3].map((i) => (
        <div key={i}>
          <TexRow x={650 + i * 250} y={330} center tex={`x = ${i}`} size={52} start={L(scene, 2, 0.3 + i * 0.12)} end={endB} />
          <TexRow x={650 + i * 250} y={430} center tex={bv[i]} size={60} color={i === 2 ? RED : undefined} start={L(scene, 2, 0.45 + i * 0.12)} end={endB} box={i === 2 ? RED : undefined} />
        </div>
      ))}
      <TexRow x={330} y={450} tex={'B'} size={56} color={C.muted} start={L(scene, 2, 0.4)} end={endB} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={win(f, L(scene, 3, 0.2), endB)}>
        <path d={`M926 650 L${926 + 198 * arrow} 650`} stroke={RED} strokeWidth={10} strokeLinecap="round" fill="none" />
        <path d="M1124 650 l-26 -20 M1124 650 l-26 20" stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={arrow > 0.9 ? 1 : 0} />
        <path d="M900 650 l26 -20 M900 650 l26 20" stroke={RED} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <Lbl x={1025} y={685} w={900} align="center" size={50} color={RED} start={L(scene, 3, 0.25)} end={endB}>peak between 1 and 2</Lbl>
      {/* D and E above a ceiling at 9/2 */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={win(f, L(scene, 4, 0.1))}>
        <line x1={300} y1={600} x2={1620} y2={600} stroke={C.ink} strokeWidth={7} strokeDasharray="22 14" />
      </svg>
      <TexRow x={1680} y={545} tex={'\\dfrac{9}{2}'} size={64} start={L(scene, 4, 0.1)} />
      {rc(300, 150, 640, 300, L(scene, 4, 0.2), undefined, 'D', '5')}
      {rc(980, 150, 640, 300, L(scene, 4, 0.45), undefined, 'E', '\\dfrac{16}{3}')}
      <TexRow x={620} y={285} center tex={'5 > \\dfrac{9}{2}'} size={52} start={L(scene, 4, 0.3)} />
      <TexRow x={1300} y={285} center tex={'\\dfrac{16}{3} > \\dfrac{9}{2}'} size={52} start={L(scene, 4, 0.55)} />
      <Lbl x={960} y={480} w={1400} align="center" size={52} color={RED} start={L(scene, 4, 0.6)}>above the ceiling</Lbl>
      <Lbl x={960} y={680} w={1400} align="center" size={50} color={C.muted} start={L(scene, 5, 0.3)}>allowed numbers never get up here</Lbl>
    </>
  );
};
