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

export const SLUG = '2026-12-24-parking-spots-one-mark';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const AR = '#ef6a5a'; // Ana's red paint
const BB = '#3c83f6'; // Ben's blue paint
const OK = C.green;
const AMB = C.amber;
const RED = C.red;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken token `tok` in line i (words.json: whisper words snapped to the WAV). */
const wd = (s: Scene, i: number, tok: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let n = 0;
  for (const [t, fr] of ws) if (t === tok && n++ === nth) return s.lines[i].from + fr;
  throw new Error(`token "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: i > 0 && (String(parts[i - 1][0]).endsWith('{}') || String(t).startsWith('{}')) ? -14 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.84, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Tx = (t: string) => <span>{t}</span>;

/** "?" that turns into the green answer at `to`. */
const Swap: React.FC<{ to: number; a: string; b: string; size: number }> = ({ to, a, b, size }) => {
  const f = useCurrentFrame();
  const on = f >= to;
  return (
    <span style={{ display: 'inline-block', transform: `scale(${on ? Math.min(1.15, pop(f, to)) : 1})` }}>
      <Tex tex={on ? b : a} size={size} color={on ? OK : C.ink} />
    </span>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; bg?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, bg = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, ...(bg ? { background: '#fff', borderRadius: 16, padding: '0 10px' } : {}), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** Vertical gold connector between the two tracks. */
const Conn: React.FC<{ x: number; y1: number; y2: number; start: number; end?: number }> = ({ x, y1, y2, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 5, top: y1, width: 10, height: (y2 - y1) * ease(f, start, 10), borderRadius: 5, background: AMB, opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the number tracks ----------
const CW = 112;
const CH = 64;
type TI = { t: string; at: number; x?: number; hot?: number; hotEnd?: number; dead?: number; gold?: boolean };
const terms = (ts: string[], at: number | number[]): TI[] => ts.map((t, i) => ({ t, at: Array.isArray(at) ? at[i] : at }));
const Track: React.FC<{ x: number; y: number; color: string; items: TI[]; gap?: number; label?: string; labelAt?: number; op?: number; end?: number; lx?: number }> = ({
  x, y, color, items, gap = 10, label, labelAt = -30, op = 1, end = INF, lx,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op * (1 - ease(f, end - 7, 7)) }}>
      {label && (
        <div style={{ position: 'absolute', left: (lx ?? x - 20) - 170, top: y + 4, width: 170, textAlign: 'right', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color, opacity: ease(f, labelAt, 10) }}>{label}</div>
      )}
      {items.map((it, i) => {
        if (f < it.at) return null;
        const ell = it.t === '…';
        const dead = it.dead !== undefined && f >= it.dead;
        const hot = it.hot !== undefined && f >= it.hot && f < (it.hotEnd ?? INF);
        const hs = hot ? 1 + 0.1 * Math.min(1, pop(f, it.hot as number)) : 1;
        const bg = ell ? '#fff' : dead ? '#d5d8e2' : it.gold ? AMB : color;
        return (
          <div key={i} style={{ position: 'absolute', left: it.x ?? x + i * (CW + gap), top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 48, fontWeight: 900, background: bg, color: ell ? C.muted : dead ? C.muted : '#fff', border: ell ? `4px solid ${C.line}` : hot ? `7px solid ${AMB}` : 'none',
            boxShadow: hot ? `0 0 26px ${AMB}` : '0 3px 10px rgba(30,40,80,0.14)', transform: `scale(${Math.min(1.12, pop(f, it.at)) * hs})`, opacity: ease(f, it.at, 6) }}>
            {it.t}
            {dead && <div style={{ position: 'absolute', left: 6, right: 6, top: CH / 2 - 4, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-8deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
const RED_T = ['3', '6', '9', '…'];
const BLUE_T = ['1', '5', '9', '13', '…'];

// ---------- Venn ----------
const Venn: React.FC<{ id: string; ca: number; cb: number; cy: number; r: number; start: number; end?: number; fill?: (f: number) => [number, number, number] }> = ({
  id, ca, cb, cy, r, start, end = INF, fill = () => [0.12, 0.12, 0.3],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const circ = 2 * Math.PI * r;
  const pa = ease(f, start, 22);
  const pb = ease(f, start + 10, 22);
  const [oa, ob, ol] = fill(f);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <defs>
        <clipPath id={id}><circle cx={ca} cy={cy} r={r} /></clipPath>
      </defs>
      <circle cx={ca} cy={cy} r={r} fill={AR} opacity={oa * pa} />
      <circle cx={cb} cy={cy} r={r} fill={BB} opacity={ob * pb} />
      <circle cx={cb} cy={cy} r={r} fill={AMB} opacity={ol * Math.min(pa, pb)} clipPath={`url(#${id})`} />
      <circle cx={ca} cy={cy} r={r} fill="none" stroke={AR} strokeWidth={8} strokeDasharray={circ} strokeDashoffset={circ * (1 - pa)} transform={`rotate(-90 ${ca} ${cy})`} />
      <circle cx={cb} cy={cy} r={r} fill="none" stroke={BB} strokeWidth={8} strokeDasharray={circ} strokeDashoffset={circ * (1 - pb)} transform={`rotate(-90 ${cb} ${cy})`} />
    </svg>
  );
};

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>Parking spots are numbered 1 to 90. Ana paints 5, 10, 15, … red (every multiple of 5). Ben paints 1, 7, 13, … blue (going up by 6). How many spots get exactly one mark?</>
      ) : (
        <>
          Parking spots are numbered 1 to 100. {mk(m1, 'Ana paints 3, 6, 9, … red (every multiple of 3).')} {mk(m2, 'Ben paints 1, 5, 9, 13, … blue (going up by 4).')} How many spots get {mk(m3, 'exactly one')} mark?
        </>
      )}
    </div>
  );
};
const CHOICES = ['34', '41', '42', '50', '58'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? C.ink : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Slot: React.FC<{ n: string; w?: number; h?: number; red?: boolean; blue?: boolean; size?: number }> = ({ n, w = 170, h = 190, red = false, blue = false, size = 56 }) => (
  <div style={{ position: 'relative', width: w, height: h, boxSizing: 'border-box', border: `6px dashed ${C.muted}`, borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.muted, overflow: 'hidden' }}>
    {red && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: blue ? '50%' : '100%', background: AR, opacity: 0.9 }} />}
    {blue && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: red ? '50%' : '100%', background: BB, opacity: 0.9 }} />}
    <span style={{ position: 'relative', color: red || blue ? '#fff' : C.muted }}>{n}</span>
  </div>
);
const Can: React.FC<{ x: number; start: number; color: string; name: string }> = ({ x, start, color, name }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 560, width: 170, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6), textAlign: 'center' }}>
      <div style={{ height: 24, borderRadius: 12, background: '#aab2c5', margin: '0 8px' }} />
      <div style={{ height: 150, borderRadius: '0 0 28px 28px', background: color, boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }} />
      <div style={{ fontSize: 52, fontWeight: 900, color, marginTop: 10 }}>{name}</div>
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={170} center soft color={C.ink} size={60} start={wd(scene, 0, 'hundred')}>100 parking spots</Chip>
    <div style={{ position: 'absolute', left: 190, top: 300, display: 'flex', gap: 20 }}>
      {['1', '2', '3', '4', '5', '6', '…', '100'].map((n) => <Slot key={n} n={n} />)}
    </div>
    <Can x={280} start={wd(scene, 0, 'paint')} color={AR} name="Ana" />
    <Can x={1470} start={wd(scene, 0, 'paint') + 8} color={BB} name="Ben" />
    <Chip x={960} y={620} center color={C.ink} size={64} start={wd(scene, 0, 'which')}>Exactly one mark?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const pulses = ['thirty-four', 'forty-one', 'forty-two', 'fifty', 'fifty-eight'].map((t) => wd(scene, 4, t));
  const r = ['three', 'six', 'nine', 'so'].map((t) => wd(scene, 2, t));
  const b = ['one', 'five', 'nine', 'thirteen', 'so'].map((t) => wd(scene, 3, t));
  return (
    <>
      <Track x={250} y={150} color={AR} items={terms(RED_T, r)} label="Ana" labelAt={wd(scene, 2, 'ana')} />
      <Track x={250} y={236} color={BB} items={terms(BLUE_T, b)} label="Ben" labelAt={wd(scene, 3, 'ben')} />
      <Chip x={1100} y={160} soft color={C.ink} size={52} start={wd(scene, 1, 'hundred')}>Spots 1 to 100</Chip>
      <QCard y={330} w={1800} sz={50} m1={L(2) + 6} m2={L(3) + 6} m3={wd(scene, 4, 'exactly')} />
      <ChoiceRow x={120} y={620} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const hot = wd(scene, 1, 'nine');
  const hotItems = (ts: string[]) => terms(ts, -30).map((it, i) => (i === 2 ? { ...it, hot } : it));
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={410} size={48} />
      <Track x={250} y={530} gap={10} color={AR} items={hotItems(RED_T)} label="Ana" />
      <Track x={250} y={620} gap={10} color={BB} items={hotItems(BLUE_T)} label="Ben" />
      <Conn x={250 + 2 * 122 + CW / 2} y1={530 + CH} y2={620} start={hot + 6} />
      <Label x={1000} y={510} center={false} size={60} start={wd(scene, 0, 'exactly')}>What counts?</Label>
      <Label x={1000} y={580} center={false} size={52} color={AR} start={wd(scene, 0, 'red')}>● red only ✓</Label>
      <Label x={1000} y={645} center={false} size={52} color={BB} start={wd(scene, 0, 'blue')}>● blue only ✓</Label>
      <Label x={1000} y={710} center={false} size={52} start={wd(scene, 0, 'both')}>
        <span style={{ display: 'inline-block', width: 24, height: 24, borderRadius: 12, marginRight: 17, verticalAlign: 'middle', background: `linear-gradient(90deg, ${AR} 50%, ${BB} 50%)` }} />both marks <span style={{ color: RED }}>✗</span>
      </Label>
      <Label x={550} y={712} size={52} start={wd(scene, 1, 'doesn\'t')}>Spot 9 doesn't count <span style={{ color: RED }}>✗</span></Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Track x={250} y={660} color={AR} items={terms(RED_T, -30)} label="Ana" />
    <Track x={250} y={750} color={BB} items={terms(BLUE_T, -30)} label="Ben" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sizes ----------
const Sizes: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L2 = at(scene, 2);
  const hotA = w(3, 'starting');
  return (
    <>
      <Label x={960} y={520} size={64} start={w(0, 'how')} end={at(scene, 1)}>How many spots does each painter mark?</Label>
      <Track x={250} y={230} color={AR} label="Ana" items={[...terms(['3', '6', '9', '…'], -30), { t: '99', at: w(1, 'ninety-nine') }]} />
      <Track x={250} y={330} color={BB} label="Ben" items={[...terms(['1', '5', '9', '…'], -30).map((it, i) => (i === 0 ? { ...it, hot: hotA, hotEnd: w(3, 'too') + 24 } : it)), { t: '97', at: w(2, 'ninety-seven') }, { t: '101', at: w(2, 'one'), x: 890, dead: w(2, 'too') }]} />
      <Chip x={890} y={226} start={w(1, 'thirty-three', 1)} color={AR} soft size={48}>Ana: 33</Chip>
      <Chip x={1030} y={326} start={w(3, 'twenty-five')} color={BB} soft size={48}>Ben: 25</Chip>
      <EqSplit x={100} y={450} color={AR} parts={[[T`3 \mathbin{\times} 33 =`, w(1, 'thirty-three')], [T`99`, w(1, 'ninety-nine')]]} />
      <Win from={w(2, 'twenty-four') - 4}>
        <div style={{ position: 'absolute', left: 250 + CW / 2, top: 414, width: 4 * (CW + 10), height: 8, borderRadius: 4, background: AMB }} />
        <div style={{ position: 'absolute', left: 250 + CW / 2 - 4, top: 394, width: 8, height: 28, background: AMB }} />
        <div style={{ position: 'absolute', left: 250 + CW / 2 + 4 * (CW + 10) - 4, top: 394, width: 8, height: 28, background: AMB }} />
      </Win>
      <EqSplit x={1000} y={450} color={BB} parts={[[Tx('24 steps of 4'), w(2, 'twenty-four')]]} />
      <EqSplit x={1000} y={540} color={BB} parts={[[T`24 + 1 =`, w(3, 'twenty-five') - 6], [T`25`, w(3, 'twenty-five')], [Tx('spots'), w(3, 'spots')]]} />
      <Label x={1000} y={640} center={false} size={52} color={BB} start={hotA}>+1 for his first spot</Label>
    </>
  );
};

// ---------- solution 1: shared spots ----------
const VX = (v: number) => 260 + (v - 1) * 40 - CW / 2; // value-aligned left edge
const VC = (v: number) => 260 + (v - 1) * 40; // centre
const Shared: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L3 = at(scene, 3);
  const L2 = at(scene, 2);
  const h9 = w(0, 'nine');
  const a = [w(1, 'twelve'), w(1, 'fifteen'), w(1, 'eighteen'), w(1, 'twenty-one')];
  const b = [w(1, 'thirteen'), w(1, 'seventeen'), w(1, 'twenty-one', 1)];
  const h21 = w(2, 'twenty-one');
  const itemsA: TI[] = [
    { t: '3', at: -30, x: VX(3) }, { t: '6', at: -30, x: VX(6) }, { t: '9', at: -30, x: VX(9), hot: h9 },
    { t: '12', at: a[0], x: VX(12) }, { t: '15', at: a[1], x: VX(15) }, { t: '18', at: a[2], x: VX(18) }, { t: '21', at: a[3], x: VX(21), hot: h21 },
    { t: '…', at: -30, x: 1250 }, { t: '99', at: -30, x: 1380 },
  ];
  const itemsB: TI[] = [
    { t: '1', at: -30, x: VX(1) }, { t: '5', at: -30, x: VX(5) }, { t: '9', at: -30, x: VX(9), hot: h9 },
    { t: '13', at: b[0], x: VX(13) }, { t: '17', at: b[1], x: VX(17) }, { t: '21', at: b[2], x: VX(21), hot: h21 },
    { t: '…', at: -30, x: 1250 }, { t: '97', at: -30, x: 1380 },
  ];
  const sh = w(3, 'shared');
  const shared: TI[] = [
    { t: '9', at: sh, x: 250, gold: true }, { t: '21', at: sh + 4, x: 372, gold: true },
    { t: '…', at: w(3, 'last'), x: 494 }, { t: '93', at: w(3, 'ninety-three'), x: 616, gold: true },
    { t: '105', at: w(3, 'one', 1), x: 738, dead: w(3, 'too') },
  ];
  const y1 = 180;
  const y2 = 300;
  return (
    <>
      <Track x={0} y={y1} color={AR} items={itemsA} label="Ana" labelAt={-30} lx={180} />
      <Track x={0} y={y2} color={BB} items={itemsB} label="Ben" labelAt={-30} lx={180} />
      <Conn x={VC(9)} y1={y1 + CH} y2={y2} start={h9 + 6} />
      <Conn x={VC(21)} y1={y1 + CH} y2={y2} start={h21 + 4} />
      <Chip x={960} y={400} center soft color={AMB} size={56} start={w(0, 'which')} end={L2}>Next shared?</Chip>
      <Win from={w(2, 'twelve')} to={L3}>
        <div style={{ position: 'absolute', left: VC(9), top: 392, width: VC(21) - VC(9), height: 8, borderRadius: 4, background: AMB }} />
        <div style={{ position: 'absolute', left: VC(9) - 4, top: 372, width: 8, height: 28, background: AMB }} />
        <div style={{ position: 'absolute', left: VC(21) - 4, top: 372, width: 8, height: 28, background: AMB }} />
      </Win>
      <Eq x={VC(15)} y={414} center start={w(2, 'twelve')} end={L3} tex={T`21 - 9 = 12`} />
      <EqSplit x={960} y={600} center end={at(scene, 4)} parts={[[T`12 =`, w(2, 'twelve', 1)], [Tx('smallest multiple of both'), w(2, 'smallest')], [T`3`, w(2, 'three')], [Tx('and'), w(2, 'and', 1)], [T`4`, w(2, 'four')]]} />
      <Track x={250} y={490} color={AMB} items={shared} label="Shared" labelAt={sh} />
      <Chip x={367} y={400} center start={w(3, 'twelve')} color={AMB} size={48}>+12</Chip>
      <Label x={868} y={494} center={false} size={48} color={RED} start={w(3, 'too')}>too big</Label>
      <EqSplit x={100} y={585} parts={[[T`93 - 9 =`, w(4, 'ninety-three')], [T`84`, w(4, 'eighty-four')]]} />
      <EqSplit x={100} y={663} parts={[[T`84 = 7`, w(4, 'seven')], [T`{}\mathbin{\times} 12`, w(4, 'twelve')]]} />
      <EqSplit x={100} y={741} parts={[[T`7 + 1 =`, w(4, 'eight') - 6], [T`8`, w(4, 'eight')], [Tx('shared spots'), w(4, 'shared')]]} lastColor={AMB} />
    </>
  );
};

// ---------- solution 1: Venn ----------
const CA = 700;
const CB = 1040;
const CY = 450;
const VennScene: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const fill = (f: number): [number, number, number] => {
    const pulse = 0.5 + 0.5 * Math.sin((f - L3) / 5);
    if (f >= L4) return [0.28, 0.28, 0.1];
    if (f >= L3) return [0.12 + 0.16 * pulse, 0.12 + 0.16 * pulse, 0.12];
    return [0.12, 0.12, 0.3];
  };
  return (
    <>
      <Venn id="v1" ca={CA} cb={CB} cy={CY} r={230} start={w(0, 'draw')} fill={fill} />
      <Label x={435} y={150} start={w(0, 'circles')} size={52} color={AR}>Ana</Label>
      <Label x={1150} y={150} start={w(0, 'circles') + 6} size={52} color={BB}>Ben</Label>
      <Chip x={498} y={143} start={w(1, 'thirty-three')} color={AR} soft size={48}>33</Chip>
      <Chip x={1215} y={143} start={w(2, 'twenty-five')} color={BB} soft size={48}>25</Chip>
      <Label x={870} y={CY - 45} size={72} weight={900} color={AMB} start={w(0, 'eight')} bg>8</Label>
      <Label x={640} y={CY - 45} size={72} weight={900} color={AR} start={w(1, 'twenty-five')}>25</Label>
      <Label x={1100} y={CY - 45} size={72} weight={900} color={BB} start={w(2, 'seventeen')}>17</Label>
      <Label x={640} y={CY + 42} size={48} color={AR} start={w(1, 'red')}>red only</Label>
      <Label x={1100} y={CY + 42} size={48} color={BB} start={w(2, 'blue')}>blue only</Label>
      <EqSplit x={1360} y={290} parts={[[T`33`, w(1, 'thirty-three', 1)], [T`{}\mathbin{-} 8 =`, w(1, 'minus')], [T`25`, w(1, 'twenty-five')]]} size={56} lastColor={AR} />
      <EqSplit x={1360} y={390} parts={[[T`25`, w(2, 'twenty-five', 1)], [T`{}\mathbin{-} 8 =`, w(2, 'minus')], [T`17`, w(2, 'seventeen')]]} size={56} lastColor={BB} />
      <EqSplit x={1360} y={510} parts={[[T`25 \mathbin{+}{}`, w(3, 'twenty-five')], [T`17 =`, w(3, 'seventeen')], [<Swap key="s" to={L4} a="?" b="42" size={72} />, w(3, 'exactly')]]} size={64} />
      <ChoiceRow x={400} y={725} size={48} greenAt={L4} />
      <Confetti x={1620} y={560} start={L4} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L4 = INF;
  const t1 = w(1, 'once');
  const t2 = w(1, 'once', 1);
  const v1 = w(2, 'take');
  const v2 = w(2, 'twice');
  const CX1 = 1330;
  const CX2 = 1570;
  const CYY = 420;
  const tick = (cy: number, s: number, e: number, color: string) => (
    <Win from={s} to={e}>
      <div style={{ position: 'absolute', left: 1450 - 17, top: cy - 17, width: 34, height: 34, borderRadius: '50%', background: color, border: '4px solid #fff', boxSizing: 'border-box' }} />
    </Win>
  );
  return (
    <>
      <EqSplit x={100} y={250} parts={[[T`33 \mathbin{+}{}`, w(0, 'thirty-three')], [T`25 =`, w(0, 'twenty-five')], [T`58`, w(0, 'fifty-eight')]]} />
      <Venn id="v2" ca={CX1} cb={CX2} cy={CYY} r={160} start={0} end={L4} fill={() => [0.14, 0.14, 0.3]} />
      <Label x={1250} y={180} start={20} end={L4} size={48} color={AR}>Ana</Label>
      <Label x={1650} y={180} start={20} end={L4} size={48} color={BB}>Ben</Label>
      {tick(405, t1, v1, AR)}
      {tick(465, t2, v2, BB)}
      <Label x={1450} y={190} start={w(1, 'twice')} end={v2} size={64} weight={900} color={AMB}>×2</Label>
      <Label x={1450} y={194} start={v2} size={56} weight={900} color={AMB}>×0</Label>
      <Label x={1330} y={600} start={t1} end={v1} size={48} color={AR}>for Ana</Label>
      <Label x={1570} y={600} start={t2} end={v2} size={48} color={BB}>for Ben</Label>
      <EqSplit x={100} y={360} parts={[[T`8 \mathbin{\times}{}`, w(2, 'eight')], [T`2 =`, w(2, 'two')], [T`16`, w(2, 'sixteen')]]} />
      <EqSplit x={100} y={470} parts={[[T`58 \mathbin{-}{}`, w(3, 'fifty-eight')], [T`16 =`, w(3, 'sixteen')], [T`42`, w(3, 'forty-two')]]} lastColor={OK} />
    </>
  );
};

// ---------- traps ----------
const TRAPS = ['58', '50', '34', '41'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  // each trap comes in on its spoken number, so the card before it stays up long enough to read
  const starts = [w(0, 'fifty-eight'), w(2, 'fifty'), w(3, 'thirty-four'), w(4, 'forty-one')];
  const active = f >= starts[3] ? 3 : f >= starts[2] ? 2 : f >= starts[1] ? 1 : 0;
  const bounds = starts.slice(1);
  const fillV = (): [number, number, number] => [0.4, 0.4, 0.55];
  return (
    <>
      {TRAPS.map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 120 + i * 250, top: 138, opacity: f < starts[i] ? 0 : (i === active ? 1 : 0.4) * ease(f, starts[i], 8), background: i === active ? RED : '#fff', color: i === active ? '#fff' : RED, border: `5px solid ${RED}`, borderRadius: 999, padding: '2px 32px', fontSize: 54, fontWeight: 900 }}><span style={{ marginRight: 14 }}>{'ABCDE'[CHOICES.indexOf(t)]}</span>{t}</div>
      ))}
      <div style={{ position: 'absolute', left: 100, top: 236, width: 1720, height: 576, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Venn id="v3" ca={1380} cb={1560} cy={560} r={150} start={w(2, 'each')} end={bounds[1]} fill={fillV} />
      {/* 58 */}
      <Win to={bounds[0]}>
        <EqSplit x={160} y={290} size={64} parts={[[T`33 + 25 =`, w(0, 'adds')], [T`58`, w(0, 'counts') + 4]]} />
        <Chip x={160} y={470} start={w(1, 'nine')} color={AMB} size={56}>9</Chip>
        <Label x={330} y={470} center={false} size={56} color={C.ink} start={w(1, 'twice')}>counted 2 times</Label>
        <Label x={330} y={570} center={false} size={56} color={RED} start={w(1, 'shouldn\'t')}>should be 0 times</Label>
      </Win>
      {/* 50 */}
      <Win from={bounds[0]} to={bounds[1]}>
        <EqSplit x={160} y={290} size={64} parts={[[T`58 \mathbin{-}{}`, w(2, 'takes')], [T`8 =`, w(2, 'shared')], [T`50`, w(2, 'once')]]} />
        <Label x={160} y={400} center={false} size={56} color={C.ink} start={w(2, 'away')}>shared spots taken away only once</Label>
        <Label x={1305} y={535} size={48} color={C.ink} start={w(2, 'each')}>Ana</Label>
        <Label x={1635} y={535} size={48} color={C.ink} start={w(2, 'each')}>Ben</Label>
        <Label x={1470} y={350} size={52} color={C.ink} start={w(2, 'counts')}>counted once</Label>
        <Label x={1470} y={535} size={64} weight={900} color={C.ink} start={w(2, 'each')}>9</Label>
        <Label x={1470} y={725} size={52} color={RED} start={w(2, 'has')}>✗ has two marks</Label>
      </Win>
      {/* 34 */}
      <Win from={bounds[1]} to={bounds[2]}>
        <EqSplit x={160} y={290} size={64} parts={[[T`58 \mathbin{-}{}`, w(3, 'took')], [T`3 \mathbin{\times} 8 =`, w(3, 'three')], [T`34`, w(3, 'times')]]} />
        <Chip x={160} y={440} start={w(3, 'one')} color={RED} soft size={52}>3 times: one too many</Chip>
        <Label x={160} y={560} center={false} size={56} color={C.ink} start={w(3, 'one')}>twice is enough</Label>
      </Win>
      {/* 41 */}
      <Win from={bounds[2]}>
        <EqSplit x={160} y={290} size={64} parts={[[T`33 + 24 \mathbin{-} 16 =`, w(4, 'twenty-four')], [T`41`, w(4, 'spots')]]} />
        <Chip x={160} y={440} start={w(4, 'ben')} color={RED} soft size={48}>Ben: 24 spots?</Chip>
        <Strike x={160} y={482} w={400} start={w(5, 'steps')} />
        <Track x={960} y={450} color={BB} label="Ben" labelAt={w(5, 'twenty-four')} items={[...terms(['1', '5', '9', '…'], w(5, 'twenty-four')).map((it, i) => (i === 0 ? { ...it, hot: w(5, 'starts') } : it)), { t: '97', at: w(5, 'twenty-four') + 6 }]} />
        <Label x={1265} y={545} size={48} color={C.muted} start={w(5, 'steps')}>24 steps</Label>
        <Label x={1000} y={640} center={false} size={52} color={BB} start={w(5, 'starts')}>the first spot counts too</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const five = w(0, 'five');
  return (
    <>
      <Label x={960} y={160} size={64} start={w(0, 'ninety')}>Spots 1 to 90</Label>
      <Track x={330} y={300} gap={36} color={AR} label="Ana" labelAt={w(0, 'ana')} items={terms(['5', '10', '15', '…'], [five, five + 8, five + 16, five + 24])} />
      <Track x={330} y={440} gap={36} color={BB} label="Ben" labelAt={w(1, 'ben')} items={terms(['1', '7', '13', '…'], [w(1, 'one'), w(1, 'seven'), w(1, 'thirteen'), w(1, 'so')])} />
      <Chip x={950} y={296} start={five} color={AR} soft size={52}>multiples of 5</Chip>
      <Chip x={950} y={436} start={w(1, 'six')} color={BB} soft size={52}>up by 6</Chip>
      <Chip x={960} y={640} center color={C.ink} size={72} start={w(1, 'exactly')}>Exactly one mark?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} variant />
    <Track x={330} y={520} gap={36} color={AR} label="Ana" items={terms(['5', '10', '15', '…'], -30)} />
    <Track x={330} y={620} gap={36} color={BB} label="Ben" items={terms(['1', '7', '13', '…'], -30)} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L2 = at(scene, 2);
  const eqEnd = w(2, 'five'); // Ben's working stays up into the next line
  const scanEnd = w(3, 'thirty', 1);
  const L6 = at(scene, 6);
  const scan: TI[] = [
    { t: '5', at: w(2, 'five'), dead: w(2, 'aren\'t') }, { t: '10', at: w(2, 'ten'), dead: w(2, 'aren\'t') }, { t: '15', at: w(2, 'fifteen'), dead: w(2, 'aren\'t') },
    { t: '20', at: w(2, 'twenty'), dead: w(2, 'aren\'t') }, { t: '25', at: w(2, 'twenty-five'), gold: true, hot: w(2, 'twenty-five') },
  ].map((it, i) => ({ ...it, x: 250 + i * 122 }));
  const shared: TI[] = [
    { t: '25', at: w(3, 'twenty-five'), x: 250, gold: true }, { t: '55', at: w(3, 'fifty-five'), x: 372, gold: true },
    { t: '85', at: w(3, 'eighty-five'), x: 494, gold: true }, { t: '115', at: w(4, 'one'), x: 616, dead: w(4, 'past') },
  ];
  return (
    <>
      <Track x={250} y={150} color={AR} label="Ana" items={[...terms(['5', '10', '15', '…'], -30), { t: '90', at: w(0, 'ninety') }]} />
      <Track x={250} y={260} color={BB} label="Ben" items={[...terms(['1', '7', '13', '…'], -30), { t: '85', at: w(1, 'eighty-five') }]} />
      <Chip x={890} y={146} start={w(0, 'eighteen', 1)} color={AR} soft size={48}>Ana: 18</Chip>
      <Chip x={890} y={256} start={w(1, 'fifteen')} color={BB} soft size={48}>Ben: 15</Chip>
      {/* Ana (L1) */}
      <EqSplit x={100} y={380} color={AR} end={L2} parts={[[T`5 \mathbin{\times} 18 =`, w(0, 'eighteen')], [T`90`, w(0, 'ninety')]]} />
      {/* Ben (L2) */}
      <EqSplit x={1000} y={380} color={BB} end={eqEnd} parts={[[T`85 - 1 =`, w(1, 'eighty-five')], [T`84`, w(1, 'eighty-four')]]} />
      <EqSplit x={1000} y={470} color={BB} end={eqEnd} parts={[[T`84 = 14`, w(1, 'fourteen')], [T`{}\mathbin{\times} 6`, w(1, 'six')]]} />
      <EqSplit x={1000} y={560} color={BB} end={eqEnd} parts={[[T`14 + 1 =`, w(1, 'fifteen') - 6], [T`15`, w(1, 'fifteen')]]} />
      {/* L3: scan Ana's spots */}
      <Track x={250} y={380} color={AR} items={scan} label="Ana" labelAt={w(2, 'ana\'s')} end={scanEnd} />
      <EqSplit x={250} y={500} end={scanEnd} parts={[[T`25 = 1 +{}`, w(2, 'one')], [T`4 \mathbin{\times} 6`, w(2, 'four')]]} />
      {/* L4 */}
      <Track x={250} y={450} color={AMB} items={shared} label="Shared" labelAt={w(3, 'twenty-five')} />
      <Chip x={367} y={360} center start={w(3, 'thirty', 1)} color={AMB} size={48}>+30</Chip>
      <Chip x={890} y={443} start={w(4, 'three')} color={AMB} soft size={48}>3 shared</Chip>
      {/* L6 / L7 */}
      <EqSplit x={960} y={550} center size={72} parts={[[T`18 + 15 =`, w(5, 'eighteen')], [T`33`, w(5, 'thirty-three')]]} />
      <EqSplit x={960} y={642} center size={72} parts={[[T`33 \mathbin{-} 3`, w(5, 'take')], [T`{}\mathbin{-} 3 =`, w(5, 'twice')], [<Swap key="s" to={L6} a="?" b="27" size={72} />, w(5, 'get')]]} />
      <Chip x={960} y={745} center color={OK} size={64} start={L6}>27 spots</Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const VennIcon: React.FC = () => (
  <svg width={150} height={90} style={{ flexShrink: 0 }}>
    <circle cx={50} cy={45} r={38} fill={AR} opacity={0.35} stroke={AR} strokeWidth={5} />
    <circle cx={100} cy={45} r={38} fill={BB} opacity={0.35} stroke={BB} strokeWidth={5} />
  </svg>
);
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = wd(scene, 0, 'big');
  const s2 = wd(scene, 1, 'find');
  const card = (y: number, s: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 800, lineHeight: 1.3, display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, s, 12) }}>
      {children}
    </div>
  );
  return (
    <>
      {card(190, s1, <><VennIcon /><span>Exactly one mark: add both counts, take the shared spots away <span style={{ color: RED }}>TWICE</span>.</span></>)}
      {card(480, s2, <span>Shared spots: find the first one, then step by the smallest multiple of both steps.</span>)}
      <SignOff start={at(scene, 2, 0.1)} text="Skip count the parking spots. See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sizes': Sizes,
  'sol1-shared': Shared,
  'sol1-venn': VennScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a car park row, one spot red, one blue, one with both, a "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only One', <span key="u" style={{ color: RED }}>Mark?</span>]}>
    <div style={{ position: 'relative', width: 660, display: 'flex', gap: 16 }}>
      <Slot n="red" w={150} h={330} red size={52} />
      <Slot n="blue" w={150} h={330} blue size={52} />
      <Slot n="both" w={150} h={330} red blue size={52} />
      <div style={{ width: 150, height: 330, boxSizing: 'border-box', border: `6px dashed ${C.muted}`, borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 110, height: 110, borderRadius: 55, background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900 }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
