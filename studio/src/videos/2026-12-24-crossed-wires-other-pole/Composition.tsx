import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp as CL, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';


export const SLUG = '2026-12-24-crossed-wires-other-pole';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#9aa0ad';

/** Frame (scene-relative) just after the last spoken word of line i: answer chimes go here. */
const lineEnd = (s: Scene, i: number) => Math.max(at(s, i, 0.5), at(s, i, 1) - 14);



// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- figure: two poles, two wires ----------
type G = { x0: number; gy: number; a: number; b: number; gap: number; t: number; cx: number; cy: number; X: (u: number) => number };
type FigP = { x0: number; gy: number; a: number; b: number; gap: number; p1?: number; p2?: number; o2?: number; w?: number; h?: number; children?: (g: G) => React.ReactNode };

// Off-scale figures (before the pause) and true-scale ones (solutions); px, ground y = gy, y up.
const OFF = { x0: 100, gy: 700, a: 450, b: 360, gap: 720 };
const TRUE = { x0: 100, gy: 700, a: 504, b: 252, gap: 840 };
const VOFF = { x0: 100, gy: 700, a: 450, b: 405, gap: 720 };
const VTRUE = { x0: 140, gy: 700, a: 540, b: 360, gap: 800 };

const Fr: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 1920, h = 1080 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Fig: React.FC<FigP> = ({ x0, gy, a, b, gap, p1 = 1, p2 = 1, o2 = 1, w = 1920, h = 1080, children }) => {
  const t = a / (a + b);
  const g: G = { x0, gy, a, b, gap, t, cx: x0 + gap * t, cy: gy - (a * b) / (a + b), X: (u) => x0 + gap * u };
  const x1 = x0 + gap;
  return (
    <Fr w={w} h={h}>
      <line x1={x0 - 70} y1={gy} x2={x1 + 70} y2={gy} stroke="#555" strokeWidth={6} strokeLinecap="round" />
      <rect x={x0 - 12} y={gy - a} width={24} height={a} rx={8} fill={GREY} />
      <rect x={x1 - 12} y={gy - b} width={24} height={b} rx={8} fill={GREY} />
      {p1 > 0 && <line x1={x0} y1={gy - a} x2={x0 + gap * p1} y2={gy - a + a * p1} stroke={GRN} strokeWidth={9} strokeLinecap="round" />}
      {p2 > 0 && <line x1={x0} y1={gy} x2={x0 + gap * p2} y2={gy - b * p2} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={o2} />}
      {children?.(g)}
    </Fr>
  );
};

const ST: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'middle' | 'start' | 'end'; pulse?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, anchor = 'middle', pulse, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pulse === undefined ? 1 : 1 + 0.22 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} style={{ fontFamily: 'inherit', transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${s})` }}>
      {children}
    </text>
  );
};

const Dot: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; r?: number; ring?: boolean }> = ({ x, y, start, end = INF, color = RED, r = 17, ring = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return <circle cx={x} cy={y} r={r * s} fill={ring ? '#fff' : color} stroke={color} strokeWidth={ring ? 8 : 4} opacity={1 - ease(f, end - 6, 6)} />;
};

/** Dashed drop line from the crossing to the ground, with its height label. */
const Drop: React.FC<{ g: G; start: number; end?: number; label?: React.ReactNode; labelAt?: number; color?: string }> = ({ g, start, end = INF, label, labelAt, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <>
      <line x1={g.cx} y1={g.cy} x2={g.cx} y2={g.cy + (g.gy - g.cy) * p} stroke={color} strokeWidth={6} strokeDasharray="12 10" opacity={1 - ease(f, end - 7, 7)} />
      {label !== undefined && <ST x={g.cx - 40} y={(g.cy + g.gy) / 2 + 18} start={labelAt ?? start + 8} end={end} size={60} anchor="end" color={color}>{label}</ST>}
    </>
  );
};

/** Bracket under the ground between fractions u0 and u1 of the way across. */
const Brace: React.FC<{ g: G; u0: number; u1: number; start: number; end?: number; color: string; label: string }> = ({ g, u0, u1, start, end = INF, color, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xa = g.X(u0) + 6, xb = g.X(u1) - 6, y = g.gy + 26;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o}>
      <path d={`M ${xa} ${y} v 20 H ${xb} v -20`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(xa + xb) / 2} y={y + 94} fontSize={56} fontWeight={900} fill={color} textAnchor="middle" style={{ fontFamily: 'inherit' }}>{label}</text>
    </g>
  );
};

/** Thick highlight on the ground between two fractions. */
const Lit: React.FC<{ g: G; u0: number; u1: number; start: number; end?: number; color: string }> = ({ g, u0, u1, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <line x1={g.X(u0)} y1={g.gy} x2={g.X(u0) + (g.X(u1) - g.X(u0)) * ease(f, start, 14)} y2={g.gy} stroke={color} strokeWidth={16} strokeLinecap="round" opacity={0.85} />;
};

/** Pole labels: the known pole's number, the other pole's "?" / h / answer. */
const PoleLabel: React.FC<{ g: G; which: 1 | 2; start: number; end?: number; color?: string; size?: number; pulse?: number; children: React.ReactNode }> = ({ g, which, start, end, color = C.ink, size = 64, pulse, children }) => {
  const top = g.gy - (which === 1 ? g.a : g.b);
  const x = g.X(which === 1 ? 0 : 1);
  if (which === 1 && top < 180 && x >= 120) return <ST x={x - 26} y={top + 56} start={start} end={end} size={size} color={color} anchor="end" pulse={pulse}>{children}</ST>;
  return top < 110
    ? <ST x={x + 30} y={top + 40} start={start} end={end} size={size} color={color} anchor="start" pulse={pulse}>{children}</ST>
    : <ST x={x} y={top - 26} start={start} end={end} size={size} color={color} pulse={pulse}>{children}</ST>;
};

// ---------- question card, choices ----------
const CH = ['4', '6', '8', '9', '16'];
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[]; variant?: boolean }> = ({ x, y, w, sz, m = [], variant = false }) => {
  const f = useCurrentFrame();
  const mk = (i: number, children: React.ReactNode) => (m[i] === undefined ? <span>{children}</span> : <Mark on={m[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {variant
        ? <>One pole is {mk(0, '15 m')} tall. A wire runs from the top of each pole to the bottom of the other, and the wires cross {mk(1, '6 m')} above the ground. {mk(2, 'How tall is the other pole, in meters?')}</>
        : <>Two poles stand straight up. One is {mk(0, '12 m')} tall. A wire runs from the top of each pole to the bottom of the other, and the wires cross {mk(1, '4 m')} above the ground. {mk(2, 'How tall is the other pole, in meters?')}</>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 8, background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ fontSize: size * 0.6, color: C.muted }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const CHOICE_FRACS = [0.15, 0.33, 0.5, 0.66, 0.82];

// A column of equal blocks (the pole cut into shares); `n` blocks of `bh` px, block i filled from fills[i] with its label.
const Blocks: React.FC<{ x: number; gy: number; bh: number; n: number; fills: number[]; label: string; color: string; lx?: number; lfills?: number[] }> = ({ x, gy, bh, n, fills, label, color, lx = x + 130, lfills }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const s = fills[i];
        const o = s === undefined ? 0 : ease(f, s, 10);
        const y = gy - (i + 1) * bh;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: 100, height: bh, boxSizing: 'border-box', border: `4px solid ${GREY}`, borderRadius: 10, background: `rgba(255,255,255,0.6)` }} />
            <div style={{ position: 'absolute', left: x, top: y, width: 100, height: bh, boxSizing: 'border-box', border: `4px solid ${color}`, borderRadius: 10, background: color, opacity: o * 0.32 }} />
            <div style={{ position: 'absolute', left: lx, top: y + bh / 2 - 34, fontSize: 60, fontWeight: 900, color, opacity: lfills?.[i] === undefined ? o : ease(f, lfills[i], 10) * o }}>{label}</div>
          </div>
        );
      })}
    </>
  );
};

const PX = 1040; // right panel left edge

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = ease(f, 36, 44);
  const blink = 0.55 + 0.45 * Math.sin(f / 5);
  return (
    <Fig x0={480} gy={760} a={450} b={360} gap={720} p1={w} p2={w}>
      {(g) => (
        <>
          <g opacity={blink}><ST x={g.X(1)} y={g.gy - g.b - 26} start={4} size={150} color={VIO}>?</ST></g>
        </>
      )}
    </Fig>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const t12 = at(scene, 1, 0.6), tW = at(scene, 2, 0.1), t4 = at(scene, 3, 0.35), tQ = at(scene, 3, 0.75);
  const f = useCurrentFrame();
  return (
    <>
      <Fig {...OFF} p1={ease(f, tW, 40)} p2={ease(f, tW + 6, 40)}>
        {(g) => (
          <>
            <Drop g={g} start={t4} label="4" labelAt={t4 + 4} />
            <PoleLabel g={g} which={1} start={t12}>12</PoleLabel>
            <PoleLabel g={g} which={2} start={tQ} color={VIO} size={80}>?</PoleLabel>
          </>
        )}
      </Fig>
      <QCard x={PX} y={110} w={840} sz={38} m={[t12, t4, tQ]} />
      <div style={{ position: 'absolute', left: 0, top: 0 }} />
      <ChoiceRow x={PX} y={500} size={46} pulses={CHOICE_FRACS.map((p) => at(scene, 4, p))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const p12 = at(scene, 0, 0.12), p4 = at(scene, 0, 0.5), pQ = at(scene, 0, 0.82), L2 = at(scene, 1);
  return (
    <>
      <Fig {...OFF}>
        {(g) => (
          <>
            <Drop g={g} start={0} label="4" labelAt={0} />
            <PoleLabel g={g} which={1} start={0} pulse={p12}>12</PoleLabel>
            <PoleLabel g={g} which={2} start={0} color={VIO} size={80} pulse={pQ}>?</PoleLabel>
            <Brace g={g} u0={0} u1={1} start={L2 + 6} end={at(scene, 1, 0.92)} color={C.amber} label="?" />
          </>
        )}
      </Fig>
      <Label x={PX} y={130} center={false} start={p12 - 6} size={60} weight={900}>What we know</Label>
      <Chip x={PX} y={230} start={p12} color={GRN} soft size={54}>one pole: 12 m</Chip>
      <Chip x={PX} y={340} start={p4} color={GRN} soft size={54}>crossing: 4 m up</Chip>
      <Chip x={PX} y={490} start={pQ} color={VIO} size={54}>other pole: ?</Chip>
      <Chip x={PX} y={640} start={L2 + 10} color={C.amber} soft size={54}>gap between poles: not given</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1240} sz={44} />
    <ChoiceRow x={60} y={620} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const ON_WIRE1 = (g: G, u: number) => [g.X(u), g.gy - g.a + g.a * u] as const;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.35), s1 = at(scene, 1, 0.95), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const u = ease(f, s0, s1 - s0);
  return (
    <>
      <Fig {...TRUE} o2={0.2}>
        {(g) => {
          const [dx, dy] = ON_WIRE1(g, u);
          return (
            <>
              <PoleLabel g={g} which={1} start={0}>12</PoleLabel>
              <PoleLabel g={g} which={2} start={0} color={VIO} size={80}>?</PoleLabel>
              <Dot x={dx} y={dy} start={s0} end={L3} color={GRN} />
              <Dot x={g.cx} y={g.cy} start={at(scene, 2, 0.05)} color={GRN} ring />
              <Drop g={g} start={at(scene, 2, 0.2)} label="4" labelAt={at(scene, 2, 0.25)} />
              <Lit g={g} u0={2 / 3} u1={1} start={L4} color={GRN} />
              <Brace g={g} u0={2 / 3} u1={1} start={at(scene, 3, 0.45)} color={GRN} label="1/3" />
              <Brace g={g} u0={0} u1={2 / 3} start={at(scene, 4, 0.5)} color={VIO} label="2/3" />
            </>
          );
        }}
      </Fig>
      <Eq x={PX + 40} y={100} start={at(scene, 2, 0.5)} tex={T`\dfrac{4}{12} = \dfrac13`} size={84} />
      <Chip x={PX + 40} y={370} start={at(scene, 2, 0.8)} color={GRN} soft size={52}>1/3 of the height is left</Chip>
      <Chip x={PX + 40} y={480} start={at(scene, 3, 0.5)} color={GRN} size={52}>1/3 of the way is left</Chip>
      <Chip x={PX + 40} y={620} start={L5 + 6} color={VIO} size={52}>crossing: 2/3 across</Chip>
    </>
  );
};

// ---------- solution 1, second wire ----------
const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.3), s1 = at(scene, 0, 1), L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const u = ease(f, s0, s1 - s0);
  const bh = 84;
  return (
    <>
      <Fig {...TRUE}>
        {(g) => (
          <>
            <PoleLabel g={g} which={1} start={0}>12</PoleLabel>
            <PoleLabel g={g} which={2} start={0} end={L5} color={VIO} size={80}>?</PoleLabel>
            <PoleLabel g={g} which={2} start={L5} color={OK} size={80}>6</PoleLabel>
            <Dot x={g.X(u)} y={g.gy - g.b * u} start={s0} end={L2} color={VIO} />
            <Dot x={g.cx} y={g.cy} start={at(scene, 1, 0.05)} color={VIO} ring />
            <Drop g={g} start={at(scene, 1, 0.55)} label="4" labelAt={at(scene, 1, 0.65)} />
            <Brace g={g} u0={0} u1={2 / 3} start={at(scene, 1, 0.1)} color={VIO} label="2/3" />
          </>
        )}
      </Fig>
      <Win from={at(scene, 2, 0.1)}><Blocks x={PX} gy={700} bh={bh} n={3} fills={[at(scene, 2, 0.35), at(scene, 2, 0.5), L4 + 4]} lfills={[at(scene, 2, 0.8), at(scene, 2, 0.85)]} label="2" color={GRN} lx={PX + 125} /></Win>
      <Eq x={PX + 230} y={100} start={at(scene, 2, 0.1)} tex={T`\dfrac23 \text{ of the pole} = 4`} size={58} />
      <Eq x={PX + 230} y={280} start={at(scene, 2, 0.7)} end={L5} tex={T`\dfrac13 \text{ of the pole} = 2`} size={58} />
      <Eq x={PX + 230} y={440} start={at(scene, 3, 0.55)} end={L5} tex={T`2 + 2 + 2`} size={72} />
      <Eq x={PX + 230} y={440} start={L5 + 8} tex={T`2 + 2 + 2 = 6`} size={72} color={OK} />
      <Confetti x={1700} y={660} start={L5} seed={6} />
      <Badge x={1700} y={660} value="6" start={L5} />
      <Chip x={PX + 230} y={580} start={L5 + 14} color={OK} size={56}>Choice B</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const p = Math.min(1, Math.max(0, (f - L7) / (L8 - L7)));
  const gap = f < L7 ? 840 : f < L8 ? 840 - 150 * (1 - Math.cos(4 * Math.PI * p)) / 2 + 60 * Math.sin(2 * Math.PI * p) : 840;
  return (
    <>
      <Fig {...TRUE} gap={gap}>
        {(g) => (
          <>
            <PoleLabel g={g} which={1} start={0}>12</PoleLabel>
            <PoleLabel g={g} which={2} start={0} end={at(scene, 0, 0.55)} color={VIO} size={80}>?</PoleLabel>
            <PoleLabel g={g} which={2} start={at(scene, 0, 0.55)} color={VIO} size={80}>h</PoleLabel>
            <Brace g={g} u0={2 / 3} u1={1} start={at(scene, 1, 0.55)} end={L7} color={GRN} label="4/12" />
            <Brace g={g} u0={0} u1={2 / 3} start={at(scene, 2, 0.6)} end={L7} color={VIO} label="4/h" />
            <Drop g={g} start={L7} end={L8} label="4" labelAt={L7 + 4} />
            <Dot x={g.cx} y={g.cy} start={L7} color={C.ink} ring />
            {f >= L7 && <line x1={g.x0 - 40} y1={g.cy} x2={g.X(1) + 40} y2={g.cy} stroke={C.amber} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, L7, 10)} />}
          </>
        )}
      </Fig>
      <EqSplit x={PX} y={60} size={52} parts={[[T`\dfrac{4}{12} + \dfrac{4}{h}`, at(scene, 3, 0.15)], [T`= 1`, at(scene, 3, 0.8)]]} />
      <Eq x={PX} y={220} start={at(scene, 4, 0.05)} end={L6} tex={T`\dfrac13 + \dfrac4h = 1`} size={52} />
      <EqSplit x={PX} y={380} size={52} end={L6} parts={[[T`\dfrac4h = \dfrac23`, at(scene, 4, 0.35)], [T`= \dfrac46`, at(scene, 4, 0.68)]]} />
      <Eq x={PX} y={540} start={at(scene, 4, 0.88)} tex={T`h = 6`} size={64} color={OK} />
      <Eq x={PX} y={280} start={L6 + 20} tex={T`\dfrac{1}{12} + \dfrac{1}{h} = \dfrac{1}{4}`} size={60} color={VIO} />
      <Chip x={PX} y={690} start={L7 + 10} end={L8} color={C.amber} soft size={44}>gap changes, crossing stays at 4</Chip>
      <Chip x={PX} y={690} start={L8 + 10} color={GRN} size={46}>one equation for any two poles</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // height (px) of the other pole in each phase: 252 (the real one) → 336 (8 m) → 672 (16 m) → 378 (9 m)
  const b = f < L(3) ? 252 : f < L(3, 0.65) ? 252 + 84 * ease(f, L(3, 0.02), 14) : f < L(4) ? 336 + 336 * ease(f, L(3, 0.7), 16) : 672 - 294 * ease(f, L(4, 0.02), 16);
  const lab = f < L(3, 0.02) ? null : f < L(3, 0.7) ? '8' : f < L(4, 0.02) ? '16' : '9';
  const mark = (g: G) => [g.X(2 / 3), g.gy - 168] as const;
  return (
    <>
      <Fig {...TRUE} b={b}>
        {(g) => {
          const [mx, my] = mark(g);
          const wy = g.gy - g.b * (2 / 3);
          const show = f >= L(2);
          return (
            <>
              <PoleLabel g={g} which={1} start={0}>12</PoleLabel>
              {lab === null && <PoleLabel g={g} which={2} start={0} color={VIO} size={80}>?</PoleLabel>}
              {lab !== null && <PoleLabel g={g} which={2} start={L(3, 0.02)} color={RED} size={72}>{lab}</PoleLabel>}
              <Dot x={g.cx + (g.X(1) - g.cx) * ease(f, L(0, 0.4), L(0, 0.95) - L(0, 0.4))} y={g.cy + (g.gy - g.b - g.cy) * ease(f, L(0, 0.4), L(0, 0.95) - L(0, 0.4))} start={L(0, 0.3)} end={L(1)} color={RED} />
              {show && <line x1={mx} y1={g.gy} x2={mx} y2={my} stroke={C.ink} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, L(2), 10)} />}
              {show && <Dot x={mx} y={my} start={L(2, 0.3)} color={OK} ring />}
              <ST x={mx - 34} y={(g.gy + my) / 2 + 20} start={L(2, 0.3)} size={60} anchor="end" color={OK}>4</ST>
              <Brace g={g} u0={0} u1={2 / 3} start={L(2, 0.1)} color={VIO} label="2/3" />
              {f >= L(3, 0.2) && <Dot x={mx} y={wy} start={L(3, 0.2)} color={RED} />}
              {f >= L(4, 0.25) && <ST x={mx - 36} y={wy - 22} start={L(4, 0.25)} size={56} color={RED} anchor="end">6</ST>}
            </>
          );
        }}
      </Fig>
      <Chip x={PX} y={150} start={L(0, 0.3)} end={L(1)} color={RED} soft size={50}>A: 4 = the crossing's height</Chip>
      <Eq x={PX} y={150} start={L(1, 0.25)} end={L(2)} tex={T`C:\; 12 - 4 = 8`} size={64} color={RED} />
      <Eq x={PX} y={260} start={L(1, 0.62)} end={L(2)} tex={T`E:\; 12 + 4 = 16`} size={64} color={RED} />
      <Chip x={PX} y={150} start={L(2, 0.1)} end={L(3)} color={GRN} soft size={50}>2/3 across: wire 1 is 4 m up</Chip>
      <Chip x={PX} y={260} start={L(2, 0.65)} end={L(3)} color={VIO} soft size={50}>wire 2 must be 4 m up too</Chip>
      <Eq x={PX} y={150} start={L(3, 0.2)} end={L(4)} tex={T`\dfrac23 \text{ of } 8 > 5`} size={60} color={RED} />
      <Chip x={PX} y={320} start={L(3, 0.72)} end={L(4)} color={RED} soft size={50}>16 is even higher</Chip>
      <Eq x={PX} y={150} start={L(4, 0.3)} tex={T`D:\; \dfrac23 \text{ of } 9 = 6`} size={60} color={RED} />
      <Eq x={PX} y={310} start={L(4, 0.7)} tex={T`6 \neq 4`} size={72} color={RED} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t15 = at(scene, 0, 0.3), tW = at(scene, 0, 0.65), t6 = at(scene, 1, 0.5), tQ = at(scene, 2, 0.3);
  return (
    <>
      <Fig {...VOFF} p1={ease(f, tW, 36)} p2={ease(f, tW + 6, 36)}>
        {(g) => (
          <>
            <PoleLabel g={g} which={1} start={t15}>15</PoleLabel>
            <Drop g={g} start={t6 - 6} label="6" labelAt={t6} />
            <PoleLabel g={g} which={2} start={tQ} color={VIO} size={80}>?</PoleLabel>
          </>
        )}
      </Fig>
      <QCard x={PX} y={120} w={840} sz={42} variant m={[t15, t6, tQ]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={46} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L6 = L(5), L5 = L(4), bh = 72;
  return (
    <>
      <Fig {...VTRUE}>
        {(g) => (
          <>
            <PoleLabel g={g} which={1} start={0}>15</PoleLabel>
            <PoleLabel g={g} which={2} start={0} end={L5} color={VIO} size={80}>?</PoleLabel>
            <PoleLabel g={g} which={2} start={L5} color={OK} size={80}>10</PoleLabel>
            <Drop g={g} start={0} label="6" labelAt={0} />
            <Brace g={g} u0={0.6} u1={1} start={L(0, 0.75)} color={GRN} label="2/5" />
            <Brace g={g} u0={0} u1={0.6} start={L(1, 0.5)} color={VIO} label="3/5" />
          </>
        )}
      </Fig>
      <Win to={L6}>
        <Eq x={PX + 230} y={40} start={L(0, 0.4)} tex={T`\dfrac{6}{15} = \dfrac25`} size={50} />
        <Eq x={PX + 230} y={195} start={L(1, 0.45)} tex={T`\dfrac35 \text{ of the way}`} size={50} />
        <Eq x={PX + 230} y={350} start={L(2, 0.5)} tex={T`\dfrac35 \text{ of the pole} = 6`} size={50} />
        <Eq x={PX + 230} y={505} start={L5 + 8} tex={T`2 \times 5 = 10`} size={56} color={OK} />
        <Win from={L(3)}><Blocks x={PX} gy={700} bh={bh} n={5} fills={[0.1, 0.22, 0.34, 0.46, 0.58].map((t) => L(3, t))} label="2" color={GRN} lx={PX + 125} /></Win>
      </Win>
      <Confetti x={1740} y={640} start={L5} seed={10} />
      <Badge x={1740} y={640} value="10" start={L5} />
      <Eq x={PX} y={250} start={L6 + 10} tex={T`\dfrac{1}{15} + \dfrac{1}{10} = \dfrac{5}{30} = \dfrac{1}{6}`} size={60} />
      <Chip x={PX} y={440} start={L6 + 30} color={OK} soft size={52}>it works!</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.25), s1 = at(scene, 0, 0.95), L2 = at(scene, 1), L3 = at(scene, 2);
  const u = ease(f, s0, s1 - s0);
  return (
    <>
      <Fig {...TRUE}>
        {(g) => (
          <>
            <PoleLabel g={g} which={1} start={0}>12</PoleLabel>
            <PoleLabel g={g} which={2} start={0} color={OK} size={72}>6</PoleLabel>
            <Dot x={g.X(u)} y={g.gy - g.a + g.a * u} start={s0} end={L2} color={GRN} />
            <Dot x={g.cx} y={g.cy} start={at(scene, 1, 0.35)} color={VIO} ring />
          </>
        )}
      </Fig>
      <Label x={PX} y={130} center={false} start={at(scene, 0, 0.4)} end={L2} size={58} weight={900} w={820}>A straight wire climbs evenly</Label>
      <Chip x={PX} y={290} start={at(scene, 0, 0.7)} end={L2} color={GRN} soft size={52}>height tells how far along</Chip>
      <Chip x={PX} y={150} start={L2 + 4} color={GRN} size={54}>the wire you know</Chip>
      <Label x={PX + 120} y={250} center={false} start={L2 + 10} size={64} color={C.muted}>↓</Label>
      <Chip x={PX} y={350} start={at(scene, 1, 0.35)} color={VIO} soft size={54}>the crossing</Chip>
      <Label x={PX + 120} y={450} center={false} start={at(scene, 1, 0.4)} size={64} color={C.muted}>↓</Label>
      <Chip x={PX} y={550} start={at(scene, 1, 0.7)} color={OK} size={54}>the missing pole</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol1-second': Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale poles and crossed wires with 12, 4 and a big "?". No answer, no fractions.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Hidden', <span key="u" style={{ color: RED }}>Height?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Fig x0={90} gy={540} a={400} b={320} gap={450} w={640} h={600}>
        {(g) => (
          <>
            <Drop g={g} start={-60} label="4" labelAt={-60} />
            <PoleLabel g={g} which={1} start={-60} size={96}>12</PoleLabel>
            <PoleLabel g={g} which={2} start={-60} color={VIO} size={150}>?</PoleLabel>
          </>
        )}
      </Fig>
    </div>
  </ThumbFrame>
);

export type { Scene };
void CL;

void EqSplit;
void Strike;
void Card;
