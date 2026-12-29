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

export const SLUG = '2026-12-24-nickels-tie-or-beat-dimes';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const norm = (p: string) => p.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(' ').filter(Boolean);
const normTok = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

/** Scene-relative frame of a spoken phrase in line i (hyphenated words are one token, written with the hyphen: thirty-five). */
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={(/^(\+|\\times)/.test(t) || (i > 0 && t.startsWith('='))) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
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
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) }}>
      <circle cx={20} cy={20} r={19} fill={RED} />
      <path d="M12 12 L28 28 M28 12 L12 28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; op?: number }> = ({ x, y, w, h, start, end = INF, color = RED, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * op }} />;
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

// ---------- coins (identical coins look identical everywhere) ----------
type K = 'N' | 'D' | 'Q';
const CS: Record<K, { d: number; b: number; fill: string; ring: string }> = {
  N: { d: 104, b: 130, fill: '#e9ecf2', ring: MET },
  D: { d: 88, b: 122, fill: '#f4f1ff', ring: VIO },
  Q: { d: 124, b: 160, fill: '#e6faf2', ring: GRN },
};
const Coin: React.FC<{ k: K; cx: number; cy: number; big?: boolean; start?: number; end?: number; labels?: [string, number][]; ring?: string; op?: number; sc?: number; still?: boolean }> = ({
  k, cx, cy, big = false, start = 0, end = INF, labels, ring, op = 1, sc = 1, still = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const c = CS[k];
  const d = (big ? c.b : c.d) * sc;
  let lab = k as string;
  if (labels) for (const [t, s] of labels) if (f >= s) lab = t;
  const p = still ? 1 : Math.min(1.08, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: c.fill, border: `${Math.max(5, 7 * sc)}px solid ${ring ?? c.ring}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap',
      boxShadow: '0 4px 12px rgba(30,40,80,0.18)', opacity: op * ease(f, start, 5) * (1 - ease(f, end - 6, 6)), transform: `scale(${p})` }}>
      {lab}
    </div>
  );
};

// ---------- small pieces for this video ----------
/** A coin as an inline icon inside a line of text. */
const CI: React.FC<{ k: K }> = ({ k }) => (
  <span style={{ display: 'inline-flex', width: 68, height: 68, boxSizing: 'border-box', borderRadius: '50%', background: CS[k].fill, border: `5px solid ${CS[k].ring}`, alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, verticalAlign: 'middle' }}>{k}</span>
);

/** The three coins with their names under them: letters, or (cents) big coins with their values. */
const Trio: React.FC<{ xs: number[]; cy: number; starts?: number[]; cents?: boolean; still?: boolean }> = ({ xs, cy, starts = [0, 0, 0], cents = false, still = false }) => (
  <>
    {(['N', 'D', 'Q'] as K[]).map((k, i) => (
      <div key={k}>
        <Coin k={k} cx={xs[i]} cy={cy} big={cents} start={starts[i]} labels={cents ? [[['5¢', '10¢', '25¢'][i], 0]] : undefined} still={still} />
        <Label x={xs[i]} y={cy + (cents ? 84 : 75)} start={starts[i]} size={48} color={C.muted}>{['nickel', 'dime', 'quarter'][i] + (cents ? '' : 's')}</Label>
      </div>
    ))}
  </>
);

/** The rule: nickels >= dimes, as a card (greys out and gets a cross at `grey`). */
const RuleCard: React.FC<{ x: number; y: number; start: number; end?: number; grey?: number }> = ({ x, y, start, end = INF, grey = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = f >= grey;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 400, height: 160, boxSizing: 'border-box', background: '#fff', border: `6px solid ${g ? MET : VIO}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (g ? 0.45 : 1) * (1 - ease(f, end - 7, 7)) }}>
      <Coin k="N" cx={92} cy={74} still start={0} />
      <div style={{ position: 'absolute', left: 150, top: 8, width: 100, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.ink, lineHeight: '130px' }}>≥</div>
      <Coin k="D" cx={308} cy={74} still start={0} />
    </div>
  );
};

/** A dime clipped to its nickel: a pair (capsule x, y = top-left, 210 x 140). */
const PairC: React.FC<{ x: number; y: number; start: number; capAt?: number; end?: number }> = ({ x, y, start, capAt, end = INF }) => (
  <>
    <Card x={x} y={y} w={210} h={140} start={capAt ?? start} end={end} color={AMB} />
    <Coin k="D" cx={x + 62} cy={y + 70} start={start} end={end} />
    <Coin k="N" cx={x + 142} cy={y + 70} start={start + 4} end={end} />
  </>
);

// ---------- the five choices ----------
const CHOICES = ['20', '21', '24', '25', '29'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; reds?: [number, number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, reds = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const red = reds.some(([ri, a, b]) => ri === i && f >= a && f < b);
        const gp = green ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 20)) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, textDecoration: red ? 'line-through' : 'none', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            {c}{i === 0 && greenAt < INF && <span style={{ opacity: green ? 1 : 0 }}> ✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 800 }}>{children}</span></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: Math.max(48, sz), fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many different combinations of nickels, dimes and quarters make {mk(m1, 'exactly $1')} if there are {mk(m2, 'at least as many nickels as dimes')}?
    </div>
  );
};

// ---------- the dot table: one dot per number of dimes, one row per number of quarters ----------
const MAXD = [10, 7, 5, 2, 0];
const BAD: number[][] = [[7, 8, 9, 10], [6, 7], [4, 5], [2], []];
const DX0 = 330;
const DP = 88;
type W3 = [number, number, number, number?];
const hit = (ws: W3[], r: number, d: number, f: number) => ws.some(([wr, wd, a, b]) => wr === r && wd === d && f >= a && f < (b ?? INF));
const DotGrid: React.FC<{ y0: number; pitch: number; appear: (r: number, d: number) => number; reds?: W3[]; rings?: W3[]; op?: number }> = ({ y0, pitch, appear, reds = [], rings = [], op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {MAXD.map((m, r) => Array.from({ length: m + 1 }, (_, d) => {
        const s = appear(r, d);
        if (f < s) return null;
        const red = hit(reds, r, d, f);
        const ring = hit(rings, r, d, f);
        return (
          <div key={`${r}-${d}`} style={{ position: 'absolute', left: DX0 + d * DP, top: y0 + r * pitch, width: 78, height: 78, boxSizing: 'border-box', borderRadius: '50%', background: red ? RED : '#f4f1ff', color: red ? '#fff' : C.ink, border: `6px solid ${red ? RED : ring ? AMB : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: op * ease(f, s, 5), transform: `scale(${Math.min(1.08, pop(f, s))})`, boxShadow: ring ? `0 0 16px ${AMB}` : 'none' }}>
            {d}
          </div>
        );
      }))}
    </>
  );
};
const RowQ: React.FC<{ y: number; r: number; start: number; op?: number }> = ({ y, r, start, op = 1 }) => (
  <Label x={90} y={y} center={false} start={start} size={56} weight={900} color={GRN}>{`${r} Q`}</Label>
);
const DotHead: React.FC<{ y: number }> = ({ y }) => (
  <>
    <Label x={60} y={y} center={false} start={0} size={48} color={C.muted}>quarters</Label>
    <Label x={DX0} y={y} center={false} start={0} size={48} color={C.muted}>number of dimes in the mix</Label>
  </>
);
const TOT = [11, 8, 6, 3, 1];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const qAt = wf(scene, 0, 'how');
  const rAt = wf(scene, 0, 'rule');
  return (
    <>
      <Card x={110} y={250} w={480} h={320} start={0} color={GRN} />
      <Label x={350} y={310} start={0} size={200} weight={900}>$1</Label>
      <Coin k="N" cx={790} cy={390} big start={wf(scene, 0, 'coins')} />
      <Coin k="D" cx={1000} cy={390} big start={wf(scene, 0, 'coins', 0, 8)} />
      <Coin k="Q" cx={1230} cy={390} big start={wf(scene, 0, 'coins', 0, 16)} />
      <div style={{ position: 'absolute', left: 1440, top: 280, width: 380, height: 220, boxSizing: 'border-box', borderRadius: 30, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `rotate(-4deg) scale(${Math.min(1.1, pop(f, rAt))})`, opacity: ease(f, rAt, 6), boxShadow: '0 8px 24px rgba(30,40,80,0.18)', whiteSpace: 'nowrap' }}>1 rule</div>
      <div style={{ position: 'absolute', left: 960, top: 640, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, qAt, 12)})`, opacity: ease(f, qAt, 10), background: C.card, border: `5px solid ${VIO}`, borderRadius: 999, padding: '8px 40px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many ways?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['twenty', 'twenty-one', 'twenty-four', 'twenty-five', 'twenty-nine'].map((w) => wf(scene, 3, w));
  const nAt = wf(scene, 1, 'nickels');
  const dAt = wf(scene, 1, 'dimes');
  const qAt = wf(scene, 1, 'quarters');
  return (
    <>
      <QCard w={1800} sz={56} m1={wf(scene, 1, 'exactly')} m2={wf(scene, 2, 'at')} />
      <ChoiceRow x={60} y={450} size={64} pulses={pulses} />
      <Trio xs={[260, 540, 820]} cy={690} starts={[nAt, dAt, qAt]} />
    </>
  );
};

// ---------- asked ----------
const TieCard: React.FC<{ x: number; start: number; nN: number; nD: number; color: string; label: string }> = ({ x, start, nN, nD, color, label }) => (
  <>
    <Card x={x} y={430} w={560} h={390} start={start} color={color} />
    <Label x={x + 280} y={450} start={start} size={64} weight={900} color={color}>{label}</Label>
    {Array.from({ length: nN }, (_, j) => <Coin key={`n${j}`} k="N" cx={x + 280 + (j - (nN - 1) / 2) * 110} cy={610} sc={0.85} start={start + j * 3} />)}
    {Array.from({ length: nD }, (_, j) => <Coin key={`d${j}`} k="D" cx={x + 280 + (j - (nD - 1) / 2) * 110} cy={735} sc={0.85} start={start + 6 + j * 3} />)}
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const tie = wf(scene, 0, 'tie');
  const L2 = wf(scene, 1, 'if'); // the three cards stay for the start of line 2
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={320} size={48} />
      <Win from={0} to={tie}><Trio xs={[260, 540, 820]} cy={590} still /></Win>
      <Win from={0} to={L2}>
        <TieCard x={60} start={tie} nN={2} nD={2} color={GRN} label="tie ✓" />
        <TieCard x={680} start={wf(scene, 0, 'beat')} nN={3} nD={2} color={GRN} label="more N ✓" />
        <TieCard x={1300} start={wf(scene, 0, 'them')} nN={2} nD={3} color={RED} label="more D ✗" />
      </Win>
      <Win from={L2 - 2}>
        <Card x={560} y={430} w={800} h={390} start={L2} color={GRN} />
        <Label x={760} y={490} start={wf(scene, 1, 'nickels')} size={80} weight={900}>0 N</Label>
        <Label x={1160} y={490} start={wf(scene, 1, 'dimes')} size={80} weight={900}>0 D</Label>
        <Chip x={960} y={650} center start={wf(scene, 1, 'tie')} color={GRN} size={72}>tie ✓</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={140} />
    <ChoiceRow x={60} y={450} size={56} />
    <Trio xs={[160, 370, 600]} cy={680} cents still />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: pair the dimes ----------
const Pairs: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const rowY = (k: number) => 190 + k * 110;
  const words = ['zero', 'one', 'two', 'three', 'four'];
  const f = useCurrentFrame();
  const drop = ease(f, wf(scene, 3, 'fit'), 24);
  return (
    <>
      {words.map((w, k) => <Label key={k} x={90} y={rowY(k)} center={false} start={wf(scene, 0, w)} size={72} weight={900} color={GRN}>{`${k} Q`}</Label>)}
      <Win from={0} to={L(1)}>
        {words.map((w, k) => Array.from({ length: k }, (_, j) => <Coin key={`${k}-${j}`} k="Q" cx={340 + j * 110} cy={rowY(k) + 43} sc={0.75} start={wf(scene, 0, w) + j * 3} />))}
        <Coin k="Q" cx={1300} cy={360} big sc={1.3} start={wf(scene, 0, 'quarters')} />
        <Label x={1300} y={500} start={wf(scene, 0, 'biggest')} size={64} weight={900} color={VIO}>biggest coin first</Label>
      </Win>
      {/* L2: every dime gets its own nickel */}
      <Win from={L(1)} to={L(2)}>
        {[0, 1, 2].map((i) => <Coin key={`n${i}`} k="N" cx={640 + i * 240} cy={560} start={wf(scene, 1, 'nickels') + i * 4} />)}
        {[0, 1, 2].map((i) => <Coin key={`d${i}`} k="D" cx={640 + i * 240} cy={340} start={wf(scene, 1, 'dimes') + i * 4} />)}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[0, 1, 2].map((i) => <line key={i} x1={640 + i * 240} y1={392} x2={640 + i * 240} y2={504} stroke={AMB} strokeWidth={8} strokeLinecap="round" opacity={ease(f, wf(scene, 1, 'own') + i * 5, 10)} />)}
        </svg>
      </Win>
      {/* L3: the pair */}
      <Win from={L(2)} to={L(3)}>
        {[0, 1, 2].map((i) => <PairC key={i} x={520 + i * 260} y={310} start={wf(scene, 2, 'dime') + i * 4} capAt={wf(scene, 2, 'pair') + i * 4} />)}
        {[0, 1, 2].map((i) => <Chip key={i} x={625 + i * 260} y={480} center start={wf(scene, 2, 'fifteen')} color={VIO}>15¢</Chip>)}
      </Win>
      {/* L4: how many fifteens fit in what is left (3 pairs + 1 nickel = 50¢, the 2 Q row) */}
      <Win from={L(3)}>
        <div style={{ position: 'absolute', left: 500, top: 330, width: 920, height: 320, boxSizing: 'border-box', borderRadius: 30, border: `5px dashed #c3c9d8`, background: 'rgba(255,255,255,0.7)', opacity: ease(f, wf(scene, 3, 'in'), 8) }} />
        <Label x={520} y={255} center={false} start={wf(scene, 3, 'left')} size={64} weight={900} color={VIO}>left</Label>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - drop) * -190}px)` }}>
            <PairC x={540 + i * 250} y={360} start={wf(scene, 3, 'fifteens') + i * 5} />
            <Chip x={645 + i * 250} y={525} center start={wf(scene, 3, 'fifteens') + i * 5} color={VIO}>15¢</Chip>
          </div>
        ))}
        <Coin k="N" cx={1340} cy={430} start={wf(scene, 3, 'extra')} />
        <Label x={960} y={690} start={wf(scene, 3, 'fill')} size={60} weight={900} color={VIO}>an extra nickel fills the gap</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: the rows ----------
const RY = (k: number) => 200 + k * 85;
const QX = 90, LX = 330, DMX = 560, WX = 900, ZX = 1100;
const RowHead: React.FC = () => (
  <>
    <Label x={60} y={132} center={false} start={0} size={48} color={C.muted}>quarters</Label>
    <Label x={LX} y={132} center={false} start={0} size={48} color={C.muted}>left</Label>
    <Label x={DMX} y={132} center={false} start={0} size={48} color={C.muted}>dimes</Label>
    <Label x={WX} y={132} center={false} start={0} size={48} color={C.muted}>ways</Label>
  </>
);
const Cells: React.FC<{ r: number; q: number; left: [string, number]; dimes: [string, number]; ways: [string, number]; wc?: string }> = ({ r, q, left, dimes, ways, wc = GRN }) => (
  <>
    <Label x={QX} y={RY(r)} center={false} start={q} size={56} weight={900} color={GRN}>{`${r} Q`}</Label>
    <Label x={LX} y={RY(r)} center={false} start={left[1]} size={56} weight={800}>{left[0]}</Label>
    <Label x={DMX} y={RY(r)} center={false} start={dimes[1]} size={56} weight={800} color={VIO}>{dimes[0]}</Label>
    <Label x={WX} y={RY(r)} center={false} start={ways[1]} size={60} weight={900} color={wc}>{ways[0]}</Label>
  </>
);

const Rows: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number) => (p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const [w0, w1, w2, w3, w4, w5, w6] = [0, 1, 2, 3, 4, 5, 6].map(w);
  const end = lineEnd(scene, 7);
  const work = (i: number, r: number, parts: Part[], color?: string) => (
    <Win from={L(i)} to={L(i + 1)}><EqSplit x={ZX} y={RY(r) - 6} size={60} parts={parts} color={color} /></Win>
  );
  return (
    <>
      <RowHead />
      <Cells r={0} q={w0('no')} left={['100¢', w0('hundred')]} dimes={['0 to 6', w1('zero')]} ways={['7', w1('seven')]} />
      <Cells r={1} q={w2('one')} left={['75¢', w2('seventy-five')]} dimes={['0 to 5', w2('zero')]} ways={['6', w2('six')]} />
      <Cells r={2} q={w3('two')} left={['50¢', w3('fifty')]} dimes={['0 to 3', w3('zero')]} ways={['4', w3('four')]} />
      <Cells r={3} q={w4('three')} left={['25¢', w4('twenty-five')]} dimes={['0 or 1', w4('zero')]} ways={['2', w4('two')]} />
      <Cells r={4} q={w5('four')} left={['0¢', w5('nothing')]} dimes={['0', w5('nothing', 0, 6)]} ways={['1', w5('one')]} />
      {/* working */}
      <Win from={0} to={L(2)}>
        <EqSplit x={ZX} y={RY(0) - 6} size={60} parts={[['6', w0('six')], [T`\times 15`, w0('fifteens')], [T`= 90`, w0('ninety')]]} />
        <EqSplit x={ZX} y={RY(0) + 80} size={60} color={RED} parts={[['7', w0('seven')], [T`\times 15`, w0('would')], [T`= 105`, w0('five')]]} />
        <Label x={ZX + 470} y={RY(0) + 88} center={false} start={w0('five', 0, 10)} size={56} weight={900} color={RED}>too much</Label>
      </Win>
      {work(2, 1, [['5', w2('five')], [T`\times 15`, w2('fifteens')], [T`= 75`, w2('exactly')]])}
      {work(3, 2, [['3', w3('three', 1)], [T`\times 15`, w3('fifteens')], [T`= 45`, w3('forty-five')]])}
      {work(4, 3, [['1', w4('one')], [T`\times 15`, w4('fifteen')], [T`{}\le 25`, w4('fits')]])}
      {/* the sum */}
      <EqSplit x={QX} y={638} size={76} end={L(7)} parts={[['7', w6('seven')], ['+ 6', w6('six')], ['+ 4', w6('four')], ['+ 2', w6('two')], ['+ 1', w6('one')], [T`= \;?`, w6('gives')]]} />
      <EqSplit x={QX} y={638} size={76} parts={[[T`7 + 6 + 4 + 2 + 1 =`, L(7)], ['20', wf(scene, 7, 'twenty')]]} lastColor={OK} />
      <ChoiceRow x={QX} y={748} size={56} start={wf(scene, 7, 'twenty')} greenAt={end} />
      <Confetti x={1560} y={690} start={end} seed={3} />
      <Badge x={1560} y={690} value="20" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count everything ----------
const Y0 = 194, PIT = 88;
const AllMixes: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const w = (i: number) => (p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const [w0, w1, w2, w3] = [0, 1, 2, 3].map(w);
  const span = (a: number, b: number, d: number, m: number) => a + Math.round(((b - a) / m) * d);
  const starts: number[][] = [
    Array.from({ length: 11 }, (_, d) => span(w1('zero'), w1('ten'), d, 10)),
    Array.from({ length: 8 }, (_, d) => span(w2('quarter'), w2('seven', 0, 10), d, 7)),
    Array.from({ length: 6 }, (_, d) => span(w2('quarters'), w2('five', 0, 10), d, 5)),
    Array.from({ length: 3 }, (_, d) => span(w3('quarters'), w3('two', 0, 10), d, 2)),
    [w3('four', 0, 10)],
  ];
  const rowAt = [w1('quarters'), w2('quarter'), w2('quarters'), w3('quarters'), w3('four')];
  const cntAt = [w1('eleven'), w2('eight'), w2('six'), w3('three', 1), w3('one')];
  return (
    <>
      <Win from={0} to={L(1)}>
        <RuleCard x={760} y={250} start={0} grey={w0('forget')} />
        <Cross x={1190} y={290} start={w0('forget', 0, 4)} size={90} />
        <Label x={960} y={500} start={w0('count')} size={64} weight={900} color={GRN}>count every mix</Label>
        <Label x={960} y={600} start={w0('bad')} size={64} weight={900} color={RED}>then take away the bad ones</Label>
      </Win>
      <Win from={L(1)}>
        <DotHead y={130} />
        <DotGrid y0={Y0} pitch={PIT} appear={(r, d) => starts[r][d]} />
        {TOT.map((t, r) => <RowQ key={r} y={Y0 + r * PIT + 8} r={r} start={rowAt[r]} />)}
        {TOT.map((t, r) => <Label key={`c${r}`} x={1330} y={Y0 + r * PIT + 8} center={false} start={cntAt[r]} size={60} weight={900} color={VIO}>{String(t)}</Label>)}
        <EqSplit x={DX0} y={648} size={76} parts={[[T`11 + 8 + 6 + 3 + 1`, w3('that\'s')], [T`= 29`, w3('twenty-nine')]]} />
      </Win>
    </>
  );
};

const BadMixes: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number) => (p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const [w0, w1, w2, w3, w4] = [0, 1, 2, 3, 4].map(w);
  const end = lineEnd(scene, 4);
  const reds: W3[] = [
    [0, 7, w1('seven')], [0, 8, w1('eight')], [0, 9, w1('nine')], [0, 10, w1('ten')],
    [1, 6, w2('six')], [1, 7, w2('seven')], [2, 4, w2('four')], [2, 5, w2('five')], [3, 2, w2('two', 1)],
  ];
  return (
    <>
      <DotHead y={130} />
      <DotGrid y0={Y0} pitch={PIT} appear={() => 0} reds={reds} rings={[[0, 7, w0('seven'), w1('seven')]]} />
      {TOT.map((t, r) => <RowQ key={r} y={Y0 + r * PIT + 8} r={r} start={0} />)}
      {TOT.map((t, r) => <Label key={`c${r}`} x={1330} y={Y0 + r * PIT + 8} center={false} start={0} size={60} weight={900} color={VIO}>{String(t)}</Label>)}
      <EqSplit x={DX0} y={648} size={70} end={w1('that\'s')} parts={[[<span key="a">7 <CI k="D" /></span>, w0('seven')], [<span key="b">leave room for 6 <CI k="N" /></span>, w0('six')]]} />
      <Label x={1470} y={Y0 + 8} center={false} start={w1('four')} size={56} weight={900} color={RED}>4 bad</Label>
      <Label x={1470} y={Y0 + 2 * PIT + 8} center={false} start={w2('five', 1)} size={56} weight={900} color={RED}>5 more</Label>
      <EqSplit x={DX0} y={648} size={80} end={L(4)} parts={[['29', w3('twenty-nine')], [T`{}- 9`, w3('minus')], [T`= \;?`, w3('gives')]]} />
      <EqSplit x={DX0} y={648} size={80} parts={[[T`29 - 9 =`, L(4)], ['20', w4('twenty')]]} lastColor={OK} />
      <ChoiceRow x={DX0} y={748} size={56} start={L(4)} greenAt={end} />
      <Confetti x={1560} y={690} start={end} seed={5} />
      <Badge x={1560} y={690} value="20" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number) => (p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const [w0, w1, w2, w3] = [0, 1, 2, 3].map(w);
  const Y = 304;
  const reds: W3[] = [
    ...BAD[0].map((d, k): W3 => [0, d, w2('four'), L(3)]),
    ...[[1, 6], [1, 7], [2, 4], [2, 5], [3, 2]].map(([r, d]): W3 => [r, d, w3('five')]),
    ...BAD[0].map((d): W3 => [0, d, w3('nine')]),
  ];
  return (
    <>
      <ChoiceRow x={60} y={132} size={56} reds={[[4, w0('twenty-nine'), L(1)], [1, w1('twenty-one'), L(2)], [3, w2('twenty-five'), L(3)], [2, w3('twenty-four'), INF]]} />
      <DotHead y={Y - 62} />
      <DotGrid y0={Y} pitch={84} appear={() => 0} reds={reds} rings={[[0, 7, w1('seven'), L(2)]]} />
      {TOT.map((t, r) => <RowQ key={r} y={Y + r * 84 + 8} r={r} start={0} />)}
      {TOT.map((t, r) => <Label key={`c${r}`} x={1330} y={Y + r * 84 + 8} center={false} start={0} size={60} weight={900} color={VIO}>{String(t)}</Label>)}
      {/* 29: the rule is dropped */}
      <Win from={0} to={L(1)}>
        <RuleCard x={1430} y={350} start={w0('drops')} grey={w0('rule')} />
        <Cross x={1822} y={358} start={w0('rule', 0, 6)} size={90} />
      </Win>
      {/* 21: seven dimes beat six nickels */}
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={DX0} y={732} size={70} parts={[[<span key="a">7 <CI k="D" /></span>, w1('seven')], [<span key="b">and 6 <CI k="N" /></span>, w1('six')]]} />
        <Label x={1130} y={740} center={false} start={w1('but')} size={56} weight={900} color={RED}>dimes win by one</Label>
      </Win>
      {/* 25 and 24 */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={DX0} y={722} size={80} parts={[['29', w2('four')], [T`{}- 4`, w2('four', 0, 6)], [T`= 25`, w2('four', 0, 14)]]} />
      </Win>
      <Win from={L(3)}>
        <EqSplit x={DX0} y={722} size={80} parts={[['29', w3('five')], [T`{}- 5`, w3('five', 0, 6)], [T`= 24`, w3('five', 0, 14)]]} />
        <Chip x={1650} y={600} center start={w3('all')} color={RED} size={56}>all 9 go</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Card x={110} y={330} w={460} h={290} start={wf(scene, 0, 'eighty')} color={GRN} />
    <Label x={340} y={380} start={wf(scene, 0, 'eighty')} size={170} weight={900}>80¢</Label>
    <Trio xs={[800, 1040, 1300]} cy={470} cents starts={['nickels', 'dimes', 'quarters'].map((w) => wf(scene, 0, w))} />
    <RuleCard x={1440} y={410} start={wf(scene, 1, 'least')} />
    <Chip x={960} y={700} center start={wf(scene, 1, 'how')} color={GRN} size={64}>How many combinations?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Card x={110} y={330} w={460} h={290} start={0} color={GRN} />
    <Label x={340} y={380} start={0} size={170} weight={900}>80¢</Label>
    <Trio xs={[760, 960, 1170]} cy={400} cents still />
    <RuleCard x={760} y={565} start={0} />
    <Chip x={110} y={745} start={0} color={GRN} soft size={56}>How many combinations?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number) => (p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const [w0, w1, w2, w3, w4, w5] = [0, 1, 2, 3, 4, 5].map(w);
  const end = lineEnd(scene, 5);
  const work = (i: number, r: number, parts: Part[]) => <Win from={L(i)} to={L(i + 1)}><EqSplit x={ZX} y={RY(r) - 6} size={60} parts={parts} /></Win>;
  return (
    <>
      <RowHead />
      <Cells r={0} q={w0('no')} left={['80¢', w0('eighty')]} dimes={['0 to 5', w0('zero')]} ways={['6', w0('six')]} />
      <Cells r={1} q={w1('one')} left={['55¢', w1('fifty-five')]} dimes={['0 to 3', w1('zero')]} ways={['4', w1('four')]} />
      <Cells r={2} q={w2('two')} left={['30¢', w2('thirty')]} dimes={['0 to 2', w2('so')]} ways={['3', w2('three')]} />
      <Cells r={3} q={w3('three')} left={['5¢', w3('five')]} dimes={['0', w3('nickel')]} ways={['1', w3('one', 1)]} />
      {work(0, 0, [['5', w0('five')], [T`\times 15`, w0('fifteens')], [T`{}\le 80`, w0('eighty')]])}
      {work(1, 1, [['3', w1('three')], [T`\times 15`, w1('fifteens')], [T`{}\le 55`, w1('fit')]])}
      {work(2, 2, [['2', w2('two', 1)], [T`\times 15`, w2('fifteens')], [T`= 30`, w2('exactly')]])}
      <Label x={QX} y={RY(4)} center={false} start={w3('fourth')} size={56} weight={900} color={RED}><span style={{ textDecoration: 'line-through' }}>4 Q</span></Label>
      <Label x={LX} y={RY(4)} center={false} start={w3('quarter', 0, 4)} size={56} weight={800} color={RED}>too much</Label>
      <Cross x={QX + 190} y={RY(4) + 34} start={w3('won\'t')} size={72} />
      <EqSplit x={QX} y={638} size={76} end={L(5)} parts={[['6', w4('six')], ['+ 4', w4('four')], ['+ 3', w4('three')], ['+ 1', w4('one')], [T`= \;?`, w4('gives')]]} />
      <EqSplit x={QX} y={638} size={76} parts={[[T`6 + 4 + 3 + 1 =`, L(5)], ['14', w5('fourteen')]]} lastColor={OK} />
      <Confetti x={1560} y={690} start={end} seed={9} />
      <Badge x={1560} y={690} value="14" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={150} start={wf(scene, 0, 'fix')} size={72} weight={900} color={VIO}>biggest coin first</Label>
        <Card x={140} y={300} w={760} h={240} start={wf(scene, 0, 'biggest')} color={GRN} />
        <Coin k="Q" cx={330} cy={420} big start={wf(scene, 0, 'biggest')} />
        <Label x={460} y={385} center={false} start={wf(scene, 0, 'coin')} size={64} weight={900}>the quarters</Label>
        <Card x={1020} y={300} w={760} h={240} start={wf(scene, 0, 'count')} color={VIO} />
        <Label x={1400} y={385} start={wf(scene, 0, 'count')} size={64} weight={900}>count what fits</Label>
        <Label x={960} y={620} start={wf(scene, 0, 'count', 0, 8)} size={60} color={C.muted} weight={800}>in the rest</Label>
      </Win>
      <Win from={L2 - 2} to={L3 + 14}>
        <RuleCard x={140} y={250} start={wf(scene, 1, 'rule')} />
        <Label x={640} y={290} center={false} start={wf(scene, 1, 'make')} size={90} weight={900}>→</Label>
        {[0, 1, 2].map((i) => <PairC key={i} x={800 + i * 260} y={260} start={wf(scene, 1, 'pairs') + i * 4} />)}
        <Label x={1170} y={520} start={wf(scene, 1, 'how')} size={64} weight={900} color={VIO}>how many pairs fit?</Label>
      </Win>
      <SignOff start={L3} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-rows': Rows,
  'sol2-all': AllMixes,
  'sol2-bad': BadMixes,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a loose heap of nickels facing a loose heap of dimes: 6 N + 7 D = $1, which breaks the rule. No pairs, no answer, no choices.
const HEAP_N: [number, number][] = [[100, 150], [210, 200], [90, 290], [215, 340], [110, 430], [210, 500]];
const HEAP_D: [number, number][] = [[480, 130], [600, 170], [500, 260], [620, 300], [490, 390], [605, 430], [530, 520]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', 'Has', <span key="u" style={{ color: RED }}>More?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 620 }}>
      {HEAP_N.map(([x, y], i) => <Coin key={`n${i}`} k="N" cx={x} cy={y} big still start={-20} />)}
      {HEAP_D.map(([x, y], i) => <Coin key={`d${i}`} k="D" cx={x} cy={y} big still start={-20} />)}
      <div style={{ position: 'absolute', left: 270, top: -35, background: GRN, color: '#fff', borderRadius: 999, padding: '0 32px', fontSize: 64, fontWeight: 900 }}>$1</div>
    </div>
  </ThumbFrame>
);
