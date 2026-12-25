import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-car-c-joins-both';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
type K = 'A' | 'B' | 'C';
const COL: Record<K, string> = { A: '#2f80ed', B: C.violet, C: '#f59e0b' };
const LY: Record<K, number> = { A: 285, B: 385, C: 485 }; // lane centres
const X0 = 200; // the town
const PX = 9; // px per mile (solutions only; the first scenes are schematic)
const mx = (mi: number) => X0 + PX * mi;
const SQ = 1200; // the schematic meeting spot
const CHOICES = [60, 70, 75, 80, 90];
const SLOT1 = 620;
const SLOT2 = 695;

/** Piecewise-eased value over frames (frames must increase). */
const mv = (f: number, pts: [number, number][]) =>
  interpolate(f, pts.map((p) => p[0]), pts.map((p) => p[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const clockStr = (t: number) => {
  const m = 720 + Math.round(t * 60);
  const h = Math.floor(m / 60) % 12 || 12;
  return `${h}:${String(m % 60).padStart(2, '0')}`;
};

// ---------- text helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 54, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number; lastColor?: string }> = ({ x, y, parts, size = 54, end = INF, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 44, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, w, h, start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10), display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.2 }}>
      {children}
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Clock readout, top right under the badge. */
const ClockChip: React.FC<{ text: string; start: number; end?: number }> = ({ text, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: 100, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 999, padding: '4px 28px', fontSize: 46, fontWeight: 900, opacity: ease(f, start, 8), whiteSpace: 'nowrap' }}>
      <span style={{ color: C.primary }}>● </span>{text}
    </div>
  );
};
/** Dimension bracket under the road, label below it. */
const Gap: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x1, x2, y, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, opacity: o }}>
      <div style={{ height: 22, borderLeft: `8px solid ${color}`, borderRight: `8px solid ${color}`, borderBottom: `8px solid ${color}`, boxSizing: 'border-box' }} />
      <div style={{ textAlign: 'center', fontSize: 42, fontWeight: 800, color, whiteSpace: 'nowrap', marginTop: 4 }}>{children}</div>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; size?: number }> = ({ x, y, start, hi, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((v, i) => {
        if (f < start(i)) return null;
        const on = hi === i;
        const dim = hi !== undefined && !on;
        return (
          <div key={v} style={{ position: 'absolute', left: x + i * (size * 3.1 + 24), top: y, width: size * 3.1, textAlign: 'center', boxSizing: 'border-box', transform: `scale(${pop(f, start(i))})`, opacity: dim ? 0.4 : 1,
            background: on ? OK : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${on ? OK : C.line}`, borderRadius: 999, padding: '4px 0', fontSize: size, fontWeight: 900 }}>{v}</div>
        );
      })}
    </>
  );
};

// ---------- road ----------
const Car: React.FC<{ k: K; x: number; o?: number; ghost?: boolean; glow?: boolean }> = ({ k, x, o = 1, ghost = false, glow = false }) => (
  <g transform={`translate(${x},${LY[k]})`} opacity={o}>
    {glow && <rect x={-64} y={-44} width={128} height={90} rx={26} fill="none" stroke={COL[k]} strokeWidth={7} opacity={0.45} />}
    <rect x={-50} y={-30} width={100} height={52} rx={14} fill={ghost ? '#fff' : COL[k]} stroke={COL[k]} strokeWidth={ghost ? 5 : 0} strokeDasharray={ghost ? '10 8' : undefined} />
    <circle cx={-28} cy={24} r={11} fill="#444b5c" />
    <circle cx={28} cy={24} r={11} fill="#444b5c" />
    <text x={0} y={-3} fontSize={44} fontWeight={900} fill={ghost ? COL[k] : '#fff'} textAnchor="middle" dominantBaseline="central">{k}</text>
  </g>
);
const SvgText: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  x, y, start, end = INF, color = C.ink, size = 40, anchor = 'middle', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={800} fill={color} textAnchor={anchor} dominantBaseline="central" stroke="#fff" strokeWidth={8} paintOrder="stroke" opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>{children}</text>
  );
};
const Bar: React.FC<{ k: K; x1: number; x2: number; start: number; dur?: number }> = ({ k, x1, x2, start, dur = 24 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const e = ease(f, start, dur);
  return <rect x={x1} y={LY[k] + 38} width={(x2 - x1) * e} height={12} rx={6} fill={COL[k]} />;
};
/** The meeting spot: a dashed line + label (`q`: a big "?" instead). */
const Spot: React.FC<{ x: number; start: number; label?: string; q?: boolean; color?: string }> = ({ x, start, label, q = false, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  return (
    <g opacity={o}>
      <line x1={x} y1={230} x2={x} y2={540} stroke={q ? C.violet : color} strokeWidth={6} strokeDasharray="14 10" />
      {q ? <text x={x} y={192} fontSize={84} fontWeight={900} fill={C.violet} textAnchor="middle" dominantBaseline="central" transform={`scale(1)`}>?</text>
        : <text x={x} y={205} fontSize={38} fontWeight={800} fill={color} textAnchor="middle" dominantBaseline="central">{label}</text>}
    </g>
  );
};
const Road: React.FC<{ tag?: boolean; ticks?: number; townGlow?: number; children?: React.ReactNode }> = ({ tag = false, ticks, townGlow, children }) => {
  const f = useCurrentFrame();
  const glow = townGlow === undefined ? 0 : ease(f, townGlow, 10) * (0.5 + 0.5 * Math.sin((f - townGlow) / 6));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <rect x={120} y={235} width={1740} height={300} rx={30} fill="#eceff6" />
      <line x1={120} y1={335} x2={1860} y2={335} stroke="#fff" strokeWidth={6} strokeDasharray="30 26" />
      <line x1={120} y1={435} x2={1860} y2={435} stroke="#fff" strokeWidth={6} strokeDasharray="30 26" />
      <line x1={X0} y1={235} x2={X0} y2={535} stroke={C.primary} strokeWidth={6 + 6 * glow} />
      <text x={X0} y={205} fontSize={38} fontWeight={800} fill={C.primary} textAnchor="middle" dominantBaseline="central">Town</text>
      {tag && <text x={1860} y={566} fontSize={32} fontWeight={700} fill={C.muted} textAnchor="end" dominantBaseline="central">not to scale</text>}
      {ticks !== undefined && [0, 50, 100, 150].map((mi) => (
        <g key={mi} opacity={ease(f, ticks, 10)}>
          <line x1={mx(mi)} y1={535} x2={mx(mi)} y2={552} stroke={C.muted} strokeWidth={5} />
          <text x={mx(mi)} y={578} fontSize={36} fontWeight={800} fill={C.muted} textAnchor="middle" dominantBaseline="central">{mi === 150 ? '150 miles' : mi}</text>
        </g>
      ))}
      {children}
    </svg>
  );
};

/** Schematic drive for the question and the variant: A, B, C leave on lines i0, i1, i2 and all reach the spot together. */
const schem = (scene: Scene, f: number, [i0, i1, i2]: [number, number, number]) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const meet = l(i2, 0.8);
  return {
    A: mv(f, [[l(i0), X0], [l(i1), 640], [l(i2, 0.1), 760], [meet, SQ]]),
    B: mv(f, [[l(i1), X0], [l(i2), 560], [l(i2, 0.1) + 1, 600], [meet, SQ]]),
    C: mv(f, [[l(i2), X0], [l(i2, 0.1), 260], [meet, SQ]]),
  };
};

// ---------- intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const sA = 0, sB = 20, sC = 40;
  return (
    <>
      <Road tag>
        <Spot x={SQ} start={50} q />
        <Car k="A" x={mv(f, [[sA, X0], [110, 1000]])} />
        <Car k="B" x={mv(f, [[sB, X0], [110, 820]])} o={ease(f, sB, 6)} />
        <Car k="C" x={mv(f, [[sC, X0], [110, 640]])} o={ease(f, sC, 6)} />
      </Road>
      <Chip x={240} y={640} start={sA} color={COL.A} size={46} soft>A leaves first</Chip>
      <Chip x={730} y={640} start={sB} color={COL.B} size={46} soft>B leaves next</Chip>
      <Chip x={1220} y={640} start={sC} color={COL.C} size={46} soft>C leaves last</Chip>
      <Label x={960} y={750} center start={60} size={52} color={C.muted}>Can all three meet at one spot?</Label>
    </>
  );
};

// ---------- question ----------
const PROMPT = [
  'Car A leaves a town at noon at 50 miles per hour.',
  'Car B leaves the same town at 12:30 p.m. at 60 miles per hour on the same road.',
  'Car C leaves at 1:00 p.m. on the same road and reaches both cars at the exact moment B catches up with A.',
  "What is Car C's speed, in miles per hour?",
];
const PromptText: React.FC<{ starts: number[]; size: number; w: number; x: number; y: number; variant?: boolean; reads?: number[] }> = ({ starts, size, w, x, y, variant = false, reads }) => {
  const f = useCurrentFrame();
  const P = variant
    ? ['Car A leaves a town at noon at 36 miles per hour.', 'Car B leaves the same town at 1:00 p.m. on the same road at 48 miles per hour.', 'Car C leaves at 2:00 p.m. and reaches both cars just as B catches A.', 'How fast does C drive?']
    : PROMPT;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.06)', opacity: ease(f, starts[0], 10) }}>
      {P.map((s, i) => <span key={i} style={{ opacity: reads ? 0.45 + 0.55 * ease(f, reads[i], 10) : ease(f, starts[i], 10), color: i === 3 ? C.violet : C.ink }}>{s} </span>)}
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const x = schem(scene, f, [1, 2, 3]);
  const goal = l(4, 0.1);
  return (
    <>
      <Road tag>
        <Spot x={SQ} start={l(3, 0.15)} q />
        <Car k="A" x={x.A} />
        <Car k="B" x={x.B} />
        <Car k="C" x={x.C} glow={f >= goal} />
      </Road>
      <Chip x={1330} y={LY.A - 28} start={l(1, 0.35)} color={COL.A} size={44} soft>noon · 50 mph</Chip>
      <Chip x={1330} y={LY.B - 28} start={l(2, 0.35)} color={COL.B} size={44} soft>12:30 · 60 mph</Chip>
      <Chip x={1330} y={LY.C - 28} start={l(3, 0.35)} end={goal} color={COL.C} size={44} soft>1:00 · ? mph</Chip>
      <Chip x={1330} y={LY.C - 28} start={goal} color={COL.C} size={44}>C = ? mph</Chip>
      <PromptText x={110} y={590} w={1700} size={36} starts={[0, 0, 0, 0]} reads={[l(1), l(2), l(3), l(4)]} />
      <ChoiceRow x={110} y={782} size={48} start={(i) => l(5, 0.12 + 0.16 * i)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Road tag townGlow={l(0, 0.1)}>
        <Spot x={SQ} start={0} q />
        {(['A', 'B', 'C'] as K[]).map((k) => <Car key={k} k={k} x={SQ} />)}
        {(['A', 'B', 'C'] as K[]).map((k, i) => <Bar key={k} k={k} x1={X0} x2={SQ} start={l(1, 0.1 + 0.1 * i)} />)}
        {(['A', 'B', 'C'] as K[]).map((k, i) => <SvgText key={k} x={760} y={LY[k] - 4} start={l(1, 0.4 + 0.12 * i)} color={COL[k]} size={42}>time ?</SvgText>)}
      </Road>
      <Label x={X0} y={600} center start={l(0, 0.1)} size={46} color={C.primary}>one start</Label>
      <Label x={SQ} y={600} center start={l(0, 0.45)} size={46} color={C.violet}>one spot</Label>
      <Label x={960} y={700} center start={l(1, 0.05)} size={56}>same distance</Label>
    </>
  );
};

// ---------- pause cards ----------
const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <PromptText x={60} y={130} w={1180} size={46} starts={[0, 0, 0, 0]} variant={variant} />
    {variant ? (
      <>
        <Chip x={60} y={590} start={0} color={COL.A} size={44} soft>A · noon · 36 mph</Chip>
        <Chip x={60} y={665} start={0} color={COL.B} size={44} soft>B · 1:00 · 48 mph</Chip>
        <Chip x={60} y={740} start={0} color={COL.C} size={44} soft>C · 2:00 · ? mph</Chip>
      </>
    ) : (
      <ChoiceRow x={60} y={610} size={48} start={() => 0} />
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: find the meeting spot ----------
const Sol1Catch: SceneComponent = ({ scene }) => {
  const SLOT1 = 600, SLOT2 = 745; // looser rows than the module defaults: \dfrac needs the room
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t = mv(f, [[l(1, 0.15), 0], [l(1, 0.7), 0.5], [l(3, 0.3), 0.5], [l(3, 0.95), 3]]);
  const xa = mx(50 * t);
  const xb = mx(60 * Math.max(0, t - 0.5));
  return (
    <>
      <Road ticks={l(4, 0.3)}>
        <Spot x={mx(150)} start={l(4, 0.55)} label="meeting spot" />
        <Car k="C" x={X0} o={1 - ease(f, l(0, 0.45), 12)} />
        <Car k="A" x={xa} />
        <Car k="B" x={xb} />
        <SvgText x={xa} y={LY.A - 52} start={l(1, 0.8)} end={l(3, 0.3)} color={COL.A} size={38}>25 miles</SvgText>
      </Road>
      <ClockChip text={clockStr(t)} start={0} />
      <Label x={240} y={SLOT1} start={l(0, 0.5)} end={l(1)} size={50} color={C.muted}>Car C waits. When does B catch A?</Label>
      <Eq x={240} y={SLOT1} start={l(1, 0.4)} end={l(3)} tex={T`\dfrac12\times50=25`} />
      <Eq x={240} y={SLOT2} start={l(2, 0.4)} end={l(4)} tex={T`60-50=10`} />
      <Label x={820} y={SLOT2 + 6} start={l(2, 0.6)} end={l(4)} size={42} color={C.muted}>B gains 10 miles each hour</Label>
      <Eq x={240} y={SLOT1} start={l(3, 0.1)} end={l(4)} tex={T`25\div10=2\dfrac{1}{2}\text{ h}`} />
      <Eq x={240} y={SLOT1} start={l(4, 0.3)} tex={T`3\times50=150`} color={COL.A} />
      <Eq x={240} y={SLOT2} start={l(5, 0.45)} tex={T`120+30=150`} color={COL.B} />
      <Label x={820} y={SLOT2 + 6} start={l(5, 0.5)} size={42} color={C.muted}>check with B: 2 hours + half an hour</Label>
    </>
  );
};

const Sol1C: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t = mv(f, [[l(1, 0.1), 1], [l(1, 0.9), 3]]);
  const xc = mx(150 * Math.min(1, Math.max(0, (t - 1) / 2)));
  return (
    <>
      <Road ticks={0}>
        <Spot x={mx(150)} start={0} label="meeting spot" />
        <Bar k="C" x1={X0} x2={mx(150)} start={l(0, 0.35)} dur={30} />
        <Car k="A" x={f < l(1, 0.1) ? mx(150) : mx(50 * t)} />
        <Car k="B" x={f < l(1, 0.1) ? mx(150) : mx(60 * (t - 0.5))} />
        <Car k="C" x={xc} o={ease(f, 0, 12)} glow={f >= l(3, 0.2)} />
      </Road>
      <ClockChip text={f < l(1, 0.1) ? '3:00' : clockStr(t)} start={0} />
      <Label x={240} y={SLOT1} start={l(0, 0.4)} end={l(1)} size={50} color={COL.C}>C covers all 150 miles</Label>
      <Eq x={240} y={SLOT1} start={l(1, 0.35)} tex={T`3:00-1:00=2\text{ h}`} />
      <EqSplit x={240} y={SLOT2} size={54} lastColor={OK} parts={[[T`150\div2=`, l(2, 0.35)], [T`75`, l(3, 0.15)]]} />
      <ChoiceRow x={240} y={775} size={40} hi={2} start={() => l(3, 0.2)} />
      <Badge x={1640} y={730} value="75" start={l(3, 0.2)} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: a snapshot at 1:00 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t = mv(f, [[l(2, 0.45), 1], [l(2, 0.95), 3]]);
  const xa = mx(50 * t);
  const xb = mx(60 * Math.max(0, t - 0.5));
  const gh = ease(f, l(3, 0.1), 8) * (1 - ease(f, l(4), 8));
  return (
    <>
      <Road>
        <Spot x={mx(150)} start={l(2, 0.55)} label="meeting spot" />
        <Car k="C" x={mx(75 * (t - 1))} />
        <Car k="C" x={X0} ghost o={gh} />
        <Car k="A" x={xa} />
        <Car k="B" x={xb} />
        <Car k="A" x={mx(50)} ghost o={gh} />
        <SvgText x={mx(50) + 64} y={LY.A} start={l(1, 0.4)} end={l(2, 0.45)} color={COL.A} anchor="start" size={40}>50 mi</SvgText>
        <SvgText x={mx(30) + 64} y={LY.B} start={l(1, 0.7)} end={l(2, 0.45)} color={COL.B} anchor="start" size={40}>30 mi</SvgText>
      </Road>
      <ClockChip text={f < l(2, 0.45) ? '1:00' : clockStr(t)} start={0} />
      <Label x={240} y={SLOT1} start={l(0, 0.4)} end={l(1)} size={50} color={C.muted}>Snapshot: C leaves now</Label>
      <Gap x1={mx(30)} x2={mx(50)} y={565} start={l(2, 0.1)} end={l(2, 0.5)} color={C.red}>20 mi apart</Gap>
      <Eq x={240} y={665} start={l(2, 0.4)} end={l(3, 0.55)} tex={T`20\div10=2\text{ h}`} />
      <Gap x1={X0} x2={mx(50)} y={565} start={l(3, 0.1)} end={l(5)} color={COL.A}>A's lead: 50 miles</Gap>
      <EqSplit x={240} y={665} size={54} end={l(5)} parts={[[T`50\div2=`, l(3, 0.6)], [T`25`, l(3, 0.8)]]} lastColor={COL.C} />
      <Label x={820} y={671} start={l(3, 0.8)} end={l(5)} size={42} color={C.muted}>C gains 25 miles each hour</Label>
      <EqSplit x={240} y={745} size={54} end={l(5)} parts={[[T`50+25=`, l(4, 0.3)], [T`75`, l(4, 0.6)]]} lastColor={OK} />
      <Card x={240} y={SLOT1} w={1440} h={170} start={l(5, 0.05)} color={C.violet}>Use it when you know every lead at the moment the last car leaves</Card>
    </>
  );
};

// ---------- traps ----------
const CASES = [
  { v: 60, mi: 120 }, { v: 70, mi: 140 }, { v: 80, mi: 160 }, { v: 90, mi: 180 },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const xc = mx(mv(f, [[0, 120], [l(2), 120], [l(2, 0.3), 140], [l(4), 140], [l(4, 0.3), 160], [l(5), 160], [l(5, 0.3), 180]]));
  const spot = mx(150);
  const chipStart = [l(0, 0.05), l(2, 0.05), l(4, 0.05), l(5, 0.05)];
  const chipEnd = [l(2), l(4), l(5), INF];
  return (
    <>
      <Road ticks={0}>
        <Spot x={spot} start={0} label="meeting spot" />
        <Car k="A" x={spot} />
        <Car k="B" x={spot} glow={f >= l(0, 0.3) && f < l(1)} />
        <Car k="C" x={xc} />
      </Road>
      <ClockChip text="3:00" start={0} />
      {CASES.map((c, i) => (
        <Chip key={c.v} x={1480} y={730} center start={chipStart[i]} end={chipEnd[i]} color={C.red} size={54}>{c.v} mph ✗</Chip>
      ))}
      <Label x={240} y={720} start={l(0, 0.35)} end={l(1)} size={50} color={COL.B}>60 is B's speed</Label>
      <Gap x1={mx(120)} x2={spot} y={620} start={l(1, 0.3)} end={l(2)} color={C.red}>C stays 30 miles behind B</Gap>
      <Eq x={240} y={720} start={l(2, 0.15)} end={l(3)} tex={T`50,\;60,\;70`} />
      <Eq x={240} y={720} start={l(3, 0.2)} end={l(4)} tex={T`2\times70=140`} />
      <Gap x1={mx(140)} x2={spot} y={620} start={l(3, 0.5)} end={l(4)} color={C.red}>10 miles short</Gap>
      <Eq x={240} y={720} start={l(4, 0.25)} end={l(5)} tex={T`2\times80=160`} />
      <Gap x1={spot} x2={mx(160)} y={620} start={l(4, 0.6)} end={l(5)} color={C.red}>10 miles past</Gap>
      <Eq x={240} y={720} start={l(5, 0.2)} tex={T`2\times90=180`} />
      <Gap x1={spot} x2={mx(180)} y={620} start={l(5, 0.55)} color={C.red}>30 miles past</Gap>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const x = schem(scene, f, [0, 1, 2]);
  return (
    <>
      <Road tag>
        <Spot x={SQ} start={l(2, 0.15)} q />
        <Car k="A" x={x.A} />
        <Car k="B" x={x.B} o={ease(f, l(1), 6)} />
        <Car k="C" x={x.C} o={ease(f, l(2), 6)} />
      </Road>
      <Chip x={200} y={650} start={l(0, 0.5)} color={COL.A} size={42} soft>A · noon · 36 mph</Chip>
      <Chip x={700} y={650} start={l(1, 0.5)} color={COL.B} size={42} soft>B · 1:00 · 48 mph</Chip>
      <Chip x={1200} y={650} start={l(2, 0.3)} color={COL.C} size={42} soft>C · 2:00 · ? mph</Chip>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t = mv(f, [[l(1, 0.2), 1], [l(1, 0.95), 4]]);
  const xa = mx(36 * t);
  const xb = mx(48 * Math.max(0, t - 1));
  const tc = mv(f, [[l(3, 0.3), 2], [l(3, 0.6), 2], [l(4, 0.5), 4]]);
  const re = f >= l(3, 0.3);
  const xc = mx(144 * Math.min(1, Math.max(0, (tc - 2) / 2)));
  const spot = mx(144);
  return (
    <>
      <Road ticks={INF}>
        <Spot x={spot} start={l(2, 0.3)} label="meeting spot" />
        <Car k="A" x={re ? mx(36 * tc) : xa} />
        <Car k="B" x={re ? mx(48 * (tc - 1)) : xb} />
        <Car k="C" x={xc} o={ease(f, l(3, 0.3), 10)} />
        <SvgText x={xa} y={LY.A - 52} start={l(0, 0.15)} end={l(1, 0.2)} color={COL.A} size={38}>36 miles</SvgText>
        <SvgText x={spot} y={566} start={l(2, 0.35)} color={OK} size={36}>144 miles</SvgText>
      </Road>
      <ClockChip text={f < l(3, 0.3) ? clockStr(t) : clockStr(tc)} start={0} />
      <Eq x={240} y={SLOT1} start={l(0, 0.4)} end={l(2)} tex={T`48-36=12`} />
      <Label x={780} y={SLOT1 + 6} start={l(0, 0.6)} end={l(2)} size={42} color={C.muted}>B gains 12 miles each hour</Label>
      <Eq x={240} y={SLOT2} start={l(1, 0.15)} end={l(3)} tex={T`36\div12=3\text{ h}`} />
      <Eq x={240} y={SLOT1} start={l(2, 0.15)} end={l(4)} tex={T`4\times36=144`} color={COL.A} />
      <EqSplit x={240} y={SLOT2} size={54} lastColor={OK} parts={[[T`144\div2=`, l(3, 0.5)], [T`72`, l(4, 0.25)]]} />
      <Badge x={1640} y={730} value="72" start={l(4, 0.25)} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Road tag>
        <Spot x={SQ} start={0} q />
        {(['A', 'B', 'C'] as K[]).map((k) => <Car key={k} k={k} x={SQ} />)}
        {(['A', 'B', 'C'] as K[]).map((k, i) => <Bar key={k} k={k} x1={X0} x2={SQ} start={l(0, 0.15 + 0.1 * i)} />)}
      </Road>
      <Label x={960} y={560} center start={l(0, 0.3)} size={54}>one distance for all three cars</Label>
      <Eq x={960} y={675} center start={l(1, 0.35)} tex={T`\dfrac{\text{distance}}{\text{C's time}}=\text{C's speed}`} size={60} color={C.violet} />
      <SignOff start={at(scene, 2, 0.1)} text="See you on the next road!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-catch': Sol1Catch,
  'sol1-c': Sol1C,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three lanes, C at the back with "? mph"; no clock, no miles, no answer.
export const Thumb: React.FC = () => {
  const lane = [200, 340, 480];
  const car = (k: K, i: number, x: number) => (
    <g key={k} transform={`translate(${x},${lane[i]})`}>
      <rect x={-85} y={-42} width={170} height={84} rx={22} fill={COL[k]} />
      <circle cx={-48} cy={44} r={18} fill="#444b5c" />
      <circle cx={48} cy={44} r={18} fill="#444b5c" />
      <text x={0} y={-2} fontSize={72} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{k}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Perfect', <span key="s" style={{ color: C.red }}>Timing?</span>]}>
      <svg width={660} height={640} viewBox="0 40 660 640">
        <rect x={0} y={80} width={660} height={500} rx={36} fill="#eceff6" />
        <line x1={0} y1={270} x2={660} y2={270} stroke="#fff" strokeWidth={8} strokeDasharray="34 26" />
        <line x1={0} y1={410} x2={660} y2={410} stroke="#fff" strokeWidth={8} strokeDasharray="34 26" />
        {car('A', 0, 500)}
        {car('B', 1, 390)}
        {car('C', 2, 110)}
        <text x={385} y={200} fontSize={56} fontWeight={900} fill={COL.A} textAnchor="end" dominantBaseline="central">50 mph</text>
        <text x={275} y={340} fontSize={56} fontWeight={900} fill={COL.B} textAnchor="end" dominantBaseline="central">60 mph</text>
        <text x={230} y={480} fontSize={72} fontWeight={900} fill={C.red} textAnchor="start" dominantBaseline="central">? mph</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
