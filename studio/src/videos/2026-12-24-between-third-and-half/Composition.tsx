import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-between-third-and-half';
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
const GREY = '#8d9ab3';

const fr = (a: number | string, b: number | string) => T`\dfrac{${a}}{${b}}`;
const lineEnd = (s: Scene, i: number) => at(s, i, 0.92);

// ---------- building blocks ----------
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// compact stacked fraction: digits stay at `size` and the whole thing fits ~2.1x size
const SFr: React.FC<{ a: number | string; b: number | string; size: number; color: string }> = ({ a, b, size, color }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: size, fontWeight: 800, lineHeight: 0.98, color }}>
    <div>{a}</div>
    <div style={{ width: '100%', minWidth: size * 0.9, height: Math.max(3, size / 14), background: color, borderRadius: 2 }} />
    <div>{b}</div>
  </div>
);

// ---------- a fraction cell ----------
type Tone = 'plain' | 'ok' | 'grey' | 'dash' | 'amber';
const TONES: Record<Tone, { bd: string; bg: string; fg: string; op: number; dash?: boolean }> = {
  plain: { bd: '#cfd4e2', bg: '#fff', fg: C.ink, op: 1 },
  ok: { bd: OK, bg: 'rgba(33,196,93,0.14)', fg: C.ink, op: 1 },
  grey: { bd: '#cfd4e2', bg: '#eceff5', fg: GREY, op: 0.6 },
  dash: { bd: RED, bg: '#fff', fg: RED, op: 1, dash: true },
  amber: { bd: AMB, bg: 'rgba(245,159,10,0.16)', fg: C.ink, op: 1 },
};
const Fx: React.FC<{ x: number; y: number; a: number | string; b: number | string; start: number; tone?: Tone; to?: Tone; toAt?: number; w?: number; h?: number; end?: number; strike?: number; size?: number; txt?: string }> = ({
  x, y, a, b, start, tone = 'plain', to, toAt = INF, w = 92, h = 112, end = INF, strike, size = 56, txt,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = TONES[to && f >= toAt ? to : tone];
  const s = Math.min(1, pop(f, start));
  return (
    <>
      <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', background: k.bg, border: `5px ${k.dash ? 'dashed' : 'solid'} ${k.bd}`, opacity: k.op * ease(f, start, 6), transform: `scale(${s})`, boxShadow: k.op === 1 ? '0 3px 10px rgba(30,40,80,0.08)' : 'none' }}>
        {txt ? <span style={{ fontSize: size, fontWeight: 900, color: k.fg }}>{txt}</span> : <SFr a={a} b={b} size={size} color={k.fg} />}
      </div>
      {strike !== undefined && <Strike x={x - w / 2 - 4} y={y + h / 4} w={w + 8} start={strike} />}
    </>
  );
};

// ---------- the gap bar: two posts and a bar between them ----------
const Post: React.FC<{ fx: [number, number]; x: number; y: number; w: number; h: number; s: number; ring?: number; dim?: boolean }> = ({ fx, x, y, w, h, s, ring = INF, dim = false }) => {
  const f = useCurrentFrame();
  const on = f >= ring;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28 * s, background: '#fff', border: `${Math.max(5, 7 * s)}px solid ${on ? AMB : dim ? '#cfd4e2' : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: on ? `0 0 0 ${10 * s}px ${AMB}55` : '0 4px 14px rgba(30,40,80,0.08)' }}>
      <SFr a={fx[0]} b={fx[1]} size={96 * s} color={dim ? GREY : C.ink} />
    </div>
  );
};
const PW = 190, PH = 250, BAR_W = 1400;
const gapX = (cx: number, s: number) => ({ left: cx - (BAR_W * s) / 2 + (PW * s) / 2, right: cx + (BAR_W * s) / 2 - (PW * s) / 2 });
const GapBar: React.FC<{ cx: number; y: number; s?: number; left?: [number, number]; right?: [number, number]; ring?: number; dim?: boolean; qAt?: number }> = ({
  cx, y, s = 1, left = [1, 3], right = [1, 2], ring = INF, dim = false, qAt = 0,
}) => {
  const f = useCurrentFrame();
  const x0 = cx - (BAR_W * s) / 2;
  const pw = PW * s, ph = PH * s, bh = 120 * s;
  return (
    <>
      <div style={{ position: 'absolute', left: x0 + pw - 8, top: y + (ph - bh) / 2, width: BAR_W * s - 2 * pw + 16, height: bh, borderRadius: bh / 2, background: VT, border: `${Math.max(4, 5 * s)}px dashed ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90 * s, fontWeight: 900, color: VIO, opacity: ease(f, qAt, 8) }}>
        <span style={{ transform: `scale(${0.92 + 0.08 * Math.sin(f / 6)})` }}>?</span>
      </div>
      <Post fx={left} x={x0} y={y} w={pw} h={ph} s={s} ring={ring} dim={dim} />
      <Post fx={right} x={x0 + BAR_W * s - pw} y={y} w={pw} h={ph} s={s} ring={ring} dim={dim} />
    </>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 300, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.55, ...fadeUp(f, 0, 8) }}>
      How many fractions in lowest terms, with {mk(m1, 'denominator 12 or less')}, are {mk(m2, <>greater than <Tex tex={fr(1, 3)} size={sz} /> and less than <Tex tex={fr(1, 2)} size={sz} /></>)}?
    </div>
  );
};
const CH = ['4', '5', '6', '7', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={160} />
    <ChoiceRow x={60} y={520} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <GapBar cx={960} y={300} s={1} qAt={0} />
    <Chip x={960} y={630} center start={at(scene, 0, 0.5)} color={VIO} soft size={64}>how many fit inside?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 1 - 0.4 * k;
  const ring = at(scene, 2, 0.5);
  return (
    <>
      <GapBar cx={960} y={300 - 150 * k} s={s} ring={ring} />
      <QCard x={60} y={320} w={1800} sz={50} m1={at(scene, 1, 0.55)} m2={at(scene, 2, 0.15)} />
      <ChoiceRow x={330} y={640} size={64} start={at(scene, 3, 0)} pulses={[0.02, 0.2, 0.4, 0.6, 0.74].map((t) => at(scene, 3, t))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = 0.8;
  const { left, right } = gapX(960, s);
  const t = at(scene, 1, 0.35);
  return (
    <>
      <GapBar cx={960} y={160} s={s} dim={false} ring={INF} />
      <Chip x={960} y={560} center start={at(scene, 0, 0.3)} color={VIO} soft size={52}>lowest terms = no shared factor bigger than 1</Chip>
      <Label x={left} y={375} size={48} color={GREY} start={t}>not counted</Label>
      <Label x={right} y={375} size={48} color={GREY} start={t + 12}>not counted</Label>
    </>
  );
};

// ---------- solution 1 ----------
const Test: SceneComponent = ({ scene }) => (
  <>
    <Chip x={100} y={170} start={at(scene, 0, 0.5)} color={GRN} size={56}>one denominator at a time</Chip>
    <Eq x={100} y={330} size={64} parts={[[T`\dfrac{\text{top}}{\text{bottom}} < \dfrac12`, at(scene, 1, 0.05)], [T`\Rightarrow\ 2 \times \text{top} < \text{bottom}`, at(scene, 1, 0.45)]]} />
    <Eq x={100} y={530} size={64} parts={[[T`\dfrac{\text{top}}{\text{bottom}} > \dfrac13`, at(scene, 2, 0.05)], [T`\Rightarrow\ 3 \times \text{top} > \text{bottom}`, at(scene, 2, 0.45)]]} />
  </>
);

type RowSpec = { d: number; y: number; start: number; ok: number[]; okAt: number; greyAt: number; x0: number };
const SZ = 48, STEP = 96;
const TRow: React.FC<RowSpec> = ({ d, y, start, ok, okAt, greyAt, x0 }) => (
  <>
    <Chip x={x0 - 110} y={y - 36} center start={start} color={VIO} size={52}>{d}</Chip>
    {Array.from({ length: d - 1 }, (_, i) => i + 1).map((k) => (
      <Fx key={k} x={x0 + (k - 1) * STEP} y={y} a={k} b={d} start={start + k} tone="plain" to={ok.includes(k) ? 'ok' : 'grey'} toAt={ok.includes(k) ? okAt : greyAt} h={118} w={84} size={SZ} />
    ))}
  </>
);

const SolSmall: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = (i: number) => 330 + i * 135;
  const XL = 270, XR = 1170;
  return (
    <>
      <Eq x={60} y={150} size={56} parts={[[T`2 \times \text{top} < \text{bottom}`, 0]]} />
      <Eq x={900} y={150} size={56} parts={[[T`3 \times \text{top} > \text{bottom}`, 0]]} />
      {[2, 3, 4].map((d, i) => <TRow key={d} d={d} y={Y(i)} x0={XL} start={L(0, 0.05 + i * 0.22)} ok={[]} okAt={INF} greyAt={L(0, 0.05 + i * 0.22) + 6} />)}
      <TRow d={5} y={Y(3)} x0={XL} start={L(1, 0.02)} ok={[2]} okAt={L(1, 0.3)} greyAt={L(1, 0.3)} />
      <TRow d={6} y={Y(0)} x0={XR} start={L(2, 0.02)} ok={[]} okAt={INF} greyAt={L(2, 0.3)} />
      <Fx x={XR + STEP} y={Y(0)} a={2} b={6} start={L(2, 0.45)} tone="amber" h={118} w={84} size={SZ} />
      <Fx x={XR + 2 * STEP} y={Y(0)} a={3} b={6} start={L(2, 0.7)} tone="amber" h={118} w={84} size={SZ} />
      <Eq x={XR + 4 * STEP + 52} y={Y(0) - 72} size={52} color={AMB} parts={[[T`2/6 = 1/3`, L(2, 0.5)]]} />
      <Eq x={XR + 4 * STEP + 52} y={Y(0) - 2} size={52} color={AMB} parts={[[T`3/6 = 1/2`, L(2, 0.75)]]} />
      <TRow d={7} y={Y(1)} x0={XR} start={L(3, 0.02)} ok={[3]} okAt={L(3, 0.2)} greyAt={L(3, 0.2)} />
      <TRow d={8} y={Y(2)} x0={XR} start={L(3, 0.5)} ok={[3]} okAt={L(3, 0.75)} greyAt={L(3, 0.75)} />
      <Eq x={700} y={Y(3) - 36} size={60} parts={[[T`2 \times 2 = 4,`, L(1, 0.35)], [T`3 \times 2 = 6,`, L(1, 0.55)], [T`4 < 5 < 6`, L(1, 0.8)]]} lastColor={OK} />
    </>
  );
};

const FOUND: [number, number][] = [[2, 5], [3, 7], [3, 8], [4, 9], [4, 11], [5, 11], [5, 12]];
const SP = (i: number): [number, number] => [1690 + (i % 2) * 125, 250 + Math.floor(i / 2) * 135];
const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = (i: number) => 230 + i * 135;
  const x0 = 260;
  const cx = (k: number) => x0 + (k - 1) * STEP;
  const stripAt = [1, 3, 5, L(0, 0.5), L(2, 0.35), L(2, 0.65), L(3, 0.35)];
  // the flying 4/10: flips to 2/5, lands on the 2/5 already found, struck
  const f0 = L(1, 0.3), f1 = L(1, 0.58), fl = ease(f, f0, f1 - f0);
  const flipped = f >= L(1, 0.44);
  const px = cx(4) + (SP(0)[0] - cx(4)) * fl, py = Y(1) + (SP(0)[1] - Y(1)) * fl;
  return (
    <>
      <Label x={1752} y={140} size={44} color={GREY} start={0}>found so far</Label>
      {FOUND.map(([a, b], i) => <Fx key={i} x={SP(i)[0]} y={SP(i)[1]} a={a} b={b} start={stripAt[i]} tone="ok" h={118} w={90} size={SZ} />)}
      <TRow d={9} y={Y(0)} start={L(0)} ok={[4]} okAt={L(0, 0.3)} greyAt={L(0, 0.3)} x0={x0} />
      <Eq x={cx(8) + 80} y={Y(0) - 35} size={52} color={GREY} end={L(1)} parts={[[T`3/9 = 1/3`, L(0, 0.75)]]} />
      <TRow d={10} y={Y(1)} start={L(1)} ok={[]} okAt={INF} greyAt={L(1, 0.12)} x0={x0} />
      <Fx x={cx(4)} y={Y(1)} a={4} b={10} start={L(1, 0.12)} tone="amber" end={f0} h={118} w={84} size={SZ} />
      {f >= f0 && f < L(1, 0.99) && (
        <>
          <Fx x={px} y={py} a={flipped ? 2 : 4} b={flipped ? 5 : 10} start={f0} tone="amber" h={118} w={90} size={SZ} />
          <Strike x={SP(0)[0] - 48} y={SP(0)[1] + 22} w={96} start={L(1, 0.78)} />
          <Label x={SP(0)[0] - 300} y={SP(0)[1] - 25} size={48} color={RED} start={L(1, 0.78)}>already found!</Label>
        </>
      )}
      <TRow d={11} y={Y(2)} start={L(2)} ok={[4, 5]} okAt={L(2, 0.3)} greyAt={L(2, 0.3)} x0={x0} />
      <TRow d={12} y={Y(3)} start={L(3)} ok={[5]} okAt={L(3, 0.35)} greyAt={L(3, 0.35)} x0={x0} />
      <Fx x={cx(4)} y={Y(3)} a={4} b={12} start={L(3, 0.62)} tone="amber" h={118} w={84} size={SZ} />
      <Fx x={cx(6)} y={Y(3)} a={6} b={12} start={L(3, 0.82)} tone="amber" h={118} w={84} size={SZ} />
      <Eq x={cx(11) + 80} y={Y(3) - 80} size={52} color={AMB} parts={[[T`4/12 = 1/3`, L(3, 0.65)]]} />
      <Eq x={cx(11) + 80} y={Y(3) - 5} size={52} color={AMB} parts={[[T`6/12 = 1/2`, L(3, 0.85)]]} />
      <Eq x={x0 - 60} y={745} size={64} end={L(5, 0.25)} parts={[[T`1+1+1+1+1+2 =`, L(4, 0.25)], [T`?`, L(4, 0.8)]]} />
      <Eq x={x0 - 60} y={735} size={80} parts={[[T`1+1+1+1+1+2 =`, L(5, 0.25)], [T`7`, L(5, 0.3)]]} lastColor={OK} />
      <Confetti x={1100} y={770} start={L(5, 0.3)} seed={5} />
      <Chip x={1500} y={745} center start={L(6, 0.3)} color={OK} size={56}>Choice D ✓</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: a grid, one row per top ----------
type Cell = [number, number, Tone, number, (number | null)?]; // top, bottom, tone, start, strike
const TopGrid: React.FC<{ rows: number; y0: number; x0: number; colW: number; b0: number; rowAt: number[]; ranges: string[]; cells: Cell[]; wall?: { b: number; at: number; label: string; chip?: [number, string, number] }; wallTo?: number }> = ({
  rows, y0, x0, colW, b0, rowAt, ranges, cells, wall,
}) => {
  const f = useCurrentFrame();
  const Y = (t: number) => y0 + (t - 1) * 100;
  const X = (b: number) => x0 + (b - b0) * colW + colW / 2;
  const wx = wall ? x0 + (wall.b - b0 + 1) * colW : 0;
  return (
    <>
      {Array.from({ length: rows }, (_, i) => i + 1).map((t) => (
        <Label key={t} x={60} y={Y(t) - 30} center={false} size={52} color={VIO} start={rowAt[t - 1]}>top {t}</Label>
      ))}
      {Array.from({ length: rows }, (_, i) => i + 1).map((t) => (
        <Eq key={t} x={270} y={Y(t) - 38} size={52} color={GREY} parts={[[ranges[t - 1], rowAt[t - 1] + 4]]} />
      ))}
      {wall && f >= wall.at && (
        <>
          <div style={{ position: 'absolute', left: wx, top: y0 - 60, width: 1860 - wx, height: rows * 100 + 20, background: 'rgba(138,145,160,0.16)', borderLeft: `10px solid ${RED}`, borderRadius: '0 24px 24px 0', opacity: ease(f, wall.at, 10) }} />
          <Label x={(wx + 1860) / 2} y={y0 - 110} size={48} color={RED} start={wall.at}>{wall.label}</Label>
          {wall.chip && <Label x={(wx + 1860) / 2} y={Y(wall.chip[0]) - 30} size={48} color={RED} start={wall.chip[2]}>{wall.chip[1]}</Label>}
        </>
      )}
      {cells.map(([t, b, tone, s, k], i) => (
        <Fx key={i} x={X(b)} y={Y(t)} a={t} b={b} txt={String(b)} start={s} tone={tone} w={colW - 6} h={84} strike={k ?? undefined} />
      ))}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowAt = [L(1, 0.02), L(1, 0.5), L(2, 0.02), L(3, 0.02), L(4, 0.02), L(5, 0.02)];
  const ranges = [T`2 \text{ to } 3`, T`4 \text{ to } 6`, T`6 \text{ to } 9`, T`8 \text{ to } 12`, T`10 \text{ to } 15`, T`12 \text{ to } 18`];
  const cells: Cell[] = [
    [2, 5, 'ok', L(1, 0.8)],
    [3, 7, 'ok', L(2, 0.45)], [3, 8, 'ok', L(2, 0.7)],
    [4, 9, 'ok', L(3, 0.3)], [4, 10, 'amber', L(3, 0.5), L(3, 0.78)], [4, 11, 'ok', L(3, 0.6)],
    [5, 11, 'ok', L(4, 0.62)], [5, 12, 'ok', L(4, 0.82)], [5, 13, 'grey', L(4, 0.3)], [5, 14, 'grey', L(4, 0.3)],
    ...[13, 14, 15, 16, 17].map((b, i): Cell => [6, b, 'grey', L(5, 0.3 + i * 0.05)]),
  ];
  const to = L(7, 0.05);
  return (
    <>
      <Win to={to}>
        <Eq x={60} y={140} size={56} end={L(6)} parts={[[T`2 \times \text{top} < \text{bottom} < 3 \times \text{top}`, L(0, 0.2)]]} />
        <Eq x={60} y={140} size={60} parts={[[T`1 + 2 + 2 + 2 =`, L(6, 0.05)], [T`7`, L(6, 0.7)]]} lastColor={OK} />
        <Label x={730} y={290} center={false} size={48} color={GREY} start={L(1, 0.3)}>none</Label>
        <TopGrid rows={6} y0={290} x0={640} colW={80} b0={3} rowAt={rowAt} ranges={ranges} cells={cells} wall={{ b: 12, at: L(4, 0.5), label: 'stop at 12' }} />
        <Eq x={680} y={555} size={52} color={RED} parts={[[T`4/10 = 2/5`, L(3, 0.78)]]} />
      </Win>
      <Chip x={960} y={470} center start={L(7, 0.4)} color={VIO} soft size={64}>few tops can work</Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ i: number; start: number; letter: string; num: string; children?: React.ReactNode }> = ({ i, start, letter, num, children }) => (
  <>
    <Card x={100 + i * 450} y={160} w={420} h={620} start={start} color={RED} />
    <Label x={310 + i * 450} y={185} size={88} weight={900} start={start}><span style={{ color: GREY, fontSize: 52 }}>{letter} </span>{num}</Label>
    {children}
  </>
);
type MiniState = 'ok' | 'dash' | 'hide';
const Mini: React.FC<{ i: number; start: number; states: MiniState[]; extra?: [number, number, number, number]; t0?: number }> = ({ i, start, states, extra, t0 = 0.05 }) => {
  const gx = (n: number) => 100 + i * 450 + 62 + (n % 4) * 98;
  const gy = (n: number) => 375 + Math.floor(n / 4) * 135;
  return (
    <>
      {FOUND.map(([a, b], n) => states[n] !== 'hide' && (
        <Fx key={n} x={gx(n)} y={gy(n)} a={a} b={b} start={start + Math.round(n * 4) + Math.round(t0 * 100)} tone={states[n] === 'dash' ? 'dash' : 'ok'} w={84} h={118} size={48} />
      ))}
      {extra && <Fx x={gx(extra[3])} y={gy(extra[3])} a={extra[0]} b={extra[1]} start={extra[2]} tone="dash" w={84} h={118} size={48} />}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ok = (n: number): MiniState[] => FOUND.map((_, i) => (i < n ? 'ok' : 'hide'));
  const st = (s: string): MiniState[] => s.split('').map((c) => (c === 'o' ? 'ok' : c === 'd' ? 'dash' : 'hide'));
  return (
    <>
      <TCard i={0} start={L(0, 0.05)} letter="E" num="8">
        <Mini i={0} start={L(0, 0.1)} states={ok(7)} extra={[4, 10, L(0, 0.45), 7]} />
        <Eq x={310} y={625} center size={48} parts={[[T`\dfrac{4}{10} = \dfrac25`, L(0, 0.7)]]} />
      </TCard>
      <TCard i={1} start={L(1, 0.05)} letter="C" num="6">
        <Mini i={1} start={L(1, 0.1)} states={st('oooooho')} extra={[5, 11, L(1, 0.5), 5]} />
        <Label x={760} y={680} size={52} color={RED} start={L(1, 0.6)}>missed one</Label>
      </TCard>
      <TCard i={2} start={L(2, 0.05)} letter="B" num="5">
        <Mini i={2} start={L(2, 0.1)} states={st('ooooodd')} />
        <Label x={1210} y={680} size={52} color={RED} start={L(2, 0.7)}>missed two</Label>
      </TCard>
      <TCard i={3} start={L(3, 0.05)} letter="A" num="4">
        <Mini i={3} start={L(3, 0.1)} states={st('oooohhh')} />
        <Card x={1480} y={450} w={340} h={140} start={L(3, 0.5)} color={GREY} />
        <Label x={1650} y={470} size={44} color={GREY} start={L(3, 0.5)}>11ths, 12ths</Label>
        <Label x={1650} y={525} size={44} color={GREY} start={L(3, 0.5)}>never tried</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <GapBar cx={960} y={300} s={1} left={[1, 4]} right={[1, 2]} qAt={0} />
    <Chip x={960} y={640} center start={at(scene, 0, 0.7)} color={VIO} soft size={48}>lowest terms, denominator 9 or less</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <GapBar cx={640} y={300} s={0.7} left={[1, 4]} right={[1, 2]} qAt={0} />
    <Chip x={640} y={600} center start={0} color={VIO} soft size={48}>lowest terms, denominator 9 or less</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowAt = [L(1, 0.02), L(1, 0.45), L(2, 0.02), L(3, 0.02), L(3, 0.55)];
  const ranges = [T`2 \text{ to } 4`, T`4 \text{ to } 8`, T`6 \text{ to } 12`, T`8 \text{ to } 16`, T`10 \text{ to } 20`];
  const cells: Cell[] = [
    [1, 3, 'ok', L(1, 0.25)],
    [2, 5, 'ok', L(1, 0.6)], [2, 6, 'amber', L(1, 0.7), L(1, 0.85)], [2, 7, 'ok', L(1, 0.9)],
    [3, 7, 'ok', L(2, 0.3)], [3, 8, 'ok', L(2, 0.45)], [3, 9, 'amber', L(2, 0.6), L(2, 0.8)],
    [4, 9, 'ok', L(3, 0.3)],
  ];
  return (
    <>
      <Eq x={60} y={140} size={56} end={L(4)} parts={[[T`2 \times \text{top} < \text{bottom} < 4 \times \text{top}`, L(0, 0.3)]]} />
      <Eq x={60} y={140} size={60} end={L(5, 0.3)} parts={[[T`1 + 2 + 2 + 1 =`, L(4, 0.1)], [T`?`, L(4, 0.6)]]} />
      <Eq x={60} y={140} size={60} parts={[[T`1 + 2 + 2 + 1 =`, L(5, 0.3)], [T`6`, L(5, 0.3)]]} lastColor={OK} />
      <TopGrid rows={5} y0={290} x0={520} colW={110} b0={3} rowAt={rowAt} ranges={ranges} cells={cells} wall={{ b: 9, at: L(3, 0.6), label: 'stop at 9', chip: [5, 'at least 11', L(3, 0.75)] }} />
      <Eq x={480} y={362} size={48} color={RED} parts={[[T`2/6 = 1/3`, L(1, 0.85)]]} />
      <Eq x={560} y={462} size={48} color={RED} parts={[[T`3/9 = 1/3`, L(2, 0.8)]]} />
      <Badge x={1660} y={470} value="6" sub="fractions" start={L(5, 0.3)} />
      <Confetti x={1660} y={490} start={L(5, 0.3)} seed={11} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={200} w={1600} h={190} start={at(scene, 0, 0.2)} color={GRN} />
    <Label x={960} y={250} size={72} weight={900} start={at(scene, 0, 0.25)}>fix one number, list the other</Label>
    <Card x={160} y={450} w={1600} h={190} start={at(scene, 1, 0.2)} color={VIO} />
    <Label x={960} y={500} size={72} weight={900} start={at(scene, 1, 0.25)}>still simplifies? skip it</Label>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': Test,
  'sol1-small': SolSmall,
  'sol1-big': SolBig,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the empty gap bar, posts 1/3 and 1/2, one "?". No fraction inside, no number of fits.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What Fits', <span key="u" style={{ color: RED }}>Here?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <div style={{ width: 640, height: 150, borderRadius: 75, background: VT, border: `8px dashed ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: VIO }}>?</div>
      <div style={{ display: 'flex', gap: 200 }}>
        {[fr(1, 3), fr(1, 2)].map((t, i) => (
          <div key={i} style={{ width: 210, height: 300, borderRadius: 32, background: '#fff', border: `8px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
            <Tex tex={t} size={100} />
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
