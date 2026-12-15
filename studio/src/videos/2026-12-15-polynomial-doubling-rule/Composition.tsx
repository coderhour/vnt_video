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

export const SLUG = '2026-12-15-polynomial-doubling-rule';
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
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `skip` = which word of the phrase. */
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
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number, number?, number?]; // [content, appears, glowAt, fadeAt]
/** Parts on one baseline, each fading in at its own frame; strings are KaTeX. Optional glow / fade frames per part. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, g, fd], i) => {
        const glow = g !== undefined && f >= g && (fd === undefined || f < fd + 8);
        const faded = fd !== undefined ? 1 - 0.8 * ease(f, fd, 8) : 1;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8) * faded, transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, borderRadius: 14, padding: '0 6px',
            background: glow ? 'rgba(245,159,10,0.22)' : 'transparent', boxShadow: glow ? `0 0 0 4px ${AMB}` : 'none', fontSize: size * 0.78, fontWeight: 800 }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
          </span>
        );
      })}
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
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the rule card ----------
/** `(x - k) f(2x) = m (x - 1) f(x)` in a card, centred at cx. `starts` = when each of its 6 pieces appears. `chip` sits beside it. */
const RuleCard: React.FC<{ cx: number; y: number; size?: number; k?: number; m?: number; starts?: number[]; lit1?: number; lit2?: number; chip?: string; chipAt?: number }> = ({
  cx, y, size = 64, k = 8, m = 8, starts = [0, 0, 0, 0, 0, 0], lit1 = INF, lit2 = INF, chip, chipAt = 0,
}) => {
  const f = useCurrentFrame();
  const pc = (i: number, node: React.ReactNode) => (
    <span key={i} style={{ display: 'inline-flex', opacity: ease(f, starts[i], 8), transform: `translateY(${(1 - ease(f, starts[i], 10)) * 10}px)` }}>{node}</span>
  );
  const box = (tex: string, lit: number) => (
    <span style={{ border: `5px solid ${f >= lit ? RED : '#c9cfdf'}`, background: f >= lit ? 'rgba(239,67,67,0.14)' : '#f1f3f9', borderRadius: 16, padding: '2px 14px' }}>
      <Tex tex={tex} size={size} />
    </span>
  );
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 36, opacity: ease(f, Math.min(...starts), 8) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        {pc(0, box(T`(x-${k})`, lit1))}
        {pc(1, <Tex tex={T`\cdot ${vc('f(2x)')}`} size={size} />)}
        {pc(2, <Tex tex={T`=`} size={size} />)}
        {pc(3, <Tex tex={T`${m}`} size={size} />)}
        {pc(4, box(T`(x-1)`, lit2))}
        {pc(5, <Tex tex={T`\cdot ${gc('f(x)')}`} size={size} />)}
      </div>
      {chip && (
        <div style={{ background: '#fff', border: `5px solid ${C.line}`, borderRadius: 999, padding: '6px 28px', opacity: ease(f, chipAt, 8), transform: `scale(${0.9 + 0.1 * ease(f, chipAt, 10)})` }}>
          <Tex tex={chip} size={56} />
        </div>
      )}
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({
  x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A {mk(m1, <>polynomial <Tex tex={T`f(x)`} size={sz} /> with real coefficients</>)} satisfies {mk(m2, <Tex tex={T`(x - 8)f(2x) = 8(x - 1)f(x)`} size={sz} />)} {mk(m3, 'for all real numbers x')}. Given that {mk(m4, <Tex tex={T`f(3) = 15`} size={sz} />)}, what is {mk(m5, <Tex tex={T`f(10)`} size={sz} />)}?
    </div>
  );
};
const CHOICES = ['96', '192', '240', '288', '480'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ opacity: green ? 0.85 : 0.5, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number line with violet root pins ----------
const Pins: React.FC<{ x0: number; x1: number; y: number; lo: number; hi: number; start: number; pins: [number, number][]; end?: number }> = ({ x0, x1, y, lo, hi, start, pins, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {pins.map(([v, s]) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 20, top: y - 20, width: 40, height: 40, borderRadius: '50%', background: VIO, transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(123,97,255,0.45)', opacity: f >= s ? 1 : 0 }} />
          <div style={{ position: 'absolute', left: px(v) - 60, top: y + 26, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, s, 8) }}>{v}</div>
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'f of three');
  const b = wf(scene, 0, 'fifteen');
  const c = wf(scene, 0, 'f of ten');
  const pulse = 0.5 + 0.5 * Math.sin((f - c) / 5);
  return (
    <>
      <RuleCard cx={960} y={230} size={84} />
      <EqSplit x={620} y={470} center size={90} parts={[[T`f(3) =`, a], [T`15`, b]]} />
      <div style={{ position: 'absolute', left: 1340, top: 462, transform: `translateX(-50%) scale(${0.92 + 0.08 * ease(f, c, 10)})`, opacity: ease(f, c, 8), whiteSpace: 'nowrap', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 999, padding: '4px 36px', boxShadow: `0 0 ${10 + 22 * pulse}px rgba(123,97,255,0.5)` }}>
        <Tex tex={T`f(10) = ?`} size={90} />
      </div>
      <Chip x={960} y={650} center start={wf(scene, 0, 'enough')} color={VIO} size={64}>Enough?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'ninety-six'), wf(scene, 4, 'one hundred ninety-two'), wf(scene, 4, 'two hundred forty'), wf(scene, 5, 'two hundred eighty-eight'), wf(scene, 5, 'four hundred eighty')];
  return (
    <>
      <RuleCard cx={960} y={230 - 100 * k} size={84 - 20 * k} />
      <QCard y={280} w={1800} sz={50} m1={wf(scene, 1, 'polynomial')} m2={wf(scene, 2, 'x minus eight')} m3={wf(scene, 2, 'for every')} m4={wf(scene, 3, 'f of three')} m5={wf(scene, 3, 'f of ten')} />
      <ChoiceRow x={120} y={620} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const deg = wf(scene, 0, 'the degree');
  return (
    <>
      <RuleCard cx={960} y={130} size={64} />
      <div style={{ position: 'absolute', left: 300, top: 290, width: 1320, height: 360, boxSizing: 'border-box', background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Label x={360} y={300} center={false} start={0} size={54} color={C.muted}>What we know</Label>
      <EqSplit x={360} y={380} parts={[[T`\text{a rule: } ${vc('f(2x)')} \leftrightarrow ${gc('f(x)')}`, wf(scene, 0, 'one rule')]]} />
      <EqSplit x={360} y={470} parts={[[T`\text{one value: } f(3) = 15`, wf(scene, 0, 'one value')]]} />
      <EqSplit x={360} y={560} parts={[[T`\text{degree: }`, wf(scene, 0, 'not even')]]} />
      <div style={{ position: 'absolute', left: 640, top: 555, fontSize: 80, fontWeight: 900, color: C.muted, opacity: ease(f, deg, 8), transform: `scale(${1 + 0.18 * Math.max(0, Math.sin((f - deg) / 4))})` }}>?</div>
      <ChoiceRow x={120} y={700} size={52} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: roots ----------
const Roots: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const p2 = w(1, 'must be zero', 2);
  const p4 = w(3, 'f of four is zero', 4);
  const p8 = w(5, 'f of eight is zero', 4);
  const X0 = 260, X1 = 1660, LY = 735;
  const px = (v: number) => X0 + (v / 10) * (X1 - X0);
  const bAt = w(5, 'three roots');
  return (
    <>
      <RuleCard cx={960} y={130} size={64} chip={T`f(3) = 15`} lit2={w(0, 'x minus one')} />
      {/* L1-L2 */}
      <Win from={0} to={L3}>
        <EqSplit x={100} y={290} parts={[[T`x = 1`, w(0, 'x equals one')]]} />
        <EqSplit x={100} y={380} parts={[[T`8(1-1)f(1)`, w(0, 'x minus one')], [T`= 0`, w(0, 'it\'s zero')]]} />
        <EqSplit x={1000} y={290} parts={[[T`(1-8) \cdot f(2) = 0`, w(1, 'the left side')]]} />
        <EqSplit x={1000} y={380} parts={[[T`-7 \cdot f(2) = 0`, w(1, 'negative seven')]]} />
        <EqSplit x={1000} y={470} parts={[[T`f(2) =`, w(1, 'f of two must')], [T`0`, p2]]} lastColor={OK} />
      </Win>
      {/* L3-L4 */}
      <Win from={L3} to={L5}>
        <EqSplit x={100} y={290} parts={[[T`x = 2`, w(2, 'x equals two')]]} />
        <EqSplit x={100} y={380} parts={[[T`-6 \cdot f(4)`, w(2, 'negative six')], [T`= 8 \cdot f(2)`, w(2, 'equals eight')]]} />
        <EqSplit x={100} y={470} parts={[[T`-6 \cdot f(4) = 8 \cdot 0`, w(3, 'is zero', 1)]]} />
        <EqSplit x={1000} y={380} parts={[[T`f(4) = 0`, p4]]} lastColor={OK} />
        <EqSplit x={1000} y={290} parts={[[T`f(2) = 0`, 0]]} lastColor={OK} size={60} />
      </Win>
      {/* L5-L6 */}
      <Win from={L5} to={INF}>
        <EqSplit x={100} y={290} parts={[[T`x = 4`, w(4, 'x equals four')]]} />
        <EqSplit x={100} y={380} parts={[[T`-4 \cdot f(8)`, w(4, 'negative four')], [T`= 24 \cdot f(4)`, w(4, 'twenty-four')]]} />
        <EqSplit x={100} y={470} parts={[[T`-4 \cdot f(8) = 24 \cdot 0`, w(5, 'zero again', 1)]]} />
        <EqSplit x={1000} y={380} parts={[[T`f(8) = 0`, p8]]} lastColor={OK} />
        <EqSplit x={1000} y={290} parts={[[T`f(4) = 0`, 0]]} lastColor={OK} size={60} />
      </Win>
      <Pins x0={X0} x1={X1} y={LY} lo={0} hi={10} start={at(scene, 1, 0.4)} pins={[[2, p2], [4, p4], [8, p8]]} />
      {/* brace over the three pins */}
      <Win from={bAt} to={INF}>
        <div style={{ position: 'absolute', left: px(2), top: 668, width: px(8) - px(2), height: 26, borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderTop: `6px solid ${VIO}`, borderRadius: '14px 14px 0 0', boxSizing: 'border-box' }} />
        <EqSplit x={960} y={590} center parts={[[W('roots:'), bAt], [T`2,`, w(5, 'two', 0, -6)], [T`4,`, w(5, 'four', 0, -6)], [T`8`, w(5, 'and eight', 1, -6)]]} lastColor={VIO} color={VIO} />
      </Win>
    </>
  );
};

// ---------- solution 1: degree ----------
const Degree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L4 = at(scene, 3);
  const boxStyle = (x: number): React.CSSProperties => ({ position: 'absolute', left: x, top: 435, width: 880, height: 290, boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' });
  const hot = w(3, 'must match');
  return (
    <>
      <RuleCard cx={960} y={130} size={64} chip={T`f(3) = 15`} />
      <Chip x={100} y={262} start={0} end={L4} color={VIO} soft size={50}>more roots?</Chip>
      <Chip x={100} y={262} start={w(3, 'degree is three')} color={VIO} soft size={50}>a cubic has at most 3 roots: these are all</Chip>
      {[2, 4, 8].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: 1500 + i * 120, top: 262, width: 76, height: 76, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, 0, 8) }}>{v}</div>
      ))}
      <EqSplit x={100} y={345} parts={[[T`f(x) =`, w(0, 'say f')], [T`a\,x^d + \cdots`, w(0, 'a times x to the d')]]} />
      <Chip x={700} y={348} start={w(0, 'is not zero', 1)} color={AMB} soft size={52}><Tex tex={T`a \neq 0`} size={56} color={AMB} /></Chip>
      {/* LEFT box */}
      <div style={{ ...boxStyle(60), opacity: ease(f, w(1, 'on the left'), 8), border: `5px solid ${VIO}`, background: '#fff' }} />
      <EqSplit x={90} y={445} parts={[[T`(x-8) \cdot ${vc('f(2x)')}`, w(1, 'on the left')]]} size={56} />
      <EqSplit x={90} y={535} parts={[[T`x \cdot a(2x)^d`, w(1, 'the top term')]]} />
      <EqSplit x={90} y={625} parts={[[T`2^d`, w(1, 'two to the d')], [T`\cdot a`, w(1, 'times a')], [T`\cdot x^{d+1}`, w(1, 'times x')]]} lastColor={C.ink} />
      {/* RIGHT box */}
      <div style={{ ...boxStyle(980), opacity: ease(f, w(2, 'on the right'), 8), border: `5px solid ${GRN}`, background: '#fff' }} />
      <EqSplit x={1010} y={445} parts={[[T`8(x-1) \cdot ${gc('f(x)')}`, w(2, 'on the right')]]} size={56} />
      <EqSplit x={1010} y={535} parts={[[T`8a`, w(2, 'eight a')], [T`\cdot x^{d+1}`, w(2, 'times x')]]} />
      {/* top terms match */}
      <Label x={960} y={570} start={hot} size={64} weight={900} color={AMB}>=</Label>
      <EqSplit x={420} y={745} center parts={[[T`2^d`, w(3, 'two to the d')], [T`= 8`, w(3, 'equals eight', 1)]]} />
      <EqSplit x={1260} y={745} center parts={[[T`d = 3`, w(3, 'degree is three', 2)]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: solve ----------
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end = lineEnd(scene, 5);
  const fill = at(scene, 5);
  const boxP = pop(f, fill);
  return (
    <>
      <RuleCard cx={960} y={130} size={64} chip={T`f(3) = 15`} />
      <Win from={0} to={at(scene, 3)}>
        <EqSplit x={100} y={270} parts={[[T`f(x) =`, w(0, 'f is')], [T`c`, w(0, 'c times')], [T`(x-2)`, w(0, 'x minus two')], [T`(x-4)`, w(0, 'x minus four')], [T`(x-8)`, w(0, 'x minus eight')]]} />
        <EqSplit x={100} y={360} parts={[[T`f(3) = c`, w(1, 'f of three')], [T`(1)`, w(1, 'one times')], [T`(-1)`, w(1, 'negative one')], [T`(-5)`, w(1, 'negative five')]]} />
        <EqSplit x={100} y={450} parts={[[T`f(3) =`, w(1, 'is five')], [T`5c`, w(1, 'is five', 1)]]} />
        <EqSplit x={100} y={540} parts={[[T`5c =`, w(2, 'five c')], [T`15`, w(2, 'fifteen')]]} />
        <EqSplit x={100} y={630} parts={[[T`c =`, w(2, 'c is three')], [T`3`, w(2, 'c is three', 2)]]} lastColor={OK} />
      </Win>
      <Win from={at(scene, 3)} to={INF}>
        <EqSplit x={100} y={270} parts={[[T`c = 3`, 0]]} lastColor={OK} />
        <EqSplit x={100} y={360} parts={[[T`f(10) = 3`, w(3, 'is three', 1)], [T`(10-2)`, w(3, 'eight')], [T`(10-4)`, w(3, 'six')], [T`(10-8)`, w(3, 'two')]]} />
        <EqSplit x={100} y={450} parts={[[T`f(10) = 3`, w(3, 'is three', 1, 8)], [T`\cdot 8`, w(3, 'eight', 0, 8)], [T`\cdot 6`, w(3, 'six', 0, 8)], [T`\cdot 2`, w(3, 'two', 0, 8)]]} />
        <EqSplit x={100} y={570} parts={[[T`f(10) =`, w(4, 'f of ten')]]} size={72} />
        <div style={{ position: 'absolute', left: 430, top: 555, width: 300, height: 120, boxSizing: 'border-box', borderRadius: 24, border: f >= fill ? 'none' : `6px dashed ${C.muted}`, background: f >= fill ? OK : 'rgba(255,255,255,0.7)', opacity: ease(f, w(4, 'f of ten'), 8), transform: `scale(${f >= fill ? Math.min(1.1, boxP) : 1})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 100, fontWeight: 900, boxShadow: f >= fill ? '0 16px 40px rgba(33,196,93,0.35)' : 'none' }}>
          {f >= fill ? '288' : ''}
        </div>
      </Win>
      <Confetti x={580} y={610} start={end} seed={4} />
      <ChoiceRow x={100} y={745} size={52} greenAt={w(5, 'choice d')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const same = w(3, 'same');
  const fadeF = w(3, 'so g');
  const gl = (n: number) => same + 8 + n * 10;
  const factors = [T`(x-1)`, T`(x-2)`, T`(x-4)`, T`(x-8)`];
  const row = (y: number, gtex: string, gAt: number, base: number, glow: boolean): React.ReactNode => (
    <EqSplit x={100} y={y} parts={[
      [T`8`, base, glow ? gl(0) : undefined, glow ? fadeF : undefined],
      ...factors.map((t, i) => [t, base, glow ? gl(i + 1) : undefined, glow ? fadeF : undefined] as Part),
      [gtex, gAt],
    ]} />
  );
  return (
    <>
      <RuleCard cx={960} y={130} size={64} chip={T`f(3) = 15`} />
      {/* L1-L2 */}
      <Win from={0} to={L3}>
        <EqSplit x={100} y={270} parts={[[T`f(x) =`, w(0, 'write f')], [T`(x-2)(x-4)(x-8)`, w(0, 'the three root')], [T`\cdot ${ac('g(x)')}`, w(0, 'g of x')]]} />
        <EqSplit x={100} y={360} parts={[[T`2x`, w(1, 'take two x')], [T`- 2`, w(1, 'subtract two', 1)], [T`= 2(x-1)`, w(1, 'two times x')]]} />
        <EqSplit x={100} y={440} parts={[[T`2x - 4 = 2(x-2)`, w(1, 'so on', 0, -6)]]} />
        <EqSplit x={100} y={520} parts={[[T`2x - 8 = 2(x-4)`, w(1, 'so on', 0, 4)]]} />
        <EqSplit x={1000} y={440} parts={[[T`2 \cdot 2 \cdot 2`, w(1, 'three twos')], [T`= 8`, w(1, 'make eight', 1)]]} lastColor={OK} />
      </Win>
      {/* L3-L5 */}
      <Win from={L3} to={L6}>
        <EqSplit x={1000} y={440} parts={[[T`2 \cdot 2 \cdot 2 = 8`, 0]]} lastColor={OK} />
        {row(270, T`\cdot ${vc('g(2x)')}`, w(2, 'g of two x'), w(2, 'all four factors'), false)}
        {row(370, T`\cdot ${ac('g(x)')}`, w(3, 'g of x'), w(3, 'same'), true)}
        <EqSplit x={100} y={470} parts={[[T`${vc('g(2x)')} =`, w(3, 'so g')], [T`${ac('g(x)')}`, w(3, 'equals g')]]} />
        <EqSplit x={100} y={590} parts={[[T`g(x) = x`, w(4, 'any x term')]]} />
        <EqSplit x={100} y={670} parts={[[T`g(2x) = 2x`, w(4, 'would change')]]} />
        <Label x={720} y={675} center={false} start={w(4, 'would change')} color={RED} size={52}>it changes!</Label>
        <Chip x={1100} y={625} start={w(4, 'just a number')} color={OK} size={56}>g = constant</Chip>
      </Win>
      {/* L6-L8 */}
      <Win from={L6} to={INF}>
        <EqSplit x={100} y={275} parts={[[T`\dfrac{f(10)}{f(3)} =`, w(5, 'f of ten over')], [T`\dfrac{8 \cdot 6 \cdot 2}{1 \cdot (-1) \cdot (-5)}`, w(5, 'f of three')], [T`= \dfrac{96}{5}`, w(5, 'ninety-six')]]} />
        <EqSplit x={100} y={470} parts={[[T`f(10) = 15 \cdot \dfrac{96}{5}`, w(6, 'fifteen')]]} />
        <EqSplit x={100} y={595} parts={[[T`f(10) =`, w(6, 'eighty-eight')], [T`288`, w(6, 'eighty-eight')]]} lastColor={OK} />
        <Label x={100} y={695} center={false} start={w(7, 'pick this way')} color={C.muted} size={52}>When to use it</Label>
        <Chip x={100} y={760} start={w(7, 'top terms')} color={GRN} soft size={52}>top terms hard to compare → peel off the roots</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const wrong = w(4, 'not fifteen');
  return (
    <>
      <RuleCard cx={960} y={130} size={64} chip={T`f(3) = 15`} />
      <EqSplit x={100} y={260} parts={[[T`f(10) = c \cdot 8 \cdot 6 \cdot 2`, w(0, 'every answer')], [T`= 96c`, w(0, 'ninety-six')]]} />
      <Label x={960} y={270} center={false} start={w(0, 'each choice')} color={VIO} size={50}>each choice = a guess for c</Label>
      {/* A */}
      <Card x={60} y={350} w={560} h={190} start={w(1, 'choice a')} />
      <Label x={90} y={360} center={false} start={w(1, 'choice a')} size={50} color={RED}>Choice A</Label>
      <EqSplit x={90} y={445} parts={[[T`c = 1`, w(1, 'c is one', 2)], [T`\to 96`, w(1, 'ninety-six')]]} />
      {/* E */}
      <Card x={640} y={350} w={1220} h={190} start={w(2, 'choice e')} />
      <Label x={670} y={360} center={false} start={w(2, 'choice e')} size={50} color={RED}>Choice E</Label>
      <Label x={1000} y={360} center={false} start={w(2, 'dividing')} size={50} color={RED}>wrong divisor</Label>
      <EqSplit x={670} y={445} parts={[[T`${rc('15 \\div 3 = 5')}`, w(2, 'dividing')], [T`5 \cdot 96 = 480`, w(2, 'four hundred eighty')], [T`${gc('15 \\div 5 = 3')}`, w(2, 'instead of')]]} size={52} />
      {/* B and C */}
      <Card x={60} y={560} w={560} h={285} start={w(3, 'choice b')} />
      <Label x={90} y={568} center={false} start={w(3, 'choice b')} size={50} color={RED}>Choice B</Label>
      <EqSplit x={90} y={630} parts={[[T`c = 2`, w(3, 'c is two')]]} />
      <EqSplit x={90} y={752} parts={[[T`f(3) = 5c =`, wrong - 70], [T`${rc('\\cancel{10}')}`, w(4, 'be ten', 1)]]} />
      <Card x={650} y={560} w={650} h={285} start={w(3, 'choice c')} />
      <Label x={680} y={568} center={false} start={w(3, 'choice c')} size={50} color={RED}>Choice C</Label>
      <EqSplit x={680} y={630} parts={[[T`c = 2.5`, w(3, 'a half')]]} />
      <EqSplit x={680} y={752} parts={[[T`f(3) = 5c =`, wrong - 70], [T`${rc('\\cancel{12.5}')}`, w(4, 'twelve')]]} />
      <Chip x={1590} y={650} center start={w(4, 'fifteen')} color={OK} soft size={56}><Tex tex={T`f(3) = 15`} size={56} color={OK} /></Chip>
    </>
  );
};

// ---------- variant ----------
const VARSTARTS = (s: Scene) => [wf(s, 0, 'x minus four'), wf(s, 0, 'f of two x'), wf(s, 0, 'equals four', 0), wf(s, 0, 'equals four', 1), wf(s, 0, 'x minus one'), wf(s, 0, 'f of x')];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <RuleCard cx={960} y={270} size={76} k={4} m={4} starts={VARSTARTS(scene)} />
    <EqSplit x={960} y={520} center size={80} parts={[[T`f(3) = -5`, wf(scene, 1, 'f of three')]]} />
    <Chip x={960} y={680} center start={wf(scene, 1, 'f of seven')} color={VIO} size={80}><Tex tex={T`f(7) = ?`} size={80} color="#fff" /></Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <RuleCard cx={680} y={260} size={64} k={4} m={4} />
    <EqSplit x={680} y={480} center size={72} parts={[[T`f(3) = -5`, 0]]} />
    <Chip x={680} y={620} center start={0} color={VIO} size={72}><Tex tex={T`f(7) = ?`} size={72} color="#fff" /></Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end = lineEnd(scene, 4);
  const p2 = w(0, 'f of two');
  const p4 = w(0, 'f of four');
  return (
    <>
      <RuleCard cx={960} y={130} size={64} k={4} m={4} chip={T`f(3) = -5`} />
      <EqSplit x={100} y={270} parts={[[T`x = 1:`, w(0, 'plug in one')], [T`f(2) = 0`, p2]]} />
      <EqSplit x={100} y={360} parts={[[T`x = 2:`, w(0, 'then two', 1)], [T`f(4) = 0`, p4]]} />
      <Pins x0={1000} x1={1800} y={330} lo={0} hi={8} start={at(scene, 0, 0.3)} pins={[[2, p2], [4, p4]]} />
      <EqSplit x={100} y={470} parts={[[T`2^d`, w(1, 'two to the d')], [T`= 4`, w(1, 'equals four')]]} />
      <EqSplit x={100} y={560} parts={[[T`f(x) = c`, w(1, 'f is c')], [T`(x-2)`, w(1, 'x minus two')], [T`(x-4)`, w(1, 'x minus four')]]} />
      <EqSplit x={100} y={650} parts={[[T`f(3) = c(1)(-1)`, w(2, 'f of three')], [T`= -c`, w(2, 'negative c')]]} />
      <EqSplit x={100} y={740} parts={[[T`c =`, w(2, 'c is five')], [T`5`, w(2, 'c is five', 2)]]} lastColor={OK} />
      <EqSplit x={1000} y={480} parts={[[T`f(7) =`, w(3, 'f of seven')], [T`5`, w(3, 'is five', 1)], [T`\cdot 5`, w(3, 'times five')], [T`\cdot 3`, w(3, 'times three')]]} />
      <Confetti x={1500} y={720} start={end} seed={7} />
      <Badge x={1500} y={720} value="75" start={w(4, 'seventy-five')} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 260, top: 230, width: 1400, height: 400, boxSizing: 'border-box', background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <Label x={960} y={290} start={wf(scene, 0, 'plug in')} size={64} weight={900} color={GRN}>Zero out a factor → roots</Label>
    <Label x={960} y={440} start={wf(scene, 0, 'match top')} size={64} weight={900} color={VIO}>Match top terms → degree</Label>
    <SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-roots': Roots,
  'sol1-degree': Degree,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the rule, big, and a glowing f(10) = ? chip. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Only', <span key="u" style={{ color: RED }}>f(3)=15?</span>]}>
    <div style={{ position: 'relative', width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ whiteSpace: 'nowrap', background: '#fff', borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Tex tex={T`(x-8) \cdot ${vc("f(2x)")}`} size={60} />
        <Tex tex={T`= 8(x-1) \cdot ${gc("f(x)")}`} size={60} />
      </div>
      <div style={{ background: VIO, borderRadius: 999, padding: '8px 44px', boxShadow: '0 0 36px rgba(123,97,255,0.65)' }}>
        <Tex tex={T`f(10) = ?`} size={96} color="#fff" />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
