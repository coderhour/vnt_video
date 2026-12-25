import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, mulberry32, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Chime, Chip, FB, GRN, MUTED, RED, SLUG, lineEnd, TICK, Txt, TexRow, VIO } from './kit';

export { SLUG };

const L = at;
const AMB = '#f5a524';
const INK = '#333';
const RX = 160, RY = 240, S = 90; // main rectangle: A = (160, 780), 8 x 6 units at 90 px
const RW = 8 * S, RH = 6 * S, BOT = RY + RH; // 720, 540, 780
const Y4 = BOT - 4 * S; // 420: height 4
const P0: [number, number] = [610, 564];
const interp = (f: number, a: number, b: number, from: number, to: number) => from + (to - from) * ease(f, a, Math.max(1, b - a));

type FigO = {
  P: [number, number]; lines?: number; tint?: number; tintCD?: number; labels?: boolean; dims?: number; dimsText?: [string, string]; hv?: number;
  rx?: number; ry?: number; s?: number; w?: number; h?: number; pulse?: [number, number]; ghost?: number; fade0?: number; pSide?: boolean;
};
/** Rectangle ABCD with point P, optional four lines + tinted triangles. Returns SVG (absolute full-screen). */
const Fig: React.FC<FigO & { children?: React.ReactNode; below?: React.ReactNode }> = ({
  P, lines, tint, tintCD, labels = true, dims, dimsText = ['8', '6'], rx = RX, ry = RY, s = S, w = 8, h = 6, pulse, fade0, pSide, children, below,
}) => {
  const f = useCurrentFrame();
  const W = w * s, H = h * s, B = ry + H;
  const A: [number, number] = [rx, B], Bp: [number, number] = [rx + W, B], Cc: [number, number] = [rx + W, ry], D: [number, number] = [rx, ry];
  const pt = (q: [number, number]) => `${q[0]},${q[1]}`;
  const lo = lines === undefined ? 0 : ease(f, lines, 14);
  const t1 = tint === undefined ? 0 : ease(f, tint, 14);
  const t2 = tintCD === undefined ? (tint === undefined ? 0 : ease(f, tint + 6, 14)) : ease(f, tintCD, 14);
  const bump = (st: number | undefined) => (st === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - st) / 24)) * Math.PI));
  const bA = bump(pulse?.[0]), bC = bump(pulse?.[1]);
  const d = dims === undefined ? 0 : ease(f, dims, 12);
  const lab: React.CSSProperties = { fontSize: 48, fontWeight: 900, fill: INK };
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {below}
      <polygon points={`${pt(A)} ${pt(Bp)} ${pt(P)}`} fill={GRN} opacity={t1 * (0.2 + 0.35 * bA)} />
      <polygon points={`${pt(Cc)} ${pt(D)} ${pt(P)}`} fill={VIO} opacity={t2 * (0.2 + 0.35 * bC)} />
      <rect x={rx} y={ry} width={W} height={H} fill="none" stroke={INK} strokeWidth={6} />
      {[A, Bp, Cc, D].map((q, i) => (
        <line key={i} x1={P[0]} y1={P[1]} x2={P[0] + (q[0] - P[0]) * lo} y2={P[1] + (q[1] - P[1]) * lo} stroke={INK} strokeWidth={4} />
      ))}
      {children}
      <circle cx={P[0]} cy={P[1]} r={11} fill={RED} />
      {/* above the point, between PD and PC; pSide = right-hand wedge (a dashed vertical runs through P) */}
      <text x={P[0] + (pSide ? 34 : 0)} y={P[1] + (pSide ? 17 : -26)} textAnchor={pSide ? 'start' : 'middle'} style={lab}>P</text>
      {labels && (
        <>
          <text x={rx - 52} y={B + 44} style={lab}>A</text>
          <text x={rx + W + 14} y={B + 44} style={lab}>B</text>
          <text x={rx + W + 14} y={ry - 8} style={lab}>C</text>
          <text x={rx - 52} y={ry - 8} style={lab}>D</text>
        </>
      )}
      {d > 0 && (
        <>
          <text x={rx + W / 2} y={ry - 16} textAnchor="middle" style={{ ...lab, fill: MUTED }} opacity={d * (fade0 === undefined ? 1 : fadeTo(f, fade0, 0, 20))}>{dimsText[0]}</text>
          <text x={rx - 24} y={ry + H / 2 + 16} textAnchor="end" style={{ ...lab, fill: MUTED }} opacity={d}>{dimsText[1]}</text>
        </>
      )}
    </svg>
  );
};

const Mono: React.FC<{ x: number; y: number; w: number; color: string; start: number; end?: number; children: React.ReactNode }> = ({ x, y, w, color, start, end, children }) => (
  <FB x={x} y={y} start={start} end={end}>
    <div style={{ width: w, height: 54, background: color, borderRadius: 14, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{children}</div>
  </FB>
);

const CHS = [['A', '1/3'], ['B', '1/2'], ['C', '2/3'], ['D', '3/4'], ['E', '5/6']];
const CX = 970;
const ChoiceCol: React.FC<{ start: (i: number) => number; end?: number; y?: number }> = ({ start, end, y = 370 }) => (
  <>
    {CHS.map(([l, v], i) => (
      <Chip key={l} x={CX} y={y + i * 88} start={start(i)} end={end} color={INK} size={48}>{l} · {v}</Chip>
    ))}
  </>
);
const Ask: React.FC<{ x?: number; y?: number; start: number; goal?: number; k?: string }> = ({ x = CX, y = 250, start, goal = start, k = '2' }) => (
  <>
    <Txt x={x} y={y - 128} start={goal} size={48}>Probability that</Txt>
    <Txt x={x} y={y - 68} start={goal} size={48}>the area of</Txt>
    <Chip x={x} y={y} start={start} color={C.blue} size={48}>
      <span style={{ color: GRN }}>ABP</span> &gt; {k} × <span style={{ color: VIO }}>CDP</span>
    </Chip>
  </>
);

/** lib/ui's Answer badge without its chime: the chime waits for the end of the line. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const k = pop(useCurrentFrame(), start);
  return k > 0 ? <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${k})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div> : null;
};

// ---- vertical line through P with h / 6 − h braces
const HBrace: React.FC<{ P: [number, number]; start: number; end?: number; bot?: number; top?: number; h?: string; r?: string }> = ({ P, start, end, bot = BOT, top = RY, h = 'h', r = '6 − h' }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  return (
    <g opacity={o}>
      <line x1={P[0]} y1={top} x2={P[0]} y2={bot} stroke={INK} strokeWidth={3} strokeDasharray="10 8" />
      <line x1={P[0] - 34} y1={P[1]} x2={P[0] - 34} y2={bot} stroke={GRN} strokeWidth={8} />
      <line x1={P[0] - 34} y1={top} x2={P[0] - 34} y2={P[1]} stroke={VIO} strokeWidth={8} />
      <text x={P[0] - 52} y={(P[1] + bot) / 2 + 16} textAnchor="end" fill={GRN} style={{ fontSize: 52, fontWeight: 900 }}>{h}</text>
      <text x={P[0] - 52} y={(P[1] + top) / 2 + 16} textAnchor="end" fill={VIO} style={{ fontSize: 52, fontWeight: 900 }}>{r}</text>
    </g>
  );
};

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.05), b = L(scene, 0, 0.3);
  const y = interp(f, a, b, RY - 90, P0[1]);
  return <Fig P={[P0[0], y]} lines={L(scene, 0, 0.45)} tint={L(scene, 0, 0.6)} />;
};

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Fig P={P0} lines={0} tint={0} dims={L(scene, 1, 0.4)} />
    <Ask goal={L(scene, 3, 0.08)} start={L(scene, 3, 0.4)} />
    <ChoiceCol start={(i) => L(scene, 4, 0.2 + 0.14 * i)} />
  </>
);

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const rnd = mulberry32(7);
  const dots = Array.from({ length: 40 }, () => [RX + 30 + rnd() * (RW - 60), RY + 30 + rnd() * (RH - 60)] as [number, number]);
  const f = useCurrentFrame();
  return (
    <>
      <Fig P={P0} lines={0} tint={0} dims={0} pulse={[L(scene, 0, 0.15), L(scene, 0, 0.6)]}>
        {dots.map((q, i) => (
          <circle key={i} cx={q[0]} cy={q[1]} r={7} fill={AMB} opacity={0.9 * ease(f, L(scene, 1, 0.05 + 0.5 * i / 40), 8)} />
        ))}
      </Fig>
      <Ask start={0} />
      <TexRow x={CX} y={420} start={L(scene, 1, 0.45)} size={64} tex="\dfrac{\text{winning area}}{\text{whole area}}" />
    </>
  );
};

// ================================================================ pause 1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig P={P0} lines={0} tint={0} dims={0} />
    <Ask start={0} />
    <ChoiceCol start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1660} y={440} tick={TICK} />
  </>
);

// ================================================================ sol1
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bw = (v: number) => v * 80;
  const t = (i: number, p: number) => L(scene, i, p);
  return (
    <>
      <Fig P={P0} lines={0} tint={0} dims={0} pSide>
        <HBrace P={P0} start={t(0, 0.2)} />
      </Fig>
      <TexRow x={1020} y={240} start={t(1, 0.45)} size={54} tex="\text{ABP} = \dfrac{1}{2} \cdot 8 \cdot h = 4h" color={GRN} />
      <TexRow x={1020} y={385} start={t(2, 0.55)} size={54} tex="\text{CDP} = 4(6-h)" color={VIO} />
      {f >= t(3, 0.2) && f < t(4, 0.1) && (
        <>
          <div style={{ position: 'absolute', left: 1008, top: 232, width: 30, height: 210, borderLeft: `6px solid ${AMB}`, opacity: ease(f, t(3, 0.2), 8) }} />
          <Mono x={1020} y={470} w={bw(2.4)} color={GRN} start={t(3, 0.4)} end={t(4, 0.1)}>h</Mono>
          <Mono x={1020} y={540} w={bw(3.6)} color={VIO} start={t(3, 0.55)} end={t(4, 0.1)}>6 − h</Mono>
        </>
      )}
      <TexRow x={1020} y={470} start={t(4, 0.25)} size={56} tex="h > 2(6-h)" />
      <TexRow x={1020} y={560} start={t(4, 0.7)} size={56} tex="h > 12 - 2h" />
      <TexRow x={1020} y={650} start={t(5, 0.5)} size={56} tex="h + 2h > 12" />
      <TexRow x={1020} y={740} start={t(6, 0.3)} size={56} tex="3h > 12 \;\Rightarrow\; h > 4" color={GRN} />
    </>
  );
};

// ================================================================ sol1-answer
const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => L(scene, i, p);
  const up = ease(f, t(0, 0.25), 20);
  const sl = Math.sin(Math.max(0, f - t(0, 0.3)) / 28);
  const px = 610 + (f > t(0, 0.3) ? 150 * sl : 0);
  const P: [number, number] = [px, interp(f, t(0, 0.2), t(0, 0.4), P0[1], 330)];
  void up;
  const strip = ease(f, t(1, 0.15), 25);
  return (
    <>
      <Fig P={P} lines={0} tint={0} dims={0}
        below={<rect x={RX} y={RY} width={RW} height={(Y4 - RY) * strip} fill={GRN} opacity={0.25} />}>
        {f >= t(0, 0.15) && <line x1={RX} y1={Y4} x2={RX + RW} y2={Y4} stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, t(0, 0.15), 10)} />}
        {f >= t(0, 0.15) && <text x={RX + RW + 22} y={Y4 + 16} fill={RED} style={{ fontSize: 48, fontWeight: 900 }} opacity={ease(f, t(0, 0.25), 10)}>h = 4</text>}
        {strip > 0.01 && (
          <>
            <line x1={RX + RW + 170} y1={RY + 3} x2={RX + RW + 170} y2={Y4} stroke={GRN} strokeWidth={8} opacity={strip} />
            <text x={RX + RW + 195} y={(RY + Y4) / 2 + 16} fill={GRN} style={{ fontSize: 56, fontWeight: 900 }} opacity={strip}>2</text>
            <line x1={RX + RW + 270} y1={RY + 3} x2={RX + RW + 270} y2={BOT} stroke={MUTED} strokeWidth={8} opacity={ease(f, t(1, 0.6), 10)} />
            <text x={RX + RW + 295} y={(RY + BOT) / 2 + 16} fill={MUTED} style={{ fontSize: 56, fontWeight: 900 }} opacity={ease(f, t(1, 0.6), 10)}>6</text>
          </>
        )}
      </Fig>
      <TexRow x={1250} y={640} start={t(2, 0.2)} end={t(3, 0.2)} size={72} tex="\dfrac{2}{6} = \,?" />
      <Badge x={1500} y={560} value="1/3" start={t(3, 0.3)} />
      <Chime at={lineEnd(scene, 3)} />
      <Chip x={1330} y={720} start={t(3, 0.55)} color={C.green} solid size={52}>choice A</Chip>
    </>
  );
};

// ================================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => L(scene, i, p);
  const U = 34, BX = 1020, BY = 300;
  // height h in units, as a function of time
  const amp = 1.6 * (1 - ease(f, t(1, 0.7), 15));
  let h = 2.4 + (f > t(0, 0.2) ? amp * Math.sin((f - t(0, 0.2)) / 22) : 0);
  if (f >= t(3, 0.1)) h = interp(f, t(3, 0.1), t(3, 0.5), 2.4, 4);
  if (f >= t(5, 0.1)) h = interp(f, t(5, 0.1), t(5, 0.6), 4, 5);
  const P: [number, number] = [610, BOT - h * S];
  const gw = 4 * h * U, vw = (24 - 4 * h) * U;
  const three = f >= t(3, 0.3);
  const strip = ease(f, t(5, 0.5), 25);
  return (
    <>
      <Fig P={P} lines={0} tint={0} dims={0} below={<rect x={RX} y={RY} width={RW} height={(Y4 - RY) * strip} fill={GRN} opacity={0.25} />}>
        {f >= t(4, 0.4) && <line x1={RX} y1={Y4} x2={RX + RW} y2={Y4} stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, t(4, 0.4), 10)} />}
      </Fig>
      <Txt x={BX} y={228} start={t(0, 0.1)} size={44} color={MUTED}>ABP + CDP together</Txt>
      <div style={{ position: 'absolute', left: BX, top: BY, height: 70, width: gw, background: GRN, borderRadius: '14px 0 0 14px', opacity: ease(f, t(0, 0.15), 10) }} />
      <div style={{ position: 'absolute', left: BX + gw, top: BY, height: 70, width: vw, background: VIO, borderRadius: '0 14px 14px 0', opacity: ease(f, t(0, 0.15), 10) }} />
      <div style={{ position: 'absolute', left: BX - 3, top: BY - 3, height: 76, width: 24 * U + 6, border: `4px solid ${INK}`, borderRadius: 16, opacity: ease(f, t(0, 0.15), 10) }} />
      {three && [8, 16].map((k) => (
        <div key={k} style={{ position: 'absolute', left: BX + k * U - 3, top: BY - 12, height: 94, width: 6, background: '#fff', borderLeft: `3px solid ${INK}`, opacity: ease(f, t(3, 0.3), 8) }} />
      ))}
      <Txt x={BX} y={388} start={t(1, 0.15)} end={t(3, 0)} size={44} color={MUTED}>bases: 8 and 8</Txt>
      <TexRow x={BX + 420} y={380} start={t(1, 0.55)} end={t(3, 0)} size={50} tex="h + (6-h) = 6" />
      <TexRow x={BX} y={interp(f, t(3, 0), t(3, 0.2), 470, 395)} start={t(2, 0.5)} size={54} tex="\dfrac{1}{2} \cdot 8 \cdot 6 = 24" />
      {[0, 1, 2].map((k) => (
        <Mono key={k} x={BX + k * 8 * U + 3} y={552} w={8 * U - 6} color={k < 2 ? GRN : VIO} start={t(3, 0.5 + 0.12 * k)}>8</Mono>
      ))}
      <Txt x={BX} y={608} start={t(3, 0.7)} size={44} color={GRN}>2 shares</Txt>
      <Txt x={BX + 16 * U} y={608} start={t(3, 0.85)} size={44} color={VIO}>1 share</Txt>
      <TexRow x={BX} y={690} start={t(4, 0.55)} size={54} tex="\dfrac{1}{2} \cdot 8 \cdot 4 = 16" color={GRN} />
      <Chip x={1600} y={740} start={t(5, 0.75)} color={C.green} solid size={52}>1/3</Chip>
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => L(scene, i, p);
  const MID = RY + RH / 2; // 510
  const grow = ease(f, t(3, 0.2), 40);
  const P: [number, number] = f < t(1, 0) ? [610, 480] : [610, 640];
  const below = (
    <>
      <rect x={RX} y={RY} width={RW} height={(MID - RY) * ease(f, t(0, 0.2), 14) * (f < t(1, 0) ? 1 : 0)} fill={RED} opacity={0.18} />
      <rect x={RX} y={Y4} width={RW} height={(BOT - Y4) * ease(f, t(1, 0.25), 14) * (f < t(2, 0) ? 1 : 0)} fill={RED} opacity={0.18} />
      <rect x={RX} y={RY} width={RW} height={(640 - RY) * grow * (f >= t(3, 0) && f < t(4, 0) ? 1 : 0)} fill={RED} opacity={0.18} />
    </>
  );
  return (
    <>
      <Fig P={P} lines={0} tint={0} dims={0} below={below}>
        {f >= t(1, 0.2) && f < t(2, 0) && <line x1={RX} y1={Y4} x2={RX + RW} y2={Y4} stroke={RED} strokeWidth={5} strokeDasharray="14 10" />}
        {f >= t(3, 0.1) && <line x1={RX} y1={MID} x2={RX + RW} y2={MID} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" />}
        {f >= t(3, 0.1) && <text x={RX + RW + 22} y={MID + 16} fill={AMB} style={{ fontSize: 48, fontWeight: 900 }}>middle</text>}
      </Fig>
      <Chip x={1100} y={280} start={t(0, 0.2)} end={t(1, 0)} color={RED} size={50}>B · 1/2</Chip>
      <Txt x={1100} y={380} start={t(0, 0.5)} end={t(1, 0)} size={48} color={MUTED}>only checks ABP &gt; CDP</Txt>
      <Chip x={1100} y={280} start={t(1, 0.2)} end={t(2, 0)} color={RED} size={50}>C · 2/3</Chip>
      <Txt x={1100} y={380} start={t(1, 0.55)} end={t(2, 0)} size={44} color={MUTED}>below the line: not big enough</Txt>
      <Chip x={1100} y={280} start={t(2, 0.2)} color={RED} size={50} end={t(3, 0)}>D · 3/4</Chip>
      <Chip x={1100} y={380} start={t(2, 0.5)} color={RED} size={50} end={t(3, 0)}>E · 5/6</Chip>
      <Txt x={1100} y={300} start={t(3, 0.3)} end={t(4, 0)} size={50} color={RED}>more than half</Txt>
      <Txt x={1100} y={380} start={t(3, 0.6)} end={t(4, 0)} size={50} color={MUTED}>dips below the middle</Txt>
      <Txt x={1100} y={300} start={t(4, 0.2)} size={52} color={RED}>below the middle:</Txt>
      <Txt x={1100} y={380} start={t(4, 0.3)} size={52} color={GRN}>ABP is the smaller one</Txt>
    </>
  );
};

// ================================================================ variant (10 by 8, 66 px)
const V = { rx: 160, ry: 252, s: 66, w: 10, h: 8 };
const VB = V.ry + V.h * V.s; // 780
const VP: [number, number] = [420, 600];
const VY = VB - 6 * V.s; // 384

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig P={VP} {...V} lines={L(scene, 0, 0.6)} tint={L(scene, 0, 0.7)} dims={L(scene, 0, 0.3)} dimsText={['10', '8']} />
    <Ask y={400} goal={L(scene, 1, 0.08)} start={L(scene, 1, 0.4)} k="3" />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig P={VP} {...V} lines={0} tint={0} dims={0} dimsText={['10', '8']} />
    <Ask y={400} start={0} k="3" />
    <Countdown scene={scene} seconds={5} x={1660} y={440} tick={TICK} />
  </>
);
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => L(scene, i, p);
  const UW = 170, BX = 1100, BY = 250;
  const strip = ease(f, t(2, 0.2), 25);
  return (
    <>
      <Fig P={VP} {...V} lines={0} tint={0} dims={0} fade0={t(4, 0.35)} dimsText={['10', '8']}
        below={<rect x={V.rx} y={V.ry} width={V.w * V.s} height={(VY - V.ry) * strip} fill={GRN} opacity={0.25} />}>
        {f >= t(1, 0.3) && <line x1={V.rx} y1={VY} x2={V.rx + V.w * V.s} y2={VY} stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, t(1, 0.3), 10)} />}
        {f >= t(1, 0.3) && <text x={V.rx + V.w * V.s + 22} y={VY + 16} fill={RED} style={{ fontSize: 48, fontWeight: 900 }}>h = 6</text>}
        {strip > 0.01 && (
          <>
            <line x1={V.rx + V.w * V.s + 150} y1={V.ry + 3} x2={V.rx + V.w * V.s + 150} y2={VY} stroke={GRN} strokeWidth={8} opacity={strip} />
            <text x={V.rx + V.w * V.s + 175} y={(V.ry + VY) / 2 + 16} fill={GRN} style={{ fontSize: 56, fontWeight: 900 }} opacity={strip}>2</text>
          </>
        )}
      </Fig>
      <Txt x={BX} y={BY - 40} start={t(0, 0.15)} size={44} color={MUTED}>height 8 in four shares</Txt>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: BX + k * UW, top: BY + 30, width: UW - 6, height: 70, background: k < 3 ? GRN : VIO, borderRadius: 12, opacity: ease(f, t(0, 0.3 + 0.1 * k), 10) }} />
      ))}
      <Txt x={BX} y={BY + 110} start={t(0, 0.7)} size={46} color={GRN}>3 shares: h</Txt>
      <Txt x={BX + 3 * UW - 20} y={BY + 110} start={t(0, 0.85)} size={46} color={VIO}>1: 8 − h</Txt>
      {[0, 1, 2, 3].map((k) => (
        <Txt key={k} x={BX + k * UW + UW / 2 - 14} y={BY + 33} start={t(1, 0.15 + 0.1 * k)} size={50} color="#fff">2</Txt>
      ))}
      <TexRow x={BX} y={430} start={t(1, 0.5)} size={56} tex="3 \cdot 2 = 6" />
      <TexRow x={BX} y={520} start={t(2, 0.5)} size={68} tex="\dfrac{2}{8} = \,?" end={t(3, 0.1)} />
      <Badge x={BX + 150} y={640} value="1/4" start={t(3, 0.3)} />
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};
// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => L(scene, i, p);
  const strip = ease(f, t(1, 0.4), 25);
  return (
    <>
      <Fig P={P0} lines={0} tint={0} dims={t(0, 0.1)} dimsText={['8', '6']} pSide
        below={<rect x={RX} y={RY} width={RW} height={(Y4 - RY) * strip} fill={GRN} opacity={0.25} />}>
        <HBrace P={P0} start={t(0, 0.5)} end={t(1, 0)} />
        {f >= t(1, 0.15) && <line x1={RX} y1={Y4} x2={RX + RW} y2={Y4} stroke={RED} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, t(1, 0.15), 10)} />}
      </Fig>
      <Txt x={1020} y={300} start={t(0, 0.2)} end={t(1, 0)} size={54}>equal bases</Txt>
      <Txt x={1020} y={390} start={t(0, 0.55)} end={t(1, 0)} size={54} color={MUTED}>compare the heights</Txt>
      <Txt x={1020} y={300} start={t(1, 0.15)} size={54}>exactly twice: <span style={{ color: RED }}>the line</span></Txt>
      <Txt x={1020} y={390} start={t(1, 0.5)} size={54} color={GRN}>measure the strip above it</Txt>
      <SignOff start={t(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the 8 by 6 rectangle with P and both triangles tinted. No line, no strip, no heights. */
export const Thumb: React.FC = () => {
  const s = 70, w = 8 * s, h = 6 * s, px = (610 - 160) / 90 * s, py = (564 - 240) / 90 * s;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Where can</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>P <span style={{ color: '#ef4343' }}>land?</span></span>]}>
      <svg width={w + 120} height={h + 120} viewBox={`-60 -60 ${w + 120} ${h + 120}`}>
        <polygon points={`0,${h} ${w},${h} ${px},${py}`} fill={GRN} opacity={0.35} />
        <polygon points={`${w},0 0,0 ${px},${py}`} fill={VIO} opacity={0.35} />
        <rect x={0} y={0} width={w} height={h} fill="none" stroke={INK} strokeWidth={8} />
        {[[0, h], [w, h], [w, 0], [0, 0]].map((q, i) => <line key={i} x1={px} y1={py} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={5} />)}
        <circle cx={px} cy={py} r={14} fill="#ef4343" />
        <text x={px + 40} y={py + 20} style={{ fontSize: 56, fontWeight: 900, fill: INK }}>P</text>
        <text x={w / 2} y={-18} textAnchor="middle" style={{ fontSize: 56, fontWeight: 900, fill: MUTED }}>8</text>
        <text x={-20} y={h / 2 + 20} textAnchor="end" style={{ fontSize: 56, fontWeight: 900, fill: MUTED }}>6</text>
      </svg>
    </ThumbFrame>
  );
};
