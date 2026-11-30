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

export const SLUG = '2026-11-29-reverse-add-palindrome';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const TEAL = '#0cc281';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` in line i (from words.json), plus an offset. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [w, t] of WS(s, i)) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + t + off;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** n frames evenly from a to b. */
const spread = (n: number, a: number, b: number) => Array.from({ length: n }, (_, k) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1)));

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 150, width: 300, height: 300, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- digit tiles ----------
type Kind = 'n' | 'p' | 'g' | 'r' | 'b' | 'a';
const kindStyle = (k: Kind, glow = 0): React.CSSProperties => {
  switch (k) {
    case 'p': return { background: VT, border: `6px solid ${VIO}`, color: VIO };
    case 'g': return { background: 'rgba(33,196,93,0.14)', border: `6px solid ${OK}`, color: C.ink, boxShadow: `0 0 ${glow}px ${OK}` };
    case 'r': return { background: '#fff', border: `6px solid ${RED}`, color: RED };
    case 'b': return { background: VT, border: `6px solid ${VIO}`, color: VIO, fontStyle: 'italic' };
    case 'a': return { background: '#fff', border: `6px solid ${AMB}`, color: C.ink };
    default: return { background: NEU, border: '6px solid #cfd4e2', color: C.ink };
  }
};
const TW = 110, TH = 130, TF = 84, TG = 12;
const rowW = (n: number, w = TW, g = TG) => n * w + (n - 1) * g;

/** A number as a row of digit tiles, popping in at `start`. `pal` adds the green shimmer and the mirror line. */
const Num: React.FC<{ x: number; y: number; d: string; start: number; end?: number; kind?: Kind; w?: number; h?: number; fs?: number; center?: boolean; pal?: number; dim?: number; hide?: number[] }> = ({
  x, y, d, start, end = INF, kind = 'n', w = TW, h = TH, fs = TF, center = false, pal = INF, dim = 1, hide = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = Math.round(w * 0.1);
  const W = rowW(d.length, w, g);
  const isPal = f >= pal;
  const glow = isPal ? 10 + 9 * Math.sin(f / 5) : 0;
  const k: Kind = isPal ? 'g' : kind;
  return (
    <div style={{ position: 'absolute', left: center ? x - W / 2 : x, top: y, width: W, height: h, display: 'flex', gap: g, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim, transform: `scale(${Math.min(1, 0.85 + 0.15 * pop(f, start))})` }}>
      {d.split('').map((c, i) => (
        <div key={i} style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: Math.round(w * 0.2), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, ...kindStyle(k, glow), opacity: hide.includes(i) ? 0 : 1 }}>{c}</div>
      ))}
      {isPal && <div style={{ position: 'absolute', left: W / 2 - 3, top: -14, width: 6, height: h + 28, borderRadius: 3, background: `repeating-linear-gradient(${OK} 0 12px, transparent 12px 20px)`, opacity: ease(f, pal, 10) }} />}
    </div>
  );
};

/** The reverse: the digits of `d` on top, and a purple copy underneath whose tiles swap places along an arc. */
const Swap: React.FC<{ d: string; cx: number; y: number; dy: number; start: number; swapAt: number; end?: number; w?: number; h?: number; fs?: number; topKind?: Kind }> = ({
  d, cx, y, dy, start, swapAt, end = INF, w = TW, h = TH, fs = TF, topKind = 'n',
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = Math.round(w * 0.1);
  const n = d.length;
  const x0 = cx - rowW(n, w, g) / 2;
  const px = (i: number) => x0 + i * (w + g);
  const p = ease(f, swapAt, 26);
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {d.split('').map((c, i) => (
        <div key={`t${i}`} style={{ position: 'absolute', left: px(i), top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.round(w * 0.2), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, ...kindStyle(topKind) }}>{c}</div>
      ))}
      {f >= swapAt && d.split('').map((c, i) => {
        const to = n - 1 - i;
        const left = px(i) + (px(to) - px(i)) * p;
        const top = y + dy * p - 70 * Math.sin(Math.PI * p) * (i < to ? 1 : -0.4);
        return (
          <div key={`c${i}`} style={{ position: 'absolute', left, top, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.round(w * 0.2), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, ...kindStyle('p'), opacity: Math.min(1, p * 4 + 0.3) }}>{c}</div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; start?: number; m?: number[] }> = ({ x = 60, y = 120, w, sz = 48, start = -100, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 14) }}>
      Start with a two-digit number and {mk(g(0), 'add the number formed by reversing its digits')}. {mk(g(1), 'Repeat with each new result')}. For 57, the results are 57 + 75 = 132, then 132 + 231 = 363, so {mk(g(2), 'the second result is the first one that reads the same forwards and backwards')}. {mk(g(3), 'For how many two-digit numbers is this true?')}
    </div>
  );
};
const CHOICES = ['15', '21', '22', '30', '31'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; end?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, start = -100, end = INF, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 12) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>&nbsp; {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Arr: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string; end?: number }> = ({ x1, x2, y, start, color = C.muted, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const L = (x2 - x1) * ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x1, top: y - 5, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ width: L, height: 10, borderRadius: 5, background: color }} />
      <div style={{ position: 'absolute', left: L - 22, top: -13, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', borderLeft: `34px solid ${color}`, opacity: ease(f, start + 6, 6) }} />
    </div>
  );
};

// ---------- the digit-total table ----------
const ROWH = 68;
const rowXY = (n: number) => (n <= 9 ? { x: 100, y: 190 + (n - 1) * ROWH } : { x: 1000, y: 190 + (n - 10) * ROWH });
type RowP = { n: number; show: number; val?: [string, number]; tag?: [string, number, string, number?, number?][]; dimAt?: number; ring?: [number, string]; mark?: [string, number, string]; hideAt?: number; valColor?: string };
const TRow: React.FC<RowP> = ({ n, show, val, tag, dimAt = INF, ring, mark, hideAt = INF, valColor = C.ink }) => {
  const f = useCurrentFrame();
  if (f < show || f >= hideAt) return null;
  const { x, y } = rowXY(n);
  const dim = 1 - 0.62 * ease(f, dimAt, 10);
  const rc = ring && f >= ring[0] ? ring[1] : 'transparent';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: ROWH - 8, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `4px solid ${rc}`, boxShadow: '0 3px 10px rgba(30,40,80,0.06)', opacity: ease(f, show, 8) * dim * (1 - ease(f, hideAt - 7, 7)), display: 'flex', alignItems: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1 }}>
      <div style={{ width: 96, textAlign: 'center', color: VIO }}>{n}</div>
      <div style={{ width: 200, textAlign: 'center', color: valColor, opacity: val ? ease(f, val[1], 8) : 0 }}>{val ? val[0] : ''}</div>
      {tag && tag.map((g, i) => f < (g[3] ?? INF) && <div key={i} style={{ position: 'absolute', left: g[4] ?? 296, color: g[2], fontSize: 48, opacity: ease(f, g[1], 8), whiteSpace: 'nowrap' }}>{g[0]}</div>)}
      {mark && <div style={{ position: 'absolute', right: 20, color: mark[2], fontSize: 54, opacity: ease(f, mark[1], 6), transform: `scale(${pop(f, mark[1])})` }}>{mark[0]}</div>}
    </div>
  );
};
const ColHead: React.FC<{ x: number; start: number; end?: number; a: string; b: string }> = ({ x, start, end = INF, a, b }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 124, width: 800, display: 'flex', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ width: 96, textAlign: 'center', whiteSpace: 'nowrap', transform: 'translateX(-10px)' }}>{a}</div>
      <div style={{ width: 200, textAlign: 'center', whiteSpace: 'nowrap', marginLeft: 20 }}>{b}</div>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = wd(scene, 0, 'reverse'), A = wd(scene, 0, 'add'), P = wd(scene, 0, 'repeat');
  const rounds = wd(scene, 0, 'rounds');
  const draw = ease(f, P, 22);
  const pulse = (s: number) => 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 22)));
  return (
    <>
      <Win from={0} to={wd(scene, 0, 'to', 0, -4)}>
        <Swap d="57" cx={960} y={170} dy={215} start={0} swapAt={R + 2} w={130} h={160} fs={100} />
        <Label x={760} y={432} start={A} size={96} weight={900} color={VIO}>+</Label>
        <div style={{ position: 'absolute', left: 820, top: 590, width: 280 * ease(f, A, 12), height: 10, borderRadius: 5, background: C.ink }} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={860} viewBox="0 0 1920 860">
          <path d="M 1130 470 C 1330 470 1330 250 1150 250" fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - draw)} />
          <path d="M 1150 250 L 1186 222 M 1150 250 L 1188 280" fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={ease(f, P + 16, 6)} />
        </svg>
        <Chip x={620} y={660} center start={wd(scene, 0, 'exactly')} color={GRN} soft size={56}><span style={{ display: 'inline-block', transform: `scale(${pulse(rounds)})` }}>round 1 ?</span></Chip>
        <Chip x={1230} y={660} center start={wd(scene, 0, 'exactly', 0, 8)} color={GRN} soft size={56}><span style={{ display: 'inline-block', transform: `scale(${pulse(rounds + 6)})` }}>round 2 ?</span></Chip>
      </Win>
      <QCard w={1800} start={wd(scene, 0, 'to', 0, -4)} />
      <ChoiceRow x={60} y={500} start={wd(scene, 0, 'same', 0, -6)} />
    </>
  );
};

const CY = 612; // chain tile row
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['fifteen', 'twenty-one', 'twenty-two', 'thirty', 'thirty-one'].map((w) => wd(scene, 5, w));
  const small = { w: 76, h: 92, fs: 62 };
  const mk3 = [wd(scene, 1, 'add'), wd(scene, 1, 'repeat'), wd(scene, 4, 'second', 0, -4), wd(scene, 4, 'how')];
  return (
    <>
      <QCard w={1800} m={mk3} />
      <ChoiceRow x={60} y={500} pulses={pulses} />
      {/* the round chain */}
      <Num x={100} y={CY} d="57" start={wd(scene, 2, 'fifty-seven')} {...small} />
      <Label x={425} y={CY + 6} start={wd(scene, 2, 'seventy-five')} size={52} color={VIO}>+ 75</Label>
      <Arr x1={290} x2={570} y={CY + 70} start={wd(scene, 2, 'plus')} />
      <Label x={425} y={CY + 94} start={wd(scene, 2, 'plus')} size={48} color={C.muted}>round 1</Label>
      <Num x={600} y={CY} d="132" start={wd(scene, 2, 'thirty-two')} {...small} />
      <Label x={985} y={CY + 6} start={wd(scene, 3, 'thirty-one')} size={52} color={VIO}>+ 231</Label>
      <Arr x1={850} x2={1130} y={CY + 70} start={wd(scene, 3, 'plus')} />
      <Label x={985} y={CY + 94} start={wd(scene, 3, 'plus')} size={48} color={C.muted}>round 2</Label>
      <Num x={1160} y={CY} d="363" start={wd(scene, 3, 'sixty-three')} {...small} pal={wd(scene, 3, 'sixty-three', 0, 10)} />
      <Label x={620} y={CY + 158} center={false} start={wd(scene, 4, 'first')} size={48} color={RED}>132 is not the same backwards</Label>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={500} />
      <Win from={0} to={L2}>
        <Label x={100} y={612} center={false} start={wd(scene, 0, 'palindrome')} size={56} color={GRN}>palindrome = reads the same both ways</Label>
        <Num x={330} y={690} d="363" start={wd(scene, 0, 'sixty-three')} w={76} h={92} fs={62} pal={wd(scene, 0, 'sixty-three', 0, 8)} />
        <Num x={760} y={690} d="44" start={wd(scene, 0, 'forty-four')} w={76} h={92} fs={62} pal={wd(scene, 0, 'forty-four', 0, 8)} />
      </Win>
      <Win from={L2} to={INF}>
        <div style={{ position: 'absolute', left: 100, top: 612, display: 'flex', flexDirection: 'column', gap: 26 }}>
          <GoalRow start={wd(scene, 1, 'first')} sym="✗" col={RED} symAt={wd(scene, 1, 'not')}>round 1: <b style={{ color: RED }}>NOT</b> a palindrome</GoalRow>
          <GoalRow start={wd(scene, 1, 'second')} sym="✓" col={OK} symAt={wd(scene, 1, 'is')}>round 2: <b style={{ color: OK }}>IS</b> a palindrome</GoalRow>
        </div>
      </Win>
    </>
  );
};
const GoalRow: React.FC<{ start: number; symAt: number; sym: string; col: string; children: React.ReactNode }> = ({ start, symAt, sym, col, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: 64, fontWeight: 800, opacity: ease(f, start, 10), transform: `translateX(${(1 - ease(f, start, 12)) * -30}px)` }}>
      <span>{children}</span>
      <span style={{ color: col, fontSize: 72, fontWeight: 900, opacity: ease(f, symAt, 6), transform: `scale(${pop(f, symAt)})` }}>{sym}</span>
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} />
    <ChoiceRow x={60} y={585} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Rods: React.FC<{ x: number; y: number; n: number; start: number; step?: number; color?: string; cube?: boolean; end?: number; size?: number }> = ({ x, y, n, start, step = 5, color = VIO, cube = false, end = INF, size }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const w = cube ? 40 : 32, h = cube ? 40 : 110;
  const sc = size ? size / 40 : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, alignItems: 'flex-end', height: 110, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, i) => {
        const s = start + i * step;
        return <div key={i} style={{ width: w * sc, height: h * sc, borderRadius: cube ? 8 : 10, background: color, opacity: f >= s ? 1 : 0, transform: `scale(${f >= s ? pop(f, s) : 0})`, transformOrigin: '50% 100%', boxShadow: '0 3px 8px rgba(30,40,80,0.2)' }} />;
      })}
    </div>
  );
};
const Eleven: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  return (
    <>
      <Win from={0} to={L3}>
        {/* 57 */}
        <EqSplit x={80} y={170} parts={[[T`57 =`, w(0, 'fifty-seven')]]} size={72} />
        <Rods x={330} y={170} n={5} start={w(0, 'five')} />
        <Rods x={640} y={170} n={7} start={w(0, 'seven')} cube color={TEAL} />
        <Label x={1000} y={195} center={false} start={w(0, 'five')} size={56}>5 tens + 7 ones</Label>
        {/* 75 */}
        <EqSplit x={80} y={350} parts={[[T`75 =`, w(0, 'seventy-five')]]} size={72} />
        <Rods x={330} y={350} n={7} start={w(0, 'seven', 1)} />
        <Rods x={700} y={350} n={5} start={w(0, 'five', 1)} cube color={TEAL} />
        <Label x={1000} y={375} center={false} start={w(0, 'seven', 1)} size={56}>7 tens + 5 ones</Label>
      </Win>
      <Win from={L2 - 6} to={L3}>
        <Rods x={100} y={540} n={12} start={wd(scene, 1, 'twelve') + 0} step={3} />
        <Rods x={640} y={540} n={12} start={wd(scene, 1, 'twelve', 1)} step={3} cube color={TEAL} />
        <Label x={1260} y={575} center={false} start={wd(scene, 1, 'twelve')} size={56}>12 tens + 12 ones</Label>
        <EqSplit x={100} y={720} size={64} parts={[[T`= 12 \times 10 + 12`, wd(scene, 1, 'twelve', 1, 20)], [T`= 12 \times 11`, wd(scene, 1, 'times')], [T`= 132`, wd(scene, 1, 'thirty-two')]]} />
      </Win>
      <Win from={L3 - 6} to={INF}>
        <EqSplit x={100} y={190} size={80} parts={[[T`12 = 5 + 7`, wd(scene, 2, 'five', 0, -8)]]} />
        <Chip x={780} y={200} start={wd(scene, 2, 'digit')} color={GRN} soft size={56}>digit total</Chip>
        <TileEq scene={scene} />
        <BoxCard x={960} y={640} start={wd(scene, 2, 'eleven')}>round 1 = 11 × digit total</BoxCard>
      </Win>
    </>
  );
};
const TileEq: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s = wd(scene, 2, 'any');
  const tl = (c: string, k: Kind) => (
    <div style={{ width: 96, height: 118, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, ...kindStyle(k) }}>{c}</div>
  );
  return (
    <div style={{ position: 'absolute', left: 100, top: 390, display: 'flex', alignItems: 'center', gap: 12, opacity: ease(f, s, 12), transform: `translateY(${(1 - ease(f, s, 12)) * 14}px)`, whiteSpace: 'nowrap' }}>
      {tl('a', 'b')}{tl('b', 'b')}
      <Tex tex={T`+`} size={72} />
      {tl('b', 'b')}{tl('a', 'b')}
      <span style={{ opacity: ease(f, wd(scene, 2, 'eleven'), 10) }}><Tex tex={T`= 11 \times (a + b)`} size={72} /></span>
    </div>
  );
};
const BoxCard: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.06, p)})`, background: '#fff', border: `8px solid ${VIO}`, borderRadius: 32, padding: '16px 56px', fontSize: 78, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 36px rgba(123,97,255,0.25)', opacity: ease(f, start, 8) }}>{children}</div>
  );
};

const First: SceneComponent = ({ scene }) => {
  const s1 = spread(18, wd(scene, 0, 'one', 0), wd(scene, 0, 'eighteen'));
  const L2 = at(scene, 1);
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  const pre = spread(9, w(1, 'eleven'), w(1, 'ninety-nine'));
  pre[0] = w(1, 'eleven'); pre[1] = w(1, 'twenty-two'); pre[8] = w(1, 'ninety-nine');
  const vals = ['11', '22', '33', '44', '55', '66', '77', '88', '99'];
  const pal = w(1, 'already');
  const ring: [number, string] = [w(2, 'leaves'), AMB];
  return (
    <>
      <ColHead x={100} start={0} a="total" b="round 1" />
      <ColHead x={1000} start={s1[9]} a="total" b="round 1" />
      {Array.from({ length: 18 }, (_, k) => {
        const n = k + 1;
        const props: RowP = { n, show: s1[k] };
        if (n <= 9) {
          props.val = [vals[k], pre[k]];
          props.tag = [['palindrome already', pal + k * 2, OK]];
          props.dimAt = pal + 12;
          props.valColor = OK;
        }
        if (n === 1) props.tag = [['for 10', w(0, 'ten'), C.muted, L2], ['palindrome already', pal, OK]];
        if (n === 18) props.tag = [['for 99', w(0, 'ninety-nine'), C.muted, L2]];
        if (n === 11) {
          props.val = ['121', w(2, 'twenty-one')];
          props.tag = [['palindrome too soon', w(2, 'palindrome'), RED]];
          props.dimAt = w(2, 'soon', 0, 6);
          props.valColor = OK;
        }
        if (n === 10 || n >= 12) props.ring = ring;
        return <TRow key={n} {...props} />;
      })}
    </>
  );
};

const SecondStack: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const X = 1400, TW2 = 100, TH2 = 118, FS2 = 76;
  const st = { w: TW2, h: TH2, fs: FS2, center: true };
  const bar = (y: number, start: number, end: number) => (
    <Win from={start} to={end}><div style={{ position: 'absolute', left: X - 190, top: y, width: 380, height: 8, borderRadius: 4, background: C.ink }} /></Win>
  );
  return (
    <>
      {/* L1: 110, its reverse 011 = 11 */}
      <Swap d="110" cx={X} y={190} dy={160} start={w(0, 'ten', 1)} swapAt={w(0, 'zero', 0, -4)} end={L2} w={TW2} h={TH2} fs={FS2} />
      <Label x={X} y={500} start={w(0, 'which')} end={L2} size={52} color={VIO}>110 reversed = 011 = 11</Label>
      {/* L2: 110 + 11 = 121 */}
      <Num x={X} y={190} d="110" start={L2 - 2} end={L3} {...st} />
      <Num x={X} y={340} d="011" start={L2 - 2} end={L3} kind="p" hide={[0]} {...st} />
      <Label x={X - 215} y={348} start={L2} end={L3} size={64} color={VIO}>+</Label>
      {bar(480, L2, L3)}
      <Num x={X} y={510} d="121" start={w(1, 'twenty-one')} end={L3} {...st} pal={w(1, 'palindrome')} />
      {/* L3 (row 13): 143 + 341 = 484 */}
      <Num x={X} y={190} d="143" start={w(2, 'forty-three')} end={L4} {...st} />
      <Num x={X} y={340} d="341" start={w(2, 'forty-one')} end={L4} kind="p" {...st} />
      <Label x={X - 215} y={348} start={w(2, 'forty-one')} end={L4} size={64} color={VIO}>+</Label>
      {bar(480, w(2, 'forty-one'), L4)}
      <Num x={X} y={510} d="484" start={w(2, 'eighty-four')} end={L4} {...st} pal={w(2, 'eighty-four', 0, 8)} />
      {/* L4: 154 + 451 = 605 */}
      <Num x={X} y={190} d="154" start={w(3, 'fifty-four')} end={L5} {...st} />
      <Num x={X} y={340} d="451" start={w(3, 'fifty-one')} end={L5} kind="p" {...st} />
      <Label x={X - 215} y={348} start={w(3, 'fifty-one')} end={L5} size={64} color={VIO}>+</Label>
      {bar(480, w(3, 'fifty-one'), L5)}
      <Num x={X} y={510} d="605" start={w(3, 'five')} end={L5} kind="r" {...st} />
    </>
  );
};
const Second: SceneComponent = ({ scene }) => {
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  const L6 = at(scene, 5);
  const RY = (k: number) => 190 + k * 84;
  const rowStyle = (k: number, show: number, tot: string, val: [string, number], mark: [string, number], tag?: [string, number], hi = false): React.ReactNode => (
    <SRow key={tot} y={RY(k)} show={show} tot={tot} val={val} mark={mark} tag={tag} glowAt={hi ? L6 : INF} dimAt={hi ? INF : L6 + 6} />
  );
  const f5 = [w(4, 'seven'), w(4, 'eight'), w(4, 'nine'), w(4, 'one', 0, 6)];
  const rows = [
    rowStyle(0, w(0, 'ten'), '10', ['121', w(1, 'twenty-one')], ['✓', w(1, 'palindrome')], undefined, true),
    rowStyle(1, w(2, 'twelve'), '12', ['363', w(2, 'sixty-three')], ['✓', w(2, 'sixty-three', 0, 10)], ["57's example", w(2, 'example')], true),
    rowStyle(2, w(2, 'thirteen'), '13', ['484', w(2, 'eighty-four')], ['✓', w(2, 'eighty-four', 0, 8)], undefined, true),
    rowStyle(3, w(3, 'fourteen'), '14', ['605', w(3, 'five')], ['✗', w(3, 'not')], ['not a palindrome', w(3, 'not')]),
    rowStyle(4, w(4, 'fifteen'), '15', ['726', w(4, 'twenty-six')], ['✗', w(4, 'twenty-six', 0, 6)]),
    rowStyle(5, w(4, 'fifteen', 0, 10), '16', ['847', w(4, 'forty-seven')], ['✗', w(4, 'forty-seven', 0, 6)]),
    rowStyle(6, w(4, 'fifteen', 0, 20), '17', ['968', w(4, 'sixty-eight')], ['✗', w(4, 'sixty-eight', 0, 6)]),
    rowStyle(7, w(4, 'eighteen'), '18', ['1089', w(4, 'eighty-nine')], ['✗', w(4, 'eighty-nine', 0, 6)]),
  ];
  void f5;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 124, fontSize: 48, fontWeight: 800, color: C.muted }} />
      <Label x={100} y={122} center={false} start={0} size={48} color={C.muted}>total&nbsp;&nbsp;&nbsp;&nbsp;round 2</Label>
      {rows}
      <SecondStack scene={scene} />
      <Chip x={1300} y={430} center start={w(5, 'three')} color={OK} size={72}>3 totals work</Chip>
    </>
  );
};
const SRow: React.FC<{ y: number; show: number; tot: string; val: [string, number]; mark: [string, number]; tag?: [string, number]; glowAt: number; dimAt: number }> = ({ y, show, tot, val, mark, tag, glowAt, dimAt }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const good = mark[0] === '✓';
  const dim = 1 - 0.62 * ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: 1000, height: 74, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `4px solid ${f >= glowAt ? OK : 'transparent'}`, boxShadow: f >= glowAt ? `0 0 ${14 + 8 * Math.sin(f / 5)}px ${OK}` : '0 3px 10px rgba(30,40,80,0.06)', opacity: ease(f, show, 8) * dim, display: 'flex', alignItems: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1 }}>
      <div style={{ width: 96, textAlign: 'center', color: VIO }}>{tot}</div>
      <div style={{ width: 170, textAlign: 'center', opacity: ease(f, val[1], 8), color: good ? OK : C.ink }}>{val[0]}</div>
      <div style={{ width: 70, textAlign: 'center', opacity: ease(f, mark[1], 6), color: good ? OK : RED, transform: `scale(${f >= mark[1] ? pop(f, mark[1]) : 0})` }}>{mark[0]}</div>
      {tag && <div style={{ fontSize: 48, color: good ? VIO : RED, opacity: ease(f, tag[1], 8), whiteSpace: 'nowrap', marginLeft: 12 }}>{tag[0]}</div>}
    </div>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  const G10 = ['19', '28', '37', '46', '55', '64', '73', '82', '91'];
  const G12 = ['39', '48', '57', '66', '75', '84', '93'];
  const G13 = ['49', '58', '67', '76', '85', '94'];
  const t10 = [w(0, 'nineteen'), w(0, 'twenty-eight'), ...spread(6, w(0, 'and', 0, 4), w(0, 'ninety-one', 0, -8)), w(0, 'ninety-one')];
  const t12 = [w(1, 'thirty-nine'), ...spread(5, w(1, 'thirty-nine', 0, 8), w(1, 'ninety-three', 0, -6)), w(1, 'ninety-three')];
  const t13 = [w(1, 'forty-nine'), ...spread(4, w(1, 'forty-nine', 0, 8), w(1, 'ninety-four', 0, -6)), w(1, 'ninety-four')];
  const grp = (y: number, label: string, col: string, items: string[], times: number[], lab: number, cnt: string, cntAt: number) => (
    <>
      <Label x={60} y={y + 4} center={false} start={lab} size={56} color={col}>{label}</Label>
      {items.map((t, i) => (
        <Chip key={t} x={340 + i * 122} y={y} start={times[i]} color={col} size={50}>{t}</Chip>
      ))}
      <Chip x={340 + items.length * 122 + 24} y={y} start={cntAt} color={col} soft size={52}>{cnt}</Chip>
    </>
  );
  const end = lineEnd(scene, 3);
  return (
    <>
      {grp(170, 'total 10', TEAL, G10, t10, w(0, 'ten'), '9 numbers', w(0, 'nine'))}
      {grp(330, 'total 12', VIO, G12, t12, w(1, 'twelve'), '7 numbers', w(1, 'seven'))}
      {grp(490, 'total 13', AMB, G13, t13, w(1, 'thirteen'), '6 numbers', w(1, 'six'))}
      <Win from={at(scene, 2) - 4} to={INF}>
        <EqSplit x={100} y={630} size={80} end={at(scene, 3)} parts={[[T`9`, w(2, 'nine')], [T`+ 7`, w(2, 'seven')], [T`+ 6`, w(2, 'six')], [T`=`, w(2, 'makes')], [<span key="a" style={{ display: 'inline-block', width: 130, height: 90, borderRadius: 18, border: `6px dashed ${VIO}`, verticalAlign: 'middle', boxSizing: 'border-box' }} />, w(2, 'makes')]]} />
        <EqSplit x={100} y={630} size={80} parts={[[T`9 + 7 + 6 =`, at(scene, 3, 0)], [T`22`, at(scene, 3, 0.02)]]} lastColor={OK} />
      </Win>
      <ChoiceRow x={60} y={770} start={at(scene, 2)} greenAt={at(scene, 3, 0.05)} />
      <Confetti x={1500} y={700} start={end} seed={22} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  const L2 = at(scene, 1), LN = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const CX = 560;
  const x0 = CX - rowW(3) / 2;
  const colX = (i: number) => x0 + i * (TW + TG);
  const bar = <div style={{ position: 'absolute', left: CX - 220, top: 500, width: 440, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, L2 - 6, 10) }} />;
  const glowCol = (i: number, s: number) => (f >= s ? <div key={i} style={{ position: 'absolute', left: colX(i) - 12, top: 160, width: TW + 24, height: 520, borderRadius: 26, border: `5px solid ${AMB}`, background: 'rgba(245,159,10,0.10)', opacity: ease(f, s, 8) }} /> : null);
  const mini = (k: number, a: string, b: string, c: string, s: number) => (
    <div key={k} style={{ position: 'absolute', left: 560, top: 250 + k * 90, display: 'flex', gap: 0, fontSize: 56, fontWeight: 900, opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 14}px)` }}>
      <div style={{ width: 200, textAlign: 'center', color: VIO }}>{a}</div>
      <div style={{ width: 260, textAlign: 'center' }}>{b}</div>
      <div style={{ width: 260, textAlign: 'center', color: OK }}>{c}</div>
    </div>
  );
  const tl = (t: string, k: Kind, wdt = 330) => (
    <div style={{ width: wdt, height: 130, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', ...kindStyle(k) }}>{t}</div>
  );
  const carry = ease(f, w(5, 'carries'), 26);
  return (
    <>
      <Win from={0} to={LN}>
        {glowCol(0, w(1, 'outside')) }{glowCol(2, w(1, 'outside'))}
        <Swap d="132" cx={CX} y={190} dy={150} start={w(0, 'thirty-two')} swapAt={w(0, 'reverse', 0, -2)} />
        {bar}
        <ResultRow cx={CX} y={520} L2={L2} w={w} />
        <EqSplit x={960} y={200} parts={[[T`1 + 2 = 3`, w(1, 'columns')], ]} size={64} />
        <EqSplit x={960} y={300} parts={[[T`2 + 1 = 3`, w(1, 'make')]]} size={64} />
        <EqSplit x={960} y={420} parts={[[T`3 + 3`, w(1, 'doubles')], [T`= 6`, w(1, 'six')]]} size={64} />
        <Chip x={960} y={540} start={w(1, 'carries')} color={OK} soft size={56}>no carries</Chip>
      </Win>
      <Win from={LN - 6} to={L4}>
        <Label x={1700} y={150} start={w(2, 'round')} size={48} color={C.muted}>round 1</Label>
        <Label x={1700} y={240} start={w(2, 'ten', 1)} size={52} color={VIO}>110</Label>
        <Label x={1700} y={330} start={w(2, 'twenty-one')} size={52} color={VIO}>121</Label>
        <Label x={1700} y={420} start={w(2, 'up')} size={52} color={VIO}>132</Label>
        <Label x={1700} y={490} start={w(2, 'up')} size={52} color={C.muted}>⋮</Label>
        <Label x={1700} y={570} start={w(2, 'ninety-eight')} size={52} color={VIO}>198</Label>
        <Label x={960} y={150} start={w(3, 'general')} size={56} color={C.muted}>round 1 for a total from 10 to 18</Label>
        <div style={{ position: 'absolute', left: 960 - (3 * 330 + 28) / 2, top: 230, display: 'flex', gap: 14, opacity: ease(f, w(3, 'general'), 10) }}>
          {tl('1', 'n')}{tl('total − 9', f >= w(3, 'middle') ? 'a' : 'n')}{tl('total − 10', 'n')}
        </div>
        <Label x={960 - 344} y={400} start={w(3, 'outside')} size={52} color={AMB}>outside: 1 + (total − 10)</Label>
        <Chip x={960 - 344} y={490} center start={w(3, 'always')} color={OK} soft size={52}>always under 10</Chip>
        <Label x={960} y={610} start={w(3, 'middle')} size={56} color={VIO}>the middle digit: total − 9</Label>
      </Win>
      <Win from={L4 - 6} to={L5}>
        <div style={{ position: 'absolute', left: 560, top: 170, display: 'flex', fontSize: 52, fontWeight: 800, color: C.muted }}>
          <div style={{ width: 200, textAlign: 'center' }}>total</div><div style={{ width: 260, textAlign: 'center' }}>middle</div><div style={{ width: 260, textAlign: 'center' }}>doubled</div>
        </div>
        {mini(0, '10', '1', '2', w(4, 'two'))}
        {mini(1, '12', '3', '6', w(4, 'six'))}
        {mini(2, '13', '4', '8', w(4, 'eight'))}
        <Chip x={960} y={620} center start={w(4, 'only')} color={OK} soft size={56}>under 10 only up to total 13</Chip>
      </Win>
      <Win from={L5 - 6} to={L6}>
        <Label x={300} y={190} center={false} start={w(5, 'fourteen')} size={64} color={VIO}>total 14</Label>
        <EqSplit x={300} y={300} parts={[[T`5 + 5 = 10`, w(5, 'middle')]]} size={72} />
        <div style={{ position: 'absolute', left: 918 - 120 * carry, top: 450 - 70 * Math.sin(Math.PI * carry), opacity: ease(f, w(5, 'carries'), 8), width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div>
        <Label x={1030} y={458} center={false} start={w(5, 'carries')} size={52} color={RED}>carry 1</Label>
        <Num x={960} y={540} d="605" start={w(5, 'here')} center kind="r" />
        <div style={{ position: 'absolute', left: 960 - 3, top: 520, width: 6, height: 170, background: `repeating-linear-gradient(${RED} 0 12px, transparent 12px 36px)`, opacity: ease(f, w(5, 'breaks'), 8) }} />
        <Label x={960} y={705} start={w(5, 'breaks')} size={52} color={RED}>mirror broken</Label>
      </Win>
      <Win from={L6 - 6} to={INF}>
        <Label x={960} y={260} start={w(6, 'when')} size={64} color={C.muted}>When to use it</Label>
        <Chip x={960} y={380} center start={w(6, 'rather')} color={GRN} size={60}>spot a carry instead of adding big numbers</Chip>
      </Win>
    </>
  );
};
const ResultRow: React.FC<{ cx: number; y: number; L2: number; w: (i: number, s: string, nth?: number, off?: number) => number }> = ({ cx, y, w }) => {
  const f = useCurrentFrame();
  const x0 = cx - rowW(3) / 2;
  const pal = w(1, 'mirrors');
  const glow = f >= pal ? 10 + 9 * Math.sin(f / 5) : 0;
  const kk: Kind = f >= pal ? 'g' : 'n';
  const cell = (c: string, i: number, s: number) => f >= s ? (
    <div key={i} style={{ position: 'absolute', left: x0 + i * (TW + TG), top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: TF, fontWeight: 900, ...kindStyle(kk, glow), opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>{c}</div>
  ) : null;
  return (
    <>
      {cell('3', 0, w(1, 'three'))}{cell('3', 2, w(1, 'three', 0, 2))}{cell('6', 1, w(1, 'six'))}
      {f >= pal && <div style={{ position: 'absolute', left: cx - 3, top: y - 14, width: 6, height: TH + 28, borderRadius: 3, background: `repeating-linear-gradient(${OK} 0 12px, transparent 12px 20px)`, opacity: ease(f, pal, 10) }} />}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  const L = (i: number) => at(scene, i);
  const hdr = (v: string, s: number, e: number) => <Chip x={60} y={122} start={s} end={e} color={RED} size={56}>Choice {v}</Chip>;
  const chips = (items: string[], x: number, y: number, times: number[], col: string, e: number, hi?: string) =>
    items.map((t, i) => (
      <Chip key={t} x={x + i * 126} y={y} start={times[i]} end={e} color={hi === t ? OK : col} soft={hi !== t} size={52}>{t}</Chip>
    ));
  const g11 = ['29', '38', '47', '56', '65', '74', '83', '92'];
  const g12 = ['39', '48', '57', '66', '75', '84', '93'];
  const t11 = [w(0, 'twenty-nine'), ...spread(6, w(0, 'twenty-nine', 0, 6), w(0, 'ninety-two', 0, -6)), w(0, 'ninety-two')];
  const t12 = spread(7, w(6, 'twelve', 0, 4), w(6, 'twelve', 0, 30));
  return (
    <>
      {/* 30 */}
      <Card x={60} y={205} w={1800} h={540} start={0} end={L(2)} />
      {hdr('30', 0, L(2))}
      <EqSplit x={130} y={240} end={L(2)} parts={[[T`22`, w(0, 'twenty-two')], [T`+ 8`, w(0, 'eight')], [T`= 30`, w(0, 'more')]]} />
      <Strike x={120} y={286} w={380} start={w(1, 'soon')} end={L(2)} />
      <Label x={130} y={402} center={false} start={w(0, 'total', 0, 0)} end={L(2)} size={52} color={RED}>total 11:</Label>
      {chips(g11, 430, 390, t11, RED, L(2))}
      <EqSplit x={130} y={540} end={L(2)} parts={[[T`11 \times 11 =`, w(1, 'eleven')], [T`121`, w(1, 'twenty-one')]]} />
      <Win from={w(1, 'palindrome', 0, -8)} to={L(2)}>
        <div style={{ position: 'absolute', left: 120, top: 520, width: 600, height: 110, borderRadius: 24, border: `6px solid ${OK}`, boxShadow: `0 0 ${12 + 8 * Math.sin(useCurrentFrame() / 5)}px ${OK}` }} />
        <Label x={800} y={545} center={false} start={w(1, 'palindrome')} size={54} color={OK}>palindrome at round 1</Label>
      </Win>
      {/* 31 */}
      <Card x={60} y={205} w={1800} h={540} start={L(2)} end={L(4)} />
      {hdr('31', L(2), L(4))}
      <EqSplit x={130} y={240} end={L(4)} parts={[[T`22`, w(2, 'nine')], [T`+ 9`, w(2, 'nine', 0, 6)], [T`= 31`, w(2, 'numbers')]]} />
      <Strike x={120} y={286} w={380} start={w(3, 'anyway')} end={L(4)} />
      <Label x={130} y={402} center={false} start={w(2, 'total', 0)} end={L(4)} size={52} color={RED}>total 11: 9 numbers?</Label>
      <Label x={130} y={470} center={false} start={w(2, 'total', 1)} end={L(4)} size={52} color={C.muted}>like total 10</Label>
      <Win from={L(3)} to={L(4)}>
        <Num x={130} y={560} d="1" start={w(3, 'one')} w={96} h={118} fs={72} />
        <Chip x={250} y={566} start={w(3, 'ten')} color={RED} size={72}>10</Chip>
        <Label x={430} y={580} center={false} start={w(3, 'ten')} size={52} color={RED}>not a digit</Label>
        <Chip x={960} y={560} start={w(3, 'out')} color={RED} size={56}>total 11 is out anyway</Chip>
      </Win>
      {/* 21 */}
      <Card x={60} y={205} w={1800} h={540} start={L(4)} end={L(6)} />
      {hdr('21', L(4), L(6))}
      <EqSplit x={130} y={240} end={L(6)} parts={[[T`22 - 1 = 21`, w(4, 'skipped')]]} />
      <Strike x={120} y={286} w={430} start={w(5, 'counts')} end={L(6)} />
      <Win from={w(4, 'fifty-five') - 6} to={L(6)}>
        <Chip x={130} y={390} start={w(4, 'fifty-five')} color={f_ok(w(5, 'counts'))} soft={false} size={72}>55<span style={{ fontSize: 60 }}>{sym(w(5, 'counts'))}</span></Chip>
        <Label x={400} y={410} center={false} start={w(4, 'reverse')} end={L(5)} size={54} color={VIO}>same reversed</Label>
        <Label x={440} y={410} center={false} start={w(5, 'counts')} size={54} color={OK}>it counts</Label>
      </Win>
      <EqSplit x={130} y={530} end={L(6)} parts={[[T`55 + 55 =`, w(5, 'plus')], [T`110`, w(5, 'ten')]]} />
      <EqSplit x={130} y={640} end={L(6)} parts={[[T`110 + 11 =`, w(5, 'then', 0, 8)], [T`121`, w(5, 'twenty-one')]]} lastColor={OK} />
      {/* 15 */}
      <Card x={60} y={205} w={1800} h={540} start={L(6)} />
      {hdr('15', L(6), INF)}
      <EqSplit x={130} y={240} parts={[[T`9`, w(6, 'nine')], [T`+ 6`, w(6, 'six')], [T`= 15`, w(6, 'six', 0, 8)]]} />
      <Strike x={120} y={286} w={330} start={w(6, 'group')} />
      <Label x={130} y={402} center={false} start={w(6, 'total')} size={52} color={RED}>total 12:</Label>
      {chips(g12, 400, 390, t12, C.muted, INF, '57')}
      <Label x={820} y={500} center={false} start={w(6, 'example\'s')} size={54} color={OK}>57 is the example</Label>
    </>
  );
};
const f_ok = (s: number) => (useCurrentFrame() >= s ? OK : C.muted);
const sym = (s: number) => (useCurrentFrame() >= s ? ' ✓' : '');

// ---------- variant ----------
const Slots: React.FC<{ cx: number[]; y: number; sz: number; start: number; thirdAt: number; pulses?: number[]; w?: number }> = ({ cx, y, sz, start, thirdAt, pulses = [], w = 280 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cx.map((x, i) => {
        const third = i === 2 && f >= thirdAt;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 22)));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 170, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `8px solid ${third ? OK : '#cfd4e2'}`, boxShadow: third ? `0 0 ${12 + 8 * Math.sin(f / 5)}px ${OK}` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: VIO, opacity: ease(f, start + i * 4, 10), transform: `scale(${1 + 0.1 * p})` }}>?</div>
            <Label x={x} y={y + 190} start={start + 6 + i * 4} size={52} color={third ? OK : C.muted}>round {i + 1}</Label>
            {i < 2 && <Arr x1={x + w / 2 + 12} x2={cx[i + 1] - w / 2 - 12} y={y + 85} start={start + 10 + i * 4} color={VIO} />}
          </div>
        );
      })}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  return (
    <>
      <Chip x={60} y={122} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Slots cx={[420, 960, 1500]} y={250} sz={110} start={4} thirdAt={w(1, 'third')} pulses={[w(0, 'reverse'), w(0, 'add'), w(0, 'repeat')]} />
      <Win from={w(1, 'for') - 4} to={INF}>
        <Label x={960} y={570} start={w(1, 'for')} size={60}>For how many two-digit numbers is the <b style={{ color: OK }}>THIRD</b></Label>
        <Label x={960} y={650} start={w(1, 'for')} size={60}>result the first palindrome?</Label>
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={122} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Slots cx={[220, 600, 980]} y={260} sz={90} start={-40} thirdAt={-1} w={230} />
    <Label x={620} y={540} start={-40} size={56}>For how many two-digit numbers</Label>
    <Label x={620} y={615} start={-40} size={56}>is the <b style={{ color: OK }}>THIRD</b> result the first</Label>
    <Label x={620} y={690} start={-40} size={56}>palindrome?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const r1 = [w(0, 'nine', 0, -8), ...spread(8, w(0, 'nine', 0, -8), w(0, 'nine', 0, 2)).slice(1)];
  const rows: RowP[] = [];
  const t9 = spread(9, w(0, 'totals', 0, 4), w(0, 'nine', 0, 0));
  for (let n = 1; n <= 9; n++) rows.push({ n, show: t9[n - 1], tag: [['stops at round 1', w(0, 'round', 0, 2), C.muted, INF, 420]], dimAt: w(0, 'round', 0, 4), hideAt: L2 });
  void r1;
  rows.push({ n: 10, show: w(0, 'ten'), tag: [['stops at round 2', w(0, 'two'), C.muted, INF, 420]], dimAt: w(0, 'two', 0, 4) });
  rows.push({ n: 11, show: w(0, 'eleven'), tag: [['stops at round 1', w(0, 'round', 0, 2), C.muted, INF, 420]], dimAt: w(0, 'round', 0, 4) });
  rows.push({ n: 12, show: w(0, 'twelve'), tag: [['stops at round 2', w(0, 'two'), C.muted, INF, 420]], dimAt: w(0, 'two', 0, 4) });
  rows.push({ n: 13, show: w(0, 'thirteen'), tag: [['stops at round 2', w(0, 'two'), C.muted, INF, 420]], dimAt: w(0, 'two', 0, 4) });
  rows.push({ n: 14, show: w(1, 'fourteen'), val: ['1111', w(1, 'eleven')], tag: [['round 3!', w(1, 'three'), OK]], ring: [w(1, 'eleven'), OK], valColor: OK });
  const r3: [number, string, string][] = [[15, '1353', 'fifty-three'], [16, '1595', 'ninety-five'], [17, '1837', 'thirty-seven'], [18, '10890', 'ninety']];
  const t15 = spread(4, w(2, 'fifteen'), w(2, 'eighteen'));
  r3.forEach(([n, v, wo], k) => rows.push({ n, show: t15[k], val: [v, w(2, wo)], mark: ['✗', w(2, wo, 0, 8), RED] }));
  const X = 100;
  return (
    <>
      <ColHead x={1000} start={w(1, 'fourteen')} a="total" b="round 3" />
      {rows.map((r) => <TRow key={r.n} {...r} />)}
      {/* L2-L3: the stack 605 + 506 */}
      <Win from={L2 - 4} to={L4}>
        <Num x={X + 40} y={190} d="605" start={w(1, 'six')} w={100} h={118} fs={76} />
        <Num x={X + 40} y={340} d="506" start={w(1, 'five', 2)} w={100} h={118} fs={76} kind="p" />
        <Label x={X - 10} y={350} center={false} start={w(1, 'plus')} size={64} color={VIO}>+</Label>
        <div style={{ position: 'absolute', left: X, top: 480, width: 440, height: 8, borderRadius: 4, background: C.ink, opacity: ease(useCurrentFrame(), w(1, 'plus'), 10) }} />
        <Num x={X + 40} y={510} d="1111" start={w(1, 'eleven')} w={100} h={118} fs={76} pal={w(1, 'round')} />
        <Chip x={X + 140} y={690} start={w(1, 'round')} color={OK} size={56}>round 3!</Chip>
      </Win>
      {/* L4-L5: the five numbers */}
      <Win from={L4 - 4} to={INF}>
        <Label x={X} y={175} center={false} start={w(3, 'fourteen')} size={56} color={VIO}>total 14 has</Label>
        {[['59', 'fifty-nine'], ['68', 'sixty-eight'], ['77', 'seventy-seven'], ['86', 'eighty-six'], ['95', 'ninety-five']].map(([t, wo], i) => (
          <Chip key={t} x={X + (i % 3) * 140} y={260 + Math.floor(i / 3) * 90} start={w(3, wo)} color={VIO} size={56}>{t}</Chip>
        ))}
      </Win>
      <Badge x={460} y={640} value="5" sub="numbers" start={end} />
      <Confetti x={460} y={640} start={end} seed={5} />
      <Chime start={end} />
      <div style={{ display: L5 < 0 ? 'block' : 'none' }} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const tl = (c: string, k: Kind) => (
    <div style={{ width: 96, height: 118, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, ...kindStyle(k) }}>{c}</div>
  );
  const pill = (t: string, s: number, col: string) => (
    <div style={{ opacity: ease(f, s, 10), transform: `scale(${Math.min(1.05, pop(f, s))})`, background: col, color: '#fff', borderRadius: 999, padding: '14px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{t}</div>
  );
  const w = (i: number, s: string, nth = 0, off = 0) => wd(scene, i, s, nth, off);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={230} start={w(0, 'idea')} size={72} weight={900}>number + its reverse</Label>
        <Label x={960} y={330} start={w(0, 'eleven')} size={72} weight={900} color={VIO}>= 11 × digit total</Label>
        <div style={{ position: 'absolute', left: 960, top: 500, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', opacity: ease(f, w(0, 'plus'), 12) }}>
          {tl('a', 'b')}{tl('b', 'b')}<Tex tex={T`+`} size={72} />{tl('b', 'b')}{tl('a', 'b')}<Tex tex={T`= 11 \times (a + b)`} size={72} />
        </div>
      </Win>
      <Win from={L2 - 4} to={at(scene, 2) + 400}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
          {pill('1  sort by digit total', w(1, 'sort'), GRN)}
          {pill('2  test each total once', w(1, 'test'), VIO)}
          {pill('3  count each group', w(1, 'count'), AMB)}
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy adding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-eleven': Eleven,
  'sol1-first': First,
  'sol1-second': Second,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the round chain 57 -> 132 -> 363. No answer, no choices.
export const Thumb: React.FC = () => {
  const t = (c: string, k: Kind) => (
    <div style={{ width: 100, height: 124, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, ...kindStyle(k, 14) }}>{c}</div>
  );
  const row = (d: string, k: Kind) => <div style={{ display: 'flex', gap: 10 }}>{d.split('').map((c, i) => <div key={i}>{t(c, k)}</div>)}</div>;
  const down = <div style={{ fontSize: 80, fontWeight: 900, color: VIO, lineHeight: 0.9 }}>↓</div>;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Until It', <span key="r" style={{ color: VIO }}>Mirrors?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        {row('57', 'n')}
        {down}
        {row('132', 'p')}
        {down}
        <div style={{ position: 'relative' }}>
          {row('363', 'g')}
          <div style={{ position: 'absolute', left: '50%', top: -16, width: 6, height: 156, marginLeft: -3, background: `repeating-linear-gradient(${OK} 0 12px, transparent 12px 20px)` }} />
        </div>
        <div style={{ position: 'absolute', right: 0, top: 10, width: 130, height: 130, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(8deg)', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
