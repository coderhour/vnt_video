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

export const SLUG = '2026-12-24-nia-one-or-three-steps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ONE = C.primary; // small move (1 step) = green-teal
const TWO = C.violet; // giant move (3 steps, 4 in the variant) = violet
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const MUTE = '#6b7385';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).map((t) => t.replace(/[^\w'-]/g, '')).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). Throws when the phrase isn't spoken. */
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
    let found = false;
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

// ---------- the staircase: step numbers inside the steps, count badges (pills) above them ----------
type Arc = [number, number, string, number, number?]; // from step, to step, color, start frame, end frame
type Kind = 'n' | 'ok' | 'bad';
type Bdg = { k: number; v: string; start: number; kind?: Kind; alt?: [Kind, number] };
const PILL: Record<Kind, [string, string, string]> = { n: ['#fff', '#8b93a8', C.ink], ok: [OK, OK, '#fff'], bad: ['#fdecec', RED, RED] };

const Stairs: React.FC<{
  n?: number; x0?: number; y0?: number; sw?: number; sh?: number; nums?: boolean; empties?: number; badges?: Bdg[]; arcs?: Arc[];
  ay?: number; ah?: number; aw?: number; ghost?: [number, number]; hl?: [number, string, number, number?][]; token?: number;
}> = ({ n = 10, x0 = 140, y0 = 820, sw = 78, sh = 52, nums = false, empties, badges = [], arcs = [], ay = 80, ah = 150, aw = 9, ghost, hl = [], token }) => {
  const f = useCurrentFrame();
  const fl = sw * 1.4;
  const top = (k: number) => y0 - k * sh;
  const cx = (k: number) => (k === 0 ? x0 - fl / 2 : x0 + (k - 0.5) * sw);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={x0 - fl} y1={y0} x2={x0} y2={y0} stroke="#cfd4e2" strokeWidth={6} strokeLinecap="round" />
        {Array.from({ length: n }, (_, k) => (
          <rect key={k} x={x0 + k * sw} y={top(k + 1)} width={sw} height={(k + 1) * sh} fill="#e8eaf1" stroke="#cfd4e2" strokeWidth={3} />
        ))}
        {ghost && f >= ghost[1] && (
          <rect x={x0 + (ghost[0] - 1) * sw} y={top(ghost[0])} width={sw} height={ghost[0] * sh} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="12 10" opacity={ease(f, ghost[1], 10)} />
        )}
        {hl.map(([k, col, st, en = INF], i) => f >= st && f < en && (
          <rect key={i} x={x0 + (k - 1) * sw} y={top(k)} width={sw} height={k * sh} fill="none" stroke={col} strokeWidth={7} opacity={ease(f, st, 8)} />
        ))}
        {nums && Array.from({ length: n }, (_, k) => (
          <text key={k} x={x0 + k * sw + sw / 2} y={top(k + 1) + 40} fontSize={48} fontWeight={800} fill={MUTE} textAnchor="middle">{k + 1}</text>
        ))}
        {ghost && nums && f >= ghost[1] && (
          <text x={x0 + (ghost[0] - 1) * sw + sw / 2} y={top(ghost[0]) + 40} fontSize={48} fontWeight={800} fill={RED} textAnchor="middle" opacity={ease(f, ghost[1], 10)}>{ghost[0]}</text>
        )}
        {empties !== undefined && Array.from({ length: n + 1 }, (_, k) => {
          const b = badges.find((q) => q.k === k);
          if ((b && f >= b.start) || f < empties + k * 3) return null;
          const w = k === 0 ? 60 : sw - 8;
          return <rect key={`e${k}`} x={cx(k) - w / 2} y={top(k) - 66} width={w} height={52} rx={26} fill="none" stroke="#cfd4e2" strokeWidth={4} strokeDasharray="8 8" opacity={ease(f, empties + k * 3, 8)} />;
        })}
        {badges.map((b) => {
          if (f < b.start) return null;
          const kind: Kind = b.alt && f >= b.alt[1] ? b.alt[0] : b.kind ?? 'n';
          const [bg, bd, tx] = PILL[kind];
          const w = b.v.length === 1 ? 60 : sw - 8;
          return (
            <g key={b.k} transform={`translate(${cx(b.k)} ${top(b.k) - 40}) scale(${Math.min(1.1, pop(f, b.start))})`}>
              <rect x={-w / 2} y={-26} width={w} height={52} rx={26} fill={bg} stroke={bd} strokeWidth={4} />
              <text y={17} fontSize={48} fontWeight={900} fill={tx} textAnchor="middle">{b.v}</text>
            </g>
          );
        })}
        {arcs.map(([a, b, col, st, en], i) => {
          if (f < st || (en !== undefined && f >= en)) return null;
          const A = { x: cx(a), y: top(a) - ay }, B = { x: cx(b), y: top(b) - ay };
          return (
            <path key={i} d={`M ${A.x} ${A.y} Q ${(A.x + B.x) / 2} ${Math.min(A.y, B.y) - ah} ${B.x} ${B.y}`} fill="none" stroke={col} strokeWidth={aw} strokeLinecap="round"
              strokeDasharray="1" pathLength={1} strokeDashoffset={1 - ease(f, st, 14)} opacity={en === undefined ? 1 : 1 - ease(f, en - 8, 8)} />
          );
        })}
        {token !== undefined && (
          <g transform={`translate(${cx(token)} ${top(token) - 40})`}>
            <circle r={36} fill="#fff" stroke={TWO} strokeWidth={7} />
            <text y={17} fontSize={48} fontWeight={900} fill={TWO} textAnchor="middle">N</text>
          </g>
        )}
      </svg>
    </div>
  );
};
/** The small staircase of the question / asked / pause scenes (bottom left, under the choices). */
const SmallStairs: React.FC<{ n?: number; arcs?: Arc[] }> = ({ n = 10, arcs }) => (
  <Stairs n={n} x0={130} y0={840} sw={50} sh={24} ay={18} ah={56} aw={6} arcs={arcs} />
);

// ---------- move strips: a row of tiles, small = 1 wide, giant = k wide ----------
const U = 56, TH = 72;
const MStrip: React.FC<{ x: number; y: number; kinds: number[]; start?: number; end?: number; starts?: (number | null)[] }> = ({
  x, y, kinds, start = 0, end = INF, starts,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let cx = 0;
  const g = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: g }}>
      {kinds.map((k, i) => {
        const left = cx;
        cx += k * U;
        const s = starts?.[i];
        if (s != null && f < s) return null;
        const sc = s != null ? Math.min(1.08, pop(f, s)) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x + left, top: y, width: k * U, height: TH, boxSizing: 'border-box', background: k === 1 ? ONE : TWO, border: `3px solid ${C.bg}`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 3px 8px rgba(30,40,80,0.14)' }}>
            {k}
          </div>
        );
      })}
    </div>
  );
};

// ---------- a row of numbered slots with marks hopping through them ----------
type SMark = { i: number; v: string; col: string; start: number; end?: number; hide?: boolean; still?: boolean };
const SlotRow: React.FC<{ x: number; y: number; n: number; sz?: number; nums?: number; start?: number; marks?: SMark[] }> = ({ x, y, n, sz = 80, nums, start = 0, marks = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const gap = 8;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x + i * (sz + gap), top: y, width: sz, height: sz, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: '5px solid #cfd4e2' }} />
          {nums !== undefined && f >= nums + i * 3 && (
            <div style={{ position: 'absolute', left: x + i * (sz + gap), top: y - 62, width: sz, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUTE, opacity: ease(f, nums + i * 3, 8) }}>{i + 1}</div>
          )}
        </div>
      ))}
      {marks.map((m, j) => {
        if (f < m.start) return null;
        const ghost = m.end !== undefined && f >= m.end;
        if (ghost && m.hide) return null;
        return (
          <div key={j} style={{ position: 'absolute', left: x + m.i * (sz + gap), top: y, width: sz, height: sz, boxSizing: 'border-box', borderRadius: 18, background: m.col, border: `5px solid ${m.col}`, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ghost ? 0.22 : 1, transform: `scale(${m.still ? 1 : Math.min(1.1, pop(f, m.start))})` }}>{m.v}</div>
        );
      })}
    </div>
  );
};
/** Marks for one tile hopping through slots `idx` (one per `gap` frames from `t0`); earlier hops stay as faint ghosts. */
const hops = (idx: number[], t0: number, v: string, col: string, gap = 7): SMark[] =>
  idx.map((i, k) => ({ i, v, col, start: t0 + k * gap, end: k < idx.length - 1 ? t0 + (k + 1) * gap : undefined }));

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 170, w = 1190, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Nia climbs a staircase with {mk(m1, '10 steps')}. Each move takes her up {mk(m2, 'exactly 1 step or exactly 3 steps')}. {mk(m3, 'In how many different ways')} can she reach the top?
    </div>
  );
};
const CHOICES = ['13', '19', '24', '28', '41'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 48, gap = 22, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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
const RX = 1280; // right column of the question / asked / pause layout

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tS = wf(scene, 0, 'small'), tG = wf(scene, 0, 'giant'), tQ = wf(scene, 0, 'how many');
  return (
    <>
      <Stairs nums ay={24} arcs={[[0, 1, ONE, tS], [1, 4, TWO, tG]]} />
      <Chip x={990} y={330} start={tS} color={ONE} size={64}>small move</Chip>
      <Chip x={990} y={450} start={tG} color={TWO} size={64}>giant move</Chip>
      <Chip x={990} y={570} start={tQ} color={C.ink} soft size={64}>? ways</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 4, 'thirteen nineteen twenty-four twenty-eight forty-one');
  const tOne = wf(scene, 2, 'one step'), tThree = wf(scene, 2, 'three steps'), tQ = wf(scene, 3, 'how many');
  return (
    <>
      <QCard m1={wf(scene, 1, 'ten steps')} m2={wf(scene, 2, 'exactly one step')} m3={tQ} />
      <ChoiceRow x={60} y={490} pulses={pulses} />
      <SmallStairs arcs={[[0, 1, ONE, tOne], [1, 4, TWO, tThree]]} />
      <Chip x={RX} y={250} start={tOne} color={ONE} soft size={52}>up 1: small move</Chip>
      <Chip x={RX} y={360} start={tThree} color={TWO} soft size={52}>up 3: giant move</Chip>
      <Chip x={RX} y={470} start={tQ} color={C.ink} soft size={52}>how many ways?</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const ts = sq(scene, 0, 'three three three one', 'like');
  const [o1, o2] = [wf(scene, 1, 'one then three'), wf(scene, 1, 'three then one')];
  return (
    <>
      <QCard />
      <ChoiceRow x={60} y={490} />
      <SmallStairs arcs={[[0, 3, TWO, ts[0], L2], [3, 6, TWO, ts[1], L2], [6, 9, TWO, ts[2], L2], [9, 10, ONE, ts[3], L2]]} />
      <Win from={0} to={L2}>
        <MStrip x={RX} y={250} kinds={[3, 3, 3, 1]} starts={ts} />
        <EqSplit x={RX} y={380} size={60} parts={[[T`3`, ts[0]], [T`+\,3`, ts[1]], [T`+\,3`, ts[2]], [T`+\,1`, ts[3]], [T`=\,10`, ts[3] + 12]]} />
      </Win>
      <Win from={L2}>
        <MStrip x={RX} y={230} kinds={[1, 3]} start={o1 - 6} />
        <Label x={RX} y={310} size={80} color={RED} start={wf(scene, 1, 'different')}>≠</Label>
        <MStrip x={RX} y={420} kinds={[3, 1]} start={o2 - 6} />
        <Chip x={RX} y={540} start={wf(scene, 1, 'order matters')} color={TWO} soft size={52}>order matters</Chip>
        <div style={{ position: 'absolute', left: RX, top: 680, width: 112, height: TH, boxSizing: 'border-box', borderRadius: 12, background: '#b8bfd0', color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 1, 'moves two'), 8) }}>2</div>
        <Strike x={RX - 10} y={712} w={132} start={wf(scene, 1, 'two steps')} />
        <Label x={RX + 140} y={682} size={52} color={RED} start={wf(scene, 1, 'two steps')}>not allowed</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={60} y={490} />
    <SmallStairs arcs={[[0, 1, ONE, 0], [1, 4, TWO, 0]]} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: a number on every step ----------
const Rule: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const e = wf(scene, 0, 'each step');
  const t1 = wf(scene, 1, 'one step below'), t3 = wf(scene, 1, 'three steps below');
  return (
    <>
      <Stairs nums empties={e} hl={[[7, AMB, t1 - 10]]} arcs={[[6, 7, ONE, t1], [4, 7, TWO, t3]]} />
      <Label x={980} y={300} w={880} size={56} start={wf(scene, 0, 'how many ways')} end={at(scene, 1)}>how many ways to reach each step?</Label>
      <Label x={980} y={230} size={56} start={L2}>each number =</Label>
      <Chip x={980} y={340} start={t1} color={ONE} soft size={56}>1 step below</Chip>
      <Label x={980} y={460} size={72} weight={900} start={wf(scene, 2, 'plus')}>+</Label>
      <Chip x={980} y={570} start={t3} color={TWO} soft size={56}>3 steps below</Chip>
    </>
  );
};

// ---------- solution 1: fill the steps ----------
const Fill: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t28 = sq(scene, 7, 'twenty-eight')[0];
  const end = lineEnd(scene, 7);
  const ab = sq(scene, 1, 'get one', undefined);
  const tAB = ab[1];
  const r2 = sq(scene, 2, 'one one two', 'floor');
  const r3a = sq(scene, 3, 'two one three', 'step four'), r3b = sq(scene, 3, 'three one four', 'step five');
  const r4a = sq(scene, 4, 'four two six', 'step six'), r4b = sq(scene, 4, 'six three nine', 'step seven');
  const r5a = sq(scene, 5, 'nine four thirteen', 'step eight'), r5b = sq(scene, 5, 'thirteen six nineteen', 'step nine');
  const r6 = sq(scene, 6, 'nineteen nine is', 'seven');
  const badges: Bdg[] = [
    { k: 0, v: '1', start: sq(scene, 0, 'floor one')[1] },
    { k: 1, v: '1', start: tAB }, { k: 2, v: '1', start: tAB + 8 },
    { k: 3, v: '2', start: r2[2] },
    { k: 4, v: '3', start: r3a[2] }, { k: 5, v: '4', start: r3b[2] },
    { k: 6, v: '6', start: r4a[2] }, { k: 7, v: '9', start: r4b[2] },
    { k: 8, v: '13', start: r5a[2] }, { k: 9, v: '19', start: r5b[2] },
    { k: 10, v: '28', start: t28, kind: 'ok' },
  ];
  const row = (y: number, a: string, b: string, c: string, t: number[]) => (
    <EqSplit x={1000} y={y} size={72} parts={[[a, t[0]], [`+\\,${b}`, t[1]], [`=\\,${c}`, t[2]]]} />
  );
  /** Where step k's sum comes from: 1 below (green), 3 below (violet). */
  const from = (k: number, a: number, b: number, end: number): Arc[] => [[k - 1, k, ONE, a, end], [k - 3, k, TWO, b, end]];
  return (
    <>
      <Stairs nums empties={-60} badges={badges} hl={[[10, AMB, L(6), t28]]} arcs={[
        ...from(3, wf(scene, 2, 'step two'), wf(scene, 2, 'floor'), L(3)),
        ...from(4, r3a[0], r3a[1], r3b[0]), ...from(5, r3b[0], r3b[1], L(4)),
        ...from(6, r4a[0], r4a[1], r4b[0]), ...from(7, r4b[0], r4b[1], L(5)),
        ...from(8, r5a[0], r5a[1], r5b[0]), ...from(9, r5b[0], r5b[1], L(6)),
        [0, 1, ONE, sq(scene, 1, 'one two')[0], L(2)], [1, 2, ONE, sq(scene, 1, 'one two')[1], L(2)],
        [9, 10, ONE, wf(scene, 6, 'step nine')], [7, 10, TWO, wf(scene, 6, 'step seven')],
      ]} />
      <Win from={0} to={L(1)}>
        <Label x={1000} y={300} size={56} start={wf(scene, 0, 'stand still')}>just stand still</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={1000} y={300} size={56} start={wf(scene, 1, 'only small')} color={ONE}>only small moves</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>{row(260, '1', '1', '2', r2)}</Win>
      <Win from={L(3)} to={L(4)}>{row(230, '2', '1', '3', r3a)}{row(350, '3', '1', '4', r3b)}</Win>
      <Win from={L(4)} to={L(5)}>{row(230, '4', '2', '6', r4a)}{row(350, '6', '3', '9', r4b)}</Win>
      <Win from={L(5)} to={L(6)}>{row(230, '9', '4', '13', r5a)}{row(350, '13', '6', '19', r5b)}</Win>
      <EqSplit x={1000} y={260} size={84} end={t28} parts={[[T`19`, r6[0]], [T`+\,9`, r6[1]], [T`=\,?`, r6[2]]]} />
      <EqSplit x={1000} y={260} size={84} lastColor={OK} parts={[[T`19`, t28 - 8], [T`+\,9`, t28 - 8], [T`=\,28`, t28]]} />
      <ChoiceRow x={950} y={700} gap={12} greenAt={t28} />
      <Confetti x={1500} y={545} start={end} seed={7} />
      <Badge x={1500} y={545} value="28" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by giant moves ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const GX = 1130, MX = 1400, WX = 1700;
  const RY = (k: number) => 290 + k * 95;
  const cell = (x: number, k: number, v: string, col: string, t: number, big = 64) => (
    <Label key={`${x}${k}`} x={x} y={RY(k)} center size={big} weight={900} color={col} start={t}>{v}</Label>
  );
  const small10 = Array.from({ length: 10 }, (_, i) => wf(scene, 1, 'ten small') + i * 3);
  const t2g = wf(scene, 2, 'one giant'), t2s = wf(scene, 2, 'seven small');
  const hop8 = wf(scene, 3, 'any of those');
  const t4g = wf(scene, 4, 'two giant'), t4s = wf(scene, 4, 'four small');
  const mv1 = wf(scene, 5, 'move one'), pl5 = wf(scene, 5, 'five places');
  const mv2 = wf(scene, 6, 'move two'), pl4 = wf(scene, 6, 'four places');
  const f6 = sq(scene, 6, 'four three two one fifteen', 'move two');
  const t7g = wf(scene, 7, 'three giant'), t7s = wf(scene, 7, 'plus one small');
  const any4 = sq(scene, 7, 'any of the four');
  const f8 = sq(scene, 8, 'one eight fifteen four twenty-eight', 'add');
  return (
    <>
      {/* table */}
      <Card x={940} y={165} w={940} h={620} start={wf(scene, 0, 'giant moves')} color={C.line} />
      <Label x={GX} y={190} center size={48} weight={900} color={TWO} start={wf(scene, 0, 'giant moves')}>giants</Label>
      <Label x={MX} y={190} center size={48} weight={900} color={ONE} start={wf(scene, 0, 'giant moves')}>moves</Label>
      <Label x={WX} y={190} center size={48} weight={900} start={wf(scene, 0, 'giant moves')}>ways</Label>
      {cell(GX, 0, '0', TWO, wf(scene, 1, 'no giant'))}{cell(MX, 0, '10', ONE, wf(scene, 1, 'ten small'))}{cell(WX, 0, '1', C.ink, wf(scene, 1, 'one way'))}
      {cell(GX, 1, '1', TWO, t2g)}{cell(MX, 1, '8', ONE, wf(scene, 2, "that's eight", 1))}{cell(WX, 1, '8', C.ink, wf(scene, 3, 'eight ways'))}
      {cell(GX, 2, '2', TWO, t4g)}{cell(MX, 2, '6', ONE, wf(scene, 4, "that's six", 1))}{cell(WX, 2, '15', C.ink, wf(scene, 6, 'fifteen ways'))}
      {cell(GX, 3, '3', TWO, t7g)}{cell(MX, 3, '4', ONE, any4[3])}{cell(WX, 3, '4', C.ink, wf(scene, 7, 'four ways'))}
      <Label x={GX} y={RY(4) + 10} center size={48} weight={900} color={MUTE} start={f8[4]}>total</Label>
      <Label x={WX} y={RY(4)} center size={64} weight={900} color={OK} start={f8[4]}>28</Label>

      {/* left: the picture for each line */}
      <Win from={L(1)} to={L(2)}>
        <MStrip x={90} y={300} kinds={Array(10).fill(1)} starts={small10} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={90} y={210} size={52} start={t2g}><span style={{ color: TWO }}>1 giant</span> + <span style={{ color: ONE }}>7 small</span></Label>
        <MStrip x={90} y={300} kinds={[3, 1, 1, 1, 1, 1, 1, 1]} starts={[t2g, ...Array.from({ length: 7 }, (_, i) => t2s + i * 4)]} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <SlotRow x={90} y={330} n={8} nums={hop8} marks={hops([0, 1, 2, 3, 4, 5, 6, 7], hop8, '3', TWO, 8)} />
        <Label x={90} y={470} size={52} color={TWO} start={hop8}>the giant can be in any slot</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Label x={90} y={210} size={52} start={t4g}><span style={{ color: TWO }}>2 giants</span> + <span style={{ color: ONE }}>4 small</span></Label>
        <MStrip x={90} y={300} kinds={[3, 3, 1, 1, 1, 1]} starts={[t4g, t4g + 8, ...Array.from({ length: 4 }, (_, i) => t4s + i * 4)]} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <SlotRow x={90} y={330} n={6} nums={L(5) + 4} marks={[{ i: 0, v: '3', col: TWO, start: mv1 }, ...hops([1, 2, 3, 4, 5], pl5, '3', AMB, 8)]} />
        <EqSplit x={90} y={500} size={96} parts={[[T`5`, pl5]]} />
      </Win>
      <Win from={L(6)} to={L(7)}>
        <SlotRow x={90} y={330} n={6} nums={L(6) + 4} marks={[{ i: 0, v: '3', col: TWO, start: L(6) + 6, end: mv2 }, { i: 1, v: '3', col: TWO, start: mv2 }, ...hops([2, 3, 4, 5], pl4, '3', AMB, 8)]} />
        <EqSplit x={90} y={480} size={64} lastColor={OK} parts={[[T`5`, L(6) + 10], [T`+\,4`, f6[0]], [T`+\,3`, f6[1]], [T`+\,2`, f6[2]], [T`+\,1`, f6[3]], [T`=\,15`, f6[4]]]} />
      </Win>
      <Win from={L(7)} to={L(8)}>
        <Label x={90} y={185} size={52} start={t7g}><span style={{ color: TWO }}>3 giants</span> + <span style={{ color: ONE }}>1 small</span></Label>
        <SlotRow x={90} y={330} n={4} sz={100} nums={t7g} marks={[
          ...[0, 1, 2].map((i) => ({ i, v: '3', col: TWO, start: t7g + 4 + i * 4, end: any4[0], hide: true })),
          { i: 3, v: '1', col: ONE, start: Math.max(t7s, t7g + 16), end: any4[0], hide: true },
          ...[0, 1, 2, 3].flatMap((p) => [0, 1, 2, 3].map((i): SMark => ({ i, v: i === p ? '1' : '3', col: i === p ? ONE : TWO, start: any4[0] + p * 14, end: p < 3 ? any4[0] + (p + 1) * 14 : undefined, hide: true, still: true }))),
        ]} />
      </Win>
      <Win from={L(8)} to={L(9)}>
        <MStrip x={90} y={300} kinds={[3, 3, 3, 3]} starts={[0, 6, 12, 18].map((d) => wf(scene, 8, 'four giant') + d)} />
        <Label x={90} y={410} size={56} color={RED} start={wf(scene, 8, 'too far')}>too far: past the top!</Label>
        <EqSplit x={90} y={540} size={72} lastColor={OK} parts={[[T`1`, f8[0]], [T`+\,8`, f8[1]], [T`+\,15`, f8[2]], [T`+\,4`, f8[3]], [T`=\,28`, f8[4]]]} />
      </Win>
      <Win from={L(9)}>
        <Chip x={90} y={300} start={wf(scene, 9, 'when would')} color={TWO} size={64}>When to use it</Chip>
        <Chip x={90} y={430} start={wf(scene, 9, 'only a few')} color={ONE} soft size={56}>only a few giant moves fit</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; value: string; start: number; x?: number; y?: number }> = ({ letter, value, start, x = 1070, y = 200 }) => (
  <Chip x={x} y={y} start={start} color={RED} size={64}>{letter}  {value}</Chip>
);
const FULL: Bdg[] = [[0, '1'], [1, '1'], [2, '1'], [3, '2'], [4, '3'], [5, '4'], [6, '6'], [7, '9'], [8, '13'], [9, '19'], [10, '28']].map(([k, v], i) => ({ k: k as number, v: v as string, start: 4 + i * 2 }));
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t19 = wf(scene, 0, 'nineteen'), t13 = wf(scene, 1, 'thirteen'), t41 = wf(scene, 2, 'forty-one');
  const badges = FULL.map((b) => (b.k === 9 ? { ...b, alt: ['bad', t19] as [Kind, number] } : b.k === 8 ? { ...b, alt: ['bad', t13] as [Kind, number] } : b))
    .concat([{ k: 11, v: '41', start: t41, kind: 'bad' }]);
  const f2 = sq(scene, 2, 'twenty-eight thirteen eleven');
  const r = sq(scene, 4, 'one eight fifteen twenty-four four');
  return (
    <>
      <Win from={0} to={L(3)}>
        <Stairs n={10} nums badges={badges} ghost={[11, t41]}
          arcs={[[9, 10, ONE, wf(scene, 0, 'one more step'), L(1)]]} />
      </Win>
      {/* B: 19 */}
      <Win from={0} to={L(1)}>
        <Card x={1020} y={170} w={860} h={460} start={0} />
        <Head letter="B" value="19" start={t19} />
        <Label x={1070} y={330} size={52} start={t19}>19 = ways to reach step 9</Label>
        <Label x={1070} y={440} size={56} color={ONE} start={wf(scene, 0, 'one more step')}>one more step to go!</Label>
        <Strike x={1060} y={242} w={215} color={C.ink} start={wf(scene, 0, 'one more step')} />
      </Win>
      {/* A: 13 */}
      <Win from={L(1)} to={L(2)}>
        <Card x={1020} y={170} w={860} h={460} start={L(1)} />
        <Head letter="A" value="13" start={t13} />
        <Label x={1070} y={330} size={52} start={t13}>13 = ways to reach step 8</Label>
        <Label x={1070} y={440} size={56} color={RED} start={wf(scene, 1, 'two steps')}>2 steps too early</Label>
        <Strike x={1060} y={242} w={215} color={C.ink} start={wf(scene, 1, 'two steps')} />
      </Win>
      {/* E: 41 */}
      <Win from={L(2)} to={L(3)}>
        <Card x={1020} y={170} w={860} h={560} start={L(2)} />
        <Head letter="E" value="41" start={t41} />
        <Label x={1070} y={330} size={52} color={RED} start={wf(scene, 2, 'one step too')}>1 step too far</Label>
        <EqSplit x={1070} y={440} size={72} parts={[[T`28`, f2[0]], [T`+\,13`, f2[1]], [T`=\,41`, f2[1] + 10]]} />
        <Label x={1070} y={560} w={780} size={52} color={MUTE} start={wf(scene, 2, 'the number for')}>that is the number for step 11</Label>
        <Strike x={1060} y={242} w={215} color={C.ink} start={wf(scene, 2, 'one step too')} />
      </Win>
      {/* C: 24 */}
      <Win from={L(3)}>
        <Card x={100} y={170} w={1720} h={640} start={L(3)} />
        <Head letter="C" value="24" start={wf(scene, 3, 'twenty-four')} x={140} />
        <Label x={160} y={340} size={56} color={TWO} start={wf(scene, 3, 'sorted by giant')} end={r[0]}>sorted by giant moves</Label>
        {[0, 1, 2].map((g) => (
          <Label key={g} x={160} y={340 + g * 90} size={56} weight={900} start={[r[0], r[1], r[2]][g]}>
            <span style={{ color: TWO }}>{['0 giants', '1 giant', '2 giants'][g]}</span>: {['1 way', '8 ways', '15 ways'][g]}
          </Label>
        ))}
        <Label x={160} y={610} size={56} color={RED} start={wf(scene, 3, 'with three')}>3 giant moves: forgotten!</Label>
        <Label x={1000} y={610} size={56} weight={900} color={RED} start={r[4]}>4 ways</Label>
        <EqSplit x={160} y={700} size={64} parts={[[T`1`, r[0]], [T`+\,8`, r[1]], [T`+\,15`, r[2]], [T`=\,24`, wf(scene, 4, 'twenty-four')]]} lastColor={RED} />
        <Strike x={130} y={242} w={215} color={C.ink} start={r[4]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; l2?: number }> = ({ x, y, w, sz, l2 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Now the staircase has 8 steps. Each move takes Nia up exactly 1 step or exactly 4 steps.
      <span style={{ opacity: ease(f, l2, 10) }}> In how many different ways can she reach the top?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const tOne = wf(scene, 0, 'one step'), tFour = wf(scene, 0, 'four steps');
  return (
    <>
      <Chip x={60} y={175} start={0} color={ONE} size={56}>Your turn!</Chip>
      <VCard x={60} y={290} w={1160} sz={48} l2={L2} />
      <SmallStairs n={8} arcs={[[0, 1, ONE, tOne], [1, 5, TWO, tFour]]} />
      <Chip x={RX} y={250} start={wf(scene, 0, 'eight steps')} color={C.ink} soft size={52}>8 steps</Chip>
      <Chip x={RX} y={360} start={tOne} color={ONE} soft size={52}>up 1: small move</Chip>
      <Chip x={RX} y={470} start={tFour} color={TWO} soft size={52}>up 4: giant move</Chip>
      <Chip x={RX} y={580} start={wf(scene, 1, 'how many')} color={C.ink} soft size={52}>how many ways?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={ONE} size={56}>Your turn!</Chip>
    <VCard x={60} y={290} w={1160} sz={48} />
    <SmallStairs n={8} arcs={[[0, 1, ONE, 0], [1, 5, TWO, 0]]} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const a1 = sq(scene, 1, 'get one');
  const r2 = sq(scene, 2, 'one one two', 'four');
  const r2b = sq(scene, 2, 'three four five', 'get');
  const r3 = sq(scene, 3, 'five two is', 'four');
  const t7 = sq(scene, 4, 'seven')[0];
  const badges: Bdg[] = [
    { k: 0, v: '1', start: a1[1] }, { k: 1, v: '1', start: a1[1] + 6 }, { k: 2, v: '1', start: a1[1] + 12 }, { k: 3, v: '1', start: a1[1] + 18 },
    { k: 4, v: '2', start: r2[2] },
    { k: 5, v: '3', start: r2b[0] }, { k: 6, v: '4', start: r2b[1] }, { k: 7, v: '5', start: r2b[2] },
    { k: 8, v: '7', start: t7, kind: 'ok' },
  ];
  return (
    <>
      <Stairs n={8} nums empties={wf(scene, 0, 'this time')} badges={badges} hl={[[7, AMB, wf(scene, 0, 'one step below') - 10, L(1)], [8, AMB, L(3), t7]]} arcs={[
        [6, 7, ONE, wf(scene, 0, 'one step below'), L(1)], [3, 7, TWO, wf(scene, 0, 'four steps below'), L(1)],
        [3, 4, ONE, r2[0], wf(scene, 2, 'then')], [0, 4, TWO, r2[1], wf(scene, 2, 'then')],
        [7, 8, ONE, wf(scene, 3, 'step seven')], [4, 8, TWO, wf(scene, 3, 'step four')],
      ]} />
      <Win from={0} to={L(1)}>
        <Chip x={1000} y={300} start={wf(scene, 0, 'one step below')} color={ONE} soft size={56}>1 step below</Chip>
        <Label x={1000} y={420} size={72} weight={900} start={wf(scene, 0, 'and')}>+</Label>
        <Chip x={1000} y={530} start={wf(scene, 0, 'four steps below')} color={TWO} soft size={56}>4 steps below</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={1000} y={260} size={72} parts={[[T`1`, r2[0]], [T`+\,1`, r2[1]], [T`=\,2`, r2[2]]]} />
      </Win>
      <EqSplit x={1000} y={260} size={84} end={t7} parts={[[T`5`, r3[0]], [T`+\,2`, r3[1]], [T`=\,?`, r3[2]]]} />
      <EqSplit x={1000} y={260} size={84} lastColor={OK} parts={[[T`5`, t7 - 8], [T`+\,2`, t7 - 8], [T`=\,7`, t7]]} />
      <Confetti x={1500} y={520} start={end} seed={11} />
      <Badge x={1500} y={520} value="7" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const t0 = at(scene, 1) + 4;
  const vals = ['1', '1', '1', '2', '3', '4', '6', '9', '13', '19', '28'];
  const badges: Bdg[] = vals.map((v, k) => ({ k, v, start: t0 + k * 5, kind: k === 10 ? 'ok' : 'n' }));
  return (
    <>
      <Stairs nums badges={badges} hl={[[7, AMB, wf(scene, 0, 'last move'), at(scene, 1)]]} arcs={[[6, 7, ONE, wf(scene, 0, 'last move'), at(scene, 1)], [4, 7, TWO, wf(scene, 0, 'last move') + 8, at(scene, 1)]]} />
      <Label x={980} y={300} w={880} size={60} weight={900} start={wf(scene, 0, 'last move')} end={at(scene, 1)}>where did the last move come from?</Label>
      <Chip x={980} y={540} start={wf(scene, 0, 'add')} end={at(scene, 1)} color={TWO} soft size={56}>add the two numbers</Chip>
      <Label x={980} y={300} w={880} size={60} weight={900} start={wf(scene, 1, 'bottom up')} color={ONE}>fill in from the bottom up</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-fill': Fill,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Nia at the foot of the stairs, one short and one long hop. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Small or', <span key="g" style={{ color: TWO }}>Giant</span>, 'Move?']}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Stairs n={10} x0={80} y0={540} sw={54} sh={42} ay={26} ah={90} aw={10} token={0} arcs={[[0, 1, ONE, -100], [0, 3, TWO, -100]]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
