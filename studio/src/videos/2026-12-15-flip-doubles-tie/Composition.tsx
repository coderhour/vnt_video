import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-flip-doubles-tie';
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
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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


// ---------- coins (round, r = 46) and link chips ----------
type Side = 'H' | 'T' | '?' | '_';
const TC = '#e5e7eb';
const flipOf = (s: Side): Side => (s === 'H' ? 'T' : s === 'T' ? 'H' : s);
const faceBox = (s: Side, r: number, fs: number): React.CSSProperties => ({
  position: 'absolute', left: 0, top: 0, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%',
  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
  background: s === 'H' ? GRN : s === 'T' ? TC : s === '?' ? '#fff' : 'transparent',
  color: s === 'H' ? '#fff' : s === '?' ? VIO : C.ink,
  border: s === '?' ? `5px dashed ${VIO}` : s === '_' ? '5px dashed #b8bfd0' : 'none',
  boxShadow: s === 'H' || s === 'T' ? '0 4px 12px rgba(30,40,80,0.16)' : 'none',
});
/** One coin. `faces` change (slide up) at `times`; at `flipAt` it turns over to the other side. */
const Coin: React.FC<{ cx: number; cy: number; r?: number; fs?: number; faces: Side[]; times?: number[]; start?: number; end?: number; flipAt?: number; dim?: number }> = ({
  cx, cy, r = 46, fs = 50, faces, times = [], start = 0, end = INF, flipAt = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let k = 0;
  times.forEach((t, j) => { if (f >= t) k = j + 1; });
  const p = k > 0 ? ease(f, times[k - 1], 14) : 1;
  const flipP = ease(f, flipAt, 16);
  const last = faces[faces.length - 1];
  const sx = flipAt < INF ? Math.abs(Math.cos(Math.PI * flipP)) : 1;
  const shown = (s: Side) => (flipP > 0.5 ? flipOf(s) : s);
  return (
    <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, opacity: Math.min(1, ease(f, start, 6)) * dim, transform: `scale(${Math.min(1.08, pop(f, start))}) scaleX(${sx})`, overflow: 'hidden', borderRadius: '50%' }}>
      {k > 0 && p < 1 ? (
        <>
          <div style={{ ...faceBox(faces[k - 1], r, fs), transform: `translateY(${-p * 2 * r}px)` }}>{faces[k - 1] === '_' ? '' : faces[k - 1]}</div>
          <div style={{ ...faceBox(faces[k], r, fs), transform: `translateY(${(1 - p) * 2 * r}px)` }}>{faces[k] === '_' ? '' : faces[k]}</div>
        </>
      ) : (
        <div style={faceBox(shown(faces[k] ?? last), r, fs)}>{(shown(faces[k] ?? last)) === '_' ? '' : shown(faces[k] ?? last)}</div>
      )}
    </div>
  );
};

const gapKind = (a: string, b: string): 'HH' | 'TT' | 'S' => (a !== b ? 'S' : a === 'H' ? 'HH' : 'TT');
const LW = 104, LH = 60;
const Link: React.FC<{ x: number; y: number; kind: 'HH' | 'TT' | 'S' | '_'; start: number; end?: number; dim?: number }> = ({ x, y, kind, start, end = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = kind === 'HH' ? GRN : kind === 'TT' ? VIO : kind === 'S' ? AMB : '#b8bfd0';
  return (
    <div style={{ position: 'absolute', left: x - LW / 2, top: y - LH / 2, width: LW, height: LH, boxSizing: 'border-box', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: kind === '_' ? 'transparent' : col, border: kind === '_' ? `4px dashed ${col}` : 'none', color: '#fff', fontSize: 48, fontWeight: 900,
      opacity: Math.min(1, ease(f, start, 6)) * (1 - ease(f, end - 6, 6)) * dim, transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: kind === '_' ? 'none' : '0 3px 10px rgba(30,40,80,0.16)' }}>
      {kind === 'S' ? (
        <svg width={86} height={44} viewBox="0 0 86 44"><polyline points="8,34 24,10 40,34 56,10 76,34" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
      ) : kind === '_' ? '' : kind}
    </div>
  );
};

/** A row of coins with optional link chips under every gap. */
const CoinRow: React.FC<{ str: string; cy: number; x0?: number; dx?: number; r?: number; fs?: number; start?: number; starts?: number[]; end?: number; flipAt?: number; dim?: number; links?: (number | null)[]; linkKinds?: ('HH' | 'TT' | 'S' | '_')[]; linkEnd?: number }> = ({
  str, cy, x0 = 330, dx = 140, r = 46, fs = 50, start = 0, starts, end = INF, flipAt = INF, dim = 1, links, linkKinds, linkEnd = INF,
}) => (
  <>
    {str.split('').map((c, i) => (
      <Coin key={i} cx={x0 + dx * i} cy={cy} r={r} fs={fs} faces={[c as Side]} start={starts ? starts[i] : start} end={end} flipAt={flipAt} dim={dim} />
    ))}
    {links && links.map((s, i) => (s === null || i >= str.length - 1 ? null : (
      <Link key={i} x={x0 + dx * i + dx / 2} y={cy + r + 56} kind={linkKinds ? linkKinds[i] : gapKind(str[i], str[i + 1])} start={s} end={Math.min(end, linkEnd)} dim={dim} />
    )))}
  </>
);
const gx = (i: number, x0 = 330, dx = 140) => x0 + dx * i + dx / 2;
const cxi = (i: number, x0 = 330, dx = 140) => x0 + dx * i;

const Bar: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; end?: number; h?: number }> = ({ x1, x2, y, color, start, end = INF, h = 12 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x1, top: y, width: (x2 - x1) * ease(f, start, 12), height: h, borderRadius: h / 2, background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Ring: React.FC<{ cx: number; cy: number; r: number; color: string; start: number; end?: number }> = ({ cx, cy, r, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', border: `7px solid ${color}`, opacity: ease(f, start, 8), transform: `scale(${1 + 0.25 * (1 - ease(f, start, 10))})` }} />;
};

/** Straight bracket line (ticks at both ends) under a span of coins. */
const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; end?: number }> = ({ x1, x2, y, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, height: 18, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 8, height: 18, background: color, borderRadius: 4 }} />
      <div style={{ position: 'absolute', right: 0, top: 0, width: 8, height: 18, background: color, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: 0, top: 10, width: (x2 - x1) * p, height: 8, background: color, borderRadius: 4 }} />
    </div>
  );
};

// ---------- question card and the five choices ----------
const CHOICES = ['70', '112', '126', '140', '252'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A coin is {mk(m1, 'flipped 10 times')}, giving a string of H&rsquo;s and T&rsquo;s. In how many strings does {mk(m2, 'HH (two heads in neighboring flips) appear the same number of times as TT')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const EX = 'HHTTTHTHHT';
const rcol = (c: string, t: string) => T`\textcolor{${c}}{\text{${t}}}`;
const HHt = rcol('#0cc281', 'HH');
const TTt = rcol('#7b61ff', 'TT');
const SWt = rcol('#f59e0b', 'switches');
const BigOK: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${OK}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hh = wf(scene, 0, 'double heads', 1), tt = wf(scene, 0, 'double tails', 1), z = wf(scene, 0, 'zero');
  const ALT = 'HTHTHTHTHT';
  return (
    <>
      <Label x={960} y={290} start={wf(scene, 0, 'nell')} size={64} weight={900} color={VIO}>Nell</Label>
      <CoinRow str={ALT} cy={420} starts={ALT.split('').map((_, i) => 2 + i * 2)} links={ALT.split('').map(() => 18)} linkKinds={ALT.split('').map(() => '_' as const)} />
      <Label x={640} y={600} start={hh} size={84} weight={900} color={GRN}>HH: 0</Label>
      <Label x={1280} y={600} start={tt} size={84} weight={900} color={VIO}>TT: 0</Label>
      <div style={{ position: 'absolute', left: 960, top: 590, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, z))})`, opacity: f >= z ? 1 : 0, fontSize: 100, fontWeight: 900, color: OK }}>=</div>
      <Chip x={960} y={730} center start={z} color={OK} size={56}>tie!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cy = 420 - 255 * k;
  const ALT = 'HTHTHTHTHT';
  const pulses = [wf(scene, 3, 'seventy'), wf(scene, 3, 'twelve'), wf(scene, 3, 'twenty-six'), wf(scene, 3, 'forty'), wf(scene, 3, 'fifty-two')];
  return (
    <>
      <CoinRow str={ALT} cy={cy} />
      <div style={{ opacity: 1 - ease(f, 0, 12) }}>
        <Label x={960} y={290} start={0} size={64} weight={900} color={VIO}>Nell</Label>
      </div>
      <QCard y={260} w={1800} sz={50} m1={wf(scene, 1, 'flipped ten times')} m2={wf(scene, 2, 'double heads')} />
      <ChoiceRow x={100} y={560} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const Y = 650;
  const xs = [820, 960, 1100];
  return (
    <>
      <QCard w={1800} sz={48} y={120} />
      <ChoiceRow x={60} y={382} size={48} />
      <Win from={0} to={L2}>
        <Coin cx={xs[0]} cy={Y} faces={['H']} start={wf(scene, 0, 'means')} />
        <Coin cx={xs[1]} cy={Y} faces={['H']} start={wf(scene, 0, 'two heads') + 6} />
        <Link x={(xs[0] + xs[1]) / 2} y={Y + 102} kind="HH" start={wf(scene, 0, 'side', 0)} />
        <Coin cx={xs[2]} cy={Y} faces={['H']} start={wf(scene, 0, 'three')} />
        <Link x={(xs[1] + xs[2]) / 2} y={Y + 102} kind="HH" start={wf(scene, 0, 'in a row')} />
        <Label x={960} y={540} start={wf(scene, 0, 'three heads')} size={60} weight={900}>3 heads</Label>
        <Label x={1500} y={Y - 40} start={wf(scene, 0, 'hold')} size={84} weight={900} color={GRN}>HH: 2</Label>
      </Win>
      <Chip x={620} y={580} center start={wf(scene, 1, 'both counts')} color={VIO} size={72}># HH = # TT</Chip>
      <Chip x={1320} y={580} center start={wf(scene, 1, 'zero')} color={OK} soft size={72}>0 = 0</Chip>
      <Label x={960} y={700} start={wf(scene, 1, 'start')} size={52} color={C.muted}>like at the start</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={130} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const Y = 330;
  const coinStarts = EX.split('').map((_, i) => wf(scene, 0, 'ten') + i * 3);
  const lit = EX.split('').slice(0, 9).map((_, i) => wf(scene, 0, 'nine') + i * 4);
  const hh = wf(scene, 1, 'double heads'), tt = wf(scene, 1, 'double tails'), sw = wf(scene, 1, 'switch');
  const kinds = EX.split('').slice(0, 9).map((_, i) => gapKind(EX[i], EX[i + 1]));
  let sc = 0;
  const reveal = kinds.map((k) => (k === 'HH' ? hh : k === 'TT' ? tt : sw + 6 * sc++));
  return (
    <>
      <CoinRow str={EX} cy={Y} starts={coinStarts} />
      {/* L1: nine empty pairs light up, then L2 fills them */}
      {kinds.map((k, i) => (
        <Link key={`e${i}`} x={gx(i)} y={Y + 102} kind="_" start={lit[i]} end={reveal[i]} />
      ))}
      {kinds.map((k, i) => (
        <Link key={`f${i}`} x={gx(i)} y={Y + 102} kind={k} start={reveal[i]} />
      ))}
      <EqSplit x={960} y={170} center end={L2} size={64} parts={[[W('10 flips'), wf(scene, 0, 'ten')], [W('→ 9 pairs'), wf(scene, 0, 'nine')]]} />
      <Chip x={620} y={190} center start={hh} color={GRN} size={48}>HH</Chip>
      <Chip x={960} y={190} center start={tt} color={VIO} size={48}>TT</Chip>
      <Chip x={1300} y={190} center start={sw} color={AMB} size={48}>switch</Chip>
      <EqSplit x={100} y={560} end={INF} size={64} parts={[[T`${HHt} + ${TTt} + ${SWt} = 9`, L3 + 6]]} />
      <EqSplit x={100} y={655} size={64} parts={[[T`${HHt} + ${TTt} =`, wf(scene, 2, 'together')], [T`\text{even}`, wf(scene, 2, 'even')]]} />
      <Chip x={820} y={662} start={wf(scene, 2, 'tie')} color={OK} soft size={50}>tie → even</Chip>
      <EqSplit x={100} y={750} size={64} parts={[[T`${SWt} = 9 - \text{even}`, wf(scene, 2, 'nine', 0, 0, 0)]]} />
      <Chip x={1010} y={757} start={wf(scene, 2, 'odd')} color={AMB} size={54}>odd!</Chip>
    </>
  );
};

// ---------- solution 1: ends ----------
const Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 330;
  const t0 = 8, t1 = 118;
  const gt = (g: number) => t0 + ((t1 - t0) * (g + 0.5)) / 9;
  const sw = [1, 4, 5, 6, 8];
  const wx = 330 + 1260 * Math.min(1, Math.max(0, (f - t0) / (t1 - t0)));
  const done = sw.filter((g) => f >= gt(g)).length;
  let sx = 1;
  sw.forEach((g) => { if (f >= gt(g) - 8 && f < gt(g) + 8) sx = Math.abs(Math.cos((Math.PI * (f - (gt(g) - 8))) / 16)); });
  const side: Side = done % 2 ? 'T' : 'H';
  return (
    <>
      <CoinRow str={EX} cy={Y} links={EX.split('').slice(0, 9).map((_, i) => (sw.includes(i) ? 0 : null))} />
      <div style={{ position: 'absolute', left: wx - 40, top: 215 - 40, width: 80, height: 80, borderRadius: '50%', boxSizing: 'border-box', background: side === 'H' ? GRN : TC, color: side === 'H' ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, transform: `scaleX(${sx})`, boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{side}</div>
      <Ring cx={cxi(0)} cy={Y} r={62} color={AMB} start={wf(scene, 0, 'first')} />
      <Ring cx={cxi(9)} cy={Y} r={62} color={AMB} start={wf(scene, 0, 'last')} />
      <Chip x={960} y={560} center start={wf(scene, 0, 'odd')} color={AMB} soft size={58}>odd switches → ends differ</Chip>
    </>
  );
};

// ---------- solution 1: runs ----------
const RUNS: [number, number, 'H' | 'T'][] = [[0, 1, 'H'], [2, 4, 'T'], [5, 5, 'H'], [6, 6, 'T'], [7, 8, 'H'], [9, 9, 'T']];
const RuleCard: React.FC<{ start?: number; a?: number; b?: number }> = ({ start = 0, a = 0, b = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <Card x={1060} y={108} w={800} h={200} start={start} color={VIO} />
      <Eq x={1100} y={118} start={Math.max(a, start)} tex={T`${HHt} = \text{heads} - \text{head runs}`} size={56} />
      <Eq x={1100} y={208} start={Math.max(b, start)} tex={T`${TTt} = \text{tails} - \text{tail runs}`} size={56} />
    </>
  );
};
const Runs: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const Y = 440;
  const barY = Y + 46 + 10;
  const barStart = (k: number) => wf(scene, 0, 'runs') + k * 16;
  const centers = RUNS.map(([a, b]) => (cxi(a) + cxi(b)) / 2);
  const lab = (k: number) => wf(scene, 3, 'turns') + k * 8 - 8;
  return (
    <>
      <CoinRow str={EX} cy={Y} />
      {RUNS.map(([a, b, c], k) => (
        <Bar key={k} x1={cxi(a) - 42} x2={cxi(b) + 42} y={barY} color={c === 'H' ? GRN : VIO} start={barStart(k)} />
      ))}
      {/* L2: three tails hold two TT */}
      <Link x={gx(2)} y={Y + 102} kind="TT" start={wf(scene, 1, 'double')} end={L3} />
      <Link x={gx(3)} y={Y + 102} kind="TT" start={wf(scene, 1, 'tails', 0, 0, 1)} end={L3} />
      <Chip x={640} y={640} center start={wf(scene, 1, 'three')} end={L3} color={VIO} soft size={56}>3 tails</Chip>
      <Label x={880} y={650} start={wf(scene, 1, 'holds')} end={L3} size={56} weight={900}>→</Label>
      <Chip x={1060} y={640} center start={wf(scene, 1, 'two')} end={L3} color={VIO} size={56}>2 TT</Chip>
      <EqSplit x={960} y={740} center end={L3} size={64} parts={[[T`\text{doubles} = \text{length} - 1`, wf(scene, 1, 'fewer')]]} />
      {/* L3: the rule card */}
      <RuleCard start={L3} a={wf(scene, 2, 'double')} b={wf(scene, 2, 'double', 0, 0, 1)} />
      {/* L4: run labels and pairs */}
      {RUNS.map(([, , c], k) => (
        <Label key={k} x={centers[k]} y={Y + 76} size={60} weight={900} color={c === 'H' ? GRN : VIO} start={lab(k)} end={L5}>{c}</Label>
      ))}
      {[0, 1, 2].map((p) => (
        <Brace key={p} x1={centers[2 * p] - 20} x2={centers[2 * p + 1] + 20} y={Y + 150} color={AMB} start={wf(scene, 3, 'exactly') + p * 12} end={L5} />
      ))}
      <Label x={960} y={Y + 190} start={wf(scene, 3, 'many')} end={L5} size={56} weight={900}>as many H runs as T runs</Label>
      {/* L5 */}
      <EqSplit x={960} y={590} center size={64} parts={[[T`\text{heads} - \text{runs} = \text{tails} - \text{runs}`, wf(scene, 4, 'same')]]} end={L6} />
      <EqSplit x={960} y={690} center size={64} parts={[[T`\text{heads} = \text{tails}`, wf(scene, 4, 'tie')]]} end={L6} />
      <Chip x={1420} y={693} center start={wf(scene, 4, 'five')} end={L6} color={GRN} soft size={52}>5 H</Chip>
      <Chip x={1640} y={693} center start={wf(scene, 4, 'five', 0, 0, 1)} end={L6} color={VIO} soft size={52}>5 T</Chip>
      {/* L6 */}
      <BigOK x={210} y={595} w={1500} h={130} start={L6}>{null}</BigOK>
      <EqSplit x={960} y={617} center size={76} parts={[[W('5 of each'), wf(scene, 5, 'five')], [W('+ different ends'), wf(scene, 5, 'different')], [W('→ tie'), wf(scene, 5, 'ties')]]} />
    </>
  );
};

// ---------- solution 1: count ----------
const SAMPLES = ['HTHTTHTH', 'TTHHHTTH', 'HHTHTTHT'];
const Count: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const Y = 440;
  const end6 = lineEnd(scene, 5);
  const lock0 = wf(scene, 0, 'heads'), lock9 = wf(scene, 0, 'tails');
  const sampleT = [wf(scene, 2, 'pick') + 8, wf(scene, 2, 'heads'), wf(scene, 2, 'eight', 0, 0, 1)];
  const flipAt = wf(scene, 3, 'every');
  return (
    <>
      <RuleCard a={0} b={0} />
      <Coin cx={cxi(0)} cy={Y} faces={['_', 'H']} times={[lock0]} flipAt={flipAt} />
      {SAMPLES[0].split('').map((_, j) => (
        <Coin key={j} cx={cxi(j + 1)} cy={Y} faces={['_', SAMPLES[0][j] as Side, SAMPLES[1][j] as Side, SAMPLES[2][j] as Side]} times={sampleT} flipAt={flipAt} />
      ))}
      <Coin cx={cxi(9)} cy={Y} faces={['_', 'T']} times={[lock9]} flipAt={flipAt} />
      {/* L2 */}
      <Brace x1={cxi(1) - 46} x2={cxi(8) + 46} y={Y + 70} color={AMB} start={wf(scene, 1, 'middle')} end={L3} />
      <EqSplit x={960} y={Y + 105} center size={76} end={L3} parts={[[W('8 flips:'), wf(scene, 1, 'eight')], [<span key="h" style={{ color: GRN }}>4 H</span>, wf(scene, 1, 'four')], [<span key="t" style={{ color: VIO }}>4 T</span>, wf(scene, 1, 'four', 0, 0, 1)]]} />
      {/* L3, L4 */}
      <EqSplit x={620} y={560} center size={80} end={L5} parts={[[T`\binom{8}{4} =`, wf(scene, 2, 'choose')], [T`70`, wf(scene, 2, 'seventy')]]} lastColor={GRN} />
      <Chip x={620} y={715} center start={wf(scene, 2, 'seventy')} end={L5} color={GRN} soft size={52}>H … T</Chip>
      <EqSplit x={1300} y={560} center size={80} end={L5} parts={[[T`70`, wf(scene, 3, 'seventy')]]} lastColor={VIO} />
      <Chip x={1300} y={715} center start={wf(scene, 3, 'tails')} end={L5} color={VIO} soft size={52}>T … H</Chip>
      {/* L5, L6 */}
      <EqSplit x={960} y={575} center size={90} parts={[[T`70`, wf(scene, 4, 'seventy')], [T`+`, wf(scene, 4, 'plus')], [T`70`, wf(scene, 4, 'seventy', 0, 0, 1)], [T`= 140`, wf(scene, 5, 'forty')]]} lastColor={OK} />
      <ChoiceRow x={190} y={745} size={56} start={L5} greenAt={end6} />
      <Confetti x={1560} y={640} start={end6} seed={5} />
      <Badge x={1560} y={640} value="140" start={end6} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2: hands ----------
const HX = (i: number) => 610 + 140 * i;
const HS = 'HTTHHT';
const HandSvg: React.FC<{ y: number; start: number[]; startR: number[]; join: number[]; free: number; headGlow: number }> = ({ y, start, startR, join, glow, free, headGlow }) => {
  const f = useCurrentFrame();
  const col = (c: string) => (c === 'H' ? GRN : '#6b7280');
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {HS.split('').map((c, i) => {
        const L = i === 0 ? 44 : 24, R = i === 5 ? 44 : 24;
        const pl = ease(f, start[i], 10), pr = ease(f, startR[i], 10);
        const hg = c === 'H' ? ease(f, headGlow, 10) : 0;
        const fr = ease(f, free, 10);
        return (
          <g key={i} stroke={col(c)} strokeWidth={9} strokeLinecap="round" fill={col(c)}>
            {hg > 0 && <><circle cx={HX(i) - 40 - (30 + L - 24) * pl} cy={y - 20 - 32 * pl} r={20} fill={GRN} opacity={0.25 * hg} stroke="none" /><circle cx={HX(i) + 40 + (30 + R - 24) * pr} cy={y - 20 - 32 * pr} r={20} fill={GRN} opacity={0.25 * hg} stroke="none" /></>}
            <line x1={HX(i) - 40} y1={y - 20} x2={HX(i) - 40 - (30 + L - 24) * pl} y2={y - 20 - 32 * pl} />
            <circle cx={HX(i) - 40 - (30 + L - 24) * pl} cy={y - 20 - 32 * pl} r={13 * pl} stroke="none" />
            <line x1={HX(i) + 40} y1={y - 20} x2={HX(i) + 40 + (30 + R - 24) * pr} y2={y - 20 - 32 * pr} />
            <circle cx={HX(i) + 40 + (30 + R - 24) * pr} cy={y - 20 - 32 * pr} r={13 * pr} stroke="none" />
            {i === 0 && fr > 0 && <circle cx={HX(0) - 40 - (30 + L - 24)} cy={y - 52} r={20 + 8 * Math.sin(f / 5)} fill="none" stroke={AMB} strokeWidth={6} opacity={fr} />}
            {i === 5 && fr > 0 && <circle cx={HX(5) + 40 + (30 + R - 24)} cy={y - 52} r={20 + 8 * Math.sin(f / 5)} fill="none" stroke={AMB} strokeWidth={6} opacity={fr} />}
          </g>
        );
      })}
      {[0, 1, 2, 3, 4].map((g) => {
        const p = pop(f, join[g]);
        return f >= join[g] ? <circle key={g} cx={HX(g) + 70} cy={y - 52} r={15 * Math.min(1, p)} fill={AMB} stroke="#fff" strokeWidth={3} /> : null;
      })}
    </svg>
  );
};
const Hands: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const Y = 300;
  const colB = 520, colC = 790, colD = 1150;
  const hs = HS.split('').map((_, i) => wf(scene, 0, 'left') + i * 4);
  const hr = HS.split('').map((_, i) => wf(scene, 0, 'right') + i * 4);
  const join = [0, 1, 2, 3, 4].map((g) => wf(scene, 1, 'holds') + g * 7);
  const row = (y: number, a: string, b: string, c: string, d: string, ts: number[], strikeB: number, strikeC: number, end: number) => (
    <>
      <Eq x={100} y={y} start={ts[0]} end={end} tex={a} size={56} />
      <Eq x={colB} y={y} start={ts[1]} end={end} tex={b} size={56} />
      <Eq x={colC} y={y} start={ts[2]} end={end} tex={c} size={56} />
      <Eq x={colD} y={y} start={ts[3]} end={end} tex={d} size={56} />
      <Strike x={colB - 10} y={y + 38} w={170} start={strikeB} end={end} />
      <Strike x={colC - 10} y={y + 38} w={310} start={strikeC} end={end} />
    </>
  );
  return (
    <>
      <CoinRow str={HS} cy={Y} x0={610} starts={HS.split('').map((_, i) => wf(scene, 0, 'every') + i * 3)}
        links={[0, 1, 2, 3, 4].map((g) => (g === 3 ? wf(scene, 3, 'double') : g === 1 ? wf(scene, 4, 'tails') : wf(scene, 3, 'switch') + g))} />
      <HandSvg y={Y} start={hs} startR={hr} join={join} free={wf(scene, 1, 'free')} headGlow={wf(scene, 2, 'head')} />
      <Label x={HX(0) - 90} y={Y - 130} start={wf(scene, 1, 'free')} end={L8} size={52} weight={900} color={AMB}>free</Label>
      <Label x={HX(5) + 90} y={Y - 130} start={wf(scene, 1, 'free')} end={L8} size={52} weight={900} color={AMB}>free</Label>
      <Chip x={960} y={90} center start={wf(scene, 0, 'two', 0)} end={at(scene, 1)} color={C.ink} soft size={52}>2 hands each</Chip>
      {row(520, T`2 \cdot \text{heads} =`, T`2 \cdot ${HHt}`, T`{}+ ${SWt}`, T`{}+ \text{heads ends}`,
        [wf(scene, 2, 'twice'), wf(scene, 3, 'double'), wf(scene, 3, 'switch'), wf(scene, 3, 'heads', 0, 0, 1)], wf(scene, 4, 'doubles'), wf(scene, 4, 'switches'), L6)}
      {row(620, T`2 \cdot \text{tails} =`, T`2 \cdot ${TTt}`, T`{}+ ${SWt}`, T`{}+ \text{tails ends}`,
        [wf(scene, 4, 'tails'), wf(scene, 4, 'tails') + 6, wf(scene, 4, 'tails') + 12, wf(scene, 4, 'tails') + 18], wf(scene, 4, 'doubles'), wf(scene, 4, 'switches'), L6)}
      {/* L6 */}
      <EqSplit x={960} y={500} center size={56} end={L7} parts={[[T`2(\text{heads} - \text{tails}) =`, wf(scene, 5, 'twice')], [T`\text{heads ends} - \text{tails ends}`, wf(scene, 5, 'ends')]]} />
      <Chip x={700} y={650} center start={wf(scene, 5, 'minus')} end={L7} color={VIO} soft size={64}>−2</Chip>
      <Chip x={960} y={650} center start={wf(scene, 5, 'zero')} end={L7} color={VIO} soft size={64}>0</Chip>
      <Chip x={1220} y={650} center start={wf(scene, 5, 'two', 0, 0, 1)} end={L7} color={VIO} soft size={64}>2</Chip>
      {/* L7 */}
      <EqSplit x={880} y={500} center size={64} end={L8} parts={[[T`|\text{heads} - \text{tails}| \le 1`, wf(scene, 6, 'most')]]} />
      <Chip x={1540} y={508} center start={wf(scene, 6, 'even')} end={L8} color={C.ink} soft size={52}>10 is even</Chip>
      <BigOK x={360} y={625} w={1200} h={120} start={wf(scene, 6, 'five')} end={L8}>{null}</BigOK>
      <EqSplit x={960} y={640} center size={76} end={L8} parts={[[W('5 of each'), wf(scene, 6, 'five')], [W('+ ends differ'), wf(scene, 6, 'ends')]]} />
      {/* L8 */}
      <Card x={200} y={440} w={1520} h={380} start={L8} color={VIO} />
      <Label x={960} y={470} start={L8 + 8} size={56} weight={900} color={VIO}>When to use it</Label>
      <Label x={960} y={565} start={wf(scene, 7, 'things')} size={64} weight={900}>Things touch neighbors</Label>
      <EqSplit x={960} y={665} center size={82} parts={[[W('→ count the touches'), wf(scene, 7, 'count')], [W('two ways'), wf(scene, 7, 'two')]]} />
    </>
  );
};

// ---------- traps ----------
const Mini: React.FC<{ k: number; label: string; start: number; actEnd: number }> = ({ k, label, start, actEnd }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = f >= actEnd ? 0.4 : 1;
  return (
    <div style={{ position: 'absolute', left: 100 + k * 440, top: 120, width: 410, height: 110, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: RED, opacity: dim * ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})`, whiteSpace: 'nowrap' }}>{label}</div>
  );
};
const TrapBar: React.FC<{ y: number; w: number; color: string; start: number; children: React.ReactNode }> = ({ y, w, color, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 300, top: y, width: w * ease(f, start, 16), height: 100, borderRadius: 24, background: color, color: '#fff', display: 'flex', alignItems: 'center', paddingLeft: 28, fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden' }}>{children}</div>
  );
};
const TRAP = 'HTTTTTHHHH';
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const R2 = 38, CY = 480, X0 = 420, DX = 120;
  const tStarts = TRAP.split('').map((_, i) => (i === 0 ? wf(scene, 1, 'heads') : i <= 5 ? wf(scene, 1, 'five') + (i - 1) * 4 : wf(scene, 1, 'four') + (i - 6) * 4));
  const linkAt = TRAP.split('').slice(0, 9).map((_, i) => {
    const k = gapKind(TRAP[i], TRAP[i + 1]);
    return k === 'HH' ? wf(scene, 1, 'three') + (i - 6) * 8 : k === 'TT' ? wf(scene, 1, 'four', 0, 0, 1) + (i - 1) * 8 : null;
  });
  return (
    <>
      <Mini k={0} label="E · 252" start={wf(scene, 0, 'fifty-two')} actEnd={L(2)} />
      <Mini k={1} label="B · 112" start={wf(scene, 2, 'twelve')} actEnd={L(4)} />
      <Mini k={2} label="C · 126" start={wf(scene, 4, 'twenty-six')} actEnd={L(6)} />
      <Mini k={3} label="A · 70" start={wf(scene, 6, 'seventy')} actEnd={INF} />
      {/* E */}
      <Win from={0} to={L(2)}><Card x={100} y={260} w={1720} h={580} start={0} /></Win>
      <Chip x={960} y={330} center start={wf(scene, 0, 'five')} end={L(1)} color={GRN} soft size={56}>5 heads, 5 tails</Chip>
      <EqSplit x={960} y={470} center size={84} end={L(1)} parts={[[T`\binom{10}{5} =`, wf(scene, 0, 'five', 0, 0, 1)], [T`252`, wf(scene, 0, 'tails')]]} />
      <Chip x={960} y={300} center start={wf(scene, 1, 'five', 0, 0, 1)} end={L(2)} color={GRN} soft size={52}>5 H · 5 T</Chip>
      <CoinRow str={TRAP} cy={CY} x0={X0} dx={DX} r={R2} fs={48} starts={tStarts} end={L(2)}
        links={linkAt} />
      <Label x={960} y={690} start={wf(scene, 1, 'tails', 0, 0, 1)} end={L(2)} size={84} weight={900} color={RED}>3 ≠ 4</Label>
      {/* B */}
      <Win from={L(2)} to={L(4)}><Card x={100} y={260} w={1720} h={580} start={L(2)} /></Win>
      <Chip x={620} y={380} center start={wf(scene, 2, 'five')} end={L(3)} color={GRN} soft size={56}>5 H · 5 T</Chip>
      <Chip x={1060} y={380} center start={wf(scene, 2, 'matching')} end={L(3)} color={AMB} soft size={56}>H … H</Chip>
      <Chip x={1330} y={380} center start={wf(scene, 2, 'ends')} end={L(3)} color={AMB} soft size={56}>T … T</Chip>
      <Chip x={960} y={360} center start={wf(scene, 3, 'never')} end={L(4)} color={RED} soft size={56}>never tie</Chip>
      <EqSplit x={960} y={520} center size={100} end={L(4)} parts={[[T`252`, wf(scene, 3, 'two')], [T`-`, wf(scene, 3, 'minus')], [T`140`, wf(scene, 3, 'forty')], [T`=`, wf(scene, 3, 'leaves')], [T`112`, wf(scene, 3, 'twelve')]]} lastColor={RED} />
      {/* C */}
      <Win from={L(4)} to={L(6)}><Card x={100} y={260} w={1720} h={580} start={L(4)} /></Win>
      <EqSplit x={960} y={470} center size={100} end={L(5)} parts={[[T`252 \div 2 = 126`, wf(scene, 4, 'half')]]} />
      <Chip x={960} y={360} center start={wf(scene, 4, 'half')} end={L(5)} color={AMB} soft size={56}>half?</Chip>
      <TrapBar y={380} w={700} color={OK} start={wf(scene, 5, 'forty')}>140 tie</TrapBar>
      <TrapBar y={540} w={560} color={RED} start={wf(scene, 5, 'twelve')}>112 don&rsquo;t</TrapBar>
      {/* A */}
      <Win from={L(6)} to={INF}><Card x={100} y={260} w={1720} h={580} start={L(6)} /></Win>
      <Chip x={300} y={380} start={wf(scene, 6, 'start')} color={GRN} size={64}>H … T</Chip>
      <Label x={680} y={376} center={false} start={wf(scene, 6, 'seventy')} size={84} weight={900} color={GRN}>70</Label>
      <Chip x={300} y={560} start={wf(scene, 6, 'tails')} color={MET} size={64}>T … H</Chip>
      <Label x={680} y={556} center={false} start={wf(scene, 6, 'tails')} size={84} weight={900} color={MET}>70</Label>
      <Chip x={900} y={566} start={wf(scene, 6, 'forgot')} color={RED} size={56}>forgotten</Chip>
    </>
  );
};

// ---------- variant ----------
const QCOINS = '????????';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    {QCOINS.split('').map((_, i) => (
      <Coin key={i} cx={330 + 140 * i} cy={380} faces={['?']} start={wf(scene, 0, 'eight') + i * 4} />
    ))}
    <BigOK x={300} y={540} w={1320} h={170} start={wf(scene, 0, 'in how many')}>{null}</BigOK>
    <EqSplit x={960} y={575} center size={72} parts={[[W('8 flips'), wf(scene, 0, 'in how many')], [W('· # HH = # TT'), wf(scene, 0, 'double')], [W('· how many?'), wf(scene, 0, 'tie')]]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    {QCOINS.split('').map((_, i) => (
      <Coin key={i} cx={260 + 110 * i} cy={380} faces={['?']} />
    ))}
    <div style={{ position: 'absolute', left: 120, top: 520, width: 1080, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      8 flips · # HH = # TT · how many strings?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 3);
  const mid1 = [0, 1, 2, 3, 4, 5, 6, 7];
  const Y1 = 250, Y2 = 540;
  return (
    <>
      <Win from={0} to={L2}>
        <Chip x={500} y={330} center start={wf(scene, 0, 'four')} color={GRN} size={64}>4 H</Chip>
        <Chip x={800} y={330} center start={wf(scene, 0, 'four', 0, 0, 1)} color={VIO} size={64}>4 T</Chip>
        <Chip x={1240} y={330} center start={wf(scene, 0, 'different')} color={AMB} size={64}>ends differ</Chip>
      </Win>
      {/* row 1: H _ _ _ _ _ _ T */}
      <Coin cx={cxi(0, 330)} cy={Y1} faces={['H']} start={L2 + 4} />
      {mid1.slice(1, 7).map((i) => <Coin key={i} cx={cxi(i, 330)} cy={Y1} faces={['_']} start={L2 + 4 + i * 2} />)}
      <Coin cx={cxi(7, 330)} cy={Y1} faces={['T']} start={wf(scene, 1, 'tails')} />
      <Brace x1={cxi(1, 330) - 46} x2={cxi(6, 330) + 46} y={Y1 + 60} color={AMB} start={wf(scene, 1, 'middle')} />
      <EqSplit x={960} y={Y1 + 100} center size={76} parts={[[W('6 flips: 3 H'), wf(scene, 1, 'three')], [T`\binom{6}{3} =`, wf(scene, 1, 'choose')], [T`20`, wf(scene, 1, 'twenty')]]} lastColor={GRN} />
      <Chip x={1480} y={Y1 - 34} center start={wf(scene, 1, 'twenty')} color={GRN} soft size={64}>20</Chip>
      {/* row 2: mirror */}
      <Coin cx={cxi(0, 330)} cy={Y2} faces={['T']} start={wf(scene, 2, 'mirror')} />
      {mid1.slice(1, 7).map((i) => <Coin key={i} cx={cxi(i, 330)} cy={Y2} faces={['_']} start={wf(scene, 2, 'mirror') + i * 2} />)}
      <Coin cx={cxi(7, 330)} cy={Y2} faces={['H']} start={wf(scene, 2, 'mirror') + 16} />
      <Chip x={1480} y={Y2 - 34} center start={wf(scene, 2, 'count')} color={VIO} soft size={64}>20</Chip>
      {/* L4 */}
      <Confetti x={1150} y={760} start={end} seed={9} />
      <Badge x={1150} y={760} value="40" start={wf(scene, 3, 'forty')} />
      <Label x={700} y={725} start={wf(scene, 3, 'forty')} size={80} weight={900} color={OK}>40 strings</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const Y = 540;
  return (
    <>
      <EqSplit x={960} y={200} center size={84} end={L2 + 400} parts={[[W('HH = TT →'), wf(scene, 0, 'tie')], [W('5 of each'), wf(scene, 0, 'five')], [W('+ different ends'), wf(scene, 0, 'different')]]} />
      <CoinRow str={EX} cy={Y} start={wf(scene, 0, 'count')} end={L2 + 400}
        links={EX.split('').slice(0, 9).map((_, i) => (EX[i] !== EX[i + 1] ? wf(scene, 0, 'switches') + i * 3 : null))} />
      <SignOff start={at(scene, 1, 0.1)} text="Toss ten coins tonight!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-ends': Ends,
  'sol1-runs': Runs,
  'sol1-count': Count,
  sol2: Hands,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): round coins in two rows with HH / TT link chips. No answer, no choices.
export const Thumb: React.FC = () => {
  const rows = ['HHTTT', 'HTHHT'];
  const dx = 118, r = 46;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Tie', <span key="g" style={{ color: RED }}>Game?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 600 }}>
        {rows.map((s, k) => (
          <div key={k} style={{ position: 'absolute', left: 0, top: k * 190 }}>
            {s.split('').map((c, i) => (
              <div key={i} style={{ position: 'absolute', left: 30 + i * dx, top: 0, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: c === 'H' ? GRN : TC, color: c === 'H' ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{c}</div>
            ))}
            {s.split('').slice(0, 4).map((c, i) => {
              const kd = gapKind(c, s[i + 1]);
              return (
                <div key={i} style={{ position: 'absolute', left: 30 + i * dx + dx / 2 + r - 50, top: 2 * r + 10, width: 100, height: 58, borderRadius: 999, background: kd === 'HH' ? GRN : kd === 'TT' ? VIO : AMB, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900 }}>
                  {kd === 'S' ? <svg width={60} height={30} viewBox="0 0 86 44"><polyline points="8,34 24,10 40,34 56,10 76,34" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></svg> : kd}
                </div>
              );
            })}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 70, top: 410, background: AMB, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 92, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)', whiteSpace: 'nowrap' }}>HH = TT ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void gc;
void vc;
void rc;
void VT;
void NEU;
