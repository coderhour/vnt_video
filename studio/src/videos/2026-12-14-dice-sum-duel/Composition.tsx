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

export const SLUG = '2026-12-14-dice-sum-duel';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ANN = C.primary; // Ann = green
const BO = C.violet; // Bo = violet
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const GREY = '#aab2c5';
const BARC = '#b9c5e2';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` (exact words.json token, e.g. 'thirty-six') in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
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
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; r?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, r = 999, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: r, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

const CheckMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

/** Straight arrow with a label above it. */
const Arrow: React.FC<{ x1: number; x2: number; y: number; start: number; label?: string; color?: string; end?: number }> = ({ x1, x2, y, start, label, color = MET, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const xe = x1 + (x2 - x1) * p;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
        <line x1={x1} y1={y} x2={xe} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <polygon points={`${xe + 18},${y} ${xe - 8},${y - 18} ${xe - 8},${y + 18}`} fill={color} opacity={p} />
      </svg>
      {label && <Label x={(x1 + x2) / 2} y={y - 74} start={start} end={end} size={56} color={color}>{label}</Label>}
    </>
  );
};

// ---------- dice ----------
const PIPS: Record<number, number[]> = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/** A pip die (never a numeral). `faces` = [value, from-frame] list; the last one whose frame has passed is shown. `spin` flips it on a change. */
const Die: React.FC<{ x: number; y: number; s: number; color: string; faces: [number, number][]; start?: number; end?: number; spin?: boolean; ring?: string; still?: boolean }> = ({
  x, y, s, color, faces, start = 0, end = INF, spin = false, ring, still = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const lag = spin ? 8 : 0;
  let idx = 0;
  faces.forEach(([, t], i) => { if (f >= t + lag) idx = i; });
  const since = f - faces[idx][1];
  const bump = !spin && idx > 0 && since < 12 ? Math.sin((Math.PI * since) / 12) * 0.12 : 0;
  const ang = spin && faces.length > 1 ? ease(f, faces[1][1], 16) * 180 : 0;
  const pad = s * 0.2;
  const cell = (s - 2 * pad) / 2;
  const bw = Math.max(3, s * 0.05);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `scale(${still ? 1 : Math.min(1.08, pop(f, start)) + bump}) scaleX(${spin && faces.length > 1 ? Math.max(0.02, Math.abs(Math.cos((ang * Math.PI) / 180))) : 1})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: '#fff', border: `${bw}px solid ${color}`, borderRadius: s * 0.2, boxShadow: ring ? `0 0 0 ${bw + 3}px ${ring}, 0 4px 10px rgba(30,40,80,0.15)` : '0 4px 10px rgba(30,40,80,0.15)'}}>
        {PIPS[faces[idx][0]].map((k) => (
          <div key={k} style={{ position: 'absolute', width: s * 0.17, height: s * 0.17, borderRadius: '50%', background: C.ink, left: pad + (k % 3) * cell - s * 0.085 - bw, top: pad + Math.floor(k / 3) * cell - s * 0.085 - bw }} />
        ))}
      </div>
    </div>
  );
};

/** Two dice side by side. */
const Pair: React.FC<{ x: number; y: number; s: number; color: string; a: [number, number][]; b: [number, number][]; start?: number; end?: number; spin?: boolean }> = ({ x, y, s, color, a, b, start = 0, end = INF, spin = false }) => (
  <>
    <Die x={x} y={y} s={s} color={color} faces={a} start={start} end={end} spin={spin} />
    <Die x={x + s * 1.18} y={y} s={s} color={color} faces={b} start={start + 4} end={end} spin={spin} />
  </>
);
const F = (v: number, t = 0): [number, number][] => [[v, t]];

/** A roll chip: two mini dice in a coloured box (one roll of one player). */
const RollChip: React.FC<{ x: number; y: number; a: number; b: number; color: string; start: number; end?: number }> = ({ x, y, a, b, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 120, height: 62, boxSizing: 'border-box', border: `4px solid ${color}`, borderRadius: 16, background: '#fff', transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <Die x={8} y={7} s={40} color={color} faces={F(a)} start={0} />
      <Die x={64} y={7} s={40} color={color} faces={F(b)} start={0} />
    </div>
  );
};

// ---------- question card and choices ----------
const CH: [string, string][] = [['A', T`\dfrac{1}{36}`], ['B', T`\dfrac{1}{11}`], ['C', T`\dfrac{73}{648}`], ['D', T`\dfrac{1}{8}`], ['E', T`\dfrac{1}{6}`]];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; delay?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, delay = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, delay, 8) }}>
      Ann rolls {mk(m1, 'two fair six-sided dice')} and Bo rolls {mk(m2, 'two fair six-sided dice')}. What is the probability that {mk(m3, "Ann's sum equals Bo's sum")}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map(([l, tex], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? BO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: Math.max(48, size - 6), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : BO, fontWeight: 900 }}>{l}</span>
            <Tex tex={tex} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

/** A fraction with separately timed numerator and denominator; y = top of the numerator. Returns nothing before `tn`. */
const FH = (size: number) => Math.round(size * 1.25);
const fracNumY = (y: number, size: number) => y + FH(size) / 2;
const fracDenY = (y: number, size: number) => y + FH(size) + 26 + FH(size) / 2;
const Frac: React.FC<{ cx: number; y: number; num: string; den: string; size: number; tn: number; td: number; color?: string; end?: number }> = ({ cx, y, num, den, size, tn, td, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const H = FH(size);
  const W = Math.max(num.length, den.length) * size * 0.56 + 40;
  const box: React.CSSProperties = { position: 'absolute', left: cx - W / 2, width: W, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' };
  const o = 1 - ease(f, end - 7, 7);
  return (
    <div style={{ opacity: o }}>
      <div style={{ ...box, top: y, opacity: ease(f, tn, 8), transform: `translateY(${(1 - ease(f, tn, 10)) * 14}px)` }}><Tex tex={num} size={size} color={color} /></div>
      <div style={{ position: 'absolute', left: cx - W / 2, top: y + H + 8, width: W, height: 8, borderRadius: 4, background: color, opacity: ease(f, Math.min(tn, td), 8) }} />
      <div style={{ ...box, top: y + H + 26, opacity: ease(f, td, 8), transform: `translateY(${(1 - ease(f, td, 10)) * 14}px)` }}><Tex tex={den} size={size} color={color} /></div>
    </div>
  );
};

/** Small icon-like pair for "Ann vs Bo" (used in the intro, the question corner, and the pause cards). */
const DuelPanel: React.FC<{ scale?: number; showPill?: boolean; pillAt?: number; fiveAt?: number }> = ({ scale = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 60 * scale, top: 190 * scale, width: 1000 * scale, height: 500 * scale, background: '#fff', borderRadius: 40 * scale, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <Die x={110 * scale} y={290 * scale} s={140 * scale} color={ANN} faces={F(3)} />
    <Die x={290 * scale} y={290 * scale} s={140 * scale} color={ANN} faces={F(5)} />
    <Die x={640 * scale} y={290 * scale} s={140 * scale} color={BO} faces={F(6)} />
    <Die x={820 * scale} y={290 * scale} s={140 * scale} color={BO} faces={F(2)} />
    <div style={{ position: 'absolute', left: 460 * scale, top: 250 * scale, width: 160 * scale, textAlign: 'center', fontSize: 150 * scale, fontWeight: 900, lineHeight: 1, color: C.ink }}>=</div>
    <div style={{ position: 'absolute', left: 460 * scale, top: 205 * scale, width: 160 * scale, textAlign: 'center', fontSize: 80 * scale, fontWeight: 900, lineHeight: 1, color: AMB }}>?</div>
    <div style={{ position: 'absolute', left: 110 * scale, top: 460 * scale, width: 300 * scale, textAlign: 'center', fontSize: 56 * scale, fontWeight: 900, color: ANN }}>Ann</div>
    <div style={{ position: 'absolute', left: 640 * scale, top: 460 * scale, width: 320 * scale, textAlign: 'center', fontSize: 56 * scale, fontWeight: 900, color: BO }}>Bo</div>
    <div style={{ position: 'absolute', left: 60 * scale, top: 560 * scale, width: 1000 * scale, textAlign: 'center', fontSize: 58 * scale, fontWeight: 900 }}>
      <span style={{ color: ANN }}>Ann's sum</span> = <span style={{ color: BO }}>Bo's sum</span>
    </div>
  </>
);

/** The "total = 5" panel: one pair of grey dice 1 and 4. */
const FivePanel: React.FC<{ x: number; y: number; start: number; end?: number; labelAt: number }> = ({ x, y, start, end = INF, labelAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 640, height: 400, background: '#fff', borderRadius: 40, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Die x={130} y={70} s={150} color={GREY} faces={F(1)} />
      <Die x={360} y={70} s={150} color={GREY} faces={F(4)} />
      <Label x={320} y={270} start={labelAt} size={72} weight={900}>total = 5</Label>
    </div>
  );
};

// ---------- the mountain (bar chart of counts) ----------
const BASE = 660;
const UNIT = 58;
const BW = 100;
const MX = (i: number) => 280 + i * 140;
const COUNTS = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
type LabFn = (i: number, f: number) => { t: string | number; color?: string; sup?: boolean } | null;
const Mountain: React.FC<{
  counts?: number[]; totals?: number[]; x0?: number; gap?: number; base?: number; unit?: number; bw?: number;
  grow?: number[]; axisAt?: number; labelAt?: number[]; lab?: LabFn; hi?: [number, number][]; dim?: number[]; bar?: string; end?: number;
  chips?: Record<number, [number, number][]>; chipAt?: Record<number, number[]>; totalLabel?: boolean;
}> = ({
  counts = COUNTS, totals, x0 = 280, gap = 140, base = BASE, unit = UNIT, bw = BW, grow, axisAt = -999, labelAt, lab, hi = [], dim = [], bar = BARC, end = INF, chips = {}, chipAt = {}, totalLabel = true,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const n = counts.length;
  const tt = totals ?? counts.map((_, i) => i + 2);
  const cxs = (i: number) => x0 + i * gap;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0 - gap * 0.55, top: base, width: (n - 1) * gap + gap * 1.1, height: 8, borderRadius: 4, background: MET, opacity: ease(f, axisAt, 12) }} />
      {totalLabel && <div style={{ position: 'absolute', left: 30, top: base + 14, fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, axisAt, 12) }}>total</div>}
      {counts.map((c, i) => {
        const gs = grow ? grow[i] : -999;
        const h = unit * c * ease(f, gs, 16);
        const hs = hi.find(([k]) => k === i);
        const isHi = hs && f >= hs[1];
        const o = dim.length && !dim.includes(i) ? 0.22 : 1;
        const L = lab && labelAt && f >= labelAt[i] ? lab(i, f) : null;
        return (
          <div key={i}>
            {f >= gs && <div style={{ position: 'absolute', left: cxs(i) - bw / 2, top: base - h, width: bw, height: h, background: isHi ? AMB : bar, borderRadius: '10px 10px 0 0', opacity: o, boxShadow: isHi ? `0 0 0 5px rgba(245,159,10,0.35)` : 'none' }} />}
            <div style={{ position: 'absolute', left: cxs(i) - 70, top: base + 12, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, axisAt, 12) * o }}>{tt[i]}</div>
            {(chips[i] ?? []).map(([a, b], k) => {
              const cs = (chipAt[i] ?? [])[k] ?? 0;
              if (f < cs) return null;
              return (
                <div key={k} style={{ position: 'absolute', left: cxs(i) - 38, top: base - (k + 1) * 44 - 4, transform: `scale(${Math.min(1.1, pop(f, cs))})`, opacity: o }}>
                  <Die x={0} y={0} s={34} color={GREY} faces={F(a)} />
                  <Die x={40} y={0} s={34} color={GREY} faces={F(b)} />
                </div>
              );
            })}
            {L && (
              <div style={{ position: 'absolute', left: cxs(i) - 70, top: base - h - 72, width: 140, textAlign: 'center', fontSize: 56, fontWeight: 900, color: L.color ?? C.ink, transform: `scale(${Math.min(1.15, pop(f, labelAt![i]))})`, opacity: o }}>
                {L.t}
                {L.sup && <span style={{ position: 'absolute', top: -2, right: 6, fontSize: 48, color: AMB }}>²</span>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** A bracket under the axis labels with a value under it. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; label: string; color?: string; end?: number }> = ({ x1, x2, y, start, label, color = ANN, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x1} ${y - 18} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 18}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 100, top: y + 6, width: 200, textAlign: 'center', fontSize: 60, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};

// ---------- boxes with dots (dots-and-sticks) ----------
const BOXW = 360;
const BOXH = 200;
const BOXY = 190;
const BX = (i: number) => 120 + i * 450;
const dotXY = (bx: number, by: number, k: number) => ({ x: bx + 54 + (k % 5) * 68, y: by + 56 + Math.floor(k / 5) * 74 });
const BoxFrame: React.FC<{ x: number; y: number; color: string; start: number; end?: number; red?: boolean; glow?: boolean }> = ({ x, y, color, start, end = INF, red = false, glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: BOXW, height: BOXH, boxSizing: 'border-box', background: '#fff', border: `${red ? 9 : 6}px solid ${red ? RED : color}`, borderRadius: 28, transform: `scale(${Math.min(1.05, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: glow ? `0 0 28px ${RED}` : '0 4px 14px rgba(30,40,80,0.10)' }} />
  );
};
const Dot: React.FC<{ x: number; y: number; start: number; color?: string; end?: number; r?: number }> = ({ x, y, start, color = AMB, end = INF, r = 24 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 3px 8px rgba(30,40,80,0.2)' }} />;
};
const BOXCOL = [ANN, ANN, BO, BO];

// ---------- spinners ----------
const Spinner: React.FC<{ cx: number; cy: number; r: number; color: string; start?: number }> = ({ cx, cy, r, color, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pt = (a: number, rr: number) => [Math.cos((a * Math.PI) / 180) * rr, Math.sin((a * Math.PI) / 180) * rr];
  return (
    <svg style={{ position: 'absolute', left: cx - r - 14, top: cy - r - 24, transform: `scale(${Math.min(1.05, pop(f, start))})`, transformOrigin: `${r + 14}px ${r + 24}px` }} width={2 * r + 28} height={2 * r + 40} viewBox={`${-r - 14} ${-r - 24} ${2 * r + 28} ${2 * r + 40}`}>
      {[0, 1, 2, 3, 4].map((k) => {
        const a0 = -90 + k * 72 - 36;
        const [x0, y0] = pt(a0, r);
        const [x1, y1] = pt(a0 + 72, r);
        const [tx, ty] = pt(a0 + 36, r * 0.62);
        return (
          <g key={k}>
            <path d={`M 0 0 L ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1} Z`} fill={k % 2 ? '#fff' : `${color}30`} stroke={color} strokeWidth={5} />
            <text x={tx} y={ty + 2} textAnchor="middle" dominantBaseline="middle" fontSize={52} fontWeight={900} fill={C.ink}>{k + 1}</text>
          </g>
        );
      })}
      <polygon points={`0,${-r + 4} -16,${-r - 30} 16,${-r - 30}`} fill={C.ink} />
      <circle r={12} fill={color} />
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rightAt = wd(scene, 0, 'one');
  return (
    <>
      <Win from={0}>
        <DuelPanel />
      </Win>
      <Label x={1120} y={405} start={wd(scene, 0, 'or')} size={72} color={C.muted} weight={900}>or</Label>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, rightAt, 10) }}>
        <FivePanel x={1180} y={190} start={rightAt} labelAt={wd(scene, 0, 'five')} />
      </div>
      <Chip x={960} y={745} center start={wd(scene, 0, 'guess')} color={BO} size={60}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 20);
  const sc = 1 - 0.74 * k;
  const pulses = [wd(scene, 3, 'one', 0), wd(scene, 3, 'one', 1), wd(scene, 4, 'seventy-three'), wd(scene, 5, 'one', 0), wd(scene, 5, 'one', 1)];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 900, transformOrigin: '0 0', transform: `translate(${1380 * k}px, ${(110 - 190 * 0.26) * k}px) scale(${sc})` }}>
        <DuelPanel />
      </div>
      <QCard y={300} w={1800} sz={52} delay={12} m1={wd(scene, 1, 'two', 0)} m2={wd(scene, 1, 'two', 1)} m3={wd(scene, 2, "ann's")} />
      <ChoiceRow x={150} y={600} size={64} start={12} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const annSix = wd(scene, 1, 'six', 0);
  const boSix = wd(scene, 1, 'six', 1);
  const match = wd(scene, 1, 'match');
  const boxStyle = (color: string, x: number): React.CSSProperties => ({ position: 'absolute', left: x, top: 650, width: 360, height: 96, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color });
  const showAnn = f >= annSix;
  const showBo = f >= boSix;
  return (
    <>
      <QCard w={1800} sz={48} y={135} />
      <ChoiceRow x={60} y={310} size={52} />
      <Pair x={500} y={470} s={130} color={ANN} a={[[3, 0], [4, wd(scene, 1, 'four')]]} b={[[5, 0], [2, wd(scene, 1, 'two')]]} />
      <Pair x={1130} y={470} s={130} color={BO} a={[[6, 0], [5, wd(scene, 1, 'five')]]} b={[[2, 0], [1, wd(scene, 1, 'one')]]} />
      <div style={{ ...boxStyle(ANN, 440), opacity: ease(f, wd(scene, 0, 'player'), 10) }}>{showAnn ? <span style={{ fontSize: 72 }}>6</span> : "Ann's total"}</div>
      <div style={{ ...boxStyle(BO, 1070), opacity: ease(f, wd(scene, 0, 'player'), 10) }}>{showBo ? <span style={{ fontSize: 72 }}>6</span> : "Bo's total"}</div>
      <Label x={900} y={640} start={wd(scene, 0, 'equal')} size={110} weight={900}>=</Label>
      <CheckMark x={1500} y={640} start={match} size={110} />
      <Chip x={1650} y={657} start={match} color={OK} size={56}>match!</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={48} y={150} />
    <ChoiceRow x={60} y={480} size={52} />
    <Pair x={330} y={650} s={110} color={ANN} a={F(3)} b={F(5)} />
    <Label x={760} y={650} start={0} size={110} weight={900}>=</Label>
    <Pair x={850} y={650} s={110} color={BO} a={F(6)} b={F(2)} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count each total ----------
const Count: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const six = wd(scene, 0, 'six', 0);
  const axis = wd(scene, 2, 'now') + 4;
  const g = [wd(scene, 2, 'two'), wd(scene, 3, 'three'), -999, -999, -999, -999, -999, -999, -999, -999, -999];
  // remaining bars grow left to right as the counts are said
  const c3 = wd(scene, 4, 'three'), c4 = wd(scene, 4, 'four'), c5 = wd(scene, 4, 'five'), c6 = wd(scene, 4, 'six'), c7 = wd(scene, 4, 'seven');
  const down = [0, 5, 10, 15, 20].map((o) => wd(scene, 4, 'then') + o);
  const grow = [g[0], g[1], c3 - 14, c4 - 14, c5 - 14, c6 - 14, down[0] - 14, down[1] - 14, down[2] - 14, down[3] - 14, down[4] - 14];
  const labelAt = [wd(scene, 2, 'just'), wd(scene, 3, 'two', 1), c3, c4, c5, c6, down[0], down[1], down[2], down[3], down[4]];
  void c7;
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L2 + 30}>
        <Label x={480} y={140} start={0} size={56} color={ANN} weight={900}>Ann</Label>
        <Label x={1440} y={140} start={0} size={56} color={BO} weight={900}>Bo</Label>
        <Pair x={330} y={225} s={150} color={ANN} a={F(3, six)} b={F(5, six)} start={wd(scene, 0, 'two')} />
        <Pair x={1290} y={225} s={150} color={BO} a={F(6, six)} b={F(2, six)} start={wd(scene, 0, 'rolls')} />
        <EqSplit x={480} y={430} center size={72} parts={[[T`6 \times 6 =`, six], [T`\;36`, wd(scene, 0, 'thirty-six')]]} />
        <EqSplit x={1440} y={430} center size={72} parts={[[T`6 \times 6 =`, wd(scene, 0, 'for')], [T`\;36`, wd(scene, 0, 'for') + 4]]} />
      </Win>
      {/* L2 */}
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={330} center size={110} parts={[[T`36 \times 36 =`, wd(scene, 1, 'thirty-six', 0)], [T`\;1296`, wd(scene, 1, 'ninety-six')]]} lastColor={C.ink} />
        <Label x={960} y={480} start={wd(scene, 1, 'outcomes')} size={72} weight={900} color={MET}>outcomes</Label>
      </Win>
      <Chip x={1330} y={96} start={L3} color={MET} soft size={48}>
        <Tex tex={T`1296`} size={48} color={MET} /> outcomes
      </Chip>
      {/* L3 - L5 */}
      <Mountain grow={grow} axisAt={axis} labelAt={labelAt} lab={(i) => ({ t: COUNTS[i] })}
        hi={[[5, c7]]} chips={{ 0: [[1, 1]], 1: [[1, 2], [2, 1]] }}
        chipAt={{ 0: [wd(scene, 2, 'one', 0)], 1: [wd(scene, 3, 'one'), wd(scene, 3, 'two', 1)] }} />
    </>
  );
};

// ---------- solution 1: square each count ----------
const Square: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const f = useCurrentFrame();
  const nine = wd(scene, 1, 'nine');
  const ansL = [wd(scene, 0, 'three', 0) + 4, wd(scene, 0, 'three', 0) + 14, wd(scene, 0, 'three', 0) + 24];
  const boL = [0, 6, 12].map((o) => wd(scene, 0, 'bo') + o);
  const sq: number[] = [wd(scene, 2, 'one', 0), wd(scene, 2, 'four'), nine, wd(scene, 2, 'sixteen'), wd(scene, 2, 'twenty-five'), INF, wd(scene, 3, 'coming') + 4, wd(scene, 3, 'coming') + 10, wd(scene, 3, 'coming') + 16, wd(scene, 3, 'coming') + 22, wd(scene, 3, 'coming') + 28];
  sq[5] = wd(scene, 3, 'thirty-six');
  const L1y = [200, 270, 340];
  const rolls: [number, number][] = [[1, 3], [2, 2], [3, 1]];
  return (
    <>
      <Chip x={1330} y={96} start={0} color={MET} soft size={48}>
        <Tex tex={T`1296`} size={48} color={MET} /> outcomes
      </Chip>
      <Mountain labelAt={COUNTS.map(() => -999)} axisAt={-999} grow={COUNTS.map(() => -999)}
        hi={[[2, wd(scene, 0, 'four')], [5, wd(scene, 3, 'seven')]]}
        lab={(i, fr) => {
          const t = sq[i];
          if (fr >= t) {
            return { t: COUNTS[i] * COUNTS[i], color: i < 5 ? ANN : i === 5 ? AMB : BO, sup: fr < t + 26 };
          }
          return { t: COUNTS[i] };
        }} />
      {/* L1: Ann's and Bo's three rolls for total 4 */}
      <Win from={wd(scene, 0, "ann's")} to={L3}>
        <Label x={170} y={138} start={wd(scene, 0, "ann's")} size={48} color={ANN} weight={900}>Ann</Label>
        <Label x={480} y={138} start={wd(scene, 0, 'bo')} size={48} color={BO} weight={900}>Bo</Label>
        {rolls.map(([a, b], k) => <RollChip key={`a${k}`} x={110} y={L1y[k] - 4} a={a} b={b} color={ANN} start={ansL[k]} />)}
        {rolls.map(([a, b], k) => <RollChip key={`b${k}`} x={420} y={L1y[k] - 4} a={a} b={b} color={BO} start={boL[k]} />)}
        {/* L2: every Ann roll joins every Bo roll (3 x 3 = 9 links) */}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => {
            const p = ease(f, L2 + 8 + (a * 3 + b) * 3, 10);
            const y1 = L1y[a] + 27, y2 = L1y[b] + 27;
            return <line key={`${a}${b}`} x1={232} y1={y1} x2={232 + (418 - 232) * p} y2={y1 + (y2 - y1) * p} stroke={MET} strokeWidth={4} opacity={0.8 * p} />;
          }))}
        </svg>
        <EqSplit x={80} y={415} size={56} parts={[[T`3 \times 3 =`, wd(scene, 1, 'three', 0)], [T`9`, nine]]} lastColor={ANN} />
      </Win>
      <Card x={1190} y={200} w={680} h={150} start={wd(scene, 1, 'square')} color={ANN} />
      <Label x={1520} y={210} start={wd(scene, 1, 'square')} size={50} weight={900}>match count = (count)²</Label>
      <Label x={1520} y={273} start={wd(scene, 1, 'eleven')} size={52} weight={900} color={ANN}>11 totals</Label>
      {/* L3 */}
      <EqSplit x={80} y={185} size={56} parts={[[T`1`, sq[0]], [T`+\,4`, sq[1]], [T`+\,9`, sq[2] + 4], [T`+\,16`, sq[3]], [T`+\,25`, sq[4]], [T`=\,55`, wd(scene, 2, 'fifty-five')]]} lastColor={ANN} />
      <Bracket x1={MX(0) - 60} x2={MX(4) + 60} y={738} start={wd(scene, 2, 'fifty-five')} label="55" />
      {/* L4 */}
      <Bracket x1={MX(6) - 60} x2={MX(10) + 60} y={738} start={wd(scene, 3, 'fifty-five')} label="55" color={BO} />
      <EqSplit x={80} y={265} size={56} parts={[[T`6 \times 6 =`, wd(scene, 3, 'six', 0)], [T`36`, sq[5]]]} lastColor={AMB} />
      <EqSplit x={60} y={345} size={56} parts={[[T`55 + 55`, wd(scene, 3, 'again')], [T`+\,36`, sq[5] + 10], [T`=\,146`, wd(scene, 3, 'one')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 1);
  const SZ = 130;
  const y1 = 170;
  const halve = wd(scene, 0, 'halve');
  const SZ2 = 80;
  const y2 = 250;
  const ny = fracNumY(y2, SZ2), dy = fracDenY(y2, SZ2);
  const bar = (x: number, y: number, w: number, color: string, label: string, start: number, labelColor: string) => (
    <>
      <Label x={x - 20} y={y - 6} center={false} start={start} size={52} weight={900} color={labelColor}>{label}</Label>
    </>
  );
  void bar;
  const f = useCurrentFrame();
  const bw = (v: number, k: number) => v * 7 * ease(f, k, 24);
  return (
    <>
      <Win from={0} to={L3}>
        <Frac cx={470} y={y1} num={T`146`} den={T`1296`} size={SZ} tn={wd(scene, 0, 'forty-six')} td={wd(scene, 0, 'ninety-six')} />
        <Arrow x1={720} x2={1060} y={fracNumY(y1, SZ)} start={halve} label="÷ 2" end={L3} />
        <Arrow x1={720} x2={1060} y={fracDenY(y1, SZ)} start={halve + 6} label="÷ 2" end={L3} />
        <Frac cx={1400} y={y1} num={T`73`} den={T`648`} size={SZ} tn={wd(scene, 1, 'seventy-three')} td={wd(scene, 1, 'forty-eight')} color={OK} />
      </Win>
      <ChoiceRow x={60} y={640} size={60} greenAt={wd(scene, 1, 'c')} start={0} end={L3} />
      <Confetti x={1700} y={520} start={end} seed={3} />
      <Chime start={end} />
      {/* L3 */}
      <FivePanel x={110} y={200} start={wd(scene, 2, 'guess')} end={L4} labelAt={wd(scene, 2, 'five')} />
      <Frac cx={1250} y={230} num={T`4`} den={T`36`} size={150} tn={wd(scene, 2, 'four', 1)} td={wd(scene, 2, 'thirty-six', 1)} end={L4} />
      <Label x={1250} y={640} start={wd(scene, 2, 'four')} end={L4} size={56} weight={800} color={MET}>4 of the 36 rolls</Label>
      {/* L4 */}
      <Win from={L4}>
        <Frac cx={430} y={y2} num={T`4`} den={T`36`} size={SZ2} tn={L4 + 2} td={L4 + 2} />
        <Label x={640} y={ny - 28} start={L4 + 2} size={80} weight={900} center>=</Label>
        <Frac cx={940} y={y2} num={T`144`} den={T`1296`} size={SZ2} tn={wd(scene, 3, 'forty-four')} td={wd(scene, 3, 'ninety-six')} />
        {/* x36 arcs over the numerator and under the denominator */}
        <ArcArrow x1={440} x2={900} y={ny - 70} up start={wd(scene, 3, 'forty-four') - 12} label="×36" />
        <ArcArrow x1={440} x2={900} y={dy + 70} start={wd(scene, 3, 'forty-four') - 6} label="×36" />
        {/* match vs 144 */}
        <Label x={90} y={684} center={false} start={wd(scene, 3, 'matching')} size={52} weight={900} color={OK}>match: 146</Label>
        <Label x={90} y={764} center={false} start={wd(scene, 3, 'matching')} size={52} weight={900} color={MET}>total 5: 144</Label>
        <div style={{ position: 'absolute', left: 520, top: 686, width: bw(144, wd(scene, 3, 'matching')), height: 56, borderRadius: 14, background: OK }} />
        <div style={{ position: 'absolute', left: 520, top: 766, width: bw(144, wd(scene, 3, 'matching')), height: 56, borderRadius: 14, background: GREY }} />
        <div style={{ position: 'absolute', left: 520 + 144 * 7, top: 686, width: bw(2, wd(scene, 3, 'just')) , height: 56, borderRadius: 4, background: OK, opacity: 1 }} />
        <Chip x={520 + 146 * 7 + 24} y={681} start={wd(scene, 3, 'two')} color={AMB} size={52}>+2</Chip>
        <CheckMark x={520 + 146 * 7 + 190} y={673} start={wd(scene, 3, 'two') + 6} size={72} />
      </Win>
    </>
  );
};

/** A curved arrow from x1 to x2 (arch above if `up`, else below), label at the apex. */
const ArcArrow: React.FC<{ x1: number; x2: number; y: number; up?: boolean; start: number; label: string }> = ({ x1, x2, y, up = false, start, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 16);
  const peak = up ? y - 56 : y + 56;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${peak * 2 - y} ${x2} ${y}`} fill="none" stroke={MET} strokeWidth={7} strokeLinecap="round" />
        <polygon points={`${x2},${y + (up ? 6 : -6)} ${x2 - 22},${y + (up ? -14 : 14)} ${x2 + 14},${y + (up ? -16 : 16)}`} fill={MET} />
      </svg>
      <Label x={(x1 + x2) / 2} y={up ? peak - 62 : peak + 4} start={start} size={56} weight={900} color={MET}>{label}</Label>
    </div>
  );
};

// ---------- solution 2: the seven-minus swap ----------
const Swap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  const pairs: [number, number][] = [[1, 6], [2, 5], [3, 4]];
  const flipAt = wd(scene, 1, 'they');
  return (
    <>
      {/* L1: table */}
      <Win from={0} to={L2}>
        <Pair x={290} y={330} s={170} color={BO} a={F(3)} b={F(6)} />
        <Label x={480} y={230} start={0} size={56} color={BO} weight={900}>Bo's dice</Label>
        {pairs.map(([a, b], k) => (
          <Chip key={k} x={1050} y={190 + k * 120} start={wd(scene, 0, 'swap') + k * 8} color={BO} soft size={64}>{a} ↔ {b}</Chip>
        ))}
        <EqSplit x={1020} y={570} size={72} parts={[[T`x \to 7 - x`, wd(scene, 0, 'seven')]]} lastColor={BO} />
      </Win>
      {/* L2: flip 4,5 -> 3,2 */}
      <Win from={L2} to={L3}>
        <Label x={820} y={190} start={L2} size={56} color={BO} weight={900}>Bo's dice</Label>
        <Die x={560} y={290} s={190} color={BO} faces={[[4, wd(scene, 1, 'four')], [3, flipAt]]} start={wd(scene, 1, 'four') - 4} spin />
        <Die x={810} y={290} s={190} color={BO} faces={[[5, wd(scene, 1, 'five')], [2, flipAt + 6]]} start={wd(scene, 1, 'five') - 4} spin />
        <Chip x={800} y={600} center start={wd(scene, 1, 'still')} color={OK} soft size={56}>still fair: every face once</Chip>
      </Win>
      {/* L3: rows and the four dice */}
      <EqSplit x={100} y={160} size={60} parts={[[T`4 + 5 =`, wd(scene, 2, 'his')], [T`\;9`, wd(scene, 2, 'nine')]]} lastColor={BO} />
      <EqSplit x={100} y={245} size={60} parts={[[T`3 + 2 =`, wd(scene, 2, 'became')], [T`\;5`, wd(scene, 2, 'five')]]} lastColor={BO} />
      <EqSplit x={100} y={330} size={60} parts={[[T`5 = 14 - 9`, wd(scene, 2, 'fourteen')]]} />
      <Pair x={340} y={500} s={120} color={ANN} a={F(4, L3)} b={F(5, L3)} start={wd(scene, 2, 'so')} />
      <Label x={718} y={510} start={wd(scene, 2, 'so')} size={96} weight={900}>+</Label>
      <Pair x={790} y={500} s={120} color={BO} a={F(3, L3)} b={F(2, L3)} start={wd(scene, 2, 'so') + 6} />
      <EqSplit x={1130} y={510} size={96} parts={[[T`= 14`, wd(scene, 2, 'fourteen', 1)]]} lastColor={OK} />
      <CheckMark x={1500} y={505} start={wd(scene, 2, 'fourteen', 1) + 6} size={100} />
      <Chip x={960} y={690} center start={wd(scene, 2, 'all')} color={OK} size={56}>all 4 numbers add to 14</Chip>
    </>
  );
};

// ---------- solution 2: dots and sticks ----------
const SLOTX = (k: number) => 300 + 110 * k;
const Sticks: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  // arrangement: dot dot | dot dot dot dot | dot dot dot | dot
  const A = ['d', 'd', 's', 'd', 'd', 'd', 'd', 's', 'd', 'd', 'd', 's', 'd'];
  const dotSlots = A.map((t, k) => (t === 'd' ? k : -1)).filter((k) => k >= 0);
  const stickSlots = A.map((t, k) => (t === 's' ? k : -1)).filter((k) => k >= 0);
  const groupOf = (slot: number) => A.slice(0, slot).filter((t) => t === 's').length;
  const mv = ease(f, wd(scene, 1, 'choose'), 26);
  const flow = wd(scene, 1, 'get');
  const rowY = 520;
  const inBox = (k: number) => {
    const g = groupOf(dotSlots[k]);
    const j = dotSlots.slice(0, k).filter((s) => groupOf(s) === g).length;
    return dotXY(BX(g), BOXY, j + 1);
  };
  return (
    <>
      {/* boxes with their first dot */}
      {[0, 1, 2, 3].map((i) => <BoxFrame key={i} x={BX(i)} y={BOXY} color={BOXCOL[i]} start={wd(scene, 0, 'each') + i * 6} end={L3} />)}
      {[0, 1, 2, 3].map((i) => <Dot key={i} x={dotXY(BX(i), BOXY, 0).x} y={dotXY(BX(i), BOXY, 0).y} start={wd(scene, 0, 'one') + i * 5} color={GREY} end={L3} />)}
      <Label x={BX(0) + 390} y={BOXY + BOXH + 14} start={wd(scene, 0, 'starts')} end={L3} size={52} color={ANN} weight={900}>Ann's dice</Label>
      <Label x={BX(2) + 390} y={BOXY + BOXH + 14} start={wd(scene, 0, 'starts')} end={L3} size={52} color={BO} weight={900}>Bo's dice</Label>
      {/* L1 */}
      <EqSplit x={960} y={470} center size={84} end={L2} parts={[[T`14`, wd(scene, 0, 'fourteen')], [T`-\,4`, wd(scene, 0, 'four')], [T`=\,10`, wd(scene, 0, 'ten')]]} lastColor={OK} />
      <Label x={960} y={590} start={wd(scene, 0, 'extra')} end={L2} size={64} color={AMB} weight={900}>extra dots</Label>
      {/* L2 */}
      <Win from={L2} to={L3}>
        {Array.from({ length: 10 }, (_, k) => {
          const slotNow = k + (dotSlots[k] - k) * mv;
          const x = SLOTX(slotNow);
          const t = wd(scene, 1, 'ten') + k * 2;
          const fly = ease(f, flow + k * 1.4, 16);
          const b = inBox(k);
          return <Dot key={k} x={x + (b.x - x) * fly} y={rowY + (b.y - rowY) * fly} start={t} />;
        })}
        {Array.from({ length: 3 }, (_, j) => {
          const slotNow = 10 + j + (stickSlots[j] - (10 + j)) * mv;
          const lift = Math.sin(Math.PI * mv) * 90;
          const t = wd(scene, 1, 'three') + j * 6;
          if (f < t) return null;
          return <div key={j} style={{ position: 'absolute', left: SLOTX(slotNow) - 9, top: rowY - 50 - lift, width: 18, height: 100, borderRadius: 9, background: C.ink, transform: `scale(${Math.min(1.1, pop(f, t))})`, opacity: 1 - ease(f, flow + 8, 14) * 0.0 }} />;
        })}
        <Label x={960} y={600} start={wd(scene, 1, 'thirteen')} size={64} weight={900} color={MET}>13 spots</Label>
      </Win>
      {/* L3 */}
      <Win from={L3}>
        <div style={{ position: 'absolute', left: 340, top: 270, display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 640 }}>
            <div style={{ display: 'flex', gap: 14, height: 110, alignItems: 'center', fontSize: 80 }}>
              {[[T`13`, 'thirteen', 0], [T`\times 12`, 'twelve', 0], [T`\times 11`, 'eleven', 0]].map(([tx, w], i) => (
                <span key={i} style={{ opacity: ease(f, wd(scene, 2, w as string), 8), display: 'inline-block' }}><Tex tex={tx as string} size={80} /></span>
              ))}
            </div>
            <div style={{ width: 600, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, wd(scene, 2, 'over'), 8) }} />
            <div style={{ display: 'flex', gap: 14, height: 110, alignItems: 'center' }}>
              {[[T`3`, 'three', 1], [T`\times 2`, 'two', 0], [T`\times 1`, 'one', 0]].map(([tx, w], i) => (
                <span key={i} style={{ opacity: ease(f, wd(scene, 2, w as string), 8), display: 'inline-block' }}><Tex tex={tx as string} size={80} /></span>
              ))}
            </div>
          </div>
          <span style={{ opacity: ease(f, wd(scene, 2, 'is'), 8), display: 'inline-block' }}><Tex tex={T`=`} size={80} /></span>
          <span style={{ opacity: ease(f, wd(scene, 2, 'eighty-six'), 8), display: 'inline-block' }}><Tex tex={T`286`} size={110} color={OK} /></span>
        </div>
        <Label x={960} y={600} start={wd(scene, 2, 'over')} size={56} color={MET} weight={900}>ways to place the 3 sticks</Label>
      </Win>
    </>
  );
};

// ---------- solution 2: remove the overflows ----------
const Fix: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const BXG = 780, BYG = 200;
  const give = wd(scene, 0, 'give');
  const sixX = wd(scene, 0, 'six', 1);
  const hop = Math.floor(Math.max(0, f - wd(scene, 2, 'four', 0)) / 20) % 4;
  const hopOn = f >= wd(scene, 2, 'four', 0) && f < wd(scene, 2, 'four', 1) + 20;
  const rowY = 530;
  const rx = (k: number) => 960 - 3 * 120 + k * 120;
  const arr2 = ['d', 'd', 's', 'd', 's', 'd', 's'];
  return (
    <>
      {/* L1 + L2: one overflowing box, then the greedy box */}
      <Win from={0} to={L3}>
        <BoxFrame x={BXG} y={BYG} color={ANN} start={wd(scene, 0, 'die')} red={f >= give} glow={f >= give} />
        <Dot x={dotXY(BXG, BYG, 0).x} y={dotXY(BXG, BYG, 0).y} start={wd(scene, 0, 'die')} color={GREY} />
        {Array.from({ length: 6 }, (_, k) => <Dot key={k} x={dotXY(BXG, BYG, k + 1).x} y={dotXY(BXG, BYG, k + 1).y} start={sixX + k * 6} />)}
        <Cross x={BXG + BOXW + 30} y={BYG + 55} start={wd(scene, 0, 'dots')} end={give} size={90} />
        <Label x={BXG + BOXW / 2} y={BYG + BOXH + 20} start={wd(scene, 0, 'dots')} end={give} size={64} color={RED} weight={900}>past 6!</Label>
        <Label x={BXG + BOXW / 2} y={BYG + BOXH + 20} start={wd(scene, 0, 'first')} size={60} color={RED} weight={900}>6 extra first</Label>
      </Win>
      {/* L2 */}
      <Win from={L2} to={L3}>
        {Array.from({ length: 7 }, (_, k) => {
          const isD = arr2[k] === 'd';
          const t = isD ? wd(scene, 1, 'four') + Math.floor(arr2.slice(0, k).filter((x) => x === 'd').length) * 6 : wd(scene, 1, 'three') + arr2.slice(0, k).filter((x) => x === 's').length * 6;
          if (isD) return <Dot key={k} x={rx(k)} y={rowY + 50} start={t} />;
          if (f < t) return null;
          return <div key={k} style={{ position: 'absolute', left: rx(k) - 9, top: rowY, width: 18, height: 100, borderRadius: 9, background: C.ink, transform: `scale(${Math.min(1.1, pop(f, t))})` }} />;
        })}
        <Label x={960} y={650} start={wd(scene, 1, 'seven')} size={64} weight={900} color={MET}>7 spots</Label>
        <EqSplit x={960} y={740} center size={72} parts={[[<span key="a">choose 3 of 7 =</span>, wd(scene, 1, 'same')], [T`35`, wd(scene, 1, 'thirty-five')]]} lastColor={OK} />
      </Win>
      {/* L3 - L4: the four boxes */}
      <Win from={L3} to={L5}>
        {[0, 1, 2, 3].map((i) => <BoxFrame key={i} x={BX(i)} y={BOXY} color={BOXCOL[i]} start={L3} red={(hopOn && hop === i && f < L4) || (f >= L4 && i < 2)} glow={(hopOn && hop === i && f < L4) || (f >= L4 && i < 2)} />)}
        {[0, 1, 2, 3].map((i) => <Dot key={i} x={dotXY(BX(i), BOXY, 0).x} y={dotXY(BX(i), BOXY, 0).y} start={L3} color={GREY} />)}
        <Label x={BX(hop) + 180} y={BOXY - 70} start={wd(scene, 2, 'greedy')} end={L4} size={52} color={RED} weight={900}>greedy?</Label>
      </Win>
      <EqSplit x={960} y={470} center size={84} end={L4} parts={[[T`4 \times`, wd(scene, 2, 'four', 1)], [T`35`, wd(scene, 2, 'thirty-five')], [T`=\,140`, wd(scene, 2, 'forty')]]} lastColor={OK} />
      {/* L4 */}
      <Label x={960} y={470} start={wd(scene, 3, 'twelve')} end={L5} size={72} color={RED} weight={900}>12 dots needed &gt; 10 dots</Label>
      <Chip x={960} y={590} center start={wd(scene, 3, 'overlap')} end={L5} color={RED} soft size={56}>can't happen!</Chip>
      <Chip x={960} y={730} center start={wd(scene, 3, 'subtract')} end={L5} color={ANN} size={60}>Now subtract</Chip>
      {/* L5 */}
      <EqSplit x={960} y={300} center size={110} parts={[[T`286`, wd(scene, 4, 'two')], [T`-\,140`, wd(scene, 4, 'minus')], [T`=\,146`, wd(scene, 4, 'forty-six')]]} lastColor={OK} end={L6} />
      <CheckMark x={1500} y={290} start={wd(scene, 4, 'forty-six') + 4} size={110} />
      <Chip x={960} y={520} center start={wd(scene, 4, 'same')} end={L6} color={ANN} soft size={60}>same as Solution 1</Chip>
      {/* L6 */}
      <Card x={160} y={230} w={1600} h={330} start={L6} color={BO} />
      <Label x={960} y={270} start={wd(scene, 5, 'when')} size={60} color={C.muted} weight={800}>When would you pick this way?</Label>
      <Label x={960} y={380} start={wd(scene, 5, 'swap')} size={60} weight={900} color={BO}>Swap → 2 equal totals</Label>
      <Label x={960} y={460} start={wd(scene, 5, 'into')} size={60} weight={900} color={BO}>become one fixed total</Label>
    </>
  );
};

// ---------- traps ----------
const Hdr: React.FC<{ letter: string; tex: string; start: number; end: number }> = ({ letter, tex, start, end }) => (
  <Chip x={150} y={185} start={start} end={end} color={RED} size={60} r={40}>
    <span>{letter}</span>
    <Tex tex={tex} size={64} color="#fff" />
  </Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const f = useCurrentFrame();
  const ghost = (i: number) => wd(scene, 1, 'treats') + i * 3;
  const BASEY = 700;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      <Hdr letter="A" tex={T`\dfrac{1}{36}`} start={wd(scene, 0, 'one')} end={L2} />
      <Hdr letter="B" tex={T`\dfrac{1}{11}`} start={wd(scene, 1, 'one')} end={L3} />
      <Hdr letter="D" tex={T`\dfrac{1}{8} = \dfrac{81}{648}`} start={wd(scene, 2, 'one')} end={L4} />
      <Hdr letter="E" tex={T`\dfrac{1}{6}`} start={wd(scene, 3, 'one')} end={INF} />
      {/* A */}
      <Win from={wd(scene, 0, "ann's")} to={L2}>
        <Pair x={300} y={400} s={150} color={ANN} a={F(2)} b={F(4)} />
        <Pair x={1000} y={400} s={150} color={BO} a={F(4)} b={F(2)} />
        <Label x={375} y={565} start={0} size={52} color={ANN} weight={900}>Ann</Label>
        <Label x={1075} y={565} start={0} size={52} color={BO} weight={900}>Bo</Label>
        <Label x={820} y={400} start={wd(scene, 0, 'exact')} size={130} weight={900} color={RED}>≠</Label>
        <Label x={820} y={550} start={wd(scene, 0, 'exact')} size={52} weight={900} color={RED}>not a copy</Label>
        <Label x={820} y={620} start={wd(scene, 0, 'total')} size={52} weight={900} color={OK}>same total</Label>
        <Label x={960} y={710} start={wd(scene, 0, 'not')} size={60} weight={900} color={RED}>exact copy only = 1 in 36</Label>
      </Win>
      {/* B */}
      <Win from={L2} to={L3}>
        {COUNTS.map((_, i) => {
          const s = ghost(i);
          if (f < s) return null;
          const h = 3.27 * 58 * ease(f, s, 12);
          return <div key={i} style={{ position: 'absolute', left: MX(i) - 50, top: BASEY - h, width: 100, height: h, boxSizing: 'border-box', border: `5px dashed ${RED}`, background: 'rgba(239,67,67,0.12)', borderRadius: '10px 10px 0 0' }} />;
        })}
        <Mountain totalLabel={false} base={BASEY} unit={58} axisAt={L2} grow={COUNTS.map(() => -999)} dim={[]} end={L3} labelAt={COUNTS.map((_, i) => (i === 5 ? wd(scene, 1, 'six') : i === 0 ? wd(scene, 1, 'one', 1) : INF))} lab={(i) => ({ t: COUNTS[i], color: RED })} />
        <Chip x={1230} y={250} start={wd(scene, 1, 'eleven')} color={RED} soft size={56}>11 equal bars?</Chip>
      </Win>
      {/* D */}
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: 560, top: 740 - 81 * 4.5 * ease(f, wd(scene, 2, 'eighty-one'), 20), width: 280, height: 81 * 4.5 * ease(f, wd(scene, 2, 'eighty-one'), 20), background: RED, borderRadius: '14px 14px 0 0' }} />
        <div style={{ position: 'absolute', left: 1080, top: 740 - 73 * 4.5 * ease(f, wd(scene, 2, 'eighty-one') + 14, 20), width: 280, height: 73 * 4.5 * ease(f, wd(scene, 2, 'eighty-one') + 14, 20), background: OK, borderRadius: '14px 14px 0 0' }} />
        <Label x={700} y={740 - 81 * 4.5 - 62} start={wd(scene, 2, 'eighty-one') + 12} size={56} weight={900} color={RED}>81</Label>
        <Label x={1220} y={740 - 73 * 4.5 - 62} start={wd(scene, 2, 'eighty-one') + 26} size={56} weight={900} color={OK}>73</Label>
        <Label x={960} y={748} start={wd(scene, 2, 'six')} size={48} color={MET} weight={800}>out of 648</Label>
        <Chip x={1480} y={235} center start={wd(scene, 2, 'close')} color={RED} soft size={52}>close, but too big</Chip>
      </Win>
      {/* E */}
      <Win from={L4}>
        <Mountain totalLabel={false} base={BASEY} unit={58} axisAt={L4} grow={COUNTS.map(() => -999)} dim={[5]} hi={[[5, wd(scene, 3, 'seven')]]} labelAt={COUNTS.map(() => INF)} lab={() => null} />
        <EqSplit x={1130} y={185} size={60} parts={[[T`\dfrac{6}{36} = \dfrac{1}{6}`, wd(scene, 3, 'rolls')]]} />
        <Label x={380} y={225} center={false} start={wd(scene, 3, 'bo')} size={50} weight={900} color={RED}>only Bo's chance of a 7</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const SPY = 560;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 160, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
        Ann and Bo each spin <Mark on={wd(scene, 0, 'two', 0)}>two spinners numbered 1 to 5</Mark>. What's the probability the totals match?
      </div>
      <Spinner cx={380} cy={SPY} r={125} color={ANN} start={wd(scene, 0, 'ann')} />
      <Spinner cx={680} cy={SPY} r={125} color={ANN} start={wd(scene, 0, 'ann') + 6} />
      <Label x={960} y={SPY - 100} start={wd(scene, 0, 'totals')} size={150} weight={900}>=</Label>
      <Spinner cx={1240} cy={SPY} r={125} color={BO} start={wd(scene, 0, 'bo')} />
      <Spinner cx={1540} cy={SPY} r={125} color={BO} start={wd(scene, 0, 'bo') + 6} />
      <Label x={530} y={SPY + 160} start={wd(scene, 0, 'ann')} size={56} weight={900} color={ANN}>Ann</Label>
      <Label x={1390} y={SPY + 160} start={wd(scene, 0, 'bo')} size={56} weight={900} color={BO}>Bo</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 160, width: 1250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35 }}>
      Ann and Bo each spin two spinners numbered 1 to 5. What's the probability the totals match?
    </div>
    <Spinner cx={200} cy={600} r={100} color={ANN} />
    <Spinner cx={450} cy={600} r={100} color={ANN} />
    <Label x={640} y={540} start={0} size={110} weight={900}>=</Label>
    <Spinner cx={830} cy={600} r={100} color={BO} />
    <Spinner cx={1080} cy={600} r={100} color={BO} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VCOUNTS = [1, 2, 3, 4, 5, 4, 3, 2, 1];
const VX = (i: number) => 330 + i * 160;
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const cnt = [wd(scene, 0, 'one'), wd(scene, 0, 'two'), wd(scene, 0, 'three'), wd(scene, 0, 'four'), wd(scene, 0, 'five', 1)];
  const fall = [0, 1, 2, 3].map((k) => wd(scene, 0, 'fall') + k * 5);
  const gr = [...cnt, ...fall];
  const sqAt = [wd(scene, 1, 'one'), wd(scene, 1, 'four'), wd(scene, 1, 'nine'), wd(scene, 1, 'sixteen'), wd(scene, 2, 'twenty-five'), wd(scene, 2, 'coming') + 0, wd(scene, 2, 'down'), wd(scene, 2, 'as'), wd(scene, 2, 'well')];
  const PEAK = 4;
  const y1 = 290;
  const SZ = 120;
  const ny = fracNumY(y1, SZ), dy = fracDenY(y1, SZ);
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={80} y={175} size={56} parts={[[T`5 \times 5 =`, wd(scene, 0, 'five', 0)], [T`25`, wd(scene, 0, 'twenty-five')]]} lastColor={C.ink} />
        <Label x={500} y={176} center={false} start={wd(scene, 0, 'each')} size={52} color={MET} weight={900}>each player</Label>
        <Mountain counts={VCOUNTS} totals={[2, 3, 4, 5, 6, 7, 8, 9, 10]} x0={VX(0)} gap={160} base={660} unit={64} bw={110} grow={gr.map((g) => g - 14)} axisAt={wd(scene, 0, 'counts')} labelAt={gr}
          hi={[[PEAK, sqAt[4]]]}
          lab={(i, fr) => {
            const t = sqAt[i] ?? INF;
            const left = i < 4, right = i > 4;
            if (!(left || right || i === PEAK)) return { t: VCOUNTS[i] };
            if (fr >= t) return { t: VCOUNTS[i] * VCOUNTS[i], color: left ? ANN : i === PEAK ? AMB : BO, sup: fr < t + 26 };
            return { t: VCOUNTS[i] };
          }} />
        <EqSplit x={80} y={265} size={56} parts={[[T`1`, sqAt[0]], [T`+\,4`, sqAt[1]], [T`+\,9`, sqAt[2]], [T`+\,16`, sqAt[3]], [T`=\,30`, wd(scene, 1, 'thirty')]]} lastColor={ANN} />
        <Bracket x1={VX(0) - 70} x2={VX(3) + 70} y={738} start={wd(scene, 1, 'thirty')} label="30" />
        <Bracket x1={VX(5) - 70} x2={VX(8) + 70} y={738} start={wd(scene, 2, 'thirty')} label="30" color={BO} />
        <EqSplit x={880} y={175} size={56} parts={[[T`30 + 30`, wd(scene, 2, 'thirty')], [T`+\,25`, wd(scene, 2, 'twenty-five')], [T`=\,85`, wd(scene, 2, 'eighty-five')]]} lastColor={OK} />
      </Win>
      {/* L4 - L5 */}
      <Win from={L4}>
        <EqSplit x={960} y={150} center size={72} parts={[[T`25 \times 25 =`, wd(scene, 3, 'twenty-five', 0)], [T`625`, wd(scene, 3, 'twenty-five', 2)]]} />
        <Frac cx={430} y={y1} num={T`85`} den={T`625`} size={SZ} tn={wd(scene, 3, 'divide')} td={wd(scene, 3, 'divide')} />
        <Arrow x1={680} x2={1000} y={ny} start={wd(scene, 3, 'by')} label="÷ 5" />
        <Arrow x1={680} x2={1000} y={dy} start={wd(scene, 3, 'by') + 6} label="÷ 5" />
        <Frac cx={1380} y={y1} num={T`17`} den={T`125`} size={SZ + 30} tn={wd(scene, 4, 'seventeen')} td={wd(scene, 4, 'one')} color={OK} />
      </Win>
      <Confetti x={1560} y={560} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  const steps: [string, string, string, number][] = [
    ['Count', 'each total', '▮▮▮', wd(scene, 0, 'idea')],
    ['Square', 'each count, add', '²', wd(scene, 0, 'square')],
    ['Divide', 'by all outcomes', '÷', wd(scene, 0, 'divide')],
  ];
  return (
    <>
      <Win from={0} to={L2 + 12}>
        <Label x={960} y={170} start={0} size={64} weight={900} color={MET}>The big idea</Label>
        {steps.map(([a, b, icon, t], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 80 + i * 620, top: 290, width: 540, height: 400, boxSizing: 'border-box', background: '#fff', border: `6px solid ${[ANN, BO, AMB][i]}`, borderRadius: 32, opacity: ease(f, t, 10), transform: `translateY(${(1 - ease(f, t, 12)) * 20}px)`, textAlign: 'center', padding: '30px 20px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
              <div style={{ fontSize: 130, fontWeight: 900, color: [ANN, BO, AMB][i], lineHeight: 1.1, height: 150 }}>{icon}</div>
              <div style={{ fontSize: 66, fontWeight: 900, marginTop: 18 }}>{a}</div>
              <div style={{ fontSize: 54, fontWeight: 800, color: C.muted, marginTop: 8 }}>{b}</div>
            </div>
            {i < 2 && <div style={{ position: 'absolute', left: 620 + i * 620, top: 440, width: 80, textAlign: 'center', fontSize: 80, fontWeight: 900, color: MET, opacity: ease(f, steps[i + 1][3], 10) }}>→</div>}
          </div>
        ))}
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Duel a friend with four dice tonight. Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count,
  'sol1-square': Square,
  'sol1-answer': Answer1,
  'sol2-swap': Swap,
  'sol2-sticks': Sticks,
  'sol2-fix': Fix,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): Ann's and Bo's dice with "= ?". No answer, no fractions.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', <span key="u" style={{ color: RED }}>Total?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Die x={90} y={0} s={200} color={ANN} faces={F(3)} still />
      <Die x={350} y={0} s={200} color={ANN} faces={F(5)} still />
      <div style={{ position: 'absolute', left: 0, top: 215, width: 640, textAlign: 'center', fontSize: 150, fontWeight: 900, lineHeight: 1, color: C.ink }}>
        =<span style={{ color: AMB, fontSize: 110, marginLeft: 20 }}>?</span>
      </div>
      <Die x={90} y={420} s={200} color={BO} faces={F(6)} still />
      <Die x={350} y={420} s={200} color={BO} faces={F(2)} still />
    </div>
  </ThumbFrame>
);

export type { Scene };
