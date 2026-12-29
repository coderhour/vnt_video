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

export const SLUG = '2026-12-24-palindromes-abba-by-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const GT = 'rgba(12, 194, 129, 0.16)';
const VT = 'rgba(123, 97, 255, 0.16)';
const AT = 'rgba(245, 159, 10, 0.20)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
const mkw = (s: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(s, i, p, sk, off, nth);

const W = (t: string) => <span>{t}</span>;
const col = (c: string, t: string) => <span style={{ color: c }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p}) rotate(${rot}deg)`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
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

/** "÷ 3 ✓" pill: green check = divides. */
const DivChip: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; center?: boolean }> = ({ x, y, start, end, size = 56, center }) => (
  <Chip x={x} y={y} start={start} end={end} color={OK} soft size={size} center={center}>÷ 3 ✓</Chip>
);

// ---------- the palindrome tiles: a b b a ----------
const TW = 140, TH = 170, GP = 10;
const ROLE = [
  { bg: GT, bd: GRN },
  { bg: VT, bd: VIO },
  { bg: VT, bd: VIO },
  { bg: GT, bd: GRN },
];
type Seq = [number, string[]][];
const AB = ['a', 'b', 'b', 'a'];
const NUM = ['3', '7', '7', '3'];
const isLetter = (t: string) => /^[ab?]$/.test(t);
const Strip: React.FC<{ seq: Seq; cx: number; y: number; scale?: number; start?: number; end?: number; arcs?: number; mid?: number; swap?: number; box?: number }> = ({
  seq, cx, y, scale = 1, start = 0, end = INF, arcs = INF, mid = 0, swap = INF, box = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W4 = 4 * TW + 3 * GP + mid;
  let k = 0;
  for (let j = 0; j < seq.length; j++) if (seq[j][0] <= f) k = j;
  const cur = seq[k][1];
  const prev = k > 0 ? seq[k - 1][1] : cur;
  const chg = seq[k][0];
  const ap = ease(f, arcs, 24);
  const sw = ease(f, swap, 26);
  const left = (i: number) => i * (TW + GP) + (i >= 2 ? mid : 0);
  const midx = (i: number) => left(i) + TW / 2;
  return (
    <div style={{ position: 'absolute', left: cx - (W4 * scale) / 2, top: y, width: W4, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={W4} height={120} style={{ position: 'absolute', left: 0, top: -112, overflow: 'visible' }} viewBox={`0 0 ${W4} 120`}>
        {[[0, 3, 14], [1, 2, 62]].map(([a, b, top]) => (
          <path key={a} d={`M ${midx(a)} 108 C ${midx(a)} ${top} ${midx(b)} ${top} ${midx(b)} 108`} pathLength={1} fill="none" stroke={ROLE[a].bd} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ap} opacity={ap > 0 ? 1 : 0} />
        ))}
      </svg>
      {f >= box && (
        <div style={{ position: 'absolute', left: -12, top: -12, width: 2 * TW + GP + 24, height: TH + 24, boxSizing: 'border-box', borderRadius: 28, border: `7px dashed ${AMB}`, opacity: ease(f, box, 8) }} />
      )}
      {cur.map((t, i) => {
        const changed = prev[i] !== t && t !== '';
        const sc = changed && f - chg < 14 ? 1 + 0.14 * Math.sin((Math.PI * (f - chg)) / 14) : 1;
        const blank = t === '';
        const r = ROLE[i];
        return (
          <div key={i} style={{ position: 'absolute', left: left(i), top: 0, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, transform: `translateX(${sw * (3 - 2 * i) * (TW + GP)}px) scale(${sc})`,
            background: blank ? '#fff' : r.bg, color: isLetter(t) ? VIO : C.ink, fontStyle: isLetter(t) ? 'italic' : 'normal',
            border: `6px ${blank ? 'dashed' : 'solid'} ${blank ? '#cfd4e2' : r.bd}` }}>
            {t}
          </div>
        );
      })}
    </div>
  );
};

/** A tex piece that dims at `dimAt` (a factor that cannot help). */
const DimTex: React.FC<{ tex: string; size: number; dimAt: number }> = ({ tex, size, dimAt }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: 1 - 0.7 * ease(f, dimAt, 10) }}><Tex tex={tex} size={size} color={C.ink} /></span>;
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['27', '30', '33', '36', '90'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; greenAt?: number; red?: Record<number, number>; start?: number; gap?: number }> = ({
  x, y, size, center = false, pulses = [], greenAt = INF, red = {}, start = 0, gap = 22,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: ease(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const rd = red[i] !== undefined && f >= red[i];
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : rd ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {rd && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-3deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

/** Nine cells: first digit a (1-9) over its number of choices for b; 4s in amber. Cue frames are absolute scene frames. */
const CountRow: React.FC<{ y: number; start: number; fourAt: number; threeAt: number; x0?: number }> = ({ y, start, fourAt, threeAt, x0 = 400 }) => {
  const f = useCurrentFrame();
  const cnt = [3, 3, 4, 3, 3, 4, 3, 3, 4];
  const cell = (c: number, top: number, t: string, bg: string, fg: string, s: number, key: string) => (
    <div key={key} style={{ position: 'absolute', left: x0 + c * 150, top, width: 116, height: 84, boxSizing: 'border-box', borderRadius: 18, background: bg, color: fg, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>{t}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 130, top: y + 6, fontSize: 56, fontWeight: 900, fontStyle: 'italic', color: VIO }}>a</div>
      <div style={{ position: 'absolute', left: 130, top: y + 116, fontSize: 52, fontWeight: 800, color: C.ink }}>ways</div>
      {cnt.map((n, i) => cell(i, y, String(i + 1), NEU, C.ink, start, 'a' + i))}
      {cnt.map((n, i) => cell(i, y + 110, String(n), n === 4 ? AMB : '#fff', n === 4 ? '#fff' : C.ink, n === 4 ? fourAt : threeAt, 'n' + i))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const d = sq(scene, 0, 'three seven seven three');
  const seq: Seq = [[0, ['', '', '', '']], [d[0], ['3', '', '', '']], [d[1], ['3', '7', '', '']], [d[2], ['3', '7', '7', '']], [d[3], ['3', '7', '7', '3']]];
  return (
    <>
      <Strip seq={seq} cx={960} y={330} arcs={d[3] + 4} swap={w(0, 'flip')} />
      <Label x={960} y={600} center start={w(0, 'flip')} end={w(0, 'nothing')} size={72} weight={900} color={VIO}>flip it around</Label>
      <Chip x={960} y={600} center start={w(0, 'nothing')} color={OK} soft size={72}>still 3773</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const pulses = [w(4, 'twenty-seven'), w(4, 'thirty'), w(4, 'thirty-three'), w(4, 'thirty-six'), w(4, 'ninety')];
  const d = sq(scene, 2, 'three seven seven three', 'like');
  const seq: Seq = [[0, ['', '', '', '']], [d[0], ['3', '', '', '']], [d[1], ['3', '7', '', '']], [d[2], ['3', '7', '7', '']], [d[3], ['3', '7', '7', '3']]];
  return (
    <>
      <QCard x={110} y={200} w={1700} sz={58}>
        A four-digit palindrome {mk(w(2, 'reads'), 'reads the same forwards and backwards')}, like 3773. How many four-digit palindromes are {mk(w(3, 'divisible'), 'divisible by 3')}?
      </QCard>
      <ChoiceRow x={960} y={520} center size={64} pulses={pulses} gap={26} />
      <Strip seq={seq} cx={960} y={700} scale={0.6} arcs={d[3] + 4} />
    </>
  );
};

// ---------- asked ----------
const ZeroDrop: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 62) return null;
  const drop = ease(f, start, 12);
  const shake = t > 12 && t < 34 ? Math.sin(t * 1.4) * 14 : 0;
  const out = ease(f, start + 36, 18);
  const red = t > 12;
  return (
    <div style={{ position: 'absolute', left: x - 52 + shake, top: y - 140 + drop * 140 + out * 90, width: 104, height: 104, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `7px solid ${red ? RED : MET}`, color: red ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, start - 4, 4) * (1 - out) }}>
      0
    </div>
  );
};
const QTXT = (
  <>A four-digit palindrome reads the same forwards and backwards, like 3773. How many four-digit palindromes are divisible by 3?</>
);
const Asked: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1);
  const z = w(1, 'start');
  const seq: Seq = [[0, NUM], [z, ['', '7', '7', '3']], [z + 52, NUM]];
  const sc = 0.8;
  const tx = 560 - (590 * sc) / 2 + (TW / 2) * sc;
  return (
    <>
      <QCard x={110} y={190} w={1700} sz={48}>{QTXT}</QCard>
      <ChoiceRow x={960} y={450} center size={56} gap={22} />
      <Strip seq={seq} cx={560} y={670} scale={sc} arcs={0} />
      <ZeroDrop x={tx} y={670 + (TH / 2) * sc - 52} start={z} />
      <Win from={0} to={L2}>
        <Chip x={940} y={700} start={w(0, 'divisible')} color={GRN} soft size={56}>÷ 3 → nothing left over</Chip>
      </Win>
      <Win from={L2}>
        <Label x={940} y={700} start={w(1, "can't")} size={60} weight={900} color={RED}>first digit can't be 0</Label>
      </Win>
    </>
  );
};

// ---------- pause cards ----------
const PauseQ: React.FC<{ q: React.ReactNode }> = ({ q }) => <QCard x={60} y={160} w={1290} sz={52}>{q}</QCard>;
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PauseQ q={QTXT} />
    <ChoiceRow x={60} y={470} size={52} gap={16} />
    <Strip seq={[[0, NUM]]} cx={700} y={680} scale={0.7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const TX = 420;
const Rule: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const d = sq(scene, 0, 'a b b a', 'like');
  const seq: Seq = [[0, ['', '', '', '']], [d[0], ['a', '', '', '']], [d[1], ['a', 'b', '', '']], [d[2], ['a', 'b', 'b', '']], [d[3], AB], [L5, NUM]];
  return (
    <>
      <Strip seq={seq} cx={TX} y={196} scale={0.7} arcs={d[3] + 4} />
      {/* L2 */}
      <Win from={L2} to={L3 + 16}>
        <Card x={100} y={360} w={1700} h={330} start={L2} color={GRN} />
        <Label x={150} y={418} start={w(1, 'if')} size={56}>3 divides the digit sum → 3 divides the number</Label>
        <Label x={150} y={562} start={w(1, 'not')} size={56} color={RED}>3 doesn't divide the sum → 3 doesn't divide it</Label>
      </Win>
      {/* L3 */}
      <Win from={L3 + 16} to={L4}>
        <EqSplit x={100} y={360} parts={[[T`a + b + b + a =`, w(2, 'digits')], [T`2a`, w(2, "a's")], [T`{} + 2b`, w(2, "b's")]]} />
        <EqSplit x={100} y={490} parts={[[T`= 2 \times {}`, w(2, "that's")], [T`(a + b)`, w(2, 'plus', 0, 0, 1)]]} />
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <Label x={100} y={360} start={w(3, 'two')} size={60} weight={900} color={RED}>2 and 3 share no factor</Label>
        <EqSplit x={100} y={490} parts={[[<DimTex key="d" tex={T`2 \times {}`} size={64} dimAt={w(3, 'help')} />, w(3, 'two')], [T`(a + b)`, w(3, 'two')]]} />
        <Chip x={100} y={640} start={w(3, 'so', 0, 0, 1)} color={GRN} size={60}><span><i>a</i> + <i>b</i>: a multiple of 3</span></Chip>
      </Win>
      {/* L5 */}
      <Win from={L5}>
        <EqSplit x={100} y={360} parts={[[T`3 + 7 =`, w(4, 'three')], [T`10`, w(4, 'ten')]]} size={76} />
        <Chip x={100} y={520} start={w(4, "doesn't")} color={RED} soft size={64}>10 isn't a multiple of 3</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: row by row ----------
const RY = (r: number) => 180 + r * 72;
const LABX = 300, CHX = 600, CHD = 100, NX = 1010;
const ROWS: number[][] = [[2, 5, 8], [1, 4, 7], [0, 3, 6, 9], [2, 5, 8], [1, 4, 7], [0, 3, 6, 9], [2, 5, 8], [1, 4, 7], [0, 3, 6, 9]];
const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const t5 = sq(scene, 4, 'four five six seven eight nine');
  const lab: number[] = [w(0, 'one'), w(1, 'two'), w(2, 'three'), ...t5];
  const chips: number[][] = [
    sq(scene, 0, 'two five eight', 'can be'), sq(scene, 1, 'one four seven', 'can be'), sq(scene, 2, 'zero three six nine', 'can be'),
    ...[3, 4, 5, 6, 7, 8].map((r) => { const t = t5[r - 3]; return ROWS[r].map((_, i) => t + 10 + i * 6); }),
  ];
  const cnt: number[] = [w(0, 'three'), w(1, 'three'), w(2, 'four'), w(4, 'three'), w(4, 'three', 0, 0, 1), w(4, 'four', 0, 0, 1), w(4, 'same'), w(4, 'same'), w(4, 'same')];
  const zeroPulse = w(2, 'zero', 0, 0, 1);
  const grp = [w(5, 'three'), w(5, 'groups'), w(5, 'like')];
  const rowsEnd = L7;
  const bx = 1230;
  return (
    <>
      <Win from={0} to={rowsEnd}>
        {ROWS.map((row, r) => (
          <div key={r}>
            <div style={{ position: 'absolute', left: LABX, top: RY(r) - 4, lineHeight: '64px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, lab[r], 8), color: GRN }}><i>a</i> = {r + 1}</div>
            <div style={{ position: 'absolute', left: 496, top: RY(r) - 4, lineHeight: '64px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, chips[r][0], 8), color: VIO }}><i>b</i> =</div>
            {row.map((b, i) => {
              const s = chips[r][i];
              const p = b === 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - zeroPulse) / 30))) : 0;
              return (
                <div key={i} style={{ position: 'absolute', left: CHX + i * CHD, top: RY(r) - 4, width: 84, height: 64, boxSizing: 'border-box', borderRadius: 16, background: b === 0 ? AMB : GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 6), transform: `scale(${pop(f, s) * (1 + 0.25 * p)})` }}>{b}</div>
              );
            })}
            <div style={{ position: 'absolute', left: NX, top: RY(r) - 4, lineHeight: '64px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, cnt[r], 8), color: row.length === 4 ? AMB : C.ink }}>{row.length} ways</div>
          </div>
        ))}
      </Win>
      {/* L4: +3 arrow from row 1 to row 4 */}
      <Win from={L4} to={L5 + 40}>
        <svg width={400} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M 230 ${RY(0) + 34} L 230 ${RY(3) + 6}`} pathLength={1} stroke={VIO} strokeWidth={10} strokeLinecap="round" fill="none" strokeDasharray={1} strokeDashoffset={1 - ease(f, w(3, 'adding'), 22)} />
          <path d={`M 204 ${RY(3) - 22} L 230 ${RY(3) + 8} L 256 ${RY(3) - 22}`} stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={ease(f, w(3, 'adding') + 20, 6)} />
        </svg>
        <Label x={90} y={RY(1) + 24} start={w(3, 'three')} size={64} weight={900} color={VIO}>+3</Label>
      </Win>
      {/* L6: brackets and sums */}
      <Win from={L6} to={rowsEnd}>
        {[0, 1, 2].map((g) => (
          <div key={g}>
            <div style={{ position: 'absolute', left: bx, top: RY(g * 3) - 6, width: 14, height: 3 * 72 - 8, borderRadius: 7, background: VIO, opacity: ease(f, grp[g], 8) }} />
          </div>
        ))}
        <EqSplit x={bx + 40} y={RY(1) - 6} size={64} parts={[[T`3 + 3 + 4 =`, w(5, 'three')], [T`10`, w(5, 'ten')]]} />
        <EqSplit x={bx + 40} y={RY(4) - 6} size={64} parts={[[T`10`, grp[1]]]} />
        <EqSplit x={bx + 40} y={RY(7) - 6} size={64} parts={[[T`10`, grp[2]]]} />
        <EqSplit x={1480} y={RY(4) - 6} size={64} parts={[[T`3 \times 10 =`, w(5, 'times')]]} />
      </Win>
      {/* L7 */}
      <Win from={L7}>
        <EqSplit x={960} y={290} center size={84} parts={[[T`3 \times 10 =`, L7], [T`30`, w(6, 'thirty')]]} lastColor={OK} />
        <ChoiceRow x={960} y={470} center size={72} start={L7} greenAt={w(6, 'b')} gap={26} />
        <Confetti x={960} y={740} start={lineEnd(scene, 6)} seed={7} />
        <Badge x={960} y={740} value="30" start={w(6, 'thirty', 0, 2)} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: test the first half ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const t3 = sq(scene, 4, 'three six nine', 'multiples');
  const tw = w(3, 'twelve');
  return (
    <div style={{ position: 'absolute', left: 0, top: 26, width: 1920, height: 1080 }}>
      <Strip seq={[[0, AB]]} cx={TX + 280} y={170} scale={0.7} mid={40} box={w(0, 'first')} arcs={0} />
      <Label x={130} y={196} start={w(0, 'half')} size={52} color={AMB}>first half →</Label>
      <EqSplit x={496} y={312} size={64} parts={[[T`a + b`, w(1, 'digit')]]} />
      <EqSplit x={735} y={312} size={64} parts={[[T`b + a`, w(1, 'palindrome')]]} />
      <Chip x={1000} y={316} start={w(1, 'exactly')} color={GRN} soft size={52}>same test on both</Chip>
      {/* L3 */}
      <Win from={L3} to={tw - 2}>
        <EqSplit x={100} y={450} parts={[[T`12`, w(2, 'twelve')]]} />
        <DivChip x={420} y={456} start={w(2, 'divides')} />
        <EqSplit x={100} y={580} parts={[[T`1221`, w(2, 'one')]]} />
        <DivChip x={420} y={586} start={w(2, 'one', 0, 0, 1)} />
      </Win>
      {/* L4 on */}
      <Win from={L4}>
        <EqSplit x={100} y={440} parts={[[T`12,`, tw], [T`15,`, tw + 12], [T`18,`, tw + 24], [T`\dots,`, tw + 36], [T`99`, w(3, 'ninety-nine')]]} />
      </Win>
      <Win from={L5} to={L6}>
        <EqSplit x={100} y={560} parts={[[T`99 =`, w(4, 'ninety-nine')], [T`3 \times {}`, w(4, 'three')], [T`33`, w(4, 'thirty-three')]]} />
      </Win>
      <Win from={L5} to={L7}>
        {t3.map((s, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 140 + i * 130, top: 680, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 18, background: NEU, border: '5px solid #cfd4e2', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: s <= 0 ? 0 : 1, transform: `scale(${pop(useCurrentFrame(), s)})` }}>{[3, 6, 9][i]}</div>
            <Strike x={130 + i * 130} y={726} w={120} start={w(4, 'have')} />
          </div>
        ))}
        <Label x={560} y={700} start={w(4, 'have')} size={56} color={RED}>only 1 digit</Label>
      </Win>
      <Win from={L6}>
        <EqSplit x={100} y={560} parts={[[T`33 - 3 =`, w(5, 'thirty-three')], [T`30`, w(5, 'thirty')]]} lastColor={OK} />
      </Win>
      <Chip x={960} y={690} center start={w(6, 'use')} color={GRN} size={56}>Use it when the first half needs the same test</Chip>
    </div>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const t3 = sq(scene, 4, 'three six nine', 'lets');
  const red: Record<number, number> = { 0: w(0, 'twenty-seven'), 3: w(1, 'thirty-six'), 2: w(3, 'thirty-three'), 4: w(5, 'ninety') };
  return (
    <>
      <ChoiceRow x={960} y={150} center size={56} gap={20} red={red} />
      <Win from={at(scene, 0)} to={w(1, 'every')}>
        <Card x={260} y={330} w={1400} h={300} start={w(0, 'every')} />
        <Label x={330} y={370} start={w(0, 'every')} size={56}>every first digit: 3 choices for <i>b</i></Label>
        <EqSplit x={330} y={480} parts={[[T`9 \times 3`, w(0, 'nine')], [T`= 27`, w(0, 'three', 0, 0, 1)]]} />
      </Win>
      <Win from={at(scene, 1)} to={at(scene, 2) + 40}>
        <Card x={260} y={330} w={1400} h={300} start={w(1, 'every')} />
        <Label x={330} y={370} start={w(1, 'every')} size={56}>every first digit: 4 choices for <i>b</i></Label>
        <EqSplit x={330} y={480} parts={[[T`9 \times 4`, w(1, 'nine')], [T`= 36`, w(1, 'four', 0, 0, 1)]]} />
      </Win>
      <Win from={at(scene, 2) + 32} to={w(3, 'counted')}>
        <Card x={100} y={300} w={1700} h={290} start={at(scene, 2)} color={VIO} />
        <CountRow y={340} start={w(2, 'rows')} fourAt={w(2, 'four')} threeAt={w(2, 'rest')} />
      </Win>
      <Win from={at(scene, 3)} to={w(5, 'counts')}>
        <Card x={260} y={330} w={1400} h={400} start={w(3, 'counted')} />
        <EqSplit x={330} y={360} parts={[[T`3, 6, 9, 12, \dots, 99`, w(3, 'from')]]} />
        {t3.map((s, i) => <Strike key={i} x={334 + i * 74} y={406} w={52} start={s} />)}
        <EqSplit x={330} y={475} parts={[[T`99 \div 3 = 33`, w(3, 'ninety-nine')]]} />
        <EqSplit x={330} y={595} parts={[[T`0330`, w(4, 'zero')]]} color={RED} />
        <Label x={540} y={603} start={w(4, 'zero')} size={56} color={RED}>starts with 0</Label>
      </Win>
      <Win from={at(scene, 5)}>
        <Card x={260} y={330} w={1400} h={330} start={w(5, 'counts')} />
        <EqSplit x={330} y={370} parts={[[T`9 \times 10`, w(5, 'every')], [T`= 90`, w(5, 'palindrome')]]} />
        <Label x={780} y={378} start={w(5, 'palindrome')} size={52} color={MET}>9 for <i>a</i>, 10 for <i>b</i></Label>
        <Label x={330} y={520} start={w(5, 'forgets')} size={56} color={RED}>no test for 3</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; sz: number; m?: number }> = ({ x, y, w, sz, m = INF }) => (
  <QCard x={x} y={y} w={w} sz={sz}>
    How many four-digit palindromes are {mk(m, 'divisible by 9')}?
  </QCard>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VQ x={110} y={280} w={1700} sz={58} m={w(0, 'divisible')} />
      <Strip seq={[[0, AB]]} cx={700} y={520} arcs={0} />
      <Chip x={1150} y={560} start={w(0, 'divisible')} color={AMB} size={96}>÷ 9 ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={280} w={1290} sz={48} />
    <Strip seq={[[0, AB]]} cx={700} y={560} scale={0.8} arcs={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const t0 = w(3, 'from'), t1 = w(3, 'left');
  const pair = (k: number) => Math.round(t0 + ((t1 - t0) * k) / 9);
  return (
    <>
      <Strip seq={[[0, AB]]} cx={1400} y={168} scale={0.6} arcs={0} />
      <Win from={0} to={L2}>
        <Card x={100} y={360} w={1700} h={200} start={0} color={GRN} />
        <Label x={150} y={426} start={w(0, 'test')} size={56}>9 divides the digit sum → 9 divides the number</Label>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={100} y={340} parts={[[<DimTex key="d" tex={T`2 \times {}`} size={64} dimAt={w(1, 'factor')} />, w(1, 'sum')], [T`(a + b)`, w(1, 'sum')]]} />
        <Chip x={100} y={500} start={w(1, 'so')} color={GRN} size={60}><span><i>a</i> + <i>b</i>: a multiple of 9</span></Chip>
      </Win>
      <Win from={L3} to={t0}>
        <EqSplit x={100} y={330} parts={[[T`a + b \le 18`, w(2, 'eighteen')]]} />
        <EqSplit x={100} y={450} parts={[[T`a \ne 0`, w(2, 'zero')]]} />
        <EqSplit x={100} y={600} parts={[[T`a + b = 9`, w(2, 'nine')], [W('or'), w(2, 'or')], [T`18`, w(2, 'eighteen', 0, 0, 1)]]} />
      </Win>
      <Win from={L4}>
        {Array.from({ length: 9 }, (_, k) => (
          <Chip key={k} x={150 + (k % 3) * 390} y={300 + Math.floor(k / 3) * 105} start={pair(k)} color={GRN} soft size={52}>{k + 1} + {8 - k}</Chip>
        ))}
        <Label x={1300} y={300} start={w(3, 'ways')} size={72} weight={900} color={GRN}>9 ways</Label>
      </Win>
      <Win from={L5}>
        <Chip x={150} y={615} start={w(4, 'both')} color={AMB} size={52}>9 + 9</Chip>
        <EqSplit x={1300} y={440} size={84} parts={[[T`9 + 1 =`, w(4, 'plus')], [T`10`, L6]]} lastColor={OK} />
      </Win>
      <Confetti x={1600} y={700} start={end} seed={11} />
      <Badge x={1600} y={700} value="10" start={w(5, 'ten', 0, 2)} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Strip seq={[[0, AB]]} cx={960} y={190} scale={0.8} arcs={0} />
        <Card x={210} y={420} w={1500} h={330} start={w(0, 'test')} color={GRN} />
        <Label x={270} y={478} start={w(0, 'test')} size={60}>Test on the whole number</Label>
        <Label x={270} y={604} start={w(0, 'digits')} size={60} color={GRN}>→ test on the digits you choose</Label>
      </Win>
      <Win from={L2} to={L3}>
        <CountRow y={300} start={L2} fourAt={w(1, 'some')} threeAt={w(1, 'check')} />
        <Label x={960} y={540} center start={w(1, 'some')} size={60} weight={900} color={AMB}>some rows get 4 choices</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-rows': Rows,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the palindrome tiles with mirror arcs and a ÷ 3 ? badge. No answer, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Three Goes', <span key="u" style={{ color: RED }}>In?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <svg width={500} height={110} viewBox="0 0 500 110" style={{ marginBottom: -26 }}>
        <path d="M 52 104 C 52 6 448 6 448 104" fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
        <path d="M 176 104 C 176 46 324 46 324 104" fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" />
      </svg>
      <div style={{ display: 'flex', gap: 8 }}>
        {NUM.map((t, i) => (
          <div key={i} style={{ width: 112, height: 140, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, background: ROLE[i].bg, border: `6px solid ${ROLE[i].bd}` }}>{t}</div>
        ))}
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 3 ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
