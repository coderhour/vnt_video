import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-midpoint-whole-coordinates';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GREY = '#555555';
// colour by kind (x parity, y parity): even-even, even-odd, odd-even, odd-odd
const KC = ['#0cc281', '#7b61ff', '#f59e0b', '#3b82f6'];
const GRN = KC[0];
const kindOf = (x: number, y: number) => (x % 2) * 2 + (y % 2);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').map((p): [string, number] => [p, fr]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks (text) ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; radius?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, radius = 999, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.05, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: radius, padding: '6px 26px', fontSize: size, fontWeight: 900, textAlign: 'center', lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Icon: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end = INF, size = 54 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: React.ReactNode; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontStyle: 'italic', fontWeight: 900 }}>{children}</i>;

// ---------- the dot grid (svg, math coords: y up) ----------
type Lay = { ox: number; oy: number; u: number; r: number };
const LB: Lay = { ox: 240, oy: 740, u: 170, r: 16 }; // big, left half
const LS: Lay = { ox: 170, oy: 520, u: 119, r: 12 }; // question / asked, ~0.7 scale
const LT: Lay = { ox: 110, oy: 440, u: 100, r: 11 }; // small, top-left (parity scene)
const LP: Lay = { ox: 1530, oy: 310, u: 52, r: 8 }; // tiny, pause card
const LV: Lay = { ox: 300, oy: 700, u: 200, r: 20 }; // 3x3 variant
const lerpL = (a: Lay, b: Lay, k: number): Lay => ({ ox: a.ox + (b.ox - a.ox) * k, oy: a.oy + (b.oy - a.oy) * k, u: a.u + (b.u - a.u) * k, r: a.r + (b.r - a.r) * k });
const gx = (L: Lay, x: number) => L.ox + L.u * x;
const gy = (L: Lay, y: number) => L.oy - L.u * y;
type P2 = [number, number];

type DotSty = { col?: string; p?: number; scale?: number; ring?: string; outline?: number; glow?: number };
const GridSvg: React.FC<{ L: Lay; n?: number; w?: number; h?: number; dot?: (x: number, y: number) => DotSty; children?: React.ReactNode }> = ({ L, n = 4, w = 1920, h = 1080, dot, children }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
    {Array.from({ length: n * n }, (_, i) => {
      const x = i % n, y = Math.floor(i / n);
      const s = dot ? dot(x, y) : {};
      const cx = gx(L, x), cy = gy(L, y);
      const sc = s.scale ?? 1;
      return (
        <g key={i}>
          {s.outline ? <circle cx={cx} cy={cy} r={L.r + 11} fill="none" stroke="#c3c8d6" strokeWidth={4} opacity={s.outline} /> : null}
          {s.glow ? <circle cx={cx} cy={cy} r={(L.r + 16) * s.glow} fill={s.col ?? GREY} opacity={0.22 * Math.min(1, s.glow)} /> : null}
          <circle cx={cx} cy={cy} r={L.r * sc} fill={GREY} opacity={s.col ? 1 - (s.p ?? 1) : 1} />
          {s.col && (s.p ?? 1) > 0 ? <circle cx={cx} cy={cy} r={L.r * sc} fill={s.col} opacity={s.p ?? 1} /> : null}
          {s.ring ? <circle cx={cx} cy={cy} r={L.r + 15} fill="none" stroke={s.ring} strokeWidth={6} /> : null}
        </g>
      );
    })}
    {children}
  </svg>
);

/** Tick labels 0..n-1 under the bottom row and left of the left column (>= 48 px); `flash` = frame when tick k lights up. */
const Ticks: React.FC<{ L: Lay; n?: number; flash?: number[]; axes?: boolean; start?: number; op?: number }> = ({ L, n = 4, flash = [], axes = false, start = 0, op = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * op;
  if (o <= 0) return null;
  const base = L.oy + L.r + 58;
  return (
    <g opacity={o} fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>
      {Array.from({ length: n }, (_, k) => {
        const fl = flash[k] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash[k]) / 28)));
        const col = fl > 0.05 ? '#7b61ff' : C.muted;
        const sc = 1 + 0.3 * fl;
        return (
          <g key={k}>
            <text x={gx(L, k)} y={base} textAnchor="middle" fill={col} transform={`translate(0 0) scale(${sc})`} style={{ transformOrigin: `${gx(L, k)}px ${base - 16}px` }}>{k}</text>
            <text x={L.ox - L.r - 34} y={gy(L, k) + 17} textAnchor="end" fill={col} style={{ transformOrigin: `${L.ox - L.r - 34}px ${gy(L, k)}px`, transform: `scale(${sc})` }}>{k}</text>
          </g>
        );
      })}
      {axes && (
        <>
          <text x={gx(L, n - 1) + L.u * 0.55} y={L.oy + 17} fontStyle="italic" fill={C.muted}>x</text>
          <text x={L.ox - 14} y={gy(L, n - 1) - L.u * 0.27} fontStyle="italic" fill={C.muted}>y</text>
        </>
      )}
    </g>
  );
};

const Seg: React.FC<{ L: Lay; a: P2; b: P2; start: number; end?: number; color?: string; w?: number; dash?: boolean; dur?: number; op?: number }> = ({ L, a, b, start, end = INF, color = INK, w = 6, dash = false, dur = 14, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const x1 = gx(L, a[0]), y1 = gy(L, a[1]);
  const x2 = x1 + (gx(L, b[0]) - x1) * p, y2 = y1 + (gy(L, b[1]) - y1) * p;
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

/** A midpoint marker at math coords p: hollow (between dots) or solid on a dot (drawn over it, `color`). */
const Mid: React.FC<{ L: Lay; p: P2; start: number; end?: number; solid?: boolean; color?: string }> = ({ L, p, start, end = INF, solid = false, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = Math.min(1.1, pop(f, start));
  const cx = gx(L, p[0]), cy = gy(L, p[1]);
  return (
    <g opacity={1 - ease(f, end - 7, 7)} transform={`translate(${cx} ${cy}) scale(${s})`}>
      {solid ? (
        <>
          <circle r={L.r + 11} fill="#fff" stroke={color} strokeWidth={6} />
          <circle r={L.r} fill={color} />
        </>
      ) : (
        <circle r={L.r + 1} fill="#fff" stroke={INK} strokeWidth={5} />
      )}
    </g>
  );
};

const Ring: React.FC<{ L: Lay; p: P2; start: number; end?: number; color?: string; w?: number; r?: number }> = ({ L, p, start, end = INF, color = INK, w = 6, r }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = Math.min(1.1, pop(f, start));
  return <circle cx={gx(L, p[0])} cy={gy(L, p[1])} r={(r ?? L.r + 15) * s} fill="none" stroke={color} strokeWidth={w} opacity={1 - ease(f, end - 6, 6)} />;
};

const Ripple: React.FC<{ L: Lay; p: P2; start: number; color?: string }> = ({ L, p, start, color = INK }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 24;
  if (t < 0 || t > 1) return null;
  return <circle cx={gx(L, p[0])} cy={gy(L, p[1])} r={L.r + 8 + t * 60} fill="none" stroke={color} strokeWidth={6 * (1 - t) + 1} opacity={1 - t} />;
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; mA?: number; mB?: number; mC?: number; mD?: number }> = ({ x = 620, y = 130, w, sz, mA = INF, mB = INF, mC = INF, mD = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(mC, <>Two different points are chosen at random</>)} from<br />the {mk(mA, <>16 points</>)} (<I>x</I>, <I>y</I>) with <I>x</I> and <I>y</I> each in {mk(mB, <>{'{0, 1, 2, 3}'}</>)}. What is the probability that the {mk(mD, <>midpoint of the segment joining them has whole-number coordinates</>)}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 130, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <I>x</I> and <I>y</I> are each 0, 1 or 2: 9 points. Two different points are picked at random. What is the chance their midpoint has whole-number coordinates?
    </div>
  );
};
const FR = [T`\dfrac{1}{6}`, T`\dfrac{1}{5}`, T`\dfrac{1}{4}`, T`\dfrac{4}{15}`, T`\dfrac{1}{3}`];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 60, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {FR.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? '#7b61ff' : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.06, gp)})` }}>
            <span style={{ fontSize: 48, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 48 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'tap');
  const t2 = wf(scene, 0, 'dots');
  const tm = wf(scene, 0, 'halfway');
  const tl = wf(scene, 0, 'exactly');
  const pulse = 1 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tl) / 28)));
  const mx = gx(LB, 1.5), my = gy(LB, 0.5);
  return (
    <>
      <GridSvg L={LB} dot={(x, y) => ({ scale: (x === 0 && y === 0 && f >= t1) || (x === 3 && y === 1 && f >= t2) ? 1.25 : 1 })}>
        <Ticks L={LB} axes />
        <Ripple L={LB} p={[0, 0]} start={t1} />
        <Ring L={LB} p={[0, 0]} start={t1} />
        <Ripple L={LB} p={[3, 1]} start={t2} />
        <Ring L={LB} p={[3, 1]} start={t2} />
        <Seg L={LB} a={[0, 0]} b={[3, 1]} start={t2 + 8} dash dur={16} />
        <Mid L={LB} p={[1.5, 0.5]} start={tm} />
        {f >= tm + 6 && (
          <g transform={`translate(${mx + 70} ${my - 110}) scale(${Math.min(1.1, pop(f, tm + 6)) * pulse})`}>
            <path d="M-30 30 L-60 66 L-8 44 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <circle r={52} fill="#fff" stroke={INK} strokeWidth={6} />
            <text y={20} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={INK}>?</text>
          </g>
        )}
      </GridSvg>
      <Label x={1380} y={380} start={wf(scene, 0, 'is there')} size={84} weight={900} center w={620}>Is there a dot exactly halfway?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L = lerpL(LB, LS, k);
  const fl = sq(scene, 1, 'zero one two three');
  const pulses = sq(scene, 4, 'one one one four one');
  return (
    <>
      <GridSvg L={L}>
        <Ticks L={L} flash={fl} />
      </GridSvg>
      <QCard w={1260} sz={48} mA={wf(scene, 1, 'sixteen points')} mB={fl[0]} mC={wf(scene, 2, 'two different points')} mD={wf(scene, 3, 'midpoint')} />
      <ChoiceRow x={620} y={560} size={60} pulses={pulses} start={14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sx = wf(scene, 1, 'sixteen');
  const pl = 1 + 0.35 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - sx) / 26)));
  const t0 = at(scene, 1);
  return (
    <>
      <GridSvg L={LS} dot={() => ({ scale: f >= sx ? pl : 1 })}>
        <Ticks L={LS} />
        <Seg L={LS} a={[0, 0]} b={[3, 1]} start={t0} dash dur={14} />
        <Mid L={LS} p={[1.5, 0.5]} start={t0 + 14} />
      </GridSvg>
      <Label x={620} y={130} start={0} size={56} color="#7b61ff">What we know</Label>
      <Eq x={620} y={240} start={wf(scene, 0, 'its x')} tex={T`\text{midpoint } x = (x_1 + x_2) \div 2`} size={60} />
      <Eq x={620} y={350} start={wf(scene, 0, 'same for y')} tex={T`\text{same for } y`} size={60} />
      <Label x={620} y={500} start={wf(scene, 1, 'whole number coordinates')} w={1240} size={54}>
        whole-number coordinates = the midpoint lands on one of the 16 dots
      </Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <GridSvg L={LP} />
    <QCard x={60} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: parity ----------
const Parity: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const a = sq(scene, 0, 'half sum whole only sum even');
  const e = sq(scene, 1, 'even plus even is even odd plus odd is even but odd plus even is odd');
  const r3 = sq(scene, 2, 'one three four half four two whole');
  const r4 = sq(scene, 3, 'one two three half three not whole');
  return (
    <>
      <GridSvg L={LT} />
      <EqSplit x={560} y={150} size={56} parts={[[T`(x_1 + x_2) \div 2 \text{ is whole}`, a[0]], [T`\iff x_1 + x_2 \text{ is even}`, a[4]]]} />
      {/* L2: three rows */}
      <Win from={L2 - 2} to={r3[0]}>
        <EqSplit x={600} y={262} size={56} parts={[[T`\text{even} + \text{even}`, e[0]], [T`= \text{even}`, e[3]]]} />
        <Icon x={1280} y={268} ok start={e[4] + 6} />
        <EqSplit x={600} y={362} size={56} parts={[[T`\text{odd} + \text{odd}`, e[5]], [T`= \text{even}`, e[8]]]} />
        <Icon x={1280} y={368} ok start={e[9] + 6} />
        <EqSplit x={600} y={462} size={56} parts={[[T`\text{odd} + \text{even}`, e[11]], [T`= \text{odd}`, e[14]]]} />
        <Icon x={1280} y={468} ok={false} start={e[15] - 2} />
      </Win>
      {/* L3: 1 + 3 */}
      <Win from={L3 - 2} to={L4}>
        <EqSplit x={600} y={280} size={64} parts={[[T`1`, r3[0]], [T`{}+ 3`, r3[1]], [T`= 4`, r3[2]]]} />
        <EqSplit x={600} y={400} size={64} parts={[[T`4 \div 2`, r3[3]], [T`= 2`, r3[5]]]} />
        <Chip x={1000} y={406} start={r3[6]} color={OK} soft size={52}>whole!</Chip>
      </Win>
      {/* L4: 1 + 2 */}
      <Win from={L4 - 2} to={L5}>
        <EqSplit x={600} y={280} size={64} parts={[[T`1`, r4[0]], [T`{}+ 2`, r4[1]], [T`= 3`, r4[2]]]} />
        <EqSplit x={600} y={400} size={64} parts={[[T`3 \div 2`, r4[3]]]} />
        <Chip x={1000} y={406} start={r4[5]} color={RED} soft size={52}>not whole</Chip>
      </Win>
      {/* L5 */}
      <Chip x={560} y={300} start={wf(scene, 4, 'same kind')} color="#7b61ff" soft size={50}>x-values: same kind (both even or both odd)</Chip>
      <Chip x={560} y={430} start={wf(scene, 4, 'goes for y')} color="#7b61ff" soft size={50}>y-values: same kind</Chip>
    </>
  );
};

// ---------- solution 1: colours ----------
const LEG = ['x even, y even', 'x even, y odd', 'x odd, y even', 'x odd, y odd'];
const Colors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L = lerpL(LT, LB, k);
  const tc = Math.max(30, wf(scene, 0, 'kind'));
  const lf = sq(scene, 1, 'even even even odd odd even odd odd');
  const lstart = [lf[0], lf[2], lf[4], lf[6]];
  const cnt = wf(scene, 1, 'exactly four');
  const aha = wf(scene, 2, 'exactly when');
  const s1 = wf(scene, 2, 'lands');
  const s2 = wf(scene, 2, 'both points');
  return (
    <>
      <GridSvg
        L={L}
        dot={(x, y) => {
          const kd = kindOf(x, y);
          const pul = f >= lstart[kd] ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lstart[kd]) / 22))) : 0;
          return { col: KC[kd], p: ease(f, tc + y * 8, 10), scale: 1 + 0.4 * pul };
        }}
      >
        <Ticks L={L} op={k} axes />
        <Seg L={LB} a={[0, 0]} b={[2, 2]} start={s1} end={s2} />
        <Mid L={LB} p={[1, 1]} start={s1 + 14} end={s2} solid />
        <Seg L={LB} a={[0, 0]} b={[1, 2]} start={s2} dur={14} />
        <Mid L={LB} p={[0.5, 1]} start={s2 + 14} />
      </GridSvg>
      <Icon x={gx(LB, 1) + 52} y={gy(LB, 1) - 15} ok start={s1 + 20} end={s2} />
      <Icon x={gx(LB, 0.5) - 95} y={gy(LB, 1) - 100} ok={false} start={s2 + 20} />
      <Label x={960} y={150} start={wf(scene, 1, 'four colors')} size={56} color={C.muted}>4 colors</Label>
      {LEG.map((t, i) => (
        <div key={i}>
          <Chip x={960} y={235 + i * 100} start={lstart[i]} color={KC[i]} size={48}>{t}</Chip>
          <Label x={1560} y={243 + i * 100} start={cnt + i * 7} size={48} color={KC[i]} weight={900}>4 dots</Label>
        </div>
      ))}
      <Chip x={950} y={660} start={aha} color={INK} soft size={48}>
        <span>midpoint on a dot</span>
        <Tex tex={T`\iff`} size={56} />
        <span>same color</span>
      </Chip>
    </>
  );
};

// ---------- solution 1: fix the first tap ----------
const PARTNERS: P2[] = [[2, 0], [0, 2], [2, 2]];
const fmt = (p: P2) => `(${p[0]}, ${p[1]})`;
const Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const tap = wf(scene, 0, 'lands');
  const t15 = wf(scene, 1, 'fifteen');
  const pt = sq(scene, 2, 'two zero zero two two two');
  const pStart = [pt[1], pt[3], pt[5]];
  const j1 = wf(scene, 3, 'wherever');
  const j2 = wf(scene, 3, 'four');
  const end = lineEnd(scene, 5);
  const P1: P2[] = [[3, 2], [1, 0], [3, 0]];
  const P2s: P2[] = [[1, 1], [1, 3], [3, 1]];
  const dv = wf(scene, 4, 'divide');
  const one = wf(scene, 5, 'one');
  return (
    <>
      <GridSvg
        L={LB}
        dot={(x, y) => {
          const first = x === 0 && y === 0;
          return { col: KC[kindOf(x, y)], p: 1, outline: !first && f >= t15 && f < L4 ? ease(f, t15, 12) : 0 };
        }}
      >
        <Ticks L={LB} axes />
        <Ripple L={LB} p={[0, 0]} start={tap} color={GRN} />
        <Ring L={LB} p={[0, 0]} start={tap} end={j1} color={GRN} />
        {PARTNERS.map((p, i) => (
          <g key={i}>
            <Seg L={LB} a={[0, 0]} b={p} start={pStart[i]} end={L4} color={GRN} dash w={6} />
            <Ring L={LB} p={p} start={pStart[i]} end={L4} color={GRN} />
            <Mid L={LB} p={[p[0] / 2, p[1] / 2]} start={pStart[i] + 14} end={L4} solid />
          </g>
        ))}
        <Ring L={LB} p={[1, 2]} start={j1} end={j2} color={KC[2]} />
        {P1.map((p, i) => (
          <g key={i}>
            <Seg L={LB} a={[1, 2]} b={p} start={j1 + 10 + i * 8} end={j2} color={KC[2]} dash w={5} />
            <Ring L={LB} p={p} start={j1 + 10 + i * 8} end={j2} color={KC[2]} />
          </g>
        ))}
        <Ring L={LB} p={[3, 3]} start={j2} end={L5} color={KC[3]} />
        {P2s.map((p, i) => (
          <g key={i}>
            <Seg L={LB} a={[3, 3]} b={p} start={j2 + 10 + i * 8} end={L5} color={KC[3]} dash w={5} />
            <Ring L={LB} p={p} start={j2 + 10 + i * 8} end={L5} color={KC[3]} />
          </g>
        ))}
      </GridSvg>
      <Chip x={960} y={170} start={wf(scene, 0, 'zero zero')} end={L4} color={GRN} size={56}>First tap: (0, 0)</Chip>
      <Label x={960} y={290} start={t15} end={L4} size={64} weight={900}>15 left</Label>
      {PARTNERS.map((p, i) => (
        <Chip key={i} x={960 + i * 220} y={400} start={pStart[i]} end={L4} color={GRN} soft size={48}>{fmt(p)}</Chip>
      ))}
      <EqSplit x={960} y={520} size={60} end={L4} parts={[[T`3 \text{ good}`, wf(scene, 2, 'three good')], [T`\text{out of } 15`, wf(scene, 2, 'out of fifteen')]]} />
      {/* L4 */}
      <EqSplit x={960} y={230} size={60} end={L5} parts={[[T`\text{every color: } 4 \text{ dots}`, j2]]} />
      <EqSplit x={960} y={330} size={60} end={L5} parts={[[T`\to \text{ always } 3 \text{ partners}`, wf(scene, 3, 'three')]]} />
      {/* L5 / L6 */}
      <Eq x={980} y={230} start={wf(scene, 4, 'three over fifteen')} end={dv} tex={T`\dfrac{3}{15}`} size={96} />
      <EqSplit x={980} y={230} size={96} lastColor={OK} parts={[[T`\dfrac{3 \div 3}{15 \div 3}`, dv], [T`= \dfrac{1}{5}`, one]]} />
      <ChoiceRow x={900} y={640} start={at(scene, 5)} greenAt={end} />
      <Confetti x={1160} y={715} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count every pair ----------
const GROUPS: P2[][] = [0, 1, 2, 3].map((kd) => {
  const out: P2[] = [];
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) if (kindOf(x, y) === kd) out.push([x, y]);
  return out;
});
// order of a group's 4 dots (sorted by x then y): a=(lo,lo) b=(lo,hi) c=(hi,lo) d=(hi,hi)
const SIDES = [[0, 2], [2, 3], [3, 1], [1, 0]]; // a-c, c-d, d-b, b-a  (the 4 sides)
const DIAGS = [[0, 3], [1, 2]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const q = sq(scene, 0, 'sixteen fifteen');
  const m = sq(scene, 1, 'sixteen fifteen forty halve twenty');
  const sides = wf(scene, 2, 'four sides');
  const diags = wf(scene, 2, 'two diagonals');
  const six = wf(scene, 2, 'six pairs');
  const g4 = sq(scene, 3, 'four six twenty four');
  const o = wf(scene, 3, 'four colors');
  const pl = (t: number) => 1 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 24)));
  return (
    <>
      <GridSvg
        L={LB}
        dot={(x, y) => ({ col: KC[kindOf(x, y)], p: 1, scale: f >= q[0] && f < q[1] ? pl(q[0]) : f >= q[1] && f < q[1] + 40 && !(x === 0 && y === 0) ? pl(q[1]) : 1, ring: undefined })}
      >
        <Ticks L={LB} axes />
        {GROUPS[0] && SIDES.map(([a, b], i) => <Seg key={'s' + i} L={LB} a={GROUPS[0][a]} b={GROUPS[0][b]} start={sides + i * 12} color={GRN} w={7} />)}
        {DIAGS.map(([a, b], i) => <Seg key={'d' + i} L={LB} a={GROUPS[0][a]} b={GROUPS[0][b]} start={diags + i * 12} color={GRN} w={7} />)}
        {[1, 2, 3].map((g) => [...SIDES, ...DIAGS].map(([a, b], i) => <Seg key={`g${g}-${i}`} L={LB} a={GROUPS[g][a]} b={GROUPS[g][b]} start={o + g * 6 + i * 2} dur={12} color={KC[g]} w={5} op={0.85} />))}
      </GridSvg>
      {/* L1, L2 */}
      <EqSplit x={960} y={170} size={60} end={L3} parts={[[T`16 \text{ choices}`, q[0]], [T`\times \; 15 \text{ choices}`, q[1]]]} />
      <EqSplit x={960} y={290} size={60} end={L3} parts={[[T`16 \times 15`, m[0]], [T`= 240`, m[2]]]} />
      <EqSplit x={960} y={400} size={60} end={L3} parts={[[T`240 \div 2`, m[3]], [T`= 120 \text{ pairs}`, m[4]]]} />
      <Chip x={960} y={520} start={wf(scene, 1, 'counted twice')} end={L3} color={INK} soft size={48}>
        <span style={{ fontSize: 56 }}>●</span>
        <Tex tex={T`\leftrightarrow`} size={56} />
        <span style={{ fontSize: 56 }}>●</span>
        <span>same pair both ways</span>
      </Chip>
      {/* L3 */}
      <EqSplit x={940} y={230} size={56} end={L4} parts={[[T`6 \text{ pairs}`, six], [T`= 4 \text{ sides}`, sides], [T`+ \; 2 \text{ diagonals}`, diags]]} />
      {/* L4 */}
      <EqSplit x={960} y={230} size={64} parts={[[T`4 \times 6`, g4[0]], [T`= 24`, g4[2]]]} />
      <EqSplit x={960} y={360} size={84} lastColor={OK} parts={[[T`\dfrac{24}{120}`, wf(scene, 3, 'twenty four over one hundred twenty')], [T`= \dfrac{1}{5}`, wf(scene, 3, 'one over five')]]} />
      <Label x={980} y={600} start={L5} size={52} color="#7b61ff" weight={900}>When to use it</Label>
      <Chip x={980} y={680} start={wf(scene, 4, 'different sizes')} color="#7b61ff" soft size={48}>color groups of different sizes</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; w: number; from: number; to: number; children: React.ReactNode }> = ({ x, w, from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const o = ease(f, from, 10) * (f >= to ? 0.4 : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: 130, width: w, height: 690, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      {children}
    </div>
  );
};
const LC1: Lay = { ox: 70, oy: 330, u: 62, r: 9 };
const LC2: Lay = { ox: 70, oy: 440, u: 44, r: 6 };
const PAIRS = ['0,1', '0,2', '0,3', '1,2', '1,3', '2,3'];
const LC3: Lay = { ox: 70, oy: 400, u: 72, r: 12 };
const LC4: Lay = { ox: 70, oy: 480, u: 72, r: 12 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L5 = at(scene, 4), L7 = at(scene, 6), L8 = at(scene, 7);
  const page = L5;
  // card C
  const second = wf(scene, 0, 'same dot');
  const c1 = sq(scene, 1, 'four over sixteen');
  const fourOf = wf(scene, 1, 'four of');
  const oneOver4 = wf(scene, 1, 'one over four');
  const butAt = wf(scene, 1, 'but');
  const must = wf(scene, 1, 'different');
  // card D
  const own = wf(scene, 2, 'first dot');
  const four15 = wf(scene, 2, 'four over fifteen');
  const has4 = wf(scene, 3, 'four dots');
  const used = wf(scene, 3, 'already used');
  const three = wf(scene, 3, 'three');
  // card E
  const sixAt = wf(scene, 5, 'six pairs');
  const p02 = wf(scene, 5, 'zero and two');
  const p13 = wf(scene, 5, 'one and three');
  const twoSix = wf(scene, 5, 'two over six');
  const oneThree = wf(scene, 5, 'one over three');
  const yAt = wf(scene, 6, 'y has');
  const shareAt = wf(scene, 6, 'same x');
  // card A
  const every = wf(scene, 7, 'every dot');
  const out15 = wf(scene, 7, 'out of fifteen');
  const times = wf(scene, 8, 'one over six');
  const half25 = wf(scene, 8, 'two and a half');
  const noHalf = wf(scene, 8, 'half a partner');
  return (
    <>
      <Win from={0} to={page}>
        <TrapCard x={40} w={905} from={0} to={L3}>
          <Chip x={30} y={16} start={4} color={RED} size={60}>1/4</Chip>
          <GridSvg
            L={LC3}
            w={905}
            h={690}
            dot={(x, y) => {
              const on = f >= fourOf && kindOf(x, y) === 0;
              return { glow: on ? 1 : 0, col: GRN, p: on ? 1 : 0 };
            }}
          >
            <Ring L={LC3} p={[0, 0]} start={10} color={INK} r={LC3.r + 10} />
            <Ring L={LC3} p={[0, 0]} start={second} color={RED} r={LC3.r + 20} />
          </GridSvg>
          <Chip x={400} y={180} start={second} color={RED} size={48}>same dot!</Chip>
          <Label x={40} y={440} start={fourOf} size={48}>4 of 16 dots are green</Label>
          <EqSplit x={40} y={515} size={56} parts={[[T`\dfrac{4}{16}`, c1[0]], [T`= \dfrac{1}{4}`, oneOver4]]} />
          <Strike x={24} y={56} w={150} start={butAt} color={INK} />
          <Label x={400} y={290} start={must} size={48} color={OK} w={420}>points must be different</Label>
        </TrapCard>
        <TrapCard x={975} w={905} from={L3} to={INF}>
          <Chip x={30} y={16} start={L3 + 4} color={RED} size={60}>4/15</Chip>
          <GridSvg
            L={LC3}
            w={905}
            h={690}
            dot={(x, y) => {
              const first = x === 0 && y === 0;
              const on = f >= own && kindOf(x, y) === 0 && !(first && f >= used);
              return { glow: on ? 1 : 0, col: GRN, p: on ? 1 : 0 };
            }}
          >
            <Ring L={LC3} p={[0, 0]} start={L3 + 10} color={INK} r={LC3.r + 14} />
          </GridSvg>
          <Chip x={30} y={485} start={used} color={C.muted} size={48}>already used</Chip>
          <Eq x={420} y={170} start={four15} tex={T`\dfrac{4}{15}`} size={84} />
          <Label x={420} y={400} start={has4} size={56}>partners:</Label>
          <Label x={690} y={388} start={has4} size={72} weight={900}>4</Label>
          <Strike x={678} y={430} w={70} start={three} />
          <Label x={790} y={388} start={three} size={72} weight={900} color={OK}>3</Label>
          <Label x={40} y={580} start={three} size={48} color={OK}>only 3 are left to pick</Label>
          <Strike x={24} y={56} w={180} start={three + 12} color={INK} />
        </TrapCard>
      </Win>
      <Win from={page} to={INF}>
        <TrapCard x={40} w={905} from={page} to={L8}>
          <Chip x={30} y={16} start={page + 4} color={RED} size={60}>1/3</Chip>
          <Label x={40} y={120} start={wf(scene, 4, 'only x')} size={48}>only x is checked:<br />two different x-values</Label>
          {PAIRS.map((p, i) => {
            const green = i === 1 ? p02 : i === 4 ? p13 : INF;
            return (
              <Win key={p} from={sixAt + i * 6} to={L7}>
                <ChipStatic x={150 + (i % 3) * 220} y={290 + Math.floor(i / 3) * 104} green={green}>{p}</ChipStatic>
              </Win>
            );
          })}
          <EqSplit x={150} y={514} size={56} parts={[[T`\dfrac{2}{6}`, twoSix], [T`= \dfrac{1}{3}`, oneThree]]} />
          <Strike x={24} y={56} w={150} start={shareAt + 16} color={INK} />
          <Win from={L7} to={INF}>
            <GridSvg L={LC4} w={905} h={690}>
              <Ring L={LC4} p={[1, 0]} start={shareAt} color="#7b61ff" r={24} />
              <Ring L={LC4} p={[1, 2]} start={shareAt} color="#7b61ff" r={24} />
            </GridSvg>
          </Win>
          <Label x={420} y={350} start={yAt} size={56} color="#7b61ff">y must work too</Label>
        </TrapCard>
        <TrapCard x={975} w={905} from={L8} to={INF}>
          <Chip x={30} y={16} start={L8 + 4} color={RED} size={60}>1/6</Chip>
          <Label x={40} y={130} start={every} size={48} w={820}>every dot: same number of partners</Label>
          <Eq x={452} y={210} start={out15} center tex={T`\dfrac{\text{partners}}{15}`} size={64} />
          <EqSplit x={452} y={385} size={64} center parts={[[T`\dfrac{1}{6} \times 15`, times], [T`= 2\dfrac{1}{2}`, half25]]} />
          <Chip x={452} y={575} start={noHalf} color={RED} soft center size={56}>half a partner?</Chip>
          <Strike x={24} y={56} w={150} start={noHalf + 12} color={INK} />
        </TrapCard>
      </Win>
    </>
  );
};
const ChipStatic: React.FC<{ x: number; y: number; green: number; children: React.ReactNode }> = ({ x, y, green, children }) => {
  const f = useCurrentFrame();
  const g = f >= green;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: g ? OK : '#fff', color: g ? '#fff' : INK, border: `4px solid ${g ? OK : C.line}`, borderRadius: 18, padding: '4px 20px', fontSize: 48, fontWeight: 900, transform: `scale(${g ? 1.05 : 1})` }}>{children}</div>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nz = sq(scene, 0, 'zero one two nine');
  return (
    <>
      <GridSvg L={LV} n={3}>
        <Ticks L={LV} n={3} start={nz[0]} />
      </GridSvg>
      <Label x={900} y={200} start={wf(scene, 0, 'x and y')} size={56}><I>x</I> and <I>y</I> are each 0, 1 or 2</Label>
      <Label x={900} y={290} start={nz[3]} size={56} color="#7b61ff">→ 9 points</Label>
      <Label x={900} y={440} start={at(scene, 1)} size={52} w={960}>Pick two different points. Chance the midpoint has whole-number coordinates?</Label>
    </>
  );
};
const VarPause: SceneComponent = ({ scene }) => (
  <>
    <GridSvg L={{ ox: 300, oy: 790, u: 160, r: 18 }} n={3} />
    <VCard w={1240} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VLEG: [number, string, string][] = [[0, 'x even, y even', '4 dots'], [1, 'x even, y odd', '2 dots'], [2, 'x odd, y even', '2 dots'], [3, 'x odd, y odd', '1 dot']];
const V3 = [[0, 0], [2, 0], [0, 2], [2, 2]] as P2[];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5), L3 = at(scene, 2);
  const c = sq(scene, 0, 'four corners');
  const k2 = sq(scene, 1, 'even odd odd even two odd odd one');
  const pill = wf(scene, 2, 'count pairs');
  const g4 = wf(scene, 3, 'four corners');
  const grp2 = wf(scene, 3, 'group of two');
  const nop = wf(scene, 3, 'no partner');
  const six = wf(scene, 3, 'six pairs');
  const s5 = sq(scene, 4, 'six one one eight');
  const n5 = wf(scene, 4, 'nine times eight');
  const half = wf(scene, 4, 'halved');
  const t36 = wf(scene, 4, 'thirty six');
  const dv = wf(scene, 5, 'divide');
  const nine = wf(scene, 6, 'two');
  const end = lineEnd(scene, 6);
  const S4 = [c[0], k2[0], k2[2], k2[5]]; // chip + colour start per kind
  const CN = [c[0], k2[4], k2[4], k2[7]]; // count label start
  const sq4: [P2, P2][] = [[[0, 0], [2, 0]], [[2, 0], [2, 2]], [[2, 2], [0, 2]], [[0, 2], [0, 0]]];
  const dg: [P2, P2][] = [[[0, 0], [2, 2]], [[0, 2], [2, 0]]];
  return (
    <>
      <GridSvg
        L={LV}
        n={3}
        dot={(x, y) => {
          const kd = kindOf(x, y);
          const t = kd === 0 ? c[0] + (x / 2 + y) * 6 : S4[kd];
          return { col: KC[kd], p: ease(f, t, 10) };
        }}
      >
        <Ticks L={LV} n={3} />
        {sq4.map(([a, b], i) => <Seg key={i} L={LV} a={a} b={b} start={g4 + 2 + i * 10} color={GRN} w={7} />)}
        {dg.map(([a, b], i) => <Seg key={i} L={LV} a={a} b={b} start={g4 + 2 + (4 + i) * 10} color={GRN} w={7} />)}
        <Seg L={LV} a={[0, 1]} b={[2, 1]} start={grp2} color={KC[1]} w={7} />
        <Seg L={LV} a={[1, 0]} b={[1, 2]} start={grp2 + 14} color={KC[2]} w={7} />
      </GridSvg>
      {VLEG.map(([kd, t, cnt], i) => {
        const tail = ['6 pairs', '1 pair', '1 pair', 'no partner'][kd];
        const ts = [six, grp2, grp2 + 14, nop][kd];
        return (
          <div key={kd}>
            <Chip x={900} y={180 + i * 92} start={S4[kd]} color={KC[kd]} size={48}>{t}</Chip>
            <Label x={1350} y={188 + i * 92} start={CN[kd]} size={48} weight={900} color={KC[kd]}>{cnt}</Label>
            <Label x={1560} y={188 + i * 92} start={ts} size={48} weight={900} color={kd === 3 ? C.muted : KC[kd]}>→ {tail}</Label>
          </div>
        );
      })}
      <Win from={L3 - 2} to={L5 - 4}>
        <Chip x={900} y={575} start={pill} color="#7b61ff" soft size={48} radius={40}>
          <span>different sizes → count pairs<br />(like our second way)</span>
        </Chip>
      </Win>
      <EqSplit x={900} y={570} size={60} parts={[[T`6`, s5[0]], [T`{}+ 1`, s5[1]], [T`{}+ 1`, s5[2]], [T`= 8 \text{ good pairs}`, s5[3]]]} end={L6} />
      <EqSplit x={900} y={670} size={60} parts={[[T`9 \times 8`, n5], [T`{}\div 2`, half], [T`= 36 \text{ pairs}`, t36]]} end={L6} />
      <Eq x={900} y={585} start={wf(scene, 5, 'eight over thirty six')} end={dv} tex={T`\dfrac{8}{36}`} size={90} />
      <EqSplit x={900} y={585} size={90} lastColor={OK} parts={[[T`\dfrac{8 \div 4}{36 \div 4}`, dv], [T`= \dfrac{2}{9}`, nine]]} />
      <Badge x={1630} y={720} start={end} value={<span style={{ fontSize: 104, fontWeight: 900 }}>2/9</span>} />
      <Confetti x={1630} y={720} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  return (
    <>
      <GridSvg L={LS} dot={(x, y) => ({ col: KC[kindOf(x, y)], p: 1 })} />
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 620, top: 230, width: 1240, boxSizing: 'border-box', background: '#fff', border: `5px solid #7b61ff`, borderRadius: 30, padding: '20px 40px', fontSize: 56, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, 4) }}>
          <div>Midpoint whole <Tex tex={T`\iff`} size={60} /></div>
          <div><I>x</I> matches <I>x</I> and <I>y</I> matches <I>y</I>,</div>
          <div>in odd or even</div>
        </div>
      </Win>
      {[['4 groups', wf(scene, 1, 'four groups')], ['count pairs inside each group', wf(scene, 1, 'count')], ['÷ all the pairs', wf(scene, 1, 'divide')]].map(([t, s], i) => (
        <div key={i}>
          <Chip x={620} y={170 + i * 140} start={s as number} color="#7b61ff" soft size={52}>{t}</Chip>
          {i < 2 && <Label x={640} y={252 + i * 140} start={(s as number) + 8} size={48} color={C.muted}>↓</Label>}
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Happy dot hopping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-parity': Parity,
  'sol1-colors': Colors,
  'sol1-fix': Fix,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: VarPause,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the grey 4x4 grid, two tapped dots, a dashed segment, a "?" at its midpoint. No colours by kind, no answer.
export const Thumb: React.FC = () => {
  const L: Lay = { ox: 90, oy: 530, u: 150, r: 19 };
  const mx = gx(L, 1.5), my = gy(L, 0.5);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['A Dot in', <span key="u" style={{ color: RED }}>Between?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 620 }}>
        <GridSvg L={L} w={660} h={620} dot={(x, y) => ({ scale: (x === 0 && y === 0) || (x === 3 && y === 1) ? 1.35 : 1, ring: (x === 0 && y === 0) || (x === 3 && y === 1) ? INK : undefined })}>
          <line x1={gx(L, 0)} y1={gy(L, 0)} x2={gx(L, 3)} y2={gy(L, 1)} stroke={INK} strokeWidth={8} strokeDasharray="18 14" strokeLinecap="round" />
          <circle cx={mx} cy={my} r={20} fill="#fff" stroke={INK} strokeWidth={7} />
          <g transform={`translate(${mx + 10} ${my - 105})`}>
            <path d="M-20 34 L-30 70 L6 46 Z" fill="#fff" stroke={RED} strokeWidth={7} strokeLinejoin="round" />
            <circle r={58} fill="#fff" stroke={RED} strokeWidth={8} />
            <text y={24} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={RED}>?</text>
          </g>
        </GridSvg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
