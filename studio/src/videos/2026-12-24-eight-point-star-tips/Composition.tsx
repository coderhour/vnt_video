import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-eight-point-star-tips';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const AMB_D = '#b86e00'; // amber for text
const INF = 1e9;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** Visible from a to b, with short fades. */
const win = (f: number, a: number, b = INF) => F(f, a, 8) * (1 - F(f, b - 8, 8));
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------------------------------------------------------------- geometry
const CX = 524;
const CY = 470;
const R = 280;
const polar = (th: number, r: number): Pt => [CX + r * Math.cos(th), CY + r * Math.sin(th)];
/** Point 1 on top, numbers going counterclockwise on screen. */
const thOf = (n: number, i: number) => rad(-90 - (360 / n) * i);
const ring = (n: number): Pt[] => range(n).map((i) => polar(thOf(n, i), R));
const P8 = ring(8);
const P9 = ring(9);

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const walkIdx = (n: number, k: number, j: number) => (j * k) % n;

/** Circle arc from point a forward to point b (indices may be fractional) of an n-ring. */
const arcPts = (n: number, a: number, b: number, r = R): Pt[] => range(61).map((s) => polar(thOf(n, a + ((b - a) * s) / 60), r));
const pathOf = (ps: Pt[], upto = 1) => {
  const n = Math.max(1, Math.round((ps.length - 1) * upto));
  return `M ${ps.slice(0, n + 1).map((p) => p.join(' ')).join(' L ')}`;
};
const wedgePath = (V: Pt, a1: number, a2: number, r: number) => {
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)];
  const p2: Pt = [V[0] + r * Math.cos(a2), V[1] + r * Math.sin(a2)];
  return `M ${V[0]} ${V[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`;
};
const dirAng = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const nb = (n: number, i: number, k: number) => (((i + k) % n) + n) % n;

// ---------------------------------------------------------------- figure pieces
const CircleBase: React.FC<{ o?: number }> = ({ o = 1 }) => <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.line} strokeWidth={5} opacity={o} />;

const Chords: React.FC<{ P: Pt[]; k: number; draw?: number; color?: string; w?: number; o?: number }> = ({ P, k, draw, color = C.ink, w = 6, o = 1 }) => {
  const n = P.length;
  const d = draw ?? n;
  return (
    <g opacity={o}>
      {range(n).map((j) => {
        const p = Math.max(0, Math.min(1, d - j));
        if (p <= 0) return null;
        const a = P[walkIdx(n, k, j)];
        const b = lerp(a, P[walkIdx(n, k, j + 1)], p);
        return <line key={j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 9, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Dots: React.FC<{ P: Pt[]; r?: number; start?: (i: number) => number; hi?: number }> = ({ P, r = 11, start, hi = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {P.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={(r + hi * 7) * (start ? pop(f, start(i)) : 1)} fill={hi > 0.3 ? VIO : C.ink} />)}
    </g>
  );
};

const Wedge: React.FC<{ P: Pt[]; k: number; i: number; r?: number; color?: string; o?: number; stroke?: boolean }> = ({ P, k, i, r = 46, color = GRN, o = 0.45, stroke = true }) => {
  if (o <= 0) return null;
  const n = P.length;
  const V = P[i];
  const d = wedgePath(V, dirAng(V, P[nb(n, i, -k)]), dirAng(V, P[nb(n, i, k)]), r);
  return <path d={d} fill={color} fillOpacity={o} stroke={stroke ? color : 'none'} strokeWidth={3} strokeOpacity={Math.min(1, o * 2)} strokeLinejoin="round" />;
};

/** Turn wedge at point i (walking forward): between the way the ant was heading and the way it goes next. */
const TurnWedge: React.FC<{ P: Pt[]; k: number; i: number; r?: number; o?: number }> = ({ P, k, i, r = 56, o = 0.5 }) => {
  if (o <= 0) return null;
  const n = P.length;
  const V = P[i];
  const A = P[nb(n, i, -k)];
  const d = wedgePath(V, dirAng(A, V), dirAng(V, P[nb(n, i, k)]), r);
  return <path d={d} fill={VIO} fillOpacity={o} stroke={VIO} strokeWidth={3} strokeOpacity={Math.min(1, o * 2)} strokeLinejoin="round" />;
};

const SvgText: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; weight?: number }> = ({ p, text, color = C.ink, size = 52, o = 1, weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Number i sits off the radius by 45 deg, on the side the turn wedge and the dashed line never use. */
const labelPos = (n: number, i: number): Pt => [ring(n)[i][0] + 62 * Math.cos(thOf(n, i) + Math.PI / 4), ring(n)[i][1] + 62 * Math.sin(thOf(n, i) + Math.PI / 4)];
/** Point numbers 1..n; number i pops at start(i). */
const Nums: React.FC<{ n: number; start?: (i: number) => number; o?: number; hot?: (i: number) => number }> = ({ n, start, o = 1, hot }) => {
  const f = useCurrentFrame();
  return <>{range(n).map((i) => <SvgText key={i} p={labelPos(n, i)} text={String(i + 1)} size={54} color={hot && hot(i) > 0.5 ? GRN_D : C.ink} o={o * (start ? Math.min(1, pop(f, start(i))) : 1)} />)}</>;
};
/** Alternating gap arcs from point a, gap j drawn at start(j). */
const Gaps: React.FC<{ n: number; a: number; count: number; start: (j: number) => number; o?: number; w?: number }> = ({ n, a, count, start, o = 1, w = 24 }) => {
  const f = useCurrentFrame();
  return <>{range(count).map((j) => (f < start(j) ? null : <path key={j} d={pathOf(arcPts(n, a + j, a + j + 1), F(f, start(j), 9))} fill="none" stroke={j % 2 ? '#ffc965' : AMB} strokeWidth={w} opacity={o} />))}</>;
};

const Ant: React.FC<{ p: Pt; ang: number; o?: number; s?: number }> = ({ p, ang, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${deg(ang)}) scale(${s})`} opacity={o}>
      <path d="M 46 0 L 10 -20 L 10 20 Z" fill={AMB_D} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      <circle r={22} fill={AMB} stroke="#fff" strokeWidth={5} />
    </g>
  );

/** Ant after s chords of the walk. */
const antAt = (P: Pt[], k: number, s: number): { p: Pt; ang: number } => {
  const n = P.length;
  const j = Math.min(n - 1, Math.max(0, Math.floor(s)));
  const a = P[walkIdx(n, k, j)];
  const b = P[walkIdx(n, k, j + 1)];
  return { p: lerp(a, b, Math.max(0, Math.min(1, s - j))), ang: dirAng(a, b) };
};

/** Laps counter in the middle of the star. */
const Laps: React.FC<{ laps: number; o: number }> = ({ laps, o }) => {
  if (o <= 0) return null;
  const part = laps % 1;
  const full = laps >= 1 && part < 0.001;
  return (
    <g opacity={o}>
      <circle cx={CX} cy={CY} r={72} fill={C.bg} stroke={full ? VIO : C.line} strokeWidth={14} />
      {!full && part > 0 && <path d={pathOf(range(61).map((s): Pt => polar(rad(-90 - (360 * part * s) / 60), 72)))} fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />}
      {laps >= 1 && <SvgText p={[CX, CY + 3]} text={String(Math.floor(laps + 0.001))} size={68} color={VIO} />}
    </g>
  );
};

// ---------------------------------------------------------------- right-panel pieces
const PX = 1000;
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, start, end, size = 50, color = C.ink, weight = 800, w = 860, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in when it is said. Strings are KaTeX; the last part may take its own colour. */
const Row: React.FC<{ y: number; parts: Part[]; x?: number; end?: number; size?: number; color?: string; last?: string; strike?: number; box?: boolean }> = ({
  y, parts, x = PX, end = INF, size = 60, color = C.ink, last, strike, box,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: win(f, parts[0][1], end), ...(box && { background: '#fff', borderRadius: 22, padding: '10px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }) }}>
      {parts.map(([t, s], i) => {
        const col = last && i === parts.length - 1 ? last : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: F(f, s, 8), transform: `translateY(${(1 - F(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -10, top: '50%', width: `calc(${F(f, strike, 14) * 100}% + 20px)`, height: 10, marginTop: -5, borderRadius: 5, background: RED, opacity: 0.9 }} />}
    </div>
  );
};

const Chip: React.FC<{ y: number; x?: number; start: number; end?: number; letter: string; value: string; strike?: number }> = ({ x = PX, y, start, end = INF, letter, value, strike }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: win(f, start, end), background: RED, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {letter} · {value}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -12, top: '50%', width: `calc(${F(f, strike, 12) * 100}% + 24px)`, height: 12, marginTop: -6, borderRadius: 6, background: C.ink }} />}
    </div>
  );
};

const CHOICES = ['30°', '36°', '45°', '60°', '90°'];
/** Choices A–E. `hlAt[i]` = frame chip i is read aloud; from `winAt` choice C turns green with a check. */
const Choices: React.FC<{ y: number; start?: number; hlAt?: number[]; winAt?: number }> = ({ y, start = 0, hlAt, winAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 990, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const won = i === 2 && f >= winAt;
        const hl = hlAt ? F(f, hlAt[i], 6) * (1 - F(f, hlAt[i] + 24, 10)) : 0;
        const p = F(f, start + i * 3, 10);
        return (
          <div key={i} style={{ opacity: p * (i === 2 ? 1 : 1 - 0.55 * F(f, winAt, 10)), transform: `translateY(${(1 - p) * 24}px)`, background: won ? C.green : C.card, color: won ? '#fff' : C.ink, borderRadius: 18, padding: '10px 14px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: `0 4px 14px rgba(30,40,80,0.07), 0 0 0 ${hl * 6}px ${VIO}` }}>
            <span style={{ color: won ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{won && ' ✓'}
          </div>
        );
      })}
    </div>
  );
};

const QuestionCard: React.FC<{ start?: number; hl?: number[] }> = ({ start = -30, hl = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, text: string) => (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${F(f, hl[i] ?? INF, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{text}</span>
  );
  return (
    <div style={{ position: 'absolute', left: 990, top: 124, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 32px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {mk(0, 'Eight points are evenly spaced on a circle.')} {mk(1, 'A star is drawn by joining each point to the third point after it, going around the circle, as shown.')} {mk(2, 'What is the measure, in degrees, of the angle at each tip of the star?')}
    </div>
  );
};

/** Pause card: short question, optional choices, countdown at 3/4 size. */
const PausePanel: React.FC<{ scene: Scene; choices?: boolean; children: React.ReactNode }> = ({ scene, choices, children }) => (
  <>
    <div style={{ position: 'absolute', left: 990, top: 124, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 32px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>{children}</div>
    {choices && <Choices y={356} start={-30} />}
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.75)', transformOrigin: '1430px 800px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
    </div>
  </>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Big rule card: angle = 1/2 x arc. */
const Rule: React.FC<{ y: number; start: number; half: number }> = ({ y, start, half }) => (
  <Row y={y} size={68} box parts={[[cl(GRN_D, '\\text{angle}'), start], ['=', start], [`\\dfrac{1}{2} \\times ${cl(AMB_D, '\\text{arc}')}`, half]]} />
);

/** The star with tip 1 marked and its two lines strong. */
const TipOne: React.FC<{ P: Pt[]; k: number; o?: number; o1?: number; o2?: number }> = ({ P, k, o = 1, o1 = 1, o2 = 1 }) => (
  <g opacity={o}>
    <Wedge P={P} k={k} i={0} r={70} o={0.5} />
    <Seg a={P[0]} b={lerp(P[0], P[k], o1)} color={GRN} w={11} o={o1 > 0 ? 1 : 0} />
    <Seg a={P[0]} b={lerp(P[0], P[P.length - k], o2)} color={GRN} w={11} o={o2 > 0 ? 1 : 0} />
  </g>
);

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = wf(scene, 0, 'eight lines');
  const draw = Math.max(0, Math.min(8, (f - l0) / 11));
  const sharp = wf(scene, 0, 'how sharp');
  return (
    <>
      <Stage>
        <CircleBase />
        <Wedge P={P8} k={3} i={0} r={46 + 30 * F(f, sharp, 12)} o={0.6 * F(f, sharp, 10)} />
        <Chords P={P8} k={3} draw={draw} />
        <Dots P={P8} start={(i) => i * 3 - 6} />
        <circle cx={P8[0][0]} cy={P8[0][1]} r={24 + 60 * F(f, sharp, 20)} fill="none" stroke={GRN} strokeWidth={7} opacity={F(f, sharp, 4) * (1 - 0.6 * F(f, sharp + 14, 14))} />
      </Stage>
      <Tx x={1440} y={390} start={sharp} size={84} weight={900} w={860} align="center">
        How <span style={{ color: GRN_D }}>sharp</span>?
      </Tx>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pts = win(f, wf(scene, 1, 'eight points'), wf(scene, 1, 'circle') + 16);
  const third = wf(scene, 2, 'third');
  const after = wf(scene, 2, 'after it');
  const around = wf(scene, 2, 'going around');
  const star = wf(scene, 2, 'this star');
  const l3 = scene.lines[3].from;
  const hopO = win(f, wf(scene, 2, 'joined'), l3);
  const hop = (j: number) => third - 12 + j * 11;
  const sweep = Math.max(0, Math.min(8, ((f - around) / (star - around)) * 8));
  const tips = win(f, wf(scene, 3, 'angle'), scene.lines[4].from);
  return (
    <>
      <Stage>
        <CircleBase />
        {range(8).map((i) => <Wedge key={i} P={P8} k={3} i={i} o={0.6 * tips} r={50 + 10 * tips} />)}
        <Chords P={P8} k={3} />
        <g opacity={hopO}>
          <Chords P={P8} k={3} draw={sweep} color={GRN} w={10} />
          <Seg a={P8[0]} b={lerp(P8[0], P8[3], F(f, after, 14))} color={GRN} w={12} o={f >= after ? 1 : 0} />
          {range(3).map((j) => (
            <g key={j} opacity={F(f, hop(j), 6)}>
              <path d={pathOf(range(61).map((s) => polar(thOf(8, j + s / 60), R + 14 + 34 * Math.sin((Math.PI * s) / 60))))} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
              <SvgText p={polar(thOf(8, j + 0.5), R + 84)} text={String(j + 1)} size={50} color={VIO} />
            </g>
          ))}
        </g>
        <Dots P={P8} hi={pts} />
      </Stage>
      <QuestionCard start={2} hl={[wf(scene, 1, 'eight points'), wf(scene, 2, 'each point'), wf(scene, 3, 'what is')]} />
      <Choices y={600} start={6} hlAt={[wf(scene, 4, 'thirty'), wf(scene, 4, 'thirty six'), wf(scene, 4, 'forty five'), wf(scene, 4, 'sixty'), wf(scene, 4, 'ninety')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tip = wf(scene, 0, 'sharp points');
  const ang = wf(scene, 0, 'narrow corner');
  const all = wf(scene, 1, 'all eight');
  const one = wf(scene, 1, 'only need');
  const back = F(f, one, 10);
  return (
    <>
      <Stage>
        <CircleBase />
        {range(8).map((i) => {
          const on = i === 0 ? F(f, tip, 10) : F(f, all + i * 5, 8) * (1 - 0.75 * back);
          return <Wedge key={i} P={P8} k={3} i={i} o={0.55 * on} r={i === 0 ? 56 + 40 * F(f, ang, 14) : 56} />;
        })}
        <Chords P={P8} k={3} />
        <Dots P={P8} />
        <circle cx={P8[0][0]} cy={P8[0][1] + 20} r={62} fill="none" stroke={GRN} strokeWidth={7} opacity={Math.max(win(f, tip, all), back)} />
      </Stage>
      <QuestionCard />
      <Choices y={600} start={-30} />
      <Tx x={PX} y={736} start={ang} end={all - 10} size={52} weight={900}>
        <span style={{ color: GRN_D }}>tip angle</span> = the narrow corner
      </Tx>
      <Tx x={PX} y={736} start={all} size={52} weight={900}>
        All 8 tips match. <span style={{ color: GRN_D, opacity: back }}>Find just 1.</span>
      </Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <CircleBase />
      <Wedge P={P8} k={3} i={0} r={70} o={0.5} />
      <Chords P={P8} k={3} />
      <Dots P={P8} />
    </Stage>
    <PausePanel scene={scene} choices>
      8 evenly spaced points, each joined to the 3rd point after it. What is the angle at each tip?
    </PausePanel>
  </>
);

// ---------------------------------------------------------------- solution 1
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n0 = wf(scene, 0, 'one to eight');
  const n1 = wf(scene, 0, 'circle');
  const tip = wf(scene, 1, 'tip one');
  const [four, six] = [wf(scene, 1, 'point four', 1), wf(scene, 1, 'point six', 1)];
  const cut = wf(scene, 2, 'cut off');
  const arcW = wf(scene, 3, 'arc');
  const clear1 = scene.lines[4].from;
  const [g0, g1] = [wf(scene, 4, 'five'), wf(scene, 4, 'six')];
  const whole = wf(scene, 4, 'whole circle');
  const fact = scene.lines[6].from;
  const mini = wf(scene, 7, 'opens onto');
  const ans = wf(scene, 9, 'forty five');
  const swap = wf(scene, 8, 'ninety'); // the 180° check stays readable until our own 90° ÷ 2 starts
  const mO = win(f, scene.lines[7].from, swap);
  const mc: Pt = [1190, 640];
  const mr = 115;
  const gapsO = win(f, g0, INF);
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} o={1 - 0.72 * F(f, tip, 12)} />
        <TipOne P={P8} k={3} o={F(f, tip, 10)} o1={F(f, wf(scene, 1, 'one line'), 24)} o2={F(f, wf(scene, 1, 'other goes'), 24)} />
        <path d={pathOf(arcPts(8, 3, 5), F(f, cut, 24))} fill="none" stroke={AMB} strokeWidth={24} opacity={f >= cut ? 1 : 0} />
        <Gaps n={8} a={5} count={6} start={(j) => whole + j * 5} o={0.35 * (1 - F(f, wf(scene, 5, 'ninety'), 10))} />
        {gapsO > 0 && <Gaps n={8} a={3} count={2} start={(j) => (j ? g1 : g0) - 6} />}
        <Dots P={P8} />
        <Nums n={8} start={(i) => n0 + ((n1 - n0) * i) / 7} hot={(i) => (i === 3 && f >= four ? 1 : i === 5 && f >= six ? 1 : i === 0 && f >= tip ? 1 : 0)} />
        <SvgText p={polar(rad(70), R + 66)} text="90°" size={50} color={AMB_D} o={F(f, wf(scene, 5, 'ninety'), 10)} />
        <SvgText p={[CX, 326]} text="45°" size={50} color={GRN_D} o={F(f, ans, 8)} />
        {mO > 0 && (
          <g opacity={mO}>
            <circle cx={mc[0]} cy={mc[1]} r={mr} fill="#fff" stroke={C.line} strokeWidth={6} />
            <path d={`M ${mc[0] - mr} ${mc[1]} A ${mr} ${mr} 0 0 0 ${mc[0] + mr} ${mc[1]}`} fill="none" stroke={AMB} strokeWidth={16} opacity={F(f, mini, 10)} />
            <path d={wedgePath([mc[0], mc[1] - mr], rad(45), rad(135), 50)} fill={GRN} fillOpacity={0.4} />
            <Seg a={[mc[0], mc[1] - mr]} b={[mc[0] - mr, mc[1]]} color={C.ink} w={8} />
            <Seg a={[mc[0], mc[1] - mr]} b={[mc[0] + mr, mc[1]]} color={C.ink} w={8} />
            <SvgText p={[mc[0], mc[1] + mr + 44]} text="180°" size={52} color={AMB_D} o={F(f, wf(scene, 7, 'one hundred eighty'), 8)} />
            <SvgText p={[mc[0], mc[1] - mr - 38]} text="90°" size={52} color={GRN_D} o={F(f, wf(scene, 7, 'ninety'), 8)} />
          </g>
        )}
      </Stage>
      {/* lines 1–3 */}
      <Row y={170} end={clear1} parts={[['1 \\to 4', four], [<>3 ahead</>, wf(scene, 1, 'ahead')]]} last={GRN_D} />
      <Row y={270} end={clear1} parts={[['1 \\to 6', six], [<>3 back</>, wf(scene, 1, 'back')]]} last={GRN_D} />
      <Tx x={PX} y={410} start={cut} end={clear1} size={54} weight={900}>
        The piece across from the tip<span style={{ opacity: F(f, arcW, 8) }}> is an <span style={{ color: AMB_D }}>arc</span>.</span>
      </Tx>
      <Row y={600} end={clear1} box parts={[['\\text{whole circle} = 360^\\circ', wf(scene, 3, 'whole circle') + 8]]} />
      {/* lines 4–5 */}
      <Row y={170} end={fact} parts={[[<span style={{ color: AMB_D }}>2 gaps</span>, wf(scene, 4, 'two gaps')], [<>out of 8</>, wf(scene, 4, 'eight')]]} />
      <Row y={280} end={fact} size={64} parts={[['\\dfrac{2}{8}', wf(scene, 4, 'eight')], ['= \\dfrac{1}{4} \\text{ of the circle}', wf(scene, 4, 'one fourth')]]} />
      <Row y={480} end={fact} size={64} parts={[['360^\\circ \\div 4', wf(scene, 5, 'three hundred sixty')], ['= 90^\\circ', wf(scene, 5, 'ninety')]]} last={AMB_D} />
      {/* lines 6–9 */}
      <Row y={130} parts={[[cl(AMB_D, '\\text{arc} = 90^\\circ'), fact]]} />
      <Rule y={240} start={wf(scene, 6, 'angle')} half={wf(scene, 6, 'half')} />
      <Row x={1400} y={600} end={swap} size={56} parts={[['180^\\circ \\div 2', wf(scene, 7, 'the angle')], ['= 90^\\circ', wf(scene, 7, 'ninety')]]} />
      <Row y={500} size={76} parts={[['90^\\circ', swap], ['\\div \\, 2 =', wf(scene, 8, 'half')], ['45^\\circ', ans]]} last={GRN_D} />
      <Choices y={690} start={swap} winAt={wf(scene, 9, 'choice c')} />
      <Confetti x={1400} y={540} start={ans} seed={5} />
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------------------------------------------------------------- solution 2
const ORDER = [1, 4, 7, 2, 5, 8, 3, 6, 1];
/** Where line 1-4 crosses line 8-3. */
const CROSS: Pt = (() => {
  const [a, b, c, d] = [P8[0], P8[3], P8[7], P8[2]];
  const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
  return lerp(a, b, ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den);
})();
const spinPt = ([x, y]: Pt, a: number): Pt => [CX + (x - CX) * Math.cos(a) - (y - CY) * Math.sin(a), CY + (x - CX) * Math.sin(a) + (y - CY) * Math.cos(a)];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = sq(scene, 0, 'one four seven two five eight three six home');
  let walk = 0;
  t.forEach((x, j) => { if (j < 8 && f >= x) walk = j + Math.min(1, (f - x) / (t[j + 1] - x)); });
  const [l1, l2, l3] = [1, 2, 3].map((i) => scene.lines[i].from);
  // line 1: slide along 1-4, straight through the crossing, then stop and turn at point 4
  const cr = wf(scene, 1, 'crossing');
  const tips = wf(scene, 1, 'tips');
  const left = wf(scene, 1, 'left');
  const s1 = 0.75 * F(f, l1, 60) + 0.25 * F(f, l1 + 60, tips - l1 - 60);
  const turnP = F(f, left - 12, 16);
  const th = dirAng(P8[0], P8[3]);
  const ant1 = lerp(P8[0], P8[3], s1);
  const ext: Pt = [P8[3][0] + 100 * Math.cos(th), P8[3][1] + 100 * Math.sin(th)];
  // line 2: the copy spins about the centre by three gaps
  const spin = wf(scene, 2, 'spun');
  const gapsW = wf(scene, 2, 'three gaps');
  const a = -rad(135) * F(f, spin, gapsW + 16 - spin);
  const o2 = win(f, l2, l3);
  const laps0 = wf(scene, 3, "that's three");
  const laps = Math.max(0, Math.min(3, ((f - laps0) / (wf(scene, 3, 'circle') - laps0)) * 3));
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} o={0.28} />
        <Chords P={P8} k={3} draw={walk} color={GRN} w={10} o={1 - F(f, l1, 10)} />
        <g opacity={win(f, l1, l2)}>
          <Seg a={P8[0]} b={ant1} color={GRN} w={10} />
          <circle cx={CROSS[0]} cy={CROSS[1]} r={38} fill="none" stroke={GRN_D} strokeWidth={6} opacity={win(f, cr, tips)} />
          <TurnWedge P={P8} k={3} i={3} r={90} o={0.5 * turnP} />
          <Seg a={P8[3]} b={ext} color={VIO} w={7} dash="12 12" o={F(f, tips, 10)} />
        </g>
        {o2 > 0 && (
          <g opacity={o2}>
            <Gaps n={8} a={0} count={3} start={(j) => gapsW - 16 + j * 12} />
            <Seg a={P8[0]} b={P8[3]} color={GRN} w={10} />
            <Seg a={spinPt(P8[0], a)} b={spinPt(P8[3], a)} color={VIO} w={11} o={F(f, wf(scene, 2, 'one before'), 8)} />
            <circle cx={CX} cy={CY} r={13} fill={VIO} opacity={F(f, wf(scene, 2, 'center') - 8, 8)} />
            <TurnWedge P={P8} k={3} i={3} r={80} o={0.5 * F(f, wf(scene, 2, 'each turn'), 10)} />
          </g>
        )}
        {f >= l3 && range(8).map((i) => <TurnWedge key={i} P={P8} k={3} i={walkIdx(8, 3, i + 1)} o={0.5 * F(f, l3 + i * 4, 8)} />)}
        <Dots P={P8} />
        <Nums n={8} />
        <Laps laps={laps} o={F(f, laps0, 10)} />
        <Ant {...antAt(P8, 3, walk)} o={win(f, t[0] - 10, l1)} />
        <Ant p={ant1} ang={th - rad(135) * turnP} o={win(f, l1, l2)} />
      </Stage>
      {/* walk order */}
      {f < l3 && (
        <div style={{ position: 'absolute', left: PX, top: 170, display: 'flex', alignItems: 'center', gap: 9, fontSize: 58, fontWeight: 900, opacity: win(f, t[0] - 8, l3) }}>
          {ORDER.map((n, j) => (
            <span key={j} style={{ display: 'contents' }}>
              {j > 0 && <span style={{ fontSize: 48, color: C.muted, opacity: F(f, t[j], 6) }}>→</span>}
              <span style={{ color: GRN_D, opacity: F(f, t[j], 6) }}>{n}</span>
            </span>
          ))}
        </div>
      )}
      <Tx x={PX} y={330} start={cr} end={l2 - 10} size={56} weight={900}>
        At a crossing: <span style={{ color: GRN_D }}>straight on</span>
      </Tx>
      <Tx x={PX} y={440} start={tips} end={l2 - 10} size={56} weight={900}>
        At a tip: <span style={{ color: VIO }}>turn left</span>
      </Tx>
      <Tx x={PX} y={330} start={spin} end={l3 - 10} size={56} weight={900}>
        <span style={{ color: VIO }}>Next line</span> = this one,<br />spun <span style={{ color: AMB_D }}>3 gaps</span>
      </Tx>
      <Row y={530} end={laps0} box parts={[[<>each <span style={{ color: VIO }}>turn</span></>, wf(scene, 2, 'each turn')], [<>= <span style={{ color: AMB_D }}>3 gaps</span></>, wf(scene, 2, 'three gaps', 0, 0, 1)]]} />
      {/* lines 3–4 */}
      <Row y={180} parts={[['8 \\times 3', l3 + 2], ['= 24 \\text{ gaps}', wf(scene, 3, 'twenty four')]]} />
      <Row y={300} parts={[['24 \\div 8', laps0], ['= 3 \\text{ times around}', wf(scene, 3, 'three times')]]} />
      <Row y={420} parts={[[<><span style={{ color: VIO }}>3 full turns</span></>, wf(scene, 3, 'three full')]]} />
      <Row y={560} size={68} parts={[['3 \\times 360^\\circ', wf(scene, 4, 'three times')], ['= 1080^\\circ', wf(scene, 4, 'one thousand')]]} last={VIO} />
      <Tx x={PX} y={670} start={wf(scene, 4, 'one thousand')} size={52} color={C.muted}>all 8 turns together</Tx>
    </>
  );
};

const Sol2Tip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V: Pt = [1420, 440];
  const thIn = dirAng(P8[0], P8[5]); // toward point 6, where the ant came from
  const thN = dirAng(P8[0], P8[3]); // toward point 4, where it goes next
  const ext = thIn + Math.PI;
  const end = (a: number, l: number): Pt => [V[0] + l * Math.cos(a), V[1] + l * Math.sin(a)];
  const l3 = scene.lines[3].from;
  const mul = wf(scene, 3, 'one hundred eighty');
  const sch = win(f, wf(scene, 0, 'zoom'), mul); // stays until the first row, so "turn" can be read
  const dash = F(f, wf(scene, 0, 'dashed'), 20);
  const nl = F(f, wf(scene, 2, 'new line'), 16);
  const [tip, turn] = [F(f, wf(scene, 2, 'tip angle'), 8), F(f, wf(scene, 2, 'turn'), 8)];
  const semi = wf(scene, 1, 'straight line');
  const whole = 1 - F(f, wf(scene, 2, 'two parts'), 10);
  const all = F(f, l3, 12);
  const rest = wf(scene, 4, 'take away');
  const ans = wf(scene, 5, 'forty five');
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} o={0.3} />
        {range(8).map((i) => (
          <g key={i}>
            <Wedge P={P8} k={3} i={i} o={i === 0 ? 0.5 : 0.5 * all} />
            <TurnWedge P={P8} k={3} i={i} o={0.5 * all * (1 - F(f, rest, 14))} />
          </g>
        ))}
        <Dots P={P8} />
        <Nums n={8} />
        <circle cx={P8[0][0]} cy={P8[0][1]} r={28} fill="none" stroke={GRN} strokeWidth={6} opacity={sch} />
        {sch > 0 && (
          <g opacity={sch}>
            <path d={wedgePath(V, thIn, thN, 120)} fill={GRN} fillOpacity={0.4} stroke={GRN} strokeWidth={4} opacity={tip} />
            <path d={wedgePath(V, thN, ext, 150)} fill={VIO} fillOpacity={0.35} stroke={VIO} strokeWidth={4} opacity={turn} />
            <Seg a={V} b={end(thIn, 340)} color={C.ink} w={10} />
            <Seg a={V} b={end(thN, 340 * nl)} color={GRN_D} w={10} o={nl > 0 ? 1 : 0} />
            <Seg a={V} b={end(ext, 290 * dash)} color={VIO} w={8} dash="16 14" o={dash > 0 ? 1 : 0} />
            <path d={pathOf(range(61).map((s) => end(thIn + (Math.PI * s) / 60, 90)), F(f, semi, 24))} fill="none" stroke={C.ink} strokeWidth={6} opacity={f < semi ? 0 : whole} />
            <circle cx={V[0]} cy={V[1]} r={14} fill={C.ink} />
            <Ant p={end(thIn, 270 - 90 * F(f, wf(scene, 0, 'way'), 30))} ang={ext} o={1 - F(f, scene.lines[2].from, 10)} />
            <SvgText p={end(thIn + Math.PI / 2, 175)} text="180°" size={60} o={F(f, wf(scene, 1, 'one hundred eighty'), 8) * whole} />
            <SvgText p={end((thIn + thN) / 2, 165)} text="tip" size={54} color={GRN_D} o={tip} />
            <SvgText p={end((thN + ext) / 2, 215)} text="turn" size={54} color={VIO} o={turn} />
          </g>
        )}
      </Stage>
      <Row y={150} parts={[['8 \\times 180^\\circ', mul], ['= 1440^\\circ', wf(scene, 3, 'one thousand')]]} />
      <Tx x={PX} y={232} start={wf(scene, 3, 'one thousand')} size={50} color={C.muted}>
        all <span style={{ color: GRN_D }}>tips</span> + all <span style={{ color: VIO }}>turns</span>
      </Tx>
      <Row y={330} parts={[['1440^\\circ', rest], [cl(VIO, '- \\, 1080^\\circ'), wf(scene, 4, 'one thousand')], ['= 360^\\circ', wf(scene, 4, 'three hundred')]]} last={GRN_D} />
      <Tx x={PX} y={412} start={wf(scene, 4, 'all eight')} size={50} color={C.muted}>
        all 8 <span style={{ color: GRN_D }}>tips</span>
      </Tx>
      <Row y={510} size={72} parts={[['360^\\circ \\div 8', wf(scene, 5, 'three hundred')], ['= 45^\\circ', ans]]} last={GRN_D} />
      <Choices y={630} start={scene.lines[5].from} winAt={ans + 12} />
      <Chime start={lineEnd(scene, 5)} />
      <Row y={745} box parts={[[<>Total of <span style={{ color: GRN_D }}>all</span> the tips? Walk it!</>, wf(scene, 6, 'total', 0, -8)]]} />
    </>
  );
};

// ---------------------------------------------------------------- traps
const FiveStar: React.FC<{ o: number; arcAt: number }> = ({ o, arcAt }) => {
  const f = useCurrentFrame();
  const P = ring(5);
  return o <= 0 ? null : (
    <g opacity={o}>
      <CircleBase />
      <Chords P={P} k={2} />
      <TipOne P={P} k={2} />
      <path d={pathOf(arcPts(5, 2, 3), F(f, arcAt, 16))} fill="none" stroke={AMB} strokeWidth={24} opacity={f >= arcAt ? 1 : 0} />
      <Dots P={P} />
    </g>
  );
};

const RX = (v: number) => 1010 + (v - 30) * 7;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((l) => l.from);
  const toB = wf(scene, 1, 'thirty six');
  const five = win(f, wf(scene, 1, 'classic') - 20, wf(scene, 2, 'but our') + 4);
  const g = [wf(scene, 4, 'forty five'), wf(scene, 4, 'two gaps'), wf(scene, 4, 'three make')];
  const vals = [g[0], wf(scene, 4, 'ninety'), wf(scene, 4, 'one hundred')];
  const bad = [wf(scene, 5, 'sixty'), wf(scene, 5, 'one hundred')];
  const sits = wf(scene, 0, 'sits on');
  const no = wf(scene, 5, "can't");
  const ruler = F(f, g[0] - 10, 10);
  return (
    <>
      <Stage>
        <g opacity={1 - five}>
          <CircleBase />
          <Chords P={P8} k={3} o={0.3} />
          <TipOne P={P8} k={3} o={1 - 0.7 * F(f, L[4], 12)} />
          <path d={pathOf(arcPts(8, 3, 5), F(f, wf(scene, 0, 'arc') - 8, 16))} fill="none" stroke={AMB} strokeWidth={24} opacity={f >= wf(scene, 0, 'arc') - 8 && f < L[3] ? 1 : 0} />
          {f >= L[4] && <Gaps n={8} a={3} count={3} start={(j) => g[j]} />}
          <Dots P={P8} />
          <circle cx={P8[0][0]} cy={P8[0][1]} r={34} fill="none" stroke={RED} strokeWidth={7} opacity={win(f, sits, L[1])} />
        </g>
        <FiveStar o={five} arcAt={wf(scene, 1, 'arcs')} />
        {ruler > 0 && (
          <g opacity={ruler}>
            <line x1={RX(30)} y1={670} x2={RX(150)} y2={670} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            {[45, 90, 135].map((v, i) => (
              <g key={v} opacity={F(f, vals[i], 8)}>
                <line x1={RX(v)} y1={644} x2={RX(v)} y2={696} stroke={AMB} strokeWidth={12} strokeLinecap="round" />
                <SvgText p={[RX(v), 608]} text={`${v}°`} size={54} color={AMB_D} />
              </g>
            ))}
            {[60, 120].map((v, i) => (
              <g key={v} opacity={F(f, bad[i], 8)}>
                <circle cx={RX(v)} cy={670} r={17} fill={RED} />
                <SvgText p={[RX(v), 734]} text={`${v}°`} size={54} color={RED} />
              </g>
            ))}
          </g>
        )}
      </Stage>
      {/* E */}
      <Chip y={150} start={2} end={toB} letter="E" value="90°" />
      <Row y={290} end={toB} parts={[[cl(AMB_D, '\\text{arc} = 90^\\circ'), wf(scene, 0, 'whole arc')]]} />
      <Row y={400} end={toB} parts={[['\\text{tip} = 90^\\circ', wf(scene, 0, 'but the tip')]]} strike={wf(scene, 0, 'its angle')} />
      <Row y={510} end={toB} parts={[['\\text{tip} = \\dfrac{1}{2} \\times \\text{arc}', wf(scene, 0, 'is only')]]} color={GRN_D} />
      {/* B */}
      <Chip y={150} start={toB} end={L[3]} letter="B" value="36°" />
      <Tx x={PX} y={280} start={wf(scene, 1, 'classic')} end={L[3] - 10} size={54} weight={900}>the five-pointed star</Tx>
      <Row y={385} end={L[3]} parts={[['360^\\circ \\div 5', wf(scene, 1, 'one fifth')], ['= 72^\\circ', wf(scene, 2, 'seventy two')]]} last={AMB_D} />
      <Row y={490} end={L[3]} parts={[['72^\\circ \\div 2', wf(scene, 2, 'half')], ['= 36^\\circ', wf(scene, 2, 'thirty six')]]} />
      <Tx x={PX} y={620} start={wf(scene, 2, 'eight points')} end={L[3] - 10} size={56} weight={900} color={RED}>Our star has 8 points, not 5!</Tx>
      {/* A and D */}
      <Chip y={140} start={wf(scene, 3, 'thirty')} letter="A" value="30°" strike={no} />
      <Row x={1310} y={146} parts={[['\\text{needs arc}', wf(scene, 3, 'their arcs')], ['60^\\circ', wf(scene, 3, 'be sixty', 1)]]} last={RED} />
      <Chip y={260} start={wf(scene, 3, 'sixty')} letter="D" value="60°" strike={no} />
      <Row x={1310} y={266} parts={[['\\text{needs arc}', wf(scene, 3, 'their arcs')], ['120^\\circ', wf(scene, 3, 'one hundred')]]} last={RED} />
      <Row y={400} parts={[[<>1 gap:</>, wf(scene, 4, 'each gap')], ['360^\\circ \\div 8', wf(scene, 4, 'three hundred')], ['= 45^\\circ', g[0]]]} last={AMB_D} />
      <Tx x={PX} y={500} start={g[1]} size={50} color={C.muted}>arcs you can make: 1, 2, 3 gaps</Tx>
    </>
  );
};

// ---------------------------------------------------------------- variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [n0, n1] = [wf(scene, 0, 'nine points'), wf(scene, 0, 'spaced')];
  const [d0, d1] = [wf(scene, 1, 'joined'), wf(scene, 1, 'after it')];
  const draw = Math.max(0, Math.min(9, ((f - d0) / (d1 + 10 - d0)) * 9));
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P9} k={2} draw={draw} />
        <Dots P={P9} start={(i) => n0 + ((n1 - n0) * i) / 8} />
      </Stage>
      <Tx x={PX} y={220} start={n0} size={60} weight={900} w={880}>
        <span style={{ color: GRN_D }}>9</span> points, evenly spaced
      </Tx>
      <Tx x={PX} y={340} start={d0} size={60} weight={900} w={880}>
        each joined to the <span style={{ color: VIO }}>2nd</span> point after it
      </Tx>
      <Row y={560} size={64} box parts={[['\\text{angle at each tip} = \\, ?', wf(scene, 1, 'what is')]]} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <CircleBase />
      <Chords P={P9} k={2} />
      <Dots P={P9} />
    </Stage>
    <PausePanel scene={scene}>
      9 evenly spaced points, each joined to the 2nd point after it. What is the angle at each tip?
    </PausePanel>
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [n0, n1] = [wf(scene, 0, 'one to nine'), wf(scene, 0, 'nine') + 14];
  const tip = wf(scene, 0, "tip one's");
  const [three, eight] = [wf(scene, 0, 'three'), wf(scene, 0, 'eight')];
  const g0 = wf(scene, 1, 'three to eight');
  const ans = wf(scene, 3, 'one hundred');
  const l4 = scene.lines[4].from;
  const walk0 = wf(scene, 4, 'ant');
  const walk = Math.max(0, Math.min(9, ((f - walk0) / (wf(scene, 4, 'full turns') + 10 - walk0)) * 9));
  const old = 1 - F(f, l4 - 8, 8);
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P9} k={2} o={1 - 0.7 * F(f, tip, 12)} />
        <g opacity={old}>
          <TipOne P={P9} k={2} o={F(f, tip, 10)} o1={F(f, three - 14, 18)} o2={F(f, eight - 14, 18)} />
          <Gaps n={9} a={2} count={5} start={(j) => g0 + 6 + j * 9} />
        </g>
        <Chords P={P9} k={2} draw={walk} color={GRN} w={10} o={1 - old} />
        {f >= l4 && range(9).map((i) => <TurnWedge key={i} P={P9} k={2} i={walkIdx(9, 2, i + 1)} o={walk >= i + 1 ? 0.5 : 0} r={48} />)}
        <Dots P={P9} />
        <Nums n={9} start={(i) => n0 + ((n1 - n0) * i) / 8} hot={(i) => (f < l4 && ((i === 0 && f >= tip) || (i === 2 && f >= three) || (i === 7 && f >= eight)) ? 1 : 0)} />
        <SvgText p={[CX, 298]} text="100°" size={52} color={GRN_D} o={F(f, ans, 8) * old} />
        <Laps laps={Math.floor((walk * 2) + 0.001) / 9} o={F(f, walk0, 10)} />
        <Ant {...antAt(P9, 2, walk)} o={win(f, l4, scene.lines[5].from)} />
      </Stage>
      <Row y={170} end={l4} parts={[['3 \\to 8', g0], [<>= 5 gaps</>, wf(scene, 1, 'five gaps')]]} last={AMB_D} />
      <Row y={290} end={l4} parts={[['360^\\circ \\div 9', wf(scene, 1, 'three hundred')], ['= 40^\\circ', wf(scene, 1, 'forty')], [<>each gap</>, wf(scene, 1, 'forty')]]} />
      <Row y={410} end={l4} parts={[['5 \\times 40^\\circ', scene.lines[2].from + 2], ['= 200^\\circ', wf(scene, 2, 'two hundred')]]} last={AMB_D} />
      <Row y={550} end={l4} size={76} parts={[['200^\\circ \\div 2 =', wf(scene, 2, 'half')], ['100^\\circ', ans]]} last={GRN_D} />
      <Confetti x={1400} y={590} start={ans} seed={9} />
      <Chime start={lineEnd(scene, 3)} />
      {/* check with the ant */}
      <Row y={140} parts={[['9 \\times 2', wf(scene, 4, 'nine turns')], ['= 18 \\text{ gaps}', wf(scene, 4, 'eighteen')]]} />
      <Row y={240} parts={[['18 \\div 9', wf(scene, 4, "that's two")], ['= 2 \\text{ full turns}', wf(scene, 4, 'two full')]]} />
      <Row y={340} parts={[['2 \\times 360^\\circ', wf(scene, 4, 'turns', 0, 6, 1)], ['= 720^\\circ', wf(scene, 4, 'seven hundred')]]} last={VIO} />
      <Row y={460} parts={[['9 \\times 180^\\circ', scene.lines[5].from + 2], ['= 1620^\\circ', wf(scene, 5, 'one thousand')]]} />
      <Row y={560} parts={[['1620^\\circ', wf(scene, 5, 'take away')], [cl(VIO, '- \\, 720^\\circ'), wf(scene, 5, 'seven hundred')], ['= 900^\\circ', wf(scene, 5, 'nine hundred')]]} last={GRN_D} />
      <Row y={690} size={72} parts={[['900^\\circ \\div 9', scene.lines[6].from + 2], ['= 100^\\circ', wf(scene, 6, 'one hundred')], ['\\checkmark', wf(scene, 6, 'matches')]]} color={GRN_D} />
    </>
  );
};

// ---------------------------------------------------------------- recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arc = wf(scene, 0, 'arc across');
  const [c, d, h] = [wf(scene, 1, 'count'), wf(scene, 1, 'turn them'), wf(scene, 1, 'take half')];
  return (
    <>
      <Stage>
        <CircleBase />
        <Chords P={P8} k={3} o={0.3} />
        <TipOne P={P8} k={3} />
        <path d={pathOf(arcPts(8, 3, 5), F(f, arc, 16))} fill="none" stroke={AMB} strokeWidth={24} opacity={f >= arc ? 1 : 0} />
        <Gaps n={8} a={3} count={2} start={(j) => c + 6 + j * 10} />
        <Dots P={P8} />
      </Stage>
      <Rule y={180} start={wf(scene, 0, 'a tip')} half={wf(scene, 0, 'half')} />
      <Tx x={PX} y={410} start={c} size={58} weight={900}><span style={{ color: AMB_D }}>1.</span> Count the gaps in the arc</Tx>
      <Tx x={PX} y={510} start={d} size={58} weight={900}><span style={{ color: AMB_D }}>2.</span> Turn them into degrees</Tx>
      <Tx x={PX} y={610} start={h} size={58} weight={900}><span style={{ color: GRN_D }}>3.</span> Take half</Tx>
      <SignOff start={wf(scene, 2, 'grab')} text="Stay sharp!" />
    </>
  );
};

// ---------------------------------------------------------------- registration
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol2: Sol2,
  'sol2-tip': Sol2Tip,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): the bank's star with one tip marked "?", no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Guess</span>, <span key="b">the</span>, <span key="c" style={{ color: RED }}>Angle</span>]}>
    <svg viewBox="209 155 630 630" style={{ width: '100%', height: '100%' }}>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.line} strokeWidth={8} />
      <Wedge P={P8} k={3} i={0} r={170} o={0.6} />
      <Chords P={P8} k={3} w={9} />
      <Dots P={P8} r={15} />
      <SvgText p={[CX, 308]} text="?°" size={74} />
    </svg>
  </ThumbFrame>
);
