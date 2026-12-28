import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hexagon-six-slices';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const TEAL = '#14a3a8';
const HR = '#f2555a';
const HB = '#4a7cf6';
const HG = '#2fb36b';
const GLOW = '#f59f0a';
const V_SOFT = '#dcd5ff';
const T_SOFT = '#c4ecec';
const LETTER: Record<string, string> = { [HR]: 'R', [HB]: 'B', [HG]: 'G' };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the spoken word `word` (nth occurrence) in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}"#${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, from = 0) => {
  const ws = WS(s, i);
  let k = 0;
  while (k < ws.length && s.lines[i].from + ws[k][1] < from) k++;
  return words.split(' ').map((w) => {
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    return s.lines[i].from + ws[k++][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- text building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX; one that starts with an operator brings its own space, so it skips the gap. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: typeof t === 'string' && /^(\{\}|=)/.test(t) ? -12 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t.replace(/^=/, '{}=')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the cut-up polygon ----------
type XY = [number, number];
/** One triangle: centroid, direction from its apex to its outer side (degrees), height and half base. */
type Pose = { g: XY; th: number; a: number; h: number };
const dir = (deg: number): XY => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
/** Triangle i (0-based, clockwise, first one right of the top corner) of a regular n-gon cut from its center. */
const ringPose = (i: number, n: number, c: XY, R: number): Pose => {
  const th = -90 + (360 / n) * (i + 0.5);
  const a = R * Math.cos(Math.PI / n);
  const u = dir(th);
  return { g: [c[0] + (u[0] * a * 2) / 3, c[1] + (u[1] * a * 2) / 3], th, a, h: R * Math.sin(Math.PI / n) };
};
/** Triangle i of a strip of equilateral triangles: neighbors share a whole side. (x0, y0) = top-left. */
const rowPose = (i: number, x0: number, y0: number, s: number): Pose => {
  const a = s * Math.sqrt(0.75);
  return { g: [x0 + (s / 2) * (i + 1), y0 + (i % 2 ? a / 3 : (2 * a) / 3)], th: i % 2 ? -90 : 90, a, h: s / 2 };
};
const mix = (p: number, q: number, t: number) => p + (q - p) * t;
const lerpPose = (p: Pose, q: Pose, t: number): Pose => {
  const d = ((((q.th - p.th) % 360) + 540) % 360) - 180; // shortest turn
  return { g: [mix(p.g[0], q.g[0], t), mix(p.g[1], q.g[1], t)], th: p.th + d * t, a: mix(p.a, q.a, t), h: mix(p.h, q.h, t) };
};

type TileSpec = {
  fill?: string; at?: number; num?: string | number; numAt?: number; q?: boolean;
  ring?: string; ringAt?: number; pulseAt?: number; opts?: string[]; optsAt?: number; op?: number;
};
const Tile: React.FC<{ p: Pose; t: TileSpec; letters?: boolean; size?: number }> = ({ p, t, letters = true, size = 48 }) => {
  const f = useCurrentFrame();
  if (t.op === 0) return null;
  const u = dir(p.th);
  const v: XY = [-u[1], u[0]];
  const pt = (along: number, side: number): XY => [p.g[0] + u[0] * (along - (2 * p.a) / 3) + v[0] * side, p.g[1] + u[1] * (along - (2 * p.a) / 3) + v[1] * side];
  const pts = [pt(0, 0), pt(p.a, p.h), pt(p.a, -p.h)].map((q) => q.join(',')).join(' ');
  const k = t.fill ? ease(f, t.at ?? -30, 8) : 0;
  const wide = typeof t.num === 'string'; // '1=6' needs the whole width
  const letter = t.fill && letters && !wide ? LETTER[t.fill] : undefined;
  const hasNum = t.num !== undefined;
  const np = pt(p.a * (letter ? 0.8 : wide ? 0.66 : 0.7), 0), lp = pt(p.a * (hasNum ? 0.47 : 0.68), 0), qp = pt(p.a * 0.68, 0);
  const dark = (letter || wide) && k > 0.5 ? '#fff' : C.ink;
  const pu = t.pulseAt === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t.pulseAt) / 26)));
  const txt = (q: XY, s: React.ReactNode, col: string, o = 1) => (
    <text x={q[0]} y={q[1] + size * 0.35} textAnchor="middle" fontSize={size} fontWeight={900} fill={col} opacity={o}>{s}</text>
  );
  return (
    <g opacity={t.op ?? 1}>
      <polygon points={pts} fill="#fff" stroke="#6b7488" strokeWidth={5} strokeLinejoin="round" />
      {k > 0 && <polygon points={pts} fill={t.fill} stroke="#6b7488" strokeWidth={5} strokeLinejoin="round" opacity={k} />}
      {pu > 0.02 && <polygon points={pts} fill={GLOW} opacity={0.4 * pu} />}
      {t.ring && f >= (t.ringAt ?? 0) && <polygon points={pts} fill="none" stroke={t.ring} strokeWidth={13} strokeLinejoin="round" opacity={ease(f, t.ringAt ?? 0, 8)} />}
      {hasNum && txt(np, t.num, dark, ease(f, t.numAt ?? -30, 6))}
      {letter && txt(lp, letter, '#fff', k)}
      {t.q && txt(qp, '?', VIO)}
      {t.opts && t.opts.map((oc, i) => {
        const [x, y] = pt(p.a + 42, (i - (t.opts!.length - 1) / 2) * 54);
        return <circle key={i} cx={x} cy={y} r={23} fill={oc} stroke="rgba(0,0,0,0.2)" strokeWidth={3} opacity={ease(f, (t.optsAt ?? 0) + i * 4, 8)} />;
      })}
    </g>
  );
};
const Svg: React.FC<{ vb?: number[]; children: React.ReactNode }> = ({ vb = [0, 0, 1920, 1080], children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} viewBox={vb.join(' ')}>{children}</svg>
);
const corner = (j: number, n: number, c: XY, R: number): XY => {
  const u = dir(-90 + (360 / n) * j);
  return [c[0] + R * u[0], c[1] + R * u[1]];
};
/** Border j runs from the center to corner j: it lies between triangle j and triangle j + 1 (1-based); j = 0 is last | first. */
type Border = { j: number; at?: number; color?: string; pulse?: number[] };
const Pie: React.FC<{
  c: XY; R: number; n?: number; tiles: TileSpec[]; borders?: Border[]; glow?: number; linesAt?: number; letters?: boolean; size?: number; vb?: number[];
}> = ({ c, R, n = 6, tiles, borders = [], glow = INF, linesAt, letters, size, vb }) => {
  const f = useCurrentFrame();
  const drawn = linesAt === undefined ? 1 : ease(f, linesAt, 30);
  const g = f >= glow ? ease(f, glow, 8) * (1 + 0.25 * Math.sin((f - glow) / 5)) : 0;
  return (
    <Svg vb={vb}>
      {drawn < 1 ? (
        <g stroke="#6b7488" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
          <polygon points={tiles.map((_, j) => corner(j, n, c, R).join(',')).join(' ')} fill="#fff" />
          {drawn > 0 && tiles.map((_, j) => {
            const e = corner(j, n, c, R);
            return <line key={j} x1={c[0]} y1={c[1]} x2={mix(c[0], e[0], drawn)} y2={mix(c[1], e[1], drawn)} />;
          })}
        </g>
      ) : tiles.map((t, i) => <Tile key={i} p={ringPose(i, n, c, R)} t={t} letters={letters} size={size} />)}
      {borders.map((b, k) => {
        const pu = Math.max(0, ...(b.pulse ?? []).map((p0) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p0) / 30)))));
        const o = b.pulse ? (pu > 0.02 ? 1 : 0) : ease(f, b.at ?? -30, 8);
        const e = corner(b.j, n, c, R);
        return o > 0 ? <line key={k} x1={c[0]} y1={c[1]} x2={e[0]} y2={e[1]} stroke={b.color ?? GLOW} strokeWidth={b.pulse ? 5 + 15 * pu : 15} strokeLinecap="round" opacity={o} /> : null;
      })}
      {g > 0 && <circle cx={c[0]} cy={c[1]} r={24 * g} fill={GLOW} stroke="#fff" strokeWidth={5} />}
    </Svg>
  );
};

const BIG = { c: [540, 470] as XY, R: 290 };
const SM = { c: [420, 470] as XY, R: 235 };
const mk6 = (fn?: (i: number) => TileSpec, n = 6): TileSpec[] => Array.from({ length: n }, (_, i) => ({ num: i + 1, ...(fn ? fn(i) : {}) }));
const plain = (cols: string[], at = -30, step = 0): TileSpec[] => cols.map((fill, i) => ({ fill, at: at + i * step }));

const Swatches: React.FC<{ x: number; y: number; starts: number[]; r?: number }> = ({ x, y, starts, r = 42 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {[HR, HB, HG].map((col, i) => f >= starts[i] && (
        <g key={i} transform={`translate(${x + i * 120} ${y}) scale(${pop(f, starts[i])})`}>
          <circle r={r} fill={col} stroke="rgba(0,0,0,0.2)" strokeWidth={4} />
          <text y={17} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{LETTER[col]}</text>
        </g>
      ))}
    </Svg>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [INF, INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, 0, 8) }}>
      A hexagon is cut into {mk(m[0], '6 triangles')}, as shown. Each triangle is colored {mk(m[1], 'red, blue or green')}. Regions that {mk(m[2], 'share a border')} must be different colors. Regions that {mk(m[3], 'meet at only one point')} may be the same color. {mk(m[4], 'Not every color')} has to be used. How many colorings are there?
    </div>
  );
};
const CHOICES = ['48', '64', '66', '96', '192'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${(1 + 0.12 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14, fontWeight: 900 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const SAMPLE = [HR, HB, HG, HR, HB, HG];
const Intro: SceneComponent = ({ scene }) => {
  const s = sq(scene, 0, 'red blue green color hexagon');
  const starts = [s[0], s[1], s[2], s[3], s[3] + 5, s[3] + 10];
  const nb = wd(scene, 0, 'neighbors');
  return (
    <>
      <Pie {...BIG} tiles={SAMPLE.map((fill, i) => ({ fill, at: starts[i] }))} size={64} borders={SAMPLE.map((_, j) => ({ j, pulse: [nb + j * 3, nb + 32 + j * 3] }))} />
      <Swatches x={1260} y={360} starts={[s[0], s[1], s[2]]} r={50} />
      <Chip x={1380} y={500} center start={nb} color={VIO} size={64}>Neighbors never match</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const c: XY = [460, 430];
  const R = 260;
  const six = wd(scene, 1, 'six');
  const bd = wd(scene, 2, 'border');
  const pulses = sq(scene, 4, 'forty-eight sixty-four sixty-six ninety-six one');
  return (
    <>
      <Pie c={c} R={R} linesAt={wd(scene, 1, 'lines')} tiles={Array.from({ length: 6 }, (_, i) => ({ pulseAt: six + i * 5 }))}
        borders={[{ j: 2, pulse: [bd, bd + 30] }]} glow={wd(scene, 3, 'point')} />
      <QCard x={880} y={130} w={990} m={[six, wd(scene, 2, 'red'), wd(scene, 2, 'share'), wd(scene, 3, 'meet'), wd(scene, 3, 'not')]} />
      <ChoiceRow x={880} y={725} size={54} start={22} pulses={pulses} />
      <Swatches x={340} y={780} starts={sq(scene, 2, 'red blue green')} />
    </>
  );
};

// ---------- asked ----------
const TURN_A = [HR, HB, HG, HB, HG, HB];
const TURN_B = [HB, HR, HB, HG, HB, HG]; // TURN_A turned by one triangle, clockwise
const Asked: SceneComponent = ({ scene }) => {
  const one = wd(scene, 0, 'one');
  const each = wd(scene, 0, 'each');
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const s1 = sq(scene, 1, 'six next one');
  const tn = wd(scene, 2, 'turn');
  return (
    <>
      <Win to={L3}>
        <Pie c={[325, 440]} R={250} size={56} tiles={mk6((i) => ({ numAt: one + i * 7, ...(i === 1 ? { pulseAt: each } : {}) }))}
          borders={[{ j: 1, pulse: [each + 14, each + 44] }, { j: 2, pulse: [each + 14, each + 44] }, { j: 0, color: RED, pulse: s1 }]} />
      </Win>
      <Win from={L3}>
        <Pie c={[175, 430]} R={145} tiles={plain(TURN_A)} />
      </Win>
      <Win from={tn - 14}>
        <Pie c={[485, 430]} R={145} tiles={plain(TURN_B)} />
      </Win>
      <Label x={330} y={590} start={tn} size={56} weight={900} color={RED}>not the same</Label>
      <QCard x={650} y={130} w={1220} />
      <ChoiceRow x={650} y={590} size={54} />
      <Chip x={650} y={730} start={wd(scene, 0, 'two')} end={L2} color={VIO} soft size={52}>each triangle has 2 neighbors</Chip>
      <Chip x={650} y={730} start={s1[1]} end={L3} color={RED} size={52}>triangle 6 is next to triangle 1</Chip>
      <Chip x={650} y={730} start={wd(scene, 2, 'count')} color={VIO} soft size={52}>turned copies count separately</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Pie c={[232, 440]} R={200} tiles={mk6()} />
    <QCard x={435} y={130} w={940} />
    <ChoiceRow x={435} y={725} size={52} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const OD = [0, 2, 4];
const EV = [1, 3, 5];
const SplitScene: SceneComponent = ({ scene }) => {
  const o = sq(scene, 0, 'one three five');
  const e = sq(scene, 1, 'two four six');
  return (
    <>
      <Pie {...SM} size={60} tiles={mk6((i) => (OD.includes(i) ? { fill: V_SOFT, at: o[OD.indexOf(i)] } : { fill: T_SOFT, at: e[EV.indexOf(i)] }))}
        glow={wd(scene, 0, 'center')}
        borders={[1, 2, 3, 4, 5, 0].map((j, k) => ({ j, color: TEAL, at: sq(scene, 1, 'one three three five five one')[k] }))} />
      <Chip x={900} y={270} start={wd(scene, 0, 'first')} color={VIO} soft size={56}>odd triangles 1, 3, 5</Chip>
      <Chip x={900} y={390} start={wd(scene, 0, 'meet')} color={VIO} soft size={52}>meet only at the center</Chip>
      <Chip x={900} y={560} start={wd(scene, 1, 'then')} color={TEAL} soft size={56}>even triangles 2, 4, 6</Chip>
    </>
  );
};

const SameScene: SceneComponent = ({ scene }) => {
  const hs = wd(scene, 0, 'same');
  const oc = wd(scene, 1, 'two', 1);
  const w3 = wd(scene, 0, 'three', 1);
  const t = sq(scene, 2, 'three two two two twenty-four');
  return (
    <>
      <Pie {...SM} tiles={mk6((i) => (OD.includes(i) ? { fill: HR, at: hs } : { opts: [HB, HG], optsAt: oc }))} />
      <Label x={900} y={150} start={wd(scene, 0, 'case')} center={false} size={60} weight={900}>Case 1: all the same</Label>
      <Chip x={900} y={300} start={w3} color={OK} size={56}>3 ways</Chip>
      {[HR, HB, HG].map((col, k) => (
        <Win key={k} from={w3 + k * 6}><Pie c={[1270 + k * 190, 340]} R={82} letters={false} tiles={mk6((i) => ({ num: undefined, ...(OD.includes(i) ? { fill: col } : {}) }))} /></Win>
      ))}
      <Label x={900} y={480} start={wd(scene, 1, 'has')} center={false} size={56} color={TEAL}>each even triangle: 2 choices</Label>
      <EqSplit x={900} y={620} size={68} parts={[[T`3`, t[0]], [T`{}\times 2`, t[1]], [T`{}\times 2`, t[2]], [T`{}\times 2`, t[3]], [T`= 24`, t[4]]]} lastColor={OK} />
    </>
  );
};

const TwoScene: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const s = sq(scene, 1, "repeated three other two which three that's eighteen");
  const d2 = wd(scene, 2, 'two'), d1 = wd(scene, 2, 'just');
  const hs = wd(scene, 0, 'two');
  return (
    <>
      <Pie {...SM} tiles={mk6((i) => {
        if (i === 0) return { fill: HR, at: hs };
        if (i === 2) return { fill: HR, at: hs + 6 };
        if (i === 4) return { fill: HB, at: hs + 12 };
        return i === 1 ? { opts: [HB, HG], optsAt: d2 } : { opts: [HG], optsAt: d1 };
      })} />
      <Label x={900} y={150} start={wd(scene, 0, 'case')} center={false} size={60} weight={900}>Case 2: exactly 2 colors</Label>
      <EqSplit x={900} y={260} size={64} end={L3} parts={[[W('repeated color:'), s[0]], [T`3`, s[1]]]} />
      <EqSplit x={900} y={350} size={64} end={L3} parts={[[W('other color:'), s[2]], [T`2`, s[3]]]} />
      <EqSplit x={900} y={440} size={64} end={L3} parts={[[W('which odd triangle:'), s[4]], [T`3`, s[5]]]} />
      <EqSplit x={900} y={550} size={64} parts={[[T`3 \times 2 \times 3 =`, s[6]], [T`18`, s[7]]]} />
      <Label x={900} y={290} start={d2} center={false} size={52} color={TEAL}>matching neighbors: 2 choices</Label>
      <Label x={900} y={390} start={d1} center={false} size={52} color={TEAL}>different neighbors: 1 choice</Label>
      <EqSplit x={900} y={670} size={68} parts={[[T`18 \times 2 =`, wd(scene, 3, 'times')], [T`36`, wd(scene, 3, 'thirty-six')]]} lastColor={OK} />
    </>
  );
};

const ThreeScene: SceneComponent = ({ scene }) => {
  const hs = wd(scene, 0, 'differ');
  const f1 = wd(scene, 1, 'one');
  const t = sq(scene, 0, "that's three two one six").slice(1);
  return (
    <>
      <Pie {...SM} tiles={mk6((i) => (OD.includes(i)
        ? { fill: [HR, HB, HG][OD.indexOf(i)], at: hs + OD.indexOf(i) * 6 }
        : { fill: [HG, HR, HB][EV.indexOf(i)], at: f1 + EV.indexOf(i) * 8 }))} />
      <Label x={900} y={170} start={wd(scene, 0, 'case')} center={false} size={60} weight={900}>Case 3: all different</Label>
      <EqSplit x={900} y={310} size={68} parts={[[T`3`, t[0]], [T`{}\times 2`, t[1]], [T`{}\times 1`, t[2]], [T`= 6`, t[3]]]} />
      <Label x={900} y={470} start={f1} center={false} size={56} color={TEAL}>each even triangle: 1 choice</Label>
      <EqSplit x={900} y={600} size={68} parts={[[T`6 \times 1 \times 1 \times 1`, wd(scene, 1, 'choice')], [T`= 6`, wd(scene, 1, 'six')]]} lastColor={OK} />
    </>
  );
};

const TotalScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = sq(scene, 0, 'twenty-four thirty-six six');
  const gv = wd(scene, 0, 'gives');
  const L2 = at(scene, 1);
  const s66 = wd(scene, 1, 'sixty-six');
  return (
    <>
      <Win to={L2}>
        {['all the same', 'exactly 2 colors', 'all different'].map((txt, i) => (
          <Label key={i} x={520} y={210 + i * 120} start={t[i]} center={false} size={60}>{txt}</Label>
        ))}
        {['24', '36', '6'].map((v, i) => (
          <div key={i} style={{ position: 'absolute', right: 1920 - 1330, top: 200 + i * 120, opacity: ease(f, t[i], 8) }}><Tex tex={i ? `+\\;${v}` : v} size={76} /></div>
        ))}
        <div style={{ position: 'absolute', left: 520, top: 570, width: 820, height: 6, background: C.ink, borderRadius: 3, opacity: 0.6 * ease(f, gv, 8) }} />
        <div style={{ position: 'absolute', right: 1920 - 1330, top: 600, opacity: ease(f, gv, 8) }}><Tex tex="?" size={76} /></div>
      </Win>
      <Win from={L2}><Pie c={[400, 420]} R={230} tiles={mk6((i) => ({ fill: SAMPLE[i] }))} /></Win>
      <Eq x={760} y={180} start={s66} tex={T`24 + 36 + 6 = 66`} size={84} />
      <Confetti x={1500} y={520} start={s66} seed={3} />
      <Badge x={1500} y={520} value="66" start={s66} />
      <ChoiceRow x={500} y={730} size={56} start={L2 - 20} greenAt={wd(scene, 1, 'choice')} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const ROW = { x: 890, y: 230, s: 230 };
const rp = (i: number) => rowPose(i, ROW.x, ROW.y, ROW.s);
/** A hexagon that has been taken apart (faint outline). */
const Ghost: React.FC<{ start: number; n?: number; c: XY; R: number; end?: number }> = ({ start, n = 6, c, R, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <polygon points={Array.from({ length: n }, (_, j) => corner(j, n, c, R).join(',')).join(' ')} fill="none" stroke="#b9c0cf" strokeWidth={5} strokeDasharray="12 14" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />
    </Svg>
  );
};
const CutLine: React.FC<{ start: number; end: number; c: XY; R: number }> = ({ start, end, c, R }) => {
  const f = useCurrentFrame();
  return (
    <Svg><line x1={c[0]} y1={c[1] - R - 40} x2={c[0]} y2={mix(c[1] - R - 40, c[1], ease(f, start, 18))} stroke={RED} strokeWidth={12} strokeDasharray="22 14" opacity={ease(f, start, 3) * (1 - ease(f, end, 8))} /></Svg>
  );
};
const RowScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const un = wd(scene, 0, 'unroll');
  const s = sq(scene, 1, 'three each two three two fifth ninety-six rows');
  return (
    <>
      <Ghost start={un} {...SM} />
      <Svg>
        {mk6().map((t, i) => <Tile key={i} p={lerpPose(ringPose(i, 6, SM.c, SM.R), rp(i), ease(f, un + i * 7, 22))} t={t} size={56} />)}
      </Svg>
      <CutLine start={wd(scene, 0, 'cut')} end={un} {...SM} />
      {['3', '2', '2', '2', '2', '2'].map((cn, i) => (
        <Label key={i} x={rp(i).g[0]} y={450} start={i === 0 ? s[0] : s[2] + (i - 1) * 6} size={64} weight={900} color={i === 0 ? VIO : GRN}>{cn}</Label>
      ))}
      <Label x={1292} y={535} start={s[0]} size={48} color={C.muted}>choices for each triangle</Label>
      <EqSplit x={960} y={650} size={72} parts={[[T`3`, s[3]], [T`{}\times 2^{5}`, s[4]], [T`= 96`, s[6]], [W('rows'), s[7]]]} />
    </>
  );
};

const GLUE = [HR, HB, HG, HB, HG, HR];
const GlueScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const s0 = sq(scene, 0, 'six match hexagon share');
  const g0 = wd(scene, 1, 'glue'), g1 = wd(scene, 1, 'leaves');
  const m = ease(f, g0, 32); // triangle 6 travels under the row onto triangle 1
  const s2 = sq(scene, 2, 'ring equals minus');
  const pose = (i: number): Pose => {
    if (i < 5) return lerpPose(rp(i), ringPose(i, 5, SM.c, SM.R), ease(f, g1 + i * 4, 26));
    const p = lerpPose(rp(5), rp(0), m);
    return { ...p, g: [p.g[0], p.g[1] + 250 * Math.sin(Math.PI * m)] };
  };
  const merged = f >= g0 + 32;
  return (
    <>
      <Win from={s0[2] - 6} to={L2 + 8}>
        <Pie {...SM} tiles={mk6((i) => ({ fill: GLUE[i] }))} borders={[{ j: 0, color: C.ink, pulse: [s0[3], s0[3] + 30, s0[3] + 60] }]} />
      </Win>
      <Svg>
        {[1, 2, 3, 4, 0, 5].map((i) => (
          <Tile key={i} p={pose(i)} t={{ num: i === 0 && merged ? '1=6' : i + 1, fill: GLUE[i], op: i === 5 && merged ? 0 : 1, ...(i % 5 === 0 && !merged ? { ring: C.ink, ringAt: s0[1] } : {}) }} />
        ))}
      </Svg>
      <Label x={1292} y={470} start={s0[1]} end={L2} size={56} weight={900}>1 and 6 match</Label>
      <Chip x={1292} y={570} center start={s0[3]} end={L2} color={RED} size={56}>✗ they share a border</Chip>
      <Label x={900} y={260} start={wd(scene, 1, 'five')} center={false} size={60} weight={900} color={VIO}>a ring of 5 triangles</Label>
      <Label x={900} y={350} start={wd(scene, 1, 'five') + 8} center={false} size={52} color={TEAL}>5 ≠ 6, so 5 ≠ 1</Label>
      <EqSplit x={900} y={510} size={68} parts={[[T`\mathrm{ring}(6)`, s2[0]], [T`= \mathrm{row}(6)`, s2[1]], [T`{}-\,\mathrm{ring}(5)`, s2[2]]]} />
    </>
  );
};

const CHAIN: Record<number, string[]> = { 3: [HR, HB, HG], 4: [HR, HB, HR, HG], 5: [HR, HB, HR, HB, HG], 6: SAMPLE };
const ChainScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const t0 = sq(scene, 0, 'so three two one six').slice(1);
  const t1 = sq(scene, 1, 'three twenty-four minus eighteen');
  const t2 = sq(scene, 2, 'three forty-eight minus thirty');
  const t3 = sq(scene, 3, 'ninety-six minus is');
  const a66 = wd(scene, 4, 'sixty-six');
  const n = f < L[1] ? 3 : f < L[2] ? 4 : f < L[3] ? 5 : 6;
  const lab = (k: number, y: number) => <Eq x={680} y={y} start={L[k - 3] + 4} tex={`\\mathrm{ring}(${k}) =`} size={60} color={VIO} />;
  return (
    <>
      <Pie c={[360, n === 3 ? 520 : 460]} R={230} n={n} tiles={plain(CHAIN[n], L[n - 3], 6)} size={60} />
      {lab(3, 150)}
      <EqSplit x={990} y={150} size={60} parts={[[T`3`, t0[0]], [T`{}\times 2`, t0[1]], [T`{}\times 1`, t0[2]], [T`= 6`, t0[3]]]} />
      {lab(4, 340)}
      <EqSplit x={990} y={255} size={60} parts={[[T`\mathrm{row}(4) = 3 \times 2^{3}`, t1[0]], [T`= 24`, t1[1]]]} />
      <EqSplit x={990} y={340} size={60} parts={[[T`24 - 6`, t1[2]], [T`= 18`, t1[3]]]} />
      {lab(5, 530)}
      <EqSplit x={990} y={445} size={60} parts={[[T`\mathrm{row}(5) = 3 \times 2^{4}`, t2[0]], [T`= 48`, t2[1]]]} />
      <EqSplit x={990} y={530} size={60} parts={[[T`48 - 18`, t2[2]], [T`= 30`, t2[3]]]} />
      {lab(6, 660)}
      <EqSplit x={990} y={660} size={60} end={a66} parts={[[T`96`, t3[0]], [T`{}- 30`, t3[1]], [T`=\ ?`, t3[2]]]} />
      <EqSplit x={990} y={660} size={60} parts={[[T`96`, a66 - 8], [T`{}- 30`, a66 - 8], [T`= 66`, a66 - 2]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const WhenScene: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={270} center start={wd(scene, 0, 'when')} color={GRN} size={64}>When to use it</Chip>
    <Chip x={960} y={420} center start={wd(scene, 0, 'more')} color={VIO} soft size={60}>more triangles</Chip>
    <Chip x={960} y={550} center start={wd(scene, 0, 'odd')} color={VIO} soft size={60}>an odd number of triangles</Chip>
  </>
);

// ---------- traps ----------
const Strip: React.FC<{ x: number; y: number; start: number; tile: (i: number) => TileSpec }> = ({ x, y, start, tile }) => (
  <Win from={start}><Svg>{[1, 2, 3, 4, 5, 0].map((i) => <Tile key={i} p={rowPose(i, x, y, 150)} t={tile(i)} letters={false} />)}</Svg></Win>
);
const TrapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const L5 = L[4];
  const pos = [[40, 130], [980, 130], [40, 490], [980, 490]];
  const dimOf = (k: number) => (f >= L[k + 1] ? 0.45 : 1);
  const d = sq(scene, 0, 'ninety-six row six match');
  const e = sq(scene, 1, 'one doubled too three two sixth');
  const b = sq(scene, 2, 'sixty-four every two one');
  const a = sq(scene, 3, 'forty-eight last only one');
  const w = sq(scene, 4, 'has two whenever');
  const card = (k: number, letter: string, val: string, valAt: number, note: string, noteAt: number, kids: React.ReactNode) => (
    <div style={{ position: 'absolute', inset: 0, opacity: dimOf(k) }}>
      <Card x={pos[k][0]} y={pos[k][1]} w={900} h={340} start={L[k]} />
      <Label x={pos[k][0] + 32} y={pos[k][1] + 14} start={L[k] + 2} center={false} size={56} weight={900} color={RED}>{letter}</Label>
      <Label x={pos[k][0] + 100} y={pos[k][1] + 14} start={valAt} center={false} size={56} weight={900} color={RED}>{val}</Label>
      {kids}
      <Label x={pos[k][0] + 32} y={pos[k][1] + 262} start={noteAt} center={false} size={48} color={RED}>{note}</Label>
    </div>
  );
  return (
    <>
      <Win to={L5}>
        {card(0, 'D', '96', d[0], '6 could match 1', d[2], <>
          <Strip x={pos[0][0] + 345} y={pos[0][1] + 30} start={d[1]} tile={(i) => ({ num: i + 1, ...(i % 5 === 0 ? { fill: HR, at: d[3] } : {}) })} />
          <Eq x={pos[0][0] + 32} y={pos[0][1] + 175} start={d[1]} tex={T`3 \times 2^{5} = 96`} size={60} />
        </>)}
        {card(1, 'E', '192', e[0], 'one doubling too many', e[2], <>
          <EqSplit x={pos[1][0] + 32} y={pos[1][1] + 95} size={60} end={e[5] + 14} parts={[[T`3 \times 2^{5}`, e[1]], [T`{}\textcolor{#ef4343}{{}\times 2}`, e[1] + 6]]} />
          <Eq x={pos[1][0] + 32} y={pos[1][1] + 95} start={e[5] + 14} tex={T`3 \times 2^{5}\;\textcolor{#ef4343}{\cancel{{}\times 2}}`} size={60} />
          <EqSplit x={pos[1][0] + 32} y={pos[1][1] + 178} size={60} parts={[[T`3`, e[3]], [T`{}\times 2^{6}`, e[4]], [T`= 192`, e[5]]]} />
        </>)}
        {card(2, 'B', '64', b[0], 'triangle 1 really has 3', b[3], <>
          <Strip x={pos[2][0] + 345} y={pos[2][1] + 30} start={b[1]} tile={(i) => ({ num: 2, numAt: b[2], ...(i === 0 ? { ring: RED, ringAt: b[3] } : {}) })} />
          <Eq x={pos[2][0] + 32} y={pos[2][1] + 175} start={b[2]} tex={T`2^{6} = 64`} size={60} />
        </>)}
        {card(3, 'A', '48', a[0], 'triangle 6: always 1 choice?', a[2], (
          <EqSplit x={pos[3][0] + 32} y={pos[3][1] + 135} size={60} parts={[[T`3 \times 2 \times 2 \times 2 \times 2`, a[1]], [T`{}\textcolor{#ef4343}{{}\times 1}`, a[3]], [T`= 48`, a[3] + 6]]} />
        ))}
      </Win>
      <Win from={L5}>
        <Pie {...SM} tiles={mk6((i) => (i === 0 || i === 4 ? { fill: HR, at: L5 + 4 } : i === 5 ? { fill: T_SOFT, at: w[0], opts: [HB, HG], optsAt: w[1] } : {}))} />
        <Label x={900} y={250} start={w[1]} center={false} size={60} weight={900} color={TEAL}>triangle 6: 2 choices</Label>
        <Chip x={900} y={370} start={w[2]} color={VIO} soft size={56}>when 1 and 5 match</Chip>
        <Label x={900} y={530} start={wd(scene, 4, 'match')} center={false} size={56}>so it isn’t always × 1</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const sv = wd(scene, 0, 'seven', 1);
  const th = wd(scene, 1, 'three');
  const b = wd(scene, 1, 'border');
  return (
    <>
      <Pie {...BIG} n={7} size={56} linesAt={wd(scene, 0, 'cut')} tiles={mk6((i) => ({ numAt: sv + 12 + i * 5 }), 7)} glow={wd(scene, 0, 'center')} borders={[{ j: 2, pulse: [b, b + 30] }]} />
      <Chip x={1000} y={160} start={0} color={GRN} size={60}>Your turn!</Chip>
      <Chip x={1000} y={300} start={sv} color={VIO} soft size={60}>7 triangles</Chip>
      <Chip x={1000} y={430} start={th} color={VIO} soft size={60}>3 colors</Chip>
      <Swatches x={1440} y={480} starts={[th, th + 6, th + 12]} />
      <Chip x={1000} y={560} start={b} color={RED} soft size={56}>share a border → different</Chip>
      <Chip x={1000} y={690} start={wd(scene, 1, 'how')} color={GRN} size={56}>How many colorings?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Pie c={[330, 470]} R={250} n={7} tiles={mk6(undefined, 7)} />
    <Chip x={640} y={180} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={640} y={310} start={0} center={false} size={56}>7 triangles, 3 colors</Label>
    <Swatches x={690} y={460} starts={[0, 0, 0]} />
    <Label x={640} y={550} start={0} center={false} size={52} color={RED}>share a border → different</Label>
    <Label x={640} y={650} start={0} center={false} size={56} weight={900}>How many colorings?</Label>
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

const V7 = [HR, HB, HG, HB, HG, HB, HR]; // ends match; 1–6 is a fair ring of six
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const s0 = sq(scene, 0, 'seven odd seven one odd touch messy');
  const op = wd(scene, 1, 'open'), cut = wd(scene, 1, 'cut');
  const e = sq(scene, 1, 'row three two sixth one');
  const g = sq(scene, 2, 'matching glue ring sixty-six');
  const q = sq(scene, 3, 'one minus sixty-six is');
  const a = wd(scene, 4, 'one');
  const row = (i: number) => rowPose(i, 50, 340, 192);
  const m = ease(f, g[1], 28);
  const merged = f >= g[1] + 28;
  // both shapes sit in the same place, so dip and swap (moving tiles would pile up)
  const dip = Math.min(...[op, g[2]].map((s) => 1 - ease(f, s, 10) + ease(f, s + 10, 12)));
  const pose = (i: number): Pose => {
    if (f < g[1]) return f < op + 10 ? ringPose(i, 7, SM.c, SM.R) : row(i);
    if (i < 6) return f < g[2] + 10 ? row(i) : ringPose(i, 6, SM.c, SM.R);
    const p = lerpPose(row(6), row(0), m);
    return { ...p, g: [p.g[0], p.g[1] + 230 * Math.sin(Math.PI * m)] };
  };
  return (
    <>
      <Svg>
        {V7.map((fill, i) => (
          <Tile key={i} p={pose(i)} size={48} t={{
            num: i === 0 && merged ? '1=7' : i + 1, op: i === 6 && merged ? 0 : dip,
            ...(f >= g[0] ? { fill, at: g[0] } : i === 6 ? { fill: V_SOFT, at: s0[2] } : i === 0 ? { fill: V_SOFT, at: s0[3] } : {}),
          }} />
        ))}
      </Svg>
      {f < L2 && <Pie {...SM} n={7} tiles={V7.map(() => ({ op: 0 }))} borders={[{ j: 0, color: RED, pulse: [s0[5], s0[5] + 32] }]} />}
      <CutLine start={cut} end={op + 2} {...SM} />
      <Label x={900} y={270} start={s0[4]} end={L2} center={false} size={60} weight={900} color={VIO}>7 and 1 are both odd</Label>
      <Label x={900} y={370} start={s0[5]} end={L2} center={false} size={60} weight={900} color={RED}>and they share a border</Label>
      <EqSplit x={900} y={210} size={64} parts={[[T`\mathrm{row}(7) =`, e[0]], [T`3`, e[1]], [T`{}\times 2^{6}`, e[2]], [T`= 192`, e[4]]]} />
      <EqSplit x={900} y={350} size={64} parts={[[W('matching ends:'), g[0]], [T`\mathrm{ring}(6)`, g[2]], [T`= 66`, g[3]]]} />
      <EqSplit x={900} y={520} size={80} end={a} parts={[[T`192`, q[0]], [T`{}- 66`, q[1]], [T`=\ ?`, q[3]]]} />
      <EqSplit x={900} y={520} size={80} parts={[[T`192`, a - 8], [T`{}- 66`, a - 8], [T`= 126`, a - 2]]} lastColor={OK} />
      <Chip x={900} y={680} start={wd(scene, 4, 'colorings')} color={OK} size={60}>126 colorings</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = sq(scene, 0, 'ring row ends touch count drop');
  const dr = wd(scene, 1, 'draw'), tr = wd(scene, 1, 'try');
  const L2 = at(scene, 1);
  return (
    <>
      <Pie {...SM} size={60} tiles={plain(SAMPLE)} borders={[{ j: 0, pulse: [s[2], s[3]] }]} />
      <Label x={1280} y={240} start={s[0]} end={L2} size={60} weight={900}>A ring is a row whose ends touch</Label>
      <Chip x={1280} y={400} center start={s[4]} end={L2} color={GRN} soft size={60}>count the rows</Chip>
      <Chip x={1280} y={540} center start={s[5]} end={L2} color={RED} soft size={60}>− rows with matching ends</Chip>
      <Label x={1280} y={320} start={dr} size={68} weight={900}>Draw a hexagon</Label>
      <Label x={1280} y={440} start={tr} size={68} weight={900} color={VIO}>Try your own coloring!</Label>
      <SignOff start={wd(scene, 1, 'may') - 6} text="May your neighbors never clash!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': SplitScene,
  'sol1-same': SameScene,
  'sol1-two': TwoScene,
  'sol1-three': ThreeScene,
  'sol1-total': TotalScene,
  'sol2-row': RowScene,
  'sol2-glue': GlueScene,
  'sol2-chain': ChainScene,
  'sol2-when': WhenScene,
  traps: TrapsScene,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the hexagon, three triangles colored, the rest "?". No answer, no full coloring.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What', 'Goes', <span key="h" style={{ color: RED }}>Here?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <Pie c={[0, 0]} R={305} vb={[-330, -320, 660, 640]} size={96} tiles={[{ fill: HR }, { fill: HB }, { q: true }, { fill: HG }, { q: true }, { q: true }]} letters={false} />
    </div>
  </ThumbFrame>
);
