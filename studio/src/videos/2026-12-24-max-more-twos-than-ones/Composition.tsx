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

export const SLUG = '2026-12-24-max-more-twos-than-ones';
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

// ---------- staircase + Max ----------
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
  n = 12, x0 = 120, y0 = 820, sw = 64, sh = 52, nums = false, pos = 0, lift = 0, arcs = [], s = 1, tx = 0, ty = 0, token = true, op = 1,
}) => {
  const f = useCurrentFrame();
  const tp = (p: number) => ({ x: p <= 0 ? x0 - 54 / Math.min(1, s) : x0 + (p - 0.5) * sw, y: y0 - Math.max(p, 0) * sh - 40 / Math.min(1, s) });
  const me = tp(pos);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0', opacity: op, pointerEvents: 'none' }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <line x1={x0 - 96 / (token ? Math.min(1, s) : 1)} y1={y0} x2={x0} y2={y0} stroke="#cfd4e2" strokeWidth={6} strokeLinecap="round" />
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
            <circle r={36 / Math.min(1, s)} fill="#fff" stroke={TWO} strokeWidth={7} />
            <text y={17 / Math.min(1, s)} fontSize={48 / Math.min(1, s)} fontWeight={900} fill={TWO} textAnchor="middle">M</text>
          </g>
        )}
      </svg>
    </div>
  );
};
/** The staircase shrunk to the left (question / asked scenes). */
const stairsSmall = (k: number) => ({ s: 1 - 0.4 * k, tx: 64 * k, ty: 268 * k });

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
/** Highlight that keeps the text's weight and width, so the card never re-wraps. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Hl on={on}>{children}</Hl>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Max {mk(m1, 'climbs 12 steps')}. Each move, he goes up {mk(m2, '1 step or 2 steps')}. In how many of his ways does he make {mk(m3, 'more 2-step moves than 1-step moves')}?
    </div>
  );
};
const CHOICES = ['7', '21', '22', '28', '29'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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

// ---------- the cases table (sol1-cases, variant-answer) ----------
const TCX = [1130, 1340, 1640];
const TRY = (k: number) => 290 + k * 100;
const TableBox: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => (
  <>
    <Card x={1000} y={170} w={840} h={560} start={start} end={end} color={C.line} />
    <Label x={TCX[0]} y={190} start={start} end={end} size={48} weight={900} color={TWO}>twos</Label>
    <Label x={TCX[1]} y={190} start={start} end={end} size={48} weight={900} color={ONE}>ones</Label>
    <Label x={TCX[2]} y={190} start={start} end={end} size={48} weight={900} color={C.ink}>more twos?</Label>
  </>
);
const Cell: React.FC<{ k: number; col: 0 | 1 | 2; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ k, col, start, end = INF, color, children }) => (
  <Label x={TCX[col]} y={TRY(k)} start={start} end={end} size={64} weight={900} color={color ?? (col === 0 ? TWO : col === 1 ? ONE : C.ink)}>{children}</Label>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t1] = sq(scene, 0, 'big');
  const t2 = wf(scene, 0, 'small moves');
  const q = wf(scene, 0, 'favor big');
  const hs = hopState(f, [[t1, 2], [t2 - 4, 3]]);
  const half = (x: number, color: string, s: number, br: string, txt: string) => (
    <div style={{ position: 'absolute', left: x, top: 380, width: 390, height: 110, background: color, borderRadius: br, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 10), transform: `scale(${0.9 + 0.1 * ease(f, s, 12)})` }}>{txt}</div>
  );
  return (
    <>
      <Stairs x0={140} nums pos={hs.pos} lift={hs.lift} arcs={[[0, 2, TWO, t1 + 2], [2, 3, ONE, t2 - 2]]} />
      {half(1000, TWO, wf(scene, 0, 'big moves'), '55px 0 0 55px', '2s')}
      {half(1390, ONE, t2, '0 55px 55px 0', '1s')}
      <Label x={950} y={385} start={q} size={90} weight={900} color={MUTE}>?</Label>
      <Label x={1840} y={385} start={q} size={90} weight={900} color={MUTE}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 3, 'seven twenty-one twenty-two twenty-eight twenty-nine');
  return (
    <>
      <Stairs x0={140 - 20 * k} {...stairsSmall(k)} />
      <QCard x={640} y={160} w={1220} sz={50} m1={wf(scene, 1, 'climbs twelve steps')} m2={wf(scene, 1, 'one step or two steps')} m3={wf(scene, 2, 'more two-step moves than one-step moves')} />
      <ChoiceRow x={640} y={500} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const [o1, o2] = [wf(scene, 1, 'one then two'), wf(scene, 1, 'two then one')];
  const bins: [string, string, number][] = [
    ['more 2s', TWO, wf(scene, 2, 'more twos')], ['more 1s', ONE, wf(scene, 2, 'more ones')], ['tie', AMB, wf(scene, 2, 'a tie')],
  ];
  const glow = wf(scene, 2, 'more twos', 0, 0, 1);
  return (
    <>
      <Stairs {...stairsSmall(1)} />
      <QCard x={640} y={160} w={1220} sz={50} />
      <ChoiceRow x={640} y={500} size={52} />
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 720, top: 720, width: 672, height: 72, boxSizing: 'border-box', border: `5px dashed ${MUTE}`, borderRadius: 12 }} />
        <Label x={1056} y={630} start={wf(scene, 0, 'twelve')} size={64} weight={900}>12</Label>
      </Win>
      <Win from={L2} to={L3}>
        <MStrip x={720} y={720} kinds={[1, 2]} start={o1 - 6} />
        <Label x={950} y={700} center={false} size={80} color={RED} start={wf(scene, 1, 'different')}>≠</Label>
        <MStrip x={1060} y={720} kinds={[2, 1]} start={o2 - 6} />
        <Chip x={720} y={610} start={wf(scene, 1, 'order matters')} color={TWO} soft size={48}>order matters</Chip>
      </Win>
      <Win from={L3}>
        {bins.map(([t, col, s], k) => {
          const g = k === 0 && f >= glow;
          return (
            <div key={k} style={{ position: 'absolute', left: 720 + k * 340, top: 640, width: 320, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${g ? OK : col}`, background: g ? 'rgba(33,196,93,0.14)' : '#fff', color: col, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 10) * (f < s ? 0 : 1), transform: `scale(${1 + (g ? 0.06 * Math.sin(Math.PI * Math.min(1, (f - glow) / 20)) : 0)})`, boxShadow: g ? '0 0 22px rgba(33,196,93,0.5)' : 'none' }}>{t}</div>
          );
        })}
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1160} sz={48} y={170} />
    <ChoiceRow x={60} y={500} size={48} />
    <Stairs s={0.34} tx={60} ty={547} token={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: trade and count ----------
const Cases: SceneComponent = ({ scene }) => {
  const c0 = wf(scene, 1, 'six two-steps');
  const six = wf(scene, 1, 'six twos'), zero = wf(scene, 1, 'zero ones'), ok1 = wf(scene, 1, 'it counts');
  const sp1 = wf(scene, 2, 'two one-steps'), five = wf(scene, 2, 'five twos'), two = wf(scene, 2, 'two ones'), ok2 = wf(scene, 2, 'still more');
  const sp2 = wf(scene, 3, 'trade again'), four = wf(scene, 3, 'four twos'), four2 = wf(scene, 3, 'four ones'), tie = wf(scene, 3, 'a tie');
  const few = wf(scene, 4, 'fewer twos'), none = wf(scene, 4, 'none of');
  return (
    <>
      <TableBox start={0} />
      <MStrip x={100} y={360} kinds={[2, 2, 2, 2, 2, 2]} starts={Array.from({ length: 6 }, (_, i) => c0 + i * 4)} start={c0 - 1} end={sp1} />
      <MStrip x={100} y={360} kinds={[2, 2, 2, 2, 2, 1, 1]} starts={[null, null, null, null, null, sp1, sp1 + 4]} start={sp1 - 1} end={sp2} hot={[5, 6]} />
      <MStrip x={100} y={360} kinds={[2, 2, 2, 2, 1, 1, 1, 1]} starts={[null, null, null, null, sp2, sp2 + 3, sp2 + 6, sp2 + 9]} start={sp2 - 1} hot={[4, 5, 6, 7]} />
      <Cell k={0} col={0} start={six}>6</Cell>
      <Cell k={0} col={1} start={zero}>0</Cell>
      <Cell k={0} col={2} start={ok1} color={OK}>✓</Cell>
      <Cell k={1} col={0} start={five}>5</Cell>
      <Cell k={1} col={1} start={two}>2</Cell>
      <Cell k={1} col={2} start={ok2} color={OK}>✓</Cell>
      <Cell k={2} col={0} start={four}>4</Cell>
      <Cell k={2} col={1} start={four2}>4</Cell>
      <Cell k={2} col={2} start={tie} color={RED}>tie ✗</Cell>
      <Label x={1030} y={TRY(3) + 8} center={false} size={48} color={MUTE} start={few}>↓ fewer twos, more ones</Label>
      <Label x={1740} y={TRY(3)} size={64} weight={900} color={RED} start={none}>✗</Label>
    </>
  );
};

// ---------- solution 1: six twos ----------
const Six: SceneComponent = ({ scene }) => {
  const c0 = wf(scene, 0, 'six two-steps');
  return (
    <>
      <Label x={100} y={200} center={false} size={56} color={C.ink} start={wf(scene, 0, 'case one')}>
        Case 1: <span style={{ color: TWO }}>6 twos</span>, <span style={{ color: ONE }}>0 ones</span>
      </Label>
      <MStrip x={100} y={340} kinds={[2, 2, 2, 2, 2, 2]} starts={Array.from({ length: 6 }, (_, i) => c0 + i * 4)} />
      <Chip x={100} y={480} start={wf(scene, 0, 'one way')} color={OK} size={72}>1 way</Chip>
    </>
  );
};

// ---------- solution 1: five twos, two ones ----------
const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const pAt = wf(scene, 0, 'five two-steps'), tAt = wf(scene, 0, 'two one-steps');
  const mOne = wf(scene, 1, 'move one'), tS = wf(scene, 1, 'the other'), tE = wf(scene, 1, 'six moves');
  const mTwo = wf(scene, 2, 'move two'), five = wf(scene, 2, 'five moves');
  const rest = sq(scene, 2, 'four three two one', 'five moves after it');
  const eq = sq(scene, 3, 'six five four three two one twenty-one');
  let a = 5, b = 6;
  if (f >= L1) {
    a = f >= mOne ? 0 : 5;
    b = f >= tS ? 1 + Math.min(5, Math.floor(((f - tS) / Math.max(1, tE - tS)) * 6)) : 6;
  }
  if (f >= L2) {
    b = 6;
    if (f >= mTwo) { a = 1; b = 2; }
    if (f >= five) b = 2 + Math.min(4, Math.floor(((f - five) / Math.max(1, rest[0] - five)) * 5));
    rest.forEach((t, k) => { if (f >= t) a = 2 + k; }); // then the first one-step moves on to move 3, 4, 5, 6
  }
  if (f >= L3) { a = 5; b = 6; }
  const chips: [string, number][] = [['1st at move 1: 6 ways', tE], ['1st at move 2: 5 ways', five], ['1st at move 3: 4 ways', rest[0]], ['1st at move 4: 3 ways', rest[1]], ['1st at move 5: 2 ways', rest[2]], ['1st at move 6: 1 way', rest[3]]];
  return (
    <>
      <Label x={100} y={190} center={false} size={52} color={C.ink} start={wf(scene, 0, 'case two')}>
        Case 2: <span style={{ color: TWO }}>5 twos</span>, <span style={{ color: ONE }}>2 ones</span>
      </Label>
      {Array.from({ length: 7 }, (_, i) => {
        const one = i === a || i === b;
        const on = one ? f >= tAt : f >= pAt;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 100 + i * 108, top: 330, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 18, background: on ? (one ? ONE : TWO) : '#fff', border: `5px solid ${on ? (one ? ONE : TWO) : '#cfd4e2'}`, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', outline: one && on && f >= L1 ? `6px solid ${AMB}` : 'none' }}>{on ? (one ? 1 : 2) : ''}</div>
            <div style={{ position: 'absolute', left: 100 + i * 108, top: 268, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUTE, opacity: ease(f, wf(scene, 0, 'seven moves'), 8) }}>{f >= wf(scene, 0, 'seven moves') ? i + 1 : ''}</div>
          </div>
        );
      })}
      {chips.map(([t, s], k) => (
        <Chip key={k} x={1200} y={190 + k * 100} start={s} color={ONE} soft size={48}>{t}</Chip>
      ))}
      <EqSplit x={100} y={580} size={64} parts={[
        [T`6`, eq[0]], [T`{} + 5`, eq[1]], [T`{} + 4`, eq[2]], [T`{} + 3`, eq[3]], [T`{} + 2`, eq[4]], [T`{} + 1`, eq[5]], [T`= 21`, eq[6]],
      ]} lastColor={OK} />
      <Chip x={100} y={710} start={eq[6] + 4} color={OK} size={64}>21 ways</Chip>
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const fly = wf(scene, 0, 'one plus');
  const k = ease(f, fly, 22);
  return (
    <>
      <Chip x={250 + 450 * k} y={470} start={0} color={ONE} size={60}>1 way</Chip>
      <Chip x={1250 - 250 * k} y={470} start={4} color={TWO} size={60}>21 ways</Chip>
      <EqSplit x={960} y={250} center size={110} parts={[[T`1 + 21 =`, fly + 4], [T`\;22`, L2 + 2]]} lastColor={OK} />
      <ChoiceRow x={260} y={700} size={56} greenAt={L2 + 2} />
      <Confetti x={1560} y={400} start={end} seed={7} />
      <Badge x={1560} y={400} value="22" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const pr = wf(scene, 1, 'four pairs');
  const fe = wf(scene, 2, 'fewer twos');
  const tw = wf(scene, 4, 'twice');
  const C0 = (i: number) => 100 + i * 120;
  const g5 = wf(scene, 2, 'five twos'), g6 = wf(scene, 2, 'six is'), x7 = wf(scene, 2, 'most that');
  const moreOnes = wf(scene, 2, 'more ones');
  return (
    <>
      <Win from={0} to={L1}>
        <Label x={100} y={220} center={false} size={64} weight={900} color={AMB} start={0}>Find the tie first</Label>
        <MStrip x={100} y={360} kinds={[2, 1]} starts={[wf(scene, 0, 'two-step'), wf(scene, 0, 'one-step')]} />
        <div style={{ position: 'absolute', left: 100, top: 450, width: 168, height: 22, boxSizing: 'border-box', borderLeft: `6px solid ${AMB}`, borderRight: `6px solid ${AMB}`, borderBottom: `6px solid ${AMB}`, borderRadius: '0 0 10px 10px', opacity: ease(f, wf(scene, 0, 'three steps'), 10) }} />
        <Label x={184} y={490} size={56} color={AMB} start={wf(scene, 0, 'three steps')}>3 steps</Label>
      </Win>
      <Win from={L1} to={L2}>
        <MStrip x={100} y={360} kinds={[2, 1, 2, 1, 2, 1, 2, 1]} starts={Array.from({ length: 8 }, (_, i) => pr + i * 5)} />
        <EqSplit x={100} y={480} size={64} parts={[[T`4 \times 3 = 12`, wf(scene, 1, 'twelve steps')]]} />
        <Chip x={100} y={620} start={wf(scene, 1, 'four twos')} color={AMB} soft size={52}>tie: 4 twos, 4 ones</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={100} y={250} center={false} size={48} color={MUTE} start={fe}>number of twos:</Label>
        {Array.from({ length: 8 }, (_, i) => {
          const dim = i < 4 && f >= moreOnes;
          const g = (i === 5 && f >= g5) || (i === 6 && f >= g6);
          return (
            <div key={i} style={{ position: 'absolute', left: C0(i), top: 340, width: 88, height: 88, boxSizing: 'border-box', borderRadius: '50%', background: g ? 'rgba(33,196,93,0.18)' : '#fff', border: `6px solid ${g ? OK : i === 4 ? AMB : i === 7 && f >= x7 ? RED : '#cfd4e2'}`, color: C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, fe + i * 2, 8) * (dim ? 0.3 : 1), boxShadow: g ? '0 0 20px rgba(33,196,93,0.55)' : 'none' }}>{i}</div>
          );
        })}
        <Label x={C0(4) + 44} y={450} size={48} color={AMB} start={fe}>tie</Label>
        <Label x={(C0(1) + C0(2)) / 2 + 44} y={450} size={48} color={RED} start={moreOnes}>more ones</Label>
        <Label x={(C0(5) + C0(6)) / 2 + 44} y={450} size={48} color={OK} start={g5}>count</Label>
        <Strike x={C0(7) - 8} y={382} w={104} start={x7} />
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={100} y={260} start={wf(scene, 3, 'one way')} color={OK} size={56}>6 twos: 1 way</Chip>
        <Label x={100} y={390} center={false} size={52} color={C.ink} start={wf(scene, 3, 'five twos')}><span style={{ color: TWO }}>5 twos</span>, <span style={{ color: ONE }}>2 ones</span></Label>
        <Slots x={100} y={500} n={7} sz={90} start={wf(scene, 3, 'seven spots')} rings={[{ idx: [1, 4], from: wf(scene, 3, 'pick two'), to: INF, color: AMB }]} />
        <Label x={100} y={620} center={false} size={52} start={wf(scene, 3, 'seven spots')}>7 spots for the 2 ones</Label>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={100} y={270} size={80} parts={[[T`7 \times 6 =`, wf(scene, 4, 'seven times six')], [T`\;42`, wf(scene, 4, 'forty-two')]]} />
        <Slots x={100} y={450} n={7} sz={80} start={tw} fill={{ 1: [ONE, 'a', tw + 4], 4: [ONE, 'b', tw + 12] }} />
        <Slots x={100} y={590} n={7} sz={80} start={tw + 20} fill={{ 1: [ONE, 'b', tw + 24], 4: [ONE, 'a', tw + 32] }} />
        <Label x={760} y={525} center={false} size={60} color={AMB} start={tw + 34}>same climb!</Label>
        <EqSplit x={1080} y={270} size={80} parts={[[T`42 \div 2 =`, wf(scene, 4, 'halve')], [T`\;21`, wf(scene, 4, 'twenty-one')]]} lastColor={OK} />
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={100} y={360} size={96} parts={[[T`1 + 21 =`, wf(scene, 5, 'one plus')], [T`\;22`, wf(scene, 5, 'twenty-two')]]} lastColor={OK} />
      </Win>
      <Win from={L6}>
        <Chip x={960} y={330} center start={wf(scene, 6, 'when would')} color={TWO} size={64}>When to use it</Chip>
        <Chip x={960} y={460} center start={wf(scene, 6, 'tall')} color={ONE} soft size={56}>tall staircases</Chip>
        <Chip x={960} y={570} center start={wf(scene, 6, 'slow')} color={ONE} soft size={56}>trading one by one is slow</Chip>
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
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4);
  const sixT = wf(scene, 0, 'six twos');
  const nm = wf(scene, 1, 'number of moves');
  const bs = wf(scene, 3, 'only seven');
  return (
    <>
      <Win from={0} to={L1}>
        <Card x={100} y={170} w={1720} h={640} start={0} />
        <Head letter="B" value="21" start={wf(scene, 0, 'choice b')} />
        <Label x={160} y={330} center={false} size={56} color={RED} start={wf(scene, 0, 'leaves out')}>21 = case two only</Label>
        <MStrip x={160} y={450} kinds={[2, 2, 2, 2, 2, 2]} start={wf(scene, 0, 'only of two-steps')} />
        <Label x={160} y={560} center={false} size={56} start={sixT}><span style={{ color: TWO }}>6 twos</span>, <span style={{ color: ONE }}>0 ones</span></Label>
        <Chip x={160} y={660} start={wf(scene, 0, 'counts too')} color={OK} size={60}>+ 1 way ✓</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <Card x={100} y={170} w={1720} h={640} start={L1} />
        <Head letter="A" value="7" start={wf(scene, 1, 'choice a')} />
        <MStrip x={160} y={470} kinds={[2, 2, 2, 2, 2, 1, 1]} start={nm - 4} nums={Array.from({ length: 7 }, (_, i) => nm + i * 3)} />
        <Label x={160} y={330} center={false} size={56} color={RED} start={nm}>7 = moves, not orders</Label>
        <Chip x={160} y={640} start={wf(scene, 1, 'number of orders')} color={ONE} soft size={56}>orders ≠ moves</Chip>
      </Win>
      <Win from={L2} to={L4}>
        <Card x={100} y={170} w={1720} h={640} start={L2} />
        <Head letter="D" value="28" start={wf(scene, 2, 'choice d')} />
        <Slots x={160} y={480} n={8} sz={80} start={wf(scene, 2, 'eight spots')} x10={bs} />
        <Label x={900} y={490} center={false} size={56} color={RED} start={wf(scene, 2, 'eight spots')}>8 spots?</Label>
        <Strike x={890} y={524} w={250} start={bs} />
        <EqSplit x={160} y={330} size={72} parts={[[T`(8 \times 7) \div 2`, wf(scene, 3, 'eight times seven')], [T`= 28`, wf(scene, 3, 'twenty-eight')]]} />
        <Label x={160} y={640} center={false} size={56} color={C.ink} start={bs}><span style={{ color: TWO }}>5 twos</span> + <span style={{ color: ONE }}>2 ones</span> = 7 moves</Label>
      </Win>
      <Win from={L4}>
        <Card x={100} y={170} w={1720} h={640} start={L4} />
        <Head letter="E" value="29" start={wf(scene, 4, 'choice e')} />
        <Label x={160} y={330} center={false} size={56} color={RED} start={wf(scene, 4, 'same slip')}>28 comes from the 8-spot slip</Label>
        <EqSplit x={160} y={450} size={80} parts={[[T`28`, wf(scene, 4, 'same slip')], [T`{} + 1`, wf(scene, 4, 'all-twos')], [T`= 29`, wf(scene, 4, 'all-twos', 0, 14)]]} lastColor={RED} />
        <MStrip x={160} y={620} kinds={[2, 2, 2, 2, 2, 2]} start={wf(scene, 4, 'all-twos')} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; l2?: number }> = ({ x, y, w, sz, l2 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Now Max climbs 10 steps. Each move, he goes up 1 step or 2 steps.
      <span style={{ opacity: ease(f, l2, 10) }}> In how many of his ways does he make more 2-step moves than 1-step moves?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Chip x={60} y={175} start={0} color={ONE} size={56}>Your turn!</Chip>
      <Stairs n={10} {...stairsSmall(1)} />
      <VCard x={640} y={190} w={1220} sz={50} l2={L2} />
      <Chip x={640} y={560} start={wf(scene, 0, 'ten steps')} color={TWO} soft size={52}>10 steps, 1 or 2 per move</Chip>
      <Chip x={640} y={680} start={wf(scene, 1, 'more two-step')} color={ONE} soft size={52}>more 2s than 1s?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={ONE} size={56}>Your turn!</Chip>
    <VCard x={60} y={290} w={1160} sz={48} />
    <Stairs n={10} s={0.4} tx={60} ty={502} token={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const five = wf(scene, 0, 'five two-steps'), one = wf(scene, 0, 'one way');
  const sp1 = wf(scene, 1, 'two one-steps'), four = wf(scene, 1, 'four twos'), two = wf(scene, 1, 'two ones'), six = wf(scene, 1, 'six moves');
  const three = wf(scene, 3, 'three twos'), four2 = wf(scene, 3, 'four ones'), ahead = wf(scene, 3, 'ones are ahead');
  return (
    <>
      <TableBox start={0} end={L4} />
      <Cell k={0} col={0} start={five} end={L4}>5</Cell>
      <Cell k={0} col={1} start={one} end={L4}>0</Cell>
      <Cell k={0} col={2} start={one + 6} end={L4} color={OK}>✓</Cell>
      <Cell k={1} col={0} start={four} end={L4}>4</Cell>
      <Cell k={1} col={1} start={two} end={L4}>2</Cell>
      <Cell k={1} col={2} start={six} end={L4} color={OK}>✓</Cell>
      <Cell k={2} col={0} start={three} end={L4}>3</Cell>
      <Cell k={2} col={1} start={four2} end={L4}>4</Cell>
      <Cell k={2} col={2} start={ahead} end={L4} color={RED}>✗</Cell>
      <Win from={0} to={L1}>
        <MStrip x={100} y={360} kinds={[2, 2, 2, 2, 2]} starts={Array.from({ length: 5 }, (_, i) => five + i * 4)} />
        <Chip x={100} y={480} start={one} color={OK} size={72}>1 way</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <MStrip x={100} y={360} kinds={[2, 2, 2, 2, 1, 1]} starts={[null, null, null, null, sp1, sp1 + 4]} hot={[4, 5]} />
        <Chip x={100} y={480} start={six} color={ONE} soft size={56}>6 moves</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Slots x={100} y={330} n={6} sz={90} start={L2} rings={[{ idx: [1, 4], from: wf(scene, 2, 'pick two'), to: INF, color: AMB }]} />
        <Label x={100} y={450} center={false} size={52} start={wf(scene, 2, 'out of six')}>6 spots for the 2 ones</Label>
        <Chip x={620} y={600} start={wf(scene, 2, 'fifteen ways')} color={OK} size={64}>15 ways</Chip>
        <EqSplit x={100} y={560} size={80} parts={[[T`\dfrac{6 \times 5}{2}`, wf(scene, 2, 'six times five')], [T`= 15`, wf(scene, 2, 'fifteen')]]} lastColor={OK} />
      </Win>
      <Win from={L3} to={L4}>
        <MStrip x={100} y={360} kinds={[2, 2, 2, 1, 1, 1, 1]} starts={[null, null, null, wf(scene, 3, 'three twos'), wf(scene, 3, 'three twos') + 3, wf(scene, 3, 'three twos') + 6, wf(scene, 3, 'three twos') + 9]} hot={[3, 4, 5, 6]} />
        <Label x={100} y={480} center={false} size={56} color={RED} start={ahead}>ones lead: stop</Label>
        <Chip x={100} y={620} start={L3} color={OK} soft size={48}>4 twos, 2 ones: 15 ways</Chip>
      </Win>
      <Win from={L4}>
        <EqSplit x={100} y={360} size={96} parts={[[T`1 + 15 =`, wf(scene, 4, 'one plus')], [T`\;16`, wf(scene, 5, 'sixteen')]]} lastColor={OK} />
        <Label x={1500} y={600} size={64} color={OK} start={end}>ways</Label>
        <Confetti x={1500} y={400} start={end} seed={11} />
        <Badge x={1500} y={400} value="16" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Label x={960} y={260} start={wf(scene, 0, 'the condition')} end={L1} size={80} weight={900} color={TWO}>condition → cases</Label>
      <Label x={960} y={400} start={wf(scene, 0, 'which numbers')} end={L1} size={60} weight={800} color={C.muted}>which numbers of 2s fit?</Label>
      <Label x={960} y={240} start={wf(scene, 1, 'count the orders')} end={L2} size={70} weight={900} color={ONE}>count the orders in each case</Label>
      <Win from={wf(scene, 1, 'zero one-steps')} to={L2}>
        <MStrip x={624} y={420} kinds={[2, 2, 2, 2, 2, 2]} start={wf(scene, 1, 'zero one-steps')} />
        <Label x={960} y={530} size={56} color={AMB} start={wf(scene, 1, 'zero one-steps')}>don't forget the 0-ones case</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Mind your step!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cases': Cases,
  'sol1-six': Six,
  'sol1-five': Five,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the staircase with Max, a tug-of-war between a 2-tile and a 1-tile. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Big Moves', <span key="u" style={{ color: RED }}>Win?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Stairs x0={50} y0={530} sw={48} sh={40} pos={3} arcs={[[0, 2, TWO, -100], [2, 3, ONE, -100]]} />
      <div style={{ position: 'absolute', left: 10, top: 40, display: 'flex', alignItems: 'center' }}>
        <div style={{ width: 130, height: 100, borderRadius: 16, background: TWO, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
        <div style={{ width: 70, height: 12, background: AMB }} />
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: RED, margin: '0 -2px' }} />
        <div style={{ width: 70, height: 12, background: AMB }} />
        <div style={{ width: 85, height: 100, borderRadius: 16, background: ONE, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
