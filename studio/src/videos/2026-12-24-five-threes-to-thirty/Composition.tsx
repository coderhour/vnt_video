import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-threes-to-thirty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const GSOFT = 'rgba(12, 194, 129, 0.2)';
const RSOFT = 'rgba(239, 67, 67, 0.16)';
const VSOFT = 'rgba(123, 97, 255, 0.18)';

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' }}>{children}</span>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode; bg?: boolean }> = ({ from = 0, to = INF, children, bg = false }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o, background: bg ? C.bg : undefined }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>);
const lerp = (a: number, b: number, k: number, n: number) => Math.round(a + ((b - a) * k) / Math.max(1, n));

// ---------- number tiles ----------
type Pos = (n: number) => { x: number; y: number };
const TW = 80;
const tposMain: Pos = (n) => ({ x: 40 + ((n - 1) % 15) * 92, y: n > 15 ? 420 : 260 });
const tcMain = (n: number) => ({ x: tposMain(n).x + TW / 2, y: tposMain(n).y + TW / 2 });

type Paint = { bg?: string; bd?: string; fg?: string; op?: number; sc?: number };
const Tiles: React.FC<{ ns?: number[]; pos?: Pos; w?: number; start?: number; end?: number; lit: (n: number) => number; paint?: (n: number, f: number) => Paint | undefined; label?: (n: number) => string }> = ({
  ns = Array.from({ length: 30 }, (_, i) => i + 1), pos = tposMain, w = TW, start = 0, end = INF, lit, paint, label = (n) => String(n),
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {ns.map((n) => {
        const l = lit(n);
        const on = f >= l;
        const p = (paint && paint(n, f)) || {};
        const bump = on ? 1 + 0.16 * Math.max(0, 1 - (f - l) / 10) : 1;
        const { x, y } = pos(n);
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: w, height: w, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
            background: p.bg ?? (on ? '#fff' : '#eceef4'), color: p.fg ?? (on ? C.ink : '#a7aebf'), border: `5px solid ${p.bd ?? (on ? '#cfd4e2' : '#e1e4ec')}`, opacity: p.op ?? 1, transform: `scale(${(p.sc ?? 1) * bump})`, boxShadow: on ? '0 3px 10px rgba(30,40,80,0.10)' : 'none' }}>
            {label(n)}
          </div>
        );
      })}
    </div>
  );
};

const Ring: React.FC<{ n: number; start: number; end?: number; color?: string; pos?: Pos; w?: number }> = ({ n, start, end = INF, color = RED, pos = tposMain, w = TW }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const { x, y } = pos(n);
  const p = pop(f, start);
  return <div style={{ position: 'absolute', left: x - 10, top: y - 10, width: w + 20, height: w + 20, boxSizing: 'border-box', borderRadius: '50%', border: `7px solid ${color}`, transform: `scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- the bead meter (right side, apart from the number tiles) ----------
const MX = 1470, MY = 270, MW = 330;
const mSlot = (n: number, h: number) => (h - 8 * (n - 1)) / n;
const slotCenter = (n: number, i: number, h = 480, x = MX, y = MY) => ({ x: x + MW / 2, y: y + h - (i + 0.5) * mSlot(n, h) - i * 8 });

const Meter: React.FC<{ n: number; fills: number[]; color?: string; text: string; label?: React.ReactNode; h?: number; y?: number; x?: number; start?: number; end?: number; glow?: [number, number]; empty?: boolean }> = ({
  n, fills, color = VIO, text, label, h = 480, y = MY, x = MX, start = 0, end = INF, glow, empty = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sh = mSlot(n, h);
  const cnt = fills.filter((fr) => f >= fr).length;
  const last = Math.max(-99, ...fills.filter((fr) => f >= fr));
  const gl = glow && f >= glow[0] && f < glow[1] ? 0.5 + 0.5 * Math.sin((f - glow[0]) / 4) : 0;
  const b = Math.min(64, sh - 14);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x, top: y - 84, width: MW, height: 68, boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `5px solid ${color}`, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${1 + 0.1 * Math.max(0, 1 - (f - last) / 10)})` }}>
        {empty ? text : `${text}: ${cnt}`}
      </div>
      {Array.from({ length: n }, (_, i) => {
        const c = slotCenter(n, i, h, x, y);
        const on = fills[i] !== undefined && f >= fills[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: c.y - sh / 2, width: MW, height: sh, boxSizing: 'border-box', borderRadius: 22, border: `6px ${on ? 'solid' : 'dashed'} ${on ? color : '#c6cbdb'}`, background: '#fff', boxShadow: on && gl ? `0 0 ${10 + 26 * gl}px ${color}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {on && <div style={{ width: b, height: b, borderRadius: '50%', background: color, transform: `scale(${pop(f, fills[i])})` }} />}
          </div>
        );
      })}
      {label && <div style={{ position: 'absolute', left: x - 60, top: y + h + 14, width: MW + 120, textAlign: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

/** A bead (purple circle) flying from `from` to `to`, then gone (the meter slot takes over). */
const Coin: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }; start: number; color?: string; label?: string; size?: number; dur?: number }> = ({ from, to, start, color = VIO, label = '3', size = 64, dur = 18 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur + 1) return null;
  const e = ease(f, start, dur);
  const cx = from.x + (to.x - from.x) * e;
  const cy = from.y + (to.y - from.y) * e - 90 * Math.sin(Math.PI * e);
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.28)', opacity: ease(f, start, 4) }}>{label}</div>
  );
};

// ---------- question card and the choices ----------
const CHOICES = ['15', '18', '19', '20', '26'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const hl = (on: number, color: string, ch: React.ReactNode) => (on >= INF ? <span>{ch}</span> : <Hl on={on} color={color}>{ch}</Hl>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      Here {hl(m1, GSOFT, <><Tex tex={T`n!`} size={sz} /> means <Tex tex={T`1 \times 2 \times \cdots \times n`} size={sz} /></>)}. For how many positive integers <Tex tex="n" size={sz} /> {hl(m2, VSOFT, <>from <Tex tex={T`1`} size={sz} /> to <Tex tex={T`30`} size={sz} /></>)} is {hl(m3, GSOFT, <><Tex tex={T`n!`} size={sz} /> divisible by <Tex tex={T`3^5`} size={sz} /></>)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, marginRight: 12, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro: thirty factorial tiles walk to a gate ----------
const factPos: Pos = (n) => ({ x: 60 + ((n - 1) % 15) * 118, y: n > 15 ? 480 : 330 });
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (n: number) => Math.round(4 + ((n - 1) / 29) * 0.7 * scene.lines[0].frames);
  const gate = at(scene, 0, 0.55);
  return (
    <>
      <Tiles w={108} pos={factPos} lit={lit} label={(n) => `${n}!`} paint={(n, ff) => (ff < lit(n) ? { op: 0 } : undefined)} />
      <Chip x={960} y={170} center start={gate} color={VIO} size={64}>gate <Tex tex={T`\div 3^5`} size={64} color="#fff" /> ?</Chip>
      <div data-f={f} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const e1 = at(scene, 2), e2 = at(scene, 3), e3 = at(scene, 4);
  const pulses = [0.05, 0.25, 0.47, 0.66, 0.84].map((t) => at(scene, 4, t));
  return (
    <>
      <QCard w={1800} sz={54} y={150} m1={at(scene, 1, 0.2)} m2={at(scene, 2, 0.2)} m3={at(scene, 3, 0.2)} />
      <ChoiceRow x={60} y={430} size={60} pulses={pulses} />
      <EqSplit x={960} y={620} center size={96} end={e1}
        parts={[[T`n! =`, at(scene, 1, 0.15)], [T`1`, at(scene, 1, 0.35)], [T`\times 2`, at(scene, 1, 0.5)], [T`\times 3`, at(scene, 1, 0.62)], [T`\times \cdots \times n`, at(scene, 1, 0.78)]]} />
      <EqSplit x={960} y={620} center size={96} end={e2} parts={[[T`n = 1, 2, \ldots, 30`, at(scene, 2, 0.1)]]} />
      <EqSplit x={960} y={620} center size={96} end={e3} parts={[[T`n! \div 3^5`, at(scene, 3, 0.1)], [T`\text{no remainder?}`, at(scene, 3, 0.3)]]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a1 = at(scene, 1);
  return (
    <>
      <QCard w={1380} sz={48} y={140} />
      <ChoiceRow x={60} y={430} size={48} />
      <EqSplit x={60} y={560} size={72} parts={[[T`3^5 =`, at(scene, 0, 0.1)], [T`3 \times 3 \times 3 \times 3 \times 3`, at(scene, 0, 0.3)]]} />
      <Label x={60} y={665} center={false} start={at(scene, 0, 0.8)} color={MET}>(that is 243)</Label>
      <Chip x={60} y={740} start={at(scene, 1, 0.3)} color={VIO} size={56}>at least five 3s</Chip>
      <Meter n={5} fills={[]} text="3s" empty label={<Tex tex={T`3^5`} size={56} />} />
      <div data-a={a1} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1330} sz={48} y={150} />
    <ChoiceRow x={60} y={450} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const gpos: Pos = (n) => ({ x: 60 + (n - 1) * 112, y: 260 });
const gcen = (n: number) => ({ x: gpos(n).x + 48, y: gpos(n).y + 48 });
const Grow: SceneComponent = ({ scene }) => {
  const a = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const A = (i: number, t: number) => at(scene, i, t);
  const litT: Record<number, number> = {
    1: A(0, 0.3), 2: A(0, 0.55), 3: A(1, 0.04), 4: A(1, 0.3), 5: A(1, 0.38), 6: A(1, 0.5), 7: A(2, 0.02), 8: A(2, 0.12), 9: A(2, 0.3), 10: A(3, 0.1), 11: A(3, 0.24), 12: A(4, 0.04),
  };
  const lit = (n: number) => litT[n];
  const coinT: [number, number][] = [[3, A(1, 0.14)], [6, A(1, 0.7)], [9, A(2, 0.45)], [9, A(2, 0.45) + 10], [12, A(4, 0.28)]];
  const fills = coinT.map(([, s]) => s + 18);
  const mark = (n: number) => coinT.find(([m]) => m === n)![1];
  const paint = (n: number, f: number): Paint | undefined => {
    if (f < lit(n)) return { op: 0 };
    if (n % 3 === 0 && f >= mark(n)) return { bg: VSOFT, bd: VIO };
    return undefined;
  };
  return (
    <>
      <Tiles ns={Array.from({ length: 12 }, (_, i) => i + 1)} pos={gpos} w={96} lit={lit} paint={paint} start={A(0, 0.2)} />
      <Meter n={5} fills={fills} text="3s" label={<Tex tex={T`3^5`} size={56} />} glow={[fills[4], fills[4] + 70]} />
      {coinT.map(([n, s], i) => <Coin key={i} from={gcen(n)} to={slotCenter(5, i)} start={s} />)}
      <EqSplit x={60} y={470} size={72} end={a[2]} parts={[[T`3: +1`, A(1, 0.14)], [T`\quad 6 = 2 \times 3: +1`, A(1, 0.62)]]} />
      <EqSplit x={60} y={470} size={72} end={a[3]} parts={[[T`9 = 3 \times 3: +2`, A(2, 0.3)]]} />
      <EqSplit x={60} y={470} size={72} end={a[4]} parts={[[T`10, 11: +0`, A(3, 0.1)]]} />
      <EqSplit x={60} y={470} size={72} parts={[[T`12 = 4 \times 3: +1`, A(4, 0.08)]]} lastColor={VIO} />
      <Chip x={60} y={600} start={A(4, 0.55)} color={OK} size={48}>meter full ✓</Chip>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const L1 = A(1), L2 = A(2), L3 = A(3);
  const f = useCurrentFrame();
  const end3 = L3 + scene.lines[3].frames - 8;
  const passAt = (n: number) => A(1, 0.12) + Math.round(((n - 12) / 18) * 0.7 * scene.lines[1].frames);
  const lit = (n: number) => (n < 12 ? INF : -100);
  const paint = (n: number, ff: number): Paint | undefined => {
    if (n === 12 && ff < passAt(12)) return { bg: VSOFT, bd: VIO };
    if (n >= 12 && ff >= passAt(n)) return { bg: GSOFT, bd: GRN };
    return undefined;
  };
  const pulse = f >= L2 && f < L3 ? 1 + 0.12 * Math.sin(f / 5) : 1;
  return (
    <>
      <Tiles lit={lit} paint={paint} />
      <Meter n={5} fills={[-100, -100, -100, -100, -100]} text="3s" label={<Tex tex={T`3^5`} size={56} />} />
      <Chip x={60} y={560} start={A(0, 0.12)} end={L2} color={VIO} soft size={56}>one-way: beads never leave</Chip>
      <Ring n={12} start={L2} color={GRN} />
      <Ring n={30} start={A(2, 0.45)} color={GRN} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: '100px 640px' }}>
        <EqSplit x={100} y={600} size={80} end={L3} parts={[[T`30 - 12 + 1 =`, A(2, 0.5)], [T`?`, A(2, 0.8)]]} lastColor={VIO} />
      </div>
      <Win from={L3}>
        <div style={{ position: 'absolute', left: 100, top: 590, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22 }}>
          <Tex tex={T`30 - 12 + 1 =`} size={80} />
          <span style={{ fontSize: 120, fontWeight: 900, color: OK, transform: `scale(${pop(f, L3)})`, display: 'inline-block' }}>19</span>
        </div>
        <Confetti x={640} y={650} start={L3} seed={19} />
        <ChoiceRow x={60} y={730} size={56} greenAt={L3} />
      </Win>
      <Chime start={end3} />
    </>
  );
};

// ---------- solution 2 ----------
const mini: Pos = (n) => ({ x: 60 + ((n - 1) % 15) * 76, y: n > 15 ? 232 : 152 });
const Sol2: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const a4 = A(4), a6 = A(6), a7 = A(7);
  const greenAt = (n: number) => A(1, 0.45) + (n / 3 - 1) * 8;
  const nineAt = (n: number) => A(2, 0.55) + (n / 9 - 1) * 10;
  const paint = (n: number, f: number): Paint | undefined => {
    if (f >= a7 && n >= 12) return { bg: GSOFT, bd: GRN };
    if (f >= a6 && n <= 11) return { bg: RSOFT, bd: RED, fg: RED };
    if (n % 9 === 0 && f >= nineAt(n)) return { bg: GSOFT, bd: VIO };
    if (n % 3 === 0 && f >= greenAt(n)) return { bg: GSOFT, bd: GRN };
    return undefined;
  };
  const sz = 64;
  return (
    <>
      <Tiles pos={mini} w={68} lit={() => -100} paint={paint} />
      <Win from={0} to={a4}>
        <Label x={100} y={335} center={false} start={A(0, 0.4)} end={A(1)} color={C.ink}>count the n that FAIL</Label>
        <EqSplit x={100} y={335} size={sz} parts={[[T`\left\lfloor n \div 3 \right\rfloor`, A(1, 0.15)], [T`+ \left\lfloor n \div 9 \right\rfloor`, A(2, 0.3)]]} />
        <Chip x={1180} y={345} start={A(1, 0.3)} color={VIO} soft size={52}>round down</Chip>
        <Label x={100} y={462} center={false} start={A(1, 0.55)} end={A(2)} color={GRN} size={52}>multiples of 3</Label>
        <Label x={100} y={462} center={false} start={A(2, 0.55)} color={VIO} size={52}>multiples of 9: a second 3</Label>
        <EqSplit x={100} y={600} size={sz} parts={[[T`n < 27`, A(3, 0.45)]]} color={MET} />
      </Win>
      <Win from={a4} to={A(5)}>
        <EqSplit x={100} y={440} size={sz} parts={[[T`\left\lfloor 11 \div 3 \right\rfloor + \left\lfloor 11 \div 9 \right\rfloor`, A(4, 0.1)], [T`= 3 + 1`, A(4, 0.42)], [T`= 4`, A(4, 0.7)]]} />
        <Chip x={100} y={560} start={A(4, 0.8)} color={RED} size={52}>✗ four 3s: not enough</Chip>
      </Win>
      <Ring n={11} start={A(4, 0.1)} end={A(5)} pos={mini} w={68} />
      <Win from={A(5)} to={A(6)}>
        <EqSplit x={100} y={440} size={sz} parts={[[T`\left\lfloor 12 \div 3 \right\rfloor + \left\lfloor 12 \div 9 \right\rfloor`, A(5, 0.1)], [T`= 4 + 1`, A(5, 0.42)], [T`= 5`, A(5, 0.7)]]} />
        <Chip x={100} y={560} start={A(5, 0.78)} color={OK} size={52}>✓ five 3s: just enough</Chip>
      </Win>
      <Ring n={12} start={A(5, 0.1)} end={A(6)} color={GRN} pos={mini} w={68} />
      <Win from={a6} to={a7}>
        <Chip x={100} y={440} start={A(6, 0.55)} color={RED} size={64}>1 to 11 fail</Chip>
        <EqSplit x={600} y={430} size={72} parts={[[T`11 \text{ values}`, A(6, 0.8)]]} color={RED} />
      </Win>
      <Win from={a7} to={A(8)}>
        <EqSplit x={100} y={440} size={96} parts={[[T`30 - 11 =`, A(7, 0.2)], [T`19`, A(7, 0.6)]]} lastColor={OK} />
      </Win>
      <Win from={A(8)}>
        <EqSplit x={100} y={440} size={80} parts={[[T`11 \text{ fail}`, A(8, 0.55)], [T`< 19 \text{ pass}`, A(8, 0.7)]]} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; voiced: [number, number][]; head: string; children?: React.ReactNode }> = ({ x, y, w, h, start, voiced, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = voiced.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (on ? 1 : 0.45), padding: '10px 32px' }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{head}</div>
      {children}
    </div>
  );
};
const Row: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div style={{ position: 'absolute', left: 32, top: y }}>{children}</div>
);
const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const v = (i: number, j = i) => [A(i), A(j + 1)] as [number, number];
  const end = scene.frames;
  return (
    <>
      <TrapCard x={60} y={150} w={760} h={640} start={A(0, 0.3)} voiced={[[A(0), A(2)]]} head="A · 15">
        <Row y={90}><EqSplit x={0} y={0} size={60} parts={[[T`9 \to \text{1 bead}`, A(0, 0.4)]]} color={RED} /></Row>
        <Row y={190}><EqSplit x={0} y={0} size={60} parts={[[T`\text{fifth bead at } 15`, A(1, 0.1)]]} /></Row>
        <Row y={290}><EqSplit x={0} y={0} size={60} parts={[[T`30 - 15 = 15`, A(1, 0.3)]]} /></Row>
        <Chip x={32} y={380} start={A(0, 0.75)} color={RED} size={48}>+ 1 missing</Chip>
        <Row y={470}><EqSplit x={0} y={0} size={60} parts={[[T`9 = 3 \times 3 \to \text{2 beads}`, A(1, 0.78)]]} lastColor={GRN} /></Row>
      </TrapCard>
      <TrapCard x={860} y={150} w={1000} h={180} start={A(2, 0.15)} voiced={[v(2)]} head="B · 18">
        <Row y={74}><EqSplit x={0} y={0} size={60} parts={[[T`12 \text{ to } 29`, A(2, 0.45)]]} /></Row>
        <Label x={440} y={86} center={false} start={A(2, 0.65)} color={RED} size={48}>30 left out</Label>
      </TrapCard>
      <TrapCard x={860} y={350} w={1000} h={180} start={A(3, 0.1)} voiced={[v(3)]} head="D · 20">
        <Row y={74}><EqSplit x={0} y={0} size={60} parts={[[T`11 \text{ to } 30`, A(3, 0.3)]]} /></Row>
        <Label x={440} y={86} center={false} start={A(3, 0.55)} color={RED} size={48}>11! has only four 3s</Label>
      </TrapCard>
      <TrapCard x={860} y={550} w={1000} h={280} start={A(4, 0.15)} voiced={[v(4, 5)]} head="E · 26">
        <Row y={92}><EqSplit x={0} y={0} size={60} parts={[[T`5 \text{ to } 30`, A(4, 0.45)]]} /></Row>
        <Row y={172}><EqSplit x={0} y={0} size={60} parts={[[T`5! = 120 = 3 \times 40`, A(5, 0.25)]]} /></Row>
        <Label x={500} y={98} center={false} start={A(5, 0.6)} color={RED} size={48}>only one 3</Label>
      </TrapCard>
      <div data-e={end} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; y?: number; m1?: number; m2?: number }> = ({ w, sz, y = 150, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const hl = (on: number, color: string, ch: React.ReactNode) => (on >= INF ? <span>{ch}</span> : <Hl on={on} color={color}>{ch}</Hl>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      For how many positive integers <Tex tex="n" size={sz} /> {hl(m1, VSOFT, <>from <Tex tex={T`1`} size={sz} /> to <Tex tex={T`40`} size={sz} /></>)} is {hl(m2, GSOFT, <><Tex tex={T`n!`} size={sz} /> divisible by <Tex tex={T`2^8`} size={sz} /></>)}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={500} start={0} color={GRN} size={64}>Your turn!</Chip>
    <VCard w={1330} sz={52} m1={at(scene, 0, 0.7)} m2={at(scene, 1, 0.2)} />
    <EqSplit x={60} y={640} size={80} parts={[[T`n = 1, 2, \ldots, 40`, at(scene, 0, 0.75)]]} end={at(scene, 1)} />
    <EqSplit x={60} y={640} size={80} parts={[[T`n! \div 2^8`, at(scene, 1, 0.3)], [T`\text{no remainder?}`, at(scene, 1, 0.5)]]} />
    <Meter n={8} h={520} y={220} fills={[]} text="2s" empty color={VIO} label={<Tex tex={T`2^8`} size={56} />} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1240} sz={52} y={290} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const L3 = A(3), L4 = A(4);
  const end = L4 + scene.lines[4].frames - 8;
  const litT: Record<number, number> = {
    1: A(0, 0.05), 2: A(0, 0.2), 3: A(0, 0.4), 4: A(0, 0.5), 5: A(0, 0.6), 6: A(0, 0.72), 7: A(1, 0.02), 8: A(1, 0.1), 9: A(2, 0.02), 10: A(2, 0.5),
  };
  const coins: [number, number][] = [[2, A(0, 0.25)], [4, A(0, 0.5)], [4, A(0, 0.5) + 10], [6, A(0, 0.78)], [8, A(1, 0.4)], [8, A(1, 0.4) + 8], [8, A(1, 0.4) + 16], [10, A(2, 0.58)]];
  const fills = coins.map(([, s]) => s + 18);
  const mark = (n: number) => Math.min(...coins.filter(([m]) => m === n).map(([, s]) => s));
  const paint = (n: number, ff: number): Paint | undefined => {
    if (ff < litT[n]) return { op: 0 };
    if (n % 2 === 0 && ff >= mark(n)) return { bg: VSOFT, bd: VIO };
    return undefined;
  };
  return (
    <>
      <Tiles ns={Array.from({ length: 10 }, (_, i) => i + 1)} pos={gpos} w={96} lit={(n) => litT[n]} paint={paint} />
      <Meter n={8} h={520} y={220} fills={fills} text="2s" label={<Tex tex={T`2^8`} size={56} />} glow={[fills[7], fills[7] + 70]} />
      {coins.map(([n, s], i) => <Coin key={i} from={gcen(n)} to={slotCenter(8, i, 520, MX, 220)} start={s} size={52} label="2" />)}
      <EqSplit x={60} y={470} size={72} end={A(1)} parts={[[T`2: +1`, A(0, 0.25)], [T`\quad 4: +2`, A(0, 0.55)], [T`\quad 6: +1`, A(0, 0.8)]]} />
      <EqSplit x={60} y={470} size={72} end={A(2)} parts={[[T`8 = 2 \times 2 \times 2: +3`, A(1, 0.3)]]} />
      <EqSplit x={60} y={470} size={72} end={L3} parts={[[T`9: +0`, A(2, 0.1)], [T`\quad 10: +1`, A(2, 0.55)]]} lastColor={VIO} />
      <EqSplit x={60} y={470} size={72} end={L4} parts={[[T`n = 10 \text{ to } 40`, A(3, 0.1)]]} />
      <EqSplit x={60} y={590} size={72} end={L4} parts={[[T`40 - 10 + 1 =`, A(3, 0.45)], [T`?`, A(3, 0.9)]]} lastColor={VIO} />
      <Win from={L4}>
        <div style={{ position: 'absolute', left: 60, top: 470, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22 }}>
          <Tex tex={T`40 - 10 + 1 =`} size={80} />
          <span style={{ fontSize: 120, fontWeight: 900, color: OK, transform: `scale(${pop(f, L4)})`, display: 'inline-block' }}>31</span>
        </div>
        <Confetti x={600} y={540} start={L4} seed={31} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const L2 = A(2);
  const lit = (n: number) => (n < 12 ? INF : -100);
  const paint = (n: number, f: number): Paint | undefined => (n >= 12 && f >= A(1, 0.1) ? { bg: GSOFT, bd: GRN } : n === 12 && f >= A(0, 0.4) ? { bg: VSOFT, bd: VIO } : undefined);
  return (
    <>
      <Win from={0} to={L2}>
        <Tiles lit={lit} paint={paint} />
        <Meter n={5} fills={[-100, -100, -100, -100, -100]} text="3s" label={<Tex tex={T`3^5`} size={56} />} />
        <Ring n={12} start={A(0, 0.4)} color={VIO} />
        <Chip x={tposMain(12).x + 40} y={tposMain(12).y - 100} center start={A(0, 0.45)} color={VIO} size={48}>first full</Chip>
        <Ring n={30} start={A(1, 0.55)} color={GRN} />
        <Chip x={tposMain(30).x + 40} y={tposMain(30).y + 100} center start={A(1, 0.55)} color={GRN} size={48}>last</Chip>
        <Label x={100} y={600} center={false} start={A(1, 0.2)} color={GRN} size={56}>from there to the end: both ends count</Label>
        <EqSplit x={100} y={700} size={72} parts={[[T`\text{last} - \text{first} + 1`, A(1, 0.6)]]} color={VIO} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grow': Grow,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): factorial tiles in a row and a gate marked "÷ 3⁵". No highlight, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', <span key="u" style={{ color: RED }}>Passes?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', gap: 10 }}>
        {['1!', '2!', '3!', '…', '30!'].map((t) => (
          <div key={t} style={{ minWidth: 100, height: 100, padding: '0 10px', boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: '5px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.ink, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>{t}</div>
        ))}
      </div>
      <div style={{ fontSize: 80, color: VIO, fontWeight: 900, lineHeight: 1 }}>↓</div>
      <div style={{ borderRadius: 28, border: `9px solid ${VIO}`, background: '#fff', padding: '16px 56px' }}>
        <Tex tex={T`\div\, 3^5`} size={110} color={VIO} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
