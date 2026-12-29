import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-shortcut-mid-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const BLUE = C.blue;
const VIO = C.violet;
const GRN = C.primary;
const AMB = C.amber;
const RED = C.red;
type Pt = [number, number];
type M = (p: Pt) => Pt;
const plane = (ox: number, oy: number, u: number): M => (p) => [ox + p[0] * u, oy - p[1] * u];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const pl = (f: number, s: number, d = 22) => (f < s || f > s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));

// ---------- street grid ----------
const DIAG: [Pt, Pt] = [[1, 1], [2, 2]];
const VDIAG: [Pt, Pt] = [[2, 1], [3, 2]];
const mP = plane(380, 800, 180); // grid with the side panel open (panel x 1040–1880)
const mC = plane(690, 800, 180); // centred (intro)

const corners = (route: string, start: Pt = [0, 0]): Pt[] => {
  const pts: Pt[] = [start];
  let [x, y] = start;
  for (const c of route) {
    if (c === 'R' || c === 'D') x += 1;
    if (c === 'U' || c === 'D') y += 1;
    pts.push([x, y]);
  }
  return pts;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, anchor = 'middle' }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
    {text}
  </text>
);

/** The street map: grid streets and the one diagonal street (same dark stroke), with A and B beside it. */
const Grid: React.FC<{ m: M; w?: number; h?: number; d?: [Pt, Pt]; draw?: number; lab?: number; stroke?: number; dot?: number; pulse?: number; opacity?: number; bGlow?: number }> = ({
  m, w = 3, h = 3, d = DIAG, draw = 1, lab = 52, stroke = 6, dot = 14, pulse = 0, opacity = 1, bGlow = 0,
}) => {
  const segs: [Pt, Pt][] = [...range(w + 1).map((i): [Pt, Pt] => [[i, 0], [i, h]]), ...range(h + 1).map((j): [Pt, Pt] => [[0, j], [w, j]]), d];
  const [ax, ay] = m([0, 0]);
  const [bx, by] = m([w, h]);
  const off = Math.max(lab, 0) * 1.55;
  return (
    <g opacity={opacity}>
      {segs.map(([a, b], i) => (
        <line key={i} x1={m(a)[0]} y1={m(a)[1]} x2={m(b)[0]} y2={m(b)[1]} stroke={C.ink} strokeOpacity={0.55} strokeWidth={stroke} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      ))}
      {pulse > 0 && <line x1={m(d[0])[0]} y1={m(d[0])[1]} x2={m(d[1])[0]} y2={m(d[1])[1]} stroke={VIO} strokeWidth={stroke + 8} strokeLinecap="round" opacity={pulse} />}
      <circle cx={ax} cy={ay} r={dot} fill={C.ink} opacity={draw} />
      <circle cx={bx} cy={by} r={dot} fill={C.ink} opacity={draw} />
      {bGlow > 0 && <circle cx={bx} cy={by} r={dot + 22} fill="none" stroke={C.green} strokeWidth={8} opacity={bGlow} />}
      {lab > 0 && (
        <g opacity={draw}>
          <Lbl p={[ax - off, ay]} text="A" size={lab} />
          <Lbl p={[bx + off, by]} text="B" size={lab} />
        </g>
      )}
    </g>
  );
};

/** A route (R right, U up, D diagonal) drawn as a thick line that draws itself on as `progress` goes 0→1. */
const Route: React.FC<{ m: M; route: string; start?: Pt; color: string; progress?: number; opacity?: number; width?: number }> = ({ m, route, start, color, progress = 1, opacity = 1, width = 14 }) => {
  if (progress <= 0 || opacity <= 0) return null;
  const dd = `M ${corners(route, start).map((p) => m(p).join(' ')).join(' L ')}`;
  return <path d={dd} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />;
};

/** Position along a route polyline, t 0→1. */
const along = (m: M, route: string, t: number, start?: Pt): Pt => {
  const P = corners(route, start).map(m);
  const k = Math.min(P.length - 2, Math.floor(t * (P.length - 1)));
  const r = Math.min(1, t * (P.length - 1) - k);
  return [P[k][0] + (P[k + 1][0] - P[k][0]) * r, P[k + 1][1] === undefined ? 0 : P[k][1] + (P[k + 1][1] - P[k][1]) * r];
};

const Walker: React.FC<{ p: Pt; opacity?: number }> = ({ p, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <circle cx={p[0]} cy={p[1]} r={26} fill="#fff" stroke={GRN} strokeWidth={8} />
      <circle cx={p[0]} cy={p[1]} r={11} fill={GRN} />
    </g>
  );

const Ring: React.FC<{ p: Pt; color: string; opacity: number; r?: number }> = ({ p, color, opacity, r = 38 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={8} opacity={opacity} />;

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; opacity: number; width?: number }> = ({ a, b, color, opacity, width = 10 }) => {
  if (opacity <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (s: number) => [b[0] - 30 * Math.cos(ang + s), b[1] - 30 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={opacity} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${head(0.5)} L ${b[0]} ${b[1]} L ${head(-0.5)}`} />
    </g>
  );
};
/** Arrow along a street from corner a to corner b, trimmed at both ends. */
const StreetArrow: React.FC<{ m: M; a: Pt; b: Pt; color: string; opacity: number; trim?: number }> = ({ m, a, b, color, opacity, trim = 22 }) => {
  const [x1, y1] = m(a);
  const [x2, y2] = m(b);
  const L = Math.hypot(x2 - x1, y2 - y1);
  const k = trim / L;
  return <Arrow a={[x1 + (x2 - x1) * k, y1 + (y2 - y1) * k]} b={[x2 - (x2 - x1) * k, y2 - (y2 - y1) * k]} color={color} opacity={opacity} />;
};

const Num: React.FC<{ p: Pt; value: number; s: number; r?: number; color?: string; hi?: boolean }> = ({ p, value, s, r = 40, color = GRN, hi }) =>
  s <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={r} fill={hi ? color : C.card} stroke={color} strokeWidth={5} />
      <text y={3} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, r * 1.15)} fill={hi ? '#fff' : color} textAnchor="middle" dominantBaseline="middle">
        {value}
      </text>
    </g>
  );

/** Bracket beside the grid with a label. */
const Brace: React.FC<{ a: Pt; b: Pt; dx: number; dy: number; label: string; lx: number; ly: number; color: string; opacity: number }> = ({ a, b, dx, dy, label, lx, ly, color, opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <path d={`M ${a[0] + dx * 0.4} ${a[1] + dy * 0.4} L ${a[0] + dx} ${a[1] + dy} L ${b[0] + dx} ${b[1] + dy} L ${b[0] + dx * 0.4} ${b[1] + dy * 0.4}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[lx, ly]} text={label} color={color} size={52} />
    </g>
  );

// ---------- text and cards ----------
type Part = [string | React.ReactNode, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={`{}${t}{}`} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; children: React.ReactNode }> = ({ x, y, color, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

const StepChips: React.FC<{ s: string; size?: number; style?: React.CSSProperties }> = ({ s, size = 48, style }) => (
  <span style={{ display: 'inline-flex', gap: 6, ...style }}>
    {s.split('').map((c, i) => (
      <span key={i} style={{ width: size * 1.05, height: size * 1.2, borderRadius: 12, background: c === 'U' ? C.violetSoft : c === 'D' ? 'rgba(245,159,10,0.2)' : C.primarySoft, color: c === 'U' ? VIO : c === 'D' ? AMB : GRN, fontSize: size, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        {c === 'D' ? (
          <svg width={size * 0.7} height={size * 0.7} viewBox="0 0 20 20" fill="none" stroke={AMB} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 17 L17 3 M7 3 H17 V13" />
          </svg>
        ) : (
          c
        )}
      </span>
    ))}
  </span>
);

const CHOICES = ['20', '21', '24', '26', '28'];
/** The five answer choices in round letter chips. `pulse(i)` = frame a chip pulses (-1 never); `okAt` = frame choice C turns green. */
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; okAt?: number }> = ({ x, y, start, pulse = () => -1, okAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const p = pulse(i) < 0 ? 0 : pl(f, pulse(i));
        const ok = i === 2 && f >= okAt;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 8, background: ok ? C.green : p > 0 ? C.primarySoft : C.card, color: ok ? '#fff' : C.ink, borderRadius: 40, padding: '8px 18px 8px 8px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + p * 0.12})` }}>
            <span style={{ width: 62, height: 62, borderRadius: '50%', background: ok ? 'rgba(255,255,255,0.3)' : '#eceef5', color: ok ? '#fff' : C.ink, fontSize: 48, fontWeight: 900, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** The question, verbatim, as a card. `marks` = frames the two highlights sweep (-100 = already on). */
const QCard: React.FC<{ x: number; y: number; w: number; marks?: [number, number] }> = ({ x, y, w, marks = [-100, -100] }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} style={{ padding: '26px 40px 30px', fontSize: 48, fontWeight: 600, lineHeight: 1.26, boxSizing: 'border-box', ...fadeUp(f, 0) }}>
      A diagonal street crosses <Mark on={marks[0]}>one block</Mark>, as shown. Moving <Mark on={marks[1]}>only right, up, or along the diagonal street</Mark> toward B, how many different routes go from A to B?
    </Card>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ROUTE = 'RUDRU';
  const t = ease(f, 36, scene.frames - 70);
  return (
    <>
      <Stage>
        <Grid m={mC} draw={ease(f, 0, 18)} pulse={pl(f, 30, 40) * 0.8} />
        <Route m={mC} route={ROUTE} color={VIO} progress={t} opacity={0.5} width={12} />
        <Walker p={along(mC, ROUTE, t)} opacity={ease(f, 0, 10)} />
        <Lbl p={[mC([3, 3])[0], mC([3, 3])[1] - 62]} text="?" color={VIO} size={80} />
      </Stage>
      <Text x={1390} y={330} w={480} size={64} weight={900} color={VIO} style={fadeUp(f, wf(scene, 0, 'how many', 0, -6))}>
        How many routes?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mP;
  const thrB = wf(scene, 1, 'three', 0, 0, 0);
  const thrL = wf(scene, 1, 'three', 0, 0, 1);
  const dPulse = wf(scene, 2, 'one block');
  const [aR, aU, aD] = sq(scene, 3, 'right up diagonal');
  const bAt = wf(scene, 3, 'toward');
  const chips = sq(scene, 4, 'twenty twenty twenty twenty twenty');
  const arrowsOut = fadeTo(f, at(scene, 4, 0));
  return (
    <>
      <QCard x={1040} y={140} w={840} marks={[dPulse, aR]} />
      <ChoiceRow x={1040} y={640} start={(i) => 8 + i * 3} pulse={(i) => [chips[0], chips[1], chips[2], chips[3], chips[4]][i]} />
      <Stage>
        <Grid m={m} draw={ease(f, 4, 20)} pulse={pl(f, dPulse - 4, 36)} bGlow={pl(f, bAt, 30)} />
        <Brace a={m([0, 3])} b={m([3, 3])} dx={0} dy={-36} label="3" lx={(m([0, 3])[0] + m([3, 3])[0]) / 2} ly={m([0, 3])[1] - 94} color={GRN} opacity={ease(f, thrB, 10)} />
        <Brace a={m([0, 0])} b={m([0, 3])} dx={-36} dy={0} label="3" lx={m([0, 0])[0] - 96} ly={(m([0, 0])[1] + m([0, 3])[1]) / 2} color={VIO} opacity={ease(f, thrL, 10)} />
        <StreetArrow m={m} a={[0, 0]} b={[1, 0]} color={GRN} opacity={ease(f, aR, 8) * arrowsOut} />
        <StreetArrow m={m} a={[0, 0]} b={[0, 1]} color={VIO} opacity={ease(f, aU, 8) * arrowsOut} />
        <StreetArrow m={m} a={DIAG[0]} b={DIAG[1]} color={AMB} opacity={ease(f, aD, 8) * arrowsOut} />
      </Stage>
    </>
  );
};

const SKIP = 'RRRUUU';
const TAKE = 'RUDRU';

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mP;
  const tTake = wf(scene, 0, 'use', 0, -4);
  const tSkip = wf(scene, 0, 'have', 0, -4);
  const sk = wf(scene, 1, 'skips');
  const tk = wf(scene, 1, 'takes');
  return (
    <>
      <QCard x={1040} y={140} w={840} />
      <ChoiceRow x={1040} y={640} start={() => -100} />
      <Stage>
        <Grid m={m} />
        <Route m={m} route={SKIP} color={BLUE} progress={ease(f, sk, 40)} opacity={fadeTo(f, tk, 0.35)} />
        <Route m={m} route={TAKE} color={VIO} progress={ease(f, tk, 40)} />
      </Stage>
      <Tag x={1040} y={530} color={VIO} start={tTake}>take it</Tag>
      <Tag x={1340} y={530} color={BLUE} start={tSkip}>skip it</Tag>
    </>
  );
};

const makePause = (var2: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const m = var2 ? plane(150, 700, 120) : plane(150, 700, 125);
  return (
    <>
      {var2 ? (
        <Card x={760} y={150} w={640} style={{ padding: '26px 40px 30px', fontSize: 48, fontWeight: 600, lineHeight: 1.26, boxSizing: 'border-box', ...fadeUp(f, 0) }}>
          On this 4 by 3 grid, the diagonal starts 2 right and 1 up from A. Right, up, or diagonal: how many routes from A to B?
        </Card>
      ) : (
        <>
          <QCard x={655} y={150} w={740} />
          <ChoiceRow x={655} y={690} start={() => -100} />
        </>
      )}
      <Stage>
        <Grid m={m} w={var2 ? 4 : 3} d={var2 ? VDIAG : DIAG} draw={ease(f, 4, 16)} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1655} y={520} tick={TICK} />
    </>
  );
};

// ---- Solution 1: two kinds of routes ----
const COL1 = 1040;
const COL2 = 1520;
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const MINIS = ['RUDRU', 'RUDUR', 'URDRU', 'URDUR'];

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mP;
  const L = (i: number, t = 0) => at(scene, i, t);
  const tSkipH = wf(scene, 0, 'skip');
  const tTakeH = wf(scene, 0, 'take');
  const tChips = wf(scene, 1, 'every');
  const [s6, s5, s4] = sq(scene, 2, 'six five four', 'go up');
  const t120 = wf(scene, 2, 'one hundred twenty');
  const tOrders = wf(scene, 3, 'six orders');
  const tDiv = wf(scene, 3, 'divide');
  const t20 = wf(scene, 3, 'twenty');
  const tRing = wf(scene, 4, 'get');
  const inA = wf(scene, 5, 'right then');
  const inB = wf(scene, 5, 'up then');
  const in2 = wf(scene, 5, 'two ways');
  const slide = wf(scene, 6, 'diagonal');
  const outA = wf(scene, 7, 'right then');
  const outB = wf(scene, 7, 'up then');
  const out2 = wf(scene, 7, 'two ways');
  const [m2a, m2b, m4] = sq(scene, 8, 'two times two four', 'multiply').filter((_, k) => k !== 1);
  const [a20, a4, aQ] = sq(scene, 9, 'twenty four makes');
  const t24 = wf(scene, 10, 'twenty four');
  const tC = wf(scene, 10, 'choice');
  const skipFade = fadeTo(f, L(4, 0));
  const slideT = ease(f, slide, 36);
  const wp = along(m, 'D', slideT, DIAG[0]);
  return (
    <>
      <Tag x={COL1} y={150} color={BLUE} start={tSkipH}>skip it</Tag>
      <Tag x={COL2} y={150} color={VIO} start={tTakeH}>take it</Tag>
      <Stage>
        <Grid m={m} pulse={pl(f, slide - 6, 40) * 0.7} />
        <Route m={m} route={SKIP} color={BLUE} progress={ease(f, tChips, 40)} opacity={skipFade} />
        <Ring p={m(DIAG[0])} color={AMB} opacity={ease(f, tRing, 10) * fadeTo(f, outA - 10)} />
        <Route m={m} route="RU" color={VIO} progress={ease(f, inA, 20)} width={12} />
        <Route m={m} route="UR" color={VIO} progress={ease(f, inB, 20)} width={12} />
        <Route m={m} route="RU" start={DIAG[1]} color={AMB} progress={ease(f, outA, 20)} width={12} />
        <Route m={m} route="UR" start={DIAG[1]} color={AMB} progress={ease(f, outB, 20)} width={12} />
        <Ring p={m(DIAG[1])} color={AMB} opacity={ease(f, L(6, 0.7), 10)} />
        <Walker p={slideT > 0 ? wp : m(DIAG[0])} opacity={ease(f, slide - 10, 8) * fadeTo(f, outA - 6)} />
      </Stage>
      {/* skip column */}
      <div style={{ position: 'absolute', left: COL1, top: 240, ...fadeUp(f, tChips) }}>
        <StepChips s={SKIP} size={48} />
      </div>
      <EqSplit x={COL1} y={330} parts={[['6', s6], ['\\times 5', s5], ['\\times 4', s4], ['= 120', t120]]} size={52} />
      <Text x={COL1} y={420} w={450} size={48} weight={800} color={C.muted} style={{ whiteSpace: 'nowrap', ...fadeUp(f, tOrders) }}>
        3×2×1 = 6 orders
      </Text>
      <EqSplit x={COL1} y={510} parts={[['120', tDiv], [T`\div 6`, tDiv], ['= 20', t20]]} color={C.ink} lastColor={BLUE} />
      {/* take column */}
      <EqSplit x={COL2} y={240} parts={[[T`\text{ways in}`, inA], ['= 2', in2]]} size={52} color={VIO} />
      <EqSplit x={COL2} y={325} parts={[[T`\text{ways out}`, outA], ['= 2', out2]]} size={52} color={AMB} />
      <EqSplit x={COL2} y={405} parts={[['2', m2a], [T`\times 2`, m2b], ['= 4', m4]]} size={64} color={C.ink} lastColor={VIO} />
      {MINIS.map((r, k) => {
        const mm = plane(COL2 + 16 + (k % 2) * 170, 610 + Math.floor(k / 2) * 120, 32);
        return (
          <Stage key={r}>
            <g opacity={ease(f, m4 + 8 + k * 6, 10)}>
              <Grid m={mm} lab={0} stroke={3} dot={5} />
              <Route m={mm} route={r} color={VIO} width={6} />
            </g>
          </Stage>
        );
      })}
      {/* the sum */}
      <EqSplit x={COL1} y={640} parts={[['20', a20], ['+ 4', a4], ['= ?', aQ]]} size={64} end={t24} />
      <EqSplit x={COL1} y={640} parts={[['20', t24], ['+ 4', t24], ['= 24', t24 + 2]]} size={64} lastColor={C.green} />
      <ChoiceRow x={COL1} y={748} start={() => -100} okAt={tC} />
      <Chime at={tC} />
      <Confetti x={1700} y={800} start={tC} seed={5} />
    </>
  );
};

// ---- Solution 2: number the corners ----
const NUMS = (() => {
  const t: Record<string, number> = {};
  for (let y = 0; y <= 3; y++)
    for (let x = 0; x <= 3; x++) {
      const key = `${x},${y}`;
      t[key] = x === 0 && y === 0 ? 1 : (x > 0 ? t[`${x - 1},${y}`] : 0) + (y > 0 ? t[`${x},${y - 1}`] : 0) + (x === 2 && y === 2 ? t['1,1'] : 0);
    }
  return t;
})();
const NV = (x: number, y: number) => NUMS[`${x},${y}`];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = mP;
  const L = (i: number, t = 0) => at(scene, i, t);
  const tA = wf(scene, 0, 'ways to reach');
  const bot = wf(scene, 1, 'bottom');
  const left = wf(scene, 1, 'left streets');
  const rule = wf(scene, 1, 'left and below');
  const [, r2, r3, r4] = sq(scene, 2, 'one two three four');
  const [, r13] = sq(scene, 3, 'one three');
  const special = wf(scene, 3, 'special');
  const dgl = wf(scene, 3, 'diagonal');
  const [aL, aB, aD] = sq(scene, 4, 'left below diagonal');
  const [s3a, s3b, s2, s8] = sq(scene, 4, 'three three two eight', 'diagonal');
  const [e8, e4, e12] = sq(scene, 5, 'eight four twelve');
  const [, t4, t12] = sq(scene, 6, 'one four twelve');
  const [u12a, u12b, u24] = sq(scene, 6, 'twelve twelve twenty', 'then');
  const tPills = wf(scene, 7, 'splitting');
  const tPills2 = wf(scene, 7, 'lots');
  const show = (x: number, y: number, a: number, color = GRN, hi = false) => (
    <Num key={`${x}${y}`} p={m([x, y])} value={NV(x, y)} s={pop(f, a, fps)} color={color} hi={hi} />
  );
  return (
    <>
      <Stage>
        <Grid m={m} pulse={pl(f, dgl, 40) * 0.8} />
        {show(0, 0, tA)}
        {[1, 2, 3].map((x, k) => show(x, 0, bot + k * 8))}
        {[1, 2, 3].map((y, k) => show(0, y, left + k * 8))}
        {show(1, 1, r2)}
        {show(2, 1, r3)}
        {show(3, 1, r4)}
        {show(1, 2, r13)}
        {show(2, 2, s8, AMB)}
        {show(3, 2, e12)}
        {show(1, 3, t4)}
        {show(2, 3, t12)}
        {show(3, 3, u24, C.green, f >= u24 + 12)}
        <Ring p={m([2, 2])} color={AMB} opacity={ease(f, special, 10) * fadeTo(f, e8 - 20)} r={48} />
        {/* three ways into (2, 2) */}
        <StreetArrow m={m} a={[1, 2]} b={[2, 2]} color={AMB} opacity={ease(f, aL, 8) * fadeTo(f, L(5, 0))} trim={50} />
        <StreetArrow m={m} a={[2, 1]} b={[2, 2]} color={AMB} opacity={ease(f, aB, 8) * fadeTo(f, L(5, 0))} trim={50} />
        <StreetArrow m={m} a={[1, 1]} b={[2, 2]} color={VIO} opacity={ease(f, aD, 8) * fadeTo(f, L(5, 0))} trim={50} />
        {/* two ways into (3, 2) */}
        <StreetArrow m={m} a={[2, 2]} b={[3, 2]} color={AMB} opacity={ease(f, e8, 8) * fadeTo(f, L(6, 0))} trim={50} />
        <StreetArrow m={m} a={[3, 1]} b={[3, 2]} color={AMB} opacity={ease(f, e4, 8) * fadeTo(f, L(6, 0))} trim={50} />
        {/* two ways into (3, 3) */}
        <StreetArrow m={m} a={[2, 3]} b={[3, 3]} color={AMB} opacity={ease(f, u12a, 8) * fadeTo(f, L(7, 0))} trim={50} />
        <StreetArrow m={m} a={[3, 2]} b={[3, 3]} color={AMB} opacity={ease(f, u12b, 8) * fadeTo(f, L(7, 0))} trim={50} />
      </Stage>
      <Card x={1040} y={150} w={840} h={110} style={{ ...fadeUp(f, rule), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={T`\text{most corners} = \text{left} + \text{below}`} size={52} />
      </Card>
      <EqSplit x={1040} y={280} parts={[['3', s3a], ['+ 3', s3b], ['+ 2', s2], ['= 8', s8]]} size={60} lastColor={AMB} />
      <EqSplit x={1040} y={365} parts={[['8', e8], ['+ 4', e4], ['= 12', e12]]} size={60} lastColor={GRN} />
      <EqSplit x={1040} y={450} parts={[['12', u12a], ['+ 12', u12b], ['= 24', u24]]} size={60} lastColor={C.green} />
      <Card x={1040} y={546} w={840} h={88} style={{ ...fadeUp(f, tPills), display: 'flex', alignItems: 'center', paddingLeft: 30, fontSize: 48, fontWeight: 800, color: VIO, boxSizing: 'border-box' }}>
        One diagonal: split
      </Card>
      <Card x={1040} y={646} w={840} h={88} style={{ ...fadeUp(f, tPills2), display: 'flex', alignItems: 'center', paddingLeft: 30, fontSize: 48, fontWeight: 800, color: GRN, boxSizing: 'border-box' }}>
        Lots of them: number the corners
      </Card>
      <ChoiceRow x={COL1} y={748} start={() => -100} okAt={u24 + 20} />
      <Chime at={u24 + 20} />
    </>
  );
};

// ---- traps ----
type TrapDef = { i: number; expr?: string; note: string; at: number; exprAt?: number; noteAt: number };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const defs: TrapDef[] = [
    { i: 0, note: 'no diagonal', at: at(scene, 0, 0.02), noteAt: wf(scene, 0, 'leaves') },
    { i: 1, expr: '20 + 1', note: '1 new route?', at: at(scene, 1, 0.02), exprAt: wf(scene, 1, 'one new'), noteAt: wf(scene, 1, 'one new') },
    { i: 4, expr: '20 + 4 + 4', note: '4 counted twice', at: at(scene, 2, 0.02), exprAt: wf(scene, 2, 'four routes'), noteAt: wf(scene, 2, 'twice') },
    { i: 3, expr: '20 + 6', note: 'needs 6 routes', at: at(scene, 3, 0.02), exprAt: wf(scene, 3, 'six routes'), noteAt: wf(scene, 3, 'six routes') },
  ];
  const real4 = wf(scene, 1, 'adds four', 1);
  const onlyFour = wf(scene, 3, 'only four', 1);
  const minis = wf(scene, 3, 'here they all');
  return (
    <>
      {defs.map((d, k) => {
        const x = 95 + k * 440;
        return (
          <div key={d.i} style={{ position: 'absolute', left: x, top: 150, width: 410, height: 420, background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxSizing: 'border-box', textAlign: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, d.at) }}>
            <div style={{ marginTop: 14, fontSize: 48, fontWeight: 900, color: C.muted }}>Choice {'ABCDE'[d.i]}</div>
            <div style={{ position: 'relative', display: 'inline-block', marginTop: 4, fontSize: 84, fontWeight: 900, color: RED }}>
              {CHOICES[d.i]}
              <div style={{ position: 'absolute', left: -12, right: -12, top: '54%', height: 9, background: RED, borderRadius: 5, opacity: ease(f, d.at + 6, 8) }} />
            </div>
            {d.expr && (
              <div style={{ marginTop: 6, opacity: ease(f, d.exprAt ?? d.at, 8) }}>
                <Tex tex={d.expr} size={64} color={C.ink} />
              </div>
            )}
            <div style={{ marginTop: 10, padding: '0 14px', fontSize: 48, fontWeight: 800, lineHeight: 1.15, color: RED, opacity: ease(f, d.noteAt, 10) }}>{d.note}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 535, top: 585, width: 410, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.green, opacity: ease(f, real4, 10) }}>it adds 4</div>
      {MINIS.map((r, k) => {
        const mm = plane(1140 + k * 160, 740, 40);
        return (
          <Stage key={r}>
            <g opacity={ease(f, minis + k * 7, 10)}>
              <Grid m={mm} lab={0} stroke={4} dot={6} />
              <Route m={mm} route={r} color={VIO} width={7} />
            </g>
          </Stage>
        );
      })}
      <div style={{ position: 'absolute', left: 1130, top: 760, width: 700, fontSize: 48, fontWeight: 900, color: C.green, opacity: ease(f, onlyFour, 10) }}>only 4 routes</div>
    </>
  );
};

// ---- variant ----
const mV = plane(300, 800, 180);
const vCard: React.CSSProperties = { padding: '26px 40px 30px', boxSizing: 'border-box', fontSize: 48, fontWeight: 700, lineHeight: 1.26 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mV;
  const w4 = wf(scene, 0, 'four');
  const w3 = wf(scene, 0, 'three');
  const dg = wf(scene, 1, 'diagonal');
  return (
    <>
      <Stage>
        <Grid m={m} w={4} d={VDIAG} draw={ease(f, 4, 20)} pulse={pl(f, dg, 40) * 0.8} />
        <Brace a={m([0, 3])} b={m([4, 3])} dx={0} dy={-36} label="4" lx={(m([0, 3])[0] + m([4, 3])[0]) / 2} ly={m([0, 3])[1] - 94} color={GRN} opacity={ease(f, w4, 10)} />
        <Brace a={m([0, 0])} b={m([0, 3])} dx={-36} dy={0} label="3" lx={m([0, 0])[0] - 96} ly={(m([0, 0])[1] + m([0, 3])[1]) / 2} color={VIO} opacity={ease(f, w3, 10)} />
      </Stage>
      {/* one card per spoken line, so no card waits half empty */}
      <Card x={1160} y={150} w={720} style={{ ...vCard, ...fadeUp(f, 4) }}>
        The grid is <span style={{ color: GRN, opacity: ease(f, w4, 10) }}>4 wide</span>
        <span style={{ opacity: ease(f, w3, 10) }}> and <span style={{ color: VIO }}>3 tall</span>.</span>
      </Card>
      <Card x={1160} y={290} w={720} style={{ ...vCard, textWrap: 'balance', ...fadeUp(f, wf(scene, 1, 'starts')) }}>
        The diagonal starts <span style={{ color: AMB }}>2 right</span> and <span style={{ color: AMB }}>1 up</span> from A, across 1 block.
      </Card>
      <Card x={1160} y={550} w={720} style={{ ...vCard, ...fadeUp(f, at(scene, 2, 0.05)) }}>
        Right, up, or diagonal: how many routes from A to B?
      </Card>
    </>
  );
};

const mA = plane(250, 800, 150);
const VA = ['URR', 'RUR', 'RRU'];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mA;
  const [v7a, v7b] = sq(scene, 0, 'seven seven');
  const [v6, v5, vOver] = sq(scene, 0, 'six five over', 'times');
  const t35 = wf(scene, 0, 'thirty five');
  const [f1, f2, f3] = sq(scene, 1, 'first second third');
  const in3 = wf(scene, 1, 'three ways');
  const dg = wf(scene, 2, 'diagonal');
  const out2 = wf(scene, 2, 'two ways');
  const [x3, x2, x6] = sq(scene, 3, 'three two six');
  const [p35, plus, isW] = [wf(scene, 3, 'thirty five'), wf(scene, 3, 'plus'), wf(scene, 3, 'six is', 1)];
  const t41 = wf(scene, 4, 'forty one');
  const fr = [f1, f2, f3];
  const lineEndF = Math.min(at(scene, 4, 0.97), scene.frames);
  return (
    <>
      <Stage>
        <Grid m={m} w={4} d={VDIAG} pulse={pl(f, dg, 40) * 0.8} />
        <Ring p={m([2, 1])} color={AMB} opacity={ease(f, at(scene, 1, 0), 10) * fadeTo(f, dg - 10)} r={34} />
        {VA.map((r, k) => (
          <Route key={r} m={m} route={r} color={VIO} progress={ease(f, fr[k], 20)} opacity={fadeTo(f, dg - 6, 0)} width={10} />
        ))}
        <Ring p={m([3, 2])} color={AMB} opacity={ease(f, dg, 10)} r={34} />
        <Route m={m} route="RU" start={VDIAG[1]} color={AMB} progress={ease(f, out2, 20)} width={10} />
        <Route m={m} route="UR" start={VDIAG[1]} color={AMB} progress={ease(f, out2 + 6, 20)} width={10} />
      </Stage>
      <Text x={1000} y={150} w={880} size={48} weight={800} color={C.muted} style={fadeUp(f, v7a - 4)}>
        7 steps, 3 of them up
      </Text>
      <EqSplit x={1000} y={215} parts={[['7', v7b], [T`\times 6`, v6], [T`\times 5`, v5], [T`\div 6`, vOver], ['= 35', t35]]} size={60} lastColor={BLUE} />
      <div style={{ position: 'absolute', left: 1000, top: 330, display: 'flex', gap: 36 }}>
        {VA.map((r, k) => (
          <div key={r} style={fadeUp(f, fr[k])}>
            <StepChips s={r} size={48} />
          </div>
        ))}
      </div>
      <EqSplit x={1000} y={410} parts={[[T`\text{ways in}`, in3 - 20], ['= 3', in3]]} size={52} color={VIO} />
      <EqSplit x={1000} y={500} parts={[[T`\text{ways out}`, out2 - 20], ['= 2', out2]]} size={52} color={AMB} />
      <EqSplit x={1000} y={600} parts={[['3', x3], [T`\times 2`, x2], ['= 6', x6]]} size={64} lastColor={VIO} />
      <EqSplit x={1000} y={705} parts={[['35', p35], ['+ 6', plus], ['= ?', isW]]} size={64} end={t41} />
      <EqSplit x={1000} y={705} parts={[['35', t41], ['+ 6', t41], ['= 41', t41 + 2]]} size={64} lastColor={C.green} />
      <Answer x={1700} y={640} value="41" chime={CHIME} start={lineEndF - 10 > t41 ? t41 + 6 : t41} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSign = wf(scene, 1, 'enjoy');
  const tSplit = wf(scene, 0, 'count');
  const tMul = wf(scene, 1, 'multiply');
  return (
    <>
      <div style={{ opacity: ease(f, 0, 14) * fadeTo(f, tSign - 4, 0, 10) }}>
        <Card x={260} y={150} w={1400} h={310}>
          <div style={{ position: 'absolute', left: 70, top: 40, fontSize: 52, fontWeight: 900, color: GRN, ...fadeUp(f, 4) }}>The big idea</div>
          <div style={{ position: 'absolute', left: 70, top: 145, ...fadeUp(f, tSplit) }}>
            <Tex tex={T`\textcolor{${BLUE}}{\textbf{skip it}} + \textcolor{${VIO}}{\textbf{take it}}`} size={80} color={C.ink} />
          </div>
        </Card>
        <Card x={260} y={500} w={1400} h={210} style={fadeUp(f, tMul)}>
          <div style={{ position: 'absolute', left: 70, top: 50 }}>
            <Tex tex={T`\textcolor{${VIO}}{\text{ways in}} \times \textcolor{${AMB}}{\text{ways out}}`} size={80} color={C.ink} />
          </div>
        </Card>
      </div>
      <SignOff start={tSign} text="Enjoy every shortcut!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-one-shortcut-mid-grid-thumb`, render.sh → poster.jpg): the street grid with its one diagonal, walker at A, B at the far corner. No numbers.
export const Thumb: React.FC = () => {
  const m = plane(130, 560, 140);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Cut the', <span key="c" style={{ color: RED }}>Corner?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Grid m={m} lab={56} stroke={9} dot={16} pulse={1} />
        <Walker p={m([0, 0])} />
      </svg>
    </ThumbFrame>
  );
};
