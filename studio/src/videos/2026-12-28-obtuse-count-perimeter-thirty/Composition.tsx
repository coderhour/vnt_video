import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-obtuse-count-perimeter-thirty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = '#8a91a0';
const NEU = '#e8eaf1';
const TEAL_S = 'rgba(12, 194, 129, 0.18)';
const VIO_S = 'rgba(123, 97, 255, 0.16)';
const RED_S = 'rgba(239, 67, 67, 0.12)';
const AMB_S = 'rgba(245, 159, 10, 0.18)';
const OK_S = 'rgba(33, 196, 93, 0.16)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). `skip` = word index inside the phrase. */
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 58, color = C.ink, center = false,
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 50, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: [number, number]; children: React.ReactNode }> = ({ from = 0, to = INF, dim, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const d = dim ? 1 - ease(f, dim[0], 10) * (1 - dim[1]) : 1;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * d;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Panel: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      {children}
    </div>
  );
};

// ---------- geometry ----------
type P = [number, number];
/** Triangle with sides s1 <= s2 <= L: base L on the bottom, apex above; unit coords (y up). */
const geom = (s1: number, s2: number, L: number) => {
  const x = (s1 * s1 + L * L - s2 * s2) / (2 * L);
  const h = Math.sqrt(Math.max(0, s1 * s1 - x * x));
  const ang = (Math.acos((s1 * s1 + s2 * s2 - L * L) / (2 * s1 * s2)) * 180) / Math.PI;
  return { x, h, ang };
};
const TRIS: [number, number, number][] = [];
for (let c = 10; c <= 14; c++) for (let a = 1; a <= 15; a++) { const b = 30 - c - a; if (b >= a && b <= c && a + b > c) TRIS.push([a, b, c]); }
const isObt = (t: [number, number, number]) => t[0] * t[0] + t[1] * t[1] < t[2] * t[2];

const unit = (p: P, q: P): P => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
/** SVG arc wedge at vertex V between directions d0 -> d1 (screen coords), radius r. */
const wedge = (V: P, d0: P, d1: P, r: number, sweep: 0 | 1) => {
  const a: P = [V[0] + d0[0] * r, V[1] + d0[1] * r];
  const b: P = [V[0] + d1[0] * r, V[1] + d1[1] * r];
  return `M ${V[0]} ${V[1]} L ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${sweep} ${b[0]} ${b[1]} Z`;
};
const arcOnly = (V: P, d0: P, d1: P, r: number, sweep: 0 | 1) => {
  const a: P = [V[0] + d0[0] * r, V[1] + d0[1] * r];
  const b: P = [V[0] + d1[0] * r, V[1] + d1[1] * r];
  return `M ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${sweep} ${b[0]} ${b[1]}`;
};

/** A triangle drawn to scale (law of cosines): longest side horizontal at the bottom, the angle opposite it at the top. */
const Tri: React.FC<{ sides: [number, number, number]; x: number; y: number; u: number; start: number; end?: number; arcR?: number }> = ({ sides, x, y, u, start, end = INF, arcR = 46 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [s1, s2, L] = sides;
  const g = geom(s1, s2, L);
  const P0: P = [x, y];
  const P1: P = [x + L * u, y];
  const A: P = [x + g.x * u, y - g.h * u];
  const right = Math.abs(g.ang - 90) < 1e-6;
  const obt = g.ang > 90 + 1e-6;
  const col = right ? AMB : obt ? OK : MUT;
  const d0 = unit(A, P0);
  const d1 = unit(A, P1);
  const m = 30;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <polygon points={`${P0} ${P1} ${A}`} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {right ? (
        <polyline points={`${A[0] + d0[0] * m},${A[1] + d0[1] * m} ${A[0] + (d0[0] + d1[0]) * m},${A[1] + (d0[1] + d1[1]) * m} ${A[0] + d1[0] * m},${A[1] + d1[1] * m}`} fill={AMB_S} stroke={AMB} strokeWidth={6} />
      ) : (
        <>
          <path d={wedge(A, d0, d1, arcR, 0)} fill={obt ? OK_S : 'rgba(138,145,160,0.18)'} />
          <path d={arcOnly(A, d0, d1, arcR, 0)} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};

// ---------- squares on the sides ----------
const sqOn = (P: P, Q: P, Th: P): P[] => {
  const d: P = [Q[0] - P[0], Q[1] - P[1]];
  let n: P = [-d[1], d[0]];
  if (n[0] * (Th[0] - P[0]) + n[1] * (Th[1] - P[1]) > 0) n = [-n[0], -n[1]];
  return [P, Q, [Q[0] + n[0], Q[1] + n[1]], [P[0] + n[0], P[1] + n[1]]];
};
const SquaresFig: React.FC<{ x0: number; y0: number; u: number; theta: number; start: number; end?: number; shortAt?: number; longAt?: number; hl?: number; arcAt?: number }> = ({
  x0, y0, u, theta, start, end = INF, shortAt = start, longAt = start, hl = INF, arcAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const th = (theta * Math.PI) / 180;
  const R: P = [x0, y0];
  const B: P = [x0 + 4 * u, y0];
  const A: P = [x0 + 3 * u * Math.cos(th), y0 - 3 * u * Math.sin(th)];
  const sB = sqOn(R, B, A);
  const sA = sqOn(R, A, B);
  const sH = sqOn(A, B, R);
  const ctr = (q: P[]): P => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
  const poly = (q: P[]) => q.map((p) => p.join(',')).join(' ');
  const hlOn = f >= hl;
  const dB: P = [1, 0];
  const dA: P = [Math.cos(th), -Math.sin(th)];
  const mk = 30;
  const rightOp = Math.max(0, 1 - (theta - 90) / 3);
  const arcOp = Math.min(1, Math.max(0, (theta - 90) / 3));
  const arcCol = OK;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <g opacity={ease(f, shortAt, 12)}>
        <polygon points={poly(sB)} fill={TEAL_S} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
        <polygon points={poly(sA)} fill={TEAL_S} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
        <text x={ctr(sB)[0]} y={ctr(sB)[1]} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central">short</text>
        <text x={ctr(sA)[0]} y={ctr(sA)[1]} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central">short</text>
      </g>
      <g opacity={ease(f, longAt, 12)}>
        <polygon points={poly(sH)} fill={VIO_S} stroke={VIO} strokeWidth={hlOn ? 10 : 6} strokeLinejoin="round" />
        <text x={ctr(sH)[0]} y={ctr(sH)[1]} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central">long</text>
      </g>
      <polygon points={`${R} ${B} ${A}`} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {hlOn && <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" />}
      <polyline opacity={rightOp} points={`${R[0] + mk},${R[1]} ${R[0] + mk},${R[1] - mk} ${R[0]},${R[1] - mk}`} fill="none" stroke={C.ink} strokeWidth={5} />
      <g opacity={arcOp}>
        <path d={wedge(R, dB, dA, 62, 0)} fill={OK_S} />
        <path d={arcOnly(R, dB, dA, 62, 0)} fill="none" stroke={arcCol} strokeWidth={8} strokeLinecap="round" />
      </g>
    </svg>
  );
};

// ---------- range strip ----------
type Slot = { v: number; at: number; hl?: number; grey?: number; cnt?: [string, number] };
const RangeStrip: React.FC<{ x: number; y: number; w: number; h: number; fs: number; slots: Slot[]; end?: number }> = ({ x, y, w, h, fs, slots, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {slots.map((s, i) => {
        if (f < s.at) return null;
        const hl = s.hl !== undefined && f >= s.hl;
        const grey = s.grey !== undefined && f >= s.grey;
        const px = x + i * (w + 12);
        return (
          <div key={s.v}>
            <div style={{ position: 'absolute', left: px, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
              background: hl ? AMB_S : grey ? '#eceef4' : NEU, color: grey ? '#b4bac8' : C.ink, border: `6px solid ${hl ? AMB : grey ? '#d8dce6' : '#cfd4e2'}`, opacity: ease(f, s.at, 8), transform: `scale(${hl ? 1 + 0.06 * Math.min(1, pop(f, s.hl ?? 0)) : 1})` }}>
              {s.v}
              {grey && <div style={{ position: 'absolute', left: 6, right: 6, top: h / 2 - 5, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-18deg)' }} />}
            </div>
            {s.cnt && f >= s.cnt[1] && (
              <div style={{ position: 'absolute', left: px, top: y + h + 12, width: w, textAlign: 'center', fontSize: Math.max(52, fs * 0.8), fontWeight: 900, color: s.cnt[0] === '0' ? MUT : OK, opacity: ease(f, s.cnt[1], 8), transform: `scale(${pop(f, s.cnt[1])})` }}>{s.cnt[0]}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const PairBars: React.FC<{ x: number; y: number; a: number; b: number; start: number; end?: number; u?: number; tick?: boolean }> = ({ x, y, a, b, start, end = INF, u = 28, tick = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 6, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - p) * -30}px)` }}>
      <div style={{ width: a * u * p, height: 44, borderRadius: 10, background: GRN }} />
      <div style={{ width: b * u * p, height: 44, borderRadius: 10, background: VIO }} />
      {tick && <div style={{ marginLeft: 14, fontSize: 56, fontWeight: 900, color: OK, opacity: p }}>✓</div>}
    </div>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many {mk(m3, 'non-congruent')} triangles with {mk(m1, 'whole-number side lengths')} and {mk(m2, <>perimeter <Tex tex="30" size={sz} /></>)} are {mk(m4, 'obtuse')}?
    </div>
  );
};
const CHOICES = ['8', '9', '10', '12', '19'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MUT, fontSize: Math.max(48, size * 0.8), marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- notebook (intro, question) ----------
const GEN: P[] = [[0, 64], [80, 64], [38, 0]];
const Notebook: React.FC<{ x: number; y: number; s: number; t19: number; tQ: number; start?: number; nameOp?: number }> = ({ x, y, s, t19, tQ, start = 0, nameOp = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1020, height: 650, transformOrigin: '0 0', transform: `scale(${s})`, opacity: ease(f, start, 10), boxSizing: 'border-box', background: '#fffdf4', borderRadius: 28, border: `6px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.12)',
      backgroundImage: 'repeating-linear-gradient(transparent 0 61px, rgba(60,131,246,0.14) 61px 64px)' }}>
      <div style={{ position: 'absolute', left: 44, top: 20, fontSize: 60, fontWeight: 900, color: VIO, opacity: nameOp }}>Dolores</div>
      <div style={{ position: 'absolute', left: 50, top: 190, fontSize: 210, fontWeight: 900, lineHeight: 1, color: C.ink, opacity: ease(f, t19, 8), transform: `scale(${0.8 + 0.2 * pop(f, t19)})` }}>19</div>
      <div style={{ position: 'absolute', left: 300, top: 230, fontSize: 170, fontWeight: 900, lineHeight: 1, color: RED, opacity: ease(f, tQ, 8), transform: `scale(${pop(f, tQ)})` }}>?</div>
      <svg width={1020} height={650} style={{ position: 'absolute', left: 0, top: 0 }}>
        {TRIS.map((_, i) => {
          const col = i % 5, row = Math.floor(i / 5);
          const px = 400 + col * 122, py = 110 + row * 125;
          const sc = pop(f, t19 + 4 + i * 2);
          return (
            <g key={i} transform={`translate(${px + 40} ${py + 32}) scale(${sc}) translate(-40 -32)`} opacity={ease(f, t19 + 4 + i * 2, 6)}>
              <polygon points={GEN.map((p) => p.join(',')).join(' ')} fill="rgba(138,145,160,0.16)" stroke={MUT} strokeWidth={5} strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t19 = wf(scene, 0, 'nineteen');
  const tQ = wf(scene, 0, 'some');
  const tA = wf(scene, 0, 'angle');
  const tO = wf(scene, 0, 'over');
  const t90 = wf(scene, 0, 'ninety');
  const V: P = [1480, 720];
  const th = (125 * Math.PI) / 180;
  const arm: P = [V[0] + 400 * Math.cos(th), V[1] - 400 * Math.sin(th)];
  const dB: P = [1, 0];
  const dA: P = [Math.cos(th), -Math.sin(th)];
  return (
    <>
      <Notebook x={100} y={170} s={1} t19={t19} tQ={tQ} start={2} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g opacity={ease(f, tA, 10)}>
          <line x1={V[0]} y1={V[1]} x2={V[0] + 360} y2={V[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <line x1={V[0]} y1={V[1]} x2={arm[0]} y2={arm[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        </g>
        <g opacity={ease(f, tO, 10)}>
          <line x1={V[0]} y1={V[1]} x2={V[0]} y2={V[1] - 340} stroke={MUT} strokeWidth={5} strokeDasharray="14 12" />
          <path d={wedge(V, dB, dA, 130, 0)} fill={OK_S} />
          <path d={arcOnly(V, dB, dA, 130, 0)} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" />
        </g>
      </svg>
      <Label x={1550} y={480} center={false} size={80} color={OK} weight={900} start={t90}>{'> 90°'}</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 14);
  const pulses = [wf(scene, 3, 'eight'), wf(scene, 3, 'nine'), wf(scene, 3, 'ten'), wf(scene, 3, 'twelve'), wf(scene, 3, 'nineteen')];
  return (
    <>
      <Notebook x={100 - 40 * k} y={170 - 20 * k} s={1 - 0.6 * k} t19={-100} tQ={-100} start={-20} nameOp={1 - k} />
      <Chip x={560} y={215} start={wf(scene, 1, '10-style')} color={VIO} soft size={52}>AMC 10-style</Chip>
      <QCard y={430} w={1800} start={10} m1={wf(scene, 1, 'whole-number')} m2={wf(scene, 1, 'perimeter')} m3={wf(scene, 2, 'non-congruent')} m4={wf(scene, 2, 'obtuse')} />
      <ChoiceRow x={60} y={700} size={56} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const Vs: P = [180, 800];
  const Vw: P = [800, 800];
  const th = (125 * Math.PI) / 180;
  const armW: P = [Vw[0] + 260 * Math.cos(th), Vw[1] - 260 * Math.sin(th)];
  const tw = wf(scene, 0, 'angle');
  const tOver = wf(scene, 0, 'over');
  const tObt = wf(scene, 0, 'obtuse');
  const tPage = wf(scene, 0, 'corner');
  const m = 40;
  // L1: two identical triangles, one turned over, slide onto each other
  const tA = wf(scene, 1, 'non-congruent');
  const tB = wf(scene, 1, 'copies');
  const tSlide = wf(scene, 1, 'same');
  const slide = ease(f, tSlide, 30);
  const sx = -1 + 2 * ease(f, tSlide, 30);
  const tri = (ox: number, oy: number, flip: number) => ([[0, 64], [80, 64], [22, 0]] as P[]).map(([x, y]) => `${ox + 120 + (x - 40) * 3 * flip},${oy + y * 3}`).join(' ');
  const bx = 720 - 620 * slide;
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={395} size={52} />
      <Win from={tw} to={L1}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <g opacity={ease(f, tPage, 10)}>
            <line x1={Vs[0]} y1={Vs[1]} x2={Vs[0] + 260} y2={Vs[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <line x1={Vs[0]} y1={Vs[1]} x2={Vs[0]} y2={Vs[1] - 260} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <polyline points={`${Vs[0] + m},${Vs[1]} ${Vs[0] + m},${Vs[1] - m} ${Vs[0]},${Vs[1] - m}`} fill="none" stroke={C.ink} strokeWidth={5} />
          </g>
          <g opacity={ease(f, tw, 10)}>
            <line x1={Vw[0]} y1={Vw[1]} x2={Vw[0] + 260} y2={Vw[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <line x1={Vw[0]} y1={Vw[1]} x2={armW[0]} y2={armW[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          </g>
          <g opacity={ease(f, tOver, 10)}>
            <path d={wedge(Vw, [1, 0], [Math.cos(th), -Math.sin(th)], 90, 0)} fill={OK_S} />
            <path d={arcOnly(Vw, [1, 0], [Math.cos(th), -Math.sin(th)], 90, 0)} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" />
          </g>
        </svg>
        <Label x={210} y={620} center={false} size={48} color={MUT} start={tPage}>page corner</Label>
        <Label x={880} y={640} center={false} size={56} color={OK} weight={900} start={tObt}>{'obtuse: > 90°'}</Label>
      </Win>
      <Win from={L1} to={L2}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={tri(100, 560, 1)} fill="rgba(138,145,160,0.16)" stroke={MUT} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, tA, 10)} />
          <polygon points={tri(bx, 560, sx)} fill="rgba(138,145,160,0.16)" stroke={MUT} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, tB, 10)} />
        </svg>
        <Label x={420} y={640} center={false} size={56} weight={900} color={C.ink} start={Math.max(wf(scene, 1, 'count'), tSlide + 26)}>same three sides → count once</Label>
      </Win>
      <EqSplit x={160} y={580} size={56} parts={[[W('✓ perimeter'), wf(scene, 2, 'perimeter')], [<Tex key="a" tex="30" size={56} />, wf(scene, 2, 'thirty')], [W(', whole-number sides'), wf(scene, 2, 'thirty', 0, 14)]]} />
      <EqSplit x={160} y={690} size={56} parts={[[W('✓ one obtuse corner'), wf(scene, 2, 'one')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} />
    <ChoiceRow x={60} y={520} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: test ----------
const SolTest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tOpen = wf(scene, 1, 'open');
  const tStr = wf(scene, 1, 'stretches');
  const theta = 90 + 35 * ease(f, tOpen + 8, tStr - tOpen);
  const L2 = at(scene, 1);
  return (
    <>
      <SquaresFig x0={780} y0={620} u={50} theta={theta} start={wf(scene, 0, 'right')} shortAt={wf(scene, 0, 'short')} longAt={wf(scene, 0, 'long')}
        hl={wf(scene, 3, 'longest')} arcAt={wf(scene, 3, 'wide')} />
      <div style={{ position: 'absolute', left: 1170, top: 190, opacity: 1 - 0.65 * ease(f, L2, 10) }}>
        <EqSplit x={0} y={0} size={56} parts={[[T`\text{short}^2 + \text{short}^2`, wf(scene, 0, 'short')], [T`=\,\text{long}^2`, wf(scene, 0, 'long')]]} />
      </div>
      <EqSplit x={1170} y={290} size={56} parts={[[T`\text{long}^2 >`, wf(scene, 1, 'grows')], [T`\text{short}^2 + \text{short}^2`, wf(scene, 1, 'sum')]]} />
      <Panel x={1150} y={410} w={690} start={wf(scene, 2, 'obtuse')}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\text{obtuse: longest}^2`} size={52} /></div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`>\ \text{short}^2 + \text{short}^2`} size={52} /></div>
      </Panel>
      <Label x={1170} y={712} center={false} w={700} size={48} color={C.ink} weight={800} start={wf(scene, 3, 'wide')}>the widest corner faces the longest side</Label>
    </>
  );
};

// ---------- solution 1: range ----------
const SolRange: SceneComponent = ({ scene }) => {
  const tAt = wf(scene, 1, 'side');
  const tTen = wf(scene, 1, 'least');
  return (
    <>
      <Win from={0} to={INF}>
        <EqSplit x={100} y={200} size={60} parts={[[T`\text{short} + \text{short}`, wf(scene, 0, 'other')], [T`>\ \text{longest}`, wf(scene, 0, 'more')]]} />
        <EqSplit x={100} y={310} size={60} parts={[[T`\text{longest} + (\text{more than longest}) = 30`, wf(scene, 0, 'so')]]} />
        <EqSplit x={100} y={420} size={60} lastColor={OK} parts={[[T`\text{longest} <`, wf(scene, 0, 'under')], [T`15`, wf(scene, 0, 'fifteen')]]} />
      </Win>
      <EqSplit x={100} y={540} size={64} parts={[[T`9 + 9 + 9`, wf(scene, 1, 'nines')], [T`= 27`, wf(scene, 1, 'twenty-seven')]]} />
      <Chip x={820} y={542} start={wf(scene, 1, 'so')} color={RED} soft size={50}>27 &lt; 30: too short</Chip>
      <Label x={960} y={640} size={52} weight={900} color={C.ink} start={tAt}>longest side</Label>
      <RangeStrip x={310} y={715} w={200} h={110} fs={72} slots={[10, 11, 12, 13, 14].map((v, i) => ({ v, at: tAt + i * 3, hl: v === 10 ? tTen : undefined }))} />
    </>
  );
};

// ---------- solution 1: shared pieces for the tables ----------
const LeftStrip: React.FC<{ scene: Scene; hot: number; hotAt: number; greys?: [number, number][]; end?: number }> = ({ hot, hotAt, greys = [], end }) => (
  <RangeStrip x={70} y={200} w={100} h={90} fs={52} end={end}
    slots={[10, 11, 12, 13, 14].map((v) => ({ v, at: 0, hl: v === hot ? hotAt : undefined, grey: greys.find((g) => g[0] === v)?.[1] }))} />
);

// ---------- solution 1: longest 14 ----------
const SolFourteen: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const endTab = L5 + 40;
  const bars: [number, number][] = [[3, 13], [4, 12], [5, 11], [6, 10], [7, 9], [8, 8]];
  const t0 = endTab;
  const t5 = Math.max(w(4, 'works'), t0 + 50);
  const bt = bars.map((_, k) => Math.round(t0 + ((t5 - t0) * k) / 5));
  return (
    <>
      <LeftStrip scene={scene} hot={14} hotAt={w(0, 'fourteen')} />
      <EqSplit x={70} y={330} size={68} parts={[[T`14^2 =`, w(0, 'squared')], [T`196`, w(0, 'ninety-six')]]} />
      <EqSplit x={720} y={190} size={60} parts={[[T`\text{longest } 14`, w(0, 'fourteen')], [T`,\ \text{others add to}`, w(0, 'add')], [T`16`, w(0, 'sixteen')]]} end={endTab} />
      <Win from={0} to={endTab}>
        {/* 2, 14, 14 */}
        <EqSplit x={720} y={270} size={58} parts={[[T`2,\ 14,\ 14`, w(1, 'fourteen')]]} />
        <EqSplit x={1080} y={270} size={58} parts={[[T`2^2 + 14^2 =`, w(1, 'four', 0, -6)], [T`4`, w(1, 'four')], [T`+\ 196`, w(1, 'ninety-six')]]} />
        <EqSplit x={720} y={350} size={58} parts={[[T`4 + 196 =`, w(1, 'is')], [T`200`, w(1, 'two', 0, 0, 1)]]} />
        <Chip x={1190} y={350} start={w(1, 'more')} color={RED} soft size={50}>200 &gt; 196: not obtuse</Chip>
        {/* 3, 13, 14 */}
        <EqSplit x={720} y={450} size={58} parts={[[T`3,\ 13,\ 14`, w(2, 'thirteen')]]} />
        <EqSplit x={1080} y={450} size={58} parts={[[T`3^2 + 13^2 =`, w(2, 'nine', 0, -6)], [T`9`, w(2, 'nine')], [T`+\ 169`, w(2, 'sixty-nine')]]} />
        <EqSplit x={720} y={530} size={58} parts={[[T`9 + 169 =`, w(2, 'is')], [T`178`, w(2, 'one', 0, 0, 1)]]} />
        <Chip x={1190} y={530} start={w(2, 'less')} color={OK} soft size={50}>178 &lt; 196: obtuse</Chip>
        {/* 8, 8, 14 */}
        <EqSplit x={720} y={630} size={58} parts={[[T`8,\ 8,\ 14`, w(3, 'eight')]]} />
        <EqSplit x={1080} y={630} size={58} parts={[[T`8^2 + 8^2 =`, w(3, 'eight', 0, 6)], [T`64`, w(3, 'sixty-four')], [T`+\ 64`, w(3, 'sixty-four', 0, 0, 1)]]} />
        <EqSplit x={720} y={710} size={58} parts={[[T`64 + 64 =`, w(3, 'is')], [T`128`, w(3, 'twenty-eight')]]} />
        <Chip x={1190} y={710} start={w(3, 'twenty-eight', 0, 14)} color={OK} soft size={50}>128 &lt; 196: obtuse</Chip>
      </Win>
      <Tri sides={[2, 14, 14]} x={70} y={800} u={42} start={w(1, 'fourteen')} end={L3} />
      <Tri sides={[3, 13, 14]} x={70} y={800} u={42} start={w(2, 'thirteen')} end={L4} />
      <Tri sides={[8, 8, 14]} x={70} y={800} u={42} start={w(3, 'eight')} end={L5 + 30} />
      {/* L5: the closer pairs */}
      {bars.map(([a, b], k) => (
        <div key={k}>
          <Label x={690} y={246 + k * 84} center={false} size={52} weight={900} start={bt[k]}>{`${a}, ${b}`}</Label>
          <PairBars x={850} y={240 + k * 84} a={a} b={b} start={bt[k]} />
        </div>
      ))}
      <Label x={1420} y={300} center={false} w={440} size={52} color={C.ink} start={Math.max(w(4, 'smaller'), endTab)}>closer pair → smaller total</Label>
      <Chip x={1420} y={520} start={w(4, 'six')} color={OK} size={64}>6 obtuse</Chip>
    </>
  );
};

// ---------- solution 1: longest 13 ----------
const SolThirteen: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <LeftStrip scene={scene} hot={13} hotAt={w(0, 'thirteen')} />
      <EqSplit x={70} y={330} size={68} parts={[[T`13^2 =`, w(0, 'squared')], [T`169`, w(0, 'sixty-nine')]]} />
      <EqSplit x={720} y={190} size={60} parts={[[T`\text{longest } 13`, w(0, 'thirteen')], [T`,\ \text{others add to}`, w(0, 'add')], [T`17`, w(0, 'seventeen')]]} />
      <EqSplit x={720} y={262} size={58} parts={[[T`4,\ 13,\ 13`, w(1, 'thirteen')]]} />
      <EqSplit x={1080} y={262} size={58} parts={[[T`4^2 + 13^2 =`, w(1, 'sixteen', 0, -8)], [T`16`, w(1, 'sixteen')], [T`+\ 169`, w(1, 'sixty-nine')]]} />
      <Chip x={1080} y={340} start={w(1, 'more')} color={RED} soft size={50}>more than 169: not obtuse</Chip>
      <Tri sides={[4, 13, 13]} x={70} y={800} u={44} start={w(1, 'thirteen')} end={L3} />
      <EqSplit x={720} y={424} size={58} parts={[[T`5,\ 12,\ 13`, w(2, 'twelve')]]} />
      <EqSplit x={1080} y={424} size={58} color={AMB} parts={[[T`25`, w(2, 'twenty-five')], [T`+\ 144`, w(2, 'forty-four')], [T`=\ 169`, w(2, 'exactly')]]} />
      <Tri sides={[5, 12, 13]} x={70} y={800} u={44} start={w(2, 'twelve')} />
      <Chip x={1080} y={508} start={w(3, 'ninety')} color={AMB} soft size={50}>{'= 90°, not > 90°'}</Chip>
      {[[6, 11, 'six'], [7, 10, 'seven'], [8, 9, 'eight']].map(([a, b, word], k) => (
        <div key={k}>
          <Label x={720} y={611 + k * 70} center={false} size={52} weight={900} start={w(3, word as string)}>{`${a}, ${b}`}</Label>
          <PairBars x={900} y={605 + k * 70} a={a as number} b={b as number} start={w(3, word as string)} />
        </div>
      ))}
      <Chip x={1500} y={650} start={w(3, 'three')} color={OK} size={64}>3 more</Chip>
    </>
  );
};

// ---------- solution 1: longest 12 ----------
const SolTwelve: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <LeftStrip scene={scene} hot={12} hotAt={w(0, 'twelve')} greys={[[12, w(1, 'beats')], [11, w(1, 'eleven')], [10, w(1, 'ten')]]} />
      <Label x={70} y={318} center={false} size={56} weight={900} color={RED} start={w(1, 'fail')}>✗ none</Label>
      <EqSplit x={720} y={190} size={60} parts={[[T`\text{longest } 12`, w(0, 'twelve')]]} />
      <EqSplit x={720} y={290} size={58} parts={[[T`9,\ 9,\ 12`, w(0, 'nine')]]} />
      <EqSplit x={1080} y={290} size={58} parts={[[T`9^2 + 9^2 =`, w(0, 'squares')], [T`162`, w(0, 'sixty-two')]]} />
      <EqSplit x={720} y={390} size={58} parts={[[T`12^2 =`, w(1, 'twelve')], [T`144`, w(1, 'forty-four')]]} />
      <Chip x={720} y={480} start={w(1, 'forty-four', 0, 6)} color={RED} soft size={50}>162 &gt; 144: not obtuse</Chip>
      <Tri sides={[9, 9, 12]} x={70} y={800} u={44} start={w(0, 'nine')} />
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Label x={960} y={190} size={52} weight={900} start={0}>longest side</Label>
      <RangeStrip x={436} y={260} w={200} h={130} fs={72}
        slots={[
          { v: 10, at: 0, cnt: ['0', w(0, 'obtuse')] },
          { v: 11, at: 0, cnt: ['0', w(0, 'obtuse')] },
          { v: 12, at: 0, cnt: ['0', w(0, 'obtuse')] },
          { v: 13, at: 0, cnt: ['3', w(0, 'three')], hl: w(0, 'thirteen') },
          { v: 14, at: 0, cnt: ['6', w(0, 'six')], hl: w(0, 'fourteen') },
        ]} />
      <EqSplit x={960} y={520} center size={88} parts={[[T`6`, w(0, 'six')], [T`+\ 3`, w(0, 'three')], [T`=\ 9`, L2]]} lastColor={OK} />
      <ChoiceRow x={498} y={700} size={64} greenAt={w(1, 'choice')} />
      <Confetti x={1560} y={560} start={L2} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: picture ----------
const SolPicture: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const U = 33;
  const X0 = 480, Y0 = 300;
  const tSq = w(1, 'square');
  const tSplit = w(1, 'splits');
  const slide = ease(f, w(1, 'sixteen'), 24);
  const barY = 190 + (Y0 - 190 - 4) * slide;
  const barOp = (1 - ease(f, tSplit, 10)) * ease(f, w(0, 'short'), 10);
  const rx = (u: number) => X0 + u * U;
  const ry = (u: number) => Y0 + u * U;
  const sp = ease(f, tSplit, 18);
  const g = 3 * U;
  const rectHl = ease(f, w(3, 'rectangles'), 10);
  return (
    <>
      <Chip x={960} y={470} center start={w(0, 'faster')} end={at(scene, 1)} color={VIO} size={64}>Faster test: compare products</Chip>
      {/* the bar: two short sides end to end */}
      <div style={{ position: 'absolute', left: X0, top: barY, width: 16 * U, height: 64, display: 'flex', gap: 6, opacity: barOp }}>
        <div style={{ flex: 1, borderRadius: 12, background: GRN, color: '#fff', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>short</div>
        <div style={{ flex: 1, borderRadius: 12, background: GRN, color: '#fff', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>short</div>
      </div>
      <Label x={X0 + 16 * U + 30} y={190} center={false} size={56} weight={900} start={w(0, 'sixteen')} end={tSplit}>= 16</Label>
      <Chip x={1330} y={185} start={w(0, 'fourteen')} color={VIO} soft size={52}>longest 14</Chip>
      {/* the 16 x 16 square */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, tSq, 10) }}>
        <rect x={X0} y={Y0} width={16 * U} height={16 * U} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <g opacity={sp}>
          <rect x={X0} y={Y0} width={g} height={g} fill={TEAL_S} stroke={GRN} strokeWidth={6} />
          <rect x={rx(3)} y={ry(3)} width={13 * U} height={13 * U} fill={TEAL_S} stroke={GRN} strokeWidth={6} />
          <rect x={rx(3)} y={Y0} width={13 * U} height={g} fill={VIO_S} stroke={VIO} strokeWidth={6 + 4 * rectHl} />
          <rect x={X0} y={ry(3)} width={g} height={13 * U} fill={VIO_S} stroke={VIO} strokeWidth={6 + 4 * rectHl} />
        </g>
      </svg>
      <Label x={X0 - 24} y={Y0 + 8 * U - 30} center={false} size={56} weight={900} start={w(1, 'wide')} ><span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>16</span></Label>
      <Label x={X0 - 24} y={Y0 + 20} start={w(1, 'side', 0, 4)} size={48} color={GRN}><span style={{ position: 'absolute', right: 8, whiteSpace: 'nowrap' }}>side square</span></Label>
      <Label x={rx(3) + 6.5 * U} y={Y0 + 30} start={w(1, 'plus', 0, 4)} size={48} color={VIO}>rectangle</Label>
      <Label x={rx(3) + 6.5 * U} y={ry(3) + 6.5 * U - 28} start={w(1, 'side', 1, 22)} size={52} color={GRN}>side square</Label>
      <div style={{ position: 'absolute', left: X0 + 1.5 * U - 30, top: ry(3) + 6.5 * U - 30, width: 60, height: 60, opacity: ease(f, w(1, 'matching'), 10) }}>
        <div style={{ position: 'absolute', left: 30, top: 30, transform: 'translate(-50%, -50%) rotate(-90deg)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: VIO }}>rectangle</div>
      </div>
      {/* right: the rows */}
      <EqSplit x={1130} y={285} size={64} parts={[[T`16^2 =`, w(2, 'sixteen')], [T`256`, w(2, 'fifty-six')]]} />
      <EqSplit x={1130} y={365} size={60} lastColor={OK} parts={[[T`\text{side squares} <`, w(2, 'under')], [T`196`, w(2, 'ninety-six')]]} />
      <EqSplit x={1130} y={445} size={60} parts={[[T`256 - 196 =`, w(3, 'must', 0, -10)], [T`60`, w(3, 'sixty')]]} />
      <EqSplit x={1130} y={525} size={60} parts={[[T`2\ \text{rectangles} >`, w(3, 'rectangles')], [T`60`, w(3, 'sixty')]]} />
      <EqSplit x={1130} y={605} size={60} parts={[[T`1\ \text{rectangle} >`, w(3, 'each')], [T`30`, w(3, 'thirty')]]} lastColor={OK} />
      <Panel x={1130} y={700} w={700} start={w(3, 'beats')} color={VIO}><Tex tex={T`\text{short} \times \text{short} > 30`} size={56} /></Panel>
    </>
  );
};

// ---------- solution 2: products ----------
const SolProducts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L5 = at(scene, 4);
  const arrow = ease(f, w(0, 'products'), 20);
  return (
    <>
      <Win from={0} to={INF} dim={[L5 + 34, 0]}>
        {/* column 1: longest 14 */}
        <EqSplit x={80} y={190} size={58} parts={[[T`\text{longest } 14`, w(0, 'fourteen')]]} />
        <EqSplit x={80} y={285} size={60} parts={[[T`2 \times 14 =`, w(0, 'two')], [T`28`, w(0, 'twenty-eight')]]} />
        <Label x={500} y={285} center={false} size={64} weight={900} color={RED} start={w(0, 'fails')}>✗</Label>
        <EqSplit x={80} y={380} size={60} parts={[[T`3 \times 13 =`, w(0, 'three')], [T`39`, w(0, 'thirty-nine')]]} />
        <Label x={500} y={380} center={false} size={64} weight={900} color={OK} start={w(0, 'passes')}>✓</Label>
        <div style={{ position: 'absolute', left: 80, top: 478, display: 'flex', alignItems: 'center', gap: 16, opacity: arrow, transform: `translateX(${(1 - arrow) * -20}px)`, fontSize: 48, fontWeight: 800, color: MUT }}>
          products grow
          <svg width={150} height={56} viewBox="0 0 150 56"><path d="M4 44 L128 12 M128 12 L104 10 M128 12 L116 34" stroke={MUT} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        {/* column 1: longest 12 */}
        <EqSplit x={80} y={570} size={58} parts={[[T`\text{longest } 12\text{:}`, w(3, 'twelve')], [T`18^2 - 144 = 180`, w(3, 'needs')]]} />
        <EqSplit x={80} y={655} size={58} parts={[[T`\text{half: product} >`, w(3, 'product')], [T`90`, w(3, 'ninety')]]} />
        <EqSplit x={80} y={745} size={60} parts={[[T`9 \times 9 =`, w(3, 'nine')], [T`81`, w(3, 'eighty-one')]]} />
        <Label x={500} y={742} center={false} size={64} weight={900} color={RED} start={w(3, 'eighty-one', 0, 4)}>✗</Label>
        {/* column 2: longest 13 */}
        <EqSplit x={1000} y={190} size={58} parts={[[T`\text{longest } 13`, w(1, 'thirteen')]]} />
        <EqSplit x={1000} y={285} size={60} parts={[[T`17^2 =`, w(1, 'squared')], [T`289`, w(1, 'minus', 0, 2)]]} />
        <EqSplit x={1000} y={375} size={60} parts={[[T`289 - 169 =`, w(1, 'sixty-nine', 0, -4)], [T`120`, w(1, 'twenty')]]} />
        <Chip x={1000} y={465} start={w(1, 'beat')} color={OK} soft size={52}>half: product &gt; 60</Chip>
        <EqSplit x={1000} y={570} size={60} color={AMB} parts={[[T`5 \times 12 =`, w(2, 'five')], [T`60`, w(2, 'sixty')]]} />
        <Chip x={1000} y={650} start={w(2, 'right')} color={AMB} soft size={50}>tie: right angle</Chip>
        <EqSplit x={1000} y={745} size={60} parts={[[T`6 \times 11 >`, w(2, 'six')], [T`60`, w(2, 'passes', 0, -6)]]} />
        <Label x={1500} y={742} center={false} size={64} weight={900} color={OK} start={w(2, 'passes')}>✓</Label>
      </Win>
      <Chip x={960} y={470} center start={L5 + 46} color={VIO} size={60}>When to use it</Chip>
      <Label x={960} y={580} w={1500} size={58} color={C.ink} start={w(4, 'big', 0, 4)}>big sides, messy squares → compare products instead</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; start: number; headAt: number; active: [number, number]; head: string; children: React.ReactNode }> = ({ x, start, headAt, active, head, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = f >= active[0] && f < active[1] ? 1 : 0.38;
  return (
    <div style={{ position: 'absolute', left: x, top: 145, width: 440, height: 690, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * dim, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 96, fontWeight: 900, color: RED, lineHeight: 1, opacity: ease(f, headAt, 8), transform: `scale(${0.7 + 0.3 * pop(f, headAt)})` }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const S = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 4), INF];
  const X = [40, 500, 960, 1420];
  // card E: the 19 triangles
  const morph = ease(f, w(0, 'every'), 30);
  const tCol = w(0, 'obtuse');
  const sc = 4.9;
  // card A
  const blink = 0.55 + 0.45 * Math.sin(f / 3);
  return (
    <>
      <TrapCard x={X[0]} start={S[0]} active={[S[0], S[1]]} head="19" headAt={w(0, 'nineteen')}>
        <svg width={428} height={380} style={{ position: 'absolute', left: 0, top: 100 }}>
          {TRIS.map((t, i) => {
            const col = i % 5, row = Math.floor(i / 5);
            const cx = 50 + col * 82, by = 70 + row * 92;
            const g = geom(t[0], t[1], t[2]);
            const tp: P[] = [[cx - (t[2] * sc) / 2, by], [cx + (t[2] * sc) / 2, by], [cx - (t[2] * sc) / 2 + g.x * sc, by - g.h * sc]];
            const gp: P[] = [[cx - 37, by], [cx + 37, by], [cx + 1, by - 46]];
            const pts = tp.map((p, k) => [gp[k][0] + (p[0] - gp[k][0]) * morph, gp[k][1] + (p[1] - gp[k][1]) * morph] as P);
            const ob = isObt(t) && f >= tCol;
            const d0 = unit(pts[2], pts[0]);
            const d1 = unit(pts[2], pts[1]);
            return (
              <g key={i} opacity={ease(f, S[0] + 6 + i, 6)}>
                <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={ob ? OK_S : 'rgba(138,145,160,0.16)'} stroke={ob ? OK : MUT} strokeWidth={4} strokeLinejoin="round" />
                {ob && <path d={arcOnly(pts[2], d0, d1, 15, 0)} fill="none" stroke={OK} strokeWidth={5} strokeLinecap="round" />}
              </g>
            );
          })}
        </svg>
        <Label x={220} y={485} size={48} weight={800} w={400} start={w(0, 'every')}>every triangle, obtuse or not</Label>
        <Label x={220} y={610} size={48} weight={800} color={MUT} w={400} start={w(0, 'perimeter')}>perimeter 30</Label>
      </TrapCard>
      <TrapCard x={X[1]} start={S[1]} active={[S[1], S[2] + 30]} head="10" headAt={w(1, 'ten')}>
        <Tri sides={[5, 12, 13]} x={64} y={330} u={24} start={w(1, 'five')} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 390, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: ease(f, w(1, 'counted'), 10) }}>
          <Tex tex="9" size={64} />
          <span style={{ position: 'relative' }}>
            <Tex tex={T`+\,1`} size={64} />
            <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 9, borderRadius: 5, background: RED, transform: `rotate(-6deg) scaleX(${ease(f, w(1, 'right'), 12)})`, transformOrigin: '0 50%' }} />
          </span>
          <Tex tex="=\,10" size={64} />
        </div>
        <Label x={220} y={500} size={52} weight={900} color={AMB} start={w(1, 'right')}>{'= 90°'}</Label>
        <Label x={220} y={570} size={48} weight={800} color={AMB} w={400} start={w(1, 'angle')}>not over</Label>
      </TrapCard>
      <TrapCard x={X[2]} start={S[2]} active={[S[2], S[3]]} head="12" headAt={w(2, 'twelve')}>
        <Label x={220} y={150} size={48} weight={800} color={MUT} start={w(2, 'longest')}>longest side</Label>
        <RangeStrip x={40} y={215} w={170} h={110} fs={64}
          slots={[
            { v: 13, at: w(3, 'plus'), cnt: ['5', w(3, 'five')] },
            { v: 14, at: w(2, 'all'), cnt: ['7', w(2, 'seven')] },
          ]} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', opacity: ease(f, w(3, 'five', 0, 10), 10) }}>
          <Tex tex={T`7 + 5 = 12`} size={64} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: ease(f, w(3, 'testing'), 8), transform: `scale(${pop(f, w(3, 'testing'))}) rotate(-6deg)` }}>
          <div style={{ border: `6px solid ${RED}`, borderRadius: 16, padding: '4px 22px', fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>not tested</div>
        </div>
      </TrapCard>
      <TrapCard x={X[3]} start={S[3]} active={[S[3], INF]} head="8" headAt={w(4, 'eight')}>
        <Tri sides={[8, 8, 14]} x={52} y={330} u={24} start={w(4, 'missed')} />
        <div style={{ position: 'absolute', left: 30, top: 190, width: 380, height: 180, boxSizing: 'border-box', borderRadius: 18, border: `6px dashed ${RED}`, opacity: f >= w(4, 'missed') ? blink : 0 }} />
        <Label x={220} y={410} size={56} weight={900} color={RED} start={w(4, 'missed')}>missed!</Label>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 500, display: 'flex', justifyContent: 'center', opacity: ease(f, w(4, 'fourteen', 0, 12), 10) }}>
          <Tex tex={T`9 - 1 = 8`} size={64} />
        </div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 120, top: 330, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 50px', fontSize: 64, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, 4, 8) }}>
        How many non-congruent triangles with whole-number side lengths and perimeter <Tex tex="24" size={64} /> are obtuse?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 300, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 58, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      How many non-congruent triangles with whole-number side lengths and perimeter <Tex tex="24" size={58} /> are obtuse?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L7 = at(scene, 7);
  const L8 = at(scene, 8);
  const end = lineEnd(scene, 8);
  const tQ = ease(useCurrentFrame(), L7 + 6, 14) * (1 - ease(useCurrentFrame(), L8, 8));
  const X1 = 40, X2 = 790, X3 = 1360;
  const Y = [390, 466, 542, 618, 694, 770];
  const tick = (x: number, y: number, t: number, c = OK, g = '✓') => <Label x={x} y={y - 2} center={false} size={60} weight={900} color={c} start={t}>{g}</Label>;
  return (
    <>
      {/* strip: the four longest sides, with counts */}
      <RangeStrip x={1100} y={185} w={110} h={90} fs={56} slots={[
        { v: 8, at: w(0, 'eight'), grey: w(6, 'fails'), cnt: ['0', w(6, 'fails')] },
        { v: 9, at: w(0, 'nine'), hl: w(6, 'nine'), grey: w(6, 'fifty-six', 0, 10), cnt: ['0', w(6, 'fifty-six', 0, 10)] },
        { v: 10, at: w(0, 'ten'), hl: w(4, 'ten'), cnt: ['1', w(5, 'passes')] },
        { v: 11, at: w(0, 'eleven'), hl: w(1, 'eleven'), cnt: ['4', w(3, 'four', 0, 0, 1)] },
      ]} />
      <Label x={760} y={208} center={false} size={48} weight={800} color={MUT} start={w(0, 'eight')}>longest side →</Label>
      <Win from={0} to={INF} dim={[L7, 0]}>
        {/* L1 */}
        <EqSplit x={40} y={190} size={60} parts={[[T`\text{longest} <`, w(0, 'under')], [T`12`, w(0, 'twelve')]]} />
        <EqSplit x={40} y={275} size={60} parts={[[T`8 + 8 + 8`, w(0, 'eights')], [T`=\ 24`, w(0, 'twenty-four')]]} />
        {/* longest 11 */}
        <EqSplit x={X1} y={Y[0]} size={58} parts={[[T`\text{longest } 11`, w(1, 'eleven')]]} />
        <EqSplit x={X1} y={Y[1]} size={58} parts={[[T`13^2 - 121 =`, w(1, 'thirteen')], [T`48`, w(1, 'forty-eight')]]} />
        <EqSplit x={X1} y={Y[2]} size={58} lastColor={OK} parts={[[T`\text{product} >`, w(1, 'product')], [T`24`, w(1, 'twenty-four')]]} />
        <EqSplit x={X1} y={Y[3]} size={58} parts={[[T`2 \times 11 =`, w(2, 'two')], [T`22`, w(2, 'twenty-two')]]} />
        {tick(X1 + 400, Y[3], w(2, 'fails'), RED, '✗')}
        <EqSplit x={X1} y={Y[4]} size={58} parts={[[T`3 \times 10 =`, w(2, 'three')], [T`30`, w(2, 'thirty')]]} />
        {tick(X1 + 400, Y[4], w(2, 'passes'))}
        {[['4', '9', 'four', 'nine'], ['5', '8', 'five', 'eight'], ['6', '7', 'six', 'seven']].map(([p, q, wa, wb], k) => (
          <div key={k}>
            <EqSplit x={X1 + k * 225} y={Y[5]} size={52} parts={[[`${p} \\times ${q}`, w(3, wa)]]} />
            {tick(X1 + k * 225 + 150, Y[5], w(3, wb, 0, 8))}
          </div>
        ))}
        {/* longest 10 */}
        <EqSplit x={X2} y={Y[0]} size={58} parts={[[T`\text{longest } 10`, w(4, 'ten')]]} />
        <EqSplit x={X2} y={Y[1]} size={58} parts={[[T`14^2 - 100 =`, w(4, 'fourteen')], [T`96`, w(4, 'ninety-six')]]} />
        <EqSplit x={X2} y={Y[2]} size={58} lastColor={OK} parts={[[T`\text{product} >`, w(4, 'beat')], [T`48`, w(4, 'forty-eight')]]} />
        <EqSplit x={X2} y={Y[3]} size={58} color={AMB} parts={[[T`6 \times 8 =`, w(5, 'six')], [T`48`, w(5, 'forty-eight')]]} />
        <Chip x={X2} y={Y[4]} start={w(5, 'right')} color={AMB} soft size={48}>tie: right angle</Chip>
        <EqSplit x={X2} y={Y[5]} size={58} parts={[[T`7 \times 7 =`, w(5, 'seven', 0, 0, 1)], [T`49`, w(5, 'forty-nine')]]} />
        {tick(X2 + 400, Y[5], w(5, 'passes'))}
        {/* longest 9 and 8 */}
        <EqSplit x={X3} y={Y[0]} size={58} parts={[[T`\text{longest } 9`, w(6, 'nine')]]} />
        <EqSplit x={X3} y={Y[1]} size={58} parts={[[T`15^2 - 81 =`, w(6, 'needs')], [T`144`, w(6, 'needs', 0, 10)]]} />
        <EqSplit x={X3} y={Y[2]} size={58} lastColor={OK} parts={[[T`\text{product} >`, w(6, 'over')], [T`72`, w(6, 'seventy-two')]]} />
        <EqSplit x={X3} y={Y[3]} size={58} parts={[[T`7 \times 8 =`, w(6, 'seven')], [T`56`, w(6, 'fifty-six')]]} />
        {tick(X3 + 400, Y[3], w(6, 'fifty-six', 0, 6), RED, '✗')}
        <Chip x={X3} y={Y[4] + 8} start={w(6, 'eight', 0, 0, 1)} color={RED} soft size={48}>8, 8, 8: all 60°</Chip>
      </Win>
      <div style={{ position: 'absolute', left: 960 - 130, top: 330, width: 260, height: 260, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 190, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: tQ, transform: `scale(${0.8 + 0.2 * tQ})` }}>?</div>
      <EqSplit x={960} y={650} center size={88} parts={[[T`4`, w(7, 'four')], [T`+\ 1`, w(7, 'one')], [T`=\ 5`, L8]]} lastColor={OK} />
      <Confetti x={960} y={460} start={L8} seed={11} />
      <Badge x={960} y={460} value="5" start={L8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <SquaresFig x0={620} y0={620} u={50} theta={125} start={0} end={L2} />
      <Panel x={1200} y={290} w={640} start={wf(scene, 0, 'beats')} end={L2}>
        <Tex tex={T`\text{longest}^2 >`} size={56} />
        <br />
        <Tex tex={T`\text{short}^2 + \text{short}^2`} size={56} />
      </Panel>
      <Chip x={1200} y={560} start={wf(scene, 0, 'triangle')} end={L2} color={OK} size={60}>→ obtuse</Chip>
      <Label x={1200} y={680} center={false} w={640} size={52} weight={800} color={AMB} start={wf(scene, 1, 'ties')} end={L2}>equal → right angle: don't count</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': SolTest,
  'sol1-range': SolRange,
  'sol1-fourteen': SolFourteen,
  'sol1-thirteen': SolThirteen,
  'sol1-twelve': SolTwelve,
  'sol1-total': SolTotal,
  'sol2-picture': SolPicture,
  'sol2-products': SolProducts,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): one big obtuse triangle over a stack of grey ones. No answer, no choices, no lengths.
export const Thumb: React.FC = () => {
  const g = geom(8, 8, 14);
  const u = 44;
  const x = 20, y = 470;
  const A: P = [x + g.x * u, y - g.h * u];
  const P0: P = [x, y];
  const P1: P = [x + 14 * u, y];
  const d0 = unit(A, P0);
  const d1 = unit(A, P1);
  const greys: [number, number, number][] = [[2, 14, 14], [5, 11, 14], [6, 12, 12], [4, 13, 13], [8, 9, 13]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Spot the', 'Wide', <span key="n" style={{ color: RED }}>Ones</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        {greys.map((t, i) => {
          const gg = geom(t[0], t[1], t[2]);
          const s = 7;
          const bx = 20 + i * 125, by = 110;
          return <polygon key={i} points={`${bx},${by} ${bx + t[2] * s},${by} ${bx + gg.x * s},${by - gg.h * s}`} fill="rgba(138,145,160,0.14)" stroke="#a9b0c0" strokeWidth={6} strokeLinejoin="round" />;
        })}
        <polygon points={`${P0} ${P1} ${A}`} fill="#fff" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <path d={wedge(A, d0, d1, 90, 0)} fill={OK_S} />
        <path d={arcOnly(A, d0, d1, 90, 0)} fill="none" stroke={OK} strokeWidth={14} strokeLinecap="round" />
        <text x={A[0]} y={A[1] - 36} fontSize={96} fontWeight={900} fill={OK} textAnchor="middle">{'> 90°'}</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
