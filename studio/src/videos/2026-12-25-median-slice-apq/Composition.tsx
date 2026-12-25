import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Choices } from '../../lib/ui';

export const SLUG = '2026-12-25-median-slice-apq';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
type G = { D: Pt; E: Pt; P: Pt; Q: Pt };
const A: Pt = [260, 220], B: Pt = [120, 780], Cc: Pt = [1020, 780], F: Pt = [640, 500];
const MAIN: G = { D: [420, 780], E: [720, 780], P: [380, 640], Q: [536, 556] };
const VAR: G = { D: [345, 780], E: [795, 780], P: [328, 668], Q: [566, 540] };

const INK = '#333333', BG = '#7d8ba8', GRN = '#0cc281', VIO = C.violet, AMB = C.amber, RED = C.red, BLU = C.blue, TEAL = '#14b8a6', GREY = '#9aa3b5';
const PX = 1120;
const T = String.raw;
// Uppercase 2-3 letter names (ABQ, FE …) are set upright.
const m = (s: string) => s.replace(/\b[A-Z]{2,3}\b/g, (w) => T`\mathrm{${w}}`);
const pts = (...p: Pt[]) => p.map((q) => q.join(',')).join(' ');
const mid = (a: Pt, b: Pt, t = 0.5): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const op = (f: number, s: number, e?: number) => ease(f, s, 12) * (e === undefined ? 1 : 1 - ease(f, e, 12));
const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const END = (scene: Scene, i: number) => at(scene, i, 1);

// ---------------------------------------------------------------- svg primitives
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Fx: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e, children }) => {
  const o = op(useCurrentFrame(), s, e);
  return o > 0.005 ? <g opacity={o}>{children}</g> : null;
};
const Poly: React.FC<{ p: Pt[]; color: string; s?: number; e?: number; o?: number; stroke?: string; sw?: number; pulse?: boolean; dash?: string }> = ({ p, color, s, e, o = 0.25, stroke, sw = 7, pulse, dash }) => {
  const f = useCurrentFrame();
  const fo = pulse ? o + 0.14 * Math.sin(f / 4) : o;
  return (
    <Fx s={s} e={e}>
      <polygon points={pts(...p)} fill={color} fillOpacity={color === 'none' ? 0 : fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} />
    </Fx>
  );
};
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; s?: number; e?: number; dash?: string; dur?: number }> = ({ a, b, color = INK, w = 6, s = -99, e, dash, dur = 16 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur);
  const o = e === undefined ? 1 : 1 - ease(f, e, 10);
  if (p <= 0 || o <= 0.005) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const Dot: React.FC<{ p: Pt; color?: string; r?: number; s?: number; e?: number }> = ({ p, color = INK, r = 11, s, e }) => (
  <Fx s={s} e={e}><circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} /></Fx>
);
const Ring: React.FC<{ p: Pt; color: string; r?: number; s?: number; e?: number }> = ({ p, color, r = 26, s, e }) => (
  <Fx s={s} e={e}><circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} /></Fx>
);
const Tx: React.FC<{ x: number; y: number; children: React.ReactNode; s?: number; e?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ x, y, children, s, e, size = 48, color = INK, anchor = 'middle', weight = 900 }) => (
  <Fx s={s} e={e}>
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{children}</text>
  </Fx>
);
const Tk: React.FC<{ a: Pt; b: Pt; n?: number; color?: string; s?: number; e?: number; len?: number; t?: number }> = ({ a, b, n = 1, color = INK, s, e, len = 15, t = 0.5 }) => {
  const c = mid(a, b, t);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr = [-u[1], u[0]];
  const offs = n === 1 ? [0] : [-6, 6];
  return (
    <Fx s={s} e={e}>
      {offs.map((o, i) => (
        <line key={i} x1={c[0] + u[0] * o + nr[0] * len} y1={c[1] + u[1] * o + nr[1] * len} x2={c[0] + u[0] * o - nr[0] * len} y2={c[1] + u[1] * o - nr[1] * len} stroke={color} strokeWidth={5} strokeLinecap="round" />
      ))}
    </Fx>
  );
};
const Br: React.FC<{ x1: number; x2: number; y: number; label: string; color: string; s?: number; e?: number }> = ({ x1, x2, y, label, color, s, e }) => {
  const cx = (x1 + x2) / 2, w = label.length * 25 + 36;
  return (
    <Fx s={s} e={e}>
      <path d={`M${x1},${y - 14} V${y} H${x2} V${y - 14}`} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" />
      <rect x={cx - w / 2} y={y - 32} width={w} height={62} rx={31} fill="#fff" stroke={color} strokeWidth={5} />
      <text x={cx} y={y + 14} fontSize={44} fontWeight={900} fill={color} textAnchor="middle">{label}</text>
    </Fx>
  );
};
const Par: React.FC<{ a: Pt; b: Pt; color?: string; s?: number; e?: number; t?: number }> = ({ a, b, color = VIO, s, e, t = 0.5 }) => {
  const c = mid(a, b, t);
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <Fx s={s} e={e}>
      <g transform={`translate(${c[0]} ${c[1]}) rotate(${ang})`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M-12,-14 L2,0 L-12,14" /><path d="M2,-14 L16,0 L2,14" />
      </g>
    </Fx>
  );
};
const Ang: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; n?: number; color?: string; s?: number; e?: number }> = ({ v, p1, p2, r = 46, n = 1, color = RED, s, e }) => {
  const un = (q: Pt) => { const d = Math.hypot(q[0] - v[0], q[1] - v[1]); return [(q[0] - v[0]) / d, (q[1] - v[1]) / d]; };
  const u1 = un(p1), u2 = un(p2);
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  return (
    <Fx s={s} e={e}>
      {Array.from({ length: n }, (_, k) => {
        const rr = r + k * 13;
        return <path key={k} d={`M${v[0] + u1[0] * rr},${v[1] + u1[1] * rr} A${rr},${rr} 0 0 ${sweep} ${v[0] + u2[0] * rr},${v[1] + u2[1] * rr}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </Fx>
  );
};

// ---------------------------------------------------------------- html primitives
const Rw: React.FC<{ x?: number; y: number; tex: string; s?: number; e?: number; size?: number; color?: string }> = ({ x = PX, y, tex, s = -99, e, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  const o = op(f, s, e);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, s, 12)) * 18}px)`, whiteSpace: 'nowrap', color }}>
      <Tex tex={m(tex)} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; s?: number; e?: number; color?: string; size?: number; children: React.ReactNode; light?: boolean }> = ({ x, y, s = -99, e, color = VIO, size = 44, children, light }) => {
  const f = useCurrentFrame();
  const o = op(f, s, e);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, s, 12)) * 18}px)`, whiteSpace: 'nowrap', background: light ? '#fff' : color, color: light ? color : '#fff', border: light ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Note: React.FC<{ x: number; y: number; w?: number; s?: number; e?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w = 760, s = -99, e, size = 42, color = INK, children }) => {
  const f = useCurrentFrame();
  const o = op(f, s, e);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, fontSize: size, fontWeight: 800, lineHeight: 1.3, color }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; chime?: boolean }> = ({ x, y, start, children, chime = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <>
      {chime && <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>}
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>{children}</div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- the figure
const PROMPT = 'Triangle ABC has area 60. Points D and E are on BC, with BD = DE = EC. F is the midpoint of AC. Segment BF meets AD at P and AE at Q. What is the area of triangle APQ?';
const PROMPT2 = 'Triangle ABC has area 70. The base BC is cut into four equal parts. D is the first mark and E is the third mark. F is the midpoint of AC. Segment BF meets AD at P and AE at Q. What is the area of triangle APQ?';
const QCard: React.FC<{ s?: number; y?: number; size?: number; text?: string; w?: number }> = ({ s = -99, y = 110, size = 38, text = PROMPT, w = 740 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '22px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s) }}>{text}</div>
  );
};

type FigP = { g: G; sD?: number; sTb?: number; sF?: number; sTa?: number; sB?: number; sPQ?: number; hideTicks?: boolean; ls?: number; qa?: boolean };
const Fig: React.FC<FigP> = ({ g, sD = -99, sTb = -99, sF = -99, sTa = -99, sB = -99, sPQ = -99, hideTicks, ls = 48, qa }) => {
  const { D, E, P, Q } = g;
  const isVar = g === VAR;
  const base: Pt[] = isVar ? [B, D, [570, 780], E, Cc] : [B, D, E, Cc];
  return (
    <>
      <polygon points={pts(A, B, Cc)} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Seg a={A} b={D} color={BG} w={5} s={sD} />
      <Seg a={A} b={E} color={BG} w={5} s={sD} />
      <Seg a={B} b={F} color={INK} w={9} s={sB} />
      {!hideTicks && base.slice(0, -1).map((p, i) => <Tk key={i} a={p} b={base[i + 1]} s={sTb} />)}
      {!hideTicks && <Tk a={A} b={F} n={2} s={sTa} />}
      {!hideTicks && <Tk a={F} b={Cc} n={2} s={sTa} />}
      <Dot p={D} s={isVar ? sTb : sD} r={9} /><Dot p={E} s={isVar ? sTb : sD} r={9} />{isVar && <Dot p={[570, 780]} s={sTb} r={9} />}<Dot p={F} s={sF} />
      <Dot p={P} s={sPQ} /><Dot p={Q} s={sPQ} />
      <Tx x={A[0]} y={A[1] - 26} size={ls}>A</Tx>
      <Tx x={B[0] - 30} y={B[1] + 54} anchor="end" size={ls}>B</Tx>
      <Tx x={Cc[0] + 30} y={Cc[1] + 54} anchor="start" size={ls}>C</Tx>
      <Tx x={D[0]} y={D[1] + 66} s={sD} size={ls}>D</Tx>
      <Tx x={E[0]} y={E[1] + 66} s={sD} size={ls}>E</Tx>
      <Tx x={F[0] + 34} y={F[1] - 16} anchor="start" s={sF} size={ls}>F</Tx>
      <Tx x={P[0] - 34} y={P[1] - 12} anchor="end" s={sPQ} size={ls}>P</Tx>
      <Tx x={qa ? Q[0] - 14 : Q[0] + 36} y={qa ? Q[1] - 26 : Q[1] + 44} anchor={qa ? 'end' : 'start'} s={sPQ} size={ls}>Q</Tx>
    </>
  );
};

// areas and centroids (main figure)
const { D, E, P, Q } = MAIN;
const cABP = cen(A, B, P), cAPQ = cen(A, P, Q), cAQF = cen(A, Q, F), cCQF = cen(Cc, Q, F), cABQ = cen(A, B, Q);
const vD = VAR.D, vE = VAR.E, vP = VAR.P, vQ = VAR.Q;

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const bars: [number, string, number][] = [[295, VIO, 330], [177, GRN, 420], [118, AMB, 510]];
  return (
    <>
      <Svg>
        <Fig g={MAIN} />
        <Seg a={A} b={D} color={BLU} w={10} s={L(scene, 0, 0.02)} e={L(scene, 1, 0)} dur={12} />
        <Seg a={A} b={E} color={BLU} w={10} s={L(scene, 0, 0.12)} e={L(scene, 1, 0)} dur={12} />
        <Seg a={B} b={D} color={AMB} w={16} s={L(scene, 0, 0.35)} e={L(scene, 1, 0)} dur={10} />
        <Seg a={D} b={E} color={AMB} w={16} s={L(scene, 0, 0.55)} e={L(scene, 1, 0)} dur={10} />
        <Seg a={E} b={Cc} color={AMB} w={16} s={L(scene, 0, 0.75)} e={L(scene, 1, 0)} dur={10} />
        <Seg a={B} b={P} color={VIO} w={16} s={L(scene, 1, 0.1)} dur={10} />
        <Seg a={P} b={Q} color={GRN} w={16} s={L(scene, 1, 0.3)} dur={10} />
        <Seg a={Q} b={F} color={AMB} w={16} s={L(scene, 1, 0.5)} dur={10} />
        {bars.map(([w, c, y], i) => (
          <Fx key={i} s={L(scene, 1, 0.2 + 0.2 * i)}><rect x={1250} y={y} width={w} height={44} rx={22} fill={c} /></Fx>
        ))}
      </Svg>
    </>
  );
};

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} sD={L(scene, 0, 0.5)} sTb={L(scene, 0, 0.62)} sF={L(scene, 1, 0.15)} sTa={L(scene, 1, 0.5)} sB={L(scene, 2, 0.4)} sPQ={L(scene, 2, 0.55)} />
      <Poly p={[A, P, Q]} color={GRN} s={L(scene, 3, 0.2)} o={0.45} />
      <Tx x={cAPQ[0]} y={cAPQ[1] + 18} s={L(scene, 3, 0.3)} size={56} color={GRN}>?</Tx>
    </Svg>
    <QCard s={L(scene, 0, 0.05)} />
    <Chip x={560} y={140} s={L(scene, 0, 0.1)} color={VIO}>area 60</Chip>
    <Choices x={PX} y={650} start={(i) => L(scene, 3, 0.1 + 0.08 * i)} items={['6', '8', '9', '10', '12']} />
  </>
);

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} />
      <Poly p={[A, P, Q]} color={GRN} o={0.4} pulse s={L(scene, 2, 0.2)} />
      <Tx x={cAPQ[0]} y={cAPQ[1] + 18} s={L(scene, 2, 0.2)} size={56} color={GRN}>?</Tx>
    </Svg>
    <Chip x={PX} y={130} s={L(scene, 0, 0.2)} e={L(scene, 1, 0)} color={C.primary} size={44}>Hi, I'm Vantee!</Chip>
    <Chip x={PX} y={230} s={L(scene, 1, 0.1)} color={VIO}>area 60</Chip>
    <Chip x={PX} y={330} s={L(scene, 1, 0.4)} color={BLU}>BD = DE = EC</Chip>
    <Chip x={PX} y={430} s={L(scene, 1, 0.7)} color={AMB}>AF = FC</Chip>
    <Chip x={PX} y={570} s={L(scene, 2, 0.3)} color={GRN} size={52}>area of APQ = ?</Chip>
  </>
);

// ================================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={MAIN} /><Poly p={[A, P, Q]} color={GRN} o={0.4} /><Tx x={cAPQ[0]} y={cAPQ[1] + 18} size={56} color={GRN}>?</Tx></Svg>
    <QCard y={110} size={30} w={740} />
    <Choices x={PX} y={335} start={() => -99} items={['6', '8', '9', '10', '12']} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.75)', transformOrigin: '1500px 640px' }}><Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} /></div>
  </>
);

// ================================================================ solution 1
const Pin: React.FC<{ e?: number; s?: number }> = ({ e, s = -99 }) => <Rw y={110} tex={T`APQ = ABQ - ABP`} size={60} color={GRN} s={s} e={e} />;

const Sol1Plan: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} />
      <Poly p={[A, B, F]} color={BLU} s={L(scene, 0, 0.3)} o={0.2} />
      <Poly p={[F, B, Cc]} color={GREY} s={L(scene, 0, 0.3)} o={0.35} />
      <Poly p={[A, B, Q]} color="none" stroke={INK} s={L(scene, 1, 0.1)} />
      <Poly p={[A, B, P]} color={VIO} s={L(scene, 1, 0.3)} o={0.32} />
      <Poly p={[A, P, Q]} color={GRN} s={L(scene, 1, 0.3)} o={0.4} />
    </Svg>
    <Rw y={250} tex={T`ABF = 60 \div 2 = 30`} s={L(scene, 0, 0.45)} />
    <Rw y={350} tex={T`ABQ = ABP + APQ`} s={L(scene, 1, 0.2)} />
    <Pin s={L(scene, 2, 0.15)} />
  </>
);

const Sol1Rule: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} qa />
      <Poly p={[A, B, E]} color={BLU} s={L(scene, 1, 0.1)} e={L(scene, 3, 0.2)} o={0.22} />
      <Poly p={[A, E, Cc]} color={AMB} s={L(scene, 1, 0.1)} e={L(scene, 3, 0.2)} o={0.22} />
      <Poly p={[Q, B, E]} color={GREY} s={L(scene, 2, 0.45)} e={L(scene, 3, 0.2)} o={0.5} />
      <Poly p={[Q, E, Cc]} color={VIO} s={L(scene, 2, 0.45)} e={L(scene, 3, 0.2)} o={0.3} />
      <Poly p={[A, B, Q]} color={BLU} s={L(scene, 3, 0.35)} o={0.25} />
      <Poly p={[A, Cc, Q]} color={AMB} s={L(scene, 3, 0.35)} o={0.25} />
      <Poly p={[A, B, Q]} color="none" stroke={INK} s={L(scene, 4, 0.2)} sw={6} />
      <Poly p={[A, Cc, Q]} color="none" stroke={INK} s={L(scene, 4, 0.2)} sw={6} />
      <Seg a={Q} b={Cc} color={VIO} w={6} dash="12 10" s={L(scene, 2, 0.1)} />
      <Br x1={B[0]} x2={E[0]} y={735} label="2 parts" color={BLU} s={L(scene, 0, 0.3)} e={L(scene, 3, 0.2)} />
      <Br x1={E[0]} x2={Cc[0]} y={735} label="1 part" color={AMB} s={L(scene, 0, 0.6)} e={L(scene, 3, 0.2)} />
      <Seg a={A} b={[260, 780]} color={INK} w={4} dash="10 10" s={L(scene, 1, 0.3)} e={L(scene, 3, 0.2)} />
      <Tx x={176} y={420} anchor="end" size={40} s={L(scene, 1, 0.35)} e={L(scene, 3, 0.2)}>same</Tx>
      <Tx x={176} y={464} anchor="end" size={40} s={L(scene, 1, 0.35)} e={L(scene, 3, 0.2)}>height</Tx>
    </Svg>
    <Pin />
    <Rw y={250} tex={T`ABE = 2 \cdot AEC`} s={L(scene, 1, 0.6)} />
    <Rw y={350} tex={T`QBE = 2 \cdot QEC`} s={L(scene, 2, 0.6)} />
    <Rw y={450} tex={T`ABQ = ABE - QBE`} size={52} s={L(scene, 3, 0.45)} />
    <Rw y={530} tex={T`ACQ = AEC - QEC`} size={52} s={L(scene, 3, 0.7)} />
    <Rw y={640} tex={T`ABQ = 2 \cdot ACQ`} s={L(scene, 4, 0.3)} color={GRN} />
  </>
);

const Sol1Q: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 1, 0.3), t4 = L(scene, 3, 0.35);
  return (
    <>
      <Svg>
        <Fig g={MAIN} qa />
        <Poly p={[A, B, Q]} color={BLU} o={0.15} s={L(scene, 1, 0.3)} />
        <Poly p={[A, Q, F]} color={AMB} s={L(scene, 0, 0.3)} o={0.3} />
        <Poly p={[Cc, Q, F]} color={TEAL} s={L(scene, 0, 0.3)} o={0.3} />
        <Seg a={Q} b={Cc} color={VIO} w={6} dash="12 10" />
        <Tx x={cAQF[0]} y={cAQF[1] + 17} s={t2} e={t4} size={52} color={AMB}>x</Tx>
        <Tx x={cCQF[0]} y={cCQF[1] + 17} s={t2} e={t4} size={52} color={TEAL}>x</Tx>
        <Tx x={cABQ[0]} y={cABQ[1] + 17} s={L(scene, 1, 0.65)} e={t4} size={52} color={BLU}>4x</Tx>
        <Tx x={cAQF[0]} y={cAQF[1] + 17} s={t4} size={52} color={AMB}>6</Tx>
        <Tx x={cCQF[0]} y={cCQF[1] + 17} s={t4} size={52} color={TEAL}>6</Tx>
        <Tx x={cABQ[0]} y={cABQ[1] + 17} s={t4} size={52} color={BLU}>24</Tx>
      </Svg>
      <Pin />
      <Rw y={250} tex={T`ACQ = 2x`} s={L(scene, 1, 0.45)} />
      <Rw y={350} tex={T`ABF = 4x + x = 5x = 30`} s={L(scene, 2, 0.45)} />
      <Rw y={450} tex={T`x = 6`} s={L(scene, 3, 0.2)} />
      <Rw y={550} tex={T`ABQ = 24`} s={L(scene, 3, 0.5)} color={GRN} />
    </>
  );
};

const Sol1P: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} qa />
      <Seg a={Q} b={Cc} color={VIO} w={6} dash="12 10" e={4} dur={1} />
      <Seg a={P} b={Cc} color={VIO} w={6} dash="12 10" s={L(scene, 0, 0.1)} />
      <Poly p={[A, B, P]} color={VIO} s={L(scene, 0, 0.5)} o={0.32} />
      <Poly p={[A, Cc, P]} color={AMB} s={L(scene, 0, 0.7)} e={L(scene, 1, 0.2)} o={0.22} />
      <Poly p={[A, P, F]} color={AMB} s={L(scene, 1, 0.25)} o={0.3} />
      <Poly p={[Cc, P, F]} color={TEAL} s={L(scene, 1, 0.25)} o={0.3} />
      <Poly p={[A, B, F]} color="none" stroke={INK} s={L(scene, 2, 0.35)} sw={6} dash="14 8" />
      <Br x1={B[0]} x2={D[0]} y={735} label="1" color={VIO} s={L(scene, 0, 0.2)} e={L(scene, 1, 0.2)} />
      <Br x1={D[0]} x2={Cc[0]} y={735} label="2" color={AMB} s={L(scene, 0, 0.4)} e={L(scene, 1, 0.2)} />
      <Tx x={cABP[0]} y={cABP[1] + 17} s={L(scene, 2, 0.8)} size={52} color={VIO}>15</Tx>
    </Svg>
    <Pin />
    <Rw y={250} tex={T`ACP = 2 \cdot ABP`} s={L(scene, 0, 0.6)} />
    <Rw y={350} tex={T`APF = CPF = ABP`} s={L(scene, 1, 0.5)} />
    <Rw y={450} tex={T`ABP + APF = 30`} s={L(scene, 2, 0.4)} />
    <Rw y={550} tex={T`ABP = 15`} s={L(scene, 2, 0.75)} color={GRN} />
  </>
);

const Sol1Answer: SceneComponent = ({ scene }) => {
  const t9 = L(scene, 0, 0.62), tEnd = END(scene, 0) - 18;
  return (
    <>
      <Svg>
        <Fig g={MAIN} qa />
        <Poly p={[A, B, P]} color={VIO} o={0.32} />
        <Poly p={[A, P, Q]} color={GRN} o={0.4} />
        <Poly p={[A, Q, F]} color={AMB} o={0.32} s={L(scene, 1, 0)} />
        <Tx x={cAPQ[0]} y={cAPQ[1] + 17} e={t9} size={52} color={GRN}>?</Tx>
        <Tx x={cAPQ[0]} y={cAPQ[1] + 17} s={t9} size={52} color={GRN}>9</Tx>
        <Tx x={cABP[0]} y={cABP[1] + 17} s={L(scene, 1, 0.3)} size={52} color={VIO}>15</Tx>
        <Tx x={cAQF[0]} y={cAQF[1] + 17} s={L(scene, 1, 0.5)} size={48} color={AMB}>6</Tx>
      </Svg>
      <Pin e={L(scene, 0, 0.05)} />
      <Rw y={110} tex={T`APQ = 24 - 15`} size={60} color={GRN} s={L(scene, 0, 0.1)} e={t9} />
      <Rw y={110} tex={T`APQ = 24 - 15 = 9`} size={60} color={GRN} s={t9} />
      <Badge x={PX} y={290} start={tEnd}>Answer: C · 9</Badge>
      <Rw y={470} tex={T`15 + 9 + 6 = 30 \;\checkmark`} s={L(scene, 1, 0.7)} />
    </>
  );
};

// ================================================================ solution 2
const Sol2Line: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} hideTicks />
      <Poly p={[A, D, Cc]} color={BLU} s={L(scene, 2, 0.3)} o={0.16} />
      <Seg a={F} b={E} color={VIO} w={8} s={L(scene, 0, 0.5)} />
      <Tk a={A} b={F} n={2} color={VIO} s={L(scene, 1, 0.2)} />
      <Tk a={F} b={Cc} n={2} color={VIO} s={L(scene, 1, 0.2)} />
      <Tk a={D} b={E} color={VIO} s={L(scene, 1, 0.4)} />
      <Tk a={E} b={Cc} color={VIO} s={L(scene, 1, 0.4)} />
      <Par a={F} b={E} color={VIO} s={L(scene, 3, 0.3)} />
      <Par a={A} b={D} color={VIO} s={L(scene, 3, 0.3)} />
    </Svg>
    <Note x={PX} y={110} s={L(scene, 2, 0.4)} size={44} w={740}>Midpoint to midpoint: parallel to the third side, half as long.</Note>
    <Rw y={400} tex={T`FE = \dfrac{1}{2}\,AD`} s={L(scene, 3, 0.5)} color={VIO} />
  </>
);

const Sol2P: SceneComponent = ({ scene }) => {
  const dx = (f: number) => -300 * ease(f, L(scene, 1, 0.05), 24);
  const f = useCurrentFrame();
  const sx = dx(f);
  const FE2: Pt = [F[0] + sx, F[1]];
  const E2: Pt = [E[0] + sx, E[1]];
  const stepS = L(scene, 3, 0.1);
  return (
    <>
      <Svg>
        <Fig g={MAIN} hideTicks />
        <Seg a={F} b={E} color={VIO} w={8} />
        <Poly p={[B, E, F]} color={AMB} s={L(scene, 0, 0.2)} o={0.18} />
        <Tk a={B} b={D} s={L(scene, 0, 0.35)} color={INK} />
        <Tk a={D} b={E} s={L(scene, 0, 0.35)} color={INK} />
        <Par a={D} b={P} s={L(scene, 0, 0.6)} color={VIO} t={0.5} />
        <Par a={E} b={F} s={L(scene, 0, 0.6)} color={VIO} t={0.35} />
        <Fx s={L(scene, 1, 0.05)} e={L(scene, 2, 0.1)}>
          <line x1={E2[0]} y1={E2[1]} x2={FE2[0]} y2={FE2[1]} stroke={BLU} strokeWidth={6} strokeDasharray="12 8" opacity={0.7} />
        </Fx>
        <Seg a={D} b={P} color={BLU} w={12} s={L(scene, 1, 0.55)} />
        <Ring p={P} color={GRN} s={L(scene, 1, 0.8)} />
        <Tk a={B} b={P} s={L(scene, 2, 0.3)} color={GRN} len={18} />
        <Tk a={P} b={F} s={L(scene, 2, 0.3)} color={GRN} len={18} />
        <Tx x={386} y={742} anchor="end" size={52} color={BLU} s={stepS}>1</Tx>
        <Tx x={720} y={650} anchor="start" size={52} color={VIO} s={stepS + 6}>2</Tx>
        <Seg a={A} b={D} color={BLU} w={8} s={stepS + 12} />
        <Tx x={300} y={480} anchor="end" size={52} color={BLU} s={stepS + 18}>4</Tx>
      </Svg>
      <Chip x={PX} y={130} s={L(scene, 2, 0.3)} color={GRN} size={44}>P = midpoint of BF</Chip>
      <Rw y={250} tex={T`PD = \dfrac{1}{2}\,FE`} s={L(scene, 2, 0.6)} />
      <Rw y={430} size={54} tex={T`PD = 1,\; FE = 2,\; AD = 4`} s={L(scene, 3, 0.2)} />
      <Rw y={530} tex={T`AP = 4 - 1 = 3`} s={L(scene, 3, 0.65)} color={GRN} />
    </>
  );
};

const PF = (k: number): Pt => mid(P, F, k / 5);
const Sol2Q: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} hideTicks />
      <Seg a={F} b={E} color={VIO} w={6} dash="12 10" e={L(scene, 3, 0)} />
      <Poly p={[A, P, Q]} color={GRN} s={L(scene, 0, 0.2)} e={L(scene, 2, 0.1)} o={0.38} />
      <Poly p={[E, F, Q]} color={AMB} s={L(scene, 0, 0.2)} e={L(scene, 2, 0.1)} o={0.38} />
      <Ang v={A} p1={P} p2={Q} n={1} color={RED} s={L(scene, 0, 0.5)} e={L(scene, 2, 0.1)} r={60} />
      <Ang v={E} p1={F} p2={Q} n={1} color={RED} s={L(scene, 0, 0.5)} e={L(scene, 2, 0.1)} r={60} />
      <Ang v={P} p1={A} p2={Q} n={2} color={BLU} s={L(scene, 0, 0.7)} e={L(scene, 2, 0.1)} r={52} />
      <Ang v={F} p1={E} p2={Q} n={2} color={BLU} s={L(scene, 0, 0.7)} e={L(scene, 2, 0.1)} r={52} />
      <Seg a={P} b={Q} color={GRN} w={14} s={L(scene, 1, 0.3)} />
      <Seg a={Q} b={F} color={AMB} w={14} s={L(scene, 1, 0.4)} />
      {[1, 2, 3, 4].map((k) => {
        const p = PF(k);
        return <Fx key={k} s={L(scene, 1, 0.5 + 0.05 * k)}><line x1={p[0] - 11} y1={p[1] - 21} x2={p[0] + 11} y2={p[1] + 21} stroke={INK} strokeWidth={5} strokeLinecap="round" /></Fx>;
      })}
      <Poly p={[A, P, F]} color={BLU} s={L(scene, 2, 0.3)} e={L(scene, 3, 0.15)} o={0.25} />
      {[0, 1, 2, 3, 4].map((k) => (
        <Poly key={k} p={[A, PF(k), PF(k + 1)]} color={k < 3 ? GRN : AMB} o={k < 3 ? 0.42 : 0.3} s={L(scene, 3, 0.15 + 0.06 * k)} stroke="none" />
      ))}
      {[1, 2, 3, 4].map((k) => <Seg key={k} a={A} b={PF(k)} color={INK} w={2} s={L(scene, 3, 0.1)} dur={10} />)}
    </Svg>
    <Rw y={130} tex={T`AP : FE = 3 : 2`} size={52} s={L(scene, 1, 0.1)} />
    <Rw y={220} tex={T`PQ : QF = 3 : 2`} size={52} s={L(scene, 1, 0.45)} />
    <Rw y={320} tex={T`APF = 30 \div 2 = 15`} size={52} s={L(scene, 2, 0.5)} />
    <Rw y={420} tex={T`\dfrac{3}{5} \times 15`} size={62} s={L(scene, 3, 0.3)} e={L(scene, 3, 0.85)} />
    <Rw y={420} tex={T`\dfrac{3}{5} \times 15 = 9`} size={62} s={L(scene, 3, 0.85)} color={GRN} />
    <Answer x={1700} y={560} value="9" start={END(scene, 3) - 6} chime={CHIME} />
    <Note x={PX} y={730} w={700} size={40} s={L(scene, 4, 0.3)} color={VIO}>Midpoints joined: new line</Note>
    <Note x={PX} y={790} w={700} size={40} s={L(scene, 4, 0.6)} color={BLU}>Other cuts: compare areas</Note>
  </>
);

// ================================================================ traps
const TY = 130;
const MiniFig: React.FC<{ scene: Scene }> = ({ scene }) => {
  const b1: Pt = mid(B, F, 1 / 3), b2: Pt = mid(B, F, 2 / 3), fm: Pt = mid(B, Q);
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <g transform="translate(-14 88) scale(0.66)">
      <Fig g={MAIN} hideTicks ls={64} />
      {/* L1: false equal thirds on BF */}
      <Ring p={b1} color={RED} r={20} s={l(0, 0.2)} e={l(1, 0)} />
      <Ring p={b2} color={RED} r={20} s={l(0, 0.4)} e={l(1, 0)} />
      {/* L2: true P in the middle, first slice 15 */}
      <Poly p={[A, B, P]} color={VIO} s={l(1, 0.1)} e={l(2, 0)} o={0.32} />
      <Ring p={P} color={GRN} r={24} s={l(1, 0.1)} e={l(2, 0)} />
      <Tx x={cABP[0]} y={cABP[1] + 17} size={60} color={VIO} s={l(1, 0.4)} e={l(2, 0)}>15</Tx>
      {/* L3: A = 6 */}
      <Poly p={[A, Q, F]} color={AMB} s={l(2, 0.1)} e={l(3, 0)} o={0.5} />
      <Tx x={cAQF[0]} y={cAQF[1] + 17} size={60} color={AMB} s={l(2, 0.2)} e={l(3, 0)}>6</Tx>
      {/* L4: E = 12 */}
      <Seg a={B} b={Q} color={RED} w={10} s={l(3, 0.1)} e={l(4, 0)} />
      <Ring p={fm} color={RED} r={20} s={l(3, 0.3)} e={l(4, 0)} />
      <Ring p={P} color={GRN} r={24} s={l(3, 0.5)} e={l(4, 0)} />
      {/* L5: B = 8 */}
      <Poly p={[A, B, Q]} color="none" stroke={INK} s={l(4, 0.1)} />
      <Poly p={[A, P, Q]} color={GRN} s={l(4, 0.2)} o={0.5} />
      <Tx x={cABQ[0]} y={cABQ[1] + 17} size={60} color={BLU} s={l(4, 0.3)}>24</Tx>
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const x = 780, w = 1100, y0 = 100;
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Svg><MiniFig scene={scene} /></Svg>
      <Chip x={x} y={y0} s={l(0, 0.15)} color={RED} size={46}>D · 10</Chip>
      <Note x={x + 200} y={y0 + 8} w={w - 200} size={36} s={l(0, 0.25)} color={GREY}>what you'd get if BF were cut in equal thirds</Note>
      <Rw x={x} y={y0 + 80} tex={T`30 \div 3 = 10`} size={52} s={l(0, 0.5)} color={RED} />
      <Note x={x} y={y0 + 170} w={w} size={38} s={l(1, 0.3)} color={GRN}>But P is halfway along BF: the first slice is 15.</Note>
      <Chip x={x} y={y0 + 250} s={l(2, 0.15)} color={AMB} size={46}>A · 6</Chip>
      <Note x={x + 200} y={y0 + 258} w={w - 200} size={36} s={l(2, 0.25)} color={GREY}>that is AQF, the slice next door</Note>
      <Chip x={x} y={y0 + 340} s={l(3, 0.1)} color={RED} size={46}>E · 12</Chip>
      <Note x={x + 230} y={y0 + 348} w={w - 230} size={36} s={l(3, 0.2)} color={GREY}>what you'd get if P were halfway on BQ</Note>
      <Rw x={x} y={y0 + 420} tex={T`24 \div 2 = 12`} size={52} s={l(3, 0.45)} color={RED} />
      <Chip x={x} y={y0 + 510} s={l(4, 0.1)} color={RED} size={46}>B · 8</Chip>
      <Note x={x + 200} y={y0 + 518} w={w - 200} size={36} s={l(4, 0.2)} color={GREY}>what you'd get from one third of 24</Note>
      <Rw x={x} y={y0 + 590} tex={T`24 \div 3 = 8 \;\times`} size={52} s={l(4, 0.4)} color={RED} />
      <Rw x={x + 440} y={y0 + 580} tex={T`\dfrac{9}{24} = \dfrac{3}{8}`} size={52} s={l(4, 0.6)} color={GRN} />
      <Rw x={x + 800} y={y0 + 580} tex={T`\dfrac{1}{3} = \dfrac{8}{24}`} size={52} s={l(4, 0.75)} color={INK} />
    </>
  );
};

// ================================================================ variant
const VBase = (scene: Scene) => ({ sD: L(scene, 1, 0.1), sTb: L(scene, 0, 0.5), sF: L(scene, 1, 0.5), sB: L(scene, 1, 0.8), sPQ: L(scene, 1, 0.85), sTa: L(scene, 1, 0.55) });
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={VAR} {...VBase(scene)} />
      <Poly p={[A, vP, vQ]} color={GRN} s={L(scene, 2, 0.2)} o={0.45} />
      <Tx x={cen(A, vP, vQ)[0]} y={cen(A, vP, vQ)[1] + 17} s={L(scene, 2, 0.3)} size={56} color={GRN}>?</Tx>
    </Svg>
    <QCard s={L(scene, 0, 0.05)} text={PROMPT2} size={36} />
    <Chip x={560} y={140} s={L(scene, 0, 0.2)} color={VIO}>area 70</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={VAR} /><Poly p={[A, vP, vQ]} color={GRN} o={0.45} /><Tx x={cen(A, vP, vQ)[0]} y={cen(A, vP, vQ)[1] + 17} size={56} color={GRN}>?</Tx></Svg>
    <QCard y={110} size={30} text={PROMPT2} />
    <Countdown scene={scene} seconds={5} x={1500} y={650} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const cP = cen(A, B, vP), cAPQv = cen(A, vP, vQ), cAQFv = cen(A, vQ, F), cCQFv = cen(Cc, vQ, F), cABQv = cen(A, B, vQ), cAPFv = cen(A, vP, F), cCPFv = cen(Cc, vP, F);
  const t4 = l(3, 0.3);
  return (
    <>
      <Svg>
        <Fig g={VAR} hideTicks={false} qa />
        <Poly p={[A, B, F]} color={BLU} s={l(0, 0.4)} e={l(1, 0.1)} o={0.18} />
        {/* Q part */}
        <Seg a={vQ} b={Cc} color={VIO} w={6} dash="12 10" s={l(1, 0.5)} e={t4} />
        <Br x1={B[0]} x2={vE[0]} y={735} label="3" color={BLU} s={l(1, 0.2)} e={t4} />
        <Br x1={vE[0]} x2={Cc[0]} y={735} label="1" color={AMB} s={l(1, 0.4)} e={t4} />
        <Poly p={[A, Cc, vQ]} color={AMB} s={l(2, 0.1)} e={t4} o={0.2} />
        <Poly p={[A, B, vQ]} color={BLU} s={l(2, 0.1)} e={t4} o={0.2} />
        <Tx x={cAQFv[0]} y={cAQFv[1] + 17} s={l(2, 0.15)} e={l(2, 0.9)} size={48} color={AMB}>x</Tx>
        <Tx x={cCQFv[0]} y={cCQFv[1] + 17} s={l(2, 0.15)} e={l(2, 0.9)} size={48} color={TEAL}>x</Tx>
        <Tx x={cABQv[0]} y={cABQv[1] + 17} s={l(2, 0.3)} e={l(2, 0.9)} size={48} color={BLU}>6x</Tx>
        <Tx x={cABQv[0]} y={cABQv[1] + 17} s={l(2, 0.92)} e={t4} size={48} color={BLU}>30</Tx>
        {/* P part */}
        <Seg a={vP} b={Cc} color={VIO} w={6} dash="12 10" s={l(3, 0.4)} />
        <Br x1={B[0]} x2={vD[0]} y={735} label="1" color={VIO} s={l(3, 0.5)} />
        <Br x1={vD[0]} x2={Cc[0]} y={735} label="3" color={AMB} s={l(3, 0.7)} />
        <Poly p={[A, B, vP]} color={VIO} s={l(4, 0.1)} o={0.32} />
        <Poly p={[A, vP, F]} color={AMB} s={l(4, 0.3)} o={0.3} />
        <Poly p={[Cc, vP, F]} color={TEAL} s={l(4, 0.3)} o={0.3} />
        <Tx x={cP[0] - 4} y={cP[1] + 17} s={l(4, 0.2)} e={l(5, 0.9)} size={48} color={VIO}>2y</Tx>
        <Tx x={cAPFv[0] - 8} y={cAPFv[1] + 17} s={l(4, 0.6)} e={l(5, 0.9)} size={48} color={AMB}>3y</Tx>
        <Tx x={cCPFv[0]} y={cCPFv[1] + 17} s={l(4, 0.6)} e={l(5, 0.9)} size={48} color={TEAL}>3y</Tx>
        <Tx x={cP[0] - 4} y={cP[1] + 17} s={l(5, 0.92)} size={48} color={VIO}>14</Tx>
        <Poly p={[A, vP, vQ]} color={GRN} s={l(6, 0.2)} o={0.5} />
        <Tx x={cAPQv[0]} y={cAPQv[1] + 17} s={l(6, 0.8)} size={48} color={GRN}>16</Tx>
      </Svg>
      <Rw y={110} tex={T`ABF = 35`} size={54} s={l(0, 0.4)} />
      <Rw y={190} tex={T`ABQ = 3 \cdot ACQ`} size={54} s={l(1, 0.6)} e={t4} />
      <Rw y={270} tex={T`ACQ = 2x,\; ABQ = 6x`} size={54} s={l(2, 0.2)} e={t4} />
      <Rw y={350} tex={T`6x + x = 7x = 35`} size={54} s={l(2, 0.5)} e={t4} />
      <Rw y={430} tex={T`x = 5,\; ABQ = 30`} size={54} s={l(2, 0.8)} e={t4} />
      <Rw y={190} tex={T`ABQ = 30`} size={54} s={t4 + 12} />
      <Rw y={290} tex={T`ACP = 3 \cdot ABP`} size={54} s={l(3, 0.8)} />
      <Rw y={365} tex={T`ABP = 2y,\; ACP = 6y`} size={54} s={l(4, 0.25)} />
      <Rw y={440} tex={T`APF = 3y`} size={54} s={l(4, 0.65)} />
      <Rw y={515} tex={T`2y + 3y = 5y = 35`} size={54} s={l(5, 0.2)} />
      <Rw y={590} tex={T`y = 7,\; ABP = 14`} size={54} s={l(5, 0.6)} />
      <Rw y={680} tex={T`APQ = 30 - 14`} size={58} s={l(6, 0.1)} e={l(6, 0.8)} />
      <Rw y={680} tex={T`APQ = 30 - 14 = 16`} size={58} s={l(6, 0.8)} color={GRN} />
      <Badge x={1640} y={130} start={END(scene, 6) - 20}>16</Badge>
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} />
      <Seg a={B} b={P} color={VIO} w={16} s={L(scene, 0, 0.45)} dur={10} />
      <Seg a={P} b={Q} color={GRN} w={16} s={L(scene, 0, 0.6)} dur={10} />
      <Seg a={Q} b={F} color={AMB} w={16} s={L(scene, 0, 0.75)} dur={10} />
    </Svg>
    <Chip x={PX} y={230} s={L(scene, 1, 0.3)} color={BLU} size={50}>compare areas → subtract</Chip>
    <Rw y={360} tex={T`24 - 15 = 9`} s={L(scene, 1, 0.6)} color={GRN} />
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Sol1Plan,
  'sol1-rule': Sol1Rule,
  'sol1-q': Sol1Q,
  'sol1-p': Sol1P,
  'sol1-answer': Sol1Answer,
  'sol2-line': Sol2Line,
  'sol2-p': Sol2P,
  'sol2-q': Sol2Q,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the figure with the base in three equal coloured parts and APQ a green "?". No numbers, no labels. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Fair</span>, <span key="b" style={{ color: RED }}>Split?</span>]}>
    <svg width={700} height={470} viewBox="70 170 1000 670">
      <polygon points={pts(A, B, Cc)} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} stroke={BG} strokeWidth={8} />
      <line x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} stroke={BG} strokeWidth={8} />
      <line x1={B[0]} y1={B[1]} x2={F[0]} y2={F[1]} stroke={INK} strokeWidth={13} />
      <polygon points={pts(A, P, Q)} fill={GRN} />
      <text x={cAPQ[0] + 2} y={cAPQ[1] + 38} fontSize={110} fontWeight={900} fill="#fff" textAnchor="middle">?</text>
      <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={BLU} strokeWidth={22} strokeLinecap="round" />
      <line x1={D[0]} y1={D[1]} x2={E[0]} y2={E[1]} stroke={AMB} strokeWidth={22} strokeLinecap="round" />
      <line x1={E[0]} y1={E[1]} x2={Cc[0]} y2={Cc[1]} stroke={VIO} strokeWidth={22} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);
