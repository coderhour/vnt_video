import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Check, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-ant-six-candles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (screen px, y down). Centre fixed; corners A..F at 90,150,210,270,330,30 degrees (y up) ----------
const rad = (d: number) => (d * Math.PI) / 180;
const CEN: Pt = [450, 485];
const R0 = 255; // keeps label A clear of the chapter chip and label D clear of a two-line caption, also at P = A (R = 264)
const pol = (d: number, r: number): Pt => [CEN[0] + r * Math.cos(rad(d)), CEN[1] - r * Math.sin(rad(d))];
const gfun = (a: number) => Math.sin(rad(a / 2)) + Math.sin(rad(30 - a / 2));
/** Radius that keeps PA + PB constant (= its value at angle `base`) while P is `a` degrees from A. */
const Rof = (a: number, base: number) => (R0 * gfun(base)) / gfun(a);
const CANG = [90, 150, 210, 270, 330, 30];
const LETTERS = 'ABCDEF';

type Geo = { R: number; a: number; V: Pt[]; P: Pt };
const geo = (a: number, base = 25): Geo => {
  const R = Rof(a, base);
  return { R, a, V: CANG.map((d) => pol(d, R)), P: pol(90 + a, R) };
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Keyframes with ease-in-out between them: [[frame, value], ...]. */
const kf = (f: number, ks: [number, number][]) => {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [x0, y0] = ks[i - 1];
    const [x1, y1] = ks[i];
    if (f < x1) {
      const t = (f - x0) / Math.max(1, x1 - x0);
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      return y0 + (y1 - y0) * e;
    }
  }
  return ks[ks.length - 1][1];
};

const CA = C.primary; // PA
const CB = C.blue; // PB
const CD = C.violet; // PD
const CE = C.amber; // PE
const INK = C.ink;
const ROSE = '#d946a8';
const SLATE = '#64748b';
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const [mx, my] = mid(p, q);
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};
const polyPts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 || dist(a, b) < 4 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
  );

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = INK, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 34 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const circArc = (from: number, to: number, r: number) => {
  const a = pol(from, r);
  const b = pol(to, r);
  const span = (((to - from) % 360) + 360) % 360;
  return `M ${a[0]} ${a[1]} A ${r} ${r} 0 ${span > 180 ? 1 : 0} 0 ${b[0]} ${b[1]}`;
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 26 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={INK} strokeWidth={5} opacity={o} />;
};

/** Circle + hexagon + letters + P. `trace` draws the hexagon A -> F. Overlays go in children. */
const Fig: React.FC<{ g: Geo; hex?: number; trace?: number; circ?: number; letters?: number | number[]; plabel?: number; plain?: boolean; fill?: boolean; children?: React.ReactNode }> = ({
  g,
  hex = 1,
  trace = 1,
  circ = 1,
  letters = 1,
  plabel = 1,
  plain = false,
  fill = true,
  children,
}) => {
  const atA = g.a < 1.2;
  const u1 = clamp01((18 - g.a) / 8);
  const u2 = clamp01((g.a - 42) / 8);
  const lAng = [90 - 9 * u1, 150 + 9 * u2, 210, 270, 330, 30];
  const pAng = 90 + g.a + 9 * u1 - 9 * u2;
  const path = `M ${g.V.map((v) => v.join(' ')).join(' L ')} Z`;
  return (
    <>
      <circle cx={CEN[0]} cy={CEN[1]} r={g.R} fill={C.card} stroke="#c9ceda" strokeWidth={7} opacity={circ} />
      {hex > 0 && (
        <path
          d={path}
          fill={fill ? 'rgba(12,194,129,0.05)' : 'none'}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
          opacity={hex}
          pathLength={1}
          strokeDasharray={trace < 1 ? '1 1' : undefined}
          strokeDashoffset={trace < 1 ? 1 - trace : undefined}
        />
      )}
      {children}
      {!plain &&
        g.V.map((c, i) => {
          const lo = Array.isArray(letters) ? letters[i] : letters;
          const o = i === 0 && atA && plabel > 0 ? 0 : lo;
          return (
            <g key={i}>
              <Dot p={c} o={lo} r={8} />
              <Lbl p={pol(lAng[i], g.R + 58)} text={LETTERS[i]} o={o} />
            </g>
          );
        })}
      {!plain && <Dot p={g.P} r={10} o={plabel} />}
      {!plain && <Lbl p={atA ? [g.V[0][0] + 130, g.V[0][1] - 46] : pol(pAng, g.R + 52)} text={atA ? 'P = A' : 'P'} size={52} o={plabel} />}
    </>
  );
};

type Four = [number, number, number, number];
/** PA, PB, PD, PE from P (four opacities; widths; optional tags 'PA','PB' lengths). */
const Chords: React.FC<{ g: Geo; o?: Four; w?: Four; prog?: Four }> = ({ g, o = [1, 1, 1, 1], w = [11, 11, 9, 9], prog = [1, 1, 1, 1] }) => (
  <>
    <Seg a={g.P} b={g.V[3]} color={CD} w={w[2]} o={o[2]} p={prog[2]} />
    <Seg a={g.P} b={g.V[4]} color={CE} w={w[3]} o={o[3]} p={prog[3]} />
    <Seg a={g.P} b={g.V[0]} color={CA} w={w[0]} o={o[0]} p={prog[0]} />
    <Seg a={g.P} b={g.V[1]} color={CB} w={w[1]} o={o[1]} p={prog[1]} />
  </>
);

/** Tags on every hexagon side (the number `text`), each with its own opacity. */
const SideTags: React.FC<{ g: Geo; text: string; o: number[]; colors?: string[] }> = ({ g, text, o, colors }) => (
  <>
    {[120, 180, 240, 300, 0, 60].map((d, i) => (
      <Lbl key={i} p={pol(d, g.R * 0.866 + 64)} text={text} size={52} color={colors?.[i] ?? INK} o={o[i]} />
    ))}
  </>
);

// ---------- panel helpers ----------
const OkMark: React.FC<{ o: number }> = ({ o }) => (
  <svg width={54} height={54} viewBox="0 0 54 54" style={{ opacity: o, flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={C.primary} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; box?: number; ok?: number }> = ({
  y,
  tex,
  start,
  x = 1000,
  size = 52,
  color = C.ink,
  out,
  box,
  ok,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (out === undefined ? 1 : 1 - ease(f, out, 10)) * (s.opacity as number);
  if (o <= 0) return null;
  const bx = box === undefined ? 0 : ease(f, box, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: s.transform, opacity: o, display: 'flex', alignItems: 'center', gap: 20 }}>
      <div style={{ border: `6px solid rgba(33,196,93,${bx})`, borderRadius: 20, padding: '4px 22px', margin: '-10px -28px', background: bx > 0 ? 'rgba(33,196,93,0.08)' : 'transparent' }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
      {ok !== undefined && (
        <div style={{ marginLeft: 30 }}>
          <OkMark o={ease(f, ok, 8)} />
        </div>
      )}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 6;

const Chip: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = C.violet }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), fontSize: 42, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const CHOICES = ['2+\\sqrt3', '2+2\\sqrt3', '4\\sqrt3', '4+2\\sqrt3', '8'];

const QCard: React.FC<{ start?: number; top?: number; hl?: number[] }> = ({ start = 0, top = 110, hl = [] }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={46} />;
  return (
    <div style={{ position: 'absolute', left: 980, top, width: 900, display: 'flex', flexDirection: 'column', gap: 22, ...fadeUp(f, start) }}>
      <div style={{ background: C.card, borderRadius: 28, padding: '24px 34px', fontSize: 38, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        Regular hexagon {t('ABCDEF')} is inscribed in a circle. Point {t('P')} is on the arc between {t('A')} and {t('B')} that contains no other vertex, and {t('PA+PB=2')}. What is {t('PD+PE')}?
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {CHOICES.map((c, i) => {
          const h = hl[i] ?? 0;
          return (
            <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 16px', fontSize: 44, fontWeight: 800, border: `5px solid ${h > 0 ? C.primary : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <span style={{ opacity: 0.6, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={46} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const VCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={46} />;
  return (
    <div style={{ position: 'absolute', left: 980, top: 110, width: 900, background: C.card, borderRadius: 28, padding: '24px 34px', fontSize: 38, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Regular hexagon {t('ABCDEF')} is inscribed in a circle. {t('P')} is on the arc between {t('A')} and {t('B')} that contains no other vertex. {t('PA+PB=5')}. {t('PC+PF=\\,?')}
    </div>
  );
};

// ---------- cake (intro) ----------
const Candle: React.FC<{ p: Pt; lit: number; i: number; f: number }> = ({ p, lit, i, f }) => {
  const wob = 1 + 0.08 * Math.sin(f * 0.6 + i * 2);
  return (
    <g>
      <rect x={p[0] - 8} y={p[1] - 44} width={16} height={44} rx={4} fill={i % 2 ? '#7bc6ff' : '#ff8fb1'} stroke="#fff" strokeWidth={3} />
      {lit > 0 && (
        <g opacity={lit} transform={`translate(${p[0]} ${p[1] - 58}) scale(${lit * wob})`}>
          <ellipse cx={0} cy={0} rx={12} ry={18} fill="#ffb12b" />
          <ellipse cx={0} cy={4} rx={6} ry={10} fill="#fff1a8" />
        </g>
      )}
    </g>
  );
};

const Ant: React.FC<{ p: Pt; f: number; o?: number; s?: number }> = ({ p, f, o = 1, s = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${Math.sin(f * 0.45) * 14}) scale(${s})`} opacity={o}>
    {[-1, 0, 1].map((k) => (
      <g key={k} stroke="#222" strokeWidth={3} strokeLinecap="round">
        <line x1={k * 11} y1={-4} x2={k * 11 - 6} y2={-18} />
        <line x1={k * 11} y1={4} x2={k * 11 - 6} y2={18} />
      </g>
    ))}
    <circle cx={-20} cy={0} r={10} fill="#2b2b2b" />
    <ellipse cx={0} cy={0} rx={13} ry={10} fill="#2b2b2b" />
    <circle cx={21} cy={0} r={11} fill="#2b2b2b" />
    <line x1={28} y1={-4} x2={38} y2={-14} stroke="#222" strokeWidth={3} strokeLinecap="round" />
    <line x1={28} y1={4} x2={38} y2={14} stroke="#222" strokeWidth={3} strokeLinecap="round" />
  </g>
);

const CakeBase: React.FC<{ g: Geo; o?: number }> = ({ g, o = 1 }) => (
  <g opacity={o}>
    <circle cx={CEN[0]} cy={CEN[1] + 14} r={g.R + 10} fill="#d9a066" />
    <circle cx={CEN[0]} cy={CEN[1]} r={g.R} fill="#fbe3b9" stroke="#e0a85a" strokeWidth={9} />
    <circle cx={CEN[0]} cy={CEN[1]} r={g.R - 30} fill="#fff6e6" stroke="#f3cf95" strokeWidth={5} />
  </g>
);

// ---------- scenes ----------
const G0 = geo(25);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = G0.V.map((_, i) => ease(f, at(scene, 0, 0.12 + i * 0.1), 8));
  const pa = ease(f, at(scene, 1, 0.1), 14);
  const pd = ease(f, at(scene, 1, 0.45), 16);
  return (
    <>
      <Stage>
        <CakeBase g={G0} />
        <Chords g={G0} o={[1, 1, 1, 1]} w={[10, 10, 7, 7]} prog={[pa, pa, pd, pd]} />
        {G0.V.map((v, i) => (
          <Candle key={i} p={v} lit={lit[i]} i={i} f={f} />
        ))}
        <Ant p={G0.P} f={f} />
      </Stage>
      <Text x={1000} y={260} w={880} size={80} weight={900} color={CA} style={fadeUp(f, at(scene, 1, 0.2))}>
        Near two: sum 2
      </Text>
      <Text x={1000} y={400} w={880} size={80} weight={900} color={CD} style={fadeUp(f, at(scene, 1, 0.6))}>
        Far two: sum ?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cake = 1 - ease(f, 4, 22);
  const trace = clamp01((f - at(scene, 0, 0.25)) / (at(scene, 0, 0.95) - at(scene, 0, 0.25)));
  const lets = G0.V.map((_, i) => clamp01(trace * 6 - i));
  const arcP = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.7));
  const pP = pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.95));
  const near = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.5));
  const far = pulse(f, at(scene, 2, 0.62), at(scene, 2, 0.95));
  const pl = ease(f, at(scene, 1, 0.5), 8);
  return (
    <>
      <QCard start={2} />
      <Stage>
        <CakeBase g={G0} o={cake} />
        <Fig g={G0} hex={f < 8 ? 0 : 1} trace={Math.max(0.001, trace)} letters={lets} plabel={pl}>
          <path d={circArc(90, 150, G0.R)} fill="none" stroke={CA} strokeWidth={22} strokeLinecap="round" opacity={arcP * 0.9} />
          <Chords g={G0} o={[ease(f, at(scene, 2, 0.05), 10), ease(f, at(scene, 2, 0.05), 10), ease(f, at(scene, 2, 0.62), 10), ease(f, at(scene, 2, 0.62), 10)]} w={[11 + 7 * near, 11 + 7 * near, 9 + 7 * far, 9 + 7 * far]} />
          <Ring p={G0.P} color={C.primary} o={pP} r={30} />
        </Fig>
        <g opacity={cake}>
          {G0.V.map((v, i) => (
            <Candle key={i} p={v} lit={cake} i={i} f={f} />
          ))}
        </g>
        <Ant p={G0.P} f={f} o={cake} />
      </Stage>
      <Eq y={680} tex="{\color{#0cc281}PA} + {\color{#3c83f6}PB} = 2" start={at(scene, 2, 0.08)} />
      <Eq y={775} tex="{\color{#7b61ff}PD} + {\color{#f59f0a}PE} = \; ?" start={at(scene, 2, 0.62)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = pulse(f, at(scene, 0, 0.08), at(scene, 0, 0.45));
  const lg = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.95));
  const a = kf(f, [
    [0, 25],
    [at(scene, 1, 0.35), 25],
    [at(scene, 1, 0.55), 38],
    [at(scene, 1, 0.8), 14],
    [at(scene, 1, 0.97), 25],
  ]);
  const g = geo(a);
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Chords g={g} w={[11 + 7 * sh, 11 + 7 * sh, 9 + 7 * lg, 9 + 7 * lg]} />
        </Fig>
      </Stage>
      <Check x={1000} y={200} start={at(scene, 0, 0.1)}>
        Short two: PA + PB = 2
      </Check>
      <Check x={1000} y={320} start={at(scene, 0, 0.5)}>
        Long two: PD + PE = ?
      </Check>
      <Check x={1000} y={470} start={at(scene, 1, 0.1)}>
        Side of the hexagon: not given
      </Check>
      <Check x={1000} y={590} start={at(scene, 1, 0.45)}>
        Spot of P: not given
      </Check>
    </>
  );
};

const makePause = (seconds: number, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, at(scene, 0, 1), 10);
  const g = variant ? geo(40, 40) : G0;
  return (
    <>
      <Stage>
        <Fig g={g}>
          {variant ? <Chords g={{ ...g }} o={[0.6, 0.6, 0, 0]} w={[9, 9, 0, 0]} /> : <Chords g={g} />}
          {variant && <Seg a={g.P} b={g.V[2]} color={CD} w={11} />}
          {variant && <Seg a={g.P} b={g.V[5]} color={CE} w={11} />}
        </Fig>
      </Stage>
      {variant ? <VCard /> : <QCard />}
      <div style={{ position: 'absolute', inset: 0, opacity: o, transform: 'scale(0.75)', transformOrigin: '1700px 575px' }}>
        <Countdown scene={scene} seconds={seconds} x={1700} y={835} tick={TICK} />
      </div>
    </>
  );
};

// ---- Solution 1: slide the point ----
const SolIdea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = kf(f, [
    [0, 25],
    [at(scene, 0, 0.15), 25],
    [at(scene, 0, 0.45), 52],
    [at(scene, 0, 0.8), 8],
    [at(scene, 1, 0.0), 25],
  ]);
  const g = geo(a);
  const ghosts = [8, 17, 25, 34, 43, 52];
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Chords g={g} w={[11, 11, 6, 6]} />
          {ghosts.map((d, i) => (
            <Dot key={i} p={pol(90 + d, R0)} color={CA} r={13} o={ease(f, at(scene, 1, 0.1 + i * 0.1), 8) * 0.8} />
          ))}
          <Ring p={g.V[0]} color={CA} o={pulse(f, at(scene, 1, 0.65), at(scene, 1, 0.95))} r={36} />
        </Fig>
      </Stage>
      <Eq y={150} tex="{\color{#0cc281}PA} + {\color{#3c83f6}PB} = 2" start={at(scene, 0, 0.1)} />
      <Text x={1000} y={300} w={880} size={64} weight={900} color={CD} style={fadeUp(f, at(scene, 0, 0.4))}>
        One question, ONE answer
      </Text>
      <Check x={1000} y={450} start={at(scene, 1, 0.1)}>
        Same sum, every spot
      </Check>
      <Check x={1000} y={570} start={at(scene, 1, 0.7)}>
        Friendliest spot: corner A
      </Check>
    </>
  );
};

const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = kf(f, [
    [0, 25],
    [at(scene, 0, 0.3), 25],
    [at(scene, 1, 0.0), 15],
    [at(scene, 2, 0.0), 7],
    [at(scene, 3, 0.1), 0],
  ]);
  const g = geo(a);
  const ring = ease(f, at(scene, 2, 0.0), 14) * 0.5;
  const bGlow = ease(f, at(scene, 1, 0.1), 10);
  const land = ease(f, at(scene, 3, 0.1), 10);
  const sides = [0, 1, 2, 3, 4, 5].map((i) => (i === 0 ? ease(f, at(scene, 3, 0.3), 10) : ease(f, at(scene, 3, 0.5 + i * 0.07), 10)));
  return (
    <>
      <Stage>
        <Fig g={g}>
          <circle cx={CEN[0]} cy={CEN[1]} r={R0} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" opacity={ring} />
          <Chords g={g} w={[11, 11 + 8 * bGlow, 6, 6]} />
          <Seg a={g.V[0]} b={g.V[1]} color={CB} w={16} o={land} />
          <SideTags g={g} text="2" o={sides} colors={[CB, INK, INK, INK, INK, INK]} />
        </Fig>
      </Stage>
      <Eq y={120} tex="{\color{#0cc281}PA} + {\color{#3c83f6}PB} = 2" start={0} />
      <Eq y={235} tex="{\color{#0cc281}PA} \to 0" start={at(scene, 0, 0.3)} />
      <Eq y={350} tex="{\color{#3c83f6}PB} \to 2" start={at(scene, 1, 0.3)} />
      <Eq y={465} tex="{\color{#3c83f6}PB} = AB = 2" start={at(scene, 3, 0.3)} />
      <Chip x={1000} y={590} start={at(scene, 3, 0.55)} color={C.primary}>
        every side = 2
      </Chip>
    </>
  );
};

const G1 = geo(0);
const SolPD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ad = ease(f, at(scene, 0, 0.2), 14);
  const cen = ease(f, at(scene, 0, 0.55), 10);
  const diag = [0, 1, 2].map((i) => ease(f, at(scene, 1, 0.1 + i * 0.1), 10));
  const tint = ease(f, at(scene, 1, 0.45), 14);
  const r2 = ease(f, at(scene, 1, 0.7), 10);
  const h2 = ease(f, at(scene, 2, 0.15), 10);
  return (
    <>
      <Stage>
        <Fig g={G1}>
          {G1.V.map((c, i) => (
            <polygon key={i} points={polyPts([CEN, c, G1.V[(i + 1) % 6]])} fill={i % 2 ? CD : CA} fillOpacity={0.14 * tint} />
          ))}
          <Seg a={G1.V[1]} b={G1.V[4]} color={C.muted} w={5} dash="12 10" o={diag[1] * 0.8} />
          <Seg a={G1.V[2]} b={G1.V[5]} color={C.muted} w={5} dash="12 10" o={diag[2] * 0.8} />
          <Seg a={G1.V[0]} b={G1.V[3]} color={CD} w={10 + 6 * pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.9))} o={ad} />
          <Dot p={CEN} r={10} o={cen} />
          <Lbl p={[410, CEN[1] - 132]} text="2" color={CA} size={52} o={r2} />
          <Lbl p={[410, CEN[1] + 132]} text="2" color={CA} size={52} o={h2} />
        </Fig>
      </Stage>
      <Eq y={120} tex="{\color{#7b61ff}PD} = AD" start={at(scene, 0, 0.3)} />
      <Text x={1000} y={240} w={880} size={52} weight={800} style={fadeUp(f, at(scene, 1, 0.3))}>
        6 equilateral triangles
      </Text>
      <Eq y={350} tex="\text{center to corner} = 2" start={at(scene, 1, 0.6)} />
      <Eq y={465} tex="AD = 2 + 2 = 4" start={at(scene, 2, 0.45)} />
      <Eq y={580} tex="{\color{#7b61ff}PD} = AD = 4" start={at(scene, 2, 0.75)} box={endOf(scene, 2) - 4} />
    </>
  );
};

const SolPE: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = ease(f, at(scene, 0, 0.3), 14);
  const ae = ease(f, at(scene, 0, 0.45), 14);
  const semi = pulse(f, at(scene, 1, 0.2), at(scene, 3, 0.0)) + 0.35 * ease(f, at(scene, 3, 0.0), 8);
  const rt = ease(f, at(scene, 2, 0.55), 10);
  const ad = ease(f, at(scene, 3, 0.1), 10);
  const de = ease(f, at(scene, 3, 0.3), 10);
  const [A, , , D, E] = G1.V;
  const deL = away(D, E, CEN, 64);
  const d = ease(f, at(scene, 5, 0.55), 10);
  return (
    <>
      <Stage>
        <Fig g={G1}>
          <polygon points={polyPts([A, D, E])} fill={CE} fillOpacity={0.14 * tri} />
          <path d={circArc(90, 270, G1.R)} fill="none" stroke={CD} strokeWidth={22} opacity={semi * 0.5} />
          <Seg a={A} b={D} color={CD} w={11} />
          <Seg a={A} b={E} color={CE} w={ae * 12} o={ae} />
          <Seg a={D} b={E} color={INK} w={6} o={tri} />
          <RightMark at={E} toward={A} along={D} o={rt} s={28} />
          <Lbl p={[318, CEN[1]]} text="180°" size={52} color={CD} o={Math.min(1, semi)} />
          <Lbl p={[418, CEN[1]]} text="4" size={52} color={CD} o={ad} />
          <Lbl p={deL} text="2" size={52} color={INK} o={de} />
        </Fig>
      </Stage>
      <Eq y={120} tex="{\color{#f59f0a}PE} = AE" start={at(scene, 0, 0.5)} size={48} />
      <Eq y={230} tex="\text{angle} = \dfrac12 \times \text{arc}" start={at(scene, 2, 0.15)} size={48} out={at(scene, 3, 0.1)} />
      <Eq y={375} tex="\dfrac12 \times 180° = 90°" start={at(scene, 2, 0.6)} size={48} out={at(scene, 3, 0.1)} />
      <Eq y={230} tex="AE^2 = 4^2 - 2^2 = 16 - 4 = 12" start={at(scene, 3, 0.5)} size={50} />
      <Eq y={340} tex="AE = \sqrt{12} = \sqrt4 \cdot \sqrt3 = 2\sqrt3" start={at(scene, 4, 0.1)} size={50} />
      <Eq y={450} tex="{\color{#f59f0a}PE} = AE = 2\sqrt3" start={at(scene, 4, 0.7)} size={48} />
      <Eq y={560} tex="PD + PE = 4 + 2\sqrt3" start={at(scene, 5, 0.1)} size={50} box={at(scene, 5, 0.8)} />
      <div style={{ position: 'absolute', left: 1000, top: 680, opacity: d, transform: `scale(${0.9 + 0.1 * d})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 22, padding: '8px 30px', fontSize: 50, fontWeight: 900, display: 'flex', gap: 18, alignItems: 'center' }}>
        <span style={{ opacity: 0.85 }}>✓ Choice D</span>
        <Tex tex="4+2\sqrt3" size={52} color="#fff" />
      </div>
      <Chime start={endOf(scene, 5)} />
    </>
  );
};

// ---- Solution 2: Ptolemy ----
const QP: Pt = [1440, 440];
const QR = 200;
const qpol = (d: number, r: number): Pt => [QP[0] + r * Math.cos(rad(d)), QP[1] - r * Math.sin(rad(d))];
const QV: Pt[] = [100, 205, 290, 20].map((d) => qpol(d, QR));

const TLbl: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = INK, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** A small generic four-sided shape on a circle (sides p q r w, diagonals d1 d2). */
const GenericQuad: React.FC<{ diag: number; pairs: number; o?: number }> = ({ diag, pairs, o = 1 }) => {
  const [v1, v2, v3, v4] = QV;
  return (
    <>
      <Stage>
        <g opacity={o}>
          <circle cx={QP[0]} cy={QP[1]} r={QR} fill={C.card} stroke="#c9ceda" strokeWidth={6} />
          <polygon points={polyPts(QV)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <Seg a={v1} b={v2} color={CA} w={7 + 6 * pairs} />
          <Seg a={v3} b={v4} color={CA} w={7 + 6 * pairs} />
          <Seg a={v2} b={v3} color={CD} w={7 + 6 * pairs} />
          <Seg a={v4} b={v1} color={CD} w={7 + 6 * pairs} />
          <Seg a={v1} b={v3} color={CE} w={9} o={diag} />
          <Seg a={v2} b={v4} color={CE} w={9} o={diag} />
        </g>
      </Stage>
      <div style={{ opacity: o }}>
        <TLbl p={qpol(152.5, QR + 40)} tex="p" color={CA} />
        <TLbl p={qpol(247.5, QR + 40)} tex="q" color={CD} />
        <TLbl p={qpol(335, QR + 40)} tex="r" color={CA} />
        <TLbl p={qpol(60, QR + 40)} tex="w" color={CD} />
        <TLbl p={lineAt(v1, v3, 0.3, -46)} tex="d_1" color="#c47f00" o={diag} />
        <TLbl p={lineAt(v2, v4, 0.3, -42)} tex="d_2" color="#c47f00" o={diag} />
      </div>
    </>
  );
};

const lineAt = (a: Pt, b: Pt, t: number, off: number): Pt => {
  const l = dist(a, b);
  return [a[0] + (b[0] - a[0]) * t + (-(b[1] - a[1]) / l) * off, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / l) * off];
};
const PTOL = '{\\color{#c47f00}d_1 d_2} = {\\color{#0cc281}p\\,r} + {\\color{#7b61ff}q\\,w}';

const Sol2Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = kf(f, [
    [0, 0],
    [at(scene, 0, 0.35), 25],
    [at(scene, 0, 0.55), 38],
    [at(scene, 0, 0.75), 12],
    [at(scene, 0, 0.95), 25],
  ]);
  const g = geo(a);
  const diag = ease(f, at(scene, 2, 0.45), 10);
  const pairs = pulse(f, at(scene, 3, 0.35), at(scene, 3, 0.95));
  const quad = ease(f, at(scene, 2, 0.0), 14);
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Chords g={g} w={[9, 9, 6, 6]} />
        </Fig>
      </Stage>
      <div style={{ opacity: 1 - ease(f, at(scene, 1, 0.0), 8) }}>
        <Chip x={1000} y={105} start={at(scene, 0, 0.55)} color={C.primary}>
          any P on this arc
        </Chip>
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 100, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <span style={{ fontSize: 76, fontWeight: 900, color: CD, opacity: ease(f, at(scene, 1, 0.1), 10) }}>Ptolemy's theorem</span>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: quad }}>
        <GenericQuad diag={diag} pairs={pairs} />
      </div>
      <Eq y={735} tex="{\color{#c47f00}d_1} \cdot {\color{#c47f00}d_2}" start={at(scene, 2, 0.5)} size={54} out={at(scene, 3, 0.3)} />
      <Eq y={735} tex={PTOL} start={at(scene, 3, 0.4)} size={54} />
    </>
  );
};

const G2 = geo(25);
const Sol2Lengths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, at(scene, 0, 0.2), 10);
  const long = ease(f, at(scene, 0, 0.6), 14);
  const sk = ease(f, at(scene, 1, 0.25), 14);
  const blink = pulse(f, at(scene, 1, 0.4), at(scene, 1, 0.75));
  const [A, B, Cc, D, E, F] = G2.V;
  return (
    <>
      <Stage>
        <Fig g={G2}>
          <Seg a={A} b={D} color={SLATE} w={9} o={long} />
          <Seg a={B} b={E} color={SLATE} w={9} o={long} />
          <Seg a={A} b={E} color={ROSE} w={9} o={sk} />
          <Seg a={B} b={D} color={ROSE} w={9} o={sk} />
          <Dot p={CEN} r={9} o={long} />
          <Lbl p={pol(180, G2.R * 0.866 + 64)} text="t" size={56} o={t} />
          <Ring p={F} color={C.red} o={blink} r={32} />
          <Ring p={Cc} color={C.red} o={blink} r={32} />
        </Fig>
      </Stage>
      <Eq y={130} tex="\text{side} = t" start={at(scene, 0, 0.2)} />
      <Eq y={245} tex="AD = BE = 2t" start={at(scene, 0, 0.6)} />
      <Eq y={360} tex="\text{side } 2 \to AE = 2\sqrt3" start={at(scene, 1, 0.5)} size={48} />
      <Eq y={475} tex="AE = BD = \sqrt3 \cdot t" start={at(scene, 2, 0.3)} box={endOf(scene, 2) - 4} />
    </>
  );
};

const Sol2Apply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, , D, E] = G2.V;
  const P = G2.P;
  const q1 = ease(f, at(scene, 0, 0.1), 14) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const q2 = ease(f, at(scene, 3, 0.05), 14);
  const pr1 = pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.5));
  const pr2 = pulse(f, at(scene, 1, 0.6), at(scene, 1, 0.85));
  const pr3 = pulse(f, at(scene, 3, 0.55), at(scene, 3, 0.7));
  const pr4 = pulse(f, at(scene, 3, 0.75), at(scene, 3, 0.95));
  const diag1 = q1;
  const pa = pulse(f, at(scene, 4, 0.55), at(scene, 4, 0.8));
  const pb = pulse(f, at(scene, 4, 0.85), at(scene, 4, 0.99));
  return (
    <>
      <Stage>
        <Fig g={G2} hex={0.3} fill={false}>
          <polygon points={polyPts([A, P, B, D])} fill={CE} fillOpacity={0.08 * q1} stroke={INK} strokeWidth={9} strokeLinejoin="round" opacity={q1} />
          <polygon points={polyPts([A, P, B, E])} fill={CE} fillOpacity={0.08 * q2} stroke={INK} strokeWidth={9} strokeLinejoin="round" opacity={q2} />
          <Seg a={A} b={B} color={SLATE} w={9} dash="14 10" o={Math.max(diag1, q2)} />
          <Seg a={P} b={D} color={CD} w={12} o={diag1} />
          <Seg a={P} b={E} color={CE} w={12} o={q2} />
          <Seg a={A} b={P} color={CA} w={10 + 8 * Math.max(pr1, pr3)} o={Math.max(q1, q2)} />
          <Seg a={B} b={D} color={CA} w={10 + 8 * pr1} o={pr1} />
          <Seg a={B} b={E} color={CA} w={10 + 8 * pr3} o={pr3} />
          <Seg a={P} b={B} color={CB} w={10 + 8 * Math.max(pr2, pr4)} o={Math.max(pr2, pr4, 0)} />
          <Seg a={D} b={A} color={CB} w={10 + 8 * pr2} o={pr2} />
          <Seg a={E} b={A} color={CB} w={10 + 8 * pr4} o={pr4} />
          {[A, P, B, D, E].map((c, i) => (
            <Dot key={i} p={c} r={11} o={i === 3 ? q1 : i === 4 ? q2 : Math.max(q1, q2)} />
          ))}
        </Fig>
      </Stage>
      <Eq y={115} tex="t \cdot PD = {\color{#0cc281}PA} \cdot \sqrt3\,t + {\color{#3c83f6}PB} \cdot 2t" start={at(scene, 1, 0.1)} size={48} />
      <Eq y={215} tex="\cancel{t} \cdot PD = {\color{#0cc281}PA} \cdot \sqrt3\,\cancel{t} + {\color{#3c83f6}PB} \cdot 2\cancel{t}" start={at(scene, 2, 0.35)} size={48} />
      <Eq y={315} tex="{\color{#7b61ff}PD} = \sqrt3 \cdot {\color{#0cc281}PA} + 2 \cdot {\color{#3c83f6}PB}" start={at(scene, 2, 0.6)} box={endOf(scene, 2) - 4} />
      <Eq y={470} tex="t \cdot PE = {\color{#0cc281}PA} \cdot 2t + {\color{#3c83f6}PB} \cdot \sqrt3\,t" start={at(scene, 3, 0.3)} size={48} />
      <Eq y={575} tex={`{\\color{#f59f0a}PE} = {\\color{${pa > 0.5 ? ROSE : INK}}2} \\cdot {\\color{#0cc281}PA} + {\\color{${pb > 0.5 ? ROSE : INK}}\\sqrt3} \\cdot {\\color{#3c83f6}PB}`} start={at(scene, 4, 0.1)} box={endOf(scene, 4) - 4} />
    </>
  );
};

const Sol2Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = kf(f, [
    [0, 25],
    [at(scene, 2, 0.1), 25],
    [at(scene, 2, 0.4), 48],
    [at(scene, 2, 0.7), 10],
    [at(scene, 2, 0.98), 25],
  ]);
  const g = geo(a);
  const c1 = ease(f, at(scene, 3, 0.1), 12);
  const c2 = ease(f, at(scene, 3, 0.5), 12);
  const card = (o: number, x: number, t1: string, t2: string, col: string) => (
    <div style={{ position: 'absolute', left: x, top: 710, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: C.card, border: `5px solid ${col}`, borderRadius: 24, padding: '14px 26px', fontSize: 44, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>
      {t1} <span style={{ color: INK }}>→ {t2}</span>
    </div>
  );
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Chords g={g} w={[9, 9, 9, 9]} />
        </Fig>
      </Stage>
      <Eq y={120} tex="{\color{#7b61ff}PD} = \sqrt3\,PA + 2\,PB" start={0} size={48} />
      <Eq y={205} tex="{\color{#f59f0a}PE} = 2\,PA + \sqrt3\,PB" start={0} size={48} />
      <Eq y={295} tex="PD + PE" start={at(scene, 0, 0.1)} size={48} />
      <Eq y={378} tex="= \boxed{\sqrt3 + 2}\,PA + \boxed{2 + \sqrt3}\,PB" start={at(scene, 0, 0.5)} size={48} />
      <Eq y={500} tex="= (2 + \sqrt3)(PA + PB)" start={at(scene, 1, 0.3)} size={48} />
      <Eq y={605} tex="= (2 + \sqrt3) \cdot 2 = 4 + 2\sqrt3" start={at(scene, 2, 0.15)} box={endOf(scene, 2) - 4} />
      {card(c1, 1000, 'Slide', 'fast', CA)}
      {card(c2, 1400, 'Ptolemy', 'proof', CD)}
      <Chime start={endOf(scene, 2)} />
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ title: string; tex: string; show: number; hide: number; rows: { tex: string; start: number }[] }> = ({ title, tex, show, hide, rows }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 12) * (1 - ease(f, hide, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: 110, width: 880, opacity: o, background: C.card, border: `6px solid ${C.red}`, borderRadius: 30, padding: '24px 34px 34px', boxShadow: '0 10px 34px rgba(239,67,67,0.16)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 14, fontSize: 48, fontWeight: 900, color: C.red }}>
        <span>✗ {title}</span>
        <Tex tex={tex} size={54} color={C.red} />
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ ...fadeUp(f, r.start), marginTop: 22, whiteSpace: 'nowrap' }}>
          <Tex tex={r.tex} size={50} />
        </div>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, , , D, E] = G1.V;
  const s2 = at(scene, 2, 0);
  const adGlow = pulse(f, at(scene, 2, 0.1), at(scene, 3, 0.0));
  const aeShort = pulse(f, at(scene, 2, 0.5), at(scene, 3, 0.0));
  const rad2 = pulse(f, at(scene, 4, 0.5), at(scene, 5, 0.0));
  const marks = ease(f, at(scene, 0, 0.5), 12);
  return (
    <>
      <Stage>
        <Fig g={G1}>
          <Seg a={A} b={G1.V[1]} color={C.muted} w={7} />
          <Seg a={A} b={D} color={CD} w={9 + 8 * adGlow} />
          <Seg a={A} b={E} color={CE} w={9 + 8 * aeShort} />
          <Dot p={CEN} r={9} o={adGlow > 0 || rad2 > 0 ? 1 : 0} />
          <Seg a={CEN} b={A} color={C.primary} w={14} o={rad2} />
          <Lbl p={[340, CEN[1] - 110]} text="radius 2" size={48} color={C.primary} o={rad2} />
          <Lbl p={[412, CEN[1] + 110]} text="4" size={48} color={CD} o={marks} />
          <Lbl p={[620, CEN[1] - 80]} text="2√3" size={48} color="#c47f00" o={marks} />
          <Lbl p={pol(120, G1.R * 0.866 + 64)} text="2" size={50} o={marks} />
        </Fig>
      </Stage>
      <TrapCard
        title="Choice E"
        tex="8"
        show={at(scene, 1, 0.0)}
        hide={at(scene, 3, 0.0)}
        rows={[
          { tex: '4 + {\\color{#ef4343}4} = 8', start: at(scene, 1, 0.45) },
          { tex: '\\text{only } AD \\text{ is a diameter: } AE < 4', start: at(scene, 2, 0.5) },
        ]}
      />
      <TrapCard
        title="Choice C"
        tex="4\sqrt3"
        show={at(scene, 3, 0.0)}
        hide={at(scene, 4, 0.0)}
        rows={[
          { tex: '{\\color{#ef4343}2\\sqrt3} + 2\\sqrt3 = 4\\sqrt3', start: at(scene, 3, 0.45) },
          { tex: '\\text{but } PD = AD = 4', start: at(scene, 3, 0.8) },
        ]}
      />
      <TrapCard
        title="Choice B"
        tex="2+2\sqrt3"
        show={at(scene, 4, 0.0)}
        hide={at(scene, 5, 0.0)}
        rows={[
          { tex: '{\\color{#ef4343}2} + 2\\sqrt3', start: at(scene, 4, 0.45) },
          { tex: '2 = \\text{radius, not } AD', start: at(scene, 4, 0.75) },
        ]}
      />
      <TrapCard
        title="Choice A"
        tex="2+\sqrt3"
        show={at(scene, 5, 0.0)}
        hide={scene.frames + 20}
        rows={[
          { tex: '\\text{multiplier} = 2 + \\sqrt3', start: at(scene, 5, 0.35) },
          { tex: '(2+\\sqrt3){\\color{#ef4343}\\cdot 2} = 4 + 2\\sqrt3', start: at(scene, 5, 0.7) },
        ]}
      />
      <span style={{ display: 'none' }}>{s2}</span>
    </>
  );
};

// ---- variant ----
const GV = (a: number) => geo(a, 40);
const VarFig: React.FC<{ g: Geo; pc: number; pf: number; extra?: React.ReactNode }> = ({ g, pc, pf, extra }) => (
  <Fig g={g}>
    <Seg a={g.P} b={g.V[0]} color={CA} w={9} o={0.7} />
    <Seg a={g.P} b={g.V[1]} color={CB} w={9} o={0.7} />
    <Seg a={g.P} b={g.V[2]} color={CD} w={11} p={pc} />
    <Seg a={g.P} b={g.V[5]} color={CE} w={11} p={pf} />
    {extra}
  </Fig>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV(40);
  const p1 = ease(f, at(scene, 1, 0.15), 16);
  return (
    <>
      <Stage>
        <VarFig g={g} pc={p1} pf={p1} />
      </Stage>
      <VCard start={2} />
      <Eq y={600} tex="{\color{#0cc281}PA} + {\color{#3c83f6}PB} = 5" start={at(scene, 0, 0.7)} />
      <Eq y={710} tex="{\color{#7b61ff}PC} + {\color{#f59f0a}PF} = \; ?" start={at(scene, 1, 0.3)} />
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = kf(f, [
    [0, 40],
    [at(scene, 0, 0.1), 40],
    [at(scene, 0, 0.7), 0],
    [at(scene, 4, 0.0), 0],
    [at(scene, 4, 0.9), 40],
  ]);
  const g = GV(a);
  const sides = [0, 1, 2, 3, 4, 5].map((i) => ease(f, at(scene, 0, 0.72 + i * 0.04), 8) * (1 - ease(f, at(scene, 4, 0.0), 10)));
  const af = ease(f, at(scene, 1, 0.2), 12) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const ac = ease(f, at(scene, 2, 0.2), 12) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const blink = pulse(f, at(scene, 2, 0.3), at(scene, 2, 0.6));
  return (
    <>
      <Stage>
        <VarFig
          g={g}
          pc={1}
          pf={1}
          extra={
            <>
              <SideTags g={g} text="5" o={sides} />
              <Seg a={g.V[0]} b={g.V[5]} color={CE} w={9 + 8 * af} o={af} />
              <Seg a={g.V[0]} b={g.V[2]} color={CD} w={9 + 8 * ac} o={ac} />
              <Ring p={g.V[1]} color={C.red} o={blink} r={32} />
            </>
          }
        />
      </Stage>
      <Eq y={105} tex="\text{side} = 5" start={at(scene, 0, 0.75)} size={50} />
      <Eq y={200} tex="{\color{#f59f0a}PF} = AF = 5" start={at(scene, 1, 0.4)} size={50} />
      <Eq y={295} tex="{\color{#7b61ff}PC} = AC = \sqrt3 \cdot 5 = 5\sqrt3" start={at(scene, 2, 0.5)} size={50} />
      <Eq y={400} tex="PC + PF = 5 + 5\sqrt3" start={at(scene, 3, 0.3)} size={52} box={endOf(scene, 3) - 4} />
      <Eq y={540} tex="{\color{#7b61ff}PC} = PA + \sqrt3\,PB" start={at(scene, 4, 0.35)} size={48} />
      <Eq y={635} tex="{\color{#f59f0a}PF} = \sqrt3\,PA + PB" start={at(scene, 4, 0.5)} size={48} />
      <Eq y={730} tex="\text{sum} = (1 + \sqrt3)(PA + PB)" start={at(scene, 4, 0.65)} size={48} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = kf(f, [
    [0, 25],
    [at(scene, 0, 0.15), 25],
    [at(scene, 0, 0.8), 0],
    [at(scene, 1, 0.0), 0],
  ]);
  const g = geo(a);
  const quad = ease(f, at(scene, 1, 0.05), 14);
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Chords g={g} w={[9, 9, 7, 7]} />
        </Fig>
      </Stage>
      <Chip x={1000} y={105} start={at(scene, 0, 0.4)} color={C.primary}>
        slide to the easiest spot
      </Chip>
      <div style={{ position: 'absolute', inset: 0, opacity: quad }}>
        <GenericQuad diag={1} pairs={0} />
      </div>
      <Eq y={735} tex={PTOL} start={at(scene, 1, 0.35)} size={54} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, false),
  'sol1-idea': SolIdea,
  'sol1-slide': SolSlide,
  'sol1-pd': SolPD,
  'sol1-pe': SolPE,
  'sol2-rule': Sol2Rule,
  'sol2-lengths': Sol2Lengths,
  'sol2-apply': Sol2Apply,
  'sol2-add': Sol2Add,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, true),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cake, six candles, the ant; the near pair is 2, the far pair is the question. No letters, no answer.
export const Thumb: React.FC = () => {
  const g = G0;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Far two', <span style={{ color: C.red }}>= ?</span>]}>
      <svg viewBox="120 126 660 660" style={{ width: '100%', height: '100%' }}>
        <CakeBase g={g} />
        <polygon points={polyPts(g.V)} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" opacity={0.55} />
        <Seg a={g.P} b={g.V[3]} color={CD} w={20} />
        <Seg a={g.P} b={g.V[4]} color={CE} w={20} />
        <Seg a={g.P} b={g.V[0]} color={CA} w={22} />
        <Seg a={g.P} b={g.V[1]} color={CB} w={22} />
        {g.V.map((v, i) => (
          <Candle key={i} p={v} lit={1} i={i} f={0} />
        ))}
        <Ant p={g.P} f={0} s={1.3} />
        <Lbl p={pol(126, g.R + 104)} text="sum 2" size={76} />
        <Lbl p={[500, 530]} text="?" size={150} color={C.red} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
