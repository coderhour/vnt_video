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

export const SLUG = '2026-12-24-prime-sum-and-difference';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUTE = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). A phrase that isn't there throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (nth ${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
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

const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- tiles (the ladder: 2 below / our prime / 2 above) ----------
type Kind = 'blank' | 'plain' | 'ok' | 'red' | 'mid';
type KF = [number, string, Kind];
const KS: Record<Kind, { b: string; bg: string; c: string }> = {
  blank: { b: '#cfd4e2', bg: '#f1f3f8', c: '#aab1c3' },
  plain: { b: '#cfd4e2', bg: '#fff', c: C.ink },
  ok: { b: GRN, bg: '#fff', c: GRN },
  red: { b: RED, bg: '#fff', c: RED },
  mid: { b: VIO, bg: C.violetSoft, c: VIO },
};
/** A tile whose text and look follow keyframes [frame, text, kind] (the last one at or before the frame wins; `def` before the first). */
const Tile: React.FC<{ x?: number; y: number; w?: number; h?: number; kf: KF[]; def?: string; defKind?: Kind; show?: number; size?: number }> = ({
  x = LX, y, w = LW, h = LH, kf, def = '?', defKind = 'blank', show = 0, size,
}) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  let cur: KF | null = null;
  for (const k of kf) if (f >= k[0]) cur = k;
  const text = cur ? cur[1] : def;
  const s = KS[cur ? cur[2] : defKind];
  const p = Math.min(1.08, pop(f, cur ? Math.max(cur[0], show) : show));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `7px solid ${s.b}`, background: s.bg, color: s.c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size ?? (text.length > 3 ? 48 : 80), fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, boxShadow: cur && cur[2] === 'mid' ? `0 0 26px ${VIO}66` : 'none' }}>
      {text}
    </div>
  );
};
const LX = 300, LW = 280, LH = 120;
const LY = { top: 200, mid: 400, bot: 600 };
/** "↑ +2" / "↓ −2" in the gap between two ladder tiles (gap 0 = top/mid, 1 = mid/bottom). */
const Arrow: React.FC<{ gap: 0 | 1; text: string; start: number; end?: number }> = ({ gap, text, start, end }) => (
  <Label x={LX + LW / 2} y={gap === 0 ? 336 : 532} start={start} end={end} size={48} color={VIO}>{text}</Label>
);
const LBL = LX + LW + 40;
/** Leftover badge left of a ladder tile. */
const LBadge: React.FC<{ y: number; v: number | null; glow?: number; end?: number }> = ({ y, v, glow = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (v === null || f >= end) return null;
  const g = f >= glow;
  return (
    <div style={{ position: 'absolute', left: 130, top: y + 5, width: 110, height: 110, borderRadius: '50%', boxSizing: 'border-box', background: g ? OK : '#fff', color: g ? '#fff' : VIO, border: `7px solid ${g ? OK : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, boxShadow: g ? `0 0 ${20 + 8 * Math.sin((f - glow) / 5)}px ${OK}` : 'none' }}>{v}</div>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: string) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many prime numbers can be written both as the {mk(m1, 'sum of two primes')} and as the {mk(m2, 'difference of two primes')}?
    </div>
  );
};
const CHOICES = ['0', '1', '2', '3', '4'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const sum = wf(scene, 0, 'sum');
  const diff = wf(scene, 0, 'difference');
  return (
    <>
      <Tile x={860} y={330} w={200} h={200} kf={[[0, '?', 'mid']]} size={130} />
      <EqSplit x={400} y={380} center size={92} parts={[[T`\square + \square`, sum]]} />
      <Label x={745} y={375} start={sum + 8} size={96} color={MUTE}>→</Label>
      <Label x={1175} y={375} start={diff + 8} size={96} color={MUTE}>←</Label>
      <EqSplit x={1520} y={380} center size={92} parts={[[T`\square - \square`, diff]]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['zero', 'one', 'two', 'three', 'four'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard y={250} w={1800} sz={52} m1={wf(scene, 2, 'sum')} m2={wf(scene, 2, 'difference')} />
      <ChoiceRow x={60} y={540} size={68} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const PRIMES_LINE = [2, 3, 5, 7, 11, 13, 17, 19, 23];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lim = wf(scene, 1, 'limit');
  const big = wf(scene, 1, 'big');
  return (
    <>
      <QCard w={1800} sz={50} y={150} />
      <ChoiceRow x={60} y={365} size={56} />
      <Card x={100} y={500} w={800} h={140} start={wf(scene, 0, 'prime', 0, 0, 1)} color={GRN} />
      <Label x={500} y={540} start={wf(scene, 0, 'prime', 0, 0, 1)} size={64} color={C.ink}>prime + prime</Label>
      <Card x={1020} y={500} w={800} h={140} start={wf(scene, 0, 'prime', 0, 0, 3)} color={VIO} />
      <Label x={1420} y={540} start={wf(scene, 0, 'prime', 0, 0, 3)} size={64} color={C.ink}>prime − prime</Label>
      {f >= lim && (
        <div style={{ position: 'absolute', left: 0, top: 690, width: 1920, height: 120, opacity: ease(f, lim, 12), WebkitMaskImage: 'linear-gradient(to right, #000 55%, transparent 98%)', maskImage: 'linear-gradient(to right, #000 55%, transparent 98%)' }}>
          <div style={{ position: 'absolute', left: 100, top: 84, width: 1800, height: 8, borderRadius: 4, background: '#cfd4e2' }} />
          {PRIMES_LINE.map((p, k) => (
            <div key={p} style={{ position: 'absolute', left: 100 + k * 190, top: 8, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, big + k * 5, 8) }}>{p}</div>
          ))}
        </div>
      )}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={130} />
    <ChoiceRow x={60} y={430} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: parity ----------
const PRIMES_ROW = [2, 3, 5, 7, 11, 13];
const PX = 100;
const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const tStart = w(0, 'prime');
  const two = w(0, 'two');
  const odd = w(0, 'odd');
  const top = w(6, 'go');
  return (
    <>
      <Win to={L(4)}>
        {PRIMES_ROW.map((p, k) => {
          const s = tStart + k * 4;
          if (f < s) return null;
          const even = p === 2 && f >= two;
          return (
            <div key={p} style={{ position: 'absolute', left: PX + k * 130, top: 140, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: even ? C.violetSoft : '#e8eaf1', border: `6px solid ${even ? VIO : '#cfd4e2'}`, transform: `scale(${pop(f, s)})`, color: C.ink }}>{p}</div>
          );
        })}
        <Label x={PX + 55} y={262} start={two + 2} size={52} color={VIO}>even</Label>
        {[1, 2, 3, 4, 5].map((k) => <Label key={k} x={PX + k * 130 + 55} y={262} start={odd + (k - 1) * 4} size={52} color={C.muted}>odd</Label>)}
        <Strike x={PX - 6} y={190} w={122} start={w(1, 'out')} />
      </Win>
      <Win from={L(1) - 4} to={w(2, 'odd')}>
        <EqSplit x={1000} y={170} parts={[[T`2 + 2 =`, w(1, 'plus')], [T`4`, w(1, 'four')]]} />
      </Win>
      <Win from={L(2) - 4} to={w(3, 'our')}>
        <EqSplit x={1000} y={220} parts={[[T`\text{odd} =`, w(2, 'odd')], [T`\text{odd}`, w(2, 'odd', 2)], [T`{} + ${vc('\\text{even}')}`, w(2, 'even')]]} />
      </Win>
      <Win from={L(3) - 4} to={L(5)}>
        <EqSplit x={1000} y={220} parts={[[T`\text{our prime} =`, w(3, 'our')], [T`${vc('2')}`, w(3, 'two')], [T`{} + \square`, w(3, 'plus')]]} />
      </Win>
      <Win from={L(5) - 4}>
        <EqSplit x={1000} y={220} parts={[[T`\text{our prime} =`, w(5, 'difference')], [T`\square`, w(5, 'prime')], [T`{} - ${vc('2')}`, w(5, 'two')]]} />
      </Win>
      {/* the ladder: only the middle tile first, the lower tile on L5, the upper one on L7 */}
      <Tile y={LY.mid} kf={[[w(3, 'our'), 'our prime', 'mid']]} show={w(3, 'our')} />
      <Tile y={LY.bot} kf={[[w(4, 'prime', 1), 'prime', 'ok']]} show={w(4, 'go')} />
      <Tile y={LY.top} kf={[[w(6, 'prime', 1), 'prime', 'ok']]} show={top} />
      <Arrow gap={1} text="↓ −2" start={w(4, 'down')} />
      <Arrow gap={0} text="↑ +2" start={w(6, 'up')} />
      <Label x={LBL} y={LY.bot + 32} start={w(4, 'down')} size={52} color={C.muted} center={false}>2 below</Label>
      <Label x={LBL} y={LY.top + 32} start={w(6, 'up')} size={52} color={C.muted} center={false}>2 above</Label>
    </>
  );
};

// ---------- solution 1: three primes, one is a multiple of 3 ----------
const SETS = [[1, 0, 2], [2, 1, 0], [0, 2, 1]]; // leftovers (bottom, middle, top) of three numbers 2 apart: all three cases, ending with the 0 at the bottom
const TRIES: [string, string, string][] = [['5, 7, ', '9', ''], ['', '9', ', 11, 13'], ['11, 13, ', '15', '']]; // the three tries, the non-prime in red
const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const blank = (i: number, p: string): KF => [w(i, p), '?', 'blank'];
  const B: KF[] = [
    [w(1, 'five'), '5', 'ok'], blank(1, 'eleven'), [w(1, 'nine', 1), '9', 'red'],
    blank(2, 'thirteen'), [w(2, 'eleven'), '11', 'ok'],
    blank(3, 'divide'), [w(3, 'seven'), '7', 'plain'],
    blank(5, 'adding'),
    [w(8, 'three'), '3', 'ok'],
  ];
  const M: KF[] = [
    [w(1, 'seven'), '7', 'mid'], [w(1, 'eleven'), '11', 'mid'], [w(2, 'thirteen'), '13', 'mid'],
    blank(3, 'divide'), [w(3, 'nine'), '9', 'plain'],
    blank(5, 'adding'),
    [w(8, 'five'), '5', 'plain'], [w(8, 'five', 1), '5', 'mid'],
  ];
  const Tp: KF[] = [
    [w(1, 'nine'), '9', 'red'], blank(1, 'eleven'), [w(1, 'thirteen'), '13', 'ok'],
    blank(2, 'thirteen'), [w(2, 'fifteen'), '15', 'red'],
    blank(3, 'divide'), [w(3, 'eleven'), '11', 'plain'],
    blank(5, 'adding'),
    [w(8, 'seven'), '7', 'ok'],
  ];
  // leftover badges: spoken one by one on L5, then cycling on a blank ladder (L6) until "zero"
  const b1 = w(4, 'one'), b0 = w(4, 'zero'), b2 = w(4, 'two');
  const cy = w(5, 'adding'), zero = w(5, 'zero');
  const cyc = f >= cy ? SETS[Math.min(2, Math.floor((f - cy) / 65))] : null;
  const vB = cyc ? cyc[0] : f >= b1 ? 1 : null;
  const vM = cyc ? cyc[1] : f >= b0 ? 0 : null;
  const vT = cyc ? cyc[2] : f >= b2 ? 2 : null;
  const bEnd = L(7);
  const g = (v: number | null) => (v === 0 ? zero + 6 : INF);
  const l8 = L(8) + 55;
  const tryAt = [w(1, 'nine'), w(1, 'nine', 1), w(2, 'fifteen')];
  return (
    <>
      <Tile y={LY.top} kf={Tp} />
      <Tile y={LY.mid} kf={M} />
      <Tile y={LY.bot} kf={B} />
      <Arrow gap={1} text="↑ +2" start={w(0, 'two')} />
      <Arrow gap={0} text="↑ +2" start={w(0, 'two', 1)} />
      <Label x={LBL} y={LY.bot + 32} start={w(0, 'below')} size={52} color={C.muted} center={false}>2 below</Label>
      <Label x={LBL} y={LY.mid + 32} start={w(0, 'our')} end={w(3, 'seven')} size={52} color={C.muted} center={false}>our prime</Label>
      <Label x={LBL} y={LY.mid + 32} start={cy} size={52} color={C.muted} center={false}>our prime</Label>
      {TRIES.map(([a, bad, b], k) => (
        <Label key={k} x={1000} y={220 + k * 110} start={tryAt[k]} end={L(3)} size={64} center={false}>{a}<span style={{ color: RED }}>{bad}</span>{b}<span style={{ color: RED }}> ✗</span></Label>
      ))}
      <Label x={LBL} y={LY.top + 32} start={w(0, 'above')} size={52} color={C.muted} center={false}>2 above</Label>
      <Label x={185} y={140} start={w(3, 'leftovers')} end={bEnd} size={48} color={VIO}>leftover</Label>
      <LBadge y={LY.bot} v={vB} glow={g(vB)} end={bEnd} />
      <LBadge y={LY.mid} v={vM} glow={g(vM)} end={bEnd} />
      <LBadge y={LY.top} v={vT} glow={g(vT)} end={bEnd} />
      <Chip x={1000} y={200} start={w(3, 'divide')} end={L(4)} color={VIO} soft size={52}>÷ 3 → leftover</Chip>
      <Win from={L(5) - 4} to={w(6, 'multiple')}>
        <Chip x={1000} y={190} start={w(5, 'two')} color={VIO} soft size={52}>+2: new leftover</Chip>
        <Chip x={1000} y={305} start={w(5, 'four')} color={VIO} soft size={52}>+4: new leftover</Chip>
        <Chip x={1000} y={420} start={w(5, 'differ')} color={GRN} size={52}>all three differ</Chip>
        <Chip x={1000} y={535} start={zero} color={OK} size={52}>one leftover is 0</Chip>
      </Win>
      <Win from={L(6) - 4} to={w(7, 'other')}>
        <EqSplit x={1000} y={680} parts={[[T`\text{leftover } 0 =`, w(6, 'one')], [T`\text{multiple of } 3`, w(6, 'multiple')]]} />
        <Tile x={1000} y={250} w={200} h={140} kf={[[w(6, 'three', 2), '3', 'ok']]} show={w(6, 'three', 2)} />
      </Win>
      <Win from={L(7) - 4} to={l8}>
        <Label x={1000} y={200} start={w(7, 'other')} size={52} color={C.muted} center={false}>3 in the middle:</Label>
        <EqSplit x={1000} y={270} parts={[[T`3 - 2 =`, w(7, 'first', 1)], [rc('1'), w(7, 'one')]]} />
        <Label x={1000} y={400} start={w(7, 'or')} size={52} color={C.muted} center={false}>3 on top:</Label>
        <EqSplit x={1000} y={470} parts={[[T`3 - 4`, w(7, 'or')], [rc('< 0'), w(7, 'zero')]]} />
      </Win>
      <Win from={L(9) - 4} to={w(10, 'five')}>
        <Confetti x={1400} y={400} start={w(9, 'one')} seed={5} />
        <Badge x={1400} y={400} value="1" start={w(9, 'one')} />
      </Win>
      <ChoiceRow x={700} y={720} size={60} start={w(9, 'choice')} greenAt={w(9, 'b')} />
      <Win from={L(10) - 4}>
        <EqSplit x={1000} y={250} parts={[[T`5 =`, w(10, 'five')], [T`2 + {}`, w(10, 'two')], [T`3`, w(10, 'three')]]} />
        <EqSplit x={1000} y={350} parts={[[T`5 =`, w(10, 'five', 1)], [T`7 - {}`, w(10, 'seven')], [T`2`, w(10, 'two', 1)]]} />
      </Win>
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- solution 2: multiples of six ----------
const NX = (n: number) => 120 + (n - 5) * 88;
const NY = 410;
const POSTS = [6, 12, 18, 24];
const PR = [5, 7, 11, 13, 17, 19, 23];
const EVEN = [8, 10, 14, 16, 20, 22];
const X3 = [9, 15, 21];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const numAt = w(0, 'multiples');
  const postAt = w(0, 'six');
  const primeAt = w(0, 'right');
  const evAt = w(1, 'even');
  const x3At = w(1, 'multiples');
  const stripAt = L(2);
  const post1 = w(2, 'six'), post2 = w(3, 'between');
  const lbl = w(4, 'two', 1);
  const mid = NX(6) / 2 + NX(12) / 2;
  const strip: [number, string, string, KF[]][] = [
    [410, '2 below', 'b', [[w(5, 'two'), '2', 'ok'], [w(5, 'three'), '3', 'ok']]],
    [810, 'our prime', 'm', [[w(5, 'four'), '4', 'red'], [w(5, 'three'), '?', 'blank'], [w(5, 'five'), '5', 'mid']]],
    [1210, '2 above', 't', [[w(5, 'five') + 10, '7', 'ok']]],
  ];
  return (
    <>
      {f >= numAt && Array.from({ length: 20 }, (_, i) => i + 5).map((n) => {
        const post = POSTS.includes(n), pr = PR.includes(n);
        const s = numAt + (n - 5) * 2;
        const lit = pr && f >= primeAt + PR.indexOf(n) * 8;
        return (
          <div key={n} style={{ position: 'absolute', left: NX(n) - 40, top: NY, width: 80, height: 64, borderRadius: 16, textAlign: 'center', lineHeight: '64px', fontSize: 48, fontWeight: 900, color: lit ? GRN : post ? VIO : '#9aa3b8', background: lit ? 'rgba(12,194,129,0.16)' : 'transparent', border: lit ? `4px solid ${GRN}` : '4px solid transparent', boxSizing: 'border-box', opacity: ease(f, s, 8) }}>{n}</div>
        );
      })}
      {POSTS.map((n, k) => f >= postAt + k * 8 && (
        <div key={n} style={{ position: 'absolute', left: NX(n) - 6, top: NY + 76, width: 12, height: 130, borderRadius: 6, background: VIO, transform: `scaleY(${ease(f, postAt + k * 8, 10)})`, transformOrigin: '50% 0' }} />
      ))}
      {EVEN.map((n, k) => <Label key={n} x={NX(n)} y={NY + 76} start={evAt + k * 5} size={48} color={MUTE}>even</Label>)}
      {X3.map((n, k) => <Label key={n} x={NX(n)} y={NY + 146} start={x3At + k * 6} size={48} color={AMB}>×3</Label>)}
      {/* the strip: 2 below / our prime / 2 above, with a post between */}
      {strip.map(([x, def, key, kf]) => <Tile key={key} x={x} y={150} w={300} h={110} kf={kf} def={def} show={stripAt} size={48} />)}
      {f >= post1 && f < L(5) && <div style={{ position: 'absolute', left: 754, top: 140, width: 12, height: 130, borderRadius: 6, background: VIO, transform: `scaleY(${ease(f, post1, 10)})`, transformOrigin: '50% 0' }} />}
      {f >= post2 && f < L(5) && <div style={{ position: 'absolute', left: 1154, top: 140, width: 12, height: 130, borderRadius: 6, background: VIO, transform: `scaleY(${ease(f, post2, 10)})`, transformOrigin: '50% 0' }} />}
      <Label x={760} y={278} start={post1} end={lbl} size={48} color={VIO}>multiple of 6</Label>
      <Label x={1160} y={278} start={post2} end={lbl} size={48} color={VIO}>multiple of 6</Label>
      {/* L5: the two posts would be only 2 apart (red); real posts are 6 apart */}
      <div style={{ position: 'absolute', left: 760, top: 300, width: 400 * ease(f, w(4, 'two', 1), 12), height: 8, borderRadius: 4, background: RED, opacity: f >= w(4, 'two', 1) && f < L(5) ? 1 : 0 }} />
      <Label x={960} y={318} start={w(4, 'apart')} end={L(5)} size={48} color={RED}>only 2 apart ✗</Label>
      <Win from={w(4, 'impossible')} to={L(5)}>
        <div style={{ position: 'absolute', left: NX(6), top: 640, width: NX(12) - NX(6), height: 8, borderRadius: 4, background: GRN }} />
        <Label x={mid} y={656} size={52} color={GRN}>6 apart</Label>
      </Win>
      <Chip x={960} y={700} center start={w(6, 'close')} color={VIO} soft size={56}>primes that sit close together</Chip>
    </>
  );
};

// ---------- traps ----------
const Slot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 20, border: '5px dashed #b9bfd0', opacity: ease(f, start, 8) }} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const red = w(3, 'one');
  const one = (red2: boolean) => (red2 ? rc('1') : '1');
  const r1 = T`${one(f >= red)} + ${one(f >= red)} =`;
  const r2 = T`${one(f >= red)} + 2 =`;
  return (
    <>
      {/* A */}
      <Card x={60} y={150} w={880} h={300} start={0} />
      <Label x={100} y={165} center={false} size={72} weight={900} color={RED} start={w(0, 'zero')}>A · 0</Label>
      <Label x={100} y={270} center={false} size={56} color={RED} start={w(0, 'thinking')}>"no 2 allowed"</Label>
      <Strike x={100} y={306} w={400} start={w(0, 'used')} />
      <Label x={100} y={350} center={false} size={56} color={GRN} start={w(0, 'but')}>2 is prime ✓</Label>
      {/* C */}
      <Card x={980} y={150} w={880} h={300} start={w(1, 'choice')} />
      <Label x={1020} y={165} center={false} size={72} weight={900} color={RED} start={w(1, 'two')}>C · 2</Label>
      <EqSplit x={1020} y={255} parts={[[T`5 - 3 =`, w(1, 'five')], [T`2`, w(1, 'but')]]} />
      <Label x={1380} y={262} center={false} size={56} color={GRN} start={w(1, 'but')}>✓</Label>
      <EqSplit x={1020} y={340} parts={[[T`\square + \square = 2`, w(1, 'sum')]]} />
      <Strike x={1020} y={384} w={345} start={w(1, 'primes')} />
      {/* D */}
      <Card x={60} y={480} w={880} h={340} start={w(2, 'choice')} />
      <Label x={100} y={495} center={false} size={72} weight={900} color={RED} start={w(2, 'three')}>D · 3</Label>
      <EqSplit x={100} y={565} parts={[[r1, w(2, 'two')], [T`2`, w(2, 'two')]]} />
      <EqSplit x={100} y={638} parts={[[r2, w(2, 'three', 1)], [T`3`, w(2, 'three', 1)]]} />
      <Label x={100} y={725} center={false} size={52} color={RED} start={w(3, 'isn\'t')}>1 isn't prime</Label>
      <Label x={480} y={725} center={false} size={52} color={RED} start={w(3, 'stay')}>2 and 3 stay out</Label>
      {/* E */}
      <Card x={980} y={480} w={880} h={340} start={w(4, 'choice')} />
      <Label x={1020} y={495} center={false} size={72} weight={900} color={RED} start={w(4, 'four')}>E · 4</Label>
      <Slot x={1260} y={600} start={w(4, 'three')} />
      <Slot x={1380} y={600} start={w(4, 'three', 0) + 6} />
      <Slot x={1500} y={600} start={w(4, 'three', 0) + 12} />
      <Chip x={1020} y={605} start={w(4, 'five')} color={GRN} size={60}>5</Chip>
      <Label x={1020} y={735} center={false} size={52} color={RED} start={w(4, 'even')}>not even one more</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Three prime numbers go up by 10 each time. What do the three primes add up to?
    </div>
  );
};
const VX = [460, 960, 1460];
const Variant: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'three');
  const ten = wf(scene, 0, 'ten');
  const add = wf(scene, 1, 'add');
  return (
    <>
      <Chip x={60} y={150} start={0} end={at(scene, 1) - 2} color={GRN} size={56}>Your turn!</Chip>
      <VCard w={1800} sz={52} start={at(scene, 1) - 2} />
      {VX.map((x, k) => <Tile key={k} x={x - 120} y={420} w={240} h={130} kf={[]} show={three + k * 6} />)}
      <Label x={710} y={450} start={ten} size={52} color={VIO}>+10 →</Label>
      <Label x={1210} y={450} start={ten + 8} size={52} color={VIO}>+10 →</Label>
      <Chip x={960} y={640} center start={add} color={VIO} soft size={60}>sum = ?</Chip>
    </>
  );
};
const PX2 = [230, 630, 1030];
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1240} sz={50} y={250} />
    {PX2.map((x, k) => <Tile key={k} x={x - 100} y={480} w={200} h={120} kf={[]} />)}
    <Label x={430} y={500} size={52} color={VIO}>+10</Label>
    <Label x={830} y={500} size={52} color={VIO}>+10</Label>
    <Chip x={630} y={660} center start={0} color={VIO} soft size={56}>sum = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const BCOL = [AMB, '#3c83f6', VIO];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const ten = w(0, 'ten'), twenty = w(0, 'twenty'), differ = w(0, 'differ');
  const zero = w(1, 'zero');
  const first = w(2, 'first');
  const end = lineEnd(scene, 4);
  const known = [first, w(3, 'thirteen'), w(3, 'twenty-three')]; // 3, 13, 23 leave 0, 1, 2
  return (
    <>
      <Tile x={340} y={400} w={240} h={130} kf={[[first, '3', 'ok'], [w(3, 'three'), '3', 'ok']]} />
      <Tile x={840} y={400} w={240} h={130} kf={[[w(3, 'thirteen'), '13', 'ok']]} />
      <Tile x={1340} y={400} w={240} h={130} kf={[[w(3, 'twenty-three'), '23', 'ok']]} />
      <Label x={710} y={430} start={ten} size={52} color={VIO}>+10 →</Label>
      <Label x={1210} y={430} start={ten + 8} size={52} color={VIO}>+10 →</Label>
      {f >= twenty && (
        <svg width="1920" height="1080" style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, twenty, 10) }}>
          <path d="M 460 562 Q 960 676 1460 562" fill="none" stroke={VIO} strokeWidth="8" strokeLinecap="round" />
          <path d="M 1436 537 L 1462 562 L 1428 573" fill="none" stroke={VIO} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Label x={960} y={630} start={twenty} size={52} color={VIO}>+20</Label>
      <Chip x={960} y={700} center start={w(0, 'multiple')} end={zero - 4} color={RED} soft size={52}>10 and 20: not multiples of 3</Chip>
      {VX.map((x, k) => (
        <div key={k} style={{ position: 'absolute', left: x - 55, top: 260, width: 110, height: 110, borderRadius: '50%', boxSizing: 'border-box', background: BCOL[k], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: f >= differ ? 1 : 0, transform: `scale(${f >= differ ? pop(f, differ + k * 5) : 0})` }}>{f >= known[k] ? k : '?'}</div>
      ))}
      <Label x={960} y={180} start={differ} end={L(2)} size={52} color={C.ink}>3 different leftovers</Label>
      <Chip x={100} y={640} start={zero} end={L(2)} color={OK} size={52}>one leftover is 0</Chip>
      <Chip x={100} y={740} start={w(1, 'multiple')} end={L(2)} color={VIO} soft size={52}>multiple of 3</Chip>
      <Win from={w(1, 'itself')} to={L(3)}>
        <Tile x={1300} y={690} w={160} h={130} kf={[[w(1, 'itself'), '3', 'ok']]} show={w(1, 'itself')} />
      </Win>
      <Win from={L(2) - 2} to={w(3, 'all')}>
        <EqSplit x={100} y={720} parts={[[T`3 - 10`, w(2, 'minus')], [rc('< 0'), w(2, 'below')]]} />
      </Win>
      <Win from={L(3) - 2}>
        <EqSplit x={400} y={700} parts={[[T`3 + 13 + 23 =`, w(3, 'their')], [T`?`, w(3, 'is')]]} end={L(4)} />
        <Chip x={980} y={705} start={w(3, 'all')} end={L(4)} color={GRN} size={52}>all prime ✓</Chip>
      </Win>
      <Win from={L(4) - 2}>
        <EqSplit x={400} y={700} parts={[[T`3 + 13 + 23 =`, L(4)], [T`39`, w(4, 'thirty-nine')]]} />
        <Confetti x={1500} y={720} start={w(4, 'thirty-nine')} seed={9} />
        <Badge x={1500} y={720} value="39" start={w(4, 'thirty-nine')} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lf = wf(scene, 1, 'leftovers');
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const e1 = w(1, 'look');
  const t0 = w(1, 'pattern');
  return (
    <>
      <Chip x={960} y={200} center start={w(0, 'odd')} end={e1} color={GRN} soft size={64}>odd prime</Chip>
      <Label x={960} y={320} start={w(0, 'from')} end={e1} size={64} color={C.muted}>↓</Label>
      <Chip x={960} y={410} center start={w(0, 'two')} end={e1} color={VIO} soft size={64}>prime + prime</Chip>
      <Label x={960} y={530} start={w(0, 'one')} end={e1} size={64} color={C.muted}>↓</Label>
      <Chip x={960} y={620} center start={w(0, 'two', 1)} end={e1} color={GRN} size={72}>one of them is 2</Chip>
      <Tile y={LY.bot} kf={[[t0, '3', 'ok']]} show={t0} />
      <Tile y={LY.mid} kf={[[t0 + 6, '5', 'ok']]} show={t0 + 6} />
      <Tile y={LY.top} kf={[[t0 + 12, '7', 'ok']]} show={t0 + 12} />
      <Arrow gap={1} text="↑ +2" start={t0 + 8} />
      <Arrow gap={0} text="↑ +2" start={t0 + 14} />
      <LBadge y={LY.bot} v={f >= lf ? 0 : null} end={L(2)} />
      <LBadge y={LY.mid} v={f >= lf + 10 ? 2 : null} end={L(2)} />
      <LBadge y={LY.top} v={f >= lf + 20 ? 1 : null} end={L(2)} />
      <Chip x={1000} y={400} start={w(1, 'look')} end={L(2)} color={VIO} soft size={56}>look at the leftovers</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-parity': Parity,
  'sol1-three': Three,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a "?" tile between a sum and a difference of two blanks. No answer, no numbers, no choices.
export const Thumb: React.FC = () => {
  const pill = (tex: string) => (
    <div style={{ background: '#fff', borderRadius: 36, padding: '2px 40px', boxShadow: '0 8px 28px rgba(30,40,80,0.12)', border: `5px solid ${C.line}` }}>
      <Tex tex={tex} size={80} color={C.ink} />
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Both', <span key="w" style={{ color: RED }}>Ways?</span>]}>
      <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        {pill(T`\square + \square`)}
        <div style={{ fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: 1 }}>↓</div>
        <div style={{ width: 170, height: 170, boxSizing: 'border-box', borderRadius: 36, border: `10px solid ${VIO}`, background: C.violetSoft, color: VIO, fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 32px ${VIO}55` }}>?</div>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: 1 }}>↑</div>
        {pill(T`\square - \square`)}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
