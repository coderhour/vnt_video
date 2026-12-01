import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-roots-in-two-windows';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- F1: the (a, b) plane, maths axes (b up) ----------
const U = 105;
const mapPlane = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + u * p[0], oy - u * p[1]];
const P = mapPlane(120, 800, U);

export const QUAD: Pt[] = [[2, 0], [4, 0], [5, 4], [3, 2]];
export const VREG: Pt[] = [[3, 0], [4, 0], [5, 4], [4, 3]];
const PIECES: { pts: Pt[]; label: string; at: Pt }[] = [
  { pts: [[4, 0], [5, 0], [5, 4]], label: '2', at: [4.75, 1.4] },
  { pts: [[2, 0], [3, 2], [2, 2]], label: '1', at: [2.3, 1.45] },
  { pts: [[2, 2], [3, 2], [3, 4], [2, 4]], label: '2', at: [2.5, 3] },
  { pts: [[3, 2], [5, 4], [3, 4]], label: '2', at: [3.55, 3.4] },
];

type Ln = { sl: number; c: number; tex: string; color: string };
const LN: Ln[] = [
  { sl: 0, c: 0, tex: 'b=0', color: C.blue },
  { sl: 1, c: -1, tex: 'b=a-1', color: C.violet },
  { sl: 2, c: -4, tex: 'b=2a-4', color: C.amber },
  { sl: 4, c: -16, tex: 'b=4a-16', color: C.primary },
];
/** Segment of b = sl*a + c inside [0,6]^2, maths coords. */
const clip = (l: Ln): [Pt, Pt] => {
  if (l.sl === 0) return [[0, l.c], [6, l.c]];
  const lo = Math.max(0, (0 - l.c) / l.sl);
  const hi = Math.min(6, (6 - l.c) / l.sl);
  return [[lo, l.sl * lo + l.c], [hi, l.sl * hi + l.c]];
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; opacity?: number }> = ({ p, color, r = 14, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={opacity} />;

/** Empty (a, b) square with faint grid, tick labels and axis names. */
const Plane: React.FC<{ m: (p: Pt) => Pt; opacity?: number; progress?: number; flash?: number }> = ({ m, opacity = 1, progress = 1, flash = 0 }) => {
  const ticks = [0, 1, 2, 3, 4, 5, 6];
  const [x0, y0] = m([0, 0]);
  const [x1, y1] = m([6, 6]);
  return (
    <g opacity={opacity}>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill={C.card} />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={m([t, 0])[0]} y1={y0} x2={m([t, 6])[0]} y2={y1} stroke={C.line} strokeWidth={2} />
          <line x1={x0} y1={m([0, t])[1]} x2={x1} y2={m([0, t])[1]} stroke={C.line} strokeWidth={2} />
          <Lbl p={[m([t, 0])[0], y0 + 38]} text={String(t)} size={44} color={C.muted} />
          <Lbl p={[x0 - 30, m([0, t])[1]]} text={String(t)} size={44} color={C.muted} />
        </g>
      ))}
      <Poly pts={[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]} color={flash > 0 ? C.amber : C.ink} width={flash > 0 ? 12 : 6} progress={progress} />
      <Lbl p={[x1 + 44, y0 + 38]} text="a" color={C.ink} />
      <Lbl p={[x0 + 2, y1 - 34]} text="b" color={C.ink} />
    </g>
  );
};

const LineAB: React.FC<{ m: (p: Pt) => Pt; l: Ln; prog: number; width?: number; opacity?: number; dashed?: boolean; color?: string }> = ({ m, l, prog, width = 7, opacity = 1, dashed, color }) => {
  if (prog <= 0 || opacity <= 0) return null;
  const [a, b] = clip(l);
  const p0 = m(a);
  const p1 = m(b);
  const q: Pt = [p0[0] + (p1[0] - p0[0]) * prog, p0[1] + (p1[1] - p0[1]) * prog];
  return <line x1={p0[0]} y1={p0[1]} x2={q[0]} y2={q[1]} stroke={color ?? l.color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '14 12' : undefined} />;
};

const Fill: React.FC<{ pts: Pt[]; m: (p: Pt) => Pt; color: string; opacity: number; stroke?: number }> = ({ pts, m, color, opacity, stroke = 0 }) =>
  opacity <= 0 ? null : (
    <path d={`M ${pts.map((p) => m(p).join(' ')).join(' L ')} Z`} fill={color} fillOpacity={opacity} stroke={stroke ? color : 'none'} strokeWidth={stroke} strokeLinejoin="round" />
  );

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; opacity: number; w?: number }> = ({ a, b, color, opacity, w = 7 }) => {
  if (opacity <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number) => [b[0] - 24 * Math.cos(ang + s), b[1] - 24 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={opacity} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />
    </g>
  );
};

// ---------- F2: the parabola panel ----------
const fq = (a: number, b: number, x: number) => x * x - a * x + b;

type ParaProps = {
  ox: number; oy: number; k: number; a?: number; b?: number; w2?: [number, number];
  draw?: number; opacity?: number; bands?: number; fills?: number; roots?: number; dots?: number[]; arrows?: number; checks?: number; fs?: number; glow?: number;
};
const Para: React.FC<ParaProps> = ({ ox, oy, k, a = 3.5, b = 1.5, w2 = [2, 4], draw = 1, opacity = 1, bands = 1, fills = 0, roots = 0, dots = [0, 0, 0, 0], arrows = 0, checks = 0, fs = 44, glow = 0 }) => {
  const X = (x: number) => ox + 150 * k * x;
  const Y = (y: number) => oy - 80 * k * y;
  const disc = Math.sqrt(a * a - 4 * b);
  const r1 = (a - disc) / 2;
  const r2 = (a + disc) / 2;
  const xl = (a - Math.sqrt(a * a - 4 * (b - 4))) / 2;
  const xr = (a + Math.sqrt(a * a - 4 * (b - 4))) / 2;
  const samp = (x0: number, x1: number): Pt[] => {
    const n = Math.max(2, Math.round((x1 - x0) / 0.02));
    return Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [X(x), Y(fq(a, b, x))] as Pt; });
  };
  const curve = samp(xl, xr);
  const d = 'M ' + curve.map((p) => p.join(' ')).join(' L ');
  const wins: [number, number][] = [[0, 1], w2];
  const top = Y(4.35);
  const bot = Y(-2.45);
  const xs = [0, 1, w2[0], w2[1]];
  const dotCol = [C.green, C.red, C.red, C.green];
  const regionRed = [...samp(r1, r2), [X(r1), Y(0)] as Pt];
  const regionG1 = [...samp(xl, r1), [X(xl), Y(0)] as Pt];
  const regionG2 = [...samp(r2, xr), [X(xr), Y(0)] as Pt];
  const path = (pts: Pt[]) => 'M ' + pts.map((p) => p.join(' ')).join(' L ') + ' Z';
  const mid = (x: number): Pt => [X(x), Y(fq(a, b, x))];
  return (
    <g opacity={opacity}>
      {wins.map((w, i) => (
        <g key={i}>
          <rect x={X(w[0])} y={top} width={X(w[1]) - X(w[0])} height={bot - top} fill={C.violet} fillOpacity={(0.1 + 0.16 * glow) * bands} />
          <Lbl p={[(X(w[0]) + X(w[1])) / 2, top - 26]} text={`[${w[0]}, ${w[1]}]`} color={C.violet} size={fs} opacity={bands} />
        </g>
      ))}
      {fills > 0 && (
        <>
          <path d={path(regionRed)} fill={C.red} fillOpacity={0.22 * fills} />
          <path d={path(regionG1)} fill={C.primary} fillOpacity={0.22 * fills} />
          <path d={path(regionG2)} fill={C.primary} fillOpacity={0.22 * fills} />
        </>
      )}
      {xs.map((x, i) => (
        <g key={i} opacity={bands}>
          <line x1={X(x)} y1={top} x2={X(x)} y2={bot} stroke={C.violet} strokeWidth={3} strokeDasharray="8 8" opacity={0.6} />
          <Lbl p={[X(x), bot + 34]} text={String(x)} color={C.violet} size={fs} />
        </g>
      ))}
      <line x1={X(-0.55)} y1={Y(0)} x2={X(5)} y2={Y(0)} stroke={C.ink} strokeWidth={5} />
      <path d={d} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      {dots.map((o, i) => <Dot key={i} p={[X(xs[i]), Y(fq(a, b, xs[i]))]} color={dotCol[i]} r={17} opacity={o} />)}
      {[r1, r2].map((r, i) => <Dot key={i} p={[X(r), Y(0)]} color={C.violet} r={15} opacity={roots} />)}
      <Arrow a={mid(r1 - 0.3)} b={mid(r1 + 0.3)} color={C.violet} opacity={arrows} w={9} />
      <Arrow a={mid(r2 - 0.3)} b={mid(r2 + 0.3)} color={C.violet} opacity={arrows} w={9} />
      {[r1, r2].map((r, i) => (
        <g key={i} opacity={checks} transform={`translate(${X(r)} ${Y(1.1)})`}>
          <circle r={24} fill={C.primary} />
          <path d="M -11 1 L -3 9 L 12 -8" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </g>
  );
};

// ---------- small UI ----------
const Btn: React.FC<{ x: number; y: number; text: string; lit: number; color: string; pulse?: number; style?: React.CSSProperties }> = ({ x, y, text, lit, color, pulse = 0, style }) => (
  <div
    style={{
      position: 'absolute', left: x, top: y, minWidth: 300, textAlign: 'center', background: lit > 0 ? color : C.card, color: lit > 0 ? '#fff' : color,
      border: `6px solid ${color}`, borderRadius: 999, padding: '10px 34px', fontSize: 56, fontWeight: 900, transform: `scale(${1 + 0.06 * pulse})`,
      boxShadow: lit > 0 ? `0 10px 30px ${color}55` : '0 4px 14px rgba(30,40,80,0.07)', ...style,
    }}
  >
    {text}
  </div>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

const Tag: React.FC<{ x: number; y: number; color: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color, size = 44, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 900, ...style }}>{children}</div>
);

const QTEXT = (
  <>
    <Tex tex="a" size={50} />, <Tex tex="b" size={50} /> random in <Tex tex="[0,6]" size={50} />. One root of <Tex tex="x^2-ax+b=0" size={50} /> in <Tex tex="[0,1]" size={50} />, the other in <Tex tex="[2,4]" size={50} />?
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = Math.max(0, Math.sin(Math.max(0, f - at(scene, 1, 0.1)) / 5)) * (f > at(scene, 1, 0.1) ? 1 : 0);
  return (
    <>
      <Card x={100} y={140} w={1720} h={190} style={{ padding: '22px 44px', fontSize: 50, fontWeight: 600, lineHeight: 1.4, boxSizing: 'border-box', ...fadeUp(f, 0) }}>
        {QTEXT}
      </Card>
      <Stage>
        <Para ox={290} oy={685} k={0.76} draw={ease(f, 2, 22)} bands={ease(f, 0, 10)} />
      </Stage>
      <Text x={1380} y={350} w={760} size={78} weight={900} align="center" style={fadeUp(f, 6)}>
        Bigger or smaller than <span style={{ color: C.violet }}>1/6</span>?
      </Text>
      <Btn x={1060} y={600} text="bigger" lit={0} color={C.blue} pulse={pulse} style={fadeUp(f, at(scene, 0, 0.7))} />
      <Btn x={1450} y={600} text="smaller" lit={0} color={C.amber} pulse={pulse} style={fadeUp(f, at(scene, 0, 0.8))} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = (x: number) => 220 + x * 240;
  const win = (a: number, b: number, o: number) => (
    <g opacity={o}>
      <rect x={m(a)} y={700} width={m(b) - m(a)} height={50} rx={10} fill={C.violet} fillOpacity={0.3} />
    </g>
  );
  return (
    <>
      <Card x={100} y={150} w={1720} h={300} style={{ padding: '30px 52px', fontSize: 50, fontWeight: 600, lineHeight: 1.55, boxSizing: 'border-box', ...fadeUp(f, 0) }}>
        <Mark on={at(scene, 1, 0.1)}>
          <Tex tex="a" size={50} /> and <Tex tex="b" size={50} /> are picked at random from <Tex tex="[0,6]" size={50} />.
        </Mark>{' '}
        What is the probability that <Tex tex="x^2-ax+b=0" size={50} /> has{' '}
        <Mark on={at(scene, 2, 0.1)}>two real roots</Mark>,{' '}
        <Mark on={at(scene, 3, 0.1)}>one in <Tex tex="[0,1]" size={50} /> and the other in <Tex tex="[2,4]" size={50} /></Mark>?
      </Card>
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.7), 14)}>
          <line x1={m(0)} y1={725} x2={m(6)} y2={725} stroke={C.ink} strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5, 6].map((t) => (
            <g key={t}>
              <line x1={m(t)} y1={712} x2={m(t)} y2={738} stroke={C.ink} strokeWidth={5} />
              <Lbl p={[m(t), 785]} text={String(t)} size={44} color={C.muted} />
            </g>
          ))}
        </g>
        {win(0, 1, ease(f, at(scene, 3, 0.2), 12))}
        {win(2, 4, ease(f, at(scene, 3, 0.6), 12))}
      </Stage>
      <Choices
        x={100}
        y={485}
        start={(i) => at(scene, i < 3 ? 4 : 5, 0.1 + (i < 3 ? i : i - 3) * 0.25)}
        items={['\\dfrac{5}{36}', '\\dfrac{1}{6}', '\\dfrac{7}{36}', '\\dfrac{1}{4}', '\\dfrac{5}{18}'].map((c) => <Tex key={c} tex={c} size={54} />)}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rand = mulberry32(7);
  const dot: Pt = [3.4 + (rand() - 0.5) * 0.02, 1.3];
  const glow = ease(f, at(scene, 2, 0.1), 14);
  return (
    <>
      <Stage>
        <Plane m={P} progress={ease(f, 4, 22)} opacity={ease(f, 0, 10)} />
        <Lbl p={[P([3, 4.7])[0], P([3, 4.7])[1]]} text="6 × 6 = 36" size={60} color={C.ink} opacity={ease(f, at(scene, 0, 0.3), 12)} />
        <g opacity={pop(f, at(scene, 0, 0.7), 30)}>
          <Dot p={P(dot)} color={C.red} r={16} />
          <Lbl p={[P(dot)[0] + 20, P(dot)[1] - 38]} text="(a, b)" size={44} color={C.red} anchor="start" />
        </g>
        <Para ox={1250} oy={650} k={0.6} bands={glow ? 1 : 0} glow={glow} opacity={ease(f, at(scene, 2, 0), 14)} fs={40} />
      </Stage>
      <Eq x={960} y={190} tex="P=\dfrac{\text{good area}}{36}" start={at(scene, 1, 0.45)} size={64} />
    </>
  );
};

const makePause = (key: 1 | 2): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={170} w={1250} h={key === 1 ? 300 : 230} style={{ padding: '30px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.5, boxSizing: 'border-box', ...fadeUp(f, 4) }}>
        {key === 1 ? (
          <>
            <Tex tex="a" size={50} />, <Tex tex="b" size={50} /> random in <Tex tex="[0,6]" size={50} />. One root of <span style={{ whiteSpace: 'nowrap' }}><Tex tex="x^2-ax+b=0" size={50} /></span> in <Tex tex="[0,1]" size={50} />, the other in <Tex tex="[2,4]" size={50} />. Chance?
          </>
        ) : (
          <>
            Same <Tex tex="a" size={50} />, <Tex tex="b" size={50} />. One root in <Tex tex="[0,1]" size={50} />, the other in <Tex tex="[3,4]" size={50} />. Chance?
          </>
        )}
      </Card>
      {key === 1 && (
        <Choices x={100} y={520} start={() => 6} items={['\\dfrac{5}{36}', '\\dfrac{1}{6}', '\\dfrac{7}{36}', '\\dfrac{1}{4}', '\\dfrac{5}{18}'].map((c) => <Tex key={c} tex={c} size={54} />)} />
      )}
      <Countdown scene={scene} seconds={5} x={1580} y={520} tick={TICK} />
    </>
  );
};

// Sign dots appear one at a time on lines 2 and 3; rows on the left.
const Signs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dStart = [at(scene, 2, 0.35), at(scene, 2, 0.8), at(scene, 3, 0.15), at(scene, 3, 0.75)];
  const dots = dStart.map((s) => pop(f, s, 30));
  const phaseA = fadeTo(f, at(scene, 2, 0.02));
  const rows = ['f(0)\\ge 0', 'f(1)\\le 0', 'f(2)\\le 0', 'f(4)\\ge 0'];
  const rc = [C.green, C.red, C.red, C.green];
  return (
    <>
      <Stage>
        <Para ox={1050} oy={530} k={1} draw={ease(f, 4, 50)} fills={ease(f, at(scene, 1, 0.1), 20)} bands={ease(f, at(scene, 2, 0), 14)}
          glow={ease(f, at(scene, 2, 0.05), 14)} roots={ease(f, at(scene, 2, 0.1), 12)} dots={dots} arrows={ease(f, at(scene, 4, 0.2), 12)} checks={ease(f, at(scene, 5, 0.5), 12)} />
      </Stage>
      <Tag x={100} y={200} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.45)), opacity: ease(f, at(scene, 0, 0.45)) * phaseA }}>U shape: opens up</Tag>
      <div style={{ position: 'absolute', left: 100, top: 520, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.2)), opacity: ease(f, at(scene, 0, 0.2)) * phaseA }}>
        <Tex tex="f(x)=x^2-ax+b" size={56} />
      </div>
      <Tag x={100} y={300} color={C.red} style={{ ...fadeUp(f, at(scene, 1, 0.25)), opacity: ease(f, at(scene, 1, 0.25)) * phaseA }}>below the axis between the roots</Tag>
      <Tag x={100} y={400} color={C.primary} style={{ ...fadeUp(f, at(scene, 1, 0.65)), opacity: ease(f, at(scene, 1, 0.65)) * phaseA }}>above outside them</Tag>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: 190 + i * 100, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, dStart[i], 10), transform: `translateX(${(1 - ease(f, dStart[i], 10)) * -30}px)` }}>
          <div style={{ width: 34, height: 34, borderRadius: 17, background: rc[i] }} />
          <Tex tex={r} size={60} color={rc[i]} />
        </div>
      ))}
      <Tag x={100} y={620} color={C.violet} size={42} style={fadeUp(f, at(scene, 4, 0.5))}>crosses down in [0, 1]</Tag>
      <Tag x={100} y={710} color={C.violet} size={42} style={fadeUp(f, at(scene, 5, 0.45))}>crosses up in [2, 4]</Tag>
    </>
  );
};

const Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lStart = [at(scene, 0, 0.55), at(scene, 1, 0.6), at(scene, 2, 0.6), at(scene, 3, 0.6)];
  const prog = lStart.map((s) => ease(f, s, 22));
  const fillQ = ease(f, at(scene, 6, 0.1), 18);
  const above = [0, 3];
  const below = [1, 2];
  const hi = (i: number) => {
    const a = ease(f, at(scene, 4, 0.15), 10) * (1 - ease(f, at(scene, 5, 0.1), 10));
    const b = ease(f, at(scene, 5, 0.15), 10) * (1 - ease(f, at(scene, 6, 0.0), 10));
    return above.includes(i) ? a : b;
  };
  const arrowPt: [number, number, number][] = [[5.5, 0, 1], [4.5, 3.5, -1], [4, 4, -1], [4.5, 2, 1]];
  const rowY = [150, 260, 430, 600];
  const rows: [string, string | null][] = [
    ['x=0:\\;\\; b\\ge 0', null],
    ['x=1:\\;\\; 1-a+b\\le 0', '\\Rightarrow\\; b\\le a-1'],
    ['x=2:\\;\\; 4-2a+b\\le 0', '\\Rightarrow\\; b\\le 2a-4'],
    ['x=4:\\;\\; 16-4a+b\\ge 0', '\\Rightarrow\\; b\\ge 4a-16'],
  ];
  const labelPos: Pt[] = [[P([6, 0])[0] + 30, P([6, 0])[1] - 6], [P([6, 5])[0] + 14, P([6, 5])[1] - 10], [P([5, 6])[0] + 30, P([5, 6])[1] - 30], [P([4.75, 3])[0] + 22, P([4.75, 3])[1] - 6]];
  const anchors: ('start' | 'middle')[] = ['start', 'start', 'middle', 'start'];
  const corner = [at(scene, 6, 0.35), at(scene, 6, 0.5), at(scene, 6, 0.65), at(scene, 6, 0.8)];
  const cl: Pt[] = [[2, 0], [4, 0], [5, 4], [3, 2]];
  const cOff: Pt[] = [[14, -38], [24, -38], [64, -14], [-72, -14]];
  const cAnch: ('start' | 'middle' | 'end')[] = ['start', 'start', 'middle', 'middle'];
  return (
    <>
      <Stage>
        <Plane m={P} flash={ease(f, at(scene, 7, 0.3), 8) * (1 - ease(f, at(scene, 7, 0.75), 10))} />
        <Fill pts={QUAD} m={P} color={C.primary} opacity={0.38 * fillQ} stroke={6} />
        {LN.map((l, i) => (
          <g key={i}>
            <LineAB m={P} l={l} prog={prog[i]} width={7 + 6 * hi(i)} />
            <Lbl p={labelPos[i]} text={l.tex.replace('-', '−')} color={l.color} size={46} anchor={anchors[i]} opacity={ease(f, lStart[i] + 14, 10)} />
            <Arrow a={P([arrowPt[i][0], arrowPt[i][1]])} b={[P([arrowPt[i][0], arrowPt[i][1]])[0], P([arrowPt[i][0], arrowPt[i][1]])[1] + arrowPt[i][2] * -1 * 62]} color={l.color} opacity={ease(f, lStart[i] + 26, 10) * (1 - fillQ * 0.6)} w={7} />
          </g>
        ))}
        {cl.map((c, i) => <Lbl key={i} p={[P(c)[0] + cOff[i][0], P(c)[1] + cOff[i][1]]} text={`(${c[0]}, ${c[1]})`} size={44} color={C.ink} anchor={cAnch[i]} opacity={ease(f, corner[i], 8)} />)}
        {cl.map((c, i) => <Dot key={i} p={P(c)} color={C.primary} r={13} opacity={ease(f, corner[i], 8)} />)}
      </Stage>
      {rows.map(([a, b], i) => {
        const o = ease(f, lStart[i] - 12, 10);
        const glow = hi(i);
        return (
          <div key={i} style={{ position: 'absolute', left: 940, top: rowY[i] - 14, padding: '10px 28px 12px', borderRadius: 22, border: `6px solid ${glow > 0 ? C.primary : 'transparent'}`, background: glow > 0 ? C.primarySoft : 'transparent', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
            <Tex tex={a} size={50} />
            {b && <div><Tex tex={b} size={50} color={LN[i].color} /></div>}
          </div>
        );
      })}
      <Tag x={1480} y={170} color={C.primary} size={42} style={{ opacity: ease(f, at(scene, 4, 0.3), 10) * (1 - ease(f, at(scene, 5, 0.1), 10)) }}>stay above</Tag>
      <Tag x={1480} y={170} color={C.amber} size={42} style={{ opacity: ease(f, at(scene, 5, 0.3), 10) * (1 - ease(f, at(scene, 6, 0.0), 10)) }}>stay below</Tag>
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ps = [at(scene, 1, 0.45), at(scene, 2, 0.4), at(scene, 3, 0.2), at(scene, 3, 0.62)];
  const o = ps.map((s) => ease(f, s, 14));
  const box: Pt[] = [[2, 0], [5, 0], [5, 4], [2, 4]];
  const done = at(scene, 5, 0.85);
  const cmp = ease(f, at(scene, 6, 0.0), 12);
  const old = 1 - cmp;
  const q5 = ease(f, at(scene, 4, 0.7), 14);
  return (
    <>
      <Stage>
        <Plane m={P} />
        <Poly pts={box.map(P)} color={C.blue} width={6} dashed progress={ease(f, at(scene, 0, 0.3), 14)} />
        <Fill pts={QUAD} m={P} color={C.primary} opacity={0.3 + 0.25 * q5} stroke={6} />
        {PIECES.map((pc, i) => (
          <g key={i}>
            <Fill pts={pc.pts} m={P} color={C.red} opacity={0.42 * o[i]} stroke={3} />
            <Lbl p={P(pc.at)} text={pc.label} color={C.red} size={52} opacity={o[i]} />
          </g>
        ))}
        <Lbl p={[P([3.5, -0.0])[0], P([3.5, 0])[1] - 36]} text="" />
        <Lbl p={[P([1.55, 2])[0], P([1.55, 2])[1]]} text="4" size={52} color={C.blue} opacity={ease(f, at(scene, 0, 0.75), 10)} />
        <Lbl p={P([3.5, 4.35])} text="3" size={52} color={C.blue} opacity={ease(f, at(scene, 0, 0.7), 10)} />
        <Lbl p={P([3.5, 4.35])} text="" />
      </Stage>
      <Eq x={960} y={108} tex="3\times 4=12" start={at(scene, 0, 0.75)} opacity={old} />
      <Eq x={960} y={178} size={48} tex="\dfrac{1}{2}\cdot 1\cdot 4=2" start={at(scene, 1, 0.5)} color={C.red} opacity={old} />
      <Eq x={960} y={293} size={48} tex="\dfrac{1}{2}\cdot 1\cdot 2=1" start={at(scene, 2, 0.45)} color={C.red} opacity={old} />
      <Eq x={960} y={410} tex="1\times 2=2" start={at(scene, 3, 0.25)} color={C.red} opacity={old} />
      <Eq x={960} y={480} size={48} tex="\dfrac{1}{2}\cdot 2\cdot 2=2" start={at(scene, 3, 0.65)} color={C.red} opacity={old} />
      <Eq x={960} y={598} tex="12-2-1-2-2=5" start={at(scene, 4, 0.4)} size={62} color={C.green} opacity={old} />
      <Eq x={960} y={680} tex="P=\dfrac{5}{36}" start={at(scene, 5, 0.3)} size={58} />
      <Answer x={1760} y={380} value="A" chime={CHIME} start={done} />
      <Confetti x={1760} y={380} start={done} seed={5} />
      <Eq x={960} y={160} tex="\dfrac{5}{36}<\dfrac{6}{36}=\dfrac{1}{6}" start={at(scene, 6, 0.1)} size={64} opacity={cmp} />
      <Btn x={960} y={330} text="bigger" lit={0} color={C.blue} style={{ opacity: cmp * 0.5, minWidth: 260 }} />
      <Btn x={1330} y={330} text="smaller" lit={cmp} color={C.amber} style={{ opacity: cmp, minWidth: 260 }} />
    </>
  );
};

const Roots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Q = mapPlane(1060, 800, 100);
  // r-s box: r in [0,1] -> x 200..500, s in [2,4] -> y 750..450
  const R = (r: number, s: number): Pt => [200 + 300 * r, 750 - 150 * (s - 2)];
  const boxO = ease(f, at(scene, 4, 0.1), 14);
  const travels: { from: Pt; to: Pt; t0: number; label: string }[] = [
    { from: [0, 2], to: [2, 0], t0: at(scene, 5, 0.45), label: '0, 2 → 2, 0' },
    { from: [0, 4], to: [4, 0], t0: at(scene, 6, 0.28), label: '0, 4 → 4, 0' },
    { from: [1, 4], to: [5, 4], t0: at(scene, 6, 0.55), label: '1, 4 → 5, 4' },
    { from: [1, 2], to: [3, 2], t0: at(scene, 7, 0.5), label: '1, 2 → 3, 2' },
  ];
  const edge = ease(f, at(scene, 8, 0.45), 12) * (1 - ease(f, at(scene, 9, 0.2), 10));
  const morph = ease(f, at(scene, 9, 0.25), 20);
  const rowO = 1 - ease(f, at(scene, 9, 0.2), 12);
  const boxPts: Pt[] = [[0, 2], [1, 2], [1, 4], [0, 4]];
  return (
    <>
      <Eq x={100} y={130} tex="(x-r)(x-s)=0" start={at(scene, 1, 0.45)} size={54} />
      <Eq x={100} y={215} tex="x^2-(r+s)x+rs" start={at(scene, 2, 0.5)} size={54} />
      <Eq x={100} y={300} tex="a=r+s,\;\; b=rs" start={at(scene, 3, 0.5)} size={54} color={C.violet} />
      <Stage>
        <g opacity={boxO * (1 - morph)}>
          <line x1={R(0, 2)[0]} y1={R(0, 1.55)[1]} x2={R(0, 2)[0]} y2={R(0, 4.2)[1]} stroke={C.ink} strokeWidth={4} />
          <line x1={R(0, 2)[0] - 20} y1={R(0, 2)[1] + 4} x2={R(1.15, 2)[0]} y2={R(0, 2)[1] + 4} stroke={C.ink} strokeWidth={4} />
          <Fill pts={boxPts.map((p) => R(p[0], p[1]))} m={(p) => p} color={C.violet} opacity={0.2} stroke={6} />
          <Lbl p={[R(0, 2)[0], R(0, 2)[1] + 46]} text="0" size={44} color={C.muted} />
          <Lbl p={[R(1, 2)[0], R(0, 2)[1] + 46]} text="1" size={44} color={C.muted} />
          <Lbl p={[R(0, 2)[0] - 34, R(0, 2)[1]]} text="2" size={44} color={C.muted} />
          <Lbl p={[R(0, 4)[0] - 34, R(0, 4)[1]]} text="4" size={44} color={C.muted} />
          <Lbl p={[R(1.15, 2)[0] + 26, R(0, 2)[1]]} text="r" size={48} />
          <Lbl p={[R(0, 4.3)[0] + 4, R(0, 4.3)[1] - 14]} text="s" size={48} />
          <line x1={R(0, 2)[0]} y1={R(0, 2)[1]} x2={R(0, 4)[0]} y2={R(0, 4)[1]} stroke={C.amber} strokeWidth={6 + 8 * edge} opacity={0.35 + 0.65 * edge} />
        </g>
        <Plane m={Q} />
        <Fill pts={QUAD} m={Q} color={C.primary} opacity={0.14 + 0.3 * morph} stroke={morph > 0.2 ? 6 : 0} />
        {edge > 0 && <line x1={Q([2, 0])[0]} y1={Q([2, 0])[1]} x2={Q([4, 0])[0]} y2={Q([4, 0])[1]} stroke={C.amber} strokeWidth={6 + 10 * edge} opacity={edge} />}
        {travels.map((t, i) => {
          const p = ease(f, t.t0, 34);
          const a = R(t.from[0], t.from[1]);
          const z = Q(t.to);
          const pos: Pt = [a[0] + (z[0] - a[0]) * p, a[1] + (z[1] - a[1]) * p - Math.sin(Math.PI * p) * 150];
          return (
            <g key={i}>
              {p > 0 && p < 1 && <circle cx={pos[0]} cy={pos[1]} r={18} fill={C.violet} stroke="#fff" strokeWidth={4} />}
              {p >= 1 && <Dot p={z} color={C.primary} r={15} />}
              {p <= 0 && boxO > 0.3 && <Dot p={a} color={C.violet} r={11} opacity={boxO * (1 - morph)} />}
            </g>
          );
        })}
      </Stage>
      {travels.map((t, i) => {
        const o = ease(f, t.t0 + 28, 10) * rowO;
        return (
          <div key={i} style={{ position: 'absolute', left: 610, top: 470 + i * 72, opacity: o, whiteSpace: 'nowrap' }}>
            <Tex tex={`(${t.from[0]},${t.from[1]})\\to(${t.to[0]},${t.to[1]})`} size={50} color={C.violet} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 500, top: 372, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 8, 0.5), 10) * rowO }}>
        <Tex tex="r\text{ fixed: } b=r(a-r)" size={42} color={C.amber} />
      </div>
      <div style={{ position: 'absolute', left: 150, top: 560, whiteSpace: 'nowrap', opacity: morph * (1 - ease(f, at(scene, 10, 0.1), 10)) }}>
        <Tex tex="\text{area } 5\;\to\;\dfrac{5}{36}" size={64} color={C.green} />
      </div>
      <Pill x={150} y={750} color={C.violet} style={{ ...fadeUp(f, at(scene, 10, 0.3)), fontSize: 40 }}>Windows given? Move the corners.</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tB = at(scene, 0, 0.45);
  const tC = at(scene, 2, 0.35);
  const tD = at(scene, 3, 0.35);
  const tE = at(scene, 4, 0.35);
  const B = ease(f, tB, 14) * (1 - ease(f, tC - 6, 10));
  const Cc = ease(f, tC, 14) * (1 - ease(f, tD - 6, 10));
  const D = ease(f, tD, 14) * (1 - ease(f, tE - 6, 10));
  const E = ease(f, tE, 14);
  const cards: { y: number; l: string; tex: string; t: number; col: string }[] = [
    { y: 140, l: 'B', tex: '5+1=6\\;\\to\\;\\dfrac{6}{36}=\\dfrac{1}{6}', t: at(scene, 0, 0.5), col: C.red },
    { y: 320, l: 'C', tex: '2+1+2+2=7\\;\\to\\;\\dfrac{7}{36}', t: tC, col: C.red },
    { y: 500, l: 'D', tex: '4+4+1=9\\;\\to\\;\\dfrac{9}{36}=\\dfrac{1}{4}', t: tD, col: C.red },
    { y: 680, l: 'E', tex: '\\text{sum }10,\\ \\text{no }\\dfrac{1}{2}\\;\\to\\;\\dfrac{10}{36}=\\dfrac{5}{18}', t: tE, col: C.red },
  ];
  return (
    <>
      <Stage>
        <Plane m={P} />
        <Fill pts={QUAD} m={P} color={C.primary} opacity={0.34} stroke={6} />
        <LineAB m={P} l={LN[2]} prog={1} width={6} dashed opacity={B} color={C.red} />
        <Fill pts={[[1, 0], [2, 0], [3, 2]]} m={P} color={C.red} opacity={0.5 * B} stroke={3} />
        <Lbl p={P([2, 0.55])} text="1" size={52} color={C.red} opacity={B} />
        <XMark at={P([3.5, 3])} size={50} opacity={B} />
        <Lbl p={P([2.2, 4.7])} text="b = 2a−4" size={44} color={C.red} opacity={B} />
        {PIECES.map((pc, i) => (
          <g key={i}>
            <Fill pts={pc.pts} m={P} color={C.red} opacity={0.42 * Cc} stroke={3} />
            <Lbl p={P(pc.at)} text={pc.label} color={C.red} size={52} opacity={Cc} />
          </g>
        ))}
        <Fill pts={[[2, 0], [4, 0], [5, 4]]} m={P} color={C.blue} opacity={0.3 * D} />
        <Fill pts={[[2, 0], [5, 4], [3, 2]]} m={P} color={C.amber} opacity={0.5 * D} />
        <line x1={P([2, 0])[0]} y1={P([2, 0])[1]} x2={P([5, 4])[0]} y2={P([5, 4])[1]} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" opacity={D} />
        <Lbl p={P([3.8, 0.75])} text="4" size={52} color={C.blue} opacity={D} />
        <Lbl p={P([3.45, 2.55])} text="1" size={52} color={C.amber} opacity={D} />
        {QUAD.map((c, i) => <Dot key={i} p={P(c)} color={C.ink} r={10} opacity={E} />)}
        <Lbl p={P([3.5, 5.2])} text="shoelace: sum = 10" size={44} color={C.amber} opacity={E} />
      </Stage>
      {cards.map((c, i) => {
        const o = ease(f, c.t, 14);
        return (
          <Card key={i} x={900} y={c.y} w={980} h={150} style={{ opacity: o, transform: `translateY(${(1 - o) * 26}px)`, display: 'flex', alignItems: 'center', gap: 28, paddingLeft: 30, boxSizing: 'border-box', border: `5px solid ${C.red}33` }}>
            <div style={{ width: 80, height: 80, flex: 'none', borderRadius: 40, background: c.col, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.l}</div>
            <Tex tex={c.tex} size={i === 3 ? 48 : 54} />
          </Card>
        );
      })}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={150} w={1720} h={190} style={{ padding: '26px 52px', fontSize: 52, fontWeight: 600, lineHeight: 1.45, boxSizing: 'border-box', ...fadeUp(f, 0) }}>
        <Tex tex="a" size={52} />, <Tex tex="b" size={52} /> random in <Tex tex="[0,6]" size={52} />. One root in <Tex tex="[0,1]" size={52} />, the other in <Mark on={at(scene, 1, 0.2)}><Tex tex="[3,4]" size={52} /></Mark>. Probability?
      </Card>
      <Stage>
        <Para ox={700} oy={640} k={0.7} a={3.7} b={1.6} w2={[3, 4]} draw={ease(f, 8, 30)} bands={ease(f, 4, 12)} glow={ease(f, at(scene, 1, 0.3), 14)} />
      </Stage>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [at(scene, 0, 0.35), at(scene, 0, 0.72), at(scene, 1, 0.3), at(scene, 1, 0.7)];
  const rows = [['(0,3)\\to(3,0)', C.violet], ['(0,4)\\to(4,0)', C.violet], ['(1,4)\\to(5,4)', C.violet], ['(1,3)\\to(4,3)', C.violet]] as const;
  const ends: Pt[] = [[3, 0], [4, 0], [5, 4], [4, 3]];
  const cut = ease(f, at(scene, 2, 0.35), 16);
  const tri = ease(f, at(scene, 3, 0.15), 14);
  const done = at(scene, 4, 0.85);
  return (
    <>
      <Stage>
        <Plane m={P} />
        <Fill pts={VREG} m={P} color={C.primary} opacity={0.38 * ease(f, t[3] + 10, 14)} stroke={6} />
        <line x1={P([4, 0])[0]} y1={P([4, 0])[1]} x2={P([4, 0])[0]} y2={P([4, 0])[1] + (P([4, 3])[1] - P([4, 0])[1]) * cut} stroke={C.ink} strokeWidth={6} strokeDasharray="12 10" />
        <Lbl p={[P([4, 1.5])[0] + 30, P([4, 1.5])[1] - 4]} text="3" size={52} color={C.ink} opacity={cut} anchor="start" />
        <Fill pts={[[3, 0], [4, 0], [4, 3]]} m={P} color={C.blue} opacity={0.3 * tri} />
        <Fill pts={[[4, 0], [4, 3], [5, 4]]} m={P} color={C.amber} opacity={0.4 * tri} />
        <Lbl p={P([3.55, 0.55])} text="" />
        {ends.map((p, i) => <Dot key={i} p={P(p)} color={C.primary} r={13} opacity={ease(f, t[i], 8)} />)}
        {ends.map((p, i) => <Lbl key={i} p={[P(p)[0] + [-18, 22, 62, 66][i], P(p)[1] + [-38, -38, -8, 28][i]]} text={`(${p[0]}, ${p[1]})`} size={42} anchor={(['end', 'start', 'middle', 'middle'] as const)[i]} opacity={ease(f, t[i] + 4, 8)} />)}
      </Stage>
      {rows.map(([tex, col], i) => (
        <Eq key={i} x={i < 2 ? 960 : 1400} y={i < 2 ? 150 + i * 90 : 150 + (i - 2) * 90} tex={tex} start={t[i]} size={52} color={col} />
      ))}
      <Eq x={960} y={400} tex="\dfrac{3}{2}+\dfrac{3}{2}=3" start={at(scene, 3, 0.5)} size={58} color={C.blue} />
      <Eq x={960} y={560} tex="\dfrac{3}{36}=\dfrac{1}{12}" start={at(scene, 4, 0.3)} size={70} color={C.green} />
      <Answer x={1600} y={680} value="✓" chime={CHIME} start={done} />
      <Confetti x={1600} y={680} start={done} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mapPlane(1200, 640, 75);
  const out = fadeTo(f, at(scene, 2, 0.02));
  return (
    <>
      <Card x={140} y={160} w={1640} h={560} style={{ opacity: ease(f, 0, 14) * out }}>
        <div style={{ position: 'absolute', left: 60, top: 40, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 60, top: 120, width: 800, fontSize: 56, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.3)) }}>
          U-shaped curve: check the sign at each window's ends.
        </div>
        <div style={{ position: 'absolute', left: 60, top: 400, width: 800, fontSize: 50, fontWeight: 800, color: C.violet, ...fadeUp(f, at(scene, 1, 0.2)) }}>
          Each check is a line, so the good points make a shape.
        </div>
      </Card>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.5), 14) * out}>
          <Plane m={m} />
          <Fill pts={QUAD} m={m} color={C.primary} opacity={0.4} stroke={5} />
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(1),
  'sol1-signs': Signs,
  'sol1-lines': Lines,
  'sol1-area': Area,
  sol2: Roots,
  traps: Traps,
  variant: Variant,
  try2: makePause(2),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the parabola with both windows shaded and a "?" over each root. No answer, no choices.
export const Thumb: React.FC = () => {
  const k = 0.93;
  const X = (x: number) => 60 + 150 * k * x;
  const Y = (y: number) => 380 - 80 * k * y * 1.1;
  const a = 3.5;
  const b = 1.5;
  const pts: string[] = [];
  for (let x = -0.4; x <= 4.2; x += 0.02) {
    const y = fq(a, b, x);
    if (y <= 4) pts.push(`${X(x)} ${380 - 88 * k * y}`);
  }
  const Y2 = (y: number) => 380 - 88 * k * y;
  void Y;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Bigger', <span key="t">Than <span style={{ color: C.red }}>1/6</span>?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        {[[0, 1], [2, 4]].map(([x0, x1], i) => (
          <g key={i}>
            <rect x={X(x0)} y={Y2(4.3)} width={X(x1) - X(x0)} height={Y2(-2) - Y2(4.3)} fill={C.violet} fillOpacity={0.22} />
            <Lbl p={[(X(x0) + X(x1)) / 2, Y2(-2.55)]} text={`[${x0}, ${x1}]`} size={50} color={C.violet} />
          </g>
        ))}
        <line x1={X(-0.5)} y1={Y2(0)} x2={X(4.5)} y2={Y2(0)} stroke={C.ink} strokeWidth={7} />
        <path d={'M ' + pts.join(' L ')} fill="none" stroke={C.ink} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        {[0.5, 3].map((r) => (
          <g key={r}>
            <circle cx={X(r)} cy={Y2(0)} r={14} fill={C.red} stroke="#fff" strokeWidth={4} />
            <Lbl p={[X(r), Y2(1.7)]} text="?" size={110} color={C.red} />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
