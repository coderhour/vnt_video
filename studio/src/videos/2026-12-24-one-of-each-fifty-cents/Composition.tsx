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

export const SLUG = '2026-12-24-one-of-each-fifty-cents';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const COP = '#b9703f';
const DAMB = '#a86200';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const norm = (p: string) => p.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(' ').filter(Boolean);
const normTok = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

/** Scene-relative frame of a spoken phrase in line i (a hyphenated word is one token). A phrase that is not found throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = norm(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => normTok(ws[k + j][0]) === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>{t}</span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 56, center = false, soft = false, children,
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

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <circle cx={20} cy={20} r={19} fill={RED} />
      <path d="M12 12 L28 28 M28 12 L12 28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dashed?: boolean }> = ({ x, y, w, h, start, end = INF, color = RED, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- coins (identical coins look identical everywhere) ----------
type K = 'P' | 'N' | 'D';
const CS: Record<K, { d: number; b: number; fill: string; ring: string }> = {
  P: { d: 80, b: 110, fill: '#f7e3d3', ring: COP },
  N: { d: 104, b: 130, fill: '#e9ecf2', ring: MET },
  D: { d: 88, b: 122, fill: '#f4f1ff', ring: VIO },
};
const Coin: React.FC<{ k: K; cx: number; cy: number; big?: boolean; start?: number; end?: number; ring?: string; op?: number; sc?: number; still?: boolean; fs?: number }> = ({
  k, cx, cy, big = false, start = 0, end = INF, ring, op = 1, sc = 1, still = false, fs = 48,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const c = CS[k];
  const d = (big ? c.b : c.d) * sc;
  const p = still ? 1 : Math.min(1.08, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: c.fill, border: `${Math.max(5, 7 * sc)}px solid ${ring ?? c.ring}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap',
      boxShadow: '0 4px 12px rgba(30,40,80,0.18)', opacity: op * ease(f, start, 5) * (1 - ease(f, end - 6, 6)), transform: `scale(${p})` }}>
      {k}
    </div>
  );
};

const SL = 136;
const PITCH = 148;
const slotCx = (x: number, i: number) => x + i * PITCH + SL / 2;
const Slots: React.FC<{ x: number; y: number; n: number; start?: number; end?: number }> = ({ x, y, n, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * PITCH, top: y, width: SL, height: SL, boxSizing: 'border-box', borderRadius: 22, border: '4px dashed #c3c9d8', background: 'rgba(255,255,255,0.7)' }} />
      ))}
    </div>
  );
};

const BIN_SC: Record<K, number> = { P: 0.66, N: 0.6, D: 0.64 };
const NAME: Record<K, string> = { P: 'pennies', N: 'nickels', D: 'dimes' };
/** A bin for one kind of coin: its name on top (a coin there would count as one more; only the "≥ 1" bins show it), `n` lettered coins inside; empty + red = that kind is missing; `req` = frame its "≥ 1" appears. */
const Bin: React.FC<{ x: number; y: number; kind: K; start: number; n?: number; red?: boolean; req?: number; w?: number; h?: number; end?: number }> = ({
  x, y, kind, start, n = 0, red = false, req, w = 380, h = 290, end = INF,
}) => {
  const cx = x + w / 2;
  return (
    <>
      <Card x={x} y={y} w={w} h={h} start={start} end={end} color={red ? RED : CS[kind].ring} dashed={red} />
      {req === undefined
        ? <Label x={cx} y={y + 36} start={start} end={end} size={52}>{NAME[kind]}</Label>
        : <Coin k={kind} cx={cx} cy={y + 70} sc={0.85} start={start} end={end} />}
      {Array.from({ length: n }, (_, i) => (
        <Coin key={i} k={kind} cx={cx + ((i % 5) - (Math.min(n, 5) - 1) / 2) * 68} cy={y + 160 + Math.floor(i / 5) * 68} sc={BIN_SC[kind]} start={start + 4 + i * 2} end={end} />
      ))}
      {red && <Label x={cx} y={y + 150} start={start + 6} end={end} size={56} color={RED} weight={900}>none</Label>}
      {req !== undefined && <Label x={cx} y={y + 145} start={req} end={end} size={80} weight={900} color={GRN}>≥ 1</Label>}
    </>
  );
};

/** "One of each" on a card: D, N, P, appearing one by one from `start`; `label` shows its text at its frame. */
const Tray: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; label?: [string, number]; color?: string }> = ({ x, y, start, end = INF, w = 760, label, color = GRN }) => (
  <>
    <Card x={x} y={y} w={w} h={220} start={start} end={end} color={color} />
    <Coin k="D" cx={x + 130 + (label ? 0 : 70)} cy={y + 110} big start={start} end={end} />
    <Coin k="N" cx={x + 310 + (label ? 0 : 70)} cy={y + 110} big start={start + 12} end={end} />
    <Coin k="P" cx={x + 490 + (label ? 0 : 70)} cy={y + 110} big start={start + 24} end={end} />
    {label && <Label x={x + 590} y={y + 78} center={false} start={label[1]} end={end} size={64} weight={900} color={DAMB}>{label[0]}</Label>}
  </>
);

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 800 }}>{children}</span></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: Math.max(48, sz), fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many different combinations of pennies, nickels and dimes make {mk(m2, 'exactly 50 cents')} if {mk(m1, 'at least one of each coin')} is used?
    </div>
  );
};
const CHOICES = ['16', '17', '20', '34', '36'];
/** `reds[i]` = frame chip i is struck out as a trap; the answer chip (A) turns green at `greenAt`. */
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; reds?: Record<number, number> }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, reds = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : red ? '#fde8e8' : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, textDecoration: red ? 'line-through' : 'none', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.max(1, Math.min(1.12, gp))})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the table: one row per number of dimes ----------
const RX = { d: 100, left: 650, n: 900, w: 1650 };
const rowY = (r: number) => 235 + r * 100;
const ty = (r: number) => rowY(r) + 12; // top of a 56 px text line centred in the row
const Head: React.FC<{ start: number; first: string }> = ({ start, first }) => (
  <>
    <Label x={RX.d} y={140} center={false} start={start} size={48} color={C.muted}>{first}</Label>
    <Label x={RX.left} y={140} center={false} start={start} size={48} color={C.muted}>left</Label>
    <Label x={RX.n} y={140} center={false} start={start} size={48} color={C.muted}>nickels</Label>
    <Label x={RX.w} y={140} center={false} start={start} size={48} color={C.muted}>ways</Label>
  </>
);
const Band: React.FC<{ r: number; start: number }> = ({ r, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: 80, top: rowY(r), width: 1780, height: 92, boxSizing: 'border-box', borderRadius: 24, background: 'rgba(255,255,255,0.75)', border: '3px solid #e1e5ee', opacity: ease(f, start, 8) }} />;
};
/** `n` dimes in row r (none = the word), `start` for the row and its coins. */
const Dimes: React.FC<{ r: number; n: number; start: number }> = ({ r, n, start }) => (
  <>
    <Band r={r} start={start} />
    {n === 0 && <Label x={RX.d + 10} y={ty(r)} center={false} start={start} size={48} color={C.muted}>none</Label>}
    {Array.from({ length: n }, (_, j) => <Coin key={j} k="D" cx={RX.d + 44 + j * 96} cy={rowY(r) + 46} start={start + j * 3} />)}
  </>
);
const Left: React.FC<{ r: number; text: string; at: number }> = ({ r, text, at: a }) => (
  <Label x={RX.left} y={ty(r)} center={false} start={a} size={56} weight={900} color={DAMB}>{text}</Label>
);
const Range: React.FC<{ r: number; text: string; at: number; end?: number }> = ({ r, text, at: a, end }) => (
  <>
    <Coin k="N" cx={RX.n + 40} cy={rowY(r) + 46} sc={0.8} start={a} end={end} />
    <Label x={RX.n + 100} y={ty(r)} center={false} start={a} end={end} size={60} weight={900}>{text}</Label>
  </>
);
const Ways: React.FC<{ r: number; text: string; at: number }> = ({ r, text, at: a }) => (
  <Label x={RX.w + 10} y={ty(r) - 4} center={false} start={a} size={68} weight={900} color={GRN}>{text}</Label>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const sAt = wf(scene, 0, 'all');
  return (
    <>
      <Chip x={960} y={150} center start={4} color={AMB} size={96}>50¢</Chip>
      <Coin k="P" cx={640} cy={420} big start={wf(scene, 0, 'three')} />
      <Coin k="N" cx={960} cy={420} big start={wf(scene, 0, 'kinds')} />
      <Coin k="D" cx={1280} cy={420} big start={wf(scene, 0, 'coins')} />
      <Card x={510} y={540} w={900} h={130} start={sAt} color={VIO} />
      <Label x={960} y={570} start={sAt} size={72} weight={900} color={VIO}>We're all in!</Label>
      <Chip x={960} y={700} center start={wf(scene, 0, 'how')} color={GRN} size={64}>How many ways?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['sixteen', 'seventeen', 'twenty', 'thirty-four', 'thirty-six'].map((w) => wf(scene, 3, w));
  const pAt = wf(scene, 1, 'pennies');
  const nAt = wf(scene, 1, 'nickels');
  const dAt = wf(scene, 1, 'dimes');
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={56} m1={wf(scene, 2, 'at least')} m2={wf(scene, 1, 'exactly')} />
      <ChoiceRow x={60} y={380} size={64} pulses={pulses} />
      <Coin k="P" cx={420} cy={640} big start={pAt} />
      <Coin k="N" cx={720} cy={640} big start={nAt} />
      <Coin k="D" cx={1020} cy={640} big start={dAt} />
      <Label x={420} y={730} start={pAt} size={48} color={C.muted}>pennies</Label>
      <Label x={720} y={730} start={nAt} size={48} color={C.muted}>nickels</Label>
      <Label x={1020} y={730} start={dAt} size={48} color={C.muted}>dimes</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = wf(scene, 1, 'how many');
  const bx = [260, 770, 1280];
  const rowA = 380, rowB = 1000;
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={330} size={48} />
      <Win from={0} to={l2}>
        <Bin x={bx[0] - 130} y={470} kind="P" start={wf(scene, 0, 'penny')} req={wf(scene, 0, 'penny', 0, 4)} />
        <Bin x={bx[1] - 130} y={470} kind="N" start={wf(scene, 0, 'nickel')} req={wf(scene, 0, 'nickel', 0, 4)} />
        <Bin x={bx[2] - 130} y={470} kind="D" start={wf(scene, 0, 'dime')} req={wf(scene, 0, 'dime', 0, 4)} />
      </Win>
      <Win from={l2 - 2}>
        <Slots x={rowA} y={500} n={3} start={l2} />
        <Slots x={rowB} y={500} n={3} start={l2} />
        {(['P', 'N', 'D'] as K[]).map((k, i) => <Coin key={'a' + k} k={k} cx={slotCx(rowA, i)} cy={568} start={wf(scene, 1, 'how many') + i * 5} />)}
        {(['D', 'N', 'P'] as K[]).map((k, i) => <Coin key={'b' + k} k={k} cx={slotCx(rowB, i)} cy={568} start={wf(scene, 1, 'order') + i * 5} />)}
        <div style={{ position: 'absolute', left: 868, top: 500, width: 130, textAlign: 'center', fontSize: 96, fontWeight: 900, lineHeight: '136px', opacity: ease(f, wf(scene, 1, 'order'), 8) }}>=</div>
        <Label x={960} y={680} start={wf(scene, 1, 'not')} size={60} weight={900} color={VIO}>same combination</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={52} y={140} />
    <ChoiceRow x={60} y={520} size={52} />
    <Coin k="P" cx={130} cy={725} big start={0} still />
    <Coin k="N" cx={330} cy={725} big start={0} still />
    <Coin k="D" cx={530} cy={725} big start={0} still />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sort by dimes ----------
const Dimes1: SceneComponent = ({ scene }) => {
  const rs = [0, 1, 2, 3].map((i) => wf(scene, 0, 'fix', 0, i * 14));
  const nAt = wf(scene, 1, 'nickels');
  const pAt = wf(scene, 1, 'pennies');
  return (
    <>
      <Head start={rs[0]} first="dimes" />
      {[1, 2, 3, 4].map((n, i) => <Dimes key={i} r={i} n={n} start={rs[i]} />)}
      {[0, 1, 2, 3].map((r) => (
        <div key={r}>
          <Coin k="N" cx={RX.n + 40} cy={rowY(r) + 46} sc={0.8} start={nAt + r * 4} />
          {[0, 1, 2].map((j) => <Coin key={j} k="P" cx={RX.n + 170 + j * 68} cy={rowY(r) + 46} sc={0.75} start={pAt + r * 4 + j * 3} />)}
        </div>
      ))}
      <Chip x={960} y={680} center start={wf(scene, 1, 'room')} color={AMB} size={64}>leave room for pennies</Chip>
    </>
  );
};

const Rows1: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 7);
  const e8 = wf(scene, 0, 'eight');
  return (
    <>
      <Head start={-100} first="dimes" />
      {[1, 2, 3, 4].map((n, i) => <Dimes key={i} r={i} n={n} start={-100} />)}
      {/* row 0: one dime */}
      <Left r={0} text="40¢" at={wf(scene, 0, 'forty')} />
      <Win from={0} to={wf(scene, 1, 'seven', 0, -2)}>
        {Array.from({ length: 8 }, (_, i) => <Coin key={i} k="N" cx={RX.n + 34 + i * 66} cy={rowY(0) + 46} sc={0.6} start={e8 + i * 3} />)}
        <Label x={RX.n + 545} y={ty(0)} center={false} start={wf(scene, 0, 'all')} size={56} weight={900}>= 40¢</Label>
        <Cross x={1740} y={rowY(0) + 46} start={wf(scene, 0, 'room')} />
      </Win>
      <Range r={0} text="1–7" at={wf(scene, 1, 'seven')} />
      <Ways r={0} text="7" at={wf(scene, 1, 'seven', 0, 0, 1)} />
      {/* row 1 */}
      <Left r={1} text="30¢" at={wf(scene, 2, 'thirty')} />
      <Range r={1} text="1–5" at={wf(scene, 2, 'five')} />
      <Ways r={1} text="5" at={wf(scene, 2, 'five', 0, 0, 1)} />
      {/* row 2 */}
      <Left r={2} text="20¢" at={wf(scene, 3, 'twenty')} />
      <Range r={2} text="1–3" at={wf(scene, 3, 'three', 0, 0, 1)} />
      <Ways r={2} text="3" at={wf(scene, 3, 'three', 0, 0, 2)} />
      {/* row 3 */}
      <Left r={3} text="10¢" at={wf(scene, 4, 'ten')} />
      <Label x={RX.n} y={ty(3)} center={false} start={wf(scene, 4, 'five')} size={56} weight={900}>1 N + 5 P</Label>
      <Ways r={3} text="1" at={wf(scene, 4, 'one', 0, 0, 1)} />
      {/* row 4: five dimes = 50¢, nothing left */}
      <Dimes r={4} n={5} start={wf(scene, 5, 'five')} />
      <Label x={RX.n} y={ty(4)} center={false} start={wf(scene, 5, 'fifty')} size={56} weight={900} color={RED}>= 50¢</Label>
      <Cross x={RX.n + 330} y={rowY(4) + 46} start={wf(scene, 5, 'room')} />
      {/* the sum */}
      <EqSplit x={100} y={770} size={84} parts={[[W('7'), wf(scene, 6, 'seven')], [W('+ 5'), wf(scene, 6, 'five')], [W('+ 3'), wf(scene, 6, 'three')], [W('+ 1'), wf(scene, 6, 'one')], [W('= 16'), wf(scene, 7, 'sixteen')]]} lastColor={OK} />
      <ChoiceRow x={1000} y={750} size={56} start={wf(scene, 7, 'sixteen')} greenAt={end} />
      <Confetti x={1500} y={600} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: one of each first ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 7);
  const one = wf(scene, 0, 'one');
  const rows: [number, number, string, number, string, number, string, number][] = [
    // dimes, dimes-at, left, left-at, range, range-at, ways, ways-at
    [0, wf(scene, 3, 'dimes'), '34¢', wf(scene, 3, 'thirty-four'), '0–6', wf(scene, 3, 'six', 0, 0, 1), '7', wf(scene, 3, 'seven')],
    [1, wf(scene, 4, 'dime'), '24¢', wf(scene, 4, 'twenty-four'), '0–4', wf(scene, 4, 'four'), '5', wf(scene, 4, 'five')],
    [2, wf(scene, 5, 'two'), '14¢', wf(scene, 5, 'fourteen'), '0–2', wf(scene, 5, 'two', 0, 0, 1), '3', wf(scene, 5, 'three')],
    [3, wf(scene, 5, 'three', 0, 0, 1), '4¢', wf(scene, 5, 'four'), '', 0, '1', wf(scene, 5, 'one')],
  ];
  return (
    <>
      {/* L1-L3: the one-of-each tray and what is left */}
      <Win from={0} to={L(3)}>
        <Tray x={100} y={150} start={one} />
        <EqSplit x={100} y={500} size={84} parts={[[W('10'), wf(scene, 0, 'ten')], [W('+ 5'), wf(scene, 0, 'five')], [W('+ 1'), wf(scene, 0, 'one', 0, 0, 1)], [W('= 16¢'), wf(scene, 0, 'sixteen')]]} />
        <Label x={1110} y={215} start={wf(scene, 1, 'sixteen')} size={96} weight={900} color={DAMB}>16¢</Label>
        <Label x={1380} y={215} start={wf(scene, 1, 'cents')} size={96} weight={900} color={RED}>≠</Label>
        <Chip x={1650} y={215} center start={wf(scene, 1, 'answer')} color={GRN} size={64}>16 ways</Chip>
        <EqSplit x={900} y={500} size={84} parts={[[W('50'), wf(scene, 2, 'fifty')], [W('− 16'), wf(scene, 2, 'sixteen')], [W('= 34¢'), wf(scene, 2, 'thirty-four')]]} />
        <Chip x={100} y={395} start={wf(scene, 2, 'taken')} color={OK} size={56}>one of each: done ✓</Chip>
      </Win>
      {/* L4-L9: more dimes, then nickels */}
      <Head start={L(3)} first="more dimes" />
      {rows.map(([d, da, left, la, rg, ra, w, wa], r) => (
        <div key={r}>
          <Dimes r={r} n={d} start={da} />
          <Left r={r} text={left} at={la} />
          {rg ? <Range r={r} text={rg} at={ra} /> : <Label x={RX.n} y={ty(r)} center={false} start={wf(scene, 5, 'pennies')} size={56} weight={900}>all pennies</Label>}
          <Ways r={r} text={w} at={wa} />
        </div>
      ))}
      <EqSplit x={100} y={650} size={84} parts={[[W('7'), wf(scene, 6, 'seven')], [W('+ 5'), wf(scene, 6, 'five')], [W('+ 3'), wf(scene, 6, 'three')], [W('+ 1'), wf(scene, 6, 'one')], [W('= 16'), wf(scene, 7, 'sixteen')]]} lastColor={OK} />
      <Chip x={1100} y={640} start={wf(scene, 7, 'ways')} color={GRN} size={64}>16 ways</Chip>
      <Chip x={960} y={770} center start={wf(scene, 8, 'when')} color={VIO} soft size={52}>At least one of each? Set them aside first.</Chip>
      <Confetti x={1500} y={560} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const pulses = [0, 1, 2, 3].map((i) => L(i) + 4);
  const strike = (i: number) => lineEnd(scene, i) - 20;
  const reds: Record<number, number> = { 4: strike(0), 3: strike(1), 2: strike(2), 1: strike(3) };
  const bx = [350, 770, 1190];
  return (
    <>
      <ChoiceRow x={60} y={140} size={56} pulses={[-9999, pulses[3], pulses[2], pulses[1], pulses[0]]} reds={reds} />
      {/* L1: 36, a mix that skips the nickel */}
      <Win from={L(0)} to={wf(scene, 1, 'cents', 0, -2)}>
        <Bin x={bx[0]} y={320} kind="P" n={10} start={wf(scene, 0, 'every')} />
        <Bin x={bx[1]} y={320} kind="N" red start={wf(scene, 0, 'every', 0, 8)} />
        <Bin x={bx[2]} y={320} kind="D" n={4} start={wf(scene, 0, 'every', 0, 16)} />
        <Label x={960} y={650} start={wf(scene, 0, 'skip')} size={64} weight={900} color={RED}>skips a coin</Label>
      </Win>
      {/* L2: 34 is cents left */}
      <Win from={L(1)} to={wf(scene, 2, 'made')}>
        <Tray x={100} y={330} start={wf(scene, 1, 'one', 0, 0, 0)} />
        <Chip x={1100} y={350} start={wf(scene, 1, 'cents')} color={AMB} size={64}>34¢ left</Chip>
        <Label x={1500} y={510} start={wf(scene, 1, 'ways')} size={64} weight={900} color={RED}><span style={{ textDecoration: 'line-through' }}>34 ways</span></Label>
        <Cross x={1750} y={540} start={wf(scene, 1, 'ways')} />
        <Label x={1280} y={640} start={wf(scene, 1, 'money')} size={60} weight={900} color={VIO}>money, not ways</Label>
      </Win>
      {/* L3: 20, one dime and eight nickels, no penny */}
      <Win from={L(2)} to={wf(scene, 3, 'get')}>
        <Bin x={bx[0]} y={320} kind="P" red start={wf(scene, 2, 'zero', 0, -40)} />
        <Bin x={bx[1]} y={320} kind="N" n={8} start={wf(scene, 2, 'nickel')} />
        <Bin x={bx[2]} y={320} kind="D" n={1} start={wf(scene, 2, 'dime')} />
        <Label x={960} y={650} start={wf(scene, 2, 'zero')} size={64} weight={900} color={RED}>zero pennies</Label>
      </Win>
      {/* L4: 17, five dimes and nothing else */}
      <Win from={L(3)}>
        <Bin x={bx[0]} y={320} kind="P" red start={wf(scene, 3, 'no')} />
        <Bin x={bx[1]} y={320} kind="N" red start={wf(scene, 3, 'no', 0, 10)} />
        <Bin x={bx[2]} y={320} kind="D" n={5} start={wf(scene, 3, 'five')} />
        <Label x={960} y={650} start={wf(scene, 3, 'no')} size={64} weight={900} color={RED}>no nickel or penny</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const bx = [290, 770, 1250];
  return (
    <>
      <Chip x={960} y={150} center start={wf(scene, 0, 'forty-five')} color={AMB} size={96}>45¢</Chip>
      <Coin k="P" cx={bx[0] + 190} cy={540} big start={wf(scene, 0, 'pennies')} />
      <Coin k="N" cx={bx[1] + 190} cy={540} big start={wf(scene, 0, 'nickels')} />
      <Coin k="D" cx={bx[2] + 190} cy={540} big start={wf(scene, 0, 'dimes')} />
      <Win from={at(scene, 1) - 2}>
        <Bin x={bx[0]} y={420} kind="P" start={wf(scene, 1, 'least', 0, -10)} req={wf(scene, 1, 'least')} />
        <Bin x={bx[1]} y={420} kind="N" start={wf(scene, 1, 'least', 0, -10)} req={wf(scene, 1, 'least')} />
        <Bin x={bx[2]} y={420} kind="D" start={wf(scene, 1, 'least', 0, -10)} req={wf(scene, 1, 'least')} />
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Chip x={460} y={165} start={0} color={AMB} size={80}>45¢</Chip>
    <Coin k="P" cx={600} cy={450} big start={0} />
    <Coin k="N" cx={800} cy={450} big start={0} />
    <Coin k="D" cx={1000} cy={450} big start={0} />
    <Label x={800} y={560} start={0} size={56} weight={900}>at least one of each</Label>
    <Chip x={800} y={660} center start={0} color={GRN} soft size={56}>How many combinations?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const tab = wf(scene, 1, 'zero'); // the table waits, so "= 29¢" stays up 2 s
  const rows: [number, number, string, number, string, number, string, number][] = [
    [0, tab + 2, '29¢', tab + 2, '0–5', wf(scene, 1, 'five'), '6', wf(scene, 1, 'six')],
    [1, wf(scene, 2, 'dime'), '19¢', wf(scene, 2, 'nineteen'), '0–3', wf(scene, 2, 'three'), '4', wf(scene, 2, 'four')],
    [2, wf(scene, 3, 'two'), '9¢', wf(scene, 3, 'nine'), '0–1', wf(scene, 3, 'one'), '2', wf(scene, 3, 'two', 0, 0, 1)],
  ];
  const t3 = wf(scene, 3, 'third');
  return (
    <>
      <Win from={0} to={tab + 4}>
        <Tray x={100} y={160} start={wf(scene, 0, 'one')} label={['16¢', wf(scene, 0, 'sixteen')]} />
        <EqSplit x={100} y={450} size={84} parts={[[W('45'), wf(scene, 0, 'forty-five')], [W('− 16'), wf(scene, 0, 'sixteen', 0, 0, 1)], [W('= 29¢'), wf(scene, 0, 'twenty-nine')]]} />
      </Win>
      <Head start={tab + 2} first="more dimes" />
      {rows.map(([d, da, left, la, rg, ra, w, wa], r) => (
        <div key={r}>
          <Dimes r={r} n={d} start={da} />
          <Left r={r} text={left} at={la} />
          <Range r={r} text={rg} at={ra} />
          <Ways r={r} text={w} at={wa} />
        </div>
      ))}
      <Dimes r={3} n={3} start={t3} />
      <Label x={RX.left} y={ty(3)} center={false} start={t3} size={56} weight={900} color={RED}>30¢ &gt; 29¢</Label>
      <Cross x={RX.n + 100} y={rowY(3) + 46} start={wf(scene, 3, 'fit')} />
      <EqSplit x={100} y={650} size={84} parts={[[W('6'), wf(scene, 4, 'six')], [W('+ 4'), wf(scene, 4, 'four')], [W('+ 2'), wf(scene, 4, 'two')], [W('= 12'), wf(scene, 5, 'twelve')]]} lastColor={OK} />
      <Chip x={1100} y={640} start={wf(scene, 5, 'combinations')} color={GRN} size={64}>12 ways</Chip>
      <Confetti x={1500} y={560} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = wf(scene, 2, 'invite');
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={150} start={wf(scene, 0, 'idea')} size={72} weight={900} color={VIO}>The big idea</Label>
        <Tray x={560} y={260} start={wf(scene, 0, 'put')} />
        <Label x={960} y={520} start={wf(scene, 0, 'one', 0, 0, 0)} size={64} weight={900} color={DAMB}>one of each, first</Label>
        <Label x={960} y={640} start={wf(scene, 0, 'count')} size={64} weight={900}>then count the rest freely</Label>
      </Win>
      <Win from={L2 - 2} to={L3}>
        <Coin k="D" cx={480} cy={360} big start={wf(scene, 1, 'biggest')} />
        <Label x={720} y={290} start={wf(scene, 1, 'count')} size={96} weight={900} color={GRN}>→</Label>
        <Coin k="N" cx={960} cy={360} big start={wf(scene, 1, 'nickels')} />
        <Label x={1200} y={290} start={wf(scene, 1, 'pennies')} size={96} weight={900} color={GRN}>→</Label>
        <Coin k="P" cx={1440} cy={360} big start={wf(scene, 1, 'pennies')} />
        <Label x={480} y={480} start={wf(scene, 1, 'fix')} size={60} weight={900}>fix</Label>
        <Label x={960} y={480} start={wf(scene, 1, 'count')} size={60} weight={900}>count</Label>
        <Label x={1440} y={480} start={wf(scene, 1, 'fill')} size={60} weight={900}>fill the gap</Label>
      </Win>
      <Win from={L3 - 2} to={wf(scene, 2, 'bye', 0, -6)}>
        <Coin k="P" cx={640} cy={400} big start={wf(scene, 2, 'invite')} />
        <Coin k="N" cx={960} cy={400} big start={wf(scene, 2, 'invite', 0, 6)} />
        <Coin k="D" cx={1280} cy={400} big start={wf(scene, 2, 'invite', 0, 12)} />
        <Label x={960} y={540} start={wf(scene, 2, 'invite')} size={72} weight={900} color={VIO}>Every coin is invited!</Label>
      </Win>
      <SignOff start={wf(scene, 2, 'bye', 0, -4)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-dimes': Dimes1,
  'sol1-rows': Rows1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a penny, a nickel and a dime shoulder to shoulder under "50¢". No answer, no table, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Nobody', 'Left', <span key="u" style={{ color: RED }}>Out?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Chip x={330} y={90} center start={-30} color={AMB} size={96}>50¢</Chip>
      <Coin k="P" cx={90} cy={380} big sc={1.45} still start={-20} fs={80} />
      <Coin k="N" cx={320} cy={380} big sc={1.45} still start={-20} fs={80} />
      <Coin k="D" cx={555} cy={380} big sc={1.45} still start={-20} fs={80} />
    </div>
  </ThumbFrame>
);
