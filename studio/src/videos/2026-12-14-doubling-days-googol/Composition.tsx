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

export const SLUG = '2026-12-14-doubling-days-googol';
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
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; dim?: number }> = ({
  x, y, parts, size = 72, center = false, color = C.ink, lastColor, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * dim }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** A group that fades in at `from` and out at `to`; `dim` fades it to a faint level from `dimAt`. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; dimTo?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, dimTo = 0.78, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - dimTo * ease(f, dimAt, 14));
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

const Red: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: RED }}>{children}</span>;
const Approx: React.FC = () => <span style={{ color: RED, fontWeight: 900 }}>“≈”</span>;

// ---------- the exponent staircase ----------
type It = { t: 'c' | 'd' | 'n'; k?: number; s: number; glow?: number };
const Stairs: React.FC<{ x: number; y: number; sq: number; gx: number; gy?: number; items: It[]; nLabel?: boolean }> = ({ x, y, sq, gx, gy = 4, items, nLabel = true }) => {
  const f = useCurrentFrame();
  const pitch = sq + gx;
  return (
    <>
      {items.map((it, i) => {
        if (f < it.s) return null;
        const cx = x + i * pitch;
        if (it.t === 'd') {
          return (
            <div key={i} style={{ position: 'absolute', left: cx, top: y - sq - 6, width: sq, display: 'flex', justifyContent: 'center', gap: sq * 0.18, opacity: ease(f, it.s, 8) }}>
              {[0, 1, 2].map((q) => <div key={q} style={{ width: sq * 0.26, height: sq * 0.26, borderRadius: '50%', background: MET }} />)}
            </div>
          );
        }
        if (it.t === 'n') {
          const h = 7 * (sq + gy);
          return (
            <div key={i} style={{ opacity: ease(f, it.s, 10) }}>
              <div style={{ position: 'absolute', left: cx, top: y - h, width: sq, height: h, boxSizing: 'border-box', border: `${Math.max(3, sq / 10)}px dashed ${VIO}`, borderRadius: sq / 5, background: 'rgba(123,97,255,0.10)' }} />
              {nLabel && <div style={{ position: 'absolute', left: cx + sq + 8, top: y - h / 2 - 34, fontSize: 56, fontWeight: 900, fontStyle: 'italic', color: VIO }}>n</div>}
            </div>
          );
        }
        const k = it.k ?? 1;
        const glow = it.glow !== undefined && f >= it.glow;
        return (
          <div key={i}>
            {Array.from({ length: k }, (_, j) => (
              <div key={j} style={{ position: 'absolute', left: cx, top: y - (j + 1) * (sq + gy), width: sq, height: sq, boxSizing: 'border-box', borderRadius: sq / 5, background: GRN, transform: `scale(${Math.min(1, pop(f, it.s + j * 2))})`,
                boxShadow: glow ? `0 0 0 ${Math.max(3, sq / 9)}px ${AMB}` : 'none' }} />
            ))}
          </div>
        );
      })}
    </>
  );
};

const Axis: React.FC<{ x0: number; x1: number; y: number; start: number }> = ({ x0, x1, y, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x0, top: y, width: (x1 - x0) * ease(f, start, 18), height: 6, borderRadius: 3, background: '#cfd4e2' }} />;
};

// ---------- question card + choices ----------
const PROD = T`2^{1} \times 2^{2} \times 2^{3} \times \cdots \times 2^{n}`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      What is the {mk(m2, <>smallest whole number <i>n</i></>)} for which <span style={{ whiteSpace: 'nowrap' }}>{mk(m1, <Tex tex={PROD} size={64} />)} {mk(m3, <Tex tex={T`> 10^{100}`} size={72} />)}?</span>
    </div>
  );
};
const CHOICES = ['24', '25', '26', '27', '34'];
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
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const STORY = (s: number, extra = true): It[] => [
  { t: 'c', k: 1, s }, { t: 'c', k: 2, s }, { t: 'c', k: 3, s }, { t: 'c', k: 4, s },
  ...(extra ? ([{ t: 'c', k: 5, s: s + 20 }, { t: 'd', s: s + 20 }, { t: 'n', s: s + 20 }] as It[]) : []),
];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [wf(scene, 0, 'each'), wf(scene, 0, 'doubles'), wf(scene, 0, 'one more'), wf(scene, 0, 'than')];
  return (
    <>
      <Chip x={60} y={150} start={wf(scene, 0, 'merritt')} color={VIO} soft size={52}>Merritt</Chip>
      <Axis x0={400} x1={1330} y={664} start={0} />
      <Chip x={90} y={560} start={wf(scene, 0, 'at one', 1)} color={GRN} size={56}>start: 1</Chip>
      <Stairs x={420} y={660} sq={56} gx={174} items={[1, 2, 3, 4].map((k, i) => ({ t: 'c', k, s: cols[i] } as It))} />
      {[1, 2, 3, 4].map((k, i) => (
        <div key={k} style={{ position: 'absolute', left: 420 + i * 230 - 72, top: 682, width: 200, whiteSpace: 'nowrap', textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, cols[i], 8) }}>Day {k}</div>
      ))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 30);
  const pulses = ['twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'thirty-four'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Stairs x={420 + 830 * k} y={660 - 360 * k} sq={56 - 30 * k} gx={174 - 152 * k} gy={4} items={STORY(0)} nLabel={k > 0.9} />
      <QCard y={345} w={1800} sz={56} m1={wf(scene, 1, 'multiply')} m2={wf(scene, 2, 'smallest')} m3={wf(scene, 2, 'ten')} />
      <ChoiceRow x={120} y={650} size={56} pulses={pulses} start={scene.lines[0].from} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g1 = wf(scene, 0, 'day one');
  const g2 = wf(scene, 0, 'day two');
  const items: It[] = [{ t: 'c', k: 1, s: 0, glow: g1 }, { t: 'c', k: 2, s: 0, glow: g2 }, { t: 'c', k: 3, s: 0 }, { t: 'c', k: 4, s: 0 }, { t: 'c', k: 5, s: 0 }, { t: 'd', s: 0 }, { t: 'n', s: 0 }];
  return (
    <>
      <QCard y={125} w={1800} sz={48} />
      <ChoiceRow x={60} y={385} size={48} />
      <EqSplit x={60} y={475} size={64} parts={[[<span key="a">Merritt's number after n days =</span>, wf(scene, 0, "merritt's")], [T`2^{1} \times 2^{2} \times \cdots \times 2^{n}`, wf(scene, 0, "merritt's", 0, 10)]]} />
      <EqSplit x={60} y={600} size={72} parts={[[<span key="a">Goal: first day it tops</span>, wf(scene, 1, 'goal')], [T`10^{100} = 1`, wf(scene, 1, 'a one')], [T`\underbrace{000\cdots000}_{100\ \text{zeros}}`, wf(scene, 1, 'one hundred')]]} />
      <Stairs x={1440} y={830} sq={36} gx={20} items={items} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1800} sz={50} />
    <ChoiceRow x={60} y={400} size={52} />
    <Stairs x={90} y={830} sq={36} gx={24} items={STORY(0).map((it) => ({ ...it, s: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: add the exponents ----------
const SQ = 70, GXX = 14, GYY = 6, X0 = 120, YB = 740;
const PXc = (k: number) => X0 + (k - 1) * (SQ + GXX);
const PYc = (j: number) => YB - (j + 1) * (SQ + GYY);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const out = wf(scene, 0, 'twos');
  const back = L2 - 4;
  const ph = ease(f, out, 18) * (1 - ease(f, back, 16));
  const glowAt = [wf(scene, 1, 'first'), wf(scene, 1, 'squared'), wf(scene, 1, 'cubed')];
  const bw = wf(scene, 3, 'backward');
  const each = wf(scene, 3, 'each');
  let idx = 0;
  const squares: React.ReactNode[] = [];
  for (let k = 1; k <= 5; k++) {
    for (let j = 0; j < k; j++) {
      const i = idx++;
      const x = lerp(PXc(k), 100 + i * 60, ph);
      const y = lerp(PYc(j), 190, ph);
      const sz = lerp(SQ, 52, ph);
      const glow = k <= 3 && f >= glowAt[k - 1] && ph < 0.05;
      squares.push(
        <div key={`${k}-${j}`} style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, boxSizing: 'border-box', borderRadius: 12, background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${Math.min(1, pop(f, k * 4 + j * 2))})`, boxShadow: glow ? `0 0 0 7px ${AMB}` : 'none' }}>2</div>,
      );
    }
  }
  const red: React.ReactNode[] = [];
  for (let k = 1; k <= 5; k++) {
    for (let j = k; j < 6; j++) {
      const s = bw + k * 6 + (j - k) * 2;
      if (f < s) continue;
      const p = ease(f, s, 14);
      red.push(<div key={`r${k}-${j}`} style={{ position: 'absolute', left: PXc(k), top: PYc(j) - (1 - p) * 90, width: SQ, height: SQ, boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: `6px solid ${RED}`, opacity: p }} />);
    }
  }
  const ROWX = 780;
  return (
    <>
      {squares}
      <Axis x0={100} x1={560} y={YB + 2} start={0} />
      {[1, 2, 3].map((k, i) => (
        <Label key={k} x={PXc(k) + SQ / 2} y={YB + 14} start={glowAt[i]} end={L4} size={60}><Tex tex={`2^{${k}}`} size={64} /></Label>
      ))}
      {/* L2 / L3 rows (same slot) */}
      <EqSplit x={ROWX} y={190} end={L3} size={64} parts={[[T`2^{1}`, glowAt[0]], [T`\times 2^{2}`, glowAt[1]], [T`\times 2^{3}`, glowAt[2]], [T`= 2^{1+2+3}`, wf(scene, 1, 'adds three')]]} />
      <EqSplit x={ROWX} y={190} size={64} parts={[[T`2^{1} \times 2^{2} \times \cdots \times 2^{n}`, wf(scene, 2, 'product')], [T`= 2^{1+2+3+\cdots+n}`, wf(scene, 2, 'two to')]]} />
      {/* L4: forward / backward + brackets */}
      <EqSplit x={ROWX} y={340} end={L5} size={64} parts={[[T`1 + 2 + 3 + \cdots + n`, wf(scene, 3, 'sum')]]} />
      <EqSplit x={ROWX} y={445} end={L5} size={64} parts={[[T`n + (n-1) + \cdots + 1`, bw]]} />
      {red}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[1, 2, 3, 4, 5].map((k) => {
          const p = ease(f, each + k * 6, 10);
          const x = PXc(k) + SQ + GXX / 2;
          const y0 = YB, y1 = YB - 6 * (SQ + GYY) + GYY;
          return (
            <g key={k} stroke={VIO} strokeWidth={5} strokeLinecap="round" opacity={p}>
              <line x1={x} y1={y0} x2={x} y2={y0 - (y0 - y1) * p} />
              <line x1={x - 5} y1={y0} x2={x + 5} y2={y0} />
              <line x1={x - 5} y1={y1} x2={x + 5} y2={y1} />
            </g>
          );
        })}
      </svg>
      <Label x={PXc(5) + SQ + GXX + 26} y={YB - 3 * (SQ + GYY) - 36} center={false} start={wf(scene, 3, 'plus')} size={64} color={VIO}><Tex tex={T`n + 1`} size={64} color={VIO} /></Label>
      {/* L5 */}
      <Label x={330} y={YB + 18} start={wf(scene, 4, 'columns')} size={56} color={VIO}><i>n</i> columns</Label>
      <EqSplit x={ROWX} y={340} size={64} parts={[[T`2 \times (1 + 2 + \cdots + n)`, wf(scene, 4, 'sum')], [T`= n(n+1)`, wf(scene, 4, 'times')]]} />
      <EqSplit x={ROWX} y={455} size={64} parts={[[T`1 + 2 + \cdots + n =`, wf(scene, 4, 'all')], [T`\dfrac{n(n+1)}{2}`, wf(scene, 4, 'divided')]]} />
      <Win from={wf(scene, 4, 'by two', 1)}>
        <div style={{ position: 'absolute', left: ROWX - 24, top: 650, border: `6px solid ${OK}`, borderRadius: 24, padding: '8px 28px', background: '#fff', whiteSpace: 'nowrap' }}>
          <Tex tex={T`\text{exponent} = \dfrac{n(n+1)}{2}`} size={64} color={OK} />
        </div>
      </Win>
    </>
  );
};

// ---------- solution 1: the target ----------
const Target: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const bs = wf(scene, 2, 'ten');
  return (
    <>
      <EqSplit x={100} y={190} end={L3} size={84} parts={[[T`10^{100}`, wf(scene, 0, 'ten')], [T`= 1`, wf(scene, 0, 'a one')], [T`\underbrace{00\cdots0}_{100\ \text{zeros}}`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={100} y={470} end={L3} size={84} parts={[[T`2^{10}`, wf(scene, 1, 'two to')], [T`= 1024`, wf(scene, 1, 'twenty-four')], [T`\approx 1000`, wf(scene, 1, 'about')]]} />
      {/* L3: zeros counter */}
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 100 + i * 66, top: 190, width: 56, height: 56, borderRadius: 12, background: GRN, transform: `scale(${Math.min(1, pop(f, bs + i * 5))})`, opacity: f >= bs + i * 5 ? 1 : 0 }} />
      ))}
      <Label x={100} y={262} center={false} start={wf(scene, 2, 'doublings')} size={52} color={GRN}>10 doublings</Label>
      <Chip x={840} y={178} start={wf(scene, 2, 'three')} color={OK} size={56}>+3 zeros</Chip>
      <EqSplit x={100} y={345} size={72} parts={[[<span key="a">every 10 doublings</span>, wf(scene, 2, 'every')], [<span key="b">≈ 3 more zeros</span>, wf(scene, 2, 'about')]]} />
      <EqSplit x={100} y={440} size={72} parts={[[<span key="a">100 zeros ÷ 3</span>, wf(scene, 3, 'one hundred')], [<span key="b">≈ 33 groups of 10 doublings</span>, wf(scene, 3, 'thirty-three')]]} />
      <EqSplit x={100} y={545} size={80} parts={[[<span key="b">→ about</span>, wf(scene, 3, 'so')], [<span key="c" style={{ color: VIO }}>333</span>, wf(scene, 3, 'three hundred')], [<span key="d">doublings</span>, wf(scene, 3, 'thirty-three', 0, 8, 1)]]} />
      {/* L5 */}
      <EqSplit x={100} y={680} size={80} parts={[[T`1024 > 1000`, wf(scene, 4, 'one thousand')], [<span key="a" style={{ color: VIO }}>→ so a bit fewer than 333</span>, wf(scene, 4, 'a bit')]]} />
    </>
  );
};

// ---------- solution 1: climb ----------
const NL = { x0: 160, x1: 1760, lo: 280, hi: 380, y: 650 };
const nx = (v: number) => NL.x0 + ((v - NL.lo) / (NL.hi - NL.lo)) * (NL.x1 - NL.x0);
const Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const a = wf(scene, 0, 'three');
  const b = wf(scene, 1, 'three');
  const c = wf(scene, 2, 'three');
  const clears = wf(scene, 2, 'clears');
  const end = lineEnd(scene, 4);
  const pos = f < b - 14 ? nx(300) : f < c - 14 ? lerp(nx(300), nx(325), ease(f, b - 14, 14)) : lerp(nx(325), nx(351), ease(f, c - 14, 14));
  const col = f >= clears ? OK : f >= b ? RED : MET;
  const p = ease(f, 0, 24);
  return (
    <>
      <EqSplit x={80} y={120} size={64} parts={[[T`n = 24:`, wf(scene, 0, 'twenty-four')], [T`\dfrac{24 \times 25}{2}`, wf(scene, 0, 'times')], [T`= 300`, a]]} />
      <EqSplit x={80} y={265} size={64} parts={[[T`n = 25:`, scene.lines[1].from], [T`300 + 25`, wf(scene, 1, 'adds')], [T`= 325`, b]]} />
      <Label x={1000} y={275} center={false} size={52} color={RED} start={wf(scene, 1, 'just')}>just short</Label>
      <EqSplit x={80} y={365} end={L5} size={64} parts={[[<span key="a" style={{ fontStyle: 'italic' }}>next n</span>, scene.lines[2].from], [T`\to 351`, c]]} />
      <EqSplit x={80} y={365} size={64} color={OK} parts={[[T`n = 26`, L5], [T`\to 351`, L5]]} lastColor={OK} />
      {/* number line */}
      <div style={{ position: 'absolute', left: NL.x0, top: NL.y - 4, width: (NL.x1 - NL.x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: 11 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: nx(280 + i * 10) - 2, top: NL.y - 16, width: 4, height: 32, borderRadius: 2, background: MET, opacity: ease(f, 4 + i * 2, 6) }} />
      ))}
      {[300, 350].map((v) => (
        <div key={v} style={{ position: 'absolute', left: nx(v) - 60, top: NL.y + 26, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: MET, opacity: ease(f, 20, 10) }}>{v}</div>
      ))}
      {/* target band */}
      <div style={{ position: 'absolute', left: nx(330), top: NL.y - 34, width: nx(333) - nx(330), height: 68, borderRadius: 10, background: 'rgba(123,97,255,0.30)', border: `4px solid ${VIO}`, boxSizing: 'border-box', opacity: ease(f, 14, 12) }} />
      <Label x={(nx(330) + nx(333)) / 2} y={NL.y - 190} start={14} size={52} color={VIO}>target ≈ 333, a bit less</Label>
      <div style={{ position: 'absolute', left: (nx(330) + nx(333)) / 2 - 3, top: NL.y - 120, width: 6, height: 86, background: VIO, opacity: ease(f, 14, 12) }} />
      {/* ghost marks with labels */}
      {[[325, b, RED]].map(([v, s, cl]) => (
        <div key={v as number}>
          <div style={{ position: 'absolute', left: nx(v as number) - 14, top: NL.y - 14, width: 28, height: 28, borderRadius: '50%', background: cl as string, opacity: ease(f, (s as number) + 6, 6) }} />
          <div style={{ position: 'absolute', left: nx(v as number) - 70, top: NL.y - 112, width: 140, textAlign: 'center', fontSize: 52, fontWeight: 900, color: cl as string, opacity: ease(f, s as number, 8) }}>{v as number}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: nx(351) - 70, top: NL.y - 112, width: 140, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, c, 8) }}>351</div>
      {/* the climbing dot */}
      <div style={{ position: 'absolute', left: pos - 20, top: NL.y - 20, width: 40, height: 40, borderRadius: '50%', background: col, border: f >= b && f < clears ? `5px solid ${RED}` : 'none', boxSizing: 'border-box', opacity: ease(f, a - 10, 10), boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />
      <ChoiceRow x={160} y={740} size={48} greenAt={end} />
      <Confetti x={1520} y={330} start={end} seed={7} />
      <Badge x={1520} y={330} value="26" start={L5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const hs = wf(scene, 0, 'both');
  const L10 = at(scene, 9);
  const LX = 60, RX = 990;
  const pulse = 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - wf(scene, 4, 'fails')) / 26)));
  return (
    <>
      <Win from={0} dimAt={L10} dimTo={0.9}>
        <Chip x={LX} y={150} start={hs} color={OK} size={60}>26 works ✓</Chip>
        <div style={{ position: 'absolute', left: RX, top: 150, transform: `scale(${pulse})`, transformOrigin: '0 50%' }}>
          <Chip x={0} y={0} start={hs} color={RED} size={60}>25 fails ✗</Chip>
        </div>
        {/* left: 26 works */}
        <EqSplit x={LX} y={250} size={72} parts={[[T`2^{351}`, wf(scene, 1, 'two to')], [T`> 2^{350}`, wf(scene, 1, 'beats')]]} />
        <EqSplit x={LX} y={340} size={64} parts={[[T`350 = 35 \times 10`, wf(scene, 2, 'thirty-five')]]} end={L(3)} />
        <EqSplit x={LX} y={425} size={72} parts={[[T`2^{350} = 1024^{35}`, wf(scene, 2, 'thirty-five', 0, 0, 1)]]} end={L(3)} />
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <Win from={wf(scene, 2, 'one thousand', 0, 0) + i * 6} to={L(3)}>
              <div style={{ position: 'absolute', left: LX + i * 200, top: 535, width: 150, height: 72, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${GRN}`, background: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1024</div>
            </Win>
            <Win from={wf(scene, 2, 'beats') + i * 6} to={L(3)}>
              <div style={{ position: 'absolute', left: LX + i * 200, top: 620, width: 150, textAlign: 'center', fontSize: 48, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>&gt; 1000</div>
            </Win>
          </div>
        ))}
        <Win from={wf(scene, 2, 'copies')} to={L(3)}>
          <div style={{ position: 'absolute', left: LX + 3 * 200, top: 545, fontSize: 56, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>⋯ ×35</div>
        </Win>
        <EqSplit x={LX} y={460} size={72} parts={[[T`1024^{35} > 1000^{35}`, L(3)]]} />
        <EqSplit x={LX} y={560} size={72} parts={[[T`1000^{35} = 10^{105}`, wf(scene, 3, 'ten')]]} />
        <EqSplit x={LX} y={660} size={72} parts={[[T`10^{105} > 10^{100}`, wf(scene, 3, 'way')]]} />
        <Label x={LX + 600} y={665} center={false} size={64} color={OK} start={wf(scene, 3, 'target')}>✓</Label>
        {/* right: 25 fails */}
        <EqSplit x={RX} y={250} size={72} parts={[[T`2^{13}`, wf(scene, 5, 'thirteenth')], [T`= 8192`, wf(scene, 5, 'eight')], [T`< 10000`, wf(scene, 5, 'less')]]} />
        <EqSplit x={RX} y={350} size={72} parts={[[T`325 =`, scene.lines[6].from], [T`13`, wf(scene, 6, 'thirteen')], [T`\times 25`, wf(scene, 6, 'times')]]} />
        <EqSplit x={RX} y={450} size={72} parts={[[T`2^{325} =`, wf(scene, 7, 'two to')], [T`8192^{25}`, wf(scene, 7, 'eight')]]} />
        <EqSplit x={RX} y={550} size={72} parts={[[T`8192^{25} <`, wf(scene, 8, 'under')], [T`10000^{25}`, wf(scene, 8, 'ten thousand')]]} />
        <EqSplit x={RX} y={650} size={72} parts={[[T`10000^{25} =`, wf(scene, 8, 'twenty-five copies')], [T`10^{100}`, wf(scene, 8, 'make ten')]]} />
        <Chip x={RX} y={760} start={wf(scene, 8, 'falls')} color={RED} size={56}>25 falls short ✗</Chip>
      </Win>
      <Card x={300} y={410} w={1320} h={140} start={wf(scene, 9, 'estimate')} color={VIO} />
      <Chip x={960} y={440} center start={wf(scene, 9, 'estimate')} color={VIO} size={56}>close estimate → trap it above and below</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const active = f < L(1) ? 1 : f < L(4) ? 0 : -1;
  const aX = wf(scene, 3, 'falls');
  const cOk = wf(scene, 4, 'twenty-six');
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, display: 'flex', gap: 22 }}>
        {CHOICES.map((c, i) => {
          const isC = i === 2 && f >= cOk;
          const ring = i === active && !isC;
          const grey = (i === 3 && f >= wf(scene, 4, 'twenty-seven')) || (i === 4 && f >= wf(scene, 4, 'thirty-four'));
          const crossed = i === 0 && f >= aX;
          return (
            <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: isC ? OK : C.card, color: isC ? '#fff' : grey ? MET : C.ink, border: `4px solid ${isC ? OK : ring ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <span style={{ color: isC ? '#fff' : grey ? MET : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{isC ? ' ✓' : grey ? ' ✗' : ''}
              {crossed && <div style={{ position: 'absolute', left: -6, top: '50%', width: 'calc(100% + 12px)', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)', opacity: ease(f, aX, 8) }} />}
            </div>
          );
        })}
      </div>
      <Card x={100} y={270} w={1700} h={570} start={0} />
      {/* L1: B 25 */}
      <EqSplit x={150} y={330} end={L(1)} size={96} parts={[[T`2^{325} <`, wf(scene, 0, 'two to')], [T`10^{100}`, wf(scene, 0, 'target')]]} />
      <Label x={150} y={490} center={false} size={56} color={RED} start={wf(scene, 0, 'closest')} end={L(1)}>closest miss: near, but under</Label>
      {/* L2: A 24 */}
      <EqSplit x={150} y={330} end={L(2)} size={80} parts={[[T`2^{3} = 8`, wf(scene, 1, 'eight')]]} />
      <EqSplit x={150} y={450} end={L(2)} size={80} parts={[[<span key="a">8 <Approx /> 10</span>, wf(scene, 1, 'about')]]} />
      {/* L3 */}
      <EqSplit x={150} y={330} end={L(4)} size={80} parts={[[T`10^{100}`, wf(scene, 2, 'target')], [<Approx key="a" />, wf(scene, 2, 'like')], [T`8^{100} = 2^{300}`, wf(scene, 2, 'two to')]]} />
      <EqSplit x={150} y={450} end={L(4)} size={72} parts={[[T`n = 24`, wf(scene, 2, 'twenty-four')], [T`\to 300`, wf(scene, 2, 'reach')]]} />
      <EqSplit x={150} y={570} end={L(4)} size={72} parts={[[T`8 < 10`, wf(scene, 3, 'less')]]} />
      <EqSplit x={150} y={690} end={L(4)} size={72} parts={[[T`2^{300} = 8^{100} < 10^{100}`, wf(scene, 3, 'so')]]} />
      {/* L5 */}
      <Label x={150} y={330} center={false} size={60} color={MET} start={wf(scene, 4, 'twenty-seven')}>27 ✗ passes, but not first</Label>
      <Label x={150} y={450} center={false} size={60} color={MET} start={wf(scene, 4, 'thirty-four')}>34 ✗ passes, but not first</Label>
      <Label x={150} y={600} center={false} size={68} color={OK} start={cOk}>26 ✓ passes first</Label>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ q: number; qs: number; size?: number; y?: number }> = ({ q, qs, size = 84, y = 330 }) => (
  <>
    <EqSplit x={960} y={y} center size={size} parts={[[T`2^{1} \times 2^{2} \times \cdots \times 2^{n}`, q], [T`> 10^{50}`, qs]]} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard q={wf(scene, 0, 'same')} qs={wf(scene, 0, 'ten')} />
    <Chip x={960} y={520} center start={wf(scene, 0, 'smallest')} color={VIO} size={64}>smallest n?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard q={0} qs={0} size={72} y={250} />
    <Chip x={200} y={430} start={0} color={VIO} size={60}>smallest n?</Chip>
    <Countdown scene={scene} seconds={5} x={1560} y={650} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 6);
  const LX = 60, RX = 960;
  const L7 = L(6);
  return (
    <>
      <EqSplit x={LX} y={160} size={72} parts={[[<span key="a">50 zeros</span>, 0], [<span key="b">→ about</span>, w(0, 'need')], [<span key="c" style={{ color: VIO }}>166</span>, w(0, 'one hundred')], [<span key="d">doublings</span>, w(0, 'doublings')]]} />
      <EqSplit x={LX} y={265} size={72} parts={[[T`n = 17`, 0 + scene.lines[1].from], [T`\to 153`, w(1, 'one hundred')]]} />
      <EqSplit x={LX} y={370} end={L7} size={72} parts={[[<span key="a" style={{ fontStyle: 'italic' }}>next n</span>, w(1, 'one more')], [T`\to 171`, w(1, 'one hundred', 0, 0, 1)]]} />
      <EqSplit x={LX} y={370} size={72} color={OK} parts={[[T`n = 18`, L7], [T`\to 171`, L7]]} lastColor={OK} />
      <Label x={640} y={372} center={false} size={64} color={OK} start={w(2, 'ten')} end={L7}>✓</Label>
      <EqSplit x={LX} y={480} size={72} parts={[[T`2^{171} >`, scene.lines[2].from], [T`2^{170}`, w(2, 'two')], [T`= 1024^{17}`, w(2, 'seventeen')]]} />
      <EqSplit x={LX} y={585} size={72} parts={[[T`1024^{17} > 1000^{17}`, w(2, 'that')], [T`= 10^{51}`, w(2, 'ten')]]} />
      {/* right: 17 falls short */}
      <EqSplit x={RX} y={265} size={72} parts={[[T`8192^{12}`, scene.lines[3].from], [T`= 2^{156}`, w(3, 'make')]]} />
      <EqSplit x={RX} y={385} size={72} parts={[[T`8192^{12} < 10000^{12}`, w(4, 'under')], [T`= 10^{48}`, w(4, 'ten')]]} />
      <EqSplit x={RX} y={500} size={72} parts={[[T`2^{153}`, w(4, 'two to')], [T`< 2^{156}`, w(4, 'even')]]} />
      <Chip x={RX} y={640} start={w(5, 'falls')} color={RED} size={56}>n = 17 ✗ falls short</Chip>
      <Confetti x={1730} y={720} start={end} seed={9} />
      <Badge x={1730} y={720} value="18" start={L7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={80} y={230} w={820} h={400} start={wf(scene, 0, 'multiplying')} end={L2} color={GRN} />
      <EqSplit x={110} y={290} end={L2} size={72} parts={[[T`2^{a} \times 2^{b} = 2^{a+b}`, wf(scene, 0, 'multiplying')]]} />
      <Label x={110} y={460} center={false} w={760} size={52} color={GRN} start={wf(scene, 0, 'adds')} end={L2}>multiplying adds the exponents</Label>
      <Card x={1000} y={230} w={820} h={400} start={wf(scene, 0, 'ten')} end={L2} color={VIO} />
      <EqSplit x={1040} y={290} end={L2} size={80} parts={[[T`2^{10} \approx 10^{3}`, wf(scene, 0, 'ten')]]} />
      <Label x={1040} y={460} center={false} w={760} size={52} color={VIO} start={wf(scene, 0, 'three')} end={L2}>10 doublings ≈ 3 zeros</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Got a giant number? Count its doublings, and I'll see you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-add': Add,
  'sol1-target': Target,
  'sol1-climb': Climb,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the exponent staircase climbing toward a 10^100 flag. No answer, no choices.
export const Thumb: React.FC = () => {
  const sq = 54, pitch = 62;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Days?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <div key={k}>
            {Array.from({ length: k }, (_, j) => (
              <div key={j} style={{ position: 'absolute', left: 10 + (k - 1) * pitch, top: 520 - (j + 1) * (sq + 4), width: sq, height: sq, borderRadius: 11, background: GRN }} />
            ))}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 10 + 6 * pitch + 8, top: 470, display: 'flex', gap: 10 }}>
          {[0, 1, 2].map((q) => <div key={q} style={{ width: 14, height: 14, borderRadius: '50%', background: MET }} />)}
        </div>
        <div style={{ position: 'absolute', left: 470, top: 60, width: 8, height: 460, borderRadius: 4, background: C.ink }} />
        <div style={{ position: 'absolute', left: 478, top: 60, width: 190, height: 110, borderRadius: '6px 18px 18px 6px', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={T`10^{100}`} size={64} color="#fff" />
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={560}>
          <path d="M 400 180 Q 440 150 470 120" stroke={AMB} strokeWidth={8} fill="none" strokeDasharray="14 12" strokeLinecap="round" />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void gc;
void Red;
