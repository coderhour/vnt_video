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

export const SLUG = '2026-12-24-palindromes-by-forty-four';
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

// ---------- a "÷ n ✓" pill ----------
const DivChip: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; center?: boolean; label?: string }> = ({ x, y, start, end, size = 56, center, label = '÷ 44 ✓' }) => (
  <Chip x={x} y={y} start={start} end={end} color={OK} soft size={size} center={center}>{label}</Chip>
);

// ---------- a test gate: "÷ 4" / "÷ 11"; green with a check once it opens ----------
const Gate: React.FC<{ x: number; y: number; label: string; start: number; open?: number; end?: number }> = ({ x, y, label, start, open = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = f >= open;
  const k = o ? Math.min(1.1, pop(f, open)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 340, height: 140, boxSizing: 'border-box', borderRadius: 28, background: o ? OK : '#fff', color: o ? '#fff' : C.ink, border: `6px solid ${o ? OK : MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start) * k})`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      {label}{o ? ' ✓' : ''}
    </div>
  );
};

// ---------- the palindrome tiles: a b b a (or a b c c b a) ----------
const TILE_W = 140, TILE_H = 170, GAP = 10;
const ROLE = [
  { bg: GT, bd: GRN },
  { bg: VT, bd: VIO },
  { bg: AT, bd: AMB },
];
type Seq = [number, string[]][];
const L4 = ['a', 'b', 'b', 'a'];
const L6 = ['a', 'b', 'c', 'c', 'b', 'a'];
const BL4 = ['', '', '', ''];
const BL6 = ['', '', '', '', '', ''];
const isLetter = (t: string) => /^[abc?]$/.test(t);
const Strip: React.FC<{ seq: Seq; cx: number; y: number; scale?: number; start?: number; end?: number; hot?: [number, number][]; dim?: number[]; arcs?: number; roles?: number }> = ({
  seq, cx, y, scale = 1, start = 0, end = INF, hot = [], dim = [], arcs = INF, roles = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = seq[0][1].length;
  const WN = n * TILE_W + (n - 1) * GAP;
  let k = 0;
  for (let j = 0; j < seq.length; j++) if (seq[j][0] <= f) k = j;
  const cur = seq[k][1];
  const prev = k > 0 ? seq[k - 1][1] : cur;
  const chg = seq[k][0];
  const ap = ease(f, arcs, 24);
  const mid = (i: number) => i * (TILE_W + GAP) + TILE_W / 2;
  const pr = (i: number) => Math.min(i, n - 1 - i);
  const step = n === 6 ? 32 : 48;
  return (
    <div style={{ position: 'absolute', left: cx - (WN * scale) / 2, top: y, width: WN, height: TILE_H, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={WN} height={120} style={{ position: 'absolute', left: 0, top: -112, overflow: 'visible' }} viewBox={`0 0 ${WN} 120`}>
        {Array.from({ length: Math.floor(n / 2) }, (_, p) => (
          <path key={p} d={`M ${mid(p)} 108 C ${mid(p)} ${14 + step * p} ${mid(n - 1 - p)} ${14 + step * p} ${mid(n - 1 - p)} 108`} pathLength={1} fill="none" stroke={ROLE[p].bd} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ap} opacity={ap > 0 ? 1 : 0} />
        ))}
      </svg>
      <div style={{ display: 'flex', gap: GAP }}>
        {cur.map((t, i) => {
          const changed = prev[i] !== t && t !== '';
          const sc = changed && f - chg < 14 ? 1 + 0.14 * Math.sin((Math.PI * (f - chg)) / 14) : 1;
          const role = roles <= f;
          const blank = t === '';
          const h = hot.find(([q, s]) => q === i && f >= s && f < s + 20);
          const dm = dim.includes(i);
          const r = ROLE[pr(i)];
          return (
            <div key={i} style={{ width: TILE_W, height: TILE_H, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, transform: `scale(${sc})`, opacity: dm ? 0.4 : 1,
              background: blank ? '#fff' : role ? r.bg : NEU, color: isLetter(t) ? VIO : C.ink, fontStyle: isLetter(t) ? 'italic' : 'normal',
              border: `6px ${blank ? 'dashed' : 'solid'} ${h ? AMB : role ? r.bd : '#cfd4e2'}`, boxShadow: h ? `0 0 26px ${AMB}` : 'none' }}>
              {t}
            </div>
          );
        })}
      </div>
    </div>
  );
};
/** x of tile i's centre for a Strip of n tiles. */
const tileX = (n: number, cx: number, scale: number, i: number) => cx - ((n * TILE_W + (n - 1) * GAP) * scale) / 2 + (i * (TILE_W + GAP) + TILE_W / 2) * scale;

// ---------- question card and the five choice chips ----------
const CHOICES = ['10', '20', '25', '40', '45'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 150, w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; greenAt?: number; red?: Record<number, number>; start?: number; end?: number; gap?: number }> = ({
  x, y, size, center = false, pulses = [], greenAt = INF, red = {}, start = 0, end = INF, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...(center ? { opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) } : { ...fadeUp(f, start, 8), opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) }) }}>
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

// ---------- the four columns of endings (a = 2, 4, 6, 8) ----------
const COLS: string[][] = [['12', '32', '52', '72', '92'], ['04', '24', '44', '64', '84'], ['16', '36', '56', '76', '96'], ['08', '28', '48', '68', '88']];
const AV = [2, 4, 6, 8];
const COLX = (i: number) => 200 + i * 330;
const CY0 = 370, CDY = 70;
const Ending: React.FC<{ t: string }> = ({ t }) => (
  <span><span style={{ color: VIO }}>{t[0]}</span><span style={{ color: GRN }}>{t[1]}</span></span>
);
/** head[i] = frame the header of column i shows; cells[i][k] = frame its k-th ending shows; counts[i] = frame its "5" shows; dim[i] = frame column i greys out. */
const Cols: React.FC<{ head: number[]; cells: number[][]; counts?: number[]; dim?: Record<number, number>; end?: number }> = ({ head, cells, counts = [], dim = {}, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {COLS.map((col, i) => {
        const o = dim[i] !== undefined && f >= dim[i] ? 1 - 0.7 * ease(f, dim[i], 10) : 1;
        return (
          <div key={i} style={{ opacity: o }}>
            {f >= head[i] && (
              <div style={{ position: 'absolute', left: COLX(i) - 100, top: 290, width: 200, textAlign: 'center', fontSize: 56, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', opacity: ease(f, head[i], 8) }}>
                <span style={{ fontStyle: 'italic' }}>a</span> = {AV[i]}
              </div>
            )}
            {col.map((t, k) => f >= cells[i][k] && (
              <div key={k} style={{ position: 'absolute', left: COLX(i) - 65, top: CY0 + k * CDY, width: 130, textAlign: 'center', fontSize: 60, fontWeight: 900, transform: `scale(${pop(f, cells[i][k])})` }}>
                <Ending t={t} />
              </div>
            ))}
            {f >= counts[i] && (
              <div style={{ position: 'absolute', left: COLX(i) + 85, top: CY0 + 2 * CDY, width: 80, height: 80, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${pop(f, counts[i])})` }}>{col.length}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const pal = w(0, 'palindrome');
  const rowY = [250, 620];
  return (
    <>
      <Win from={w(0, 'bigger')}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.32 }}>
          {[400, 1520].flatMap((cx) => rowY.map((y) => (
            <Strip key={`${cx}-${y}`} seq={[[0, ['?', '?', '?', '?']]]} cx={cx} y={y} scale={0.55} roles={INF} />
          )))}
        </div>
      </Win>
      <Strip seq={[[0, ['4', '4']]]} cx={960} y={420} scale={1.3} arcs={pal + 10} roles={pal} />
      <Label x={960} y={170} center start={pal} size={72} weight={900} color={VIO}>palindrome</Label>
      <Chip x={960} y={665} center start={w(0, 'does')} color={OK} soft size={84}>÷ 44 ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const d = sq(scene, 2, 'four seven seven four', 'like');
  const pulses = [w(4, 'ten'), w(4, 'twenty'), w(4, 'twenty-five'), w(4, 'forty'), w(4, 'forty-five')];
  const seq: Seq = [[0, BL4], [d[0], ['4', '', '', '']], [d[1], ['4', '7', '', '']], [d[2], ['4', '7', '7', '']], [d[3], ['4', '7', '7', '4']]];
  return (
    <>
      <Strip seq={seq} cx={960} y={170} scale={0.5} start={w(2, 'like')} arcs={d[3] + 4} roles={INF} />
      <QCard x={110} y={300} w={1700} sz={52}>
        A palindrome {mk(w(2, 'reads'), 'reads the same forward and backward')}, like 4774.<br />How many {mk(w(3, 'four-digit'), 'four-digit palindromes')} are {mk(w(3, 'divisible'), 'divisible by 44')}?
      </QCard>
      <ChoiceRow x={960} y={620} center size={64} pulses={pulses} gap={26} />
      <Chip x={960} y={770} center start={w(1, 'amc')} end={at(scene, 2)} color={VIO} soft size={52}>AMC 8-style</Chip>
    </>
  );
};

// ---------- the question again (asked + pause cards) ----------
const PauseQ: React.FC<{ y?: number; w?: number; sz?: number }> = ({ y = 160, w = 1290, sz = 52 }) => (
  <QCard x={60} y={y} w={w} sz={sz}>
    A palindrome reads the same forward and backward, like 4774. How many four-digit palindromes are divisible by 44?
  </QCard>
);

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
    <div style={{ position: 'absolute', left: x - 52 + shake, top: y - 140 + drop * 140 + out * 190, width: 104, height: 104, borderRadius: '50%', boxSizing: 'border-box', background: '#fff', border: `7px solid ${red ? RED : MET}`, color: red ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, start - 4, 4) * (1 - out) }}>
      0
    </div>
  );
};
const ASK_CX = 560, ASK_Y = 600, ASK_S = 0.7;
const Asked: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1);
  return (
    <>
      <PauseQ y={150} w={1700} sz={52} />
      <ChoiceRow x={60} y={365} size={52} gap={16} />
      <Strip seq={[[0, L4]]} cx={ASK_CX} y={ASK_Y} scale={ASK_S} hot={[[0, w(1, 'first')]]} />
      <Win from={0} to={L2}>
        <Label x={1000} y={640} start={w(0, 'evenly')} size={64} weight={900} color={OK}>÷ 44 → nothing left over</Label>
      </Win>
      <Win from={L2}>
        <ZeroDrop x={tileX(4, ASK_CX, ASK_S, 0)} y={ASK_Y + 20} start={w(1, 'zero')} />
        <Label x={1000} y={600} start={w(1, 'zero', 0, 26)} size={64} weight={900} color={RED}>first digit ≠ 0</Label>
        <Label x={1000} y={690} start={w(1, 'four', 0, 0)} size={56} color={C.ink}>or it has fewer than 4 digits</Label>
      </Win>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PauseQ />
    <ChoiceRow x={60} y={450} size={52} gap={16} />
    <Strip seq={[[0, L4]]} cx={700} y={640} scale={0.7} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the test for eleven ----------
const Eleven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L3 = at(scene, 2), L4x = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const SC = 0.85, CX = 560, SY = 470;
  const plus = w(2, 'add');
  const sg = [w(2, 'along'), w(2, 'subtract'), plus, plus + 12];
  const signs = ['+', '−', '+', '−'];
  const m = (k: number) => w(4, 'minus', 0, 0, k);
  return (
    <>
      <EqSplit x={100} y={160} parts={[[T`44`, w(0, 'forty-four')], [T`= 4`, w(0, 'four')], [T`\times 11`, w(0, 'eleven')]]} size={72} />
      <Win from={0} to={L3}>
        <Chip x={100} y={280} start={w(0, 'share')} color={GRN} soft size={56}>no shared factor</Chip>
      </Win>
      <Gate x={1350} y={170} label="÷ 4" start={w(1, 'four')} />
      <Gate x={1350} y={350} label="÷ 11" start={w(1, 'eleven')} open={w(5, 'divides')} />
      <Win from={at(scene, 1)} to={L4x}>
        <Chip x={1520} y={560} center start={w(1, 'both')} color={VIO} soft size={56}>both must pass</Chip>
      </Win>
      <Strip seq={[[0, L4]]} cx={CX} y={SY} scale={SC} start={L3} />
      {signs.map((s, i) => f >= sg[i] && (
        <div key={i} style={{ position: 'absolute', left: tileX(4, CX, SC, i) - 50, top: 360 - (1 - ease(f, sg[i], 10)) * 60, width: 100, textAlign: 'center', fontSize: 84, fontWeight: 900, color: s === '+' ? GRN : RED, opacity: ease(f, sg[i], 6) }}>{s}</div>
      ))}
      <Win from={L4x} to={L5}>
        <EqSplit x={100} y={650} parts={[[T`0,\;`, w(3, 'zero')], [T`11,\; 22,\; 33,\ldots`, w(3, 'multiple')], [T`\to \div 11`, w(3, 'divides')]]} size={64} lastColor={OK} />
      </Win>
      <Win from={L5}>
        <EqSplit x={100} y={650} parts={[[T`a`, w(4, 'a', 0, 0, 2)], [T`- b`, m(0)], [T`+ b`, w(4, 'plus')], [T`- a`, m(1)], [T`= 0`, w(4, 'zero')]]} size={76} lastColor={OK} />
        <Label x={100} y={755} start={w(4, 'every')} size={52} color={GRN}>equal terms cancel in pairs</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: the test for four ----------
const Four: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 1), L9 = at(scene, 8);
  const hd = sq(scene, 1, 'two four six eight', 'so');
  const c0 = sq(scene, 2, 'twelve thirty-two fifty-two seventy-two ninety-two', 'we');
  const c1 = sq(scene, 4, 'four twenty-four forty-four sixty-four eighty-four', 'zero');
  const c2 = sq(scene, 5, 'sixteen thirty-six fifty-six seventy-six ninety-six');
  const c3 = sq(scene, 6, 'eight twenty-eight forty-eight sixty-eight eighty-eight', 'zero');
  const SX = 520;
  return (
    <>
      <Strip seq={[[0, L4]]} cx={SX} y={150} scale={0.6} hot={[[2, w(0, 'those')], [3, w(0, 'those')]]} />
      <Win from={w(0, 'last')} to={L2}>
        <div style={{ position: 'absolute', left: SX - 3, top: 138, width: 6, height: 128, borderRadius: 3, background: AMB }} />
        <div style={{ position: 'absolute', left: SX, top: 268, width: 180, height: 10, borderRadius: 5, background: AMB }} />
        <Label x={SX + 215} y={150} start={w(0, 'last')} size={56} color={AMB}>last two digits</Label>
      </Win>
      <Cols head={hd} cells={[c0, c1, c2, c3]} counts={[w(2, 'five'), w(4, 'five'), w(5, 'five'), w(6, 'five')]} />
      <Win from={w(3, 'twenty-two')} to={c1[0] - 2}>
        <div style={{ position: 'absolute', left: 300, top: CY0 + CDY * 0.5 + 4, width: 90, textAlign: 'center', fontSize: 60, fontWeight: 900, color: MET }}>22</div>
        <Label x={410} y={CY0 + CDY * 0.5 + 8} start={w(3, 'left')} size={52} color={RED}>2 left over</Label>
      </Win>
      <EqSplit x={1490} y={430} parts={[[T`4`, w(7, 'four')], [T`\times 5`, w(7, 'five')], [T`=`, w(7, 'is')]]} size={76} />
      <ChoiceRow x={100} y={765} size={48} gap={12} start={L9} greenAt={w(8, 'choice b')} />
      <Confetti x={1650} y={680} start={lineEnd(scene, 8)} seed={5} />
      <Badge x={1650} y={680} value="20" start={w(8, 'twenty')} />
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- solution 2: count the endings ----------
const GRX = 100, GRY = 340;
const gcx = (k: number) => GRX + (k % 5) * 140;
const gcy = (k: number) => GRY + Math.floor(k / 5) * 88;
const pad2 = (n: number) => String(n).padStart(2, '0');
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4x = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const e = sq(scene, 0, 'one two two one one two', 'ending');
  // ending 12 first, then the mirror 2 1 1 2
  const seq: Seq = [[0, BL4], [e[0], ['', '', '1', '']], [e[1], ['', '', '1', '2']], [e[2], ['2', '', '1', '2']], [e[3], ['2', '1', '1', '2']]];
  const sweep = w(1, 'endings');
  const t96 = w(1, 'ninety-six');
  const struck: Record<number, number> = { 24: w(3, 'zero', 0, 0, 2), 4: w(3, 'twenty'), 9: w(3, 'forty'), 14: w(3, 'sixty'), 19: w(3, 'eighty') };
  const zeroIn = w(2, 'zero');
  return (
    <>
      <Strip seq={seq} cx={460} y={200} scale={0.6} arcs={w(0, 'must')} hot={[[3, e[2]], [2, e[3]]]} />
      <Label x={760} y={215} start={w(0, 'fixes')} size={56} color={VIO}>the ending fixes the rest</Label>
      {/* the grid of endings 04 ... 96, then 00 */}
      {Array.from({ length: 25 }, (_, k) => {
        const zero = k === 24;
        const app = zero ? zeroIn : k === 23 ? t96 : sweep + k * 2;
        if (f < app) return null;
        const sk = struck[k] !== undefined && f >= struck[k];
        const big = k === 23 && f >= t96 && f < L3;
        return (
          <div key={k} style={{ position: 'absolute', left: gcx(k), top: gcy(k), width: 130, height: 76, boxSizing: 'border-box', borderRadius: 18, background: sk ? 'rgba(239,67,67,0.14)' : zero ? AT : big ? VT : '#fff', border: `5px solid ${sk ? RED : zero ? AMB : big ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${pop(f, app)})` }}>
            {pad2(4 * (zero ? 0 : k + 1))}
            {sk && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
          </div>
        );
      })}
      <Win from={L2} to={w(2, 'twenty-five')}>
        <EqSplit x={900} y={400} parts={[[T`96`, w(1, 'ninety-six')], [T`= 4`, w(1, 'four', 0, 0, 1)], [T`\times 24`, w(1, 'twenty-four')]]} size={76} />
      </Win>
      <Win from={L3} to={w(3, 'front')}>
        <Chip x={900} y={400} start={w(2, 'twenty-five')} color={VIO} size={64}>25 endings</Chip>
      </Win>
      <Win from={L4x} to={L5}>
        <Label x={900} y={380} start={w(3, 'front')} size={96} weight={900}>0 _ _ 0</Label>
        <Label x={900} y={510} start={w(3, 'front', 0, 10)} size={56} color={RED}>first digit can't be 0</Label>
      </Win>
      <Win from={L5}>
        <EqSplit x={900} y={400} parts={[[T`25`, w(4, 'twenty-five')], [T`- 5`, w(4, 'five')], [T`= 20`, w(4, 'twenty')]]} size={84} lastColor={OK} />
      </Win>
      <Win from={L6}>
        <Chip x={900} y={590} start={w(5, 'pick')} color={VIO} soft size={56}>when to use it</Chip>
        <Label x={900} y={715} start={w(5, 'count')} size={56} color={C.ink}>count all, then remove a few</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const N = (i: number) => (i + 1 < scene.lines.length ? at(scene, i + 1) : scene.frames);
  const red: Record<number, number> = { 2: w(0, 'twenty-five'), 3: w(1, 'forty'), 4: w(3, 'forty-five'), 0: w(4, 'ten') };
  const d2 = sq(scene, 2, 'two two two two', 'but');
  const seq: Seq = [[0, BL4], [d2[0], ['2', '', '', '']], [d2[1], ['2', '2', '', '']], [d2[2], ['2', '2', '2', '']], [d2[3], ['2', '2', '2', '2']]];
  const L5 = at(scene, 4);
  const cl = L5 + 26; // card E is gone by then
  return (
    <>
      <ChoiceRow x={960} y={150} center size={56} gap={20} red={red} />
      {/* C */}
      <Win from={at(scene, 0)} to={N(0) + 30}>
        <Card x={260} y={330} w={1400} h={300} start={w(0, 'kept')} />
        <EqSplit x={330} y={370} parts={[[T`00,\; 20,\; 40,\; 60,\; 80`, w(0, 'kept')]]} size={72} />
        <EqSplit x={330} y={490} parts={[[T`20 + 5`, w(0, 'five')], [T`= 25`, w(0, 'endings')]]} size={72} />
      </Win>
      {/* D */}
      <Win from={at(scene, 1)} to={N(2) + 40}>
        <Card x={260} y={280} w={1400} h={215} start={w(1, 'only')} />
        <Label x={330} y={300} start={w(1, 'only')} size={56} color={RED}>only checked: the last digit is even</Label>
        <EqSplit x={330} y={376} parts={[[T`4`, w(1, 'four')], [T`\times 10`, w(1, 'ten')], [T`= 40`, w(1, 'ten', 0, 8)]]} size={76} />
      </Win>
      {/* 2222 */}
      <Win from={at(scene, 2)} to={N(2) + 40}>
        <Strip seq={seq} cx={467} y={525} scale={0.7} />
        <Chip x={720} y={540} start={w(2, 'even')} color={AMB} soft size={56}>even</Chip>
        <Label x={260} y={665} start={w(2, 'doesn\'t')} size={64} weight={900} color={RED}>22 isn't a multiple of 4</Label>
        <Label x={260} y={750} start={w(2, 'enough', 0, -30)} size={60} color={C.ink}>even isn't enough</Label>
      </Win>
      {/* E */}
      <Win from={at(scene, 3)} to={N(3) + 25}>
        <Card x={260} y={330} w={1400} h={300} start={w(3, 'half')} />
        <EqSplit x={330} y={380} parts={[[T`90`, w(3, 'ninety')], [T`\div 2`, w(3, 'ninety', 0, 6)], [T`= 45`, w(3, 'palindromes')]]} size={76} />
        <Chip x={1060} y={386} start={w(3, 'twenty')} color={OK} soft size={56}>found: 20</Chip>
        <Label x={330} y={510} start={w(3, 'only')} size={56} color={RED}>half of ALL palindromes, not the ones that work</Label>
      </Win>
      {/* A */}
      <Cols head={[cl, cl, cl, cl]} cells={COLS.map((c, i) => c.map((_, k) => cl + 4 + i * 3 + k))} dim={{ 0: w(4, 'odd'), 2: w(4, 'odd') }} end={INF} />
      <Win from={L5}>
        <Label x={COLX(0) - 85} y={732} start={w(4, 'odd')} size={52} color={RED}>missed</Label>
        <Label x={COLX(2) - 85} y={732} start={w(4, 'odd', 0, 8)} size={52} color={RED}>missed</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => (
  <QCard x={x} y={y} w={w} sz={sz}>
    How many {mk(m1, 'six-digit palindromes')}{w < 1500 && <br />} are {mk(m2, 'divisible by 44')}?
  </QCard>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VQ x={60} y={290} w={1700} sz={58} m1={w(0, 'six-digit')} m2={w(0, 'divisible')} />
      <Strip seq={[[0, BL6]]} cx={820} y={600} scale={0.9} arcs={w(0, 'palindromes')} />
      <Chip x={1290} y={650} start={w(0, 'divisible')} color={AMB} soft size={72}>÷ 44 ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={290} w={1290} sz={52} />
    <Strip seq={[[0, BL6]]} cx={620} y={600} scale={0.8} arcs={0} />
    <Chip x={1010} y={640} start={0} color={AMB} soft size={64}>÷ 44 ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L3 = at(scene, 2), L4x = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const d = sq(scene, 0, 'a b c c b a', 'now');
  const SC = 0.7, CX = 520, SY = 200;
  const z = w(3, 'zero'), n = w(3, 'ten');
  const spin: Seq = [];
  for (let k = 0; k < 10; k++) {
    const at0 = z + Math.round((k * (n - z)) / 9);
    spin.push([at0, ['a', 'b', String(k), String(k), 'b', 'a']]);
  }
  const seq: Seq = [
    [0, BL6],
    ...d.map((s, i) => [s, L6.map((t, j) => (j <= i ? t : ''))] as [number, string[]]),
    ...spin,
    [L5, L6],
  ];
  const s0 = w(0, 'subtract');
  const parts: Part[] = [[T`a`, s0], [T`- b`, s0 + 8], [T`+ c`, s0 + 16], [T`- c`, s0 + 24], [T`+ b`, s0 + 32], [T`- a`, s0 + 40], [T`= 0`, w(0, 'zero')]];
  const brX = tileX(6, CX, SC, 4) - 49;
  return (
    <>
      <Strip seq={seq} cx={CX} y={SY} scale={SC} arcs={d[5] + 4} hot={[[4, w(2, 'b')], [5, w(2, 'then')]]} />
      <Win from={0} to={L3}>
        <EqSplit x={100} y={380} parts={parts} size={72} lastColor={OK} />
      </Win>
      <Gate x={1330} y={180} label="÷ 11" start={w(1, 'eleven')} open={w(1, 'always')} />
      <Gate x={1330} y={360} label="÷ 4" start={w(1, 'four')} open={w(2, 'good')} />
      <Win from={L3} to={L4x}>
        <div style={{ position: 'absolute', left: brX, top: SY + 119 + 8, width: 202, height: 10, borderRadius: 5, background: AMB }} />
      </Win>
      <Win from={L3}>
        <Chip x={100} y={380} start={w(2, 'twenty')} color={AMB} soft size={56}>20 endings</Chip>
      </Win>
      <Win from={L4x}>
        <Chip x={100} y={500} start={w(3, 'ten')} color={VIO} soft size={56}>c: 10 choices</Chip>
      </Win>
      <Win from={L5}>
        <EqSplit x={100} y={620} parts={[[T`20`, w(4, 'twenty')], [T`\times 10`, w(4, 'ten')], [T`=`, w(4, 'is')]]} size={84} />
      </Win>
      <Confetti x={1560} y={720} start={end} seed={11} />
      <Badge x={1560} y={720} value="200" start={w(5, 'two')} />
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
        <EqSplit x={960} y={200} center parts={[[T`44`, w(0, 'split')], [T`= 4`, w(0, 'parts')], [T`\times 11`, w(0, 'parts', 0, 10)]]} size={100} />
        <Chip x={960} y={380} center start={w(0, 'share')} color={GRN} soft size={60}>no shared factor</Chip>
        <Gate x={490} y={540} label="÷ 4" start={w(0, 'test')} />
        <Gate x={1090} y={540} label="÷ 11" start={w(0, 'test', 0, 8)} />
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={220} center start={w(1, 'palindrome')} size={64} weight={900} color={VIO}>an even number of digits</Label>
        <Strip seq={[[0, L4]]} cx={560} y={400} scale={0.8} />
        <Strip seq={[[0, L6]]} cx={1370} y={400} scale={0.8} />
        <DivChip x={560} y={620} center start={w(1, 'eleven')} label="÷ 11 ✓" size={64} />
        <DivChip x={1370} y={620} center start={w(1, 'eleven', 0, 6)} label="÷ 11 ✓" size={64} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-eleven': Eleven,
  'sol1-four': Four,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): four "?" tiles mirrored around a centre line, a ÷ 44 badge. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Mirror, Mirror…', <span key="u" style={{ color: RED }}>÷ ?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <svg width={520} height={110} viewBox="0 0 520 110" style={{ marginBottom: -26 }}>
        <path d="M 56 104 C 56 6 464 6 464 104" fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
        <path d="M 188 104 C 188 46 332 46 332 104" fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'relative', display: 'flex', gap: 8 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ width: 112, height: 140, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, color: VIO, background: ROLE[Math.min(i, 3 - i)].bg, border: `6px solid ${ROLE[Math.min(i, 3 - i)].bd}` }}>?</div>
        ))}
        <div style={{ position: 'absolute', left: 236 - 3, top: -14, width: 6, height: 168, borderRadius: 3, background: MET }} />
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 44</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
