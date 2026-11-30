import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-square-maker-multiplier';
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
const BLU = C.blue;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const TEAL = '#14b8a6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). `nth` = which occurrence, `skip` = word within the phrase. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ').filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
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

const Dim: React.FC<{ x?: number; y?: number; from?: number; to?: number; w?: number; children: React.ReactNode }> = ({ x = 0, y = 0, from = 0, to = INF, w, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ---------- the equation tile: k x m = perfect square ----------
const TileEq: React.FC<{ cx: number; y: number; s?: number; start?: number; end?: number; mShow?: string; over?: [string, number, number]; caps?: [string, number][]; shimmer?: boolean }> = ({
  cx, y, s = 1, start = 0, end = INF, mShow = '?', over, caps = [['multiplier', 0]], shimmer = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const T0 = 150 * s;
  const shown = over && f >= over[1] && f < over[2] ? over[0] : mShow;
  const cap = [...caps].filter(([, a]) => f >= a).pop();
  const glow = shimmer && shown === '?' ? 8 + 12 * Math.sin(f / 5) : 0;
  const tile = (bg: string, bd: string, color: string, txt: string, extra?: React.CSSProperties) => (
    <div style={{ width: T0, height: T0, boxSizing: 'border-box', borderRadius: 22 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100 * s, fontWeight: 900, fontStyle: 'italic', background: bg, color, border: `${Math.max(4, 6 * s)}px solid ${bd}`, ...extra }}>{txt}</div>
  );
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22 * s, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tile(NEU, '#cfd4e2', C.ink, 'k')}
      <span style={{ fontSize: 84 * s, fontWeight: 900 }}>×</span>
      <div style={{ position: 'relative' }}>
        {tile(VT, VIO, VIO, shown, { boxShadow: `0 0 ${glow}px ${VIO}`, fontStyle: shown === '?' ? 'normal' : 'italic' })}
        {cap && <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', marginTop: 4, fontSize: 48, fontWeight: 800, color: VIO, opacity: ease(f, cap[1], 8) }}>{cap[0]}</div>}
      </div>
      <span style={{ fontSize: 84 * s, fontWeight: 900 }}>=</span>
      <Tex tex={T`\square^2`} size={110 * s} color={C.ink} />
      <span style={{ fontSize: Math.max(48, 64 * s), fontWeight: 900, color: C.ink }}>perfect square</span>
    </div>
  );
};

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 285, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      {mk(m1, <>For each positive integer <Tex tex="k" size={sz} /></>)}, let <Tex tex="m" size={sz} /> be the {mk(m2, <>smallest positive integer such that <Tex tex="km" size={sz} /> is a perfect square</>)}.
      For how many values of <Tex tex="k" size={sz} /> {mk(m3, 'from 1 to 100')} is {mk(m4, <Tex tex="m = k" size={sz} />)}?
    </div>
  );
};
const CHOICES = ['39', '58', '61', '63', '66'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number; pad?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 22, pad = 28 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: `8px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- 1-100 grid ----------
const CELL = 66;
const isStruck = (n: number) => n % 4 === 0 || n % 9 === 0 || n % 25 === 0 || n % 49 === 0;
const TINT: Record<string, string> = { [RED]: '#dfe2ea', [VIO]: 'rgba(123,97,255,0.28)', [AMB]: 'rgba(245,159,10,0.34)', [BLU]: 'rgba(60,131,246,0.30)' };
const Grid: React.FC<{ x: number; y: number; start: number; strikes: Record<number, [number, string]>; pulses: Record<number, number[]>; surv: Record<number, number> }> = ({ x, y, start, strikes, pulses, surv }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(100).map((i) => {
        const n = i + 1, r = Math.floor(i / 10), c = i % 10;
        const a = start + r * 3;
        if (f < a) return null;
        const st = strikes[n];
        const sp = st ? ease(f, st[0], 10) : 0;
        const ps = (pulses[n] ?? []).reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 24)))), 0);
        const sv = surv[n] !== undefined && f >= surv[n];
        return (
          <div key={n} style={{ position: 'absolute', left: x + c * CELL, top: y + r * CELL, width: CELL - 4, height: CELL - 4, boxSizing: 'border-box', borderRadius: 10, opacity: ease(f, a, 6), zIndex: ps > 0.05 ? 3 : 1,
            background: st && sp > 0.3 ? TINT[st[1]] : '#fff', border: `${sv ? 5 : 3}px solid ${sv ? OK : ps > 0.05 ? AMB : '#d5d9e6'}`, boxShadow: ps > 0.05 ? `0 0 ${16 * ps}px ${AMB}` : 'none', transform: `scale(${1 + 0.16 * ps})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800, color: st && sp > 0.3 ? '#7b8498' : C.ink }}>
            {n}
            {st && <div style={{ position: 'absolute', left: 4, top: 30, width: 54 * sp, height: 6, borderRadius: 3, background: st[1], transform: 'rotate(-32deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <TileEq cx={960} y={330} s={1} shimmer over={['k', wd(scene, 0, 'number', 1), wd(scene, 0, 'itself', 0, 0, 34)]} caps={[['multiplier', wd(scene, 0, 'multiplier')]]} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['thirty-nine', 'fifty-eight', 'sixty-one', 'sixty-three', 'sixty-six'].map((w) => wd(scene, 4, w));
  return (
    <>
      <TileEq cx={960} y={330 - 205 * k} s={1 - 0.4 * k} caps={[['multiplier', 0], ['smallest multiplier', wd(scene, 2, 'smallest')]]} />
      <QCard y={290} w={1800} sz={52} m1={wd(scene, 1, 'positive')} m2={wd(scene, 2, 'smallest')} m3={wd(scene, 3, 'from')} m4={wd(scene, 3, 'equal')} />
      <ChoiceRow x={120} y={620} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const tick = (x: number, y: number, at_: number) => <Dim x={x} y={y} from={at_}><span style={{ color: OK, fontSize: 72, fontWeight: 900 }}>✓</span></Dim>;
  return (
    <>
      <TileEq cx={960} y={125} s={0.6} />
      {/* L1 */}
      <EqSplit x={140} y={310} size={72} parts={[[T`12 \times 3 =`, w(0, 'three')], [T`36`, w(0, 'thirty-six')]]} lastColor={OK} />
      {tick(700, 310, w(0, 'perfect'))}
      <Chip x={900} y={312} start={w(0, 'three', 1)} color={GRN} soft size={56}>m = 3</Chip>
      {/* L2 */}
      <EqSplit x={140} y={440} size={72} parts={[[T`6 \times 6 =`, w(1, 'six', 2)], [T`36`, w(1, 'thirty-six')]]} lastColor={OK} />
      {tick(700, 440, w(1, 'thirty-six', 0, 0, 12))}
      <Label x={140} y={535} center={false} size={48} color={MET} start={w(1, 'nothing')}>nothing smaller works</Label>
      <Chip x={900} y={442} start={w(1, 'itself')} color={OK} size={56}>m = 6 = k</Chip>
      <Chip x={1330} y={442} start={w(1, 'counts')} color={OK} soft size={56}>✓ counts!</Chip>
      {/* L3 */}
      <EqSplit x={140} y={640} size={72} parts={[[T`1 \times 1 =`, w(2, 'times')], [T`1`, w(2, 'one', 3)]]} lastColor={OK} />
      {tick(560, 640, w(2, 'perfect'))}
      <Chip x={900} y={642} start={w(2, 'perfect')} color={OK} size={56}>m = 1 = k</Chip>
      <Chip x={1320} y={642} start={w(2, 'hunting')} color={VIO} size={56}>Find every k like 6</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1260} sz={48} />
    <ChoiceRow x={60} y={540} size={48} gap={12} pad={20} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: why ----------
const Block: React.FC<{ x: number; y: number; t: string; color: string; start: number; dashed?: boolean }> = ({ x, y, t, color, start, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 20, transform: `scale(${pop(f, start)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900,
      background: dashed ? '#fff' : color, color: dashed ? color : '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}` }}>{t}</div>
  );
};
const Why: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, sk = 0, off = 0) => wd(scene, i, p, n, sk, off);
  const L5 = at(scene, 4);
  return (
    <>
      <Win from={0} to={L5}>
        {/* L1 */}
        <EqSplit x={100} y={200} size={64} parts={[[T`12 =`, w(0, 'twelve', 1)], [T`${gc('\\boxed{4}')} \times 3`, w(0, 'four')]]} />
        <Chip x={560} y={200} start={w(0, 'already')} color={GRN} soft size={48}>already a square</Chip>
        {/* L2 */}
        <EqSplit x={100} y={320} size={64} parts={[[T`3 \times\,${vc(3)}`, w(1, 'three')], [T`= 9`, w(1, 'nine')]]} />
        <Label x={540} y={325} center={false} size={48} color={VIO} start={w(1, 'partner')}>the partner = multiplier</Label>
        {/* L3 */}
        <EqSplit x={100} y={440} size={64} parts={[[T`4 \times 9 =`, w(2, 'nine')], [gc('36'), w(2, 'thirty-six')]]} />
        <EqSplit x={100} y={560} size={64} parts={[[T`6 =`, w(2, 'six')], [T`2 \times 3`, w(2, 'two')]]} />
        <Chip x={560} y={560} start={w(2, 'hides')} color={RED} soft size={48}>no square inside</Chip>
        {/* L4 */}
        <Label x={1100} y={190} center={false} size={48} color={C.ink} start={w(3, 'prime')}>6 = two primes</Label>
        <Block x={1100} y={260} t="2" color={TEAL} start={w(3, 'prime')} />
        <Block x={1220} y={260} t="3" color={VIO} start={w(3, 'prime')} />
        <Label x={1100} y={390} center={false} size={48} color={VIO} start={w(3, 'multiplier')}>multiplier needs its own</Label>
        <Block x={1100} y={460} t="2" color={TEAL} start={w(3, 'two')} dashed />
        <Block x={1220} y={460} t="3" color={VIO} start={w(3, 'three')} dashed />
        <EqSplit x={1100} y={600} size={64} parts={[[T`m = 2 \times 3 =`, w(3, 'six')], [gc('6'), w(3, 'six', 0, 0, 4)]]} />
      </Win>
      {/* L5 */}
      <Card x={110} y={170} w={1700} h={120} start={L5} color={GRN} />
      <Dim x={110} y={170} from={L5 + 4} w={1700}>
        <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>
          <Tex tex="m = k" size={60} color={GRN} />&nbsp;exactly when no square bigger than 1 divides&nbsp;<Tex tex="k" size={60} color={GRN} />
        </div>
      </Dim>
      {/* L6 */}
      {[['4 = 2^2', 'four', 110], ['9 = 3^2', 'nine', 560], ['25 = 5^2', 'twenty-five', 1010], ['49 = 7^2', 'forty-nine', 1460]].map(([t, wdn, x]) => (
        <Chip key={t as string} x={x as number} y={350} start={w(5, wdn as string)} color={GRN} soft size={56}><Tex tex={t as string} size={58} color={GRN} /></Chip>
      ))}
      <Chip x={110} y={490} start={w(5, 'eleven')} color={MET} soft size={56}><Tex tex={T`11^2 = 121 > 100`} size={58} color={MET} /></Chip>
      <Label x={760} y={496} center={false} size={52} color={MET} start={w(5, 'too')}>too big</Label>
      {/* L7 */}
      {[[16, 'sixteen', 110, 610, 4], [81, 'eighty-one', 110, 710, 9]].map(([n, wdn, x, y, h]) => (
        <div key={n as number}>
          <Chip x={x as number} y={y as number} start={w(6, wdn as string)} color={VIO} soft size={56}>{n}</Chip>
          <Label x={(x as number) + 190} y={(y as number) + 4} center={false} size={56} color={C.ink} start={w(6, wdn as string, 0, 0, 10)}>→</Label>
          <Chip x={(x as number) + 270} y={y as number} start={w(6, h === 4 ? 'four' : 'nine')} color={GRN} size={56}>{h}</Chip>
        </div>
      ))}
      <Label x={640} y={650} center={false} size={56} color={GRN} start={w(6, 'hides', 1)}>every square hides 4, 9, 25 or 49</Label>
    </>
  );
};

// ---------- solution 1: sieve ----------
const Sieve: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, sk = 0, off = 0) => wd(scene, i, p, n, sk, off);
  const gridAt = w(0, 'lay');
  const strikes: Record<number, [number, string]> = {};
  const sw4 = w(1, 'divided');
  range(25).forEach((i) => { strikes[4 * (i + 1)] = [sw4 + Math.round(i * 1.5), RED]; });
  const nine = [9, 18, 27, 45, 54, 63, 81, 90, 99];
  nine.forEach((n, i) => { strikes[n] = [w(3, 'cross') + i * 3, VIO]; });
  [25, 50, 75].forEach((n, i) => { strikes[n] = [w(4, 'three') + i * 4, AMB]; });
  strikes[49] = [w(5, 'forty-nine', 1), BLU];
  strikes[98] = [w(5, 'ninety-eight'), BLU];
  const pulses: Record<number, number[]> = {};
  const add = (n: number, f: number) => { (pulses[n] = pulses[n] ?? []).push(f); };
  range(11).forEach((i) => add(9 * (i + 1), w(2, 'nine') + i));
  add(36, w(2, 'thirty-six')); add(72, w(2, 'seventy-two'));
  add(25, w(4, 'twenty-five', 1)); add(50, w(4, 'fifty')); add(75, w(4, 'seventy-five')); add(100, w(4, 'hundred'));
  add(100, w(4, 'hundred', 1));
  const L9 = at(scene, 8), sixty = w(8, 'sixty-one');
  const surv: Record<number, number> = {};
  range(100).map((i) => i + 1).filter((n) => !isStruck(n)).forEach((n, i) => { surv[n] = sixty + Math.round(i * 0.6); });
  const end = lineEnd(scene, 8);
  const X = 900;
  return (
    <>
      <Grid x={140} y={172} start={gridAt} strikes={strikes} pulses={pulses} surv={surv} />
      <Label x={X} y={165} center={false} size={56} color={RED} start={w(0, 'multiple')}>Cross out multiples of 4, 9, 25, 49</Label>
      <EqSplit x={X} y={245} size={58} parts={[[T`100 \div 4 =`, w(1, 'divided')], [T`25`, w(1, 'twenty-five')]]} />
      <EqSplit x={X} y={315} size={58} parts={[[W('multiples of 9:'), w(2, 'nine')], [T`11`, w(2, 'eleven')]]} />
      <EqSplit x={X} y={385} size={58} parts={[[vc('+ 9') + '', w(3, 'nine')], [W('new'), w(3, 'new')]]} />
      <EqSplit x={X} y={455} size={58} parts={[[T`\textcolor{#f59f0a}{+ 3}`, w(4, 'three')], [W('new'), w(4, 'new')]]} />
      <EqSplit x={X} y={525} size={58} parts={[[T`\textcolor{#3c83f6}{+ 2}`, w(5, 'two')], [W('new'), w(5, 'more')]]} />
      <EqSplit x={X} y={600} size={62} parts={[[T`25`, w(6, 'twenty-five')], [T`+ 9`, w(6, 'nine')], [T`+ 3`, w(6, 'three')], [T`+ 2`, w(6, 'two')], [T`= 39`, w(6, 'thirty-nine')]]} />
      <Label x={1530} y={602} center={false} size={48} color={RED} start={w(6, 'crossed')}>crossed out</Label>
      <EqSplit x={X} y={680} size={62} end={L9} parts={[[T`100 -`, w(7, 'hundred')], [T`39`, w(7, 'thirty-nine')], [T`= ?`, w(7, 'numbers')]]} />
      <EqSplit x={X} y={680} size={62} parts={[[T`100 - 39 =`, L9 + 1], [gc('61'), sixty]]} lastColor={OK} />
      <ChoiceRow x={X} y={775} size={48} gap={10} pad={16} start={sixty} greenAt={sixty} />
      <Confetti x={1640} y={380} start={end} seed={5} />
      <Badge x={1640} y={380} value="61" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const SLOT = 235, SX = 140, SY = 270;
const Term: React.FC<{ i: number; t: string; start: number; color?: string; label?: string; labelAt?: number }> = ({ i, t, start, color = C.ink, label, labelAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: SX + i * SLOT, top: SY, width: SLOT, textAlign: 'center', opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <div style={{ fontSize: 84, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{t}</div>
      {label && <div style={{ fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, labelAt, 8), whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};
const Hi: React.FC<{ i: number; start: number; end: number }> = ({ i, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: SX + i * SLOT + 6, top: SY - 6, width: SLOT - 12, height: 112, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.12)', opacity: ease(f, start, 6) }} />;
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, sk = 0, off = 0) => wd(scene, i, p, n, sk, off);
  const L6 = at(scene, 5), L7 = at(scene, 6);
  const sixty = w(6, 'sixty-one');
  const end = lineEnd(scene, 6);
  const hs = [w(5, 'hundred'), w(5, 'twenty-five'), w(5, 'eleven'), w(5, 'four'), w(5, 'two'), w(5, 'two', 1), w(5, 'one', 1)];
  return (
    <>
      <Label x={SX} y={170} center={false} size={56} color={C.ink} start={w(0, 'subtract')}>subtract each square&apos;s multiples</Label>
      <Term i={0} t="100" start={w(0, 'hundred')} />
      <Term i={1} t="− 25" start={w(1, 'twenty-five')} label="for 4" labelAt={w(1, 'four')} />
      <Term i={2} t="− 11" start={w(1, 'eleven')} label="for 9" labelAt={w(1, 'nine')} />
      <Term i={3} t="− 4" start={w(1, 'four', 1)} label="for 25" labelAt={w(1, 'twenty-five', 1)} />
      <Term i={4} t="− 2" start={w(1, 'two')} label="for 49" labelAt={w(1, 'forty-nine')} />
      <Term i={5} t="+ 2" start={w(3, 'back')} color={OK} />
      <Term i={6} t="+ 1" start={w(3, 'back', 0, 0, 4)} color={OK} />
      <Win from={0} to={L6}>
        <Chip x={140} y={440} start={w(2, 'thirty-six')} color={AMB} soft size={56}>36</Chip>
        <Chip x={330} y={440} start={w(2, 'seventy-two')} color={AMB} soft size={56}>72</Chip>
        <Label x={520} y={445} center={false} size={48} color={AMB} start={w(2, 'both')}>multiple of 4 and 9: subtracted twice</Label>
        <Chip x={140} y={560} start={w(3, 'hundred')} color={AMB} soft size={56}>100</Chip>
        <Label x={380} y={565} center={false} size={48} color={AMB} start={w(3, 'both')}>multiple of 4 and 25</Label>
        <Chip x={1450} y={500} start={w(3, 'three')} color={OK} size={52}>3 numbers</Chip>
        <EqSplit x={140} y={690} size={60} parts={[[T`9 \times 25`, w(4, 'nine')], [T`> 100`, w(4, 'hundred')]]} color={MET} />
        <Label x={760} y={697} center={false} size={48} color={MET} start={w(4, 'overlaps')}>no more overlaps</Label>
      </Win>
      {hs.map((s, i) => <Hi key={i} i={i} start={s} end={i === 6 ? L7 : hs[i + 1]} />)}
      <ChoiceRow x={120} y={570} size={56} start={L6} end={at(scene, 7)} greenAt={sixty} />
      <Eq x={960} y={420} center start={sixty} tex={gc('= 61')} size={100} />
      <Label x={960} y={665} start={w(7, 'when')} size={56} color={VIO} weight={900}>When to use it</Label>
      <Chip x={960} y={735} center start={w(7, 'list')} color={VIO} soft size={52}>the list is too long to cross out by hand</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; act: [number, number][]; head: string; children: React.ReactNode }> = ({ x, y, w, h, start, act, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a = act.reduce((m, [s, e]) => Math.max(m, ease(f, s, 8) * (1 - ease(f, e, 8))), 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (0.4 + 0.6 * a) }}>
      <div style={{ position: 'absolute', left: 28, top: 10, fontSize: 60, fontWeight: 900, color: RED }}>{head}</div>
      {children}
    </div>
  );
};
const MiniGrid: React.FC<{ x: number; y: number; flip: number }> = ({ x, y, flip }) => {
  const f = useCurrentFrame();
  const p = ease(f, flip, 22);
  const ang = p * 180;
  const green = ang > 90;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 220, transform: `rotateY(${green ? ang - 180 : ang}deg)` }}>
      {range(100).map((i) => {
        const n = i + 1;
        const hit = isStruck(n);
        const on = green ? !hit : hit;
        return <div key={i} style={{ position: 'absolute', left: (i % 10) * 22, top: Math.floor(i / 10) * 22, width: 20, height: 20, borderRadius: 4, background: on ? (green ? OK : RED) : '#e3e6ee' }} />;
      })}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, n = 0, sk = 0, off = 0) => wd(scene, i, p, n, sk, off);
  return (
    <>
      <TrapCard x={60} y={145} w={900} h={342} start={0} head="A · 39" act={[[0, L(1)]]}>
        <Label x={28} y={96} center={false} w={600} size={48} color={C.ink} start={w(0, 'counts')}>the crossed-out ones, WITH a square factor</Label>
        <Label x={28} y={250} center={false} size={48} color={GRN} start={w(0, 'flip')}>flip it: survivors!</Label>
        <MiniGrid x={640} y={64} flip={w(0, 'flip')} />
      </TrapCard>
      <TrapCard x={990} y={145} w={880} h={342} start={L(1)} head="B · 58" act={[[L(1), L(3)]]}>
        <Eq x={28} y={92} start={w(1, 'comes')} tex={T`100 - 25 - 11 - 4 - 2 = ${rc(58)}`} size={56} />
        <Label x={28} y={168} center={false} size={48} color={RED} start={w(1, 'never')}>no add-back</Label>
        {[['36', 'thirty-six', 28], ['72', 'seventy-two', 178], ['100', 'hundred', 348]].map(([t, wdn, x]) => (
          <Chip key={t as string} x={x as number} y={235} start={w(2, wdn as string)} color={RED} soft size={52}>{t}</Chip>
        ))}
        <Label x={370} y={168} center={false} size={48} color={RED} start={w(2, 'taken')}>taken away twice</Label>
      </TrapCard>
      <TrapCard x={60} y={495} w={900} h={342} start={L(3)} head="D · 63" act={[[L(3), L(4)]]}>
        <Eq x={28} y={82} start={w(3, 'sixty-three')} tex={T`100 - 25 - 11 - 4 \,\textcolor{#ef4343}{\boxed{\phantom{-2}}}`} size={56} />
        <Eq x={28} y={152} start={w(3, 'sixty-three')} tex={T`+ 2 + 1 = ${rc(63)}`} size={56} />
        <Label x={470} y={168} center={false} size={48} color={RED} start={w(3, 'forgot')}>forgot 49</Label>
        <Chip x={28} y={235} start={w(3, 'forty-nine', 1)} color={RED} soft size={52}>49</Chip>
        <Chip x={178} y={235} start={w(3, 'ninety-eight')} color={RED} soft size={52}>98</Chip>
        <Label x={340} y={241} center={false} size={48} color={RED} start={w(3, 'slip')}>slip through</Label>
      </TrapCard>
      <TrapCard x={990} y={495} w={880} h={342} start={L(4)} head="E · 66 · only 4 and 9" act={[[L(4), INF]]}>
        <Eq x={28} y={92} start={w(4, 'sixty-six')} tex={T`100 - 25 - 11 + 2 = ${rc(66)}`} size={56} />
        {[['25', 'twenty-five', 28], ['50', 'fifty', 178], ['75', 'seventy-five', 328], ['49', 'forty-nine', 478], ['98', 'ninety-eight', 628]].map(([t, wdn, x]) => (
          <Chip key={t as string} x={x as number} y={235} start={w(5, wdn as string)} color={RED} soft size={52}>{t}</Chip>
        ))}
        <Label x={28} y={168} center={false} size={48} color={RED} start={w(5, 'sneak')}>sneak through</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <TileEq cx={960} y={300} s={0.9} />
      <Label x={960} y={540} start={w(0, 'from')} size={72} weight={900}>k from 1 to 50</Label>
      <Label x={960} y={650} start={w(1, 'equal')} size={96} weight={900} color={VIO}>m = k ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <TileEq cx={700} y={300} s={0.7} />
    <Label x={700} y={500} start={0} size={64} weight={900}>k from 1 to 50</Label>
    <Label x={700} y={600} start={0} size={80} weight={900} color={VIO}>m = k ?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, sk = 0, off = 0) => wd(scene, i, p, n, sk, off);
  const end = lineEnd(scene, 3);
  return (
    <>
      {[['4', 'four'], ['9', 'nine'], ['25', 'twenty-five'], ['49', 'forty-nine']].map(([t, p], i) => (
        <Chip key={t} x={140 + i * 190} y={180} start={w(0, p, 0, 0, 0)} color={GRN} soft size={56}>{t}</Chip>
      ))}
      <EqSplit x={140} y={300} size={64} parts={[[T`50 \div 4 \to`, w(0, 'twelve')], [T`12`, w(0, 'twelve', 0, 0, 6)]]} />
      <EqSplit x={140} y={400} size={64} parts={[[T`50 \div 9 \to`, w(0, 'five')], [T`5`, w(0, 'five', 0, 0, 6)]]} />
      <EqSplit x={140} y={500} size={64} parts={[[T`50 \div 25 \to`, w(1, 'two')], [T`2`, w(1, 'two', 0, 0, 6)]]} />
      <EqSplit x={140} y={600} size={64} parts={[[T`50 \div 49 \to`, w(1, 'one')], [T`1`, w(1, 'one', 0, 0, 6)]]} />
      <Chip x={140} y={710} start={w(1, 'thirty-six')} color={AMB} soft size={56}>36</Chip>
      <Label x={330} y={716} center={false} size={48} color={AMB} start={w(1, 'twice')}>subtracted twice: + 1</Label>
      <EqSplit x={720} y={300} size={64} parts={[[T`50 - 12 - 5 - 2 - 1 + 1 = ?`, w(2, 'minus')]]} />
      <Eq x={720} y={420} start={w(3, 'thirty-one')} tex={gc('= 31')} size={120} />
      <Confetti x={1400} y={620} start={end} seed={31} />
      <Badge x={1400} y={620} value="31" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={110} y={230} w={1700} h={230} start={wd(scene, 0, 'multiplier')} end={L3 + 400} color={GRN} />
      <Dim x={110} y={230} from={wd(scene, 0, 'multiplier') + 4} to={L3 + 400} w={1700}>
        <div style={{ height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 54, fontWeight: 800, lineHeight: 1.3, padding: '0 20px' }}>
          <span><Tex tex="m = k" size={58} color={GRN} /> exactly when no square bigger than 1 divides <Tex tex="k" size={58} color={GRN} /></span>
        </div>
      </Dim>
      <Card x={110} y={520} w={1700} h={200} start={L2} end={L3 + 400} color={VIO} />
      <Dim x={110} y={520} from={L2 + 4} to={L3 + 400} w={1700}>
        <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 54, fontWeight: 800, lineHeight: 1.3, padding: '0 20px' }}>
          Subtract each square&apos;s multiples → add back the overlaps
        </div>
      </Dim>
      <SignOff start={at(scene, 2, 0.1)} text="See what's left. Enjoy!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-why': Why,
  'sol1-sieve': Sieve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): k × ? = square tile over a faint 1-100 grid. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Its Own', <span key="u" style={{ color: RED, fontSize: 82 }}>Multiplier?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', left: 50, top: 20, width: 560, height: 520, opacity: 0.22 }}>
        {range(100).map((i) => <div key={i} style={{ position: 'absolute', left: (i % 10) * 56, top: Math.floor(i / 10) * 52, width: 50, height: 46, borderRadius: 8, background: '#cfd4e2' }} />)}
      </div>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(246,247,251,0.86)', borderRadius: 40, padding: '30px 24px' }}>
        <div style={{ width: 120, height: 120, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, fontStyle: 'italic', background: NEU, border: '6px solid #cfd4e2' }}>k</div>
        <span style={{ fontSize: 70, fontWeight: 900 }}>×</span>
        <div style={{ width: 120, height: 120, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, background: VT, color: VIO, border: `6px solid ${VIO}`, boxShadow: `0 0 28px ${VIO}` }}>?</div>
        <span style={{ fontSize: 70, fontWeight: 900 }}>=</span>
        <Tex tex={T`\square^2`} size={100} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
