import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-fourteen-gon-center-odds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GREY = '#b8bfd0';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (the nth match, `skip` = which word of the phrase). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry: vertex k sits k steps clockwise from the top ----------
type Geo = { cx: number; cy: number; R: number; n: number };
const BIG: Geo = { cx: 480, cy: 490, R: 285, n: 14 };
const G10: Geo = { cx: 480, cy: 490, R: 285, n: 10 };
const ang = (g: Geo, k: number) => -Math.PI / 2 + (2 * Math.PI * k) / g.n;
const onC = (g: Geo, k: number, r = g.R): Pt => [g.cx + r * Math.cos(ang(g, k)), g.cy + r * Math.sin(ang(g, k))];
const mod = (a: number, n: number) => ((a % n) + n) % n;

const HIT = [0, 5, 9]; // arcs 5, 4, 5
const HIT2 = [1, 6, 10];
const OUT = [0, 2, 5]; // arcs 2, 3, 9: the center is outside
const SIDE = [0, 3, 7]; // arcs 3, 4, 7: side 0-7 is a diameter

type VM = { k: number; color: string; at: number; r?: number; until?: number };

/** Faint circle + outline + the vertex dots; marks recolor / enlarge single vertices from their frame on. */
const Ngon: React.FC<{ g: Geo; marks?: VM[]; opacity?: number }> = ({ g, marks = [], opacity = 1 }) => {
  const f = useCurrentFrame();
  const pts = range(g.n).map((k) => onC(g, k));
  return (
    <g opacity={opacity}>
      <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="10 12" />
      <Poly pts={pts} color="#c9cedb" width={4} />
      {pts.map(([x, y], k) => {
        const m = marks.filter((q) => q.k === k && f >= q.at && f < (q.until ?? INF)).sort((a, b) => a.at - b.at).pop();
        return <circle key={k} cx={x} cy={y} r={m ? m.r ?? 17 : 11} fill={m ? m.color : C.ink} stroke={m ? '#fff' : 'none'} strokeWidth={3} />;
      })}
    </g>
  );
};

const Center: React.FC<{ g: Geo; color?: string }> = ({ g, color = C.ink }) => <circle cx={g.cx} cy={g.cy} r={13} fill={color} stroke="#fff" strokeWidth={3} />;

const Tri: React.FC<{ g: Geo; set: number[]; color: string; progress?: number; opacity?: number; dots?: boolean }> = ({ g, set, color, progress = 1, opacity = 1, dots = true }) =>
  opacity <= 0 || progress <= 0 ? null : (
    <g opacity={opacity}>
      <Poly pts={[...set].sort((a, b) => a - b).map((k) => onC(g, k))} color={color} width={7} fill={color} fillOpacity={0.18} progress={progress} />
      {dots && set.map((k) => {
        const [x, y] = onC(g, k);
        return <circle key={k} cx={x} cy={y} r={17} fill={color} stroke="#fff" strokeWidth={4} />;
      })}
    </g>
  );

/** Thick arc along the circle, clockwise from vertex a for `steps` steps. */
const Arc: React.FC<{ g: Geo; a: number; steps: number; color: string; opacity: number; width?: number }> = ({ g, a, steps, color, opacity, width = 14 }) => {
  if (opacity <= 0) return null;
  const rr = g.R + 22;
  const trim = 0.14;
  const [x0, y0] = onC(g, a + trim, rr);
  const [x1, y1] = onC(g, a + steps - trim, rr);
  const large = steps - 2 * trim > g.n / 2 ? 1 : 0;
  return <path d={`M ${x0} ${y0} A ${rr} ${rr} 0 ${large} 1 ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} />;
};

/** The half circle from vertex a clockwise for 180 degrees: dashed edge and diameter, optionally shaded. */
const Half: React.FC<{ g: Geo; a: number; opacity: number; shade?: boolean }> = ({ g, a, opacity, shade = false }) => {
  if (opacity <= 0) return null;
  const r = g.R + 8;
  const t0 = ang(g, a);
  const p0 = [g.cx + r * Math.cos(t0), g.cy + r * Math.sin(t0)];
  const p1 = [g.cx + r * Math.cos(t0 + Math.PI), g.cy + r * Math.sin(t0 + Math.PI)];
  return (
    <g opacity={opacity}>
      <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]} Z`} fill={shade ? VIO : 'none'} fillOpacity={0.1} stroke={VIO} strokeWidth={4} strokeDasharray="14 10" />
    </g>
  );
};

const Ring: React.FC<{ g: Geo; k: number; color: string; opacity: number }> = ({ g, k, color, opacity }) => {
  if (opacity <= 0) return null;
  const [x, y] = onC(g, k);
  return <circle cx={x} cy={y} r={26} fill="none" stroke={color} strokeWidth={6} opacity={opacity} />;
};

const SvgText: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );
const Outside: React.FC<{ g: Geo; k: number; text: string; color?: string; opacity: number; d?: number; size?: number }> = ({ g, k, text, color, opacity, d = 62, size = 48 }) => (
  <SvgText p={onC(g, k, g.R + d)} text={text} color={color} opacity={opacity} size={size} />
);
const Line: React.FC<{ g: Geo; a: number; b: number; color: string; opacity: number; width?: number; dash?: boolean }> = ({ g, a, b, color, opacity, width = 6, dash = false }) => {
  if (opacity <= 0) return null;
  const [x0, y0] = onC(g, a);
  const [x1, y1] = onC(g, b);
  return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash ? '14 10' : undefined} opacity={opacity} />;
};

// ---------- text blocks (HTML, absolutely placed) ----------
type Part = [string | React.ReactNode, number];
/** Parts of one equation row on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, soft = false, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the question card and the five choices ----------
const VALS = [T`\dfrac{5}{26}`, T`\dfrac{3}{13}`, T`\dfrac{1}{4}`, T`\dfrac{5}{13}`, T`\dfrac{11}{26}`];

const QCard: React.FC<{ x: number; y: number; w: number; n: number; m?: number[] }> = ({ x, y, w, n, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m[0], `Three of the ${n} vertices`)} of a regular {n}-gon are {mk(m[1], 'chosen at random')}, with every choice equally likely. What is the {mk(m[2], 'probability')} that the center {n === 14 ? <>of the {n}-gon </> : null}is {mk(m[3], 'strictly inside the triangle')}?
    </div>
  );
};

const Choices: React.FC<{ x: number; y: number; w?: number; pulses?: number[]; start?: number }> = ({ x, y, w, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={56} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCorners = wf(scene, 0, 'corners');
  const tMiss = wf(scene, 0, 'miss');
  const tGuess = wf(scene, 0, 'guess');
  return (
    <>
      <Stage>
        <Ngon g={BIG} />
        <Tri g={BIG} set={HIT2} color={C.primary} progress={ease(f, tCorners, 20)} opacity={fadeTo(f, tMiss, 0, 8)} />
        <Tri g={BIG} set={OUT} color={C.red} progress={ease(f, tMiss + 4, 18)} />
        <Center g={BIG} />
      </Stage>
      <Lbl x={1000} y={200} start={6} size={110} weight={900} w={860}>
        Hit or <span style={{ color: C.red }}>miss</span>?
      </Lbl>
      <Lbl x={1000} y={380} start={wf(scene, 0, 'hold')} size={52} color={C.muted} w={860}>Will the triangle hold the center?</Lbl>
      <Chip x={1000} y={560} start={tGuess} color={VIO} size={60}>Guess now!</Chip>
      <div style={{ position: 'absolute', left: 1000, top: 700, ...fadeUp(f, tGuess + 6) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 72, color: VIO }}>Vantee</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
    </>
  );
};

const QG: Geo = { cx: 1560, cy: 470, R: 200, n: 14 };

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCho = wf(scene, 1, 'chosen');
  const tTri = wf(scene, 2, 'triangle');
  const tStr = wf(scene, 2, 'strictly');
  const pulses = [wf(scene, 3, 'five'), wf(scene, 3, 'three'), wf(scene, 3, 'one'), wf(scene, 4, 'five'), wf(scene, 4, 'eleven')];
  return (
    <>
      <QCard x={60} y={150} w={1130} n={14} m={[wf(scene, 1, 'three'), tCho, wf(scene, 2, 'probability'), tStr]} />
      <Stage>
        <Ngon g={QG} marks={HIT2.map((k, i) => ({ k, color: C.primary, at: tCho + 10 + i * 8 }))} />
        <Tri g={QG} set={HIT2} color={C.primary} progress={ease(f, tTri, 22)} />
        <Center g={QG} color={f >= tStr ? C.primary : C.ink} />
        <circle cx={QG.cx} cy={QG.cy} r={32} fill="none" stroke={C.primary} strokeWidth={6} opacity={ease(f, tStr, 10)} />
      </Stage>
      <Choices x={60} y={620} start={4} pulses={pulses} />
    </>
  );
};

const Tag: React.FC<{ y: number; start: number; ok: boolean; children: React.ReactNode }> = ({ y, start, ok, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 880, top: y, fontSize: 56, fontWeight: 900, color: ok ? C.green : C.red, ...fadeUp(f, start) }}>{children}</div>;
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1);
  const s2 = at(scene, 2);
  const cc = f < at(scene, 0, 0.3) ? C.ink : f < s1 ? C.green : C.red;
  return (
    <>
      <Stage>
        <Ngon g={BIG} />
        <Tri g={BIG} set={HIT} color={C.green} progress={ease(f, 4, 22)} opacity={fadeTo(f, s1, 0, 8)} />
        <Tri g={BIG} set={OUT} color={C.red} progress={ease(f, s1 + 4, 20)} opacity={fadeTo(f, s2, 0, 8)} />
        <Tri g={BIG} set={SIDE} color={C.red} progress={ease(f, s2 + 4, 20)} />
        <Center g={BIG} color={cc} />
      </Stage>
      <Tag y={150} start={at(scene, 0, 0.4)} ok>✓ hit</Tag>
      <Tag y={235} start={at(scene, 1, 0.3)} ok={false}>✗ miss</Tag>
      <Tag y={320} start={at(scene, 2, 0.5)} ok={false}>✗ miss: center on a side</Tag>
      <Lbl x={880} y={455} start={4} size={48} weight={700}>Is the center strictly inside the triangle?</Lbl>
      <Choices x={880} y={560} start={4} />
    </>
  );
};

const PG: Geo = { cx: 1140, cy: 430, R: 190, n: 14 };
const PG10: Geo = { cx: 1140, cy: 430, R: 190, n: 10 };
const makePause = (n: 14 | 10): SceneComponent => ({ scene }) => (
  <>
    <QCard x={60} y={150} w={800} n={n} />
    <Stage>
      <Ngon g={n === 14 ? PG : PG10} />
      <Center g={n === 14 ? PG : PG10} />
    </Stage>
    {n === 14 && <Choices x={60} y={676} start={4} />}
    <Countdown scene={scene} seconds={5} x={1640} y={470} tick={TICK} />
  </>
);

// ---- Solution 1: count the misses ----
const Miss: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l3 = L(3), l4 = L(4), l5 = L(5), l6 = L(6);
  const l2 = L(2);
  const grey = [1, 2, 3, 4].map((k) => ({ k, color: GREY, at: L(1, 0.3), r: 13, until: l3 }));
  const lit = range(8).map((k) => ({ k, color: k === 0 ? VIO : '#a99bff', at: l6 + 10 + k * 5 }));
  const centre = f < L(1, 0.2) ? C.ink : f < l3 ? C.green : f < l6 ? C.red : C.ink;
  const halfDash = ease(f, l2 + 10, 12) * fadeTo(f, l5, 0);
  return (
    <>
      <Stage>
        <Half g={BIG} a={0} opacity={halfDash} />
        <Half g={BIG} a={0} shade opacity={ease(f, l5 + 20, 14)} />
        <Ngon g={BIG} marks={[...grey, ...lit]} />
        {/* L1-L2: a hit, its side 0-5 and the arc under it */}
        <Tri g={BIG} set={HIT} color={C.green} progress={ease(f, L(1, 0.05), 20)} opacity={fadeTo(f, l3, 0, 8)} />
        <Line g={BIG} a={0} b={5} color={C.green} width={14} opacity={ease(f, L(1, 0.35), 10) * fadeTo(f, l3, 0, 8)} />
        <Arc g={BIG} a={0} steps={5} color={C.green} opacity={ease(f, L(1, 0.35), 10) * fadeTo(f, l3, 0, 8)} />
        {/* L3: the center is outside; the long empty arc is more than half */}
        <Tri g={BIG} set={OUT} color={C.red} progress={ease(f, l3 + 4, 20)} opacity={fadeTo(f, l4, 0, 8)} />
        <Arc g={BIG} a={5} steps={9} color={C.amber} opacity={ease(f, L(3, 0.35), 10) * fadeTo(f, l4, 0, 8)} />
        {/* L4: exactly half, the side is a diameter */}
        <Tri g={BIG} set={SIDE} color={C.red} progress={ease(f, l4 + 4, 20)} opacity={fadeTo(f, l5 + 60, 0, 10)} />
        <Arc g={BIG} a={7} steps={7} color={C.amber} opacity={ease(f, L(4, 0.3), 10) * fadeTo(f, l5, 0, 8)} />
        <SvgText p={[462, 575]} text="diameter" color={C.amber} anchor="end" opacity={ease(f, wf(scene, 4, 'diameter'), 8) * fadeTo(f, l5, 0, 8)} />
        {/* L5: both example misses sit in the same half */}
        <Tri g={BIG} set={OUT} color={C.red} progress={ease(f, l5 + 50, 18)} opacity={fadeTo(f, l6, 0, 8)} />
        {/* L6: fourteen steps around */}
        {range(14).map((i) => (
          <Outside key={i} g={BIG} k={i + 0.5} text={`${i + 1}`} color={C.blue} d={50} opacity={ease(f, l6 + 6 + i * 4, 6) * fadeTo(f, L(6, 0.8), 0, 10)} />
        ))}
        {range(8).map((k) => <Ring key={k} g={BIG} k={k} color={VIO} opacity={ease(f, l6 + 10 + k * 5, 8)} />)}
        <Center g={BIG} color={centre} />
      </Stage>
      <Eq x={1000} y={150} parts={[[T`\text{hits} = \text{all} - \text{misses}`, wf(scene, 0, 'hits')]]} />
      <Lbl x={1000} y={290} start={wf(scene, 1, 'arc')} end={l2} size={50} w={860} color={C.green}>no chosen vertices on this arc</Lbl>
      <Lbl x={1000} y={290} start={wf(scene, 2, 'less than half')} end={l3} size={52} w={860} color={C.green}>arc less than half: the center is inside this side</Lbl>
      <Lbl x={1000} y={290} start={wf(scene, 3, 'more than half')} end={l4} size={52} w={860} color={C.red}>arc MORE than half: that side cuts the center off</Lbl>
      <Lbl x={1000} y={290} start={wf(scene, 4, 'exactly half')} end={l5} size={52} w={860} color={C.amber}>exactly half: the side is a diameter and the center is ON it: a miss</Lbl>
      <Lbl x={1000} y={290} start={wf(scene, 5, 'fit')} end={l6} size={52} w={860} color={C.red}>a miss: all three vertices in one half, ends included</Lbl>
      <Eq x={1000} y={300} parts={[[T`14 \text{ steps around}`, wf(scene, 6, 'fourteen')]]} />
      <Eq x={1000} y={420} parts={[[T`\dfrac{14}{2} = 7`, wf(scene, 6, 'half')]]} color={VIO} />
      <Lbl x={1000} y={580} start={wf(scene, 6, 'first')} size={52} w={860} color={VIO}>half = first vertex + next 7</Lbl>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l3 = L(3), l4 = L(4), l5 = L(5), l6 = L(6), l7 = L(7), l8 = L(8), l9 = L(9);
  // L2: the first vertex steps through all 14 spots, its half goes with it
  const r0 = L(2, 0.12);
  const rStep = Math.max(3, Math.floor((l3 - r0) / 15));
  const r = f >= l3 || f < r0 ? 0 : Math.min(13, Math.floor((f - r0) / rStep));
  const settle = f >= l4;
  const first = settle ? 0 : r;
  const ringsAt = wf(scene, 1, 'next seven');
  const hitNow = f >= l7;
  const centre = f < l4 ? C.ink : f < l5 ? C.red : f < l7 ? C.ink : C.green;
  const eqEnd = l8 + 10;
  return (
    <>
      <Stage>
        <Half g={BIG} a={first} shade opacity={ease(f, ringsAt - 8, 12) * fadeTo(f, l4, 0, 8)} />
        <Ngon g={BIG} marks={[{ k: first, color: VIO, at: L(0, 0.35), r: 22 }]} />
        {range(7).map((i) => <Ring key={i} g={BIG} k={mod(first + 1 + i, 14)} color={VIO} opacity={ease(f, ringsAt + i * 4, 8) * fadeTo(f, l4, 0, 8)} />)}
        <Arc g={BIG} a={mod(first + 7, 14)} steps={7} color={C.amber} opacity={ease(f, wf(scene, 0, 'big empty arc'), 12) * fadeTo(f, l4, 0, 8)} />
        {/* L4: one miss has one empty arc of half or more */}
        <Tri g={BIG} set={OUT} color={C.red} progress={ease(f, l4 + 4, 20)} opacity={fadeTo(f, l5, 0, 8)} />
        <Arc g={BIG} a={5} steps={9} color={C.amber} opacity={ease(f, L(4, 0.5), 10) * fadeTo(f, l5, 0, 8)} />
        {/* L5: two arcs of 7 use all 14 steps */}
        <Line g={BIG} a={0} b={7} color={VIO} dash opacity={ease(f, l5 + 4, 10) * fadeTo(f, l6, 0, 8)} />
        <Arc g={BIG} a={0} steps={7} color={C.amber} opacity={ease(f, wf(scene, 5, 'two'), 10) * fadeTo(f, l6, 0, 8)} />
        <Arc g={BIG} a={7} steps={7} color={C.amber} opacity={ease(f, wf(scene, 5, 'fourteen'), 10) * fadeTo(f, l6, 0, 8)} />
        {/* L7+: a hit */}
        <Tri g={BIG} set={HIT} color={C.green} progress={ease(f, l7 + 6, 20)} opacity={hitNow ? 1 : 0} />
        <Center g={BIG} color={centre} />
      </Stage>
      <Lbl x={1000} y={160} start={L(0, 0.3)} end={L(1)} size={52} w={860} color={VIO}>go clockwise from the first vertex</Lbl>
      <Lbl x={1000} y={310} start={wf(scene, 1, 'over')} end={L(2)} size={48} w={860} color={C.muted}>÷ 2: each pair has 2 orders</Lbl>
      <Eq x={1000} y={140} end={eqEnd} parts={[[T`\dfrac{7 \times 6}{2} =`, wf(scene, 1, 'seven', 0, 0, 1)], [T`21`, wf(scene, 1, 'twenty one', 1)]]} lastColor={VIO} />
      <Lbl x={1000} y={310} start={wf(scene, 2, 'fourteen')} end={l3} size={52} w={860} color={VIO}>14 spots for the first vertex</Lbl>
      <Eq x={1000} y={305} end={eqEnd} parts={[[T`14 \times 21 =`, wf(scene, 3, 'fourteen')], [T`294 \text{ misses}`, wf(scene, 3, 'two')]]} lastColor={C.red} />
      <Lbl x={1000} y={430} start={wf(scene, 4, 'only one')} end={l5} size={52} w={860} color={C.amber}>one empty arc of half or more</Lbl>
      <Eq x={1000} y={430} end={l6} parts={[[T`7 + 7 = 14`, wf(scene, 5, 'fourteen')]]} />
      <Lbl x={1000} y={540} start={wf(scene, 5, 'third arc')} end={l6} size={52} w={860} color={C.red}>third arc: 0 steps ✗</Lbl>
      <Eq x={1000} y={440} end={eqEnd} parts={[[T`\dfrac{14 \times 13 \times 12}{6} =`, wf(scene, 6, 'fourteen')], [T`364`, wf(scene, 6, 'three')]]} />
      <Eq x={1000} y={600} end={eqEnd} parts={[[T`6 = 3 \times 2 \times 1 \text{ orders}`, wf(scene, 6, 'six')]]} color={C.muted} size={52} />
      <Eq x={1000} y={690} parts={[[T`364 - 294 =`, wf(scene, 7, 'three')], [T`70 \text{ hits}`, wf(scene, 7, 'seventy')]]} lastColor={C.green} />
      <Eq x={1000} y={150} end={wf(scene, 9, 'five') + 15} parts={[[T`\dfrac{70}{364} =`, wf(scene, 8, 'over')], [T`\dfrac{70 \div 14}{364 \div 14} =`, wf(scene, 8, 'divide')], ['?', wf(scene, 8, 'probability')]]} />
      <Eq x={1000} y={150} parts={[[T`\dfrac{70}{364} = \dfrac{70 \div 14}{364 \div 14} = \dfrac{5}{26}`, wf(scene, 9, 'five') + 8]]} lastColor={C.green} />
      <Answer x={1740} y={540} value="A" chime={CHIME} start={wf(scene, 9, 'choice a', 1)} />
      <Confetti x={1740} y={540} start={wf(scene, 9, 'choice a', 1)} seed={7} />
    </>
  );
};

// ---- Solution 2: fix one vertex, list the gaps ----
type Row = { a: string; mid: string; ways: string; bad?: boolean; ta: number; tm: number; tw: number };

const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l4 = L(4), l9 = L(9);
  const spin = -((3 * 360) / 14) * (1 - ease(f, L(0, 0.35), 34));
  const lit = range(13).map((i) => ({ k: i + 1, color: '#a99bff', at: wf(scene, 1, 'thirteen') + i * 2, r: 14 }));
  const gl = [5, 4, 5];
  const gv = [0, 5, 9];
  const gT = wf(scene, 2, 'three gaps');
  const rows: Row[] = [
    { a: '1', mid: '13 > 6+6', ways: '0 ✗', bad: true, ta: wf(scene, 4, 'one'), tm: wf(scene, 4, 'thirteen'), tw: wf(scene, 4, 'no') },
    { a: '2', mid: '6+6', ways: '1', ta: wf(scene, 5, 'two'), tm: wf(scene, 5, 'six and six'), tw: wf(scene, 5, 'one') },
    { a: '3', mid: '5+6, 6+5', ways: '2', ta: wf(scene, 6, 'three'), tm: wf(scene, 6, 'five and six'), tw: wf(scene, 6, 'two') },
    { a: '4', mid: '4+6, 5+5, 6+4', ways: '3', ta: wf(scene, 7, 'four'), tm: wf(scene, 7, 'four'), tw: wf(scene, 7, 'three') },
    { a: '5', mid: '3+6, 4+5, 5+4, 6+3', ways: '4', ta: wf(scene, 7, 'five'), tm: wf(scene, 7, 'five'), tw: wf(scene, 7, 'four', 0, 0, 1) },
    { a: '6', mid: '2+6, 3+5, 4+4, 5+3, 6+2', ways: '5', ta: wf(scene, 7, 'six'), tm: wf(scene, 7, 'six'), tw: wf(scene, 7, 'five', 0, 0, 1) },
  ];
  // one example triangle per table row, drawn while the row is spoken; the last one stays
  const examples = [[1, 6, 7], [2, 6, 6], [3, 5, 6], [4, 5, 5], [5, 5, 4], [6, 4, 4]].map((g, i) => ({
    g, v: [0, g[0], g[0] + g[1]], from: rows[i].ta, to: rows[i + 1]?.ta ?? INF, color: rows[i].bad ? C.red : C.green,
  }));
  const shown = examples.find((e) => f >= e.from && f < e.to);
  const tableOut = fadeTo(f, l9, 0, 10);
  const figFade = fadeTo(f, l4, 0, 10);
  return (
    <>
      <Stage>
        <g transform={`rotate(${spin} ${BIG.cx} ${BIG.cy})`}>
          <Ngon g={BIG} marks={[{ k: 0, color: VIO, at: 0, r: 22 }, ...lit]} />
        </g>
        <Tri g={BIG} set={HIT} color={C.green} progress={ease(f, L(2, 0.05), 20)} opacity={figFade} />
        {gv.map((v, i) => <Arc key={v} g={BIG} a={v} steps={gl[i]} color={C.blue} opacity={ease(f, gT + i * 8, 10) * figFade} />)}
        {gv.map((v, i) => <Outside key={`t${v}`} g={BIG} k={v + gl[i] / 2} text={`${gl[i]}`} color={C.blue} d={-62} size={52} opacity={ease(f, gT + 4 + i * 8, 10) * figFade} />)}
        {shown && (
          <>
            <Tri g={BIG} set={shown.v} color={shown.color} />
            {shown.v.map((v, i) => (
              <g key={v}>
                <Arc g={BIG} a={v} steps={shown.g[i]} color={i === 0 ? C.blue : GREY} opacity={1} />
                <Outside g={BIG} k={v + shown.g[i] / 2} text={`${shown.g[i]}`} color={i === 0 ? C.blue : C.muted} d={54} opacity={1} />
              </g>
            ))}
          </>
        )}
        <Center g={BIG} color={shown ? shown.color : f >= L(2) && f < l4 ? C.green : C.ink} />
      </Stage>
      <Lbl x={1000} y={160} start={wf(scene, 0, 'fix')} end={L(1)} size={52} w={860} color={VIO}>first vertex fixed at the top</Lbl>
      <Eq x={1000} y={160} end={l4} parts={[[T`\dfrac{13 \times 12}{2} =`, wf(scene, 1, 'thirteen', 0, 0, 1)], [T`78 \text{ pairs}`, wf(scene, 1, 'seventy eight')]]} lastColor={VIO} />
      <Eq x={1000} y={340} end={l4} parts={[[T`5 + 4 + 5 =`, wf(scene, 2, 'always')], [T`14`, wf(scene, 2, 'fourteen')]]} />
      <Eq x={1000} y={450} end={l4} parts={[[T`\text{every gap} < 7`, wf(scene, 3, 'less than seven')]]} />
      <Eq x={1000} y={540} end={l4} parts={[[T`\text{each gap} \le 6`, wf(scene, 3, 'at most')]]} color={C.green} />
      <Eq x={1000} y={140} end={l9} parts={[[T`\text{each gap} \le 6`, l4]]} size={56} color={C.green} />
      <div style={{ position: 'absolute', left: 940, top: 240, width: 930, opacity: ease(f, l4, 10) * tableOut }}>
        <div style={{ display: 'grid', gridTemplateColumns: '235px 575px 120px', fontSize: 48, fontWeight: 900, color: C.muted, lineHeight: '66px' }}>
          <div>first gap</div><div>other two</div><div>ways</div>
        </div>
        {rows.map((r, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '235px 575px 120px', fontSize: 48, fontWeight: 900, lineHeight: '66px', whiteSpace: 'nowrap', color: r.bad ? C.red : C.ink }}>
            <div style={{ opacity: ease(f, r.ta, 8), color: r.bad ? C.red : C.blue }}>{r.a}</div>
            <div style={{ opacity: ease(f, r.tm, 8) }}>{r.mid}</div>
            <div style={{ opacity: ease(f, r.tw, 8), color: r.bad ? C.red : C.green }}>{r.ways}</div>
          </div>
        ))}
      </div>
      <Eq x={1000} y={720} end={l9} parts={[[T`1 + 2 + 3 + 4 + 5 =`, wf(scene, 8, 'one')], [T`15`, wf(scene, 8, 'fifteen')]]} lastColor={C.green} size={56} />
      <Eq x={1000} y={300} parts={[[T`\dfrac{15}{78} =`, wf(scene, 9, 'over')], [T`\dfrac{15 \div 3}{78 \div 3} =`, wf(scene, 9, 'divide')], [T`\dfrac{5}{26}`, wf(scene, 9, 'five')]]} lastColor={C.green} />
      <Chip x={1000} y={540} start={wf(scene, 10, 'counting misses')} color={C.primary} size={50}>counting misses: fastest</Chip>
      <Chip x={1000} y={660} start={wf(scene, 10, 'gap list')} color={VIO} soft size={50}>gap list: see the hits</Chip>
    </>
  );
};

// ---- traps ----
const TG: Geo = { cx: 420, cy: 480, R: 205, n: 14 };

const TrapCard: React.FC<{ letter: string; v: string; start: number; bad: number; end: number }> = ({ letter, v, start, bad, end }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const x = bad < INF && f >= bad;
  return (
    <div style={{ position: 'absolute', left: 880, top: 140, opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)), display: 'flex', alignItems: 'center', gap: 18, background: C.card, border: `6px solid ${x ? C.red : C.line}`, borderRadius: 24, padding: '8px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{letter}</span>
      <Tex tex={v} size={64} />
      {x && <span style={{ color: C.red, fontSize: 64, fontWeight: 900 }}>✗</span>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => L(i));
  const polyOut = f >= l[6] && f < l[7] ? 0 : 1;
  const t1 = wf(scene, 1, 'seven');
  const circ = ease(f, l[6], 10) * fadeTo(f, l[7], 0, 10);
  const pts2: Pt[] = [0.4, 5.3, 9.1].map((k) => onC(TG, k)); // on the circle, between the 14 spots
  return (
    <>
      <Stage>
        <g opacity={polyOut}>
          <Ngon g={TG} />
          <Tri g={TG} set={SIDE} color={C.red} progress={ease(f, 4, 20)} opacity={fadeTo(f, l[4], 0, 8) * (f < l[7] ? 1 : 0)} />
          {range(7).map((k) => <Line key={k} g={TG} a={k} b={k + 7} color={VIO} width={5} opacity={ease(f, t1 + k * 6, 8) * fadeTo(f, l[2], 0, 8)} />)}
          <Tri g={TG} set={HIT} color={C.green} progress={ease(f, l[4] + 6, 20)} opacity={f >= l[4] && f < l[6] ? 1 : 0} />
          <Tri g={TG} set={SIDE} color={C.red} progress={ease(f, l[7] + 6, 20)} opacity={f >= l[7] ? 1 : 0} />
          {/* L4: the other two corners, in both orders */}
          <SvgText p={onC(TG, 5, TG.R + 54)} text="1" color={VIO} opacity={ease(f, wf(scene, 4, 'counted'), 8) * fadeTo(f, wf(scene, 4, 'two'), 0, 8)} />
          <SvgText p={onC(TG, 9, TG.R + 54)} text="2" color={VIO} opacity={ease(f, wf(scene, 4, 'counted'), 8) * fadeTo(f, wf(scene, 4, 'two'), 0, 8)} />
          <SvgText p={onC(TG, 5, TG.R + 54)} text="2" color={C.red} opacity={ease(f, wf(scene, 4, 'two'), 8) * fadeTo(f, l[5] + 60, 0, 8)} />
          <SvgText p={onC(TG, 9, TG.R + 54)} text="1" color={C.red} opacity={ease(f, wf(scene, 4, 'two'), 8) * fadeTo(f, l[5] + 60, 0, 8)} />
          <Center g={TG} color={f < l[4] ? C.red : f < l[6] ? C.green : f < l[7] ? C.ink : C.red} />
        </g>
        {/* L6: a plain circle, three points anywhere, no vertices */}
        <g opacity={circ}>
          <circle cx={TG.cx} cy={TG.cy} r={TG.R} fill="none" stroke={C.ink} strokeWidth={5} />
          <Poly pts={pts2} color={VIO} width={6} fill={VIO} />
          {pts2.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={16} fill={VIO} stroke="#fff" strokeWidth={4} />)}
          <circle cx={TG.cx} cy={TG.cy} r={13} fill={C.ink} />
        </g>
      </Stage>
      <TrapCard letter="E" v={T`\dfrac{11}{26}`} start={wf(scene, 0, 'choice')} bad={wf(scene, 2, 'strictly')} end={l[3]} />
      <TrapCard letter="B" v={T`\dfrac{3}{13}`} start={l[3] + 4} bad={wf(scene, 3, 'misses')} end={l[4]} />
      <TrapCard letter="D" v={T`\dfrac{5}{13}`} start={l[4] + 4} bad={wf(scene, 5, 'only one')} end={l[6]} />
      <TrapCard letter="C" v={T`\dfrac{1}{4}`} start={l[6] + 4} bad={wf(scene, 7, 'smaller')} end={INF} />
      <Lbl x={880} y={340} start={wf(scene, 0, 'center')} end={l[1]} size={52} w={980} color={C.red}>counts “center on a side” as a hit</Lbl>
      <Eq x={880} y={340} end={l[2]} parts={[[T`7 \times 12 =`, wf(scene, 1, 'seven')], [T`84`, wf(scene, 1, 'eighty')]]} lastColor={C.red} />
      <Eq x={880} y={340} end={l[3]} parts={[[T`70 + 84 =`, wf(scene, 2, 'seventy')], [T`154`, wf(scene, 2, 'one')]]} />
      <Eq x={880} y={450} end={l[3]} parts={[[T`\dfrac{154}{364} = \dfrac{11}{26}`, wf(scene, 2, 'but')]]} />
      <Lbl x={880} y={620} start={wf(scene, 2, 'strictly')} end={l[3]} size={52} w={980} color={C.red}>strictly inside leaves them out</Lbl>
      <Eq x={880} y={340} end={l[4]} parts={[[T`\dfrac{84}{364} = \dfrac{3}{13}`, wf(scene, 3, 'eighty')]]} />
      <Lbl x={880} y={500} start={wf(scene, 3, 'misses')} end={l[4]} size={52} w={980} color={C.red}>those 84 are all misses</Lbl>
      <Lbl x={880} y={340} start={wf(scene, 4, 'two')} end={l[5]} size={52} w={980} color={C.red}>each hit counted in 2 orders</Lbl>
      <Eq x={880} y={340} end={l[6]} parts={[[T`\dfrac{30}{78} = \dfrac{5}{13}`, wf(scene, 5, 'thirty')]]} />
      <Lbl x={880} y={500} start={wf(scene, 5, 'only one')} end={l[6]} size={52} w={980} color={C.red}>but the 78 pairs use only one order</Lbl>
      <Lbl x={880} y={340} start={wf(scene, 6, 'anywhere')} end={l[7]} size={52} w={980} color={C.muted}>3 random points on a full circle: the chance is exactly 1/4</Lbl>
      <Eq x={880} y={340} parts={[[T`\dfrac{5}{26} < \dfrac{1}{4}`, wf(scene, 7, 'smaller')]]} />
      <Lbl x={880} y={500} start={wf(scene, 7, 'center')} size={52} w={980} color={C.red}>the center can land on a side</Lbl>
    </>
  );
};

// ---- variant: a regular 10-gon ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Ngon g={G10} />
        <Center g={G10} />
      </Stage>
      <Chip x={1000} y={160} start={4} color={VIO} size={56}>Your turn!</Chip>
      <Lbl x={1000} y={290} start={wf(scene, 0, 'ten sided')} size={60} w={860} weight={900}>A regular <span style={{ color: C.primary }}>10-gon</span></Lbl>
      <div style={{ position: 'absolute', left: 1000, top: 420, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, at(scene, 1, 0.05)) }}>
        Three of the 10 vertices are chosen at random. What is the probability that the center is strictly inside the triangle?
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l4 = L(4), l5 = L(5);
  const out = fadeTo(f, l4, 0, 10);
  const half = wf(scene, 1, 'half');
  const lit = range(6).map((k) => ({ k, color: k === 0 ? VIO : '#a99bff', at: wf(scene, 1, 'first') + k * 5, r: k === 0 ? 22 : 15, until: l4 }));
  const end = lineEnd(scene, 5);
  return (
    <>
      <Stage>
        <Half g={G10} a={0} shade opacity={ease(f, half, 14) * out} />
        <Ngon g={G10} marks={lit} />
        {range(6).map((k) => <Ring key={k} g={G10} k={k} color={VIO} opacity={ease(f, wf(scene, 1, 'first') + k * 5, 8) * out} />)}
        <Line g={G10} a={0} b={5} color={VIO} dash opacity={ease(f, wf(scene, 1, 'five', 0, 0, 1), 10) * out} />
        <Tri g={G10} set={[0, 3, 7]} color={C.green} progress={ease(f, l4 + 6, 20)} />
        <Center g={G10} color={f >= L(4) ? C.green : C.ink} />
      </Stage>
      <Eq x={1000} y={150} size={56} parts={[[T`10 \times 9 \times 8 \div 6 =`, wf(scene, 0, 'ten')], [T`120`, wf(scene, 0, 'one')]]} />
      <Eq x={1000} y={250} parts={[[T`\text{half} = 5 \text{ steps}`, wf(scene, 1, 'half')]]} color={VIO} size={56} />
      <Eq x={1000} y={350} size={56} parts={[[T`5 \times 4 \div 2 =`, wf(scene, 2, 'five', 0, 0, 1)], [T`10 \text{ ways}`, wf(scene, 2, 'ten')]]} />
      <Eq x={1000} y={450} parts={[[T`10 \times 10 =`, wf(scene, 3, 'ten')], [T`100 \text{ misses}`, wf(scene, 3, 'one')]]} lastColor={C.red} size={56} />
      <Eq x={1000} y={550} parts={[[T`120 - 100 =`, wf(scene, 4, 'that')], [T`20 \text{ hits}`, wf(scene, 4, 'twenty')]]} lastColor={C.green} size={56} />
      <Eq x={1000} y={655} size={56} end={l5} parts={[[T`\dfrac{20}{120} = {?}`, wf(scene, 4, 'twenty', 0, 0, 1)]]} />
      <Eq x={1000} y={655} size={56} parts={[[T`\dfrac{20}{120} = \dfrac{1}{6}`, wf(scene, 5, 'one') + 4]]} lastColor={C.green} />
      <Confetti x={1700} y={540} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2));
  const g: Geo = { cx: 1500, cy: 500, R: 190, n: 14 };
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 140, width: 1700, height: 640, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 60, top: 40, fontSize: 48, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 60, top: 120, width: 1000, fontSize: 60, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, at(scene, 0, 0.3)) }}>
          Hits hard to count? Count the misses, and subtract.
        </div>
        <div style={{ position: 'absolute', left: 60, top: 400, width: 1000, fontSize: 48, fontWeight: 800, color: VIO, lineHeight: 1.3, ...fadeUp(f, at(scene, 1, 0.1)) }}>
          A miss has all its vertices in one half: count each by its first vertex.
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.3), 14) * cardOut}>
          <Half g={g} a={0} shade opacity={1} />
          <Ngon g={g} marks={[{ k: 0, color: VIO, at: 0, r: 22 }]} />
          <Tri g={g} set={OUT} color={C.red} />
          <Center g={g} color={C.red} />
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(14),
  miss: Miss,
  count: Count,
  gaps: Gaps,
  traps: Traps,
  variant: Variant,
  try2: makePause(10),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 14-gon with one chosen triangle, no answer.
const THG: Geo = { cx: 340, cy: 320, R: 285, n: 14 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Hit or', <span key="m" style={{ color: C.red }}>Miss?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Ngon g={THG} />
      <Tri g={THG} set={HIT2} color={C.primary} />
      <Center g={THG} />
    </svg>
  </ThumbFrame>
);
