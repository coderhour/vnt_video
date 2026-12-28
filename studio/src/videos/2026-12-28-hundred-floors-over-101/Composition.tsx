import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-hundred-floors-over-101';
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
const GREY = '#c9cdd8';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). `skip` = k-th word of the phrase, `nth` = n-th match. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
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
type Part = [string | React.ReactNode, number];
const Tx: React.FC<{ t: string | React.ReactNode; size: number; color?: string }> = ({ t, size, color }) => (typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : <>{t}</>);

/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          <Tx t={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

/** A fraction whose numerator parts and denominator appear on their own frames. `lead` parts sit left of the bar. */
const Frac: React.FC<{ x: number; y: number; num: Part[]; den: Part; lead?: Part[]; size?: number; center?: boolean; end?: number; color?: string }> = ({
  x, y, num, den, lead = [], size = 64, center = false, end = INF, color = C.ink,
}) => {
  const f = useCurrentFrame();
  const t0 = Math.min(...[...lead, ...num].map((p) => p[1]));
  if (f < t0 || f >= end) return null;
  const sp = (p: Part, i: number) => (
    <span key={i} style={{ display: 'inline-block', opacity: ease(f, p[1], 8), transform: `translateY(${(1 - ease(f, p[1], 10)) * 12}px)`, fontWeight: 800 }}>
      <Tx t={p[0]} size={size} color={color} />
    </span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {lead.map(sp)}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>{num.map(sp)}</div>
        <div style={{ height: 6, borderRadius: 3, background: C.ink, margin: '6px 0', opacity: ease(f, num[0][1], 8) }} />
        <div style={{ display: 'flex', justifyContent: 'center' }}>{sp(den, 99)}</div>
      </div>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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
    <div style={{ position: 'absolute', left: x - 140, top: y - 120, width: 280, height: 240, borderRadius: 120, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the prompt card and the choice row ----------
const FL = (n: string, d: string) => T`\left\lfloor\dfrac{${n}^2}{${d}}\right\rfloor`;
const Hl: React.FC<{ win?: [number, number]; children: React.ReactNode }> = ({ win, children }) => {
  const f = useCurrentFrame();
  const on = !!win && f >= win[0] && f < win[1];
  return <span style={{ display: 'inline-block', padding: '0 10px', borderRadius: 18, background: on ? 'rgba(123,97,255,0.18)' : 'transparent', boxShadow: on ? `0 0 0 4px ${VIO}` : '0 0 0 4px transparent' }}>{children}</span>;
};
type Hls = { t1?: [number, number]; t2?: [number, number]; t3?: [number, number]; dots?: [number, number]; t100?: [number, number]; plus?: [number, number] };
const SumRow: React.FC<{ size: number; d: string; last: string; hl?: Hls; tail?: string }> = ({ size, d, last, hl = {}, tail }) => {
  const f = useCurrentFrame();
  const pl = hl.plus && f >= hl.plus[0] && f < hl.plus[1];
  const plus = <span style={{ margin: '0 8px' }}><Tex tex="+" size={size} color={pl ? AMB : C.ink} /></span>;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
      <Hl win={hl.t1}><Tex tex={FL('1', d)} size={size} /></Hl>{plus}
      <Hl win={hl.t2}><Tex tex={FL('2', d)} size={size} /></Hl>{plus}
      <Hl win={hl.t3}><Tex tex={FL('3', d)} size={size} /></Hl>{plus}
      <Hl win={hl.dots}><Tex tex={T`\cdots`} size={size} /></Hl>{plus}
      <Hl win={hl.t100}><Tex tex={FL(last, d)} size={size} /></Hl>
      {tail && <span style={{ marginLeft: 10 }}><Tex tex={tail} size={size} /></span>}
    </span>
  );
};
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; hl?: Hls }> = ({ x = 60, y, w, sz, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px 18px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <span>What is</span>
        <SumRow size={Math.max(56, Math.round(sz * 1.1))} d="101" last="100" hl={hl} tail="?" />
      </div>
      <div>(Here <Tex tex={T`\lfloor y\rfloor`} size={sz} /> is the greatest integer less than or equal to <Tex tex="y" size={sz} />.)</div>
    </div>
  );
};
const CHOICES = ['3250', '3299', '3300', '3325', '3350'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {'ABCDE'[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
/** Amber crumbs (the rounded-off parts) falling from the fractions into the tray. Deterministic positions. */
const CRUMBS = Array.from({ length: 26 }, (_, i) => {
  let x = 240 + ((i * 379) % 1440);
  if (x > 700 && x < 1220) x = x < 960 ? 620 - (i % 3) * 40 : 1300 + (i % 3) * 40;
  return { x, land: 672 - (i % 3) * 22 };
});
const Crumbs: React.FC<{ start: number; y0: number }> = ({ start, y0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CRUMBS.map((c, i) => {
        const t0 = start + i * 4;
        if (f < t0) return null;
        const p = Math.min(1, Math.max(0, (f - t0) / 24));
        return <div key={i} style={{ position: 'absolute', left: c.x - 12, top: y0 + (c.land - y0) * p * p - 12, width: 24, height: 24, borderRadius: 8, background: AMB, transform: `rotate(${i * 37}deg)`, opacity: Math.min(1, p * 6) }} />;
      })}
    </>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hundred = wf(scene, 0, 'hundred');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 230, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 10) }}>
       <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={FL('1', '101')} size={72} /><span style={{ margin: '0 10px' }}><Tex tex="+" size={72} /></span>
          <Tex tex={FL('2', '101')} size={72} /><span style={{ margin: '0 10px' }}><Tex tex="+" size={72} /></span>
          <Tex tex={FL('3', '101')} size={72} /><span style={{ margin: '0 10px' }}><Tex tex="+\cdots+" size={72} /></span>
          <Tex tex={FL('100', '101')} size={72} />
        </div>
        <div style={{ height: 30, marginTop: 14, borderLeft: `8px solid ${VIO}`, borderRight: `8px solid ${VIO}`, borderBottom: `8px solid ${VIO}`, borderRadius: '0 0 18px 18px', width: `${ease(f, hundred, 16) * 100}%`, alignSelf: 'center' }} />
       </div>
      </div>
      <Label x={960} y={505} start={hundred} size={64} weight={900} color={VIO}>100 fractions</Label>
      <div style={{ position: 'absolute', left: 240, top: 700, width: 1440, height: 96, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${AMB}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: AMB, ...fadeUp(f, 6, 10) }}>?</div>
      <Crumbs start={wf(scene, 0, 'round')} y0={400} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'three thousand two hundred'), wf(scene, 3, 'three thousand two hundred', 0, 1), wf(scene, 4, 'three thousand three hundred'), wf(scene, 4, 'three thousand three hundred', 0, 1), wf(scene, 5, 'fifty')];
  const L3 = at(scene, 2);
  const hl: Hls = {
    t1: [wf(scene, 1, 'take'), L3],
    t2: [wf(scene, 2, 'two'), wf(scene, 2, 'three')],
    t3: [wf(scene, 2, 'three'), wf(scene, 2, 'all')],
    dots: [wf(scene, 2, 'all'), wf(scene, 2, 'one hundred')],
    t100: [wf(scene, 2, 'one hundred'), wf(scene, 2, 'then')],
    plus: [wf(scene, 2, 'then'), at(scene, 3)],
  };
  return (
    <>
      <QCard y={250} w={1800} sz={54} hl={hl} />
      <ChoiceRow x={80} y={600} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 200, x1 = 1000, y = 760;
  const px = (v: number) => x0 + (v - 24) * (x1 - x0);
  const t24 = wf(scene, 1, 'twenty-four'), t25 = wf(scene, 1, 'twenty-five');
  const dot = t25 + 8;
  return (
    <>
      <QCard y={110} w={1800} sz={48} />
      <ChoiceRow x={60} y={395} size={50} pulses={[0, 1, 2, 3, 4].map((i) => wf(scene, 2, 'close') + i * 3)} />
      <EqSplit x={100} y={520} size={64} parts={[[T`\dfrac{50^2}{101}`, wf(scene, 1, 'fifty')], [T`= \dfrac{2500}{101}`, wf(scene, 1, 'is')]]} />
      <Win from={t24 - 20}>
        <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * ease(f, t24 - 20, 22), height: 8, borderRadius: 4, background: MET }} />
        {[24, 25].map((v, i) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: px(v) - 2, top: y - 16, width: 4, height: 32, borderRadius: 2, background: MET }} />
            <div style={{ position: 'absolute', left: px(v) - 60, top: y + 24, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, i ? t25 : t24, 8) }}>{v}</div>
          </div>
        ))}
        {f >= dot && <div style={{ position: 'absolute', left: px(24.75) - 20, top: y - 20, width: 40, height: 40, borderRadius: 20, background: VIO, transform: `scale(${pop(f, dot)})`, boxShadow: '0 4px 12px rgba(123,97,255,0.4)' }} />}
      </Win>
      <EqSplit x={1100} y={540} size={64} lastColor={OK} parts={[[T`\left\lfloor\dfrac{2500}{101}\right\rfloor =`, at(scene, 2)], [T`24`, wf(scene, 2, 'twenty-four')]]} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene }) => (
  <>
    <QCard y={110} w={1620} sz={48} />
    <ChoiceRow x={40} y={400} size={48} />
    {/* scaled so the ring stays clear of the two-line caption */}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.84)', transformOrigin: '1640px 390px' }}>
      <Countdown scene={scene} seconds={5} x={1640} y={640} tick={TICK} />
    </div>
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} />;

// ---------- solution 1: split ----------
const PURPLE_SOFT = 'rgba(123,97,255,0.16)';
type PlanT = { sum: number; sq: number; minus: number; rem: number; den: number };
const Plan: React.FC<{ y: number; t: PlanT; sqVal?: number }> = ({ y, t, sqVal = INF }) => {
  const f = useCurrentFrame();
  const o = (s: number) => ({ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` });
  const box = (c: string): React.CSSProperties => ({ border: `5px solid ${c}`, borderRadius: 24, background: '#fff', padding: '6px 24px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' });
  return (
    <div style={{ position: 'absolute', left: 960, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 56, fontWeight: 900, ...o(t.sum) }}>sum =</span>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, justifyContent: 'center' }}>
          <span style={{ ...box(VIO), ...o(t.sq) }}>{f >= sqVal ? <Tex tex="338350" size={52} /> : 'all the squares'}</span>
          <span style={{ fontSize: 60, fontWeight: 900, ...o(t.minus) }}>−</span>
          <span style={{ ...box(AMB), ...o(t.rem) }}>all the remainders</span>
        </div>
        <div style={{ height: 6, borderRadius: 3, background: C.ink, margin: '8px 0', opacity: ease(f, t.den - 14, 8) }} />
        <div style={{ textAlign: 'center', ...o(t.den) }}><Tex tex="101" size={60} /></div>
      </div>
    </div>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const bw = 1600, bx = 160, by = 470, bh = 100;
  const whole = (808 / 900) * bw;
  const eight = wf(scene, 1, 'eight'), oneOhOne = wf(scene, 1, 'one hundred one'), nn = wf(scene, 1, 'ninety-two');
  return (
    <>
      <Chip x={960} y={150} center start={wf(scene, 0, 'rounding')} end={L4} color={VIO} soft size={56}>Rounding down = throwing away a remainder</Chip>
      <Win from={L2} to={L4}>
        <EqSplit x={160} y={265} size={64} parts={[[T`30^2 =`, wf(scene, 1, 'thirty')], [T`900`, wf(scene, 1, 'nine hundred')]]} />
        <EqSplit x={160} y={350} size={64} parts={[[T`900 =`, wf(scene, 1, "that's")], [T`8 \times 101`, eight], [T`+\, 92`, nn]]} gap={12} />
        {f >= eight && (
          <div style={{ position: 'absolute', left: bx, top: by, width: whole * ease(f, eight, 16), height: bh, borderRadius: '20px 0 0 20px', background: VIO, overflow: 'hidden', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
            <span>8 </span><span style={{ opacity: ease(f, oneOhOne, 8) }}>&nbsp;× 101</span>
          </div>
        )}
        {f >= nn && (
          <div style={{ position: 'absolute', left: bx + whole, top: by, width: (bw - whole) * ease(f, nn, 14), height: bh, borderRadius: '0 20px 20px 0', background: AMB, overflow: 'hidden', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>92</div>
        )}
        <Label x={bx + whole / 2} y={by + bh + 12} start={oneOhOne + 10} size={50} color={VIO}>whole part</Label>
        <Label x={bx + whole + (bw - whole) / 2} y={by + bh + 12} start={wf(scene, 1, 'left') } size={50} color={AMB}>left over</Label>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={160} y={640} size={64} parts={[[T`\left\lfloor\dfrac{900}{101}\right\rfloor =`, wf(scene, 2, 'term')], [T`8`, wf(scene, 2, 'eight')]]} lastColor={OK} />
        <EqSplit x={1100} y={650} size={64} parts={[[T`\dfrac{900 - 92}{101}`, wf(scene, 2, 'nine hundred')], [T`= 8`, wf(scene, 2, 'over')]]} lastColor={OK} />
      </Win>
      <Plan y={280} t={{ sum: wf(scene, 3, 'sum'), sq: wf(scene, 3, 'all the squares'), minus: wf(scene, 3, 'minus'), rem: wf(scene, 3, 'all the remainders'), den: wf(scene, 3, 'one hundred one') }} />
    </>
  );
};

const Squares: SceneComponent = ({ scene }) => {
  const sqv = wf(scene, 1, 'fifty') + 14;
  return (
    <>
      <Plan y={140} sqVal={sqv} t={{ sum: 0, sq: 0, minus: 0, rem: 0, den: 0 }} />
      <EqSplit x={100} y={440} size={60} parts={[[T`1^2 + 2^2 + \cdots + 100^2 =`, wf(scene, 0, 'formula')]]} />
      <Frac x={830} y={400} size={60} center={false}
        num={[[T`100`, wf(scene, 0, 'one hundred')], [T`\times\, 101`, wf(scene, 0, 'one hundred one')], [T`\times\, 201`, wf(scene, 0, 'two hundred one')]]}
        den={[T`6`, wf(scene, 0, 'six')]} />
      <EqSplit x={100} y={620} size={72} parts={[[T`= 338350`, sqv]]} lastColor={VIO} />
      <EqSplit x={100} y={740} size={72} parts={[[T`338350 =`, wf(scene, 1, 'exactly')], [T`101 \mathbin{\times}`, wf(scene, 1, 'one hundred one')], [T`3350`, wf(scene, 1, 'three thousand three hundred fifty') + 12]]} gap={12} />
    </>
  );
};

// ---------- solution 1: mirror ----------
const TW = 130, TH = 100, TG = 14;
const MT: [string, number][] = [['1', 0], ['2', 1], ['3', 2], ['⋯', 3], ['50', 4], ['51', 5], ['⋯', 6], ['99', 7], ['100', 8]];
const TX0 = (1920 - (9 * TW + 8 * TG + 50)) / 2;
const tileX = (i: number) => TX0 + i * (TW + TG) + (i >= 5 ? 50 : 0);
const TY = 520;
const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const tiles0 = wf(scene, 0, 'pair');
  const a1 = wf(scene, 0, 'one with'), a2 = wf(scene, 0, 'two');
  const arc = (i: number, j: number, peak: number, start: number, color: string) => {
    const x1 = tileX(i) + TW / 2, x2 = tileX(j) + TW / 2;
    const cy = 2 * peak - TY;
    return (
      <path key={`${i}-${j}`} d={`M ${x1} ${TY} Q ${(x1 + x2) / 2} ${cy} ${x2} ${TY}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1}
        strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 24)} opacity={f >= start ? 1 : 0} />
    );
  };
  return (
    <>
      {MT.map(([t, i]) => {
        const right = i >= 5;
        const op = ease(f, tiles0 + i * 2, 8);
        const grey = right && f >= wf(scene, 2, 'one');
        const hot = !right && f >= wf(scene, 2, 'one') && t !== '⋯';
        return (
          <div key={i} style={{ position: 'absolute', left: tileX(i), top: TY, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: t === '⋯' ? 64 : 56, fontWeight: 900,
            background: grey ? '#eceef3' : '#fff', color: grey ? GREY : C.ink, border: `6px solid ${hot ? GRN : grey ? '#e3e6ee' : C.line}`, opacity: op, boxShadow: '0 4px 12px rgba(30,40,80,0.08)' }}>{t}</div>
        );
      })}
      <div style={{ position: 'absolute', left: tileX(5) - 32, top: TY - 6, width: 6, height: TH + 12, borderRadius: 3, background: MET, opacity: ease(f, tiles0 + 10, 8) }} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L3 - 4, 8) }}>
        {arc(0, 8, 290, a1, VIO)}
        {arc(1, 7, 390, a2, AMB)}
      </svg>
      <Win from={wf(scene, 1, 'their')} to={L3}>
        <Label x={960} y={650} start={wf(scene, 1, 'their')} size={56} color={VIO}>same remainder</Label>
      </Win>
      <EqSplit x={960} y={740} center size={60} end={L3} parts={[[T`(101 - k)^2 - k^2`, wf(scene, 1, 'their')], [T`= 101 \times (101 - 2k)`, wf(scene, 1, 'multiple') + 10]]} />
      <Label x={tileX(7) + 40} y={380} start={wf(scene, 2, 'double')} size={84} weight={900} color={AMB}>× 2</Label>
      <Label x={tileX(2)} y={380} start={wf(scene, 2, 'from')} size={56} weight={900} color={GRN} center>1 to 50</Label>
    </>
  );
};

// ---------- solution 1: partners ----------
const partner = (k: number) => { const m = (10 * k) % 101; return m <= 50 ? m : 101 - m; };
const PAIRS: [number, number][] = (() => {
  const seen = new Set<number>(); const out: [number, number][] = [];
  for (let k = 1; k <= 50; k++) { if (seen.has(k)) continue; const p = partner(k); seen.add(k); seen.add(p); out.push([Math.min(k, p), Math.max(k, p)]); }
  return out;
})();
const DX0 = 960, DX1 = 1830, DY = 740;
const dx = (k: number) => DX0 + ((k - 1) / 49) * (DX1 - DX0);

const Partners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const cell = (txt: string, x: number, y: number, s: number, color = C.ink) => (
    <div key={`${x}${y}`} style={{ position: 'absolute', left: x, top: y, width: 220, textAlign: 'center', fontSize: 58, fontWeight: 900, color, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>{txt}</div>
  );
  const rows: { n: string; sq: string; lv: string; t: [number, number, number]; c: string; y: number }[] = [
    { n: '1', sq: '1', lv: '1', t: [wf(scene, 1, 'one'), wf(scene, 1, 'squared') + 14, wf(scene, 1, 'leaves') + 3], c: GRN, y: 330 },
    { n: '10', sq: '100', lv: '100', t: [wf(scene, 1, 'ten'), wf(scene, 1, 'leaves', 0, 1), wf(scene, 1, 'leaves', 0, 1) + 3], c: GRN, y: 410 },
    { n: '2', sq: '4', lv: '4', t: [wf(scene, 2, 'two'), wf(scene, 2, 'four'), wf(scene, 2, 'four') + 4], c: VIO, y: 490 },
    { n: '20', sq: '400', lv: '97', t: [wf(scene, 2, 'twenty'), wf(scene, 2, 'four hundred'), wf(scene, 2, 'ninety-seven')], c: VIO, y: 570 },
  ];
  const arcStart = wf(scene, 7, 'split');
  const t7 = wf(scene, 5, 'seven'), t70 = wf(scene, 5, 'seventy'), t31 = wf(scene, 5, 'thirty-one');
  const t12 = wf(scene, 6, 'twelve'), t120 = wf(scene, 6, 'twenty'), t19 = wf(scene, 6, 'nineteen');
  const tile = (txt: string, x: number, y: number, s: number, c: string, grey = false) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 110, boxSizing: 'border-box', borderRadius: 20, background: grey ? '#eceef3' : '#fff', border: `6px solid ${grey ? '#e3e6ee' : c}`, color: grey ? GREY : C.ink, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8), transform: `scale(${Math.min(1, pop(f, s))})` }}>{txt}</div>
  );
  return (
    <>
      {/* L1-L5: table + equations */}
      <Win from={0} to={L6}>
        <EqSplit x={960} y={140} center size={72} parts={[[T`10^2 =`, wf(scene, 0, 'squared')], [T`100`, wf(scene, 0, 'one hundred')], [T`= 101 - 1`, wf(scene, 0, 'just')]]} />
        <div style={{ position: 'absolute', left: 50, top: 245, width: 880, height: 400, borderRadius: 28, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, at(scene, 1) - 6, 10) }} />
        {['number', 'square', 'leaves'].map((h, i) => (
          <div key={h} style={{ position: 'absolute', left: 50 + i * 280, top: 255, width: 250, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 1) - 6, 10) }}>{h}</div>
        ))}
        {rows.map((r) => (
          <div key={r.n}>
            <div style={{ position: 'absolute', left: 70, top: r.y - 4, width: 840, height: 74, borderRadius: 18, background: r.c === GRN ? 'rgba(12,194,129,0.10)' : PURPLE_SOFT, opacity: ease(f, r.t[0], 8) }} />
            {cell(r.n, 65, r.y, r.t[0], C.ink)}
            {cell(r.sq, 345, r.y, r.t[1], C.ink)}
            {cell(r.lv, 625, r.y, r.t[2], r.c)}
          </div>
        ))}
        <EqSplit x={960} y={310} size={60} lastColor={OK} parts={[[T`1 + 100 =`, wf(scene, 1, 'together') ], [T`101`, wf(scene, 1, 'one hundred one')]]} />
        <EqSplit x={960} y={400} size={60} lastColor={OK} parts={[[T`4 + 97 =`, wf(scene, 2, 'which')], [T`101`, wf(scene, 2, 'one hundred one')]]} />
        <EqSplit x={960} y={520} size={60} parts={[[T`(10k)^2`, wf(scene, 3, 'squared')], [T`= 100 \times k^2`, wf(scene, 3, 'one hundred')]]} />
        <EqSplit x={960} y={610} size={60} gap={8} parts={[[T`100 \times k^2 = 101`, wf(scene, 4, 'one hundred one')], [T`{}\times k^2`, wf(scene, 4, 'times')], [T`{}-{}k^2`, wf(scene, 4, 'minus')]]} />
        <Chip x={960} y={715} start={wf(scene, 4, 'fill')} color={GRN} soft size={50}>the two remainders add to 101</Chip>
      </Win>
      {/* L6: ten times it passes fifty, use the mirror */}
      <Label x={100} y={250} start={wf(scene, 5, 'fifty')} end={L8} size={56} center={false}>10 × it passes 50:</Label>
      <Label x={100} y={330} start={wf(scene, 5, 'mirror')} end={L8} size={56} center={false} color={VIO}>use the mirror</Label>
      <Win from={t7 - 4} to={L8}>
        {tile('7', 100, 450, t7, GRN)}
        <Label x={300} y={470} start={t70} size={64} color={C.muted}>→</Label>
        {tile('70', 360, 450, t70, GRN, true)}
        <Label x={435} y={570} start={t70 + 8} size={48} color={C.muted}>past 50</Label>
        <Label x={590} y={470} start={t31} size={64} color={C.muted}>→</Label>
        <Label x={725} y={570} start={t31} size={48} color={C.muted}>101 − 70</Label>
        {tile('31', 650, 450, t31, VIO)}
      </Win>
      <Win from={t12 - 4} to={L8}>
        {tile('12', 100, 650, t12, VIO)}
        <Label x={300} y={670} start={t120} size={64} color={C.muted}>→</Label>
        {tile('120', 360, 650, t120, VIO, true)}
        <Label x={435} y={770} start={t120 + 8} size={48} color={C.muted}>− 101</Label>
        <Label x={590} y={670} start={t19} size={64} color={C.muted}>→</Label>
        {tile('19', 650, 650, t19, GRN)}
      </Win>
      {/* dots row with partner arcs */}
      <Win from={wf(scene, 5, 'fifty')} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={dx(i + 1)} cy={DY} r={7} fill={MET} />)}
          <path d={`M ${dx(7)} ${DY} Q ${(dx(7) + dx(31)) / 2} ${DY - (dx(31) - dx(7)) * 0.9} ${dx(31)} ${DY}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, t31 + 4, 24)} opacity={f >= t31 + 4 && f < arcStart ? 1 : 0} />
          <path d={`M ${dx(12)} ${DY} Q ${(dx(12) + dx(19)) / 2} ${DY - (dx(19) - dx(12)) * 0.9} ${dx(19)} ${DY}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, t19 + 4, 24)} opacity={f >= t19 + 4 && f < arcStart ? 1 : 0} />
          {PAIRS.map(([a, b], i) => {
            const s = arcStart + i * 2.5;
            const col = `hsl(${(i * 137) % 360} 65% 45%)`;
            return <path key={a} d={`M ${dx(a)} ${DY} Q ${(dx(a) + dx(b)) / 2} ${DY - (dx(b) - dx(a)) * 0.9} ${dx(b)} ${DY}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, s, 14)} opacity={f >= s ? 1 : 0} />;
          })}
        </svg>
        <Label x={DX0} y={DY + 24} start={wf(scene, 5, 'fifty')} size={48} color={C.muted}>1</Label>
        <Label x={DX1} y={DY + 24} start={wf(scene, 5, 'fifty')} size={48} color={C.muted}>50</Label>
      </Win>
      {/* L7, L8: totals */}
      <EqSplit x={100} y={330} size={72} lastColor={OK} parts={[[T`25 \times 101 =`, wf(scene, 7, 'twenty-five')], [T`2525`, wf(scene, 7, 'five hundred') + 14]]} />
      <EqSplit x={100} y={460} size={72} lastColor={OK} parts={[[T`2525 \times 2 =`, wf(scene, 8, 'doubled')], [T`5050`, wf(scene, 8, 'fifty') + 10]]} />
      <Chip x={100} y={600} start={wf(scene, 8, 'remainders')} color={AMB} soft size={52}>all 100 remainders</Chip>
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  const three = wf(scene, 2, 'hundred') + 12;
  return (
    <>
      <Frac x={960} y={150} center size={64}
        num={[[T`338350`, wf(scene, 0, 'fifty')], [T`{}-{}`, wf(scene, 0, 'minus')], [T`5050`, wf(scene, 0, 'fifty', 0, 1)]]}
        den={[T`101`, wf(scene, 0, 'one hundred one')]} />
      <Frac x={960} y={355} center size={64} lead={[[T`=`, wf(scene, 1, "that's")]]}
        num={[[T`333300`, wf(scene, 1, 'thousand') + 14]]}
        den={[T`101`, wf(scene, 1, 'one hundred one')]} />
      <EqSplit x={960} y={575} center size={110} lastColor={OK} parts={[[T`= 3300`, three]]} />
      <ChoiceRow x={80} y={730} size={56} greenAt={wf(scene, 2, 'choice')} start={0} />
      <Confetti x={1500} y={620} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const bx = 160, by = 565, bh = 100, bw = 1600, wh = 1000;
  const lo = wf(scene, 1, 'leftover');
  return (
    <>
      <EqSplit x={960} y={150} center size={60} parts={[[T`\dfrac{1^2}{101} + \dfrac{2^2}{101} + \cdots + \dfrac{100^2}{101}`, wf(scene, 0, 'hundred')], [T`\vphantom{\dfrac{1^2}{101}} = 3350`, wf(scene, 0, 'fifty') + 12]]} />
      <Win from={at(scene, 1)} to={L3}>
        <Label x={960} y={345} start={wf(scene, 1, 'fraction')} size={64} color={C.ink}><Tex tex={T`\dfrac{k^2}{101}`} size={64} /></Label>
        <div style={{ position: 'absolute', left: bx, top: by, width: wh * ease(f, wf(scene, 1, 'fraction'), 16), height: bh, borderRadius: '20px 0 0 20px', background: VIO, overflow: 'hidden', color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>whole part</div>
        {f >= lo && (
          <div style={{ position: 'absolute', left: bx + wh, top: by, width: (bw - wh) * ease(f, lo, 14), height: bh, borderRadius: '0 20px 20px 0', background: AMB, overflow: 'hidden', color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ opacity: ease(f, wf(scene, 1, 'over'), 8) }}><Tex tex={T`r / 101`} size={56} color="#fff" /></span>
          </div>
        )}
        <Label x={bx + wh + (bw - wh) / 2} y={by + bh + 14} start={wf(scene, 1, 'drops')} size={52} color={RED}>dropped</Label>
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={960} y={345} center size={60} parts={[[T`\dfrac{r\vphantom{1}}{101} {}+{}`, wf(scene, 2, 'leftover')], [T`\dfrac{101 - r}{101}`, wf(scene, 2, 'parts')], [T`= 1`, wf(scene, 2, 'one')]]} />
        <EqSplit x={960} y={515} center size={64} parts={[[W('100 parts'), wf(scene, 2, 'hundred')], [W('→ 50 pairs'), wf(scene, 2, 'lose')], [W('→ lose 50'), wf(scene, 2, 'lose') + 4]]} />
      </Win>
      <EqSplit x={960} y={725} center size={72} lastColor={OK} parts={[[T`3350`, wf(scene, 3, 'minus') - 6], [T`{}-{}`, wf(scene, 3, 'minus') - 6], [T`50 =`, wf(scene, 3, 'fifty')], [T`3300`, wf(scene, 3, 'same')]]} />
      <EqSplit x={960} y={605} center size={56} parts={[[W('Leftovers pair up →'), wf(scene, 4, 'leftovers')], [W('average leftover ='), wf(scene, 4, 'average')], [T`1 / 2`, wf(scene, 4, 'one')]]} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CH = 136, GAP = 8, Y0 = 120;
  const cards: { i: number; letter: string; val: string; startF: number; valF: number; eq: Part[]; note: Part[] }[] = [
    { i: 0, letter: 'E', val: '3350', startF: wf(scene, 0, 'choice'), valF: wf(scene, 0, 'fifty'), eq: [[T`338350 / 101 = 3350`, wf(scene, 0, 'forgets')]], note: [[W('no rounding down'), wf(scene, 0, 'round')]] },
    { i: 1, letter: 'D', val: '3325', startF: wf(scene, 1, 'choice'), valF: wf(scene, 1, 'choice') + 6, eq: [[T`(338350 - 2525) / 101 = 3325`, wf(scene, 2, 'only')]], note: [[W('forgot × 2'), wf(scene, 1, 'forgot')]] },
    { i: 2, letter: 'A', val: '3250', startF: wf(scene, 3, 'choice'), valF: wf(scene, 3, 'choice') + 6, eq: [[T`(338350 - 2 \times 5050) / 101 = 3250`, wf(scene, 3, 'took')]], note: [[W('remainders taken twice'), wf(scene, 3, 'twice') - 6]] },
    { i: 3, letter: 'A', val: '3250', startF: at(scene, 4), valF: at(scene, 4) + 6, eq: [[T`3350 - 100 = 3250`, wf(scene, 4, 'knocked')]], note: [[W('a whole 1 off each term'), wf(scene, 4, 'every')]] },
    { i: 4, letter: 'B', val: '3299', startF: wf(scene, 5, 'choice'), valF: wf(scene, 5, 'choice') + 6, eq: [[T`(338350 - 51 \times 101) / 101 = 3299`, wf(scene, 6, 'fifty-one')]], note: [[W('51 pairs'), wf(scene, 6, 'fifty-one') + 6]] },
  ];
  const y = (i: number) => Y0 + i * (CH + GAP);
  return (
    <>
      {cards.map((c) => (
        <div key={c.i}>
          <div style={{ position: 'absolute', left: 60, top: y(c.i), width: 1800, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, c.startF, 8) }} />
          <div style={{ position: 'absolute', left: 96, top: y(c.i) + 34, fontSize: 58, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: ease(f, c.startF, 8) }}>
            {c.letter} <span style={{ opacity: ease(f, c.valF, 8) }}>{c.val}</span>
          </div>
          {f >= c.startF + 14 && <div style={{ position: 'absolute', left: 86, top: y(c.i) + 75, width: 226 * ease(f, c.startF + 14, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
          <EqSplit x={400} y={y(c.i) + 4} size={52} parts={c.eq} gap={12} />
          <Label x={400} y={y(c.i) + 72} start={c.note[0][1]} end={c.i === 3 ? wf(scene, 4, 'but') : INF} size={48} color={RED} center={false}>{c.note[0][0]}</Label>
        </div>
      ))}
      <Label x={400} y={y(3) + 72} start={wf(scene, 4, 'but')} size={48} color={C.ink} center={false}>each term loses less than 1</Label>
      <Label x={1150} y={y(4) + 72} start={wf(scene, 6, 'hundred')} size={48} color={C.ink}>100 remainders = 50 pairs</Label>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x?: number; y: number; size: number; t?: number[] }> = ({ x = 960, y, size, t = [0, 0, 0, 0] }) => (
  <EqSplit x={x} y={y} center size={size} lastColor={VIO} parts={[
    [FL('1', '37'), t[0]], [T`{}+{}`, t[1]], [FL('2', '37'), t[1]], [T`+ \cdots +`, t[1]], [FL('18', '37'), t[2]], [T`= \;?`, t[3]],
  ]} />
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarCard y={300} size={72} t={[wf(scene, 0, 'one'), wf(scene, 0, 'and'), wf(scene, 0, 'eighteen'), wf(scene, 0, 'add')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard y={130} size={64} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);

// tiles 1 to 18 of the variant, with the nine partner pairs of 37
const VX = (k: number) => 180 + 90 * (k - 1);
const VTY = 480, VTW = 80, VTH = 72;
const VPAIRS: [number, number][] = [[1, 6], [2, 12], [3, 18], [4, 13], [5, 7], [8, 11], [9, 17], [10, 14], [15, 16]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const tiles0 = wf(scene, 1, 'stops');
  const arc0 = wf(scene, 1, 'just');
  return (
    <>
      <VarCard x={1000} y={122} size={56} />
      <Win from={0} to={L2}>
        <EqSplit x={100} y={320} size={64} parts={[[T`6^2 =`, wf(scene, 0, 'six')], [T`36`, wf(scene, 0, 'thirty-six')], [T`= 37 - 1`, wf(scene, 0, 'one')]]} />
        <Chip x={100} y={440} start={wf(scene, 0, 'multiplying')} color={GRN} soft size={52}>× 6 finds the partner</Chip>
      </Win>
      {Array.from({ length: 18 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: VX(i + 1), top: VTY, width: VTW, height: VTH, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${C.line}`, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tiles0 + i * 2, 8) }}>{i + 1}</div>
      ))}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {VPAIRS.map(([a, b], i) => {
          const x1 = VX(a) + VTW / 2, x2 = VX(b) + VTW / 2;
          const h = 28 + (x2 - x1) * 0.10;
          const st = arc0 + i * 7;
          return <path key={a} d={`M ${x1} ${VTY} Q ${(x1 + x2) / 2} ${VTY - 2 * h} ${x2} ${VTY}`} fill="none" stroke={`hsl(${(i * 137) % 360} 65% 45%)`} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, st, 14)} opacity={f >= st ? 1 : 0} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: VX(1), top: 565, width: VX(18) + VTW - VX(1), height: 70, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${GREY}`, color: C.muted, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 1, 'mirrors'), 10) }}>tiles 19 to 36: not in this sum</div>
      <EqSplit x={100} y={660} size={60} parts={[[W('remainders:'), wf(scene, 1, 'nine')], [T`9 \times 37`, wf(scene, 1, 'nine')]]} />
      <EqSplit x={800} y={660} size={60} parts={[[T`1^2 + \cdots + 18^2 =`, wf(scene, 2, 'squares')], [T`2109`, wf(scene, 2, 'two thousand one hundred nine') + 14]]} gap={12} />
      <EqSplit x={100} y={745} size={60} parts={[[T`2109 =`, wf(scene, 2, 'which')], [T`57`, wf(scene, 2, 'fifty-seven')], [T`\times\, 37`, wf(scene, 2, 'times')]]} gap={12} />
      <Win from={L4} to={L5}>
        <EqSplit x={800} y={745} size={72} parts={[[T`57 - 9 = \;?`, wf(scene, 3, 'take')]]} />
      </Win>
      <EqSplit x={800} y={735} size={80} lastColor={OK} parts={[[T`57 - 9 = 48`, L5]]} />
      <Confetti x={1560} y={640} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const join = wf(scene, 0, 'fill');
  const bx = 460, by = 560, bh = 100, wa = 380, wb = 620;
  const shift = 220 * (1 - ease(f, join, 18));
  const blk = (x: number, w: number, t: string, s: number, r: string, bg: string) => (
    <div style={{ position: 'absolute', left: x, top: by, width: w, height: bh, borderRadius: r, background: bg, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) }}>{t}</div>
  );
  return (
    <>
      <Label x={960} y={260} start={wf(scene, 0, 'rounding')} size={72} weight={900} color={VIO}>Rounding down drops a remainder.</Label>
      <Label x={960} y={400} start={wf(scene, 0, 'pairs')} size={72} weight={900} color={GRN}>Two remainders fill up the divisor.</Label>
      {blk(bx, wa, 'remainder', wf(scene, 0, 'remainder'), '20px 0 0 20px', AMB)}
      {blk(bx + wa + shift, wb, 'partner', wf(scene, 0, 'pairs'), '0 20px 20px 0', VIO)}
      <Label x={960} y={by + bh + 20} start={wf(scene, 0, 'divisor')} size={56} weight={900} color={C.ink}>divisor</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': Split,
  'sol1-squares': Squares,
  'sol1-mirror': Mirror,
  'sol1-partners': Partners,
  'sol1-answer': Answer1,
  'sol2-parts': Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the sum with falling crumbs. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What', 'Gets', <span key="u" style={{ color: RED }}>Lost?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={FL('1', '101')} size={64} /><span style={{ margin: '0 8px' }}><Tex tex="+" size={64} /></span>
        <Tex tex={FL('2', '101')} size={64} /><span style={{ margin: '0 8px' }}><Tex tex="+" size={64} /></span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={T`\cdots +`} size={64} /><span style={{ marginLeft: 8 }}><Tex tex={FL('100', '101')} size={64} /></span>
      </div>
      <div style={{ position: 'relative', width: 560, height: 150 }}>
        {[[40, 20], [150, 80], [250, 10], [340, 90], [430, 30], [510, 100], [95, 118], [300, 128]].map(([x, y], i) => (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 30, height: 30, borderRadius: 10, background: AMB, transform: `rotate(${i * 37}deg)` }} />
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
