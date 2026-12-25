import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-long-brackets';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // L
const VIO = C.violet; // S
const ORG = C.amber; // the extra 1
const OK = C.green;
const RED = C.red;
const lc = (s = 'L') => T`\textcolor{#0cc281}{${s}}`;
const sc = (s = 'S') => T`\textcolor{#7b61ff}{${s}}`;
const oc = (s = '1') => T`\textcolor{#f59f0a}{${s}}`;
const L_ = lc(), S_ = sc();
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- small building blocks ----------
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** KaTeX at a point, fading in at `start` (and out at `end`). */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- a row of KaTeX terms; terms can be struck out or glow ----------
type Tm = { t: string; from?: number; color?: string; cancel?: number; glow?: number; gcol?: string };
const Terms: React.FC<{ x: number; y: number; items: Tm[]; size?: number; start?: number; end?: number }> = ({ x, y, items, size = 56, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) }}>
      {items.map((it, i) => {
        const o = ease(f, it.from ?? start, 8);
        const cx = it.cancel !== undefined && f >= it.cancel ? ease(f, it.cancel, 10) : 0;
        const g = it.glow !== undefined && f >= it.glow ? 0.5 + 0.5 * Math.sin((f - it.glow) / 6) ** 2 : 0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: o * (1 - 0.65 * cx), padding: '2px 8px', borderRadius: 16, background: g ? `${it.gcol ?? GRN}${Math.round(40 + 50 * g).toString(16)}` : 'transparent', transform: `translateY(${(1 - o) * 12}px)` }}>
            <Tex tex={it.t} size={size} color={it.color ?? C.ink} />
            {cx > 0 && <span style={{ position: 'absolute', left: 0, top: '50%', width: `${cx * 100}%`, height: 8, marginTop: -4, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
          </span>
        );
      })}
    </div>
  );
};
const H = (n: string | number, d: string | number) => T`\dfrac{${n}}{${d}}`;
const hs = (d: number) => H(1, d);
/** `L = 1/2 + 1/3 + ⋯ + 1/n` (+ 1/m …) as terms. */
const sumRow = (label: string, lab: string, last: number[], from = 0, extra: Partial<Tm> = {}): Tm[] => {
  const t: Tm[] = [{ t: label, color: lab, from }, { t: H(1, 2), from }, { t: '+', from }, { t: H(1, 3), from }, { t: '+', from }, { t: T`\cdots`, from }];
  last.forEach((n, k) => { t.push({ t: '+', from }); t.push({ t: hs(n), from, ...(k === last.length - 1 ? extra : {}) }); });
  return t;
};

// ---------- the four bracket cards ----------
type R = { x: number; y: number; w: number; h: number };
type Lay = { r: R[]; ops: { ch: string; x: number; y: number }[]; sz: number };
const mk = (x: number[], y: number[], w: number, h: number, ops: Lay['ops'], sz: number): Lay => ({ r: [0, 1, 2, 3].map((i) => ({ x: x[i % 2 + (i >= 2 ? 0 : 0)], y: y[i >> 1], w, h })), ops, sz });
const BIG: Lay = mk([220, 1040], [170, 430], 660, 180, [{ ch: '×', x: 960, y: 260 }, { ch: '−', x: 960, y: 390 }, { ch: '×', x: 960, y: 520 }], 56);
const PAUSE: Lay = mk([60, 710], [140, 380], 560, 160, [{ ch: '×', x: 665, y: 220 }, { ch: '−', x: 665, y: 340 }, { ch: '×', x: 665, y: 460 }], 48);
const TOP: Lay = { r: [0, 1, 2, 3].map((i) => ({ x: 95 + i * 450, y: 118, w: 380, h: 150 })), ops: [{ ch: '×', x: 510, y: 193 }, { ch: '−', x: 960, y: 193 }, { ch: '×', x: 1410, y: 193 }], sz: 48 };
const MID: Lay = { r: [0, 1, 2, 3].map((i) => ({ x: 95 + i * 450, y: 220, w: 380, h: 150 })), ops: [{ ch: '×', x: 510, y: 295 }, { ch: '−', x: 960, y: 295 }, { ch: '×', x: 1410, y: 295 }], sz: 48 };
const THB: Lay = mk([0, 370], [10, 290], 290, 130, [{ ch: '×', x: 330, y: 75 }, { ch: '−', x: 330, y: 215 }, { ch: '×', x: 330, y: 355 }], 38);

// No \left( \right): each card is the bracket.
type Ver = [string, number][];
const tfull = [
  T`\dfrac12+\dfrac13+\cdots+\dfrac1{10}`,
  T`1+\dfrac12+\cdots+\dfrac19`,
  T`1+\dfrac12+\cdots+\dfrac1{10}`,
  T`\dfrac12+\dfrac13+\cdots+\dfrac19`,
];
const tabbr = [
  T`\dfrac12+\cdots+\dfrac1{10}`,
  T`1+\cdots+\dfrac19`,
  T`1+\cdots+\dfrac1{10}`,
  T`\dfrac12+\cdots+\dfrac19`,
];
const ttiny = [T`\dfrac12+\dfrac13`, T`1+\dfrac12`, T`1+\dfrac12+\dfrac13`, T`\dfrac12`];
const tletters = [L_, T`${oc()}+${S_}`, T`${oc()}+${L_}`, S_];
const one = (a: string[]): Ver[] => a.map((t) => [[t, -100]]);

type Lit = { ids: number[]; from: number; to: number };
const Cards: React.FC<{ a: Lay; b?: Lay; t0?: number; dur?: number; v: Ver[]; start?: number; opAt?: number[]; slide?: boolean; lit?: Lit[]; end?: number; nums?: boolean }> = ({
  a, b, t0 = 0, dur = 30, v, start = -100, opAt, slide = false, lit = [], end = INF, nums = true,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const p = b ? ease(f, t0, dur) : 0;
  const m = (u: number, w: number) => u + (w - u) * p;
  const L2 = b ?? a;
  const act = lit.find((l) => f >= l.from && f < l.to);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {a.r.map((r, i) => {
        const s = start + (slide ? i * 6 : 0);
        if (f < s) return null;
        const q = L2.r[i];
        const w = m(r.w, q.w), h = m(r.h, q.h);
        const tex = [...v[i]].reverse().find(([, fr]) => f >= fr)?.[0] ?? v[i][0][0];
        const on = !act || act.ids.includes(i);
        const o = ease(f, s, 10);
        const sx = slide ? (1 - o) * (i % 2 ? 500 : -500) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: m(r.x, q.x) + sx, top: m(r.y, q.y), width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 26, border: `6px solid ${act && on ? VIO : C.line}`,
            boxShadow: act && on ? '0 0 0 10px rgba(123,97,255,0.18)' : '0 6px 24px rgba(30,40,80,0.08)', opacity: o * (on ? 1 : 0.5), display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
            <Tex tex={tex} size={m(a.sz, L2.sz)} />
            {nums && <div style={{ position: 'absolute', left: -26, top: -30, width: 50, height: 50, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>}
          </div>
        );
      })}
      {a.ops.map((op, i) => {
        const s = opAt?.[i] ?? start;
        const q = L2.ops[i];
        if (f < s) return null;
        return <div key={i} style={{ position: 'absolute', left: m(op.x, q.x) - 50, top: m(op.y, q.y) - 50, width: 100, height: 100, textAlign: 'center', lineHeight: '100px', fontSize: 90, fontWeight: 900, color: C.ink, opacity: ease(f, s, 8) }}>{op.ch}</div>;
      })}
    </div>
  );
};

// ---------- answer chips ----------
const CH = [T`\dfrac1{100}`, T`\dfrac1{90}`, T`\dfrac1{10}`, T`\dfrac19`, T`\dfrac9{10}`];
const Choices: React.FC<{ x: number; y: number; size?: number; at?: number[]; greenAt?: number }> = ({ x, y, size = 52, at: st = [-100, -100, -100, -100, -100], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        if (f < st[i]) return <div key={i} style={{ width: 0 }} />;
        const green = i === 2 && f >= greenAt;
        const s = pop(f, green ? greenAt : st[i]);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, st[i], 6), transform: `scale(${Math.min(1.12, s)})` }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the two rectangles (to scale: S = 1.83, L = 1.93) ----------
const SW = 237, LH = 250, ST = 130, BOT = 755;
const R1 = { x: 330, strip: 330, hat: 330 + ST }; // rectangle 1: L high, 1 + S wide
const R2 = { x: 1223 }; // rectangle 2: 1 + L high, S wide
const FLY = (R2.x - R1.hat) / 2; // the two L × S pieces meet at x = 960
const HATCH = 'repeating-linear-gradient(45deg, rgba(12,194,129,0.42) 0 14px, rgba(123,97,255,0.34) 14px 28px)';
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; fill: string; border: string; hatch?: boolean; label?: string; end?: number; scale?: number; o?: number }> = ({ x, y, w, h, start, fill, border, hatch = false, label, end = INF, scale = 1, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px solid ${border}`, borderRadius: 10, background: hatch ? HATCH : fill, opacity: ease(f, start, 10) * o, transform: `scale(${scale})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {label && <span style={{ background: 'rgba(255,255,255,0.88)', borderRadius: 12, padding: '0 14px' }}><Tex tex={label} size={52} /></span>}
    </div>
  );
};
type Ev = { r1: number; cut1: number; r2: number; cut2: number; fly: number; to?: number; sum1?: number; sum2?: number }; // sum1/2: when `L × 1 = L` turns into `L + L × S`
const Fig: React.FC<{ ev: Ev }> = ({ ev }) => {
  const f = useCurrentFrame();
  const fly = ease(f, ev.fly, 26);
  const gone = ease(f, ev.fly + 34, 8);
  const hatO = 1 - gone;
  const sc2 = 1 + 0.35 * gone;
  const y1 = BOT - LH, y2 = BOT - LH - ST;
  const OF = 'rgba(245,159,10,0.34)';
  return (
    <Win from={ev.r1} to={ev.to}>
      {/* rectangle 1: L high, 1 + S wide */}
      <Box x={R1.x} y={y1} w={ST + SW} h={LH} start={ev.r1} fill="#fff" border={C.ink} end={ev.cut1} />
      <Box x={R1.strip} y={y1} w={ST} h={LH} start={ev.cut1} fill={OF} border={ORG} label={L_} />
      <Box x={R1.hat + fly * FLY} y={y1} w={SW} h={LH} start={ev.cut1} fill="" hatch border={C.ink} label={T`${L_}\times${S_}`} o={hatO} scale={sc2} />
      <Label x={R1.x - 60} y={y1 + LH / 2 - 36} start={ev.r1} size={64} color={GRN}>L</Label>
      <Label x={R1.x + (ST + SW) / 2} y={y1 - 80} start={ev.r1} end={ev.cut1} size={56} color={C.ink}>1 + <span style={{ color: VIO }}>S</span></Label>
      <Label x={R1.strip + ST / 2} y={y1 - 80} start={ev.cut1} size={56} color={ORG}>1</Label>
      <Label x={R1.hat + SW / 2} y={y1 - 80} start={ev.cut1} end={ev.fly + 4} size={56} color={VIO}>S</Label>
      {ev.sum1 && <Eq x={R1.x + (ST + SW) / 2} y={BOT + 15} center start={ev.cut1 + 14} end={ev.sum1} tex={T`${L_}\times ${oc()} = ${L_}`} size={56} />}
      <Eq x={R1.x + (ST + SW) / 2} y={BOT + 15} center start={ev.sum1 ?? ev.cut1 + 14} end={ev.fly} tex={T`${L_} + ${L_}\times${S_}`} size={56} />
      {/* rectangle 2: 1 + L high, S wide */}
      <Box x={R2.x} y={y2} w={SW} h={LH + ST} start={ev.r2} fill="#fff" border={C.ink} end={ev.cut2} />
      <Box x={R2.x} y={y2} w={SW} h={ST} start={ev.cut2} fill={OF} border={ORG} label={S_} />
      <Box x={R2.x - fly * FLY} y={y1} w={SW} h={LH} start={ev.cut2} fill="" hatch border={C.ink} label={T`${L_}\times${S_}`} o={hatO} scale={sc2} />
      <Label x={R2.x + SW / 2} y={y2 - 80} start={ev.r2} size={64} color={VIO}>S</Label>
      <Label x={R2.x - 85} y={y2 + (LH + ST) / 2 - 36} start={ev.r2} end={ev.cut2} size={56} color={C.ink}>1 + <span style={{ color: GRN }}>L</span></Label>
      <Label x={R2.x - 50} y={y2 + ST / 2 - 36} start={ev.cut2} size={56} color={ORG}>1</Label>
      <Label x={R2.x - 50} y={y1 + LH / 2 - 36} start={ev.cut2} end={ev.fly + 4} size={56} color={GRN}>L</Label>
      {ev.sum2 && <Eq x={R2.x + SW / 2} y={BOT + 15} center start={ev.cut2 + 14} end={ev.sum2} tex={T`${oc()}\times ${S_} = ${S_}`} size={56} />}
      <Eq x={R2.x + SW / 2} y={BOT + 15} center start={ev.sum2 ?? ev.cut2 + 14} end={ev.fly} tex={T`${S_} + ${L_}\times${S_}`} size={56} />
      <Label x={960} y={BOT - LH / 2 - 60} start={ev.r2} end={ev.fly + 4} size={110}>−</Label>
      <Eq x={960} y={BOT - LH / 2 - 60} center start={ev.fly + 44} tex={T`${L_} - ${S_}`} size={96} />
    </Win>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = () => <Cards a={BIG} v={one(tabbr)} slide start={4} opAt={[24, 30, 36]} />;

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Cards a={BIG} v={one(tfull)} lit={[{ ids: [0, 1], from: L(2), to: L(3, 0.4) }, { ids: [2, 3], from: L(3, 0.4), to: L(5) }]} />
      <Choices x={300} y={660} at={[L(5, 0.15), L(5, 0.45), L(5, 0.75), L(6, 0.15), L(6, 0.5)]} />
    </>
  );
};

const Magnifier: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={200} height={200} viewBox="0 0 200 200" style={{ position: 'absolute', left: x - 70, top: y - 70, opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)) }}>
      <line x1="118" y1="118" x2="184" y2="184" stroke={C.ink} strokeWidth="16" strokeLinecap="round" />
      <circle cx="70" cy="70" r="56" fill="rgba(123,97,255,0.12)" stroke={VIO} strokeWidth="12" />
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const sx = [0, 1, 2, 3].map((i) => MID.r[i].x + MID.r[i].w / 2);
  const mx = (i: number) => sx[0] + (sx[3] - sx[0]) * ease(useCurrentFrame(), L(0, 0.1) + i, L(1) - L(0, 0.1) - 30);
  const starts = [H(1, 2), '1', '1', H(1, 2)];
  const stops = [hs(10), hs(9), hs(10), hs(9)];
  return (
    <>
      <Cards a={MID} v={one(tabbr)} />
      <Magnifier x={mx(0)} y={295} start={L(0, 0.1)} end={L(1, 0.1)} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i}>
          <Chip x={sx[i]} y={385} center start={L(1, 0.15 + i * 0.07)} color={VIO} soft size={48}>start <Tex tex={starts[i]} size={48} color={VIO} /></Chip>
          <Chip x={sx[i]} y={540} center start={L(1, 0.55 + i * 0.07)} color={C.ink} soft size={48}>stop <Tex tex={stops[i]} size={48} /></Chip>
        </div>
      ))}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Cards a={PAUSE} v={one(tfull)} nums={false} />
    <Choices x={60} y={570} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = endOf(scene, 9);
  const v: Ver[] = [0, 1, 2, 3].map((i) => [[tfull[i], -100], [tabbr[i], L(0, 0.55)], [tletters[i], L(2, 0.3)]]);
  const fl = (g: number): Partial<Tm> => ({ glow: g });
  const cancel = (k: number) => L(8, 0.25 + k * 0.1);
  const Lrow = (extra: Partial<Tm>): Tm[] => [
    { t: T`${L_} =`, color: C.ink }, { t: H(1, 2), cancel: cancel(0) }, { t: '+', cancel: cancel(0) }, { t: H(1, 3), cancel: cancel(1) }, { t: '+', cancel: cancel(1) },
    { t: T`\cdots`, cancel: cancel(2) }, { t: '+', cancel: cancel(2) }, { t: H(1, 9), cancel: cancel(3) }, { t: '+' }, { t: hs(10), ...extra },
  ];
  const Srow: Tm[] = [
    { t: T`${S_} =` }, { t: H(1, 2), cancel: cancel(0) }, { t: '+', cancel: cancel(0) }, { t: H(1, 3), cancel: cancel(1) }, { t: '+', cancel: cancel(1) },
    { t: T`\cdots`, cancel: cancel(2) }, { t: '+', cancel: cancel(2) }, { t: H(1, 9), cancel: cancel(3) },
  ];
  return (
    <>
      <Cards a={BIG} b={TOP} t0={L(0, 0.5)} dur={34} v={v} nums={false}
        lit={[{ ids: [0, 1], from: L(3), to: L(5) }, { ids: [2, 3], from: L(5), to: L(7) }]} />
      <Terms x={100} y={290} size={48} start={L(1, 0.35)} end={L(3)} items={sumRow(T`${S_} =`, C.ink, [9]).map((t, i) => ({ ...t, from: L(1, 0.3) + (i === 0 ? 0 : 0) }))} />
      <Terms x={100} y={435} size={48} start={L(1, 0.75)} end={L(3)} items={sumRow(T`${L_} =`, C.ink, [9, 10]).map((t) => ({ ...t, from: L(1, 0.7) }))} />
      <Fig ev={{ r1: L(3, 0.2), cut1: L(4, 0.1), r2: L(5, 0.2), cut2: L(6, 0.1), fly: L(7, 0.25), to: L(8), sum1: L(4, 0.68), sum2: L(6, 0.65) }} />
      <Win from={L(8)} to={INF}>
        <Terms x={100} y={290} size={48} start={L(8, 0.0)} items={Lrow(fl(L(9, 0.1)))} />
        <Terms x={100} y={435} size={48} start={L(8, 0.05)} items={Srow} />
        <Eq x={1150} y={355} start={L(8, 0.7)} end={L(9, 0.2)} tex={T`${L_} - ${S_} = \,?\vphantom{\dfrac{1}{10}}`} size={56} />
        <Eq x={1150} y={355} start={L(9, 0.2)} tex={T`${L_} - ${S_} = \textcolor{#21c45d}{\dfrac{1}{10}}`} size={56} />
        <Choices x={300} y={650} size={48} at={[L(9, 0.05), L(9, 0.05), L(9, 0.05), L(9, 0.05), L(9, 0.05)]} greenAt={L(9, 0.4)} />
      </Win>
      <Confetti x={1580} y={690} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Cards a={BIG} b={TOP} t0={L(0, 0.0)} dur={24} v={[0, 1, 2, 3].map((i) => [[tabbr[i], -100], [ttiny[i], L(0, 0.2)]] as Ver)} nums={false} />
      <Terms x={100} y={285} size={48} start={L(1, 0.2)} items={[{ t: T`${L_} =`, from: L(1, 0.2) }, { t: H(1, 2), from: L(1, 0.2) }, { t: '+', from: L(1, 0.2) }, { t: H(1, 3), from: L(1, 0.2), glow: L(4, 0.5) }, { t: '=', from: L(1, 0.6) }, { t: H(5, 6), from: L(1, 0.6) }]} />
      <Eq x={1000} y={285} start={L(1, 0.75)} tex={T`${S_} = \dfrac12`} size={48} />
      <Eq x={100} y={422} start={L(2, 0.15)} tex={T`${oc()} + ${S_} = \dfrac32`} size={48} />
      <Eq x={100} y={559} start={L(2, 0.6)} tex={T`\dfrac56\times\dfrac32=\dfrac{15}{12}`} size={48} />
      <Eq x={1000} y={422} start={L(3, 0.15)} tex={T`${oc()} + ${L_} = \dfrac{11}{6}`} size={48} />
      <Eq x={1000} y={559} start={L(3, 0.6)} tex={T`\dfrac{11}{6}\times\dfrac12=\dfrac{11}{12}`} size={48} />
      <Eq x={100} y={696} start={L(4, 0.15)} tex={T`\dfrac{15}{12}-\dfrac{11}{12}=\dfrac{4}{12}=\dfrac13`} size={48} />
      <Terms x={960} y={696} size={48} start={L(5, 0.1)} end={L(6, 0.1)} items={sumRow(T`${L_} =`, C.ink, [9, 10], L(5, 0.1), { glow: L(5, 0.45) })} />
      <Chip x={960} y={715} start={L(6, 0.15)} color={GRN} size={50}>When to use it: when you're stuck</Chip>
    </>
  );
};

const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; title: string }> = ({ x, y, w, h, start, end, title }) => (
  <>
    <Card x={x} y={y} w={w} h={h} start={start} end={end} />
    <Chip x={x + 24} y={y + 14} start={start + 4} end={end} color={RED} size={44}>{title}</Chip>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0 = 60, X1 = 980, W = 880, Y0 = 126, Y1 = 418, Y2 = 630, H2 = 200, H0 = 280;
  const pieceO = 1 - 0.55 * ease(f, L(3, 0.6), 14);
  const tr = (from: number): Tm[] => [{ t: T`${L_} =`, from }, { t: T`\cdots`, from }, { t: '+', from }, { t: H(1, 9), from, glow: L(0, 0.5), gcol: RED }, { t: '+', from }, { t: hs(10), from }];
  return (
    <>
      <TCard x={X0} y={Y0} w={W} h={H0} start={L(0)} title="D" />
      <Terms x={X0 + 130} y={Y0 + 12} start={L(0, 0.2)} size={48} items={tr(L(0, 0.2))} />
      <Terms x={X0 + 130} y={Y0 + 144} start={L(0, 0.3)} size={48} items={[{ t: T`${S_} =`, from: L(0, 0.3) }, { t: T`\cdots`, from: L(0, 0.3) }, { t: '+', from: L(0, 0.3) }, { t: H(1, 9), from: L(0, 0.3), glow: L(0, 0.55), gcol: RED }]} />
      <TCard x={X1} y={Y0} w={W} h={H0} start={L(1)} title="B" />
      <Eq x={X1 + 140} y={Y0 + 70} start={L(1, 0.4)} size={56} tex={T`\dfrac19\times\dfrac1{10}=\dfrac1{90}`} />
      <TCard x={X0} y={Y1} w={W} h={H2} start={L(2)} title="A" />
      <Eq x={X0 + 140} y={Y1 + 40} start={L(2, 0.4)} size={48} tex={T`\dfrac1{10}\times\dfrac1{10}=\dfrac1{100}`} />
      <TCard x={X1} y={Y1} w={W} h={H2} start={L(3)} title="fraction × fraction" />
      <div style={{ position: 'absolute', left: X1 + 530, top: Y1 + 40, width: 310, height: 120, boxSizing: 'border-box', border: `5px solid ${C.ink}`, borderRadius: 10, background: HATCH, opacity: ease(f, L(3, 0.2), 10) * pieceO, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ background: 'rgba(255,255,255,0.88)', borderRadius: 12, padding: '0 14px' }}><Tex tex={T`${L_}\times${S_}`} size={56} /></span>
      </div>
      <div style={{ position: 'absolute', left: X1 + 515, top: Y1 + 96, width: 340 * ease(f, L(3, 0.6), 12), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-12deg)' }} />
      <Chip x={X1 + 24} y={Y1 + 102} start={L(3, 0.6)} color={RED} size={44}>cancels</Chip>
      <TCard x={X0} y={Y2} w={1800} h={H2} start={L(4)} title="E" />
      <Eq x={X0 + 140} y={Y2 + 40} start={L(4, 0.4)} size={48} tex={T`1-\dfrac1{10}=\dfrac9{10}`} />
      <Win from={L(5, 0.2)}>
        <div style={{ position: 'absolute', left: 800, top: Y2 + 45, width: 70, height: 100, border: `5px solid ${ORG}`, borderRadius: 8, background: 'rgba(245,159,10,0.34)' }} />
        <Eq x={885} y={Y2 + 62} tex={T`1\times${L_}`} size={56} start={L(5, 0.3)} />
        <div style={{ position: 'absolute', left: 1170, top: Y2 + 65, width: 110, height: 60, border: `5px solid ${ORG}`, borderRadius: 8, background: 'rgba(245,159,10,0.34)' }} />
        <Eq x={1295} y={Y2 + 62} tex={T`1\times${S_}`} size={56} start={L(5, 0.5)} />
        <Chip x={1530} y={Y2 + 62} start={L(5, 0.7)} color={RED} size={44}>no plain 1</Chip>
      </Win>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const row = (lab: string, n: number, s: number, extra: Partial<Tm> = {}): Tm[] => [{ t: lab, from: s }, { t: H(1, 2), from: s }, { t: '+', from: s }, { t: T`\cdots`, from: s }, { t: '+', from: s }, { t: hs(n), from: s, ...extra }];
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Terms x={100} y={260} start={L(0, 0.25)} items={row(T`${L_} =`, 8, L(0, 0.25))} />
      <Terms x={100} y={425} start={L(0, 0.6)} items={row(T`${S_} =`, 6, L(0, 0.6))} />
      <Eq x={960} y={620} center start={L(1, 0.3)} size={76} tex={T`${L_}(${oc()}+${S_}) - (${oc()}+${L_})${S_} = \,?`} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Eq x={60} y={250} start={0} size={56} tex={T`${L_} = \dfrac12+\cdots+\dfrac18`} />
    <Eq x={60} y={415} start={0} size={56} tex={T`${S_} = \dfrac12+\cdots+\dfrac16`} />
    <Eq x={60} y={580} start={0} size={60} tex={T`${L_}(${oc()}+${S_}) - (${oc()}+${L_})${S_} = \,?`} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = endOf(scene, 3);
  const c = (k: number) => L(1, 0.2 + k * 0.08);
  const Lr: Tm[] = [{ t: T`${L_} =` }, { t: H(1, 2), cancel: c(0) }, { t: '+', cancel: c(0) }, { t: T`\cdots`, cancel: c(1) }, { t: '+', cancel: c(1) }, { t: hs(6), cancel: c(2) }, { t: '+' }, { t: hs(7), glow: L(1, 0.7) }, { t: '+' }, { t: hs(8), glow: L(1, 0.75) }];
  const Sr: Tm[] = [{ t: T`${S_} =` }, { t: H(1, 2), cancel: c(0) }, { t: '+', cancel: c(0) }, { t: T`\cdots`, cancel: c(1) }, { t: '+', cancel: c(1) }, { t: hs(6), cancel: c(2) }];
  return (
    <>
      <Eq x={100} y={125} start={L(0, 0.15)} size={64} tex={T`${L_} - ${S_}`} />
      <Chip x={420} y={124} start={L(0, 0.5)} color={GRN} soft size={48}>L × S cancelled</Chip>
      <Terms x={100} y={235} size={48} start={L(1, 0)} items={Lr} />
      <Terms x={100} y={378} size={48} start={L(1, 0.05)} items={Sr} />
      <Eq x={100} y={532} start={L(2, 0.1)} size={48} tex={T`\dfrac17=\dfrac{8}{56}`} />
      <Eq x={700} y={532} start={L(2, 0.35)} size={48} tex={T`\dfrac18=\dfrac{7}{56}`} />
      <Eq x={100} y={690} start={L(2, 0.7)} end={L(3, 0.2)} size={48} tex={T`\dfrac{8}{56}+\dfrac{7}{56}=\,?`} />
      <Eq x={100} y={690} start={L(3, 0.2)} size={48} tex={T`\dfrac{8}{56}+\dfrac{7}{56}=\textcolor{#21c45d}{\dfrac{15}{56}}`} />
      <Chip x={1450} y={670} center start={L(3, 0.1)} color={OK} size={96}>15/56</Chip>
      <Confetti x={1450} y={490} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dot = (x: number, color: string, ch: string, label: string, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 120, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, s, 10), transform: `scale(${pop(f, s)})`, transformOrigin: '0 50%' }}>
      <div style={{ width: 110, height: 110, borderRadius: '50%', background: color, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ch}</div>
      <div style={{ fontSize: 52, fontWeight: 800 }}>{label}</div>
    </div>
  );
  return (
    <>
      <div style={{ opacity: 1 - ease(f, L(2, 0), 8) }}>
        {dot(100, GRN, 'L', 'the long sum', L(0, 0.15))}
        {dot(900, VIO, 'S', 'the short sum', L(0, 0.55))}
        <Fig ev={{ r1: L(1, 0.05), cut1: L(1, 0.2), r2: L(1, 0.3), cut2: L(1, 0.4), fly: L(1, 0.55), to: L(2, 0) }} />
      </div>
      <SignOff start={L(2, 0.1)} text="Name it, split it, cancel it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four bracket cards with their first terms and a dots, no last terms, no letters, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", 'Left', <span key="u" style={{ color: RED }}>Over?</span>]}>
    <div style={{ position: 'relative', width: 650, height: 430 }}>
      <Cards a={THB} v={one([T`\dfrac12+\dfrac13+\cdots`, T`1+\dfrac12+\cdots`, T`1+\dfrac12+\cdots`, T`\dfrac12+\dfrac13+\cdots`])} nums={false} />
    </div>
  </ThumbFrame>
);

void [Label];
export type { Scene };
