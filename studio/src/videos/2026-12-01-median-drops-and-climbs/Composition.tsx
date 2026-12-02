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

export const SLUG = '2026-12-01-median-drops-and-climbs';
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
const UNK = '#b4bccd';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken word / run of words (exact word tokens from words.json) in line i. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`"${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame near the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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

// ---------- the slot strip ----------
type Slot = { v?: string; at?: number; col?: string; dips?: [number, number][]; lock?: number; flash?: number };
const S7 = (o: Record<number, Slot> = {}, n = 7): Slot[] => Array.from({ length: n }, (_, i) => o[i] ?? {});
const gapOf = (bw: number) => bw * 0.13;
const bhOf = (bw: number) => bw * 0.88;
const sxOf = (cx: number, bw: number, n: number, i: number) => cx - (n * bw + (n - 1) * gapOf(bw)) / 2 + i * (bw + gapOf(bw));

const Lock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={44} height={52} viewBox="0 0 44 52">
      <path d="M11 24 V16 a11 11 0 0 1 22 0 V24" fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
      <rect x={4} y={22} width={36} height={26} rx={6} fill={VIO} />
    </svg>
  );
};

const Strip: React.FC<{ cx: number; y: number; bw?: number; slots: Slot[]; start?: number; end?: number; nums?: boolean; numAt?: number[]; med?: number; medAt?: number }> = ({
  cx, y, bw = 128, slots, start = 0, end = INF, nums = true, numAt, med = 3, medAt = -100,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = slots.length;
  const bh = bhOf(bw);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {slots.map((s, i) => {
        const x = sxOf(cx, bw, n, i);
        const dip = (s.dips ?? []).reduce((m, [a, b]) => Math.max(m, ease(f, a, 10) * (1 - ease(f, b, 10))), 0);
        const known = s.v !== undefined && f >= (s.at ?? -100);
        const popping = s.at !== undefined && s.at > 0 && f >= s.at ? Math.min(1.12, pop(f, s.at)) : 1;
        const flash = s.flash !== undefined && f >= s.flash && f < s.flash + 26;
        const isMed = i === med && f >= medAt;
        const na = numAt ? numAt[i] : start;
        return (
          <div key={i}>
            {nums && (
              <div style={{ position: 'absolute', left: x, top: y - 60, width: bw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, na, 8), transform: `scale(${Math.min(1.1, pop(f, na))})` }}>{i + 1}</div>
            )}
            <div style={{ position: 'absolute', left: x, top: y + 80 * dip, width: bw, height: bh, boxSizing: 'border-box', borderRadius: bw * 0.16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: bw * 0.58, fontWeight: 900,
              background: flash ? '#d7f5e3' : isMed ? VT : NEU, color: known ? (s.col ?? C.ink) : UNK, opacity: 1 - 0.7 * dip,
              border: `${bw > 100 ? 6 : 5}px ${dip > 0.3 ? 'dashed' : 'solid'} ${flash ? OK : isMed ? VIO : '#cfd4e2'}`, transform: `scale(${popping})` }}>
              {known ? s.v : '?'}
            </div>
            {s.lock !== undefined && <Lock x={x + bw - 40} y={y - 18} start={s.lock} />}
          </div>
        );
      })}
    </div>
  );
};

/** A bracket under slots a..b (0-based, inclusive) with a label under it. */
const Brace: React.FC<{ cx: number; y: number; bw?: number; n?: number; a: number; b: number; start: number; end?: number; label?: string; color?: string }> = ({
  cx, y, bw = 128, n = 7, a, b, start, end = INF, label, color = VIO,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = sxOf(cx, bw, n, a);
  const x2 = sxOf(cx, bw, n, b) + bw;
  const top = y + bhOf(bw) + 16;
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x1, top, width: x2 - x1, height: 22, boxSizing: 'border-box', borderBottom: `7px solid ${color}`, borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderRadius: '0 0 12px 12px' }} />
      {label && <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: top + 30, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color }}>{label}</div>}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; t0?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, t0 = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, t0, 8) }}>
      {mk(m1, 'Seven different positive whole numbers have median 9.')} {mk(m2, 'When the largest is removed, the median of the other six is 8.')} {mk(m3, 'When the smallest is removed instead, the median of the other six is 10.')} What is the {mk(m4, 'least possible sum')} of the seven numbers?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 150, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Seven different positive whole numbers have median 12. When the largest is removed, the median of the other six is 10. When the smallest is removed instead, the median of the other six is 15. What is the least possible sum?
    </div>
  );
};
const CH = ['A', 'B', 'C', 'D', 'E'];
const CHOICES = ['48', '52', '55', '56', '58'];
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
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{CH[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QW = 1800, QY = 340, CY = 700;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, n = 0, o = 0) => wd(scene, 0, p, n, o);
  const FOLD = 210;
  const k = ease(f, FOLD - 4, 26);
  const bw = 170 - 50 * k;
  const y = 330 - 130 * k;
  const d7: [number, number] = [w('biggest'), w('smallest') - 8];
  const d1: [number, number] = [w('smallest'), w('lowest') - 6];
  const arrowStyle = (s: number, e: number): React.CSSProperties => ({ position: 'absolute', top: 470, left: 1130, fontSize: 96, fontWeight: 900, color: VIO, lineHeight: 1, opacity: ease(f, s, 8) * (1 - ease(f, e, 8)), transform: `translateY(${(1 - ease(f, s, 12)) * 16}px)` });
  return (
    <>
      <Strip cx={960} y={y} bw={bw} nums={false} medAt={0} slots={S7({ 3: { v: '9' }, 6: { dips: [d7] }, 0: { dips: [d1] } })} />
      <Label x={960} y={500} start={w('median')} end={FOLD - 6} color={VIO} size={56}>median</Label>
      <div style={arrowStyle(w('falls'), d7[1])}>↓</div>
      <div style={arrowStyle(w('climbs'), d1[1])}>↑</div>
      <Chip x={960} y={640} center start={w('lowest')} end={FOLD} color={VIO} size={60}>Guess first!</Chip>
      <QCard t0={FOLD} y={QY} w={QW} sz={50} />
      <ChoiceRow x={160} y={CY} size={54} start={FOLD + 4} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['forty-eight', 'fifty-two', 'fifty-five', 'fifty-six', 'fifty-eight'].map((p) => wd(scene, 5, p));
  return (
    <>
      <Strip cx={960} y={200} bw={120} nums={false} medAt={0} slots={S7({ 3: { v: '9' } })} />
      <QCard t0={-100} y={QY} w={QW} sz={50} m1={wd(scene, 1, 'seven')} m2={wd(scene, 2, 'when')} m3={wd(scene, 3, 'when')} m4={wd(scene, 4, 'least')} />
      <ChoiceRow x={160} y={CY} size={54} start={-100} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const mid = wd(scene, 0, 'middle', 1);
  return (
    <>
      <Label x={100} y={140} center={false} size={60} weight={900} color={GRN} start={4}>What we know</Label>
      <Chip x={100} y={230} start={wd(scene, 0, 'median')} color={VIO} soft size={54}>Median = middle number in order</Chip>
      <Strip cx={560} y={380} bw={110} nums={false} med={-1} start={wd(scene, 0, 'six', 0)} slots={S7({}, 6)} />
      <Brace cx={560} y={380} bw={110} n={6} a={2} b={3} start={mid} label="average of the middle 2" />
      <Label x={1020} y={395} center={false} size={56} color={C.ink} start={wd(scene, 0, 'six')}>6 numbers</Label>
      <Chip x={100} y={620} start={wd(scene, 1, 'different')} color={GRN} soft size={54}>All different (no repeats)</Chip>
      <Chip x={100} y={715} start={wd(scene, 1, 'we')} color={VIO} soft size={54}>Goal: make the sum as small as possible</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard t0={0} w={1250} sz={48} y={150} />
    <ChoiceRow x={60} y={590} size={48} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SY = 210, SBW = 128;
const Slots1: SceneComponent = ({ scene }) => {
  const l1 = (p: string, n = 0) => wd(scene, 0, p, n);
  const l2 = (p: string, n = 0) => wd(scene, 1, p, n);
  const f = useCurrentFrame();
  const sl = l1('slots');
  const nums = [0, 1, 2, 3, 4, 5, 6].map((i) => l1('seven', 1) + i * 3);
  const arrow = ease(f, l1('smallest'), 16);
  return (
    <>
      <Strip cx={960} y={300} bw={150} start={l1('seven')} numAt={nums} medAt={l2('fourth')} slots={S7({ 3: { v: '9', at: l2('nine') } })} />
      <div style={{ position: 'absolute', left: 960 - 520, top: 520, width: 1040, opacity: arrow * (1 - ease(f, at(scene, 1) - 4, 8)) }}>
        <div style={{ position: 'absolute', left: 0, top: 30, width: 1040 * arrow, height: 8, background: MET, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 1040 * arrow - 22, top: 14, width: 0, height: 0, borderTop: '20px solid transparent', borderBottom: '20px solid transparent', borderLeft: `34px solid ${MET}` }} />
        <div style={{ position: 'absolute', left: 0, top: 54, fontSize: 52, fontWeight: 900, color: C.ink, opacity: ease(f, l1('smallest'), 8) }}>smallest</div>
        <div style={{ position: 'absolute', right: 0, top: 54, fontSize: 52, fontWeight: 900, color: C.ink, opacity: ease(f, l1('biggest'), 8) }}>biggest</div>
      </div>
      <Label x={960} y={535} start={l2('median')} color={VIO} size={60}>median = 4th</Label>
      <Chip x={960} y={680} center start={sl + 6} color={GRN} soft size={56}>7 numbers, 7 slots</Chip>
    </>
  );
};

const Left: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const s7 = w(2, 'seven');
  return (
    <>
      <Strip cx={960} y={SY} bw={SBW} slots={S7({ 3: { v: '9' }, 6: { dips: [[w(0, 'largest'), INF]] }, 2: { v: '7', at: s7, col: OK, flash: s7 } })} medAt={0} />
      <Brace cx={960} y={SY} a={0} b={5} start={w(0, 'six')} end={L2} label="6 left" color={GRN} />
      <Brace cx={960} y={SY} a={2} b={3} start={w(1, 'middle')} label="middle 2" />
      <EqSplit x={140} y={500} parts={[[T`\text{average} =`, w(1, 'average')], [T`8`, w(1, 'eight')]]} />
      <EqSplit x={140} y={590} parts={[[T`2 \times 8 =`, w(1, 'add')], [T`16`, w(1, 'sixteen')]]} />
      <Label x={640} y={600} center={false} start={w(1, 'sixteen')} color={MET} size={50}>slot 3 + slot 4 = 16</Label>
      <EqSplit x={140} y={690} parts={[[T`16`, w(2, 'sixteen')], [T`{}- 9 =`, w(2, 'nine', 1)], [T`7`, s7]]} lastColor={OK} />
    </>
  );
};

const Right: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const e11 = w(1, 'eleven', 1);
  const d1 = w(0, 'smallest');
  return (
    <>
      <Strip cx={960} y={SY} bw={SBW} medAt={0} slots={S7({ 3: { v: '9' }, 2: { v: '7', col: OK }, 6: { dips: [[0, w(0, 'back') + 2]] }, 0: { dips: [[d1, at(scene, 1) + 240]] }, 4: { v: '11', at: e11, col: OK, flash: e11 } })} />
      <Brace cx={960} y={SY} a={3} b={4} start={w(0, 'middle')} label="middle 2" />
      <EqSplit x={140} y={500} parts={[[T`2 \times 10 =`, w(1, 'add')], [T`20`, w(1, 'twenty')]]} />
      <EqSplit x={140} y={590} parts={[[T`20`, w(1, 'twenty', 1)], [T`{}- 9 =`, w(1, 'nine')], [T`11`, e11]]} lastColor={OK} />
    </>
  );
};

const Fill: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const end = lineEnd(scene, 6);
  const a1 = w(1, 'one', 1), a2 = w(1, 'two', 1), b1 = w(2, 'twelve'), b2 = w(2, 'thirteen');
  const sumParts: Part[] = [
    [T`1`, w(4, 'one')], [T`{}+ 2`, w(4, 'two')], [T`{}+ 7`, w(4, 'seven')], [T`{}+ 9`, w(4, 'nine')], [T`{}+ 11`, w(4, 'eleven')], [T`{}+ 12`, w(4, 'twelve')], [T`{}+ 13 =`, w(4, 'thirteen')],
    [<span key="a" style={{ color: OK, fontSize: 92, fontWeight: 900 }}>55</span>, L7 + 2],
  ];
  return (
    <>
      <Strip cx={960} y={SY} bw={SBW} medAt={0}
        slots={S7({
          0: { v: '1', at: a1, col: OK, flash: a1, dips: [[w(3, 'drop', 1), L5]] }, 1: { v: '2', at: a2, col: OK, flash: a2 },
          2: { v: '7', lock: w(0, 'seven') }, 3: { v: '9', lock: w(0, 'nine') }, 4: { v: '11', lock: w(0, 'eleven') },
          5: { v: '12', at: b1, col: OK, flash: b1 }, 6: { v: '13', at: b2, col: OK, flash: b2, dips: [[w(3, 'drop'), w(3, 'drop', 1) - 4]] },
        })} />
      <Label x={sxOf(960, SBW, 7, 0) + SBW + 6} y={380} start={w(1, 'below')} end={at(scene, 3)} size={50} color={MET}>below 7, different</Label>
      <Label x={sxOf(960, SBW, 7, 5) + SBW / 2 + 40} y={380} start={w(2, 'above')} end={at(scene, 3)} size={50} color={MET}>above 11</Label>
      {/* L4 checks */}
      <EqSplit x={330} y={500} end={L5} parts={[[T`(7`, w(3, 'seven')], [T`{}+ 9)`, w(3, 'nine')], [T`{}\div 2 =`, w(3, 'average')], [T`8`, w(3, 'eight')], [<span key="c" style={{ color: OK }}>✓</span>, w(3, 'eight', 0, 10)]]} />
      <EqSplit x={330} y={600} end={L5} parts={[[T`(9`, w(3, 'nine', 1)], [T`{}+ 11)`, w(3, 'eleven')], [T`{}\div 2 =`, w(3, 'average', 1)], [T`10`, w(3, 'ten')], [<span key="c" style={{ color: OK }}>✓</span>, w(3, 'ten', 0, 10)]]} />
      {/* L5-L7 */}
      <EqSplit x={420} y={500} parts={sumParts} />
      <Chip x={960} y={605} center start={w(5, 'least')} end={L7} color={VIO} soft size={56}>least sum = ?</Chip>
      <ChoiceRow x={160} y={740} size={54} start={L6} greenAt={L7 + 2} />
      <Confetti x={1640} y={440} start={L7 + 2} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: watch the median slide ----------
const NL_X = 1420;
const yv = (v: number) => 800 - (v - 6) * (550 / 6);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const a1 = w(2, 'down'), a2 = w(3, 'instead'), a3 = w(3, 'climbs');
  const mv = interpolate(f, [0, a1, a1 + 16, a2, a2 + 12, a3, a3 + 16], [9, 9, 8, 8, 9, 9, 10], clamp);
  const mOn = w(0, 'median');
  const tick = (v: number, at_: number) => (
    <div key={v}>
      <div style={{ position: 'absolute', left: NL_X - 16, top: yv(v) - 3, width: 32, height: 6, background: MET, borderRadius: 3 }} />
      <div style={{ position: 'absolute', left: NL_X - 150, top: yv(v) - 32, width: 110, textAlign: 'right', fontSize: 56, fontWeight: 900, opacity: ease(f, at_, 8) }}>{v}</div>
    </div>
  );
  const dot = (v: number, s: number, label: string) => (
    <div key={v}>
      <div style={{ position: 'absolute', left: NL_X - 20, top: yv(v) - 20, width: 40, height: 40, borderRadius: '50%', background: OK, transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(33,196,93,0.4)' }} />
      <div style={{ position: 'absolute', left: NL_X + 50, top: yv(v) - 32, fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, s, 8) }}>{label}</div>
    </div>
  );
  const step = (s: number, e: number, mid: number) => (
    <div style={{ position: 'absolute', left: NL_X + 290, top: mid - 30, fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, s, 8) * (1 - ease(f, e, 8)) }}>1 step</div>
  );
  const gapP = ease(f, w(2, 'gap', 1), 14);
  return (
    <>
      <Win from={0} to={L5}>
        <Strip cx={700} y={SY} bw={SBW} medAt={0}
          slots={S7({ 3: { v: '9' }, 6: { dips: [[L2, a2 - 4]] }, 0: { dips: [[a2, L5]] } })} />
        <Brace cx={700} y={SY} a={2} b={3} start={w(1, 'halfway')} end={a2 - 6} label="halfway between slots 3 and 4" />
        <Brace cx={700} y={SY} a={3} b={4} start={w(3, 'slot')} label="between slots 4 and 5" />
        {/* number line */}
        <div style={{ position: 'absolute', left: NL_X - 3, top: yv(12) - 20, width: 6, height: (yv(6) - yv(12)) * ease(f, w(0, 'watch'), 22) + 40, background: MET, borderRadius: 3 }} />
        {[6, 7, 8, 9, 10, 11, 12].map((v) => (f >= w(0, 'watch') + 10 ? tick(v, v === 9 ? mOn : v === 8 ? w(2, 'eight') : v === 7 ? w(3, 'seven') : v === 10 ? w(3, 'step') : v === 11 ? w(3, 'eleven') : INF) : null))}
        {f >= mOn && (
          <div style={{ position: 'absolute', left: NL_X + 36, top: yv(mv) - 36, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900, opacity: ease(f, mOn, 8), whiteSpace: 'nowrap' }}>median</div>
        )}
        {step(w(2, 'step'), a2 - 6, (yv(9) + yv(8)) / 2)}
        {step(w(3, 'step'), INF, (yv(9) + yv(10)) / 2)}
        {/* gap = 2 brace from 9 down to 7 */}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${NL_X - 170} ${yv(9)} h -26 V ${yv(9) + (yv(7) - yv(9)) * gapP} h 26`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" opacity={gapP} />
        </svg>
        <Label x={NL_X - 215} y={(yv(9) + yv(7)) / 2 - 30} center={false} start={w(2, 'two') - 6} size={52} color={AMB}>
          <span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>gap = 2</span>
        </Label>
        {dot(7, w(3, 'seven'), 'slot 3')}
        {dot(11, w(3, 'eleven'), 'slot 5')}
        <EqSplit x={140} y={500} parts={[[T`9 - 2 =`, w(3, 'nine')], [T`7`, w(3, 'seven')]]} />
        <EqSplit x={140} y={600} parts={[[T`9 + 2 =`, w(3, 'nine', 1)], [T`11`, w(3, 'eleven')]]} />
      </Win>
      {/* L5: when to pick it */}
      <Card x={300} y={250} w={1320} h={440} start={L5} color={VIO} />
      <Label x={960} y={290} start={L5 + 10} size={64} weight={900}>When to pick it</Label>
      <Label x={960} y={400} start={w(4, 'odd')} size={58} weight={900} color={VIO}>Odd list: take off an end number</Label>
      <Label x={960} y={500} start={w(4, 'middle')} size={58} weight={900} color={VIO}>and a middle pair is left</Label>
      <Chip x={960} y={730} center start={w(5, 'double')} color={GRN} size={58}>Double the median&apos;s move!</Chip>
    </>
  );
};

// ---------- traps ----------
const CW = 100, CHH = 84, CG = 16;
const ChipList: React.FC<{ x: number; y: number; vals: number[]; starts: number[]; end?: number; dips?: Record<number, [number, number]>; hl?: number[]; hlFrom?: number; red?: number; ok?: boolean }> = ({ x, y, vals, starts, end = INF, dips = {}, hl = [], hlFrom = INF, red, ok = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {vals.map((v, i) => {
        if (f < starts[i]) return null;
        const d = dips[i] ? ease(f, dips[i][0], 10) * (1 - ease(f, dips[i][1], 10)) : 0;
        const h = hl.includes(i) && f >= hlFrom;
        const r = red === i;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (CW + CG), top: y + 70 * d, width: CW, height: CHH, boxSizing: 'border-box', borderRadius: 20, background: h ? (ok ? '#d7f5e3' : VT) : '#fff', border: `5px ${d > 0.3 ? 'dashed' : 'solid'} ${r ? RED : h ? (ok ? OK : VIO) : '#cfd4e2'}`, color: r ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, starts[i], 6) * (1 - 0.7 * d), transform: `scale(${Math.min(1.08, pop(f, starts[i]))})` }}>{v}</div>
        );
      })}
    </div>
  );
};
const ChipBrace: React.FC<{ x: number; y: number; a: number; b: number; start: number; end?: number; color?: string }> = ({ x, y, a, b, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x + a * (CW + CG), top: y, width: (b - a) * (CW + CG) + CW, height: 22, boxSizing: 'border-box', borderBottom: `7px solid ${color}`, borderLeft: `7px solid ${color}`, borderRight: `7px solid ${color}`, borderRadius: '0 0 12px 12px', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const tabs: [string, string, number, number, number][] = [
    ['A', '48', w(0, 'forty-eight'), 0, L2],
    ['B', '52', w(2, 'fifty-two'), L2, L4],
    ['D', '56', w(4, 'fifty-six'), L4, L5],
    ['E', '58', w(5, 'fifty-eight'), L5, INF],
  ];
  const X = 150, CY0 = 310;
  const cx = (i: number) => X + i * (CW + CG);
  const mid = (a: number, b: number) => cx(a) + ((b - a) * (CW + CG) + CW) / 2;
  void L1;
  return (
    <>
      {/* tabs: the voiced one at full opacity, the others dimmed */}
      {tabs.map(([l, v, s, a, b], i) => {
        if (f < s) return null;
        const act = f >= a && f < b;
        return (
          <div key={l} style={{ position: 'absolute', left: 100 + i * 330, top: 160, background: act ? RED : '#fff', color: act ? '#fff' : RED, border: `5px solid ${RED}`, opacity: act ? 1 : 0.4, borderRadius: 999, padding: '6px 34px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.08, pop(f, s))})` }}>{l} {v}</div>
        );
      })}
      <Card x={100} y={260} w={1720} h={480} start={0} />
      {/* A 48 */}
      <ChipList x={X} y={CY0} vals={[1, 2, 3, 9, 10, 11, 12]} starts={[w(0, 'one'), w(0, 'two'), w(0, 'three'), w(0, 'nine'), w(0, 'ten'), w(0, 'eleven'), w(0, 'twelve')]} end={L2}
        dips={{ 6: [w(1, 'drop'), INF] }} hl={[2, 3]} hlFrom={w(1, 'three')} />
      <EqSplit x={X} y={440} end={L1} parts={[[T`\text{sum} = 48`, w(0, 'forty-eight')]]} />
      <Chip x={X} y={560} start={w(0, 'only')} end={L1} color={AMB} soft size={52}>median 9 only</Chip>
      <ChipBrace x={X} y={405} a={2} b={3} start={w(1, 'three')} end={L2} />
      <EqSplit x={X} y={470} end={L2} parts={[[T`(3`, w(1, 'three')], [T`{}+ 9)`, w(1, 'nine')], [T`{}\div 2 =`, w(1, 'average')], [T`6`, w(1, 'six')], [<span key="n" style={{ color: RED, fontWeight: 900, fontSize: 72, marginLeft: 20 }}>≠ 8</span>, w(1, 'not')]]} />
      {/* B 52 */}
      <EqSplit x={X} y={440} end={L3} parts={[[T`\text{sum} = 52`, w(2, 'fifty-two')]]} />
      <Chip x={X} y={560} start={w(2, 'first')} end={L3} color={AMB} soft size={52}>clue 1 only</Chip>
      <ChipList x={X} y={CY0} vals={[1, 2, 7, 9, 10, 11, 12]} starts={[w(3, 'one'), w(3, 'two'), w(3, 'seven'), w(3, 'nine'), w(3, 'ten'), w(3, 'eleven'), w(3, 'twelve')]} end={L4} dips={{ 0: [w(3, 'drop', 0, 6), INF] }} hl={[3, 4]} hlFrom={w(3, 'nine', 1)} />
      <ChipBrace x={X} y={405} a={3} b={4} start={w(3, 'nine', 1)} end={L4} />
      <EqSplit x={X} y={470} end={L4} parts={[[T`9`, w(3, 'nine', 1)], [T`{}+ 10 =`, w(3, 'ten', 1)], [T`19`, w(3, 'nineteen')], [<span key="n" style={{ color: RED, fontWeight: 900, fontSize: 72, marginLeft: 20 }}>≠ 20</span>, w(3, 'not')]]} />
      {/* D 56 */}
      <ChipList x={X} y={CY0} vals={[1, 2, 7, 9, 11, 12, 14]} starts={[w(4, 'comes', 0, 6), w(4, 'comes', 0, 10), w(4, 'comes', 0, 14), w(4, 'comes', 0, 18), w(4, 'comes', 0, 22), w(4, 'comes', 0, 26), w(4, 'fourteen')]} end={L5} red={6} />
      <EqSplit x={X} y={500} end={L5} parts={[[T`\text{sum} = 56`, w(4, 'fifty-six')]]} />
      <Chip x={cx(6) - 40} y={405} start={w(4, 'thirteen')} end={L5} color={MET} soft size={52}>13?</Chip>
      <Chip x={X} y={620} start={w(4, 'works')} end={L5} color={AMB} soft size={52}>works, but not the least</Chip>
      {/* E 58 */}
      <ChipList x={X} y={CY0} vals={[1, 2, 7, 9, 11, 13, 15]} starts={[w(5, 'kept'), w(5, 'kept', 0, 4), w(5, 'kept', 0, 8), w(5, 'kept', 0, 12), w(5, 'eleven'), w(5, 'thirteen'), w(5, 'fifteen')]} />
      <EqSplit x={X} y={620} parts={[[T`\text{sum} = 58`, w(5, 'fifty-eight')]]} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[[4, 5, w(5, 'thirteen')], [5, 6, w(5, 'fifteen')]].map(([a, b, s], k) => {
          const p = ease(f, s - 6, 12) * (1 - ease(f, L6, 6));
          const x1 = cx(a) + CW / 2, x2 = cx(b) + CW / 2;
          return <path key={k} d={`M ${x1} ${CY0 + CHH + 6} Q ${(x1 + x2) / 2} ${CY0 + CHH + 80} ${x2} ${CY0 + CHH + 6}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" opacity={p} />;
        })}
      </svg>
      <Label x={mid(4, 5)} y={CY0 + CHH + 70} start={w(5, 'thirteen')} end={L6} size={52} color={AMB}>+2</Label>
      <Label x={mid(5, 6)} y={CY0 + CHH + 70} start={w(5, 'fifteen')} end={L6} size={52} color={AMB}>+2</Label>
      {/* E, line 7: smaller numbers slide in */}
      <ChipList x={cx(5)} y={CY0 + 110} vals={[12]} starts={[w(6, 'twelve')]} hl={[0]} hlFrom={0} ok />
      <ChipList x={cx(6)} y={CY0 + 110} vals={[13]} starts={[w(6, 'thirteen')]} hl={[0]} hlFrom={0} ok />
      <Chip x={X} y={510} start={w(6, 'smaller')} color={OK} size={52}>smaller</Chip>
      <Label x={X + 330} y={525} center={false} start={w(6, 'fifty-eight')} size={52} color={RED}>so 58 is too big</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const t12 = w(0, 'twelve');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={60}>Your turn!</Chip>
      <Strip cx={960} y={300} bw={150} nums={false} medAt={t12} slots={S7({ 3: { v: '12', at: t12 } })} />
      <EqSplit x={300} y={500} parts={[[W('remove largest → median'), w(1, 'largest')], [T`10`, w(1, 'ten')]]} size={72} lastColor={VIO} />
      <EqSplit x={300} y={590} parts={[[W('remove smallest → median'), w(1, 'smallest')], [T`15`, w(1, 'fifteen')]]} size={72} lastColor={VIO} />
      <Chip x={960} y={710} center start={w(2, 'least')} color={GRN} soft size={56}>least possible sum?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1250} sz={48} y={230} />
    <Strip cx={685} y={640} bw={120} nums={false} medAt={0} slots={S7({ 3: { v: '12' } })} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  const end = lineEnd(scene, 4);
  const s8 = w(0, 'eight'), s18 = w(1, 'eighteen');
  const a1 = w(2, 'one'), a2 = w(2, 'two'), b1 = w(2, 'nineteen'), b2 = w(2, 'twenty');
  const sumParts: Part[] = [
    [T`1`, w(3, 'one')], [T`{}+ 2`, w(3, 'two')], [T`{}+ 8`, w(3, 'eight')], [T`{}+ 12`, w(3, 'twelve')], [T`{}+ 18`, w(3, 'eighteen')], [T`{}+ 19`, w(3, 'nineteen')], [T`{}+ 20 =`, w(3, 'twenty')],
  ];
  return (
    <>
      <Strip cx={960} y={SY} bw={SBW} medAt={0}
        slots={S7({
          3: { v: '12' }, 2: { v: '8', at: s8, col: OK, flash: s8 }, 4: { v: '18', at: s18, col: OK, flash: s18 },
          6: { v: '20', at: b2, col: OK, flash: b2, dips: [[w(0, 'slots'), L2]] }, 0: { v: '1', at: a1, col: OK, flash: a1, dips: [[L2, L3 + 6]] },
          1: { v: '2', at: a2, col: OK, flash: a2 }, 5: { v: '19', at: b1, col: OK, flash: b1 },
        })} />
      <Brace cx={960} y={SY} a={2} b={3} start={w(0, 'three')} end={L2} label="middle 2" />
      <Brace cx={960} y={SY} a={3} b={4} start={w(1, 'four')} end={L3} label="middle 2" />
      <Win from={0} to={L4}>
        <EqSplit x={100} y={500} parts={[[T`2 \times 10 =`, w(0, 'ten')], [T`20`, w(0, 'twenty')]]} />
        <EqSplit x={100} y={590} parts={[[T`20 - 12 =`, w(0, 'so')], [T`8`, s8]]} lastColor={OK} />
        <EqSplit x={1000} y={500} parts={[[T`2 \times 15 =`, w(1, 'fifteen')], [T`30`, w(1, 'thirty')]]} />
        <EqSplit x={1000} y={590} parts={[[T`30 - 12 =`, w(1, 'five')], [T`18`, s18]]} lastColor={OK} />
      </Win>
      <EqSplit x={330} y={500} parts={sumParts} end={INF} />
      <Confetti x={1640} y={460} start={L5 + 2} seed={9} />
      <Badge x={1700} y={600} value="80" start={L5 + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, n = 0, o = 0) => wd(scene, i, p, n, o);
  return (
    <>
      <Strip cx={960} y={190} bw={128} nums={false} med={3} medAt={0} start={0} end={L3} slots={S7()} />
      <Brace cx={960} y={190} a={2} b={3} start={w(0, 'middle')} end={L2} color={VIO} />
      <Brace cx={960} y={206} a={3} b={4} start={w(0, 'pair')} end={L2} color={GRN} />
      <Label x={960} y={480} start={w(0, 'each')} end={L2} size={64} weight={900}>Each removal makes a middle pair</Label>
      <Label x={960} y={580} start={w(0, 'so')} end={L2} size={58} weight={800} color={VIO}>read off the median&apos;s neighbors</Label>
      <Label x={960} y={440} start={w(1, 'fill')} end={L3} size={64} weight={900} color={GRN}>Fill every other slot</Label>
      <Label x={960} y={540} start={w(1, 'with')} end={L3} size={58} weight={800}>with the smallest numbers that fit</Label>
      <Chip x={960} y={650} center start={w(1, 'all')} end={L3} color={VIO} soft size={58}>all different</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you in the middle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-slots': Slots1,
  'sol1-left': Left,
  'sol1-right': Right,
  'sol1-fill': Fill,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the slot strip, one median, a drop and a climb. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which 7', <span key="u" style={{ color: RED }}>Numbers?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', width: 636, justifyContent: 'space-between' }}>
        <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 64, fontWeight: 900 }}>↑ 10</div>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 64, fontWeight: 900 }}>↓ 8</div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {['?', '?', '?', '9', '?', '?', '?'].map((t, i) => {
          const med = i === 3;
          return (
            <div key={i} style={{ width: 84, height: 112, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, background: med ? VT : NEU, color: med ? C.ink : UNK, border: `6px solid ${med ? VIO : '#cfd4e2'}` }}>
              {t}
            </div>
          );
        })}
      </div>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900, transform: 'rotate(-3deg)' }}>median 9</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void fadeUp;
