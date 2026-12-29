import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-polygon-corners-no-fractions';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary; // turn arcs, twos
const OK = C.green;
const VIO = C.violet; // interior arcs, threes
const AMB = C.amber; // fives, the walking dot
const RED = C.red;
const MET = '#8d9ab3';
const ROWC = [GRN, VIO, AMB, C.blue];

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) if (p) out.push([p, fr]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word within the phrase, `nth` = which occurrence). */
const wd = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
/** Frames of a run of spoken words in order (words in between skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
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
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- text pieces ----------
const N = (t: React.ReactNode, col: string = C.ink, sz = 60) => <span style={{ fontSize: sz, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{t}</span>;
const D = (n: number | string, col: string = C.ink, sz = 60) => N(`${n}°`, col, sz);
const U = (t: string, sz = 52) => <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: sz, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</span>;

// ---------- building blocks ----------
type Part = [React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; center?: boolean; end?: number; gap?: number }> = ({ x, y, parts, center = false, end = INF, gap = 14 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{t}</span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

/** A "a · b" divisor-pair tile; `strikeAt` crosses out its left number, `ghost` = a dashed outline (missing / repeating). */
const TX = (i: number) => 60 + i * 250;
const TYR = (k: number) => 190 + k * 110;
const Tile: React.FC<{ k: number; i: number; a: number; b: number; at: number; strikeAt?: number; ghost?: boolean; x?: number; y?: number }> = ({ k, i, a, b, at: s, strikeAt = INF, ghost = false, x, y }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const c = ghost ? RED : ROWC[k % 4];
  const struck = f >= strikeAt;
  return (
    <div style={{ position: 'absolute', left: x ?? TX(i), top: y ?? TYR(k), width: 235, height: 80, boxSizing: 'border-box', borderRadius: 20, background: ghost ? '#fff' : c, border: ghost ? `4px dashed ${RED}` : 'none', color: ghost ? RED : '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, whiteSpace: 'nowrap', opacity: ease(f, s, 6), transform: `scale(${Math.min(1, pop(f, s))})` }}>
      <span style={struck ? { textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6, background: '#fff', color: RED, borderRadius: 12, padding: '0 10px', lineHeight: 1.2 } : undefined}>{a}</span>
      <span>·</span>
      <span>{b}</span>
    </div>
  );
};

// ---------- polygons ----------
type P = [number, number];
const unit = (a: P): P => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const polyPts = (n: number, cx: number, cy: number, r: number, rot: number): P[] =>
  Array.from({ length: n }, (_, k): P => {
    const a = ((rot + (k * 360) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
const arcPath = (v: P, a: P, b: P, r: number) => {
  const sweep = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  return `M ${v[0] + a[0] * r} ${v[1] + a[1] * r} A ${r} ${r} 0 0 ${sweep} ${v[0] + b[0] * r} ${v[1] + b[1] * r}`;
};
type Tag = [number, string, number, string, 'in' | 'out'] | [number, string, number, string, 'in' | 'out', number];
/** A regular n-gon, vertex 0 on top (clockwise). int = interior arcs [vertex, frame], turn = turn arcs, ext = the straight-line
 *  extension of the incoming side, right = right-angle box, tags = text at a vertex (inside or outside), walk = [start, frames] dot. */
const Poly: React.FC<{ n: number; cx: number; cy: number; r: number; rot?: number; start?: number; end?: number; fill?: string; ticksAt?: number; arcsAt?: number;
  int?: [number, number][]; turn?: [number, number][]; ext?: [number, number][]; right?: [number, number][]; tags?: Tag[]; walk?: [number, number]; ra?: number }> = ({
  n, cx, cy, r, rot = -90, start = 0, end = INF, fill = 'rgba(123,97,255,0.07)', ticksAt = INF, arcsAt = INF, int = [], turn = [], ext = [], right = [], tags = [], walk, ra = 46,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const pts = polyPts(n, cx, cy, r, rot);
  const prv = (k: number) => pts[(k + n - 1) % n];
  const nxt = (k: number) => pts[(k + 1) % n];
  const dir = (a: P, b: P) => unit([b[0] - a[0], b[1] - a[1]]);
  let dot: P | null = null;
  if (walk && f >= walk[0] && f < walk[0] + walk[1] + 8) {
    const p = Math.min(1, Math.max(0, (f - walk[0]) / walk[1])) * n;
    const i = Math.min(Math.floor(p), n - 1);
    const a = pts[i], b = nxt(i), t = p - i;
    dot = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        {pts.map((p, k) => {
          const m: P = [(p[0] + nxt(k)[0]) / 2, (p[1] + nxt(k)[1]) / 2];
          const d = dir(p, nxt(k));
          return <line key={`t${k}`} x1={m[0] - d[1] * 16} y1={m[1] + d[0] * 16} x2={m[0] + d[1] * 16} y2={m[1] - d[0] * 16} stroke={C.ink} strokeWidth={7} strokeLinecap="round" opacity={ease(f, ticksAt + k * 2, 8)} />;
        })}
        {pts.map((p, k) => <path key={`a${k}`} d={arcPath(p, dir(p, nxt(k)), dir(p, prv(k)), ra - 8)} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, arcsAt + k * 2, 8)} />)}
        {int.map(([k, a]) => <path key={`i${k}`} d={arcPath(pts[k], dir(pts[k], nxt(k)), dir(pts[k], prv(k)), ra)} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, a, 8)} />)}
        {right.map(([k, a]) => {
          const p = pts[k], u1 = dir(p, nxt(k)), u2 = dir(p, prv(k)), s = 46;
          const q1: P = [p[0] + u1[0] * s, p[1] + u1[1] * s], q2: P = [q1[0] + u2[0] * s, q1[1] + u2[1] * s], q3: P = [p[0] + u2[0] * s, p[1] + u2[1] * s];
          return <polyline key={`r${k}`} points={`${q1.join(',')} ${q2.join(',')} ${q3.join(',')}`} fill="none" stroke={VIO} strokeWidth={7} opacity={ease(f, a, 8)} />;
        })}
        {ext.map(([k, a]) => {
          const p = pts[k], d = dir(prv(k), p);
          return <line key={`e${k}`} x1={p[0]} y1={p[1]} x2={p[0] + d[0] * 90} y2={p[1] + d[1] * 90} stroke={MET} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" opacity={ease(f, a, 8)} />;
        })}
        {turn.map(([k, a]) => <path key={`u${k}`} d={arcPath(pts[k], dir(prv(k), pts[k]), dir(pts[k], nxt(k)), ra)} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={ease(f, a, 6)} />)}
        {dot && <circle cx={dot[0]} cy={dot[1]} r={17} fill={AMB} stroke="#fff" strokeWidth={4} />}
      </svg>
      {tags.map(([k, t, a, col, side, ldx], i) => {
        const p = pts[k];
        const d = unit([cx - p[0], cy - p[1]]);
        const L = ldx ?? (side === 'in' ? 92 : 84);
        const sgn = side === 'in' ? 1 : -1;
        return (
          <div key={i} style={{ position: 'absolute', left: p[0] + d[0] * L * sgn, top: p[1] + d[1] * L * sgn, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, a))})`, fontSize: 52, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: ease(f, a, 6) }}>{t}</div>
        );
      })}
    </div>
  );
};

/** Six green turn segments that gather into a full circle, with a label in the middle. */
const Ring: React.FC<{ cx: number; cy: number; r: number; n: number; t0: number; t1: number; end?: number; labelAt: number; label: string }> = ({ cx, cy, r, n, t0, t1, end = INF, labelAt, label }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  const seg = (j: number) => {
    const a0 = ((-90 + (j * 360) / n + 4) * Math.PI) / 180, a1 = ((-90 + ((j + 1) * 360) / n - 4) * Math.PI) / 180;
    return `M ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}`;
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {Array.from({ length: n }, (_, j) => <path key={j} d={seg(j)} fill="none" stroke={GRN} strokeWidth={26} strokeLinecap="round" opacity={ease(f, t0 + ((t1 - t0) * j) / Math.max(1, n - 1), 6)} />)}
      </svg>
      <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, labelAt))})`, fontSize: 72, fontWeight: 900, color: C.ink, opacity: f >= labelAt ? 1 : 0 }}>{label}</div>
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['20', '21', '22', '23', '24'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; mA?: number; mB?: number; mC?: number; start?: number }> = ({ x = 60, y = 150, w, sz = 48, mA = INF, mB = INF, mC = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      For how many whole numbers {mk(mA, 'n ≥ 3')} does a regular polygon with {mk(mC, 'n sides')} have interior angles that are {mk(mB, 'a whole number of degrees')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; strikes?: [number, number][]; start?: number; end?: number; size?: number }> = ({ x, y, pulses = [], greenAt = INF, strikes = [], start = 0, end = INF, size = 48 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const sk = strikes.find(([j]) => j === i);
        const struck = sk !== undefined && f >= sk[1];
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : struck ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>{' '}
            <span style={struck ? { textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6, color: RED } : undefined}>{c}</span>
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tC = wd(scene, 0, 'corners');
  const tF = wd(scene, 0, 'fraction');
  const specs: [number, number][] = [[5, 380], [7, 960], [9, 1540]];
  const flick = f < tF ? 0 : 0.6 + 0.4 * Math.sin(f * 0.5);
  return (
    <>
      {specs.map(([n, cx], i) => (
        <Poly key={n} n={n} cx={cx} cy={420} r={180} start={i * 5} int={[[0, tC + i * 6]]} tags={[[0, '?°', tC + i * 6, VIO, 'in']]} />
      ))}
      <div style={{ position: 'absolute', left: 960, top: 670, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 8, opacity: flick, fontSize: 72, fontWeight: 900, color: GRN }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.05 }}>
          <span>?</span><div style={{ width: 70, height: 7, background: GRN, borderRadius: 4 }} /><span>?</span>
        </div>
        <span>°</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const pulses = [w(3, 'twenty'), w(3, 'twenty one'), w(3, 'twenty two'), w(3, 'twenty three'), w(3, 'twenty four')];
  const tI = w(2, 'interior angle');
  return (
    <>
      <Poly n={5} cx={330} cy={500} r={220} int={[[0, tI]]} tags={[[0, '?°', tI, VIO, 'in']]} />
      <EqSplit x={330} y={740} center parts={[[N('n sides,', C.ink, 52), w(1, 'n sides')], [N('n ≥ 3', C.ink, 52), w(1, 'at least three')]]} />
      <QCard x={620} y={150} w={1240} mA={w(1, 'at least three')} mC={w(1, 'n sides')} mB={w(2, 'whole number of degrees')} />
      <ChoiceRow x={620} y={470} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const tS = w(0, 'sides are equal');
  const tA = w(0, 'angles are equal');
  const tI = w(0, 'interior angles');
  const t90 = w(1, 'ninety degrees');
  return (
    <>
      <QCard w={1800} y={140} />
      <ChoiceRow x={60} y={330} />
      <Poly n={5} cx={330} cy={650} r={180} ticksAt={tS} arcsAt={tA} />
      <Label x={760} y={480} center={false} size={52} color={C.ink} start={tS}>all sides equal</Label>
      <Label x={760} y={560} center={false} size={52} color={VIO} start={tA}>all angles equal</Label>
      <Label x={760} y={640} center={false} size={52} color={MET} start={tI}>interior = inside</Label>
      <Poly n={4} cx={1560} cy={640} r={150} rot={-45} start={w(1, 'square')} right={[[0, t90]]} tags={[[0, '90°', t90, VIO, 'in', 130]]} />
      <Chip x={760} y={730} start={w(1, 'count every')} color={GRN} size={52}>count every n</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={150} />
    <ChoiceRow x={60} y={430} />
    <Poly n={7} cx={400} cy={690} r={130} tags={[[0, '?°', 0, VIO, 'in']]} int={[[0, 0]]} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const SolTurn: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const tW = w(4, 'exactly when');
  const t0 = w(0, 'imagine');
  const dur = lineEnd(scene, 0) - t0;
  const order = [1, 2, 3, 4, 5, 0];
  const turn = order.map((k, j): [number, number] => [k, t0 + Math.round(((j + 1) * dur) / 6) - 6]);
  const tI = w(3, 'interior angle');
  const tL = w(3, 'straight line');
  return (
    <>
      <Poly n={6} cx={520} cy={520} r={250} walk={[t0, dur]} turn={turn} int={[[1, tI]]} ext={turn}
        tags={[[1, 'turn', w(3, 'turn'), GRN, 'out'], [1, 'interior', tI, VIO, 'in', 150]]} />
      <Ring cx={1400} cy={390} r={115} n={6} t0={w(1, 'full lap')} t1={w(1, 'three hundred sixty')} end={tW} labelAt={w(1, 'three hundred sixty')} label="360°" />
      <Chip x={1400} y={560} center start={w(1, 'shared equally')} end={tW} color={GRN} size={52}>n equal turns</Chip>
      <EqSplit x={1400} y={650} center end={tW} parts={[[N('turn', GRN, 60), w(2, 'each turn')], [N('=', C.ink, 60), w(2, 'is')], [D(360, C.ink, 60), w(2, 'three hundred sixty')], [N('÷ n', C.ink, 60), w(2, 'divided by')]]} />
      <EqSplit x={1400} y={740} center end={tW} parts={[[N('turn', GRN, 60), w(3, 'turn')], [N('+', C.ink, 60), w(3, 'and')], [N('interior', VIO, 60), tI], [N('=', C.ink, 60), tL], [D(180, C.ink, 60), w(3, 'one hundred eighty')]]} />
      <Label x={1400} y={400} w={900} size={64} weight={900} start={tW}><span style={{ color: GRN }}>whole turn</span> <span style={{ color: MET }}>⇔</span><br /><span style={{ color: VIO }}>whole interior angle</span></Label>
      <Chip x={1400} y={590} center start={w(5, 'must divide')} color={GRN} size={56}>n divides 360</Chip>
      <Chip x={1400} y={705} center start={w(5, 'seven')} color={RED} soft size={56}>7 ✗</Chip>
    </>
  );
};

const PAIRS: [number, number][] = [[1, 360], [2, 180], [3, 120], [4, 90], [5, 72], [6, 60], [8, 45], [9, 40], [10, 36], [12, 30], [15, 24], [18, 20]];
const SolList: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const tL0 = [w(0, 'three hundred sixty'), w(0, 'one hundred eighty')];
  const tL1 = [w(1, 'one hundred twenty'), w(1, 'ninety'), w(1, 'seventy two'), w(1, 'sixty')];
  const tL2 = [w(2, 'forty five'), w(2, 'forty', 0, 0, 1), w(2, 'thirty six')];
  const tL3 = [w(3, 'thirty'), w(3, 'twenty four'), w(3, 'twenty', 0, 0, 1)];
  const times = [...tL0, ...tL1, ...tL2, ...tL3];
  const rows = [0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3];
  const idx = [0, 1, 0, 1, 2, 3, 0, 1, 2, 0, 1, 2];
  const x1 = w(6, 'one and two');
  const end = lineEnd(scene, 7);
  const tRev = w(7, 'twenty two');
  return (
    <>
      {PAIRS.map(([a, b], j) => <Tile key={j} k={rows[j]} i={idx[j]} a={a} b={b} at={times[j]} strikeAt={j < 2 ? x1 : INF} />)}
      <Tile k={3} i={3} a={20} b={18} at={w(4, 'twenty')} ghost />
      <Label x={928} y={TYR(3) + 90} size={48} color={RED} start={w(4, 'repeat')}>repeats</Label>
      <Label x={570} y={201} center={false} size={48} color={GRN} start={w(0, 'divisors')} end={x1}>divisors of 360</Label>
      <Label x={570} y={201} center={false} size={48} color={RED} start={x1}>fewer than 3 sides</Label>
      <Chip x={1090} y={165} start={w(4, 'seven')} color={MET} soft size={52}>7 ✗</Chip>
      <Chip x={1290} y={165} start={w(4, 'nineteen')} color={MET} soft size={52}>19 ✗</Chip>
      <Label x={1090} y={270} center={false} size={48} color={MET} start={w(4, "don't")}>don't divide 360</Label>
      <Chip x={1090} y={350} start={w(5, 'twelve pairs')} color={GRN} size={52}>12 pairs</Chip>
      <Chip x={1090} y={455} start={w(5, 'twenty four')} color={VIO} size={52}>24 divisors</Chip>
      <EqSplit x={1090} y={620} parts={[[N('24', C.ink, 60), w(6, 'at least three')], [N('− 2', RED, 60), x1], [N('= ?', C.ink, 60), w(6, 'leaves')]]} />
      <ChoiceRow x={60} y={740} greenAt={tRev} />
      <Chip x={1500} y={740} center start={tRev} color={OK} size={56}>22 polygons</Chip>
      <Confetti x={1700} y={440} start={end} seed={22} />
      <Badge x={1700} y={440} value="C" start={tRev} />
      <Chime start={end} />
    </>
  );
};

const PRIMES = (x: number, y: number, s: Scene, i: number, tLead: number, size = 64) => {
  const q = sq(s, i, 'two two two three three five');
  return (
    <EqSplit x={x} y={y} center parts={[[N('360', C.ink, size), tLead], [N('=', C.ink, size), tLead + 6], [N('2', GRN, size), q[0]], [N('× 2', GRN, size), q[1]], [N('× 2', GRN, size), q[2]], [N('× 3', VIO, size), q[3]], [N('× 3', VIO, size), q[4]], [N('× 5', AMB, size), q[5]]]} />
  );
};
const Opts: React.FC<{ x: number; y: number; label: string; col: string; opts: string[]; times: number[]; tCount: number; count: number }> = ({ x, y, label, col, opts, times, tCount, count }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: 0 }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 240, fontSize: 56, fontWeight: 900, color: col, opacity: ease(f, times[0], 8) }}>{label}</div>
      {opts.map((o, i) => (
        <div key={i} style={{ position: 'absolute', left: x + 260 + i * 120, top: y - 4, width: 96, height: 76, boxSizing: 'border-box', borderRadius: 18, background: col, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, times[i], 6), transform: `scale(${Math.min(1, pop(f, times[i]))})` }}>{o}</div>
      ))}
      <div style={{ position: 'absolute', left: x + 260 + opts.length * 120 + 30, top: y, fontSize: 56, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: ease(f, tCount, 8) }}>→ {count} choices</div>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const e = sq(scene, 4, 'four three two');
  return (
    <>
      {PRIMES(960, 200, scene, 1, w(0, 'three hundred sixty'))}
      <Label x={960} y={330} size={56} color={GRN} start={w(0, 'divisors')} end={at(scene, 2)}>divisors of 360</Label>
      <Opts x={140} y={330} label="twos" col={GRN} opts={['0', '1', '2', '3']} times={sq(scene, 2, 'zero one two three')} tCount={w(2, 'four choices')} count={4} />
      <Opts x={140} y={430} label="threes" col={VIO} opts={['0', '1', '2']} times={sq(scene, 3, 'zero one two')} tCount={w(3, 'three choices')} count={3} />
      <Opts x={140} y={530} label="fives" col={AMB} opts={['0', '1']} times={sq(scene, 3, 'zero one', 'and')} tCount={w(3, 'two choices')} count={2} />
      <EqSplit x={140} y={650} parts={[[N('4', GRN, 64), e[0]], [N('× 3', VIO, 64), e[1]], [N('× 2', AMB, 64), e[2]], [N('= 24', C.ink, 64), w(4, 'twenty four')]]} />
      <EqSplit x={140} y={750} parts={[[N('24', C.ink, 64), w(4, 'take out')], [N('− 2', RED, 64), w(4, 'one and two')], [N('= 22', OK, 64), w(4, 'twenty two')]]} />
      <Chip x={1000} y={690} start={w(5, 'miss a pair')} color={VIO} soft size={52}>easy to miss a pair?</Chip>
    </>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; col?: string; dash?: boolean }> = ({ x1, y1, x2, y2, start, col = C.ink, dash = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={col} strokeWidth={9} strokeLinecap="round" strokeDasharray={dash ? '16 14' : undefined} />
    </svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const strikes: [number, number][] = [[4, w(0, 'twenty four')], [3, w(1, 'twenty three')], [1, w(2, 'twenty one')], [0, w(4, 'twenty')]];
  return (
    <>
      <ChoiceRow x={60} y={740} strikes={strikes} />
      <Win from={L(0)} to={L(1)}>
        <Chip x={960} y={175} center start={w(0, 'twenty four')} color={RED} soft size={52}>24 = every divisor</Chip>
        <Seg x1={380} y1={470} x2={640} y2={470} start={w(0, 'no polygon')} />
        <Label x={510} y={520} size={52} color={RED} start={w(0, 'one side')}>1 side ✗</Label>
        <Seg x1={1180} y1={440} x2={1440} y2={440} start={w(0, 'no polygon')} />
        <Seg x1={1180} y1={500} x2={1440} y2={500} start={w(0, 'no polygon')} />
        <Label x={1310} y={550} size={52} color={RED} start={w(0, 'two sides')}>2 sides ✗</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Chip x={960} y={175} center start={w(1, 'twenty three')} color={RED} soft size={52}>23 = drops 1, keeps 2</Chip>
        <Seg x1={600} y1={640} x2={960} y2={330} start={w(1, 'two straight sides')} />
        <Seg x1={960} y1={330} x2={1320} y2={640} start={w(1, 'two straight sides')} />
        <Seg x1={600} y1={640} x2={1320} y2={640} start={w(1, "can't")} col={RED} dash />
        <Label x={960} y={660} size={52} color={RED} start={w(1, "can't")}>can't close up</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Chip x={960} y={175} center start={w(2, 'twenty one')} color={RED} soft size={52}>21 = also drops 360</Chip>
        <Chip x={960} y={380} center start={w(2, 'three hundred sixty')} color={VIO} size={72}>360 sides</Chip>
        <Strike x={750} y={428} w={420} start={w(2, 'because')} />
        <Label x={960} y={540} size={52} color={RED} start={w(2, 'too many')}>too many sides?</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Chip x={960} y={175} center start={L(3)} color={OK} soft size={52}>but 360 counts!</Chip>
        <Chip x={960} y={330} center start={L(3)} color={OK} size={72}>360 sides ✓</Chip>
        <EqSplit x={960} y={470} center parts={[[N('each turn = 1°', GRN, 64), w(3, 'one degree')]]} />
        <EqSplit x={960} y={570} center parts={[[N('each interior angle = 179°', VIO, 64), w(3, 'seventy nine')]]} />
      </Win>
      <Win from={L(4)}>
        <Chip x={960} y={175} center start={w(4, 'twenty')} color={RED} soft size={52}>20 = missed a pair</Chip>
        <Tile k={3} i={0} a={12} b={30} at={L(4)} x={542} y={380} />
        <Tile k={3} i={0} a={15} b={24} at={w(4, 'fifteen and twenty four')} ghost x={842} y={380} />
        <Tile k={3} i={0} a={18} b={20} at={L(4)} x={1142} y={380} />
        <Label x={960} y={490} size={52} color={RED} start={w(4, 'fifteen and twenty four')}>this pair is missing</Label>
      </Win>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const tE = w(0, 'even');
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Poly n={5} cx={500} cy={560} r={230} int={[[0, tE]]} tags={[[0, 'even', tE, VIO, 'in']]} />
      <Chip x={1000} y={300} start={tE} color={VIO} soft size={54}>even interior angle</Chip>
      <Chip x={1000} y={460} start={w(1, 'how many')} color={GRN} size={58}>How many n?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Now each interior angle must be an even number of degrees. How many numbers of sides n are possible?
    </div>
    <Poly n={5} cx={380} cy={640} r={170} int={[[0, 0]]} tags={[[0, 'even', 0, VIO, 'in']]} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 5);
  const q = sq(scene, 2, 'two two three three five', "that's");
  const s4 = sq(scene, 3, 'three three two');
  const e5 = w(4, 'one and two');
  return (
    <>
      <Win to={L3}>
        <EqSplit x={960} y={190} center parts={[[D(180, C.ink, 60), w(0, 'one hundred eighty')], [U('even'), w(0, 'even')]]} />
        <EqSplit x={960} y={300} center parts={[[N('interior', VIO, 60), w(0, 'interior angle')], [N('=', C.ink, 60), w(0, 'interior angle', 1)], [D(180, C.ink, 60), w(0, 'interior angle', 1)], [N('− turn', GRN, 60), w(0, 'the turn')]]} />
        <EqSplit x={960} y={410} center parts={[[N('interior', VIO, 60), w(0, 'interior angle')], [U('even'), w(0, 'even', 0, 0, 1)], [N('⇔', MET, 72), w(0, 'exactly when')], [N('turn', GRN, 60), w(0, 'the turn')], [U('even'), w(0, 'even', 0, 0, 2)]]} />
        <EqSplit x={960} y={540} center parts={[[D(360, C.ink, 60), w(1, 'three hundred sixty')], [N('=', C.ink, 60), w(1, 'one hundred eighty')], [N('180 twos', GRN, 60), w(1, 'one hundred eighty')]]} />
        <Label x={960} y={650} w={1700} size={52} color={C.ink} start={w(1, 'all n corners')}>all n corners get the same whole number of twos</Label>
      </Win>
      <Win from={L3}>
        <EqSplit x={960} y={200} center parts={[[N('n divides', C.ink, 60), w(2, 'n divides')], [N('180', C.ink, 60), w(2, 'one hundred eighty')]]} />
        <EqSplit x={960} y={300} center parts={[[N('180', C.ink, 60), w(2, 'two times two')], [N('=', C.ink, 60), w(2, 'two times two')], [N('2', GRN, 60), q[0]], [N('× 2', GRN, 60), q[1]], [N('× 3', VIO, 60), q[2]], [N('× 3', VIO, 60), q[3]], [N('× 5', AMB, 60), q[4]]]} />
        <EqSplit x={960} y={420} center parts={[[N('3', GRN, 64), s4[0]], [N('× 3', VIO, 64), s4[1]], [N('× 2', AMB, 64), s4[2]], [N('= 18', C.ink, 64), w(3, 'eighteen')]]} />
        <Chip x={620} y={530} start={e5} color={RED} soft size={52}>1 ✗</Chip>
        <Chip x={800} y={530} start={e5} color={RED} soft size={52}>2 ✗</Chip>
        <Label x={970} y={540} center={false} size={50} color={MET} start={e5}>too small for a polygon</Label>
        <EqSplit x={960} y={635} center parts={[[N('18', C.ink, 64), e5], [N('− 2', RED, 64), e5 + 8], [N('= ?', C.ink, 64), w(4, 'left with')]]} />
        <Chip x={960} y={745} center start={w(5, 'sixteen')} color={OK} size={56}>16 numbers of sides</Chip>
        <Confetti x={1710} y={430} start={end} seed={16} />
        <Badge x={1710} y={430} value="16" start={w(5, 'sixteen')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wd(scene, i, p, sk, off, nth);
  const t0 = w(0, 'walk');
  const dur = Math.max(60, lineEnd(scene, 0) - t0 - 50);
  const order = [1, 2, 3, 4, 5, 0];
  const turn = order.map((k, j): [number, number] => [k, t0 + Math.round(((j + 1) * dur) / 6) - 6]);
  const tS = w(2, 'stop sign');
  const tBye = w(2, 'see you soon');
  const stop = polyPts(8, 960, 450, 230, -67.5);
  return (
    <>
      <Win to={tS}>
        <Poly n={6} cx={480} cy={500} r={230} walk={[t0, dur]} turn={turn} ext={turn} />
        <Ring cx={1250} cy={370} r={115} n={6} t0={w(0, 'equal turns')} t1={w(0, 'three hundred sixty') - 10} labelAt={w(0, 'three hundred sixty')} label="360°" />
        <Chip x={1250} y={580} center start={w(1, 'divides')} color={GRN} size={56}>n divides 360</Chip>
        <Chip x={1250} y={690} center start={w(1, 'drop')} color={RED} soft size={56}>drop 1 and 2</Chip>
      </Win>
      <Win from={tS - 4} to={tBye + 2}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <polygon points={stop.map((p) => p.join(',')).join(' ')} fill={RED} stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
          <polygon points={stop.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: 960, top: 450, transform: 'translate(-50%, -50%)', fontSize: 110, fontWeight: 900, color: '#fff' }}>?°</div>
      </Win>
      <SignOff start={tBye} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-turn': SolTurn,
  'sol1-list': SolList,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a pentagon (whole) and a heptagon (broken) with "?°" corners. No answer, no divisor list, no count.
export const Thumb: React.FC = () => {
  const shapes: [number, number, number, number][] = [[5, 140, 260, 125], [7, 480, 300, 140]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Whole or', <span key="u" style={{ color: RED }}>Broken?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 600 }}>
        <svg width={640} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          {shapes.map(([n, cx, cy, r]) => (
            <polygon key={n} points={polyPts(n, cx, cy, r, -90).map((p) => p.join(',')).join(' ')} fill="rgba(123,97,255,0.10)" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
          ))}
        </svg>
        {shapes.map(([n, cx, cy, r]) => {
          const v = polyPts(n, cx, cy, r, -90)[0];
          return <div key={n} style={{ position: 'absolute', left: v[0], top: v[1] + 70, transform: 'translate(-50%, -50%)', fontSize: 72, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>?°</div>;
        })}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
