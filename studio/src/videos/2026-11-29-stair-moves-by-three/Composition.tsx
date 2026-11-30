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

export const SLUG = '2026-11-29-stair-moves-by-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ONE = C.primary; // one-step = teal
const TWO = C.violet; // two-step = purple
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const MUTE = '#6b7385';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).map((t) => t.replace(/[^\w'-]/g, '')).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- staircase + Ella ----------
type Hop = [number, number]; // [start frame, step reached]
const HOP = 14;
const hopState = (f: number, hops: Hop[]) => {
  let prev = 0;
  for (const [s, to] of hops) {
    if (f < s) break;
    const t = Math.min(1, (f - s) / HOP);
    if (t < 1) return { pos: prev + (to - prev) * t, lift: Math.sin(Math.PI * t) * 60 };
    prev = to;
  }
  return { pos: prev, lift: 0 };
};
type Arc = [number, number, string, number]; // from step, to step, color, start frame
const Stairs: React.FC<{ n?: number; x0?: number; y0?: number; sw?: number; sh?: number; nums?: boolean; pos?: number; lift?: number; arcs?: Arc[]; s?: number; tx?: number; ty?: number; token?: boolean; op?: number }> = ({
  n = 10, x0 = 120, y0 = 820, sw = 64, sh = 52, nums = false, pos = 0, lift = 0, arcs = [], s = 1, tx = 0, ty = 0, token = true, op = 1,
}) => {
  const f = useCurrentFrame();
  const tp = (p: number) => ({ x: p <= 0 ? x0 - 54 : x0 + (p - 0.5) * sw, y: y0 - Math.max(p, 0) * sh - 40 });
  const me = tp(pos);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0', opacity: op, pointerEvents: 'none' }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <line x1={x0 - 110} y1={y0} x2={x0} y2={y0} stroke="#cfd4e2" strokeWidth={6} strokeLinecap="round" />
        {Array.from({ length: n }, (_, k) => (
          <rect key={k} x={x0 + k * sw} y={y0 - (k + 1) * sh} width={sw} height={(k + 1) * sh} fill="#e8eaf1" stroke="#cfd4e2" strokeWidth={3} />
        ))}
        {nums && Array.from({ length: n }, (_, k) => (
          <text key={k} x={x0 + k * sw + sw / 2} y={y0 - (k + 1) * sh + 40} fontSize={48} fontWeight={800} fill={MUTE} textAnchor="middle">{k + 1}</text>
        ))}
        {arcs.map(([a, b, col, st], i) => {
          if (f < st) return null;
          const A = tp(a), B = tp(b);
          return <path key={i} d={`M ${A.x} ${A.y - 40} Q ${(A.x + B.x) / 2} ${Math.min(A.y, B.y) - 150} ${B.x} ${B.y - 40}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeDasharray="1" pathLength={1} strokeDashoffset={1 - ease(f, st, 14)} />;
        })}
        {token && (
          <g transform={`translate(${me.x}, ${me.y - lift})`}>
            <circle r={36} fill="#fff" stroke={TWO} strokeWidth={7} />
            <text y={17} fontSize={48} fontWeight={900} fill={TWO} textAnchor="middle">E</text>
          </g>
        )}
      </svg>
    </div>
  );
};
/** The staircase shrunk to the left (question / asked scenes). */
const stairsSmall = (k: number) => ({ s: 1 - 0.3 * k, tx: 16 * k, ty: 186 * k });

// ---------- move strips ----------
const U = 56, TH = 72;
const MStrip: React.FC<{ x: number; y: number; kinds: number[]; start?: number; end?: number; starts?: (number | null)[]; unit?: number; h?: number; labels?: boolean; nums?: (number | null)[]; hot?: number[] }> = ({
  x, y, kinds, start = 0, end = INF, starts, unit = U, h = TH, labels = true, nums, hot = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let cx = 0;
  const g = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: g }}>
      {kinds.map((k, i) => {
        const left = cx;
        cx += k * unit;
        const s = starts?.[i];
        if (s != null && f < s) return null;
        const sc = s != null ? Math.min(1.08, pop(f, s)) : 1;
        const ns = nums?.[i];
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + left, top: y, width: k * unit, height: h, boxSizing: 'border-box', background: k === 1 ? ONE : TWO, border: `3px solid ${C.bg}`, borderRadius: Math.min(12, h / 4), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900, transform: `scale(${sc})`, outline: hot.includes(i) ? `6px solid ${AMB}` : 'none', boxShadow: '0 3px 8px rgba(30,40,80,0.14)' }}>
              {labels ? k : ''}
            </div>
            {ns != null && f >= ns && (
              <div style={{ position: 'absolute', left: x + left, top: y - 60, width: k * unit, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUTE, opacity: ease(f, ns, 8) }}>{i + 1}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- slots (sol2, traps) ----------
type Ring = { idx: number[]; from: number; to: number; color: string };
const Slots: React.FC<{ x: number; y: number; n: number; sz?: number; start?: number; end?: number; fill?: Record<number, [string, string, number]>; rings?: Ring[]; nums?: number; x10?: number }> = ({
  x, y, n, sz = 80, start = 0, end = INF, fill = {}, rings = [], nums, x10,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = 8;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const fl = fill[i];
        const on = fl && f >= fl[2];
        const ring = rings.find((r) => r.idx.includes(i) && f >= r.from && f < r.to);
        const dead = x10 !== undefined && i === n - 1 && f >= x10;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + i * (sz + gap), top: y - (on ? (1 - Math.min(1, pop(f, fl![2]))) * 40 : 0), width: sz, height: sz, boxSizing: 'border-box', borderRadius: 18, background: on ? fl![0] : dead ? 'rgba(239,67,67,0.15)' : '#fff', border: `5px solid ${ring ? ring.color : dead ? RED : '#cfd4e2'}`, boxShadow: ring ? `0 0 16px ${ring.color}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900 }}>
              {on ? fl![1] : dead ? <span style={{ color: RED }}>×</span> : ''}
            </div>
            {nums !== undefined && f >= nums + i * 3 && (
              <div style={{ position: 'absolute', left: x + i * (sz + gap), top: y - 58, width: sz, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUTE, opacity: ease(f, nums + i * 3, 8) }}>{i + 1}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Ella {mk(m1, 'climbs 10 steps')}. Each move, she goes up {mk(m2, '1 step or 2 steps')}. In how many of her ways is her number of moves {mk(m3, 'a multiple of 3')}?
    </div>
  );
};
const CHOICES = ['15', '24', '25', '30', '34'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? TWO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : TWO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t1, t2] = sq(scene, 0, 'one two');
  const hs = hopState(f, [[t1, 1], [t2 - 4, 3]]);
  const m = wf(scene, 0, 'a multiple of');
  const d = wf(scene, 0, 'three moves');
  return (
    <>
      <Stairs nums pos={hs.pos} lift={hs.lift} arcs={[[0, 1, ONE, t1 + 2], [1, 3, TWO, t2 - 2]]} />
      <Chip x={900} y={330} start={m} color={TWO} soft size={72}>moves: ?</Chip>
      <div style={{ position: 'absolute', left: 900, top: 490, opacity: ease(f, d, 10), transform: `scale(${0.9 + 0.1 * ease(f, d, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>÷ 3 ?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 3, 'fifteen twenty-four twenty-five thirty thirty-four');
  return (
    <>
      <Stairs {...stairsSmall(k)} />
      <QCard x={640} y={170} w={1220} sz={50} m1={wf(scene, 1, 'climbs ten steps')} m2={wf(scene, 1, 'one step or two steps')} m3={wf(scene, 2, 'a multiple of three')} />
      <ChoiceRow x={640} y={500} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const tw = sq(scene, 0, 'two two two two two', 'like');
  const hs = hopState(f, tw.map((t, i): Hop => [t - 2, 2 * (i + 1)]));
  const [o1, o2] = [wf(scene, 1, 'one then two'), wf(scene, 1, 'two then one')];
  const ts = sq(scene, 2, 'three three six nine twelve', 'multiple of');
  return (
    <>
      <Stairs {...stairsSmall(1)} pos={hs.pos} lift={hs.lift} />
      <Label x={720} y={190} center={false} size={56} weight={900} color={ONE} start={0}>What we know</Label>
      <Win from={0} to={L2}>
        <MStrip x={720} y={320} kinds={[2, 2, 2, 2, 2]} starts={tw} />
        <EqSplit x={720} y={440} size={64} parts={[[T`2 + 2 + 2 + 2 + 2 = 10`, tw[4] + 10]]} />
        <Chip x={720} y={570} start={wf(scene, 0, 'five moves')} color={TWO} size={56}>5 moves</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <MStrip x={720} y={360} kinds={[1, 2]} start={o1 - 6} />
        <Label x={960} y={340} center={false} size={80} color={RED} start={wf(scene, 1, 'different')}>≠</Label>
        <MStrip x={1060} y={360} kinds={[2, 1]} start={o2 - 6} />
        <Chip x={720} y={520} start={wf(scene, 1, 'order matters')} color={TWO} soft size={56}>order matters</Chip>
      </Win>
      <Win from={L3}>
        <EqSplit x={720} y={340} size={72} parts={[
          [W('moves ='), ts[0]], [T`3,`, ts[1]], [T`6,`, ts[2]], [T`9,`, ts[3]], [T`12,`, ts[4]], [T`\ldots`, wf(scene, 2, 'and so on')],
        ]} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1160} sz={48} y={170} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: sort by two-steps ----------
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L6 = at(scene, 5);
  const t0 = wf(scene, 0, 'ten one-steps');
  const M = wf(scene, 1, 'single');
  const ts = sq(scene, 3, 'zero one two three four five', 'use');
  const ms = sq(scene, 4, 'ten nine eight seven six five');
  const glow = wf(scene, 5, 'nine and six');
  const flash = wf(scene, 3, 'five two-steps already');
  const CX1 = 1430, CX2 = 1710;
  const RYk = (k: number) => 280 + k * 80;
  const vals = [10, 9, 8, 7, 6, 5];
  const dim = (k: number) => (f >= glow && k !== 1 && k !== 4 ? 0.25 : 1);
  return (
    <>
      <MStrip x={100} y={360} kinds={[1, 1, 1, 1, 1, 1, 1, 1, 1, 1]} starts={Array.from({ length: 10 }, (_, i) => t0 + i * 4)} end={M} />
      <MStrip x={100} y={360} kinds={[1, 1, 1, 1, 2, 1, 1, 1, 1]} starts={[null, null, null, null, M, null, null, null, null]} start={M - 1} end={L4} />
      <Chip x={720} y={364} start={wf(scene, 0, "that's ten moves", 1)} end={L4} color={ONE} size={52}>10 moves</Chip>
      <Chip x={720} y={454} start={wf(scene, 1, 'fewer')} end={L4} color={AMB} soft size={52}>−1 move</Chip>
      {f >= wf(scene, 1, 'same height') && f < L4 && (
        <div style={{ position: 'absolute', left: 100, top: 318, width: 560, height: 22, boxSizing: 'border-box', borderLeft: `6px solid ${AMB}`, borderRight: `6px solid ${AMB}`, borderTop: `6px solid ${AMB}`, borderRadius: '10px 10px 0 0', opacity: ease(f, wf(scene, 1, 'same height'), 10) }} />
      )}
      <Label x={380} y={250} start={wf(scene, 1, 'same height')} end={L4} color={AMB}>same height</Label>
      <EqSplit x={100} y={540} size={54} parts={[
        [T`\text{moves} =`, wf(scene, 2, 'the moves equal')], [T`10 - {}`, wf(scene, 2, 'ten minus')], [T`(\text{number of two-steps})`, wf(scene, 2, 'number of')],
      ]} />
      <MStrip x={100} y={360} kinds={[2, 2, 2, 2, 2]} start={flash} end={L6} />
      {/* table */}
      {f >= L4 && <div style={{ position: 'absolute', left: 1280, top: 170, width: 560, height: 600, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, L4, 10) }} />}
      <Label x={CX1} y={190} start={L4} size={48} weight={900} color={TWO}>two-steps</Label>
      <Label x={CX2} y={190} start={L4} size={48} weight={900} color={ONE}>moves</Label>
      {ts.map((t, k) => (
        <Label key={`a${k}`} x={CX1} y={RYk(k)} start={t} size={60} weight={900} color={TWO}>{k}</Label>
      ))}
      {ms.map((t, k) => (
        <Label key={`b${k}`} x={CX2} y={RYk(k)} start={t} size={60} weight={900} color={ONE}>{vals[k]}</Label>
      ))}
      {[1, 4].map((k) => f >= glow && (
        <div key={k} style={{ position: 'absolute', left: 1300, top: RYk(k) - 12, width: 520, height: 84, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.12)', transform: `scale(${1 + 0.05 * Math.sin(Math.PI * Math.min(1, (f - glow) / 20))})`, opacity: ease(f, glow, 8) }} />
      ))}
      {f >= glow && [0, 2, 3, 5].map((k) => <div key={k} style={{ position: 'absolute', left: 1290, top: RYk(k) - 14, width: 540, height: 88, background: 'rgba(255,255,255,0.7)', opacity: ease(f, glow, 8) * (1 - dim(k)) }} />)}
    </>
  );
};

// ---------- solution 1: nine moves ----------
const Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 1, 'move one'), tB = wf(scene, 1, 'move two'), tZ = wf(scene, 1, 'move nine');
  const p = f >= tZ ? 8 : f >= tB ? 1 + Math.min(6, Math.floor(((f - tB) * 7) / (tZ - tB))) : 0;
  const kinds = Array.from({ length: 9 }, (_, i) => (i === p ? 2 : 1));
  const c0 = wf(scene, 0, 'nine moves');
  // frames at which each visited position was reached (for the ghost dots)
  const reached = (q: number) => (q === 0 ? tA : q === 8 ? tZ : tB + Math.ceil(((q - 1) * (tZ - tB)) / 7));
  return (
    <>
      <Label x={100} y={230} center={false} size={56} color={C.ink} start={wf(scene, 0, 'one two-step')}>
        <span style={{ color: TWO }}>1 two-step</span> + <span style={{ color: ONE }}>8 one-steps</span>
      </Label>
      <MStrip x={100} y={400} kinds={kinds} starts={Array.from({ length: 9 }, (_, i) => c0 + i * 3)} nums={Array.from({ length: 9 }, (_, i) => tA + i * 3)} />
      <Chip x={700} y={404} start={c0 + 4} color={ONE} size={52}>9 moves</Chip>
      {Array.from({ length: 9 }, (_, q) => f >= reached(q) && q <= p && (
        <div key={q} style={{ position: 'absolute', left: 100 + 56 * q + 56 - 18, top: 500, width: 36, height: 36, borderRadius: '50%', background: TWO, opacity: q === p ? 1 : 0.28 }} />
      ))}
      <Chip x={700} y={494} start={tA} color={TWO} soft size={60}>×{p + 1}</Chip>
      <Chip x={100} y={620} start={wf(scene, 2, 'nine ways')} color={OK} size={72}>9 ways</Chip>
    </>
  );
};

// ---------- solution 1: six moves ----------
const Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const c0 = wf(scene, 0, 'six moves');
  const tq = sq(scene, 1, 'two three four five six', 'the second');
  const q = f < L2 ? 0 : Math.max(2, ...tq.map((t, k) => (f >= t ? k + 2 : 0)));
  const mk2 = (second: number, first = 1) => Array.from({ length: 6 }, (_, i) => (i === first - 1 || i === second - 1 ? 1 : 2));
  const kinds = f < L2 ? [2, 2, 2, 2, 1, 1] : f < L3 ? mk2(q) : mk2(6, 2);
  const n5 = wf(scene, 1, 'five ways');
  const f4 = sq(scene, 3, 'five four three two one fifteen');
  const rows: [string, number][] = [
    ['first at 1: 5', n5], ['first at 2: 4', wf(scene, 2, 'four ways')], ['then 3', wf(scene, 2, 'then three')], ['then 2', wf(scene, 2, 'then two')], ['then 1', wf(scene, 2, 'then one')],
  ];
  return (
    <>
      <Label x={100} y={190} center={false} size={52} start={c0}>
        <span style={{ color: TWO }}>4 two-steps</span> + <span style={{ color: ONE }}>2 one-steps</span>
      </Label>
      <MStrip x={100} y={340} kinds={kinds} starts={f < L2 ? Array.from({ length: 6 }, (_, i) => c0 + i * 4) : undefined} nums={Array.from({ length: 6 }, (_, i) => c0 + 6 + i * 3)} />
      {tq.map((t, k) => (
        <MStrip key={k} x={760} y={250 + k * 52} kinds={mk2(k + 2)} unit={28} h={36} labels={false} start={t + 8} />
      ))}
      {rows.map(([t, s], k) => (
        <Chip key={k} x={1150} y={232 + k * 96} start={s} color={k < 2 ? ONE : TWO} soft size={52}>{t}</Chip>
      ))}
      <EqSplit x={100} y={580} size={64} parts={[
        [T`5`, f4[0]], [T`{} + 4`, f4[1]], [T`{} + 3`, f4[2]], [T`{} + 2`, f4[3]], [T`{} + 1`, f4[4]], [T`= 15`, f4[5]],
      ]} lastColor={OK} end={INF} />
      <Chip x={100} y={700} start={f4[5] + 4} color={OK} size={64}>15 ways</Chip>
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const fly = wf(scene, 0, 'nine plus fifteen');
  const k = ease(f, fly, 22);
  return (
    <>
      <Chip x={250 + 450 * k} y={470} start={0} color={ONE} size={60}>9 ways</Chip>
      <Chip x={1250 - 250 * k} y={470} start={4} color={TWO} size={60}>15 ways</Chip>
      <EqSplit x={960} y={250} center size={110} parts={[[T`9 + 15 =`, fly + 4], [T`\;24`, L2 + 2]]} lastColor={OK} />
      <ChoiceRow x={260} y={700} size={56} greenAt={L2 + 2} />
      <Confetti x={1560} y={400} start={end} seed={7} />
      <Badge x={1560} y={400} value="24" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const h0 = wf(scene, 1, 'nine choices');
  const drop = wf(scene, 1, 'one spot');
  const c6 = wf(scene, 2, 'six choices'), c5 = wf(scene, 2, 'five more');
  const pick = wf(scene, 2, 'two spots');
  const hop: Ring[] = Array.from({ length: 9 }, (_, i) => ({ idx: [i], from: h0 - 30 + i * 3, to: h0 - 30 + i * 3 + 3, color: AMB }));
  const s30 = wf(scene, 3, 'thirty'), twice = wf(scene, 3, 'twice'), halve = wf(scene, 3, 'halve');
  return (
    <>
      <Label x={960} y={165} size={56} color={TWO} start={wf(scene, 0, 'choose which')}>choose the spots</Label>
      <Win from={0} to={L4}>
        <Slots x={100} y={300} n={9} start={4} fill={{ 4: [TWO, '2', drop + 4] }} rings={hop} />
        <Slots x={1100} y={300} n={6} start={8} fill={{ 2: [ONE, '1', c6 + 20] }} rings={[
          { idx: [0, 1, 2, 3, 4, 5], from: c6, to: c6 + 20, color: OK },
          { idx: [0, 1, 3, 4, 5], from: c5, to: c5 + 40, color: AMB },
        ]} />
        <Label x={100} y={430} center={false} size={52} start={drop}>1 spot out of 9</Label>
        <Chip x={100} y={520} start={h0} color={TWO} size={56}>→ 9 choices</Chip>
        <Label x={1000} y={430} center={false} w={860} size={52} start={pick}>2 spots out of 6 for the one-steps</Label>
        <Chip x={1000} y={580} start={c6} color={OK} soft size={52}>6 choices</Chip>
        <Chip x={1000} y={690} start={c5} color={AMB} soft size={52}>5 more</Chip>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={100} y={270} size={80} parts={[[T`6 \times 5 =`, wf(scene, 3, 'six times five')], [T`30`, s30]]} />
        <Slots x={100} y={450} n={6} start={twice} fill={{ 0: [ONE, '1', twice + 4], 1: [ONE, '2', twice + 12] }} />
        <Slots x={100} y={590} n={6} start={twice + 20} fill={{ 0: [ONE, '2', twice + 24], 1: [ONE, '1', twice + 32] }} />
        <Label x={720} y={525} center={false} size={60} color={AMB} start={wf(scene, 3, 'each order')}>same climb!</Label>
        <EqSplit x={1080} y={270} size={80} parts={[[T`30 \div 2 =`, halve], [T`15`, wf(scene, 3, 'fifteen')]]} lastColor={OK} />
      </Win>
      <Win from={L5}>
        <Chip x={960} y={330} center start={wf(scene, 4, 'when would')} color={TWO} size={64}>When to use it</Chip>
        <Chip x={960} y={460} center start={wf(scene, 4, 'long')} color={ONE} soft size={56}>long lists</Chip>
        <Chip x={960} y={570} center start={wf(scene, 4, 'twenty')} color={ONE} soft size={56}>like a 20-step staircase</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; value: string; start: number }> = ({ letter, value, start }) => (
  <Chip x={140} y={200} start={start} color={RED} size={64}>{letter}  {value}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L5 = at(scene, 4), L7 = at(scene, 7);
  const cols = [10, 9, 8, 7, 6, 5];
  const vals = [1, 9, 28, 35, 15, 1];
  const CXk = (k: number) => 460 + k * 140;
  const tbl = wf(scene, 4, "you'd get");
  const L5b = at(scene, 5), L6 = at(scene, 6);
  const cs = (k: number) => L5b + k * 6;
  const hi28 = wf(scene, 6, 'twenty-eight'), hi1 = wf(scene, 6, 'just one');
  const cellOp = (k: number) => (f < L6 ? 1 : f >= hi28 && (k === 2 || (k === 0 && f >= hi1)) ? 1 : 0.5);
  const slide = (s: number) => (1 - ease(f, s, 16)) * 500;
  const nm = wf(scene, 3, 'only nine moves');
  const bs = wf(scene, 3, 'nine spots', 0, 4);
  const sixNine = sq(scene, 7, 'nine six');
  return (
    <>
      {/* A: 15 */}
      <Win from={0} to={L3}>
        <Card x={100} y={170} w={1720} h={640} start={0} />
        <Head letter="A" value="15" start={wf(scene, 0, 'choice a')} />
        <Label x={160} y={340} center={false} size={60} start={wf(scene, 0, 'six moves')}>only 6 moves: 15</Label>
        <MStrip x={160} y={430} kinds={[2, 2, 2, 2, 1, 1]} start={wf(scene, 0, 'six moves')} />
        <div style={{ position: 'absolute', left: 160 + slide(wf(scene, 1, 'nine is')), top: 540, opacity: ease(f, wf(scene, 1, 'nine is'), 10) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 56, fontWeight: 900 }}>
            <span style={{ background: '#fff', border: `4px solid ${ONE}`, color: ONE, borderRadius: 999, padding: '6px 28px' }}>9 moves</span>
            <span>→ 9 ways</span>
          </div>
        </div>
        <Chip x={900} y={540} start={wf(scene, 1, 'nine more')} color={OK} size={56}>forgotten! +9</Chip>
        <Label x={160} y={670} center={false} size={52} color={TWO} start={wf(scene, 1, 'multiple of three')}>9 is a multiple of 3</Label>
      </Win>
      {/* C: 25 */}
      <Win from={L3} to={L5}>
        <Card x={100} y={170} w={1720} h={640} start={L3} />
        <Head letter="C" value="25" start={wf(scene, 2, 'choice c')} />
        <EqSplit x={160} y={330} size={72} parts={[[T`10 + 15 = 25`, wf(scene, 2, 'twenty-five')]]} />
        <Slots x={160} y={500} n={10} sz={72} start={wf(scene, 2, 'ten spots')} nums={nm} x10={bs} />
        <Label x={1000} y={520} center={false} size={56} color={RED} start={wf(scene, 2, 'ten spots')}>10 spots?</Label>
        <Strike x={150} y={382} w={600} start={wf(scene, 3, 'ten plus fifteen')} />
      </Win>
      {/* D: 30 */}
      <Win from={L5} to={L7}>
        <Card x={100} y={170} w={1720} h={640} start={L5} />
        <Head letter="D" value="30" start={wf(scene, 4, 'choice d')} />
        <Label x={160} y={340} center={false} size={48} color={MUTE} start={tbl}>moves</Label>
        <Label x={160} y={420} center={false} size={48} color={MUTE} start={L5b}>climbs</Label>
        {cols.map((c, k) => (
          <div key={k}>
            <Label x={CXk(k) + 80} y={340} size={56} weight={900} color={ONE} start={tbl + k * 3} end={INF}><span style={{ opacity: cellOp(k) }}>{c}</span></Label>
            <Label x={CXk(k) + 80} y={420} size={56} weight={900} color={TWO} start={cs(k)}><span style={{ opacity: cellOp(k) }}>{vals[k]}</span></Label>
          </div>
        ))}
        {[2, 0].map((k) => {
          const s = k === 2 ? hi28 : hi1;
          return f >= s && <div key={k} style={{ position: 'absolute', left: CXk(k) + 80 - 60, top: 326, width: 120, height: 170, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${AMB}`, opacity: ease(f, s, 8) }} />;
        })}
        <EqSplit x={160} y={510} size={56} parts={[
          [T`1`, cs(0)], [T`{} + 9`, cs(1)], [T`{} + 28`, cs(2)], [T`{} + 35`, cs(3)], [T`{} + 15`, cs(4)], [T`{} + 1`, cs(5)], [T`= 89`, wf(scene, 5, 'eighty-nine')],
        ]} lastColor={RED} end={L6 + 20} />
        <Chip x={1330} y={510} start={wf(scene, 5, 'eighty-nine')} color={RED} size={60}>total 89</Chip>
        <EqSplit x={160} y={610} size={72} color={RED} parts={[[T`89 \div 3 \approx`, wf(scene, 4, 'a third')], [T`30`, wf(scene, 4, 'a third', 0, 12)]]} />
        <Strike x={150} y={662} w={600} start={wf(scene, 6, 'shared evenly')} />
        <Label x={160} y={710} center={false} size={52} color={RED} start={wf(scene, 6, 'shared evenly')}>not shared evenly</Label>
      </Win>
      {/* E: 34 */}
      <Win from={L7}>
        <Card x={100} y={170} w={1720} h={640} start={L7} />
        <Head letter="E" value="34" start={wf(scene, 7, 'choice e')} />
        <Label x={160} y={340} center={false} size={64} color={RED} start={wf(scene, 7, 'too many')}>34: too many</Label>
        <Label x={160} y={450} center={false} size={56} start={sixNine[0]}>9 moves <span style={{ color: OK }}>✓</span> counted</Label>
        <Label x={160} y={545} center={false} size={56} start={sixNine[1]}>6 moves <span style={{ color: OK }}>✓</span> counted</Label>
        <Label x={160} y={640} center={false} size={56} color={MUTE} start={wf(scene, 7, 'counted both')}>no other multiple of 3</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; l2?: number }> = ({ x, y, w, sz, l2 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Now Ella climbs 9 steps. Each move, she goes up 1 step or 2 steps.
      <span style={{ opacity: ease(f, l2, 10) }}> In how many of her ways is her number of moves a multiple of 3?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Chip x={60} y={175} start={0} color={ONE} size={56}>Your turn!</Chip>
      <Stairs n={9} {...stairsSmall(1)} />
      <VCard x={640} y={250} w={1220} sz={50} l2={L2} />
      <Chip x={640} y={510} start={wf(scene, 0, 'nine steps')} color={TWO} soft size={52}>9 steps, 1 or 2 per move</Chip>
      <Chip x={640} y={610} start={wf(scene, 1, 'a multiple of three')} color={ONE} soft size={52}>moves a multiple of 3?</Chip>
      <Chip x={640} y={710} start={wf(scene, 1, 'how many')} color={ONE} size={56}>How many ways?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={ONE} size={56}>Your turn!</Chip>
    <VCard x={60} y={270} w={1160} sz={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const Merge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <>
    <MStrip x={x} y={y} kinds={[1, 1]} start={start} />
    <Label x={x + 150} y={y - 6} start={start + 6} size={64} color={MUTE} center={false}>→</Label>
    <MStrip x={x + 240} y={y} kinds={[2]} start={start + 10} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 6);
  const f = useCurrentFrame();
  const mv = sq(scene, 1, 'nine eight seven six five', 'run');
  const g = wf(scene, 1, 'nine and six');
  const t9 = [9, 8, 7, 6, 5];
  const o = (i: number) => (f >= g && i !== 0 && i !== 3 ? 0.3 : 1);
  const dTop = wf(scene, 4, 'divided by');
  return (
    <>
      <Win from={0} to={L2}>
        <MStrip x={100} y={350} kinds={[1, 1, 1, 1, 1, 1, 1, 1, 1]} starts={Array.from({ length: 9 }, (_, i) => wf(scene, 0, 'nine one-steps') + i * 3)} />
        <Chip x={680} y={354} start={wf(scene, 0, 'make nine moves', 2)} color={ONE} size={52}>9 moves</Chip>
        <Merge x={100} y={520} start={wf(scene, 0, 'saves one move')} />
        <Label x={500} y={528} center={false} size={52} color={AMB} start={wf(scene, 0, 'saves one move', 2)}>−1 move</Label>
        <Chip x={100} y={660} start={wf(scene, 0, 'up to four')} color={TWO} soft size={56}>up to 4 two-steps</Chip>
      </Win>
      <Win from={L2}>
        <Label x={100} y={200} center={false} size={52} color={MUTE} start={L2 + 2}>moves:</Label>
        {t9.map((v, i) => f >= mv[i] && (
          <div key={i} style={{ position: 'absolute', left: 300 + i * 110, top: 184, width: 88, height: 88, boxSizing: 'border-box', borderRadius: '50%', background: f >= g && (i === 0 || i === 3) ? OK : ONE, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, mv[i], 8) * o(i), transform: `scale(${Math.min(1.1, pop(f, mv[i]))})`, boxShadow: f >= g && (i === 0 || i === 3) ? `0 0 0 6px rgba(33,196,93,0.35)` : 'none' }}>{v}</div>
        ))}
      </Win>
      <Win from={L3} to={L4}>
        <MStrip x={100} y={400} kinds={[1, 1, 1, 1, 1, 1, 1, 1, 1]} start={L3} />
        <Label x={700} y={410} center={false} size={56} start={wf(scene, 2, 'zero two-steps')} color={TWO}>0 two-steps</Label>
        <Chip x={100} y={560} start={wf(scene, 2, 'one way')} color={OK} size={72}>1 way</Chip>
        <Label x={480} y={572} center={false} size={56} color={AMB} start={wf(scene, 2, "don't forget")}>★ don't forget!</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Label x={100} y={300} center={false} size={52} start={wf(scene, 3, 'three two-steps')}>
          <span style={{ color: TWO }}>3 two-steps</span> + <span style={{ color: ONE }}>3 one-steps</span>
        </Label>
        <MStrip x={100} y={400} kinds={[2, 1, 2, 1, 2, 1]} start={wf(scene, 3, 'six moves')} />
        <Label x={700} y={410} center={false} size={56} color={TWO} start={wf(scene, 3, 'pick three spots')}>3 spots out of 6</Label>
      </Win>
      <Win from={L5} to={L6}>
        <Eq x={100} y={300} size={80} start={sq(scene, 4, 'six')[0]} end={dTop + 6} tex={T`\dfrac{6 \times 5 \times 4}{\phantom{3 \times 2 \times 1}}`} />
        <EqSplit x={100} y={300} size={80} parts={[[T`\dfrac{6 \times 5 \times 4}{3 \times 2 \times 1}`, dTop + 8], [T`= 20`, wf(scene, 4, 'twenty')]]} lastColor={OK} />
        <Chip x={100} y={570} start={wf(scene, 4, 'twenty ways')} color={OK} size={64}>20 ways</Chip>
      </Win>
      <Win from={L6}>
        <EqSplit x={100} y={360} size={96} parts={[[T`1`, wf(scene, 5, 'one way')], [T`{} + 20 =`, wf(scene, 5, 'plus twenty')], [T`21`, wf(scene, 6, 'twenty-one')]]} lastColor={OK} />
        <Label x={1500} y={600} size={64} color={OK} start={end}>ways</Label>
        <Confetti x={1500} y={400} start={end} seed={11} />
        <Badge x={1500} y={400} value="21" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={220} start={wf(scene, 0, 'every two-step')} end={L2} size={74} weight={900}>Each two-step saves one move</Label>
      <Label x={960} y={340} start={wf(scene, 0, 'so the number')} end={L2} size={60} weight={800} color={C.muted}>the two-steps fix the move count</Label>
      <Win from={wf(scene, 0, 'saves one move')} to={L2}><Merge x={640} y={500} start={wf(scene, 0, 'saves one move')} /></Win>
      <Label x={960} y={260} start={wf(scene, 1, 'sort the')} end={L3} size={74} weight={900} color={ONE}>Group by two-steps</Label>
      <Label x={960} y={370} start={wf(scene, 1, 'keep the')} end={L3} size={60} weight={800}>keep the groups that fit</Label>
      <Chip x={960} y={510} center start={wf(scene, 1, 'add')} end={L3} color={TWO} soft size={62}>add them up</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the top!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cases': Cases,
  'sol1-nine': Nine,
  'sol1-six': Six,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the staircase, Ella mid-climb, one teal and one purple hop. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One or', 'Two', <span key="u" style={{ color: RED }}>Steps?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Stairs x0={50} y0={530} sw={56} sh={44} pos={3} arcs={[[0, 1, ONE, -100], [1, 3, TWO, -100]]} />
      <div style={{ position: 'absolute', left: 30, top: 40, background: AMB, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)', whiteSpace: 'nowrap' }}>÷ 3 ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
