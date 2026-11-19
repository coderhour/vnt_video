import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-lamp-posts-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up, metres) ----------
type M = (x: number, y: number) => Pt;
const mP: M = (x, y) => [520 + 14 * x, 372 - 14 * y]; // Figure P: 1 m = 14 px
const mV: M = (x, y) => [520 + 28 * x, 568 - 28 * y]; // Figure V: 1 m = 28 px
const RING_C: Pt = [520, 470];
const RING_R = 350;

type Cfg = { A: Pt; B: Pt; C: Pt; M: Pt; O: Pt; D: Pt; labs: [string, string, string]; l1: Pt; l2: Pt; l3: Pt };
const CP: Cfg = { A: mP(0, 18), B: mP(-24, 0), C: mP(24, 0), M: mP(0, 0), O: mP(0, -7), D: mP(0, -32), labs: ['30', '30', '48'], l1: [332, 219], l2: [708, 219], l3: [690, 335] };
const CV: Cfg = { A: mV(0, 16), B: mV(-12, 0), C: mV(12, 0), M: mV(0, 0), O: mV(0, 3.5), D: mV(0, -9), labs: ['20', '20', '24'], l1: [320, 320], l2: [720, 320], l3: [690, 531] };

const SAND = '#d9cbb0';
const LAMP = '#f5b50a';
const BLUE = '#2f80ed';
const AMBER = C.amber;
const GREEN = C.primary; // half base
const OK = C.green; // radius / answer
const VIO = C.violet;
const RED = C.red;
const GREY = '#9aa0ab';
const PX = 940; // right panel x

const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};
const seen = (f: number, a: number, b = 1e9, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const polyPath = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;

/** A value that glides to each key's value, starting at the key's frame (glide `dur`), holding in between. */
const steps = (f: number, start: number, keys: [number, number][], dur = 14) => {
  let v = start;
  for (const [kf, kv] of keys) {
    v = v + (kv - v) * ease(f, kf, dur);
  }
  return v;
};

// ---------- drawing pieces ----------
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number; dashed?: boolean }> = ({ a, b, color, width = 9, progress = 1, opacity = 1, dashed }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '14 12' : undefined} />
  );

const Dot: React.FC<{ p: Pt; r?: number; color: string; opacity?: number }> = ({ p, r = 12, color, opacity = 1 }) => (opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} />);

const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; size?: number; color?: string; width?: number; opacity?: number }> = ({ p, a, b, size = 30, color = C.ink, width = 5, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const un = (q: Pt): Pt => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const u = un(a);
  const v = un(b);
  const P1 = [p[0] + size * u[0], p[1] + size * u[1]];
  const P2 = [p[0] + size * (u[0] + v[0]), p[1] + size * (u[1] + v[1])];
  const P3 = [p[0] + size * v[0], p[1] + size * v[1]];
  return <path d={`M ${P1.join(' ')} L ${P2.join(' ')} L ${P3.join(' ')}`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" opacity={opacity} />;
};

/** Small tick across the middle of a segment (equal-length marks). */
const Tick: React.FC<{ a: Pt; b: Pt; t?: number; color?: string; opacity?: number; len?: number }> = ({ a, b, t = 0.5, color = C.ink, opacity = 1, len = 16 }) => {
  if (opacity <= 0) return null;
  const p = lerp(a, b, t);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const nx = -dy / l;
  const ny = dx / l;
  return <line x1={p[0] - nx * len} y1={p[1] - ny * len} x2={p[0] + nx * len} y2={p[1] + ny * len} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={opacity} />;
};

const Lamp: React.FC<{ p: Pt; on: number; k?: number; bump?: number }> = ({ p, on, k = 1, bump = 0 }) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={(36 + 10 * bump) * k} fill={LAMP} opacity={0.3 * on} />
    <circle cx={p[0]} cy={p[1]} r={(16 + 4 * bump) * k} fill={on > 0.5 ? LAMP : GREY} />
    <circle cx={p[0]} cy={p[1]} r={6 * k} fill={C.ink} />
  </g>
);

type FigProps = {
  cfg?: Cfg;
  lamp?: [number, number, number];
  lampBump?: [number, number, number];
  ringPulse?: number;
  ringGlow?: number;
  sidesOn?: number;
  sidePulse?: number;
  baseOn?: number; // opacity of the full-base label (faded while the half-base label shows)
  k?: number; // stroke / text scale (thumbnail)
  noLabels?: boolean;
  children?: React.ReactNode;
};

/** Ring path + triangle + side labels + lamp posts, with overlay children between the triangle and the lamps. */
const FigContent: React.FC<FigProps> = ({ cfg = CP, lamp = [1, 1, 1], lampBump = [0, 0, 0], ringPulse = 0, ringGlow = 0, sidesOn = 1, sidePulse = 0, baseOn = 1, k = 1, noLabels, children }) => {
  const tri = [cfg.A, cfg.B, cfg.C];
  const ls = (48 + 12 * sidePulse) * k;
  const base = cfg.l3;
  return (
    <g>
      <circle cx={RING_C[0]} cy={RING_C[1]} r={RING_R} fill="none" stroke={ringPulse > 0 ? '#e8b24a' : SAND} strokeWidth={(14 + 8 * ringPulse) * k} />
      <circle cx={RING_C[0]} cy={RING_C[1]} r={RING_R} fill="none" stroke={C.ink} strokeWidth={2 * k} opacity={0.6} />
      {ringGlow > 0 && <circle cx={RING_C[0]} cy={RING_C[1]} r={RING_R} fill="none" stroke={OK} strokeWidth={22 * k} opacity={0.75 * ringGlow} />}
      <path d={polyPath(tri)} fill={C.card} fillOpacity={0.55} stroke={C.ink} strokeWidth={4 * k} strokeLinejoin="round" />
      {children}
      <Lamp p={cfg.A} on={lamp[0]} k={k} bump={lampBump[0]} />
      <Lamp p={cfg.B} on={lamp[1]} k={k} bump={lampBump[1]} />
      <Lamp p={cfg.C} on={lamp[2]} k={k} bump={lampBump[2]} />
      {!noLabels && (
        <>
          <Lab p={cfg.l1} text={cfg.labs[0]} size={ls} opacity={sidesOn} />
          <Lab p={cfg.l2} text={cfg.labs[1]} size={ls} opacity={sidesOn} />
          <Lab p={base} text={cfg.labs[2]} size={ls} opacity={sidesOn * baseOn} />
        </>
      )}
    </g>
  );
};

const Fig: React.FC<FigProps> = (p) => (
  <Stage>
    <FigContent {...p} />
  </Stage>
);

/** Vertex letters. A sits to the right of its post (the chapter pill is above), M below-left of the base. */
const Letters: React.FC<{ cfg?: Cfg; a?: number; b?: number; c?: number; m?: number; o?: number; d?: number; mColor?: string }> = ({ cfg = CP, a = 0, b = 0, c = 0, m = 0, o = 0, d = 0, mColor = C.ink }) => (
  <>
    <Lab p={[cfg.A[0] + 62, cfg.A[1] + 14]} text="A" opacity={a} />
    <Lab p={[cfg.B[0] - 44, cfg.B[1]]} text="B" opacity={b} />
    <Lab p={[cfg.C[0] + 44, cfg.C[1]]} text="C" opacity={c} />
    <Lab p={[cfg.M[0] - 46, cfg.M[1] + 30]} text="M" opacity={m} color={mColor} />
    <Lab p={[cfg.O[0] + 38, cfg.O[1] + 12]} text="O" opacity={o} color={VIO} />
    <Lab p={[cfg.D[0] + 44, cfg.D[1] - 26]} text="D" opacity={d} color={BLUE} />
  </>
);

// ---------- panel pieces ----------
const PT: React.FC<{ x?: number; y: number; w?: number; size?: number; color?: string; start: number; end?: number; weight?: number; children: React.ReactNode }> = ({ x = PX, y, w = 900, size = 52, color = C.ink, start, end = 1e9, weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, end = 1e9, x = PX, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, end = 1e9, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; end?: number; children: React.ReactNode }> = ({ x, y, start, color, end = 1e9, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${color}`, borderRadius: 18, padding: '2px 22px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      {children}
    </div>
  );
};

/** AM = 18, MB = 24 chips kept at the top of the panel through Solution 1. */
const TopChips: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Chip x={PX} y={150} start={start} color={AMBER}>
      <Tex tex="AM = 18" size={52} color={AMBER} />
    </Chip>
    <Chip x={PX + 340} y={150} start={start + 4} color={GREEN}>
      <Tex tex="MB = 24" size={52} color={GREEN} />
    </Chip>
  </>
);

const CHOICES = ['15', '18', '24', '25', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; good?: number; strike?: (i: number) => number; hl?: number; opacity?: number }> = ({ x, y, start = () => 0, good = 0, strike = () => 0, hl = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity }}>
      {CHOICES.map((c, i) => {
        const g = i === 3 ? good : 0;
        const st = strike(i);
        return (
          <div
            key={c}
            style={{
              ...fadeUp(f, start(i), 10),
              position: 'relative',
              background: g > 0.05 ? 'rgba(33,196,93,0.2)' : C.card,
              border: `4px solid ${g > 0.05 ? OK : st > 0.05 ? RED : 'transparent'}`,
              borderRadius: 18,
              padding: '8px 22px',
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              transform: `scale(${1 + 0.1 * (i === 3 ? hl : 0)})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: 32, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} color={st > 0.05 ? RED : C.ink} />
            {st > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 6, background: RED, borderRadius: 3, transform: `scaleX(${st})`, transformOrigin: 'left' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const lampsAt = (f: number, a: number, b: number, c: number): [number, number, number] => [ease(f, a, 8), ease(f, b, 8), ease(f, c, 8)];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = lampsAt(f, at(scene, 0, 0.2), at(scene, 0, 0.32), at(scene, 0, 0.44));
  const q = ease(f, at(scene, 0, 0.8), 14);
  return (
    <>
      <Fig lamp={l} ringPulse={pulse(f, at(scene, 0, 0.55), 36)}>
        <Lab p={[520, 285]} text="?" size={190} color={VIO} opacity={0.75 * q} />
      </Fig>
      <PT x={PX} y={340} w={900} size={100} weight={900} start={at(scene, 0, 0.25)}>
        Where's the <span style={{ color: VIO }}>center</span>?
      </PT>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = 1 - ease(f, at(scene, 0, 0.5), 14);
  return (
    <>
      <Fig sidePulse={pulse(f, at(scene, 0, 0.3), 40)} ringPulse={pulse(f, at(scene, 1, 0.2), 40)}>
        <Lab p={[520, 285]} text="?" size={190} color={VIO} opacity={0.75 * q} />
      </Fig>
      <div style={{ position: 'absolute', left: PX, top: 170, width: 940, background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        Three lamp posts stand at the corners of a triangle with sides 30, 30 and 48 meters. A circular path passes through all three posts. What is the radius of the circle, in meters?
      </div>
      <ChoiceRow x={PX} y={560} start={(i) => 6 + i * 3} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Q: Pt = [520, 270];
  const on = ease(f, at(scene, 0, 0.5), 12);
  const spokes = [CP.A, CP.B, CP.C];
  return (
    <>
      <Fig>
        <Lab p={[Q[0], Q[1] + 15]} text="?" size={190} color={VIO} opacity={0.45 * ease(f, 0, 10)} />
        {spokes.map((p, i) => (
          <g key={i}>
            <Seg a={Q} b={p} color={GREY} width={6} dashed progress={ease(f, at(scene, 0, 0.3 + i * 0.1), 14)} opacity={0.9} />
          </g>
        ))}
        {spokes.map((p, i) => {
          const m = lerp(Q, p, i === 0 ? 0.6 : 0.82); // base spokes: marker further out, clear of the "48" label
          return (
            <g key={`t${i}`} opacity={on}>
              <circle cx={m[0]} cy={m[1]} r={22} fill={C.card} stroke={GREY} strokeWidth={4} />
              <Lab p={m} text="=" size={34} color={GREY} />
            </g>
          );
        })}
      </Fig>
      <PT y={250} start={at(scene, 0, 0.45)}>
        same distance from each post
      </PT>
      <Eq y={380} start={at(scene, 0, 0.8)} tex="\text{radius} = \,?" color={VIO} />
    </>
  );
};

const makePause = (cfg: Cfg, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig cfg={cfg} />
      <Countdown scene={scene} seconds={5} x={1400} y={withChoices ? 440 : 520} tick={TICK} />
      {withChoices && <ChoiceRow x={PX} y={690} opacity={ease(f, 4, 10)} />}
    </>
  );
};

// ----- Solution 1 -----

const Sol1Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const aOn = ease(f, t(0, 0.2), 8);
  const bOn = ease(f, t(0, 0.45), 8);
  const cOn = ease(f, t(0, 0.65), 8);
  const bump = pulse(f, t(1, 0.35), 30);
  const lineP = ease(f, t(2, 0.45), 40);
  const top: Pt = [520, 108];
  const bot: Pt = [520, 832];
  const dots: { y: number; a: number; b: number }[] = [
    { y: 180, a: t(2, 0.55), b: t(2, 0.78) },
    { y: 630, a: t(2, 0.78), b: t(3, 0.1) },
  ];
  const boxOn = ease(f, t(2, 0.55), 10);
  const tk = ease(f, t(2, 0.15), 10);
  return (
    <>
      <Fig lamp={[1, 1, 1]} lampBump={[pulse(f, t(3, 0.3), 30), bump, bump]}>
        <Seg a={top} b={bot} color={VIO} width={7} dashed progress={lineP} />
        <Tick a={CP.B} b={CP.M} color={C.ink} opacity={tk} />
        <Tick a={CP.M} b={CP.C} color={C.ink} opacity={tk} />
        <Dot p={CP.M} r={9} color={C.ink} opacity={tk} />
        <RightMark p={CP.M} a={CP.A} b={CP.C} color={VIO} opacity={boxOn} />
        {dots.map((d, i) => {
          const o = seen(f, d.a, d.b);
          const P: Pt = [520, d.y];
          return (
            <g key={i}>
              <Seg a={P} b={CP.B} color={GREY} width={6} opacity={o} />
              <Seg a={P} b={CP.C} color={GREY} width={6} opacity={o} />
              <Tick a={P} b={CP.B} color={GREY} opacity={o} />
              <Tick a={P} b={CP.C} color={GREY} opacity={o} />
              <Dot p={P} r={13} color={VIO} opacity={o} />
            </g>
          );
        })}
        <Letters a={aOn} b={bOn} c={cOn} />
      </Fig>
      <PT y={250} start={t(1, 0.35)}>
        same distance from B and C?
      </PT>
      <PT y={380} w={880} start={t(2, 0.2)}>
        cut B C in half, at a right angle
      </PT>
      <PT y={560} color={VIO} start={t(3, 0.3)}>
        the center is on this line
      </PT>
    </>
  );
};

const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const mB: Pt = [352, 335];
  return (
    <>
      <Fig baseOn={1 - ease(f, t(0, 0.35), 10)}>
        <Seg a={CP.A} b={CP.M} color={VIO} width={5} dashed opacity={0.5} />
        <path d={polyPath([CP.A, CP.M, CP.B])} fill={C.primary} fillOpacity={0.14 * ease(f, t(1, 0.1), 14)} />
        <Seg a={CP.M} b={CP.B} color={GREEN} width={11} progress={ease(f, t(0, 0.4), 16)} />
        <Seg a={CP.A} b={CP.B} color={C.ink} width={10} opacity={0.9 * ease(f, t(1, 0.45), 12)} />
        <RightMark p={CP.M} a={CP.A} b={CP.B} opacity={ease(f, t(1, 0.1), 10)} />
        <Seg a={CP.M} b={CP.A} color={AMBER} width={11} progress={ease(f, t(3, 0.6), 20)} />
        <Letters a={1} b={1} c={1} m={ease(f, t(0, 0.25), 10)} />
        <Lab p={mB} text="24" color={GREEN} opacity={ease(f, t(0, 0.5), 10)} />
        <Lab p={[470, 250]} text="18" color={AMBER} opacity={ease(f, t(3, 0.85), 10)} />
      </Fig>
      <Eq y={250} start={t(0, 0.4)} tex="48 \div 2 = 24" color={GREEN} />
      <Eq y={350} start={t(2, 0.2)} tex="30^2 = 900" />
      <Eq y={450} start={t(2, 0.55)} tex="24^2 = 576" />
      <Eq y={560} start={t(3, 0.3)} tex="900 - 576 = 324 = 18 \times 18" />
    </>
  );
};

const gapOf = (y: number) => Math.hypot(24, y) - (18 - y);

const Sol1Where: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const y = steps(f, 0, [
    [t(1, 0.03), 6],
    [t(1, 0.12), 12],
    [t(1, 0.26), 0],
    [t(1, 0.4), -3],
    [t(1, 0.58), -5],
  ]);
  const P: Pt = [520, 372 - 14 * y];
  const dotOn = ease(f, t(0, 0.1), 10);
  const bar = ease(f, t(1, 0.3), 12);
  const below = Math.min(1, Math.max(0, -y)); // test point is under M: its distance to A runs through the amber AM
  return (
    <>
      <Fig baseOn={0}>
        <Seg a={P} b={CP.A} color={GREY} width={6} opacity={ease(f, t(0, 0.8), 10)} />
        <Seg a={P} b={CP.B} color={GREY} width={6} opacity={ease(f, t(0, 0.8), 10)} />
        <Seg a={CP.M} b={CP.A} color={AMBER} width={11} />
        <Seg a={CP.M} b={CP.B} color={GREEN} width={11} />
        <Seg a={CP.M} b={P} color={AMBER} width={11} opacity={below} />
        <Dot p={P} r={14} color={GREY} opacity={dotOn} />
        <Letters a={1} b={1} c={1} m={1} />
        <Lab p={[352, 335]} text="24" color={GREEN} />
        <Lab p={[470, 250]} text="18" color={AMBER} />
      </Fig>
      <TopChips start={0} />
      <Eq y={270} start={t(0, 0.55)} tex="18 \ne 24" color={RED} />
      <Tag x={PX} y={390} color={RED} start={t(1, 0.02)} end={t(1, 0.3)}>
        above M, B is farther
      </Tag>
      <Tag x={PX} y={390} color={VIO} start={t(1, 0.7)} size={46}>
        they meet BELOW the base!
      </Tag>
      {bar > 0 && (
        <div style={{ position: 'absolute', left: PX, top: 510, opacity: bar, display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: RED, width: 300 }}>gap: B − A</div>
          <div style={{ height: 34, width: Math.max(0, gapOf(y)) * 28, background: RED, borderRadius: 17 }} />
        </div>
      )}
    </>
  );
};

const OA_TEX = 'OA = \\textcolor{#f59f0a}{18} + \\textcolor{#7b61ff}{d}';

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const O = CP.O;
  const M0 = CP.M;
  const oOn = ease(f, t(0, 0.2), 14);
  const dTo7 = ease(f, t(5, 0.5), 10);
  const ok = ease(f, t(6, 0.45), 14); // OA turns green
  const okB = ease(f, t(7, 0.15), 14); // OB turns green
  const glow = pulse(f, t(6, 0.55), 60);
  const sq = ease(f, t(3, 0.1), 14) * (1 - ease(f, t(4, 0.0), 10));
  const rowsGone = ease(f, t(6, 0.0), 10);
  const aW = 160;
  const dW = 100;
  const sx = PX;
  const sy = 505;
  return (
    <>
      <Fig ringGlow={glow} baseOn={0}>
        <path d={polyPath([O, M0, CP.B])} fill={VIO} fillOpacity={0.13 * ease(f, t(1, 0.2), 14)} />
        <Seg a={CP.A} b={M0} color={AMBER} width={11} />
        <Seg a={M0} b={CP.B} color={GREEN} width={11} />
        <Seg a={M0} b={O} color={VIO} width={11} progress={oOn} />
        <Seg a={CP.B} b={O} color={C.ink} width={8} progress={ease(f, t(1, 0.35), 16)} />
        <RightMark p={M0} a={O} b={CP.B} opacity={ease(f, t(1, 0.3), 10)} />
        <Seg a={CP.A} b={O} color={OK} width={12} opacity={ok} />
        <Seg a={CP.B} b={O} color={OK} width={12} opacity={okB} />
        <Dot p={O} r={14} color={VIO} opacity={oOn} />
        <Letters a={1} b={1} c={1} m={1} o={oOn} />
        <Lab p={[352, 335]} text="24" color={GREEN} />
        <Lab p={[470, 250]} text="18" color={AMBER} opacity={1 - ok} />
        <Lab p={[462, 310]} text="25" color={OK} opacity={ok} />
        <Lab p={[558, 424]} text="d" color={VIO} opacity={ease(f, t(0, 0.4), 10) * (1 - dTo7)} />
        <Lab p={[558, 424]} text="7" color={VIO} opacity={dTo7} />
        <Lab p={[322, 456]} text="OB" color={C.ink} size={44} opacity={ease(f, t(1, 0.45), 10) * (1 - okB)} />
        <Lab p={[322, 456]} text="25" color={OK} opacity={okB} />
      </Fig>
      <TopChips start={0} />
      <Eq y={260} start={t(0, 0.5)} end={t(6, 0)} tex={OA_TEX} />
      <Eq y={360} start={t(2, 0.55)} end={t(3, 0.5)} tex="(18 + d)^2 = d^2 + 24^2" />
      <Eq y={360} start={t(3, 0.55)} end={t(4, 0)} tex="d^2 + 2 \times 18d + 324 = d^2 + 24^2" />
      <Eq y={360} start={t(4, 0.0)} end={t(6, 0)} tex="\textcolor{#ef4343}{\cancel{d^2}} + 2 \times 18d + 324 = \textcolor{#ef4343}{\cancel{d^2}} + 576" />
      <Eq y={460} start={t(4, 0.7)} end={t(6, 0)} tex="36d + 324 = 576" />
      <Eq y={560} start={t(5, 0.05)} end={t(6, 0)} tex="36d = 252" />
      <Eq y={650} start={t(5, 0.45)} end={t(6, 0)} tex="d = 7" color={VIO} />
      <Tag x={PX + 480} y={650} color={VIO} start={t(5, 0.75)} end={t(6, 0)} size={42}>
        7 m below the base
      </Tag>
      {rowsGone >= 0 && (
        <Eq y={360} start={t(6, 0.15)} tex="r = \textcolor{#f59f0a}{18} + \textcolor{#7b61ff}{7} = \textcolor{#21c45d}{25}" />
      )}
      <Eq y={480} start={t(7, 0.45)} tex="7^2 + 24^2 = 49 + 576" />
      <Eq y={570} start={t(7, 0.7)} tex="= 625 = 25^2" color={OK} />
      {sq > 0 && (
        <div style={{ opacity: sq }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
            <rect x={sx} y={sy} width={aW} height={aW} fill={AMBER} fillOpacity={0.2} stroke={C.ink} strokeWidth={4} />
            <rect x={sx + aW} y={sy} width={dW} height={aW} fill={VIO} fillOpacity={0.12} stroke={C.ink} strokeWidth={4} />
            <rect x={sx} y={sy + aW} width={aW} height={dW} fill={VIO} fillOpacity={0.12} stroke={C.ink} strokeWidth={4} />
            <rect x={sx + aW} y={sy + aW} width={dW} height={dW} fill={VIO} fillOpacity={0.28} stroke={C.ink} strokeWidth={4} />
            <Lab p={[sx + aW / 2, sy + aW / 2]} text="324" color={C.ink} size={48} />
            <Lab p={[sx + aW + dW / 2, sy + aW / 2]} text="18d" color={C.ink} size={44} />
            <Lab p={[sx + aW / 2, sy + aW + dW / 2]} text="18d" color={C.ink} size={44} />
            <Lab p={[sx + aW + dW / 2, sy + aW + dW / 2]} text="d²" color={C.ink} size={48} />
            <Lab p={[sx - 38, sy + aW / 2]} text="18" color={AMBER} size={44} />
            <Lab p={[sx - 38, sy + aW + dW / 2]} text="d" color={VIO} size={44} />
            <Lab p={[sx + aW / 2, sy - 28]} text="18" color={AMBER} size={44} />
            <Lab p={[sx + aW + dW / 2, sy - 28]} text="d" color={VIO} size={44} />
          </svg>
        </div>
      )}
      <ChoiceRow x={PX} y={770} good={ease(f, t(6, 0.5), 12)} hl={pulse(f, t(6, 0.55), 40)} opacity={ease(f, t(6, 0.3), 12)} />
      <Confetti x={1700} y={380} start={t(6, 0.92)} seed={5} />
      <Badge x={1700} y={380} value="25" start={t(6, 0.92)} />
    </>
  );
};

// ----- Solution 2 -----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const O = CP.O;
  const arc = (r: number): string => {
    const a1 = (90 * Math.PI) / 180;
    const a2 = Math.atan2(CP.B[1] - CP.A[1], CP.B[0] - CP.A[0]);
    const p1: Pt = [CP.A[0] + r * Math.cos(a1), CP.A[1] + r * Math.sin(a1)];
    const p2: Pt = [CP.A[0] + r * Math.cos(a2), CP.A[1] + r * Math.sin(a2)];
    return `M ${p1.join(' ')} A ${r} ${r} 0 0 1 ${p2.join(' ')}`;
  };
  const tri3 = ease(f, t(2, 0.25), 14);
  return (
    <>
      <Fig>
        <Seg a={CP.A} b={CP.M} color={VIO} width={6} dashed opacity={0.6 * (1 - ease(f, t(0, 0.2), 10)) + 0.0} />
        <path d={polyPath([CP.A, CP.B, CP.M])} fill={AMBER} fillOpacity={0.2 * ease(f, t(4, 0.1), 14)} />
        <path d={polyPath([CP.A, CP.B, CP.D])} fill={BLUE} fillOpacity={0.1 * tri3} />
        <Seg a={CP.A} b={CP.D} color={BLUE} width={10} progress={ease(f, t(0, 0.3), 40)} />
        <Seg a={CP.B} b={CP.D} color={BLUE} width={10} progress={ease(f, t(2, 0.3), 18)} />
        <Seg a={CP.A} b={CP.B} color={BLUE} width={10} opacity={tri3} />
        <RightMark p={CP.B} a={CP.A} b={CP.D} color={BLUE} width={6} size={34} opacity={ease(f, t(3, 0.45), 10)} />
        <path d={arc(80)} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" opacity={ease(f, t(4, 0.5), 12)} />
        <Dot p={O} r={13} color={VIO} />
        <Letters a={1} b={1} c={1} m={1} o={1} d={ease(f, t(1, 0.1), 10)} />
        <Lab p={[462, 250]} text="18" color={AMBER} opacity={ease(f, t(5, 0.5), 10)} />
        <Lab p={[470, 690]} text="50" color={BLUE} opacity={ease(f, t(7, 0.3), 10)} />
      </Fig>
      <Eq y={230} start={t(1, 0.55)} end={t(5, 0)} tex="AD = 2r" color={BLUE} />
      <PT y={380} w={900} size={48} color={BLUE} start={t(2, 0.3)} end={t(5, 0)}>
        a triangle on a diameter has a right angle
      </PT>
      <Eq y={230} start={t(5, 0.35)} end={t(7, 0)} tex="\dfrac{AM}{AB} = \dfrac{18}{30} = \dfrac{3}{5}" />
      <Eq y={400} start={t(6, 0.1)} end={t(7, 0)} tex="\dfrac{AB}{AD} = \dfrac{3}{5}" color={BLUE} />
      <Eq y={550} start={t(6, 0.55)} end={t(7, 0)} tex="30 = \dfrac{3}{5}\,AD" color={BLUE} />
      <Eq y={230} start={t(7, 0.12)} tex="\dfrac{1}{5}\,AD = 10" />
      <Eq y={370} start={t(7, 0.4)} tex="AD = 5 \times 10 = 50" color={BLUE} />
      <Eq y={470} start={t(7, 0.65)} tex="r = 50 \div 2 = 25" color={OK} />
      <Check x={PX} y={590} start={t(7, 0.85)}>
        25 again!
      </Check>
      <Tag x={PX} y={720} color={VIO} start={t(8, 0.45)} size={42}>
        know the height? one ratio
      </Tag>
    </>
  );
};

// ----- Traps -----

const CHORD_LEN = 12;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const a0 = (100 * Math.PI) / 180;
  const ang = a0 * (1 - ease(f, t(0, 0.3), 70));
  const end: Pt = [RING_C[0] + RING_R * Math.sin(ang), RING_C[1] + RING_R * Math.cos(ang)];
  const toD = ease(f, t(0, 0.3), 70);
  const chordOn = seen(f, t(0, 0.15), t(1, 0.0));
  const rawAB: Pt = lerp(CP.A, CP.B, 0.5);
  const clipId = 'stageclip';
  const cardY = (i: number) => 410 + i * 100;
  return (
    <>
      <Fig>
        <defs>
          <clipPath id={clipId}>
            <rect x={0} y={112} width={1920} height={760} />
          </clipPath>
        </defs>
        <Seg a={CP.A} b={end} color={toD > 0.98 ? BLUE : GREY} width={10} opacity={chordOn} />
        <Dot p={end} r={11} color={toD > 0.98 ? BLUE : GREY} opacity={chordOn} />
        <Seg a={CP.B} b={CP.C} color={RED} width={11} opacity={ease(f, t(1, 0.1), 12) * (1 - ease(f, t(2, 0.0), 12))} />
        <g clipPath={`url(#${clipId})`}>
          <circle cx={rawAB[0]} cy={rawAB[1]} r={210} fill={RED} fillOpacity={0.06 * seen(f, t(2, 0.35), t(3, 0.0))} stroke={RED} strokeWidth={7} opacity={seen(f, t(2, 0.35), t(3, 0.0))} />
        </g>
        <circle cx={CP.M[0]} cy={CP.M[1]} r={336} fill={RED} fillOpacity={0.05 * seen(f, t(4, 0.3), t(5, 0.0))} stroke={RED} strokeWidth={7} opacity={seen(f, t(4, 0.3), t(5, 0.0))} />
        <Seg a={CP.A} b={CP.B} color={RED} width={12} opacity={pulse(f, t(5, 0.3), 40) * 0.9} />
        <Seg a={CP.M} b={CP.A} color={AMBER} width={12} opacity={Math.max(pulse(f, t(3, 0.3), 40), seen(f, t(4, 0.55), t(5, 0.0)))} />
        <Letters a={1} b={1} c={1} m={ease(f, t(4, 0.4), 10)} />
        <Lab p={[470, 250]} text="18" color={AMBER} opacity={seen(f, t(4, 0.55), t(5, 0.0))} />
        <Lab p={[690, 412]} text="48" color={RED} opacity={0} />
      </Fig>
      <PT y={170} size={48} color={BLUE} start={t(0, 0.3)} end={t(1, 0.0)} w={880}>
        the longest line across is the diameter
      </PT>
      <Eq y={200} start={t(1, 0.25)} tex="\text{diameter} \ge 48" color={RED} />
      <Eq y={290} start={t(1, 0.65)} tex="r \ge 24" color={RED} />
      <TrapCard y={cardY(0)} start={t(2, 0.2)} strike={ease(f, t(3, 0.8), 12)} tex="A:\; 15 = 30 \div 2" />
      <TrapCard y={cardY(1)} start={t(3, 0.2)} strike={ease(f, t(3, 0.92), 12)} tex="B:\; 18 = AM" />
      <TrapCard y={cardY(2)} start={t(4, 0.2)} tex="C:\; 24" />
      <TrapCard y={cardY(3)} start={t(5, 0.2)} tex="E:\; 30 = AB" />
      <Tag x={1500} y={cardY(0) + 8} color={RED} start={t(2, 0.5)} size={40}>
        15 &lt; 24
      </Tag>
      <Tag x={1500} y={cardY(1) + 8} color={RED} start={t(3, 0.5)} size={40}>
        18 &lt; 24
      </Tag>
      <Tag x={1500} y={cardY(2) + 8} color={RED} start={t(4, 0.6)} size={40}>
        MA = 18 ≠ 24
      </Tag>
      <Tag x={1400} y={cardY(3) + 8} color={RED} start={t(5, 0.5)} size={36}>
        no post is the center
      </Tag>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; end?: number; strike?: number; tex: string }> = ({ y, start, end = 1e9, strike = 0, tex }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: PX, top: y, background: C.card, borderLeft: `10px solid ${RED}`, borderRadius: 18, padding: '6px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 10)) }}>
      <Tex tex={tex} size={56} color={strike > 0.05 ? RED : C.ink} />
      {strike > 0 && <div style={{ position: 'absolute', left: 14, right: 14, top: '50%', height: 6, background: RED, borderRadius: 3, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />}
    </div>
  );
};

// ----- Your turn -----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig cfg={CV} ringPulse={pulse(f, at(scene, 1, 0.3), 40)} sidePulse={pulse(f, at(scene, 0, 0.5), 40)} />
      <div style={{ position: 'absolute', left: PX, top: 220, width: 900, background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Triangle 20, 20, 24 m. Radius of the circle through all three posts?
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const oOn = ease(f, t(5, 0.08), 12);
  const mB: Pt = [352, 531];
  const dOn = ease(f, t(2, 0.35), 20);
  const rowsOut = t(2, 0.5);
  return (
    <>
      <Fig cfg={CV} baseOn={1 - ease(f, t(0, 0.4), 10)}>
        <path d={polyPath([CV.A, CV.M, CV.B])} fill={C.primary} fillOpacity={0.14 * ease(f, t(1, 0.0), 14)} />
        <Seg a={CV.M} b={CV.B} color={GREEN} width={11} progress={ease(f, t(0, 0.2), 14)} />
        <Seg a={CV.M} b={CV.A} color={AMBER} width={11} progress={ease(f, t(1, 0.55), 20)} />
        <Seg a={CV.A} b={CV.D} color={BLUE} width={9} progress={dOn} opacity={dOn > 0 ? 1 : 0} />
        <Seg a={CV.B} b={CV.D} color={BLUE} width={9} progress={dOn} />
        <RightMark p={CV.B} a={CV.A} b={CV.D} color={BLUE} width={6} size={34} opacity={ease(f, t(2, 0.7), 10)} />
        <Seg a={CV.A} b={CV.O} color={OK} width={11} opacity={ease(f, t(5, 0.18), 12)} />
        <Seg a={CV.M} b={CV.O} color={VIO} width={11} opacity={ease(f, t(5, 0.5), 12)} />
        <Dot p={CV.O} r={14} color={VIO} opacity={oOn} />
        <Letters cfg={CV} a={1} b={1} c={1} m={ease(f, t(0, 0.1), 10)} o={oOn} d={ease(f, t(2, 0.5), 10)} />
        <Lab p={mB} text="12" color={GREEN} opacity={ease(f, t(0, 0.5), 10)} />
        <Lab p={[470, 340]} text="16" color={AMBER} opacity={ease(f, t(1, 0.8), 10)} />
        <Lab p={[420, 700]} text="25" color={BLUE} opacity={ease(f, t(3, 0.8), 10)} />
        <Lab p={[590, 300]} text="12.5" color={OK} size={44} opacity={ease(f, t(5, 0.28), 10)} />
        <Lab p={[570, 590]} text="3.5" color={VIO} size={44} opacity={ease(f, t(5, 0.65), 10)} />
      </Fig>
      <Eq y={200} start={t(0, 0.2)} end={rowsOut} tex="24 \div 2 = 12" color={GREEN} />
      <Eq y={290} start={t(0, 0.55)} end={rowsOut} tex="20^2 = 400" />
      <Eq y={380} start={t(0, 0.85)} end={rowsOut} tex="12^2 = 144" />
      <Eq y={480} start={t(1, 0.35)} end={rowsOut} tex="400 - 144 = 256 = 16 \times 16" />
      <Eq y={200} start={t(2, 0.6)} end={t(3, 0.0)} tex="\dfrac{AM}{AB} = \dfrac{16}{20} = \dfrac{4}{5}" />
      <Eq y={200} start={t(3, 0.1)} end={t(4, 0.0)} tex="20 = \dfrac{4}{5}\,AD" color={BLUE} />
      <Eq y={320} start={t(3, 0.45)} end={t(4, 0.0)} tex="\dfrac{1}{5}\,AD = 5" />
      <Eq y={490} start={t(3, 0.75)} end={t(4, 0.0)} tex="AD = 25" color={BLUE} />
      <Eq y={230} start={t(4, 0.2)} tex="r = 25 \div 2 = 12.5" color={OK} />
      <Eq y={420} start={t(5, 0.55)} tex="16 - 12.5 = 3.5" color={VIO} />
      <Tag x={PX} y={540} color={VIO} start={t(5, 0.82)} size={40}>
        inside the triangle!
      </Tag>
      <Confetti x={1700} y={620} start={t(4, 0.92)} seed={9} />
      <Badge x={1700} y={620} value="12.5" start={t(4, 0.92)} size={84} />
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const O = CP.O;
  const slide = ease(f, t(1, 0.55), 70);
  const L3 = f >= t(1, 0.5);
  const oPos: Pt = L3 ? lerp(CP.M, O, slide) : O;
  const matched = !L3 || slide > 0.97;
  const spokeCol = matched ? OK : GREY;
  const AB_M = lerp(CP.A, CP.B, 0.5);
  const dir: Pt = [O[0] - AB_M[0], O[1] - AB_M[1]];
  const l2: number = ease(f, t(1, 0.3), 18);
  const l1 = ease(f, t(0, 0.0), 6);
  return (
    <>
      <Fig lamp={[1, 1, 1]} ringGlow={0}>
        <Seg a={[520, 108]} b={[520, 832]} color={VIO} width={7} dashed progress={ease(f, t(1, 0.05), 24)} />
        <RightMark p={CP.M} a={CP.A} b={CP.C} color={VIO} opacity={ease(f, t(1, 0.15), 10)} />
        <Seg a={[AB_M[0] - dir[0] * 0.45, AB_M[1] - dir[1] * 0.45]} b={[AB_M[0] + dir[0] * 1.45, AB_M[1] + dir[1] * 1.45]} color={VIO} width={5} dashed opacity={0.45 * l2} />
        <RightMark p={AB_M} a={CP.A} b={O} color={VIO} size={24} opacity={0.6 * l2} />
        {[CP.A, CP.B, CP.C].map((p, i) => (
          <Seg key={i} a={oPos} b={p} color={spokeCol} width={9} opacity={l1} />
        ))}
        <Dot p={oPos} r={15} color={VIO} opacity={l1} />
        <Letters a={1} b={1} c={1} />
        <Lab p={[oPos[0] + 40, oPos[1] + 10]} text="O" color={VIO} opacity={l1} />
      </Fig>
      <Tag x={PX} y={250} color={OK} start={t(0, 0.45)} end={t(1, 0.05)} size={46}>
        equally far from all three
      </Tag>
      <PT y={250} color={VIO} start={t(1, 0.1)} end={t(1, 0.5)} w={900}>
        on the line through the middle of a side, at a right angle
      </PT>
      <Tag x={PX} y={250} color={RED} start={t(1, 0.88)} size={46}>
        outside!
      </Tag>
      <SignOff start={t(2, 0.1)} text="Picture the circle!" />
    </>
  );
};

/** Answer badge like lib/ui Answer, with a font size that fits "12.5". */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 120 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {sc > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(CP, true),
  'sol1-line': Sol1Line,
  'sol1-height': Sol1Height,
  'sol1-where': Sol1Where,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(CV, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): ring path, triangle, three lit lamps, 30 / 30 / 48 and a big "?". No centre, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[
      <span key="a">Where's</span>,
      <span key="b">the</span>,
      <span key="c" style={{ color: VIO }}>center?</span>,
    ]}
  >
    <svg viewBox="110 40 820 840" style={{ width: '100%', height: '100%' }}>
      <FigContent k={1.8}>
        <Lab p={[520, 285]} text="?" size={260} color={RED} />
      </FigContent>
    </svg>
  </ThumbFrame>
);

void clamp;
void fadeTo;
void CHORD_LEN;
