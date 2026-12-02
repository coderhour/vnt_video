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

export const SLUG = '2026-12-01-round-table-committee';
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
const MET = '#8d9ab3';
const WOOD = '#f3efe8';
const WOODL = '#c9bfae';
const GREYF = '#d9dce4';
const GREYS = '#9aa0ae';
const GOLD = '#f5b301';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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

const T_ = (s: string | number) => T`${s}`;
void T_;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
void gc;
const W = (t: string) => <span>{t}</span>;
const lerp = (a: number, b: number, e: number) => a + (b - a) * e;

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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;


// ---------- the round table ----------
const ang = (n: number, k: number) => ((-90 + (360 / n) * (k - 1)) * Math.PI) / 180;
const P = (cx: number, cy: number, R: number, n: number, k: number) => ({ x: cx + R * Math.cos(ang(n, k)), y: cy + R * Math.sin(ang(n, k)) });

type Seat = { fill?: string; stroke?: string; ex?: boolean; ring?: string; crown?: boolean; hide?: boolean; pulse?: number };

const CrownSvg: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-22 0 L-26 -30 L-11 -15 L0 -36 L11 -15 L26 -30 L22 0 Z" fill={GOLD} stroke="#b88700" strokeWidth={3} strokeLinejoin="round" />
  </g>
);

const Table: React.FC<{
  cx: number; cy: number; R: number; r: number; n?: number; fs?: number; nums?: boolean;
  appear?: (k: number) => number; st?: (k: number, f: number) => Seat; end?: number;
}> = ({ cx, cy, R, r, n = 10, fs = 48, nums = true, appear = () => 0, st = () => ({}), end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx={cx} cy={cy} r={R * 0.7} fill={WOOD} stroke={WOODL} strokeWidth={6} />
      {Array.from({ length: n }, (_, i) => {
        const k = i + 1;
        const a = appear(k);
        if (f < a) return null;
        const s = st(k, f);
        const { x, y } = P(cx, cy, R, n, k);
        const sc = Math.min(1, pop(f, a));
        if (s.hide) {
          return <circle key={k} cx={x} cy={y} r={r} fill="none" stroke={WOODL} strokeWidth={4} strokeDasharray="8 8" opacity={0.9} />;
        }
        const green = s.fill === GRN;
        const pl = s.pulse ? 1 + 0.12 * Math.sin(Math.PI * s.pulse) : 1;
        return (
          <g key={k} transform={`translate(${x} ${y}) scale(${sc * pl})`}>
            {s.ring && <circle r={r + 11} fill="none" stroke={s.ring} strokeWidth={7} />}
            <circle r={r} fill={s.fill ?? '#fff'} stroke={s.stroke ?? GREYS} strokeWidth={5} />
            {nums && (
              <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={fs} fontWeight={900} fill={green ? '#fff' : s.ex ? GREYS : C.ink} fontFamily="inherit">{k}</text>
            )}
            {s.ex && (
              <g transform={`translate(${r * 0.72} ${-r * 0.72})`}>
                <circle r={r * 0.42} fill="#6b7280" />
                <path d={`M${-r * 0.2} ${-r * 0.2} L${r * 0.2} ${r * 0.2} M${r * 0.2} ${-r * 0.2} L${-r * 0.2} ${r * 0.2}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
              </g>
            )}
            {s.crown && <CrownSvg x={0} y={-r - 6} s={r / 36} />}
          </g>
        );
      })}
    </svg>
  );
};

/** A coloured arc along the ring (angles in degrees, clockwise, 0 = 3 o'clock). */
const Arc: React.FC<{ cx: number; cy: number; Ra: number; a1: number; a2: number; color: string; w?: number; start: number; end?: number }> = ({ cx, cy, Ra, a1, a2, color, w = 14, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = (a: number) => [cx + Ra * Math.cos((a * Math.PI) / 180), cy + Ra * Math.sin((a * Math.PI) / 180)];
  const [x1, y1] = p(a1);
  const [x2, y2] = p(a2);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <path d={`M${x1} ${y1} A${Ra} ${Ra} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
    </svg>
  );
};

/** Arc between two seats' angles (degrees). */
const seatDeg = (n: number, k: number) => -90 + (360 / n) * (k - 1);

/** Red cross between two seats. */
const BetweenX: React.FC<{ cx: number; cy: number; R: number; n: number; k1: number; k2: number; start: number; size?: number }> = ({ cx, cy, R, n, k1, k2, start, size = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a = P(cx, cy, R, n, k1);
  const b = P(cx, cy, R, n, k2);
  const x = (a.x + b.x) / 2;
  const y = (a.y + b.y) / 2;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(${x} ${y}) scale(${Math.min(1.1, pop(f, start))})`}>
        <circle r={size * 1.15} fill="#fff" stroke={RED} strokeWidth={5} />
        <path d={`M${-size * 0.6} ${-size * 0.6} L${size * 0.6} ${size * 0.6} M${size * 0.6} ${-size * 0.6} L${-size * 0.6} ${size * 0.6}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** A seat that slides from the table into a straight row (disc -> square). */
const Mover: React.FC<{
  x0: number; y0: number; x1: number; y1: number; start: number; dur?: number; appear?: number; drop?: number;
  s0?: number; s1?: number; rad0?: number; rad1?: number; fill?: string; stroke?: string; color?: string;
  label?: string | number; labelAt?: number; end?: number;
}> = ({ x0, y0, x1, y1, start, dur = 28, appear = 0, drop = 0, s0 = 80, s1 = 96, rad0 = 0.5, rad1 = 0.17, fill = '#fff', stroke = '#cfd4e2', color = C.ink, label, labelAt = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < appear || f >= end) return null;
  const e = ease(f, start, dur);
  const x = lerp(x0, x1, e);
  const y = lerp(y0, y1, e) - drop * (1 - ease(f, appear, 18));
  const size = lerp(s0, s1, e);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: lerp(rad0, rad1, e) * size, background: fill, border: `5px solid ${stroke}`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, appear, 8) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }}>
      {label !== undefined && f >= labelAt ? label : null}
    </div>
  );
};

/** Cells of a straight row (seat squares). centers: cellX. */
const cellX = (cxm: number, n: number, i: number) => cxm - (n * 96 + (n - 1) * 16) / 2 + 48 + i * 112;

/** Empty seats (white squares) with purple gap slots between and at both ends. */
const gx = (cx: number, n: number, j: number) => cx - n * 80 + j * 160; // slot centre j (0..n)
const GapRow: React.FC<{ cx: number; y: number; n: number; sq: number[]; sl: number[]; sqEnd?: number; slEnd?: number; start?: number }> = ({ cx, y, n, sq, sl, sqEnd = INF, slEnd = INF }) => {
  const f = useCurrentFrame();
  const yc = y + 48;
  return (
    <>
      {Array.from({ length: n + 1 }, (_, j) => {
        if (f < sl[j] || f >= slEnd) return null;
        const p = ease(f, sl[j], 10);
        return <div key={`s${j}`} style={{ position: 'absolute', left: gx(cx, n, j) - 12, top: yc - 65, width: 24, height: 130, borderRadius: 12, background: VIO, transformOrigin: '50% 50%', transform: `scaleY(${p})`, opacity: p * (1 - ease(f, slEnd - 7, 7)) }} />;
      })}
      {Array.from({ length: n }, (_, i) => {
        if (f < sq[i] || f >= sqEnd) return null;
        const p = pop(f, sq[i]);
        return <div key={`q${i}`} style={{ position: 'absolute', left: gx(cx, n, i) + 80 - 48, top: y, width: 96, height: 96, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: '5px solid #cfd4e2', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, sq[i], 6) * (1 - ease(f, sqEnd - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.14)' }} />;
      })}
    </>
  );
};

/** Case cards. */
const CaseCard: React.FC<{ x: number; y: number; w: number; n: 1 | 2; start: number; pill?: string; pillAt?: number; dim?: boolean; two?: boolean; end?: number }> = ({ x, y, w, n, start, pill, pillAt = INF, dim = false, two = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = n === 1 ? GRN : '#8a91a0';
  const h = two ? 150 : 104;
  const sub = n === 1 ? 'seat 1 picked' : 'seat 1 empty';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: two ? '8px 30px' : '0 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: ease(f, start, 8) * (dim ? 0.45 : 1) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      {two ? (
        <>
          <div style={{ fontSize: 56, fontWeight: 900, color: n === 1 ? GRN : '#6b7280', lineHeight: 1.05 }}>Case {n}</div>
          <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.1 }}>{sub}</div>
        </>
      ) : (
        <div style={{ fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}><span style={{ color: n === 1 ? GRN : '#6b7280' }}>Case {n}:</span> {sub}</div>
      )}
      {pill && f >= pillAt && (
        <div style={{ position: 'absolute', right: 20, top: (h - 12 - 92) / 2, width: 92, height: 92, borderRadius: '50%', background: OK, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.12, pop(f, pillAt))})`, boxShadow: '0 6px 16px rgba(33,196,93,0.35)' }}>{pill}</div>
      )}
    </div>
  );
};

/** Answer box: dashed and empty until `at`, then the answer pops in green. */
const AnsBox: React.FC<{ at: number; val: string; size?: number; w?: number }> = ({ at: a, val, size = 96, w = 210 }) => {
  const f = useCurrentFrame();
  const done = f >= a;
  const p = done ? Math.min(1.15, pop(f, a)) : 1;
  return (
    <div style={{ width: w, height: size * 1.25, boxSizing: 'border-box', borderRadius: 22, border: `6px ${done ? 'solid' : 'dashed'} ${done ? OK : '#aab1c2'}`, background: done ? 'rgba(33,196,93,0.12)' : '#fff', color: OK, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})` }}>
      {done ? val : ''}
    </div>
  );
};

/** Little picture of four gaps with stacked empty seats. */
const MiniGaps: React.FC<{ x: number; y: number; counts: number[]; extra?: number[]; start: number; end?: number }> = ({ x, y, counts, extra = [], start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 6, alignItems: 'flex-end', height: 130, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})` }}>
      {counts.map((c, j) => (
        <div key={j} style={{ width: 36, height: 130, boxSizing: 'border-box', borderRadius: 10, background: VT, border: `3px solid ${VIO}`, display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', gap: 4, padding: 3 }}>
          {Array.from({ length: c }, (_, q) => (
            <div key={q} style={{ width: 26, height: 26, borderRadius: 6, background: extra.includes(j) && q > 0 ? AMB : '#fff', border: '3px solid #cfd4e2', boxSizing: 'border-box' }} />
          ))}
        </div>
      ))}
    </div>
  );
};

const CHOICES = ['15', '25', '35', '50', '210'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m = [], variant = false }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>Nine people sit evenly spaced around a round table. Choose 3 of them, with no two sitting next to each other. How many ways?</>
      ) : (
        <>
          {mk(g(0), 'Ten people sit evenly spaced around a round table.')} A {mk(g(1), 'committee of 4')} is chosen so that {mk(g(2), 'no two committee members sit next to each other')}. {mk(g(3), 'How many committees')} are possible?
        </>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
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

const Tag: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = VIO, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, padding: '10px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>{children}</div>
  );
};

/** Mini crowned committee picture (members green, one crowned). */
const MiniTable: React.FC<{ cx: number; cy: number; R: number; r: number; members: number[]; crowned?: number; start: number; end?: number }> = ({ cx, cy, R, r, members, crowned, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Table cx={cx} cy={cy} R={R} r={r} nums={false} st={(k) => ({ fill: members.includes(k) ? GRN : '#fff', crown: crowned === k })} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, sk = 0) => wf(scene, 0, p, sk);
  const flash = w('neighbors');
  const cross = w('neighbors') + 8;
  return (
    <>
      <Table cx={960} cy={470} R={330} r={48} fs={52} st={(k, f) => (k === 4 || k === 5) && f >= flash ? { fill: GRN, stroke: GRN, pulse: Math.min(1, (f - flash) / 20) } : {}} />
      <BetweenX cx={960} cy={470} R={330} n={10} k1={4} k2={5} start={cross} size={30} />
      <Chip x={90} y={300} start={w('imani')} color={VIO} size={56}>Imani</Chip>
      <Chip x={90} y={420} start={w('four')} color={GRN} soft size={56}>pick 4</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'fifteen'), wf(scene, 3, 'twenty-five'), wf(scene, 3, 'thirty-five'), wf(scene, 3, 'fifty'), wf(scene, 3, 'two hundred ten')];
  return (
    <>
      <Table cx={960 - 480 * k} cy={470 - 20 * k} R={330 - 82 * k} r={48 - 8 * k} fs={52 - 4 * k} />
      <QCard x={900} y={130} w={960} sz={48} m={[wf(scene, 1, 'ten people'), wf(scene, 1, 'committee of four'), wf(scene, 2, 'no two committee'), wf(scene, 2, 'how many committees')]} />
      <ChoiceRow x={900} y={570} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = wf(scene, 1, 'seat ten and seat one');
  const cx = 640, cy = 470, R = 300;
  return (
    <>
      <Table cx={cx} cy={cy} R={R} r={44} />
      <Arc cx={cx} cy={cy} Ra={R + 66} a1={seatDeg(10, 10) - 6} a2={seatDeg(10, 1) + 6} color={VIO} w={16} start={a} />
      <Chip x={1060} y={250} start={wf(scene, 0, 'pick four')} color={GRN} soft size={52}>Pick 4 of the 10 seats</Chip>
      <Chip x={1060} y={370} start={wf(scene, 0, 'no two picked')} color={GRN} soft size={52}>Picked seats can't touch</Chip>
      <Label x={1060} y={520} start={a} size={52} color={VIO} center={false} w={780}>A circle: seat 10 and seat 1 touch</Label>
      <Chip x={1060} y={680} start={wf(scene, 1, 'neighbors too')} color={VIO} size={56}>neighbors too!</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Table cx={290} cy={470} R={150} r={32} nums={false} />
    <QCard x={560} y={120} w={760} sz={48} />
    <ChoiceRow x={560} y={680} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Table cx={290} cy={470} R={150} r={32} n={9} nums={false} />
    <QCard x={560} y={150} w={760} sz={48} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split ----------
const Split: SceneComponent = ({ scene }) => {
  const look = wf(scene, 0, 'look at seat one');
  const pick = wf(scene, 1, 'pick seat one');
  const dont = wf(scene, 1, "don't");
  return (
    <>
      <Table cx={560} cy={470} R={300} r={44} st={(k, f) => (k === 1 ? { ring: f >= look ? AMB : undefined, fill: f >= pick && f < dont ? GRN : '#fff', stroke: f >= pick && f < dont ? GRN : GREYS } : {})} />
      <CaseCard x={1010} y={250} w={810} n={1} start={pick} />
      <CaseCard x={1010} y={400} w={810} n={2} start={dont} />
      <Chip x={1010} y={570} start={wf(scene, 1, 'no overlap')} color={VIO} size={56}>no overlap</Chip>
    </>
  );
};

// ---------- solution 1: case 1 ----------
const CaseIn: SceneComponent = ({ scene }) => {
  const picked = wf(scene, 0, 'is picked', 1);
  const out = wf(scene, 0, 'seats two and ten');
  const slide = wf(scene, 1, 'a straight row');
  const cx = 340, cy = 360, R = 190;
  const sAt = (k: number) => slide + (k - 3) * 3;
  return (
    <>
      <Table cx={cx} cy={cy} R={R} r={40} st={(k, f) => {
        if (k === 1 && f >= picked) return { fill: GRN, stroke: GRN };
        if ((k === 2 || k === 10) && f >= out) return { ex: true, fill: GREYF };
        if (k >= 3 && k <= 9 && f >= sAt(k)) return { hide: true };
        return {};
      }} />
      <CaseCard x={720} y={130} w={520} n={1} start={0} two />
      <CaseCard x={1290} y={130} w={560} n={2} start={0} two dim />
      <Chip x={720} y={330} start={wf(scene, 0, 'off limits')} color={RED} soft size={52}>seats 2 and 10: off limits</Chip>
      <Label x={1100} y={540} start={wf(scene, 1, 'row of seven')} size={52} weight={900}>row of 7</Label>
      {[3, 4, 5, 6, 7, 8, 9].map((k) => {
        const p = P(cx, cy, R, 10, k);
        return <Mover key={k} x0={p.x} y0={p.y} x1={cellX(1100, 7, k - 3)} y1={688} start={sAt(k)} dur={30} label={k} />;
      })}
      <Label x={1100} y={770} start={wf(scene, 1, 'need three more')} size={52} color={GRN}>need 3 more</Label>
    </>
  );
};

// ---------- solution 1: gaps ----------
const Gaps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const row0 = wf(scene, 0, 'a row of seven');
  const merge = wf(scene, 2, 'no two can');
  const Y = 430, YC = 478;
  const sqS = [0, 1, 2, 3].map((i) => wf(scene, 1, 'four empty seats') + 6 + i * 7);
  const slS = [wf(scene, 1, 'two ends'), wf(scene, 1, 'two ends', 1), wf(scene, 1, 'three in between'), wf(scene, 1, 'three in between', 1), wf(scene, 1, 'three in between', 2)];
  // slot order for the reveal: two ends first (slots 0 and 4), then the three between (1, 2, 3)
  const slot = [slS[0], slS[2], slS[3], slS[4], slS[1]];
  const dropAt = [0, 1, 2].map((i) => L3 + 14 + i * 24);
  const sx = (i: number) => gx(960, 4, i) + 80;
  const cells = [0, 1, 2, 3, 4, 5, 6].map((i) => cellX(960, 7, i));
  // cell order after merging: M, s, s, M, s, s, M
  const sqCell = [1, 2, 4, 5];
  const memCell = [0, 3, 6];
  const memSlot = [0, 2, 4];
  return (
    <>
      <CaseCard x={720} y={130} w={520} n={1} start={0} two pill="10" pillAt={wf(scene, 3, 'is ten', 1)} />
      <CaseCard x={1290} y={130} w={560} n={2} start={0} two dim />
      <Label x={960} y={300} start={wf(scene, 0, 'with no two')} end={L3} size={56} weight={900}>pick 3 from a row of 7, none touching</Label>
      {/* L1: the row of 7 */}
      {[3, 4, 5, 6, 7, 8, 9].map((k, i) => (
        <Win key={k} from={row0 + i * 3} to={L2 + 6}>
          <div style={{ position: 'absolute', left: cells[i] - 48, top: Y, width: 96, height: 96, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: '5px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{k}</div>
        </Win>
      ))}
      {/* L2: four empty seats, five gaps */}
      <GapRow cx={960} y={Y} n={4} sq={sqS} sl={slot} sqEnd={L3} slEnd={merge} />
      <Label x={700} y={600} start={wf(scene, 1, 'four empty')} end={merge} size={52} weight={900}>4 empty</Label>
      <Label x={1020} y={600} start={wf(scene, 1, 'five gaps')} end={merge} size={52} weight={900} color={VIO}>5 gaps</Label>
      <Label x={1330} y={600} start={slS[0]} end={merge} size={52} weight={800} color={VIO}>2 ends</Label>
      <Label x={1660} y={600} start={slS[2]} end={merge} size={52} weight={800} color={VIO}>3 between</Label>
      {/* L3: members drop into gaps, then slide into a straight row */}
      {sqCell.map((c, i) => (
        <Mover key={`e${i}`} x0={sx(i)} y0={YC} x1={cells[c]} y1={YC} start={merge} dur={30} appear={L3} s0={96} s1={96} rad0={0.17} rad1={0.17} label={c + 3} labelAt={merge + 12} />
      ))}
      {memCell.map((c, i) => (
        <Mover key={`m${i}`} x0={gx(960, 4, memSlot[i])} y0={YC} x1={cells[c]} y1={YC} start={merge} dur={30} appear={dropAt[i]} drop={110} s0={56} s1={96} fill={GRN} stroke={GRN} color="#fff" label={c + 3} labelAt={merge + 14} />
      ))}
      <Label x={960} y={545} start={wf(scene, 2, 'ever touch')} end={L4} size={52} weight={900} color={GRN}>no two green seats touch!</Label>
      {/* L4 */}
      <EqSplit x={330} y={570} size={64} parts={[[W('choose 3 of 5'), wf(scene, 3, 'picking three')], [W('= leave 2 out'), wf(scene, 3, 'leaving two')]]} />
      <EqSplit x={330} y={655} size={64} parts={[[T`\dfrac{5 \times 4}{2} =`, wf(scene, 3, 'four over', 1)], [T`10`, wf(scene, 3, 'is ten', 1)]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: case 2 ----------
const CaseOut: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const cx = 340, cy = 360, R = 190;
  const slide = wf(scene, 0, 'two through ten');
  const sAt = (k: number) => slide + (k - 2) * 3;
  const empty = wf(scene, 0, 'is empty');
  const sqS = [0, 1, 2, 3, 4].map((i) => wf(scene, 2, 'five empty seats', 1) + i * 5);
  const slS = [0, 1, 2, 3, 4, 5].map((j) => wf(scene, 2, 'six gaps') + j * 5);
  const ends = wf(scene, 1, 'two and ten');
  const between = wf(scene, 1, 'one sits between');
  return (
    <>
      <Table cx={cx} cy={cy} R={R} r={40} st={(k, f) => {
        if (k >= 2 && f >= sAt(k)) return { hide: true };
        return {};
      }} />
      <Arc cx={cx} cy={cy} Ra={100} a1={seatDeg(10, 10)} a2={seatDeg(10, 2)} color={VIO} w={14} start={between} />
      <Label x={cx} y={608} start={between} size={52} weight={900} color={VIO}>1 between</Label>
      <Label x={470} y={140} start={empty} size={52} weight={900} color={C.muted} center={false}>empty</Label>
      <CaseCard x={720} y={130} w={520} n={1} start={0} two dim pill="10" pillAt={0} />
      <CaseCard x={1290} y={130} w={560} n={2} start={0} two pill="15" pillAt={wf(scene, 3, 'fifteen')} />
      {/* L1: row of 9 */}
      {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => {
        const p = P(cx, cy, R, 10, k);
        return <Mover key={k} x0={p.x} y0={p.y} x1={cellX(1100, 9, k - 2)} y1={688} start={sAt(k)} dur={30} label={k} end={sqS[0]} />;
      })}
      <Label x={1100} y={570} start={wf(scene, 0, 'row of nine')} end={sqS[0]} size={52} weight={900}>row of 9</Label>
      {[0, 8].map((i) => (
        <Win key={i} from={ends} to={sqS[0]}>
          <div style={{ position: 'absolute', left: cellX(1100, 9, i) - 58, top: 688 - 58, width: 116, height: 116, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${AMB}` }} />
        </Win>
      ))}
      <Label x={1100} y={770} start={wf(scene, 1, "don't touch")} end={sqS[0]} size={52} weight={800} color={AMB}>the ends of the row</Label>
      {/* L3: 9 - 4 = 5 empty, 6 gaps */}
      <EqSplit x={720} y={310} size={64} end={L4} parts={[[T`9`, wf(scene, 2, 'nine seats')], [W('seats'), wf(scene, 2, 'nine seats', 1)], [T`{} - 4`, wf(scene, 2, 'four members')], [W('members'), wf(scene, 2, 'four members', 1)], [T`= 5`, wf(scene, 2, 'five empty')], [W('empty'), wf(scene, 2, 'five empty', 1)]]} />
      <GapRow cx={1100} y={640} n={5} sq={sqS} sl={slS} />
      <Label x={1100} y={560} start={slS[0]} size={52} weight={900} color={VIO}>6 gaps</Label>
      {/* L4 */}
      <EqSplit x={720} y={330} size={64} parts={[[W('choose 4 of 6'), wf(scene, 3, 'pick four')], [W('= leave 2 out'), wf(scene, 3, 'leave two')]]} />
      <EqSplit x={720} y={425} size={64} parts={[[T`\dfrac{6 \times 5}{2} =`, wf(scene, 3, 'over two')], [T`15`, wf(scene, 3, 'fifteen')]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const A = wf(scene, 1, 'twenty-five');
  return (
    <>
      <CaseCard x={330} y={190} w={560} n={1} start={0} two pill="10" pillAt={0} />
      <CaseCard x={1030} y={190} w={560} n={2} start={0} two pill="15" pillAt={0} />
      <EqSplit x={420} y={420} size={96} parts={[[T`10 +`, wf(scene, 0, 'ten plus')], [T`15 =`, wf(scene, 0, 'plus fifteen', 1)], [<AnsBox key="b" at={A} val="25" />, wf(scene, 0, 'is', 0, 6)]]} />
      <ChoiceRow x={600} y={700} size={54} greenAt={A} />
      <Confetti x={1000} y={520} start={A} seed={25} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: pick a leader ----------
const MEM = [1, 3, 6, 8];
const GAPSEATS = [[2], [4, 5], [7], [9, 10]];
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const cx = 620, cy = 470, R = 300, r = 44;
  const lead = wf(scene, 0, 'a leader', 1);
  const sweep = wf(scene, 0, 'any of the ten chairs');
  const m2 = wf(scene, 1, 'six empty seats');
  const gapAt = wf(scene, 1, 'four gaps');
  const every = wf(scene, 7, 'every seat looks');
  const base = wf(scene, 2, 'empty seat');
  const extra = wf(scene, 2, 'two extra');
  const share = wf(scene, 2, 'share a gap');
  const diff = wf(scene, 3, 'two different gaps', 1);
  const cols = [0, 1, 2, 3];
  const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  // arrow head at the end of the clockwise arc
  const aEnd = (-45 * Math.PI) / 180;
  const ar = R + 72;
  const hx = cx + ar * Math.cos(aEnd), hy = cy + ar * Math.sin(aEnd);
  const tx = -Math.sin(aEnd), ty = Math.cos(aEnd); // clockwise tangent
  const walk = wf(scene, 1, 'walk clockwise');
  return (
    <>
      <Table cx={cx} cy={cy} R={R} r={r} fs={52} st={(k, f) => {
        const s: Seat = {};
        if (k === 1 && f >= lead) { s.fill = GRN; s.stroke = GRN; s.crown = true; }
        const mi = [3, 6, 8].indexOf(k);
        if (mi >= 0 && f >= m2 + mi * 6) { s.fill = GRN; s.stroke = GRN; }
        const t = sweep + (k - 1) * 3;
        if (f >= t && f < t + 10) s.ring = AMB;
        if (f >= every && f < every + 40) s.ring = VIO;
        return s;
      }} />
      {/* L2: arrow and gaps */}
      <Arc cx={cx} cy={cy} Ra={ar} a1={-88} a2={-45} color={AMB} w={14} start={walk} end={L3} />
      <Win from={walk + 10} to={L3}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={`${hx + tx * 26},${hy + ty * 26} ${hx - ty * 20},${hy + tx * 20} ${hx + ty * 20},${hy - tx * 20}`} fill={AMB} />
        </svg>
      </Win>
      {GAPSEATS.map((g, j) => (
        <Arc key={j} cx={cx} cy={cy} Ra={R + 72} a1={seatDeg(10, g[0]) - 13} a2={seatDeg(10, g[g.length - 1]) + 13} color={VIO} w={16} start={gapAt + j * 8} end={L3} />
      ))}
      <EqSplit x={1060} y={250} size={64} end={L3} parts={[[W('leader: 10 seats'), wf(scene, 0, 'ten chairs')]]} />
      <EqSplit x={1060} y={330} size={64} end={L3} parts={[[T`6`, m2], [W('empty seats'), m2 + 9], [T`\to 4`, gapAt], [W('gaps'), gapAt + 12]]} />
      <EqSplit x={1060} y={430} size={64} end={L3} parts={[[W('each gap: at least 1'), wf(scene, 1, 'at least one')]]} />
      {/* L3: one empty seat in each gap, two extras */}
      {cols.map((j) => (
        <Win key={j} from={base} to={L4}>
          <div style={{ position: 'absolute', left: 1090 + j * 190, top: 300, width: 150, height: 160, boxSizing: 'border-box', borderRadius: 22, background: VT, border: `5px solid ${VIO}` }} />
        </Win>
      ))}
      {cols.map((j) => (
        <Mover key={`q${j}`} x0={1165 + j * 190} y0={380} x1={1165 + j * 190} y1={380} start={0} appear={base + 10 + j * 10} drop={70} s0={70} s1={70} rad0={0.17} rad1={0.17} end={L4} />
      ))}
      {[0, 1].map((q) => (
        <Mover key={`x${q}`} x0={1230 + q * 120} y0={250} x1={1230 + q * 120} y1={250} start={0} appear={extra + q * 8} s0={70} s1={70} rad0={0.17} rad1={0.17} fill={AMB} stroke={AMB} end={share + 20} />
      ))}
      {cols.map((j) => (
        <MiniGaps key={j} x={1090 + j * 200} y={520} counts={[1, 1, 1, 1].map((c, q) => (q === j ? 3 : c))} extra={[j]} start={share + j * 8} end={L4} />
      ))}
      <Label x={1450} y={690} start={wf(scene, 2, 'four ways')} end={L4} size={64} weight={900} color={VIO}>4 ways</Label>
      {/* L4: different gaps */}
      {pairs.map((p, i) => (
        <MiniGaps key={i} x={1090 + (i % 3) * 250} y={250 + Math.floor(i / 3) * 190} counts={[0, 1, 2, 3].map((q) => (p.includes(q) ? 2 : 1))} extra={p} start={diff + i * 7} end={L5} />
      ))}
      <Label x={1450} y={620} start={wf(scene, 3, 'six ways')} end={L5} size={64} weight={900} color={VIO}>6 ways</Label>
      <EqSplit x={1090} y={710} size={72} end={L5} parts={[[T`4 + 6 =`, wf(scene, 3, "that's ten")], [T`10`, wf(scene, 3, "that's ten", 1)]]} lastColor={GRN} />
      {/* L5 */}
      <EqSplit x={1090} y={300} size={72} end={L6} parts={[[T`10`, wf(scene, 4, 'ten leader')], [T`\times`, wf(scene, 4, 'times')], [T`10`, wf(scene, 4, 'times ten', 1)], [T`= 100`, wf(scene, 4, 'one hundred')]]} />
      <Label x={1090} y={430} start={wf(scene, 4, 'committees')} end={L6} size={52} weight={800} color={GRN} center={false}>committees with a leader</Label>
      {/* L6: counted four times */}
      {[0, 1, 2, 3].map((k) => (
        <MiniTable key={k} cx={1170 + k * 195} cy={620} R={72} r={20} members={MEM} crowned={MEM[k]} start={wf(scene, 5, 'so it got') + k * 12} end={L8} />
      ))}
      <Label x={1450} y={760} start={wf(scene, 5, 'four times')} end={L8} size={52} weight={800} color={VIO}>counted 4 times</Label>
      <EqSplit x={1090} y={300} size={72} parts={[[T`100`, wf(scene, 5, 'one hundred over')], [T`{} \div 4 =`, wf(scene, 5, 'over four', 1)], [<AnsBox key="b" at={L7} val="25" size={72} w={170} />, wf(scene, 5, 'is', 0, 4)]]} />
      {/* L7 */}
      <Label x={1090} y={430} start={wf(scene, 6, 'again')} end={L8} size={64} weight={900} color={OK} center={false}>again!</Label>
      {/* L8 */}
      <Tag x={1060} y={500} w={820} start={wf(scene, 7, 'when would')} color={VIO}>
        <span style={{ color: VIO, fontWeight: 900 }}>When to use it:</span> every seat looks the same
      </Tag>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; head: string; start: number; act: [number, number] }> = ({ x, y, w, h, head, start, act }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= act[0] && f < act[1];
  const o = ease(f, start, 8) * (on ? 1 : 0.5);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }} />
      <div style={{ position: 'absolute', left: x + 30, top: y + 20, background: RED, color: '#fff', borderRadius: 999, padding: '2px 36px', fontSize: 72, fontWeight: 900, opacity: o, transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%' }}>{head}</div>
    </>
  );
};
const dimmed = (act: [number, number], f: number) => (f >= act[0] && f < act[1] ? 1 : 0.5);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const AX = 50, BX = 990, TY = 120, BY = 490, CW = 880, TH = 360, BH = 340;
  const actA: [number, number] = [L(0), L(1)];
  const actB: [number, number] = [L(1), L(3)];
  const actC: [number, number] = [L(3), L(4)];
  const actD: [number, number] = [L(4), INF];
  const dm = (a: [number, number]) => dimmed(a, f);
  const sqx = (i: number) => BX + 50 + i * 78;
  return (
    <>
      {/* A: 15 */}
      <TCard x={AX} y={TY} w={CW} h={TH} head="15" start={L(0)} act={actA} />
      <div style={{ opacity: dm(actA) }}>
        <Chip x={AX + 40} y={TY + 140} start={w(0, 'the case')} color={GRN} soft size={48}>Case 1</Chip>
        <Strike x={AX + 36} y={TY + 164} w={210} start={w(0, 'is picked')} />
        <Label x={AX + 40} y={TY + 215} start={w(0, 'is picked')} size={48} weight={900} color={RED} center={false}>dropped!</Label>
        <Chip x={AX + 480} y={TY + 140} start={w(0, 'fifteen')} color="#8a91a0" soft size={48}>Case 2</Chip>
        <Chip x={AX + 700} y={TY + 140} start={w(0, 'fifteen')} color={OK} size={48}>15</Chip>
        <Chip x={AX + 290} y={TY + 140} start={w(0, 'those ten')} color={OK} size={48}>10</Chip>
        <Label x={AX + 290} y={TY + 215} start={w(0, 'count too')} size={48} weight={900} color={OK} center={false}>counts too</Label>
      </div>
      {/* B: 35 */}
      <TCard x={BX} y={TY} w={CW} h={TH} head="35" start={L(1)} act={actB} />
      <div style={{ opacity: dm(actB) }}>
        <EqSplit x={BX + 40} y={TY + 115} size={64} parts={[[T`${rc('10')} +`, w(1, 'ten plus')], [T`${rc('10')} +`, w(1, 'plus ten', 1)], [T`15 =`, w(1, 'plus fifteen', 1)], [T`35`, w(1, 'plus fifteen', 1) + 12]]} />
        <Strike x={BX + 36} y={TY + 152} w={560} start={w(1, 'plus fifteen', 1) + 22} />
        <Label x={BX + 270} y={TY + 28} start={w(1, 'case twice')} end={L(2)} size={48} weight={900} color={RED} center={false}>seat 1 case, twice</Label>
        <Label x={BX + 270} y={TY + 28} start={w(2, 'straight row')} size={48} weight={900} color={RED} center={false}>this row gives 35</Label>
        {Array.from({ length: 10 }, (_, i) => {
          const s = w(2, 'row of ten') + i * 2;
          return (
            <Win key={i} from={s} to={INF}>
              <div style={{ position: 'absolute', left: sqx(i), top: TY + 215, width: 64, height: 64, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: `4px solid ${(i === 0 || i === 9) && f >= w(2, 'ends') ? RED : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: (i === 0 || i === 9) && f >= w(2, 'ends') ? RED : C.ink }}>{i + 1}</div>
            </Win>
          );
        })}
        <Label x={BX + 440} y={TY + 290} start={w(2, "don't touch")} size={48} weight={900} color={RED}>ends don't touch</Label>
      </div>
      {/* C: 50 */}
      <TCard x={AX} y={BY} w={CW} h={BH} head="50" start={L(3)} act={actC} />
      <div style={{ opacity: dm(actC) }}>
        <EqSplit x={AX + 40} y={BY + 110} size={64} parts={[[T`100`, w(3, 'the hundred')], [T`{} \div 2 =`, w(3, 'by two')], [T`50`, w(3, 'by two') + 10]]} />
        <Strike x={AX + 36} y={BY + 148} w={420} start={w(3, 'but')} />
        {[0, 1, 2, 3].map((q) => (
          <Mover key={q} x0={AX + 60 + q * 100} y0={BY + 270} x1={AX + 60 + q * 100} y1={BY + 270} start={0} appear={w(3, 'each committee') + q * 3} s0={76} s1={76} rad1={0.5} fill={GRN} stroke={GRN} />
        ))}
        {[0, 1, 2, 3].map((q) => (
          <Win key={`c${q}`} from={w(3, 'four times') + q * 4} to={INF}>
            <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><CrownSvg x={AX + 60 + q * 100} y={BY + 232} s={0.7} /></svg>
          </Win>
        ))}
        <Label x={AX + 450} y={BY + 252} start={w(3, 'four times')} size={48} weight={900} color={RED} center={false}>counted 4 times</Label>
      </div>
      {/* D: 210 */}
      <TCard x={BX} y={BY} w={CW} h={BH} head="210" start={L(4)} act={actD} />
      <div style={{ opacity: dm(actD) }}>
        <Win from={w(4, 'ignores')} to={INF}>
          <Table cx={BX + 670} cy={BY + 190} R={105} r={24} nums={false} st={(k) => ([1, 2, 5, 6].includes(k) ? { fill: '#fde4e4', stroke: RED } : {})} />
        </Win>
        <BetweenX cx={BX + 670} cy={BY + 190} R={105} n={10} k1={1} k2={2} start={w(4, 'any four')} size={11} />
        <BetweenX cx={BX + 670} cy={BY + 190} R={105} n={10} k1={5} k2={6} start={w(4, 'any four')} size={11} />
        <EqSplit x={BX + 40} y={BY + 140} size={64} parts={[[W('any 4'), w(4, 'any four', 1)], [W('of 10'), w(4, 'of the ten', 2)]]} />
        <EqSplit x={BX + 40} y={BY + 225} size={64} parts={[[W('= 210'), w(4, 'any four', 1) + 12]]} />
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 0, 'nine people');
  return (
    <>
      <Table cx={620} cy={470} R={300} r={44} n={9} fs={52} appear={(k) => t0 + (k - 1) * 6} />
      <Chip x={1060} y={290} start={t0} color={GRN} soft size={60}>9 people</Chip>
      <Label x={1060} y={430} start={wf(scene, 1, 'three')} size={56} weight={800} center={false} w={800}>pick 3, no two next to each other</Label>
      <Chip x={1060} y={640} start={wf(scene, 1, 'how many ways')} color={VIO} size={60}>How many ways?</Chip>
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const cx = 340, cy = 360, R = 190;
  const picked = wf(scene, 0, 'is picked', 1);
  const out = wf(scene, 0, 'two and nine');
  const s1 = wf(scene, 0, 'leaving a row');
  const sA = (k: number) => s1 + (k - 3) * 2;
  const sq2 = [0, 1, 2, 3].map((i) => wf(scene, 1, 'four empty seats') + i * 6);
  const sl2 = [0, 1, 2, 3, 4].map((j) => wf(scene, 1, 'five gaps') + j * 5);
  const s3 = wf(scene, 2, 'two through nine');
  const sB = (k: number) => s3 + (k - 2) * 3;
  const sq4 = [0, 1, 2, 3, 4].map((i) => wf(scene, 3, 'empty seats') + i * 5);
  const sl4 = [0, 1, 2, 3, 4, 5].map((j) => wf(scene, 3, 'six gaps') + j * 5);
  const A = L(6);
  return (
    <>
      <Table cx={cx} cy={cy} R={R} r={40} n={9} st={(k, f) => {
        if (f < L(2)) {
          if (k === 1 && f >= picked) return { fill: GRN, stroke: GRN };
          if ((k === 2 || k === 9) && f >= out) return { ex: true, fill: GREYF };
          if (k >= 3 && k <= 8 && f >= sA(k)) return { hide: true };
          return {};
        }
        if (k >= 2 && f >= sB(k)) return { hide: true };
        return {};
      }} />
      <Label x={470} y={140} start={wf(scene, 2, 'is empty')} end={L(3)} size={52} weight={900} color={C.muted} center={false}>empty</Label>
      <CaseCard x={720} y={130} w={520} n={1} start={0} two pill="10" pillAt={wf(scene, 1, 'is ten', 1)} />
      <CaseCard x={1290} y={130} w={560} n={2} start={0} two pill="20" pillAt={wf(scene, 4, 'twenty')} />
      {/* L1: row of 6 */}
      {[3, 4, 5, 6, 7, 8].map((k) => {
        const p = P(cx, cy, R, 9, k);
        return <Mover key={k} x0={p.x} y0={p.y} x1={cellX(1100, 6, k - 3)} y1={688} start={sA(k)} dur={26} label={k} end={sq2[0]} />;
      })}
      <Label x={1100} y={570} start={wf(scene, 0, 'of six', 1)} end={sq2[0]} size={52} weight={900}>row of 6</Label>
      {/* L2 */}
      <GapRow cx={1100} y={640} n={4} sq={sq2} sl={sl2} sqEnd={L(2)} slEnd={L(2)} />
      <Label x={960} y={770} start={sq2[0]} end={L(2)} size={52} weight={900}>4 empty</Label>
      <Label x={1260} y={770} start={sl2[0]} end={L(2)} size={52} weight={900} color={VIO}>5 gaps</Label>
      <EqSplit x={720} y={330} size={64} end={L(2)} parts={[[T`\dfrac{5 \times 4}{2} =`, wf(scene, 1, 'four over', 1)], [T`10`, wf(scene, 1, 'is ten', 1)]]} lastColor={GRN} />
      {/* L3: row of 8 */}
      {[2, 3, 4, 5, 6, 7, 8, 9].map((k) => {
        const p = P(cx, cy, R, 9, k);
        return <Mover key={k} x0={p.x} y0={p.y} x1={cellX(1100, 8, k - 2)} y1={688} start={sB(k)} dur={30} label={k} end={sq4[0]} />;
      })}
      <Label x={1100} y={570} start={wf(scene, 2, 'of eight', 1)} end={sq4[0]} size={52} weight={900}>row of 8</Label>
      {/* L4 */}
      <EqSplit x={720} y={300} size={64} end={L(5)} parts={[[T`8 - 3 =`, wf(scene, 3, 'three members')], [T`5`, wf(scene, 3, 'five empty')], [W('empty'), wf(scene, 3, 'five empty', 1)]]} />
      <EqSplit x={720} y={400} size={64} end={L(5)} parts={[[W('choose 3 of 6'), wf(scene, 4, 'three of')]]} />
      <EqSplit x={720} y={480} size={64} end={L(5)} parts={[[T`\dfrac{6 \times 5 \times 4}{3 \times 2 \times 1} =`, wf(scene, 4, 'six times')], [T`20`, wf(scene, 4, 'twenty')]]} lastColor={GRN} />
      <GapRow cx={1100} y={712} n={5} sq={sq4} sl={sl4} sqEnd={L(5)} slEnd={L(5)} />
      <Label x={1500} y={632} start={sl4[0]} end={L(5)} size={52} weight={900} color={VIO}>6 gaps</Label>
      {/* L5, L6 */}
      <EqSplit x={720} y={380} size={80} parts={[[T`10 +`, wf(scene, 5, 'ten plus')], [T`20 =`, wf(scene, 5, 'twenty')], [<AnsBox key="b" at={A} val="30" size={80} w={190} />, wf(scene, 5, 'makes')]]} />
      <Label x={960} y={620} start={wf(scene, 6, 'committees')} size={72} weight={900} color={OK}>30 committees</Label>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const open = wf(scene, 0, 'break the circle');
  const yy = 548;
  const sqS = [0, 1, 2, 3].map((i) => wf(scene, 1, 'line up') + 4 + i * 6);
  const slS = [0, 1, 2, 3, 4].map((j) => wf(scene, 1, 'empty seats') + j * 6);
  const drop = wf(scene, 1, 'drop the members');
  return (
    <>
      <Tag x={260} y={130} w={1400} start={open} end={L2} color={GRN} size={60}>Break the circle open at one seat: picked, or not?</Tag>
      <Table cx={960} cy={600} R={190} r={42} nums={false} end={L2} st={(k) => (k === 1 ? { ring: AMB, fill: '#fff' } : {})} />
      <Tag x={260} y={130} w={1400} start={wf(scene, 1, 'count each row')} color={VIO} size={60}>Count each row: line up the empty seats, drop the members into the gaps</Tag>
      <GapRow cx={960} y={500} n={4} sq={sqS} sl={slS} />
      {[0, 2, 4].map((j, i) => (
        <Mover key={j} x0={gx(960, 4, j)} y0={yy} x1={gx(960, 4, j)} y1={yy} start={0} appear={drop + i * 10} drop={90} s0={56} s1={56} rad1={0.5} fill={GRN} stroke={GRN} />
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="See you around the table!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-case-in': CaseIn,
  'sol1-gaps': Gaps,
  'sol1-case-out': CaseOut,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the ten-seat table, two neighbours glowing, a red cross between them. No answer, no choices.
const TR = 205;
export const Thumb: React.FC = () => {
  const pt = (k: number) => ({ x: TR * Math.cos(ang(10, k)), y: TR * Math.sin(ang(10, k)) });
  const a = pt(4), b = pt(5);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Keep', 'Them', <span key="s" style={{ color: RED }}>Apart!</span>]}>
      <div style={{ position: 'relative', width: 600, height: 600 }}>
        <svg width={600} height={600} viewBox="-300 -300 600 600" style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle r={TR * 0.7} fill={WOOD} stroke={WOODL} strokeWidth={8} />
          {Array.from({ length: 10 }, (_, i) => {
            const k = i + 1;
            const p = pt(k);
            const g = k === 4 || k === 5;
            return (
              <g key={k} transform={`translate(${p.x} ${p.y})`}>
                {g && <circle r={58} fill={GRN} opacity={0.28} />}
                <circle r={g ? 46 : 42} fill={g ? GRN : '#fff'} stroke={g ? GRN : GREYS} strokeWidth={6} />
                <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={52} fontWeight={900} fill={g ? '#fff' : C.ink} fontFamily="inherit">{k}</text>
              </g>
            );
          })}
          <g transform={`translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2})`}>
            <circle r={30} fill="#fff" stroke={RED} strokeWidth={6} />
            <path d="M-17 -17 L17 17 M17 -17 L-17 17" stroke={RED} strokeWidth={10} strokeLinecap="round" />
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 300, top: 300, transform: 'translate(-50%, -50%) rotate(-4deg)', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 38px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>pick 4</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void Sequence;
void Audio;
void Tex;
