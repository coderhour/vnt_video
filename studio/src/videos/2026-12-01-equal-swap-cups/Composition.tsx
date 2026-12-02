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

export const SLUG = '2026-12-01-equal-swap-cups';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AY = '#f6d365'; // A drink: pale yellow (10%)
const AYD = '#d9a419';
const BO = '#f08a24'; // B drink: deep orange (60%)
const GLASS = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

const mixc = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- cups ----------
const GH = 290; // glass height at scale 1
const CW = 220; // glass width at scale 1
/** A straight-sided glass, bottom centre (cx, by). Uniform tint (no layers, no scale marks). The letter sits in the liquid. */
const Cup: React.FC<{ cx: number; by: number; s?: number; hl: number; color: string; letter?: string; start?: number; end?: number; opacity?: number }> = ({
  cx, by, s = 1, hl, color, letter, start = 0, end = INF, opacity = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = CW * s;
  const h = GH * s;
  const lh = Math.max(0, hl * s);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: by - h, width: w, height: h, boxSizing: 'border-box', borderLeft: `8px solid ${GLASS}`, borderRight: `8px solid ${GLASS}`, borderBottom: `8px solid ${GLASS}`, borderRadius: '0 0 26px 26px', background: 'rgba(255,255,255,0.55)', opacity: opacity * (start > 0 ? ease(f, start, 8) : 1) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: lh, background: color, borderRadius: '0 0 18px 18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>
        {lh > 60 ? letter : null}
      </div>
    </div>
  );
};

/** A curved (or straight, with ctrl at the midpoint) arrow that draws itself. */
const Arrow: React.FC<{ from: [number, number]; ctrl: [number, number]; to: [number, number]; color: string; start: number; end?: number; width?: number }> = ({
  from, ctrl, to, color, start, end = INF, width = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ang = Math.atan2(to[1] - ctrl[1], to[0] - ctrl[0]);
  const dx = Math.cos(ang), dy = Math.sin(ang);
  const hl = 44 + width, hw = 24 + width / 2;
  const base: [number, number] = [to[0] - dx * hl, to[1] - dy * hl];
  const p = ease(f, start, 18);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }} viewBox="0 0 1920 1080">
      <path d={`M ${from[0]} ${from[1]} Q ${ctrl[0]} ${ctrl[1]} ${base[0]} ${base[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <polygon points={`${to[0]},${to[1]} ${base[0] - dy * hw},${base[1] + dx * hw} ${base[0] + dy * hw},${base[1] - dx * hw}`} fill={color} opacity={ease(f, start + 12, 6)} />
    </svg>
  );
};

// ---------- question card and the five value chips (values only: no A-E letters, A and B are the cups) ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m = [], variant = false }) => {
  const f = useCurrentFrame();
  const mk = (i: number, children: React.ReactNode) => (m[i] === undefined ? <span>{children}</span> : <Mark on={m[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>
          {mk(0, "Gita's cup A holds 600 mL of a drink that is 10% juice.")} {mk(1, 'Her cup B has 400 mL of a drink that is 35% juice.')} {mk(2, 'She swaps the same amount both ways, and the cups match. How many mL did she swap?')}
        </>
      ) : (
        <>
          {mk(0, 'Cup A holds 300 mL of a drink that is 10% juice.')} {mk(1, 'Cup B holds 200 mL of a drink that is 60% juice.')} {mk(2, 'Leo takes the same amount from each cup at the same time, pours each amount into the other cup, and stirs.')} {mk(3, 'Now both cups have the same percent of juice.')} {mk(4, 'How many mL did he take from each cup?')}
        </>
      )}
    </div>
  );
};
const CHOICES = ['60', '100', '120', '150', '200'];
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
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const SwapArrows: React.FC<{ cxA: number; cxB: number; by: number; s: number; start: number; end?: number; width?: number }> = ({ cxA, cxB, by, s, start, end = INF, width = 14 }) => {
  const x0 = cxA + (CW * s) / 2 + 22, x1 = cxB - (CW * s) / 2 - 22;
  const ym = by - (GH * s) * 0.5;
  const mid = (x0 + x1) / 2;
  const rise = 60 + 100 * s;
  return (
    <>
      <Arrow from={[x0, ym - 40]} ctrl={[mid, ym - 40 - rise]} to={[x1, ym - 40]} color={AYD} start={start} end={end} width={width} />
      <Arrow from={[x1, ym + 40]} ctrl={[mid, ym + 40 + rise]} to={[x0, ym + 40]} color={BO} start={start + 6} end={end} width={width} />
    </>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const trade = wf(scene, 0, 'trade');
  const taste = wf(scene, 0, 'taste');
  return (
    <>
      <Cup cx={620} by={760} hl={250} color={AY} letter="A" />
      <Cup cx={1300} by={760} hl={200} color={BO} letter="B" />
      <SwapArrows cxA={620} cxB={1300} by={760} s={1} start={trade} />
      <div style={{ position: 'absolute', left: 960, top: 520, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, taste, 12)})`, opacity: ease(f, taste, 10), fontSize: 110, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>= ?</div>
      <Chip x={960} y={150} center start={wf(scene, 0, 'guess first')} color={VIO} size={60}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cxA = 620 + (1380 - 620) * k, cxB = 1300 + (1720 - 1300) * k;
  const by = 760 + (610 - 760) * k;
  const s = 1 - 0.38 * k;
  const pulses = [wf(scene, 5, 'sixty'), wf(scene, 5, 'one hundred'), wf(scene, 5, 'one hundred twenty', 0, 0), wf(scene, 5, 'one hundred fifty'), wf(scene, 5, 'two hundred')];
  const l4 = wf(scene, 3, 'same amount');
  const l5 = at(scene, 4);
  return (
    <>
      <QCard x={40} y={150} w={1120} sz={48}
        m={[wf(scene, 1, 'three hundred'), wf(scene, 2, 'two hundred'), wf(scene, 3, 'same amount'), wf(scene, 4, 'same percent'), wf(scene, 4, 'how many')]} />
      <ChoiceRow x={40} y={720} size={52} pulses={pulses} start={20} />
      <Cup cx={cxA} by={by} s={s} hl={250} color={AY} letter="A" />
      <Cup cx={cxB} by={by} s={s} hl={200} color={BO} letter="B" />
      <Label x={1380} y={by + 18} start={wf(scene, 1, 'three hundred')}>300 mL<br />10% juice</Label>
      <Label x={1720} y={by + 18} start={wf(scene, 2, 'two hundred')}>200 mL<br />60% juice</Label>
      <SwapArrows cxA={1380} cxB={1720} by={by} s={0.62} start={l4} end={l5 + 20} width={10} />
    </>
  );
};

// ---------- asked / pause ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = 0.6, by = 600;
  const cxA = 1440, cxB = 1720;
  const a = wf(scene, 0, 'because');
  return (
    <>
      <QCard x={40} y={150} w={1120} sz={48} />
      <ChoiceRow x={40} y={720} size={52} />
      <Cup cx={cxA} by={by} s={s} hl={250} color={AY} letter="A" />
      <Cup cx={cxB} by={by} s={s} hl={200} color={BO} letter="B" />
      <Arrow from={[cxA - 105, by - 20]} ctrl={[cxA - 105, by - 100]} to={[cxA - 105, by - 190]} color={AYD} start={a} width={10} />
      <Arrow from={[cxA + 105, by - 200]} ctrl={[cxA + 105, by - 120]} to={[cxA + 105, by - 30]} color={BO} start={a + 10} width={10} />
      <Arrow from={[cxB - 105, by - 20]} ctrl={[cxB - 105, by - 100]} to={[cxB - 105, by - 190]} color={BO} start={a} width={10} />
      <Arrow from={[cxB + 105, by - 200]} ctrl={[cxB + 105, by - 120]} to={[cxB + 105, by - 30]} color={AYD} start={a + 10} width={10} />
      <Chip x={1580} y={680} center start={wf(scene, 1, 'x')} color={VIO} size={52}>x mL each way = ?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={48} />
    <ChoiceRow x={60} y={690} size={52} />
    <Cup cx={1000} by={810} s={0.5} hl={250} color={AY} letter="A" />
    <Cup cx={1150} by={810} s={0.5} hl={200} color={BO} letter="B" />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TOPY = 360;
const SolStart: SceneComponent = ({ scene }) => (
  <>
    <Cup cx={500} by={TOPY} s={0.55} hl={250} color={AY} letter="A" />
    <Cup cx={1420} by={TOPY} s={0.55} hl={200} color={BO} letter="B" />
    <Label x={500} y={TOPY + 24} start={wf(scene, 0, 'cup a')} color={AYD}>juice in A</Label>
    <Label x={1420} y={TOPY + 24} start={wf(scene, 1, 'cup b')} color={BO}>juice in B</Label>
    <EqSplit x={500} y={TOPY + 110} center size={64} parts={[[T`10\%`, wf(scene, 0, 'ten percent')], [T`\times 300`, wf(scene, 0, 'three hundred')], [T`= 30 \text{ mL}`, wf(scene, 0, 'thirty')]]} />
    <EqSplit x={1420} y={TOPY + 110} center size={64} parts={[[T`60\%`, wf(scene, 1, 'sixty percent')], [T`\times 200`, wf(scene, 1, 'two hundred')], [T`= 120 \text{ mL}`, wf(scene, 1, 'one hundred twenty')]]} />
  </>
);

const SolTarget: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const e1 = ease(f, wf(scene, 0, 'both cups'), 30);
  const e2 = ease(f, L3, 26);
  const m = e1 * (1 - e2);
  const cxA = 500 + 350 * m, cxB = 1420 - 350 * m;
  return (
    <>
      <Cup cx={cxA} by={TOPY} s={0.55} hl={250} color={AY} letter="A" />
      <Cup cx={cxB} by={TOPY} s={0.55} hl={200} color={BO} letter="B" />
      <div style={{ position: 'absolute', left: 725, top: 150, width: 470, height: 245, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 30, opacity: m }} />
      <Label x={960} y={405} start={wf(scene, 0, 'all the drink')} end={L2} color={VIO}>all together</Label>
      <Label x={960} y={480} start={wf(scene, 0, 'same percent')} end={L2} size={58}>same % in both → same % overall</Label>
      {/* L2 */}
      <EqSplit x={160} y={450} end={L3} parts={[[T`300 + 200 = 500 \text{ mL}`, wf(scene, 1, 'five hundred')]]} />
      <EqSplit x={160} y={560} end={L3} parts={[[T`30 +`, wf(scene, 1, 'thirty')], [T`120`, wf(scene, 1, 'one hundred twenty')], [T`= 150 \text{ mL juice}`, wf(scene, 1, 'one hundred fifty')]]} />
      <EqSplit x={160} y={670} end={L3} parts={[[T`150 \div 500 =`, wf(scene, 1, "that's")], [T`30\%`, wf(scene, 1, 'thirty percent')]]} lastColor={OK} />
      <Chip x={1330} y={600} start={wf(scene, 1, 'thirty percent')} end={L3} color={OK} size={56}>target 30%</Chip>
      {/* L3 */}
      <EqSplit x={500} y={TOPY + 105} center end={INF} parts={[[T`30\% \times`, wf(scene, 2, 'thirty percent')], [T`300`, wf(scene, 2, 'three hundred')], [T`= 90 \text{ mL}`, wf(scene, 2, 'ninety')]]} size={64} />
      <Chip x={500} y={TOPY + 250} center start={wf(scene, 2, 'ninety')} color={OK} soft size={52}>A must end with 90 mL juice</Chip>
    </>
  );
};

const SolSwap: SceneComponent = ({ scene }) => {
  const CX = 640, BY = 790;
  const l1 = (p: string, sk = 0) => wf(scene, 0, p, sk), l2 = (p: string, sk = 0) => wf(scene, 1, p, sk), l3 = (p: string, sk = 0) => wf(scene, 2, p, sk);
  return (
    <>
      <Cup cx={CX} by={BY} s={0.8} hl={250} color={AY} letter="A" />
      {/* out: top-right, in: top-left */}
      <Arrow from={[CX + 40, BY - 200]} ctrl={[CX + 100, BY - 290]} to={[CX + 210, BY - 330]} color={AYD} start={l1('out of')} />
      <Arrow from={[CX - 210, BY - 330]} ctrl={[CX - 100, BY - 290]} to={[CX - 40, BY - 205]} color={BO} start={l2('in from')} />
      <Label x={CX + 330} y={BY - 480} start={l1('x')} color={AYD}>x mL of</Label>
      <Label x={CX + 330} y={BY - 422} start={l1('ten percent')} color={AYD}>10% drink</Label>
      <Label x={CX - 330} y={BY - 480} start={l2('x', 0, 0, 1)} color={BO}>x mL of</Label>
      <Label x={CX - 330} y={BY - 422} start={l2('sixty percent')} color={BO}>60% drink</Label>
      <EqSplit x={1130} y={110} size={56} parts={[[T`\text{juice out: } ${rc('\\dfrac{1}{10}x')}`, l2('one tenth')]]} />
      <EqSplit x={1130} y={270} size={56} parts={[[T`\text{juice in: } \textcolor{#21c45d}{\dfrac{6}{10}x}`, l3('six tenths')]]} />
      <EqSplit x={1130} y={430} size={56} parts={[[T`\dfrac{6}{10}x - \dfrac{1}{10}x =`, l3('so')], [T`\dfrac{5}{10}x`, l3('five tenths')]]} />
      <EqSplit x={1130} y={590} size={56} parts={[[T`\dfrac{5}{10}x = \dfrac{1}{2}x`, l3('half of x')]]} />
      <Chip x={40} y={600} start={l3('in juice', 0, -20)} color={OK} size={52}>A gains <Tex tex={T`\dfrac{1}{2}x`} size={56} color="#fff" /> juice</Chip>
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const g = ease(f, L3, 10) * (1 - ease(f, L4 + 4, 8));
  return (
    <>
      <EqSplit x={120} y={170} parts={[[T`90 - 30 =`, wf(scene, 0, 'ninety')], [T`60`, wf(scene, 0, 'sixty')]]} />
      <Chip x={120} y={270} start={wf(scene, 0, 'needs sixty')} color={OK} soft size={52}>A needs 60 mL more juice</Chip>
      <EqSplit x={120} y={390} size={56} parts={[[T`\dfrac{1}{2}x =`, wf(scene, 1, 'half')], [T`60`, wf(scene, 1, 'equals sixty', 1)]]} />
      <EqSplit x={120} y={570} parts={[[T`x =`, wf(scene, 1, 'so x')], [T`60`, wf(scene, 1, 'is sixty', 1)], [T`\times 2`, wf(scene, 1, 'times two')]]} />
      <div style={{ position: 'absolute', left: 90, top: 553, width: 480, height: 100, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 24, opacity: g, boxShadow: `0 0 ${24 * g}px ${VIO}` }} />
      <ChoiceRow x={560} y={740} size={52} start={L3} greenAt={L4} />
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 1280, top: 330, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, L4))})`, whiteSpace: 'nowrap' }}>
          <Tex tex={T`x = 120 \text{ mL}`} size={120} color={OK} />
        </div>
        <Confetti x={1280} y={300} start={end} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const t = wf(scene, 0, 'thirty percent');
  return (
    <>
      <Cup cx={560} by={TOPY} s={0.55} hl={250} color={AY} letter="A" />
      <Cup cx={1400} by={TOPY} s={0.55} hl={200} color={BO} letter="B" />
      <Chip x={560} y={TOPY + 24} center start={t} color={OK} size={56}>30%</Chip>
      <Chip x={1400} y={TOPY + 24} center start={t} color={OK} size={56}>30%</Chip>
      <Label x={1400} y={TOPY + 130} start={wf(scene, 0, 'cup b')} color={BO}>cup B</Label>
      <EqSplit x={1400} y={TOPY + 215} center parts={[[T`120 -`, wf(scene, 0, 'one hundred twenty')], [T`60 = 60`, wf(scene, 0, 'keeps')]]} />
      <EqSplit x={1400} y={TOPY + 330} center parts={[[T`60 \div 200 =`, wf(scene, 0, 'sixty out')], [T`30\%`, wf(scene, 0, 'thirty percent')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 2 ----------
const BX = 400;
const K = 2.4; // px per mL on the bars
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const w2 = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const s1 = ease(f, w2(1, 'three hundred'), 14), s2 = ease(f, w2(1, 'two hundred'), 14);
  const s3 = ease(f, at(scene, 2), 14);
  const grey = ease(f, w2(0, 'the two percents'), 16);
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2}>
        <Cup cx={560} by={560} s={0.9} hl={250} color={AY} letter="A" />
        <Cup cx={1360} by={560} s={0.9} hl={200} color={BO} letter="B" />
        <div style={{ position: 'absolute', left: 560, top: 585, transform: 'translateX(-50%)', fontSize: 72, fontWeight: 900, color: mixc(AYD, '#9aa3b5', grey), whiteSpace: 'nowrap' }}>10%{grey > 0.3 ? ' ?' : ''}</div>
        <div style={{ position: 'absolute', left: 1360, top: 585, transform: 'translateX(-50%)', fontSize: 72, fontWeight: 900, color: mixc(BO, '#9aa3b5', grey), whiteSpace: 'nowrap' }}>60%{grey > 0.3 ? ' ?' : ''}</div>
      </Win>
      {/* L2: stacked bar */}
      {s1 > 0.02 && <div style={{ position: 'absolute', left: BX, top: 200, height: 90, width: 300 * K * s1, background: AY, border: `4px solid ${GLASS}`, boxSizing: 'border-box', borderRadius: '16px 0 0 16px', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '82px', color: C.ink }}>{s1 > 0.9 ? 'A drink · 300' : ''}</div>}
      {s2 > 0.02 && <div style={{ position: 'absolute', left: BX + 300 * K, top: 200, height: 90, width: 200 * K * s2, background: BO, border: `4px solid ${GLASS}`, boxSizing: 'border-box', borderRadius: '0 16px 16px 0', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '82px', color: C.ink }}>{s2 > 0.9 ? 'B drink · 200' : ''}</div>}
      <EqSplit x={BX} y={290} size={64} parts={[[W('B drink ='), w2(1, 'so b')], [T`\dfrac{2}{5}`, w2(1, 'two over five')], [W('of the whole'), w2(1, 'whole')]]} />
      {/* L3: cup A as a bar */}
      <Win from={at(scene, 2)} to={at(scene, 4)}>
      <Label x={BX - 24} y={485} center={false} start={at(scene, 2)} size={48}>cup A</Label>
      {s3 > 0.02 && <div style={{ position: 'absolute', left: BX + 120, top: 470, height: 90, width: 432 * s3, background: AY, border: `4px solid ${GLASS}`, boxSizing: 'border-box', borderRadius: '16px 0 0 16px', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '82px', color: C.ink }}>{s3 > 0.9 ? '300 − x' : ''}</div>}
      {s3 > 0.02 && <div style={{ position: 'absolute', left: BX + 120 + 432, top: 470, height: 90, width: 288 * s3, background: BO, border: `4px solid ${GLASS}`, boxSizing: 'border-box', borderRadius: '0 16px 16px 0', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '82px', color: C.ink }}>{s3 > 0.9 ? 'x' : ''}</div>}
      <EqSplit x={BX + 120} y={570} size={64} parts={[[W('orange part must be'), wf(scene, 2, 'the b')], [T`\dfrac{2}{5}`, wf(scene, 2, 'two over five')]]} />
      {/* L4 */}
      <EqSplit x={1270} y={450} size={56} parts={[[T`\dfrac{2}{5} \times`, wf(scene, 3, 'two over five')], [T`300`, wf(scene, 3, 'three hundred')], [T`= 120`, wf(scene, 3, 'one hundred twenty')]]} lastColor={OK} />
      </Win>
      {/* L5 */}
      <Label x={960} y={500} start={wf(scene, 4, 'when would')} size={60} color={VIO}>When to use it</Label>
      <Chip x={960} y={600} center start={wf(scene, 4, 'any equal')} color={VIO} soft size={52}>any equal swap between two cups of different strengths</Chip>
    </>
  );
};

// ---------- traps ----------
const TV = ['60', '100', '150', '200'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = (k: number) => at(scene, 2 * k);
  const resolve = [wf(scene, 1, 'just'), wf(scene, 3, 'only eighty'), wf(scene, 5, 'thirty'), wf(scene, 7, 'only ten')];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CY = 280;
  return (
    <>
      {TV.map((v, k) => {
        const act = f >= Ls(k) - 2 && f < (k < 3 ? Ls(k + 1) : INF);
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: 150 + k * 420, top: 160, width: 300, textAlign: 'center', boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 24, color: RED, fontSize: 64, fontWeight: 900, opacity: act ? 1 : 0.35, padding: '0 0 4px' }}>{v}</div>
            <Strike x={170 + k * 420} y={192} w={260} start={resolve[k]} />
          </div>
        );
      })}
      <Card x={110} y={CY} w={1700} h={540} start={0} />
      {/* 60 */}
      <Win from={Ls(0)} to={Ls(1)}>
        <Label x={160} y={340} center={false} start={w(0, 'needs sixty')} size={52}>A needs 60 mL more juice</Label>
        <Label x={160} y={430} center={false} start={w(0, 'pour')} size={52} color={RED}>→ pour 60?</Label>
        <Strike x={150} y={462} w={330} start={w(1, 'just')} />
        <EqSplit x={160} y={530} size={56} parts={[[T`\dfrac{1}{2} \times`, w(1, 'half')], [T`60 =`, w(1, 'sixty')], [T`30`, w(1, 'thirty')]]} />
        <Label x={160} y={710} center={false} start={w(1, 'thirty')} size={52} color={RED}>only 30 mL juice gained</Label>
      </Win>
      {/* 100 */}
      <Win from={Ls(1)} to={Ls(2)}>
        <EqSplit x={160} y={330} size={56} parts={[[T`30 +`, w(2, 'thirty')], [T`\hphantom{-\dfrac{1}{10}x}\; \dfrac{6}{10}x`, w(2, 'six')], [T`= 90`, w(2, 'ninety')]]} />
        <div style={{ position: 'absolute', left: 292, top: 335, width: 190, height: 90, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 16, opacity: ease(f, w(2, 'six', 0, 8), 10) }} />
        <Label x={160} y={490} center={false} start={w(2, 'forgot')} size={52} color={RED}>no juice going out!</Label>
        <EqSplit x={1000} y={350} parts={[[T`x = 100`, w(2, 'ninety', 0, 14)]]} />
        <EqSplit x={160} y={600} size={56} parts={[[T`30 + \dfrac{1}{2} \times 100 =`, w(3, 'swap')], [T`80`, w(3, 'eighty')]]} />
        <EqSplit x={1200} y={640} parts={[[T`${rc('80 < 90')}`, w(3, 'eighty', 0, 12)]]} />
      </Win>
      {/* 150 */}
      <Win from={Ls(2)} to={Ls(3)}>
        <Win from={Ls(2)} to={INF}>
          {(() => {
            const px = (p: number) => 300 + (p - 10) * 24;
            const bar = ease(f, w(4, 'thirty-five', 0, -4), 20);
            return (
              <>
                <div style={{ position: 'absolute', left: 300, top: 516, width: 1200 * bar, height: 10, borderRadius: 5, background: GLASS }} />
                <Label x={px(10)} y={425} start={w(4, 'ten', 0, 0, 0)} size={56}>10%</Label>
                <Label x={px(60)} y={425} start={w(4, 'sixty')} size={56}>60%</Label>
                <div style={{ position: 'absolute', left: px(35) - 3, top: 490, width: 6, height: 62, background: RED, opacity: ease(f, w(4, 'thirty-five'), 8) }} />
                <Label x={px(35)} y={425} start={w(4, 'thirty-five')} size={56} color={RED}>35%</Label>
                <Label x={px(35) + 50} y={565} start={w(4, 'halfway')} size={48} color={RED}>halfway</Label>
                <div style={{ position: 'absolute', left: px(30) - 5, top: 486, width: 10, height: 70, background: OK, opacity: ease(f, w(5, 'thirty'), 8) }} />
                <Label x={px(30) - 40} y={565} start={w(5, 'thirty')} size={56} color={OK}>30%</Label>
                {ease(f, w(5, 'bigger'), 12) > 0.02 && <div style={{ position: 'absolute', left: 120, top: 650, width: 360 * ease(f, w(5, 'bigger'), 12), height: 80, background: AY, border: `4px solid ${GLASS}`, boxSizing: 'border-box', borderRadius: 18, overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '72px' }}>A: bigger</div>}
                {ease(f, w(5, 'bigger', 0, 10), 12) > 0.02 && <div style={{ position: 'absolute', left: 1380, top: 650, width: 280 * ease(f, w(5, 'bigger', 0, 10), 12), height: 80, background: BO, border: `4px solid ${GLASS}`, boxSizing: 'border-box', borderRadius: 18, overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '72px' }}>B: smaller</div>}
              </>
            );
          })()}
        </Win>
      </Win>
      {/* 200 */}
      <Win from={Ls(3)} to={INF}>
        {(() => {
          const s = 0.6, by = 700;
          const empty = ease(f, w(6, 'poured'), 60);
          const l8 = ease(f, at(scene, 7), 20);
          const bh = 200 * (1 - empty * (1 - l8));
          const bcol = mixc(BO, AY, l8);
          const ah = 250 + 30 * empty * (1 - l8);
          const acol = mixc(AY, '#f3a93a', Math.max(empty * (1 - l8), l8));
          return (
            <>
              <Cup cx={520} by={by} s={s} hl={ah} color={acol} letter="A" />
              <Cup cx={1300} by={by} s={s} hl={bh} color={bcol} letter="B" />
              <Arrow from={[1230, 535]} ctrl={[910, 470]} to={[620, 535]} color={BO} start={w(6, 'poured')} end={at(scene, 7) + 4} />
              <EqSplit x={160} y={320} size={64} end={at(scene, 7)} parts={[[W('pour B into A only,'), w(6, 'poured')], [W('until A is'), w(6, 'until')], [W('30%?'), w(6, 'thirty')]]} />
              <EqSplit x={160} y={400} size={64} end={at(scene, 7)} parts={[[W('takes all 200 mL of B'), w(6, 'percent')]]} />
              <Arrow from={[640, 480]} ctrl={[910, 390]} to={[1180, 480]} color={AYD} start={at(scene, 7) + 8} width={12} />
              <Arrow from={[1180, 560]} ctrl={[910, 650]} to={[640, 560]} color={BO} start={at(scene, 7) + 14} width={12} />
              <Label x={910} y={345} start={w(7, 'swap', 0, 0, 1)} size={56}>swap 200 mL each way</Label>
              <Label x={1300} y={by + 22} start={w(7, 'ten percent')} color={RED}>10%</Label>
              <Label x={520} y={by + 22} start={w(7, 'ten percent', 0, 14)} color={RED}>not 10%</Label>
            </>
          );
        })()}
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCups: React.FC<{ cxA: number; cxB: number; by: number; s: number; la: number; lb: number; x?: number }> = ({ cxA, cxB, by, s, la, lb, x = 0 }) => (
  <>
    <Cup cx={cxA} by={by} s={s} hl={260} color={AY} letter="A" />
    <Cup cx={cxB} by={by} s={s} hl={220} color={BO} letter="B" />
    <Label x={cxA} y={by + 16} start={la}>600 mL · 10%</Label>
    <Label x={cxB} y={by + 16} start={lb}>400 mL · 35%</Label>
    {x > 0 && <SwapArrows cxA={cxA} cxB={cxB} by={by} s={s} start={x} />}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = wf(scene, 2, 'swaps');
  return (
    <>
      <VarCups cxA={620} cxB={1300} by={760} s={1} la={wf(scene, 0, 'six hundred')} lb={wf(scene, 1, 'four hundred')} x={x} />
      <div style={{ position: 'absolute', left: 960, top: 520, transform: 'translateX(-50%)', opacity: ease(f, wf(scene, 2, 'how many'), 10), fontSize: 100, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>x = ?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={48} variant />
    <VarCups cxA={430} cxB={940} by={790} s={0.62} la={0} lb={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L3 = at(scene, 2);
  const end3 = lineEnd(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const K2 = 1.4;
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={120} y={190} size={56} parts={[[T`400 \div`, w(0, 'four hundred')], [T`1000 =`, w(0, 'one thousand')], [T`\dfrac{2}{5}`, w(0, 'two over five')]]} />
        <Label x={820} y={215} center={false} start={w(0, 'two over five')} color={BO}>B drink</Label>
        <EqSplit x={120} y={360} size={56} parts={[[T`\dfrac{2}{5} \times`, w(0, 'two over five', 0, 0, 1)], [T`600`, w(0, 'six hundred')], [T`= 240 \text{ mL}`, w(2, 'two hundred forty')]]} lastColor={OK} />
        {/* the bar */}
        <div style={{ position: 'absolute', left: 260, top: 570, width: 600 * K2 * ease(f, w(0, 'b drink'), 14), height: 90, background: AY, border: `4px solid ${GLASS}`, boxSizing: 'border-box', borderRadius: '16px 0 0 16px', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '82px' }}>A drink</div>
        <div style={{ position: 'absolute', left: 260 + 600 * K2, top: 570, width: 400 * K2 * ease(f, w(0, 'b drink'), 14), height: 90, background: BO, border: `4px solid ${GLASS}`, boxSizing: 'border-box', borderRadius: '0 16px 16px 0', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '82px' }}>B drink</div>
        <Label x={260 + 600 * K2 + 200 * K2} y={675} start={w(0, 'four hundred')} size={56}>400</Label>
        <Label x={260 + 300 * K2} y={675} start={w(0, 'six hundred')} size={56}>600</Label>
        <Label x={260 + 1000 * K2 - 20} y={520} start={w(0, 'one thousand')} size={48} color={C.muted}>1000</Label>
      </Win>
      <Chip x={1500} y={330} center start={L3} color={OK} size={96}>240 mL</Chip>
      <Win from={L3} to={L4}>
        <Confetti x={1500} y={300} start={end3} seed={7} />
      </Win>
      <Chime start={end3} />
      <Win from={L4} to={INF}>
        <EqSplit x={120} y={140} size={56} parts={[[T`10\% \times 600 =`, w(3, 'ten percent')], [T`60`, w(3, 'sixty')]]} />
        <EqSplit x={120} y={235} size={56} parts={[[T`35\% \times 400 =`, w(3, 'thirty-five')], [T`140`, w(3, 'one hundred forty')]]} />
        <EqSplit x={120} y={330} size={56} parts={[[T`60 + 140 =`, w(3, 'one hundred forty')], [T`200 \text{ mL juice}`, w(3, 'two hundred')]]} />
        <EqSplit x={120} y={425} size={56} parts={[[T`200 \div`, w(3, 'two hundred')], [T`1000 =`, w(3, 'one thousand')], [T`20\%`, w(3, 'twenty percent')]]} lastColor={OK} />
        <EqSplit x={120} y={590} size={56} parts={[[T`36 +`, w(4, 'thirty-six')], [T`84`, w(4, 'eighty-four')], [T`= 120`, w(4, 'one hundred twenty')]]} />
        <EqSplit x={120} y={685} size={56} parts={[[T`120 \div`, w(4, 'one hundred twenty')], [T`600 =`, w(4, 'six hundred')], [T`20\% \; \checkmark`, w(4, 'twenty percent')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const card = (txt: React.ReactNode, y: number, start: number, end: number) => (
    <Win from={start} to={end}>
      <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 30, padding: '30px 50px', textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{txt}</div>
    </Win>
  );
  return (
    <>
      {card(<>Equal swap → both cups match only when <span style={{ color: VIO }}>each matches the whole mix</span>.</>, 300, wf(scene, 0, 'the big'), L2)}
      {card(<>Find the whole mix&apos;s % (or its ratio), then set up just <span style={{ color: GRN }}>ONE</span> cup.</>, 300, wf(scene, 1, 'find'), L3 + 400)}
      <SignOff start={at(scene, 2, 0.1)} text="Happy mixing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': SolStart,
  'sol1-target': SolTarget,
  'sol1-swap': SolSwap,
  'sol1-solve': SolSolve,
  'sol1-check': SolCheck,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): two off-scale cups, swap arrows, "x mL ?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', <span key="u" style={{ color: RED }}>Strength?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
        <Cup cx={85} by={560} s={0.7} hl={250} color={AY} letter="A" />
        <Cup cx={575} by={560} s={0.7} hl={200} color={BO} letter="B" />
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 660, height: 600 }} viewBox="0 0 660 600">
          <path d="M 190 410 Q 330 180 452 383" fill="none" stroke={AYD} strokeWidth={22} strokeLinecap="round" />
          <polygon points="470,410 428,390 468,364" fill={AYD} />
          <path d="M 470 470 Q 330 680 210 498" fill="none" stroke={BO} strokeWidth={22} strokeLinecap="round" />
          <polygon points="190,470 233,487 195,517" fill={BO} />
        </svg>
        <div style={{ position: 'absolute', left: 85, top: 560, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: AYD, whiteSpace: 'nowrap' }}>10%</div>
        <div style={{ position: 'absolute', left: 575, top: 560, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: BO, whiteSpace: 'nowrap' }}>60%</div>
        <div style={{ position: 'absolute', left: 330, top: 130, transform: 'translateX(-50%)', fontSize: 88, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>x mL ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
