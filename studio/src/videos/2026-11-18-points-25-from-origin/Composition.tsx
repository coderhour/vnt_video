import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Answer, Choices, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-points-25-from-origin';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: maths plane (y up), origin O, 14 px per unit (26 px per unit for the radius-13 variant) ----------
const OX = 500;
const OY = 480;
const U = 14;
const E = 350; // half-size of the drawn plane
const P = (x: number, y: number, u = U): Pt => [OX + u * x, OY - u * y];

const ORANGE = '#f59e0b';
const VIOLET = C.violet;
const BLUE = '#3b82f6';
const GREEN = C.primary;
const RED = C.red;
const GOOD = C.green;

type Fam = 'A' | 'V' | 'B';
const FCOL: Record<Fam, string> = { A: ORANGE, V: VIOLET, B: BLUE };
const mk = (fam: Fam, pts: Pt[]) => pts.map((p) => ({ p, fam }));
const A_PTS: Pt[] = [[25, 0], [-25, 0], [0, 25], [0, -25]];
const V1: Pt[] = [[7, 24], [-7, 24], [7, -24], [-7, -24]];
const V2: Pt[] = [[24, 7], [-24, 7], [24, -7], [-24, -7]];
const B_PTS: Pt[] = [[15, 20], [-15, 20], [15, -20], [-15, -20], [20, 15], [-20, 15], [20, -15], [-20, -15]];
const ALL = [...mk('A', A_PTS), ...mk('V', [...V1, ...V2]), ...mk('B', B_PTS)];

const Q25 = <>How many points (x, y), where x and y are both integers, are exactly 25 units from the point (0, 0)?</>;
const Q13 = <>How many points (x, y) with integer x, y are exactly 13 units from (0, 0)?</>;
const CHOICES = ['4', '8', '12', '16', '20'];

// ---------- building blocks ----------

const SText: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; opacity?: number; weight?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, anchor = 'middle', opacity = 1, weight = 800, children }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} stroke={C.bg} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke" fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="middle" opacity={opacity}>
      {children}
    </text>
  );

const Line: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color = C.ink, width = 7, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;

/** Grid every 5 units, axes, and the circle. */
const Plane: React.FC<{ u?: number; r?: number; glow?: number; opacity?: number }> = ({ u = U, r = 25, glow = 0, opacity = 1 }) => {
  const step = 5 * u;
  const ks = range(Math.floor(E / step) + 1).flatMap((i) => (i === 0 ? [] : [i * step, -i * step]));
  return (
    <g opacity={opacity}>
      {ks.map((k) => (
        <g key={k} stroke={C.line} strokeWidth={2}>
          <line x1={OX + k} y1={OY - E} x2={OX + k} y2={OY + E} />
          <line x1={OX - E} y1={OY + k} x2={OX + E} y2={OY + k} />
        </g>
      ))}
      <line x1={OX - E - 8} y1={OY} x2={OX + E + 8} y2={OY} stroke="#aab1c2" strokeWidth={3} />
      <line x1={OX} y1={OY - E - 8} x2={OX} y2={OY + E + 8} stroke="#aab1c2" strokeWidth={3} />
      {glow > 0 && <circle cx={OX} cy={OY} r={r * u} fill="none" stroke={GREEN} strokeWidth={22} opacity={0.22 * glow} />}
      <circle cx={OX} cy={OY} r={r * u} fill="none" stroke={GREEN} strokeWidth={5} />
    </g>
  );
};

/** One lattice dot that pops in at `start`. */
const Dot: React.FC<{ p: Pt; color: string; start: number; u?: number; r?: number; opacity?: number }> = ({ p, color, start, u = U, r = 11, opacity = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0 || opacity <= 0) return null;
  const [cx, cy] = P(p[0], p[1], u);
  return <circle cx={cx} cy={cy} r={r * Math.max(0, s)} fill={color} opacity={opacity} />;
};

const DotSet: React.FC<{ pts: Pt[]; fam: Fam; from: number; step?: number; u?: number; opacity?: number }> = ({ pts, fam, from, step = 8, u = U, opacity = 1 }) => (
  <>
    {pts.map((p, i) => (
      <Dot key={i} p={p} color={FCOL[fam]} start={from + i * step} u={u} opacity={opacity} />
    ))}
  </>
);

const Ring: React.FC<{ p: Pt; color: string; start: number; r?: number; opacity?: number }> = ({ p, color, start, r = 20, opacity = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * opacity;
  if (o <= 0) return null;
  const [cx, cy] = P(p[0], p[1]);
  return <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; fill?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, fill = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, start, 30)})`, transformOrigin: '0 50%', background: fill ? color : C.card, color: fill ? '#fff' : color, border: fill ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 54, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>{children}</div>
  );
};

const QCard: React.FC<{ x: number; y: number; w?: number; size?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 900, size = 44, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...style }}>{children}</div>
);

const XIcon: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const OkIcon: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={GOOD} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** A table row: maths on the left, a mark on the right. */
const MRow: React.FC<{ y: number; tex: string; ok: boolean; start: number; end?: number; size?: number; x?: number; markX?: number }> = ({ y, tex, ok, start, end, size = 54, x = 940, markX = 1640 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={size} color={ok ? '#15803d' : C.ink} />
      </div>
      <div style={{ position: 'absolute', left: markX - x, top: 12, transform: `scale(${pop(f, start + 8, 30)})` }}>{ok ? <OkIcon /> : <XIcon />}</div>
    </div>
  );
};

const Chips: React.FC<{ y?: number; starts: [number, number, number] }> = ({ y = 150, starts }) => {
  const f = useCurrentFrame();
  const items: [string, string][] = [['25 & 0', ORANGE], ['24 & 7', VIOLET], ['20 & 15', BLUE]];
  return (
    <div style={{ position: 'absolute', left: 940, top: y, display: 'flex', gap: 22 }}>
      {items.map(([t, c], i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 10), transform: `scale(${pop(f, starts[i], 30)})`, background: c, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
      ))}
    </div>
  );
};

/** The three pair families in colour, used by several scenes. */
const AllDots: React.FC<{ from?: number; step?: number; opacity?: number }> = ({ from = -999, step = 0, opacity = 1 }) => (
  <>
    {ALL.map((d, i) => (
      <Dot key={i} p={d.p} color={FCOL[d.fam]} start={from + i * step} opacity={opacity} />
    ))}
  </>
);

const makePause = (prompt: React.ReactNode, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Plane />
      </Stage>
      <QCard x={940} y={130} size={38} style={{ padding: '24px 44px', ...fadeUp(f, 4) }}>{prompt}</QCard>
      {choices && <Choices x={940} y={400} start={() => 0} items={CHOICES} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.6)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2300} y={1110} tick={TICK} />
      </div>
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (k: number) => at(scene, 0, k);
  const A = P(0, 0);
  const B = P(7, 24);
  return (
    <>
      <Stage>
        <Plane />
        <Line a={A} b={B} color={C.ink} width={6} p={ease(f, t(0.06), 18)} />
        <Dot p={[7, 24]} color={VIOLET} start={t(0.08)} r={14} />
        <SText x={656} y={124} anchor="start" size={52} color={VIOLET} opacity={ease(f, t(0.12), 10)}>(7, 24)</SText>
        <SText x={535} y={318} anchor="end" size={56} opacity={ease(f, t(0.3), 10)}>25</SText>
      </Stage>
      <Text x={940} y={250} w={940} size={104} weight={900} color={GREEN} style={fadeUp(f, t(0.35), 12)}>exactly 25 away</Text>
      <Tag x={940} y={420} start={t(0.8)} color={VIOLET} size={56}>whole numbers!</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.04 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - at(scene, 2, 0.3)) / 20)) * Math.PI));
  return (
    <>
      <Stage>
        <Plane />
        <Line a={P(0, 0)} b={P(7, 24)} color={C.ink} width={6} opacity={0.3} />
        <Dot p={[7, 24]} color={VIOLET} start={-999} r={14} opacity={0.35} />
      </Stage>
      <QCard x={940} y={150} style={fadeUp(f, 0, 10)}>{Q25}</QCard>
      <div style={{ transform: `scale(${pulse})`, transformOrigin: '940px 560px' }}>
        <Choices x={940} y={520} start={() => 4} items={CHOICES} />
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const glow = ease(f, t(0, 0.25), 14) * (1 - 0.4 * ease(f, t(1, 0), 14));
  return (
    <>
      <Stage>
        <Plane glow={glow} />
        <Line a={P(0, 0)} b={P(7, 24)} color={C.ink} width={5} opacity={0.35 * ease(f, t(0, 0.2), 10)} />
        <Dot p={[7, 24]} color={VIOLET} start={-999} r={12} opacity={0.35} />
        <SText x={525} y={310} anchor="end" size={50} opacity={ease(f, t(0, 0.4), 10)}>radius 25</SText>
        <circle cx={OX} cy={OY} r={9} fill={C.ink} opacity={ease(f, t(0, 0.55), 10)} />
        <SText x={OX - 16} y={OY + 44} anchor="end" size={50} opacity={ease(f, t(0, 0.6), 10)}>(0, 0)</SText>
      </Stage>
      <QCard x={940} y={150} style={{ opacity: 1 }}>
        How many points (x, y), where x and y are both <Mark on={t(0, 0.35)}>integers</Mark>, are <Mark on={t(0, 0.6)}>exactly 25 units</Mark> from the point (0, 0)?
      </QCard>
      <Choices x={940} y={520} start={() => -99} items={CHOICES} />
      <Tag x={940} y={650} start={t(1, 0.35)} color={VIOLET} size={50} fill={false}>can be negative</Tag>
      <Tag x={940} y={740} start={t(1, 0.7)} color={GREEN} size={50} fill={false}>0 is an integer</Tag>
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const O = P(0, 0);
  const A = P(7, 0);
  const B = P(7, 24);
  const tri = 1 - ease(f, t(3, 0), 12);
  const LEG = '#4b5563';
  return (
    <>
      <Stage>
        <Plane />
        <g opacity={tri}>
          <Line a={O} b={A} color={LEG} width={8} p={ease(f, t(0, 0.2), 14)} />
          <Line a={A} b={B} color={LEG} width={8} p={ease(f, t(0, 0.5), 20)} />
          <Line a={O} b={B} color={C.ink} width={6} p={ease(f, t(1, 0.05), 16)} />
          <path d={`M ${A[0] - 16} ${A[1]} V ${A[1] - 16} H ${A[0]}`} fill="none" stroke={LEG} strokeWidth={4} opacity={ease(f, t(1, 0.25), 10)} />
          <Dot p={[7, 24]} color={VIOLET} start={t(0, 0.5)} r={13} />
          <SText x={A[0] - 49} y={A[1] + 42} size={54} color={LEG} opacity={ease(f, t(0, 0.35), 10)}>x</SText>
          <SText x={A[0] + 40} y={(A[1] + B[1]) / 2} size={54} color={LEG} opacity={ease(f, t(0, 0.65), 10)}>y</SText>
          <SText x={535} y={(O[1] + B[1]) / 2 - 6} anchor="end" size={56} opacity={ease(f, t(1, 0.2), 10)}>25</SText>
        </g>
      </Stage>
      <Note x={940} y={170} start={t(0, 0.3)} end={t(1, 0.3)} size={60} color={C.muted}>across x, then up y</Note>
      <TexRow x={940} y={170} tex={String.raw`x^2 + y^2 = 25^2`} start={t(1, 0.55)} end={t(3, 0)} size={64} />
      <TexRow x={940} y={300} tex={String.raw`25^2 = 625`} start={t(2, 0.1)} end={t(3, 0)} size={64} />
      <TexRow x={940} y={430} tex={String.raw`x^2 + y^2 = 625`} start={t(2, 0.5)} end={t(3, 0)} size={70} color="#15803d" />
      <Note x={940} y={200} start={t(3, 0.5)} end={t(5, 0)} size={74} weight={900}>both 17 or less?</Note>
      <TexRow x={940} y={340} tex={String.raw`17^2 + 17^2 = 289 + 289 = 578`} start={t(4, 0.12)} end={t(5, 0)} size={56} />
      <TexRow x={940} y={450} tex={String.raw`578 < 625`} start={t(4, 0.6)} end={t(5, 0)} size={64} color={RED} />
      <Tag x={1330} y={460} start={t(4, 0.62)} end={t(5, 0)} color={RED} size={46}>too small</Tag>
      <Note x={940} y={260} start={t(5, 0.12)} size={80} weight={900} color={GREEN}>bigger number:</Note>
      <Note x={940} y={370} start={t(5, 0.3)} size={110} weight={900} color={GREEN}>18 to 25</Note>
    </>
  );
};

const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const ROW = (n: number) => 225 + 78 * n;
  const gone = t(5, 0.02);
  return (
    <>
      <Stage>
        <Plane />
      </Stage>
      <TexRow x={940} y={130} tex={String.raw`625 - \text{big}^2 = \text{a square?}`} start={t(0, 0.35)} end={gone} size={56} />
      <MRow y={ROW(0)} tex={String.raw`625 - 18^2 = 301`} ok={false} start={t(1, 0.1)} end={gone} />
      <MRow y={ROW(1)} tex={String.raw`625 - 19^2 = 264`} ok={false} start={t(1, 0.45)} end={gone} />
      <MRow y={ROW(2)} tex={String.raw`625 - 20^2 = 225 = 15^2`} ok start={t(2, 0.12)} end={gone} />
      <MRow y={ROW(3)} tex={String.raw`625 - 21^2 = 184`} ok={false} start={t(3, 0.1)} end={gone} />
      <MRow y={ROW(4)} tex={String.raw`625 - 22^2 = 141`} ok={false} start={t(3, 0.4)} end={gone} />
      <MRow y={ROW(5)} tex={String.raw`625 - 23^2 = 96`} ok={false} start={t(3, 0.7)} end={gone} />
      <MRow y={ROW(6)} tex={String.raw`625 - 24^2 = 49 = 7^2`} ok start={t(4, 0.1)} end={gone} />
      <MRow y={ROW(7)} tex={String.raw`625 - 25^2 = 0 = 0^2`} ok start={t(4, 0.55)} end={gone} />
      <Chips starts={[t(5, 0.3), t(5, 0.5), t(5, 0.72)]} />
      <Note x={940} y={300} start={t(5, 0.8)} size={52} color={C.muted}>three pairs</Note>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const fade = (i: number) => t(i, 0);
  return (
    <>
      <Stage>
        <Plane />
        <DotSet pts={V1} fam="V" from={t(1, 0.35)} step={16} />
        <DotSet pts={V2} fam="V" from={t(2, 0.4)} step={16} />
        <DotSet pts={B_PTS} fam="B" from={t(3, 0.4)} step={10} />
        <DotSet pts={A_PTS} fam="A" from={t(4, 0.45)} step={14} />
      </Stage>
      <Chips starts={[-99, -99, -99]} />
      <Tag x={1192} y={228} start={t(0, 0.3)} end={fade(1)} color={VIOLET} size={40} fill={false}>+ / −</Tag>
      <Tag x={1352} y={228} start={t(0, 0.6)} end={fade(1)} color={VIOLET} size={40} fill={false}>swap</Tag>
      <TexRow x={940} y={300} tex={String.raw`(\pm 7,\ \pm 24)\ \to\ 4`} start={t(1, 0.3)} end={fade(5)} size={54} color={VIOLET} />
      <TexRow x={940} y={400} tex={String.raw`(\pm 24,\ \pm 7)\ \to\ 4`} start={t(2, 0.2)} end={fade(5)} size={54} color={VIOLET} />
      <TexRow x={1470} y={345} tex={String.raw`\Bigg\}\ 4 + 4 = 8`} start={t(2, 0.75)} end={fade(5)} size={54} color={VIOLET} />
      <TexRow x={940} y={500} tex={String.raw`2 \times 2 \times 2 = 8`} start={t(3, 0.3)} end={fade(5)} size={54} color={BLUE} />
      <TexRow x={940} y={600} tex={String.raw`(\pm 25,\ 0),\ (0,\ \pm 25)\ \to\ 4`} start={t(4, 0.3)} end={fade(5)} size={54} color="#b45309" />
      <Note x={940} y={700} start={t(4, 0.55)} end={fade(5)} size={46} color="#b45309">0 has no minus twin</Note>
      <TexRow x={940} y={290} tex={String.raw`\textcolor{#7b61ff}{8} + \textcolor{#3b82f6}{8} + \textcolor{#f59e0b}{4}`} start={t(5, 0.25)} end={t(5, 0.85)} size={96} />
      <TexRow x={940} y={290} tex={String.raw`\textcolor{#7b61ff}{8} + \textcolor{#3b82f6}{8} + \textcolor{#f59e0b}{4} = 20`} start={t(5, 0.85)} size={96} />
      <Confetti x={1390} y={640} start={t(5, 0.88)} seed={25} />
      <Answer x={1330} y={640} value="20" start={t(5, 0.88)} chime={CHIME} />
      <Tag x={1480} y={606} start={t(5, 0.9)} color={GOOD} size={56}>Choice E</Tag>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const WEDGE = (rot: number) => (
  <path d={`M ${OX} ${OY} L ${OX + E} ${OY} A ${E} ${E} 0 0 0 ${OX} ${OY - E} Z`} fill={GREEN} transform={`rotate(${rot} ${OX} ${OY})`} />
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const turn = -90 * ease(f, t(0, 0.35), 50);
  const arcOp = ease(f, t(0, 0.3), 10) * (1 - ease(f, t(1, 0), 10));
  // L2: a tracker rides the circle from (7, 24) to (-24, 7)
  const a0 = Math.atan2(24, 7);
  const a1 = Math.atan2(7, -24);
  const q = ease(f, t(2, 0.15), 40);
  const ang = a0 + (a1 - a0) * q;
  const trk: Pt = [OX + E * Math.cos(ang), OY - E * Math.sin(ang)];
  const trOp = ease(f, t(1, 0.6), 10) * (1 - ease(f, t(3, 0), 10));
  // L5: the labelled points of the top-right quarter
  const LAB: { p: Pt; at: number }[] = [
    { p: [25, 0], at: t(4, 0.3) },
    { p: [24, 7], at: t(5, 0.12) },
    { p: [20, 15], at: t(5, 0.32) },
    { p: [15, 20], at: t(5, 0.52) },
    { p: [7, 24], at: t(5, 0.72) },
  ];
  const wedgeOp = ease(f, t(3, 0.35), 14);
  return (
    <>
      <Stage>
        <g transform={`rotate(${turn} ${OX} ${OY})`}>
          <Plane />
          <AllDots />
        </g>
        {/* the quarter-turn arrow */}
        <path d={`M ${OX + 96} ${OY} A 96 96 0 0 0 ${OX} ${OY - 96}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={arcOp} />
        <path d={`M ${OX - 20} ${OY - 118} L ${OX} ${OY - 96} L ${OX - 20} ${OY - 74}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={arcOp} />
        {/* L2: the tracker */}
        <g opacity={trOp}>
          <Line a={P(0, 0)} b={trk} color={C.ink} width={4} />
          <circle cx={trk[0]} cy={trk[1]} r={19} fill="none" stroke={C.ink} strokeWidth={6} />
          <SText x={656} y={124} anchor="start" size={50} color={VIOLET} opacity={1 - 0.5 * q}>(7, 24)</SText>
          <SText x={195} y={338} anchor="start" size={50} color={VIOLET} opacity={ease(f, t(2, 0.75), 10)}>(−24, 7)</SText>
        </g>
        {/* L3: dashed axes and the top-right quarter */}
        <g opacity={ease(f, t(3, 0.1), 14)}>
          <line x1={OX - E - 8} y1={OY} x2={OX + E + 8} y2={OY} stroke={C.ink} strokeWidth={5} strokeDasharray="16 12" />
          <line x1={OX} y1={OY - E - 8} x2={OX} y2={OY + E + 8} stroke={C.ink} strokeWidth={5} strokeDasharray="16 12" />
        </g>
        <g opacity={0.2 * wedgeOp}>{WEDGE(0)}</g>
        {[90, 180, 270].map((r, i) => (
          <g key={r} opacity={0.2 * ease(f, t(6, 0.4 + i * 0.12), 12)}>{WEDGE(-r)}</g>
        ))}
        {/* L4: the (25, 0) ring and the (0, 25) cross */}
        <Ring p={[25, 0]} color={GOOD} start={t(4, 0.3)} />
        <Ring p={[0, 25]} color={C.muted} start={t(4, 0.55)} r={17} />
        <g opacity={ease(f, t(4, 0.6), 8)} stroke={C.muted} strokeWidth={6} strokeLinecap="round">
          <line x1={OX - 11} y1={OY - E - 11} x2={OX + 11} y2={OY - E + 11} />
          <line x1={OX + 11} y1={OY - E - 11} x2={OX - 11} y2={OY - E + 11} />
        </g>
        <SText x={OX} y={OY - E + 96} size={46} color={C.muted} opacity={ease(f, t(4, 0.7), 10) * (1 - ease(f, t(5, 0), 8))}>← next quarter</SText>
        {/* L4 / L5: labels on leader lines */}
        {LAB.map((l, i) => {
          const [px, py] = P(l.p[0], l.p[1]);
          const o = ease(f, l.at, 8);
          return (
            <g key={i}>
              <Ring p={l.p} color={GOOD} start={l.at} />
              <Line a={[px + 20, py]} b={[890, py]} color={GOOD} width={3} p={ease(f, l.at, 10)} />
              <SText x={900} y={py} anchor="start" size={50} color="#15803d" opacity={o}>{`(${l.p[0]}, ${l.p[1]})`}</SText>
            </g>
          );
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 1115, top: OY - 28, opacity: ease(f, t(4, 0.4), 10), transform: `scale(${pop(f, t(4, 0.4), 30)})` }}>
        <OkIcon size={54} />
      </div>
      <Note x={940} y={200} start={t(0, 0.35)} end={t(1, 0)} size={84} weight={900} color={GREEN}>a quarter turn</Note>
      <TexRow x={940} y={230} tex={String.raw`(7,\ 24)\ \to\ (-24,\ 7)`} start={t(2, 0.3)} end={t(3, 0)} size={64} color={VIOLET} />
      <Tag x={940} y={370} start={t(1, 0.2)} end={t(3, 0)} color={VIOLET} size={46} fill={false}>swap</Tag>
      <Tag x={1140} y={370} start={t(1, 0.5)} end={t(3, 0)} color={VIOLET} size={46} fill={false}>flip a sign</Tag>
      <Note x={940} y={200} start={t(3, 0.3)} end={t(4, 0)} size={64} weight={900} color={GREEN}>4 matching quarters</Note>
      <Note x={940} y={560} start={t(6, 0.12)} end={t(7, 0)} size={76} weight={900} color={C.ink}>5 points</Note>
      <TexRow x={940} y={670} tex={String.raw`4 \times 5 = 20`} start={t(6, 0.5)} size={100} color="#15803d" />
      <QCard x={940} y={545} w={720} size={60} border={GREEN} style={{ opacity: ease(f, t(7, 0.3), 12), padding: '14px 40px', fontWeight: 900 }}>
        one quarter × 4
      </QCard>
    </>
  );
};

type St = 'on' | 'off' | 'ring';
const TRAP_STATE: Record<Fam, St[]> = {
  A: ['on', 'off', 'on', 'ring', 'on'],
  V: ['off', 'on', 'on', 'on', 'on'],
  B: ['off', 'off', 'off', 'on', 'on'],
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const li = Math.max(0, range(5).filter((i) => f >= t(i, 0)).length - 1);
  const runStart = (fam: Fam, st: St) => {
    let i = li;
    while (i > 0 && TRAP_STATE[fam][i - 1] === st) i--;
    return t(i, 0);
  };
  const cards: { y: number; text: React.ReactNode }[] = [
    { y: 130, text: <>A &nbsp;4 = only the axis points</> },
    { y: 250, text: <>B &nbsp;8 = only (7, 24) with signs + swaps</> },
    { y: 370, text: <>C &nbsp;12 = 4 + 8, one other pair missed</> },
    { y: 490, text: <>D &nbsp;16 = 8 + 8, the axis points left out</> },
  ];
  return (
    <>
      <Stage>
        <Plane />
        {ALL.map((d, i) => {
          const st = TRAP_STATE[d.fam][li];
          const [cx, cy] = P(d.p[0], d.p[1]);
          if (st === 'on') return <Dot key={i} p={d.p} color={FCOL[d.fam]} start={runStart(d.fam, 'on')} />;
          if (st === 'ring')
            return (
              <g key={i} opacity={ease(f, t(li, 0), 8)}>
                <circle cx={cx} cy={cy} r={13} fill="none" stroke={C.muted} strokeWidth={4} />
                <path d={`M ${cx - 8} ${cy - 8} L ${cx + 8} ${cy + 8} M ${cx + 8} ${cy - 8} L ${cx - 8} ${cy + 8}`} stroke={RED} strokeWidth={5} strokeLinecap="round" />
              </g>
            );
          return <circle key={i} cx={cx} cy={cy} r={8} fill="#c9cedb" />;
        })}
      </Stage>
      {cards.map((c, i) => {
        const s = t(i, 0.12);
        return (
          <div key={i} style={{ position: 'absolute', left: 940, top: c.y, width: 930, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `5px solid ${RED}`, borderRadius: 28, padding: '18px 30px', fontSize: 42, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, s, 12) }}>
            <XIcon />
            <span>{c.text}</span>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 940, top: 640, width: 930, boxSizing: 'border-box', background: C.card, border: `5px solid ${GREEN}`, borderRadius: 28, padding: '20px 30px', fontSize: 46, fontWeight: 900, color: '#15803d', whiteSpace: 'nowrap', ...fadeUp(f, t(4, 0.15), 12) }}>
        pairs → signs → swaps → zero!
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (k: number) => at(scene, 0, k);
  const end = P(-9.19, 9.19, 26);
  const mid: Pt = [(OX + end[0]) / 2, (OY + end[1]) / 2];
  return (
    <>
      <Stage>
        <Plane u={26} r={13} />
        <Line a={P(0, 0)} b={end} color={C.ink} width={6} p={ease(f, t(0.35), 18)} />
        <SText x={mid[0] + 22} y={mid[1] - 34} anchor="start" size={56} opacity={ease(f, t(0.55), 10)}>13</SText>
        <circle cx={OX} cy={OY} r={9} fill={C.ink} />
      </Stage>
      <QCard x={940} y={190} size={50} style={fadeUp(f, 6, 12)}>{Q13}</QCard>
    </>
  );
};

const Try2 = ((): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const end = P(-9.19, 9.19, 26);
  return (
    <>
      <Stage>
        <Plane u={26} r={13} />
        <Line a={P(0, 0)} b={end} color={C.ink} width={6} />
        <circle cx={OX} cy={OY} r={9} fill={C.ink} />
      </Stage>
      <QCard x={940} y={130} size={38} style={{ padding: '24px 44px', ...fadeUp(f, 4) }}>{Q13}</QCard>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.6)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2300} y={1000} tick={TICK} />
      </div>
    </>
  );
})();

const V_8: Pt[] = [[5, 12], [-5, 12], [5, -12], [-5, -12], [12, 5], [-12, 5], [12, -5], [-12, -5]];
const V_4: Pt[] = [[13, 0], [-13, 0], [0, 13], [0, -13]];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const A_END = t(2, 0);
  const B0 = (n: number) => 170 + 100 * n;
  const pop8 = t(4, 0.12);
  const pop4 = pop8 + 8 * 8 + 6;
  return (
    <>
      <Stage>
        <Plane u={26} r={13} />
        <DotSet pts={V_8} fam="V" from={pop8} step={8} u={26} />
        <DotSet pts={V_4} fam="A" from={pop4} step={9} u={26} />
      </Stage>
      <TexRow x={940} y={150} tex={String.raw`13^2 = 169`} start={t(0, 0.12)} end={A_END} size={64} />
      <Note x={940} y={260} start={t(0, 0.5)} end={A_END} size={64} weight={900}>both 9 or less?</Note>
      <TexRow x={940} y={350} tex={String.raw`9^2 + 9^2 = 81 + 81 = 162`} start={t(1, 0.1)} end={A_END} size={56} />
      <TexRow x={940} y={450} tex={String.raw`162 < 169`} start={t(1, 0.45)} end={A_END} size={64} color={RED} />
      <Tag x={1330} y={462} start={t(1, 0.47)} end={A_END} color={RED} size={46}>too small</Tag>
      <Note x={940} y={570} start={t(1, 0.7)} end={A_END} size={64} weight={900} color={GREEN}>bigger number: 10 to 13</Note>
      <MRow y={B0(0)} tex={String.raw`169 - 10^2 = 69`} ok={false} start={t(2, 0.12)} />
      <MRow y={B0(1)} tex={String.raw`169 - 11^2 = 48`} ok={false} start={t(2, 0.5)} />
      <MRow y={B0(2)} tex={String.raw`169 - 12^2 = 25 = 5^2`} ok start={t(3, 0.1)} />
      <MRow y={B0(3)} tex={String.raw`169 - 13^2 = 0 = 0^2`} ok start={t(3, 0.55)} />
      <TexRow x={940} y={600} tex={String.raw`8 + 4`} start={t(4, 0.62)} end={t(4, 0.85)} size={84} color="#15803d" />
      <TexRow x={940} y={600} tex={String.raw`8 + 4 = 12`} start={t(4, 0.85)} size={84} color="#15803d" />
      <Confetti x={1700} y={730} start={t(4, 0.88)} seed={13} />
      <Answer x={1700} y={730} value="12" start={t(4, 0.88)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  return (
    <>
      <Stage>
        <Plane opacity={0.55} />
      </Stage>
      <TexRow x={940} y={170} tex={String.raw`\text{distance}^2 = x^2 + y^2`} start={t(0, 0.4)} size={66} />
      <Note x={940} y={330} start={t(1, 0.1)} size={50} weight={800}>find every pair of squares</Note>
      <Note x={940} y={400} start={t(1, 0.1)} size={50} weight={800}>that add up to distance²</Note>
      <QCard x={940} y={520} size={46} w={900} border={VIOLET} style={{ ...fadeUp(f, t(2, 0.05), 12), padding: '16px 36px', fontWeight: 800 }}>different, not 0 → 8 points</QCard>
      <QCard x={940} y={640} size={46} w={900} border={ORANGE} style={{ ...fadeUp(f, t(2, 0.55), 12), padding: '16px 36px', fontWeight: 800 }}>with a 0 → 4 points</QCard>
      <SignOff start={t(3, 0.1)} text="Go hunt for integer points!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(Q25, true),
  sol1: Sol1,
  'sol1-list': Sol1List,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the circle with ONE dot at (7, 24), its radius labelled 25 and a big "?". No answer.
const TU = 12;
const TP = (x: number, y: number): Pt => [340 + TU * x, 320 - TU * y];
export const Thumb: React.FC = () => {
  const O = TP(0, 0);
  const B = TP(7, 24);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<div>How many</div>, <div style={{ color: C.red }}>hit 25?</div>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <g stroke={C.line} strokeWidth={3}>
          {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((k) => (
            <g key={k}>
              <line x1={340 + k * 60} y1={20} x2={340 + k * 60} y2={620} />
              <line x1={40} y1={320 + k * 60} x2={640} y2={320 + k * 60} />
            </g>
          ))}
        </g>
        <g stroke="#aab1c2" strokeWidth={4}>
          <line x1={30} y1={320} x2={650} y2={320} />
          <line x1={340} y1={10} x2={340} y2={630} />
        </g>
        <circle cx={340} cy={320} r={25 * TU} fill="none" stroke={GREEN} strokeWidth={12} />
        <line x1={O[0]} y1={O[1]} x2={B[0]} y2={B[1]} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <circle cx={B[0]} cy={B[1]} r={20} fill={VIOLET} />
        <text x={368} y={190} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={84} fill={C.ink} stroke={C.bg} strokeWidth={14} paintOrder="stroke" dominantBaseline="middle">25</text>
        <text x={465} y={450} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={260} fill={RED} stroke={C.bg} strokeWidth={16} paintOrder="stroke" dominantBaseline="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};
