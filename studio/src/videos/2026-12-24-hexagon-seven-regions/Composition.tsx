import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hexagon-seven-regions';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const BAD = C.red;
const VIO = C.violet;
const HOT = C.amber;
const INK = C.ink;

type Paint = 'R' | 'B' | 'G';
const PAINT: Record<Paint, string> = { R: '#f2555a', B: '#4a7cf6', G: '#2fb36b' };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of the last word of a phrase spoken in line i (words.json); throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + toks.length - 1][1];
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
const cue = (s: Scene) => (i: number, phrase: string, nth = 0) => wf(s, i, phrase, nth);
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the figure: a regular n-gon, its small center copy and n pieces ----------
type Pt = [number, number];
const INNER = 0.45; // as in the bank's figure
const vert = (n: number, i: number, r: number): Pt => {
  const a = ((-90 + (360 * i) / n) * Math.PI) / 180;
  return [Math.cos(a) * r, Math.sin(a) * r];
};
/** Region 0 = center, 1..n = the pieces clockwise from the top right. */
const poly = (n: number, k: number, R: number): Pt[] =>
  k === 0
    ? Array.from({ length: n }, (_, i) => vert(n, i, R * INNER))
    : [vert(n, k - 1, R), vert(n, k, R), vert(n, k, R * INNER), vert(n, k - 1, R * INNER)];
const mid = (n: number, k: number, R: number): Pt => (k === 0 ? [0, 0] : vert(n, k - 0.5, (R * (1 + INNER) * Math.cos(Math.PI / n)) / 2));
/** The border two regions share. */
const border = (n: number, a: number, b: number, R: number): [Pt, Pt] => {
  if (a === 0 || b === 0) { const k = a + b; return [vert(n, k - 1, R * INNER), vert(n, k, R * INNER)]; }
  const v = b === (a % n) + 1 ? a : b;
  return [vert(n, v, R * INNER), vert(n, v, R)];
};
const str = (p: Pt[]) => p.map((q) => q.map((v) => v.toFixed(2)).join(',')).join(' ');

type Fill = Partial<Record<number, [Paint | '', number][]>>;
type Lab = Partial<Record<number, [string, number, string?][]>>;
type Span = [number, number, number?]; // region, from, until
type Pair = [number, number, number, number?, string?]; // region a, region b, from, until, color
const on = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 6, 6));

const Fig: React.FC<{ n?: number; cx: number; cy: number; R: number; fills?: Fill; labs?: Lab; focus?: Span[]; edges?: Pair[]; arrows?: Pair[]; dot?: [number, number]; opacity?: number }> = ({
  n = 6, cx, cy, R, fills = {}, labs = {}, focus = [], edges = [], arrows = [], dot, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const regions = Array.from({ length: n + 1 }, (_, k) => k);
  const sw = Math.max(4, R * 0.022);
  const letter = Math.max(48, R * 0.21);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity }} width={1920} height={1080}>
      <g transform={`translate(${cx} ${cy})`}>
        {regions.map((k) => {
          const past = (fills[k] ?? []).filter(([, a]) => f >= a);
          const [now, prev] = [past[past.length - 1], past[past.length - 2]];
          const p = now ? ease(f, now[1], 8) : 1;
          const col = (c?: Paint | '') => (c ? PAINT[c] : '#ffffff');
          const [mx, my] = mid(n, k, R);
          const ls = (labs[k] ?? []).filter(([, a]) => f >= a);
          const l = ls[ls.length - 1];
          return (
            <g key={k}>
              <polygon points={str(poly(n, k, R))} fill={col(prev?.[0])} />
              {now && <polygon points={str(poly(n, k, R))} fill={col(now[0])} opacity={p} />}
              <polygon points={str(poly(n, k, R))} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
              {now?.[0] && !l && <text x={mx} y={my} textAnchor="middle" dominantBaseline="central" fontSize={letter} fontWeight={900} fill="#fff" opacity={p}>{now[0]}</text>}
              {l?.[0] && <text x={mx} y={my} textAnchor="middle" dominantBaseline="central" fontSize={letter * 1.15} fontWeight={900} fill={l[2] ?? VIO} opacity={ease(f, l[1], 6)}>{l[0]}</text>}
            </g>
          );
        })}
        {focus.map(([k, a, b], i) => f >= a && (
          <polygon key={i} points={str(poly(n, k, R))} fill="none" stroke={HOT} strokeWidth={sw * 2.4} strokeLinejoin="round" opacity={on(f, a, b)} />
        ))}
        {edges.map(([a, b, s, e, c = HOT], i) => {
          if (f < s) return null;
          const [p, q] = border(n, a, b, R);
          return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={sw * 3} strokeLinecap="round" opacity={on(f, s, e)} />;
        })}
        {arrows.map(([a, b, s, e, c = INK], i) => {
          if (f < s) return null;
          const p = mid(n, a, R), q = mid(n, b, R);
          const dx = q[0] - p[0], dy = q[1] - p[1], g = 0.3 + 0.4 * ease(f, s, 12), ang = (Math.atan2(dy, dx) * 180) / Math.PI;
          const tip: Pt = [p[0] + dx * g, p[1] + dy * g];
          return (
            <g key={i} opacity={on(f, s, e)}>
              <line x1={p[0] + dx * 0.28} y1={p[1] + dy * 0.28} x2={tip[0]} y2={tip[1]} stroke="#fff" strokeWidth={20} strokeLinecap="round" />
              <line x1={p[0] + dx * 0.28} y1={p[1] + dy * 0.28} x2={tip[0]} y2={tip[1]} stroke={c} strokeWidth={10} strokeLinecap="round" />
              <polygon points="18,0 -10,-19 -10,19" fill={c} stroke="#fff" strokeWidth={4} transform={`translate(${tip[0]} ${tip[1]}) rotate(${ang})`} />
            </g>
          );
        })}
        {dot && f >= dot[1] && (() => { const [x, y] = vert(n, dot[0], R * INNER); return <circle cx={x} cy={y} r={20 * Math.min(1.1, pop(f, dot[1]))} fill={VIO} stroke="#fff" strokeWidth={6} />; })()}
      </g>
    </svg>
  );
};
/** Taking turns around the ring from piece 1. */
const turns = (n: number, first: Paint, times: number[]): Fill =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, [[i % 2 ? (first === 'B' ? 'G' : 'B') : first, times[i]] as [Paint, number]]]));
const same = (n: number, a: number) => Array.from({ length: n }, () => a);

// ---------- text blocks ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 60, color = INK, center = false, weight = 800, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 8), transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 56, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};
/** KaTeX parts on one baseline, each fading in on its own word. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; center?: boolean }> = ({ x, y, parts, size = 92, center = false }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 20, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s, c = INK], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={c} /></span>)}
    </div>
  );
};
/** The three paints; `out` = the frame a paint is ruled out, `pick` = the frame it is chosen. */
const Swatches: React.FC<{ x: number; y: number; start: number; end?: number; out?: Partial<Record<Paint, number>>; pick?: Partial<Record<Paint, number>>; size?: number }> = ({ x, y, start, end = INF, out = {}, pick = {}, size = 120 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {(['R', 'B', 'G'] as Paint[]).map((p, i) => {
        const o = out[p] === undefined ? 0 : ease(f, out[p]!, 8);
        const k = pick[p] === undefined ? 0 : ease(f, pick[p]!, 8);
        return (
          <div key={p} style={{ position: 'absolute', left: x + i * (size + 40), top: y, width: size, height: size, opacity: ease(f, start, 8) }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: PAINT[p], opacity: 1 - 0.65 * o, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.52, fontWeight: 900, boxShadow: k ? `0 0 0 ${8 * k}px #fff, 0 0 0 ${18 * k}px ${HOT}` : undefined }}>{p}</div>
            {o > 0 && (
              <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, opacity: o }}>
                <path d="M14 14 L86 86 M86 14 L14 86" stroke={BAD} strokeWidth={11} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};
const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = INF, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 230 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>;
};

// ---------- question card and choices ----------
/** Highlighter that never changes the text width (lib Mark does, and re-wraps the card). */
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on: a, children }) => (
  <span style={{ backgroundImage: 'linear-gradient(rgba(12,194,129,0.24), rgba(12,194,129,0.24))', backgroundSize: `${ease(useCurrentFrame(), a, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>
);
const QCard: React.FC<{ m?: number[] }> = ({ m }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m ? <Hi on={m[i]}>{c}</Hi> : c);
  return (
    <div style={{ position: 'absolute', left: 60, top: 124, width: 1250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3, ...(m ? fadeUp(f, 0, 8) : {}) }}>
      The large hexagon shown is split into {mk(0, 'a small center hexagon')} and {mk(1, '6 pieces around it')}. Each of the 7 regions is colored {mk(2, 'red, blue or green')}. Regions that {mk(3, 'share a border')} must be different colors. Regions that {mk(4, 'meet at only one point')} may be the same color. {mk(5, 'Not every color has to be used.')} How many colorings are there?
    </div>
  );
};
const VAL = ['6', '12', '18', '24', '27'];
const ChoiceRow: React.FC<{ x?: number; y?: number; pulses?: number[]; greenAt?: number; bad?: [number, number, number][]; fade?: boolean }> = ({ x = 60, y = 706, pulses = [], greenAt = INF, bad = [], fade }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 30, ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const red = bad.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : red ? '#fde4e4' : C.card, color: green ? '#fff' : INK, border: `5px solid ${green ? OK : red ? BAD : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 34px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p + (green ? 0.1 * Math.min(1.2, pop(f, greenAt)) : 0)})` }}>
            <span style={{ color: green ? '#fff' : red ? BAD : VIO }}>{'ABCDE'[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Can: React.FC<{ x: number; y: number; p: Paint }> = ({ x, y, p }) => (
  <svg style={{ position: 'absolute', left: x - 100, top: y - 130 }} width={200} height={260} viewBox="-100 -130 200 260">
    <path d="M -72 -55 A 72 66 0 0 1 72 -55" fill="none" stroke="#8d9ab3" strokeWidth={8} />
    <path d="M -80 -50 L -80 90 A 80 24 0 0 0 80 90 L 80 -50 Z" fill="#dfe4ef" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-50} rx={80} ry={24} fill={PAINT[p]} stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={38} r={44} fill={PAINT[p]} />
    <text y={40} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill="#fff">{p}</text>
  </svg>
);
const Intro: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  const t = w(0, 'neighbors');
  return (
    <>
      <Fig cx={560} cy={460} R={310} focus={[[1, t], [2, t]]} edges={[[1, 2, w(0, 'match'), INF, BAD]]} />
      {(['R', 'B', 'G'] as Paint[]).map((p, i) => <Can key={p} x={1110 + i * 240} y={370} p={p} />)}
      <Label x={1350} y={580} start={w(0, 'how') - 6} size={92} center weight={900}>How many ways?</Label>
    </>
  );
};

// ---------- question / asked / pause ----------
const FX = 1600, FY = 370, FR = 230;
/** Two plain regions that share a side, or meet at one point only (no two regions of the hexagon do the second). */
const Rule: React.FC<{ corner: boolean; start: number; verdict: number; end?: number }> = ({ corner, start, verdict, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      <svg style={{ position: 'absolute', left: 1180, top: 684 }} width={200} height={160} viewBox="-100 -80 200 160">
        {corner ? <path d="M -66 -66 H 0 V 0 H -66 Z M 0 0 H 66 V 66 H 0 Z" fill="#cfd4e2" stroke={INK} strokeWidth={6} /> : (
          <>
            <path d="M -76 -38 H 0 V 38 H -76 Z" fill="#cfd4e2" stroke={INK} strokeWidth={6} />
            <path d="M 0 -38 H 76 V 38 H 0 Z" fill="#fff" stroke={INK} strokeWidth={6} />
            <line x1={0} x2={0} y1={-38} y2={38} stroke={HOT} strokeWidth={14} strokeLinecap="round" />
          </>
        )}
        {corner && <circle r={11} fill={HOT} />}
      </svg>
      <Label x={1400} y={698} start={start} size={52}>{corner ? 'meet at 1 point:' : 'share a border:'}</Label>
      <Label x={1400} y={766} start={verdict} size={52} color={corner ? OK : BAD} weight={900}>{corner ? 'may match' : 'must be different'}</Label>
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  const c = w(1, 'center'), six = w(1, 'six'), b = w(2, 'border'), L3 = at(scene, 3);
  return (
    <>
      <QCard m={[c, six, w(2, 'red'), b, w(3, 'point'), w(3, 'every')]} />
      <Fig cx={FX} cy={FY} R={FR} focus={[[0, c, six], ...[1, 2, 3, 4, 5, 6].map((k): Span => [k, six + (k - 1) * 5, at(scene, 2)])]} edges={[[1, 2, b, L3]]} />
      <Rule corner={false} start={b} verdict={w(2, 'different')} end={w(3, 'meet')} />
      <Rule corner start={w(3, 'meet')} verdict={w(3, 'match')} end={at(scene, 4)} />
      <ChoiceRow fade pulses={['six', 'twelve', 'eighteen', 'twenty four', 'twenty seven'].map((p) => w(4, p))} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const w = cue(scene), L2 = at(scene, 1);
  return (
    <>
      <QCard />
      <Fig cx={FX} cy={FY} R={FR} focus={[[1, w(1, 'piece')]]}
        edges={[...[1, 2, 3, 4, 5, 6].map((k): Pair => [0, k, w(0, 'border') + (k - 1) * 5, L2, VIO]), [1, 2, w(1, 'either'), INF, VIO], [6, 1, w(1, 'side'), INF, VIO]]} />
      <ChoiceRow />
    </>
  );
};
const SmallCountdown: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.76)', transformOrigin: '1600px 640px' }}>
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </div>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Fig cx={1600} cy={272} R={155} />
    <ChoiceRow />
    <SmallCountdown scene={scene} />
  </>
);

// ---------- solution 1 ----------
const BX = 470, BY = 460, BR = 310, EX = 900;
const Center: SceneComponent = ({ scene }) => {
  const w = cue(scene), L2 = at(scene, 1), L3 = at(scene, 2);
  const tc = w(0, 'center'), red = w(1, 'red'), out = w(2, 'red');
  return (
    <>
      <Fig cx={BX} cy={BY} R={BR} fills={{ 0: [['R', red]] }} focus={[[0, tc, red]]}
        arrows={[...[1, 2, 3, 4, 5, 6].map((k): Pair => [0, k, w(0, 'touches') + (k - 1) * 4, L2]), ...[1, 2, 3, 4, 5, 6].map((k): Pair => [0, k, w(2, 'touches') + (k - 1) * 2])]} />
      <Label x={EX} y={170} start={w(0, 'which')} size={72}>Color first:</Label>
      <Label x={EX + 420} y={170} start={tc} size={72} color={C.primary} weight={900}>the center</Label>
      <Label x={EX} y={310} start={w(1, 'three')} size={64}>Center: 3 choices</Label>
      <Swatches x={EX} y={400} start={w(1, 'three')} pick={{ R: red }} />
      <Label x={EX} y={570} start={L3} size={64}>Ring:</Label>
      <Swatches x={EX} y={665} start={L3} out={{ R: out }} pick={{ B: w(2, 'blue'), G: w(2, 'green') }} />
    </>
  );
};

const Ring: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene), [, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t = [w(0, 'blue'), w(1, 'green'), w(1, 'blue', 1), w(2, 'green'), w(2, 'blue'), w(2, 'green', 1)];
  const re = w(4, 'green'), sw = w(4, 'all'), two = w(4, 'two');
  const fills: Fill = { 0: [['R', -99]] };
  t.forEach((a, i) => { fills[i + 1] = [[i % 2 ? 'G' : 'B', a], ...(i ? [['', re] as [Paint | '', number]] : []), [i % 2 ? 'B' : 'G', i ? sw + i * 5 : re]]; });
  const cl = w(3, 'closes');
  const mini = (first: Paint, x: number, s: number, txt: string) => f >= s && (
    <>
      <Fig cx={x} cy={370} R={190} opacity={ease(f, s, 8)} fills={{ 0: [['R', -99]], ...turns(6, first, same(6, -99)) }} />
      <Label x={x} y={590} start={s} size={56} center color={PAINT[first]}>{txt}</Label>
    </>
  );
  return (
    <>
      <Fig cx={BX} cy={BY} R={BR} fills={fills}
        focus={[[1, w(0, 'piece'), t[0] + 20], [2, w(1, 'next piece'), t[1] + 20], [6, w(3, 'last piece'), L5], [1, w(3, 'first'), L5]]}
        arrows={[[1, 2, t[1] - 10, L4], [2, 3, t[2] - 8, L4], [3, 4, t[3] - 8, L4], [4, 5, t[4] - 8, L4], [5, 6, t[5] - 8, L4]]}
        edges={[[6, 1, cl, L5]]} />
      <Win from={0} to={L2}>
        <Label x={EX} y={200} start={w(0, 'top')} size={64}>First piece: top right</Label>
        <Swatches x={EX} y={330} start={w(0, 'top')} out={{ R: w(0, 'top') }} pick={{ B: t[0] }} />
        <Chip x={EX} y={510} start={w(0, 'two choices')} color={VIO}>2 choices</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={EX} y={200} start={L2 - 10} size={64}>Go clockwise. Next piece:</Label>
        <Swatches x={EX} y={330} start={L2 - 10} out={{ R: w(1, 'red'), B: w(1, 'blue') }} pick={{ G: t[1] }} />
        <Chip x={EX} y={510} start={w(1, 'must')} color={VIO}>only 1 choice</Chip>
      </Win>
      <Win from={L3} to={L4 + 6}>
        <Label x={EX} y={300} start={L3 - 10} size={72}>Keep going around</Label>
        <Chip x={EX} y={430} start={w(2, 'forced')} color={VIO} size={60}>each piece is forced</Chip>
      </Win>
      <Win from={L4 + 6} to={L5 + 6}>
        <Label x={EX} y={200} start={L4 - 4} size={72}>Does the ring close up?</Label>
        <Label x={EX} y={340} start={w(3, 'last')} size={64}>last piece:</Label>
        <Label x={EX + 360} y={340} start={w(3, 'green')} size={64} color={PAINT.G} weight={900}>green</Label>
        <Label x={EX} y={440} start={w(3, 'first')} size={64}>first piece:</Label>
        <Label x={EX + 360} y={440} start={w(3, 'blue')} size={64} color={PAINT.B} weight={900}>blue</Label>
        <Chip x={EX} y={570} start={w(3, 'different')} color={OK} size={64}>different ✓</Chip>
      </Win>
      <Win from={L5 + 6}>
        {mini('B', 1100, L5 - 4, 'blue first')}
        {mini('G', 1560, sw + 20, 'green first')}
        <Chip x={1330} y={700} center start={two} color={VIO} size={64}>Ring: 2 ways</Chip>
      </Win>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const six = w(1, 'six'), mv = ease(f, six, 14);
  return (
    <>
      <Confetti x={960} y={200} start={six} seed={7} />
      <Eq x={960} y={140} center size={110} parts={[['3', w(0, 'three')], [T`\times\; 2`, w(0, 'two')], ['=', w(0, 'makes')], ['6', six, OK]]} />
      {(['R', 'B', 'G'] as Paint[]).map((c, i) => {
        const others = (['B', 'G', 'R'] as Paint[]).filter((p) => p !== c);
        const cx = 360 + i * 600;
        const ring = (a: Paint, b: Paint): Fill => ({ 0: [[c, w(0, 'three') + i * 8 - 4]], ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((k) => [k, [[k % 2 ? a : b, six]]])) });
        return (
          <div key={c}>
            <Fig cx={cx + 150 * mv} cy={480} R={138} fills={ring(others[1], others[0])} />
            <Fig cx={cx - 150 * mv} cy={480} R={138} fills={ring(others[0], others[1])} />
          </div>
        );
      })}
      <ChoiceRow x={417} y={690} greenAt={w(1, 'choice a')} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = cue(scene), [, , L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const df = w(1, 'different');
  const sameWay = w(4, 'forced');
  const left = w(3, 'left');
  const N = L4 + 34; // the spoken 6 stays up 2 s
  const row = (y: number, a: string, b: string, s: number) => (
    <>
      <Label x={EX} y={y} start={s} size={60}>{a}</Label>
      <Label x={EX + 400} y={y} start={s} size={60} color={VIO} weight={900}>{b}</Label>
    </>
  );
  const f = useCurrentFrame();
  return (
    <>
      <Fig cx={BX} cy={BY} R={BR}
        fills={{ 0: [['R', df]], 1: [['B', df + 4]], 2: [['G', df + 8]], 3: [['B', left]], 4: [['G', sameWay]], 5: [['B', sameWay + 10]], 6: [['G', sameWay + 20]] }}
        focus={[[0, w(1, 'center'), L4], [1, w(1, 'two'), L4], [2, w(1, 'outer'), L4], [3, w(3, 'next piece'), L5]]}
        dot={[1, w(1, 'do')]}
        arrows={[[0, 3, w(3, 'center'), L5], [2, 3, w(3, 'piece', 1), L5]]} edges={[[6, 1, w(4, 'closes'), L6]]} />
      <Win from={0} to={L3}>
        <Label x={EX} y={220} start={w(0, 'another')} size={68}>Another way in:</Label>
        <Label x={EX} y={330} start={w(0, 'three')} size={68} color={VIO} weight={900}>3 regions that all touch</Label>
      </Win>
      <Chip x={EX} y={480} start={w(1, 'three')} end={L3 + 24} color={VIO} size={60}>3 different colors</Chip>
      <Win from={L3} to={N}>
        {row(200, 'center:', '3 choices', w(2, 'three'))}
        {row(300, 'first piece:', '2 choices', w(2, 'two'))}
        {row(400, 'next piece:', '1 choice', w(2, 'one'))}
        <Eq x={EX} y={540} parts={[['3', w(2, 'three', 1)], [T`\times\; 2`, w(2, 'two', 1)], [T`\times\; 1`, w(2, 'one', 1)], ['=', w(2, 'is')], ['6', w(2, 'six'), OK]]} />
      </Win>
      <Win from={N} to={L5 + 20}>
        <Label x={EX} y={200} start={N - 10} size={64}>Next piece:</Label>
        <Swatches x={EX} y={330} start={N - 10} out={{ R: w(3, 'two colors'), G: w(3, 'two colors') + 6 }} pick={{ B: w(3, 'one') }} />
        <Chip x={EX} y={510} start={w(3, 'one')} color={VIO}>1 color left</Chip>
      </Win>
      <Win from={L5 + 20}>
        <Label x={EX} y={170} start={L5 + 10} size={64}>The rest are forced.</Label>
        <Label x={EX} y={270} start={w(4, 'closes')} size={64} color={OK} weight={900}>The ring closes up ✓</Label>
        <Label x={EX} y={385} start={w(4, 'six')} size={72}>Still <span style={{ color: OK, fontWeight: 900 }}>6</span> colorings</Label>
      </Win>
      {f >= L6 && (
        <>
          <Label x={EX} y={540} start={w(5, 'when')} size={60} color={VIO} weight={900}>Pick it when</Label>
          <Label x={EX} y={620} start={w(5, 'map')} size={60}>a map has 3 regions</Label>
          <Label x={EX} y={700} start={w(5, 'all')} size={60}>that all touch</Label>
          <svg style={{ position: 'absolute', left: 1560, top: 520, opacity: ease(f, w(5, 'map'), 8) }} width={280} height={280} viewBox="-140 -140 280 280">
            {[0, 1, 2].map((i) => { const p = (k: number) => vert(3, k, 125).join(' '); return <path key={i} d={`M 0 0 L ${p(i)} A 125 125 0 0 1 ${p(i + 1)} Z`} fill={PAINT[(['R', 'B', 'G'] as Paint[])[i]]} stroke={INK} strokeWidth={6} strokeLinejoin="round" />; })}
            {[0, 1, 2].map((i) => { const [x, y] = vert(3, i + 0.5, 72); return <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill="#fff">{'RBG'[i]}</text>; })}
          </svg>
        </>
      )}
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  const L2 = at(scene, 1), L6 = at(scene, 5);
  // chip, figure and panel switch together at the choice's number, so the result before it stays up 2 s
  const L3 = w(1, 'just') + 60, L5 = w(4, 'twenty four'), L7 = w(6, 'twenty seven');
  const b0 = w(0, 'choice b');
  const fc = w(3, 'and', 1), one = w(3, 'piece'), cen = w(3, 'center');
  const fills: Fill = {
    0: [['R', -99], ['', L3], ['R', cen], ['', L7]],
    1: [['B', -99], ['', L3], ['B', one], ['', L5], ['B', w(5, 'blue')], ['', L7]],
    2: [['G', fc], ['', L5]],
    3: [['B', fc + 4], ['', L5], ['G', w(5, 'green')], ['', L7]],
    4: [['G', fc + 8], ['', L5]],
    5: [['B', fc + 12], ['', L5]],
    6: [['G', fc + 16], ['', L5]],
  };
  const q6 = w(2, 'six');
  const e3 = w(4, 'three', 1);
  const only = w(6, 'the center');
  const labs: Lab = {
    0: [['3', w(6, 'three')]],
    1: [['?', q6], ['', one], ['2', e3], ['', w(5, 'blue')], ['3', w(6, 'three', 1)], ['2', only, OK]],
    2: [['2?', w(0, 'two'), BAD], ['', L2], ['?', q6 + 3], ['', fc], ['?', w(5, 'between'), BAD], ['', L7], ['3', w(6, 'three', 2)], ['1', only, OK]],
    3: [['?', q6 + 6], ['', fc + 4], ['2', e3 + 6], ['', w(5, 'green')]],
    4: [['?', q6 + 9], ['', fc + 8]],
    5: [['?', q6 + 12], ['', fc + 12], ['2', e3 + 12], ['', L6]],
    6: [['?', q6 + 15], ['', fc + 16]],
  };
  // an empty label must not hide the letter of a colored piece
  const f = useCurrentFrame();
  const live: Lab = Object.fromEntries(Object.entries(labs).map(([k, v]) => { const p = v!.filter(([, a]) => f >= a); return [k, p.length && p[p.length - 1][0] ? [p[p.length - 1]] : []]; }));
  const head = (t: string, s: number) => <Chip x={EX} y={270} start={s} color={BAD} size={60}>{t}</Chip>;
  const Y = 395;
  return (
    <>
      <ChoiceRow x={417} y={122} bad={[[1, b0, L3], [2, L3, L5], [3, L5, L7], [4, L7, INF]]} />
      <Fig cx={BX} cy={548} R={285} fills={fills} labs={live}
        focus={[[2, w(0, 'second'), L3], [1, one, L5], [0, cen, one], [1, e3, L6], [3, e3 + 6, L6], [5, e3 + 12, L6], [2, w(5, 'piece'), L7], [0, only]]}
        arrows={[[0, 2, w(1, 'center'), L3], [1, 2, w(1, 'first'), L3], [1, 2, w(5, 'between'), L7], [3, 2, w(5, 'between'), L7]]} />
      <Win from={0} to={L3}>
        {head('Choice B: 12', w(0, 'twelve'))}
        <Eq x={EX} y={Y} parts={[[T`3 \times 2`, w(0, 'if')], [T`\times\; 2`, w(0, 'two'), BAD], [T`= 12`, w(0, 'too')]]} />
        <Swatches x={EX} y={560} start={L2} out={{ R: w(1, 'center'), B: w(1, 'first') }} pick={{ G: w(1, 'one') }} />
        <Chip x={EX} y={720} start={w(1, 'just')} color={OK}>just 1 choice</Chip>
      </Win>
      <Win from={L3} to={L5}>
        {head('Choice C: 18', L3 - 24)}
        <Eq x={EX} y={Y} parts={[['3', w(2, 'three')], [T`\times\; 6`, q6], [T`= 18`, w(2, 'pieces') + 10]]} />
        <Label x={EX} y={560} start={w(3, "don't")} size={60} color={BAD}>Pieces don't choose separately</Label>
        <Label x={EX} y={660} start={w(3, 'rest')} size={60} color={OK}>2 regions force the rest</Label>
      </Win>
      <Win from={L5} to={L7}>
        {head('Choice D: 24', L5 - 24)}
        <Eq x={EX} y={Y} parts={[['3', w(4, 'three')], [T`\times\; 2`, w(4, 'two')], [T`\times\; 2 \times 2`, e3], [T`= 24`, w(4, 'pieces') + 8]]} />
        <Swatches x={EX} y={560} start={w(5, 'between')} out={{ R: w(5, 'no'), B: w(5, 'no') + 5, G: w(5, 'no') + 10 }} />
        <Label x={EX} y={720} start={w(5, 'no')} size={60} color={BAD} weight={900}>no color left</Label>
      </Win>
      <Win from={L7}>
        {head('Choice E: 27', L7 - 24)}
        <Eq x={EX} y={Y} parts={[['3', w(6, 'three')], [T`\times\; 3`, w(6, 'three', 1)], [T`\times\; 3`, w(6, 'three', 2)], [T`= 27`, w(6, 'three', 2) + 14]]} />
        <Label x={EX} y={560} start={w(6, 'only')} size={60} color={OK}>Only the center has 3 choices</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VText: React.FC<{ x: number; y: number; w: number; t: [number, number, number] }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 42px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.32 }}>
      <div style={{ opacity: ease(f, t[0], 8) }}>A small center pentagon and 5{'\u00a0'}pieces around it.</div>
      <div style={{ opacity: ease(f, t[1], 8), marginTop: 18 }}>Same 3 colors: red, blue or green. Regions that share a border must be different colors.</div>
      <div style={{ opacity: ease(f, t[2], 8), marginTop: 18, fontWeight: 900 }}>How many colorings are there?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  return (
    <>
      <Fig n={5} cx={BX} cy={480} R={320} focus={[[0, w(0, 'center'), w(0, 'five')], ...[1, 2, 3, 4, 5].map((k): Span => [k, w(0, 'five') + (k - 1) * 5, at(scene, 1)])]} />
      <Chip x={EX} y={150} start={0} color={C.primary} size={60}>Your turn!</Chip>
      <VText x={EX} y={270} w={940} t={[0, at(scene, 1), w(1, 'how')]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig n={5} cx={300} cy={480} R={245} />
    <VText x={590} y={200} w={760} t={[-99, -99, -99]} />
    <Countdown scene={scene} seconds={5} x={1630} y={490} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = cue(scene), [, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const t = [w(1, 'blue'), w(1, 'green'), w(1, 'blue', 1), w(1, 'green', 1), w(1, 'blue', 2)];
  const re = w(3, 'green'), again = w(3, 'happens');
  const red = w(0, 'red');
  const fills: Fill = { 0: [['R', red]] };
  t.forEach((a, i) => { fills[i + 1] = [[i % 2 ? 'G' : 'B', a], ...(i ? [['', re] as [Paint | '', number]] : []), [i % 2 ? 'B' : 'G', i ? again + (i - 1) * 6 : re]]; });
  return (
    <>
      <Confetti x={1350} y={640} start={L6} seed={11} />
      <Fig n={5} cx={BX} cy={480} R={320} fills={fills} focus={[[0, w(0, 'center'), red], [5, w(2, 'last piece'), L4], [1, w(2, 'first'), L4]]}
        edges={[[5, 1, w(2, 'touches'), re, BAD], [5, 1, again + 24, INF, BAD]]} />
      <Win from={0} to={L3}>
        <Label x={EX} y={200} start={w(0, 'one')} size={64}>Center: 1 color</Label>
        <Label x={EX} y={300} start={w(0, 'five')} size={64}>5 outer pieces: only 2 colors</Label>
        <Swatches x={EX} y={430} start={w(0, 'other')} out={{ R: red }} />
        <Label x={EX} y={620} start={L2} size={64} color={VIO} weight={900}>Take turns around the ring</Label>
      </Win>
      <Win from={L3} to={re + 11}>
        <Label x={EX} y={200} start={w(2, 'last')} size={64}>last piece:</Label>
        <Label x={EX + 360} y={200} start={w(2, 'blue')} size={64} color={PAINT.B} weight={900}>blue</Label>
        <Label x={EX} y={310} start={w(2, 'first')} size={64}>first piece:</Label>
        <Label x={EX + 360} y={310} start={w(2, 'first')} size={64} color={PAINT.B} weight={900}>blue</Label>
        <Chip x={EX} y={450} start={w(2, 'blue', 1)} color={BAD} size={64}>they match ✗</Chip>
        <Swatches x={EX} y={620} start={w(2, 'last piece')} out={{ R: w(2, 'last piece') + 6, G: w(2, 'last piece') + 12, B: w(2, 'blue', 1) }} />
        <Label x={EX + 490} y={644} start={w(2, 'blue', 1)} size={60} color={BAD} weight={900}>no color left</Label>
      </Win>
      <Win from={re + 11}>
        <Label x={EX} y={150} start={re + 1} size={60}>Start with green:</Label>
        <Label x={EX + 505} y={150} start={w(3, 'happens')} size={60} color={BAD} weight={900}>stuck again</Label>
        <Chip x={EX} y={255} start={w(3, 'again')} color={BAD}>5 pieces (odd): stuck ✗</Chip>
        <Chip x={EX} y={380} start={w(3, 'even')} color={OK}>6 pieces (even): works ✓</Chip>
      </Win>
      <Win from={L5}>
        <Label x={EX} y={610} start={w(4, 'number')} size={72}>Colorings:</Label>
        <Label x={1350} y={570} start={w(4, 'number')} end={L6} size={130} center color={VIO} weight={900}>?</Label>
      </Win>
      <Badge x={1400} y={650} value="0" start={w(5, 'zero')} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  const go = w(0, 'forces');
  const ts = [0, 1, 2, 3, 4, 5].map((i) => go + i * 9);
  return (
    <>
      <Fig cx={BX} cy={BY} R={BR} fills={{ 0: [['R', w(0, 'first')]], ...turns(6, 'B', ts) }} focus={[[0, w(0, 'region'), go]]}
        arrows={[1, 2, 3, 4, 5].map((k): Pair => [k, k + 1, ts[k] - 4])} edges={[[6, 1, w(1, 'closes')]]} />
      <Label x={EX} y={230} start={0} size={64}>1. Most neighbors first</Label>
      <Label x={EX} y={370} start={w(0, 'see')} size={64}>2. See what it forces</Label>
      <Label x={EX} y={510} start={at(scene, 1)} size={64}>3. Check that the ring closes</Label>
      <SignOff start={w(1, 'stay') - 4} text="Stay colorful!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause,
  'sol1-center': Center, 'sol1-ring': Ring, 'sol1-total': Total,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Poster: one outer piece blue, "?" everywhere else; the center stays white (coloring it first is the key idea).
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Do You', <span key="s" style={{ color: VIO }}>Start?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Fig cx={320} cy={320} R={310} fills={{ 1: [['B', -99]] }} labs={Object.fromEntries([0, 2, 3, 4, 5, 6].map((k) => [k, [['?', -99]]]))} />
    </div>
  </ThumbFrame>
);
